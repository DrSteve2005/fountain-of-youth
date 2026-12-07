import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";
import { runScheduledUpkeep } from "@/lib/faucet-api";

/**
 * Settle pours the wallet never confirmed.
 *
 * A pour whose pay call timed out keeps its sats deducted and its day locks
 * held, because a timeout does not say the payment failed. This run asks the
 * wallet what actually became of each one and either records it as sent or
 * puts it back in the pot. See reconcilePendingPours.
 *
 * Scheduled in vercel.json. Vercel sends `Authorization: Bearer $CRON_SECRET`
 * on a cron invocation; nothing else may trigger it, so an unset or short
 * secret means the endpoint is closed rather than open.
 */
async function isCron(request: Request): Promise<boolean> {
  const secret = process.env.CRON_SECRET?.trim() ?? "";
  if (secret.length < 16) return false;
  const header = request.headers.get("authorization")?.trim() ?? "";
  const got = /^bearer /i.test(header) ? header.slice(7).trim() : "";
  if (!got) return false;
  const { timingSafeEqual } = await import("node:crypto");
  const { Buffer } = await import("node:buffer");
  const a = Buffer.from(secret, "utf8");
  const b = Buffer.from(got, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export const Route = createFileRoute("/api/reconcile")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        if (!(await isCron(request))) {
          return new Response("Not found", { status: 404 });
        }
        try {
          const result = await runScheduledUpkeep(await getSql());
          return Response.json(
            { ok: true, ...result },
            { headers: { "cache-control": "no-store" } },
          );
        } catch (err) {
          console.error("[reconcile]", err);
          return Response.json({ ok: false }, { status: 500 });
        }
      },
    },
  },
});
