import type { CSSProperties } from "react";
import { FountainArt } from "@/components/fountain-art";
import { JackOLantern } from "@/components/leaderboard";
import { isHallowSeason } from "@/lib/faucet";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type FaucetWellProps = {
  balance: number;
  pouring: boolean;
  onFill?: () => void;
};

type Flight = {
  /** Start, on the lip of a basin, as a percentage of the well. */
  x0: string;
  y0: string;
  /** Landing, in the basin below. */
  x1: string;
  y1: string;
  size: string;
  delay: string;
};

/**
 * Coins fall only while a claim is pouring. Each spills over the lip of a
 * basin and lands in the one below, on the path of the artwork's water
 * sheets: top basin to middle basin, middle basin to the bottom pool.
 * Negative delays put the cascade mid-flight the moment it appears.
 */
const COINS: Flight[] = [
  { x0: "40%", y0: "19%", x1: "39.4%", y1: "40.5%", size: "5cqw", delay: "0s" },
  { x0: "61.4%", y0: "19%", x1: "62.1%", y1: "40.5%", size: "5cqw", delay: "-0.8s" },
  { x0: "30.6%", y0: "42.5%", x1: "29.2%", y1: "77.5%", size: "5.6cqw", delay: "-0.4s" },
  { x0: "69.5%", y0: "42.5%", x1: "70.5%", y1: "77.5%", size: "5.6cqw", delay: "-1.2s" },
  { x0: "30.6%", y0: "42.5%", x1: "29.2%", y1: "77.5%", size: "4.6cqw", delay: "-1.05s" },
  { x0: "69.5%", y0: "42.5%", x1: "70.5%", y1: "77.5%", size: "4.6cqw", delay: "-0.25s" },
];

/** Halloween: two lanterns ride the lower cascade with the coins. */
const LANTERNS: Flight[] = [
  { x0: "30.6%", y0: "42.5%", x1: "29.2%", y1: "77.5%", size: "6cqw", delay: "-0.7s" },
  { x0: "69.5%", y0: "42.5%", x1: "70.5%", y1: "77.5%", size: "6cqw", delay: "-1.45s" },
];

function flight(f: Flight): CSSProperties {
  return {
    "--x0": f.x0,
    "--y0": f.y0,
    "--x1": f.x1,
    "--y1": f.y1,
    "--s": f.size,
    "--d": f.delay,
  } as CSSProperties;
}

/**
 * The fountain on the home page. Its look follows the spring: flowing by
 * default, `is-pour` while a claim is in flight, `is-dry` when the pot can't
 * pour (water and pools fade out). The animation lives in `styles.css`.
 */
export function FaucetWell({ balance, pouring, onFill }: FaucetWellProps) {
  const { t } = useI18n();
  const dry = balance < 21;
  const hallow = isHallowSeason();
  const pour = pouring && !dry;

  return (
    <button
      type="button"
      className={cn(
        "fy-well relative mx-auto block w-full max-w-[240px] cursor-pointer select-none sm:max-w-[340px]",
        pour && "is-pour",
        dry && "is-dry",
      )}
      aria-label={t("well.fillAria")}
      onClick={onFill}
    >
      <div
        className="absolute inset-x-[6%] top-[10%] h-[60%] rounded-full opacity-80"
        style={{
          background: hallow
            ? "radial-gradient(ellipse at center, rgb(196 92 74 / 0.16), transparent 62%)"
            : "radial-gradient(ellipse at center, rgb(212 175 55 / 0.18), transparent 68%)",
        }}
        aria-hidden
      />

      <FountainArt />

      {pour ? (
        <div className="fy-coins" aria-hidden>
          {COINS.map((coin, i) => (
            <span key={i} className="fy-coin" style={flight(coin)}>
              ₿
            </span>
          ))}
          {hallow &&
            LANTERNS.map((lantern, i) => (
              <span key={`lantern-${i}`} className="fy-coin fy-lantern" style={flight(lantern)}>
                <JackOLantern className="size-full" />
              </span>
            ))}
        </div>
      ) : null}
    </button>
  );
}
