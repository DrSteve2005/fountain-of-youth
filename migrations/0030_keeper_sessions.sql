-- Keeper credentials: a real KDF, and sessions instead of a standing password.
--
-- Before this the keeper phrase was the credential on every keeper request —
-- sent in the body of a poll every twelve seconds, kept in sessionStorage, and
-- valid forever once read. verifyKeeper now mints a short-lived token and
-- everything else runs on that, so the phrase crosses the wire once per unlock.
--
-- The stored hash was also an unsalted single SHA-256: crackable at GPU rate
-- from a database dump, and identical across every install of this code, so one
-- precomputed table would cover all of them. keeper_kdf records which scheme a
-- row uses; a 'sha256' row is upgraded to scrypt in place on the next
-- successful unlock, which is the only moment the phrase is available. Nothing
-- has to be re-entered.

alter table faucet_pool add column if not exists keeper_hash text;
alter table faucet_pool add column if not exists keeper_salt text;
alter table faucet_pool add column if not exists keeper_kdf text;

-- Existing installs hold a SHA-256 hash seeded from KEEPER_HASH. Label it so
-- keeperMatches knows which scheme to verify against.
update faucet_pool
set keeper_kdf = 'sha256'
where id = 1
  and keeper_kdf is null
  and coalesce(keeper_hash, '') <> '';

-- Only the hash of a token is stored, so a dump of this table cannot be
-- replayed. expires_at slides forward on each use.
create table if not exists faucet_keeper_sessions (
  token_hash text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  last_seen_at timestamptz not null default now()
);

create index if not exists faucet_keeper_sessions_expiry_idx
  on faucet_keeper_sessions (expires_at);
