import { Waves } from "lucide-react";
import { formatSats, type DonorEntry, type DonorTier } from "@/lib/faucet";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Flood tier: rain falling on rising water. Two swells rather than the three
 * flat lines of the stream tier, so it reads as more water, not the same
 * water again, and the slashes give it a direction the other marks lack.
 */
function FloodIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M7 3.5 5.4 7.5" />
      <path d="M12 3 10.4 7.5" />
      <path d="M17 3.5 15.4 7.5" />
      <path d="M2.5 13c2.1-1.6 4.2-1.6 6.3 0s4.2 1.6 6.3 0 4-1.5 6.4 0" />
      <path d="M2.5 18c2.1-1.6 4.2-1.6 6.3 0s4.2 1.6 6.3 0 4-1.5 6.4 0" />
    </svg>
  );
}

function DropIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M9 9.5C9 9.5 12.1234 12.8175 12.4678 15.5322C12.4746 15.5833 12.4798 15.6348 12.4844 15.6865C12.487 15.7162 12.4893 15.7458 12.4912 15.7754C12.4959 15.8497 12.5 15.9245 12.5 16C12.5 17.933 10.933 19.5 9 19.5C7.067 19.5 5.5 17.933 5.5 16C5.5 15.9245 5.50311 15.8497 5.50781 15.7754C5.50971 15.7458 5.51204 15.7162 5.51465 15.6865C5.51924 15.6348 5.52443 15.5833 5.53125 15.5322C5.87478 12.8243 8.98443 9.51654 9 9.5Z" />
      <path
        d="M7.5 16C7.5 16.197 7.5388 16.392 7.61418 16.574C7.68956 16.756 7.80005 16.9214 7.93934 17.0607C8.07863 17.1999 8.24399 17.3104 8.42597 17.3858C8.60796 17.4612 8.80302 17.5 9 17.5"
        strokeLinecap="round"
      />
      <path d="M15.5 6.5C15.5 6.5 17.3212 8.6958 17.4863 10.2793C17.4874 10.289 17.4883 10.2988 17.4893 10.3086C17.4952 10.3736 17.5 10.4373 17.5 10.5C17.5 11.6046 16.6046 12.5 15.5 12.5C14.3954 12.5 13.5 11.6046 13.5 10.5C13.5 10.4374 13.5038 10.3735 13.5098 10.3086C13.5107 10.2988 13.5116 10.289 13.5127 10.2793C13.6773 8.70057 15.4891 6.51319 15.5 6.5Z" />
    </svg>
  );
}

function DonorMark({ tier }: { tier: DonorTier }) {
  if (tier === "flood") return <FloodIcon className="size-4" />;
  if (tier === "stream") return <Waves className="size-4" />;
  return <DropIcon className="size-4" />;
}

export function Donorboard({
  donors,
  keeper = false,
  onHide,
  bare = false,
}: {
  donors: DonorEntry[];
  keeper?: boolean;
  onHide?: (mask: string) => void;
  bare?: boolean;
}) {
  const { t, locale } = useI18n();
  const list = (
    <>
      {donors.length === 0 ? (
        <p className="mt-6 text-sm text-subtle">{t("basin.empty")}</p>
      ) : (
        <ol className="mt-4 divide-y divide-line">
          {donors.map((row, index) => (
            <li
              key={`${row.mask}-${index}`}
              className="flex items-center gap-3 py-3 first:pt-1"
            >
              <span className="w-5 shrink-0 font-mono text-xs tabular-nums text-subtle">
                {index + 1}
              </span>
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full",
                  row.tier === "flood"
                    ? "bg-gold/25 text-gold"
                    : row.tier === "stream"
                      ? "bg-gold/15 text-gold"
                      : "bg-surface-2 text-muted",
                )}
              >
                <DonorMark tier={row.tier} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-sm text-fg">{row.mask}</p>
                {row.fills ? (
                  <p className="text-xs text-subtle">
                    {row.fills === 1
                      ? t("basin.fillOne")
                      : t("basin.fills", { n: row.fills })}
                  </p>
                ) : null}
              </div>
              <p className="font-mono text-sm font-medium tabular-nums text-gold">
                {formatSats(row.totalSats, locale)}
              </p>
              {keeper && onHide ? (
                <button
                  type="button"
                  onClick={() => onHide(row.mask)}
                  className="text-[11px] font-medium text-subtle underline-offset-2 hover:text-fg hover:underline"
                >
                  {t("basin.hide")}
                </button>
              ) : null}
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 text-xs leading-normal text-subtle">{t("basin.legend")}</p>
    </>
  );
  if (bare) return list;
  return (
    <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
      <div>
        <h2 className="font-display text-xl font-semibold tracking-tight text-fg">
          {t("basin.title")}
        </h2>
        <p className="mt-1 text-sm text-muted">{t("basin.body")}</p>
      </div>
      {list}
    </section>
  );
}
