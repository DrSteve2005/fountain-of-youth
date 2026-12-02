-- What the gate turned away. Only paid pours land in faucet_claims, so a quiet
-- day and a day of limits eating real newcomers used to look identical from the
-- watch: "no visible abuse" had no denominator. One row per UTC day per reason,
-- counts only — no address, no connection, nothing that identifies a visitor,
-- so this adds nothing to what Privacy already describes. Boot runs the same
-- DDL in ensureRefusalSchema, so this file is safe to apply before or after
-- deploy.

create table if not exists faucet_refusals (
  day date not null,
  reason text not null,
  n integer not null default 0,
  primary key (day, reason)
);
