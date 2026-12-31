# Supabase + Vercel Full Migration Plan (`ThaiPlus / Lotto v1`)

> **Status:** Implementation Complete (Local Verification Passed; Ready for Supabase SQL Run + Vercel Env Setup)  
> **Branch:** `fix/repo-migration-cleanup`  
> **Project Type:** `WEB` (Vanilla HTML/CSS/ES Modules Frontend + Vercel Serverless API + Supabase Postgres)

---

## 1. Overview & Confirmed Decisions

ย้ายระบบหลังบ้านและฐานข้อมูลทั้งหมดของ **ThaiPlus (Lotto v1)** จาก `localStorage` + `data/server_db.json` + `local-server.js` (Stateful) ไปสู่ **Vercel Serverless Functions (`api/`) + Supabase Postgres** พร้อมยกระดับความปลอดภัยตามแนวทาง SEC-001 ถึง SEC-005 และรองรับ Telegram Bot ผ่าน Webhook

**การตัดสินใจที่ยืนยันแล้ว:**
1. **Authentication:** Custom PIN Auth บน Vercel API (`api/auth/*`) + `HttpOnly; Secure; SameSite=Strict` Session Cookie (เก็บ session hash ใน Supabase `sessions`) + `pin_hash` ด้วย `bcryptjs` (คง UX เดิม `username + PIN + Telegram OTP` และตัด client-side hardcoded PIN fallback ออก)
2. **Data Scope (Full Cloud Sync):** ย้ายข้อมูลธุรกิจทั้งหมดขึ้น Supabase Postgres (`agents`, `sessions`, `login_attempts`, `otp_requests`, `lotteries`, `slips`, `slip_items`, `hedges`, `number_restrictions`, `draw_results`, `archived_draws`, `app_settings`, `audit_logs`, `vault_backups`) คงไว้เฉพาะ UI preferences (`theme`, `terminology_mode`) ใน `localStorage`
3. **Runtime & Telegram:** บน Vercel ใช้ Serverless API (`api/`) + Supabase + **Telegram Webhook** และยังคง `local-server.js` ไว้ใช้รันในเครื่อง/LAN ได้

---

## 2. Success Criteria

- [ ] Schema SQL รันผ่านบน Supabase project ใหม่แบบ idempotent พร้อม RLS `ENABLE ROW LEVEL SECURITY` ทุกตาราง (default-deny สำหรับ `anon`/`authenticated`, เข้าถึงผ่าน Server API ด้วย `SUPABASE_SERVICE_ROLE_KEY` เท่านั้น)
- [ ] จำนวน Vercel Serverless Functions ≤ 12 ไฟล์ (ออกแบบไว้ **7 dynamic endpoints** + `api/_lib/` รองรับ Vercel Hobby plan)
- [ ] API ทั้งหมด (Auth, Agents, Slips, Hedge, Config/Lotteries/Restrictions/Draws, Vault, Telegram Webhook) ทำงานครบและตอบ `401/403` เมื่อไม่มีสิทธิ์
- [ ] ไม่มี hardcoded default PIN (`1234`, `9999`, `0000`, `123456`) หรือ offline master fallback ในโหมดออนไลน์
- [ ] หน้าเว็บโหลดจาก Vercel Preview/Production โดยไม่มี 404 ของ asset/CSS/API และซิงค์ข้อมูลข้ามอุปกรณ์ผ่าน Supabase ได้จริง
- [ ] สคริปต์ migration สามารถย้ายข้อมูลเริ่มต้นจาก `data/server_db.json` ขึ้น Supabase ได้ (พร้อมตั้ง Master PIN ใหม่จาก env)

---

## 3. Tech Stack & Rationale

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | Vanilla HTML / CSS / ES Modules (`src/ui/app.js`, `src/storage/db.js`) | ไม่ต้อง rewrite UI ขนาดใหญ่ (326 KB), Deploy static ได้ทันทีบน Vercel |
| Backend API | Vercel Serverless Functions (`api/[domain]/[action].js`) | ไม่ต้องดูแล VPS, จัดกลุ่มเป็น 7 ฟังก์ชันไม่เกินโควต้า Vercel Hobby (12) |
| Database | Supabase Postgres (`@supabase/supabase-js`) | Relational SQL + `NUMERIC(12,2)` สำหรับยอดเงิน + RLS + Managed Backups |
| Password Hashing | `bcryptjs` (แทน `bcrypt` native addon) | Pure JS ไม่มีปัญหา native binary บน Vercel Linux runtime, อ่าน hash `$2b$` เดิมได้ |
| Validation | `zod` (ติดตั้งอยู่แล้ว) | Validate input ทุก endpoint ป้องกัน malformed payload |
| Telegram OTP | Telegram Bot Webhook (`POST /api/telegram/webhook`) | แทน `setInterval` Long Polling ที่รันบน Serverless ไม่ได้, ตรวจ `X-Telegram-Bot-Api-Secret-Token` |

---

## 4. Target File Structure

```text
├── api/
│   ├── _lib/
│   │   ├── supabase.js         # Supabase service-role client singleton
│   │   ├── auth.js             # Session cookie (SHA-256 token hash in DB), requireAuth, requireMaster, rate-limit
│   │   ├── http.js             # JSON parser (5MB limit), CORS allowlist, error/json helpers
│   │   ├── audit.js            # Insert into audit_logs table
│   │   └── telegram.js         # Telegram Bot API sendMessage + webhook command router
│   ├── auth/[action].js        # login, logout, me, forgot-pin, verify-otp, change-pin
│   ├── agents/[action].js      # list, create, update, delete, reset-pin
│   ├── slips/[action].js       # submit, sync, payout, customer-payment
│   ├── hedge/[action].js       # list, save, delete, settle
│   ├── config/[action].js      # bootstrap, lotteries, restrictions, draw-results, archives, settings
│   ├── vault/[action].js       # backup, list, restore
│   └── telegram/[action].js    # webhook (POST), settings (GET/POST master)
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql  # 14 tables, NUMERIC currency, indexes, triggers, strict RLS
│   └── seed.example.sql            # Optional initial lotteries & default settings (no plaintext PINs)
├── scripts/
│   └── migrate-json-to-supabase.js # One-time CLI importer for local data/server_db.json
├── src/
│   ├── storage/db.js           # Refactored API-first Cloud Sync layer (fail-closed auth, local cache for UI prefs)
│   └── ui/app.js               # Async bootstrap & error handling wired to new db.js methods
├── .env.example                # Documented env vars (never commit .env)
├── local-server.js             # Kept for local/LAN mode (updated to support process.env.PORT & bcryptjs)
├── vercel.json                 # Updated with security headers + API rewrite compatibility
└── package.json                # Add @supabase/supabase-js, bcryptjs; remove native bcrypt; add scripts & engines
```

### Core Supabase Postgres Tables (`001_initial_schema.sql`)

| Table | Key Columns & Types | Indexes / Notes |
|---|---|---|
| `agents` | `id TEXT PK`, `username TEXT UNIQUE`, `pin_hash TEXT NOT NULL`, `role TEXT CHECK ('master','client')`, `name TEXT`, `commission_percent NUMERIC(5,2)`, `parent_id TEXT FK`, `level INT`, `telegram_chat_id TEXT`, `is_active BOOLEAN` | Index on `parent_id`, `telegram_chat_id` |
| `sessions` | `id UUID PK`, `token_hash TEXT UNIQUE`, `agent_id TEXT FK`, `role TEXT`, `expires_at TIMESTAMPTZ` | Index on `expires_at`, `agent_id` |
| `login_attempts` | `ip TEXT PK`, `attempt_count INT`, `last_attempt_at TIMESTAMPTZ`, `locked_until TIMESTAMPTZ` | Rate limiting across serverless invocations |
| `otp_requests` | `id UUID PK`, `agent_id TEXT FK`, `otp_hash TEXT`, `attempts INT`, `expires_at TIMESTAMPTZ`, `created_ip TEXT`, `consumed_at TIMESTAMPTZ` | Replaces in-memory `otpStore` |
| `lotteries` | `id TEXT PK`, `name TEXT`, `category TEXT`, `is_open BOOLEAN`, `close_time TEXT`, `result_date TEXT`, `accent_color TEXT`, `config JSONB` | Stores dynamic themes & schedule |
| `slips` | `id TEXT PK`, `lottery_id TEXT FK`, `agent_id TEXT FK`, `submitted_by TEXT`, `customer_name TEXT`, `total_amount NUMERIC(12,2)`, `win_amount NUMERIC(12,2)`, `status TEXT`, `payment_method TEXT`, `payment_status TEXT`, `payout_status TEXT`, `payout_method TEXT`, `payout_timestamp TIMESTAMPTZ`, `created_at TIMESTAMPTZ` | Indexes: `(lottery_id, created_at DESC)`, `(agent_id, created_at DESC)`, `(customer_name)` |
| `slip_items` | `id BIGSERIAL PK`, `slip_id TEXT FK ON DELETE CASCADE`, `number TEXT`, `bet_type TEXT`, `type_label TEXT`, `amount NUMERIC(12,2)`, `rate NUMERIC(10,2)`, `potential_payout NUMERIC(12,2)`, `is_win BOOLEAN`, `win_amount NUMERIC(12,2)` | Indexes: `(slip_id)`, `(number, bet_type)` |
| `hedges` | `id TEXT PK`, `lottery_id TEXT FK`, `number TEXT`, `type_label TEXT`, `amount NUMERIC(12,2)`, `payout_rate NUMERIC(10,2)`, `is_settled BOOLEAN`, `status TEXT`, `win_amount NUMERIC(12,2)`, `created_at TIMESTAMPTZ` | Index: `(lottery_id, is_settled)` |
| `number_restrictions` | `id BIGSERIAL PK`, `lottery_id TEXT`, `number TEXT`, `blocked BOOLEAN`, `max_amount_config JSONB`, `reduced_payout_config JSONB`, `UNIQUE(lottery_id, number)` | Replaces `DB_KEY_NUMBER_RESTRICTIONS` |
| `draw_results` | `lottery_id TEXT PK`, `results JSONB`, `settled_at TIMESTAMPTZ`, `settled_by TEXT` | Replaces `DB_KEY_DRAW_RESULTS` |
| `archived_draws` | `id TEXT PK`, `lottery_id TEXT`, `notes TEXT`, `summary JSONB`, `snapshot JSONB`, `archived_at TIMESTAMPTZ` | Replaces `DB_KEY_ARCHIVED_DRAWS` |
| `app_settings` | `key TEXT PK`, `value JSONB`, `updated_at TIMESTAMPTZ` | Stores `payouts`, `quotas`, `holding_limit`, `cutoff_config`, `auto_limit_config`, `lotto_status`, `quick_notes`, `telegram_master_chat_id` (no bot token in DB if env used) |
| `vault_backups` | `id UUID PK`, `filename TEXT UNIQUE`, `payload TEXT`, `created_by TEXT`, `created_at TIMESTAMPTZ` | Replaces local `data/backups/*.dat` |
| `audit_logs` | `id BIGSERIAL PK`, `action TEXT`, `username TEXT`, `ip TEXT`, `details TEXT`, `created_at TIMESTAMPTZ` | Index: `(created_at DESC)` |

> **Security Rule:** Every table executes `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` with **no `anon`/`authenticated` policies** (default-deny). Only Vercel Serverless Functions holding `SUPABASE_SERVICE_ROLE_KEY` access the database.

---

## 5. Task Breakdown (Ordered by Dependency)

| ID | Task | Agent & Skills | Priority | Deps | INPUT → OUTPUT → VERIFY |
|---|---|---|---|---|---|
| **T1** | **Package & Env Foundation**: อัปเดต `package.json` (`@supabase/supabase-js`, `bcryptjs`, `engines: node >=20`, scripts), สร้าง `.env.example`, ปรับ `local-server.js` ใช้ `bcryptjs` + `process.env.PORT` + `ALLOWED_ORIGINS` | `devops-engineer` (`clean-code`, `env-vars`) | P0 | — | `package.json` → `package.json`, `.env.example`, `local-server.js` → `npm install` ผ่าน, `node --check local-server.js` exit `0` |
| **T2** | **Supabase SQL Schema & Strict RLS**: เขียน `supabase/migrations/001_initial_schema.sql` ครบทั้ง 14 ตาราง, `NUMERIC(12,2)`, FK/composite indexes, `updated_at` trigger, และ RLS default-deny + `supabase/seed.example.sql` | `database-architect` (`supabase-postgres-best-practices`, `database-design`) | P0 | T1 | Data model จาก `db.js` & `local-server.js` → `supabase/migrations/001_initial_schema.sql` → รันบน Supabase SQL Editor ไม่มี error และตรวจทุกตารางมี `rowsecurity = true` |
| **T3** | **Serverless Shared Library (`api/_lib/`)**: สร้าง `supabase.js`, `http.js` (body limit 5MB, CORS allowlist, JSON error format), `auth.js` (DB session cookie, `bcryptjs`, DB-backed rate-limit/lockout), `audit.js`, `telegram.js` | `backend-specialist` + `security-auditor` (`api-patterns`, `clean-code`) | P0 | T1, T2 | `local-server.js` auth/telegram logic → `api/_lib/*.js` → `node --check api/_lib/*.js` exit `0`, unit check ฟังก์ชัน cookie/hash ผ่าน |
| **T4** | **Auth & Agent Serverless Endpoints**: สร้าง `api/auth/[action].js` (`login`, `logout`, `me`, `forgot-pin`, `verify-otp`, `change-pin`) และ `api/agents/[action].js` (`list`, `create`, `update`, `delete`, `reset-pin`) พร้อม Zod validation และ DTO ตัด `pin_hash` ออกทุก response | `backend-specialist` + `security-auditor` (`api-patterns`, `vulnerability-scanner`) | P0 | T3 | `local-server.js` auth/agent routes → `api/auth/[action].js`, `api/agents/[action].js` → ยิงทดสอบ `401/403/200` และยืนยันไม่มี `pin_hash` ใน response |
| **T5** | **Core Business Serverless Endpoints**: สร้าง `api/slips/[action].js`, `api/hedge/[action].js`, `api/config/[action].js` (`bootstrap`, `lotteries`, `restrictions`, `draw-results`, `archives`, `settings`), `api/vault/[action].js` | `backend-specialist` (`api-patterns`, `clean-code`) | P1 | T3, T4 | `db.js` & `local-server.js` business methods → 4 domain route files → ทดสอบ CRUD โพย, hedge, เลขอั้น, ปิดงวด, vault backup บน Supabase จริง |
| **T6** | **Telegram Webhook Endpoint**: สร้าง `api/telegram/[action].js` รองรับ `POST /api/telegram/webhook` (ตรวจ `X-Telegram-Bot-Api-Secret-Token`, คำสั่ง `/start`, `/myid`, `/link`, `/unlink`) และ `GET/POST /api/telegram/settings` (Master only) | `backend-specialist` (`api-patterns`) | P1 | T3, T4 | `src/services/telegram-bot.js` → `api/telegram/[action].js` → ส่ง mock update พร้อม/ไม่พร้อม secret header ตอบ `200`/`401` ถูกต้อง |
| **T7** | **Frontend Cloud Sync Refactor (`db.js` + `app.js`)**: ปรับ `src/storage/db.js` ให้โหลด `bootstrap` จาก `/api/config/bootstrap`, ซิงค์ข้อมูลธุรกิจทั้งหมดผ่าน API, **ตัด hardcoded PINs และ client-side master fallback**, เก็บเฉพาะ `theme` และ `terminology_mode` ใน `localStorage` | `frontend-specialist` + `security-auditor` (`clean-code`, `frontend-architecture`) | P1 | T4, T5, T6 | `src/storage/db.js`, `src/ui/app.js` → API-first `db.js` + async init ใน `app.js` → เปิดหน้าใหม่เริ่มเป็น `guest` เสมอ, login Master/Client และเปิดข้ามเบราว์เซอร์เห็นข้อมูลตรงกัน |
| **T8** | **Data Migration Script & Vercel Routing Check**: สร้าง `scripts/migrate-json-to-supabase.js` (seed master PIN จาก env + ย้าย agents/slips จาก `data/server_db.json` แบบ idempotent), ตรวจ `vercel.json` / `.vercelignore` ไม่บัง `api/` และไม่เปิดเผย `package.json` | `devops-engineer` (`deployment-procedures`) | P2 | T2, T5 | `data/server_db.json` → `scripts/migrate-json-to-supabase.js` → รัน dry-run & import จริงเข้า Supabase, ตรวจจำนวนแถวตรงกัน |
| **T9** | **End-to-End Verification & Cutover Guide**: รัน verification suite (syntax, security scan, API smoke test, Vercel Preview deploy, ตั้ง Telegram Webhook, ยืนยัน RLS & Auth) และสรุปขั้นตอน push orphan branch ขึ้น GitHub ใหม่ | `test-engineer` + `devops-engineer` (`testing-patterns`, `deployment-procedures`) | P2 | T7, T8 | ระบบครบทุกส่วน → Verified deployment + Cutover checklist → ผ่านทุกข้อใน Phase X |

---

## 6. Environment Variables & Secrets Checklist

ต้องตั้งค่าใน **Vercel Project Settings → Environment Variables** (และ `.env` เฉพาะในเครื่อง ห้าม commit):

| Variable | Scope | Description |
|---|---|---|
| `SUPABASE_URL` | Server | Project URL จาก Supabase ใหม่ (`https://<ref>.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server (Secret) | Service Role Key สำหรับ `api/_lib/supabase.js` (ห้ามส่งออกฝั่ง browser) |
| `SESSION_SECRET` | Server (Secret) | Random 32+ byte hex สำหรับ HMAC/pepper ของ session token |
| `INITIAL_MASTER_PIN` | Setup/Seed only | PIN เริ่มต้นสำหรับสร้างบัญชี Master รอบแรก (ลบออกหลัง seed ได้) |
| `ALLOWED_ORIGINS` | Server | Comma-separated production/preview origins (เช่น `https://your-app.vercel.app`) |
| `TELEGRAM_BOT_TOKEN` | Server (Secret) | Token จาก `@BotFather` (optional จนกว่าจะเปิดใช้ OTP) |
| `TELEGRAM_MASTER_CHAT_ID` | Server | Chat ID ของ Master สำหรับแจ้งเตือนความปลอดภัย |
| `TELEGRAM_WEBHOOK_SECRET` | Server (Secret) | Secret token สำหรับยืนยัน `X-Telegram-Bot-Api-Secret-Token` |

---

## 7. Phase X: Final Verification Checklist (Run Before Marking Done)

- [ ] **Syntax & Dependencies:** `node --check` ผ่านครบทุกไฟล์ใน `api/`, `src/`, `scripts/`, `local-server.js` และไม่มี native `bcrypt` ค้างใน `package.json`
- [ ] **Security Scan:** รัน `python .agents/skills/vulnerability-scanner/scripts/security_scan.py .` และตรวจสอบ `git grep` ไม่พบ hardcoded PIN (`1234`, `9999`, `0000`, `123456`) หรือ secret keys ใน tracked files
- [ ] **Database & RLS:** ยืนยันทุกตารางใน Supabase เปิด RLS และ `anon` key ไม่สามารถ `SELECT/INSERT/UPDATE/DELETE` ข้อมูลตรงได้
- [ ] **Auth & RBAC Smoke Test:** ทดสอบ `GET /api/auth/me` (guest → `401`), `POST /api/auth/login` (wrong PIN → `401` + rate limit `429`), client เรียก admin endpoint → `403`, master เรียก → `200`, logout → cookie ถูกเคลียร์และ session ใน DB ถูกลบ
- [ ] **Vercel Deployment Check:** ยืนยันมี Serverless Functions ≤ 12 (`api/` = 7 files), โหลดหน้าแรก/CSS/JS/Manifest/Icon ได้ `200` ไม่มี 404 และ API ทำงานจริงบน Vercel Preview
- [ ] **Git Hygiene:** ยืนยัน `.env` ไม่อยู่ใน `git ls-files`, ไม่มี `node_modules/` หรือ `data/` ถูก track, พร้อม push ผ่าน orphan branch ขึ้น GitHub repo ใหม่
