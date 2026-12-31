-- ============================================================================
-- ThaiPlus (Lotto v1) - Default Lotteries & Settings Seed (NO PLAINTEXT PINS)
-- Note: Master/Agent accounts with bcryptjs hashes should be created using:
--       npm run migrate:supabase (reads INITIAL_MASTER_PIN from .env)
-- ============================================================================

INSERT INTO public.lotteries (id, category, name, icon, cutoff_time, cutoff_date, result_date, is_open, active, sort_order, payouts)
VALUES
  (
    'thai', 'thai', 'หวยรัฐบาลไทย', 'TH', '15:30', '2026-08-16', '2026-08-16', TRUE, TRUE, 1,
    '{"2_digits":{"label":"2 ตัว (บน-ล่าง)","rate":95},"3_digits_top":{"label":"3 ตัวบน","rate":900},"3_digits_tod":{"label":"3 ตัวโต๊ด","rate":140},"running":{"label":"เลขวิ่ง","rate":4},"4_digits":{"label":"4 ตัว","rate":4500}}'::jsonb
  ),
  (
    'hanoi', 'international', 'หวยฮานอย', 'VN', '18:00', '2026-08-16', '2026-08-16', TRUE, TRUE, 2,
    '{"2_digits":{"label":"2 ตัว (บน-ล่าง)","rate":95},"3_digits_top":{"label":"3 ตัวบน","rate":900},"3_digits_tod":{"label":"3 ตัวโต๊ด","rate":140},"running":{"label":"เลขวิ่ง","rate":4},"4_digits":{"label":"4 ตัว","rate":4500}}'::jsonb
  ),
  (
    'laos', 'international', 'หวยลาวพัฒนา', 'LA', '20:00', '2026-08-16', '2026-08-16', TRUE, TRUE, 3,
    '{"2_digits":{"label":"2 ตัว (บน-ล่าง)","rate":95},"3_digits_top":{"label":"3 ตัวบน","rate":900},"3_digits_tod":{"label":"3 ตัวโต๊ด","rate":140},"running":{"label":"เลขวิ่ง","rate":4},"4_digits":{"label":"4 ตัว","rate":4500}}'::jsonb
  ),
  (
    'yeekee', 'yeekee', 'หวยยี่กี', 'yeekee', '23:59', '2026-08-16', '2026-08-16', TRUE, TRUE, 4,
    '{"2_digits":{"label":"2 ตัว (บน-ล่าง)","rate":95},"3_digits_top":{"label":"3 ตัวบน","rate":900},"3_digits_tod":{"label":"3 ตัวโต๊ด","rate":140},"running":{"label":"เลขวิ่ง","rate":4},"4_digits":{"label":"4 ตัว","rate":4500}}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.app_settings (key, value)
VALUES
  ('holding_limit', '5000'::jsonb),
  ('lotto_status', '{"2_digits_top":true,"2_digits_bottom":true,"3_digits_top":true,"3_digits_tod":true,"running":true,"4_digits":true}'::jsonb),
  ('payouts', '{"2_digits":{"label":"2 ตัว (บน-ล่าง)","rate":95},"3_digits_top":{"label":"3 ตัวบน","rate":900},"3_digits_tod":{"label":"3 ตัวโต๊ด","rate":140},"running":{"label":"เลขวิ่ง","rate":4},"4_digits":{"label":"4 ตัว","rate":4500}}'::jsonb),
  ('auto_limit_config', '{"enabled":true,"warningThresholdPercent":70,"blockThresholdPercent":100,"defaultLimitPerNumber":5000,"typeLimits":{"3_digits_top":3000,"3_digits_tod":5000,"2_digits_top":5000,"2_digits_bottom":5000,"running":10000,"4_digits":2000}}'::jsonb),
  ('quotas', '{}'::jsonb),
  ('quick_notes', '[]'::jsonb)
ON CONFLICT (key) DO NOTHING;
