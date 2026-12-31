-- ============================================================================
-- ThaiPlus (Lotto v1) - Initial Supabase Postgres Schema & Strict RLS
-- Migration: 001_initial_schema.sql
-- Safe to run multiple times (idempotent) in Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared trigger function for updated_at timestamps
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. agents (Master & Sub-Agent accounts; authentication via bcryptjs pin_hash)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.agents (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  pin_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('master', 'client')),
  name TEXT NOT NULL,
  commission_percent NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (commission_percent >= 0 AND commission_percent <= 100),
  parent_id TEXT REFERENCES public.agents(id) ON DELETE SET NULL,
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  telegram_chat_id TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agents_parent_id ON public.agents(parent_id);
CREATE INDEX IF NOT EXISTS idx_agents_telegram_chat_id ON public.agents(telegram_chat_id) WHERE telegram_chat_id IS NOT NULL;

DROP TRIGGER IF EXISTS trg_agents_updated_at ON public.agents;
CREATE TRIGGER trg_agents_updated_at
  BEFORE UPDATE ON public.agents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. sessions (Server-side revocable sessions; token stored as SHA-256 hash)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash TEXT NOT NULL UNIQUE,
  agent_id TEXT NOT NULL REFERENCES public.agents(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('master', 'client')),
  ip TEXT,
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_agent_id ON public.sessions(agent_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON public.sessions(expires_at);

-- ----------------------------------------------------------------------------
-- 3. login_attempts (Persistent brute-force rate limiting across serverless)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.login_attempts (
  ip TEXT PRIMARY KEY,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  last_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_until TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- 4. otp_requests (6-digit Telegram OTP requests for PIN resets)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.otp_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT NOT NULL REFERENCES public.agents(id) ON DELETE CASCADE,
  otp_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  created_ip TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otp_requests_agent_id ON public.otp_requests(agent_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_otp_requests_expires_at ON public.otp_requests(expires_at);

-- ----------------------------------------------------------------------------
-- 5. lotteries (Dynamic lottery configurations, schedules, themes, payouts)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lotteries (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL DEFAULT 'thai',
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  cutoff_time TEXT NOT NULL DEFAULT '23:59',
  cutoff_date TEXT,
  result_date TEXT,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  payouts JSONB NOT NULL DEFAULT '{}'::jsonb,
  extra_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_lotteries_updated_at ON public.lotteries;
CREATE TRIGGER trg_lotteries_updated_at
  BEFORE UPDATE ON public.lotteries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. slips (Betting slips / tickets)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.slips (
  id TEXT PRIMARY KEY,
  lottery_id TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  submitted_by TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount > 0),
  win_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'PENDING',
  payment_method TEXT NOT NULL DEFAULT 'cash',
  payment_status TEXT NOT NULL DEFAULT 'PAID',
  paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  payout_status TEXT,
  payout_method TEXT,
  payout_timestamp TIMESTAMPTZ,
  slip_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_slips_lottery_created ON public.slips(lottery_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_slips_agent_created ON public.slips(agent_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_slips_customer_name ON public.slips(customer_name);
CREATE INDEX IF NOT EXISTS idx_slips_payment_status ON public.slips(payment_status);

DROP TRIGGER IF EXISTS trg_slips_updated_at ON public.slips;
CREATE TRIGGER trg_slips_updated_at
  BEFORE UPDATE ON public.slips
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. slip_items (Line items belonging to a slip)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.slip_items (
  id BIGSERIAL PRIMARY KEY,
  slip_id TEXT NOT NULL REFERENCES public.slips(id) ON DELETE CASCADE,
  number TEXT NOT NULL,
  bet_type TEXT NOT NULL,
  type_label TEXT,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  rate NUMERIC(10, 2) NOT NULL DEFAULT 0,
  potential_payout NUMERIC(12, 2) NOT NULL DEFAULT 0,
  is_win BOOLEAN NOT NULL DEFAULT FALSE,
  win_amount NUMERIC(12, 2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_slip_items_slip_id ON public.slip_items(slip_id);
CREATE INDEX IF NOT EXISTS idx_slip_items_number_type ON public.slip_items(number, bet_type);

-- ----------------------------------------------------------------------------
-- 8. hedges (Risk hedging / cut-off records exported to upstream dealer)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.hedges (
  id TEXT PRIMARY KEY,
  lottery_id TEXT NOT NULL DEFAULT 'thai',
  number TEXT NOT NULL,
  type_label TEXT NOT NULL,
  bet_type TEXT,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  payout_rate NUMERIC(10, 2) NOT NULL DEFAULT 1,
  target_dealer TEXT,
  is_settled BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'PENDING',
  win_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hedges_lottery_settled ON public.hedges(lottery_id, is_settled);

DROP TRIGGER IF EXISTS trg_hedges_updated_at ON public.hedges;
CREATE TRIGGER trg_hedges_updated_at
  BEFORE UPDATE ON public.hedges
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. number_restrictions (Blocked numbers, reduced payouts, per-number caps)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.number_restrictions (
  id BIGSERIAL PRIMARY KEY,
  lottery_id TEXT NOT NULL DEFAULT 'global',
  number TEXT NOT NULL,
  blocked BOOLEAN NOT NULL DEFAULT FALSE,
  blocked_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  reduced_payout JSONB NOT NULL DEFAULT '{"enabled":false,"rates":{}}'::jsonb,
  max_amount JSONB NOT NULL DEFAULT '{"enabled":false,"limit":0}'::jsonb,
  reason TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (lottery_id, number)
);

CREATE INDEX IF NOT EXISTS idx_number_restrictions_lottery ON public.number_restrictions(lottery_id);

DROP TRIGGER IF EXISTS trg_number_restrictions_updated_at ON public.number_restrictions;
CREATE TRIGGER trg_number_restrictions_updated_at
  BEFORE UPDATE ON public.number_restrictions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. draw_results (Winning numbers per lottery draw)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.draw_results (
  lottery_id TEXT PRIMARY KEY,
  results JSONB NOT NULL DEFAULT '{}'::jsonb,
  settled_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_draw_results_updated_at ON public.draw_results;
CREATE TRIGGER trg_draw_results_updated_at
  BEFORE UPDATE ON public.draw_results
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 11. archived_draws (Closed draw snapshots)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.archived_draws (
  id TEXT PRIMARY KEY,
  lottery_id TEXT NOT NULL,
  lottery_name TEXT,
  draw_date TEXT,
  notes TEXT DEFAULT '',
  total_slips INTEGER NOT NULL DEFAULT 0,
  total_sales NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_payout NUMERIC(12, 2) NOT NULL DEFAULT 0,
  net_profit_loss NUMERIC(12, 2) NOT NULL DEFAULT 0,
  snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_archived_draws_lottery_archived ON public.archived_draws(lottery_id, archived_at DESC);

-- ----------------------------------------------------------------------------
-- 12. app_settings (Key-value JSONB configuration; NEVER store secrets here)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_app_settings_updated_at ON public.app_settings;
CREATE TRIGGER trg_app_settings_updated_at
  BEFORE UPDATE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 13. vault_backups (Encrypted AES-GCM vault exports)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vault_backups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL UNIQUE,
  payload TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vault_backups_created_at ON public.vault_backups(created_at DESC);

-- ----------------------------------------------------------------------------
-- 14. audit_logs (Security & operational audit trail)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id BIGSERIAL PRIMARY KEY,
  action TEXT NOT NULL,
  username TEXT,
  ip TEXT,
  details TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- ============================================================================
-- STRICT ROW LEVEL SECURITY (RLS) - DEFAULT DENY FOR ANON / AUTHENTICATED
-- All application access goes through Vercel Serverless API using
-- SUPABASE_SERVICE_ROLE_KEY (which bypasses RLS on the server only).
-- ============================================================================
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lotteries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slip_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hedges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.number_restrictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.draw_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archived_draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vault_backups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
