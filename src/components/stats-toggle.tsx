import { useEffect, useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChartNoAxesColumn, Flame, Shield } from "lucide-react";
import { CandleIcon } from "@/components/candle-icon";
import { InviteLink } from "@/components/claim-card";
import { AnimalBadge, JackOLantern, Marks } from "@/components/leaderboard";
import { Input } from "@/components/ui/input";
import { getPublicPot, lookupDrinker } from "@/lib/faucet-api";
import {
  HALLOW_STREAK_DAYS,
  XMAS_STREAK_DAYS,
  boardLabel,
  formatSats,
  isClaimableLightning,
  isHallowSeason,
  isXmasSeason,
  nextJackpotOneIn,
  type DrinkerPreview,
} from "@/lib/faucet";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** One figure: a small label over the number. */
function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-md bg-surface-2 px-3 py-2">
      <dt className="text-xs leading-snug text-muted">{label}</dt>
      <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-fg">
        {value}
      </dd>
    </div>
  );
}

function DrinkerStats({ drinker }: { drinker: DrinkerPreview }) {
  const { t, locale } = useI18n();
  const hasStreak = drinker.streak > 0;
  // The chance depends on the pot and on whether today's jackpot is gone, so it
  // is worked out from the same public reading the embed badge uses.
  const pot = useQuery({
    queryKey: ["public-pot"],
    queryFn: () => getPublicPot(),
    staleTime: 30_000,
  }).data;
  const jackpot = !pot?.flowing
    ? "–"
    : pot.jackpotSats > 0
      ? t("stats.oneIn", {
          n: nextJackpotOneIn(drinker.streak, pot.balance).toLocaleString(locale),
        })
      : t("stats.jackpotWon");
  const percent = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: "percent",
      maximumFractionDigits: 0,
      signDisplay: "exceptZero",
    }).format(n / 100);
  const days = (n: number) => t("board.streakShort", { n: n.toLocaleString(locale) });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "min-w-0 truncate text-sm text-fg",
            drinker.username ? "font-display font-semibold" : "font-mono",
          )}
        >
          {boardLabel(drinker.username, drinker.mask)}
        </span>
        <AnimalBadge tier={drinker.tier} />
        <Marks
          legacy={drinker.legacy}
          pour500={drinker.pour500}
          pour1000={drinker.pour1000}
          hallow={drinker.hallow}
          xmas={drinker.xmas}
          referrals={drinker.referrals}
        />
      </div>

      <dl className="grid grid-cols-2 gap-2">
        <StatCell label={t("stats.streak")} value={days(drinker.streak)} />
        <StatCell label={t("stats.longest")} value={days(drinker.longestStreak)} />
        <StatCell
          label={t("stats.total")}
          value={formatSats(drinker.totalSats, locale)}
        />
        <StatCell
          label={t("stats.pours")}
          value={drinker.drinks.toLocaleString(locale)}
        />
        <StatCell label={t("stats.sip")} value={percent(drinker.payoutBoostPct)} />
        <StatCell label={t("stats.jackpot")} value={jackpot} />
      </dl>

      {hasStreak ? null : (
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <Flame className="size-3.5 shrink-0" aria-hidden />
          {t("claim.streakWaiting")}
        </p>
      )}
      {isHallowSeason() &&
      !drinker.hallow &&
      drinker.hallowDays > 0 &&
      drinker.hallowDays < HALLOW_STREAK_DAYS ? (
        <p className="flex items-center gap-1.5 text-xs text-gold">
          <JackOLantern className="size-3.5 shrink-0" />
          {t("hallow.progress", { n: drinker.hallowDays })}
        </p>
      ) : null}
      {isXmasSeason() &&
      !drinker.xmas &&
      drinker.xmasDays > 0 &&
      drinker.xmasDays < XMAS_STREAK_DAYS ? (
        <p className="flex items-center gap-1.5 text-xs text-gold">
          <CandleIcon className="size-3.5 shrink-0" />
          {t("xmas.progress", { n: drinker.xmasDays })}
        </p>
      ) : null}
      {drinker.graceToken ? (
        <p className="flex items-center gap-1.5 text-xs text-gold">
          <Shield className="size-3.5 shrink-0" aria-hidden />
          {t("claim.graceReady")}
        </p>
      ) : null}
      {drinker.refCode ? (
        <InviteLink code={drinker.refCode} referrals={drinker.referrals} compact />
      ) : null}
    </div>
  );
}

/**
 * A drinker's own numbers, behind one small icon beside the language picker.
 * They used to sit on the drink card, between the address and the button, where
 * a newcomer had to read past them. Opens a box, asks for an address, shows
 * what the spring knows about it. The address is not stored anywhere.
 *
 * On a phone the box spans the header's width, so the header has to be
 * `relative`; from `sm` it hangs off the icon.
 */
export function StatsToggle() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [lookupKey, setLookupKey] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // The same key and wait as the drink card, so an address typed in both is
  // looked up once.
  useEffect(() => {
    if (!isClaimableLightning(value)) {
      setLookupKey("");
      return;
    }
    const id = window.setTimeout(() => setLookupKey(value.trim().toLowerCase()), 400);
    return () => window.clearTimeout(id);
  }, [value]);

  const query = useQuery({
    queryKey: ["drinker", lookupKey],
    queryFn: () => lookupDrinker({ data: { destination: lookupKey } }),
    enabled: open && lookupKey.length > 0,
    staleTime: 15_000,
    refetchInterval: false,
  });
  const drinker = lookupKey ? query.data : undefined;

  return (
    <div ref={wrapRef} className="shrink-0 sm:relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((was) => !was)}
        className={cn(
          "inline-flex size-11 items-center justify-center rounded-full outline-none transition-colors duration-150 ease-out hover:text-gold focus-visible:shadow-[0_0_0_3px_rgb(212_175_55_/_0.35)]",
          open ? "text-gold" : "text-muted",
        )}
        aria-label={t("stats.yours")}
        title={t("stats.yours")}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <ChartNoAxesColumn className="size-4" aria-hidden />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-labelledby={titleId}
          className="absolute inset-x-4 top-full z-50 rounded-xl bg-surface p-4 text-left shadow-[0_0_0_1px_rgb(244_239_228_/_0.14),0_12px_32px_rgb(0_0_0_/_0.5)] sm:inset-x-auto sm:right-0 sm:mt-1 sm:w-96 sm:p-5"
        >
          <h2
            id={titleId}
            className="font-display text-xl font-semibold tracking-tight text-fg"
          >
            {t("stats.yours")}
          </h2>
          <label className="mt-3 block">
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">
              {t("claim.address")}
            </span>
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="you@wallet.com"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              inputMode="email"
              maxLength={200}
              autoFocus={!value}
            />
          </label>
          <div className="mt-3" aria-live="polite">
            {drinker?.found ? (
              <DrinkerStats drinker={drinker} />
            ) : (
              <p
                className={cn(
                  "text-sm leading-normal",
                  query.isError && lookupKey ? "text-danger" : "text-muted",
                )}
              >
                {!lookupKey
                  ? t("stats.hint")
                  : query.isError
                    ? t("error.reach")
                    : drinker
                      ? t("stats.none")
                      : t("well.reading")}
              </p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
