const crypto = require('crypto');
const { z } = require('zod');
const { getSupabase } = require('../_lib/supabase');
const { applyCorsAndHeaders, sendJson, getClientIp, getAction, parseJsonBody } = require('../_lib/http');
const {
  hashPin,
  verifyPin,
  hashToken,
  createSession,
  clearSession,
  getSessionUser,
  requireAuth,
  isLoginRateLimited,
  recordFailedLogin,
  clearFailedLogins
} = require('../_lib/auth');
const { logAudit } = require('../_lib/audit');
const { sendTelegramMessage, notifyMaster, getMasterTelegramChatId } = require('../_lib/telegram');

const loginSchema = z.object({
  username: z.string().trim().max(100).optional(),
  pin: z.string().min(1).max(64),
  role: z.enum(['master', 'client']).optional()
});

const forgotPinSchema = z.object({
  username: z.string().trim().max(100).optional(),
  role: z.enum(['master', 'client']).optional()
});

const verifyOtpSchema = z.object({
  requestId: z.string().uuid(),
  otp: z.string().trim().regex(/^\d{6}$/, 'รหัส OTP ต้องเป็นตัวเลข 6 หลัก'),
  newPin: z.string().trim().min(4, 'รหัส PIN ใหม่ต้องมีความยาวอย่างน้อย 4 หลัก').max(32)
});

const changePinSchema = z.object({
  oldPin: z.string().min(1),
  newPin: z.string().trim().min(4, 'รหัส PIN ใหม่ต้องมีความยาวอย่างน้อย 4 หลัก').max(32)
});

async function findAgentByIdentifier(identifier, roleFilter) {
  const supabase = getSupabase();
  if (roleFilter === 'master') {
    const { data } = await supabase
      .from('agents')
      .select('*')
      .eq('role', 'master')
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();
    return data || null;
  }

  const key = String(identifier || '').trim();
  if (!key) return null;

  for (const col of ['username', 'id', 'name']) {
    const { data } = await supabase
      .from('agents')
      .select('*')
      .eq(col, key)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();
    if (data) return data;
  }
  return null;
}

async function isOtpRateLimited(agentId, ip) {
  const supabase = getSupabase();
  const windowStart = new Date(Date.now() - 15 * 60 * 1000).toISOString();

  const [byUser, byIp] = await Promise.all([
    supabase
      .from('otp_requests')
      .select('id', { count: 'exact', head: true })
      .eq('agent_id', agentId)
      .gte('created_at', windowStart),
    supabase
      .from('otp_requests')
      .select('id', { count: 'exact', head: true })
      .eq('created_ip', ip)
      .gte('created_at', windowStart)
  ]);

  return (byUser.count || 0) >= 3 || (byIp.count || 0) >= 5;
}

async function handleLogin(req, res) {
  const ip = getClientIp(req);
  if (await isLoginRateLimited(ip)) {
    return sendJson(res, 429, { success: false, message: 'ลองเข้าสู่ระบบผิดเกินกำหนด กรุณารอสักครู่แล้วลองใหม่' });
  }

  const body = await parseJsonBody(req);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return sendJson(res, 400, { success: false, message: 'ข้อมูลเข้าสู่ระบบไม่ถูกต้อง' });
  }

  const { username, pin, role } = parsed.data;
  const agent = await findAgentByIdentifier(username, role === 'master' ? 'master' : undefined);
  const isValid = Boolean(agent && verifyPin(pin, agent.pin_hash));

  if (!isValid) {
    const count = await recordFailedLogin(ip);
    await logAudit('LOGIN_FAILED', username || role || 'unknown', ip, `Invalid credentials (attempts: ${count})`);
    if (count >= 5) {
      await notifyMaster(
        `<b>แจ้งเตือนความปลอดภัย (Brute Force)</b>\n• IP: <code>${ip}</code>\n• เป้าหมาย: <code>${username || role || 'N/A'}</code>\n• ป้อนผิดสะสม: <b>${count} ครั้ง</b>`
      );
    }
    return sendJson(res, 401, { success: false, message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
  }

  await clearFailedLogins(ip);
  const user = await createSession(req, res, agent);
  await logAudit('LOGIN_SUCCESS', user.username, ip, `Role: ${user.role}`);
  await notifyMaster(
    `<b>เข้าสู่ระบบสำเร็จ</b>\n• บัญชี: <b>${user.name}</b> (${user.username})\n• ระดับ: <code>${user.role}</code>\n• IP: <code>${ip}</code>`
  );

  return sendJson(res, 200, { success: true, user });
}

async function handleLogout(req, res) {
  await clearSession(req, res);
  return sendJson(res, 200, { success: true });
}

async function handleMe(req, res) {
  const user = await getSessionUser(req);
  if (!user) return sendJson(res, 401, { success: false, message: 'Unauthorized' });
  return sendJson(res, 200, { success: true, user });
}

async function handleVerifyPin(req, res) {
  const user = await requireAuth(req, res);
  if (!user) return;
  if (user.role !== 'master') return sendJson(res, 403, { success: false, message: 'Forbidden' });

  const body = await parseJsonBody(req);
  const pin = String(body?.pin || '').trim();
  if (!pin) return sendJson(res, 400, { success: false, message: 'กรุณาระบุรหัส PIN' });

  const supabase = getSupabase();
  const { data: agent } = await supabase
    .from('agents')
    .select('pin_hash')
    .eq('id', user.agentId)
    .maybeSingle();

  const valid = Boolean(agent && verifyPin(pin, agent.pin_hash));
  return sendJson(res, valid ? 200 : 401, { success: valid, message: valid ? 'OK' : 'รหัส PIN ไม่ถูกต้อง' });
}

async function handleForgotPin(req, res) {
  const ip = getClientIp(req);
  const body = await parseJsonBody(req);
  const parsed = forgotPinSchema.safeParse(body);
  if (!parsed.success) {
    return sendJson(res, 400, { success: false, message: 'ข้อมูลคำขอไม่ถูกต้อง' });
  }

  const { username, role } = parsed.data;
  const isMasterTarget = role === 'master' || username === 'master' || username === 'admin';
  const agent = await findAgentByIdentifier(username, isMasterTarget ? 'master' : undefined);

  if (!agent) {
    return sendJson(res, 404, { success: false, message: 'ไม่พบบัญชีผู้ใช้งานในระบบ' });
  }

  let targetChatId = agent.telegram_chat_id;
  if (!targetChatId && agent.role === 'master') {
    targetChatId = await getMasterTelegramChatId();
  }
  if (!targetChatId) {
    return sendJson(res, 400, { success: false, message: 'บัญชีนี้ยังไม่ได้ผูก Telegram สำหรับรับรหัส OTP' });
  }

  if (await isOtpRateLimited(agent.id, ip)) {
    return sendJson(res, 429, { success: false, message: 'ขอรหัส OTP บ่อยเกินไป กรุณารอ 15 นาที' });
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  const supabase = getSupabase();

  const { data: otpRow, error } = await supabase
    .from('otp_requests')
    .insert({
      agent_id: agent.id,
      otp_hash: hashToken(`otp:${otp}`),
      attempts: 0,
      max_attempts: 3,
      created_ip: ip,
      expires_at: expiresAt
    })
    .select('id, expires_at')
    .single();

  if (error) return sendJson(res, 500, { success: false, message: 'ไม่สามารถสร้างคำขอ OTP ได้' });

  const msgText =
    `<b>รหัส OTP สำหรับรีเซ็ต PIN:</b> <code>${otp}</code>\n\n` +
    `• บัญชี: <b>${agent.name}</b>\n` +
    `• หมดอายุภายใน <b>5 นาที</b>`;

  const sent = await sendTelegramMessage(targetChatId, msgText);
  if (!sent.success) {
    await supabase.from('otp_requests').delete().eq('id', otpRow.id);
    return sendJson(res, 500, { success: false, message: `ไม่สามารถส่ง OTP ไปยัง Telegram ได้ (${sent.message})` });
  }

  const maskedTelegram = targetChatId.length > 4 ? `****${targetChatId.slice(-4)}` : '****';
  await logAudit('OTP_REQUESTED', agent.username, ip, `Sent to Telegram: ${maskedTelegram}`);

  return sendJson(res, 200, {
    success: true,
    requestId: otpRow.id,
    expiresAt: otpRow.expires_at,
    maskedTelegram,
    message: `ส่งรหัส OTP 6 หลักไปยัง Telegram (${maskedTelegram}) เรียบร้อยแล้ว`
  });
}

async function handleVerifyOtp(req, res) {
  const ip = getClientIp(req);
  const body = await parseJsonBody(req);
  const parsed = verifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    return sendJson(res, 400, { success: false, message: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' });
  }

  const { requestId, otp, newPin } = parsed.data;
  const supabase = getSupabase();

  const { data: record } = await supabase
    .from('otp_requests')
    .select('*')
    .eq('id', requestId)
    .is('consumed_at', null)
    .maybeSingle();

  if (!record) {
    return sendJson(res, 400, { success: false, message: 'คำขอไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอรหัส OTP ใหม่' });
  }

  if (new Date(record.expires_at).getTime() <= Date.now()) {
    await supabase.from('otp_requests').delete().eq('id', record.id);
    return sendJson(res, 400, { success: false, message: 'รหัส OTP หมดอายุแล้ว กรุณาขอรหัสใหม่' });
  }

  const nextAttempts = Number(record.attempts || 0) + 1;
  if (nextAttempts > Number(record.max_attempts || 3)) {
    await supabase.from('otp_requests').delete().eq('id', record.id);
    return sendJson(res, 400, { success: false, message: 'ป้อนรหัส OTP ผิดเกินจำนวนครั้งที่กำหนด กรุณาขอรหัสใหม่' });
  }

  const expectedHash = hashToken(`otp:${otp}`);
  if (record.otp_hash !== expectedHash) {
    await supabase.from('otp_requests').update({ attempts: nextAttempts }).eq('id', record.id);
    const remaining = Number(record.max_attempts || 3) - nextAttempts;
    await logAudit('OTP_VERIFY_FAILED', record.agent_id, ip, `Attempts left: ${remaining}`);
    return sendJson(res, 400, {
      success: false,
      message: `รหัส OTP ไม่ถูกต้อง (เหลือโอกาสลองอีก ${Math.max(0, remaining)} ครั้ง)`,
      attemptsLeft: Math.max(0, remaining)
    });
  }

  await supabase.from('otp_requests').update({ consumed_at: new Date().toISOString() }).eq('id', record.id);
  await supabase.from('agents').update({ pin_hash: hashPin(newPin) }).eq('id', record.agent_id);
  await supabase.from('sessions').delete().eq('agent_id', record.agent_id);

  const { data: agent } = await supabase
    .from('agents')
    .select('username, name, telegram_chat_id')
    .eq('id', record.agent_id)
    .maybeSingle();

  await logAudit('PIN_RESET_SUCCESS', agent?.username || record.agent_id, ip, 'Reset via Telegram OTP');

  if (agent?.telegram_chat_id) {
    await sendTelegramMessage(agent.telegram_chat_id, `<b>เปลี่ยนรหัส PIN สำเร็จ!</b> บัญชี <b>${agent.name}</b> ตั้งรหัสใหม่เรียบร้อยแล้ว`);
  }
  await notifyMaster(`<b>แจ้งเตือน:</b> รีเซ็ต PIN ของ <b>${agent?.name || record.agent_id}</b> ผ่าน Telegram OTP (IP: ${ip})`);

  return sendJson(res, 200, { success: true, message: 'ตั้งรหัส PIN ใหม่เรียบร้อยแล้ว ท่านสามารถเข้าสู่ระบบด้วย PIN ใหม่ได้ทันที' });
}

async function handleChangePin(req, res) {
  const user = await requireAuth(req, res);
  if (!user) return;

  const ip = getClientIp(req);
  const body = await parseJsonBody(req);
  const parsed = changePinSchema.safeParse(body);
  if (!parsed.success) {
    return sendJson(res, 400, { success: false, message: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' });
  }

  const { oldPin, newPin } = parsed.data;
  const supabase = getSupabase();

  const { data: agent } = await supabase
    .from('agents')
    .select('id, username, name, pin_hash, telegram_chat_id')
    .eq('id', user.agentId)
    .maybeSingle();

  if (!agent || !verifyPin(oldPin, agent.pin_hash)) {
    await logAudit('CHANGE_PIN_FAILED', user.username, ip, 'Wrong old PIN');
    return sendJson(res, 400, { success: false, message: 'รหัส PIN เดิมไม่ถูกต้อง' });
  }

  await supabase.from('agents').update({ pin_hash: hashPin(newPin) }).eq('id', agent.id);
  await logAudit('CHANGE_PIN_SUCCESS', user.username, ip, 'Changed by self');

  if (agent.telegram_chat_id) {
    await sendTelegramMessage(agent.telegram_chat_id, `<b>เปลี่ยนรหัส PIN เรียบร้อยแล้ว</b> (บัญชี ${agent.name})`);
  }
  await notifyMaster(`<b>เปลี่ยน PIN:</b> บัญชี <b>${agent.name}</b> (${agent.username}) เปลี่ยน PIN สำเร็จ (IP: ${ip})`);

  return sendJson(res, 200, { success: true, message: 'เปลี่ยนรหัส PIN สำเร็จเรียบร้อย' });
}

module.exports = async function handler(req, res) {
  if (applyCorsAndHeaders(req, res)) return;

  const action = getAction(req);
  try {
    if (action === 'login' && req.method === 'POST') return await handleLogin(req, res);
    if (action === 'logout' && req.method === 'POST') return await handleLogout(req, res);
    if (action === 'me' && req.method === 'GET') return await handleMe(req, res);
    if (action === 'verify-pin' && req.method === 'POST') return await handleVerifyPin(req, res);
    if (action === 'forgot-pin' && req.method === 'POST') return await handleForgotPin(req, res);
    if (action === 'verify-otp' && req.method === 'POST') return await handleVerifyOtp(req, res);
    if (action === 'change-pin' && req.method === 'POST') return await handleChangePin(req, res);
    return sendJson(res, 404, { success: false, message: 'Auth endpoint not found' });
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, { success: false, message: status < 500 ? err.message : 'Internal server error' });
  }
};
