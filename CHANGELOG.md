# Changelog

Technical changelog. The user-facing notes live at `/changelog` in the app.
Dates and version boundaries follow the in-app changelog. Symbol names refer to
`src/lib/faucet.ts` and `src/lib/faucet-api.ts` unless noted.

## Upgrading from 1.3

Run migrations `0023`–`0025` before deploying. `npm run build` applies them
when `DATABASE_URL` is set. Boot also runs idempotent schema guards
(`ensureGraceSchema`, `ensureHallowSchema`, `ensureFillBlockSchema`) that add
missing columns and run one-time backfills gated by flags on `faucet_pool`.

## Upgrading to 1.6.2

Run migrations `0027` and `0028` before deploying. `npm run build` applies them
when `DATABASE_URL` is set, and boot runs `ensureFarmForgiveSchema` and
`ensureRefusalSchema` as well, so both tables exist whichever lands first. No
backfill: an empty `faucet_farm_forgiven` means nothing is forgiven, and
refusal counts start from the deploy, so the first fortnight of the
`Turned away` table is partial by construction.

## Upgrading to 1.7.0

No migration. The release basin is replayed from `faucet_claims` on each claim
rather than stored, so there is no new column and no backfill. Deploying is
enough; the first UTC day after deploy starts with a full basin.

## [1.7.2] - 2026-12-06

One constant. The release basin was throttling harder than the budget
required. No change to pours, limits, odds, badges, streaks or the wallet,
and the day still pays the same 30%. No migration.

### Changed
- `RELEASE_BURST_MS` 2 h -> 3 h (`lib/faucet.ts`). The basin holds 3/24 of the
  day's budget rather than 2/24 — 375 sats instead of 250 at a 10,000 pot —
  and refills at the same rate, so the day's total is untouched.

  The first day of refusal counters said the 2 h basin was too tight for
  current traffic: 321 `day_filling` against 114 paid pours, and `day_closed`
  at zero. A zero there means the day's 30% was never exhausted, so everyone
  turned away was waiting on the basin alone while budget that nobody was
  allowed to drink expired at midnight — `releaseLevel` discards the overflow
  by design, so an unspent slice is not banked, it is gone.

  3 h rather than 4 h because the guards in `faucet-day.test.ts` draw the line
  there. At 4 h the hour after a keeper refill takes 21% of the day, over the
  20% that `does not let a keeper refill be drained in an hour` allows — which
  is the Winter Lights refill scenario exactly, and that one is announced in
  advance. At 5 h the two-hour ceiling in `cannot take more than the basin plus
  two hours of refill` goes too. At 3 h both hold.
- `lib/faucet-day.test.ts`: fixtures that carried the old brim. The constant
  assertion (now `holds three hours of the day's budget`, basin 375), the
  refill test (`at(2)` is 250 with a new `at(3)` at the brim), the replay
  arithmetic (245 -> 370) and the jackpot room case, which now derives from
  `BASIN` instead of hardcoding it.

## [1.7.1] - 2026-12-05

Presentation only. The share image, and four lines of copy on the claim card
that were saying too much or saying it wrongly. No change to pours, limits,
odds, badges, streaks, the basin or the wallet. No migration.

### Changed
- Share image is now `public/og-3.jpg`, pointed at by `SHARE_IMAGE` in
  `routes/__root.tsx`, which feeds both `og:image` and `twitter:image`. 1200x630,
  so the existing `og:image:width` / `og:image:height` are unchanged. The new
  filename is deliberate: every platform caches a scraped preview against its
  URL, and X has no manual flush since the card validator was retired, so
  overwriting `og.jpg` would have left the old banner in feeds for days.
  `og.jpg` stays in `public/` so previews already cached against it keep
  resolving.
- `pour.remain` no longer names the pot balance: `{claimed} claimed · {remain}
  remain in the spring.` becomes `{claimed} claimed.` (EN, ES, MS), and
  `claim-card.tsx` drops the `remain` argument. The pot is on the page already,
  in `StatsRow`, the pot badge, the embed and `/api/pot`; the success card was
  the fourth place it appeared. The key keeps its name.
- The lifetime total is gated behind `pour.drinks > 1`. On a first drink it
  restated the figure already set in 60px directly above it. `drinks` is
  `priorRow.drink_count + 1`, so 1 means no drinker row existed before this
  pour — a true first drink, not the first today.
- The jackpot-odds chip is gated behind `pour.jackpotBoostPct > 0`, matching
  the gate `payoutBoostPct` already had beside it. It rendered
  unconditionally, so every drinker without a streak was told `Jackpot +0.0%`.

### Fixed
- `claim.streakWaiting` claimed a streak was being held when none was. It shows
  when `lookupDrinker` returns `found` with `streak === 0`, which means
  `liveStreak` has already applied the freeze log and any grace token and let
  the run lapse — so `Streak waiting · drink today to continue` promised a
  resume that cannot happen; today's drink starts again at day 1. Now `No
  streak · drink today to start one`, and the ES and MS strings to match. This
  puts it in the same voice as `claim.first`, which the no-history branch
  already showed.

## [1.7.0] - 2026-12-04

The day's 30% is no longer available all at once. It now sits in a basin that
fills at a steady rate across the UTC day and holds at most two hours' worth,
so the day cannot be taken by whoever is awake at the reset. No change to the
pour bands, the jackpot, the odds, the streaks or any badge.

The problem: `DAILY_POT_SLICE` was a day-long envelope with nothing governing
the rate, so the entire 30% was claimable at 00:00 UTC — 01:00 CET — and was
being spent inside one or two hours. Every visitor after that met
`day_closed` for the rest of the UTC day. Traffic is split between Nigeria
(UTC+1) and the United States (UTC-5..-8), so that window is the middle of the
night for one and late evening for the other, and the hours when either
audience is actually awake were reliably dry.

### Added
- `DAY_MS`, `RELEASE_BURST_MS` (2 h) and `RELEASE_FLOOR_POURS` (5), with
  `releaseBurstSats(dayBudget)` giving the basin's capacity: two hours of the
  day's budget, floored at five minimum pours so a small pot still holds a
  puddle worth arriving for. The floor raises what may stand at once, never
  the day's total.
- `releaseLevel(dayBudget, dayStart, now, pours)` — the basin. Fills at
  `dayBudget / DAY_MS`, caps at `releaseBurstSats`, and every pour in `pours`
  takes its own size out of it. Anything that would overflow is discarded, and
  that discard is the mechanism: an idle night cannot bank the night's sats
  for the first arrival at dawn. It takes `PourMark[]` (today's paid ordinary
  pours, oldest first) and is a pure function, so it is tested exactly without
  a database.
- `todayOrdinaryPours(sql, dayStart)` (`faucet-api.ts`) supplies those marks:
  `created_at` and `amount_sats` for today's paid non-jackpot claims. Bounded
  by `MAX_CLAIMS_PER_DAY`, so at most a few hundred rows. This is one extra
  query per claim and per reservation.
- `dayBudgetLeft(...)` — the 30% bound on its own, which `dayOrdinaryRoom`
  previously computed inline.
- `dayExhausted(...)` — true only once the whole day's 30% is gone. An empty
  basin is not a spent day, and conflating the two would tell a visitor at
  noon to come back tomorrow when the next sats were minutes away.
- `msUntilNextPour(...)` and `formatFillWait(ms)` — how long until a whole sip
  has collected, and that figure in words. Derived from the basin level, so it
  cannot under-quote.
- `minOrdinaryPour(potSats)` (the common band's floor) and `dayPourFloor`,
  which clamps it to the basin's capacity. Without the clamp a pot whose
  smallest sip exceeded its basin would refuse every drink forever.
- `day_filling` joins `RefusalReason`, so `faucet_refusals` separates "wait a
  few minutes" from "the day is over". The split is the measurement that says
  whether `RELEASE_BURST_MS` wants widening.

### Changed
- `dayOrdinaryRoom` is now `min(dayBudgetLeft, releaseLevel)` and takes the
  day's pours, `dayStart` and `now`. Unchanged while the pot is under
  `SMALL_POT_FREE`: the 30% day is still off and the room is still infinite.
- `dayHasRoom(room, floorSats)` takes a floor, and the claim gate passes
  `dayPourFloor` rather than `MIN_CLAIM_SATS`. `fitOrdinaryPour` shrinks a
  pour to the room left, so a 24-sat basin would have paid a minimum sip,
  relabelled it common via `tierForAmount`, and flattened every band the pour
  schedule draws. Waiting the few minutes for a whole sip keeps the two
  schedules from fighting. Pours above that floor are still shrunk to fit;
  that is deliberate, and at a small pot with real traffic it is why the
  average sip sits below the band average. The alternative — refusing instead
  of shrinking — serves fewer people at full size, and reach matters more here
  than sip size.
- `reservePour` re-checks against the basin under the `faucet_pool` row lock
  instead of against the whole day's budget. Whichever claim commits first is
  in the replay the next one reads, so two pours racing inside one slice
  cannot both take it.
- The claim gate and the reservation's `cap` path both branch on
  `dayExhausted`: a spent day keeps "Today's spring has run its course", an
  empty basin says "The spring is filling. Come back in ...". Both hold the
  streak. Being turned away by our own release schedule must not cost anyone a
  run they would otherwise have kept.

- The boards no longer spell their tier out in words. `leaderboard.tsx` drops
  `t("animal.*")` from the row subline, which served the sats, streak and
  guides tabs alike; the guides column drops `t("guide.*")`; `donorboard.tsx`
  drops `t("donor.*")`. Every row already carries the matching mark in the
  circle beside the name, so the word was saying a second time what the icon
  says. Where the subline is now empty — no pours, no fills — the element is
  not rendered at all rather than left as a blank line. `GuideMark` keeps the
  word in its `aria-label` and `title`: that one is not on screen, and without
  it the icon is unlabelled for a screen reader. `AnimalBadge` keeps its label
  too, since the claim card is not a board. `animalLabel` in `faucet.ts` has
  no callers and did not before this change.

### Fixed
- `getKeeperWatch` (`faucet-api.ts`) aliased the refusals query's bucket as
  `window`, a reserved word, so Postgres rejected the whole handler and the
  watch panel came up empty and never refreshed. Both occurrences are now
  quoted as `"window"`, which leaves the JSON key and the `WatchRefusal` type
  unchanged. The other four watch queries were checked and are clean. No data
  was lost; the panel simply could not read it. Fixed on 2 December, before
  1.6.2 reached `main`, so it ships here.
- `dailyPourBudget`'s doc comment said "Fifteen percent of the pot" while
  `DAILY_POT_SLICE` has been 0.3 since 1.4.6.

### Rejected
- A daytime-weighted release curve, giving the hours 06:00–22:00 UTC four
  times the weight of the rest. It suits a Europe-and-Nigeria audience and
  actively harms a Nigeria-and-United-States one: the throttled window would
  have been 22:00–05:00 UTC, which is 17:00–midnight Eastern, prime US
  evening. With those two regions there is no hour when nobody is awake, so
  flat is the only weighting that does not pick a favourite.
- Two fixed fills a day at 10:00 and 23:00 UTC, one aimed at each region. It
  keeps the fills-and-rests character of the site, but it leaves two moments
  worth camping instead of none.
- A first implementation that measured everything released since midnight
  minus everything spent, capping the result at the basin size. It reads like
  a basin and is not one: with no brim, an idle stretch accumulates silently
  and the cap only limits a single pour, not the rate. Under test, 200
  claimants in one instant took 3,160 sats against a 500 sat allowance, and a
  70,000 sat refill at 20:00 was 79% drained within two hours — the original
  bug, moved from 01:00 CET to "whenever the spring has been quiet", and worst
  of all on a refill day. Replaced by the replayed level, under which the same
  two tests give 500 sats and 16%.

## [1.6.2] - 2026-12-02

The gate now counts what it turns away, the keeper can clear one connection's
history by hand, and the watch shows clusters over the whole book instead of
losing them after a fortnight. The farm window stays at fourteen days. No
change to the pour bands, the daily cap, the odds or any badge.

### Changed
- `FARM_WINDOW_MS` (new, `faucet.ts`) holds the farm window, which `farmMark`
  previously carried as a local 14-day constant. The value is unchanged at 14
  days; it moved so the gate and the watch read the same number, and so the
  reasoning lives beside it. A 40-day window was written and reverted: it does
  make patient farming expensive — the old window resets every fortnight, so a
  farmer takes two fresh addresses, waits it out, and repeats, around 52
  addresses a year all legal under the cap — but `ip_hash` is a hash of the
  whole address, so every person behind one carrier-grade NAT address is a
  single connection here. Nigeria's IPv6 adoption is about 5%, so nearly all
  Nigerian mobile traffic arrives over shared IPv4, and a 40-day window closes
  such a line to new addresses more or less permanently. Since `farmMark`
  exempts any address that has ever been paid, the entire cost of a longer
  window falls on first drinks — on newcomers, who are the point of the
  faucet — while anyone on IPv6 gets a near-unique, rotatable hash and barely
  feels the cap at all. Not worth it without numbers, hence `faucet_refusals`
  below. `IP_DRINKS_PER_DAY` and `farmPuzzleBits` are untouched.
- `getKeeperWatch`: the `clusters` list is counted over the whole book instead
  of the trailing fourteen days. A connection that got three or more addresses
  through used to vanish from the watch two weeks later, which is exactly when
  it was worth looking at. `WatchCluster` gains `recent` (pours inside the old
  14-day window, so a dormant cluster reads as dormant), `firstAt` and
  `forgivenAt`. The row join is bounded at 400 rows now that it is unbounded in
  time; masks were already capped at 8 per cluster and clusters at 12.
- `getKeeperWatch`: the per-pour `siblings` figure in `today` uses the gate's
  own 40-day horizon rather than the watch's 14-day one, so the number shown
  beside a pour is the number the gate decided on.
- `components/keeper-watch.tsx`: the Shared connections copy says the count is
  over the whole book and the gate looks back fourteen days, and each cluster
  shows `addresses · pours · N in 14d` with a first-to-last date range.
- `components/leaderboard.tsx`: the grace-token shield is gone from the streak
  tab, leaving the flame and the day count. `Shield` dropped from the `lucide`
  import; it had no other use. The mechanic is untouched and still announced
  where it can be acted on — `claim.graceReady` on the drink card while a token
  is held, `pour.graceUsed` and `pour.graceEarned` after a pour. A stranger's
  grace day was never actionable, and the column is read at a glance.
  `LeaderEntry.graceToken` stays on the type and in the board query, now unread
  by the UI.

### Added
- Migration `0028_refusals.sql`: `faucet_refusals (day date, reason text, n
  integer, primary key (day, reason))`, with `ensureRefusalSchema` running the
  same DDL at boot. `noteRefusal` upserts a count at each gate that turns a
  pour away: `farm_closed`, `fresh_closed`, `ip_day_limit`, `dest_day_limit`,
  `token_cooldown`, `pow_failed`, `day_closed`, `spring_dry`. It swallows its
  own errors — a counter must never cost anyone a pour — and runs only on the
  refusal path, so a successful pour pays nothing for it. Counts only: a day, a
  reason and a number, no address and no connection hash, so Privacy needs no
  change. The geo-block refusal is deliberately not counted, since it returns
  before any database work by design.
- `getKeeperWatch` returns `refusals: WatchRefusal[]` — reason, today, and the
  same trailing fourteen days as the rest of the watch — rendered as a `Turned
  away` table in `components/keeper-watch.tsx` above Shared connections. This
  is the denominator the watch never had: `ip_day_limit` and `farm_closed`
  climbing while `New today` stays flat is the limits eating newcomers, which
  previously looked exactly like a quiet week.
- Migration `0027_farm_forgive.sql`: `faucet_farm_forgiven (ip_hash primary
  key, forgiven_at timestamptz)`. One row per forgiven connection.
  `ensureFarmForgiveSchema` runs the same DDL at boot, so the file is safe to
  apply before or after deploy.
- `forgiveFarmLine` (`faucet-api.ts`), keeper-gated through `keeperMatches` like
  the fill-block functions. It takes the six-character tag the watch shows and
  resolves it to a full `ip_hash` server-side with a `like` prefix match, so no
  connection hash is ever sent to the browser. The tag is hex-validated; a
  prefix matching two lines forgives nothing and says so rather than guessing.
  Upsert sets `forgiven_at = now()`, so forgiving twice is a reset, not an
  error.
- `farmMark` floors its window at a line's `forgiven_at`:
  `created_at >= greatest(since, coalesce(forgiven_at, to_timestamp(0)))`, as a
  subselect inside the existing count rather than a second query, since this
  runs on every challenge and every pour. Forgiveness is scoped to the farm cap
  alone — `takeDayLock` and `IP_DRINKS_PER_DAY` still hold, so a forgiven line
  cannot take more than two pours a day either way, and it is a point in time,
  not an exemption: the line gets two addresses again and the gate closes
  behind them.
- A per-cluster button in `components/keeper-watch.tsx` ("Forgive this line", or
  "Forgive again" once `forgivenAt` is set), wired in `routes/index.tsx` through
  `forgiveLineMutation`, which invalidates the `keeper-watch` query and toasts
  the outcome. The props are optional, so the component still renders read-only
  without them.

## [1.6.1] - 2026-11-30

The jackpot streak boost now works at every pot size, and the well draws water
instead of hairlines. No schema change, no new limits, no change to the daily
cap or the band schedule.

### Fixed
- `jackpotChance` clamped the boosted value back to `JACKPOT_MAX_CHANCE` after
  applying the streak multiplier. Whenever `base` already sat on that ceiling —
  any pot at or under 16,000 sats — the entire boost was discarded, and between
  16,000 and 24,000 it was partly discarded, while `components/claim-card.tsx`
  and `DrinkerPreview` went on advertising the full `jackpotBoostPct`. A
  30-day streak on a 9,000-sat pot was shown "+30%" and had the same odds as a
  first-timer. The ceiling now rises with the streak, so the advertised number
  is the real one. Small pots move (5% to 7.5% at a maxed 50-day streak on
  9,000; 4% to 6% on 20,000); mid and large pots are unchanged (0.8% to 1.2%
  on 100,000, 0.2% to 0.3% on 1,000,000). `payoutBoostPct` was never affected.
- The water arcs in `components/faucet-well.tsx` ran from the finial straight
  through the upper bowl down to the mid bowl, so the upper bowl was fed by
  nothing and the cascade read as three strings crossing the stonework.

### Changed
- Water in `components/faucet-well.tsx` is a three-tier cascade: finial to
  upper bowl, upper rim to mid bowl, mid rim to basin. Each tier is a `Stream`
  of three stacked strokes — a soft halo, a gold body on the new `stream`
  gradient, and a travelling bright core (`.stream-core`, `aureus-stream` in
  `styles.css`). `pouring` halves the core's dash cycle (0.8s to 0.4s) and
  lifts the halo and body opacity, which is what replaces the old
  `opacity={pouring ? 0.9 : 0.55}` feedback. The 2px `url(#brass)` arcs are
  gone. Each tier is drawn before the bowl it pours into, so the z-order
  reads as water entering a basin.
- Falling coins spawn at the mid bowl instead of the finial. `COINS` is three
  lanes at 41 / 59 / 64 percent, clear of the pedestal foot (x 148-172) so
  they land on open liquid rather than stonework, and `aureus-drip` runs
  55% to 83% in place of 26% to 82%. `.drip-coin-fast` 0.85s to 0.6s to keep
  the speed over the shorter fall. `LANTERNS` moved to matching lanes.
- `.stream-core` added to the `prefers-reduced-motion` block, with
  `stroke-dasharray: none` beside it so a stopped core renders as a solid
  line and not a frozen dashed one.
- `lib/faucet-streak.test.ts`: the assertion `jackpotChance(50, 10_000) <=
  0.05` encoded the old ceiling verbatim and now bounds at `0.05 * 1.5`, with
  a line asserting the boost actually moves the number on a small pot.
- Version stamps aligned to v1.6.1: `faq.kicker` and `know.kicker` in all
  three locales, and the Terms kicker. `faq.updated` and the Terms effective
  date are 30 November 2026. No wording changed — the FAQ already said a
  streak "multiplies jackpot odds by up to 1.5x", which the fix above makes
  true for the first time, and neither page ever quoted an absolute ceiling.

### Added
- `lib/faucet-jackpot.test.ts`. The load-bearing test asserts, across eight pot
  sizes and six streak lengths, that `jackpotChance(streak, pot) /
  jackpotChance(0, pot) - 1` equals `jackpotBoostPct(streak)` exactly — the
  claim card's number is true by construction, and a future clamp cannot
  silently eat it again. Also pins the small-pot and large-pot values, bounds
  everything by the boosted ceiling, and checks the odds rise with the streak.

## [1.6.0] - 2026-11-26

Malay, the Winter Lights event, and the repo cleanup. No change to pours,
limits, odds or the wallet. One new column on `faucet_drinkers` (`is_xmas`, default
false).

### Added
- Malay (`ms`). Strings live in `src/lib/copy-ms.ts`, the language switch shows
  EN / ES / MS, and a browser set to Malay is picked up automatically.
- Winter Lights, 1 to 25 December 2026 (UTC). Window constants and helpers are
  in `lib/faucet.ts` (`XMAS_FROM`, `XMAS_UNTIL`, `isXmasSeason`).
  - Candle badge: three paid days in a row inside the window. `xmasPaidRun`
    counts only event days; `claimSats` checks it after the payout inside a
    `try`, like the Guide credit, so a bookkeeping failure never turns a paid
    pour into an error. Fills do not count. No change to `rollPour`.
  - Schema: `faucet_drinkers.is_xmas boolean not null default false`, added by
    `ensureXmasSchema` once per server instance (no migration file).
  - Meter: `xmasReferralCount` counts `faucet_referrals` rows created inside
    the window. `xmasRefillSats` turns that into the final refill: 10,000 sats,
    plus 3,000 for every 10 invites, capped at 70,000. Public count only. The
    keeper pays the refill by hand. New fields `FaucetState.xmasOpen` /
    `xmasReferrals`, `LeaderEntry.xmas`, `DrinkerPreview.xmas` / `xmasDays`,
    `ClaimOk.xmas` / `earnedXmas`.
  - UI: candle icon (`components/candle-icon.tsx`), an event card with the
    meter on the home page, a FAQ section, and a light blue (`--color-ice`)
    spinner and bar in the puzzle box while the event runs.
  - Tests: `lib/faucet-xmas.test.ts`.

### Changed
- Share and home-screen tags now come only from `src/routes/__root.tsx`. The
  Grok head injector used to strip `og:description`, `og:url`, `og:site_name`,
  `og:type` and the `twitter:*` tags and add its own, so link previews had no
  description.
- New static `public/manifest.webmanifest` with the existing 192 and 512 px
  icons. The old `/__grok/manifest.webmanifest` and `apple-touch-icon` pointed
  at `/__grok/icon-180.png`, which was never deployed.
- `npm` scripts call Vite directly (no `with-app-env.mjs` wrapper).

### Removed
- `https://grok.com/grok-app-builder/extensions.js`, which the injector added
  to every page.
- The Grok PWA layer: `scripts/grok-pwa-*`, `scripts/install-page.html` (the
  `?install=1` page), `server/` and `src/lib/og/site.json`.
- Unused Grok template code: `src/lib/auth/` (Better Auth, never mounted),
  `src/lib/app-data/`, `src/lib/multiplayer/`, the preview host bridge,
  `migrations/auth/` (opt-in, never applied) and the sandbox scripts (preview,
  browser smoke, brand check, sign-out plan, auth invariant, app env).
- 36 unused packages, including `better-auth`, `jose`, `kysely`, `recharts`,
  `playwright`, `zustand` and 20 `@radix-ui/*` packages. `package-lock.json`
  pruned to match.
- `VITE_AUTH_ENABLED` and `GROK_AUTH_CLIENT_SECRET`. Nothing reads them.

### Fixed
- `npm test` passes again. The migration test expected an empty
  `migrations/` folder, and the PWA tests checked Grok platform output.

## [1.5.3] - 2026-11-21

### Added
- Guide badge (invite links). Run migration `0026_referrals.sql` (or let boot
  do it: `ensureReferralSchema` runs the same DDL once per server instance).
  - Schema: `faucet_drinkers.ref_code` (unique, nullable) and a new
    `faucet_referrals (referred_hash primary key, referrer_hash, created_at)`
    table with an index on `referrer_hash`. The primary key means an address
    counts for one guide, once.
  - Codes: `makeRefCode` / `parseRefCode` in `lib/faucet.ts`. Eight characters
    from a 31-symbol alphabet with no `0`/`o`/`1`/`l`/`i`, from
    `crypto.randomBytes`. Not derived from the address. Minted lazily by
    `ensureRefCode` in `lookupDrinker` and after a paid `claimSats`; a unique
    index collision rolls a new code (up to four tries).
  - Credit: `claimSats` takes an optional `ref`. `recordReferral` runs only
    when the address had no `faucet_drinkers` row before this pour (its first
    paid drink), and refuses an unknown code, a self-referral, or a drink from
    an `ip_hash` the guide has a paid claim on. It runs after the payout and
    inside a `try`, so a bookkeeping failure never turns a paid pour into an
    error.
  - Levels: `GUIDE_LEVELS`, `guideTier`, `nextGuideLevel`. Scout 1, Guide 3,
    Pathfinder 10, Cartographer 21. Cosmetic only: no change to `rollPour`,
    limits or odds.
  - Counts: `referral_count` subquery on the board queries in `readBoards` and
    in `lookupDrinker`. New fields `LeaderEntry.referrals`,
    `DrinkerPreview.referrals` / `refCode`, `ClaimOk.referrals` / `refCode` /
    `invited`.
  - Client: `RefCapture` in `routes/__root.tsx` stores `?ref=` in
    `localStorage` (`REF_KEY`, 30-day `REF_TTL_MS`) and strips it from the URL
    with `history.replaceState`. `index.tsx` sends it with the claim and clears
    it after any successful pour.
  - UI: `GuideMark` / `GuideIcon` in `components/leaderboard.tsx` (lucide
    Footprints, Signpost, Compass, Map), rendered through `Marks`.
    `InviteLink` in `components/claim-card.tsx`, shown in the drink card once
    an address is found and in the pour popup. Links always use
    `SITE_ORIGIN`, never a preview host.
  - Guides board: a fourth tab in `components/leaderboard.tsx`, between
    Streaks and Basin. `readBoards` returns `boardGuides` (new
    `FaucetState.boardGuides`): top 10 referrers from `faucet_referrals`
    grouped by `referrer_hash`, ties to whoever reached the count first
    (`max(created_at)` ascending). Tab labels drop to `text-xs` below `sm` so
    four fit on a phone.
  - Drink card and return-pour popup show `InviteLink compact` (one line);
    the full box is only on the first pour.
  - Copy: `guide.*`, `guides.*`, `board.guides` and `faq.guide.*` keys,
    English and Spanish. Tests in `lib/referral.test.ts`.

### Changed
- Privacy and Terms (effective 2026-11-21): describe the invite code, the
  stored referral link and the local-storage code; Terms add the Guide badge
  rule. Version labels bumped to v1.5.3.

### Fixed
- Terms said a connection gets eight paid drinks per UTC day. The code
  (`IP_DRINKS_PER_DAY`) allows two. The Terms now say two.

## [1.5.2] - 2026-11-20

### Added
- Country block: `src/lib/geo-block.ts` (`BLOCKED_COUNTRIES`, `isBlockedCountry`,
  `GEO_BLOCKED_MESSAGE`) with tests in `geo-block.test.ts`. Defaults to `RU`
  and `KP`. `createChallenge` and `claimSats` call `clientCountry()` (the
  `x-vercel-ip-country` header, set by Vercel) and refuse before any database
  work or payout. A missing header is treated as not blocked, so local dev works.

### Fixed
- End-of-day jackpot window. `claimSats` rolled a pour, and `reservePour`
  refused any non-jackpot pour that would push the day's ordinary total past
  `dailyPourBudget`, while a jackpot skipped that check. When less than the
  smallest ordinary pour was left, every ordinary roll was refused and the only
  roll that could succeed was the jackpot. The progress bar made the window
  visible, and refused attempts cost only a puzzle, so people waited and
  retried. Now `claimSats` computes `dayOrdinaryRoom` up front, rests the day
  for everyone once less than `MIN_CLAIM_SATS` is left (`dayHasRoom`), and
  shrinks an ordinary pour to the room left (`fitOrdinaryPour`) instead of
  refusing it, relabelling its tier with `tierForAmount`. The jackpot roll is
  unchanged. `reservePour` still enforces the cap as a race backstop. Covered
  by `lib/faucet-day.test.ts`.

### Changed
- Legacy closed for good: `LEGACY_LIMIT` in `lib/faucet.ts` is now `0` (was
  `100`). The award in `claimSats` (`legacy_awarded < LEGACY_LIMIT`) never
  matches, and the backfill in `ensureLegacySchema` has no slots left, so a
  fresh database cannot hand the badge out again. Existing `is_legacy` rows
  are untouched and stay on the board. `lib/legacy-closed.test.ts` guards the
  value. FAQ (English and Spanish, `faq.legacy.body`) and Terms reworded.
- Dolphin tier icon (`DolphinIcon` in `components/leaderboard.tsx`) replaced
  with a 24x24 stroke icon (six paths, `stroke="currentColor"`, width 2, round
  caps and joins). It renders through `AnimalMark` like the Fish and Whale
  icons, so size and the circle behind it are unchanged. Supersedes the
  1.5.1 pixel-art dolphin.
- `clientIp()` no longer trusts `cf-connecting-ip`. With DNS-only Cloudflare
  anyone could send that header and get a new identity per request, which
  weakened the per-IP limits. Order is now `x-vercel-forwarded-for`,
  `x-real-ip`, then the last `x-forwarded-for` entry. If the site is ever
  proxied through Cloudflare, revisit this.
- Privacy and Terms (effective 2026-11-20): name Vercel, Neon and Cloudflare,
  describe the country check, add an 18+ rule, the sanctions rule and a VPN
  clause. Version labels bumped to v1.5.2.

## [1.5.1] - 2026-11-09

### Added
- "Good to know" page (`routes/know.tsx`, `know.*` keys in `lib/copy.ts`, English
  and Spanish) for people new to bitcoin: do not leave a stack on an exchange or
  in a hot wallet, and Lightning here is spending money, not a vault. Linked
  from the footer.

### Fixed
- Wallet host failures are no longer reported as a bad address
  (`lib/lightning-body.ts`). `parseLightningBody` returns `undefined` for a
  non-JSON body such as an HTML error page, and `invoiceFailureMessage` maps
  that to `INVOICE_PAGE` ("That wallet sent a page instead of an invoice. The
  address was not rejected."). `lnurlProblem` maps LUD-06 `ERROR` replies:
  an unknown user becomes `ADDRESS_MISSING`, an amount complaint gets its own
  message, and anything else becomes `INVOICE_SOFT`.
- Payout failures say what happened (`payFailureMessage`). An empty or
  unreachable spring wallet returns `WALLET_LOW` or `PAY_OFFLINE`, and a slow
  wallet returns `PAY_SLOW`. Each message states that the visitor's address is
  fine. Covered by `lib/lightning-body.test.ts`.
- Falling coins in `components/faucet-well.tsx` (`.drip-coin` in `styles.css`)
  animate again. After the Hallow season closed they sat still at the spout and
  now drop into the basin.
- The dolphin tier mark in `components/leaderboard.tsx` (`DolphinIcon`) now
  draws a dolphin: beak, dorsal fin and tail.

## [1.5.0] - 2026-10-24

### Added
- Keeper watch: `getKeeperWatch` server fn, `KeeperWatch` / `WatchDay` /
  `WatchPour` / `WatchCluster` types, `components/keeper-watch.tsx`. Keeper-only.
  Per-day counts of pours, addresses, connections and first drinks, plus
  clusters of connections that drank from three or more addresses. A connection
  tag is the start of a hash, never the raw IP.
- Farm limit: `FARM_ADDRESS_CAP = 2` other paid addresses per connection over
  14 days. A third new address is rejected. Addresses that already drank are
  unaffected.
- `farmPuzzleBits(base, siblings, fresh)`: new addresses on a busy connection
  solve a heavier puzzle (+1 / +2 / +3 bits, capped at 22).
- `freshDayBudget()`: first drinks share `FRESH_DAY_SHARE` (1/3) of the day's
  ordinary budget. The rest is reserved for known addresses.
- `rollPour(maxPayable, streak, allowJackpot, commonOnly)`: new addresses roll
  from the common band only and cannot hit the jackpot.

## [1.4.9] - 2026-10-20

### Changed
- `POW_DIFFICULTY` 18 → 19 (`lib/pow.ts`).
- Halloween badge now requires `HALLOW_STREAK_DAYS = 3` consecutive paid UTC
  days inside October (`hallowPaidRun`, `isHallowSeason`). Pre-October streaks
  do not count. Held (unpaid) days do not count.
- One-time cleanup passes, each gated by a `faucet_pool` flag:
  `undoOneDrinkHallow` (`hallow_one_undone`), `stripHallowOutsideOctober`
  (`hallow_october_only`), `grantOctoberHallow` (`hallow_october_grant`),
  `stripHallowWithoutPaidRun` (`hallow_paid_only`). Marks that never met the
  rule are removed and valid ones restored.

### Added
- Share-link preview card.

## [1.4.8] - 2026-10-17

### Changed
- `dailyCapApplies()` is false below `SMALL_POT_FREE = 1_000` sats, so a tiny
  pot can be emptied. At or above the threshold the daily cap applies.

## [1.4.7] - 2026-10-16

### Added
- One jackpot per UTC day. Jackpot payouts are excluded from the ordinary
  daily cap (`paid.ordinary` vs `paid.all`). Keeper shows a separate bar and a
  reset countdown. `dayJackpotClaimed` / `dayJackpotSats` on the wallet status.
- Countdown to 31 October until the window closes.

### Changed
- Pour reservation is transactional. The reserve step runs in
  `sql.transaction` with `SELECT ... FOR UPDATE` on `faucet_pool`, checks the
  daily cap, decrements `balance_sats` / `wallet_sats` and inserts the claim
  before the Lightning payment is sent. `undoPourReserve()` restores the pot if
  the payment fails, so concurrent requests cannot spend the same sats twice.
- `db.ts`: `Sql.transaction(fn)` on both backends (pg Pool with
  BEGIN/COMMIT/ROLLBACK, PGlite native transaction).
- `clientIp()` resolves the address from the host's headers in order:
  `cf-connecting-ip`, first `x-vercel-forwarded-for`, `x-real-ip`, last
  `x-forwarded-for` entry. Per-connection limits key on this, so a visitor
  cannot mint a new connection with a spoofed header.

## [1.4.6] - 2026-10-14

### Changed
- `DAILY_POT_SLICE` 0.15 → 0.30. Keeper cap bar added. Jackpots excluded from
  the cap.

## [1.4.5] - 2026-10-13

### Added
- Halloween event: `faucet_drinkers.is_hallow`, `hallowOpen` on pool state,
  `hallow` / `hallowDays` on leaderboard and drinker types, `hallowProgress()`.
  Closes 1 November. Badges persist.
- Keeper address blocklist: `faucet_fill_blocks` (`address_norm`,
  `address_hash`), `normFillAddress()`, `isFillHashBlocked()`,
  `refuseBlockedFill()`. Blocked addresses cannot fill. Drinking is unaffected.
  The list starts empty.

### Fixed
- Pressing pour on a dry day no longer revives a broken streak
  (`trustedLastDrink()` checks the last paid day, not the last held day).

## [1.4.1] - 2026-09-03

### Changed
- Streak boost on ordinary sips: `payoutBoostPct()` is +1% per day, capped at
  +25% (`boostNormalPour`). Streak also multiplies jackpot odds by up to 1.5×
  (`JACKPOT_STREAK_PER_DAY = 0.01`, `JACKPOT_STREAK_CAP = 0.5`).
- Jackpot odds are expected-value based. `jackpotChance(streak, potSats)`
  targets `JACKPOT_EV_SATS = 80`, clamped to `[0.002, 0.05]`, so a fat well
  gets rarer, larger jackpots. Jackpot stays 10% of the live pot.
- `pourSchedule()`: ordinary sips scale with `SIP_SQRT_K * sqrt(pot)` and are
  capped at `SIP_JACKPOT_SHARE = 0.45` of the jackpot. Band floor is
  `MIN_CLAIM_SATS`.
- Daily cap replaces the flat `MAX_SATS_PER_DAY`: `dailyPourBudget()` is
  `DAILY_POT_SLICE` (0.15 at this version) of the pot.
- `IP_DRINKS_PER_DAY` 4 → 2.
- Streak board (`streakBoardSince`) lists every live streak, including day one.

## [1.4.0] - 2026-09-03

### Added
- EN/ES switch: `lib/i18n.tsx`, `lib/copy.ts`, `Lang = "en" | "es"`,
  `LANG_KEY = "fountain-lang"`. `formatSats(n, locale)`.
- Embed and public API: `routes/embed.tsx` (`/embed`, `?widget=1`),
  `components/pot-badge.tsx`, `routes/api/pot.ts` (`GET /api/pot`, `OPTIONS`
  preflight). Response headers: `Access-Control-Allow-Origin: *`,
  `Cache-Control: public, max-age=20`. Body is `PublicPot`: `balance`,
  `jackpotSats`, `claimCount`, `flowing`, `sealed`, `maintenance`, `updatedAt`.
- Grace day: `GRACE_EVERY = 7`, `faucet_drinkers.grace_token`. One miss spends
  the token, two misses wipe the streak. Re-earned at 14, 21, and so on.
  `shouldBackfillGrace()` + `backfillGraceOnce()` grant one token to live 7+ day
  streaks, once (`grace_backfilled`).
- Dry-pot freeze: days the spring cannot pay do not break streaks.
  `withDryFreeze()` folds `spring_dry_from` / `spring_dry_log` into the same
  freeze math as maintenance. `StreakFreeze.ranges` / `freezeRanges()` keep
  earlier closed windows. Pressing pour on a dry day holds the streak without
  paying sats or spending grace.

### Migrations
- `0023_grace_token.sql`: `faucet_drinkers.grace_token boolean`.
- `0024_grace_backfill.sql`: `faucet_pool.grace_backfilled boolean`,
  `streak_freeze_log jsonb`.
- `0025_dry_freeze.sql`: `faucet_pool.spring_dry_from text`,
  `spring_dry_log jsonb`.

## [1.3] - 2026-09-01

Baseline for this changelog.

- Basin: all-time leaderboard of fills by sats.
- Fill notice on the fountain. Paid fills list on the basin even if the invoice
  sheet is closed.
- Drink flow discloses the proof-of-work step, shows progress, can be cancelled.
- "Resting until tomorrow" uses the UTC day, not a rolling 24 h.
- `MAX_CLAIMS_PER_DAY` 200 → 500.
- `POUR_1000` badge for the 1,000th paid pour.
- Jackpot 5% → 10% of the pot, odds unchanged.
- `IP_DRINKS_PER_DAY` 8 → 4.
- Dolphin tier at 5,000 lifetime sats.
