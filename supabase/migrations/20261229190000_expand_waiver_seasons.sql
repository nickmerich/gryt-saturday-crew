-- DATABASE FIRST. Before applying, diff the live function (including security
-- and search_path) against drizzle/migrations/0004_waiver_guardian_for_minors.sql,
-- and the live INSERT policy against 20260626074618. Stop on any discrepancy.
-- Confirm the guardian columns and enabled BEFORE INSERT trigger are present.
-- Both application versions write explicit pairs during the rollout.
BEGIN;

ALTER TABLE public.waiver_signatures
  ALTER COLUMN season SET DEFAULT 2027,
  ALTER COLUMN waiver_version SET DEFAULT 'gryt-run-club-2027-v1';

CREATE OR REPLACE FUNCTION public.validate_waiver_signature()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.date_of_birth > current_date - interval '18 years' THEN
    -- Minors are allowed, but only with a named parent or legal guardian signing.
    IF NEW.is_minor IS NOT TRUE
       OR NEW.guardian_name IS NULL
       OR length(btrim(NEW.guardian_name)) < 2
       OR NEW.guardian_relationship IS NULL
       OR length(btrim(NEW.guardian_relationship)) < 2 THEN
      RAISE EXCEPTION 'A participant under 18 requires a parent or legal guardian signature';
    END IF;
  ELSIF NEW.is_minor IS TRUE THEN
    RAISE EXCEPTION 'Participant is 18 or older and cannot be recorded as a minor';
  END IF;

  IF NOT (
    (NEW.season = 2026 AND NEW.waiver_version = 'gryt-run-club-2026-v1')
    OR (NEW.season = 2027 AND NEW.waiver_version = 'gryt-run-club-2027-v1')
  ) THEN
    RAISE EXCEPTION 'Invalid waiver season or version';
  END IF;
  RETURN NEW;
END;
$$;

-- Preserve the existing policy identity, command and roles.
ALTER POLICY "Anyone can submit a valid 2026 waiver" ON public.waiver_signatures
  WITH CHECK (
    (
      (season = 2026 AND waiver_version = 'gryt-run-club-2026-v1')
      OR (season = 2027 AND waiver_version = 'gryt-run-club-2027-v1')
    )
    AND length(btrim(full_name)) BETWEEN 1 AND 120
    AND length(btrim(email)) BETWEEN 3 AND 200
    AND length(btrim(signature_text)) BETWEEN 1 AND 120
    AND length(btrim(emergency_contact_name)) BETWEEN 1 AND 120
    AND length(btrim(emergency_contact_phone)) BETWEEN 3 AND 40
  );

COMMIT;

-- Rollback only after reverting all writers to 2026. No data rollback.
-- BEGIN;
-- ALTER TABLE public.waiver_signatures
--   ALTER COLUMN season SET DEFAULT 2026,
--   ALTER COLUMN waiver_version SET DEFAULT 'gryt-run-club-2026-v1';
-- CREATE OR REPLACE FUNCTION public.validate_waiver_signature()
-- RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
-- BEGIN
--   IF NEW.date_of_birth > current_date - interval '18 years' THEN
--     IF NEW.is_minor IS NOT TRUE
--        OR NEW.guardian_name IS NULL
--        OR length(btrim(NEW.guardian_name)) < 2
--        OR NEW.guardian_relationship IS NULL
--        OR length(btrim(NEW.guardian_relationship)) < 2 THEN
--       RAISE EXCEPTION 'A participant under 18 requires a parent or legal guardian signature';
--     END IF;
--   ELSIF NEW.is_minor IS TRUE THEN
--     RAISE EXCEPTION 'Participant is 18 or older and cannot be recorded as a minor';
--   END IF;
--   IF NEW.season <> 2026 THEN
--     RAISE EXCEPTION 'Only the 2026 season waiver is accepted';
--   END IF;
--   RETURN NEW;
-- END;
-- $$;
-- ALTER POLICY "Anyone can submit a valid 2026 waiver" ON public.waiver_signatures
--   WITH CHECK (
--     season = 2026
--     AND length(btrim(full_name)) BETWEEN 1 AND 120
--     AND length(btrim(email)) BETWEEN 3 AND 200
--     AND length(btrim(signature_text)) BETWEEN 1 AND 120
--     AND length(btrim(emergency_contact_name)) BETWEEN 1 AND 120
--     AND length(btrim(emergency_contact_phone)) BETWEEN 3 AND 40
--   );
-- COMMIT;
