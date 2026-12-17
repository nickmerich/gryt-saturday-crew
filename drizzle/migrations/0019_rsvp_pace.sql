ALTER TABLE public.rsvps ADD COLUMN IF NOT EXISTS pace text;
ALTER TABLE public.rsvps DROP CONSTRAINT IF EXISTS rsvps_pace_allowed;
ALTER TABLE public.rsvps
  ADD CONSTRAINT rsvps_pace_allowed CHECK (pace IS NULL OR pace IN ('walk', 'run_walk', 'easy_run', 'faster_run'));