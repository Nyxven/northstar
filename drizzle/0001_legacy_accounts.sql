-- Carries accounts over from the first version of Northstar (table
-- "northstar_users") so existing students can keep signing in with the same
-- email and password. The legacy tables are left untouched: nothing is
-- dropped or modified. On a fresh database this is a no-op.
DO $$
BEGIN
  IF to_regclass('public.northstar_users') IS NOT NULL THEN
    INSERT INTO users (id, email, password_hash, created_at)
    SELECT l.id::uuid, lower(l.email), l.password_hash, l.created_at
    FROM northstar_users l
    WHERE l.id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    ON CONFLICT DO NOTHING;

    INSERT INTO profiles (user_id, display_name)
    -- The legacy display name was a shared placeholder, so it is not copied.
    SELECT u.id, ''
    FROM northstar_users l
    JOIN users u ON u.email = lower(l.email)
    ON CONFLICT DO NOTHING;
  END IF;
END $$;
