ALTER TABLE public.reports
  ADD COLUMN IF NOT EXISTS satisfaction_score integer NOT NULL DEFAULT 50 CHECK (satisfaction_score >= 0 AND satisfaction_score <= 100),
  ADD COLUMN IF NOT EXISTS satisfaction_label text NOT NULL DEFAULT 'Neutro';