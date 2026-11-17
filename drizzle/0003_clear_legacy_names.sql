-- The first version of Northstar stored the same placeholder name ("felicity")
-- on every account, so migrated accounts saw it pre-filled during onboarding.
-- Clear it for migrated accounts that have not finished onboarding; they choose
-- their own name on the first onboarding step. Onboarded profiles are untouched.
DO $$
BEGIN
  IF to_regclass('public.northstar_users') IS NOT NULL THEN
    UPDATE profiles p
    SET display_name = ''
    FROM northstar_users l
    WHERE l.id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      AND p.user_id = l.id::uuid
      AND p.onboarded_at IS NULL;
  END IF;
END $$;
