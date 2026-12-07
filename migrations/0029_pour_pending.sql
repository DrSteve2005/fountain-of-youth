-- A payout the wallet never confirmed must not be refunded on a guess.
--
-- Before this, a timed-out payBolt11 call was treated as a definite failure:
-- the pot was credited back, the claim row deleted and the day locks released,
-- while the HTLC could still settle. A hold invoice turns that into a drain.
--
-- Claims are now born 'pending' and become 'sent' only once the wallet says so.
-- Anything still pending is settled or reversed by reconcilePendingPours, which
-- asks the wallet about the payment by hash. 'pending' rows keep their sats
-- deducted and their day locks held: the conservative direction.
--
-- Default 'sent' is right for every row that already exists — those were only
-- written after a successful pay.

alter table faucet_claims
  add column if not exists pay_state text not null default 'sent';

-- Proof of settlement, when the wallet gives one back.
alter table faucet_claims
  add column if not exists pay_preimage text;

-- Last time the reconciler asked the wallet about this pour.
alter table faucet_claims
  add column if not exists pay_checked_at timestamptz;

create index if not exists faucet_claims_pending_idx
  on faucet_claims (created_at)
  where pay_state = 'pending';

-- faucet_claims.payment_hash now always holds the invoice's own payment hash,
-- written before the pay call so a crashed request still leaves a lookup key.
-- Older rows hold whatever the wallet returned (a preimage, for NWC); those are
-- already 'sent' and are never looked up again.
create index if not exists faucet_claims_payment_hash_idx
  on faucet_claims (payment_hash);

-- Gate for the opportunistic reconcile pass, same idiom as tip_settle_at.
alter table faucet_pool
  add column if not exists pour_reconcile_at timestamptz;
