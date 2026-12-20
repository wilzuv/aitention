-- Apply to existing installations before deploying the new UI or MCP.
BEGIN;

ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS deadline date;
ALTER TABLE public.goal_logs
  DROP CONSTRAINT goal_logs_check,
  DROP CONSTRAINT goal_logs_kind_check,
  ADD CONSTRAINT goal_logs_check CHECK (
    (kind <> 'note' OR note IS NOT NULL)
    AND (kind <> 'review' OR (note IS NOT NULL AND btrim(note) <> ''))
  ),
  ADD CONSTRAINT goal_logs_kind_check CHECK (kind IN ('note', 'status_change', 'review'));

COMMIT;
