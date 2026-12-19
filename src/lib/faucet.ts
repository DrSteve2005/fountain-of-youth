export const MIN_CLAIM_SATS = 21;
export const MAX_POOL_SATS = 21_000_000;
export const MIN_FUND_SATS = 1_000;
export const MAX_FUND_SATS = 2_100_000;
export const MIN_TIP_SATS = 100;
export const MAX_TIP_SATS = 10_000;
export const TIP_COOLDOWN_MS = 24 * 60 * 60 * 1000;
export const COOLDOWN_MS = 60_000;
export const IP_COOLDOWN_MS = 24 * 60 * 60 * 1000;
export const DEST_COOLDOWN_MS = 24 * 60 * 60 * 1000;
export const MAX_CLAIMS_PER_DAY = 500;
/** Shared NAT / building Wi‑Fi: two drinkers a UTC day, not a wallet farm. */
export const IP_DRINKS_PER_DAY = 2;
/** Other paid addresses on one connection, inside the farm window, before a new name is turned away. */
export const FARM_ADDRESS_CAP = 2;
/**
 * How far back the sibling count looks. Fourteen days, deliberately short.
 * A longer window does stop a patient farmer, but `ip_hash` is a hash of the
 * whole address, so on carrier-grade NAT — most of Nigeria, Malaysia and
 * anywhere else mobile IPv4 is shared by thousands — every one of those
 * people is a single connection here. Widening the window closes a shared
 * carrier line to new addresses more or less for good, and the people it
 * turns away first are newcomers who have done nothing. Someone on IPv6
 * gets a near-unique hash and can rotate it anyway, so the cost of a long
 * window falls almost entirely on the audience this faucet is for.
 * `faucet_refusals` counts what the gate turns away, so this number can be
 * argued from data rather than from guesses.
 */
export const FARM_WINDOW_MS = 14 * 86_400_000;
/** Share of the day's ordinary budget kept for first drinks. The rest stays for names that already drank. */
export const FRESH_DAY_SHARE = 1 / 3;

export function freshDayBudget(dayBudget: number): number {
  return Math.max(MIN_CLAIM_SATS, Math.floor(dayBudget * FRESH_DAY_SHARE));
}

/** A new name on a busy connection solves a heavier puzzle. A name that already drank does not. */
export function farmPuzzleBits(base: number, siblings: number, fresh: boolean): number {
  if (!fresh || siblings <= 0) return base;
  if (siblings === 1) return base + 1;
  if (siblings === 2) return base + 2;
  return Math.min(base + 3, 22);
}
export const CLAIM_TOKEN_KEY = "fountain-claim-token";
export const USERNAME_KEY = "fountain-board-name";
/** The invite code a visitor arrived with. Kept on the device until their first pour lands. */
export const REF_KEY = "fountain-ref";
/** An invite link stays good on a device for this long. */
export const REF_TTL_MS = 30 * 86_400_000;
/**
 * The release, shown on every page that carries a version. One constant because
 * five pages were each carrying their own hardcoded string and had drifted as
 * far apart as v1.5.1 and v1.7.2.
 *
 * Not the version of the terms or the privacy notice: those carry their own,
 * paired with an effective date, and must only move when the text does.
 */
export const APP_VERSION = "1.8.1";

export const SITE_ORIGIN = "https://getfountainofyouth.net";
/**
 * Where the keeper's session token is kept for the tab. The name changed with
 * the value: this used to hold the keeper phrase itself, and a phrase left over
 * from before must not be sent where a token is expected.
 */
export const KEEPER_SESSION_KEY = "fountain-keeper-session";
/** The old key, cleared on load so no stored phrase outlives this change. */
export const KEEPER_LEGACY_SESSION_KEY = "fountain-keeper-phrase";
export const FEEDBACK_EMAIL = "fountainofyouth.feedback@gmail.com";
export const LANG_KEY = "fountain-lang";
/** One grace day after each 7-day streak milestone. Max one held. */
export const GRACE_EVERY = 7;

/** Six dictionary words. Four is too few once a hash can be guessed offline. */
export function isStrongKeeperPhrase(phrase: string): boolean {
  const words = phrase
    .trim()
    .split(/\s+/)
    .filter((w) => /[a-zA-Z]{3,}/.test(w));
  return words.length >= 6 && phrase.trim().length <= 80;
}

export const FUND_PRESETS = [10_000, 50_000, 100_000, 210_000, 1_000_000] as const;
export const TIP_PRESETS = [100, 500, 1_000, 2_100, 5_000, 10_000] as const;

export const FISH_SATS = 1_000;
export const DOLPHIN_SATS = 5_000;
export const WHALE_SATS = 10_000;
export const STREAM_SATS = 1_000;
export const FLOOD_SATS = 5_000;
/** Expected jackpot sats per pour before a streak. Odds fall as the prize grows. */
export const JACKPOT_EV_SATS = 80;
export const JACKPOT_MIN_CHANCE = 0.002;
export const JACKPOT_MAX_CHANCE = 0.05;
/**
 * A streak multiplies jackpot odds. +1% per day, up to +50% (1.5×).
 * The ceiling moves with it, so the boost is real at every pot size.
 */
export const JACKPOT_STREAK_PER_DAY = 0.01;
export const JACKPOT_STREAK_CAP = 0.5;
/** A UTC day may pay this share of the pot, then the spring rests. */
export const DAILY_POT_SLICE = 0.3;
/** Below this live pot the 30% day does not apply. The well may be emptied. */
export const SMALL_POT_FREE = 1_000;
/** Ordinary (non-jackpot) sips: +1% per streak day, capped at +25%. */
export const PAYOUT_BOOST_PER_DAY = 0.01;
export const PAYOUT_BOOST_CAP = 0.25;
/**
 * Legacy was the first 100 unique paid drinkers of the original spring. That
 * set is closed for good: with a limit of 0 nobody new earns it, and the
 * backfill in `ensureLegacySchema` awards nothing. Drinkers who already hold
 * the mark (for example restored from an export) keep it, because it is stored
 * on the drinker row. Do not raise this without changing the FAQ and Terms.
 */
export const LEGACY_LIMIT = 0;
/** One badge. The address that drinks paid pour number 500. */
export const POUR_500 = 500;
/** One public badge. The address that drinks paid pour number 1,000. */
export const POUR_1000 = 1000;
/** Ordinary sip refs are calibrated here. Jackpot is always 10% of the live pot. */
export const REFERENCE_POT_SATS = 100_000;
/** Ordinary sips grow with the square root of the pot, so a fill always fattens the drink. */
const SIP_SQRT_K = 1.15;
/** Ordinary pours stay at most this share of the jackpot, so the jackpot is always the prize. */
const SIP_JACKPOT_SHARE = 0.45;

export type DestinationKind = "lightning" | "onchain";
export type PourTier = "common" | "uncommon" | "rare" | "jackpot";
export type WalletKind = "nwc" | "lnbits";
export type AnimalTier = "shrimp" | "fish" | "dolphin" | "whale";
export type DonorTier = "drop" | "stream" | "flood";
export type GuideTier = "scout" | "guide" | "pathfinder" | "cartographer";

export type FaucetState = {
  balance: number;
  totalFunded: number;
  totalClaimed: number;
  claimCount: number;
  fundCount: number;
  recent: RecentPour[];
  walletConnected: boolean;
  walletKind: WalletKind | null;
  jackpotSats: number;
  boardSats: LeaderEntry[];
  boardStreak: LeaderEntry[];
  /** Most people brought to a first paid drink. */
  boardGuides: LeaderEntry[];
  boardDonors: DonorEntry[];
  recentFills: RecentFill[];
  tipLnAddress: string | null;
  legacyAwarded: number;
  pour500Awarded: boolean;
  pour1000Awarded: boolean;
  maintenance: boolean;
  hallowOpen: boolean;
  xmasOpen: boolean;
  /** Invites that counted during the Winter Lights event. */
  xmasReferrals: number;
};

export type RecentPour = {
  id: number;
  amount: number;
  mask: string;
  kind: DestinationKind;
  createdAt: string;
  paid: boolean;
  tier: PourTier;
  username: string | null;
};

export type LeaderEntry = {
  mask: string;
  username: string | null;
  totalSats: number;
  streak: number;
  drinks: number;
  tier: AnimalTier;
  legacy: boolean;
  legacyRank: number | null;
  pour500: boolean;
  pour1000: boolean;
  graceToken: boolean;
  hallow: boolean;
  xmas: boolean;
  /** People who took their first paid drink through this drinker's invite link. */
  referrals: number;
};

export type DonorEntry = {
  mask: string;
  totalSats: number;
  fills: number;
  tier: DonorTier;
};

export type RecentFill = {
  id: number;
  amount: number;
  mask: string;
  createdAt: string;
};

export type DrinkerPreview = {
  found: boolean;
  mask: string;
  username: string | null;
  streak: number;
  /** Best run this address ever had, the live one included. */
  longestStreak: number;
  totalSats: number;
  drinks: number;
  tier: AnimalTier;
  jackpotBoostPct: number;
  payoutBoostPct: number;
  legacy: boolean;
  pour500: boolean;
  pour1000: boolean;
  graceToken: boolean;
  hallow: boolean;
  /** Paid October days in a row, still alive. Not the lifetime streak. */
  hallowDays: number;
  xmas: boolean;
  /** Paid December days in a row inside the event, still alive. */
  xmasDays: number;
  referrals: number;
  /** Random invite code for this address. Not derived from the address. */
  refCode: string | null;
};

export type ClaimOk = {
  ok: true;
  amount: number;
  tier: PourTier;
  mask: string;
  kind: DestinationKind;
  balance: number;
  paid: true;
  streak: number;
  jackpotBoostPct: number;
  payoutBoostPct: number;
  totalSats: number;
  drinks: number;
  animalTier: AnimalTier;
  legacy: boolean;
  legacyRank: number | null;
  pour500: boolean;
  pour1000: boolean;
  username: string | null;
  graceToken: boolean;
  usedGrace: boolean;
  earnedGrace: boolean;
  hallow: boolean;
  earnedHallow: boolean;
  xmas: boolean;
  earnedXmas: boolean;
  referrals: number;
  refCode: string | null;
  /** This first drink came through an invite link and counted for the guide. */
  invited: boolean;
};

export type ClaimFail = {
  ok: false;
  error: string;
  retryAfterMs?: number;
  /**
   * The pour was handed to the wallet but never confirmed. Not a refusal: the
   * sats stay spent and the day stays used until the reconciler hears back.
   * Worth showing as a wait rather than an error.
   */
  pending?: boolean;
};

export type ClaimResult = ClaimOk | ClaimFail;

export type FundResult =
  | { ok: true; amount: number; balance: number }
  | { ok: false; error: string };

export type WalletStatus = {
  ok: true;
  connected: boolean;
  kind: WalletKind | null;
  walletSats: number;
  budgetSats: number;
  /** Paid ordinary pours since 00:00 UTC, and the 30% cap for this pot. */
  daySpentSats: number;
  dayBudgetSats: number;
  /** True when the live pot is under SMALL_POT_FREE and the 30% day is off. */
  dayCapOff: boolean;
  /** One jackpot per UTC day. Claimed fills the bar; otherwise the prize is still open. */
  dayJackpotClaimed: boolean;
  dayJackpotSats: number;
  /** Lifetime Lightning routing fees the pours have cost, in whole sats. */
  feeSats: number;
};

/** Keeper-only. A connection tag is the start of a hash, never the line itself. */
export type WatchDay = {
  day: string;
  pours: number;
  addresses: number;
  connections: number;
  fresh: number;
};

export type WatchPour = {
  mask: string;
  amount: number;
  at: string;
  drinks: number;
  fresh: boolean;
  tag: string;
  siblings: number;
};

/** One reason the gate turned a pour away, counted per UTC day. */
export type WatchRefusal = {
  reason: string;
  today: number;
  window: number;
};

export type WatchCluster = {
  tag: string;
  /** Distinct paid addresses ever seen on this connection, window or no. */
  addresses: number;
  /** Paid pours ever. */
  pours: number;
  /** Paid pours in the last fourteen days, so a dead cluster reads as dead. */
  recent: number;
  masks: string[];
  firstAt: string;
  lastAt: string;
  /** When the keeper last forgave this line, if ever. Pours before it do not count. */
  forgivenAt: string | null;
};

/** One wallet domain in the watch, with its subdomains folded in. */
export type WatchHost = {
  host: string;
  /** Paid pours since 00:00 UTC. */
  today: number;
  /** Addresses that had their first paid pour today. */
  fresh: number;
  /** Paid pours and distinct addresses over the same fourteen days. */
  pours: number;
  addresses: number;
  /** Of those addresses, the ones first paid over HOST_SETTLED_MS ago. */
  settled: number;
};

/** A wallet domain the keeper has closed, and when it opens again. */
export type WatchHostBan = {
  host: string;
  until: string;
};

export type KeeperWatch = {
  ok: true;
  pours: number;
  addresses: number;
  connections: number;
  fresh: number;
  days: WatchDay[];
  today: WatchPour[];
  clusters: WatchCluster[];
  /** Refused pours by reason: today, and over the same fourteen days. */
  refusals: WatchRefusal[];
  /** Busiest wallet domains first. Raw LNURL codes hide theirs and are left out. */
  hosts: WatchHost[];
  /** Bans still running, newest first. */
  hostBans: WatchHostBan[];
};

export type DepositInvoice = {
  checkingId: string;
  bolt11: string;
  qrDataUrl: string;
  amountSats: number;
  paid: boolean;
};

export type PublicPot = {
  balance: number;
  jackpotSats: number;
  claimCount: number;
  flowing: boolean;
  sealed: boolean;
  maintenance: boolean;
  /** Lifetime Lightning routing fees the pours have cost, in whole sats. */
  feeSats: number;
  updatedAt: string;
};

export type Lang = "en" | "es" | "ms" | "de" | "sv";

export function formatSats(n: number, locale = "en-US"): string {
  return `${Math.max(0, Math.floor(n)).toLocaleString(locale)} sats`;
}

/** One lore line the fountain speaks when a tip lands. */
export function donorLore(sats: number): string {
  if (sats >= 10_000) return "The well drinks deep. Youth returns to the stone.";
  if (sats >= 5_000) return "A flood of gold. The fountain will not forget you.";
  if (sats >= 2_100) return "You poured youth back into the source.";
  if (sats >= 1_000) return "The basin climbs. Strangers will drink because of you.";
  if (sats >= 500) return "Gold water finds the cracks in the stone.";
  if (sats >= 100) return "A drop of youth. The spring remembers.";
  return "Even a single sat is a vow to the well.";
}

export function formatBtc(sats: number): string {
  const btc = sats / 100_000_000;
  if (btc >= 1) return `${btc.toFixed(4)} BTC`;
  if (btc >= 0.01) return `${btc.toFixed(4)} BTC`;
  if (btc >= 0.0001) return `${btc.toFixed(6)} BTC`;
  return `${btc.toFixed(8)} BTC`;
}

export type PourBand = {
  tier: PourTier;
  weight: number;
  min: number;
  max: number;
};

function clampInt(n: number, lo: number, hi: number): number {
  if (hi < lo) return lo;
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

/**
 * Jackpot is 10% of the pot. Ordinary sips grow with the square root of the
 * well, so filling always fattens the drink, and stay under half the jackpot.
 * A UTC day only pays DAILY_POT_SLICE of the pot, so the well is not one rush.
 */
export function pourSchedule(potSats: number): PourBand[] {
  const pot = Math.max(0, Math.floor(potSats));
  const cap = Math.max(MIN_CLAIM_SATS, pot);
  const floor = MIN_CLAIM_SATS;
  const jackpot = clampInt(pot * 0.1, floor, cap);
  const underJackpot = Math.max(floor, jackpot - 1);
  const ordinaryTop = clampInt(
    SIP_SQRT_K * Math.sqrt(Math.max(pot, floor)),
    floor,
    Math.min(underJackpot, Math.max(floor, Math.floor(jackpot * SIP_JACKPOT_SHARE))),
  );
  const band = (loFrac: number, hiFrac: number, hi: number) => {
    const max = clampInt(ordinaryTop * hiFrac, floor, hi);
    const min = clampInt(ordinaryTop * loFrac, floor, max);
    return { min, max };
  };
  const rare = band(0.78, 1, ordinaryTop);
  const uncommon = band(0.5, 0.7, Math.max(floor, rare.min - 1));
  const common = band(0.22, 0.42, Math.max(floor, uncommon.min - 1));

  return [
    { tier: "jackpot", weight: 2, min: jackpot, max: jackpot },
    { tier: "rare", weight: 8, min: rare.min, max: rare.max },
    { tier: "uncommon", weight: 22, min: uncommon.min, max: uncommon.max },
    { tier: "common", weight: 68, min: common.min, max: common.max },
  ];
}

export function jackpotSatsForPot(potSats: number): number {
  return pourSchedule(potSats)[0]!.min;
}

/**
 * The pot as the spring can actually pour it: the faucet's own record of the
 * pot (`balance_sats`), capped at what the connected wallet holds.
 *
 * The record is kept by arithmetic — fills add, pours and routing fees take
 * away — so it cannot see sats that leave the wallet any other way: something
 * spent straight from the wallet, a drain on the wallet host, fees from before
 * they were counted. Then the record claims sats the wallet no longer has.
 * Every pour already asks the wallet before paying, so nothing is overspent,
 * but a figure built on the record alone shows a pot the spring cannot pour.
 *
 * Sats in the wallet beyond the record were never committed to the pot (the
 * keeper's own sats, a top-up not yet committed), so the record stays the
 * ceiling. The record itself is never rewritten from here: only the keeper's
 * refresh lowers it, so one wrong answer from the wallet moves this figure for
 * one reading and not for good.
 *
 * Anything that is not a finite, positive number counts as zero.
 */
export function pourableSats(recordSats: number, walletSats: number): number {
  const record = Number.isFinite(recordSats) ? Math.max(0, Math.floor(recordSats)) : 0;
  const wallet = Number.isFinite(walletSats) ? Math.max(0, Math.floor(walletSats)) : 0;
  return Math.min(record, wallet);
}

/**
 * The jackpot to advertise for a pot. Nothing at all once the pot is below one
 * minimum pour: the schedule's floor would otherwise advertise a jackpot from a
 * spring that cannot pay one.
 */
export function advertisedJackpotSats(pourable: number): number {
  return pourable >= MIN_CLAIM_SATS ? jackpotSatsForPot(pourable) : 0;
}

/**
 * The smallest sip the schedule can roll at this pot: the common band's floor.
 *
 * The day gate uses this rather than MIN_CLAIM_SATS so the release schedule and
 * the pour schedule do not fight each other. A slice holding 24 sats would
 * otherwise let a rare roll through and shrink it to 24, which pays out a
 * minimum sip, labels it common, and quietly flattens every band the pour
 * schedule draws. Better to wait the few minutes for a whole sip.
 */
export function minOrdinaryPour(potSats: number): number {
  const common = pourSchedule(potSats).find((b) => b.tier === "common");
  return Math.max(MIN_CLAIM_SATS, common?.min ?? MIN_CLAIM_SATS);
}

/**
 * What the day gate asks for before it will pour: a whole common sip, but never
 * more than the basin can ever hold. Without the second clamp a pot whose
 * smallest sip exceeded its basin would refuse every drink forever.
 */
export function dayPourFloor(potSats: number): number {
  const budget = dailyPourBudget(potSats);
  return Math.max(
    MIN_CLAIM_SATS,
    Math.min(minOrdinaryPour(potSats), releaseBurstSats(budget)),
  );
}

/**
 * A float in [0, 1) from the platform CSPRNG.
 *
 * `Math.random()` is xorshift128+ in V8: its whole internal state can be
 * recovered from a short run of outputs, after which every later value is
 * known. That is fine for an animation and wrong for deciding who gets the
 * jackpot — the pour amounts are published in the recent list, so the outputs
 * are partly observable, and a warm serverless isolate keeps one generator
 * alive across requests.
 *
 * Web Crypto rather than `node:crypto` on purpose: this module is imported by
 * client components too, so a `node:` import would break the browser bundle.
 * `globalThis.crypto` is present in Node 19+ and in every target browser.
 */
export function secureUnitRandom(): number {
  const buf = new Uint32Array(2);
  globalThis.crypto.getRandomValues(buf);
  // 53 bits of mantissa, assembled from two draws so the result is uniform
  // across the whole double range rather than quantised to 2^-32.
  const high = buf[0]! >>> 5; // 27 bits
  const low = buf[1]! >>> 6; // 26 bits
  return (high * 67_108_864 + low) / 9_007_199_254_740_992;
}

/**
 * Pick a pour.
 *
 * `rand` exists so a test can make the draw deterministic. Leave it unset in
 * application code: the default is the CSPRNG, and passing `Math.random` here
 * puts the jackpot back on a predictable generator.
 */
export function rollPour(
  maxPayable: number,
  streak: number,
  allowJackpot = true,
  commonOnly = false,
  rand: () => number = secureUnitRandom,
): { amount: number; tier: PourTier } {
  const ceiling = Math.max(MIN_CLAIM_SATS, Math.floor(maxPayable));
  const bands = pourSchedule(ceiling);
  const jackpot = bands[0]!.min;
  const jackpotP = allowJackpot && !commonOnly ? jackpotChance(streak, ceiling) : 0;
  const others = bands.filter((t) => t.tier !== "jackpot");
  const table = commonOnly ? others.filter((t) => t.tier === "common") : others;
  const otherWeight = table.reduce((s, t) => s + t.weight, 0);
  const picked =
    rand() < jackpotP
      ? bands[0]!
      : (() => {
          let cursor = rand() * otherWeight;
          let next = table[table.length - 1]!;
          for (const tier of table) {
            cursor -= tier.weight;
            if (cursor <= 0) {
              next = tier;
              break;
            }
          }
          return next;
        })();
  if (picked.tier === "jackpot") {
    return { amount: Math.min(ceiling, jackpot), tier: "jackpot" };
  }
  const rolled =
    picked.min === picked.max
      ? picked.min
      : picked.min + Math.floor(rand() * (picked.max - picked.min + 1));
  const amount = commonOnly
    ? rolled
    : boostNormalPour(rolled, streak, Math.max(MIN_CLAIM_SATS, jackpot - 1));
  return { amount, tier: picked.tier };
}

export function asPourTier(
  value: string | null | undefined,
  amount: number,
): PourTier {
  if (
    value === "jackpot" ||
    value === "rare" ||
    value === "uncommon" ||
    value === "common"
  ) {
    return value;
  }
  return tierForAmount(amount);
}

export function tierForAmount(
  amount: number,
  potSats = REFERENCE_POT_SATS,
): PourTier {
  const bands = pourSchedule(potSats);
  if (amount >= bands[0]!.min) return "jackpot";
  if (amount >= bands[1]!.min) return "rare";
  if (amount >= bands[2]!.min) return "uncommon";
  return "common";
}

export function tierLabel(tier: PourTier): string {
  switch (tier) {
    case "jackpot":
      return "Jackpot";
    case "rare":
      return "Rare";
    case "uncommon":
      return "Uncommon";
    default:
      return "Common";
  }
}

export function animalTier(totalSats: number): AnimalTier {
  if (totalSats >= WHALE_SATS) return "whale";
  if (totalSats >= DOLPHIN_SATS) return "dolphin";
  if (totalSats >= FISH_SATS) return "fish";
  return "shrimp";
}

export function animalLabel(tier: AnimalTier): string {
  switch (tier) {
    case "whale":
      return "Whale";
    case "dolphin":
      return "Dolphin";
    case "fish":
      return "Fish";
    default:
      return "Shrimp";
  }
}

export function donorTier(totalSats: number): DonorTier {
  if (totalSats >= FLOOD_SATS) return "flood";
  if (totalSats >= STREAM_SATS) return "stream";
  return "drop";
}

export function donorLabel(tier: DonorTier): string {
  switch (tier) {
    case "flood":
      return "Flood";
    case "stream":
      return "Stream";
    default:
      return "Drop";
  }
}

/**
 * Guide badge. One level per threshold of people who took their first paid
 * drink through your invite link. Cosmetic only: it does not change the sip,
 * the jackpot odds, or any limit.
 */
export const GUIDE_LEVELS: readonly { tier: GuideTier; min: number }[] = [
  { tier: "scout", min: 1 },
  { tier: "guide", min: 3 },
  { tier: "pathfinder", min: 10 },
  { tier: "cartographer", min: 21 },
] as const;

export function guideTier(referrals: number): GuideTier | null {
  const n = Math.max(0, Math.floor(referrals));
  let tier: GuideTier | null = null;
  for (const level of GUIDE_LEVELS) {
    if (n >= level.min) tier = level.tier;
  }
  return tier;
}

/** The next level up and how many more invites it takes. Null at the top. */
export function nextGuideLevel(
  referrals: number,
): { tier: GuideTier; min: number; left: number } | null {
  const n = Math.max(0, Math.floor(referrals));
  const next = GUIDE_LEVELS.find((level) => level.min > n);
  return next ? { tier: next.tier, min: next.min, left: next.min - n } : null;
}

/** No 0/o, 1/l/i: codes get read aloud and typed from screenshots. */
const REF_CODE_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
export const REF_CODE_LENGTH = 8;
const REF_CODE_RE = new RegExp(`^[${REF_CODE_ALPHABET}]{${REF_CODE_LENGTH}}$`);

export function makeRefCode(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < REF_CODE_LENGTH; i += 1) {
    out += REF_CODE_ALPHABET[(bytes[i] ?? 0) % REF_CODE_ALPHABET.length];
  }
  return out;
}

export function parseRefCode(raw: string | null | undefined): string | null {
  const s = (raw ?? "").trim().toLowerCase();
  return REF_CODE_RE.test(s) ? s : null;
}

export function inviteUrl(code: string, origin = SITE_ORIGIN): string {
  return `${origin.replace(/\/+$/, "")}/?ref=${code}`;
}

/** Remember an invite code from the URL. The newest link wins. */
export function storeRefCode(raw: string | null | undefined, now = Date.now()): void {
  const code = parseRefCode(raw);
  if (!code) return;
  try {
    localStorage.setItem(REF_KEY, JSON.stringify({ code, at: now }));
  } catch {
    /* ignore */
  }
}

export function readRefCode(now = Date.now()): string | null {
  try {
    const raw = localStorage.getItem(REF_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { code?: unknown; at?: unknown };
    const code = parseRefCode(typeof parsed.code === "string" ? parsed.code : null);
    const at = typeof parsed.at === "number" ? parsed.at : 0;
    if (!code || now - at > REF_TTL_MS) {
      localStorage.removeItem(REF_KEY);
      return null;
    }
    return code;
  } catch {
    return null;
  }
}

export function clearRefCode(): void {
  try {
    localStorage.removeItem(REF_KEY);
  } catch {
    /* ignore */
  }
}

/** Sats the spring may pay out in one UTC day. Thirty percent of the pot. */
export function dailyPourBudget(potSats: number): number {
  const pot = Math.max(0, Math.floor(potSats));
  return Math.max(MIN_CLAIM_SATS, Math.floor(pot * DAILY_POT_SLICE));
}

/** The 30% day rests only once the live pot reaches SMALL_POT_FREE. */
export function dailyCapApplies(potSats: number): boolean {
  return Math.floor(potSats) >= SMALL_POT_FREE;
}

/** Milliseconds in a UTC day. */
export const DAY_MS = 86_400_000;

/**
 * The day's budget is not handed over at midnight. It trickles in evenly across
 * the UTC day, so nobody can take the day by being awake at the reset — which
 * is 01:00 CET and was being drained inside two hours.
 *
 * The trickle is flat rather than weighted toward any hour. Traffic is split
 * between Nigeria (UTC+1) and the United States (UTC-5..-8), and between those
 * two there is no hour of the day when nobody who matters is awake, so
 * favouring one window would only move the problem onto the other region.
 *
 * This much of the budget may stand unclaimed at any moment, so someone
 * arriving at a random minute finds a drink waiting rather than an empty slice.
 */
export const RELEASE_BURST_MS = 3 * 3_600_000;

/** A puddle smaller than this is not worth the trip, so the burst never falls under it. */
export const RELEASE_FLOOR_POURS = 5;

/**
 * The most that may stand unclaimed. Without this cap a quiet stretch would
 * pile the whole day's budget back up and the next visitor would drink it,
 * which is the behaviour this schedule exists to stop. On a small pot the floor
 * keeps the standing puddle worth arriving for; it does not raise the day's
 * total, only how much of it can sit in the basin at once.
 */
export function releaseBurstSats(dayBudget: number): number {
  return Math.max(
    RELEASE_FLOOR_POURS * MIN_CLAIM_SATS,
    Math.floor(Math.max(0, dayBudget) * (RELEASE_BURST_MS / DAY_MS)),
  );
}

/** Milliseconds elapsed since 00:00 UTC, clamped to the day. */
export function msIntoUtcDay(now = new Date()): number {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(0, Math.min(DAY_MS, now.getTime() - midnight));
}

/** One paid ordinary pour: when it happened and what it cost. */
export type PourMark = { at: number | Date; amount: number };

const millis = (at: number | Date): number =>
  typeof at === "number" ? at : at.getTime();

/**
 * How much the basin holds right now.
 *
 * This is a bucket, not a running total. It fills at the day's budget spread
 * over 24 hours, it holds at most releaseBurstSats, and every pour takes its
 * own size out of it. Anything that would overflow a full bucket is lost, and
 * that loss is the whole point: a quiet night cannot bank the night's sats for
 * whoever arrives at dawn, and a keeper refill cannot be drained in an hour.
 *
 * It is computed by replaying today's paid ordinary pours rather than stored,
 * so there is no state to migrate and no state to get out of step with the
 * claims table. Pass the pours in the order they happened.
 */
export function releaseLevel(
  dayBudget: number,
  dayStart: number | Date,
  now: number | Date,
  pours: readonly PourMark[] = [],
): number {
  const budget = Math.max(0, dayBudget);
  const capacity = releaseBurstSats(budget);
  const perMs = budget / DAY_MS;
  const start = millis(dayStart);
  const end = millis(now);
  // The basin starts the day full: the reset is not a race, there is simply a
  // couple of hours' worth already standing there.
  let level = capacity;
  let mark = start;
  for (const pour of pours) {
    const at = Math.min(Math.max(millis(pour.at), mark), end);
    level = Math.min(capacity, level + (at - mark) * perMs);
    level = Math.max(0, level - Math.max(0, pour.amount));
    mark = at;
  }
  level = Math.min(capacity, level + Math.max(0, end - mark) * perMs);
  return Math.floor(Math.max(0, level));
}

/** Sats of the day's 30% not yet poured. Infinity while the 30% day is off. */
export function dayBudgetLeft(
  balanceSats: number,
  paidAllToday: number,
  paidOrdinaryToday: number,
): number {
  if (!dailyCapApplies(balanceSats)) return Number.POSITIVE_INFINITY;
  const budget = dailyPourBudget(balanceSats + paidAllToday);
  return Math.max(0, budget - Math.max(0, paidOrdinaryToday));
}

/**
 * Ordinary (non-jackpot) sats the spring may pour right now. Infinity while the
 * 30% day is off. The jackpot does not count against this room.
 *
 * Two bounds: what is left of the day's 30%, and what is standing in the basin.
 * The first keeps the day honest, the second keeps any one hour from taking it.
 */
export function dayOrdinaryRoom(
  balanceSats: number,
  paidAllToday: number,
  paidOrdinaryToday: number,
  pours: readonly PourMark[] = [],
  dayStart: number | Date = utcDayStart(),
  now: number | Date = new Date(),
): number {
  if (!dailyCapApplies(balanceSats)) return Number.POSITIVE_INFINITY;
  const budget = dailyPourBudget(balanceSats + paidAllToday);
  const left = Math.max(0, budget - Math.max(0, paidOrdinaryToday));
  return Math.min(left, releaseLevel(budget, dayStart, now, pours));
}

/**
 * True once the whole day's 30% is gone. An empty slice is not an empty day:
 * only this one earns "come back tomorrow". Getting these two confused would
 * tell a visitor at noon that the day was over when the next sats were minutes
 * away, and would hold streaks that were never at risk.
 */
export function dayExhausted(
  balanceSats: number,
  paidAllToday: number,
  paidOrdinaryToday: number,
  floorSats = MIN_CLAIM_SATS,
): boolean {
  if (!dailyCapApplies(balanceSats)) return false;
  const budget = dailyPourBudget(balanceSats + paidAllToday);
  const need = Math.max(MIN_CLAIM_SATS, Math.floor(floorSats));
  return budget - Math.max(0, paidOrdinaryToday) < need;
}

/**
 * Milliseconds until one minimum pour has trickled in. Zero when the spring can
 * pour now, and zero when the day is spent — ask dayExhausted which it is.
 */
export function msUntilNextPour(
  balanceSats: number,
  paidAllToday: number,
  paidOrdinaryToday: number,
  pours: readonly PourMark[] = [],
  dayStart: number | Date = utcDayStart(),
  now: number | Date = new Date(),
  floorSats = MIN_CLAIM_SATS,
): number {
  const floor = Math.max(MIN_CLAIM_SATS, Math.floor(floorSats));
  const room = dayOrdinaryRoom(
    balanceSats, paidAllToday, paidOrdinaryToday, pours, dayStart, now,
  );
  if (dayHasRoom(room, floor)) return 0;
  if (dayExhausted(balanceSats, paidAllToday, paidOrdinaryToday, floor)) return 0;
  const budget = dailyPourBudget(balanceSats + paidAllToday);
  if (budget <= 0) return 0;
  // The basin is a level, so the wait is simply how long that level takes to
  // reach a whole sip. No arithmetic on how far spending has run ahead: the
  // level already accounts for every pour taken out of it.
  const level = releaseLevel(budget, dayStart, now, pours);
  const wait = Math.ceil((floor - level) / (budget / DAY_MS));
  const leftToday = DAY_MS - (millis(now) - millis(dayStart));
  return Math.max(0, Math.min(Math.max(0, leftToday), wait));
}

/** A short, honest wait: "a minute", "about 20 minutes", "about 2 hours". */
export function formatFillWait(ms: number): string {
  const minutes = Math.ceil(Math.max(0, ms) / 60_000);
  if (minutes <= 1) return "a minute";
  if (minutes < 60) return `about ${minutes} minutes`;
  const hours = Math.round(minutes / 60);
  return hours <= 1 ? "about an hour" : `about ${hours} hours`;
}

/**
 * True while one whole minimum pour fits in the room available right now. False
 * covers both a spent day and a slice that has not filled yet, so the caller
 * must ask dayExhausted before telling anyone to come back tomorrow.
 *
 * Below this the spring rests for everyone, jackpot included. If the jackpot
 * stayed open after the room ran out, every ordinary pour would be refused and
 * the only pour that could succeed would be the jackpot, so people would wait
 * for it.
 */
export function dayHasRoom(room: number, floorSats = MIN_CLAIM_SATS): boolean {
  return room >= Math.max(MIN_CLAIM_SATS, Math.floor(floorSats));
}

/**
 * Shrink an ordinary pour to what is left of the day instead of refusing it.
 * Refusing would filter out ordinary rolls and leave only the jackpot.
 */
export function fitOrdinaryPour(amount: number, room: number): number {
  return Math.max(0, Math.min(Math.floor(amount), Math.floor(room)));
}

export function jackpotBoostPct(streak: number): number {
  return Math.min(
    Math.max(0, streak) * (JACKPOT_STREAK_PER_DAY * 100),
    JACKPOT_STREAK_CAP * 100,
  );
}

/**
 * Chance of the 10% prize. Smaller on a fat well so one hit cannot empty it.
 *
 * The streak lifts the ceiling as well as the odds. Clamping the boosted
 * value back to a flat JACKPOT_MAX_CHANCE swallowed the streak entirely
 * whenever `base` already sat at the cap — every pot under ~16,000, and
 * partly up to ~24,000 — while the claim card still advertised the boost.
 * Equivalent to `min(JACKPOT_MAX_CHANCE * boost, base * boost)`, since
 * `base` is clamped to JACKPOT_MAX_CHANCE on the line above.
 * Covered by `faucet-jackpot.test.ts`.
 */
export function jackpotChance(streak: number, potSats = REFERENCE_POT_SATS): number {
  const pot = Math.max(MIN_CLAIM_SATS, Math.floor(potSats));
  const jackpot = Math.max(MIN_CLAIM_SATS, Math.floor(pot * 0.1));
  const raw = JACKPOT_EV_SATS / jackpot;
  const base = Math.min(JACKPOT_MAX_CHANCE, Math.max(JACKPOT_MIN_CHANCE, raw));
  return base * (1 + jackpotBoostPct(streak) / 100);
}

/**
 * The jackpot on a returning drinker's next pour, as the N in "1 in N".
 *
 * The next pour, not the last one: it adds a day to the run before it rolls,
 * so a live streak of 22 rolls at 23. Assumes today's jackpot is still there;
 * the caller checks that. A first drink never rolls for it at all.
 */
export function nextJackpotOneIn(liveStreakDays: number, potSats: number): number {
  return Math.round(1 / jackpotChance(Math.max(0, liveStreakDays) + 1, potSats));
}

/** Percent added to a common/uncommon/rare sip. 1 per streak day, cap 25. */
export function payoutBoostPct(streak: number): number {
  return Math.min(
    Math.max(0, streak) * (PAYOUT_BOOST_PER_DAY * 100),
    PAYOUT_BOOST_CAP * 100,
  );
}

export function boostNormalPour(
  amount: number,
  streak: number,
  ceiling: number,
): number {
  const boosted = Math.round(amount * (1 + payoutBoostPct(streak) / 100));
  return Math.max(MIN_CLAIM_SATS, Math.min(ceiling, boosted));
}

export function utcDateString(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Inclusive UTC midnight for “today” filters. Not a rolling 24h window. */
export function utcDayStart(now = new Date()): Date {
  return new Date(`${utcDateString(now)}T00:00:00.000Z`);
}

export function utcYesterday(now = new Date()): string {
  const t = new Date(now.getTime());
  t.setUTCDate(t.getUTCDate() - 1);
  return t.toISOString().slice(0, 10);
}

export type FreezeRange = {
  from: string;
  until: string | null;
};

export type StreakFreeze = {
  from: string | null;
  until: string | null;
  /** Closed windows from earlier maintenance. Needed if the well closes twice before someone drinks. */
  ranges?: FreezeRange[];
};

export function utcShift(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map((n) => Number(n));
  return new Date(Date.UTC(y ?? 0, (m ?? 1) - 1, (d ?? 1) + days))
    .toISOString()
    .slice(0, 10);
}

export function freezeRanges(freeze?: StreakFreeze | null): FreezeRange[] {
  if (!freeze) return [];
  const extra = (freeze.ranges ?? []).filter((r) => Boolean(r?.from));
  if (!freeze.from) return extra;
  const current: FreezeRange = { from: freeze.from, until: freeze.until ?? null };
  const already = extra.some(
    (r) => r.from === current.from && (r.until ?? null) === current.until,
  );
  return already ? extra : [current, ...extra];
}

/** Empty-pot days fold into the same freeze math as maintenance. */
export function withDryFreeze(
  freeze: StreakFreeze | null | undefined,
  dryFrom: string | null,
  dryLog: FreezeRange[] = [],
): StreakFreeze {
  const ranges: FreezeRange[] = [...(freeze?.ranges ?? [])];
  for (const range of dryLog) {
    if (range?.from) ranges.push({ from: range.from, until: range.until ?? null });
  }
  if (dryFrom) ranges.push({ from: dryFrom, until: null });
  return {
    from: freeze?.from ?? null,
    until: freeze?.until ?? null,
    ranges,
  };
}

export function dayInFreeze(
  day: string,
  freeze?: StreakFreeze | null,
  now = new Date(),
): boolean {
  const today = utcDateString(now);
  for (const range of freezeRanges(freeze)) {
    const end = range.until ?? today;
    if (day >= range.from && day <= end) return true;
  }
  return false;
}

/** Yesterday, skipping UTC days the spring was frozen. */
export function previousActiveDay(
  day: string,
  freeze?: StreakFreeze | null,
  now = new Date(),
): string {
  let d = utcShift(day, -1);
  for (let i = 0; i < 400 && dayInFreeze(d, freeze, now); i += 1) {
    d = utcShift(d, -1);
  }
  return d;
}

/** Count of non-frozen UTC days skipped after last drink, before today. */
export function openDaysMissed(
  lastDrinkUtc: string,
  now = new Date(),
  freeze?: StreakFreeze | null,
): number {
  const today = utcDateString(now);
  if (lastDrinkUtc >= today) return 0;
  let n = 0;
  let d = utcShift(lastDrinkUtc, 1);
  for (let i = 0; i < 400 && d < today; i += 1) {
    if (!dayInFreeze(d, freeze, now)) n += 1;
    d = utcShift(d, 1);
  }
  return n;
}

/** A real (non-frozen) UTC day was skipped after the last drink, before today. */
export function missedOpenDay(
  lastDrinkUtc: string,
  now = new Date(),
  freeze?: StreakFreeze | null,
): boolean {
  return openDaysMissed(lastDrinkUtc, now, freeze) > 0;
}

/** The Haunting is the whole of October, UTC. Three paid days in a row that month keep the mark. */
export const HALLOW_STREAK_DAYS = 3;
const HALLOW_PREFIX = "2026-10";

export function isHallowDay(day: string): boolean {
  return day.startsWith(HALLOW_PREFIX);
}

function paidRun(days: string[]): number {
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

/** Longest run of paid days inside October. September does not count. */
export function hallowPaidRun(days: string[]): number {
  return paidRun(days.filter(isHallowDay));
}

/** The live streak is three or more days and every one of those days is in October. */
export function hallowStreakEarned(streak: number, lastDay: string): boolean {
  if (streak < HALLOW_STREAK_DAYS || !isHallowDay(lastDay)) return false;
  return isHallowDay(utcShift(lastDay, -(streak - 1)));
}

/** October days in a row ending today or yesterday. A broken run is zero. */
export function hallowProgress(days: string[], today: string): number {
  const october = [...new Set(days.filter(isHallowDay))].sort();
  if (october.length === 0) return 0;
  const last = october[october.length - 1] ?? "";
  if (last !== today && utcShift(last, 1) !== today) return 0;
  let run = 1;
  for (let i = october.length - 1; i > 0; i -= 1) {
    if (utcShift(october[i - 1] ?? "", 1) === october[i]) run += 1;
    else break;
  }
  return run;
}

export function isHallowSeason(now = new Date()): boolean {
  return now.getUTCMonth() === 9;
}

/**
 * Winter Lights runs 1 to 25 December 2026, UTC. Three paid days in a row
 * inside that window earn the candle. The meter counts first-drink invites
 * in the same window and sizes the final refill, which the keeper pays by hand.
 */
export const XMAS_STREAK_DAYS = 3;
export const XMAS_FIRST_DAY = "2026-12-01";
export const XMAS_LAST_DAY = "2026-12-25";
export const XMAS_FROM = new Date("2026-12-01T00:00:00.000Z");
export const XMAS_UNTIL = new Date("2026-12-26T00:00:00.000Z");
/** Final refill: this much for sure, plus one stage per XMAS_STAGE_REFERRALS invites, up to the max. */
export const XMAS_FLOOR_SATS = 10_000;
export const XMAS_STAGE_REFERRALS = 10;
export const XMAS_STAGE_SATS = 3_000;
export const XMAS_MAX_SATS = 70_000;

export function isXmasDay(day: string): boolean {
  return day >= XMAS_FIRST_DAY && day <= XMAS_LAST_DAY;
}

/** Longest run of paid days inside the event. Days outside it do not count. */
export function xmasPaidRun(days: string[]): number {
  return paidRun(days.filter(isXmasDay));
}

/** Event days in a row ending today or yesterday. A broken run is zero. */
export function xmasProgress(days: string[], today: string): number {
  const inEvent = [...new Set(days.filter(isXmasDay))].sort();
  if (inEvent.length === 0) return 0;
  const last = inEvent[inEvent.length - 1] ?? "";
  if (last !== today && utcShift(last, 1) !== today) return 0;
  let run = 1;
  for (let i = inEvent.length - 1; i > 0; i -= 1) {
    if (utcShift(inEvent[i - 1] ?? "", 1) === inEvent[i]) run += 1;
    else break;
  }
  return run;
}

export function isXmasSeason(now = new Date()): boolean {
  return isXmasDay(utcDateString(now));
}

/** Whole UTC nights left until the event closes at 26 December 00:00 UTC. */
export function xmasNightsLeft(now = new Date()): number {
  return Math.max(0, Math.ceil((XMAS_UNTIL.getTime() - now.getTime()) / 86_400_000));
}

/** Sats in the final refill for this many invites. Never below the floor, never above the max. */
export function xmasRefillSats(referrals: number): number {
  const stages = Math.floor(Math.max(0, referrals) / XMAS_STAGE_REFERRALS);
  return Math.min(XMAS_MAX_SATS, XMAS_FLOOR_SATS + stages * XMAS_STAGE_SATS);
}

/** Invites still needed for the next stage, or null once the refill is at its max. */
export function xmasInvitesToNext(referrals: number): number | null {
  if (xmasRefillSats(referrals) >= XMAS_MAX_SATS) return null;
  const into = Math.max(0, referrals) % XMAS_STAGE_REFERRALS;
  return XMAS_STAGE_REFERRALS - into;
}

/** Whole UTC nights left until 1 November, including a partial night. */
export function hallowNightsLeft(now = new Date()): number {
  const end = Date.UTC(now.getUTCFullYear(), 10, 1);
  return Math.max(0, Math.ceil((end - now.getTime()) / 86_400_000));
}

/** The great filling is 20:00 CET on 31 October 2026. The line leaves at midnight. */
const REFILL_AT = Date.UTC(2026, 9, 31, 19, 0, 0);
const REFILL_END = Date.UTC(2026, 9, 31, 23, 0, 0);

export function refillMoment(now = new Date()): { phase: "wait" | "today" | "gone"; ms: number } {
  const t = now.getTime();
  if (t >= REFILL_END) return { phase: "gone", ms: 0 };
  if (t >= REFILL_AT) return { phase: "today", ms: 0 };
  return { phase: "wait", ms: REFILL_AT - t };
}

export function formatRefillWait(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (days > 0) {
    return `${days}d ${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m`;
  }
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

/** Live streak: 0 if a UTC calendar day was missed (freeze days do not count). */
export function liveStreak(
  stored: number,
  lastDrinkUtc: string | null,
  now = new Date(),
  freeze?: StreakFreeze | null,
  hasGrace = false,
): number {
  if (!lastDrinkUtc || stored <= 0) return 0;
  const today = utcDateString(now);
  if (lastDrinkUtc === today) return stored;
  const missed = openDaysMissed(lastDrinkUtc, now, freeze);
  if (missed === 0) return stored;
  if (missed === 1 && hasGrace) return stored;
  return 0;
}

/**
 * A dry or resting press can move last_drink_utc forward without a paid pour.
 * That only counts when the streak was still alive that morning. A dead streak
 * stays dead — pressing pour must not bring a 4-day streak back.
 */
export function trustedLastDrink(
  lastDrinkUtc: string | null,
  lastPaidUtc: string | null,
  freeze?: StreakFreeze | null,
  hasGrace = false,
): string | null {
  if (!lastPaidUtc) return lastDrinkUtc;
  if (!lastDrinkUtc || lastDrinkUtc <= lastPaidUtc) return lastPaidUtc;
  const missed = openDaysMissed(
    lastPaidUtc,
    new Date(`${lastDrinkUtc}T12:00:00.000Z`),
    freeze,
  );
  if (missed === 0 || (missed === 1 && hasGrace)) return lastDrinkUtc;
  return lastPaidUtc;
}

/**
 * Oldest last-drink date that can still be on the streak board.
 * Three open days back covers today, yesterday, and one grace miss.
 * Frozen days are skipped, so a dry spell does not hide a live streak.
 */
export function streakBoardSince(
  now = new Date(),
  freeze?: StreakFreeze | null,
): string {
  let day = utcDateString(now);
  let open = 0;
  for (let i = 0; i < 400 && open < 3; i += 1) {
    day = utcShift(day, -1);
    if (!dayInFreeze(day, freeze, now)) open += 1;
  }
  return day;
}

/**
 * Existing 7+ day drinkers get a grace token once, at upgrade.
 * Alive streaks (including one open miss that the new token would save).
 * Dead streaks (two+ open misses) do not.
 */
export function shouldBackfillGrace(
  stored: number,
  lastDrinkUtc: string | null,
  now = new Date(),
  freeze?: StreakFreeze | null,
): boolean {
  if (stored < GRACE_EVERY) return false;
  return liveStreak(stored, lastDrinkUtc, now, freeze, true) >= GRACE_EVERY;
}

/** Streak after a successful paid drink on this UTC day. */
export function nextStreak(
  stored: number,
  lastDrinkUtc: string | null,
  now = new Date(),
  freeze?: StreakFreeze | null,
): number {
  return applyStreakDrink(stored, lastDrinkUtc, false, now, freeze).streak;
}

export type StreakDrink = {
  streak: number;
  graceToken: boolean;
  usedGrace: boolean;
  earnedGrace: boolean;
};

/** Paid drink: maybe spend a grace token, maybe earn the next one at 7/14/21… */
export function applyStreakDrink(
  stored: number,
  lastDrinkUtc: string | null,
  hasGrace: boolean,
  now = new Date(),
  freeze?: StreakFreeze | null,
): StreakDrink {
  const today = utcDateString(now);
  if (lastDrinkUtc === today) {
    return {
      streak: Math.max(1, stored),
      graceToken: hasGrace,
      usedGrace: false,
      earnedGrace: false,
    };
  }
  const missed = lastDrinkUtc ? openDaysMissed(lastDrinkUtc, now, freeze) : 99;
  let streak: number;
  let token = hasGrace;
  let usedGrace = false;
  if (!lastDrinkUtc) {
    streak = 1;
  } else if (missed === 0) {
    streak = Math.max(1, stored) + 1;
  } else if (missed === 1 && token) {
    streak = Math.max(1, stored) + 1;
    token = false;
    usedGrace = true;
  } else {
    streak = 1;
    token = false;
  }
  const earnedGrace = !token && streak > 0 && streak % GRACE_EVERY === 0;
  if (earnedGrace) token = true;
  return { streak, graceToken: token, usedGrace, earnedGrace };
}

/**
 * The best run in a list of paid UTC days, replayed through the same rules a
 * live pour uses: frozen days do not break it and a grace day covers one miss.
 *
 * Only paid days are on record. A run that survived because someone pressed
 * pour on a resting day cannot be seen here, so this can come out short, never
 * long. The backfill takes the stored current streak too for that reason.
 */
export function longestStreakFromDays(
  paidDays: readonly string[],
  freeze?: StreakFreeze | null,
): number {
  let best = 0;
  let streak = 0;
  let last: string | null = null;
  let grace = false;
  for (const day of [...new Set(paidDays)].sort()) {
    const next = applyStreakDrink(
      streak,
      last,
      grace,
      new Date(`${day}T12:00:00.000Z`),
      freeze,
    );
    streak = next.streak;
    grace = next.graceToken;
    last = day;
    best = Math.max(best, streak);
  }
  return best;
}

/** Highest streak the keeper can hand back in one go. */
export const STREAK_RESTORE_MAX = 365;

/**
 * Who the keeper means when restoring a streak: a Lightning address (hashed the
 * same way a pour hashes it) or a board nickname, with or without a leading @.
 */
export type StreakRestoreTarget =
  | { kind: "address"; norm: string }
  | { kind: "name"; name: string };

export function streakRestoreTarget(raw: string): StreakRestoreTarget | null {
  const s = raw.trim();
  if (!s) return null;
  if (isClaimableLightning(s)) return { kind: "address", norm: s.toLowerCase() };
  const name = s.replace(/^@/, "").trim().toLowerCase();
  if (/^[a-z][a-z0-9_]{2,15}$/.test(name)) return { kind: "name", name };
  return null;
}

/**
 * The two days a keeper streak restore writes.
 *
 * `lastDrink` is always today, the same as a streak held on a dry day: the board
 * shows the run at once, a pour today carries it on to N + 1, and a drinker who
 * cannot make it today still has all of tomorrow (UTC).
 *
 * `restoredAt` is stored as streak_restored_at and read next to the drinker's
 * last paid pour everywhere a streak is checked, so trustedLastDrink treats it
 * like a paid day. Without it, the check that stops a dead streak coming back
 * would undo the restore on the very next drink. It is yesterday, so a pour today
 * still counts as a new day; or today, when they already have a paid pour today
 * that is part of the run being handed back.
 */
export function streakRestoreDays(
  lastPaidUtc: string | null,
  now = new Date(),
): { lastDrink: string; restoredAt: string } {
  const today = utcDateString(now);
  return {
    lastDrink: today,
    restoredAt: lastPaidUtc === today ? today : utcShift(today, -1),
  };
}

export function classifyDestination(raw: string): DestinationKind | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(s)) return "lightning";
  if (/^lnurl1[0-9a-z]+$/i.test(s)) return "lightning";
  if (/^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/.test(s)) return "onchain";
  return null;
}

export function isClaimableLightning(raw: string): boolean {
  const s = raw.trim();
  if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(s)) return true;
  if (/^lnurl1[0-9a-z]+$/i.test(s)) return true;
  return false;
}

/** A raw `lnurl1…` code, as opposed to a name@host address. */
export function isBareLnurl(raw: string): boolean {
  return /^lnurl1[0-9a-z]+$/i.test(raw.trim());
}

/**
 * Raw LNURL codes are closed to new drinkers. One that had a paid pour before
 * this moment keeps working; any other is asked for a name@host address.
 *
 * An LNURL is an encoded link. Any change to that link makes a different code
 * for the same wallet, so one wallet can look like endless new addresses, and
 * the mask (`lnur…x7k2`) hides which host is behind it. On 18 December 2026,
 * 23 of 26 pours in a row went to such codes. A name@host address costs a real
 * name at a wallet, and its mask shows the host.
 *
 * A moment in time rather than "has drunk before", so codes that got one pour
 * in during that run do not stay welcome because of it. Move it earlier if the
 * watch shows the run began on an earlier day.
 */
export const LNURL_KNOWN_BEFORE = new Date("2026-12-18T00:00:00.000Z");

/**
 * How long the keeper can close a wallet domain for, in hours. The short ones
 * are for a big wallet with real drinkers on it: six hours never covers a whole
 * UTC day, so nobody has to lose a streak, and a day covers one at most. A
 * script only waits a short ban out, so a farmer's own domain gets the long one.
 */
export const HOST_BAN_HOURS = [6, 24, 720] as const;

export function hostBanLabel(hours: number): string {
  if (hours < 24) return `${hours} hours`;
  const days = Math.round(hours / 24);
  return days === 1 ? "1 day" : `${days} days`;
}
/** An address first paid longer ago than this counts as settled in the watch. */
export const HOST_SETTLED_MS = 7 * 86_400_000;

/** `co.uk`, `com.br`: the name somebody owns is one label further left. */
const SECOND_LEVEL = new Set(["ac", "co", "com", "edu", "gov", "net", "org"]);
/** Hosts that rent out subdomains, so each one is a different owner. */
const SHARED_HOSTS = new Set(["lnbits.com"]);

/**
 * The part of a wallet's host that somebody has to own. Subdomains are free and
 * endless for whoever holds the domain, so `a.wallet.com` and `b.wallet.com`
 * both come back as `wallet.com`, and a ban on one is a ban on all of them.
 * Null for anything that is not a domain name a person could hold.
 */
export function banDomain(rawHost: string): string | null {
  const host = rawHost.trim().toLowerCase().replace(/\.+$/, "");
  if (host.length > 200 || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) return null;
  const labels = host.split(".");
  if (labels.some((label) => !label)) return null;
  const [second = "", top = ""] = labels.slice(-2);
  const registry = top.length === 2 && SECOND_LEVEL.has(second);
  if (registry && labels.length === 2) return null;
  const keep = registry || SHARED_HOSTS.has(`${second}.${top}`) ? 3 : 2;
  return labels.slice(-keep).join(".");
}

export function maskDestination(raw: string, kind: DestinationKind): string {
  const s = raw.trim();
  if (kind === "lightning" && s.includes("@")) {
    const at = s.indexOf("@");
    const user = s.slice(0, at);
    const domain = s.slice(at + 1);
    const keep = user.slice(0, Math.min(2, user.length));
    return `${keep}***@${domain.toLowerCase()}`;
  }
  if (s.length <= 10) return `${s.slice(0, 3)}…`;
  return `${s.slice(0, 4)}…${s.slice(-4)}`;
}

const USERNAME_RE = /^[a-z][a-z0-9_]{2,15}$/;
const RESERVED_NAMES = new Set([
  "keeper",
  "fountain",
  "youth",
  "admin",
  "official",
  "legacy",
  "spring",
  "satoshi",
]);

/** 3-letter / ambiguous tokens: exact match after stripping underscores. */
const BLOCKED_EXACT = new Set([
  "ass",
  "sex",
  "cum",
  "fag",
  "tit",
  "kkk",
  "anal",
  "porn",
  "nsfw",
  "xxx",
  "rape",
  "coon",
  "spic",
  "kike",
  "gook",
  "paki",
  "jap",
  "hoe",
]);

/** Unambiguous slurs/hate/vulgarity: blocked if they appear anywhere in the name. */
const BLOCKED_PART = [
  "nigger",
  "nigga",
  "nigg",
  "faggot",
  "retard",
  "tranny",
  "whore",
  "slut",
  "fuck",
  "shit",
  "dick",
  "cock",
  "cunt",
  "pussy",
  "penis",
  "vagina",
  "nazi",
  "hitler",
  "pedo",
  "paedo",
  "loli",
  "lolita",
  "chink",
  "beaner",
  "darkie",
  "rapist",
  "dildo",
  "boobs",
  "tits",
  "wetback",
  "raghead",
  "1488",
  "siegheil",
  "whitepower",
  "heilhitler",
];

function foldHandle(raw: string): string {
  return raw
    .toLowerCase()
    .replaceAll("0", "o")
    .replaceAll("1", "i")
    .replaceAll("3", "e")
    .replaceAll("4", "a")
    .replaceAll("5", "s")
    .replaceAll("7", "t")
    .replaceAll("8", "b")
    .replaceAll("_", "");
}

export function nameIsBlocked(raw: string): boolean {
  const lower = raw.toLowerCase().replaceAll("_", "");
  const folded = foldHandle(raw);
  for (const hay of [lower, folded]) {
    if (!hay) continue;
    if (BLOCKED_EXACT.has(hay)) return true;
    if (BLOCKED_PART.some((token) => hay.includes(token))) return true;
  }
  return false;
}

export type UsernameParse =
  | { ok: true; name: string | null }
  | { ok: false; error: string };

export function parseUsername(raw: string | undefined | null): UsernameParse {
  const s = (raw ?? "").trim().toLowerCase();
  if (!s) return { ok: true, name: null };
  if (!USERNAME_RE.test(s)) {
    return {
      ok: false,
      error: "Name is 3–16 characters, starts with a letter, letters/numbers/_ only.",
    };
  }
  if (RESERVED_NAMES.has(s) || nameIsBlocked(s)) {
    return { ok: false, error: "That name isn't allowed." };
  }
  return { ok: true, name: s };
}

export function boardLabel(username: string | null | undefined, mask: string): string {
  const parsed = parseUsername(username);
  if (!parsed.ok || !parsed.name) return mask;
  return parsed.name;
}

export function getOrCreateClaimToken(): string {
  try {
    const existing = localStorage.getItem(CLAIM_TOKEN_KEY);
    if (existing && existing.length >= 8) return existing;
    const token = crypto.randomUUID();
    localStorage.setItem(CLAIM_TOKEN_KEY, token);
    return token;
  } catch {
    return "anon-session";
  }
}

export function relativeTime(iso: string, now = Date.now()): string {
  if (!now) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const delta = Math.max(0, now - then);
  const sec = Math.floor(delta / 1000);
  if (sec < 20) return "just now";
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}
