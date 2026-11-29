-- Trailhead check-in: first-timer answer, who brought them, and a per-run headcount.
-- Additive only. Existing rows keep NULL, which the app reads as "not asked".
ALTER TABLE public.run_checkins ADD COLUMN IF NOT EXISTS first_timer boolean;
ALTER TABLE public.run_checkins ADD COLUMN IF NOT EXISTS brought_by text;
ALTER TABLE public.run_checkins DROP CONSTRAINT IF EXISTS run_checkins_brought_by_length;
ALTER TABLE public.run_checkins ADD CONSTRAINT run_checkins_brought_by_length
  CHECK (brought_by IS NULL OR char_length(brought_by) <= 80);

CREATE TABLE IF NOT EXISTS public.run_headcounts (
  event_id text PRIMARY KEY,
  event_date date NOT NULL,
  headcount integer NOT NULL CHECK (headcount BETWEEN 0 AND 1000),
  updated_by text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.run_headcounts TO service_role;

ALTER TABLE public.run_headcounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role manages headcounts" ON public.run_headcounts;
CREATE POLICY "Service role manages headcounts"
  ON public.run_headcounts FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

NOTIFY pgrst, 'reload schema';
