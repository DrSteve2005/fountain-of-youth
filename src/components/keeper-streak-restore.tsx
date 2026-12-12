import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { STREAK_RESTORE_MAX } from "@/lib/faucet";
import {
  findStreakDrinker,
  restoreStreak,
  type StreakRestoreView,
} from "@/lib/faucet-api";

function days(n: number): string {
  return `${n} ${n === 1 ? "day" : "days"}`;
}

/**
 * Keeper tool: give a drinker their streak back.
 *
 * Two steps on purpose. Look up shows who the address or nickname belongs to
 * and what their streak was, so a typo restores nobody; only then does the
 * restore button appear. Drinkers never see this.
 */
export function KeeperStreakRestore({ keeperToken }: { keeperToken: string }) {
  const queryClient = useQueryClient();
  const [who, setWho] = useState("");
  const [found, setFound] = useState<StreakRestoreView | null>(null);
  const [foundFor, setFoundFor] = useState("");
  const [streak, setStreak] = useState("");
  const [error, setError] = useState<string | null>(null);

  const findMutation = useMutation({
    mutationFn: (query: string) =>
      findStreakDrinker({ data: { keeperToken, who: query } }),
    onSuccess: (result, query) => {
      if (!result.ok) {
        setFound(null);
        setError(result.error);
        return;
      }
      setError(null);
      setFound(result);
      setFoundFor(query);
      setStreak(String(Math.max(1, result.storedStreak, result.liveStreak)));
    },
    onError: () => setError("Could not reach the fountain."),
  });

  const restoreMutation = useMutation({
    mutationFn: (input: { who: string; streak: number }) =>
      restoreStreak({ data: { keeperToken, ...input } }),
    onSuccess: (result) => {
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      setFound(result);
      toast.success(
        `Streak restored for ${result.username ?? result.mask}: ${result.before} → ${result.liveStreak}`,
      );
      void queryClient.invalidateQueries({ queryKey: ["faucet"] });
    },
    onError: () => setError("Could not restore that streak."),
  });

  const target = Number.parseInt(streak, 10);
  const targetOk =
    Number.isInteger(target) && target >= 1 && target <= STREAK_RESTORE_MAX;
  const busy = findMutation.isPending || restoreMutation.isPending;

  return (
    <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
      <h2 className="font-display text-xl font-semibold tracking-tight text-fg">
        Restore a streak
      </h2>
      <p className="mt-1 text-sm text-muted">
        For a drinker who lost their run through no fault of their own. Look
        them up by Lightning address or nickname, check it is the right
        person, then give the run back. It shows on the board at once, and
        they have today and tomorrow (UTC) to pour and carry it on.
      </p>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const query = who.trim();
          if (query.length < 3) return;
          findMutation.mutate(query);
        }}
      >
        <Input
          value={who}
          onChange={(e) => {
            setWho(e.target.value);
            setFound(null);
            setError(null);
          }}
          placeholder="name@wallet.com or nickname"
          autoComplete="off"
          spellCheck={false}
        />
        <Button
          type="submit"
          variant="secondary"
          disabled={busy || who.trim().length < 3}
        >
          {findMutation.isPending ? "Looking…" : "Look up"}
        </Button>
      </form>

      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}

      {found ? (
        <div className="mt-4 space-y-3 rounded-md bg-bg px-3 py-3 shadow-[var(--shadow-border)]">
          <div>
            <p className="font-mono text-sm text-gold">{found.mask}</p>
            {found.username ? (
              <p className="text-xs text-muted">@{found.username}</p>
            ) : null}
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
            {(
              [
                ["On the board now", days(found.liveStreak)],
                ["Stored run", days(found.storedStreak)],
                ["Best run on record", days(found.bestRun)],
                ["Last paid pour", found.lastPaidDay ?? "never"],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt className="text-[11px] text-subtle">{label}</dt>
                <dd className="font-mono tabular-nums text-fg">{value}</dd>
              </div>
            ))}
          </dl>
          <form
            className="flex items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!targetOk) return;
              restoreMutation.mutate({ who: foundFor, streak: target });
            }}
          >
            <label className="block flex-1">
              <span className="text-[11px] text-subtle">Give back</span>
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                max={STREAK_RESTORE_MAX}
                value={streak}
                onChange={(e) => setStreak(e.target.value)}
              />
            </label>
            <Button type="submit" disabled={busy || !targetOk}>
              {restoreMutation.isPending
                ? "Restoring…"
                : targetOk
                  ? `Restore to ${days(target)}`
                  : "Restore"}
            </Button>
          </form>
          <p className="text-[11px] leading-normal text-subtle">
            "Stored run" is the number the run had when it broke, unless they
            have drunk since. Totals and badges are not touched: Winter Lights
            still counts real paid days only.
          </p>
        </div>
      ) : null}
    </section>
  );
}
