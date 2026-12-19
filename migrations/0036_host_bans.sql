-- Keeper ban on a wallet domain.
--
-- Every limit in the gate hangs on the connection or on the address. Someone
-- with their own Lightning server has endless addresses, and a new connection
-- for each one, so neither ever repeats. What does repeat is the domain, and a
-- domain costs money. A row here closes one domain, with its subdomains and the
-- names that already drank there, until the given moment. After that the row
-- does nothing. No address and no connection is stored, only the domain.
--
-- Boot runs the same DDL in ensureHostBanSchema, so this file is safe to apply
-- before or after deploy.

create table if not exists faucet_host_bans (
  host text primary key,
  banned_at timestamptz not null default now(),
  until timestamptz not null
);
