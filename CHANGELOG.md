# Changelog

The technical record of every release, newest first. The player-facing notes
are at [`/changelog`](https://getfountainofyouth.net/changelog) on the site;
dates and version boundaries follow them.

Each release opens with a short summary, then only the sections it needs,
always in this order:

- **Upgrading**: what to run or set when deploying it
- **Security**, **Added**, **Changed**, **Fixed**, **Removed**
- **Unchanged on purpose**: what a reader might expect to have changed, and
  why it did not
- **Rejected**: ideas weighed for the release and turned down, with the reason

Symbol names refer to `src/lib/faucet.ts` and `src/lib/faucet-api.ts` unless
noted. File paths are as they were at the time of each release.

## Releases at a glance

| Version | Date | What changed |
| --- | --- | --- |
| [1.8.1](#181---2026-12-19) | 2026-12-19 | Added ban hammer: the keeper can ban a wallet domain for 6 hours, a day or 30 days, and the watch counts pours by domain |
| [1.8.0](#180---2026-12-18) | 2026-12-18 | Stats move to their own box in the header, with a longest streak; new drinkers need a name@host address |
| [1.7.9](#179---2026-12-14) | 2026-12-14 | A hand-drawn fountain by @GoldfishThumb1, with flowing water and coins that pour while you claim |
| [1.7.8](#178---2026-12-14) | 2026-12-14 | The pot shows what the wallet can actually pay; tests and translations get their own folders |
| [1.7.7](#177---2026-12-13) | 2026-12-13 | Fewer database reads per page view, to stay inside Neon's free allowance |
| [1.7.6](#176---2026-12-12) | 2026-12-12 | German and Swedish, a translation feedback tab, and keeper streak restore |
| [1.7.5](#175---2026-12-10) | 2026-12-10 | A drawn site mark and new badge icons |
| [1.7.4](#174---2026-12-08) | 2026-12-08 | Routing fees charged to the pot, and a wallet balance that refreshes itself |
| [1.7.3](#173---2026-12-07) | 2026-12-07 | Security: unconfirmed payouts reconciled instead of refunded, keeper sessions, scrypt |
| [1.7.2](#172---2026-12-06) | 2026-12-06 | The release basin holds three hours instead of two |
| [1.7.1](#171---2026-12-05) | 2026-12-05 | A new share image and clearer claim-card wording |
| [1.7.0](#170---2026-12-04) | 2026-12-04 | The day's 30% fills a basin across the day instead of opening at the reset |
| [1.6.2](#162---2026-12-02) | 2026-12-02 | Refusal counts, forgiving a connection by hand, and a watch over the whole history |
| [1.6.1](#161---2026-11-30) | 2026-11-30 | The jackpot streak boost works at every pot size; the well draws water |
| [1.6.0](#160---2026-11-26) | 2026-11-26 | Malay, the Winter Lights event, and the leftover Grok template removed |
| [1.5.3](#153---2026-11-21) | 2026-11-21 | Invite links and the Guide badge |
| [1.5.2](#152---2026-11-20) | 2026-11-20 | Country block, end-of-day jackpot window closed, Legacy closed |
| [1.5.1](#151---2026-11-09) | 2026-11-09 | Good to Know page and clearer wallet errors |
| [1.5.0](#150---2026-10-24) | 2026-10-24 | Farm defences and the keeper watch |
| [1.4.9](#149---2026-10-20) | 2026-10-20 | Harder puzzle; stricter Halloween badge |
| [1.4.8](#148---2026-10-17) | 2026-10-17 | Small pots can be emptied |
| [1.4.7](#147---2026-10-16) | 2026-10-16 | One jackpot a day; safe pour reservation |
| [1.4.6](#146---2026-10-14) | 2026-10-14 | Daily cap 15% → 30% |
| [1.4.5](#145---2026-10-13) | 2026-10-13 | Halloween event and fill blocklist |
| [1.4.1](#141---2026-09-03) | 2026-09-03 | Streak boosts and scaled sips |
| [1.4.0](#140---2026-09-03) | 2026-09-03 | Spanish, embed badge, grace days, dry-day freeze |
| [1.3](#13---2026-09-01) | 2026-09-01 | Baseline |

## [1.8.1] - 2026-12-19

Added ban hammer. The keeper can close a wallet domain for 6 hours, a day or 30
days with two taps, and the watch shows which domains the pours went to. No
change to pours, bands, odds, the jackpot, limits, streaks, badges or the basin.

Within hours of 1.8.0 closing raw LNURL codes on 18 December, 12 of 13
consecutive pours went to new names on a single domain, each from a different
connection. Whoever runs a Lightning server has endless names, and connections
are cheap, so no limit in the gate ever saw the same thing twice. The domain is
what repeats, and a new one costs money.

### Upgrading
Migration `0036_host_bans.sql` adds `faucet_host_bans`. The build runs it, and
boot runs the same DDL, so the order does not matter. Nothing is banned until
the keeper bans it.

### Security
- `hostBanned` (`faucet-api.ts`) refuses an address whose domain is banned. It
  runs in `createChallenge`, before the puzzle, and again in `claimSats`,
  because a script can ask for a puzzle without naming an address. Names that
  already drank there are refused too: a farmed address counts as a regular
  from its second day. An old raw LNURL code is decoded first (`lnurlHost` in
  `lib/lightning.server.ts`).
- `banDomain` (`src/lib/faucet.ts`) turns a host into the part somebody has to
  own, so subdomains, which are free, fall under one ban. It keeps three labels
  for `co.uk` and the like, and for `lnbits.com`, where every subdomain is a
  different customer.

### Added
- "Wallet domains" in the watch: pours today, new addresses today and pours over
  fourteen days for the twelve busiest domains, with a Ban button. The second
  tap says how many of the domain's addresses are older than a week, which is
  what tells a farm from a wallet with real drinkers.
- `banWalletHost` and `liftWalletHost`, keeper only. A ban lasts one of
  `HOST_BAN_HOURS` (6, 24 or 720) and ends by itself. Lifting it takes one tap.
  The long one is for a farmer's own domain: a script waits a short ban out. The
  short ones are for a wallet with real drinkers on it: six hours never covers a
  whole UTC day, so it cannot break a streak by itself. A day can cost one.
- Refusal reason `host_banned`, shown under Turned away as "Banned wallet
  domain".
- `error.hostBanned` in all five languages. It names the reason and points to
  the feedback page.
- `tests/host-bans.test.ts`.

### Changed
- `APP_VERSION` is `1.8.1`.

### Unchanged on purpose
- Streaks on a banned domain are not held. Holding them would hold the farm's
  too.
- Fills. A banned domain can still fill the spring.
- Privacy. A ban stores a domain and two dates, no address and no connection.

### Rejected
- An automatic cap on unfamiliar domains. It needs a list of known wallets that
  somebody has to keep up to date, and it turns away a small honest wallet
  nobody has put on it. A person looking at the table can tell the two apart.

## [1.8.0] - 2026-12-18

Two things. A drinker's stats move off the drink card into a box behind a small
icon in the header, with a new longest streak, so the card is an address, a
name and a button. And new drinkers need a Lightning address (`name@host`): a
raw `lnurl1…` code only drinks if it had a paid pour before 18 December 2026.
No change to pours, bands, odds, the jackpot, streaks, badges or the basin.

On 18 December, 23 of 26 consecutive pours over about four hours went to raw
LNURL codes, every one with a different ending and nearly every one at the
smallest sip. An LNURL is an encoded link, so any change to the link is a new
code, and a new `dest:` hash, for the same wallet. The mask hides the host, so
neither the public list nor the watch could show where they led. Since the drip
in 1.7.0 the cost is the slot more than the sats: each one taken is a visitor
told the spring is filling.

### Upgrading
Migration `0035_longest_streak.sql` adds `faucet_drinkers.longest_streak` and
`faucet_pool.longest_backfilled`. The build runs it, and boot runs the same
DDL, so the order does not matter. Existing drinkers are filled in once, on the
first request after the deploy. If the watch's `New` column shows the run began
before 18 December, move `LNURL_KNOWN_BEFORE` to that day before deploying.

### Security
- `lnurlClosed` (`faucet-api.ts`) refuses a raw LNURL code with no paid claim
  before `LNURL_KNOWN_BEFORE`. Legacy and Haunting holders count as known,
  since some came back from an export without their old claims and neither mark
  can be earned any more. It runs in `createChallenge`, so nobody solves a
  puzzle only to be refused, and again in `claimSats`, because a script can ask
  for a puzzle without naming an address. A `name@host` address skips the query.
- The test is a date, not "has drunk before": codes that got their first pour
  during the run do not stay welcome because of it.

### Added
- `StatsToggle` in `components/stats-toggle.tsx`, beside the language picker on
  every page that has one. It opens a box, asks for an address and shows the
  streak, longest streak, total sats, number of pours, sip boost, jackpot
  chance, tier and badges, event progress, the grace day and the invite link.
  Closes on Escape or a tap outside. The address stays in the open page and is
  stored nowhere. The lookup is `lookupDrinker`, as the card used, under the
  same query key, so an address typed in both is fetched once.
- `faucet_drinkers.longest_streak`. Both places that credit a paid pour
  (`claimSats` and `creditReconciledPour`) raise it with `greatest`, so it only
  goes up. `lookupDrinker` returns it as `longestStreak`, never below the live
  streak.
- `longestStreakFromDays` in `src/lib/faucet.ts` replays a list of paid days
  through `applyStreakDrink`, so frozen days and grace days count as they do
  live. `backfillLongestStreakOnce` uses it for everyone who drank before the
  column existed, and takes the stored `current_streak` if that is higher. It
  can come out short, never long: a run kept alive by pressing pour on a
  resting day left no paid claim, and neither did runs from before the November
  rebuild.
- `nextJackpotOneIn` in `src/lib/faucet.ts`: the jackpot chance on a returning
  drinker's next pour, as "1 in N". The box works it out from the live pot
  (`getPublicPot`) and the streak that pour would roll with, and says "Won
  today" once the day's jackpot is gone.
- `stats.*` strings for the box in all five languages.
- `isBareLnurl` and `LNURL_KNOWN_BEFORE` in `src/lib/faucet.ts`, covered by
  `tests/lnurl-closed.test.ts`.
- Refusal reason `lnurl_closed`, shown under Turned away in the watch as "New
  LNURL code, not name@wallet".
- `error.lnurlClosed` in all five languages. It marks the address field.

### Changed
- The drink card shows no stats. The "No Lightning address yet?" line goes as
  soon as there is a usable address in the field, instead of only for a known
  drinker.
- The FAQ answer on amounts gives the jackpot chance at 16,000, 50,000 and
  100,000 sats, and says a first drink cannot win it. That rule dates from
  1.5.0 and was only ever in the changelog. `tests/faucet-jackpot.test.ts`
  fails if the odds move and the FAQ does not.
- The pour popup is the amount, who it went to, the streak and the invite link.
  The sip boost, jackpot odds, total claimed, tier and badge icons moved out;
  all of them are in the stats box, and "Jackpot +22.0%" could be taken for a
  22% chance. The Legacy, 500th and 1,000th pour lines are gone too: they came
  back on every drink, not only the one that earned the badge.
- FAQ in all five languages: the wallets answer states the rule, and the
  Phoenix answer no longer offers LNURL as an alternative.
- README: the address rule, the first-drink jackpot rule, the odds and the stats
  box.
- `APP_VERSION` is `1.8.0`.

### Fixed
- The candle, lantern and shield beside a message in the pour popup kept
  shrinking when the text wrapped on a phone. They hold their size now.

### Removed
- `claim.streak`, `pour.sipBoost`, `pour.boost`, `pour.remain`,
  `pour.legacyLine`, `pour.foundIt` and `pour.thousand`. Nothing else used them.

### Unchanged on purpose
- The jackpot odds. Only what players are told about them changed.
- A keeper streak restore does not write `longest_streak`. The next paid pour
  does, so a mistyped number corrected before then leaves no trace.
- The pour popup still says so on the pour that earns a candle, a lantern or a
  grace day, or that spends one.
- Fills. An LNURL code can still fill the spring.
- Terms. They already say Lightning addresses only.
- Limits per connection, the farm cap, the puzzle and the first-drink share.

### Rejected
- Decoding LNURL codes and counting the same wallet once. With new codes
  refused, an altered copy of an old one is refused too, so there is nothing
  left for it to catch.
- A daily cap per wallet host. Wallet of Satoshi and Blink each serve a large
  share of real drinkers from one host, so it would hit them first.

## [1.7.9] - 2026-12-14

The fountain on the home page is new artwork, commissioned from
[@GoldfishThumb1](https://nostr.com/profile/ff18165afde00852d49a4e1316c981c7af0164c1810c0bc0fe41d361dd7ca7f0)
on Nostr and drawn by hand in Illustrator. No change to pours, bands, odds,
the jackpot, limits, streaks, badges or the basin.

### Upgrading
No migration and no schema change. Deploying is enough.

### Added
- `components/fountain-art.tsx`: the artwork as a React component
  (`FountainArt`). Generated from the layered `.ai` file: every shape, colour
  and gradient is the artist's, converted to plain SVG paths, linear and radial
  gradients and three luminosity masks. No `<image>`, `<script>`, `<foreignObject>`,
  link or event handler, and no `dangerouslySetInnerHTML`: it is ordinary JSX.
  About 8 KB gzipped. The file says how it was made and asks to be regenerated
  rather than hand-edited.
  - The artist kept the water on its own layers. Those carry `fy-water`; each
    falling sheet is `fy-sheet`, with a `fy-shine` group clipped to it holding a
    `fy-flow` rect filled with a repeating 96-unit gradient; the rings where
    water lands are `fy-ripple`; the gold surface in each bowl is `fy-pool`; the
    pale highlights where a stem goes under the water are `fy-wet`.
  - Every id is prefixed `fy-` so nothing clashes with other SVG on the page.
  - The art's free-form (mesh) gradients on the six water sheets have no SVG
    equivalent; each is a linear gradient fitted to the mesh's colours along
    the axis they change most. The moving shine sits on top of it.
- Fountain styles in `styles.css`, under the same `fy-` prefix. The state lives
  on the well: `is-pour` while a claim is in flight, `is-dry` when the pot
  can't pour. Durations are custom properties on `.fy-well`: flow 1.7s,
  ripples 2.6s, coins 1.6s per fall. Pouring runs flow 1.1s and ripples 1.9s,
  about 1.5x, so it reads as livelier rather than frantic.
- Keyframes `aureus-flow` (shine moves one gradient period), `aureus-ripple`
  (redefined: a ring grows from 0.8 to 1.15 and fades) and `aureus-coin` (a
  coin's own path from `--x0/--y0` to `--x1/--y1`, eased in like a fall).

### Changed
- `components/faucet-well.tsx` renders `FountainArt` in place of the inline
  320×420 drawing and its stroked streams. Same button, same label, same
  widths (240px on phones, 340px from `sm`), same glow behind it, still red at
  Halloween. The art's canvas is 740×890, a little wider than the old one, so
  the well is slightly shorter at the same width.
- Coins fall only while a claim is pouring, and on the art's water: two spill
  over the top basin into the middle one, four over the middle basin into the
  bottom pool. Paths are percentages of the well in `COINS`. They used to drip
  all day and burst from the finial on a pour.
- At Halloween two lanterns ride the lower cascade with the coins during a
  pour, instead of dripping all day.
- Dry fades the water layers, the three pools and the underwater highlights
  out over 0.9s and pauses their animation. The old well removed them outright.
- Reduced motion: the shine and the coins are hidden and the ripples hold
  still as drawn, so the fountain stands still.
- `APP_VERSION` is `1.7.9`.

### Removed
- The old drawing's `Stream` component, `STREAMS`, `BURST` and the all-day
  `COINS` drip.
- `.drip-coin`, `.drip-coin-fast`, `.stream-core`, `.well-ripple` and the
  keyframes `aureus-drip`, `aureus-stream` and `aureus-pour-burst`. Nothing
  else used them.
- `poolFill` from `lib/faucet.ts`. The new pools don't rise with the balance,
  and the well was its only caller.

### Unchanged on purpose
- How long the well pours: from the moment a claim starts until 1.1s after it
  settles, as before. A minimum pour time so fast phones see the full cascade
  was weighed and left out.

## [1.7.8] - 2026-12-14

The pot the public sees is the pot the spring can pour. No change to pours,
bands, odds, limits, badges or the basin.

Checked on the in-memory database against a fake LNbits wallet, with
`balance_sats` at 5,000 and the wallet at 0: 1.7.7 rendered "5,000 sats
remaining", `/api/pot` said flowing with a 500-sat jackpot, and no dry window
opened. 1.7.8 renders "0 sats remaining", `/api/pot` says not flowing with no
jackpot, the dry window opens, and `balance_sats` is still 5,000.

### Upgrading
No migration and no schema change. Deploying is enough. If the wallet holds
less than `balance_sats` at deploy time, the public figure drops to the wallet
on the first read after it, and if that is under one pour the spring shows dry
and the dry window opens. `balance_sats` itself is untouched: press refresh in
the keeper panel to bring the record down to the wallet as well.

### Added
- `pourableSats` and `advertisedJackpotSats` in `src/lib/faucet.ts`, covered
  by `src/lib/faucet-pot.test.ts`, which `npm test` now runs.

### Changed
Files moved; no function, export or translation key renamed. Older entries
keep the paths they were written with.

- Every test lives in `tests/`: the nine `src/lib/*.test.ts` and
  `scripts/migration-plan.test.mjs`. `npm test` runs the whole folder, which
  adds `faucet-jackpot.test.ts` and `faucet-xmas.test.ts`: both passed but had
  never been in the script. 144 tests, up from 127. `tsconfig.json` includes
  `tests/` so the typecheck still covers them.
- Translations live in `src/lib/i18n/`, one file per language: `en.ts`,
  `es.ts`, `ms.ts`, `de.ts`, `sv.ts`. `copy.ts` keeps `lookup`, `fill`,
  `errorKey` and the error map; `index.tsx` is the old `i18n.tsx`, so
  `@/lib/i18n` imports are unchanged. English and Spanish came out of
  `copy.ts`; all 306 keys in all five tables were checked identical before and
  after.
- `src/routeTree.gen.ts` regenerated. The committed copy predated `/wallet` and
  `/api/reconcile`, so `npm run typecheck` failed on a clean clone; it passes
  now.
- `npm run lint` passes: five `if (Boolean(x))` became `if (x)` in the one-time
  backfill guards, and three unused imports are gone from `faucet-api.ts`.
- README: languages, stack (`pg`, not Kysely), `CRON_SECRET`, a project map,
  and the check commands.
- This file: every upgrade note moved from a pile at the top into its own
  release, sections in one fixed order (listed above), a summary for every
  release, and the table at the top. Entry text is unchanged apart from three
  upgrade steps that moved into their release's Upgrading section.

### Fixed
- The pot figure could show sats the wallet no longer held. `readPool` and
  `loadPublicPot` reported `balance_sats`, the record kept by arithmetic on the
  fill, pour and fee paths, which cannot see sats leaving the wallet any other
  way: spent from the wallet directly, a drain on the wallet host, routing fees
  from before 1.7.4. 1.7.4 made `wallet_sats` refresh itself, but nothing
  public read it, so the figure stayed on the record until the keeper pressed
  refresh. Both now report `pourableSats(balance_sats, wallet_sats)`, the record
  capped at the wallet, taken after `refreshWalletIfStale`. That one figure
  feeds the home page line and well, `StatsRow`, the claim card's dry state,
  `/api/pot`, and the embed badge with its `flowing` flag. The comment on
  `refreshWalletIfStale` already claimed the page figures were capped; now they
  are.
- An empty wallet advertised a jackpot. The `payable` ternary in both reads
  fell back to the whole record whenever the wallet held under
  `MIN_CLAIM_SATS`, so the emptier the wallet, the larger the advertised
  jackpot. `advertisedJackpotSats` advertises nothing below one minimum pour,
  which also retires the 21-sat jackpot a dry record used to show (the floor of
  `pourSchedule`).
- Streaks broke on days the wallet was empty but the record was not.
  `syncSpringFromPool`, documented as covering "empty or wallet-low days", only
  looked at `balance_sats`. It now judges dry on `pourableSats`. `readPool`
  runs it after the wallet read instead of before, so a wallet found empty
  opens the window on that same read; `loadPublicPot` runs it whenever it has
  just read the wallet, so a spring only watched through the badge still opens
  and closes the window. A single wrong wallet reading can at worst spare a
  streak a day, never break one.
- A drinker turned away because the wallet, not the record, was short is now
  counted as `spring_dry` in `faucet_refusals`, like the other dry refusals.

### Unchanged on purpose
- `balance_sats` is never rewritten from a wallet reading. Only the keeper's
  refresh lowers it, as before. A wrong answer from the wallet moves the public
  figure for one window and the next reading undoes it; writing it into the
  record would make it permanent, and a pot that drops by thousands and stays
  down reads as skimming.
- Sats in the wallet beyond the record still do not count: they were never
  committed. Commit them from the keeper panel.
- The pour path. `claimSats` already probed the wallet and paid at most the
  lower of the record and the wallet. The day basin (`dayOrdinaryRoom`) still
  releases on the record.
- The keeper panel's "in wallet · committed" line still shows both raw figures.

## [1.7.7] - 2026-12-13

Less data out of the database per page view, ahead of the 5 GB monthly
transfer allowance on Neon's Free plan, which was 80% used by 13 December. No
change to pours, bands, odds, the jackpot, limits, streaks, badges or the
basin. Every figure on the page is the same; some arrive up to a minute later.

Measured on a seeded copy (1,500 drinkers, 350 on a recent streak, 5,100 paid
pours, 31 shared lines), counting the bytes the database sent back:

| Read | 1.7.6 | 1.7.7 |
| --- | --- | --- |
| Home page state, per poll | 62.5 KB, every poll | 13.8 KB full, 5.3 KB live part only, 0 from the shared copy |
| Keeper watch clusters, per refresh | 78 KB | 4.8 KB |

### Upgrading
No migration and no schema change. Deploying is enough.

### Changed
- `getFaucetState` and `readPublicPot` go through `cachedRead`: a server
  instance reads the database at most once per window (`STATE_TTL_MS`,
  `POT_TTL_MS`, 30 s) and every caller inside it gets the same answer; callers
  that arrive during a read share that read. The leaderboards, the donor basin
  and the 500th/1000th pour flags keep a longer window (`BOARDS_TTL_MS`,
  120 s). Under Fluid compute one instance serves many requests, so database
  reads no longer grow with the number of open pages.
- `bustReadCache` drops the copies after a paid pour (`claimSats`, through
  `bustAfterPour`), a credited fill (`creditPublicTip`, `checkDeposit`,
  `commitFromWallet`), maintenance on or off, a streak restore, hiding a basin
  donor, a keeper refresh that lowers the pot, and connecting or disconnecting
  the wallet. A read that started before a bust is never stored. Nothing that
  pays out or decides a pour reads the copies.
- Streak board: `readBoards` reads `STREAK_PAGE` (20) rows at a time, in board
  order, until ten live streaks are found, instead of every drinker with a
  recent streak on every poll. `liveStreak` returns the stored streak or 0, so
  the SQL order is the board order and the result is the same board (the state
  came back byte-identical on the seeded copy). Ties now also break on
  `destination_hash` so pages never overlap.
- Keeper watch clusters: one row per line with its eight latest addresses
  gathered in SQL (`array_agg` over a lateral subquery), top twelve, instead of
  joining every paid pour of every flagged line and folding up to 400 rows in
  JS. Same clusters in the same order, checked against the old fold with no
  row cap.
- Polling: home page state every 30 s (was 12), keeper wallet status 30 s (was
  12), keeper watch 5 min (was 1), embed badge 60 s (was 20). The
  `QueryClient` default is no timer (was 10 s), so the keeper's blocked-fill
  list and the FAQ fee line no longer poll; both refetch when they change.

### Fixed
- Keeper watch with a heavy line: the old 400-row cap was spent on the first
  line's own pours, so a line with 400 or more pours was the only cluster
  shown. All twelve show now.
- A fresh clone hung on its first request. `backfillGraceOnce` runs inside
  `ensureSchemaOnce` and called `loadFreeze`, which awaits `ensureSchemaOnce`,
  so it waited on itself. It now calls `readFreeze`, the same read without the
  guard. A spring that had already run the backfill (`grace_backfilled` on
  `faucet_pool`) never reached that line, which is why the live site was fine.

## [1.7.6] - 2026-12-12

German and Swedish, a translation tab on the feedback page, and a keeper streak
restore. One migration. No change to pours, bands, odds, the jackpot, limits, badges or
the basin, and no change to any streak the keeper does not touch.

### Upgrading
Run migration `0034` before deploying; `npm run build` applies it when
`DATABASE_URL` is set. It is one additive `add column if not exists` on
`faucet_drinkers` — no `DROP`, no `DELETE`, no `UPDATE`. Boot runs the same DDL
in `ensureStreakSchema`, so the column exists whichever lands first. No
backfill: `streak_restored_at` is null for every drinker until the keeper
restores one, and `greatest()` ignores nulls, so every streak reads exactly as
before.

### Added
- German (`de`) as a fourth site language: `lib/copy-de.ts`, every key, with
  the same placeholders as English (checked key by key). Informal "du", as
  German wallets use. Fixed terms are listed at the top of the file so later
  edits keep one voice; the guide tiers avoid "Führer". `Lang` gains `"de"`,
  `localeFor` returns `de-DE`, `readStoredLang` accepts a stored `de` and picks
  German for a browser set to German, and the toggle lists "Deutsch".
- Swedish (`sv`) as a fifth: `lib/copy-sv.ts`, every key, same placeholder
  check. Swedish groups digits and sets percent with a non-breaking space
  (`1\u00a0000`, `25\u00a0%`) so a number never wraps across lines. `localeFor`
  returns `sv-SE`, a browser set to Swedish gets it, the toggle lists "Svenska".
- "Translation" topic on `/feedback`, between Idea and Other. It swaps the
  message placeholder for a prompt asking which language, which text and what
  it should say, and the mail subject carries the language the sender was
  reading in (`Fountain: translation (de)`).
- "Restore a streak" in the keeper panel (`components/keeper-streak-restore.tsx`,
  under the watch). The keeper looks a drinker up by Lightning address or board
  nickname, sees the mask, the live streak, the stored run, the longest paid run
  on record and the last paid day, then sets the run. Two steps so a typo
  restores nobody.
- `findStreakDrinker` (read only) and `restoreStreak`, both behind
  `keeperGate`. The address is hashed exactly as `claimSats` hashes it
  (`dest:` + trimmed, lower-cased), so the keeper never handles a hash. A
  nickname search matches `username` only. A drinker with no row is refused;
  this does not create drinkers.
- `faucet_drinkers.streak_restored_at` (migration `0034`).
- `streakRestoreTarget`, `streakRestoreDays` and `STREAK_RESTORE_MAX` (365) in
  `faucet.ts`, with tests in `faucet-streak.test.ts`.

### Changed
- The `/feedback` date comes from `feedback.updated` in each language instead of
  a hard-coded English string. `APP_VERSION` is `1.7.6`.
- FAQ language answer (`faq.lang.body`) lists German and Swedish in all five
  languages, and
  `faq.updated` moves to 12 December.
- Maintenance copy in all five languages (`maint.body`, `faq.maint.title`,
  `faq.maint.body`, `error.maint`). "The keeper is moving Lightning" read as
  money being moved; it now says the keeper has closed the spring to work on
  it, and the FAQ names the two usual reasons (a site update, a fix to the
  Lightning connection). "A day or two" is gone: a fix takes as long as it
  takes. The server's maintenance refusal changes with it ("Come back soon."),
  in `createChallenge`, `claimSats` and `createPublicTip`, and `ERROR_EN` maps the new
  string, so a closed spring still reads in the visitor's language.
- The tier ranges under the boards are gone (`board.legend`, `basin.legend`,
  `guides.legend`, removed from every language). Shrimp to whale and the guide
  tiers were already in the FAQ (`faq.animals.body`, `faq.guide.body`, which
  also says the badge pays no extra sats); drop to flood was not, so
  `faq.fill.body` now carries it. While the spring is in maintenance the
  Leaderboard and Streaks tabs still say streaks are frozen (`board.frozen`, now
  that sentence alone).
- Malay had no `faq.fees.*` keys and fell back to English for "Does the keeper
  skim?". It now has its own.
- Phoenix FAQ answer: `bc1….` (ellipsis then full stop) reads `(bc1…).` in
  Spanish, Malay and German.
- Every query that reads `last_paid_at` for a streak now reads
  `greatest(<last paid pour>, streak_restored_at)`: `holdStreakForCap`,
  `creditReconciledPour`, all three boards in `readBoards`, `lookupDrinker` and
  `claimSats`. `trustedLastDrink` refuses a `last_drink_utc` that runs ahead of
  the last paid pour across open days, which is what stops a dry-day press from
  reviving a dead streak. The same check would undo a restore on the next
  drink. Reading the restore day as a paid day is the narrow exception;
  nothing else moves `streak_restored_at`.
- A restore writes `last_drink_utc` = today, the same as a held streak, and
  `streak_restored_at` = yesterday (today if the drinker already has a paid pour
  today). The run shows on the board at once, a pour today carries it to N + 1
  through the existing held-today branch in `claimSats`, and a drinker restored
  late in the UTC day still has all of tomorrow.

### Unchanged on purpose
- Totals, drink counts, grace tokens and badges. Winter Lights and the Haunting
  are recomputed from `faucet_claims` and still count real paid days only.

## [1.7.5] - 2026-12-10

Icons and badge colour. No migration. No change to pours, bands, odds, the
jackpot, limits, streaks, badges earned or the basin.

### Added
- `components/brand-mark.tsx`: the site mark as a drawn glyph rather than the
  `₿` character. It is the `bitcoin-circle` icon from Bitcoin Icons (MIT,
  Bitcoin Design Community), carrying `fill="currentColor"` so it takes gold
  from the parent. The icon encloses its own circle, so the `bg-gold` disc the
  character needed is gone with it.

### Changed
- Both headers and the embeddable badge use `BrandMark` in place of the
  character: `routes/index.tsx`, `components/legal-page.tsx` (which covers FAQ,
  Good to Know, Wallet, changelog, feedback, privacy and terms) and
  `components/pot-badge.tsx`. Sized `size-11` in the headers and `size-9` on the
  badge so the drawn circle lands near the 32px and 28px discs it replaces. The
  link and its `aria-label` are untouched, and the glyph is `aria-hidden`, so
  the home link reads the same to a screen reader.
- Drop tier (`components/donorboard.tsx`) is the `drops` icon from Bitcoin
  Icons, replacing lucide's `Droplets`, which is no longer imported. Bitcoin
  Icons draws it on a 1px stroke; it is carried at 2 here to hold its weight
  beside the stream tier's `Waves` and the animal marks.
- Flood tier is rain over two swells, replacing the drop-and-two-waves mark
  whose three elements collided at the 16px the badge renders at. Two swells
  rather than three flat lines keeps it from reading as the stream tier again.
- Whale tier (`WhaleIcon` in `components/leaderboard.tsx`) is a fluke above a
  waterline, replacing the side-on body added in 1.5.2. A fluke survives
  silhouette at 16px where a full body collapses into a lozenge. Dolphin, fish
  and shrimp are unchanged, so the board now mixes a silhouette fragment with
  three whole animals.
- The keeper button no longer fills in on hover. `routes/index.tsx` adds
  `hover:bg-transparent` to that button, overriding the `ghost` variant's
  `hover:bg-surface-2`; the colour change to gold carries the hover on its own.
  Scoped to the button rather than the variant, so other ghost buttons keep
  their hover fill. The focus ring is unchanged.
- The top tier of each board drops from solid gold to a tint: `bg-gold/25
  text-gold` in place of `bg-gold text-bg`, for whale on the leaderboard row and
  in `AnimalBadge`, and for flood on the donor row. Solid gold was the loudest
  thing on either board and sat next to a gold sats figure. The selected
  leaderboard tab keeps `bg-gold text-bg` — it is a control, not a badge.

## [1.7.4] - 2026-12-08

Interface, plus wallet-balance accounting. No change to pours, bands, odds, the
jackpot, limits, streaks, badges or the basin. Migrations `0032` and `0033`.

### Upgrading
Run migrations `0032` and `0033` before deploying; `npm run build` applies them
when `DATABASE_URL` is set. Both are additive `add column if not exists` — no
`DROP`, no `DELETE`, no `UPDATE`, and `faucet_drinkers` is untouched. Boot runs
the same DDL in `ensureLightningSchema`, so the columns exist whichever lands
first.

No backfill, and two figures therefore start from zero on deploy rather than
from the project's history:

- `faucet_pool.wallet_sats_at` is null until the first probe, which reads as
  stale, so the first state read after deploying refreshes the wallet.
- `faucet_pool.fee_msats_total` counts routing fees from the deploy onward.
  Fees paid before it existed were never recorded anywhere and cannot be
  recovered, so the total under the FAQ answer understates the project's
  lifetime fee bill. It is honest about what it says — fees charged to the pot
  since the release — and worth knowing if anyone does the arithmetic against
  `total_claimed_sats`.

One thing this release does not do: the automatic wallet refresh deliberately
does not lower `balance_sats` to match a wallet holding less than the pot. The
keeper's refresh button still does, with a person watching. Unattended, one bad
probe reading zero would shrink the pot for good.

### Added
- Routing fees are charged to the pot. `payBolt11` and `lookupOutgoing`
  (`lib/lightning.server.ts`) now return the fee the wallet reported — NWC's
  `fees_paid`, LNbits' `fee`, whose sign is dropped — and `finalizePour` passes
  it to `chargeRoutingFee`, which debits `balance_sats` and `wallet_sats` and
  totals it in `faucet_pool.fee_msats_total`. Per-pour fees land on
  `faucet_claims.fee_msats`.

  A pour used to debit the pot its face amount while the wallet paid that
  amount plus the fee, so the pot overstated itself by every fee ever paid. The
  gap only surfaced when the keeper pressed refresh, which clamps the pot down
  to the wallet and took weeks of fees out in one visible drop — indistinguishable,
  to anyone watching the pot, from the keeper skimming.

  Sub-sat fees are carried in `fee_msats_owed` and whole sats taken as they
  accumulate, because one pour's fee is usually a fraction of a sat and
  flooring each would charge nothing. `chargeRoutingFee` only runs when
  `finalizePour`'s own `UPDATE` is the one that flipped the pour to `sent`, so
  a pour settled by both the claim call and the reconciler is billed once. A
  fee the wallet did not report, or one larger than the pour, is logged and not
  charged.
- The cached wallet balance refreshes itself. `faucet_pool.wallet_sats_at`
  records when `wallet_sats` was last read from the wallet;
  `refreshWalletIfStale` re-probes on a state read once the copy is over
  `WALLET_FRESH_MS` (45s) old, in `readPool` and `readPublicPot`.
  `claimWalletProbe` hands the window to one request with a single conditional
  `UPDATE`, so concurrent page loads serve the cache instead of each opening
  its own connection to the wallet — one probe per window whatever the traffic.
  The stamp records the attempt, not the answer, so a wallet that does not
  reply is not asked again until the next window.
- `WalletStatus.feeSats` and `PublicPot.feeSats`: the lifetime fee bill in
  whole sats, excluding the remainder not yet charged. Shown in the keeper's
  fill card and under the new FAQ answer, which reads it from `/api/pot` and
  renders nothing when the endpoint does not answer or the total is zero.
- FAQ: `faq.fees.*` ("Does the keeper skim?"), placed after `faq.why`. English
  and Spanish; Malay falls back per key until translated.

### Changed
- The wordmark is out of both headers — `routes/index.tsx` and
  `components/legal-page.tsx`, the latter covering FAQ, Good to Know,
  changelog, feedback and embed. The ₿ badge remains as the link home, with an
  `aria-label` carrying the name that the removed text used to supply.
- `components/lang-toggle.tsx` is a dropdown rather than a three-pill row: a
  globe and the current code, opening the three languages written in their own
  names. Closes on selection, Escape, or a pointer outside. Roughly 55px wide
  against the old 110px.
- The claim card's small print, for anyone with no drinking history, points to
  a wallet instead of explaining streaks: `claim.noWallet` and
  `claim.getWallet` (linking to `/know`) replace `claim.first` and
  `claim.hint`, which are gone from all three tables. Nothing reacts to typing,
  so the line does not move while the field is filled. Returning drinkers are
  unaffected — they render the badge branch.
- `setWalletSats`, `saveWallet` and `clearWallet` maintain `wallet_sats_at`
  alongside `wallet_sats`.

### Removed
- The duplicate Good to Know link in the homepage footer row. The same link
  sits two paragraphs above it with a sentence of explanation attached.

## [1.7.3] - 2026-12-07

Security. No change to pours, bands, odds, the jackpot, limits, streaks, badges
or the basin. Migrations `0029`-`0031`.

### Upgrading
Run migrations `0029`-`0031` before deploying; `npm run build` applies them when
`DATABASE_URL` is set. All three are additive — no `DROP`, no `DELETE`, and one
`UPDATE`, which labels `faucet_pool.keeper_kdf` on a column the same file
creates. `faucet_drinkers` is untouched.

`0031` is a no-op on an existing spring and exists for a fresh clone. Nine
objects had only ever been created by the boot-time schema guards and had never
been written into a migration: `is_hallow`, `is_xmas`, the four `hallow_*`
repair flags, `tip_ln_address`, `tip_settle_at`, and `faucet_fill_blocks`. A
clone deployed from `migrations/` alone was missing all nine. It had to land
before the per-request DDL could go.

Two things to set after deploying:

- `CRON_SECRET` in the host environment, which guards `/api/reconcile`. Unset or
  under 16 characters means that route answers 404 to everyone and only the
  in-request fallback reconciles. The cron in `vercel.json` is daily
  (`17 3 * * *`) because a Vercel Hobby plan rejects a sub-daily expression at
  build time rather than ignoring it. The daily run is only a floor: the
  opportunistic pass in `claimSats` is what actually keeps pours and open tips
  moving.
- Nothing for the keeper hash. The first successful unlock after deploying
  re-wraps it under scrypt in place, which is the only moment the phrase is
  available. The keeper is asked for the phrase once, because the session
  storage key changed with its meaning.

The content CSP ships as `Content-Security-Policy-Report-Only`. Watch the
reports, then rename the header and drop the report-only one.

### Security
- A timed-out payout is no longer treated as a failed one. `payBolt11`
  (`lib/lightning.server.ts`) now throws `PayRejected` when the wallet refused
  before attempting the payment, and `PayUnknown` for everything else — a
  timeout, an aborted request, a dropped relay, or a wallet that answers
  without a usable preimage. Only `PayRejected` reaches `undoPourReserve`.

  The old catch block treated any throw as proof the sats had not moved: it
  credited `balance_sats` back, deleted the claim row, and released the dest,
  ip and jackpot day locks. A hold invoice makes that a loop — the receiver
  controls settlement, so letting the 28 s `PAY_TIMEOUT_MS` elapse and settling
  afterwards left the pot restored and the address free to drink again, with
  the day budget untouched because the claim row was gone. The live wallet
  balance was the only bound.

  A pour is now born `pay_state = 'pending'` with the invoice's payment hash
  written before the pay call, so a request that dies mid-flight still leaves a
  lookup key. `reconcilePendingPours` asks the wallet by hash and promotes to
  `'sent'` or reverses; `unknown` leaves the row alone for the next pass.
  `undoPourReserve` and the reconciler both filter on `pay_state = 'pending'`,
  and the column lands `default 'sent'`, so no claim written before this
  release is reachable by either.
- `fetchJson` sets `redirect: "manual"`. It followed redirects by default while
  only the first URL was ever validated, so any host that passed
  `assertPublicHttps` could answer `302 Location: http://169.254.169.254/` and
  be followed to a different scheme, port and host with nothing re-checked.
  `fetchLnurlJson` follows one hop, re-validated, because a bare `wallet.com`
  redirecting to `www.wallet.com` is ordinary; two is refused.
- `isPrivateAddress` replaces the string-prefix host blocklist and is checked
  against the resolved address via `dns.lookup(host, { all: true })`, every
  record. The old test matched hostname text, so a name the caller controlled
  pointing at a private or link-local address passed. `assertPublicHttps` also
  refuses non-dotted host forms — `https://2130706433/` is `127.0.0.1`, which
  the previous dotted-quad regex missed — along with hex literals and
  bracketed IPv6.
- `rollPour` (`lib/faucet.ts`) draws from `secureUnitRandom`, which assembles 53
  bits from `crypto.getRandomValues`, rather than `Math.random`. V8's
  `Math.random` is xorshift128+: its state is recoverable from a short run of
  outputs, and the pour amount within a band is one draw, published in
  `recent`. Web Crypto rather than `node:crypto` because this module is in the
  client bundle. A fifth parameter, `rand`, defaults to the CSPRNG so a test can
  make the draw deterministic; the first four are unchanged.
- The keeper phrase is no longer the credential on every keeper request.
  `verifyKeeper` mints a 32-byte token, stores only its SHA-256 in
  `faucet_keeper_sessions`, and expires it after four hours with a sliding
  renewal. All fifteen keeper endpoints take `keeperToken` through
  `keeperGate`, which still accepts `keeperPhrase` so an already-open tab keeps
  working. The phrase crossed the wire every 12 s with the wallet poll before,
  and sat in `sessionStorage` indefinitely.
- `rotateKeeper` takes the phrase and not a token, so a token lifted off an
  unlocked machine cannot change the phrase and lock the keeper out. It drops
  every other session and mints a fresh one. `fund-card.tsx` gained a current-
  phrase field.
- Keeper hash is scrypt (N=2^15, r=8, p=1) with a per-install 16-byte salt.
  `keeper_kdf` records the scheme; a `sha256` row is upgraded in place on the
  next successful unlock. An unsalted single SHA-256 is crackable at GPU rate
  from a dump and identical across every install of this code. The cost is paid
  once per unlock, not per request, which is what the session token buys.
- Security headers in `vercel.json`: `frame-ancestors 'none'` and
  `X-Frame-Options: DENY` everywhere except `/embed`, which keeps
  `frame-ancestors *` because being framed is its job. Plus `Referrer-Policy`,
  `nosniff`, `Permissions-Policy`, HSTS and `Cross-Origin-Opener-Policy`. The
  content CSP is report-only for now.
- `normalizeLnbitsUrl` requires https unless the host is loopback. Over http the
  admin key went out in clear text on every balance probe and every payout.
  Private LAN addresses are still allowed — a keeper self-hosting LNbits is not
  a drinker-supplied address.
- `PUBLIC_TIP_MINT_CEILING` (40) caps unpaid public tip invoices minted in any
  ten minutes across all connections. The per-IP hourly cap already counted
  unpaid ones, so the gap was rotation, which no per-IP limit closes. Unpaid
  public deposits older than seven days are pruned.

### Added
- `src/routes/api/reconcile.ts`, guarded by `CRON_SECRET` with a timing-safe
  compare and answering 404 to anything else. Runs `runScheduledUpkeep`:
  pending pours, then open public tips. `reconcileTick` does the same from
  `claimSats`, gated to one pass every 20 s across instances and two lookups.
  That pass is the main mechanism, not a fallback — the scheduled run is daily
  on a Hobby plan, which is far too slow to leave a pending pour waiting on.
- `creditReconciledPour`. The live path credits the drinker inline after a
  confirmed pay, so a pour that went pending and then confirmed would otherwise
  have cost the drinker their streak day and their sats total. Narrower than the
  live path on purpose: streak, totals and grace token. Hallow and xmas are
  recomputed from claim history on the next drink, `is_pour_500`/`is_pour_1000`
  are assigned on the next pour, and invite credit only ever applies to a first
  drink.
- `invoicePaymentHash` and `lookupOutgoing` in `lib/lightning.server.ts`.
  `claimSats` refuses to pay an invoice whose payment hash will not decode,
  since there would be no way to ask the wallet what became of it.
- `ClaimFail.pending`, so the claim card can show an unconfirmed pour as a wait
  rather than an error.

### Changed
- Boot-time schema guards collapse into one `ensureSchemaOnce`, memoized on
  `globalThis` in the same idiom as `__fountainReferralSchema__` and clearing
  its slot on failure. `readPool` was issuing about twenty
  `alter table ... add column if not exists` statements plus several table scans
  on every page load and every ten-second poll; a no-op `ALTER` still takes an
  `ACCESS EXCLUSIVE` lock, so concurrent requests serialised against each
  other. `migrations/` is the source of truth now and the guard is a safety net
  for a deploy whose migration step has not run.

  Nothing in that chain may call `ensureSchemaOnce` — it awaits its own promise
  — so `loadFreeze`, `syncSpringFromPool`, `keeperMatches`, `noteRefusal`,
  `farmMark`, `isFillHashBlocked` and `refuseBlockedFill` no longer do their own
  DDL. `ensurePour500Schema` and `ensurePour1000Schema` are gone; `0020` and
  `0022` own those columns.
- `readPool` stops replaying work a read cannot change. `assignPour500` and
  `assignPour1000` run in `claimSats`, where a new claim can move the answer;
  `syncDonorsFromFills` runs when a fill is credited; `settleOpenPublicTips`
  moved into `runScheduledUpkeep` behind `/api/reconcile`, so a page view no
  longer triggers wallet calls. The donor board no longer self-heals on read.
- `APP_VERSION` (`lib/faucet.ts`) is the one place the release number lives.
  Five pages each carried their own hardcoded string and had drifted from v1.5.1
  to v1.7.2: the footer in `routes/index.tsx`, `updated` on `routes/embed.tsx`,
  `kicker` on `routes/feedback.tsx`, and `faq.kicker` / `know.kicker`, which
  were translated strings in all three locales. The faq and know pages now read
  the constant directly — a version number does not need translating — and the
  six dead copy keys are gone from `lib/copy.ts` and `lib/copy-ms.ts`.

  `routes/terms.tsx` (v1.6.1) and `routes/privacy.tsx` (v1.5.3) deliberately
  keep their own. Those are document versions paired with an effective date and
  must only move when the text does.
- `KEEPER_SESSION_KEY` is `fountain-keeper-session` and holds a token.
  `KEEPER_LEGACY_SESSION_KEY` is cleared on load so no stored phrase outlives
  the change. Keeper query keys are a constant rather than the credential, and
  `lockSpring` calls `closeKeeperDoor` and drops the cached keeper reads.

### Fixed
- `payBolt11` returned `"paid"` when the wallet gave no preimage, recording an
  unverified pour as settled. It now throws `PayUnknown` and the reconciler
  confirms it.

### Rejected
- A global keeper failure counter alongside the per-IP lock. It is a
  self-denial-of-service: anyone could burn the allowance and lock the real
  keeper out of their own spring with no way to appeal. The throttles that
  remain are the per-IP lock, scrypt making each guess cost, and six Diceware
  words. The per-IP lock is still a nuisance available to someone sharing the
  keeper's NAT, which is the smaller problem.
- Proof-of-work on public tips. It needs client work in `fill-sheet.tsx` and
  `PUBLIC_TIP_MINT_CEILING` already bounds the load on the keeper's wallet.
  Worth revisiting if tip spam becomes real.
- Pinning the resolved IP for the LNURL connection, which would close the DNS
  rebinding window between the lookup and the fetch. Refusing redirects and
  never echoing a response body to the drinker covers the exploitable part.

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

### Upgrading
No migration. The release basin is replayed from `faucet_claims` on each claim
rather than stored, so there is no new column and no backfill. Deploying is
enough; the first UTC day after deploy starts with a full basin.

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

### Upgrading
Run migrations `0027` and `0028` before deploying. `npm run build` applies them
when `DATABASE_URL` is set, and boot runs `ensureFarmForgiveSchema` and
`ensureRefusalSchema` as well, so both tables exist whichever lands first. No
backfill: an empty `faucet_farm_forgiven` means nothing is forgiven, and
refusal counts start from the deploy, so the first fortnight of the
`Turned away` table is partial by construction.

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

## [1.6.1] - 2026-11-30

The jackpot streak boost now works at every pot size, and the well draws water
instead of hairlines. No schema change, no new limits, no change to the daily
cap or the band schedule.

### Added
- `lib/faucet-jackpot.test.ts`. The load-bearing test asserts, across eight pot
  sizes and six streak lengths, that `jackpotChance(streak, pot) /
  jackpotChance(0, pot) - 1` equals `jackpotBoostPct(streak)` exactly — the
  claim card's number is true by construction, and a future clamp cannot
  silently eat it again. Also pins the small-pot and large-pot values, bounds
  everything by the boosted ceiling, and checks the odds rise with the streak.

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

## [1.6.0] - 2026-11-26

Malay, the Winter Lights event, and the repo cleanup. No change to pours,
limits, odds or the wallet. One new column on `faucet_drinkers` (`is_xmas`, default
false).

### Upgrading
No migration file. Boot adds `faucet_drinkers.is_xmas` (default false) through
`ensureXmasSchema`, once per server instance.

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

### Fixed
- `npm test` passes again. The migration test expected an empty
  `migrations/` folder, and the PWA tests checked Grok platform output.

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

## [1.5.3] - 2026-11-21

Invite links and the Guide badge, with Privacy and Terms updated to match.

### Upgrading
Run migration `0026_referrals.sql`, or let boot do it: `ensureReferralSchema`
runs the same DDL once per server instance.

### Added
- Guide badge (invite links).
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

A country block for sanctioned countries, the end-of-day jackpot window closed,
and Legacy closed for good.

### Added
- Country block: `src/lib/geo-block.ts` (`BLOCKED_COUNTRIES`, `isBlockedCountry`,
  `GEO_BLOCKED_MESSAGE`) with tests in `geo-block.test.ts`. Defaults to `RU`
  and `KP`. `createChallenge` and `claimSats` call `clientCountry()` (the
  `x-vercel-ip-country` header, set by Vercel) and refuse before any database
  work or payout. A missing header is treated as not blocked, so local dev works.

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

## [1.5.1] - 2026-11-09

A Good to Know page, wallet and payout errors that say what actually happened,
and the falling coins move again.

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

Farm defences: the keeper watch, a cap on new addresses per connection, and a
heavier puzzle and smaller share for first drinks.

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

A harder puzzle, and the Halloween badge now takes three paid days in a row
inside October.

### Added
- Share-link preview card.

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

## [1.4.8] - 2026-10-17

Pots under 1,000 sats can be emptied: the daily cap is off below that.

### Changed
- `dailyCapApplies()` is false below `SMALL_POT_FREE = 1_000` sats, so a tiny
  pot can be emptied. At or above the threshold the daily cap applies.

## [1.4.7] - 2026-10-16

One jackpot per UTC day outside the daily cap, and pour reservation that cannot
spend the same sats twice.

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

The daily cap doubles from 15% to 30% of the pot.

### Changed
- `DAILY_POT_SLICE` 0.15 → 0.30. Keeper cap bar added. Jackpots excluded from
  the cap.

## [1.4.5] - 2026-10-13

The Halloween event, a keeper blocklist for fills, and dry days no longer
revive broken streaks.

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

Streak boosts, jackpot odds based on expected value, sips that scale with the
pot, and a daily cap.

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

English and Spanish, the embeddable badge and `/api/pot`, grace days, and dry
days that do not break streaks.

### Upgrading
Run migrations `0023`–`0025` before deploying. `npm run build` applies them
when `DATABASE_URL` is set. Boot also runs idempotent schema guards
(`ensureGraceSchema` here; `ensureHallowSchema` and `ensureFillBlockSchema`
from 1.4.5) that add missing columns and run one-time backfills gated by
flags on `faucet_pool`.

- `0023_grace_token.sql`: `faucet_drinkers.grace_token boolean`.
- `0024_grace_backfill.sql`: `faucet_pool.grace_backfilled boolean`,
  `streak_freeze_log jsonb`.
- `0025_dry_freeze.sql`: `faucet_pool.spring_dry_from text`,
  `spring_dry_log jsonb`.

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
