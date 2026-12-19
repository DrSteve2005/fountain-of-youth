type Dict = Record<string, string>;

/**
 * English. The source table: every key starts here, and a key missing from
 * another language falls back to this one (see `lookup` in copy.ts).
 */
export const en: Dict = {
  "status.maintenance": "Maintenance",
  "status.flowing": "Flowing",
  "status.sealed": "Sealed",
  "status.dry": "Dry",
  "hero.kicker": "The fountain of youth",
  "hero.title": "Drink a random pour.",
  "hero.body":
    "Paste a Lightning address. The fountain pays a random pour over Lightning — twenty-one sats up to a jackpot that grows with the spring.",
  "hallow.kicker": "The Haunting",
  "hallow.body":
    "Three drinks in a row earn a jack-o'-lantern badge. A fill does not, and the pour stays the same.",
  "hallow.mark": "Haunting badge",
  "hallow.progress": "Badge {n} of 3",
  "hallow.nights": "{n} nights left",
  "hallow.nightsOne": "The last night",
  "refill.kicker": "The great filling",
  "refill.wait": "The spring rises at 20:00 CET on 31 October.",
  "refill.today": "The spring rises tonight.",
  "well.reading": "Reading the spring…",
  "well.readFail": "Could not read the fountain.",
  "well.sealed": "Sealed — waiting for the keeper",
  "well.remaining": "{sats} remaining",
  "well.jackpot": " · jackpot {sats}",
  "well.tap": "Tap the fountain to fill",
  "maint.title": "Under maintenance",
  "maint.body":
    "The keeper has closed the spring to work on it. Drinking and filling are paused until it reopens. Your streak is frozen — it will not break while the spring is closed.",
  "stats.spring": "In the spring",
  "stats.poured": "Poured",
  "stats.drips": "Drips",
  "stats.dripsHint": "Paid Lightning pours",
  "stats.yours": "Your stats",
  "stats.streak": "Streak",
  "stats.longest": "Longest streak",
  "stats.total": "Total",
  "stats.pours": "Pours",
  "stats.sip": "Sip boost",
  "stats.jackpot": "Jackpot chance",
  "stats.oneIn": "1 in {n}",
  "stats.jackpotWon": "Won today",
  "stats.hint": "Enter your Lightning address to see your streaks, totals and badges.",
  "stats.none":
    "No paid drinks from this address yet. Your stats start with the first one, and the jackpot opens from the second.",
  "claim.title": "Drink",
  "claim.body":
    "A random Lightning pour. Fuller spring, bigger sips and a bigger jackpot. Streaks lift the sip and the jackpot odds.",
  "claim.lightning": "Lightning",
  "claim.onchain": "On-chain",
  "claim.address": "Lightning address",
  "claim.boardName": "Board name",
  "claim.optional": "optional",
  "claim.boardPlaceholder": "shown on the board",
  "claim.streakWaiting": "No streak · drink today to start one",
  "nav.wallet": "Get a wallet",
  "wallet.updated": "8 December 2026",
  "wallet.lead":
    "The fountain pays over Lightning, so it needs a Lightning address to pour into. It looks like an email: you@wallet.com. If you do not have one yet, this takes about two minutes.",
  "wallet.install.title": "1. Install a wallet app",
  "wallet.install.body":
    "Phoenix, Wallet of Satoshi, Blink and Alby all work and all give you a Lightning address. Any of them is enough to drink here. Install one on your phone.",
  "wallet.copy.title": "2. Copy your Lightning address",
  "wallet.copy.body":
    "Open the app and look for Receive. In Phoenix: Receive, then Lightning address. Copy the line that looks like you@phoenixwallet.me.",
  "wallet.paste.title": "3. Paste it and drink",
  "wallet.paste.body":
    "Back at the fountain, paste it in the address box and press Drink. The sats arrive in seconds. One drink per address each UTC day.",
  "wallet.onchain.title": "A bc1 address will not work",
  "wallet.onchain.body":
    "That is an on-chain Bitcoin address, and this spring only pays Lightning. A long string starting with lnbc is an invoice, not an address — that will not work either. You want the short one with an @ in it.",
  "wallet.after.title": "Once you have more than pocket change",
  "wallet.after.body":
    "A phone wallet is for spending. It is always online, and a phone can be lost or stolen. Keep what you would not mourn in it and no more.",
  "claim.noWallet": "No Lightning address yet?",
  "claim.getWallet": "Get a wallet",
  "claim.graceReady": "Grace day ready — one miss will not wipe you.",
  "claim.onchainWarn":
    "On-chain addresses cannot receive a real pour. Use a Lightning address.",
  "claim.recharge": "Recharge {s}s",
  "claim.powChallenge": "Requesting a puzzle…",
  "claim.powSolving": "Proving you're not a bot…",
  "claim.powSending": "Sending your pour…",
  "claim.cancel": "Cancel",
  "claim.submit": "Drink a random pour",
  "claim.solving": "Solving puzzle",
  "claim.paying": "Paying over Lightning",
  "claim.starting": "Starting",
  "claim.maintBtn": "Spring is under maintenance",
  "claim.sealedBtn": "Spring is sealed",
  "claim.dryBtn": "Hold the streak",
  "claim.dryHold":
    "The spring is dry. Empty days do not break a streak. Press pour to hold today anyway. No sats.",
  "claim.wait": "Wait {s}s",
  "claim.powFoot":
    "Drinking briefly uses your device to solve a spam-blocking puzzle first (~2–4s of CPU on most phones). Also enforces IP and address limits. Sats are paid over Lightning, not promised on a ledger.",
  "pour.jackpot": "Jackpot pour",
  "pour.rare": "Rare pour",
  "pour.paid": "Paid",
  "pour.to": "Paid over Lightning to",
  "pour.day": "Day {n} streak",
  "pour.graceUsed": "Grace day used. The streak holds.",
  "pour.graceEarned": "Grace day earned. Miss once and it still holds.",
  "pour.hallow": "Haunting badge earned. Three drinks, not a fill. It stays beside your name.",
  "pour.close": "Close",
  "claim.thousand": "1000th",
  "claim.legacy": "Legacy",
  "mark.medal": "500th pour",
  "well.fillAria": "Fill the spring",
  "board.pours": "{n} pours",
  "board.pourOne": "1 pour",
  "board.streakDays": "{n}d streak",
  "board.noStreak": "no streak",
  "board.streakShort": "{n}d",
  "basin.fills": "{n} fills",
  "basin.fillOne": "1 fill",
  "basin.hide": "Hide",
  "recent.lightning": "Lightning",
  "relative.justNow": "just now",
  "relative.s": "{n}s ago",
  "relative.m": "{n}m ago",
  "relative.h": "{n}h ago",
  "relative.d": "{n}d ago",
  "error.reach": "Could not reach the fountain. Try again.",
  "know.updated": "9 November 2026",
  "know.lead":
    "The fountain pays small sats. This is how not to lose bigger ones. It is not a reason to buy.",
  "know.home":
    "If the coins start to matter, read this before you leave them somewhere.",
  "know.fromFaq": "How not to lose them:",
  "know.keys.title": "Not your keys",
  "know.keys.body":
    "If someone else can freeze the coins, they are not yours. An exchange balance is a promise. A promise can be broken.",
  "know.exchange.title": "Don't leave coins on an exchange",
  "know.exchange.body":
    "Fine for a trade. Not for the hold. Exchanges get hacked, go broke, and lock withdrawals. When the trade is done, take the coins off.",
  "know.hot.title": "A hot wallet is for spending",
  "know.hot.body":
    "Phoenix, Wallet of Satoshi, Alby, and the rest are how you drink here. They stay online. Phones get stolen. Apps get broken into. Keep walking-around sats there. Do not leave a pile you would hate to lose.",
  "know.cold.title": "Cold is the vault",
  "know.cold.body":
    "A hardware wallet keeps the keys offline. Buy it from the maker, not a stranger in a marketplace. Write the seed on paper or steel. The device can die. The words are the coins. Two copies, two places. Not a photo. Not a cloud note. Not a chat.",
  "know.seed.title": "Never type the seed",
  "know.seed.body":
    "No site will ask for it, including this one. Not support. Not a refund. Not a verification. If someone asks for the words, they are taking the coins.",
  "know.lightning.title": "Lightning is not the vault",
  "know.lightning.body":
    "This spring pays Lightning. Lightning is for small, fast sats. A Lightning balance often still sits on someone else's node unless you run your own. When the amount matters, move it on-chain to an address you control.",
  "know.address.title": "Two kinds of address",
  "know.address.body":
    "name@wallet.com is Lightning. bc1… is on-chain. This fountain only pays Lightning. A bc1 address will not drink.",
  "know.test.title": "Send a little first",
  "know.test.body":
    "New wallet, new address: send a small test. Wait until it arrives. Then send the rest.",
  "know.price.title": "The price moves",
  "know.price.body":
    "The fountain is not telling you to buy. If you do, only what you can leave alone for years. Don't borrow to buy it.",
  "know.tonight.title": "Check tonight",
  "know.tonight.body":
    "If the phone dies, can you still reach the coins? If the answer is no, fix that before the stack grows.",
  "faq.phoenix.title": "I use Phoenix",
  "faq.phoenix.body":
    "In Phoenix: Receive → Lightning address. Copy the name@phoenixwallet.me style string. Not a bolt11 invoice. Not an on-chain bc1… address. Not a QR of an invoice for a fixed amount. Phoenix must be online enough to settle. If the pour fails, wait and drink again after the cooldown — you are not charged a second daily drink unless sats actually landed.",
  "faq.wallets.title": "What wallets work?",
  "faq.wallets.body":
    "Any wallet that gives you a Lightning address: Phoenix, Wallet of Satoshi, Alby, Zeus, Blink, Muun (Lightning address if it offers one), and most others. On-chain Bitcoin addresses do not pay. New drinkers need the name@wallet.com form. A bare LNURL code (lnurl1…) only works if it drank here before 18 December 2026.",
  "faq.legacy.title": "What is Legacy?",
  "faq.legacy.body":
    "The first 100 unique paid drinkers of the original spring got a Legacy badge. That set is closed for good, and no new Legacy badges are awarded. Badges that survived the November 2026 rebuild stay on the board.",
  "faq.animals.title": "Shrimp, fish, dolphin, whale?",
  "faq.animals.body":
    "Lifetime paid sats on that hashed address. Under 1,000 is shrimp. 1,000–4,999 is fish. 5,000–9,999 is dolphin. 10,000+ is whale. It is a level, not a prize.",
  "faq.fill.title": "How do I fill the spring?",
  "faq.fill.body":
    "Tap the fountain. Paste your Lightning address (for the daily cap), pick an amount, pay the invoice. Min 100 sats. Max 10,000 sats. One address per 24 hours. 100% to pours. Paid fills are listed under the basin by total filled: Drop under 1,000 sats, Stream 1,000–4,999, Flood 5,000 and up.",
  "faq.cap.title": "Why is there a cap?",
  "faq.cap.body":
    "This is a small public spring, not a donation drive and not a mixing tub. Filling does not buy extra drinks or better odds. It does put your masked address under the basin.",
  "faq.sealed.title": "Sealed or dry?",
  "faq.sealed.body":
    "Sealed means the keeper’s wallet is not connected — nobody can drink or fill. Dry means the wallet is on but the pot is under 21 sats. Empty days do not break a streak. Fill if you can.",
  "faq.puzzle.title": "Why a puzzle before I drink?",
  "faq.puzzle.body":
    "Proof-of-work. It slows bots. Your phone does it in the background. Humans should barely notice.",
  "faq.mixer.title": "Is this a mixer?",
  "faq.mixer.body":
    "No. Tips are capped, invoices are fixed, and pours are random small drinks to whoever shows up. Do not send stolen coins. We do not KYC you. We also do not wash value.",
  "faq.feedback.title": "How do I send feedback?",
  "faq.feedback.body":
    "Use the feedback page. It opens mail to the keeper. Do not send seeds or NWC strings.",
  "faq.data.title": "What about my data?",
  "faq.data.body":
    "No accounts. We store hashes of IP and Lightning address, a masked name on the board, and paid amounts. A hash is not anonymous. Read Privacy and Terms.",
  "recent.title": "Recent pours",
  "recent.body": "The last paid drinks from the fountain.",
  "recent.empty": "No drips yet. Be the first.",
  "recent.paid": " · Paid",
  "recent.jackpot": " · Jackpot",
  "board.title": "The spring",
  "board.body": "Paid drinks only.",
  "board.leaders": "Leaderboard",
  "board.streaks": "Streaks",
  "board.guides": "Guides",
  "guides.title": "The guides",
  "guides.body": "Who brought the most people to the spring. First paid drinks only.",
  "guides.empty":
    "No invites yet. After your first pour, your link is on the drink card.",
  "guides.count": "{n} invited",
  "guides.countOne": "1 invited",
  "board.empty": "No paid drinkers yet. First pour starts a streak.",
  "board.frozen":
    "Streaks are frozen while the spring is under maintenance.",
  "animal.shrimp": "Shrimp",
  "animal.fish": "Fish",
  "animal.dolphin": "Dolphin",
  "animal.whale": "Whale",
  "donor.drop": "Drop",
  "donor.stream": "Stream",
  "donor.flood": "Flood",
  "basin.title": "The basin",
  "basin.tab": "Basin",
  "basin.body": "Who filled the spring. Listed. No extra drink, no better odds.",
  "basin.empty": "No fills yet. The first paid invoice is listed here.",
  "how.aimTitle": "Aim",
  "how.aimBody":
    "Drop in a Lightning address like name@walletofsatoshi.com or you@getalby.com.",
  "how.drinkTitle": "Drink",
  "how.drinkBody":
    "A puzzle proves you are not a bot. Then the fountain pays a random pour. A fuller spring pours a bigger sip. The jackpot grows faster than the sip.",
  "how.returnTitle": "Return",
  "how.returnBody":
    "Each UTC day adds a streak: +1% on the ordinary sip (cap +25%) and +1% on jackpot odds (cap +50%). Seven days earns one grace day. Empty days do not break a streak.",
  "footer.blurb":
    "Fountain of Youth pays real satoshis over Lightning from the keeper’s connected wallet. One drink per address per day. Streaks, Legacy, and the leaderboard count paid pours only. No accounts. IP hashed for rate limits. Lightning address hashed for streaks. No data sold.",
  "footer.fill": "Fill the spring",
  "footer.tips":
    "Tips are Lightning invoices, max 10,000 sats, one address per day. 100% to pours.",
  "nav.faq": "FAQ",
  "nav.know": "Good to know",
  "nav.changelog": "Changelog",
  "nav.feedback": "Feedback",
  "feedback.lead":
    "Tell the keeper if something broke, if a neighbour got locked out, or if you have an idea. This does not create an account. It opens your mail app to",
  "feedback.warn": "Do not send seeds, NWC strings, or the keeper phrase.",
  "feedback.write": "Write",
  "feedback.updated": "12 December 2026",
  "feedback.bug": "Bug",
  "feedback.idea": "Idea",
  "feedback.translation": "Translation",
  "feedback.other": "Other",
  "feedback.message": "Message",
  "feedback.placeholder": "What should the keeper know?",
  "feedback.translationHint": "Which language, which text, and what should it say instead?",
  "feedback.send": "Open mail",
  "nav.privacy": "Privacy",
  "nav.terms": "Terms",
  "nav.github": "GitHub",
  "nav.x": "@FOYBTC",
  "nav.embed": "Embed",
  "nav.home": "Home",
  "nav.back": "Back to the spring",
  "legal.lang": "Language",
  "embed.kicker": "The well",
  "embed.title": "Fountain of Youth",
  "embed.flowing": "Flowing",
  "embed.resting": "Resting",
  "embed.sealed": "Sealed",
  "embed.jackpot": "Jackpot {sats}",
  "embed.drips": "{n} drips",
  "embed.drink": "Drink",
  "embed.help":
    "A live badge for your site. The pot and jackpot update on their own. No account. No tracking.",
  "embed.iframe": "Iframe",
  "embed.copy": "Copy",
  "embed.copied": "Copied",
  "embed.json": "JSON",
  "embed.jsonHelp": "Public pot. CORS open. Cache about 20 seconds.",
  "guide.scout": "Scout",
  "guide.guide": "Guide",
  "guide.pathfinder": "Pathfinder",
  "guide.cartographer": "Cartographer",
  "guide.markLabel": "{tier} · {n} invited",
  "guide.markLabelOne": "{tier} · 1 invited",
  "guide.lineNone": "Bring a friend, earn a badge",
  "guide.lineOne": "1 invited · {left} to {tier}",
  "guide.line": "{n} invited · {left} to {tier}",
  "guide.lineTop": "{n} invited · top level",
  "guide.copyLink": "Copy link",
  "guide.yourLink": "Your invite link",
  "guide.copyAria": "Copy invite link",
  "guide.none":
    "Share it. When someone takes their first paid drink through it, you earn the Scout badge.",
  "guide.progressOne": "1 person invited · {left} more for {tier}",
  "guide.progress": "{n} people invited · {left} more for {tier}",
  "guide.top": "{n} people invited · top level",
  "guide.invitedLine":
    "You came through an invite link. You now count toward your guide's badge.",
  "faq.guide.title": "What is the Guide badge?",
  "faq.guide.body":
    "After your first paid drink, the drink card shows your invite link. When someone takes their first paid drink through it, they count for you. Scout at 1, Guide at 3, Pathfinder at 10, Cartographer at 21. It is a badge only: no extra sats, no better odds. Each person counts once, for one guide. An address that already drank does not count, and neither does a drink from a connection you have drunk from yourself. The link carries a random code, not your address. No account.",
  "faq.updated": "18 December 2026",
  "faq.maint.title": "Why is the spring closed?",
  "faq.maint.body":
    "The keeper closes the spring while working on it, for an update to the site or a fix to the Lightning connection that pays the pours. Drinking and filling pause until it reopens. Streaks freeze for those days, so you will not lose a day because the spring was closed.",
  "faq.what.title": "What is this?",
  "faq.what.body":
    "A public Lightning spring. Paste an address, drink a random pour of sats. No account. The pot is loaded by the keeper and by tips. 100% of tips go back into pours.",
  "faq.why.title": "Why give away free bitcoin?",
  "faq.why.body":
    "So more people discover Bitcoin. A first sat you actually receive beats a thread you only read. This is not a business. Tips refill the spring. They do not pay a salary.",
  "faq.fees.title": "Does the keeper skim?",
  "faq.fees.body":
    "No. Every sat in the pot comes from fills and the keeper's own stack, and every sat that leaves goes to someone who drinks. Sending over Lightning costs a routing fee on top of each pour, and the spring pays it. That fee is charged to the pot as it happens, so the pot always matches the wallet behind it. Nothing is held back. The payout code is open source.",
  "faq.fees.total": "Routing fees paid so far: {sats}.",
  "faq.how.title": "How do I drink?",
  "faq.how.body":
    "You need a Lightning address that looks like email: you@wallet.com. Paste it on the home page and press Drink. One paid pour per Lightning address per UTC day. A shared building Wi‑Fi can pour two times a day so neighbours are not locked out. Optional board name (3–16 characters) is public if you set one.",
  "faq.howMuch.title": "How much can I get?",
  "faq.howMuch.body":
    "Random. Absolute floor is 21 sats. A fuller spring pours a bigger sip and a bigger jackpot. The jackpot is 10% of the well. Odds are higher when that prize is small, and rarer when it is huge, so one hit cannot empty a full spring. With up to 16,000 sats in the spring the chance is 5% per drink, 1 in 20. At 50,000 it is 1.6%, at 100,000 it is 0.8%. Your first drink cannot win it, so nobody can chase it with piles of new addresses. From your second drink on, you can. One jackpot per UTC day. A day pays about 30% of the pot in ordinary pours, then it rests. Under 1,000 sats the day does not rest. Jackpots sit outside that. A streak adds up to +25% on the sip and multiplies jackpot odds by up to 1.5×.",
  "faq.streak.title": "What is a streak?",
  "faq.streak.body":
    "Drink on consecutive UTC days with the same Lightning address. Miss a day and it resets — unless you hold a grace day. Seven paid days in a row earns one grace day. One miss spends it. Two misses still wipe the streak. If you already had seven days when this started, you have one. Days the spring is empty do not count as a miss, even if you do not show up. If it is resting, press pour anyway to hold the streak without sats.",
  "faq.hallow.title": "What is the Haunting badge?",
  "faq.hallow.body":
    "For October, three drinks on consecutive UTC days earn a jack-o'-lantern badge beside that name. A drink already taken counts toward the three. One drink is not enough. Filling the spring does not earn it. It does not raise the sip or the jackpot odds. On 1 November the offer closes. Badges already earned stay.",
  "faq.embed.title": "Can I put the well on my site?",
  "faq.embed.body":
    "Yes. A small live badge: iframe /embed, or fetch /api/pot for JSON. No key. The numbers are already on the home page.",
  "faq.lang.title": "Idioma / language",
  "faq.lang.body":
    "English, Spanish, Malay, German or Swedish. The switch is in the header. It stays on this device.",
  "error.alreadyDrank": "That Lightning address already drank today.",
  "error.ipCap":
    "This connection already poured enough today. Shared Wi‑Fi gets two drinks a day.",
  "error.farmClosed":
    "This connection has opened enough new addresses. Drink from one that already knows the spring.",
  "error.freshClosed":
    "The spring has paid enough first drinks today. Come back tomorrow, or drink from one that already knows it.",
  "error.lnurlClosed":
    "New drinkers need a Lightning address like you@wallet.com. Your wallet shows one under Receive.",
  "error.hostBanned":
    "Drinks to this wallet's domain are paused: too many new addresses came from it. Use another wallet, or write to the keeper under Feedback.",
  "error.puzzleLight": "The puzzle was too light. Try the pour again.",
  "error.resting": "The fountain is resting until tomorrow.",
  "error.course": "Today's spring has run its course. Come back tomorrow.",
  "error.streakHeld": "Your streak is held.",
  "error.recharge": "The spring is recharging. Try again in a moment.",
  "error.lnOnly":
    "Real pours are Lightning only. Use a Lightning address like you@wallet.com.",
  "error.pasteLn": "Paste a Lightning address (name@host).",
  "error.sealed": "The spring is sealed. The keeper has not connected Lightning yet.",
  "error.puzzleExpired": "The puzzle expired. Try the pour again.",
  "error.tooFast": "That was too fast. Drink like a human.",
  "error.puzzleFail": "The spring puzzle failed. Try again.",
  "error.nameTaken": "That name is taken.",
  "error.dry": "The spring is dry. Come back when the keeper fills it.",
  "error.walletLow": "The connected wallet does not have enough sats for a pour.",
  "error.invoicePage":
    "That wallet sent a page instead of an invoice. The address was not rejected. Try again, or use another one.",
  "error.invoiceSoft":
    "That wallet could not make an invoice. The address was not rejected. Try again.",
  "error.addressMissing":
    "That Lightning address was not found. Check it and try again.",
  "error.payOffline":
    "The spring could not send the pour. Your address is fine. The keeper's wallet may be empty or offline.",
  "error.paySlow":
    "The spring could not send the pour in time. Your address is fine. Try again.",
  "error.payFail": "Lightning payment failed.",
  "error.slow": "Slow down a moment, then try again.",
  "error.maint": "The spring is under maintenance. Streaks are frozen. Come back soon.",
  "xmas.kicker": "Winter Lights",
  "xmas.body": "Drink three days in a row to earn a candle badge.",
  "xmas.mark": "Candle badge",
  "xmas.progress": "Candle {n} of 3",
  "xmas.nights": "{n} nights left",
  "xmas.nightsOne": "The last night",
  "xmas.meterLine": "{n} invited",
  "xmas.meterNext": "Next: {sats} at {left} more invited",
  "xmas.meterMax": "The refill is at its maximum.",
  "xmas.meterAria": "Final refill size",
  "pour.xmas": "Candle badge earned. Three drinks, not a fill. It stays beside your name.",
  "faq.xmas.title": "What is Winter Lights?",
  "faq.xmas.body":
    "From 1 to 25 December, three drinks on consecutive UTC days light a candle badge beside that name. A drink already taken counts toward the three. One drink is not enough. Filling the spring does not earn it, and it does not raise the sip or the jackpot odds. Invites also grow the final refill. Every first paid drink through an invite link adds to a shared meter. On 25 December the keeper refills the spring with 10,000 sats, plus 3,000 more for every ten people invited, up to 70,000. The meter is a public count, not a payout. The candle stays after the event.",
};
