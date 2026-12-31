const crypto = require('crypto');
const { z } = require('zod');
const { getSupabase } = require('../_lib/supabase');
const { applyCorsAndHeaders, sendJson, getClientIp, getAction, parseJsonBody } = require('../_lib/http');
const { hashPin, toSafeAgent, requireMaster } = require('../_lib/auth');
const { logAudit } = require('../_lib/audit');
const { sendTelegramMessage } = require('../_lib/telegram');

const createSchema = z.object({
  id: z.string().trim().min(1).max(64).optional(),
  username: z.string().trim().min(1).max(64).optional(),
  pin: z.string().trim().min(4).max(32).optional(),
  name: z.string().trim().min(1, 'กรุณากรอกชื่อสายงาน/ลูกข่าย').max(120),
  commissionPercent: z.coerce.number().min(0).max(100).default(0),
  parentId: z.string().trim().nullable().optional(),
  level: z.coerce.number().int().min(1).max(10).optional(),
  telegramChatId: z.string().trim().max(64).optional()
});

const updateSchema = z.object({
  id: z.string().trim().min(1),
  username: z.string().trim().min(1).max(64).optional(),
  pin: z.string().trim().min(4).max(32).optional(),
  name: z.string().trim().min(1).max(120).optional(),
  commissionPercent: z.coerce.number().min(0).max(100).optional(),
  parentId: z.string().trim().nullable().optional(),
  level: z.coerce.number().int().min(1).max(10).optional(),
  telegramChatId: z.string().trim().max(64).optional()
});

const deleteSchema = z.object({
  id: z.string().trim().min(1)
});

const resetPinSchema = z.object({
  agentId: z.string().trim().min(1),
  newPin: z.string().trim().min(4, 'รหัส PIN ใหม่ต้องมีอย่างน้อย 4 หลัก').max(32)
});

module.exports = async function handler(req, res) {
  if (applyCorsAndHeaders(req, res)) return;

  const user = await requireMaster(req, res);
  if (!user) return;

  const action = getAction(req);
  const supabase = getSupabase();

  try {
    if (action === 'list' && req.method === 'GET') {
      const { data, error } = await supabase
        .from('agents')
        .select('id, username, role, name, commission_percent, parent_id, level, telegram_chat_id, is_active')
        .eq('is_active', true)
        .order('level', { ascending: true })
        .order('created_at', { ascending: true });

      if (error) return sendJson(res, 500, { success: false, message: 'ไม่สามารถโหลดข้อมูลสายงานได้' });
      return sendJson(res, 200, { success: true, agents: (data || []).map(toSafeAgent) });
    }

    if (action === 'create' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const parsed = createSchema.safeParse(body);
      if (!parsed.success) {
        return sendJson(res, 400, { success: false, message: parsed.error.issues[0]?.message || 'ข้อมูลสายงานไม่ถูกต้อง' });
      }

      const d = parsed.data;
      const generatedPin = d.pin || String(crypto.randomInt(100000, 1000000));
      const newId = d.id || `agent_${Date.now()}`;
      const newUsername = d.username || `user_${Date.now()}`;

      let level = d.level || 1;
      if (d.parentId && !d.level) {
        const { data: parent } = await supabase.from('agents').select('level').eq('id', d.parentId).maybeSingle();
        if (parent) level = Number(parent.level || 1) + 1;
      }

      const { data, error } = await supabase
        .from('agents')
        .insert({
          id: newId,
          username: newUsername,
          pin_hash: hashPin(generatedPin),
          role: 'client',
          name: d.name,
          commission_percent: d.commissionPercent,
          parent_id: d.parentId || null,
          level,
          telegram_chat_id: d.telegramChatId || null,
          is_active: true
        })
        .select('id, username, role, name, commission_percent, parent_id, level, telegram_chat_id, is_active')
        .single();

      if (error) {
        const isDup = error.code === '23505';
        return sendJson(res, isDup ? 409 : 500, {
          success: false,
          message: isDup ? 'ชื่อผู้ใช้ (username) นี้มีอยู่ในระบบแล้ว' : 'ไม่สามารถสร้างสายงานได้'
        });
      }

      await logAudit('AGENT_CREATED', user.username, getClientIp(req), `Created agent ${data.username}`);
      return sendJson(res, 200, {
        success: true,
        agent: toSafeAgent(data),
        ...(d.pin ? {} : { generatedPin })
      });
    }

    if (action === 'update' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const parsed = updateSchema.safeParse(body);
      if (!parsed.success) {
        return sendJson(res, 400, { success: false, message: parsed.error.issues[0]?.message || 'ข้อมูลอัปเดตไม่ถูกต้อง' });
      }

      const d = parsed.data;
      const updates = {};
      if (d.name !== undefined) updates.name = d.name;
      if (d.username !== undefined) updates.username = d.username;
      if (d.commissionPercent !== undefined) updates.commission_percent = d.commissionPercent;
      if (d.parentId !== undefined) updates.parent_id = d.parentId || null;
      if (d.level !== undefined) updates.level = d.level;
      if (d.telegramChatId !== undefined) updates.telegram_chat_id = d.telegramChatId || null;
      if (d.pin) updates.pin_hash = hashPin(d.pin);

      const { data, error } = await supabase
        .from('agents')
        .update(updates)
        .eq('id', d.id)
        .select('id, username, role, name, commission_percent, parent_id, level, telegram_chat_id, is_active')
        .maybeSingle();

      if (error) return sendJson(res, 500, { success: false, message: 'ไม่สามารถอัปเดตสายงานได้' });
      if (!data) return sendJson(res, 404, { success: false, message: 'ไม่พบสายงานนี้' });

      if (d.pin) {
        await supabase.from('sessions').delete().eq('agent_id', d.id);
      }

      await logAudit('AGENT_UPDATED', user.username, getClientIp(req), `Updated agent ${data.username}`);
      return sendJson(res, 200, { success: true, agent: toSafeAgent(data) });
    }

    if (action === 'delete' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const parsed = deleteSchema.safeParse(body);
      if (!parsed.success) return sendJson(res, 400, { success: false, message: 'ข้อมูลไม่ถูกต้อง' });

      if (parsed.data.id === user.agentId) {
        return sendJson(res, 400, { success: false, message: 'ไม่สามารถลบบัญชีผู้ดูแลระบบที่กำลังใช้งานอยู่ได้' });
      }

      const { data: target } = await supabase
        .from('agents')
        .select('id, role, username')
        .eq('id', parsed.data.id)
        .maybeSingle();

      if (!target) return sendJson(res, 404, { success: false, message: 'ไม่พบสายงานนี้' });
      if (target.role === 'master') {
        return sendJson(res, 400, { success: false, message: 'ไม่สามารถลบบัญชี Master ได้' });
      }

      await supabase.from('agents').update({ parent_id: null }).eq('parent_id', target.id);
      await supabase.from('sessions').delete().eq('agent_id', target.id);
      await supabase.from('agents').delete().eq('id', target.id);

      await logAudit('AGENT_DELETED', user.username, getClientIp(req), `Deleted agent ${target.username}`);
      return sendJson(res, 200, { success: true, message: 'ลบสายงานเรียบร้อย' });
    }

    if (action === 'reset-pin' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const parsed = resetPinSchema.safeParse(body);
      if (!parsed.success) {
        return sendJson(res, 400, { success: false, message: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' });
      }

      const { agentId, newPin } = parsed.data;
      const { data: agent } = await supabase
        .from('agents')
        .select('id, username, name, telegram_chat_id')
        .eq('id', agentId)
        .maybeSingle();

      if (!agent) return sendJson(res, 404, { success: false, message: 'ไม่พบสายงานนี้' });

      await supabase.from('agents').update({ pin_hash: hashPin(newPin) }).eq('id', agent.id);
      await supabase.from('sessions').delete().eq('agent_id', agent.id);
      await logAudit('MASTER_RESET_AGENT_PIN', agent.username, getClientIp(req), `Reset by ${user.username}`);

      if (agent.telegram_chat_id) {
        await sendTelegramMessage(
          agent.telegram_chat_id,
          `<b>แจ้งเตือน:</b> รหัส PIN ของบัญชี <b>${agent.name}</b> ถูกรีเซ็ตโดยผู้ดูแลระบบแล้ว กรุณาติดต่อผู้ดูแลระบบเพื่อรับรหัสใหม่`
        );
      }

      return sendJson(res, 200, { success: true, message: `รีเซ็ตรหัส PIN ของ ${agent.name} เรียบร้อยแล้ว` });
    }

    return sendJson(res, 404, { success: false, message: 'Agents endpoint not found' });
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, { success: false, message: status < 500 ? err.message : 'Internal server error' });
  }
};
