-- Everything the request path used to create on the fly.
--
-- Nine of these objects had never been written into a migration: they existed
-- in production only because an `ensure*Schema` call created them on a live
-- request. That was load-bearing — a fresh clone deployed from migrations alone
-- would have been missing them — so they have to land here before that runtime
-- DDL can be removed from the hot path. Every statement is idempotent, so on an
-- existing spring this file is a no-op.
--
-- Named explicitly rather than left to run per request because an
-- `alter table ... add column if not exists` is not free even when it changes
-- nothing: it takes an ACCESS EXCLUSIVE lock, and readPool was issuing about
-- twenty of them on every page load and every ten-second poll.

-- Seasonal badges (were in ensureHallowSchema / ensureXmasSchema).
alter table faucet_drinkers add column if not exists is_hallow boolean not null default false;
alter table faucet_drinkers add column if not exists is_xmas boolean not null default false;

-- One-shot repair flags for those badges. Each marks a backfill as done so it
-- never runs twice; they must exist before the backfills consult them.
alter table faucet_pool add column if not exists hallow_one_undone boolean not null default false;
alter table faucet_pool add column if not exists hallow_october_only boolean not null default false;
alter table faucet_pool add column if not exists hallow_paid_only boolean not null default false;
alter table faucet_pool add column if not exists hallow_october_grant boolean not null default false;

-- The keeper's public tip address (was in ensureTipAddressSchema).
alter table faucet_pool add column if not exists tip_ln_address text;

-- Gate for the public-tip settle pass (was created inside settleOpenPublicTips).
alter table faucet_pool add column if not exists tip_settle_at timestamptz;

-- Addresses barred from filling the spring (was in ensureFillBlockSchema).
create table if not exists faucet_fill_blocks (
  address_norm text primary key,
  address_hash text not null unique,
  created_at timestamptz not null default now()
);
