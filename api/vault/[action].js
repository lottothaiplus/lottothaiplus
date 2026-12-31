const path = require('path');
const { getSupabase } = require('../_lib/supabase');
const { applyCorsAndHeaders, sendJson, getClientIp, getAction, parseJsonBody } = require('../_lib/http');
const { requireMaster } = require('../_lib/auth');
const { logAudit } = require('../_lib/audit');

function sanitizeVaultFilename(input) {
  const fallback = `lotto_vault_backup_${new Date().toISOString().split('T')[0]}_${Date.now()}.dat`;
  if (!input || typeof input !== 'string') return fallback;
  const base = path.basename(input.trim());
  if (/^[a-zA-Z0-9_\-.]+$/.test(base) && base.endsWith('.dat') && base.length <= 120) {
    return base;
  }
  return fallback;
}

module.exports = async function handler(req, res) {
  if (applyCorsAndHeaders(req, res)) return;

  const user = await requireMaster(req, res);
  if (!user) return;

  const action = getAction(req);
  const supabase = getSupabase();

  try {
    if (action === 'backup' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const vaultData = typeof body?.vaultData === 'string' ? body.vaultData : '';
      if (!vaultData) {
        return sendJson(res, 400, { success: false, message: 'Missing vaultData payload' });
      }

      const filename = sanitizeVaultFilename(body?.filename);
      const { error } = await supabase.from('vault_backups').upsert({
        filename,
        payload: vaultData,
        created_by: user.username
      });

      if (error) return sendJson(res, 500, { success: false, message: 'ไม่สามารถสำรองข้อมูล Vault ได้' });

      await logAudit('VAULT_BACKUP', user.username, getClientIp(req), `Saved ${filename}`);
      return sendJson(res, 200, { success: true, filename });
    }

    if (action === 'list' && req.method === 'GET') {
      const { data, error } = await supabase
        .from('vault_backups')
        .select('id, filename, created_by, created_at')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) return sendJson(res, 500, { success: false, message: 'ไม่สามารถโหลดรายการ Backup ได้' });
      return sendJson(res, 200, {
        success: true,
        files: (data || []).map(r => r.filename),
        backups: data || []
      });
    }

    if (action === 'restore' && req.method === 'GET') {
      const urlObj = new URL(req.url, 'http://localhost');
      const filename = urlObj.searchParams.get('filename');
      if (!filename) return sendJson(res, 400, { success: false, message: 'Missing filename' });

      const { data, error } = await supabase
        .from('vault_backups')
        .select('filename, payload, created_at')
        .eq('filename', path.basename(filename))
        .maybeSingle();

      if (error || !data) return sendJson(res, 404, { success: false, message: 'ไม่พบไฟล์ Backup' });
      return sendJson(res, 200, { success: true, backup: data });
    }

    return sendJson(res, 404, { success: false, message: 'Vault endpoint not found' });
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, { success: false, message: status < 500 ? err.message : 'Internal server error' });
  }
};
