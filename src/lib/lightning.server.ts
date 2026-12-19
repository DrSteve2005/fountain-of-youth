import { bech32 } from "bech32";
import { decode as decodeBolt11 } from "light-bolt11-decoder";
import { dbSource, getSql, type Sql } from "@/lib/db";
import type { WalletKind } from "@/lib/faucet";
import {
  INVOICE_SOFT,
  invoiceFailureMessage,
  lightningHostPage,
  lnurlProblem,
  parseLightningBody,
} from "@/lib/lightning-body";

export {
  ADDRESS_MISSING,
  INVOICE_PAGE,
  INVOICE_SOFT,
  PAY_OFFLINE,
  PAY_SLOW,
  WALLET_LOW,
  invoiceFailureMessage,
  lnurlProblem,
  parseLightningBody,
  payFailureMessage,
} from "@/lib/lightning-body";

/**
 * Legacy fallback salt. This used to be the *only* key material behind
 * wallet-secret encryption and shipped as a literal in this (now
 * open-sourced) file, so treat it as public — it gives no real secrecy.
 * Kept only so a wallet connected before this migration can still be
 * decrypted once; reconnect the wallet after deploying this change so it
 * gets re-wrapped under a real, non-public key.
 */
const LEGACY_WRAP_SALT =
  "203b3d51a0928f3621b2a3a3e43b400c3b2a9620e3249ca87e8a96dbb421285f";

const LNURL_TIMEOUT_MS = 8_000;
const WALLET_TIMEOUT_MS = 14_000;
const PAY_TIMEOUT_MS = 28_000;

/**
 * The wallet said no before it tried: no sats left, bad key, malformed invoice.
 * Nothing is in flight, so the caller may safely put the pour back in the pot.
 */
export class PayRejected extends Error {
  readonly name = "PayRejected";
}

/**
 * The outcome is not known. A timeout, an aborted request, a dropped relay, or
 * a wallet that answered without proof of settlement. The payment may yet
 * settle, so the caller must NOT refund or unlock anything — hold the pour and
 * let the reconciler ask the wallet about it by payment hash.
 *
 * Every error that is not a recognised pre-flight rejection lands here. That is
 * deliberate: an honest slow pour costs the drinker a minute's wait, while the
 * other way round costs the keeper the wallet.
 */
export class PayUnknown extends Error {
  readonly name = "PayUnknown";
}

/** Signals that mean the wallet refused before attempting the payment. */
const PREFLIGHT_REJECTION =
  /insufficient|not enough|no funds|empty wallet|overdraw|quota|rate.?limit|unauthoriz|invalid (api )?key|forbidden|invalid invoice|malformed|decode|not implemented|expired invoice|self.?payment/i;

/**
 * Sort a pay failure into "definitely not sent" and "unknown". Only the first
 * bucket may be refunded. `status` is the HTTP status when one was received —
 * an answer from LNbits at all means the request reached it.
 */
function classifyPayError(err: unknown, status?: number): PayRejected | PayUnknown {
  const message = err instanceof Error ? err.message : String(err ?? "");
  if (err instanceof PayRejected || err instanceof PayUnknown) return err;
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: unknown }).code ?? "")
      : "";
  if (PREFLIGHT_REJECTION.test(message) || PREFLIGHT_REJECTION.test(code)) {
    return new PayRejected(message || "The wallet refused the pour.");
  }
  // 401/403 reached the wallet and were turned away by it; 400/422 mean it would
  // not even parse the request. Everything else (5xx, 408, 429 without a quota
  // signal, no status at all) could have been attempted.
  if (status === 400 || status === 401 || status === 403 || status === 422) {
    return new PayRejected(message || "The wallet refused the pour.");
  }
  return new PayUnknown(message || "The wallet did not confirm the pour.");
}

/** What the wallet says about a payment we already asked it to make. */
export type OutgoingPayment = {
  state: "sent" | "failed" | "unknown";
  preimage?: string;
  /** Routing fee the wallet charged, in millisats. Null when it did not say. */
  feeMsats?: number | null;
};

export type WalletBlob = {
  kind: WalletKind;
  nwc?: string;
  lnbitsUrl?: string;
  lnbitsKey?: string;
};

type WalletRow = {
  wallet_kind: string | null;
  wallet_blob: string | null;
  wallet_sats: number | null;
  wallet_sats_at: string | Date | null;
  balance_sats: number;
};

export async function sha256Hex(value: string): Promise<string> {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(value).digest("hex");
}

export async function ensureLightningSchema(sql: Sql): Promise<void> {
  await sql.query(
    "alter table faucet_pool add column if not exists wallet_kind text",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists wallet_blob text",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists wallet_sats integer not null default 0",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists wallet_sats_at timestamptz",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists fee_msats_total bigint not null default 0",
  );
  await sql.query(
    "alter table faucet_pool add column if not exists fee_msats_owed bigint not null default 0",
  );
  await sql.query(
    "alter table faucet_claims add column if not exists fee_msats integer",
  );
  await sql.query(
    "alter table faucet_claims add column if not exists destination_hash text",
  );
  await sql.query(
    "alter table faucet_claims add column if not exists ip_hash text",
  );
  await sql.query(
    "alter table faucet_claims add column if not exists payment_hash text",
  );
  await sql.query(
    "alter table faucet_claims add column if not exists paid boolean not null default false",
  );
  await sql.query(`
    create table if not exists faucet_challenges (
      id text primary key,
      difficulty integer not null,
      ip_hash text not null default '',
      created_at timestamptz not null default now(),
      consumed_at timestamptz
    )
  `);
  await sql.query(`
    create table if not exists faucet_deposits (
      id serial primary key,
      checking_id text not null unique,
      amount_sats integer not null,
      bolt11 text not null,
      paid boolean not null default false,
      created_at timestamptz not null default now(),
      paid_at timestamptz
    )
  `);
  await sql.query(
    "alter table faucet_deposits add column if not exists ip_hash text",
  );
  await sql.query(
    "alter table faucet_deposits add column if not exists is_public boolean not null default false",
  );
  await sql.query(
    "alter table faucet_deposits add column if not exists dest_hash text",
  );
}

async function deriveWrapKey(material: string): Promise<Buffer> {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(`fountain-wrap:${material}`).digest();
}

/** The real key, using whatever real secret is available in this environment. */
async function realWrapKey(): Promise<Buffer | null> {
  // Preferred: a dedicated WALLET_WRAP_KEY set in the host's environment.
  const custom = process.env.WALLET_WRAP_KEY?.trim();
  if (custom && custom.length >= 16) return deriveWrapKey(`custom:${custom}`);
  // Falls back to DATABASE_URL: a real, platform-injected secret (a Neon
  // connection string with credentials) that is never written into source
  // or committed to the repo, unlike a hardcoded literal. This protects
  // against a leaked DB dump/backup, which carries table contents but not
  // the connection string used to reach it.
  const dbUrl = process.env.DATABASE_URL?.trim();
  if (dbUrl && dbUrl.length >= 16) return deriveWrapKey(`dburl:${dbUrl}`);
  return null;
}

let warnedMissingWrapKey = false;

/** Key used for new writes. On a real deploy this always resolves via DATABASE_URL. */
async function activeWrapKey(): Promise<Buffer> {
  const real = await realWrapKey();
  if (real) return real;
  if (dbSource === "neon") {
    // Defensive only — dbSource is "neon" precisely when DATABASE_URL is set
    // and non-empty, so realWrapKey() should already have returned above.
    throw new Error(
      "No real secret is available to wrap the wallet (DATABASE_URL missing or unusable).",
    );
  }
  if (!warnedMissingWrapKey) {
    warnedMissingWrapKey = true;
    console.warn(
      "[lightning] No real secret available (local pglite preview, no DATABASE_URL) — " +
        "using an insecure local-only fallback key. Fine for local/preview, never for production.",
    );
  }
  return deriveWrapKey(LEGACY_WRAP_SALT);
}

async function wrapSecret(plain: string): Promise<string> {
  const { createCipheriv, randomBytes } = await import("node:crypto");
  const key = await activeWrapKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v2.${iv.toString("hex")}.${tag.toString("hex")}.${enc.toString("hex")}`;
}

async function unwrapSecret(blob: string): Promise<string> {
  const { createDecipheriv } = await import("node:crypto");
  const parts = blob.split(".");
  const [version, ivHex, tagHex, encHex] = parts;
  if (parts.length !== 4 || !ivHex || !tagHex || !encHex) {
    throw new Error("Stored wallet is unreadable.");
  }
  let key: Buffer;
  if (version === "v2") {
    // Same key wrapSecret used: DATABASE_URL / WALLET_WRAP_KEY, or the
    // local-only fallback on pglite preview.
    key = await activeWrapKey();
  } else if (version === "v1") {
    // Pre-migration wallet secret, wrapped with the now-public legacy salt.
    key = await deriveWrapKey(LEGACY_WRAP_SALT);
  } else {
    throw new Error("Stored wallet is unreadable.");
  }
  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const enc = Buffer.from(encHex, "hex");
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
}

async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const HOST_NOT_ALLOWED = "That Lightning host is not allowed.";

/**
 * Names that should never be reached, independent of what they resolve to.
 * The resolved-address check below is the real control — this only saves a DNS
 * lookup on the obvious ones.
 */
function isBlockedHost(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  return (
    h === "localhost" ||
    h === "metadata.google.internal" ||
    h === "metadata.goog" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h.endsWith(".home.arpa") ||
    h.endsWith(".onion")
  );
}

/**
 * True for any IPv4/IPv6 literal that is not public unicast: loopback, private,
 * link-local (which is where cloud metadata lives), CGNAT, multicast,
 * broadcast, reserved, and the IPv4-mapped/compatible IPv6 forms that smuggle
 * those through.
 *
 * Checked against the *resolved* address, not the hostname. A name the attacker
 * controls can point anywhere, so matching on the text of the host — which is
 * all the previous version did — stops nothing.
 */
function isPrivateAddress(address: string): boolean {
  const addr = address.toLowerCase().trim().replace(/^\[|\]$/g, "");
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(addr);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    if ([a, b, Number(v4[3]), Number(v4[4])].some((n) => n > 255)) return true;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a === 169 && b === 254) return true; // link-local / metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 192 && b === 0) return true; // 192.0.0/24, 192.0.2/24
    if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
    if (a === 198 && b === 51) return true; // documentation
    if (a === 203 && b === 0) return true; // documentation
    if (a >= 224) return true; // multicast, reserved, broadcast
    return false;
  }
  // IPv6
  if (addr === "::" || addr === "::1") return true;
  if (/^f[cd]/.test(addr)) return true; // unique local
  if (/^fe[89ab]/.test(addr)) return true; // link-local
  if (/^ff/.test(addr)) return true; // multicast
  // ::ffff:127.0.0.1 and friends — judge the embedded v4
  const mapped = /(?:^|:)((?:\d{1,3}\.){3}\d{1,3})$/.exec(addr);
  if (mapped?.[1]) return isPrivateAddress(mapped[1]);
  if (/^(0*:)*0*1?$/.test(addr)) return true;
  return false;
}

/**
 * Parse a URL and insist it is https on 443, with a hostname that is neither
 * blocked by name nor an address literal. Does not resolve DNS — that happens
 * in `assertResolvesPublic`, which every request must also pass.
 */
function assertPublicHttps(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("That Lightning address could not be reached.");
  }
  if (url.protocol !== "https:") {
    throw new Error("Lightning addresses must use HTTPS.");
  }
  if (url.port && url.port !== "443") {
    throw new Error(HOST_NOT_ALLOWED);
  }
  const host = url.hostname;
  if (!host || isBlockedHost(host)) {
    throw new Error(HOST_NOT_ALLOWED);
  }
  // No address literals at all: a Lightning address is a name. This also rules
  // out the decimal/octal/hex integer forms of an IPv4 address
  // (https://2130706433/ is 127.0.0.1), which the old dotted-quad test missed.
  if (/^\d+$/.test(host) || /^0x/i.test(host) || host.includes(":")) {
    throw new Error(HOST_NOT_ALLOWED);
  }
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) {
    throw new Error(HOST_NOT_ALLOWED);
  }
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+\.?$/i.test(host)) {
    throw new Error(HOST_NOT_ALLOWED);
  }
  return url;
}

/**
 * Resolve the host and refuse if any address it answers with is non-public.
 *
 * Every address is checked, not just the first: a name that returns one public
 * and one private address must not be reachable. This still leaves a DNS
 * rebinding window — the name could resolve differently when fetch connects —
 * which is why this is paired with `redirect: "manual"` and with never echoing
 * a response body back to the drinker.
 */
async function assertResolvesPublic(host: string): Promise<void> {
  const { lookup } = await import("node:dns/promises");
  let addresses: { address: string }[];
  try {
    addresses = await lookup(host, { all: true, verbatim: true });
  } catch {
    throw new Error("That Lightning address could not be reached.");
  }
  if (addresses.length === 0) {
    throw new Error("That Lightning address could not be reached.");
  }
  for (const entry of addresses) {
    if (isPrivateAddress(entry.address)) {
      throw new Error(HOST_NOT_ALLOWED);
    }
  }
}

/** A URL that passed both the shape check and the resolved-address check. */
async function assertReachable(raw: string): Promise<URL> {
  const url = assertPublicHttps(raw);
  await assertResolvesPublic(url.hostname);
  return url;
}

function normalizeLnbitsUrl(raw: string): string {
  const url = new URL(raw.trim());
  const host = url.hostname.toLowerCase();
  const loopback = host === "localhost" || host === "127.0.0.1" || host === "::1";
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("LNbits URL must start with https://");
  }
  // The admin key travels in the X-Api-Key header on every balance probe and
  // every payout. Over http: that is in the clear on the wire, so it is only
  // allowed when the wallet is on this machine.
  if (url.protocol === "http:" && !loopback) {
    throw new Error(
      "An LNbits URL must use https:// — an http:// one would send your admin key in the clear.",
    );
  }
  // A keeper self-hosting LNbits on their own LAN is legitimate, so private
  // addresses are allowed here, unlike for a drinker-supplied Lightning
  // address. Only names that cannot be a real host are refused.
  if (isBlockedHost(host) && !loopback) {
    throw new Error("That LNbits host is not allowed.");
  }
  const path = url.pathname.replace(/\/$/, "");
  return `${url.protocol}//${url.host}${path === "/" ? "" : path}`;
}

function validateNwcUrl(raw: string): string {
  const nwc = raw.trim();
  if (!/^nostr\+walletconnect:\/\//i.test(nwc)) {
    throw new Error("Paste a nostr+walletconnect:// connection string.");
  }
  const asHttp = nwc.replace(/^nostr\+walletconnect:/i, "https:");
  const url = new URL(asHttp);
  if (!url.searchParams.get("secret")) {
    throw new Error("That NWC string is missing a secret.");
  }
  if (!url.searchParams.get("relay") && !url.searchParams.getAll("relay").length) {
    throw new Error("That NWC string is missing a relay.");
  }
  return nwc;
}

/**
 * `redirect: "manual"` is load-bearing, not tidiness.
 *
 * fetch follows redirects by default, and only the *first* URL was ever
 * validated. A host that passed every check could answer
 * `302 Location: http://169.254.169.254/...` and the request would go there —
 * different scheme, different port, different host, nothing re-checked. That
 * turned the whole host blocklist into a formality. A redirect is now a dead
 * end: callers that legitimately need to follow one re-validate the target and
 * fetch it themselves (see fetchLnurlJson).
 */
async function fetchJson(url: string, init: RequestInit, timeoutMs: number) {
  const response = await fetch(url, {
    ...init,
    redirect: "manual",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      accept: "application/json",
      "user-agent": "FountainOfYouth/1.0",
      ...(init.headers ?? {}),
    },
  });
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get("location")?.trim() ?? "";
    // Handed back rather than followed. Only fetchLnurlJson acts on it, and
    // only after putting the target through the same checks as the original.
    return {
      ok: false,
      status: response.status,
      data: null,
      redirectTo: location ? new URL(location, url).toString() : "",
    };
  }
  const text = await response.text();
  if (text.length > 80_000) throw new Error("Lightning host returned too much data.");
  const data = parseLightningBody(text);
  if (data === undefined) throw new Error(lightningHostPage());
  return { ok: response.ok, status: response.status, data, redirectTo: "" };
}

/**
 * GET an LNURL endpoint, following at most one redirect.
 *
 * A bare `wallet.com` that redirects to `www.wallet.com` is ordinary and should
 * keep working, so one hop is allowed — but the target goes through the same
 * shape and resolved-address checks as the original, which is the part that was
 * missing when fetch followed redirects silently. Two hops is a refusal: it is
 * not a pattern real LNURL hosts need, and each hop is another chance to land
 * somewhere internal.
 */
async function fetchLnurlJson(url: URL, timeoutMs: number) {
  const first = await fetchJson(url.toString(), { method: "GET" }, timeoutMs);
  if (first.status < 300 || first.status >= 400) return first;
  if (!first.redirectTo) {
    throw new Error("That Lightning host redirected without saying where.");
  }
  const next = await assertReachable(first.redirectTo);
  const second = await fetchJson(next.toString(), { method: "GET" }, timeoutMs);
  if (second.status >= 300 && second.status < 400) {
    throw new Error("That Lightning host redirected too many times.");
  }
  return second;
}

/**
 * The invoice's own payment hash. Decoded from the bolt11 before it is paid, so
 * a pour always has a lookup key even if the pay call never returns.
 */
export function invoicePaymentHash(bolt11: string): string | null {
  try {
    const decoded = decodeBolt11(bolt11);
    const section = decoded.sections.find((s) => s.name === "payment_hash");
    if (!section || !("value" in section)) return null;
    const value = String(section.value).trim().toLowerCase();
    return /^[0-9a-f]{64}$/.test(value) ? value : null;
  } catch {
    return null;
  }
}

export function invoiceAmountMsat(bolt11: string): number | null {
  try {
    const decoded = decodeBolt11(bolt11);
    const section = decoded.sections.find((s) => s.name === "amount");
    if (!section || !("value" in section)) return null;
    const n = Number.parseInt(String(section.value), 10);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

function decodeLnurl(lnurl: string): string {
  const decoded = bech32.decode(lnurl.toLowerCase(), 2_500);
  if (decoded.prefix !== "lnurl") {
    throw new Error("That LNURL is not valid.");
  }
  const bytes = Uint8Array.from(bech32.fromWords(decoded.words));
  return new TextDecoder().decode(bytes);
}

/** The host a raw LNURL code leads to, or null when it does not decode to a link. */
export function lnurlHost(lnurl: string): string | null {
  try {
    return new URL(decodeLnurl(lnurl.trim())).hostname || null;
  } catch {
    return null;
  }
}

export async function lnurlPayInvoice(
  destination: string,
  amountSats: number,
): Promise<string> {
  const dest = destination.trim();
  let lnurlpUrl: string;
  if (dest.includes("@")) {
    const [name, domain] = dest.split("@");
    if (!name || !domain) {
      throw new Error("Paste a Lightning address like you@wallet.com.");
    }
    lnurlpUrl = `https://${domain.toLowerCase()}/.well-known/lnurlp/${encodeURIComponent(name)}`;
  } else if (/^lnurl1[0-9a-z]+$/i.test(dest)) {
    lnurlpUrl = decodeLnurl(dest);
  } else {
    throw new Error("Paste a Lightning address like you@wallet.com.");
  }

  const safe = await assertReachable(lnurlpUrl);
  let first: { ok: boolean; data: unknown };
  try {
    first = await fetchLnurlJson(safe, LNURL_TIMEOUT_MS);
  } catch (err) {
    throw new Error(invoiceFailureMessage(err));
  }
  const firstProblem = lnurlProblem(first.data);
  if (firstProblem) throw new Error(firstProblem);
  if (!first.ok || !first.data || typeof first.data !== "object") {
    throw new Error("That Lightning address did not answer.");
  }
  const pay = first.data as {
    tag?: string;
    callback?: string;
    minSendable?: number;
    maxSendable?: number;
  };
  if (pay.tag !== "payRequest" || !pay.callback) {
    throw new Error("That Lightning address cannot receive a pour.");
  }
  const callback = await assertReachable(pay.callback);
  const msat = amountSats * 1000;
  const min = Number(pay.minSendable ?? 0);
  const max = Number(pay.maxSendable ?? 0);
  if (Number.isFinite(min) && msat < min) {
    throw new Error("This wallet will not accept a pour that small. Try another address.");
  }
  if (Number.isFinite(max) && max > 0 && msat > max) {
    throw new Error("This wallet will not accept a pour that large. Try another address.");
  }

  const payUrl = new URL(callback.toString());
  payUrl.searchParams.set("amount", String(msat));
  let second: { ok: boolean; data: unknown };
  try {
    second = await fetchLnurlJson(payUrl, LNURL_TIMEOUT_MS);
  } catch (err) {
    throw new Error(invoiceFailureMessage(err));
  }
  const secondProblem = lnurlProblem(second.data);
  if (secondProblem) throw new Error(secondProblem);
  if (!second.ok || !second.data || typeof second.data !== "object") {
    throw new Error(INVOICE_SOFT);
  }
  const pr = (second.data as { pr?: string }).pr;
  if (!pr || !/^ln(bc|tb)[0-9a-z]+$/i.test(pr)) {
    throw new Error(INVOICE_SOFT);
  }
  const invoiceMsat = invoiceAmountMsat(pr);
  if (invoiceMsat == null) {
    throw new Error("That invoice has no amount. Refusing to pay it.");
  }
  if (invoiceMsat > msat * 1.02 || invoiceMsat < msat * 0.98) {
    throw new Error("Invoice amount did not match the pour. Refusing to pay.");
  }
  return pr;
}

type NwcClient = {
  getBalance: () => Promise<{ balance: number }>;
  makeInvoice: (req: { amount: number; description?: string; expiry?: number }) => Promise<{
    invoice: string;
    payment_hash: string;
    state?: string;
    settled_at?: number;
    preimage?: string;
    amount?: number;
  }>;
  payInvoice: (req: { invoice: string }) => Promise<{
    preimage?: string;
    fees_paid?: number;
  }>;
  lookupInvoice: (req: { payment_hash?: string; invoice?: string }) => Promise<{
    invoice?: string;
    payment_hash?: string;
    state?: string;
    settled_at?: number;
    preimage?: string;
    amount?: number;
    fees_paid?: number;
  }>;
  close: () => void;
};

async function openNwc(nwc: string): Promise<NwcClient> {
  const { NWCClient } = await import("@getalby/sdk/nwc");
  return new NWCClient({ nostrWalletConnectUrl: nwc }) as unknown as NwcClient;
}

function nwcSettled(tx: {
  state?: string;
  settled_at?: number;
  preimage?: string;
}): boolean {
  if (tx.state === "settled") return true;
  if (tx.preimage && tx.preimage.length >= 8) return true;
  if (tx.settled_at && tx.settled_at > 0) return true;
  return false;
}

async function nwcBalanceSats(nwc: string): Promise<number> {
  const client = await openNwc(nwc);
  try {
    const res = await withTimeout(
      client.getBalance(),
      WALLET_TIMEOUT_MS,
      "Connected wallet did not answer.",
    );
    return Math.max(0, Math.floor(Number(res.balance) / 1000));
  } finally {
    client.close();
  }
}

async function lnbitsBalanceSats(url: string, key: string): Promise<number> {
  const res = await fetchJson(
    `${url}/api/v1/wallet`,
    { method: "GET", headers: { "X-Api-Key": key } },
    WALLET_TIMEOUT_MS,
  );
  if (!res.ok || !res.data || typeof res.data !== "object") {
    throw new Error("LNbits did not accept that admin key.");
  }
  const balance = Number((res.data as { balance?: number }).balance ?? 0);
  return Math.max(0, Math.floor(balance / 1000));
}

export async function probeWallet(blob: WalletBlob): Promise<number> {
  if (blob.kind === "nwc" && blob.nwc) {
    return nwcBalanceSats(blob.nwc);
  }
  if (blob.kind === "lnbits" && blob.lnbitsUrl && blob.lnbitsKey) {
    return lnbitsBalanceSats(blob.lnbitsUrl, blob.lnbitsKey);
  }
  throw new Error("Wallet is not configured.");
}

export async function makeDepositInvoice(
  blob: WalletBlob,
  amountSats: number,
): Promise<{ bolt11: string; checkingId: string }> {
  const memo = `Fountain of Youth · ${amountSats} sats`;
  if (blob.kind === "nwc" && blob.nwc) {
    const client = await openNwc(blob.nwc);
    try {
      const tx = await withTimeout(
        client.makeInvoice({
          amount: amountSats * 1000,
          description: memo,
          expiry: 900,
        }),
        WALLET_TIMEOUT_MS,
        "Wallet did not create an invoice.",
      );
      if (!tx.invoice) throw new Error("Wallet did not create an invoice.");
      return { bolt11: tx.invoice, checkingId: tx.payment_hash || tx.invoice };
    } finally {
      client.close();
    }
  }
  if (blob.kind === "lnbits" && blob.lnbitsUrl && blob.lnbitsKey) {
    const res = await fetchJson(
      `${blob.lnbitsUrl}/api/v1/payments`,
      {
        method: "POST",
        headers: {
          "X-Api-Key": blob.lnbitsKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          out: false,
          amount: amountSats,
          memo,
          expiry: 900,
        }),
      },
      WALLET_TIMEOUT_MS,
    );
    if (!res.ok || !res.data || typeof res.data !== "object") {
      throw new Error("LNbits could not create an invoice.");
    }
    const row = res.data as {
      payment_request?: string;
      bolt11?: string;
      payment_hash?: string;
      checking_id?: string;
    };
    const bolt11 = row.bolt11 || row.payment_request;
    const checkingId = row.checking_id || row.payment_hash;
    if (!bolt11 || !checkingId) throw new Error("LNbits could not create an invoice.");
    return { bolt11, checkingId };
  }
  throw new Error("Wallet is not configured.");
}

export async function lookupDepositPaid(
  blob: WalletBlob,
  checkingId: string,
): Promise<{ paid: boolean; amountSats: number }> {
  if (blob.kind === "nwc" && blob.nwc) {
    const client = await openNwc(blob.nwc);
    try {
      const tx = await withTimeout(
        client.lookupInvoice(
          checkingId.startsWith("ln")
            ? { invoice: checkingId }
            : { payment_hash: checkingId },
        ),
        WALLET_TIMEOUT_MS,
        "Wallet did not answer.",
      );
      const amountSats = Math.max(0, Math.floor(Number(tx.amount ?? 0) / 1000));
      return { paid: nwcSettled(tx), amountSats };
    } finally {
      client.close();
    }
  }
  if (blob.kind === "lnbits" && blob.lnbitsUrl && blob.lnbitsKey) {
    const res = await fetchJson(
      `${blob.lnbitsUrl}/api/v1/payments/${encodeURIComponent(checkingId)}`,
      { method: "GET", headers: { "X-Api-Key": blob.lnbitsKey } },
      WALLET_TIMEOUT_MS,
    );
    if (!res.ok || !res.data || typeof res.data !== "object") {
      return { paid: false, amountSats: 0 };
    }
    const row = res.data as { paid?: boolean; amount?: number };
    const amountSats = Math.max(0, Math.floor(Number(row.amount ?? 0) / 1000));
    return { paid: Boolean(row.paid), amountSats };
  }
  throw new Error("Wallet is not configured.");
}

/**
 * Ask the wallet to pay an invoice.
 *
 * Returns the preimage on confirmed settlement. Throws `PayRejected` when the
 * wallet refused without attempting it, and `PayUnknown` for everything else —
 * including a wallet that answered without proof of settlement, which is not
 * the same as a successful payment. The caller must treat the two differently:
 * only `PayRejected` is safe to refund.
 */
/**
 * A wallet's reported routing fee, in millisats, or null when it did not say.
 *
 * NWC reports `fees_paid` in millisats; LNbits reports `fee`, which it signs
 * negative for an outgoing payment, so the magnitude is what counts. Anything
 * unparseable reads as "did not say" rather than as zero: a fee of zero is a
 * claim that the pour was free, and only the wallet gets to make that claim.
 */
function feeMsatsFrom(value: unknown): number | null {
  if (value == null) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.abs(Math.trunc(n));
}

export async function payBolt11(
  blob: WalletBlob,
  bolt11: string,
): Promise<{ preimage: string; feeMsats: number | null }> {
  if (blob.kind === "nwc" && blob.nwc) {
    const client = await openNwc(blob.nwc);
    try {
      const res = await withTimeout(
        client.payInvoice({ invoice: bolt11 }),
        PAY_TIMEOUT_MS,
        "The wallet did not confirm the pour in time.",
      );
      const preimage = res.preimage?.trim();
      if (!preimage || preimage.length < 8) {
        // No proof. It may well have gone out; the reconciler decides.
        throw new PayUnknown("The wallet answered without a preimage.");
      }
      return { preimage, feeMsats: feeMsatsFrom(res.fees_paid) };
    } catch (err) {
      throw classifyPayError(err);
    } finally {
      client.close();
    }
  }
  if (blob.kind === "lnbits" && blob.lnbitsUrl && blob.lnbitsKey) {
    let res: { ok: boolean; status: number; data: unknown };
    try {
      res = await fetchJson(
        `${blob.lnbitsUrl}/api/v1/payments`,
        {
          method: "POST",
          headers: {
            "X-Api-Key": blob.lnbitsKey,
            "content-type": "application/json",
          },
          body: JSON.stringify({ out: true, bolt11 }),
        },
        PAY_TIMEOUT_MS,
      );
    } catch (err) {
      // No HTTP answer at all: aborted, timed out, connection dropped. LNbits
      // may still be paying it.
      throw classifyPayError(err);
    }
    if (!res.ok) {
      const detail =
        res.data && typeof res.data === "object"
          ? String((res.data as { detail?: string }).detail ?? "")
          : "";
      throw classifyPayError(
        new Error(detail || "LNbits could not send the pour."),
        res.status,
      );
    }
    const row = (res.data ?? {}) as {
      preimage?: string;
      payment_hash?: string;
      fee?: number;
      details?: { fee?: number };
    };
    const preimage = row.preimage?.trim();
    if (!preimage || preimage.length < 8 || /^0+$/.test(preimage)) {
      // LNbits answers 201 as soon as it accepts the payment; a zero or absent
      // preimage means it has not settled yet.
      throw new PayUnknown("LNbits accepted the pour but has not settled it.");
    }
    return {
      preimage,
      feeMsats: feeMsatsFrom(row.fee ?? row.details?.fee),
    };
  }
  throw new PayRejected("Wallet is not configured.");
}

/**
 * What became of a payment we already handed to the wallet, by payment hash.
 *
 * "unknown" is the honest answer whenever the wallet cannot be reached or does
 * not recognise the question — never read it as failure. A caller that refunds
 * on "unknown" reintroduces the bug this exists to close.
 */
export async function lookupOutgoing(
  blob: WalletBlob,
  paymentHash: string,
): Promise<OutgoingPayment> {
  if (!/^[0-9a-f]{64}$/.test(paymentHash)) return { state: "unknown" };
  if (blob.kind === "nwc" && blob.nwc) {
    const client = await openNwc(blob.nwc);
    try {
      const tx = await withTimeout(
        client.lookupInvoice({ payment_hash: paymentHash }),
        WALLET_TIMEOUT_MS,
        "Wallet did not answer.",
      );
      if (nwcSettled(tx)) {
        return {
          state: "sent",
          preimage: tx.preimage?.trim() || undefined,
          feeMsats: feeMsatsFrom(tx.fees_paid),
        };
      }
      if (tx.state === "failed") return { state: "failed" };
      return { state: "unknown" };
    } catch (err) {
      // NOT_FOUND for an outgoing hash means the wallet never took it on. Any
      // other error says nothing about the payment.
      const message = err instanceof Error ? err.message : String(err ?? "");
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code?: unknown }).code ?? "")
          : "";
      if (/not.?found|no such|unknown payment/i.test(`${code} ${message}`)) {
        return { state: "failed" };
      }
      return { state: "unknown" };
    } finally {
      client.close();
    }
  }
  if (blob.kind === "lnbits" && blob.lnbitsUrl && blob.lnbitsKey) {
    let res: { ok: boolean; status: number; data: unknown };
    try {
      res = await fetchJson(
        `${blob.lnbitsUrl}/api/v1/payments/${encodeURIComponent(paymentHash)}`,
        { method: "GET", headers: { "X-Api-Key": blob.lnbitsKey } },
        WALLET_TIMEOUT_MS,
      );
    } catch {
      return { state: "unknown" };
    }
    if (res.status === 404) return { state: "failed" };
    if (!res.ok || !res.data || typeof res.data !== "object") {
      return { state: "unknown" };
    }
    const row = res.data as {
      paid?: boolean;
      pending?: boolean;
      status?: string;
      preimage?: string;
      fee?: number;
      details?: { pending?: boolean; preimage?: string; fee?: number };
    };
    const preimage = (row.preimage ?? row.details?.preimage ?? "").trim();
    const settled =
      row.paid === true ||
      row.status === "success" ||
      row.status === "settled" ||
      (preimage.length >= 8 && !/^0+$/.test(preimage));
    if (settled) {
      return {
        state: "sent",
        preimage: preimage && !/^0+$/.test(preimage) ? preimage : undefined,
        feeMsats: feeMsatsFrom(row.fee ?? row.details?.fee),
      };
    }
    const pending = row.pending ?? row.details?.pending;
    if (row.status === "failed" || pending === false) return { state: "failed" };
    return { state: "unknown" };
  }
  return { state: "unknown" };
}

export async function invoiceQrDataUrl(bolt11: string): Promise<string> {
  return textQrDataUrl(bolt11.toUpperCase());
}

export async function textQrDataUrl(value: string): Promise<string> {
  const qrMod = await import("qrcode");
  const QRCode = qrMod.default ?? qrMod;
  return QRCode.toDataURL(value, {
    margin: 1,
    width: 280,
    color: { dark: "#0c0a08", light: "#f4efe4" },
    errorCorrectionLevel: "M",
  });
}

export async function loadWallet(): Promise<{
  blob: WalletBlob;
  kind: WalletKind;
  walletSats: number;
  budgetSats: number;
} | null> {
  const sql = await getSql();
  await ensureLightningSchema(sql);
  const rows = await sql<WalletRow>`
    select wallet_kind, wallet_blob, wallet_sats, wallet_sats_at, balance_sats
    from faucet_pool
    where id = 1
  `;
  const row = rows[0];
  if (!row?.wallet_kind || !row.wallet_blob) return null;
  if (row.wallet_kind !== "nwc" && row.wallet_kind !== "lnbits") return null;
  const json = await unwrapSecret(row.wallet_blob);
  const blob = JSON.parse(json) as WalletBlob;
  if (blob.kind !== row.wallet_kind) return null;
  if (row.wallet_blob.startsWith("v1.") && (await realWrapKey())) {
    try {
      const wrapped = await wrapSecret(json);
      await sql`update faucet_pool set wallet_blob = ${wrapped} where id = 1`;
    } catch {
      /* keep v1 if re-wrap fails; next connect will write v2 */
    }
  }
  return {
    blob,
    kind: blob.kind,
    walletSats: Number(row.wallet_sats ?? 0),
    budgetSats: Number(row.balance_sats ?? 0),
  };
}

export async function saveWallet(
  blob: WalletBlob,
  walletSats: number,
  zeroBudget: boolean,
): Promise<void> {
  const sql = await getSql();
  await ensureLightningSchema(sql);
  const wrapped = await wrapSecret(JSON.stringify(blob));
  if (zeroBudget) {
    await sql`
      update faucet_pool
      set
        wallet_kind = ${blob.kind},
        wallet_blob = ${wrapped},
        wallet_sats = ${walletSats},
        wallet_sats_at = now(),
        balance_sats = 0
      where id = 1
    `;
    return;
  }
  await sql`
    update faucet_pool
    set
      wallet_kind = ${blob.kind},
      wallet_blob = ${wrapped},
      wallet_sats = ${walletSats},
      wallet_sats_at = now()
    where id = 1
  `;
}

export async function clearWallet(): Promise<void> {
  const sql = await getSql();
  await ensureLightningSchema(sql);
  await sql`
    update faucet_pool
    set wallet_kind = null, wallet_blob = null, wallet_sats = 0, wallet_sats_at = null
    where id = 1
  `;
}

export async function setWalletSats(walletSats: number): Promise<void> {
  const sql = await getSql();
  await sql`
    update faucet_pool
    set wallet_sats = ${walletSats}, wallet_sats_at = now()
    where id = 1
  `;
}

/**
 * Take the right to probe the wallet, at most one caller per window.
 *
 * Stamps wallet_sats_at forward before the probe runs, so the page loads
 * arriving alongside this one read the fresh stamp and serve the cached number
 * instead of each opening its own connection to the wallet. Returns false when
 * the copy is still fresh, or when another request holds the window, or when no
 * wallet is connected.
 *
 * The stamp records the attempt, not the answer: a wallet that does not reply
 * leaves the cached number in place and is not asked again until the next
 * window, which keeps a sulking wallet from being hammered once per page load.
 */
export async function claimWalletProbe(ttlSeconds: number): Promise<boolean> {
  const sql = await getSql();
  const rows = await sql<{ id: number }>`
    update faucet_pool
    set wallet_sats_at = now()
    where id = 1
      and wallet_kind is not null
      and (
        wallet_sats_at is null
        or wallet_sats_at < now() - (${ttlSeconds}::int * interval '1 second')
      )
    returning id
  `;
  return rows.length > 0;
}

export function buildNwcBlob(nwcUrl: string): WalletBlob {
  return { kind: "nwc", nwc: validateNwcUrl(nwcUrl) };
}

export function buildLnbitsBlob(url: string, key: string): WalletBlob {
  const lnbitsKey = key.trim();
  if (lnbitsKey.length < 16) throw new Error("That LNbits admin key looks too short.");
  return {
    kind: "lnbits",
    lnbitsUrl: normalizeLnbitsUrl(url),
    lnbitsKey,
  };
}
