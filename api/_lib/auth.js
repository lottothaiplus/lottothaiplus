const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { getSupabase } = require('./supabase');
const { getClientIp, sendJson } = require('./http');

const SESSION_COOKIE_NAME = 'sessionId';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function isSecureCookie() {
  return process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
}

function hashToken(rawToken) {
  const secret = process.env.SESSION_SECRET;
  if (secret) {
    return crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
  }
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function hashPin(pin) {
  return bcrypt.hashSync(String(pin).trim(), 10);
}

function verifyPin(pin, pinHash) {
  if (!pin || !pinHash) return false;
  return bcrypt.compareSync(String(pin).trim(), String(pinHash));
}

function parseCookies(req) {
  const out = {};
  const header = req.headers.cookie;
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function toSafeAgent(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    name: row.name,
    commissionPercent: Number(row.commission_percent || 0),
    parentId: row.parent_id || null,
    level: Number(row.level || 1),
    telegramChatId: row.telegram_chat_id || '',
    isActive: row.is_active !== false
  };
}

function toSessionUser(row) {
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    name: row.name,
    agentId: row.id,
    commissionPercent: Number(row.commission_percent || 0)
  };
}

function buildCookieHeader(value, maxAgeSeconds) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${value}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    'SameSite=Strict'
  ];
  if (isSecureCookie()) attrs.push('Secure');
  return attrs.join('; ');
}

async function createSession(req, res, agentRow) {
  const supabase = getSupabase();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

  const { error } = await supabase.from('sessions').insert({
    token_hash: tokenHash,
    agent_id: agentRow.id,
    role: agentRow.role,
    ip: getClientIp(req),
    user_agent: String(req.headers['user-agent'] || '').slice(0, 255),
    expires_at: expiresAt
  });

  if (error) throw new Error(`Failed to create session: ${error.message}`);

  res.setHeader('Set-Cookie', buildCookieHeader(rawToken, Math.floor(SESSION_TTL_MS / 1000)));
  return toSessionUser(agentRow);
}

async function clearSession(req, res) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (rawToken) {
    try {
      const supabase = getSupabase();
      await supabase.from('sessions').delete().eq('token_hash', hashToken(rawToken));
    } catch (err) {
      console.error('[Auth] Failed to delete session:', err.message);
    }
  }
  res.setHeader('Set-Cookie', buildCookieHeader('', 0));
}

async function getSessionUser(req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;

  const supabase = getSupabase();
  const tokenHash = hashToken(rawToken);

  const { data: session, error } = await supabase
    .from('sessions')
    .select('id, agent_id, role, expires_at')
    .eq('token_hash', tokenHash)
    .maybeSingle();

  if (error || !session) return null;

  if (new Date(session.expires_at).getTime() <= Date.now()) {
    await supabase.from('sessions').delete().eq('id', session.id);
    return null;
  }

  const { data: agent, error: agentErr } = await supabase
    .from('agents')
    .select('id, username, role, name, commission_percent, is_active')
    .eq('id', session.agent_id)
    .maybeSingle();

  if (agentErr || !agent || agent.is_active === false) {
    return null;
  }

  return toSessionUser(agent);
}

async function requireAuth(req, res) {
  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { success: false, message: 'Unauthorized' });
    return null;
  }
  return user;
}

async function requireMaster(req, res) {
  const user = await requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'master') {
    sendJson(res, 403, { success: false, message: 'Forbidden' });
    return null;
  }
  return user;
}

async function isLoginRateLimited(ip) {
  const supabase = getSupabase();
  const { data } = await supabase
    .from('login_attempts')
    .select('attempt_count, last_attempt_at, locked_until')
    .eq('ip', ip)
    .maybeSingle();

  if (!data) return false;
  if (data.locked_until && new Date(data.locked_until).getTime() > Date.now()) {
    return true;
  }
  return false;
}

async function recordFailedLogin(ip) {
  const supabase = getSupabase();
  const now = Date.now();
  const { data } = await supabase
    .from('login_attempts')
    .select('attempt_count, last_attempt_at, locked_until')
    .eq('ip', ip)
    .maybeSingle();

  let count = 1;
  if (data) {
    const lastMs = new Date(data.last_attempt_at).getTime();
    const expiredWindow = now - lastMs > 5 * 60 * 1000 && (!data.locked_until || new Date(data.locked_until).getTime() <= now);
    count = expiredWindow ? 1 : Number(data.attempt_count || 0) + 1;
  }

  let lockedUntil = null;
  if (count >= 20) lockedUntil = new Date(now + 24 * 60 * 60 * 1000).toISOString();
  else if (count >= 10) lockedUntil = new Date(now + 60 * 60 * 1000).toISOString();
  else if (count >= 5) lockedUntil = new Date(now + 15 * 60 * 1000).toISOString();

  await supabase.from('login_attempts').upsert({
    ip,
    attempt_count: count,
    last_attempt_at: new Date(now).toISOString(),
    locked_until: lockedUntil
  });

  return count;
}

async function clearFailedLogins(ip) {
  const supabase = getSupabase();
  await supabase.from('login_attempts').delete().eq('ip', ip);
}

module.exports = {
  hashPin,
  verifyPin,
  hashToken,
  toSafeAgent,
  createSession,
  clearSession,
  getSessionUser,
  requireAuth,
  requireMaster,
  isLoginRateLimited,
  recordFailedLogin,
  clearFailedLogins
};
