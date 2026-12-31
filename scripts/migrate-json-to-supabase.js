/**
 * One-time idempotent migration script: data/server_db.json -> Supabase Postgres
 * Usage:
 *   node scripts/migrate-json-to-supabase.js --dry-run
 *   node scripts/migrate-json-to-supabase.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { createClient } = require('@supabase/supabase-js');

function loadDotEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function ensureHash(pinOrHash, fallbackLabel) {
  if (pinOrHash && (pinOrHash.startsWith('$2a$') || pinOrHash.startsWith('$2b$'))) {
    return { hash: pinOrHash, generated: null };
  }
  if (pinOrHash && String(pinOrHash).trim().length >= 4) {
    return { hash: bcrypt.hashSync(String(pinOrHash).trim(), 10), generated: null };
  }
  const generated = String(crypto.randomInt(100000, 1000000));
  console.log(`[GENERATED PIN] ${fallbackLabel}: ${generated} (save securely; shown once)`);
  return { hash: bcrypt.hashSync(generated, 10), generated };
}

async function main() {
  loadDotEnv();
  const isDryRun = process.argv.includes('--dry-run');

  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!isDryRun && (!url || !serviceKey)) {
    console.error('[ERROR] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment or .env');
    process.exit(1);
  }

  const dbFile = path.join(__dirname, '..', 'data', 'server_db.json');
  const localDb = fs.existsSync(dbFile)
    ? JSON.parse(fs.readFileSync(dbFile, 'utf8'))
    : { agents: [], slips: [], hedges: [] };

  const masterPinInput = process.env.INITIAL_MASTER_PIN || localDb.masterPinHash;
  const masterAuth = ensureHash(masterPinInput, 'master');

  const agentRows = [
    {
      id: 'master',
      username: 'master',
      pin_hash: masterAuth.hash,
      role: 'master',
      name: 'เจ้ามือใหญ่ (Master)',
      commission_percent: 0,
      parent_id: null,
      level: 1,
      telegram_chat_id: process.env.TELEGRAM_MASTER_CHAT_ID || localDb.masterTelegramChatId || null,
      is_active: true
    }
  ];

  for (const a of localDb.agents || []) {
    if (!a || !a.id || a.id === 'master') continue;
    const auth = ensureHash(a.pin, `agent:${a.username || a.id}`);
    agentRows.push({
      id: String(a.id),
      username: String(a.username || a.id),
      pin_hash: auth.hash,
      role: 'client',
      name: String(a.name || a.username || a.id),
      commission_percent: Number(a.commissionPercent || 0),
      parent_id: null,
      level: Number(a.level || 2),
      telegram_chat_id: a.telegramChatId ? String(a.telegramChatId) : null,
      is_active: true
    });
  }

  const slipRows = [];
  const itemRows = [];

  for (const s of localDb.slips || []) {
    if (!s || !Array.isArray(s.items) || s.items.length === 0) continue;
    const slipId = String(s.id || `slip_${Date.now()}_${Math.floor(Math.random() * 10000)}`);
    const totalAmount = Number(s.totalAmount || s.items.reduce((sum, it) => sum + Number(it.amount || 0), 0));
    if (totalAmount <= 0) continue;

    slipRows.push({
      id: slipId,
      lottery_id: String(s.lotteryId || 'thai'),
      agent_id: String(s.agentId || s.submittedBy || 'master'),
      submitted_by: String(s.submittedBy || s.agentId || 'master'),
      customer_name: String(s.customerName || 'ลูกค้าทั่วไป'),
      total_amount: totalAmount,
      win_amount: Number(s.winAmount || 0),
      status: String(s.status || 'PENDING'),
      payment_method: String(s.paymentMethod || 'cash'),
      payment_status: String(s.paymentStatus || 'PAID'),
      paid_amount: Number(s.paidAmount || 0),
      payout_status: s.payoutStatus || null,
      payout_method: s.payoutMethod || null,
      payout_timestamp: s.payoutTimestamp || null,
      slip_meta: s.timestamp ? { timestamp: s.timestamp } : {}
    });

    for (const it of s.items) {
      if (!it || !it.number || Number(it.amount || 0) <= 0) continue;
      itemRows.push({
        slip_id: slipId,
        number: String(it.number),
        bet_type: String(it.type || '2_digits_top'),
        type_label: String(it.typeLabel || it.type || ''),
        amount: Number(it.amount),
        rate: Number(it.rate || 0),
        potential_payout: Number(it.potentialPayout || 0),
        is_win: Boolean(it.isWin),
        win_amount: Number(it.winAmount || 0)
      });
    }
  }

  console.log(`[SUMMARY] Mode: ${isDryRun ? 'DRY RUN' : 'LIVE IMPORT'}`);
  console.log(`[SUMMARY] Agents to upsert: ${agentRows.length}`);
  console.log(`[SUMMARY] Slips to upsert: ${slipRows.length} (Items: ${itemRows.length})`);

  if (isDryRun) {
    console.log('[OK] Dry run complete. No changes written to Supabase.');
    return;
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  const { error: agentErr } = await supabase.from('agents').upsert(agentRows);
  if (agentErr) throw new Error(`Agents migration failed: ${agentErr.message}`);

  if (slipRows.length > 0) {
    const { error: slipErr } = await supabase.from('slips').upsert(slipRows);
    if (slipErr) throw new Error(`Slips migration failed: ${slipErr.message}`);

    const slipIds = slipRows.map(s => s.id);
    await supabase.from('slip_items').delete().in('slip_id', slipIds);

    const { error: itemErr } = await supabase.from('slip_items').insert(itemRows);
    if (itemErr) throw new Error(`Slip items migration failed: ${itemErr.message}`);
  }

  console.log('[OK] Migration to Supabase completed successfully.');
}

main().catch(err => {
  console.error('[FATAL]', err.message);
  process.exit(1);
});
