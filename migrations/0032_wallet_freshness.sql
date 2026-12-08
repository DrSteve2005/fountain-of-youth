-- Wallet balance freshness.
--
-- wallet_sats is a cached copy of the connected wallet's balance, kept by
-- arithmetic on the pour and fill paths, so routing fees and anything spent or
-- received outside the faucet make it drift. This column records when that copy
-- was last read from the wallet itself, so a page load can re-probe once the
-- copy goes stale instead of waiting for the keeper to press refresh.
--
-- Boot runs the same DDL in ensureLightningSchema, so this file is safe to
-- apply before or after deploy. Null means never probed, which reads as stale.

alter table faucet_pool
  add column if not exists wallet_sats_at timestamptz;
