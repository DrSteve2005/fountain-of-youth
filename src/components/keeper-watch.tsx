import { formatSats, type KeeperWatch } from "@/lib/faucet";

/** Plain words for the reasons `noteRefusal` writes. */
const REFUSAL_LABELS: Record<string, string> = {
  farm_closed: "New address on a busy line",
  fresh_closed: "First drinks spent for the day",
  lnurl_closed: "New LNURL code, not name@wallet",
  ip_day_limit: "Connection's two a day",
  dest_day_limit: "Address already drank today",
  token_cooldown: "Device still recharging",
  pow_failed: "Puzzle failed",
  day_closed: "Day's pours spent",
  spring_dry: "Spring dry",
};

function clock(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(11, 16);
}

function day(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function KeeperWatch({
  watch,
  pending,
  onForgive,
  forgiving = null,
}: {
  watch: KeeperWatch | null;
  pending: boolean;
  /** Clear a line's history from the farm cap. Keeper only. */
  onForgive?: (tag: string) => void;
  /** Tag currently in flight, so its own button reads as busy. */
  forgiving?: string | null;
}) {
  const days = watch?.days ?? [];
  const today = watch?.today ?? [];
  const clusters = watch?.clusters ?? [];
  const refusals = watch?.refusals ?? [];

  return (
    <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
      <div>
        <h2 className="font-display text-xl font-semibold tracking-tight text-fg">
          The watch
        </h2>
        <p className="mt-1 text-sm text-muted">
          New names against old ones, and connections that drank from many
          addresses. A tag is the start of a hash, not the line. Drinkers
          never see this.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ["Pours", watch?.pours],
            ["Addresses", watch?.addresses],
            ["New today", watch?.fresh],
            ["Connections", watch?.connections],
          ] as const
        ).map(([label, value]) => (
          <div key={label}>
            <p className="text-[11px] text-subtle">{label}</p>
            <p className="font-mono text-lg tabular-nums text-gold">
              {pending && value == null ? "…" : (value ?? 0)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-fg">Fourteen days</p>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-subtle">
              <tr>
                <th className="py-1 pr-3 font-medium">Day</th>
                <th className="py-1 pr-3 font-medium">Pours</th>
                <th className="py-1 pr-3 font-medium">Addresses</th>
                <th className="py-1 pr-3 font-medium">New</th>
                <th className="py-1 font-medium">Lines</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums text-muted">
              {days.map((day) => (
                <tr key={day.day} className="border-t border-line">
                  <td className="py-1.5 pr-3">{day.day.slice(5)}</td>
                  <td className="py-1.5 pr-3">{day.pours}</td>
                  <td className="py-1.5 pr-3">{day.addresses}</td>
                  <td className="py-1.5 pr-3 text-gold">{day.fresh}</td>
                  <td className="py-1.5">{day.connections}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-fg">Turned away</p>
        <p className="mt-1 text-xs text-subtle">
          A refused pour writes no claim, so these counters are the only place
          the limits show their work. Counts by reason, no addresses. A
          connection line climbing while new names fall is the limits eating
          real newcomers, not a farm being stopped.
        </p>
        {refusals.length === 0 ? (
          <p className="mt-3 text-sm text-subtle">
            {pending ? "Reading the book…" : "Nothing turned away in this window."}
          </p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-subtle">
                <tr>
                  <th className="py-1 pr-3 font-medium">Reason</th>
                  <th className="py-1 pr-3 font-medium">Today</th>
                  <th className="py-1 font-medium">14 days</th>
                </tr>
              </thead>
              <tbody className="text-muted">
                {refusals.map((row) => (
                  <tr key={row.reason} className="border-t border-line">
                    <td className="py-1.5 pr-3">
                      {REFUSAL_LABELS[row.reason] ?? row.reason}
                    </td>
                    <td className="py-1.5 pr-3 font-mono tabular-nums text-gold">
                      {row.today}
                    </td>
                    <td className="py-1.5 font-mono tabular-nums">{row.window}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-fg">Shared connections</p>
        <p className="mt-1 text-xs text-subtle">
          One line, three or more addresses, counted over the whole book — the
          gate itself only looks back fourteen days. Forgiving a line clears
          its history from that count, for a shared carrier address that is
          turning away real newcomers. The day limit and the IP quota are
          untouched by it.
        </p>
        {clusters.length === 0 ? (
          <p className="mt-3 text-sm text-subtle">
            {pending ? "Reading the book…" : "No cluster in the book."}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {clusters.map((cluster) => (
              <li key={cluster.tag} className="py-2.5">
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-sm text-gold">{cluster.tag}</span>
                  <span className="font-mono text-xs tabular-nums text-muted">
                    {cluster.addresses} addresses · {cluster.pours} pours ·{" "}
                    {cluster.recent} in 14d
                  </span>
                </p>
                <p className="mt-1 font-mono text-[11px] tabular-nums text-subtle">
                  {day(cluster.firstAt)} → {day(cluster.lastAt)}
                  {cluster.forgivenAt
                    ? ` · forgiven ${day(cluster.forgivenAt)}`
                    : ""}
                </p>
                <p className="mt-1 truncate text-xs text-subtle">
                  {cluster.masks.join(" · ")}
                </p>
                {onForgive ? (
                  <button
                    type="button"
                    onClick={() => onForgive(cluster.tag)}
                    disabled={forgiving === cluster.tag}
                    className="mt-2 rounded-md bg-surface-2 px-2 py-1 text-[11px] font-medium text-muted transition-colors hover:text-fg disabled:opacity-50"
                  >
                    {forgiving === cluster.tag
                      ? "Forgiving…"
                      : cluster.forgivenAt
                        ? "Forgive again"
                        : "Forgive this line"}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-fg">Today</p>
        {today.length === 0 ? (
          <p className="mt-3 text-sm text-subtle">
            {pending ? "Reading the book…" : "No paid drink yet today."}
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {today.map((row, index) => (
              <li
                key={`${row.at}-${row.mask}-${index}`}
                className="flex items-center gap-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-sm text-fg">{row.mask}</p>
                  <p className="text-xs text-subtle">
                    {row.fresh ? "New" : "Old"} · {row.drinks}{" "}
                    {row.drinks === 1 ? "drink" : "drinks"}
                    {row.siblings >= 3
                      ? ` · shared ${row.tag} (${row.siblings})`
                      : row.tag !== "—"
                        ? ` · ${row.tag}`
                        : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm tabular-nums text-gold">
                    {formatSats(row.amount)}
                  </p>
                  <p className="font-mono text-[11px] tabular-nums text-subtle">
                    {clock(row.at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
