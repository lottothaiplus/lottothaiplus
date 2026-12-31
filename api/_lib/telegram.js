const { getSupabase } = require('./supabase');

async function getMasterTelegramChatId() {
  if (process.env.TELEGRAM_MASTER_CHAT_ID) {
    return String(process.env.TELEGRAM_MASTER_CHAT_ID).trim();
  }
  try {
    const supabase = getSupabase();
    const { data } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', 'telegram_master_chat_id')
      .maybeSingle();

    if (data && data.value && typeof data.value.chatId === 'string') {
      return data.value.chatId.trim();
    }
    const { data: master } = await supabase
      .from('agents')
      .select('telegram_chat_id')
      .eq('role', 'master')
      .maybeSingle();
    return master?.telegram_chat_id || '';
  } catch {
    return '';
  }
}

async function sendTelegramMessage(chatId, text, options = {}) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    return { success: false, message: 'TELEGRAM_BOT_TOKEN is not configured in environment variables' };
  }
  if (!chatId) {
    return { success: false, message: 'Target Telegram Chat ID is missing' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: String(chatId),
        text,
        parse_mode: options.parse_mode || 'HTML',
        disable_web_page_preview: true
      }),
      signal: controller.signal
    });
    const parsed = await res.json();
    if (parsed && parsed.ok) {
      return { success: true, result: parsed.result };
    }
    return { success: false, message: parsed?.description || 'Telegram API error' };
  } catch (err) {
    return { success: false, message: err.name === 'AbortError' ? 'Telegram API timeout' : err.message };
  } finally {
    clearTimeout(timer);
  }
}

async function notifyMaster(text) {
  const chatId = await getMasterTelegramChatId();
  if (!chatId) return { success: false, message: 'Master Chat ID not configured' };
  return sendTelegramMessage(chatId, text);
}

async function handleTelegramUpdate(update) {
  if (!update || !update.message || !update.message.text) return;
  const chatId = String(update.message.chat.id);
  const text = update.message.text.trim();
  const supabase = getSupabase();

  if (text === '/start' || text === '/help') {
    await sendTelegramMessage(
      chatId,
      `<b>ยินดีต้อนรับสู่ระบบไทยพลัส (ThaiPlus Bot)</b>\n\n` +
        `บอทนี้ใช้สำหรับรับรหัส OTP รีเซ็ตรหัส PIN และการแจ้งเตือนความปลอดภัย\n\n` +
        `<b>คำสั่งใช้งาน:</b>\n` +
        `• <code>/link &lt;ชื่อผู้ใช้&gt;</code> เพื่อผูกบัญชี Telegram\n` +
        `• <code>/myid</code> เพื่อดู Telegram Chat ID ของท่าน\n` +
        `• <code>/unlink</code> เพื่อยกเลิกการผูกบัญชี`
    );
    return;
  }

  if (text === '/myid') {
    await sendTelegramMessage(
      chatId,
      `<b>Telegram Chat ID ของท่านคือ:</b> <code>${chatId}</code>\nสามารถคัดลอกไปใส่ในหน้าตั้งค่าสายงานได้ทันที`
    );
    return;
  }

  if (text.startsWith('/link')) {
    const parts = text.split(/\s+/);
    if (parts.length < 2) {
      await sendTelegramMessage(chatId, `กรุณาระบุชื่อผู้ใช้ เช่น <code>/link agent_a</code> หรือ <code>/link master</code>`);
      return;
    }
    const username = parts[1].trim();

    if (username === 'master' || username === 'admin') {
      await supabase.from('app_settings').upsert({
        key: 'telegram_master_chat_id',
        value: { chatId }
      });
      await supabase.from('agents').update({ telegram_chat_id: chatId }).eq('role', 'master');
      await sendTelegramMessage(chatId, `<b>ผูกบัญชีสำเร็จ!</b> บัญชีผู้ดูแลระบบ (Master) เชื่อมต่อกับ Telegram นี้แล้ว`);
      return;
    }

    let { data: agent } = await supabase
      .from('agents')
      .select('id, username, name')
      .eq('username', username)
      .maybeSingle();

    if (!agent) {
      const byId = await supabase
        .from('agents')
        .select('id, username, name')
        .eq('id', username)
        .maybeSingle();
      agent = byId.data || null;
    }

    if (!agent) {
      await sendTelegramMessage(chatId, `ไม่พบชื่อผู้ใช้ "${username}" ในระบบ`);
      return;
    }

    await supabase.from('agents').update({ telegram_chat_id: chatId }).eq('id', agent.id);
    await sendTelegramMessage(chatId, `<b>ผูกบัญชีสำเร็จ!</b> บัญชี <b>${agent.name}</b> (${agent.username}) เชื่อมต่อเรียบร้อยแล้ว`);
    return;
  }

  if (text === '/unlink') {
    await supabase.from('agents').update({ telegram_chat_id: null }).eq('telegram_chat_id', chatId);
    const currentMasterChat = await getMasterTelegramChatId();
    if (currentMasterChat === chatId) {
      await supabase.from('app_settings').upsert({
        key: 'telegram_master_chat_id',
        value: { chatId: '' }
      });
    }
    await sendTelegramMessage(chatId, `ยกเลิกการผูกบัญชี Telegram เรียบร้อยแล้ว`);
  }
}

module.exports = {
  getMasterTelegramChatId,
  sendTelegramMessage,
  notifyMaster,
  handleTelegramUpdate
};
