import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Check,
  Clock,
  Copy,
  Flame,
  Link2,
  LoaderCircle,
  Shield,
  Zap,
} from "lucide-react";
import {
  AnimalBadge,
  GuideIcon,
  JackOLantern,
  Marks,
} from "@/components/leaderboard";
import { CandleIcon } from "@/components/candle-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lookupDrinker } from "@/lib/faucet-api";
import {
  COOLDOWN_MS,
  USERNAME_KEY,
  boardLabel,
  classifyDestination,
  formatSats,
  guideTier,
  HALLOW_STREAK_DAYS,
  inviteUrl,
  isClaimableLightning,
  isHallowSeason,
  isXmasSeason,
  nextGuideLevel,
  XMAS_STREAK_DAYS,
  type ClaimOk,
} from "@/lib/faucet";
import { addressFieldInvalid } from "@/lib/copy";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type ClaimCardProps = {
  disabled: boolean;
  dry: boolean;
  sealed: boolean;
  maintenance: boolean;
  pending: boolean;
  error: string | null;
  cooldownMs: number;
  powPhase: "idle" | "challenge" | "solving" | "submitting";
  powProgress: number;
  onCancelPow: () => void;
  onClaim: (destination: string, honeypot: string, username: string) => void;
};

/**
 * The drinker's own invite link, with how far the Guide badge has come.
 * Shown only once an address has drunk, because the code lives on its row.
 * `compact` is one line for the everyday drink card and pour popup; the full
 * box is for the first pour, when the link is new and needs explaining.
 */
export function InviteLink({
  code,
  referrals,
  compact = false,
}: {
  code: string;
  referrals: number;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(id);
  }, [copied]);

  // Always the real domain, so a link copied on a preview build still works.
  const url = inviteUrl(code);
  const tier = guideTier(referrals);
  const next = nextGuideLevel(referrals);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      /* clipboard blocked: the link is still selectable */
    }
  }

  if (compact) {
    const line =
      referrals === 0
        ? t("guide.lineNone")
        : next
          ? t(referrals === 1 ? "guide.lineOne" : "guide.line", {
              n: referrals,
              left: next.left,
              tier: t(`guide.${next.tier}`),
            })
          : t("guide.lineTop", { n: referrals });
    return (
      <p className="flex items-center gap-1.5 text-xs text-subtle">
        <span className="inline-flex shrink-0 text-gold">
          {tier ? (
            <GuideIcon tier={tier} />
          ) : (
            <Link2 className="size-3.5" aria-hidden />
          )}
        </span>
        <span className="min-w-0 truncate">{line}</span>
        <button
          type="button"
          onClick={() => void copy()}
          title={url}
          aria-label={t("guide.copyAria")}
          className="ml-auto inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 font-medium text-gold transition-colors hover:bg-surface-2"
        >
          {copied ? (
            <Check className="size-3.5" aria-hidden />
          ) : (
            <Copy className="size-3.5" aria-hidden />
          )}
          {copied ? t("embed.copied") : t("guide.copyLink")}
        </button>
      </p>
    );
  }

  return (
    <div className="space-y-1.5 rounded-lg bg-surface-2 px-3 py-2.5">
      <p className="flex items-center justify-between gap-2 text-xs font-medium tracking-wide text-muted uppercase">
        <span>{t("guide.yourLink")}</span>
        {tier ? (
          <span className="inline-flex items-center gap-1 normal-case tracking-normal text-gold">
            <GuideIcon tier={tier} />
            {t(`guide.${tier}`)}
          </span>
        ) : null}
      </p>
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate font-mono text-sm text-fg select-all">
          {url}
        </span>
        <button
          type="button"
          onClick={() => void copy()}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-gold transition-colors hover:bg-surface"
          aria-label={t("guide.copyAria")}
        >
          {copied ? (
            <Check className="size-3.5" aria-hidden />
          ) : (
            <Copy className="size-3.5" aria-hidden />
          )}
          {copied ? t("embed.copied") : t("embed.copy")}
        </button>
      </div>
      <p className="text-xs leading-normal text-subtle">
        {referrals === 0
          ? t("guide.none")
          : next
            ? t(referrals === 1 ? "guide.progressOne" : "guide.progress", {
                n: referrals,
                left: next.left,
                tier: t(`guide.${next.tier}`),
              })
            : t("guide.top", { n: referrals })}
      </p>
    </div>
  );
}

export function ClaimCard({
  disabled,
  dry,
  sealed,
  maintenance,
  pending,
  error,
  cooldownMs,
  powPhase,
  powProgress,
  onCancelPow,
  onClaim,
}: ClaimCardProps) {
  const { t, errorText } = useI18n();
  const [value, setValue] = useState("");
  const [username, setUsername] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [remaining, setRemaining] = useState(cooldownMs);
  const [lookupKey, setLookupKey] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(USERNAME_KEY);
      if (stored) setUsername(stored);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    setRemaining(cooldownMs);
  }, [cooldownMs]);

  useEffect(() => {
    if (remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((ms) => Math.max(0, ms - 250));
    }, 250);
    return () => window.clearInterval(id);
  }, [remaining > 0]);

  useEffect(() => {
    if (!isClaimableLightning(value)) {
      setLookupKey("");
      return;
    }
    const id = window.setTimeout(() => setLookupKey(value.trim().toLowerCase()), 400);
    return () => window.clearTimeout(id);
  }, [value]);

  const drinkerQuery = useQuery({
    queryKey: ["drinker", lookupKey],
    queryFn: () => lookupDrinker({ data: { destination: lookupKey } }),
    enabled: lookupKey.length > 0,
    staleTime: 15_000,
    refetchInterval: false,
  });

  const drinker = drinkerQuery.data;

  useEffect(() => {
    if (drinker?.found && drinker.username && !username) {
      setUsername(drinker.username);
    }
  }, [drinker?.username]);

  const cooling = remaining > 0;
  const kind = useMemo(() => classifyDestination(value), [value]);
  const claimable = isClaimableLightning(value);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (disabled || pending || cooling || sealed || maintenance) return;
    try {
      const trimmed = username.trim();
      if (trimmed) localStorage.setItem(USERNAME_KEY, trimmed);
    } catch {
      /* ignore */
    }
    onClaim(value, honeypot, username);
  }

  const seconds = Math.ceil(remaining / 1000);
  const progress = cooling ? 1 - remaining / COOLDOWN_MS : 1;

  return (
    <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-fg">
            {t("claim.title")}
          </h2>
          <p className="mt-1 text-sm leading-normal text-muted">
            {t("claim.body")}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium",
            claimable
              ? "bg-gold/15 text-gold"
              : kind === "onchain"
                ? "bg-surface-2 text-muted"
                : "bg-surface-2 text-subtle",
          )}
        >
          <Zap className="size-3.5" aria-hidden />
          {kind === "onchain" ? t("claim.onchain") : t("claim.lightning")}
        </span>
      </div>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">
            {t("claim.address")}
          </span>
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="you@wallet.example"
            autoComplete="off"
            spellCheck={false}
            inputMode="email"
            aria-invalid={kind === "onchain" || addressFieldInvalid(error)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-baseline gap-1.5">
            <span className="text-xs font-medium tracking-wide text-muted uppercase">
              {t("claim.boardName")}
            </span>
            <span className="text-xs font-normal tracking-normal text-subtle">
              {t("claim.optional")}
            </span>
          </span>
          <Input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={t("claim.boardPlaceholder")}
            autoComplete="nickname"
            spellCheck={false}
            maxLength={16}
          />
        </label>

        <div className="hp-field" aria-hidden="true">
          <label>
            Company website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </label>
        </div>

        {claimable && drinker?.found ? (
          <div className="space-y-1.5">
            <p className="flex items-start gap-2 text-sm text-gold">
              <Flame className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                {drinker.streak > 0
                  ? t("claim.streak", {
                      n: drinker.streak,
                      sip: drinker.payoutBoostPct.toFixed(0),
                      boost: drinker.jackpotBoostPct.toFixed(1),
                    })
                  : t("claim.streakWaiting")}
              </span>
            </p>
            <p className="flex flex-wrap items-center gap-2">
              <AnimalBadge tier={drinker.tier} compact />
              <Marks
                legacy={drinker.legacy}
                pour500={drinker.pour500}
                pour1000={drinker.pour1000}
                hallow={drinker.hallow}
                xmas={drinker.xmas}
                referrals={drinker.referrals}
              />
              {isHallowSeason() &&
              !drinker.hallow &&
              drinker.hallowDays > 0 &&
              drinker.hallowDays < HALLOW_STREAK_DAYS ? (
                <span className="inline-flex items-center gap-1 text-xs text-gold">
                  <JackOLantern className="size-3.5" />
                  {t("hallow.progress", { n: drinker.hallowDays })}
                </span>
              ) : null}
              {isXmasSeason() &&
              !drinker.xmas &&
              drinker.xmasDays > 0 &&
              drinker.xmasDays < XMAS_STREAK_DAYS ? (
                <span className="inline-flex items-center gap-1 text-xs text-gold">
                  <CandleIcon className="size-3.5" />
                  {t("xmas.progress", { n: drinker.xmasDays })}
                </span>
              ) : null}
            </p>
            {drinker.graceToken ? (
              <p className="flex items-center gap-1.5 text-xs text-gold">
                <Shield className="size-3.5" aria-hidden />
                {t("claim.graceReady")}
              </p>
            ) : null}
            {drinker.refCode ? (
              <InviteLink
                code={drinker.refCode}
                referrals={drinker.referrals}
                compact
              />
            ) : null}
          </div>
        ) : (
          // Anyone without a drinking history gets the one thing they can act
          // on. The streak and grace-day lines that used to sit here explained
          // a day counter to someone who has no way to receive a sat yet.
          <p className="text-xs text-subtle">
            {t("claim.noWallet")}{" "}
            <Link
              to="/faq"
              hash="wallets"
              className="text-gold underline-offset-2 hover:underline"
            >
              {t("claim.getWallet")}
            </Link>
          </p>
        )}

        {kind === "onchain" && (
          <p className="text-xs text-muted">{t("claim.onchainWarn")}</p>
        )}

        {dry && !sealed && !maintenance ? (
          <p className="text-xs text-gold">{t("claim.dryHold")}</p>
        ) : null}

        {error && (
          <p className="text-sm text-danger" role="alert">
            {errorText(error)}
          </p>
        )}

        {cooling && (
          <div className="flex items-center gap-2 text-sm text-muted">
            <Clock
              className={cn(
                "size-4",
                isXmasSeason() ? "text-ice" : isHallowSeason() ? "text-ember" : "text-gold",
              )}
              aria-hidden
            />
            <span className="tabular-nums">{t("claim.recharge", { s: seconds })}</span>
            <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
              <span
                className={cn(
                  "absolute inset-y-0 left-0 transition-[width] duration-150 ease-out",
                  isXmasSeason() ? "bg-ice" : isHallowSeason() ? "bg-ember" : "bg-gold",
                )}
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </span>
          </div>
        )}

        {powPhase !== "idle" && (
          <div className="space-y-2 rounded-lg bg-surface-2 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2 text-sm text-muted">
              <span className="flex items-center gap-2">
                <LoaderCircle
                  className={cn(
                    "size-4 animate-spin",
                    isXmasSeason() ? "text-ice" : isHallowSeason() ? "text-ember" : "text-gold",
                  )}
                  aria-hidden
                />
                {powPhase === "challenge"
                  ? t("claim.powChallenge")
                  : powPhase === "solving"
                    ? t("claim.powSolving")
                    : t("claim.powSending")}
              </span>
              {powPhase === "solving" && (
                <button
                  type="button"
                  onClick={onCancelPow}
                  className="text-xs font-medium text-subtle underline-offset-2 hover:text-fg hover:underline"
                >
                  {t("claim.cancel")}
                </button>
              )}
            </div>
            <span className="relative block h-1 overflow-hidden rounded-full bg-surface">
              <span
                className={cn(
                  "absolute inset-y-0 left-0 transition-[width] duration-150 ease-out",
                  isXmasSeason() ? "bg-ice" : isHallowSeason() ? "bg-ember" : "bg-gold",
                )}
                style={{
                  width: `${Math.round(
                    (powPhase === "solving" ? powProgress : 1) * 100,
                  )}%`,
                }}
              />
            </span>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full font-medium"
          disabled={
            disabled || pending || cooling || sealed || maintenance || !claimable
          }
        >
          {pending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
              {powPhase === "solving"
                ? t("claim.solving")
                : powPhase === "submitting"
                  ? t("claim.paying")
                  : t("claim.starting")}
            </>
          ) : maintenance ? (
            t("claim.maintBtn")
          ) : sealed ? (
            t("claim.sealedBtn")
          ) : dry ? (
            t("claim.dryBtn")
          ) : cooling ? (
            t("claim.wait", { s: seconds })
          ) : (
            t("claim.submit")
          )}
        </Button>
        <p className="text-xs leading-normal text-subtle">{t("claim.powFoot")}</p>
      </form>
    </section>
  );
}

export function PourSuccess({
  pour,
  onDismiss,
}: {
  pour: ClaimOk;
  onDismiss: () => void;
}) {
  const { t, locale } = useI18n();
  const who = boardLabel(pour.username, pour.mask);
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-bg/70 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pour-title"
      onClick={onDismiss}
    >
      <div
        className="w-full max-w-md rounded-xl bg-surface p-6 shadow-[var(--shadow-border)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs font-medium tracking-[0.18em] text-gold uppercase">
          {pour.tier === "jackpot"
            ? t("pour.jackpot")
            : pour.tier === "rare"
              ? t("pour.rare")
              : t("pour.paid")}
        </p>
        <h2
          id="pour-title"
          className="mt-2 font-display text-5xl leading-none font-semibold tracking-tight text-gold-bright sm:text-6xl"
        >
          {pour.amount.toLocaleString(locale)}
          <span className="ml-2 font-sans text-lg font-medium text-muted">
            sats
          </span>
        </h2>
        <p className="mt-4 text-sm leading-normal text-muted">
          {t("pour.to")}{" "}
          <span className={pour.username ? "font-display font-medium text-fg" : "font-mono text-fg"}>
            {who}
          </span>
          .
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-2.5 py-1 text-xs font-medium text-gold">
            <Flame className="size-3.5" aria-hidden />
            {t("pour.day", { n: pour.streak })}
          </span>
          <AnimalBadge tier={pour.animalTier} />
          <Marks
            legacy={pour.legacy}
            legacyRank={pour.legacyRank}
            pour500={pour.pour500}
            pour1000={pour.pour1000}
            hallow={pour.hallow}
            xmas={pour.xmas}
            referrals={pour.referrals}
          />
          {pour.payoutBoostPct > 0 ? (
            <span className="text-xs text-subtle">
              {t("pour.sipBoost", { sip: pour.payoutBoostPct.toFixed(0) })}
            </span>
          ) : null}
          {pour.jackpotBoostPct > 0 ? (
            <span className="text-xs text-subtle">
              {t("pour.boost", { boost: pour.jackpotBoostPct.toFixed(1) })}
            </span>
          ) : null}
        </div>
        {pour.drinks > 1 ? (
          <p className="mt-3 text-sm text-subtle">
            {t("pour.remain", {
              claimed: formatSats(pour.totalSats, locale),
            })}
          </p>
        ) : null}
        {pour.usedGrace ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-gold">
            <Shield className="size-3.5" aria-hidden />
            {t("pour.graceUsed")}
          </p>
        ) : null}
        {pour.earnedGrace ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-gold">
            <Shield className="size-3.5" aria-hidden />
            {t("pour.graceEarned")}
          </p>
        ) : null}
        {pour.legacy ? (
          <p className="mt-2 text-sm text-gold">{t("pour.legacyLine")}</p>
        ) : null}
        {pour.pour500 ? (
          <p className="mt-2 text-sm text-gold">{t("pour.foundIt")}</p>
        ) : null}
        {pour.pour1000 ? (
          <p className="mt-2 text-sm text-gold">{t("pour.thousand")}</p>
        ) : null}
        {pour.earnedHallow ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-gold">
            <JackOLantern className="size-4" />
            {t("pour.hallow")}
          </p>
        ) : null}
        {pour.earnedXmas ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-gold">
            <CandleIcon className="size-4" />
            {t("pour.xmas")}
          </p>
        ) : null}
        {pour.invited ? (
          <p className="mt-2 text-sm text-gold">{t("guide.invitedLine")}</p>
        ) : null}
        {pour.refCode ? (
          <div className={pour.drinks > 1 ? "mt-3" : "mt-4"}>
            <InviteLink
              code={pour.refCode}
              referrals={pour.referrals}
              compact={pour.drinks > 1}
            />
          </div>
        ) : null}
        <Button className="mt-4 w-full" onClick={onDismiss}>
          {t("pour.close")}
        </Button>
      </div>
    </div>
  );
}
