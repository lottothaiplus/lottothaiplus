const crypto = require('crypto');
const { getSupabase } = require('../_lib/supabase');
const { applyCorsAndHeaders, sendJson, getAction, parseJsonBody } = require('../_lib/http');
const { requireMaster } = require('../_lib/auth');
const { getMasterTelegramChatId, notifyMaster, handleTelegramUpdate } = require('../_lib/telegram');

function isValidWebhookSecret(req) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expected) return false;
  const provided = String(req.headers['x-telegram-bot-api-secret-token'] || '');
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

module.exports = async function handler(req, res) {
  if (applyCorsAndHeaders(req, res)) return;

  const action = getAction(req);

  try {
    if (action === 'webhook' && req.method === 'POST') {
      if (!isValidWebhookSecret(req)) {
        return sendJson(res, 401, { success: false, message: 'Invalid webhook secret' });
      }
      const update = await parseJsonBody(req);
      await handleTelegramUpdate(update);
      return sendJson(res, 200, { ok: true });
    }

    if (action === 'settings') {
      const user = await requireMaster(req, res);
      if (!user) return;

      if (req.method === 'GET') {
        const masterTelegramChatId = await getMasterTelegramChatId();
        const hasToken = Boolean(process.env.TELEGRAM_BOT_TOKEN);
        return sendJson(res, 200, {
          success: true,
          hasToken,
          telegramBotToken: hasToken ? '•••••••• (Configured via Environment Variable)' : '',
          masterTelegramChatId,
          webhookConfigured: Boolean(process.env.TELEGRAM_WEBHOOK_SECRET)
        });
      }

      if (req.method === 'POST') {
        const body = await parseJsonBody(req);
        const chatId = body?.masterTelegramChatId !== undefined ? String(body.masterTelegramChatId).trim() : undefined;
        const supabase = getSupabase();

        if (chatId !== undefined) {
          await supabase.from('app_settings').upsert({
            key: 'telegram_master_chat_id',
            value: { chatId }
          });
          await supabase.from('agents').update({ telegram_chat_id: chatId || null }).eq('role', 'master');
        }

        if (chatId && process.env.TELEGRAM_BOT_TOKEN) {
          await notifyMaster('<b>เชื่อมต่อ Telegram Bot กับระบบไทยพลัส (Cloud) สำเร็จ!</b>');
        }

        return sendJson(res, 200, {
          success: true,
          message: process.env.TELEGRAM_BOT_TOKEN
            ? 'บันทึก Master Telegram Chat ID เรียบร้อยแล้ว'
            : 'บันทึก Master Chat ID แล้ว (กรุณาตั้งค่า TELEGRAM_BOT_TOKEN ใน Vercel Environment Variables)'
        });
      }
    }

    return sendJson(res, 404, { success: false, message: 'Telegram endpoint not found' });
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, { success: false, message: status < 500 ? err.message : 'Internal server error' });
  }
};
