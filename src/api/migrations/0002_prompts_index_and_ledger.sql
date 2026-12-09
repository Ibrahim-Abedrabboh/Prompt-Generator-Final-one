-- Add composite index for efficient user history queries
CREATE INDEX IF NOT EXISTS `prompts_user_id_created_at_idx` ON `prompts` (`user_id`, `created_at` DESC);

-- Optional: generation ledger for telemetry (lightweight)
CREATE TABLE IF NOT EXISTS `generation_events` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `mode` text NOT NULL, -- generic | claude
  `model` text,
  `status` text NOT NULL, -- success | failed | clarification
  `latency_ms` integer,
  `created_at` integer NOT NULL
);
CREATE INDEX IF NOT EXISTS `generation_events_user_created_idx` ON `generation_events` (`user_id`, `created_at` DESC);
