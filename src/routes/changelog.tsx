import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/legal-page";

export const Route = createFileRoute("/changelog")({
  component: ChangelogPage,
  head: () => ({
    meta: [{ title: "Changelog · Fountain of Youth" }],
  }),
});

function ChangelogPage() {
  return (
    <LegalPage kicker="the spring" title="Changelog" updated="19 December 2026">
      <p>
        What changed in public. No commit noise. The fountain is still a
        fountain.
      </p>

      <LegalSection title="1.8.1 — 19 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Same pours, same bands, same odds, same jackpot, same streaks, same
            badges.
          </li>
          <li>
            Added ban hammer: the keeper can now pause drinks to a wallet&apos;s domain, for 6
            hours up to 30 days, when someone uses it to farm new addresses. It leaves more
            sips for real people. If your wallet gets caught in it, the card
            says so, and you can write to the keeper.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.8.0 — 18 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Same pours, same bands, same odds, same jackpot, same streaks, same
            badges.
          </li>
          <li>
            Your stats have their own place: the small chart icon at the top,
            next to the language. Tap it, enter your address, and see your
            streak, total sats, pours, boosts, badges, grace day and invite
            link.
          </li>
          <li>
            New in there: your longest streak. It is worked out from your paid
            pours on record, so lose a streak and the record still stands.
          </li>
          <li>
            The FAQ now gives the real jackpot chance for each size of pot, and
            says plainly that a first drink cannot win it. Your stats show your
            own chance on the next drink, like 1 in 16, or that today&apos;s
            jackpot is already won. The odds themselves have not changed.
          </li>
          <li>
            The drink card is only for drinking now: an address, a name and a
            button. The card after a drink is shorter too: how much you got,
            your streak and your invite link.
          </li>
          <li>
            New drinkers now need a Lightning address like you@wallet.com. A
            bare LNURL code (lnurl1…) no longer works for a first drink.
            Someone was using piles of them to take nearly every pour, and
            people kept arriving to a spring that was still filling.
          </li>
          <li>
            If your LNURL code drank here before 18 December, nothing changes
            for you.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.9 — 14 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Same pours, same bands, same odds, same jackpot, same limits, same
            streaks, same badges. This one is only about how the fountain
            looks.
          </li>
          <li>
            A new fountain, drawn by hand in Illustrator by{" "}
            <a
              href="https://nostr.com/profile/ff18165afde00852d49a4e1316c981c7af0164c1810c0bc0fe41d361dd7ca7f0"
              target="_blank"
              rel="noreferrer"
              className="text-gold underline-offset-2 hover:underline"
            >
              @GoldfishThumb1
            </a>{" "}
            on Nostr. Three gold tiers, real depth, and gold water falling
            from one bowl into the next.
          </li>
          <li>
            The water moves: light runs down each falling sheet and ripples
            spread where it lands.
          </li>
          <li>
            While you claim, the water runs a little faster and coins spill
            over the top basin and tumble down the tiers with it. The rest of
            the time there are no coins, just the water.
          </li>
          <li>
            When the spring is dry, the water and the pools fade away and the
            bowls stand empty until it fills again.
          </li>
          <li>
            If your device is set to reduce motion, the fountain stands still.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.8 — 14 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Same pours, same bands, same odds, same limits, same badges.
            Nothing about what you receive has changed.
          </li>
          <li>
            The pot now shows what the spring can actually pour. It used to
            count sats the wallet no longer held, so it could show thousands
            of sats, let you solve the puzzle, then turn you away. Now an
            empty wallet shows as an empty spring, here and on the badge
            other sites embed.
          </li>
          <li>
            A day the wallet runs dry counts as a dry day, so it no longer
            breaks your streak, the same as when the pot itself runs out.
          </li>
          <li>
            No jackpot is shown while the spring is dry. There was never one
            to win.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.7 — 13 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Same pours, same bands, same odds, same jackpot, same limits, same
            streaks, same badges. Nothing about what you receive has changed.
          </li>
          <li>
            The page checks the spring less often, and everyone looking at it
            shares one reading. The pot, the recent pours and the boards can
            trail by up to a minute. The pour card still shows yours the moment
            it lands.
          </li>
          <li>
            This keeps the spring well inside its monthly database allowance,
            so it does not go quiet before Christmas is over.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.6 — 12 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Same pours, same bands, same odds, same jackpot, same limits, same
            badges. Nothing about what you receive has changed.
          </li>
          <li>
            The spring speaks German and Swedish. Pick Deutsch or Svenska in
            the language switch, or it opens in your language on its own if
            your browser is set to one of them.
          </li>
          <li>
            The feedback page has a Translation tab. If a line in any language
            reads wrong, tell the keeper which one and what it should say.
          </li>
          <li>
            If you lose a streak through no fault of your own, write to the
            keeper. The keeper can now hand the run back, and your next pour
            carries it on from there. Badges still count real paid days only.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.5 — 10 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Same pours, same bands, same odds, same jackpot, same limits, same
            streaks, same badges. This one is only about how things look.
          </li>
          <li>
            The mark in the top-left corner is a drawn bitcoin glyph instead of
            the ₿ character, and the same mark now sits on the live badge other
            sites embed. It still takes you home. It comes from Bitcoin Icons, a
            free, open set drawn by the Bitcoin Design Community.
          </li>
          <li>
            New badges on the basin. The drop is from that same open set, and
            the flood — which was three shapes fighting each other in a very
            small circle — is now rain falling on rising water.
          </li>
          <li>
            The whale is a tail above the water rather than a whole whale. At
            the size these badges are drawn, a tail is the part you can actually
            recognise.
          </li>
          <li>
            On a computer, the keeper lock in the corner no longer draws a box
            behind itself when you point at it. It just turns gold.
          </li>
          <li>
            Whale and flood no longer sit on a solid gold circle. Both now use
            the same faint gold as the tiers below them, which stops the top of
            each board from shouting over the sats beside it.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.4 — 8 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Same pours, same bands, same odds, same jackpot, same limits, same
            streaks, same badges. Nothing about what you receive has changed.
          </li>
          <li>
            Sending sats over Lightning costs a small routing fee, and the
            spring pays it on top of every pour. Until now those fees were not
            counted, so the pot slowly claimed more than the wallet behind it
            actually held, and the difference was corrected later in one lump —
            which looked, from outside, like sats going missing. Fees now come
            out of the pot as they happen, a sat at a time. The running total is
            under the FAQ, next to the answer about whether the keeper skims.
            Short version: never has, and now you can check.
          </li>
          <li>
            The sats figure updates itself. The spring used to show a number
            that only got checked against the wallet when a pour went out or the
            keeper pressed refresh; it now re-reads the wallet while anyone is
            looking at the page.
          </li>
          <li>
            The name in the top-left corner is gone from every page. The ₿ mark
            is still there and still takes you home. The page already says what
            it is.
          </li>
          <li>
            The language picker is one small button instead of a row of three.
            Tap it for English, Español or Bahasa Melayu.
          </li>
          <li>
            If you have not drunk here before, the small print under the address
            field now points you to a wallet instead of explaining the streak
            system — which is of no use until you have somewhere to receive a
            sat. Nothing changed for anyone who has drunk before.
          </li>
          <li>
            The Good to Know link appeared twice at the bottom of the front
            page. Now once.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.3 — 7 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            A security release. Nothing changed in what you get: same pours,
            same bands, same odds, same jackpot, same limits, same streaks,
            same badges.
          </li>
          <li>
            When a pour is slow, the spring now waits to hear from your wallet
            instead of assuming the worst. You may see a note that the pour was
            sent but not confirmed yet — that is the honest answer, and it
            settles itself within a minute or so. Before, a slow payment could
            be written off as failed while it was still on its way.
          </li>
          <li>
            The draw now comes from the same kind of randomness used for keys
            and seeds, rather than the ordinary sort a browser or a server uses
            for shuffling. Your odds are unchanged. It is simply no longer the
            sort of random that could in principle be worked out from watching
            enough pours.
          </li>
          <li>
            The spring is stricter about which hosts it will fetch a Lightning
            invoice from. Ordinary Lightning addresses are unaffected. A very
            unusual one might now be refused; if yours stops working, the
            feedback page is the place to say so.
          </li>
          <li>
            The keeper's door was rebuilt. The keeper phrase is no longer kept
            on the device or sent with every check, and the spring now holds it
            the way a password should be held. Changing it asks for the current
            one.
          </li>
          <li>
            Pages should feel quicker. The fountain was redoing a pile of
            database work on every single page load and every refresh, and now
            does it once.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.2 — 6 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            The spring keeps a bigger puddle standing — about three hours'
            worth of the day instead of two. The same amount still pours out
            over a day; you are just less likely to arrive and be told it is
            still filling.
          </li>
          <li>
            Yesterday the fountain turned people away to wait far more often
            than it needed to, while sats it was holding back went unpoured by
            midnight. This hands those out instead of letting them go.
          </li>
          <li>
            Nothing else changed. Same pours, same odds, same jackpot, same
            limits, same streaks.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.1 — 5 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            The card you see after a drink says less. How many sats are left in
            the spring is gone from it — that number is on the front page
            already, and it was crowding the one thing the card is for.
          </li>
          <li>
            Your lifetime total now appears from your second drink onwards. On
            a first drink it was repeating the figure printed in large type
            just above it.
          </li>
          <li>
            The jackpot bonus line only shows once a streak has actually earned
            you one, instead of telling every new drinker their bonus is zero.
          </li>
          <li>
            If your streak had lapsed, typing your address used to say your
            streak was waiting and to drink today to continue it. That was
            wrong — a lapsed streak is gone, and today's drink starts a new one
            at day 1. It now says so.
          </li>
          <li>
            New picture when someone pastes a link to the fountain.
          </li>
          <li>
            Nothing changed in the pour. Same bands, same jackpot, same odds,
            same badges, same streaks, same basin.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.7.0 — 4 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            The day's sats no longer all arrive at once. Picture a basin under
            the spring: it holds about two hours' worth, water runs into it at
            a steady rate all day and all night, and each drink takes its own
            size out of it. The same amount is poured over a day as before.
          </li>
          <li>
            When the basin is full the overflow runs away and is not kept. A
            quiet night is not saved up for whoever arrives first in the
            morning. This is the point of the change: the day used to be
            claimable in full at 01:00 CET and was often gone within two hours,
            which left the spring dry for most of the hours anyone is awake.
          </li>
          <li>
            You may be told the spring is filling, and how long to wait. That
            is not the same as the day having run its course — it usually means
            minutes. Your streak is held either way, whichever message you get.
          </li>
          <li>
            A drink now waits until a whole sip fits rather than handing you
            whatever is left in the basin. Short wait, proper drink.
          </li>
          <li>
            The boards no longer write out shrimp, fish, dolphin or whale, and
            the basin and guides boards no longer write out their levels
            either. The mark next to the name already says it. Nothing about
            the levels themselves changed — same thresholds, same marks.
          </li>
          <li>
            Nothing changed in the pour itself. Same bands, same jackpot, same
            odds, same badges, same streaks, same 30% of the pot in a day.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.6.2 — 2 December 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            If you share a mobile connection with thousands of other people, as
            many networks do, the spring can turn you away for something
            someone else did on that line. Write to the keeper — the feedback
            page has the address — and it can now be cleared by hand. The
            address you drink to is never the thing being blocked.
          </li>
          <li>
            The keeper can now see how often the spring says no, and why. Counts
            only, by reason, for a day at a time. No addresses, no connections,
            nothing that says it was you. It is there so the limits can be
            loosened where they are turning away real people.
          </li>
          <li>
            Nothing changed in the pour, and no limit got tighter. Same bands,
            same two drinks a day on a shared line, same jackpot odds, same
            badges, same streaks.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.6.1 — 30 November 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            A streak now lifts your jackpot odds on a small spring too. When
            the well was low the boost was being capped away, so a long
            streak counted for nothing there while the drink card still
            showed it. On a fuller spring nothing changes.
          </li>
          <li>
            The sip boost was never affected. A streak still adds up to 25%
            to an ordinary pour, at every size of spring.
          </li>
          <li>
            The fountain pours properly. Water falls bowl to bowl instead of
            in thin lines, and the sats drop from the middle bowl into the
            basin.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.6.0 — 26 November 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Malay. The switch in the header now says EN, ES and MS, and a
            browser set to Malay opens in Malay.
          </li>
          <li>
            Winter Lights, 1 to 25 December. Drink three days in a row to
            light a candle badge beside your name. A fill does not count, and
            the pour and the odds stay the same.
          </li>
          <li>
            Invites grow the final refill. Every first paid drink through an
            invite link adds to a shared meter on the home page. On 25
            December the keeper refills the spring, up to 70,000 sats.
          </li>
          <li>
            Shared links now show a description when you paste them into a chat
            or a post.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.5.3 — 21 November 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Invite links. After your first paid drink, the drink card shows a
            link of your own. Paste your address to find it again.
          </li>
          <li>
            The Guide badge grows with the people you bring. Scout at one,
            Guide at three, Pathfinder at ten, Cartographer at twenty-one. It
            sits beside your name on the board.
          </li>
          <li>
            A Guides tab on the board shows who brought the most people to the
            spring.
          </li>
          <li>
            Only a first paid drink counts, once, for one guide. A drink from a
            connection you drank from yourself does not. The badge pays
            nothing extra and does not change the odds.
          </li>
          <li>
            The link carries a random code, not your address. Privacy and
            Terms say what is stored.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.5.2 — 20 November 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            The fountain does not pay places under sanctions. Visitors from
            Russia and North Korea are turned away before any pour.
          </li>
          <li>
            Connection limits are harder to dodge. The spring now trusts only
            the address its host reports.
          </li>
          <li>
            The daily jackpot can no longer be farmed. Late in the day, when
            the regular pours had nearly run out, only a jackpot could still
            get through, so people waited for it. Now the last regular pours
            shrink to fit, and the spring rests for everyone at once, jackpot
            included.
          </li>
          <li>
            Legacy is closed for good. Nobody new earns it, and the FAQ and
            Terms say so.
          </li>
          <li>
            The dolphin mark is now a clean line icon, drawn the same way as
            the fish and the whale.
          </li>
          <li>
            Privacy and Terms updated. They name the host and the database,
            and add the age rule and the sanctions rule.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.5.1 — 9 November 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Falling coins move again. After the Haunting closed they sat still
            at the spout. They drop into the basin once more.
          </li>
          <li>
            After the puzzle, a wallet that sends a page instead of an invoice
            no longer marks the address invalid. If the spring's own wallet is
            empty, it says so.
          </li>
          <li>
            A page for people new to bitcoin. Don't leave a stack on an
            exchange or in a hot wallet. Lightning here is spending money, not
            a vault.
          </li>
          <li>
            The dolphin mark is a dolphin. Beak, dorsal fin, tail.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.5.0 — 24 October 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            The keeper has a watch. Each day shows new addresses against old
            ones, and a connection that drank from three or more addresses.
            Drinkers do not see it. The line itself is not shown.
          </li>
          <li>
            A new address drinks a small sip and cannot hit the jackpot. The
            same connection can open two new addresses in fourteen days. The
            third is turned away. An address that already drank is left alone.
            First drinks share one third of the day's budget. The other two
            thirds stay for names the spring already knows.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.4.9 — 20 October 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            The jack-o'-lantern needs three paid days in a row inside October.
            A streak from before the month does not count. A three-day streak
            that is already inside October still earns it. A day the spring
            only held does not count. The mark comes off if three October
            drinks were never paid.
          </li>
          <li>
            The drink puzzle is one bit harder. About two to four seconds on a
            phone, still fine on a weak one. Bots pay twice the work.
          </li>
          <li>
            A shared link shows a card: the name, and one Lightning drink a day.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.4.8 — 17 October 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Under 1,000 sats the daily 30% does not apply. A tiny pot may be
            emptied. At 1,000 sats and above, the day still rests.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.4.7 — 16 October 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            One jackpot per UTC day. After it hits, the rest of the day is
            ordinary pours. It still does not count toward the 30%. The keeper
            has a separate bar for it, and a countdown until both reset.
          </li>
          <li>
            Until 31 October the page counts down to the great filling. It
            does not ask anyone to fill.
          </li>
          <li>
            A pour is taken off the pot before Lightning is paid. If the
            payment fails, the sats go back. A burst cannot spend the same
            sats twice.
          </li>
          <li>
            The two drinks a day are counted from the connection the host
            actually saw. A visitor cannot invent a new one in a header.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.4.6 — 14 October 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            A UTC day pays about 30% of the pot, then the spring rests. It was
            15%. The keeper sees a bar for how much of that day is already
            spent. Jackpots do not count toward the cap.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.4.5 — 13 October 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Through 31 October, the Haunting. Three drinks in a row earn a
            jack-o'-lantern badge beside that name. A fill does not. The pour
            is unchanged. On 1 November the offer closes. Badges stay. A drink
            already taken counts toward the three. One drink is not the badge.
            The proof-of-work bar burns orange through the month.
          </li>
          <li>
            A broken streak stays broken. Pressing pour on a dry day no longer
            brings an old streak back onto the board.
          </li>
          <li>
            The keeper can refuse a Lightning address from filling. Drinking
            is unchanged. The list starts empty.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.4.1 — 3 September 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            A streak now lifts the ordinary sip too: +1% per UTC day, capped at
            +25%. It also multiplies jackpot odds by up to 1.5×.
          </li>
          <li>
            A fuller spring pays a bigger sip and a bigger jackpot. The jackpot
            is 10% of the pot. Odds get rarer as that prize grows, so one hit
            cannot empty a full well. A UTC day pays about 15% of the pot, then
            the spring rests. A streak still adds up to +25% on the sip and
            multiplies jackpot odds by up to 1.5×.
          </li>
          <li>
            A shared connection can pour two times a UTC day, down from four.
          </li>
          <li>
            The streak board lists every live streak, including day one. Old
            streaks that already died no longer crowd it out.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.4 — 3 September 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            English / Spanish switch in the header. Spain and Cuba drink here.
            It stays on this device.
          </li>
          <li>
            A live badge for other sites. iframe /embed, or GET /api/pot for
            JSON. CORS open. No key. The pot updates on its own.
          </li>
          <li>
            Seven paid days in a row earns one grace day. One miss spends it
            and the streak holds. Two misses still wipe it. Not free — you
            earn it again at 14, 21, …. Anyone who already had a live 7-day
            streak when this landed gets one.
          </li>
          <li>
            If the spring is dry, those days do not break a streak — even if
            you never show up. Press pour anyway to hold today. No sats, no
            extra day, grace is not spent.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.3 — 1 September 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            The basin. Who filled the spring, all-time, by sats. A listing,
            not a better pour.
          </li>
          <li>
            When someone fills, a short notice appears on the fountain and
            fades.
          </li>
          <li>
            Drink discloses the spam-blocking puzzle first, shows progress,
            and can be cancelled.
          </li>
          <li>
            “Resting until tomorrow” is the UTC day, not a sliding 24 hours.
            A second tap cannot flicker a pour through after a false close.
          </li>
          <li>The well can pour 500 times a UTC day, up from 200.</li>
          <li>
            If it is resting, press pour anyway. That holds your streak until
            tomorrow. No sats, no extra day on the counter.
          </li>
          <li>
            The 1,000th paid pour earns a badge. It shows as 1000th beside the
            level.
          </li>
          <li>
            Jackpot is 10% of the pot, up from 5%. Odds unchanged.
          </li>
          <li>
            Paid fills list on the basin even if the invoice sheet is closed.
          </li>
          <li>
            A shared connection can pour four times a UTC day, down from eight.
          </li>
          <li>
            Dolphin level at 5,000 lifetime sats. Fish, then dolphin, then
            whale.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.2.1 — 30 August 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>A secret badge was added. Drink, and maybe you find it.</li>
        </ul>
      </LegalSection>

      <LegalSection title="1.2 — 29 August 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Optional board name when you drink (3–16 characters). Shown instead
            of the masked address. Vulgar, racist, or hateful names are
            refused.
          </li>
          <li>
            One paid pour per Lightning address per UTC day. A shared
            connection (building Wi‑Fi) can pour eight times a day so
            neighbours are not locked out. One sofa still cannot drain a stack
            of wallets. Travel with the same address and the streak still
            counts.
          </li>
          <li>
            Jackpot pays the number under the fountain. It scales with the pot.
            It does not pay a leftover 2,100.
          </li>
          <li>
            The keeper can close the spring for maintenance. Drink and fill
            pause. Streaks freeze for those UTC days so a closed well does not
            reset you.
          </li>
          <li>
            Bugfixes: streaks that drank on the closed day stay on the board;
            paste an address and the card still shows streak, badge, and
            jackpot odds; falling coins land in the basin on phones, not the
            stem.
          </li>
          <li>
            Fill is the fountain. Tap it. The extra droplet in the corner is
            gone.
          </li>
          <li>
            Feedback page. Mail the keeper. Do not send seeds or NWC strings.
          </li>
          <li>
            Security: the keeper door slows down after a few wrong phrases.
            The connected wallet secret is stored under a key that is not in
            the public source.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="1.1 — 27 August 2026">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Fill the spring with a Lightning invoice. Cap 10,000 sats. One
            address per 24 hours. 100% to pours. A lore line when it lands.
          </li>
          <li>
            Pours and the jackpot scale with the pot. Odds stay the same.
            Streaks still only tilt chance, not size. A mid-size spring pays
            more than 21 sats on a common sip.
          </li>
          <li>Privacy, Terms, and FAQ pages.</li>
        </ul>
      </LegalSection>

      <LegalSection title="1.0 — first public drink">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            A no-account Lightning spring. Paste an address, drink a random
            pour.
          </li>
          <li>One paid drink per address per UTC day.</li>
          <li>
            Streaks, shrimp / fish / whale, and Legacy for the first 100 unique
            paid drinkers. That number will not be raised.
          </li>
          <li>Keeper-loaded Lightning. Proof-of-work against bots.</li>
        </ul>
      </LegalSection>
    </LegalPage>
  );
}
