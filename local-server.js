const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const otpManager = require('./src/services/otp-manager');
const telegramBot = require('./src/services/telegram-bot');

const PORT = Number(process.env.PORT) || 8080;
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'server_db.json');
const SESSION_MAX_AGE = 24 * 60 * 60 * 1000;
const sessions = new Map();
const loginAttempts = new Map();

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const LOGS_DIR = path.join(__dirname, 'logs');
if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true });
}

function logAudit(action, username, ip, details = '') {
  const timestamp = new Date().toISOString();
  const logLine = `[${timestamp}] [${ip}] ${username} - ${action} - ${details}\n`;
  fs.appendFile(path.join(LOGS_DIR, 'audit.log'), logLine, (err) => {
    if (err) console.error('Audit log error:', err);
  });
}

function getClientIp(req) {
  return req.headers['x-forwarded-for'] || req.socket.remoteAddress;
}

function isRateLimited(ip) {
  const attempts = loginAttempts.get(ip) || { count: 0, time: Date.now(), lockedUntil: 0 };
  
  if (Date.now() < attempts.lockedUntil) {
    return true; // Still locked
  }

  // Reset count if 5 minutes have passed since last attempt
  if (Date.now() - attempts.time > 5 * 60 * 1000 && attempts.lockedUntil === 0) {
    attempts.count = 0;
  }
  
  return false;
}

function recordFailedLogin(ip) {
  const attempts = loginAttempts.get(ip) || { count: 0, time: Date.now(), lockedUntil: 0 };
  attempts.count++;
  attempts.time = Date.now();
  
  // Progressive lockout
  if (attempts.count >= 20) {
    attempts.lockedUntil = Date.now() + 24 * 60 * 60 * 1000; // Lock for 24 hours
  } else if (attempts.count >= 10) {
    attempts.lockedUntil = Date.now() + 60 * 60 * 1000; // Lock for 1 hour
  } else if (attempts.count >= 5) {
    attempts.lockedUntil = Date.now() + 15 * 60 * 1000; // Lock for 15 mins
  }
  
  loginAttempts.set(ip, attempts);
}

function parseCookies(req) {
  const list = {};
  const rc = req.headers.cookie;
  if (rc) {
    rc.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      list[parts.shift().trim()] = decodeURIComponent(parts.join('='));
    });
  }
  return list;
}

function getSession(req) {
  const cookies = parseCookies(req);
  const sessionId = cookies.sessionId;
  if (sessionId && sessions.has(sessionId)) {
    const session = sessions.get(sessionId);
    if (session.expiresAt > Date.now()) {
      return session;
    } else {
      sessions.delete(sessionId);
    }
  }
  return null;
}

function getDatabase() {
  let db;
  try {
    if (!fs.existsSync(DB_FILE)) {
      const defaultPinHash = bcrypt.hashSync(process.env.DEFAULT_AGENT_PIN || crypto.randomInt(1000, 9999).toString(), 10);
      const initial = {
        agents: [
          { id: 'agent_default', username: 'store', pin: defaultPinHash, name: 'ลูกค้าทั่วไป (หน้าร้าน)', commissionPercent: 0 },
          { id: 'agent_a', username: 'agent_a', pin: defaultPinHash, name: 'สาย A (คอม 20%)', commissionPercent: 20 },
          { id: 'agent_b', username: 'agent_b', pin: defaultPinHash, name: 'สาย B (คอม 15%)', commissionPercent: 15 }
        ],
        slips: []
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      db = initial;
    } else {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('Error reading server DB:', e);
    db = { agents: [], slips: [] };
  }
  
  let changed = false;
  if (!db.masterPinHash) {
    const randomPin = crypto.randomInt(1000, 9999).toString();
    console.log(`\n\n======================================================`);
    console.log(`[SECURITY] INITIAL MASTER PIN: ${randomPin}`);
    console.log(`Please use this PIN to login as master.`);
    console.log(`======================================================\n\n`);
    db.masterPinHash = bcrypt.hashSync(process.env.MASTER_PIN || randomPin, 10);
    changed = true;
  }
  
  if (db.agents) {
    db.agents.forEach(agent => {
      if (agent.pin && !agent.pin.startsWith('$2a$') && !agent.pin.startsWith('$2b$')) {
        agent.pin = bcrypt.hashSync(agent.pin, 10);
        changed = true;
      }
    });
  }
  
  if (changed) {
    saveDatabase(db);
  }

  // Initialize Telegram Bot from saved credentials
  telegramBot.init(
    db.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN,
    db.masterTelegramChatId || process.env.TELEGRAM_MASTER_CHAT_ID,
    async (username, chatId, action = 'link') => {
      const currentDb = getDatabase();
      if (action === 'unlink') {
        let unlinked = false;
        if (currentDb.masterTelegramChatId === String(chatId)) {
          currentDb.masterTelegramChatId = '';
          unlinked = true;
        }
        if (currentDb.agents) {
          currentDb.agents.forEach(a => {
            if (a.telegramChatId === String(chatId)) {
              a.telegramChatId = '';
              unlinked = true;
            }
          });
        }
        if (unlinked) {
          saveDatabase(currentDb);
          return { success: true };
        }
        return { success: false, message: 'ไม่พบบัญชีที่ผูกกับ Telegram นี้' };
      }

      // Action: link
      if (username === 'master' || username === 'admin') {
        currentDb.masterTelegramChatId = String(chatId);
        saveDatabase(currentDb);
        return { success: true, name: 'ผู้ดูแลระบบ (Master)' };
      }

      if (currentDb.agents) {
        const agent = currentDb.agents.find(a => a.username === username || a.id === username || a.name === username);
        if (agent) {
          agent.telegramChatId = String(chatId);
          saveDatabase(currentDb);
          return { success: true, name: agent.name || agent.username };
        }
      }
      return { success: false, message: `ไม่พบชื่อผู้ใช้ "${username}" ในระบบ` };
    }
  );

  return db;
}

function saveDatabase(db) {
  try {
    // Atomic Write
    const tempFile = DB_FILE + '.tmp';
    fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
    return true;
  } catch (e) {
    console.error('Error saving server DB:', e);
    return false;
  }
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;
    const MAX_SIZE = 5 * 1024 * 1024; // 5MB limit
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_SIZE) {
        req.destroy();
        return reject(new Error('Payload too large'));
      }
      body += chunk;
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', err => reject(err));
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

const slipItemSchema = z.object({
  number: z.string().min(1),
  type: z.string().min(1),
  typeLabel: z.string().optional(),
  amount: z.number().positive(),
  potentialPayout: z.number().optional()
});

const slipSchema = z.object({
  id: z.string().optional(),
  lotteryId: z.string().optional(),
  customerName: z.string().min(1),
  totalAmount: z.number().positive(),
  items: z.array(slipItemSchema).min(1),
  payoutStatus: z.string().optional(),
  payoutMethod: z.string().optional(),
  payoutTimestamp: z.string().optional(),
  timestamp: z.string().optional(),
  agentId: z.string().optional()
});

const agentCreateSchema = z.object({
  username: z.string().optional(),
  pin: z.string().optional(),
  name: z.string().min(1, 'กรุณากรอกชื่อสายงาน/ลูกข่าย'),
  commissionPercent: z.number().min(0).max(100).optional()
});

const agentUpdateSchema = z.object({
  id: z.string().min(1),
  username: z.string().optional(),
  pin: z.string().optional(),
  name: z.string().optional(),
  commissionPercent: z.number().min(0).max(100).optional()
});

const agentDeleteSchema = z.object({
  id: z.string().min(1)
});

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = urlObj.pathname;

  if (pathname.startsWith('/api/')) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Cookie');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    if (req.headers.origin) {
      const envOrigins = (process.env.ALLOWED_ORIGINS || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      const allowedOrigins = ['http://localhost:8080', 'http://127.0.0.1:8080', ...envOrigins];
      if (allowedOrigins.includes(req.headers.origin) || req.headers.origin.startsWith('http://192.168.')) {
        res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
      }
    }

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const db = getDatabase();

    // Authentication Endpoints
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const ip = getClientIp(req);
      if (isRateLimited(ip)) {
        return sendJson(res, 429, { success: false, message: 'Too many attempts. Please try again later.' });
      }

      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      const { username, pin, role } = body;
      
      let user = null;
      let isValid = false;

      if (role === 'master') {
        isValid = bcrypt.compareSync(pin || '', db.masterPinHash);
        if (isValid) {
          user = { username: 'master', role: 'master', name: 'เจ้ามือใหญ่ (Master)', agentId: 'master' };
        }
      } else {
        const agent = db.agents.find(a => a.username === username || a.name === username || a.id === username);
        if (agent) {
          isValid = bcrypt.compareSync(pin || '', agent.pin);
          if (isValid) {
            user = { username: agent.username || agent.id, role: 'client', name: agent.name, agentId: agent.id, commissionPercent: agent.commissionPercent };
          }
        }
      }

      if (isValid && user) {
        loginAttempts.delete(ip);
        
        const sessionId = crypto.randomBytes(32).toString('hex');
        sessions.set(sessionId, { user, expiresAt: Date.now() + SESSION_MAX_AGE });
        
        res.setHeader('Set-Cookie', `sessionId=${sessionId}; HttpOnly; Path=/; Max-Age=${SESSION_MAX_AGE / 1000}; SameSite=Strict`);
        logAudit('LOGIN_SUCCESS', user.username, ip, `Role: ${user.role}`);

        // Notify Master via Telegram
        telegramBot.notifyMaster(
          `🔓 <b>เข้าสู่ระบบสำเร็จ</b>\n` +
          `• บัญชี: <b>${user.name}</b> (${user.username})\n` +
          `• ระดับ: <code>${user.role}</code>\n` +
          `• IP: <code>${ip}</code>\n` +
          `• เวลา: ${new Date().toLocaleString('th-TH')}`
        );

        return sendJson(res, 200, { success: true, user });
      } else {
        recordFailedLogin(ip);
        logAudit('LOGIN_FAILED', username, ip, 'Invalid credentials');

        const attempts = loginAttempts.get(ip);
        if (attempts && attempts.count >= 5) {
          telegramBot.notifyMaster(
            `🚨 <b>แจ้งเตือนความปลอดภัย (Brute Force Detected)</b>\n` +
            `• IP: <code>${ip}</code>\n` +
            `• เป้าหมาย: <code>${username || 'N/A'}</code>\n` +
            `• ป้อนผิดสะสม: <b>${attempts.count} ครั้ง</b>\n` +
            `• สถานะ: บล็อคชั่วคราว`
          );
        }

        return sendJson(res, 401, { success: false, message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
      }
    }

    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      const cookies = parseCookies(req);
      if (cookies.sessionId) sessions.delete(cookies.sessionId);
      res.setHeader('Set-Cookie', `sessionId=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict`);
      return sendJson(res, 200, { success: true });
    }

    if (pathname === '/api/auth/me' && req.method === 'GET') {
      const session = getSession(req);
      if (session) {
        return sendJson(res, 200, { success: true, user: session.user });
      }
      return sendJson(res, 401, { success: false, message: 'Unauthorized' });
    }

    // --- Forgot PIN & Telegram OTP Endpoints ---
    if (pathname === '/api/auth/forgot-pin' && req.method === 'POST') {
      const ip = getClientIp(req);
      if (otpManager.isRateLimited(ip)) {
        return sendJson(res, 429, { success: false, message: 'ขอรหัส OTP บ่อยเกินไป กรุณารอ 15 นาที' });
      }

      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      const { username, role } = body;

      let targetUser = null;
      let targetChatId = null;

      if (role === 'master' || username === 'master' || username === 'admin') {
        if (!db.masterTelegramChatId) {
          return sendJson(res, 400, { 
            success: false, 
            message: 'ยังไม่ได้ตั้งค่า Telegram สำหรับผู้ดูแลระบบ กรุณาเข้าสู่ระบบผ่าน Localhost หรือติดต่อแอดมิน' 
          });
        }
        targetUser = { id: 'master', name: 'เจ้ามือใหญ่ (Master)', username: 'master', role: 'master' };
        targetChatId = db.masterTelegramChatId;
      } else {
        const agent = (db.agents || []).find(a => a.username === username || a.id === username || a.name === username);
        if (!agent) {
          return sendJson(res, 404, { success: false, message: `ไม่พบชื่อผู้ใช้ "${username}" ในระบบ` });
        }
        if (!agent.telegramChatId) {
          return sendJson(res, 400, { 
            success: false, 
            message: `บัญชี "${agent.name}" ยังไม่ได้ผูก Telegram กรุณาติดต่อเจ้ามือใหญ่เพื่อรีเซ็ตรหัส` 
          });
        }
        targetUser = agent;
        targetChatId = agent.telegramChatId;
      }

      if (otpManager.isRateLimited(targetUser.id || targetUser.username)) {
        return sendJson(res, 429, { success: false, message: 'ขอรหัส OTP สำหรับบัญชีนี้บ่อยเกินไป กรุณารอ 15 นาที' });
      }

      const { requestId, otp, expiresAt } = otpManager.generate(targetUser.id || targetUser.username, ip);

      // Send OTP via Telegram Bot
      const msgText = `🔑 <b>รหัส OTP สำหรับรีเซ็ต PIN:</b> <code>${otp}</code>\n\n` +
        `👤 บัญชี: <b>${targetUser.name}</b>\n` +
        `⏳ รหัสนี้จะหมดอายุภายใน <b>5 นาที</b>\n` +
        `⚠️ หากท่านไม่ได้เป็นผู้ขอรหัส กรุณาตรวจสอบความปลอดภัยทันที`;

      const sendResult = await telegramBot.sendMessage(targetChatId, msgText);
      if (!sendResult.success) {
        return sendJson(res, 500, { 
          success: false, 
          message: `ไม่สามารถส่ง OTP ไปยัง Telegram ได้ (${sendResult.message}) ตรวจสอบว่าได้กด /start ในบอทแล้วหรือยัง` 
        });
      }

      // Mask Telegram Chat ID for security
      const maskedChat = targetChatId.length > 4 
        ? '****' + targetChatId.slice(-4) 
        : '****';

      logAudit('OTP_REQUESTED', targetUser.username || targetUser.id, ip, `Sent to Telegram: ${maskedChat}`);

      return sendJson(res, 200, {
        success: true,
        requestId,
        expiresAt,
        maskedTelegram: maskedChat,
        message: `ส่งรหัส OTP 6 หลักไปยัง Telegram (${maskedChat}) เรียบร้อยแล้ว`
      });
    }

    if (pathname === '/api/auth/verify-otp' && req.method === 'POST') {
      const ip = getClientIp(req);
      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      const { requestId, otp, newPin } = body;

      if (!newPin || String(newPin).trim().length < 4) {
        return sendJson(res, 400, { success: false, message: 'รหัส PIN ใหม่ต้องมีความยาวอย่างน้อย 4 หลัก' });
      }

      const verifyResult = otpManager.verify(requestId, otp);
      if (!verifyResult.valid) {
        logAudit('OTP_VERIFY_FAILED', requestId, ip, verifyResult.message);
        return sendJson(res, 400, { 
          success: false, 
          message: verifyResult.message,
          attemptsLeft: verifyResult.attemptsLeft 
        });
      }

      const userId = verifyResult.userId;
      const hashedPin = bcrypt.hashSync(String(newPin).trim(), 10);
      let resetUser = null;

      if (userId === 'master' || userId === 'admin') {
        db.masterPinHash = hashedPin;
        saveDatabase(db);
        resetUser = { name: 'เจ้ามือใหญ่ (Master)', username: 'master', chatId: db.masterTelegramChatId };
      } else {
        const agent = (db.agents || []).find(a => a.id === userId || a.username === userId);
        if (agent) {
          agent.pin = hashedPin;
          saveDatabase(db);
          resetUser = { name: agent.name, username: agent.username, chatId: agent.telegramChatId };
        }
      }

      if (!resetUser) {
        return sendJson(res, 404, { success: false, message: 'ไม่พบบัญชีผู้ใช้งานในระบบ' });
      }

      logAudit('PIN_RESET_SUCCESS', resetUser.username, ip, 'Reset via Telegram OTP');

      // Send confirmation to user
      if (resetUser.chatId) {
        telegramBot.sendMessage(resetUser.chatId, `✅ <b>เปลี่ยนรหัส PIN สำเร็จ!</b>\nบัญชี <b>${resetUser.name}</b> ได้ทำการตั้งรหัส PIN ใหม่เรียบร้อยแล้ว`);
      }

      // Notify master
      telegramBot.notifyMaster(`ℹ️ <b>แจ้งเตือน:</b> มีการรีเซ็ตรหัส PIN ของ <b>${resetUser.name}</b> (${resetUser.username}) ผ่าน Telegram OTP (IP: ${ip})`);

      return sendJson(res, 200, { success: true, message: 'ตั้งรหัส PIN ใหม่เรียบร้อยแล้ว ท่านสามารถเข้าสู่ระบบด้วย PIN ใหม่ได้ทันที' });
    }

    // Middleware: requireAuth
    const session = getSession(req);
    if (!session) {
      return sendJson(res, 401, { success: false, message: 'Unauthorized' });
    }
    const currentUser = session.user;

    // Agent Management
    if (pathname === '/api/agents/list' && req.method === 'GET') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      
      const safeAgents = db.agents.map(a => {
        const { pin, ...rest } = a; // DTO - remove pin
        return rest;
      });
      return sendJson(res, 200, { success: true, agents: safeAgents });
    }

    if (pathname === '/api/agents/create' && req.method === 'POST') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      
      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      
      const parsed = agentCreateSchema.safeParse(body);
      if (!parsed.success) return sendJson(res, 400, { success: false, message: parsed.error.issues[0].message || 'Invalid data' });
      const { username, pin, name, commissionPercent } = parsed.data;

      const newAgent = {
        id: `agent_${Date.now()}`,
        username: username || `user_${Date.now()}`,
        pin: bcrypt.hashSync(pin || crypto.randomInt(1000, 9999).toString(), 10),
        name,
        commissionPercent: parseFloat(commissionPercent || 0)
      };

      db.agents.push(newAgent);
      saveDatabase(db);

      const { pin: _, ...safeAgent } = newAgent;
      return sendJson(res, 200, { success: true, agent: safeAgent });
    }

    if (pathname === '/api/agents/update' && req.method === 'POST') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      
      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      const { id, username, pin, name, commissionPercent, telegramChatId } = body;
      
      const agent = db.agents.find(a => a.id === id);
      if (agent) {
        if (name) agent.name = name;
        if (username) agent.username = username;
        if (pin) agent.pin = bcrypt.hashSync(pin, 10);
        if (commissionPercent !== undefined) agent.commissionPercent = parseFloat(commissionPercent);
        if (telegramChatId !== undefined) agent.telegramChatId = String(telegramChatId).trim();
        saveDatabase(db);
        
        const { pin: _, ...safeAgent } = agent;
        return sendJson(res, 200, { success: true, agent: safeAgent });
      } else {
        return sendJson(res, 404, { success: false, message: 'ไม่พบสายงานนี้' });
      }
    }

    if (pathname === '/api/agents/delete' && req.method === 'POST') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      
      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      const parsed = agentDeleteSchema.safeParse(body);
      if (!parsed.success) return sendJson(res, 400, { success: false, message: 'Invalid data' });
      const { id } = parsed.data;
      
      const idx = db.agents.findIndex(a => a.id === id);
      if (idx !== -1) {
        db.agents.splice(idx, 1);
        saveDatabase(db);
        return sendJson(res, 200, { success: true, message: 'ลบสายงานเรียบร้อย' });
      } else {
        return sendJson(res, 404, { success: false, message: 'ไม่พบสายงานนี้' });
      }
    }

    // Authenticated User PIN Change (Self)
    if (pathname === '/api/auth/change-pin' && req.method === 'POST') {
      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      const { oldPin, newPin } = body;
      const ip = getClientIp(req);

      if (!newPin || String(newPin).trim().length < 4) {
        return sendJson(res, 400, { success: false, message: 'รหัส PIN ใหม่ต้องมีความยาวอย่างน้อย 4 หลัก' });
      }

      let isOldValid = false;
      let targetChatId = null;

      if (currentUser.role === 'master') {
        isOldValid = bcrypt.compareSync(oldPin || '', db.masterPinHash);
        if (isOldValid) {
          db.masterPinHash = bcrypt.hashSync(String(newPin).trim(), 10);
          saveDatabase(db);
          targetChatId = db.masterTelegramChatId;
        }
      } else {
        const agent = (db.agents || []).find(a => a.id === currentUser.agentId || a.username === currentUser.username);
        if (agent) {
          isOldValid = bcrypt.compareSync(oldPin || '', agent.pin);
          if (isOldValid) {
            agent.pin = bcrypt.hashSync(String(newPin).trim(), 10);
            saveDatabase(db);
            targetChatId = agent.telegramChatId;
          }
        }
      }

      if (!isOldValid) {
        logAudit('CHANGE_PIN_FAILED', currentUser.username, ip, 'Wrong old PIN');
        return sendJson(res, 400, { success: false, message: 'รหัส PIN เดิมไม่ถูกต้อง' });
      }

      logAudit('CHANGE_PIN_SUCCESS', currentUser.username, ip, 'Changed successfully');

      if (targetChatId) {
        telegramBot.sendMessage(targetChatId, `🔄 <b>เปลี่ยนรหัส PIN เรียบร้อยแล้ว</b>\nบัญชี <b>${currentUser.name}</b> ได้เปลี่ยนรหัส PIN ผ่านหน้าตั้งค่าเมื่อ ${new Date().toLocaleString('th-TH')}`);
      }

      telegramBot.notifyMaster(`ℹ️ <b>เปลี่ยน PIN:</b> บัญชี <b>${currentUser.name}</b> (${currentUser.username}) เปลี่ยน PIN สำเร็จ (IP: ${ip})`);

      return sendJson(res, 200, { success: true, message: 'เปลี่ยนรหัส PIN สำเร็จเรียบร้อย' });
    }

    // Master Reset Agent PIN
    if (pathname === '/api/agents/reset-pin' && req.method === 'POST') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      
      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      const { agentId, newPin } = body;

      const agent = (db.agents || []).find(a => a.id === agentId);
      if (!agent) return sendJson(res, 404, { success: false, message: 'ไม่พบสายงานนี้' });

      agent.pin = bcrypt.hashSync(newPin || '1234', 10);
      saveDatabase(db);

      logAudit('MASTER_RESET_AGENT_PIN', agent.username || agent.id, getClientIp(req), `Reset by ${currentUser.username}`);

      if (agent.telegramChatId) {
        telegramBot.sendMessage(agent.telegramChatId, `🔑 <b>แจ้งเตือน:</b> รหัส PIN ของท่านถูกรีเซ็ตโดยผู้ดูแลระบบเป็น: <code>${newPin || '1234'}</code>`);
      }

      return sendJson(res, 200, { success: true, message: `รีเซ็ตรหัส PIN ของ ${agent.name} เรียบร้อยแล้ว` });
    }

    // Telegram Bot Settings Endpoints
    if (pathname === '/api/settings/telegram' && req.method === 'GET') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      return sendJson(res, 200, {
        success: true,
        telegramBotToken: db.telegramBotToken ? '••••••••' + db.telegramBotToken.slice(-6) : '',
        hasToken: !!db.telegramBotToken,
        masterTelegramChatId: db.masterTelegramChatId || ''
      });
    }

    if (pathname === '/api/settings/telegram' && req.method === 'POST') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      
      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      const { telegramBotToken, masterTelegramChatId } = body;

      if (telegramBotToken && !telegramBotToken.startsWith('••••••••')) {
        db.telegramBotToken = telegramBotToken.trim();
      }
      if (masterTelegramChatId !== undefined) {
        db.masterTelegramChatId = String(masterTelegramChatId).trim();
      }
      saveDatabase(db);

      // Re-init bot
      telegramBot.setCredentials(db.telegramBotToken, db.masterTelegramChatId);

      // Send test greeting if configured
      if (db.masterTelegramChatId) {
        telegramBot.notifyMaster('🤖 <b>เชื่อมต่อ Telegram Bot กับระบบไทยพลัสสำเร็จ!</b>\nพร้อมรับรหัส OTP และการแจ้งเตือนความปลอดภัย');
      }

      return sendJson(res, 200, { success: true, message: 'บันทึกการตั้งค่า Telegram Bot เรียบร้อยแล้ว' });
    }

    // Vault/Backup Endpoints
    if (pathname === '/api/vault/backup' && req.method === 'POST') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      
      let body;
      try { body = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      const { vaultData, filename } = body;
      
      const backupDir = path.join(__dirname, 'data', 'backups');
      if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
      
      // Sanitization SEC-005
      let safeFilename = `lotto_vault_backup_${new Date().toISOString().split('T')[0]}_${Date.now()}.dat`;
      if (filename) {
        const base = path.basename(filename);
        if (/^[a-zA-Z0-9_\-\.]+$/.test(base) && base.endsWith('.dat')) {
          safeFilename = base;
        }
      }
      
      fs.writeFileSync(path.join(backupDir, safeFilename), vaultData || '', 'utf8');
      return sendJson(res, 200, { success: true, filename: safeFilename });
    }

    if (pathname === '/api/vault/list' && req.method === 'GET') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      
      const backupDir = path.join(__dirname, 'data', 'backups');
      if (!fs.existsSync(backupDir)) return sendJson(res, 200, { success: true, files: [] });
      
      const files = fs.readdirSync(backupDir).filter(f => f.endsWith('.dat'));
      return sendJson(res, 200, { success: true, files });
    }

    // Slips
    if (pathname === '/api/slips/submit' && req.method === 'POST') {
      let slipData;
      try { slipData = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      
      const parsed = slipSchema.safeParse(slipData);
      if (!parsed.success) return sendJson(res, 400, { success: false, message: 'ข้อมูลโพยไม่ถูกต้อง' });
      slipData = parsed.data;
      
      // Trust session for owner
      slipData.submittedBy = currentUser.agentId;
      if (!slipData.id) slipData.id = `slip_${Date.now()}`;
      if (!slipData.createdAt) slipData.createdAt = new Date().toISOString();

      db.slips.unshift(slipData);
      saveDatabase(db);
      return sendJson(res, 200, { success: true, slip: slipData });
    }

    if (pathname === '/api/slips/sync' && req.method === 'GET') {
      let resultSlips = db.slips;
      
      if (currentUser.role !== 'master') {
        resultSlips = db.slips.filter(s => s.agentId === currentUser.agentId || s.submittedBy === currentUser.agentId);
      }

      return sendJson(res, 200, { success: true, slips: resultSlips });
    }

    if (pathname === '/api/hedge/list' && req.method === 'GET') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      return sendJson(res, 200, { success: true, hedges: db.hedges || [] });
    }

    if (pathname === '/api/hedge/save' && req.method === 'POST') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      let hedgeData;
      try { hedgeData = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      
      if (!db.hedges) db.hedges = [];
      if (!hedgeData.id) hedgeData.id = `HDG_${Date.now()}`;
      if (!hedgeData.timestamp) hedgeData.timestamp = new Date().toISOString();
      hedgeData.status = 'PENDING';
      
      db.hedges.push(hedgeData);
      saveDatabase(db);
      return sendJson(res, 200, { success: true, hedge: hedgeData });
    }

    if (pathname === '/api/hedge/settle' && req.method === 'POST') {
      if (currentUser.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });
      let settleData;
      try { settleData = await parseRequestBody(req); } catch(e) { return sendJson(res, 400, { success: false, message: 'Invalid payload' }); }
      
      if (!db.hedges) db.hedges = [];
      const winningNumbers = settleData.winningNumbers || {}; 
      
      db.hedges.forEach(h => {
        h.isSettled = true;
        h.status = 'LOSE';
        h.winAmount = 0;
        const wns = winningNumbers[h.typeLabel] || [];
        if (wns.includes(h.number)) {
          h.status = 'WIN';
          h.winAmount = h.amount * (h.payoutRate || 1);
        }
      });
      saveDatabase(db);
      return sendJson(res, 200, { success: true, hedges: db.hedges });
    }

    return sendJson(res, 404, { success: false, message: 'API Endpoint Not Found' });
  }

  // Static File Serving
  let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  
  if (safePath.startsWith('/data') || safePath.startsWith('/logs') || safePath.startsWith('/node_modules') || safePath.startsWith('/.')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('403 Forbidden');
  }

  let filePath = path.join(__dirname, safePath === '/' || safePath === '\\' ? 'index.html' : safePath);
  const ext = path.extname(filePath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('500 Internal Server Error');
      }
    } else {
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
      
      // Phase 4: CSP
      if (ext === '.html') {
        res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://npmcdn.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://npmcdn.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data:;");
      }
      
      res.writeHead(200);
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`🚀 ThaiPlus Server running at http://localhost:${PORT}`);
});
