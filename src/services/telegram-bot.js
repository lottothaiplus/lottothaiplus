/**
 * Telegram Bot Service
 * Integrates with Telegram Bot API directly via native https for alerts and OTP delivery.
 */
const https = require('https');

class TelegramBotService {
  constructor() {
    this.botToken = process.env.TELEGRAM_BOT_TOKEN || null;
    this.masterChatId = process.env.TELEGRAM_MASTER_CHAT_ID || null;
    this.pollingInterval = null;
    this.lastUpdateId = 0;
    this.pendingLinkCodes = new Map(); // code -> { username, role, expiresAt }
    this.onLinkVerifiedCallback = null;
  }

  init(botToken, masterChatId, onLinkVerified) {
    if (botToken) this.botToken = botToken;
    if (masterChatId) this.masterChatId = masterChatId;
    if (onLinkVerified) this.onLinkVerifiedCallback = onLinkVerified;

    if (this.botToken) {
      this.startPolling();
    }
  }

  setCredentials(botToken, masterChatId) {
    this.botToken = botToken || null;
    this.masterChatId = masterChatId || null;
    if (this.botToken) {
      this.startPolling();
    } else {
      this.stopPolling();
    }
  }

  /**
   * Send text message via Telegram Bot API
   */
  async sendMessage(chatId, text, options = {}) {
    if (!this.botToken) {
      console.warn('[TelegramBot] Cannot send message: TELEGRAM_BOT_TOKEN not configured.');
      return { success: false, message: 'Telegram Bot Token not configured' };
    }
    if (!chatId) {
      console.warn('[TelegramBot] Cannot send message: Target chatId is missing.');
      return { success: false, message: 'Target Chat ID is missing' };
    }

    const payload = JSON.stringify({
      chat_id: chatId,
      text: text,
      parse_mode: options.parse_mode || 'HTML',
      disable_web_page_preview: true
    });

    return new Promise((resolve) => {
      const req = https.request({
        hostname: 'api.telegram.org',
        port: 443,
        path: `/bot${this.botToken}/sendMessage`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        },
        timeout: 10000
      }, (res) => {
        let responseData = '';
        res.on('data', chunk => responseData += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(responseData);
            if (parsed.ok) {
              resolve({ success: true, result: parsed.result });
            } else {
              console.error('[TelegramBot] API Error:', parsed.description);
              resolve({ success: false, message: parsed.description });
            }
          } catch (e) {
            resolve({ success: false, message: 'Invalid response from Telegram API' });
          }
        });
      });

      req.on('error', (err) => {
        console.error('[TelegramBot] Network Error:', err.message);
        resolve({ success: false, message: err.message });
      });

      req.on('timeout', () => {
        req.destroy();
        resolve({ success: false, message: 'Telegram API timeout' });
      });

      req.write(payload);
      req.end();
    });
  }

  /**
   * Notify Master Administrator on security/sales events
   */
  async notifyMaster(text, options = {}) {
    if (this.masterChatId) {
      return this.sendMessage(this.masterChatId, text, options);
    }
    return { success: false, message: 'Master Chat ID not configured' };
  }

  /**
   * Start Long Polling to handle /start and /link commands
   */
  startPolling() {
    if (this.pollingInterval) return;
    console.log('[TelegramBot] Starting long-polling service...');

    const poll = async () => {
      if (!this.botToken) return;
      try {
        const updates = await this.getUpdates(this.lastUpdateId + 1);
        if (updates && updates.length > 0) {
          for (const update of updates) {
            this.lastUpdateId = Math.max(this.lastUpdateId, update.update_id);
            await this.handleUpdate(update);
          }
        }
      } catch (err) {
        // Suppress repetitive polling noise
      }
    };

    // Initial poll & recurring interval
    poll();
    this.pollingInterval = setInterval(poll, 4000);
  }

  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
      console.log('[TelegramBot] Polling service stopped.');
    }
  }

  getUpdates(offset = 0) {
    if (!this.botToken) return Promise.resolve([]);
    return new Promise((resolve) => {
      const req = https.request({
        hostname: 'api.telegram.org',
        port: 443,
        path: `/bot${this.botToken}/getUpdates?offset=${offset}&timeout=2`,
        method: 'GET',
        timeout: 8000
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (parsed.ok) {
              resolve(parsed.result);
            } else {
              resolve([]);
            }
          } catch (e) {
            resolve([]);
          }
        });
      });

      req.on('error', () => resolve([]));
      req.on('timeout', () => {
        req.destroy();
        resolve([]);
      });
      req.end();
    });
  }

  async handleUpdate(update) {
    if (!update.message || !update.message.text) return;
    const msg = update.message;
    const chatId = msg.chat.id;
    const text = msg.text.trim();

    if (text === '/start') {
      const welcome = `🇹🇭 <b>ยินดีต้อนรับสู่ระบบไทยพลัส (ThaiPlus Bot)</b>\n\n` +
        `บอทนี้ใช้สำหรับรับรหัส OTP รีเซ็ตรหัส PIN และการแจ้งเตือนความปลอดภัย\n\n` +
        `🔹 <b>คำสั่งใช้งาน:</b>\n` +
        `• <code>/link &lt;ชื่อผู้ใช้&gt;</code> เพื่อผูกบัญชี Telegram กับระบบ\n` +
        `• <code>/myid</code> เพื่อดู Telegram Chat ID ของท่าน\n` +
        `• <code>/help</code> เพื่อดูคำแนะนำ`;
      await this.sendMessage(chatId, welcome);
      return;
    }

    if (text === '/myid') {
      const reply = `🆔 <b>Telegram Chat ID ของท่านคือ:</b> <code>${chatId}</code>\n\n` +
        `ท่านสามารถคัดลอกตัวเลขนี้ไปใส่ในหน้าตั้งค่าสายงานได้ทันที`;
      await this.sendMessage(chatId, reply);
      return;
    }

    if (text.startsWith('/link')) {
      const parts = text.split(/\s+/);
      if (parts.length < 2) {
        await this.sendMessage(chatId, `⚠️ กรุณาระบุชื่อผู้ใช้ เช่น: <code>/link agent_a</code> หรือ <code>/link master</code>`);
        return;
      }
      const username = parts[1].trim();

      // Trigger verification callback with server db
      if (this.onLinkVerifiedCallback) {
        const result = await this.onLinkVerifiedCallback(username, chatId);
        if (result.success) {
          await this.sendMessage(chatId, `✅ <b>ผูกบัญชีสำเร็จ!</b>\nบัญชี <b>${result.name}</b> (${username}) ได้เชื่อมต่อกับ Telegram นี้เรียบร้อยแล้ว`);
        } else {
          await this.sendMessage(chatId, `❌ <b>ผูกบัญชีไม่สำเร็จ:</b> ${result.message}`);
        }
      } else {
        await this.sendMessage(chatId, `⚠️ ระบบเซิร์ฟเวอร์ยังไม่พร้อมเชื่อมต่อ กรุณาลองใหม่อีกครั้ง`);
      }
      return;
    }

    if (text === '/unlink') {
      if (this.onLinkVerifiedCallback) {
        const result = await this.onLinkVerifiedCallback(null, chatId, 'unlink');
        if (result.success) {
          await this.sendMessage(chatId, `🔓 <b>ยกเลิกการผูกบัญชีเรียบร้อยแล้ว</b>`);
        } else {
          await this.sendMessage(chatId, `⚠️ ${result.message || 'ไม่พบบัญชีที่ผูกกับ Telegram นี้'}`);
        }
      }
      return;
    }
  }
}

module.exports = new TelegramBotService();
