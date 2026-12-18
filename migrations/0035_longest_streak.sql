-- Longest streak.
--
-- current_streak is overwritten when a run breaks, so nothing kept the best run
-- a drinker ever had. longest_streak only goes up, on each paid pour.
-- longest_backfilled is flipped by the one-time backfill at boot, not here: it
-- replays each drinker's paid days through the site's own streak rules, which
-- needs the freeze log and the grace-day logic in src/lib/faucet.ts.
--
-- Boot runs the same DDL in ensureLongestStreakSchema, so this file is safe to
-- apply before or after deploy.

alter table faucet_drinkers
  add column if not exists longest_streak integer not null default 0;

alter table faucet_pool
  add column if not exists longest_backfilled boolean not null default false;
