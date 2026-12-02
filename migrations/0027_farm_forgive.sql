-- "Forgive this line" in the watch. The farm gate counts other paid addresses
-- on one connection inside FARM_WINDOW_MS. A row here moves that horizon
-- forward for a single line, so pours before forgiven_at stop counting: a
-- recycled carrier-NAT address no longer pays for whoever burned through it
-- last month. Nothing here loosens the day lock or the IP quota. Boot runs the
-- same DDL in ensureFarmForgiveSchema, so this file is safe to apply before or
-- after deploy.

create table if not exists faucet_farm_forgiven (
  ip_hash text primary key,
  forgiven_at timestamptz not null default now()
);
