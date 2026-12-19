import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql, type Sql } from "@/lib/db";
import { GEO_BLOCKED_MESSAGE, isBlockedCountry } from "@/lib/geo-block";
import {
  COOLDOWN_MS,
  IP_DRINKS_PER_DAY,
  FARM_ADDRESS_CAP,
  FARM_WINDOW_MS,
  freshDayBudget,
  farmPuzzleBits,
  LEGACY_LIMIT,
  POUR_500,
  POUR_1000,
  MAX_CLAIMS_PER_DAY,
  MAX_FUND_SATS,
  MAX_POOL_SATS,
  MAX_TIP_SATS,
  MIN_CLAIM_SATS,
  MIN_FUND_SATS,
  MIN_TIP_SATS,
  TIP_COOLDOWN_MS,
  animalTier,
  asPourTier,
  banDomain,
  classifyDestination,
  donorTier,
  HOST_BAN_HOURS,
  HOST_SETTLED_MS,
  isBareLnurl,
  isClaimableLightning,
  LNURL_KNOWN_BEFORE,
  jackpotBoostPct,
  dailyPourBudget,
  dailyCapApplies,
  jackpotSatsForPot,
  advertisedJackpotSats,
  pourableSats,
  payoutBoostPct,
  liveStreak,
  longestStreakFromDays,
  type KeeperWatch,
  type WatchCluster,
  type WatchDay,
  type WatchHost,
  type WatchHostBan,
  type WatchPour,
  type WatchRefusal,
  streakBoardSince,
  streakRestoreDays,
  streakRestoreTarget,
  STREAK_RESTORE_MAX,
  trustedLastDrink,
  isHallowSeason,
  HALLOW_STREAK_DAYS,
  hallowPaidRun,
  hallowProgress,
  isXmasSeason,
  XMAS_FROM,
  XMAS_UNTIL,
  XMAS_STREAK_DAYS,
  xmasPaidRun,
  xmasProgress,
  applyStreakDrink,
  shouldBackfillGrace,
  maskDestination,
  makeRefCode,
  parseRefCode,
  parseUsername,
  REF_CODE_LENGTH,
  rollPour,
  dayExhausted,
  dayHasRoom,
  dayOrdinaryRoom,
  fitOrdinaryPour,
  formatFillWait,
  dayPourFloor,
  msUntilNextPour,
  type PourMark,
  tierForAmount,
  utcDateString,
  utcDayStart,
  utcShift,
  utcYesterday,
  isStrongKeeperPhrase,
  type ClaimResult,
  type DepositInvoice,
  type DonorEntry,
  type DrinkerPreview,
  type FaucetState,
  type LeaderEntry,
  type PublicPot,
  type RecentPour,
  type StreakFreeze,
  type WalletKind,
  type WalletStatus,
  withDryFreeze,
} from "@/lib/faucet";
import { POW_DIFFICULTY, POW_TTL_MS, leadingZeroBits, powPayload } from "@/lib/pow";

type PoolRow = {
  balance_sats: number;
  total_funded_sats: number;
  total_claimed_sats: number;
  claim_count: number;
  fund_count: number;
  wallet_kind: string | null;
  wallet_sats: number | null;
  wallet_sats_at: string | Date | null;
  tip_ln_address: string | null;
  legacy_awarded: number | null;
  maintenance: boolean | null;
  streak_freeze_from: string | null;
  streak_freeze_until: string | null;
  streak_freeze_log?: unknown;
  grace_backfilled?: boolean | null;
};

type ClaimRow = {
  id: number;
  amount_sats: number;
  destination_kind: string;
  destination_mask: string;
  created_at: Date | string;
  paid: boolean;
  pour_tier: string | null;
  username: string | null;
};

type DrinkerRow = {
  destination_mask: string;
  username: string | null;
  total_sats: number;
  drink_count: number;
  current_streak: number;
  longest_streak?: number | null;
  last_drink_utc: string | null;
  is_legacy: boolean;
  legacy_rank: number | null;
  is_pour_500: boolean;
  is_pour_1000: boolean;
  grace_token?: boolean;
  is_hallow?: boolean;
  is_xmas?: boolean;
  last_paid_at?: Date | string | null;
  referral_count?: number | null;
  ref_code?: string | null;
};

/** SHA-256 of `fountain:${phrase}`. Set in the environment. Never commit it. */
const KEEPER_HASH = (process.env.KEEPER_HASH ?? "").trim().toLowerCase();

function publicWalletError(err: unknown, fallback: string): string {
  const message = err instanceof Error ? err.message : fallback;
  if (/invalid nwc|invalid secret/i.test(message)) {
    return "That NWC string is not valid.";
  }
  if (/timeout|did not answer|network|econnrefused|enotfound/i.test(message)) {
    return "The wallet did not answer. Check the connection and try again.";
  }
  if (/LIGHTNING_HOST_PAGE|invalid JSON/i.test(message)) {
    return "The wallet did not answer with Lightning. Check the connection and try again.";
  }
  return message || fallback;
}

async function hashToken(token: string): Promise<string> {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(`fountain:${token}`).digest("hex");
}

/**
 * The original keeper hash: one round of SHA-256, unsalted.
 *
 * Still needed to read a hash written before the scrypt upgrade, and to accept
 * the `KEEPER_HASH` the environment seeds a fresh install with. Never used for
 * a new write — see `scryptKeeper`.
 */
async function hashKeeper(phrase: string): Promise<string> {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(`fountain:${phrase.trim()}`).digest("hex");
}

/**
 * Keeper hash, properly.
 *
 * An unsalted single SHA-256 is crackable at full GPU rate from a database
 * dump, and identical across every install of this code, so one precomputed
 * table covers all of them. scrypt with a per-install salt makes each guess
 * cost memory and time, and makes work done against one spring worthless
 * against another.
 *
 * N = 2^15 lands around a tenth of a second on Vercel's runtime. That is paid
 * once per unlock, not per keeper request, because a successful unlock hands
 * back a session token — which is the other half of this change.
 */
const KEEPER_SCRYPT = { N: 1 << 15, r: 8, p: 1, keylen: 32 } as const;

async function scryptKeeper(phrase: string, saltHex: string): Promise<string> {
  const { scrypt } = await import("node:crypto");
  const { Buffer } = await import("node:buffer");
  const salt = Buffer.from(saltHex, "hex");
  return new Promise<string>((resolve, reject) => {
    scrypt(
      phrase.trim(),
      salt,
      KEEPER_SCRYPT.keylen,
      {
        N: KEEPER_SCRYPT.N,
        r: KEEPER_SCRYPT.r,
        p: KEEPER_SCRYPT.p,
        maxmem: 128 * 1024 * 1024,
      },
      (err, derived) => {
        if (err) reject(err);
        else resolve(derived.toString("hex"));
      },
    );
  });
}

/** Write the phrase under scrypt with a fresh salt. Used on rotate and upgrade. */
async function storeKeeperScrypt(sql: Sql, phrase: string): Promise<void> {
  const { randomBytes } = await import("node:crypto");
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptKeeper(phrase, salt);
  await sql`
    update faucet_pool
    set keeper_hash = ${hash}, keeper_salt = ${salt}, keeper_kdf = ${"scrypt"}
    where id = 1
  `;
}

/** First few misses are free (fat fingers); after that the wait doubles each miss. */
const KEEPER_FREE_ATTEMPTS = 3;
const KEEPER_LOCK_BASE_MS = 5_000;
const KEEPER_LOCK_MAX_MS = 30 * 60_000;

type KeeperCheck = { ok: boolean; error?: string; retryAfterMs?: number };

async function hashKeeperIp(ip: string): Promise<string> {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(`keeper-ip:${ip}`).digest("hex");
}

async function ensureKeeperAttemptSchema(sql: Sql): Promise<void> {
  await sql.query(`
    create table if not exists faucet_keeper_attempts (
      ip_hash text primary key,
      fail_count integer not null default 0,
      locked_until timestamptz,
      updated_at timestamptz not null default now()
    )
  `);
}

function keeperLockMs(failCount: number): number {
  if (failCount <= KEEPER_FREE_ATTEMPTS) return 0;
  const steps = failCount - KEEPER_FREE_ATTEMPTS;
  return Math.min(KEEPER_LOCK_MAX_MS, KEEPER_LOCK_BASE_MS * 2 ** (steps - 1));
}

const LOCKED_MESSAGE = "Too many attempts. The spring has sealed itself for a while.";

async function keeperMatches(phrase: string): Promise<KeeperCheck> {
  const sql = await getSql();
  const ipHash = await hashKeeperIp(await clientIp());

  const row = (
    await sql<{ fail_count: number; locked_until: Date | string | null }>`
    select fail_count, locked_until from faucet_keeper_attempts
    where ip_hash = ${ipHash}
  `
  )[0];
  if (row?.locked_until) {
    const remaining = new Date(row.locked_until).getTime() - Date.now();
    if (remaining > 0) {
      return { ok: false, error: LOCKED_MESSAGE, retryAfterMs: remaining };
    }
  }

  // A fresh install starts from the environment's SHA-256 hash and upgrades to
  // scrypt on the first successful unlock, so nothing has to be re-entered.
  if (/^[0-9a-f]{64}$/.test(KEEPER_HASH)) {
    await sql.query(
      "update faucet_pool set keeper_hash = $1, keeper_kdf = 'sha256' where id = 1 and (keeper_hash is null or keeper_hash = '')",
      [KEEPER_HASH],
    );
  }
  const stored = (
    await sql<{
      keeper_hash: string | null;
      keeper_salt: string | null;
      keeper_kdf: string | null;
    }>`
    select keeper_hash, keeper_salt, keeper_kdf from faucet_pool where id = 1
  `
  )[0];
  const expected = stored?.keeper_hash;

  let matched = false;
  let legacy = false;
  if (expected) {
    const { timingSafeEqual } = await import("node:crypto");
    const { Buffer } = await import("node:buffer");
    const scrypted = stored?.keeper_kdf === "scrypt" && stored.keeper_salt;
    const got = scrypted
      ? await scryptKeeper(phrase, stored.keeper_salt!)
      : await hashKeeper(phrase);
    legacy = !scrypted;
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(got, "hex");
    matched = a.length === b.length && timingSafeEqual(a, b);
  }

  if (matched) {
    await sql`delete from faucet_keeper_attempts where ip_hash = ${ipHash}`;
    if (legacy) {
      // Right phrase, old hash. Re-wrap it under scrypt now that we have the
      // plaintext in hand; this is the only moment it is available.
      try {
        await storeKeeperScrypt(sql, phrase);
      } catch (err) {
        console.warn("[keeper] could not upgrade the stored hash:", err);
      }
    }
    return { ok: true };
  }

  const nextFail = Number(row?.fail_count ?? 0) + 1;
  const lockMs = keeperLockMs(nextFail);
  const lockedUntil = lockMs > 0 ? new Date(Date.now() + lockMs) : null;
  await sql`
    insert into faucet_keeper_attempts (ip_hash, fail_count, locked_until)
    values (${ipHash}, ${nextFail}, ${lockedUntil})
    on conflict (ip_hash) do update set
      fail_count = ${nextFail},
      locked_until = ${lockedUntil},
      updated_at = now()
  `;
  return lockMs > 0
    ? { ok: false, error: LOCKED_MESSAGE, retryAfterMs: lockMs }
    : { ok: false, error: "Not the keeper." };
}

/**
 * How long a keeper session lives, refreshed on every use. Long enough to work
 * through a session at the dashboard, short enough that a token lifted off a
 * machine goes stale on its own.
 */
const KEEPER_SESSION_TTL_HOURS = 4;

async function hashSessionToken(token: string): Promise<string> {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(`keeper-session:${token}`).digest("hex");
}

/**
 * Hand back a bearer token for a keeper who has just proved the phrase.
 *
 * The phrase used to be the credential on every keeper request: sent in the
 * body of a poll every twelve seconds, parked in sessionStorage, and good
 * forever once read. A token is sent instead, only its hash is stored, and it
 * expires. The phrase now crosses the wire once per unlock.
 */
async function mintKeeperSession(sql: Sql): Promise<{ token: string; expiresAt: string }> {
  const { randomBytes } = await import("node:crypto");
  const token = randomBytes(32).toString("base64url");
  const row = (
    await sql<{ expires_at: Date | string }>`
      insert into faucet_keeper_sessions (token_hash, expires_at)
      values (
        ${await hashSessionToken(token)},
        now() + ${`${KEEPER_SESSION_TTL_HOURS} hours`}::interval
      )
      returning expires_at
    `
  )[0];
  // Opportunistic tidy-up; the table is tiny and only the keeper writes to it.
  await sql`delete from faucet_keeper_sessions where expires_at < now() - interval '7 days'`;
  return {
    token,
    expiresAt: row?.expires_at ? toIso(row.expires_at) : new Date().toISOString(),
  };
}

/** True when the token is live. Sliding expiry: using it keeps it alive. */
async function keeperSessionValid(sql: Sql, token: string): Promise<boolean> {
  if (token.length < 16) return false;
  const row = (
    await sql<{ token_hash: string }>`
      update faucet_keeper_sessions
      set
        last_seen_at = now(),
        expires_at = now() + ${`${KEEPER_SESSION_TTL_HOURS} hours`}::interval
      where token_hash = ${await hashSessionToken(token)}
        and expires_at > now()
      returning token_hash
    `
  )[0];
  return Boolean(row);
}

async function endKeeperSession(sql: Sql, token: string): Promise<void> {
  if (!token) return;
  await sql`
    delete from faucet_keeper_sessions where token_hash = ${await hashSessionToken(token)}
  `;
}

/** What every keeper endpoint accepts: a session token, or the phrase itself. */
type KeeperCredential = {
  keeperPhrase?: string | undefined;
  keeperToken?: string | undefined;
};

const KEEPER_CREDENTIAL = {
  keeperPhrase: z.string().min(1).max(80).optional(),
  keeperToken: z.string().min(16).max(400).optional(),
};

const DOOR_CLOSED = "The spring door closed. Unlock it again.";

/**
 * Authorise a keeper request.
 *
 * A token is the normal path. The phrase is still accepted so a tab that was
 * already open when this deployed keeps working, and so a fresh install can be
 * driven before anything has minted a session.
 */
async function keeperGate(data: KeeperCredential): Promise<KeeperCheck> {
  const token = data.keeperToken?.trim() ?? "";
  if (token) {
    const sql = await getSql();
    if (await keeperSessionValid(sql, token)) return { ok: true };
    return { ok: false, error: DOOR_CLOSED };
  }
  const phrase = data.keeperPhrase?.trim() ?? "";
  if (!phrase) return { ok: false, error: "Not the keeper." };
  return keeperMatches(phrase);
}

function toIso(value: Date | string): string {
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString();
}

function asWalletKind(value: string | null): WalletKind | null {
  if (value === "nwc" || value === "lnbits") return value;
  return null;
}

function paidUtc(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return utcDateString(date);
}

function toLeader(row: DrinkerRow, freeze?: StreakFreeze | null): LeaderEntry {
  const total = Number(row.total_sats);
  const hasGrace = Boolean(row.grace_token);
  const anchor = trustedLastDrink(
    row.last_drink_utc,
    paidUtc(row.last_paid_at),
    freeze,
    hasGrace,
  );
  const streak = liveStreak(
    Number(row.current_streak),
    anchor,
    new Date(),
    freeze,
    hasGrace,
  );
  return {
    mask: row.destination_mask,
    username: row.username?.trim() || null,
    totalSats: total,
    streak,
    drinks: Number(row.drink_count),
    tier: animalTier(total),
    legacy: Boolean(row.is_legacy),
    legacyRank: row.legacy_rank != null ? Number(row.legacy_rank) : null,
    pour500: Boolean(row.is_pour_500),
    pour1000: Boolean(row.is_pour_1000),
    graceToken: hasGrace && streak > 0,
    hallow: Boolean(row.is_hallow),
    xmas: Boolean(row.is_xmas),
    referrals: Number(row.referral_count ?? 0),
  };
}

/**
 * Schema and one-shot repairs, once per server instance.
 *
 * These used to run on every request: readPool alone issued about twenty
 * `alter table ... add column if not exists` statements plus several table
 * scans, on every page load and every ten-second poll. A no-op ALTER is not
 * free — it takes an ACCESS EXCLUSIVE lock, so concurrent requests serialised
 * against each other — and the scans cost real Neon compute.
 *
 * migrations/ is the source of truth for the schema now (0031 backfilled the
 * nine objects that had only ever been created here). This stays as a safety
 * net for a deploy whose migration step has not run yet, and to carry the
 * flag-gated one-shot repairs, which are cheap after their first pass.
 *
 * Nothing in the chain below may call this function: it awaits its own promise,
 * so a re-entrant call would deadlock. Helpers that used to do their own DDL
 * now do none.
 */
const schemaRef = globalThis as typeof globalThis & {
  __fountainSchemaOnce__?: Promise<void>;
};

async function ensureSchemaOnce(sql: Sql): Promise<void> {
  schemaRef.__fountainSchemaOnce__ ??= (async () => {
    const lightning = await import("@/lib/lightning.server");
    await lightning.ensureLightningSchema(sql);
    await ensureStreakSchema(sql);
    await ensureLegacySchema(sql);
    await ensureGraceSchema(sql);
    await ensureHallowSchema(sql);
    await ensureXmasSchema(sql);
    await ensureTipAddressSchema(sql);
    await ensurePourTierSchema(sql);
    await ensureDonorSchema(sql);
    await ensureUsernameSchema(sql);
    await ensureReferralSchema(sql);
    await ensureDayLockSchema(sql);
    await ensureMaintenanceSchema(sql);
    await ensureDryFreezeSchema(sql);
    await ensureLongestStreakSchema(sql);
    await ensureFillBlockSchema(sql);
    await ensureFarmForgiveSchema(sql);
    await ensureRefusalSchema(sql);
    await ensureHostBanSchema(sql);
    await ensureKeeperAttemptSchema(sql);
    await ensurePaidPoursOnly(sql);
  })().catch((err) => {
    schemaRef.__fountainSchemaOnce__ = undefined;
    throw err;
  });
  return schemaRef.__fountainSchemaOnce__;
}

async function ensureStreakSchema(sql: Sql): Promise<void> {
  await sql.query(`
    create table if not exists faucet_drinkers (
      destination_hash text primary key,
      destination_mask text not null,
      total_sats integer not null default 0,
      drink_count integer not null default 0,
      current_streak integer not null default 0,
      last_drink_utc text,
      updated_at timestamptz not null default now()
    )
  `);
  // Keeper streak restores. Migration 0034 does the same.
  await sql.query(
    "alter table faucet_drinkers add column if not exists streak_restored_at timestamptz",
  );
}

async function ensureLegacySchema(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_drinkers add column if not exists is_legacy boolean not null default false",
  );
  await sql.query(
    "alter table faucet_drinkers add column if not exists legacy_rank integer",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists legacy_awarded integer not null default 0",
  );
  await sql.query(`
    with ranked as (
      select destination_hash,
             row_number() over (order by updated_at asc) as rn
      from faucet_drinkers
      where total_sats > 0 and is_legacy = false
    ),
    cap as (
      select greatest(
        0,
        ${LEGACY_LIMIT} - coalesce(
          (select legacy_awarded from faucet_pool where id = 1),
          0
        )
      ) as slots_left
    )
    update faucet_drinkers d
    set
      is_legacy = true,
      legacy_rank = coalesce(
        (select legacy_awarded from faucet_pool where id = 1),
        0
      ) + r.rn
    from ranked r, cap
    where d.destination_hash = r.destination_hash
      and r.rn <= cap.slots_left
  `);
  await sql.query(`
    update faucet_pool
    set legacy_awarded = (
      select count(*)::int from faucet_drinkers where is_legacy = true
    )
    where id = 1
  `);
}

async function assignPour500(sql: Sql): Promise<void> {
  await sql.query(`
    with ranked as (
      select destination_hash
      from faucet_claims
      where paid = true and destination_hash is not null
      order by created_at asc, id asc
      offset ${POUR_500 - 1} limit 1
    )
    update faucet_drinkers d
    set is_pour_500 = true
    from ranked
    where d.destination_hash = ranked.destination_hash
      and not exists (select 1 from faucet_drinkers x where x.is_pour_500 = true)
  `);
}

async function ensureHallowSchema(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_drinkers add column if not exists is_hallow boolean not null default false",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists hallow_one_undone boolean not null default false",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists hallow_october_only boolean not null default false",
  );
  await undoOneDrinkHallow(sql);
  await stripHallowOutsideOctober(sql);
  await grantOctoberHallow(sql);
  await stripHallowWithoutPaidRun(sql);
}

/**
 * Winter Lights candle. One boolean on the drinker, added once per server
 * instance. A failed pass clears the slot so the next call retries.
 */
const xmasSchemaRef = globalThis as typeof globalThis & {
  __fountainXmasSchema__?: Promise<void>;
};

async function ensureXmasSchema(sql: Sql): Promise<void> {
  xmasSchemaRef.__fountainXmasSchema__ ??= (async () => {
    await sql.query(
      "alter table faucet_drinkers add column if not exists is_xmas boolean not null default false",
    );
  })().catch((err) => {
    xmasSchemaRef.__fountainXmasSchema__ = undefined;
    throw err;
  });
  return xmasSchemaRef.__fountainXmasSchema__;
}

function utcClaimDay(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString().slice(0, 10);
}

function longestPaidRun(days: string[]): number {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev = "";
  for (const day of sorted) {
    run = prev && utcShift(prev, 1) === day ? run + 1 : 1;
    prev = day;
    if (run > best) best = run;
  }
  return best;
}

/** A single October drink is progress, not the lantern. Take back marks that jumped the line. */
async function undoOneDrinkHallow(sql: Sql): Promise<void> {
  const flagged = (
    await sql<{ hallow_one_undone: boolean | null }>`
      select hallow_one_undone from faucet_pool where id = 1
    `
  )[0];
  if (flagged?.hallow_one_undone) return;
  const marked = await sql<{ destination_hash: string }>`
    select destination_hash from faucet_drinkers where is_hallow = true
  `;
  for (const row of marked) {
    const claims = await sql<{ created_at: Date | string }>`
      select created_at from faucet_claims
      where paid = true and destination_hash = ${row.destination_hash}
    `;
    const run = longestPaidRun(claims.map((claim) => utcClaimDay(claim.created_at)));
    if (run >= HALLOW_STREAK_DAYS) continue;
    await sql`
      update faucet_drinkers
      set is_hallow = false
      where destination_hash = ${row.destination_hash}
    `;
  }
  await sql`
    update faucet_pool set hallow_one_undone = true where id = 1
  `;
}

/** A streak from before October is not the lantern. Three paid October days, or nothing. */
async function stripHallowOutsideOctober(sql: Sql): Promise<void> {
  const flagged = (
    await sql<{ hallow_october_only: boolean | null }>`
      select hallow_october_only from faucet_pool where id = 1
    `
  )[0];
  if (flagged?.hallow_october_only) return;
  const marked = await sql<{ destination_hash: string }>`
    select destination_hash from faucet_drinkers where is_hallow = true
  `;
  for (const row of marked) {
    const claims = await octoberClaimDays(sql, row.destination_hash);
    const run = hallowPaidRun(claims);
    if (run >= HALLOW_STREAK_DAYS) continue;
    await sql`
      update faucet_drinkers
      set is_hallow = false
      where destination_hash = ${row.destination_hash}
    `;
  }
  await sql`
    update faucet_pool set hallow_october_only = true where id = 1
  `;
}

const HALLOW_FROM = new Date("2026-10-01T00:00:00.000Z");
const HALLOW_UNTIL = new Date("2026-11-01T00:00:00.000Z");

async function octoberClaimDays(sql: Sql, destinationHash: string): Promise<string[]> {
  const rows = await sql<{ created_at: Date | string }>`
    select created_at
    from faucet_claims
    where paid = true
      and destination_hash = ${destinationHash}
      and created_at >= ${HALLOW_FROM}
      and created_at < ${HALLOW_UNTIL}
  `;
  return rows.map((row) => utcClaimDay(row.created_at));
}

/** A held day is not a drink. Take the lantern back unless three October pours were paid. */
/** Paid days inside the Winter Lights window. Days outside it never count. */
async function xmasClaimDays(sql: Sql, destinationHash: string): Promise<string[]> {
  const rows = await sql<{ created_at: Date | string }>`
    select created_at
    from faucet_claims
    where paid = true
      and destination_hash = ${destinationHash}
      and created_at >= ${XMAS_FROM}
      and created_at < ${XMAS_UNTIL}
  `;
  return rows.map((row) => utcClaimDay(row.created_at));
}

/** First-drink invites that counted inside the event. Sizes the final refill. */
async function xmasReferralCount(sql: Sql): Promise<number> {
  const row = (
    await sql<{ n: number }>`
      select count(*)::int as n from faucet_referrals
      where created_at >= ${XMAS_FROM} and created_at < ${XMAS_UNTIL}
    `
  )[0];
  return Number(row?.n ?? 0);
}

async function stripHallowWithoutPaidRun(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_pool add column if not exists hallow_paid_only boolean not null default false",
  );
  const flagged = (
    await sql<{ hallow_paid_only: boolean | null }>`
      select hallow_paid_only from faucet_pool where id = 1
    `
  )[0];
  if (flagged?.hallow_paid_only) return;
  const marked = await sql<{ destination_hash: string }>`
    select destination_hash from faucet_drinkers where is_hallow = true
  `;
  for (const row of marked) {
    const days = await octoberClaimDays(sql, row.destination_hash);
    if (hallowPaidRun(days) >= HALLOW_STREAK_DAYS) continue;
    await sql`
      update faucet_drinkers
      set is_hallow = false
      where destination_hash = ${row.destination_hash}
    `;
  }
  await sql`
    update faucet_pool set hallow_paid_only = true where id = 1
  `;
}

/** The first October check missed real three-day streaks. Put the lantern back. */
async function grantOctoberHallow(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_pool add column if not exists hallow_october_grant boolean not null default false",
  );
  const flagged = (
    await sql<{ hallow_october_grant: boolean | null }>`
      select hallow_october_grant from faucet_pool where id = 1
    `
  )[0];
  if (flagged?.hallow_october_grant) return;
  const drinkers = await sql<{
    destination_hash: string;
    current_streak: number;
    last_drink_utc: string | null;
  }>`
    select destination_hash, current_streak, last_drink_utc
    from faucet_drinkers
    where coalesce(is_hallow, false) = false
  `;
  for (const row of drinkers) {
    const days = await octoberClaimDays(sql, row.destination_hash);
    if (hallowPaidRun(days) < HALLOW_STREAK_DAYS) continue;
    await sql`
      update faucet_drinkers
      set is_hallow = true
      where destination_hash = ${row.destination_hash}
    `;
  }
  await sql`
    update faucet_pool set hallow_october_grant = true where id = 1
  `;
}

async function ensureGraceSchema(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_drinkers add column if not exists grace_token boolean not null default false",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists grace_backfilled boolean not null default false",
  );
  await backfillGraceOnce(sql);
}

async function backfillGraceOnce(sql: Sql): Promise<void> {
  const flagged = (
    await sql<{ grace_backfilled: boolean | null }>`
      select grace_backfilled from faucet_pool where id = 1
    `
  )[0];
  if (flagged?.grace_backfilled) return;

  // readFreeze, not loadFreeze: this runs inside ensureSchemaOnce, and
  // loadFreeze awaits ensureSchemaOnce, so it would wait on itself forever.
  // Production flipped this flag long ago; a fresh clone used to hang here.
  const { freeze } = await readFreeze(sql);
  const now = new Date();
  const rows = await sql<{
    destination_hash: string;
    current_streak: number;
    last_drink_utc: string | null;
  }>`
    select destination_hash, current_streak, last_drink_utc
    from faucet_drinkers
    where current_streak >= 7 and coalesce(grace_token, false) = false
  `;
  for (const row of rows) {
    if (
      !shouldBackfillGrace(
        Number(row.current_streak),
        row.last_drink_utc,
        now,
        freeze,
      )
    ) {
      continue;
    }
    await sql`
      update faucet_drinkers
      set grace_token = true
      where destination_hash = ${row.destination_hash}
        and coalesce(grace_token, false) = false
    `;
  }
  await sql`
    update faucet_pool set grace_backfilled = true where id = 1
  `;
}

async function assignPour1000(sql: Sql): Promise<void> {
  await sql.query(`
    with ranked as (
      select destination_hash
      from faucet_claims
      where paid = true and destination_hash is not null
      order by created_at asc, id asc
      offset ${POUR_1000 - 1} limit 1
    )
    update faucet_drinkers d
    set is_pour_1000 = true
    from ranked
    where d.destination_hash = ranked.destination_hash
      and not exists (select 1 from faucet_drinkers x where x.is_pour_1000 = true)
  `);
}

async function ensureTipAddressSchema(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_pool add column if not exists tip_ln_address text",
  );
}

async function ensurePourTierSchema(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_claims add column if not exists pour_tier text",
  );
  await sql.query(`
    update faucet_claims
    set pour_tier = case
      when amount_sats >= 2100 then 'jackpot'
      when amount_sats >= 500 then 'rare'
      when amount_sats >= 100 then 'uncommon'
      else 'common'
    end
    where pour_tier is null
  `);
}

async function ensureDonorSchema(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_deposits add column if not exists dest_mask text",
  );
  await sql.query(`
    create table if not exists faucet_donors (
      destination_hash text primary key,
      destination_mask text not null,
      total_sats integer not null default 0,
      fill_count integer not null default 0,
      updated_at timestamptz not null default now()
    )
  `);
  await sql.query(
    "alter table faucet_donors add column if not exists listed boolean not null default true",
  );
  await sql.query(
    "alter table faucet_deposits add column if not exists listed boolean not null default true",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists basin_unlisted_10k boolean not null default false",
  );
  await sql.query(`
    update faucet_donors
    set listed = false
    where total_sats = 10000
      and fill_count = 1
      and listed = true
      and exists (
        select 1 from faucet_pool where id = 1 and basin_unlisted_10k = false
      )
  `);
  await sql.query(`
    update faucet_deposits
    set listed = false
    where is_public = true
      and paid = true
      and amount_sats = 10000
      and listed = true
      and exists (
        select 1 from faucet_pool where id = 1 and basin_unlisted_10k = false
      )
  `);
  await sql.query(`
    update faucet_pool
    set basin_unlisted_10k = true
    where id = 1
  `);
}

async function recordDonor(
  sql: Sql,
  destHash: string,
  destMask: string,
  amount: number,
): Promise<void> {
  if (!destHash || !destMask || amount < 1) return;
  await sql`
    insert into faucet_donors (
      destination_hash, destination_mask, total_sats, fill_count, listed
    )
    values (${destHash}, ${destMask}, ${amount}, ${1}, ${true})
    on conflict (destination_hash) do update set
      destination_mask = excluded.destination_mask,
      total_sats = faucet_donors.total_sats + excluded.total_sats,
      fill_count = faucet_donors.fill_count + 1,
      updated_at = now()
    where faucet_donors.listed = true
  `;
}

async function ensureFillBlockSchema(sql: Sql): Promise<void> {
  await sql.query(`
    create table if not exists faucet_fill_blocks (
      address_norm text primary key,
      address_hash text not null unique,
      created_at timestamptz not null default now()
    )
  `);
}

function normFillAddress(raw: string): string | null {
  const address = raw.trim().toLowerCase();
  if (!isClaimableLightning(address)) return null;
  return address;
}

async function isFillHashBlocked(
  sql: Sql,
  destHash: string | null,
): Promise<boolean> {
  if (!destHash) return false;
  const row = (
    await sql<{ address_hash: string }>`
      select address_hash from faucet_fill_blocks
      where address_hash = ${destHash}
      limit 1
    `
  )[0];
  return Boolean(row);
}

const FILL_BLOCKED = "This address cannot fill the spring.";

/**
 * Unpaid public tip invoices the spring will mint in any ten minutes, across
 * every connection. Generous for real traffic — a fill is a deliberate act and
 * almost all of them get paid — and a hard ceiling on how much work an
 * anonymous caller can push at the keeper's wallet.
 */
const PUBLIC_TIP_MINT_CEILING = 40;

async function refuseBlockedFill(
  sql: Sql,
  checkingId: string,
  destHash: string | null,
): Promise<boolean> {
  if (!(await isFillHashBlocked(sql, destHash))) return false;
  await sql`
    update faucet_deposits
    set paid = true, paid_at = coalesce(paid_at, now()), listed = false
    where checking_id = ${checkingId} and is_public = true
  `;
  return true;
}
async function syncDonorsFromFills(sql: Sql): Promise<void> {
  await sql.query(`
    insert into faucet_donors (
      destination_hash, destination_mask, total_sats, fill_count, listed
    )
    select
      dest_hash,
      min(dest_mask),
      sum(amount_sats)::int,
      count(*)::int,
      true
    from faucet_deposits
    where is_public = true
      and paid = true
      and dest_hash is not null
      and dest_mask is not null
      and listed = true
    group by dest_hash
    on conflict (destination_hash) do update set
      destination_mask = excluded.destination_mask,
      total_sats = excluded.total_sats,
      fill_count = excluded.fill_count,
      updated_at = now()
    where faucet_donors.listed = true
  `);
}

async function creditPublicTip(
  sql: Sql,
  checkingId: string,
  paidAmount: number,
): Promise<number | null> {
  const claimed = (
    await sql<{
      amount_sats: number;
      dest_hash: string | null;
      dest_mask: string | null;
    }>`
      update faucet_deposits
      set paid = true, paid_at = now()
      where checking_id = ${checkingId} and paid = false and is_public = true
      returning amount_sats, dest_hash, dest_mask
    `
  )[0];
  if (!claimed) return null;
  const credit = Math.min(
    paidAmount > 0 ? paidAmount : Number(claimed.amount_sats),
    MAX_TIP_SATS,
  );
  await sql`
    update faucet_pool
    set
      balance_sats = least(${MAX_POOL_SATS}, balance_sats + ${credit}),
      total_funded_sats = total_funded_sats + ${credit},
      fund_count = fund_count + 1,
      wallet_sats = wallet_sats + ${credit}
    where id = 1
  `;
  await sql`insert into faucet_funds (amount_sats) values (${credit})`;
  if (claimed.dest_hash && claimed.dest_mask) {
    await recordDonor(sql, claimed.dest_hash, claimed.dest_mask, credit);
  }
  await syncSpringFromPool(sql);
  bustReadCache();
  return credit;
}

async function settleOpenPublicTips(sql: Sql): Promise<void> {
  const gotLock = (
    await sql<{ id: number }>`
      update faucet_pool
      set tip_settle_at = now()
      where id = 1
        and (tip_settle_at is null or tip_settle_at < now() - interval '20 seconds')
      returning id
    `
  )[0];
  if (!gotLock) return;
  // Unpaid invoices past the settle window are never looked at again; without
  // this they accumulate in faucet_deposits for the life of the spring.
  await sql`
    delete from faucet_deposits
    where is_public = true and paid = false
      and created_at < now() - interval '7 days'
  `;
  const lightning = await import("@/lib/lightning.server");
  const wallet = await lightning.loadWallet();
  if (!wallet) return;
  const open = await sql<{ checking_id: string }>`
    select checking_id from faucet_deposits
    where is_public = true and paid = false
      and created_at > now() - interval '48 hours'
    order by created_at desc
    limit 8
  `;
  for (const row of open) {
    try {
      const lookup = await lightning.lookupDepositPaid(
        wallet.blob,
        row.checking_id,
      );
      if (!lookup.paid) continue;
      const deposit = (
        await sql<{ dest_hash: string | null }>`
          select dest_hash from faucet_deposits where checking_id = ${row.checking_id}
        `
      )[0];
      if (await refuseBlockedFill(sql, row.checking_id, deposit?.dest_hash ?? null)) {
        continue;
      }
      await creditPublicTip(sql, row.checking_id, lookup.amountSats);
    } catch {
      /* leave this invoice for the next pass */
    }
  }
}

async function readDonors(sql: Sql): Promise<DonorEntry[]> {
  const rows = await sql<{
    destination_mask: string;
    total_sats: number;
    fill_count: number;
  }>`
    select destination_mask, total_sats, fill_count
    from faucet_donors
    where total_sats > 0 and listed = true
    order by total_sats desc, fill_count desc
    limit 12
  `;
  return rows.map((row) => {
    const total = Number(row.total_sats);
    return {
      mask: row.destination_mask,
      totalSats: total,
      fills: Number(row.fill_count),
      tier: donorTier(total),
    };
  });
}

async function readRecentFills(sql: Sql): Promise<
  { id: number; amount: number; mask: string; createdAt: string }[]
> {
  const rows = await sql<{
    id: number;
    amount_sats: number;
    dest_mask: string | null;
    paid_at: Date | string;
  }>`
    select id, amount_sats, dest_mask, paid_at
    from faucet_deposits
    where is_public = true and paid = true and dest_mask is not null and listed = true
    order by paid_at desc
    limit 20
  `;
  return rows.map((row) => ({
    id: Number(row.id),
    amount: Number(row.amount_sats),
    mask: row.dest_mask ?? "someone",
    createdAt: toIso(row.paid_at),
  }));
}

async function ensureUsernameSchema(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_drinkers add column if not exists username text",
  );
  await sql.query(`
    create unique index if not exists faucet_drinkers_username_idx
    on faucet_drinkers (username)
    where username is not null
  `);
}

/**
 * Invite links (Guide badge). Runs once per server instance: readPool is hit
 * every few seconds and this DDL never changes after the first pass. A failed
 * pass clears the slot so the next call retries. Migration 0026 does the same.
 */
const referralSchemaRef = globalThis as typeof globalThis & {
  __fountainReferralSchema__?: Promise<void>;
};

async function ensureReferralSchema(sql: Sql): Promise<void> {
  referralSchemaRef.__fountainReferralSchema__ ??= (async () => {
    await sql.query(
      "alter table faucet_drinkers add column if not exists ref_code text",
    );
    await sql.query(`
      create unique index if not exists faucet_drinkers_ref_code_idx
      on faucet_drinkers (ref_code)
      where ref_code is not null
    `);
    // One row per invited drinker. The primary key means one guide per person, forever.
    await sql.query(`
      create table if not exists faucet_referrals (
        referred_hash text primary key,
        referrer_hash text not null,
        created_at timestamptz not null default now()
      )
    `);
    await sql.query(`
      create index if not exists faucet_referrals_referrer_idx
      on faucet_referrals (referrer_hash)
    `);
  })().catch((err) => {
    referralSchemaRef.__fountainReferralSchema__ = undefined;
    throw err;
  });
  return referralSchemaRef.__fountainReferralSchema__;
}

/** The drinker's invite code, minted on first use. Null if the address never drank. */
async function ensureRefCode(sql: Sql, destHash: string): Promise<string | null> {
  const current = (
    await sql<{ ref_code: string | null }>`
      select ref_code from faucet_drinkers where destination_hash = ${destHash}
    `
  )[0];
  if (!current) return null;
  if (current.ref_code) return current.ref_code;
  const { randomBytes } = await import("node:crypto");
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const code = makeRefCode(randomBytes(REF_CODE_LENGTH));
    try {
      const set = (
        await sql<{ ref_code: string }>`
          update faucet_drinkers
          set ref_code = ${code}
          where destination_hash = ${destHash} and ref_code is null
          returning ref_code
        `
      )[0];
      if (set?.ref_code) return set.ref_code;
      const raced = (
        await sql<{ ref_code: string | null }>`
          select ref_code from faucet_drinkers where destination_hash = ${destHash}
        `
      )[0]?.ref_code;
      if (raced) return raced;
    } catch {
      /* code already taken by someone else: roll another */
    }
  }
  return null;
}

async function referralCount(sql: Sql, destHash: string): Promise<number> {
  const row = (
    await sql<{ n: number }>`
      select count(*)::int as n from faucet_referrals where referrer_hash = ${destHash}
    `
  )[0];
  return Number(row?.n ?? 0);
}

/**
 * Credit a guide for a first paid drink. Called only when the address has no
 * drinker row from before this pour. Refused when the code is unknown, points
 * at the same address, or the guide ever drank from this same connection (a
 * second wallet on one Wi-Fi is not a new person). Returns true if it counted.
 */
async function recordReferral(
  sql: Sql,
  rawCode: string | undefined,
  referredHash: string,
  ipHash: string,
): Promise<boolean> {
  const code = parseRefCode(rawCode);
  if (!code) return false;
  const referrer = (
    await sql<{ destination_hash: string }>`
      select destination_hash from faucet_drinkers where ref_code = ${code} limit 1
    `
  )[0]?.destination_hash;
  if (!referrer || referrer === referredHash) return false;
  const sameLine = (
    await sql<{ n: number }>`
      select 1 as n from faucet_claims
      where paid = true and destination_hash = ${referrer} and ip_hash = ${ipHash}
      limit 1
    `
  )[0];
  if (sameLine) return false;
  const inserted = (
    await sql<{ referred_hash: string }>`
      insert into faucet_referrals (referred_hash, referrer_hash)
      values (${referredHash}, ${referrer})
      on conflict (referred_hash) do nothing
      returning referred_hash
    `
  )[0];
  return Boolean(inserted);
}

async function ensureDayLockSchema(sql: Sql): Promise<void> {
  await sql.query(`
    create table if not exists faucet_day_locks (
      kind text not null,
      lock_hash text not null,
      drink_utc text not null,
      hits integer not null default 1,
      created_at timestamptz not null default now(),
      primary key (kind, lock_hash, drink_utc)
    )
  `);
  await sql.query(
    "alter table faucet_day_locks add column if not exists hits integer not null default 1",
  );
}

async function takeDayLock(
  sql: Sql,
  kind: string,
  lockHash: string,
  drinkUtc: string,
  maxHits = 1,
): Promise<boolean> {
  const row = (
    await sql<{ hits: number }>`
    insert into faucet_day_locks (kind, lock_hash, drink_utc, hits)
    values (${kind}, ${lockHash}, ${drinkUtc}, 1)
    on conflict (kind, lock_hash, drink_utc) do update
      set hits = faucet_day_locks.hits + 1
      where faucet_day_locks.hits < ${maxHits}
    returning hits
  `
  )[0];
  return Boolean(row);
}

async function holdStreakForCap(
  sql: Sql,
  destHash: string,
  restMessage: string,
  freeze?: StreakFreeze | null,
): Promise<ClaimResult> {
  const today = utcDateString();
  const known = (
    await sql<{
      current_streak: number;
      last_drink_utc: string | null;
      grace_token: boolean | null;
      last_paid_at: Date | string | null;
    }>`
      select current_streak, last_drink_utc, grace_token,
        greatest(
          (select max(c.created_at) from faucet_claims c
            where c.paid = true and c.destination_hash = faucet_drinkers.destination_hash),
          faucet_drinkers.streak_restored_at) as last_paid_at
      from faucet_drinkers
      where destination_hash = ${destHash}
      limit 1
    `
  )[0];
  if (!known) {
    return { ok: false, error: restMessage };
  }
  const hasGrace = Boolean(known.grace_token);
  const anchor = trustedLastDrink(
    known.last_drink_utc,
    paidUtc(known.last_paid_at),
    freeze,
    hasGrace,
  );
  const live = liveStreak(
    Number(known.current_streak),
    anchor,
    new Date(),
    freeze,
    hasGrace,
  );
  if (live <= 0) {
    return { ok: false, error: restMessage };
  }
  await sql`
    update faucet_drinkers
    set last_drink_utc = ${today}, updated_at = now()
    where destination_hash = ${destHash}
  `;
  return {
    ok: false,
    error: `${restMessage} Your streak is held.`,
  };
}

async function releaseDayLock(
  sql: Sql,
  kind: string,
  lockHash: string,
  drinkUtc: string,
): Promise<void> {
  const row = (
    await sql<{ hits: number }>`
    update faucet_day_locks
    set hits = hits - 1
    where kind = ${kind} and lock_hash = ${lockHash} and drink_utc = ${drinkUtc}
      and hits > 0
    returning hits
  `
  )[0];
  if (!row || Number(row.hits) <= 0) {
    await sql`
      delete from faucet_day_locks
      where kind = ${kind} and lock_hash = ${lockHash} and drink_utc = ${drinkUtc}
        and hits <= 0
    `;
  }
}

/**
 * Take the sats off the pot before Lightning is paid. One row lock, so a burst
 * cannot overspend.
 *
 * The row is written `pay_state = 'pending'` with the invoice's payment hash
 * already in place, so a pay call that never returns still leaves something the
 * reconciler can ask the wallet about. Only a confirmed settlement promotes it
 * to 'sent'; only a confirmed rejection takes it back out.
 */
async function reservePour(
  sql: Sql,
  pour: {
    amount: number;
    tier: string;
    dayStart: Date;
    mask: string;
    tokenHash: string;
    destHash: string;
    ipHash: string;
    paymentHash: string;
  },
): Promise<
  | { ok: true; claimId: number; balance: number }
  | { ok: false; reason: "dry" | "cap" }
> {
  return sql.transaction(async (tx) => {
    const pool = (
      await tx<{ balance_sats: number }>`
        select balance_sats from faucet_pool where id = 1 for update
      `
    )[0];
    const balance = Number(pool?.balance_sats ?? 0);
    if (balance < pour.amount) return { ok: false, reason: "dry" };
    const paid = await todayPaidSats(tx, pour.dayStart);
    // Re-checked under the pool row lock against the basin as it stands now,
    // replaying today's pours. Two claims racing cannot both take the same
    // sats: whichever commits first is in the replay the other one reads.
    const pours = await todayOrdinaryPours(tx, pour.dayStart);
    const room = dayOrdinaryRoom(
      balance, paid.all, paid.ordinary, pours, pour.dayStart, new Date(),
    );
    if (pour.tier !== "jackpot" && pour.amount > room) {
      return { ok: false, reason: "cap" };
    }
    const updated = (
      await tx<{ balance_sats: number }>`
        update faucet_pool
        set
          balance_sats = balance_sats - ${pour.amount},
          total_claimed_sats = total_claimed_sats + ${pour.amount},
          claim_count = claim_count + 1,
          wallet_sats = greatest(0, wallet_sats - ${pour.amount})
        where id = 1 and balance_sats >= ${pour.amount}
        returning balance_sats
      `
    )[0];
    if (!updated) return { ok: false, reason: "dry" };
    const inserted = (
      await tx<{ id: number }>`
        insert into faucet_claims (
          amount_sats, destination_kind, destination_mask, claim_token_hash,
          destination_hash, ip_hash, payment_hash, paid, pour_tier, pay_state
        )
        values (
          ${pour.amount}, ${"lightning"}, ${pour.mask}, ${pour.tokenHash},
          ${pour.destHash}, ${pour.ipHash}, ${pour.paymentHash}, ${true},
          ${pour.tier}, ${"pending"}
        )
        returning id
      `
    )[0];
    const claimId = Number(inserted?.id ?? 0);
    if (!claimId) throw new Error("Could not reserve the pour.");
    return {
      ok: true,
      claimId,
      balance: Number(updated.balance_sats),
    };
  });
}

/**
 * Put a reserved pour back. Only ever called once the wallet has confirmed the
 * payment did not go out — a timeout is not that confirmation.
 *
 * Keyed on `pay_state = 'pending'`, so a pour that settled in the meantime (and
 * was promoted to 'sent') cannot be refunded out from under itself.
 */
async function undoPourReserve(sql: Sql, claimId: number, amount: number): Promise<void> {
  await sql.transaction(async (tx) => {
    const removed = (
      await tx<{ id: number }>`
        delete from faucet_claims
        where id = ${claimId} and pay_state = 'pending'
        returning id
      `
    )[0];
    if (!removed) return;
    await tx`
      update faucet_pool
      set
        balance_sats = balance_sats + ${amount},
        total_claimed_sats = greatest(0, total_claimed_sats - ${amount}),
        claim_count = greatest(0, claim_count - 1),
        wallet_sats = wallet_sats + ${amount}
      where id = 1
    `;
  });
}

/** The wallet settled it. Record the proof and stop reconciling it. */
async function finalizePour(
  sql: Sql,
  claimId: number,
  preimage: string,
  feeMsats: number | null = null,
): Promise<void> {
  const settled = (
    await sql<{ amount_sats: number }>`
      update faucet_claims
      set
        pay_state = 'sent',
        pay_preimage = ${preimage.slice(0, 160)},
        pay_checked_at = now(),
        fee_msats = ${feeMsats}
      where id = ${claimId} and pay_state = 'pending'
      returning amount_sats
    `
  )[0];
  // No row means this pour was already settled — by the claim call and then by
  // the reconciler, say. The fee was charged then; charging it again would bill
  // the pot twice for one payment.
  if (!settled) return;
  await chargeRoutingFee(sql, Number(settled.amount_sats), feeMsats);
}

/**
 * Take the routing fee the wallet charged for a pour out of the pot.
 *
 * The pot is debited the pour's face amount when the pour is reserved, but the
 * wallet pays that amount plus the fee. Without this the pot overstates itself
 * by every fee ever paid, and the gap stays invisible until the keeper's
 * refresh clamps the pot down to the wallet, taking weeks of fees out in one
 * drop that looks, to anyone watching the pot, like sats going missing.
 *
 * Fees come in millisats and one pour's fee is usually a fraction of a sat, so
 * flooring each one would charge nothing at all. The remainder is carried in
 * fee_msats_owed and whole sats are taken as they accumulate. wallet_sats is
 * debited alongside the pot to keep the cached wallet figure honest between
 * probes.
 *
 * A fee the wallet did not report, or one bigger than the pour itself, is
 * recorded nowhere and charged to no one: an answer we cannot read is not a
 * reason to take sats out of the pot. It is logged instead, because a wallet
 * reporting nonsense fees is worth knowing about.
 */
async function chargeRoutingFee(
  sql: Sql,
  amountSats: number,
  feeMsats: number | null,
): Promise<void> {
  if (feeMsats == null || !Number.isFinite(feeMsats)) return;
  const fee = Math.trunc(feeMsats);
  if (fee <= 0) return;
  if (fee > Math.max(1_000, amountSats * 1_000)) {
    console.warn(
      `[pour] ignoring implausible routing fee: ${fee} msats on a ${amountSats} sat pour`,
    );
    return;
  }
  await sql`
    update faucet_pool
    set
      fee_msats_total = fee_msats_total + ${fee}::bigint,
      balance_sats = greatest(
        0,
        balance_sats - ((fee_msats_owed + ${fee}::bigint) / 1000)::int
      ),
      wallet_sats = greatest(
        0,
        wallet_sats - ((fee_msats_owed + ${fee}::bigint) / 1000)::int
      ),
      fee_msats_owed = (fee_msats_owed + ${fee}::bigint) % 1000
    where id = 1
  `;
}

/**
 * Give back the day locks a reversed pour was holding. Derived from the claim
 * row itself, so the reconciler can undo a pour it never saw placed.
 */
async function releaseClaimLocks(
  sql: Sql,
  claim: {
    destination_hash: string | null;
    ip_hash: string | null;
    pour_tier: string | null;
    created_at: Date | string;
  },
): Promise<void> {
  const drinkUtc = utcDateString(
    claim.created_at instanceof Date ? claim.created_at : new Date(claim.created_at),
  );
  if (claim.destination_hash) {
    await releaseDayLock(sql, "dest", claim.destination_hash, drinkUtc);
  }
  if (claim.ip_hash) {
    await releaseDayLock(sql, "ip", claim.ip_hash, drinkUtc);
  }
  if (claim.pour_tier === "jackpot") {
    await releaseDayLock(sql, "jackpot", "day", drinkUtc);
  }
}

/**
 * Credit a drinker for a pour that only confirmed later.
 *
 * The live path credits the drinker inline after a confirmed pay. A pour that
 * went pending skips that, so nothing has to be unwound if it turns out it
 * never went — which means a pour confirmed by the reconciler has to be
 * credited here instead.
 *
 * Deliberately narrower than the live path: the streak, the totals and the
 * grace token, which is what a drinker would notice losing. Badges and invite
 * credit are left out — hallow and xmas are recomputed from claim history on
 * the next drink, pour500/pour1000 are assigned by assignPour500/1000 on the
 * next state read, and invite credit only ever applies to a first drink.
 */
async function creditReconciledPour(
  sql: Sql,
  row: {
    amount_sats: number;
    destination_hash: string | null;
    destination_mask: string;
    created_at: Date | string;
    id: number;
  },
): Promise<void> {
  if (!row.destination_hash) return;
  const { freeze } = await loadFreeze(sql);
  // This pour's own claim row is already paid, so its own created_at has to be
  // kept out of the anchor or applyStreakDrink would read it as "drank today"
  // and refuse to advance the run.
  const prior = (
    await sql<{
      current_streak: number;
      last_drink_utc: string | null;
      grace_token: boolean | null;
      last_paid_at: Date | string | null;
    }>`
      select current_streak, last_drink_utc, grace_token,
        greatest(
          (select max(c.created_at) from faucet_claims c
            where c.paid = true
              and c.destination_hash = faucet_drinkers.destination_hash
              and c.id <> ${row.id}),
          faucet_drinkers.streak_restored_at) as last_paid_at
      from faucet_drinkers
      where destination_hash = ${row.destination_hash}
    `
  )[0];
  const hasGrace = Boolean(prior?.grace_token);
  const anchor = trustedLastDrink(
    prior?.last_drink_utc ?? null,
    paidUtc(prior?.last_paid_at),
    freeze,
    hasGrace,
  );
  const drinkUtc = utcDateString(
    row.created_at instanceof Date ? row.created_at : new Date(row.created_at),
  );
  const rolled = applyStreakDrink(
    Number(prior?.current_streak ?? 0),
    anchor,
    hasGrace,
    new Date(row.created_at),
    freeze,
  );
  await sql`
    insert into faucet_drinkers (
      destination_hash, destination_mask, total_sats, drink_count,
      current_streak, longest_streak, last_drink_utc, grace_token
    )
    values (
      ${row.destination_hash}, ${row.destination_mask}, ${Number(row.amount_sats)},
      ${1}, ${rolled.streak}, ${rolled.streak}, ${drinkUtc}, ${rolled.graceToken}
    )
    on conflict (destination_hash) do update set
      destination_mask = excluded.destination_mask,
      total_sats = faucet_drinkers.total_sats + excluded.total_sats,
      drink_count = faucet_drinkers.drink_count + 1,
      current_streak = excluded.current_streak,
      longest_streak = greatest(faucet_drinkers.longest_streak, excluded.current_streak),
      last_drink_utc = excluded.last_drink_utc,
      grace_token = excluded.grace_token,
      updated_at = now()
  `;
}

/** A pour younger than this has not had a fair chance to settle yet. */
const RECONCILE_GRACE_MS = 45_000;
/** Past this, a pour the wallet still will not answer about wants a human. */
const RECONCILE_STALE_MS = 60 * 60_000;

/**
 * Settle or reverse pours whose outcome was never confirmed.
 *
 * For each pending claim, ask the wallet about it by payment hash:
 *   sent    -> promote to 'sent', keep the sats spent, keep the day locks
 *   failed  -> refund the pot, delete the claim, release the day locks
 *   unknown -> leave it exactly as it is and ask again next pass
 *
 * "unknown" must never be read as failure. Holding a pour costs the drinker a
 * wait; refunding one that actually settled costs the keeper the wallet.
 */
export async function reconcilePendingPours(
  sql: Sql,
  limit = 8,
): Promise<{ checked: number; sent: number; reversed: number; stuck: number }> {
  const out = { checked: 0, sent: 0, reversed: 0, stuck: 0 };
  const lightning = await import("@/lib/lightning.server");
  const wallet = await lightning.loadWallet();
  if (!wallet) return out;
  const rows = await sql<{
    id: number;
    amount_sats: number;
    payment_hash: string | null;
    destination_hash: string | null;
    destination_mask: string;
    ip_hash: string | null;
    pour_tier: string | null;
    created_at: Date | string;
  }>`
    select id, amount_sats, payment_hash, destination_hash, destination_mask,
           ip_hash, pour_tier, created_at
    from faucet_claims
    where pay_state = 'pending'
      and created_at < ${new Date(Date.now() - RECONCILE_GRACE_MS)}
    order by created_at asc
    limit ${limit}
  `;
  for (const row of rows) {
    const hash = (row.payment_hash ?? "").trim().toLowerCase();
    const ageMs = Date.now() - new Date(row.created_at).getTime();
    if (!/^[0-9a-f]{64}$/.test(hash)) {
      // Should not happen: claimSats refuses to pay an invoice whose hash will
      // not decode. Left alone rather than guessed at.
      out.stuck += 1;
      console.warn(`[pour] claim ${row.id} is pending with no payment hash`);
      continue;
    }
    let state: Awaited<ReturnType<typeof lightning.lookupOutgoing>>;
    try {
      state = await lightning.lookupOutgoing(wallet.blob, hash);
    } catch {
      out.stuck += 1;
      continue;
    }
    out.checked += 1;
    await sql`
      update faucet_claims set pay_checked_at = now() where id = ${row.id}
    `;
    if (state.state === "sent") {
      await finalizePour(
        sql,
        row.id,
        state.preimage ?? "settled",
        state.feeMsats ?? null,
      );
      try {
        await creditReconciledPour(sql, row);
      } catch (err) {
        // The pour is paid and recorded; the board can catch up later.
        console.warn(`[pour] claim ${row.id} settled but not credited:`, err);
      }
      out.sent += 1;
      continue;
    }
    if (state.state === "failed") {
      await undoPourReserve(sql, row.id, Number(row.amount_sats));
      await releaseClaimLocks(sql, row);
      out.reversed += 1;
      continue;
    }
    out.stuck += 1;
    if (ageMs > RECONCILE_STALE_MS) {
      console.warn(
        `[pour] claim ${row.id} unresolved after ${Math.round(ageMs / 60_000)}m — ` +
          `wallet will not say whether ${row.amount_sats} sats went out`,
      );
    }
  }
  if (out.sent || out.reversed) await syncSpringFromPool(sql);
  return out;
}

/**
 * Everything the scheduled run does.
 *
 * Open public tips used to be settled from readPool, which meant a page view
 * could trigger wallet calls. The payer's own polling of checkPublicTip is
 * still the usual way a fill gets credited; this is the backstop for a payer
 * who closed the tab.
 */
export async function runScheduledUpkeep(sql: Sql): Promise<{
  checked: number;
  sent: number;
  reversed: number;
  stuck: number;
}> {
  const pours = await reconcilePendingPours(sql, 25);
  try {
    await settleOpenPublicTips(sql);
  } catch (err) {
    console.warn("[upkeep] open tips not settled this pass:", err);
  }
  return pours;
}

/**
 * Opportunistic upkeep, gated to one pass every 20 seconds across all
 * instances. Runs from claimSats, so it rides along with real traffic.
 *
 * This is the main mechanism, not a fallback. The scheduled /api/reconcile run
 * is only a floor for a spring with no traffic at all, and on a Vercel Hobby
 * plan it can only fire once a day — so a pending pour must not be left
 * waiting for it. Kept small so it never slows a pour by more than a lookup
 * or two.
 */
async function reconcileTick(sql: Sql, limit = 2): Promise<void> {
  try {
    const gotLock = (
      await sql<{ id: number }>`
        update faucet_pool
        set pour_reconcile_at = now()
        where id = 1
          and (pour_reconcile_at is null
               or pour_reconcile_at < now() - interval '20 seconds')
        returning id
      `
    )[0];
    if (!gotLock) return;
    await reconcilePendingPours(sql, limit);
    // Also the backstop for a fill whose payer closed the tab before
    // checkPublicTip could credit it. This used to ride on readPool, which is
    // what made a page view trigger wallet calls; a pour is the right place
    // for it, and it is already behind the 20-second gate.
    try {
      await settleOpenPublicTips(sql);
    } catch {
      /* next pass */
    }
  } catch {
    /* the next pass picks it up */
  }
}

async function ensureMaintenanceSchema(sql: Sql): Promise<void> {
  await sql.query(`
    alter table faucet_pool add column if not exists maintenance boolean not null default false
  `);
  await sql.query(`
    alter table faucet_pool add column if not exists streak_freeze_from text
  `);
  await sql.query(`
    alter table faucet_pool add column if not exists streak_freeze_until text
  `);
  await sql.query(`
    alter table faucet_pool add column if not exists streak_freeze_log jsonb not null default '[]'::jsonb
  `);
}

async function ensureDryFreezeSchema(sql: Sql): Promise<void> {
  await sql.query(`
    alter table faucet_pool add column if not exists spring_dry_from text
  `);
  await sql.query(`
    alter table faucet_pool add column if not exists spring_dry_log jsonb not null default '[]'::jsonb
  `);
}

/** Best run per address. Migration 0035 does the same DDL. */
async function ensureLongestStreakSchema(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_drinkers add column if not exists longest_streak integer not null default 0",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists longest_backfilled boolean not null default false",
  );
  await backfillLongestStreakOnce(sql);
}

/**
 * Give everyone who drank before the column existed their best run. One read,
 * grouped in SQL, and one write. `greatest` throughout, so running twice, or
 * next to a live pour, can only ever leave the higher number.
 */
async function backfillLongestStreakOnce(sql: Sql): Promise<void> {
  const flagged = (
    await sql<{ longest_backfilled: boolean | null }>`
      select longest_backfilled from faucet_pool where id = 1
    `
  )[0];
  if (!flagged || flagged.longest_backfilled) return;

  // readFreeze, not loadFreeze, for the reason given in backfillGraceOnce.
  const { freeze } = await readFreeze(sql);
  const rows = await sql<{ destination_hash: string; days: string }>`
    select
      destination_hash,
      string_agg(
        distinct to_char(created_at at time zone 'utc', 'YYYY-MM-DD'), ','
      ) as days
    from faucet_claims
    where paid = true and destination_hash is not null
    group by destination_hash
  `;
  const best = rows.map((row) => ({
    hash: row.destination_hash,
    best: longestStreakFromDays(row.days.split(","), freeze),
  }));
  await sql`
    update faucet_drinkers
    set longest_streak = greatest(longest_streak, current_streak)
    where current_streak > longest_streak
  `;
  await sql`
    update faucet_drinkers d
    set longest_streak = x.best
    from jsonb_to_recordset(${JSON.stringify(best)}::text::jsonb)
      as x(hash text, best integer)
    where d.destination_hash = x.hash and x.best > d.longest_streak
  `;
  await sql`
    update faucet_pool set longest_backfilled = true where id = 1
  `;
}

/**
 * Empty or wallet-low days freeze streaks for everyone, visit or not.
 *
 * Dry means the spring cannot pour, so it is judged on pourableSats — the pot
 * record capped at the wallet's last known balance — not on the record alone.
 * A wallet emptied outside the faucet leaves the record full; judged on the
 * record, that day never counted as dry and streaks broke over sats nobody
 * could drink. A wallet copy that is wrong for one reading opens a window the
 * next good reading closes: at worst it spares a streak a day, never breaks one.
 */
async function syncSpringFromPool(sql: Sql): Promise<void> {
  const row = (
    await sql<{
      balance_sats: number;
      wallet_kind: string | null;
      wallet_sats: number | null;
      spring_dry_from: string | null;
      spring_dry_log: unknown;
    }>`
      select balance_sats, wallet_kind, wallet_sats, spring_dry_from, spring_dry_log
      from faucet_pool
      where id = 1
    `
  )[0];
  if (!row || !asWalletKind(row.wallet_kind)) return;
  const balance = pourableSats(Number(row.balance_sats), Number(row.wallet_sats ?? 0));
  const today = utcDateString();
  if (balance < MIN_CLAIM_SATS) {
    if (!row.spring_dry_from) {
      await sql`
        update faucet_pool
        set spring_dry_from = ${today}
        where id = 1 and spring_dry_from is null
      `;
    }
    return;
  }
  if (!row.spring_dry_from) return;
  const log = pushFreezeRange(
    asFreezeLog(row.spring_dry_log),
    row.spring_dry_from,
    today,
  );
  const logJson = JSON.stringify(log);
  await sql`
    update faucet_pool
    set
      spring_dry_from = null,
      spring_dry_log = ${logJson}::jsonb
    where id = 1
  `;
}

function asFreezeLog(value: unknown): { from: string; until: string | null }[] {
  let parsed = value;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(parsed)) return [];
  const out: { from: string; until: string | null }[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== "object") continue;
    const from = String((item as { from?: unknown }).from ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) continue;
    const rawUntil = (item as { until?: unknown }).until;
    const until =
      rawUntil == null || rawUntil === ""
        ? null
        : /^\d{4}-\d{2}-\d{2}$/.test(String(rawUntil))
          ? String(rawUntil)
          : null;
    out.push({ from, until });
  }
  return out;
}

function pushFreezeRange(
  log: { from: string; until: string | null }[],
  from: string | null,
  until: string | null,
): { from: string; until: string | null }[] {
  if (!from) return log;
  const next = { from, until };
  if (log.some((r) => r.from === next.from && r.until === next.until)) return log;
  return [...log, next];
}

async function loadFreeze(
  sql: Sql,
): Promise<{ maintenance: boolean; freeze: StreakFreeze }> {
  await ensureSchemaOnce(sql);
  return readFreeze(sql);
}

/** loadFreeze without the schema guard, for code that runs inside the guard. */
async function readFreeze(
  sql: Sql,
): Promise<{ maintenance: boolean; freeze: StreakFreeze }> {
  const row = (
    await sql<{
      maintenance: boolean;
      streak_freeze_from: string | null;
      streak_freeze_until: string | null;
      streak_freeze_log: unknown;
      spring_dry_from: string | null;
      spring_dry_log: unknown;
    }>`
    select
      maintenance, streak_freeze_from, streak_freeze_until, streak_freeze_log,
      spring_dry_from, spring_dry_log
    from faucet_pool
    where id = 1
  `
  )[0];
  return {
    maintenance: Boolean(row?.maintenance),
    freeze: withDryFreeze(
      {
        from: row?.streak_freeze_from ?? null,
        until: row?.streak_freeze_until ?? null,
        ranges: asFreezeLog(row?.streak_freeze_log),
      },
      row?.spring_dry_from ?? null,
      asFreezeLog(row?.spring_dry_log),
    ),
  };
}

async function ensurePaidPoursOnly(sql: Sql): Promise<void> {
  await sql`
    delete from faucet_claims
    where claim_token_hash = 'seed'
       or (coalesce(paid, false) = false and destination_hash is null)
  `;
}

/**
 * Visitor country from Vercel's `x-vercel-ip-country` header. Vercel sets this
 * itself and overwrites anything a client sends. Returns "" when the header is
 * missing (local dev), which the country block treats as "not blocked".
 */
async function clientCountry(): Promise<string> {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    return (
      getRequest()?.headers?.get("x-vercel-ip-country")?.trim().slice(0, 8) ?? ""
    );
  } catch {
    return "";
  }
}

async function clientIp(): Promise<string> {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    const headers = getRequest()?.headers;
    // Only headers the host sets itself are trusted first. Vercel overwrites
    // x-vercel-forwarded-for. cf-connecting-ip is NOT trusted unless the site
    // really sits behind Cloudflare's proxy, because anyone can send it
    // otherwise and get a fresh identity per request.
    const vercel = headers?.get("x-vercel-forwarded-for");
    const real = headers?.get("x-real-ip");
    const xff = headers?.get("x-forwarded-for");
    const forwardedLast = xff
      ?.split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .at(-1);
    return (
      vercel?.split(",")[0]?.trim() ||
      real?.trim() ||
      forwardedLast ||
      "unknown"
    ).slice(0, 80);
  } catch {
    return "unknown";
  }
}

async function verifyPow(
  id: string,
  nonce: number,
  difficulty: number,
): Promise<boolean> {
  const { createHash } = await import("node:crypto");
  const digest = createHash("sha256").update(powPayload(id, nonce)).digest();
  return leadingZeroBits(digest) >= difficulty;
}

function retryMs(createdAt: Date | string, windowMs: number): number {
  const then = new Date(createdAt).getTime();
  return Math.max(0, windowMs - (Date.now() - then));
}

const STREAK_BOARD_SIZE = 10;
const STREAK_PAGE = 20;

/**
 * Short shared copies of the public readings.
 *
 * Every open home page asks for the whole state on a timer, and each ask used
 * to go to Neon. The Free plan meters what the database sends back (5 GB a
 * month), so the bill grew with how many people had the page open, not with
 * anything that changed. Now a server instance reads the database at most once
 * per window and gives everyone inside it the same answer; callers that arrive
 * while a read is running share that read. Vercel's Fluid compute serves many
 * requests from one instance, so in practice this is about one read per window
 * for the whole site, however many people are watching.
 *
 * Nothing that pays out or decides anything reads these copies: claimSats and
 * the fill paths read the database themselves. A cached figure can only be
 * one window behind on screen, never the reason a pour is sized or allowed.
 *
 * Write paths on this instance call bustReadCache() so the person who just
 * poured or filled sees it on their next refresh. A read that fails is not
 * kept, and a read that started before a bust is not stored, so a write is
 * never hidden behind an answer taken before it.
 */
const STATE_TTL_MS = 30_000;
const BOARDS_TTL_MS = 120_000;
const POT_TTL_MS = 30_000;

type ReadSlot = { at: number; value?: unknown; inflight?: Promise<unknown> };

const readCacheRef = globalThis as typeof globalThis & {
  __fountainReadCache__?: { gen: number; slots: Map<string, ReadSlot> };
};

function readCache(): { gen: number; slots: Map<string, ReadSlot> } {
  readCacheRef.__fountainReadCache__ ??= { gen: 0, slots: new Map() };
  return readCacheRef.__fountainReadCache__;
}

function bustReadCache(): void {
  const cache = readCache();
  cache.gen += 1;
  cache.slots.clear();
}

async function cachedRead<T>(
  key: string,
  ttlMs: number,
  load: () => Promise<T>,
): Promise<T> {
  const cache = readCache();
  const slot = cache.slots.get(key);
  if (slot?.inflight) return slot.inflight as Promise<T>;
  if (slot && Date.now() - slot.at < ttlMs) return slot.value as T;
  const gen = cache.gen;
  const inflight = load();
  cache.slots.set(key, { at: 0, inflight });
  try {
    const value = await inflight;
    if (cache.gen === gen) cache.slots.set(key, { at: Date.now(), value });
    return value;
  } catch (err) {
    if (cache.slots.get(key)?.inflight === inflight) cache.slots.delete(key);
    throw err;
  }
}

/** Pour-confirmed results drop the cached readings so the pourer sees it next refresh. */
function bustAfterPour<A, R extends { ok: boolean }>(
  handler: (args: A) => Promise<R>,
): (args: A) => Promise<R> {
  return async (args) => {
    const result = await handler(args);
    if (result.ok) bustReadCache();
    return result;
  };
}

async function readBoards(
  sql: Sql,
  freeze?: StreakFreeze | null,
): Promise<{
  boardSats: LeaderEntry[];
  boardStreak: LeaderEntry[];
  boardGuides: LeaderEntry[];
}> {
  const bySats = await sql<DrinkerRow>`
    select destination_mask, username, total_sats, drink_count, current_streak, last_drink_utc,
           is_legacy, legacy_rank, is_pour_500, is_pour_1000, grace_token, is_hallow, is_xmas,
           greatest(
             (select max(c.created_at) from faucet_claims c
               where c.paid = true and c.destination_hash = faucet_drinkers.destination_hash),
             faucet_drinkers.streak_restored_at) as last_paid_at,
           (select count(*)::int from faucet_referrals r
             where r.referrer_hash = faucet_drinkers.destination_hash) as referral_count
    from faucet_drinkers
    where total_sats > 0
    order by total_sats desc, drink_count desc
    limit 12
  `;
  // The board shows ten live streaks. This used to read every drinker with a
  // recent streak, on every poll, and throw all but ten away: with a few
  // hundred regulars that was most of what the database sent per page load.
  // liveStreak returns either the stored current_streak or 0, so the SQL order
  // below is already the board's order and rows can only drop out. Reading a
  // page at a time until ten are live gives exactly the same board.
  const streakSince = streakBoardSince(new Date(), freeze);
  const liveStreaks: LeaderEntry[] = [];
  for (let offset = 0; liveStreaks.length < STREAK_BOARD_SIZE; offset += STREAK_PAGE) {
    const page = await sql<DrinkerRow>`
      select destination_mask, username, total_sats, drink_count, current_streak, last_drink_utc,
             is_legacy, legacy_rank, is_pour_500, is_pour_1000, grace_token, is_hallow, is_xmas,
             greatest(
               (select max(c.created_at) from faucet_claims c
                 where c.paid = true and c.destination_hash = faucet_drinkers.destination_hash),
               faucet_drinkers.streak_restored_at) as last_paid_at,
             (select count(*)::int from faucet_referrals r
               where r.referrer_hash = faucet_drinkers.destination_hash) as referral_count
      from faucet_drinkers
      where current_streak > 0
        and last_drink_utc >= ${streakSince}
      order by current_streak desc, total_sats desc, destination_hash
      limit ${STREAK_PAGE} offset ${offset}
    `;
    for (const row of page) {
      const entry = toLeader(row, freeze);
      if (entry.streak > 0) liveStreaks.push(entry);
    }
    if (page.length < STREAK_PAGE) break;
  }
  // Ties go to whoever reached the count first.
  const byGuides = await sql<DrinkerRow>`
    select d.destination_mask, d.username, d.total_sats, d.drink_count, d.current_streak,
           d.last_drink_utc, d.is_legacy, d.legacy_rank, d.is_pour_500, d.is_pour_1000,
           d.grace_token, d.is_hallow, d.is_xmas,
           greatest(
             (select max(c.created_at) from faucet_claims c
               where c.paid = true and c.destination_hash = d.destination_hash),
             d.streak_restored_at) as last_paid_at,
           r.n as referral_count
    from (
      select referrer_hash, count(*)::int as n, max(created_at) as reached_at
      from faucet_referrals
      group by referrer_hash
      order by n desc, reached_at asc
      limit 10
    ) r
    join faucet_drinkers d on d.destination_hash = r.referrer_hash
    order by r.n desc, r.reached_at asc
  `;
  return {
    boardSats: bySats.map((row) => toLeader(row, freeze)),
    boardStreak: liveStreaks
      .sort((a, b) => b.streak - a.streak || b.totalSats - a.totalSats)
      .slice(0, STREAK_BOARD_SIZE),
    boardGuides: byGuides.map((row) => toLeader(row, freeze)),
  };
}

/**
 * How long a cached wallet balance may be served before it is read again.
 */
const WALLET_FRESH_MS = 45_000;

/**
 * Re-read the connected wallet's balance when the cached copy has gone stale.
 *
 * wallet_sats is a local copy kept by arithmetic on the pour and fill paths, so
 * routing fees, and anything spent or received outside the faucet, make it
 * drift from what the wallet actually holds. Rather than probe on every page
 * load, or leave it to the keeper's refresh button, this re-reads it whenever
 * the copy is older than WALLET_FRESH_MS. A visitor therefore never sees a
 * figure more than that stale, while a site nobody is looking at probes
 * nothing: the work scales with traffic instead of running on a timer.
 *
 * `stampedAt` comes from the caller's own pool read, so a fresh copy costs no
 * extra query. Only once it is stale does claimWalletProbe run, and that hands
 * the window to one request: the rest serve the cache instead of each opening
 * its own connection to the wallet.
 *
 * Returns the live balance, or null to mean "use the cached number" — which is
 * also what a wallet that refuses to answer gets, since a display figure is not
 * worth failing a page load over.
 *
 * Deliberately does not touch balance_sats. The keeper's refresh button lowers
 * the pot to match a wallet holding less than the pot, because a person is
 * there to see it happen; doing that unattended would let one bad answer from
 * the wallet shrink the pot for good. Instead the callers show pourableSats —
 * the record capped at this balance — and judge dry on the same figure, so a
 * wallet emptied outside the faucet shows as an empty pot within one window,
 * and a wrong answer is undone by the next one. The pour path asks the wallet
 * itself before paying, so neither figure can make it overspend.
 */
async function refreshWalletIfStale(
  stampedAt: string | Date | null,
): Promise<number | null> {
  const stamp = stampedAt ? new Date(stampedAt).getTime() : 0;
  if (Number.isFinite(stamp) && Date.now() - stamp < WALLET_FRESH_MS) return null;
  try {
    const lightning = await import("@/lib/lightning.server");
    if (!(await lightning.claimWalletProbe(WALLET_FRESH_MS / 1000))) return null;
    const wallet = await lightning.loadWallet();
    if (!wallet) return null;
    const live = await lightning.probeWallet(wallet.blob);
    await lightning.setWalletSats(live);
    return live;
  } catch {
    return null;
  }
}

async function readPool(): Promise<FaucetState> {
  const sql = await getSql();
  await ensureSchemaOnce(sql);
  // assignPour500/1000, syncDonorsFromFills and settleOpenPublicTips used to
  // run here, which meant every page load and every ten-second poll replayed
  // them. They belong on the write paths that can actually change their answer:
  // the milestone badges are assigned after a pour lands, the donor board is
  // rebuilt when a fill is credited, and open tips are settled by the payer's
  // own polling and by the scheduled /api/reconcile run.

  const pools = await sql<PoolRow>`
    select
      balance_sats,
      total_funded_sats,
      total_claimed_sats,
      claim_count,
      fund_count,
      wallet_kind,
      wallet_sats,
      wallet_sats_at,
      tip_ln_address,
      legacy_awarded,
      maintenance,
      streak_freeze_from,
      streak_freeze_until
    from faucet_pool
    where id = 1
  `;
  const pool = pools[0];
  if (!pool) {
    throw new Error("Faucet pool is not initialized.");
  }

  const walletKind = asWalletKind(pool.wallet_kind);
  const walletConnected = walletKind !== null;
  const live = walletConnected
    ? await refreshWalletIfStale(pool.wallet_sats_at ?? null)
    : null;
  const walletSats = live ?? Number(pool.wallet_sats ?? 0);
  // The pot as the spring can pour it, not as the record claims it. The
  // record alone cannot see sats that left the wallet some other way.
  const balance = walletConnected ? pourableSats(Number(pool.balance_sats), walletSats) : 0;
  // After the wallet read, so a wallet found empty just now opens the dry
  // window (and holds streaks) on this same read rather than the next one.
  await syncSpringFromPool(sql);

  const rows = await sql<ClaimRow>`
    select
      c.id, c.amount_sats, c.destination_kind, c.destination_mask, c.created_at, c.paid, c.pour_tier,
      d.username
    from faucet_claims c
    left join faucet_drinkers d on d.destination_hash = c.destination_hash
    where c.paid = true
    order by c.created_at desc, c.id desc
    limit 14
  `;

  const recent: RecentPour[] = rows.map((row) => ({
    id: Number(row.id),
    amount: Number(row.amount_sats),
    mask: row.destination_mask,
    username: row.username?.trim() || null,
    kind: row.destination_kind === "onchain" ? "onchain" : "lightning",
    createdAt: toIso(row.created_at),
    paid: Boolean(row.paid),
    tier: asPourTier(row.pour_tier, Number(row.amount_sats)),
  }));

  const paidStats = await sql<{ n: number; s: number }>`
    select
      count(*)::int as n,
      coalesce(sum(amount_sats), 0)::int as s
    from faucet_claims
    where paid = true
  `;
  const { freeze, maintenance } = await loadFreeze(sql);
  // Leaderboards move slowly and are the heaviest part of the page, so they
  // keep a longer window than the pot and the recent pours.
  const slow = await cachedRead("boards", BOARDS_TTL_MS, async () => ({
    boards: await readBoards(sql, freeze),
    boardDonors: await readDonors(sql),
    pour500Awarded: Boolean(
      (
        await sql<{ n: number }>`
        select count(*)::int as n from faucet_drinkers where is_pour_500 = true
      `
      )[0]?.n,
    ),
    pour1000Awarded: Boolean(
      (
        await sql<{ n: number }>`
        select count(*)::int as n from faucet_drinkers where is_pour_1000 = true
      `
      )[0]?.n,
    ),
  }));
  const { boards, boardDonors } = slow;
  const recentFills = await readRecentFills(sql);

  const dayPaid = await todayPaidSats(sql);
  return {
    balance,
    totalFunded: Number(pool.total_funded_sats),
    totalClaimed: Number(paidStats[0]?.s ?? 0),
    claimCount: Number(paidStats[0]?.n ?? 0),
    fundCount: Number(pool.fund_count),
    recent,
    walletConnected,
    walletKind,
    jackpotSats: walletConnected && dayPaid.jackpots < 1 ? advertisedJackpotSats(balance) : 0,
    boardSats: boards.boardSats,
    boardStreak: boards.boardStreak,
    boardGuides: boards.boardGuides,
    boardDonors,
    recentFills,
    tipLnAddress: pool.tip_ln_address?.trim() || null,
    legacyAwarded: Math.min(
      LEGACY_LIMIT,
      Math.max(0, Number(pool.legacy_awarded ?? 0)),
    ),
    pour500Awarded: slow.pour500Awarded,
    pour1000Awarded: slow.pour1000Awarded,
    maintenance,
    hallowOpen: isHallowSeason(),
    xmasOpen: isXmasSeason(),
    xmasReferrals: isXmasSeason() ? await xmasReferralCount(sql) : 0,
  };
}

export const getFaucetState = createServerFn({ method: "GET" }).handler(
  async (): Promise<FaucetState> => {
    return cachedRead("state", STATE_TTL_MS, readPool);
  },
);

const EMPTY_POT: PublicPot = {
  balance: 0,
  jackpotSats: 0,
  claimCount: 0,
  flowing: false,
  sealed: true,
  maintenance: false,
  feeSats: 0,
  updatedAt: new Date(0).toISOString(),
};

/**
 * Lifetime routing fees in whole sats. The sub-sat remainder still owed is left
 * out: it has not been charged to the pot yet, so reporting it would overstate
 * what the pours have actually cost.
 */
async function readFeeSats(sql: Sql): Promise<number> {
  try {
    const rows = await sql<{ fee_msats_total: string | number | null }>`
      select fee_msats_total from faucet_pool where id = 1
    `;
    return Math.max(0, Math.floor(Number(rows[0]?.fee_msats_total ?? 0) / 1000));
  } catch {
    return 0;
  }
}

/** Light public reading for the embed badge and /api/pot. No boards. */
export async function readPublicPot(): Promise<PublicPot> {
  try {
    return await cachedRead("pot", POT_TTL_MS, loadPublicPot);
  } catch {
    return { ...EMPTY_POT, updatedAt: new Date().toISOString() };
  }
}

async function loadPublicPot(): Promise<PublicPot> {
  const sql = await getSql();
  await ensureSchemaOnce(sql);
  const pools = await sql<{
    balance_sats: number;
    wallet_kind: string | null;
    wallet_sats: number | null;
    wallet_sats_at: string | Date | null;
    maintenance: boolean | null;
  }>`
    select balance_sats, wallet_kind, wallet_sats, wallet_sats_at, maintenance
    from faucet_pool
    where id = 1
  `;
  const pool = pools[0];
  if (!pool) return { ...EMPTY_POT, updatedAt: new Date().toISOString() };
  const walletKind = asWalletKind(pool.wallet_kind);
  const walletConnected = walletKind !== null;
  const live = walletConnected
    ? await refreshWalletIfStale(pool.wallet_sats_at ?? null)
    : null;
  const walletSats = live ?? Number(pool.wallet_sats ?? 0);
  // Same figure the home page shows: the record, capped at the wallet.
  const balance = walletConnected ? pourableSats(Number(pool.balance_sats), walletSats) : 0;
  // The paths that move the record sync the dry window themselves; what can
  // change here is the wallet, so re-sync only when it was just read.
  if (live !== null) await syncSpringFromPool(sql);
  const maintenance = Boolean(pool.maintenance);
  const sealed = !walletConnected;
  const dry = !sealed && balance < MIN_CLAIM_SATS;
  const paid = await sql<{ n: number }>`
    select count(*)::int as n from faucet_claims where paid = true
  `;
  await ensureSchemaOnce(sql);
  const dayPaid = await todayPaidSats(sql);
  return {
    balance,
    jackpotSats: walletConnected && dayPaid.jackpots < 1 ? advertisedJackpotSats(balance) : 0,
    claimCount: Number(paid[0]?.n ?? 0),
    flowing: !sealed && !dry && !maintenance,
    sealed,
    maintenance,
    feeSats: await readFeeSats(sql),
    updatedAt: new Date().toISOString(),
  };
}

export const getPublicPot = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicPot> => readPublicPot(),
);

export const lookupDrinker = createServerFn({ method: "POST" })
  .validator(z.object({ destination: z.string().trim().min(5).max(200) }))
  .handler(async ({ data }): Promise<DrinkerPreview> => {
    const empty: DrinkerPreview = {
      found: false,
      mask: "",
      username: null,
      streak: 0,
      longestStreak: 0,
      totalSats: 0,
      drinks: 0,
      tier: "shrimp",
      jackpotBoostPct: 0,
      payoutBoostPct: 0,
      legacy: false,
      pour500: false,
      pour1000: false,
      graceToken: false,
      hallow: false,
      hallowDays: 0,
      xmas: false,
      xmasDays: 0,
      referrals: 0,
      refCode: null,
    };
    if (!isClaimableLightning(data.destination)) return empty;
    const sql = await getSql();
    await ensureSchemaOnce(sql);
    const lightning = await import("@/lib/lightning.server");
    const destNorm = data.destination.trim().toLowerCase();
    const destHash = await lightning.sha256Hex(`dest:${destNorm}`);
    const row = (
      await sql<DrinkerRow>`
      select destination_mask, username, total_sats, drink_count, current_streak, longest_streak, last_drink_utc,
             is_legacy, legacy_rank, is_pour_500, is_pour_1000, grace_token, is_hallow, is_xmas,
             greatest(
               (select max(c.created_at) from faucet_claims c
                 where c.paid = true and c.destination_hash = faucet_drinkers.destination_hash),
               faucet_drinkers.streak_restored_at) as last_paid_at,
             (select count(*)::int from faucet_referrals r
               where r.referrer_hash = faucet_drinkers.destination_hash) as referral_count
      from faucet_drinkers
      where destination_hash = ${destHash}
    `
    )[0];
    if (!row) return empty;
    const { freeze } = await loadFreeze(sql);
    const hasGrace = Boolean(row.grace_token);
    const streak = liveStreak(
      Number(row.current_streak),
      trustedLastDrink(row.last_drink_utc, paidUtc(row.last_paid_at), freeze, hasGrace),
      new Date(),
      freeze,
      hasGrace,
    );
    const total = Number(row.total_sats);
    const octoberDays = await octoberClaimDays(sql, destHash);
    return {
      found: true,
      mask: row.destination_mask,
      username: row.username?.trim() || null,
      streak,
      longestStreak: Math.max(Number(row.longest_streak ?? 0), streak),
      totalSats: total,
      drinks: Number(row.drink_count),
      tier: animalTier(total),
      jackpotBoostPct: jackpotBoostPct(streak),
      payoutBoostPct: payoutBoostPct(streak),
      legacy: Boolean(row.is_legacy),
      pour500: Boolean(row.is_pour_500),
      pour1000: Boolean(row.is_pour_1000),
      graceToken: Boolean(row.grace_token) && streak > 0,
      hallow: Boolean(row.is_hallow),
      hallowDays: hallowProgress(octoberDays, utcDateString()),
      xmas: Boolean(row.is_xmas),
      xmasDays: isXmasSeason()
        ? xmasProgress(await xmasClaimDays(sql, destHash), utcDateString())
        : 0,
      referrals: Number(row.referral_count ?? 0),
      refCode: await ensureRefCode(sql, destHash),
    };
  });

const FARM_CLOSED =
  "This connection has opened enough new addresses. Drink from one that already knows the spring.";

/**
 * Reasons the gate turns a pour away. Only successful pours land in
 * `faucet_claims`, so without this a quiet day and a day of limits eating
 * real newcomers look identical from the watch. Counts only: a day, a reason
 * and a number, no address and no connection. See
 * `migrations/0028_refusals.sql`.
 */
async function ensureRefusalSchema(sql: Sql): Promise<void> {
  await sql.query(`
    create table if not exists faucet_refusals (
      day date not null,
      reason text not null,
      n integer not null default 0,
      primary key (day, reason)
    )
  `);
}

type RefusalReason =
  | "farm_closed"
  | "fresh_closed"
  | "lnurl_closed"
  | "host_banned"
  | "ip_day_limit"
  | "dest_day_limit"
  | "token_cooldown"
  | "pow_failed"
  | "day_closed"
  | "day_filling"
  | "spring_dry";

/** Count one refusal. Never throws: a counter must not cost anyone a pour. */
async function noteRefusal(sql: Sql, reason: RefusalReason): Promise<void> {
  try {
    await sql`
      insert into faucet_refusals (day, reason, n)
      values (${utcDateString()}::date, ${reason}, 1)
      on conflict (day, reason) do update set n = faucet_refusals.n + 1
    `;
  } catch {
    /* counting is best effort */
  }
}

/**
 * Lines the keeper has forgiven. One row per connection: pours before
 * `forgiven_at` no longer count toward the farm cap. See
 * `migrations/0027_farm_forgive.sql`.
 */
async function ensureFarmForgiveSchema(sql: Sql): Promise<void> {
  await sql.query(`
    create table if not exists faucet_farm_forgiven (
      ip_hash text primary key,
      forgiven_at timestamptz not null default now()
    )
  `);
}

/**
 * Wallet domains the keeper has closed for a while. One row per domain, keyed
 * by `banDomain`, so its subdomains are closed with it. A row past `until` is
 * an expired ban and closes nothing. See `migrations/0036_host_bans.sql`.
 */
async function ensureHostBanSchema(sql: Sql): Promise<void> {
  await sql.query(`
    create table if not exists faucet_host_bans (
      host text primary key,
      banned_at timestamptz not null default now(),
      until timestamptz not null
    )
  `);
}

const FRESH_CLOSED =
  "The spring has paid enough first drinks today. Come back tomorrow, or drink from one that already knows it.";

const LNURL_CLOSED =
  "New drinkers need a Lightning address like you@wallet.com. Your wallet shows one under Receive.";

/**
 * True when this is a raw LNURL code the spring did not already know before
 * `LNURL_KNOWN_BEFORE`. Legacy and Haunting marks count as known: both closed
 * before then, and some of those drinkers came back from an export without
 * their old claims. A name@host address never reaches the database here.
 */
async function lnurlClosed(
  sql: Sql,
  destination: string,
  destHash: string,
): Promise<boolean> {
  if (!isBareLnurl(destination)) return false;
  const row = (
    await sql<{ known: boolean }>`
      select (
        exists (
          select 1 from faucet_claims
          where paid = true
            and destination_hash = ${destHash}
            and created_at < ${LNURL_KNOWN_BEFORE}
        )
        or exists (
          select 1 from faucet_drinkers
          where destination_hash = ${destHash}
            and (is_legacy or is_hallow)
        )
      ) as known
    `
  )[0];
  return !row?.known;
}

const HOST_BANNED =
  "Drinks to this wallet's domain are paused: too many new addresses came from it. Use another wallet, or write to the keeper under Feedback.";

/**
 * True while the keeper has this address's wallet domain closed. Old names on
 * it are closed too: yesterday's farmed address is today's regular. A raw LNURL
 * code is decoded first, so an old one cannot lead to a closed domain unseen.
 */
async function hostBanned(sql: Sql, destination: string): Promise<boolean> {
  const dest = destination.trim();
  const lightning = await import("@/lib/lightning.server");
  const host = isBareLnurl(dest)
    ? lightning.lnurlHost(dest)
    : dest.slice(dest.lastIndexOf("@") + 1);
  const domain = host ? banDomain(host) : null;
  if (!domain) return false;
  const row = (
    await sql<{ n: number }>`
      select 1 as n from faucet_host_bans
      where host = ${domain} and until > now()
      limit 1
    `
  )[0];
  return Boolean(row);
}

async function freshPaidSats(sql: Sql, dayStart: Date): Promise<number> {
  const row = (
    await sql<{ sats: number }>`
      select coalesce(sum(amount_sats), 0)::int as sats
      from faucet_claims
      where paid = true
        and created_at >= ${dayStart}
        and destination_hash in (
          select destination_hash
          from faucet_claims
          where paid = true and destination_hash is not null
          group by 1
          having min(created_at) >= ${dayStart}
        )
    `
  )[0];
  return Number(row?.sats ?? 0);
}

async function freshDayFull(sql: Sql, dayStart: Date): Promise<boolean> {
  const balance = Number(
    (
      await sql<{ balance_sats: number }>`
        select balance_sats from faucet_pool where id = 1
      `
    )[0]?.balance_sats ?? 0,
  );
  if (!dailyCapApplies(balance)) return false;
  const paid = await todayPaidSats(sql, dayStart);
  const spent = await freshPaidSats(sql, dayStart);
  return spent >= freshDayBudget(dailyPourBudget(balance + paid.all));
}

async function farmMark(
  sql: Sql,
  ipHash: string,
  destHash: string,
): Promise<{ fresh: boolean; siblings: number }> {
  const known = (
    await sql<{ n: number }>`
      select 1 as n from faucet_claims
      where paid = true and destination_hash = ${destHash}
      limit 1
    `
  )[0];
  if (known) return { fresh: false, siblings: 0 };
  // Forty days, not a fortnight: long enough that waiting it out is not worth
  // a farmer's patience, short enough to forgive a recycled carrier-NAT line.
  // A keeper's forgiveness mark moves that horizon forward for one line.
  const since = new Date(Date.now() - FARM_WINDOW_MS);
  const row = (
    await sql<{ n: number }>`
      select count(distinct destination_hash)::int as n
      from faucet_claims
      where paid = true
        and ip_hash = ${ipHash}
        and destination_hash is not null
        and destination_hash <> ${destHash}
        and created_at >= greatest(
          ${since}::timestamptz,
          coalesce(
            (select forgiven_at from faucet_farm_forgiven where ip_hash = ${ipHash}),
            to_timestamp(0)
          )
        )
    `
  )[0];
  return { fresh: true, siblings: Number(row?.n ?? 0) };
}

export const createChallenge = createServerFn({ method: "POST" })
  .validator(z.object({ destination: z.string().trim().max(200).optional() }))
  .handler(
    async ({
      data,
    }): Promise<
      { ok: true; id: string; difficulty: number } | { ok: false; error: string }
    > => {
      if (isBlockedCountry(await clientCountry())) {
        return { ok: false, error: GEO_BLOCKED_MESSAGE };
      }
      const sql = await getSql();
      const { maintenance } = await loadFreeze(sql);
      if (maintenance) {
        return {
          ok: false,
          error:
            "The spring is under maintenance. Streaks are frozen. Come back soon.",
        };
      }
      const lightning = await import("@/lib/lightning.server");
      await ensureSchemaOnce(sql);
      const ip = await clientIp();
      const ipHash = await lightning.sha256Hex(`ip:${ip}`);
      let difficulty = POW_DIFFICULTY;
      const destination = data.destination?.trim() ?? "";
      if (isClaimableLightning(destination)) {
        const destHash = await lightning.sha256Hex(
          `dest:${destination.toLowerCase()}`,
        );
        // Asked before the puzzle, so nobody solves one only to be refused.
        if (await hostBanned(sql, destination)) {
          await noteRefusal(sql, "host_banned");
          return { ok: false, error: HOST_BANNED };
        }
        if (await lnurlClosed(sql, destination, destHash)) {
          await noteRefusal(sql, "lnurl_closed");
          return { ok: false, error: LNURL_CLOSED };
        }
        const farm = await farmMark(sql, ipHash, destHash);
        if (farm.fresh && farm.siblings >= FARM_ADDRESS_CAP) {
          await noteRefusal(sql, "farm_closed");
          return { ok: false, error: FARM_CLOSED };
        }
        if (farm.fresh && (await freshDayFull(sql, utcDayStart()))) {
          return { ok: false, error: FRESH_CLOSED };
        }
        difficulty = farmPuzzleBits(POW_DIFFICULTY, farm.siblings, farm.fresh);
      }
      const recent = await sql<{ n: number }>`
      select count(*)::int as n
      from faucet_challenges
      where ip_hash = ${ipHash}
        and created_at > now() - interval '2 minutes'
    `;
      if (Number(recent[0]?.n ?? 0) >= 8) {
        return { ok: false, error: "Slow down a moment, then try again." };
      }
      await sql.query(
        "delete from faucet_challenges where created_at < now() - interval '2 hours'",
      );
      const id = crypto.randomUUID();
      await sql`
      insert into faucet_challenges (id, difficulty, ip_hash)
      values (${id}, ${difficulty}, ${ipHash})
    `;
      return { ok: true, id, difficulty };
    },
  );

export const claimSats = createServerFn({ method: "POST" })
  .validator(
    z.object({
      destination: z.string().trim().min(5).max(200),
      claimToken: z.string().min(8).max(128),
      challengeId: z.string().uuid(),
      nonce: z.number().int().min(0).max(50_000_000),
      honeypot: z.string().max(200).optional(),
      username: z.string().max(24).optional(),
      ref: z.string().max(32).optional(),
    }),
  )
  .handler(bustAfterPour(async ({ data }): Promise<ClaimResult> => {
    // Sanctions: refuse before any database work or payout.
    if (isBlockedCountry(await clientCountry())) {
      return { ok: false, error: GEO_BLOCKED_MESSAGE };
    }
    if (data.honeypot && data.honeypot.trim().length > 0) {
      return {
        ok: false,
        error: "The spring is recharging. Try again in a moment.",
      };
    }
    if (!isClaimableLightning(data.destination)) {
      if (classifyDestination(data.destination) === "onchain") {
        return {
          ok: false,
          error:
            "Real pours are Lightning only. Use a Lightning address like you@wallet.com.",
        };
      }
      return { ok: false, error: "Paste a Lightning address (name@host)." };
    }
    const wantedName = parseUsername(data.username);
    if (!wantedName.ok) {
      return { ok: false, error: wantedName.error };
    }
    const sql = await getSql();
    const lightning = await import("@/lib/lightning.server");
    await ensureSchemaOnce(sql);
    const { maintenance, freeze } = await loadFreeze(sql);
    if (maintenance) {
      return {
        ok: false,
        error:
          "The spring is under maintenance. Streaks are frozen. Come back soon.",
      };
    }
    const wallet = await lightning.loadWallet();
    if (!wallet) {
      return {
        ok: false,
        error: "The spring is sealed. The keeper has not connected Lightning yet.",
      };
    }
    const challenge = (
      await sql<{ id: string; created_at: Date | string; difficulty: number }>`
      update faucet_challenges
      set consumed_at = now()
      where id = ${data.challengeId}
        and consumed_at is null
        and created_at > now() - interval '2 minutes'
      returning id, created_at, difficulty
    `
    )[0];
    if (!challenge) {
      return { ok: false, error: "The puzzle expired. Try the pour again." };
    }
    if (Date.now() - new Date(challenge.created_at).getTime() < 400) {
      return { ok: false, error: "That was too fast. Drink like a human." };
    }
    const difficulty = Number(challenge.difficulty) || POW_DIFFICULTY;
    if (!(await verifyPow(data.challengeId, data.nonce, difficulty))) {
      await noteRefusal(sql, "pow_failed");
      return { ok: false, error: "The spring puzzle failed. Try again." };
    }
    if (Date.now() - new Date(challenge.created_at).getTime() > POW_TTL_MS) {
      return { ok: false, error: "The puzzle expired. Try the pour again." };
    }
    // Settle anything left pending by an earlier pour before this one reads the
    // pot, so a held reservation that actually failed is back in the basin.
    await reconcileTick(sql);
    const destNorm = data.destination.trim().toLowerCase();
    const destHash = await lightning.sha256Hex(`dest:${destNorm}`);
    const ip = await clientIp();
    const ipHash = await lightning.sha256Hex(`ip:${ip}`);
    const tokenHash = await hashToken(data.claimToken);
    const dayStart = utcDayStart();
    // The checks that count. The ones in createChallenge are a courtesy: a
    // script can ask for a puzzle without naming an address.
    if (await hostBanned(sql, data.destination)) {
      await noteRefusal(sql, "host_banned");
      return { ok: false, error: HOST_BANNED };
    }
    if (await lnurlClosed(sql, data.destination, destHash)) {
      await noteRefusal(sql, "lnurl_closed");
      return { ok: false, error: LNURL_CLOSED };
    }
    const lastToken = await sql<{ created_at: Date | string }>`
      select created_at from faucet_claims
      where claim_token_hash = ${tokenHash}
      order by created_at desc limit 1
    `;
    if (lastToken[0]) {
      const wait = retryMs(lastToken[0].created_at, COOLDOWN_MS);
      if (wait > 0) {
        await noteRefusal(sql, "token_cooldown");
        return {
          ok: false,
          error: "The spring is recharging. Try again in a moment.",
          retryAfterMs: wait,
        };
      }
    }
    const ipToday = (
      await sql<{ n: number }>`
        select count(*)::int as n
        from faucet_claims
        where ip_hash = ${ipHash} and paid = true and created_at >= ${dayStart}
      `
    )[0];
    if (Number(ipToday?.n ?? 0) >= IP_DRINKS_PER_DAY) {
      await noteRefusal(sql, "ip_day_limit");
      return {
        ok: false,
        error:
          "This connection already poured enough today. Shared Wi‑Fi gets two drinks a day.",
      };
    }
    const destToday = (
      await sql<{ n: number }>`
        select count(*)::int as n
        from faucet_claims
        where destination_hash = ${destHash} and paid = true and created_at >= ${dayStart}
      `
    )[0];
    if (Number(destToday?.n ?? 0) >= 1) {
      await noteRefusal(sql, "dest_day_limit");
      return {
        ok: false,
        error: "That Lightning address already drank today.",
      };
    }
    const farm = await farmMark(sql, ipHash, destHash);
    if (farm.fresh && farm.siblings >= FARM_ADDRESS_CAP) {
      await noteRefusal(sql, "farm_closed");
      return { ok: false, error: FARM_CLOSED };
    }
    if (farm.fresh && (await freshDayFull(sql, dayStart))) {
      await noteRefusal(sql, "fresh_closed");
      return { ok: false, error: FRESH_CLOSED };
    }
    const needed = farmPuzzleBits(POW_DIFFICULTY, farm.siblings, farm.fresh);
    if (difficulty < needed) {
      await noteRefusal(sql, "pow_failed");
      return { ok: false, error: "The puzzle was too light. Try the pour again." };
    }
    if (wantedName.name) {
      const taken = (
        await sql<{ destination_hash: string }>`
        select destination_hash from faucet_drinkers
        where username = ${wantedName.name} and destination_hash <> ${destHash}
        limit 1
      `
      )[0];
      if (taken) {
        return { ok: false, error: "That name is taken." };
      }
    }
    const daily = await todayPaidSats(sql, dayStart);
    if (daily.count >= MAX_CLAIMS_PER_DAY) {
      await noteRefusal(sql, "day_closed");
      return holdStreakForCap(
        sql,
        destHash,
        "The fountain is resting until tomorrow.",
        freeze,
      );
    }
    const budget = Number(
      (
        await sql<{ balance_sats: number }>`
        select balance_sats from faucet_pool where id = 1
      `
      )[0]?.balance_sats ?? wallet.budgetSats,
    );
    // Ordinary room the spring may pour right now. The day's 30% trickles in
    // across the UTC day, so an empty slice is not an empty day: only
    // dayExhausted earns "come back tomorrow". The streak is held either way —
    // being turned away by our own schedule must not cost anyone their run.
    // A whole common sip, not one minimum pour: the release schedule must not
    // shrink the pour schedule. See dayPourFloor.
    const dayFloor = dayPourFloor(budget);
    const dayPours = await todayOrdinaryPours(sql, dayStart);
    const dayRoom = dayOrdinaryRoom(
      budget, daily.all, daily.ordinary, dayPours, dayStart, new Date(),
    );
    if (!dayHasRoom(dayRoom, dayFloor)) {
      if (dayExhausted(budget, daily.all, daily.ordinary, dayFloor)) {
        await noteRefusal(sql, "day_closed");
        return holdStreakForCap(
          sql,
          destHash,
          "Today's spring has run its course. Come back tomorrow.",
          freeze,
        );
      }
      await noteRefusal(sql, "day_filling");
      return holdStreakForCap(
        sql,
        destHash,
        `The spring is filling. Come back in ${formatFillWait(
          msUntilNextPour(
            budget, daily.all, daily.ordinary, dayPours, dayStart, new Date(), dayFloor,
          ),
        )}.`,
        freeze,
      );
    }
    if (budget < MIN_CLAIM_SATS) {
      await noteRefusal(sql, "spring_dry");
      await syncSpringFromPool(sql);
      return holdStreakForCap(
        sql,
        destHash,
        "The spring is dry. Come back when the keeper fills it.",
        freeze,
      );
    }
    let liveWallet = wallet.walletSats;
    try {
      liveWallet = await lightning.probeWallet(wallet.blob);
      await lightning.setWalletSats(liveWallet);
    } catch {
      /* keep cached */
    }
    const payable = Math.min(budget, liveWallet);
    await syncSpringFromPool(sql);
    if (payable < MIN_CLAIM_SATS) {
      // Dry from the drinker's side: the pot record has sats, the wallet does
      // not. Counted with the other dry turn-aways so the keeper sees it.
      await noteRefusal(sql, "spring_dry");
      return holdStreakForCap(
        sql,
        destHash,
        "The connected wallet does not have enough sats for a pour.",
        freeze,
      );
    }
    const priorRow = (
      await sql<DrinkerRow>`
      select destination_mask, username, total_sats, drink_count, current_streak, last_drink_utc,
             is_legacy, legacy_rank, is_pour_500, is_pour_1000, grace_token, is_hallow, is_xmas,
             greatest(
               (select max(c.created_at) from faucet_claims c
                 where c.paid = true and c.destination_hash = faucet_drinkers.destination_hash),
               faucet_drinkers.streak_restored_at) as last_paid_at
      from faucet_drinkers
      where destination_hash = ${destHash}
    `
    )[0];
    const hasGrace = Boolean(priorRow?.grace_token);
    let anchor = trustedLastDrink(
      priorRow?.last_drink_utc ?? null,
      paidUtc(priorRow?.last_paid_at),
      freeze,
      hasGrace,
    );
    const pourDay = utcDateString();
    if (
      anchor === pourDay &&
      paidUtc(priorRow?.last_paid_at) !== pourDay &&
      priorRow?.last_drink_utc === pourDay
    ) {
      anchor = utcShift(pourDay, -1);
    }
    const rolledStreak = applyStreakDrink(
      Number(priorRow?.current_streak ?? 0),
      anchor,
      hasGrace,
      new Date(),
      freeze,
    );
    const streak = rolledStreak.streak;
    const advertisedJackpot = jackpotSatsForPot(payable);
    const drinkUtc = utcDateString();
    let rolled = rollPour(payable, streak, daily.jackpots < 1 && !farm.fresh, farm.fresh);
    let amount =
      rolled.tier === "jackpot"
        ? Math.min(payable, advertisedJackpot)
        : fitOrdinaryPour(rolled.amount, dayRoom);
    let tier = rolled.tier;
    if (tier !== "jackpot" && amount < rolled.amount) {
      tier = tierForAmount(amount, payable);
    }
    const mask = maskDestination(data.destination, "lightning");
    const destLocked = await takeDayLock(sql, "dest", destHash, drinkUtc);
    if (!destLocked) {
      await noteRefusal(sql, "dest_day_limit");
      return { ok: false, error: "That Lightning address already drank today." };
    }
    const ipLocked = await takeDayLock(
      sql,
      "ip",
      ipHash,
      drinkUtc,
      IP_DRINKS_PER_DAY,
    );
    if (!ipLocked) {
      await noteRefusal(sql, "ip_day_limit");
      await releaseDayLock(sql, "dest", destHash, drinkUtc);
      return {
        ok: false,
        error:
          "This connection already poured enough today. Shared Wi‑Fi gets two drinks a day.",
      };
    }
    let holdsJackpot = false;
    if (tier === "jackpot") {
      holdsJackpot = await takeDayLock(sql, "jackpot", "day", drinkUtc, 1);
      if (!holdsJackpot) {
        rolled = rollPour(payable, streak, false, farm.fresh);
        amount = fitOrdinaryPour(rolled.amount, dayRoom);
        tier =
          amount < rolled.amount
            ? tierForAmount(amount, payable)
            : rolled.tier;
      }
    }
    let bolt11: string;
    try {
      bolt11 = await lightning.lnurlPayInvoice(data.destination, amount);
    } catch (err) {
      await releaseDayLock(sql, "dest", destHash, drinkUtc);
      await releaseDayLock(sql, "ip", ipHash, drinkUtc);
      if (holdsJackpot) await releaseDayLock(sql, "jackpot", "day", drinkUtc);
      return {
        ok: false,
        error: lightning.invoiceFailureMessage(err),
      };
    }
    // Without a payment hash there is no way to ask the wallet what became of
    // this pour, so there is no safe way to pay it.
    const invoiceHash = lightning.invoicePaymentHash(bolt11);
    if (!invoiceHash) {
      await releaseDayLock(sql, "dest", destHash, drinkUtc);
      await releaseDayLock(sql, "ip", ipHash, drinkUtc);
      if (holdsJackpot) await releaseDayLock(sql, "jackpot", "day", drinkUtc);
      return {
        ok: false,
        error:
          "That wallet's invoice could not be read. The address was not rejected. Try again.",
      };
    }
    const reserved = await reservePour(sql, {
      amount,
      tier,
      dayStart,
      mask,
      tokenHash,
      destHash,
      ipHash,
      paymentHash: invoiceHash,
    });
    if (!reserved.ok) {
      await releaseDayLock(sql, "dest", destHash, drinkUtc);
      await releaseDayLock(sql, "ip", ipHash, drinkUtc);
      if (holdsJackpot) await releaseDayLock(sql, "jackpot", "day", drinkUtc);
      if (reserved.reason === "cap") {
        if (dayExhausted(budget, daily.all, daily.ordinary, dayFloor)) {
          await noteRefusal(sql, "day_closed");
          return holdStreakForCap(
            sql,
            destHash,
            "Today's spring has run its course. Come back tomorrow.",
            freeze,
          );
        }
        await noteRefusal(sql, "day_filling");
        return holdStreakForCap(
          sql,
          destHash,
          `The spring is filling. Come back in ${formatFillWait(
            msUntilNextPour(
              budget, daily.all, daily.ordinary, dayPours, dayStart, new Date(), dayFloor,
            ),
          )}.`,
          freeze,
        );
      }
      await syncSpringFromPool(sql);
      return holdStreakForCap(
        sql,
        destHash,
        "The spring is dry. Come back when the keeper fills it.",
        freeze,
      );
    }
    let paid: { preimage: string; feeMsats: number | null };
    try {
      paid = await lightning.payBolt11(wallet.blob, bolt11);
    } catch (err) {
      // A timeout, a dropped relay, or a wallet that answered without a
      // preimage says nothing about whether the sats left. Refunding the pot
      // and releasing the day locks on that guess is what let a hold invoice
      // drain the wallet: settle after the timeout, claim again, repeat.
      //
      // So only a confirmed pre-flight rejection is reversed here. Anything
      // else keeps its sats spent and its locks held until the reconciler has
      // asked the wallet about the payment hash. The name check is a fallback
      // for the case where HMR leaves two copies of the module around and
      // instanceof stops holding.
      const unresolved =
        err instanceof lightning.PayUnknown ||
        (err instanceof Error && err.name === "PayUnknown");
      if (unresolved) {
        // Nothing is credited to the drinker until the wallet confirms, so
        // there is nothing to unwind if it turns out the pour never went.
        return {
          ok: false,
          pending: true,
          error:
            "The spring sent the pour but your wallet has not confirmed it yet. " +
            "Check the wallet in a minute — if it never arrives the sats go back in the pot.",
        };
      }
      await undoPourReserve(sql, reserved.claimId, amount);
      await releaseDayLock(sql, "dest", destHash, drinkUtc);
      await releaseDayLock(sql, "ip", ipHash, drinkUtc);
      if (holdsJackpot) await releaseDayLock(sql, "jackpot", "day", drinkUtc);
      return {
        ok: false,
        error: lightning.payFailureMessage(err),
      };
    }
    await finalizePour(sql, reserved.claimId, paid.preimage, paid.feeMsats);
    await syncSpringFromPool(sql);
    const remaining = reserved.balance;
    const today = drinkUtc;
    await sql`
      insert into faucet_drinkers (
        destination_hash, destination_mask, total_sats, drink_count,
        current_streak, longest_streak, last_drink_utc, grace_token
      )
      values (${destHash}, ${mask}, ${amount}, ${1}, ${streak}, ${streak}, ${today}, ${rolledStreak.graceToken})
      on conflict (destination_hash) do update set
        destination_mask = excluded.destination_mask,
        total_sats = faucet_drinkers.total_sats + excluded.total_sats,
        drink_count = faucet_drinkers.drink_count + 1,
        current_streak = excluded.current_streak,
        longest_streak = greatest(faucet_drinkers.longest_streak, excluded.current_streak),
        last_drink_utc = excluded.last_drink_utc,
        grace_token = excluded.grace_token,
        updated_at = now()
    `;
    let publicName = priorRow?.username?.trim() || null;
    if (wantedName.name) {
      try {
        await sql`
          update faucet_drinkers
          set username = ${wantedName.name}
          where destination_hash = ${destHash}
        `;
        publicName = wantedName.name;
      } catch {
        /* unique race: pour still paid */
      }
    }
    let legacy = Boolean(priorRow?.is_legacy);
    let legacyRank =
      priorRow?.legacy_rank != null ? Number(priorRow.legacy_rank) : null;
    if (!priorRow) {
      const rank = (
        await sql<{ n: number }>`
        update faucet_pool
        set legacy_awarded = legacy_awarded + 1
        where id = 1 and legacy_awarded < ${LEGACY_LIMIT}
        returning legacy_awarded as n
      `
      )[0]?.n;
      if (rank) {
        await sql`
          update faucet_drinkers
          set is_legacy = true, legacy_rank = ${rank}
          where destination_hash = ${destHash}
        `;
        legacy = true;
        legacyRank = Number(rank);
      }
    }
    await assignPour500(sql);
    await assignPour1000(sql);
    const pour500 = Boolean(
      (
        await sql<{ is_pour_500: boolean }>`
        select is_pour_500 from faucet_drinkers where destination_hash = ${destHash}
      `
      )[0]?.is_pour_500,
    );
    const pour1000 = Boolean(
      (
        await sql<{ is_pour_1000: boolean }>`
        select is_pour_1000 from faucet_drinkers where destination_hash = ${destHash}
      `
      )[0]?.is_pour_1000,
    );
    let hallow = Boolean(priorRow?.is_hallow);
    let earnedHallow = false;
    if (isHallowSeason() && !hallow) {
      const days = await octoberClaimDays(sql, destHash);
      if (hallowPaidRun(days) >= HALLOW_STREAK_DAYS) {
        await sql`
          update faucet_drinkers
          set is_hallow = true
          where destination_hash = ${destHash}
        `;
        hallow = true;
        earnedHallow = true;
      }
    }
    // Winter Lights: three paid days in a row inside 1 to 25 December. The
    // pour is already paid, so a failure here must not turn it into an error.
    let xmas = Boolean(priorRow?.is_xmas);
    let earnedXmas = false;
    try {
      if (isXmasSeason() && !xmas) {
        const days = await xmasClaimDays(sql, destHash);
        if (xmasPaidRun(days) >= XMAS_STREAK_DAYS) {
          await sql`
            update faucet_drinkers
            set is_xmas = true
            where destination_hash = ${destHash}
          `;
          xmas = true;
          earnedXmas = true;
        }
      }
    } catch {
      /* badge bookkeeping only */
    }
    // Invite credit only on the very first paid drink. The pour is already
    // paid, so a failure here must not turn it into an error.
    let invited = false;
    let refCode: string | null = null;
    let referrals = 0;
    try {
      if (!priorRow) {
        invited = await recordReferral(sql, data.ref, destHash, ipHash);
      }
      refCode = await ensureRefCode(sql, destHash);
      referrals = await referralCount(sql, destHash);
    } catch {
      /* badge bookkeeping only */
    }
    const totalSats = Number(priorRow?.total_sats ?? 0) + amount;
    const drinks = Number(priorRow?.drink_count ?? 0) + 1;
    return {
      ok: true,
      amount,
      tier,
      mask,
      kind: "lightning",
      balance: remaining,
      paid: true,
      streak,
      jackpotBoostPct: jackpotBoostPct(streak),
      payoutBoostPct: payoutBoostPct(streak),
      totalSats,
      drinks,
      animalTier: animalTier(totalSats),
      legacy,
      legacyRank,
      pour500,
      pour1000,
      username: publicName,
      graceToken: rolledStreak.graceToken,
      usedGrace: rolledStreak.usedGrace,
      earnedGrace: rolledStreak.earnedGrace,
      hallow,
      earnedHallow,
      xmas,
      earnedXmas,
      referrals,
      refCode,
      invited,
    };
  }));

export const getKeeperWatch = createServerFn({ method: "POST" })
  .validator(z.object({ ...KEEPER_CREDENTIAL }))
  .handler(async ({ data }): Promise<KeeperWatch | { ok: false; error: string }> => {
    const keeperCheck = await keeperGate(data);
    if (!keeperCheck.ok) {
      return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
    }
    const sql = await getSql();
    const dayStart = utcDayStart();
    const since = new Date(dayStart.getTime() - 13 * 86_400_000);
    // The gate's own horizon, so the watch shows the number it decided on.
    const farmSince = new Date(Date.now() - FARM_WINDOW_MS);
      const today = utcDateString();

    const daily = await sql<{
      day: string;
      pours: number;
      addresses: number;
      connections: number;
    }>`
      select
        to_char(created_at at time zone 'utc', 'YYYY-MM-DD') as day,
        count(*)::int as pours,
        count(distinct destination_hash)::int as addresses,
        count(distinct nullif(ip_hash, ''))::int as connections
      from faucet_claims
      where paid = true and created_at >= ${since}
      group by 1
    `;
    const freshRows = await sql<{ day: string; fresh: number }>`
      select
        to_char(first_at at time zone 'utc', 'YYYY-MM-DD') as day,
        count(*)::int as fresh
      from (
        select destination_hash, min(created_at) as first_at
        from faucet_claims
        where paid = true and destination_hash is not null
        group by 1
      ) firsts
      where first_at >= ${since}
      group by 1
    `;
    const freshByDay = new Map(
      freshRows.map((row) => [String(row.day), Number(row.fresh)]),
    );
    const byDay = new Map(
      daily.map((row) => [
        String(row.day),
        {
          pours: Number(row.pours),
          addresses: Number(row.addresses),
          connections: Number(row.connections),
        },
      ]),
    );
    const days: WatchDay[] = [];
    for (let i = 0; i < 14; i += 1) {
      const day = utcShift(today, -i);
      const row = byDay.get(day);
      days.push({
        day,
        pours: row?.pours ?? 0,
        addresses: row?.addresses ?? 0,
        connections: row?.connections ?? 0,
        fresh: freshByDay.get(day) ?? 0,
      });
    }

    const todayRows = await sql<{
      destination_mask: string;
      amount_sats: number;
      created_at: Date | string;
      tag: string;
      drinks: number;
      fresh: boolean;
      siblings: number;
    }>`
      with firsts as (
        select destination_hash, min(created_at) as first_at, count(*)::int as drinks
        from faucet_claims
        where paid = true and destination_hash is not null
        group by 1
      ),
      spans as (
        select ip_hash, count(distinct destination_hash)::int as siblings
        from faucet_claims
        where paid = true
          and created_at >= ${farmSince}
          and coalesce(ip_hash, '') <> ''
          and destination_hash is not null
        group by 1
      )
      select
        c.destination_mask,
        c.amount_sats,
        c.created_at,
        left(coalesce(c.ip_hash, ''), 6) as tag,
        coalesce(f.drinks, 1)::int as drinks,
        coalesce(f.first_at >= ${dayStart}, false) as fresh,
        coalesce(s.siblings, 1)::int as siblings
      from faucet_claims c
      left join firsts f on f.destination_hash = c.destination_hash
      left join spans s on s.ip_hash = c.ip_hash and coalesce(c.ip_hash, '') <> ''
      where c.paid = true and c.created_at >= ${dayStart}
      order by c.created_at desc
      limit 60
    `;

    // One row per line, with its addresses gathered in SQL. This used to join
    // every paid pour of every flagged line (up to 400 rows, a 64-character
    // hash on each) and fold them into twelve clusters here, once a minute for
    // as long as the keeper panel stayed open. Same clusters, same order, same
    // eight most recent addresses each.
    const clusterRows = await sql<{
      ip_hash: string;
      addresses: number;
      pours: number;
      recent: number;
      first_at: Date | string;
      last_at: Date | string;
      forgiven_at: Date | string | null;
      masks: string[] | null;
    }>`
      with spans as (
        select
          ip_hash,
          count(distinct destination_hash)::int as addresses,
          count(*)::int as pours,
          count(*) filter (where created_at >= ${since})::int as recent,
          min(created_at) as first_at,
          max(created_at) as last_at
        from faucet_claims
        where paid = true
          and coalesce(ip_hash, '') <> ''
          and destination_hash is not null
        group by 1
        having count(distinct destination_hash) >= 3
      )
      select
        s.ip_hash,
        s.addresses,
        s.pours,
        s.recent,
        s.first_at,
        s.last_at,
        g.forgiven_at,
        m.masks
      from spans s
      left join faucet_farm_forgiven g on g.ip_hash = s.ip_hash
      cross join lateral (
        select array_agg(x.destination_mask order by x.seen desc) as masks
        from (
          select c.destination_mask, max(c.created_at) as seen
          from faucet_claims c
          where c.ip_hash = s.ip_hash and c.paid = true
          group by c.destination_mask
          order by seen desc
          limit 8
        ) x
      ) m
      order by s.recent desc, s.addresses desc, s.pours desc, s.last_at desc
      limit 12
    `;
    const clustered = new Map<string, WatchCluster>();
    for (const row of clusterRows) {
      clustered.set(row.ip_hash, {
        tag: String(row.ip_hash).slice(0, 6),
        addresses: Number(row.addresses),
        pours: Number(row.pours),
        recent: Number(row.recent),
        masks: (row.masks ?? []).slice(0, 8),
        firstAt:
          row.first_at instanceof Date
            ? row.first_at.toISOString()
            : new Date(row.first_at).toISOString(),
        lastAt:
          row.last_at instanceof Date
            ? row.last_at.toISOString()
            : new Date(row.last_at).toISOString(),
        forgivenAt: row.forgiven_at
          ? row.forgiven_at instanceof Date
            ? row.forgiven_at.toISOString()
            : new Date(row.forgiven_at).toISOString()
          : null,
      });
    }

    const todayList: WatchPour[] = todayRows.map((row) => ({
      mask: row.destination_mask,
      amount: Number(row.amount_sats),
      at:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : new Date(row.created_at).toISOString(),
      drinks: Number(row.drinks),
      fresh: Boolean(row.fresh),
      tag: row.tag || "—",
      siblings: Number(row.siblings),
    }));
    const refusalRows = await sql<{
      reason: string;
      today: number;
      window: number;
    }>`
      select
        reason,
        coalesce(sum(n) filter (where day = ${today}::date), 0)::int as today,
        coalesce(sum(n), 0)::int as "window"
      from faucet_refusals
      where day >= ${since}::date
      group by 1
      order by "window" desc, reason asc
    `;
    const refusals: WatchRefusal[] = refusalRows.map((row) => ({
      reason: String(row.reason),
      today: Number(row.today),
      window: Number(row.window),
    }));

    // Counted from the mask, which keeps the host of a name@host address. An
    // address sits on one host, so adding up a domain's subdomains counts
    // nobody twice.
    const settledBefore = new Date(Date.now() - HOST_SETTLED_MS);
    const hostRows = await sql<{
      host: string;
      today: number;
      fresh: number;
      pours: number;
      addresses: number;
      settled: number;
    }>`
      with firsts as (
        select destination_hash, min(created_at) as first_at
        from faucet_claims
        where paid = true and destination_hash is not null
        group by 1
      )
      select
        lower(split_part(c.destination_mask, '@', 2)) as host,
        (count(*) filter (where c.created_at >= ${dayStart}))::int as today,
        (count(distinct c.destination_hash)
          filter (where f.first_at >= ${dayStart}))::int as fresh,
        count(*)::int as pours,
        count(distinct c.destination_hash)::int as addresses,
        (count(distinct c.destination_hash)
          filter (where f.first_at < ${settledBefore}))::int as settled
      from faucet_claims c
      join firsts f on f.destination_hash = c.destination_hash
      where c.paid = true
        and c.created_at >= ${since}
        and c.destination_mask like '%@%'
      group by 1
    `;
    const byDomain = new Map<string, WatchHost>();
    for (const row of hostRows) {
      const host = banDomain(String(row.host));
      if (!host) continue;
      const sum = byDomain.get(host) ?? {
        host,
        today: 0,
        fresh: 0,
        pours: 0,
        addresses: 0,
        settled: 0,
      };
      sum.today += Number(row.today);
      sum.fresh += Number(row.fresh);
      sum.pours += Number(row.pours);
      sum.addresses += Number(row.addresses);
      sum.settled += Number(row.settled);
      byDomain.set(host, sum);
    }
    const hosts = [...byDomain.values()]
      .sort(
        (a, b) =>
          b.today - a.today || b.pours - a.pours || a.host.localeCompare(b.host),
      )
      .slice(0, 12);
    const banRows = await sql<{ host: string; until: Date | string }>`
      select host, until from faucet_host_bans
      where until > now()
      order by banned_at desc
      limit 100
    `;
    const hostBans: WatchHostBan[] = banRows.map((row) => ({
      host: String(row.host),
      until: new Date(row.until).toISOString(),
    }));

    const head = days[0];
    return {
      ok: true,
      pours: head?.pours ?? 0,
      addresses: head?.addresses ?? 0,
      connections: head?.connections ?? 0,
      fresh: head?.fresh ?? 0,
      days,
      today: todayList,
      clusters: [...clustered.values()].slice(0, 12),
      refusals,
      hosts,
      hostBans,
    };
  });

export const verifyKeeper = createServerFn({ method: "POST" })
  .validator(z.object({ phrase: z.string().min(1).max(80) }))
  .handler(
    async ({
      data,
    }): Promise<
      | { ok: true; token: string; expiresAt: string }
      | { ok: false; error: string; retryAfterMs?: number }
    > => {
      try {
        const keeperCheck = await keeperMatches(data.phrase);
        if (!keeperCheck.ok) {
          return {
            ok: false,
            error: keeperCheck.error ?? "Not the keeper.",
            retryAfterMs: keeperCheck.retryAfterMs,
          };
        }
        // This is the one place the phrase is needed. Everything after it runs
        // on the session token.
        const session = await mintKeeperSession(await getSql());
        return { ok: true, token: session.token, expiresAt: session.expiresAt };
      } catch (err) {
        console.error("[keeper]", err);
        return { ok: false, error: "Not the keeper." };
      }
    },
  );

/** Give up a session token. Locking the door should not leave it usable. */
export const closeKeeperDoor = createServerFn({ method: "POST" })
  .validator(z.object({ keeperToken: z.string().min(16).max(400) }))
  .handler(async ({ data }): Promise<{ ok: true }> => {
    try {
      await endKeeperSession(await getSql(), data.keeperToken.trim());
    } catch {
      /* the token expires on its own soon enough */
    }
    return { ok: true };
  });

/**
 * Replace the keeper phrase.
 *
 * Takes the current phrase, never a session token: a token lifted off a machine
 * must not be enough to lock the real keeper out of their own spring. Every
 * other session is dropped afterwards, so a stolen token dies with the
 * rotation, and the caller gets a fresh one.
 */
export const rotateKeeper = createServerFn({ method: "POST" })
  .validator(
    z.object({
      keeperPhrase: z.string().min(1).max(80),
      nextPhrase: z.string().min(1).max(80),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<
      { ok: true; token: string; expiresAt: string } | { ok: false; error: string }
    > => {
      const keeperCheck = await keeperMatches(data.keeperPhrase);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      if (data.nextPhrase.trim() === data.keeperPhrase.trim()) {
        return { ok: false, error: "Pick a new phrase." };
      }
      if (!isStrongKeeperPhrase(data.nextPhrase)) {
        return {
          ok: false,
          error: "Use at least six ordinary words. Four is not enough.",
        };
      }
      const sql = await getSql();
      await storeKeeperScrypt(sql, data.nextPhrase);
      await sql`delete from faucet_keeper_sessions`;
      const session = await mintKeeperSession(sql);
      return { ok: true, token: session.token, expiresAt: session.expiresAt };
    },
  );

export const setMaintenance = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      on: z.boolean(),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<{ ok: true; maintenance: boolean } | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const sql = await getSql();
      await ensureSchemaOnce(sql);
      const today = utcDateString();
      const row = (
        await sql<{
          streak_freeze_from: string | null;
          streak_freeze_until: string | null;
          streak_freeze_log: unknown;
        }>`
        select streak_freeze_from, streak_freeze_until, streak_freeze_log
        from faucet_pool where id = 1
      `
      )[0];
      let log = asFreezeLog(row?.streak_freeze_log);
      if (data.on) {
        const open = Boolean(row?.streak_freeze_from) && !row?.streak_freeze_until;
        if (!open && row?.streak_freeze_from && row.streak_freeze_until) {
          log = pushFreezeRange(
            log,
            row.streak_freeze_from,
            row.streak_freeze_until,
          );
        }
        const from = open ? row?.streak_freeze_from : today;
        const logJson = JSON.stringify(log);
        await sql`
          update faucet_pool
          set
            maintenance = true,
            streak_freeze_from = ${from ?? today},
            streak_freeze_until = null,
            streak_freeze_log = ${logJson}::jsonb
          where id = 1
        `;
        bustReadCache();
        return { ok: true, maintenance: true };
      }
      const from = row?.streak_freeze_from ?? today;
      const until = from < today ? utcYesterday() : from;
      log = pushFreezeRange(log, from, until);
      const logJson = JSON.stringify(log);
      await sql`
        update faucet_pool
        set
          maintenance = false,
          streak_freeze_from = ${from},
          streak_freeze_until = ${until},
          streak_freeze_log = ${logJson}::jsonb
        where id = 1
      `;
      bustReadCache();
      return { ok: true, maintenance: false };
    },
  );

/**
 * Forgive one line: pours before now stop counting toward the farm cap, so a
 * recycled carrier-NAT address can open names again. Identified by the six-
 * character tag the watch shows, resolved to a full hash here — the hash
 * itself never leaves the server. An ambiguous tag forgives nothing.
 */
export const forgiveFarmLine = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      tag: z
        .string()
        .trim()
        .min(4)
        .max(64)
        .regex(/^[0-9a-fA-F]+$/, "A tag is hex."),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<{ ok: true; forgivenAt: string } | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const sql = await getSql();
          const tag = data.tag.toLowerCase();
      const matches = await sql<{ ip_hash: string }>`
        select distinct ip_hash
        from faucet_claims
        where paid = true
          and coalesce(ip_hash, '') <> ''
          and ip_hash like ${tag + "%"}
        limit 2
      `;
      if (matches.length === 0) {
        return { ok: false, error: "No line with that tag." };
      }
      if (matches.length > 1) {
        return {
          ok: false,
          error: "That tag matches more than one line. Nothing forgiven.",
        };
      }
      const ipHash = matches[0]!.ip_hash;
      const row = (
        await sql<{ forgiven_at: Date | string }>`
          insert into faucet_farm_forgiven (ip_hash, forgiven_at)
          values (${ipHash}, now())
          on conflict (ip_hash) do update set forgiven_at = now()
          returning forgiven_at
        `
      )[0];
      const forgivenAt = row?.forgiven_at;
      return {
        ok: true,
        forgivenAt:
          forgivenAt instanceof Date
            ? forgivenAt.toISOString()
            : new Date(forgivenAt ?? Date.now()).toISOString(),
      };
    },
  );

/**
 * Close a wallet domain, subdomains and old names included, for one of the
 * lengths in HOST_BAN_HOURS. Banning it again starts the time over. It ends by
 * itself.
 */
export const banWalletHost = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      host: z.string().trim().min(4).max(200),
      hours: z.literal(HOST_BAN_HOURS),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<
      { ok: true; host: string; until: string } | { ok: false; error: string }
    > => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const host = banDomain(data.host);
      if (!host) return { ok: false, error: "That is not a wallet domain." };
      const sql = await getSql();
      await ensureSchemaOnce(sql);
      const until = new Date(Date.now() + data.hours * 3_600_000);
      await sql`
        insert into faucet_host_bans (host, banned_at, until)
        values (${host}, now(), ${until})
        on conflict (host) do update set banned_at = now(), until = excluded.until
      `;
      return { ok: true, host, until: until.toISOString() };
    },
  );

/** Open a banned wallet domain again before its days are up. */
export const liftWalletHost = createServerFn({ method: "POST" })
  .validator(
    z.object({ ...KEEPER_CREDENTIAL, host: z.string().trim().min(4).max(200) }),
  )
  .handler(
    async ({
      data,
    }): Promise<{ ok: true; host: string } | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const host = data.host.toLowerCase();
      const sql = await getSql();
      await ensureSchemaOnce(sql);
      await sql`delete from faucet_host_bans where host = ${host}`;
      return { ok: true, host };
    },
  );

/** What the keeper sees about one drinker before and after a streak restore. */
export type StreakRestoreView = {
  ok: true;
  mask: string;
  username: string | null;
  /** The streak the board shows right now. 0 when it has broken. */
  liveStreak: number;
  /** The number still stored on the row. After a break this is the run that broke. */
  storedStreak: number;
  /** Longest run of paid days in a row on record. A hint, not a rule. */
  bestRun: number;
  lastPaidDay: string | null;
  drinks: number;
};

type StreakRestoreRow = {
  destination_hash: string;
  destination_mask: string;
  username: string | null;
  current_streak: number;
  last_drink_utc: string | null;
  grace_token: boolean | null;
  drink_count: number;
  last_paid_at: Date | string | null;
  last_real_paid_at: Date | string | null;
};

/**
 * Find one drinker for a keeper streak restore, by Lightning address or board
 * nickname. The address is hashed exactly as a pour hashes it, so the keeper
 * never needs to see or handle a hash.
 */
async function findRestoreRow(
  sql: Sql,
  who: string,
): Promise<{ ok: true; row: StreakRestoreRow } | { ok: false; error: string }> {
  const target = streakRestoreTarget(who);
  if (!target) {
    return {
      ok: false,
      error: "Paste their Lightning address (name@wallet.com) or their nickname.",
    };
  }
  // Matched by address hash or by nickname, never both: a nickname search must
  // not be able to reach a row through some other column.
  let rows: StreakRestoreRow[];
  if (target.kind === "address") {
    const lightning = await import("@/lib/lightning.server");
    const destHash = await lightning.sha256Hex(`dest:${target.norm}`);
    rows = await sql<StreakRestoreRow>`
      select destination_hash, destination_mask, username, current_streak, last_drink_utc,
             grace_token, drink_count,
             greatest(
               (select max(c.created_at) from faucet_claims c
                 where c.paid = true and c.destination_hash = faucet_drinkers.destination_hash),
               faucet_drinkers.streak_restored_at) as last_paid_at,
             (select max(c.created_at) from faucet_claims c
               where c.paid = true and c.destination_hash = faucet_drinkers.destination_hash)
               as last_real_paid_at
      from faucet_drinkers
      where destination_hash = ${destHash}
      limit 1
    `;
  } else {
    rows = await sql<StreakRestoreRow>`
      select destination_hash, destination_mask, username, current_streak, last_drink_utc,
             grace_token, drink_count,
             greatest(
               (select max(c.created_at) from faucet_claims c
                 where c.paid = true and c.destination_hash = faucet_drinkers.destination_hash),
               faucet_drinkers.streak_restored_at) as last_paid_at,
             (select max(c.created_at) from faucet_claims c
               where c.paid = true and c.destination_hash = faucet_drinkers.destination_hash)
               as last_real_paid_at
      from faucet_drinkers
      where username = ${target.name}
      limit 1
    `;
  }
  const row = rows[0];
  if (!row) {
    return {
      ok: false,
      error:
        target.kind === "address"
          ? "No drinker with that address. Check the spelling, or try their nickname."
          : "No drinker with that nickname.",
    };
  }
  return { ok: true, row };
}

async function viewRestoreRow(
  sql: Sql,
  row: StreakRestoreRow,
): Promise<StreakRestoreView> {
  const { freeze } = await loadFreeze(sql);
  const hasGrace = Boolean(row.grace_token);
  const anchor = trustedLastDrink(
    row.last_drink_utc,
    paidUtc(row.last_paid_at),
    freeze,
    hasGrace,
  );
  const days = await sql<{ day: string }>`
    select distinct to_char(created_at at time zone 'UTC', 'YYYY-MM-DD') as day
    from faucet_claims
    where paid = true and destination_hash = ${row.destination_hash}
  `;
  return {
    ok: true,
    mask: row.destination_mask,
    username: row.username?.trim() || null,
    liveStreak: liveStreak(
      Number(row.current_streak),
      anchor,
      new Date(),
      freeze,
      hasGrace,
    ),
    storedStreak: Number(row.current_streak),
    bestRun: longestPaidRun(days.map((d) => String(d.day))),
    lastPaidDay: paidUtc(row.last_real_paid_at),
    drinks: Number(row.drink_count),
  };
}

/** Look a drinker up for a streak restore. Changes nothing. Keeper only. */
export const findStreakDrinker = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      who: z.string().trim().min(3).max(200),
    }),
  )
  .handler(
    async ({ data }): Promise<StreakRestoreView | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const sql = await getSql();
      await ensureSchemaOnce(sql);
      const found = await findRestoreRow(sql, data.who);
      if (!found.ok) return found;
      return viewRestoreRow(sql, found.row);
    },
  );

/**
 * Hand a drinker their streak back. Keeper only.
 *
 * Sets the run to `streak` the way a held streak is set: it shows on the board
 * at once, a pour today carries it on, and they have until the end of tomorrow
 * (UTC). streak_restored_at is read next to their last paid pour everywhere a
 * streak is checked, which is what keeps the "a dead streak stays dead" check
 * from undoing this on the next drink. See streakRestoreDays. Totals, pours and badges are left alone: Winter Lights and the Haunting
 * still count real paid days only.
 */
export const restoreStreak = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      who: z.string().trim().min(3).max(200),
      streak: z.number().int().min(1).max(STREAK_RESTORE_MAX),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<
      (StreakRestoreView & { before: number }) | { ok: false; error: string }
    > => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const sql = await getSql();
      await ensureSchemaOnce(sql);
      const found = await findRestoreRow(sql, data.who);
      if (!found.ok) return found;
      const before = await viewRestoreRow(sql, found.row);
      const restore = streakRestoreDays(paidUtc(found.row.last_real_paid_at));
      const restoredAt = new Date(`${restore.restoredAt}T12:00:00.000Z`);
      const updated = await sql<StreakRestoreRow>`
        update faucet_drinkers
        set
          current_streak = ${data.streak},
          last_drink_utc = ${restore.lastDrink},
          streak_restored_at = ${restoredAt},
          updated_at = now()
        where destination_hash = ${found.row.destination_hash}
        returning destination_hash, destination_mask, username, current_streak,
                  last_drink_utc, grace_token, drink_count,
                  greatest(
                    (select max(c.created_at) from faucet_claims c
                      where c.paid = true
                        and c.destination_hash = faucet_drinkers.destination_hash),
                    faucet_drinkers.streak_restored_at) as last_paid_at,
                  (select max(c.created_at) from faucet_claims c
                    where c.paid = true
                      and c.destination_hash = faucet_drinkers.destination_hash)
                    as last_real_paid_at
      `;
      const row = updated[0];
      if (!row) return { ok: false, error: "That drinker could not be updated." };
      console.info(
        `[keeper] streak restored for ${row.destination_mask}: ${before.liveStreak} -> ${data.streak}`,
      );
      const after = await viewRestoreRow(sql, row);
      bustReadCache();
      return { ...after, before: before.liveStreak };
    },
  );

export const listFillBlocks = createServerFn({ method: "POST" })
  .validator(z.object({ ...KEEPER_CREDENTIAL }))
  .handler(
    async ({
      data,
    }): Promise<{ ok: true; addresses: string[] } | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const sql = await getSql();
          const rows = await sql<{ address_norm: string }>`
        select address_norm from faucet_fill_blocks
        order by created_at desc
        limit 200
      `;
      return { ok: true, addresses: rows.map((row) => row.address_norm) };
    },
  );

export const blockFillAddress = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      address: z.string().trim().min(5).max(200),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const address = normFillAddress(data.address);
      if (!address) {
        return { ok: false, error: "Use a Lightning address like you@wallet.com." };
      }
      const sql = await getSql();
          const count = (
        await sql<{ n: number }>`
          select count(*)::int as n from faucet_fill_blocks
        `
      )[0];
      if (Number(count?.n ?? 0) >= 200) {
        return { ok: false, error: "The list is full. Remove one first." };
      }
      const lightning = await import("@/lib/lightning.server");
      const addressHash = await lightning.sha256Hex(`tip-dest:${address}`);
      await sql`
        insert into faucet_fill_blocks (address_norm, address_hash)
        values (${address}, ${addressHash})
        on conflict (address_norm) do nothing
      `;
      return { ok: true };
    },
  );

export const unblockFillAddress = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      address: z.string().trim().min(5).max(200),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const address = normFillAddress(data.address);
      if (!address) return { ok: false, error: "Use a Lightning address like you@wallet.com." };
      const sql = await getSql();
          await sql`
        delete from faucet_fill_blocks where address_norm = ${address}
      `;
      return { ok: true };
    },
  );

export const hideBasinDonor = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      mask: z.string().min(3).max(80),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const sql = await getSql();
          await sql`
        update faucet_donors
        set listed = false
        where destination_mask = ${data.mask}
      `;
      await sql`
        update faucet_deposits
        set listed = false
        where dest_mask = ${data.mask} and is_public = true
      `;
      bustReadCache();
      return { ok: true };
    },
  );

async function todayPaidSats(
  sql: Sql,
  dayStart = utcDayStart(),
): Promise<{ count: number; ordinary: number; all: number; jackpots: number; jackpotSats: number }> {
  const row = (
    await sql<{ n: number; ordinary: number; all: number; jackpots: number; jackpot: number }>`
      select
        count(*)::int as n,
        coalesce(sum(amount_sats) filter (where pour_tier is distinct from 'jackpot'), 0)::int as ordinary,
        coalesce(sum(amount_sats), 0)::int as all,
        count(*) filter (where pour_tier = 'jackpot')::int as jackpots,
        coalesce(sum(amount_sats) filter (where pour_tier = 'jackpot'), 0)::int as jackpot
      from faucet_claims
      where paid = true and created_at >= ${dayStart}
    `
  )[0];
  return {
    count: Number(row?.n ?? 0),
    ordinary: Number(row?.ordinary ?? 0),
    all: Number(row?.all ?? 0),
    jackpots: Number(row?.jackpots ?? 0),
    jackpotSats: Number(row?.jackpot ?? 0),
  };
}

/**
 * Today's paid ordinary pours, oldest first. The release basin is replayed from
 * these rather than stored, so it can never drift from the claims table.
 * Bounded by MAX_CLAIMS_PER_DAY, so at most a few hundred small rows.
 */
async function todayOrdinaryPours(
  sql: Sql,
  dayStart = utcDayStart(),
): Promise<PourMark[]> {
  const rows = await sql<{ at: Date | string; amount_sats: number }>`
    select created_at as at, amount_sats
    from faucet_claims
    where paid = true
      and created_at >= ${dayStart}
      and pour_tier is distinct from 'jackpot'
    order by created_at asc
  `;
  return rows.map((r) => ({
    at: r.at instanceof Date ? r.at.getTime() : new Date(r.at).getTime(),
    amount: Number(r.amount_sats ?? 0),
  }));
}

async function todayPourProgress(
  sql: Sql,
  balanceSats: number,
): Promise<{
  daySpentSats: number;
  dayBudgetSats: number;
  dayCapOff: boolean;
  dayJackpotClaimed: boolean;
  dayJackpotSats: number;
}> {
  const paid = await todayPaidSats(sql);
  const claimed = paid.jackpots > 0;
  const balance = Math.max(0, balanceSats);
  return {
    daySpentSats: paid.ordinary,
    dayBudgetSats: dailyPourBudget(balance + paid.all),
    dayCapOff: !dailyCapApplies(balance),
    dayJackpotClaimed: claimed,
    dayJackpotSats: claimed ? paid.jackpotSats : jackpotSatsForPot(balance),
  };
}

export const getWalletStatus = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      refresh: z.boolean().optional(),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<WalletStatus | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const lightning = await import("@/lib/lightning.server");
      const wallet = await lightning.loadWallet();
      const sql = await getSql();
      const poolBalance = Number(
        (
          await sql<{ balance_sats: number }>`
            select balance_sats from faucet_pool where id = 1
          `
        )[0]?.balance_sats ?? wallet?.budgetSats ?? 0,
      );
      const day = await todayPourProgress(sql, poolBalance);
      if (!wallet) {
        return {
          ok: true,
          connected: false,
          kind: null,
          walletSats: 0,
          budgetSats: 0,
          feeSats: await readFeeSats(sql),
          ...day,
        };
      }
      let walletSats = wallet.walletSats;
      let budgetSats = wallet.budgetSats;
      if (data.refresh) {
        try {
          walletSats = await lightning.probeWallet(wallet.blob);
          await lightning.setWalletSats(walletSats);
          if (walletSats < budgetSats) {
            await (
              await getSql()
            )`
            update faucet_pool
            set balance_sats = ${walletSats}
            where id = 1 and balance_sats > ${walletSats}
          `;
            budgetSats = Math.min(budgetSats, walletSats);
            bustReadCache();
          }
        } catch (err) {
          return { ok: false, error: publicWalletError(err, "Wallet did not answer.") };
        }
      }
      await syncSpringFromPool(await getSql());
      return {
        ok: true,
        connected: true,
        kind: wallet.kind,
        walletSats,
        budgetSats,
        feeSats: await readFeeSats(sql),
        ...day,
      };
    },
  );

export const connectWallet = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      kind: z.enum(["nwc", "lnbits"]),
      nwcUrl: z.string().max(2000).optional(),
      lnbitsUrl: z.string().max(300).optional(),
      lnbitsKey: z.string().max(200).optional(),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<WalletStatus | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const lightning = await import("@/lib/lightning.server");
      try {
        const existing = await lightning.loadWallet();
        const blob =
          data.kind === "nwc"
            ? lightning.buildNwcBlob(data.nwcUrl ?? "")
            : lightning.buildLnbitsBlob(data.lnbitsUrl ?? "", data.lnbitsKey ?? "");
        const walletSats = await lightning.probeWallet(blob);
        await lightning.saveWallet(blob, walletSats, !existing);
        bustReadCache();
        const sql = await getSql();
        await syncSpringFromPool(sql);
        const budgetSats = existing ? existing.budgetSats : 0;
        const day = await todayPourProgress(sql, budgetSats);
        return {
          ok: true,
          connected: true,
          kind: blob.kind,
          walletSats,
          budgetSats,
          feeSats: await readFeeSats(sql),
          ...day,
        };
      } catch (err) {
        return {
          ok: false,
          error: publicWalletError(err, "Could not connect that wallet."),
        };
      }
    },
  );

export const disconnectWallet = createServerFn({ method: "POST" })
  .validator(z.object({ ...KEEPER_CREDENTIAL }))
  .handler(
    async ({
      data,
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      await (await import("@/lib/lightning.server")).clearWallet();
      bustReadCache();
      return { ok: true };
    },
  );

export const createDeposit = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      amountSats: z.number().int().min(MIN_FUND_SATS).max(MAX_FUND_SATS),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<
      { ok: true; deposit: DepositInvoice } | { ok: false; error: string }
    > => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const lightning = await import("@/lib/lightning.server");
      const wallet = await lightning.loadWallet();
      if (!wallet) {
        return { ok: false, error: "Connect a Lightning wallet first." };
      }
      try {
        const invoice = await lightning.makeDepositInvoice(
          wallet.blob,
          data.amountSats,
        );
        const qrDataUrl = await lightning.invoiceQrDataUrl(invoice.bolt11);
        await (
          await getSql()
        )`
          insert into faucet_deposits (checking_id, amount_sats, bolt11)
          values (${invoice.checkingId}, ${data.amountSats}, ${invoice.bolt11})
        `;
        return {
          ok: true,
          deposit: {
            checkingId: invoice.checkingId,
            bolt11: invoice.bolt11,
            qrDataUrl,
            amountSats: data.amountSats,
            paid: false,
          },
        };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Could not create an invoice.",
        };
      }
    },
  );

export const checkDeposit = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      checkingId: z.string().min(8).max(300),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<
      | { ok: true; paid: false }
      | { ok: true; paid: true; amount: number; balance: number }
      | { ok: false; error: string }
    > => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const lightning = await import("@/lib/lightning.server");
      const wallet = await lightning.loadWallet();
      if (!wallet) {
        return { ok: false, error: "Connect a Lightning wallet first." };
      }
      const sql = await getSql();
      const row = (
        await sql<{ amount_sats: number; paid: boolean }>`
        select amount_sats, paid from faucet_deposits where checking_id = ${data.checkingId}
      `
      )[0];
      if (!row) return { ok: false, error: "Invoice not found." };
      if (row.paid) {
        return {
          ok: true,
          paid: true,
          amount: Number(row.amount_sats),
          balance: wallet.budgetSats,
        };
      }
      let paid = false;
      let paidAmount = Number(row.amount_sats);
      try {
        const lookup = await lightning.lookupDepositPaid(
          wallet.blob,
          data.checkingId,
        );
        paid = lookup.paid;
        if (lookup.amountSats > 0) paidAmount = lookup.amountSats;
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Could not check the invoice.",
        };
      }
      if (!paid) return { ok: true, paid: false };
      if (
        !(
          await sql`
        update faucet_deposits
        set paid = true, paid_at = now()
        where checking_id = ${data.checkingId} and paid = false
        returning amount_sats
      `
        )[0]
      ) {
        return {
          ok: true,
          paid: true,
          amount: paidAmount,
          balance: wallet.budgetSats,
        };
      }
      const credit = Math.min(paidAmount, MAX_FUND_SATS);
      const updated = await sql<{ balance_sats: number }>`
        update faucet_pool
        set
          balance_sats = least(${MAX_POOL_SATS}, balance_sats + ${credit}),
          total_funded_sats = total_funded_sats + ${credit},
          fund_count = fund_count + 1,
          wallet_sats = wallet_sats + ${credit}
        where id = 1
        returning balance_sats
      `;
      await sql`insert into faucet_funds (amount_sats) values (${credit})`;
      await syncSpringFromPool(sql);
      bustReadCache();
      return {
        ok: true,
        paid: true,
        amount: credit,
        balance: Number(updated[0]?.balance_sats ?? wallet.budgetSats + credit),
      };
    },
  );

export const createPublicTip = createServerFn({ method: "POST" })
  .validator(
    z.object({
      amountSats: z.number().int().min(MIN_TIP_SATS).max(MAX_TIP_SATS),
      destination: z.string().trim().min(5).max(200),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<
      | { ok: true; deposit: DepositInvoice }
      | { ok: false; error: string; retryAfterMs?: number }
    > => {
      if (!isClaimableLightning(data.destination)) {
        return {
          ok: false,
          error: "Use a Lightning address like you@wallet.com.",
        };
      }
      const lightning = await import("@/lib/lightning.server");
      await ensureSchemaOnce(await getSql());
      const wallet = await lightning.loadWallet();
      if (!wallet) {
        return { ok: false, error: "The spring is sealed. Tips are closed for now." };
      }
      const sql = await getSql();
          const { maintenance } = await loadFreeze(sql);
      if (maintenance) {
        return {
          ok: false,
          error:
            "The spring is under maintenance. Streaks are frozen. Come back soon.",
        };
      }
      const destNorm = data.destination.trim().toLowerCase();
      const destHash = await lightning.sha256Hex(`tip-dest:${destNorm}`);
      if (await isFillHashBlocked(sql, destHash)) {
        return { ok: false, error: FILL_BLOCKED };
      }
      const destMask = maskDestination(data.destination, "lightning");
      const ip = await clientIp();
      const ipHash = await lightning.sha256Hex(`tip-ip:${ip}`);
      const lastDest = (
        await sql<{ created_at: Date | string }>`
        select created_at from faucet_deposits
        where is_public = true and paid = true and dest_hash = ${destHash}
        order by created_at desc limit 1
      `
      )[0]?.created_at;
      if (lastDest) {
        const elapsed = Date.now() - new Date(lastDest).getTime();
        if (elapsed < TIP_COOLDOWN_MS) {
          return {
            ok: false,
            error: "One fill per Lightning address per day.",
            retryAfterMs: TIP_COOLDOWN_MS - elapsed,
          };
        }
      }
      const lastIp = (
        await sql<{ created_at: Date | string }>`
        select created_at from faucet_deposits
        where is_public = true and paid = true and ip_hash = ${ipHash}
        order by created_at desc limit 1
      `
      )[0]?.created_at;
      if (lastIp) {
        const elapsed = Date.now() - new Date(lastIp).getTime();
        if (elapsed < TIP_COOLDOWN_MS) {
          return {
            ok: false,
            error: "One fill per day from this connection. Thank you.",
            retryAfterMs: TIP_COOLDOWN_MS - elapsed,
          };
        }
      }
      const hourly = await sql<{ n: number }>`
        select count(*)::int as n from faucet_deposits
        where is_public = true and ip_hash = ${ipHash}
          and created_at > now() - interval '1 hour'
      `;
      if (Number(hourly[0]?.n ?? 0) >= 6) {
        return { ok: false, error: "Slow down a moment, then try again." };
      }
      // Every tip invoice is minted on the keeper's own wallet, so an
      // unauthenticated caller can drive load straight at the NWC relay or the
      // LNbits instance. The per-connection cap above is the usual brake, but
      // it is keyed on an IP hash and so lifts with rotated addresses: this is
      // the bound that does not. Unpaid invoices only — a spring being filled
      // for real is never the problem.
      const minting = await sql<{ n: number }>`
        select count(*)::int as n from faucet_deposits
        where is_public = true and paid = false
          and created_at > now() - interval '10 minutes'
      `;
      if (Number(minting[0]?.n ?? 0) >= PUBLIC_TIP_MINT_CEILING) {
        return {
          ok: false,
          error: "The spring is handing out too many fill invoices at once. Try again shortly.",
          retryAfterMs: 60_000,
        };
      }
      try {
        const invoice = await lightning.makeDepositInvoice(
          wallet.blob,
          data.amountSats,
        );
        const qrDataUrl = await lightning.invoiceQrDataUrl(invoice.bolt11);
        await sql`
          insert into faucet_deposits (checking_id, amount_sats, bolt11, ip_hash, dest_hash, dest_mask, is_public)
          values (${invoice.checkingId}, ${data.amountSats}, ${invoice.bolt11}, ${ipHash}, ${destHash}, ${destMask}, ${true})
        `;
        return {
          ok: true,
          deposit: {
            checkingId: invoice.checkingId,
            bolt11: invoice.bolt11,
            qrDataUrl,
            amountSats: data.amountSats,
            paid: false,
          },
        };
      } catch (err) {
        return {
          ok: false,
          error: publicWalletError(err, "Could not create a tip invoice."),
        };
      }
    },
  );

export const checkPublicTip = createServerFn({ method: "POST" })
  .validator(z.object({ checkingId: z.string().min(8).max(300) }))
  .handler(
    async ({
      data,
    }): Promise<
      | { ok: true; paid: false }
      | { ok: true; paid: true; amount: number; balance: number }
      | { ok: false; error: string }
    > => {
      const lightning = await import("@/lib/lightning.server");
      const wallet = await lightning.loadWallet();
      if (!wallet) return { ok: false, error: "The spring is sealed." };
      const sql = await getSql();
          const row = (
        await sql<{
          amount_sats: number;
          paid: boolean;
          is_public: boolean;
          dest_hash: string | null;
          dest_mask: string | null;
        }>`
        select amount_sats, paid, is_public, dest_hash, dest_mask
        from faucet_deposits where checking_id = ${data.checkingId}
      `
      )[0];
      if (!row || !row.is_public) return { ok: false, error: "Invoice not found." };
      if (row.paid) {
        await syncDonorsFromFills(sql);
        return {
          ok: true,
          paid: true,
          amount: Number(row.amount_sats),
          balance: wallet.budgetSats,
        };
      }
      let paid = false;
      let paidAmount = Number(row.amount_sats);
      try {
        const lookup = await lightning.lookupDepositPaid(
          wallet.blob,
          data.checkingId,
        );
        paid = lookup.paid;
        if (lookup.amountSats > 0) paidAmount = lookup.amountSats;
      } catch (err) {
        return {
          ok: false,
          error: publicWalletError(err, "Could not check the invoice."),
        };
      }
      if (!paid) return { ok: true, paid: false };
      if (await refuseBlockedFill(sql, data.checkingId, row.dest_hash)) {
        return { ok: false, error: FILL_BLOCKED };
      }
      const credit = await creditPublicTip(sql, data.checkingId, paidAmount);
      await syncDonorsFromFills(sql);
      if (credit == null) {
        return {
          ok: true,
          paid: true,
          amount: paidAmount,
          balance: wallet.budgetSats,
        };
      }
      const balance = Number(
        (
          await sql<{ balance_sats: number }>`
            select balance_sats from faucet_pool where id = 1
          `
        )[0]?.balance_sats ?? wallet.budgetSats + credit,
      );
      return {
        ok: true,
        paid: true,
        amount: credit,
        balance,
      };
    },
  );

export const commitFromWallet = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      amountSats: z.number().int().min(MIN_FUND_SATS).max(MAX_FUND_SATS),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<
      { ok: true; amount: number; balance: number } | { ok: false; error: string }
    > => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const lightning = await import("@/lib/lightning.server");
      const wallet = await lightning.loadWallet();
      if (!wallet) {
        return { ok: false, error: "Connect a Lightning wallet first." };
      }
      let live: number;
      try {
        live = await lightning.probeWallet(wallet.blob);
        await lightning.setWalletSats(live);
      } catch (err) {
        return { ok: false, error: publicWalletError(err, "Wallet did not answer.") };
      }
      const room = Math.max(0, live - wallet.budgetSats);
      if (room < MIN_FUND_SATS) {
        return {
          ok: false,
          error: "No extra sats in the wallet to commit. Pay a deposit invoice instead.",
        };
      }
      const amount = Math.min(data.amountSats, room, MAX_FUND_SATS);
      if (wallet.budgetSats + amount > MAX_POOL_SATS) {
        return {
          ok: false,
          error: "The spring is at capacity (0.21 BTC). Let it pour first.",
        };
      }
      const sql = await getSql();
      const updated = await sql<{ balance_sats: number }>`
      update faucet_pool
      set
        balance_sats = balance_sats + ${amount},
        total_funded_sats = total_funded_sats + ${amount},
        fund_count = fund_count + 1,
        wallet_sats = ${live}
      where id = 1
      returning balance_sats
    `;
      await sql`insert into faucet_funds (amount_sats) values (${amount})`;
      await syncSpringFromPool(sql);
      bustReadCache();
      return {
        ok: true,
        amount,
        balance: Number(updated[0]?.balance_sats ?? wallet.budgetSats + amount),
      };
    },
  );

export const setTipAddress = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...KEEPER_CREDENTIAL,
      address: z.string().max(200),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<
      { ok: true; address: string | null } | { ok: false; error: string }
    > => {
      const keeperCheck = await keeperGate(data);
      if (!keeperCheck.ok) {
        return { ok: false, error: keeperCheck.error ?? "Not the keeper." };
      }
      const trimmed = data.address.trim().toLowerCase();
      const address = trimmed.length === 0 ? null : trimmed;
      if (address && !isClaimableLightning(address)) {
        return {
          ok: false,
          error: "Use a Lightning address like you@getalby.com.",
        };
      }
      const sql = await getSql();
      await ensureSchemaOnce(sql);
      await sql`
        update faucet_pool
        set tip_ln_address = ${address}
        where id = 1
      `;
      return { ok: true, address };
    },
  );

export const getTipQr = createServerFn({ method: "GET" }).handler(
  async (): Promise<
    { ok: true; address: string; qrDataUrl: string } | { ok: false }
  > => {
    const sql = await getSql();
    await ensureSchemaOnce(sql);
    const rows = await sql<{ tip_ln_address: string | null }>`
      select tip_ln_address from faucet_pool where id = 1
    `;
    const address = rows[0]?.tip_ln_address?.trim() || "";
    if (!address || !isClaimableLightning(address)) return { ok: false };
    const lightning = await import("@/lib/lightning.server");
    const qrDataUrl = await lightning.textQrDataUrl(
      address.includes("@") ? `lightning:${address}` : address,
    );
    return { ok: true, address, qrDataUrl };
  },
);
