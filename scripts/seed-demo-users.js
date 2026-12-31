/**
 * Reset users & transactional demo data cleanly for ThaiPlus (Lotto v1).
 *
 * Usage:
 *   node scripts/seed-demo-users.js --local-only   # Reset local data/server_db.json only
 *   node scripts/seed-demo-users.js --dry-run      # Preview actions without writing
 *   node scripts/seed-demo-users.js                # Reset Supabase (requires .env) + local if --also-local
 *   node scripts/seed-demo-users.js --also-local   # Reset both Supabase and local data/server_db.json
 *
 * Optional environment variables (if omitted, random 6-digit PINs are generated and printed once):
 *   INITIAL_MASTER_PIN  - PIN for demo master account
 *   DEMO_AGENT_PIN      - Shared PIN for demo client/agent accounts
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
    if (!process.env[key]) process.env[key] = val;
  }
}

function resolvePin(envValue, label) {
  if (envValue && String(envValue).trim().length >= 4) {
    return { pin: String(envValue).trim(), source: 'env' };
  }
  return { pin: String(crypto.randomInt(100000, 1000000)), source: `generated (${label})` };
}

function buildDemoAccounts(masterPin, agentPin) {
  const masterHash = bcrypt.hashSync(masterPin, 10);
  const agentHash = bcrypt.hashSync(agentPin, 10);

  return [
    {
      id: 'master',
      username: 'master',
      pin_hash: masterHash,
      role: 'master',
      name: 'ผู้ดูแลระบบ (Demo Master)',
      commission_percent: 0,
      parent_id: null,
      level: 1,
      telegram_chat_id: null,
      is_active: true
    },
    {
      id: 'demo_agent_a',
      username: 'demo_a',
      pin_hash: agentHash,
      role: 'client',
      name: 'สาย A (Demo แม่ทีม)',
      commission_percent: 20,
      parent_id: 'master',
      level: 2,
      telegram_chat_id: null,
      is_active: true
    },
    {
      id: 'demo_agent_b',
      username: 'demo_b',
      pin_hash: agentHash,
      role: 'client',
      name: 'สาย B (Demo ลูกข่าย)',
      commission_percent: 15,
      parent_id: 'master',
      level: 2,
      telegram_chat_id: null,
      is_active: true
    },
    {
      id: 'demo_store',
      username: 'demo_store',
      pin_hash: agentHash,
      role: 'client',
      name: 'หน้าร้านทั่วไป (Demo)',
      commission_percent: 0,
      parent_id: 'master',
      level: 2,
      telegram_chat_id: null,
      is_active: true
    }
  ];
}

function resetLocalDb(accounts, isDryRun) {
  const dataDir = path.join(__dirname, '..', 'data');
  const backupsDir = path.join(dataDir, 'backups');
  const dbFile = path.join(dataDir, 'server_db.json');

  const localPayload = {
    masterPinHash: accounts[0].pin_hash,
    agents: accounts
      .filter(a => a.role !== 'master')
      .map(a => ({
        id: a.id,
        username: a.username,
        pin: a.pin_hash,
        name: a.name,
        commissionPercent: a.commission_percent,
        parentId: a.parent_id,
        level: a.level
      })),
    slips: [],
    hedges: []
  };

  if (isDryRun) {
    console.log(`[DRY RUN] Would reset local ${dbFile} with ${localPayload.agents.length} demo agents + 1 master, 0 slips.`);
    return;
  }

  fs.mkdirSync(backupsDir, { recursive: true });
  if (fs.existsSync(dbFile)) {
    const backupFile = path.join(backupsDir, `server_db_before_demo_${Date.now()}.json`);
    fs.copyFileSync(dbFile, backupFile);
    console.log(`[BACKUP] Previous local DB saved to ${path.relative(process.cwd(), backupFile)}`);
  }

  const tmpFile = `${dbFile}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(localPayload, null, 2), 'utf8');
  fs.renameSync(tmpFile, dbFile);
  console.log('[OK] Local data/server_db.json reset cleanly for demo.');
}

async function resetSupabaseDb(accounts, isDryRun) {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment or .env');
  }

  if (isDryRun) {
    console.log(`[DRY RUN] Would clear sessions, otp_requests, slip_items, slips, hedges, agents and insert ${accounts.length} demo accounts.`);
    return;
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  // Clear dependent tables first in safe FK order
  const clearTables = ['sessions', 'otp_requests', 'slip_items', 'slips', 'hedges'];
  for (const table of clearTables) {
    const { error } = await supabase.from(table).delete().not('id', 'is', null);
    if (error) throw new Error(`Failed clearing ${table}: ${error.message}`);
  }
  const { error: loginErr } = await supabase.from('login_attempts').delete().neq('ip', '');
  if (loginErr) throw new Error(`Failed clearing login_attempts: ${loginErr.message}`);
  const { error: agentDelErr } = await supabase.from('agents').delete().neq('id', '');
  if (agentDelErr) throw new Error(`Failed clearing agents: ${agentDelErr.message}`);

  const { error: insertErr } = await supabase.from('agents').insert(accounts);
  if (insertErr) throw new Error(`Failed inserting demo accounts: ${insertErr.message}`);

  console.log(`[OK] Supabase reset cleanly with ${accounts.length} demo accounts, 0 slips, 0 sessions.`);
}

async function main() {
  loadDotEnv();
  const isDryRun = process.argv.includes('--dry-run');
  const isLocalOnly = process.argv.includes('--local-only');
  const alsoLocal = process.argv.includes('--also-local');

  const master = resolvePin(process.env.INITIAL_MASTER_PIN || '123456', 'master');
  const agent = resolvePin(process.env.DEMO_AGENT_PIN || '123456', 'demo agents');
  const accounts = buildDemoAccounts(master.pin, agent.pin);

  if (isLocalOnly || alsoLocal) {
    resetLocalDb(accounts, isDryRun);
  }
  if (!isLocalOnly) {
    await resetSupabaseDb(accounts, isDryRun);
  }

  console.log('\n=== DEMO CREDENTIALS (shown once; save securely) ===');
  console.log(`Master   -> username: master     | PIN: ${master.pin} [${master.source}]`);
  console.log(`Agent A  -> username: demo_a     | PIN: ${agent.pin} [${agent.source}]`);
  console.log(`Agent B  -> username: demo_b     | PIN: ${agent.pin} [${agent.source}]`);
  console.log(`Store    -> username: demo_store | PIN: ${agent.pin} [${agent.source}]`);
  console.log('====================================================\n');
}

main().catch(err => {
  console.error('[FATAL]', err.message);
  process.exit(1);
});
