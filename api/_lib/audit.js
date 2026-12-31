const { getSupabase } = require('./supabase');

async function logAudit(action, username, ip, details = '') {
  try {
    const supabase = getSupabase();
    await supabase.from('audit_logs').insert({
      action: String(action || 'UNKNOWN'),
      username: username ? String(username) : null,
      ip: ip ? String(ip) : null,
      details: String(details || '')
    });
  } catch (err) {
    console.error('[Audit] Failed to record audit log:', err.message);
  }
}

module.exports = { logAudit };
