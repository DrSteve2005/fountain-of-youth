-- Keeper streak restore.
--
-- A streak is checked against the drinker's last paid pour, so a dead streak
-- cannot be brought back by pressing pour on a dry day. That same check would
-- undo a keeper restore on the next drink. streak_restored_at is the day the
-- keeper handed a run back; everywhere a streak is checked it is read next to
-- the last paid pour and the later of the two counts. Null for everyone the
-- keeper has never touched, which leaves them exactly as before.
--
-- Boot runs the same DDL in ensureStreakSchema, so this file is safe to apply
-- before or after deploy.

alter table faucet_drinkers
  add column if not exists streak_restored_at timestamptz;
