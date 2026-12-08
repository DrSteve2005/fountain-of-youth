-- Routing fees.
--
-- A pour debited the pot its face amount while the wallet paid that amount plus
-- the Lightning routing fee, so the pot overstated itself by every fee ever
-- paid. The gap only surfaced when the keeper pressed refresh, which clamped the
-- pot down to the wallet and took weeks of fees out in one visible drop.
--
-- fee_msats_total is the lifetime fee bill, kept for display. fee_msats_owed
-- carries the sub-sat remainder between pours: a single fee is usually well
-- under one sat, so flooring each one would charge nothing at all. Whole sats
-- come out of the pot as the remainder accumulates. Per-pour fees are recorded
-- on the claim for stats.
--
-- Boot runs the same DDL in ensureLightningSchema, so this file is safe to
-- apply before or after deploy.

alter table faucet_pool
  add column if not exists fee_msats_total bigint not null default 0;

alter table faucet_pool
  add column if not exists fee_msats_owed bigint not null default 0;

alter table faucet_claims
  add column if not exists fee_msats integer;
