type Dict = Record<string, string>;

/**
 * German. Informal "du", as German wallets and most of the bitcoin web use.
 * Fixed terms, so the site reads as one voice:
 *   fountain = Brunnen (hero: Jungbrunnen), spring = Quelle, pot = Topf,
 *   pour / sip = Schluck, fill = Füllung / auffüllen, keeper = Hüter,
 *   streak = Serie, grace day = Gnadentag, badge = Abzeichen,
 *   board = Rangliste (leaderboard tab: Bestenliste), basin = Becken.
 * Guide tiers avoid "Führer": Kundschafter, Lotse, Pfadfinder, Kartograf.
 * Numbers use German grouping (1.000) inside sentences; {sats} is formatted
 * by the caller with the de-DE locale.
 */
export const de: Dict = {
  "status.maintenance": "Wartung",
  "status.flowing": "Fließt",
  "status.sealed": "Versiegelt",
  "status.dry": "Trocken",
  "hero.kicker": "Der Jungbrunnen",
  "hero.title": "Trink einen zufälligen Schluck.",
  "hero.body":
    "Füge eine Lightning-Adresse ein. Der Brunnen zahlt einen zufälligen Schluck über Lightning – von einundzwanzig Sats bis zu einem Jackpot, der mit der Quelle wächst.",
  "hallow.kicker": "Der Spuk",
  "hallow.body":
    "Drei Schlucke in Folge bringen ein Kürbislaternen-Abzeichen. Eine Füllung zählt nicht, und der Schluck bleibt gleich.",
  "hallow.mark": "Spuk-Abzeichen",
  "hallow.progress": "Abzeichen {n} von 3",
  "hallow.nights": "Noch {n} Nächte",
  "hallow.nightsOne": "Die letzte Nacht",
  "refill.kicker": "Die große Füllung",
  "refill.wait": "Die Quelle steigt am 31. Oktober um 20:00 MEZ.",
  "refill.today": "Die Quelle steigt heute Nacht.",
  "well.reading": "Die Quelle wird gelesen…",
  "well.readFail": "Der Brunnen konnte nicht gelesen werden.",
  "well.sealed": "Versiegelt – wartet auf den Hüter",
  "well.remaining": "{sats} übrig",
  "well.jackpot": " · Jackpot {sats}",
  "well.tap": "Tippe auf den Brunnen, um aufzufüllen",
  "maint.title": "In Wartung",
  "maint.body":
    "Der Hüter hat die Quelle geschlossen, um daran zu arbeiten. Trinken und Auffüllen pausieren, bis sie wieder öffnet. Deine Serie ist eingefroren – sie reißt nicht, solange die Quelle geschlossen ist.",
  "stats.spring": "In der Quelle",
  "stats.poured": "Ausgeschenkt",
  "stats.drips": "Schlucke",
  "stats.dripsHint": "Bezahlte Lightning-Schlucke",
  "stats.yours": "Deine Statistik",
  "stats.streak": "Serie",
  "stats.longest": "Längste Serie",
  "stats.total": "Gesamt",
  "stats.pours": "Schlucke",
  "stats.sip": "Schluck-Bonus",
  "stats.jackpot": "Jackpot-Chance",
  "stats.oneIn": "1 von {n}",
  "stats.jackpotWon": "Schon weg",
  "stats.hint":
    "Gib deine Lightning-Adresse ein, um deine Serien, Summen und Abzeichen zu sehen.",
  "stats.none":
    "Für diese Adresse gibt es noch keinen bezahlten Schluck. Deine Statistik beginnt mit dem ersten, der Jackpot ist ab dem zweiten drin.",
  "claim.title": "Trinken",
  "claim.body":
    "Ein zufälliger Lightning-Schluck. Vollere Quelle, größere Schlucke und ein größerer Jackpot. Serien erhöhen den Schluck und die Jackpot-Chance.",
  "claim.lightning": "Lightning",
  "claim.onchain": "On-Chain",
  "claim.address": "Lightning-Adresse",
  "claim.boardName": "Name auf der Rangliste",
  "claim.optional": "optional",
  "claim.boardPlaceholder": "wird auf der Rangliste gezeigt",
  "claim.streakWaiting": "Keine Serie · trink heute, um eine zu starten",
  "nav.wallet": "Wallet holen",
  "wallet.updated": "8. Dezember 2026",
  "wallet.lead":
    "Der Brunnen zahlt über Lightning und braucht deshalb eine Lightning-Adresse, in die er schenken kann. Sie sieht aus wie eine E-Mail: du@wallet.com. Falls du noch keine hast, dauert das etwa zwei Minuten.",
  "wallet.install.title": "1. Installiere eine Wallet-App",
  "wallet.install.body":
    "Phoenix, Wallet of Satoshi, Blink und Alby funktionieren alle und geben dir eine Lightning-Adresse. Jede davon reicht, um hier zu trinken. Installiere eine auf deinem Handy.",
  "wallet.copy.title": "2. Kopiere deine Lightning-Adresse",
  "wallet.copy.body":
    "Öffne die App und such nach Empfangen. In Phoenix: Empfangen, dann Lightning-Adresse. Kopiere die Zeile, die wie du@phoenixwallet.me aussieht.",
  "wallet.paste.title": "3. Einfügen und trinken",
  "wallet.paste.body":
    "Zurück am Brunnen fügst du sie ins Adressfeld ein und drückst Trinken. Die Sats kommen in Sekunden an. Ein Schluck pro Adresse und UTC-Tag.",
  "wallet.onchain.title": "Eine bc1-Adresse funktioniert nicht",
  "wallet.onchain.body":
    "Das ist eine On-Chain-Bitcoin-Adresse, und diese Quelle zahlt nur über Lightning. Eine lange Zeichenkette, die mit lnbc beginnt, ist eine Rechnung, keine Adresse – auch das funktioniert nicht. Du brauchst die kurze mit einem @ darin.",
  "wallet.after.title": "Sobald es mehr als Kleingeld ist",
  "wallet.after.body":
    "Eine Handy-Wallet ist zum Ausgeben da. Sie ist immer online, und ein Handy kann verloren gehen oder gestohlen werden. Lass darin nur, was du nicht vermissen würdest, und nicht mehr.",
  "claim.noWallet": "Noch keine Lightning-Adresse?",
  "claim.getWallet": "Wallet holen",
  "claim.graceReady": "Gnadentag bereit – ein verpasster Tag löscht dich nicht.",
  "claim.onchainWarn":
    "On-Chain-Adressen können keinen echten Schluck empfangen. Nutze eine Lightning-Adresse.",
  "claim.recharge": "Lädt {s}s",
  "claim.powChallenge": "Rätsel wird angefordert…",
  "claim.powSolving": "Nachweis, dass du kein Bot bist…",
  "claim.powSending": "Dein Schluck wird gesendet…",
  "claim.cancel": "Abbrechen",
  "claim.submit": "Zufälligen Schluck trinken",
  "claim.solving": "Rätsel wird gelöst",
  "claim.paying": "Zahlung über Lightning",
  "claim.starting": "Startet",
  "claim.maintBtn": "Die Quelle ist in Wartung",
  "claim.sealedBtn": "Die Quelle ist versiegelt",
  "claim.dryBtn": "Serie halten",
  "claim.dryHold":
    "Die Quelle ist trocken. Leere Tage brechen keine Serie. Drück trotzdem, um den heutigen Tag zu halten. Keine Sats.",
  "claim.wait": "Warte {s}s",
  "claim.powFoot":
    "Vor dem Trinken löst dein Gerät kurz ein Rätsel gegen Spam (~2–4 s Rechenzeit auf den meisten Handys). Außerdem gelten Limits pro IP und Adresse. Sats werden über Lightning ausgezahlt, nicht in einem Kontobuch versprochen.",
  "pour.jackpot": "Jackpot-Schluck",
  "pour.rare": "Seltener Schluck",
  "pour.paid": "Bezahlt",
  "pour.to": "Über Lightning bezahlt an",
  "pour.day": "Tag {n} der Serie",
  "pour.graceUsed": "Gnadentag genutzt. Die Serie hält.",
  "pour.graceEarned": "Gnadentag verdient. Verpasst du einmal, hält sie trotzdem.",
  "pour.hallow":
    "Spuk-Abzeichen verdient. Drei Schlucke, keine Füllung. Es bleibt neben deinem Namen.",
  "pour.close": "Schließen",
  "claim.thousand": "1000.",
  "claim.legacy": "Legacy",
  "mark.medal": "500. Schluck",
  "well.fillAria": "Quelle auffüllen",
  "board.pours": "{n} Schlucke",
  "board.pourOne": "1 Schluck",
  "board.streakDays": "{n}-Tage-Serie",
  "board.noStreak": "keine Serie",
  "board.streakShort": "{n} T",
  "basin.fills": "{n} Füllungen",
  "basin.fillOne": "1 Füllung",
  "basin.hide": "Ausblenden",
  "recent.lightning": "Lightning",
  "relative.justNow": "gerade eben",
  "relative.s": "vor {n} s",
  "relative.m": "vor {n} Min.",
  "relative.h": "vor {n} Std.",
  "relative.d": "vor {n} T.",
  "error.reach": "Der Brunnen ist nicht erreichbar. Versuch es noch einmal.",
  "know.updated": "9. November 2026",
  "know.lead":
    "Der Brunnen zahlt kleine Sats. Hier steht, wie du größere nicht verlierst. Es ist kein Grund zu kaufen.",
  "know.home":
    "Wenn die Coins anfangen zu zählen, lies das, bevor du sie irgendwo liegen lässt.",
  "know.fromFaq": "So verlierst du sie nicht:",
  "know.keys.title": "Nicht deine Schlüssel",
  "know.keys.body":
    "Wenn jemand anderes die Coins einfrieren kann, gehören sie nicht dir. Ein Guthaben auf einer Börse ist ein Versprechen. Versprechen können gebrochen werden.",
  "know.exchange.title": "Lass keine Coins auf einer Börse liegen",
  "know.exchange.body":
    "Gut für einen Trade. Nicht zum Halten. Börsen werden gehackt, gehen pleite und sperren Auszahlungen. Wenn der Trade erledigt ist, zieh die Coins ab.",
  "know.hot.title": "Eine Hot Wallet ist zum Ausgeben da",
  "know.hot.body":
    "Phoenix, Wallet of Satoshi, Alby und die anderen sind, womit du hier trinkst. Sie bleiben online. Handys werden gestohlen. Apps werden geknackt. Behalte dort Sats für unterwegs. Lass keinen Haufen liegen, den du ungern verlieren würdest.",
  "know.cold.title": "Cold Storage ist der Tresor",
  "know.cold.body":
    "Eine Hardware-Wallet hält die Schlüssel offline. Kauf sie beim Hersteller, nicht bei Fremden auf einem Marktplatz. Schreib den Seed auf Papier oder Stahl. Das Gerät kann kaputtgehen. Die Wörter sind die Coins. Zwei Kopien, zwei Orte. Kein Foto. Keine Cloud-Notiz. Kein Chat.",
  "know.seed.title": "Tippe den Seed niemals ein",
  "know.seed.body":
    "Keine Seite wird danach fragen, auch diese nicht. Kein Support. Keine Rückerstattung. Keine Verifizierung. Wer nach den Wörtern fragt, nimmt dir die Coins.",
  "know.lightning.title": "Lightning ist nicht der Tresor",
  "know.lightning.body":
    "Diese Quelle zahlt über Lightning. Lightning ist für kleine, schnelle Sats. Ein Lightning-Guthaben liegt oft noch auf dem Node von jemand anderem, außer du betreibst deinen eigenen. Wenn der Betrag zählt, schick ihn On-Chain an eine Adresse, die du kontrollierst.",
  "know.address.title": "Zwei Arten von Adressen",
  "know.address.body":
    "name@wallet.com ist Lightning. bc1… ist On-Chain. Dieser Brunnen zahlt nur über Lightning. Mit einer bc1-Adresse kann man nicht trinken.",
  "know.test.title": "Schick erst ein wenig",
  "know.test.body":
    "Neue Wallet, neue Adresse: Schick einen kleinen Test. Warte, bis er ankommt. Dann schick den Rest.",
  "know.price.title": "Der Preis bewegt sich",
  "know.price.body":
    "Der Brunnen sagt dir nicht, dass du kaufen sollst. Wenn du es tust, dann nur so viel, wie du jahrelang liegen lassen kannst. Leih dir kein Geld dafür.",
  "know.tonight.title": "Prüf es heute Abend",
  "know.tonight.body":
    "Wenn das Handy kaputtgeht, kommst du dann noch an die Coins? Wenn die Antwort Nein ist, behebe das, bevor der Stack wächst.",
  "faq.phoenix.title": "Ich nutze Phoenix",
  "faq.phoenix.body":
    "In Phoenix: Empfangen → Lightning-Adresse. Kopiere die Zeichenkette im Stil name@phoenixwallet.me. Keine bolt11-Rechnung. Keine On-Chain-Adresse (bc1…). Kein QR-Code einer Rechnung über einen festen Betrag. Phoenix muss lange genug online sein, um die Zahlung abzuschließen. Wenn der Schluck fehlschlägt, warte und trink nach der Abklingzeit erneut – dein Tages-Schluck gilt erst als verbraucht, wenn wirklich Sats angekommen sind.",
  "faq.wallets.title": "Welche Wallets funktionieren?",
  "faq.wallets.body":
    "Jede Wallet, die dir eine Lightning-Adresse gibt: Phoenix, Wallet of Satoshi, Alby, Zeus, Blink, Muun (Lightning-Adresse, falls angeboten) und die meisten anderen. An On-Chain-Bitcoin-Adressen wird nichts ausgezahlt. Für den ersten Schluck brauchst du die Form name@wallet.com. Ein reiner LNURL-Code (lnurl1…) geht nur, wenn er hier schon vor dem 18. Dezember 2026 getrunken hat.",
  "faq.legacy.title": "Was ist Legacy?",
  "faq.legacy.body":
    "Die ersten 100 verschiedenen bezahlten Trinker der ursprünglichen Quelle bekamen ein Legacy-Abzeichen. Diese Gruppe ist für immer geschlossen, neue Legacy-Abzeichen gibt es nicht. Abzeichen, die den Neuaufbau im November 2026 überstanden haben, bleiben auf der Rangliste.",
  "faq.animals.title": "Garnele, Fisch, Delfin, Wal?",
  "faq.animals.body":
    "Insgesamt bezahlte Sats auf dieser gehashten Adresse. Unter 1.000 ist Garnele. 1.000–4.999 ist Fisch. 5.000–9.999 ist Delfin. Ab 10.000 ist Wal. Es ist eine Stufe, kein Preis.",
  "faq.fill.title": "Wie fülle ich die Quelle auf?",
  "faq.fill.body":
    "Tippe auf den Brunnen. Füge deine Lightning-Adresse ein (für das Tageslimit), wähle einen Betrag und bezahle die Rechnung. Mindestens 100 Sats. Höchstens 10.000 Sats. Eine Adresse pro 24 Stunden. 100 % gehen in Schlucke. Bezahlte Füllungen stehen unter dem Becken, gestuft nach der Gesamtsumme: Tropfen unter 1.000 Sats, Bach 1.000–4.999, Flut ab 5.000.",
  "faq.cap.title": "Warum gibt es ein Limit?",
  "faq.cap.body":
    "Das ist eine kleine öffentliche Quelle, keine Spendenaktion und kein Mixer. Auffüllen bringt keine zusätzlichen Schlucke und keine besseren Chancen. Es setzt aber deine maskierte Adresse unter das Becken.",
  "faq.sealed.title": "Versiegelt oder trocken?",
  "faq.sealed.body":
    "Versiegelt heißt, die Wallet des Hüters ist nicht verbunden – niemand kann trinken oder auffüllen. Trocken heißt, die Wallet ist an, aber im Topf sind weniger als 21 Sats. Leere Tage brechen keine Serie. Füll auf, wenn du kannst.",
  "faq.puzzle.title": "Warum ein Rätsel vor dem Trinken?",
  "faq.puzzle.body":
    "Proof-of-Work. Es bremst Bots. Dein Handy erledigt das im Hintergrund. Menschen sollten es kaum merken.",
  "faq.mixer.title": "Ist das ein Mixer?",
  "faq.mixer.body":
    "Nein. Füllungen sind gedeckelt, Rechnungen haben feste Beträge, und Schlucke sind zufällige kleine Beträge für alle, die vorbeikommen. Schick keine gestohlenen Coins. Wir machen kein KYC. Wir waschen aber auch keinen Wert.",
  "faq.feedback.title": "Wie schicke ich Feedback?",
  "faq.feedback.body":
    "Nutze die Feedback-Seite. Sie öffnet eine Mail an den Hüter. Schick keine Seeds oder NWC-Strings.",
  "faq.data.title": "Was ist mit meinen Daten?",
  "faq.data.body":
    "Keine Konten. Wir speichern Hashes von IP und Lightning-Adresse, einen maskierten Namen auf der Rangliste und bezahlte Beträge. Ein Hash ist nicht anonym. Lies Datenschutz und Nutzungsbedingungen.",
  "recent.title": "Letzte Schlucke",
  "recent.body": "Die letzten bezahlten Schlucke aus dem Brunnen.",
  "recent.empty": "Noch keine Schlucke. Mach den Anfang.",
  "recent.paid": " · Bezahlt",
  "recent.jackpot": " · Jackpot",
  "board.title": "Die Quelle",
  "board.body": "Nur bezahlte Schlucke.",
  "board.leaders": "Bestenliste",
  "board.streaks": "Serien",
  "board.guides": "Lotsen",
  "guides.title": "Die Lotsen",
  "guides.body":
    "Wer die meisten Leute zur Quelle gebracht hat. Nur erste bezahlte Schlucke.",
  "guides.empty":
    "Noch keine Einladungen. Nach deinem ersten Schluck steht dein Link auf der Trinkkarte.",
  "guides.count": "{n} eingeladen",
  "guides.countOne": "1 eingeladen",
  "board.empty": "Noch keine bezahlten Trinker. Der erste Schluck startet eine Serie.",
  "board.frozen":
    "Serien sind eingefroren, solange die Quelle in Wartung ist.",
  "animal.shrimp": "Garnele",
  "animal.fish": "Fisch",
  "animal.dolphin": "Delfin",
  "animal.whale": "Wal",
  "donor.drop": "Tropfen",
  "donor.stream": "Bach",
  "donor.flood": "Flut",
  "basin.title": "Das Becken",
  "basin.tab": "Becken",
  "basin.body":
    "Wer die Quelle aufgefüllt hat. Gelistet. Kein zusätzlicher Schluck, keine besseren Chancen.",
  "basin.empty": "Noch keine Füllungen. Die erste bezahlte Rechnung steht hier.",
  "how.aimTitle": "Zielen",
  "how.aimBody":
    "Gib eine Lightning-Adresse ein, etwa name@walletofsatoshi.com oder du@getalby.com.",
  "how.drinkTitle": "Trinken",
  "how.drinkBody":
    "Ein Rätsel zeigt, dass du kein Bot bist. Dann zahlt der Brunnen einen zufälligen Schluck. Eine vollere Quelle schenkt einen größeren Schluck aus. Der Jackpot wächst schneller als der Schluck.",
  "how.returnTitle": "Wiederkommen",
  "how.returnBody":
    "Jeder UTC-Tag verlängert die Serie: +1 % auf den normalen Schluck (höchstens +25 %) und +1 % auf die Jackpot-Chance (höchstens +50 %). Sieben Tage bringen einen Gnadentag. Leere Tage brechen keine Serie.",
  "footer.blurb":
    "Fountain of Youth zahlt echte Satoshis über Lightning aus der verbundenen Wallet des Hüters. Ein Schluck pro Adresse und Tag. Serien, Legacy und die Bestenliste zählen nur bezahlte Schlucke. Keine Konten. IP gehasht für Limits. Lightning-Adresse gehasht für Serien. Keine Daten werden verkauft.",
  "footer.fill": "Quelle auffüllen",
  "footer.tips":
    "Füllungen sind Lightning-Rechnungen, höchstens 10.000 Sats, eine Adresse pro Tag. 100 % gehen in Schlucke.",
  "nav.faq": "FAQ",
  "nav.know": "Gut zu wissen",
  "nav.changelog": "Changelog",
  "nav.feedback": "Feedback",
  "feedback.lead":
    "Sag dem Hüter Bescheid, wenn etwas kaputt ist, jemand aus deiner Nachbarschaft ausgesperrt wurde oder du eine Idee hast. Dafür brauchst du kein Konto. Es öffnet deine Mail-App mit einer Nachricht an",
  "feedback.warn": "Schick keine Seeds, NWC-Strings oder die Hüter-Phrase.",
  "feedback.write": "Schreiben",
  "feedback.updated": "12. Dezember 2026",
  "feedback.bug": "Fehler",
  "feedback.idea": "Idee",
  "feedback.translation": "Übersetzung",
  "feedback.other": "Sonstiges",
  "feedback.message": "Nachricht",
  "feedback.placeholder": "Was sollte der Hüter wissen?",
  "feedback.translationHint":
    "Welche Sprache, welcher Text, und wie sollte er stattdessen lauten?",
  "feedback.send": "Mail öffnen",
  "nav.privacy": "Datenschutz",
  "nav.terms": "Nutzungsbedingungen",
  "nav.github": "GitHub",
  "nav.x": "@FOYBTC",
  "nav.embed": "Einbetten",
  "nav.home": "Start",
  "nav.back": "Zurück zur Quelle",
  "legal.lang": "Sprache",
  "embed.kicker": "Der Brunnen",
  "embed.title": "Fountain of Youth",
  "embed.flowing": "Fließt",
  "embed.resting": "Ruht",
  "embed.sealed": "Versiegelt",
  "embed.jackpot": "Jackpot {sats}",
  "embed.drips": "{n} Schlucke",
  "embed.drink": "Trinken",
  "embed.help":
    "Ein Live-Badge für deine Seite. Topf und Jackpot aktualisieren sich von selbst. Kein Konto. Kein Tracking.",
  "embed.iframe": "Iframe",
  "embed.copy": "Kopieren",
  "embed.copied": "Kopiert",
  "embed.json": "JSON",
  "embed.jsonHelp": "Öffentlicher Topf. CORS offen. Cache etwa 20 Sekunden.",
  "guide.scout": "Kundschafter",
  "guide.guide": "Lotse",
  "guide.pathfinder": "Pfadfinder",
  "guide.cartographer": "Kartograf",
  "guide.markLabel": "{tier} · {n} eingeladen",
  "guide.markLabelOne": "{tier} · 1 eingeladen",
  "guide.lineNone": "Bring jemanden mit und verdien dir ein Abzeichen",
  "guide.lineOne": "1 eingeladen · noch {left} bis {tier}",
  "guide.line": "{n} eingeladen · noch {left} bis {tier}",
  "guide.lineTop": "{n} eingeladen · höchste Stufe",
  "guide.copyLink": "Link kopieren",
  "guide.yourLink": "Dein Einladungslink",
  "guide.copyAria": "Einladungslink kopieren",
  "guide.none":
    "Teile ihn. Wenn jemand darüber seinen ersten bezahlten Schluck trinkt, bekommst du das Kundschafter-Abzeichen.",
  "guide.progressOne": "1 Person eingeladen · noch {left} bis {tier}",
  "guide.progress": "{n} Personen eingeladen · noch {left} bis {tier}",
  "guide.top": "{n} Personen eingeladen · höchste Stufe",
  "guide.invitedLine":
    "Du bist über einen Einladungslink gekommen. Du zählst jetzt für das Abzeichen deines Lotsen.",
  "faq.guide.title": "Was ist das Lotsen-Abzeichen?",
  "faq.guide.body":
    "Nach deinem ersten bezahlten Schluck zeigt die Trinkkarte deinen Einladungslink. Wenn jemand darüber seinen ersten bezahlten Schluck trinkt, zählt das für dich. Kundschafter bei 1, Lotse bei 3, Pfadfinder bei 10, Kartograf bei 21. Es ist nur ein Abzeichen: keine zusätzlichen Sats, keine besseren Chancen. Jede Person zählt einmal, für einen Lotsen. Eine Adresse, die schon getrunken hat, zählt nicht, und auch kein Schluck über eine Verbindung, über die du selbst schon getrunken hast. Der Link enthält einen zufälligen Code, nicht deine Adresse. Kein Konto.",
  "faq.updated": "18. Dezember 2026",
  "faq.maint.title": "Warum ist die Quelle geschlossen?",
  "faq.maint.body":
    "Der Hüter schließt die Quelle, während er daran arbeitet – für ein Update der Seite oder eine Reparatur der Lightning-Verbindung, über die die Schlucke bezahlt werden. Trinken und Auffüllen pausieren, bis sie wieder öffnet. Serien sind für diese Tage eingefroren, du verlierst also keinen Tag, weil die Quelle geschlossen war.",
  "faq.what.title": "Was ist das hier?",
  "faq.what.body":
    "Eine öffentliche Lightning-Quelle. Füge eine Adresse ein und trink einen zufälligen Schluck Sats. Kein Konto. Der Topf wird vom Hüter und durch Füllungen gefüllt. 100 % der Füllungen fließen zurück in Schlucke.",
  "faq.why.title": "Warum kostenlos Bitcoin verschenken?",
  "faq.why.body":
    "Damit mehr Menschen Bitcoin entdecken. Ein erster Sat, den du wirklich empfängst, schlägt jeden Thread, den du nur liest. Das ist kein Geschäft. Füllungen füllen die Quelle wieder auf. Sie zahlen kein Gehalt.",
  "faq.fees.title": "Zweigt der Hüter etwas ab?",
  "faq.fees.body":
    "Nein. Jeder Sat im Topf kommt aus Füllungen und dem eigenen Stack des Hüters, und jeder Sat, der rausgeht, geht an jemanden, der trinkt. Senden über Lightning kostet zu jedem Schluck eine Routing-Gebühr, und die zahlt die Quelle. Diese Gebühr wird sofort vom Topf abgezogen, damit der Topf immer zur Wallet dahinter passt. Nichts wird zurückgehalten. Der Auszahlungscode ist Open Source.",
  "faq.fees.total": "Bisher gezahlte Routing-Gebühren: {sats}.",
  "faq.how.title": "Wie trinke ich?",
  "faq.how.body":
    "Du brauchst eine Lightning-Adresse, die wie eine E-Mail aussieht: du@wallet.com. Füge sie auf der Startseite ein und drück Trinken. Ein bezahlter Schluck pro Lightning-Adresse und UTC-Tag. Über ein gemeinsames WLAN im Haus kann zweimal am Tag getrunken werden, damit Nachbarn nicht ausgesperrt werden. Ein optionaler Name auf der Rangliste (3–16 Zeichen) ist öffentlich, wenn du einen setzt.",
  "faq.howMuch.title": "Wie viel kann ich bekommen?",
  "faq.howMuch.body":
    "Zufällig. Das absolute Minimum sind 21 Sats. Eine vollere Quelle schenkt einen größeren Schluck und einen größeren Jackpot aus. Der Jackpot ist 10 % des Brunnens. Die Chance ist höher, wenn dieser Preis klein ist, und geringer, wenn er riesig ist, damit ein Treffer keine volle Quelle leeren kann. Bei bis zu 16.000 Sats in der Quelle sind es 5 % pro Schluck, 1 von 20. Bei 50.000 sind es 1,6 %, bei 100.000 sind es 0,8 %. Dein erster Schluck kann den Jackpot nicht gewinnen, damit niemand mit Stapeln neuer Adressen Jagd darauf macht. Ab dem zweiten geht es. Ein Jackpot pro UTC-Tag. Ein Tag zahlt etwa 30 % des Topfs in normalen Schlucken aus, dann ruht er. Unter 1.000 Sats ruht der Tag nicht. Jackpots zählen nicht dazu. Eine Serie bringt bis zu +25 % auf den Schluck und erhöht die Jackpot-Chance bis auf das 1,5-Fache.",
  "faq.streak.title": "Was ist eine Serie?",
  "faq.streak.body":
    "Trink an aufeinanderfolgenden UTC-Tagen mit derselben Lightning-Adresse. Verpasst du einen Tag, beginnt sie von vorn – außer du hast einen Gnadentag. Sieben bezahlte Tage in Folge bringen einen Gnadentag. Ein verpasster Tag verbraucht ihn. Zwei verpasste Tage löschen die Serie trotzdem. Wenn du schon sieben Tage hattest, als das eingeführt wurde, hast du einen. Tage, an denen die Quelle leer ist, zählen nicht als verpasst, auch wenn du nicht vorbeikommst. Wenn sie ruht, drück trotzdem den Knopf, um die Serie ohne Sats zu halten.",
  "faq.hallow.title": "Was ist das Spuk-Abzeichen?",
  "faq.hallow.body":
    "Im Oktober bringen drei Schlucke an aufeinanderfolgenden UTC-Tagen ein Kürbislaternen-Abzeichen neben diesem Namen. Ein bereits getrunkener Schluck zählt zu den dreien. Ein Schluck reicht nicht. Auffüllen bringt es nicht. Es erhöht weder den Schluck noch die Jackpot-Chance. Am 1. November endet das Angebot. Bereits verdiente Abzeichen bleiben.",
  "faq.embed.title": "Kann ich den Brunnen auf meine Seite holen?",
  "faq.embed.body":
    "Ja. Ein kleines Live-Badge: iframe /embed, oder hol dir JSON über /api/pot. Kein Schlüssel. Die Zahlen stehen ohnehin auf der Startseite.",
  "faq.lang.title": "Sprache / language",
  "faq.lang.body":
    "Englisch, Spanisch, Malaiisch, Deutsch oder Schwedisch. Der Schalter ist oben in der Kopfzeile. Die Wahl bleibt auf diesem Gerät.",
  "error.alreadyDrank": "Diese Lightning-Adresse hat heute schon getrunken.",
  "error.ipCap":
    "Über diese Verbindung wurde heute schon genug getrunken. Ein gemeinsames WLAN bekommt zwei Schlucke am Tag.",
  "error.farmClosed":
    "Über diese Verbindung wurden genug neue Adressen geöffnet. Trink mit einer, die die Quelle schon kennt.",
  "error.freshClosed":
    "Die Quelle hat heute genug erste Schlucke ausgezahlt. Komm morgen wieder oder trink mit einer Adresse, die sie schon kennt.",
  "error.lnurlClosed":
    "Für den ersten Schluck brauchst du eine Lightning-Adresse wie du@wallet.com. Deine Wallet zeigt sie unter Empfangen.",
  "error.hostBanned":
    "Schlucke an die Domain dieser Wallet sind pausiert: Von dort kamen zu viele neue Adressen. Nimm eine andere Wallet oder schreib dem Hüter unter Feedback.",
  "error.puzzleLight": "Das Rätsel war zu leicht. Versuch den Schluck noch einmal.",
  "error.resting": "Der Brunnen ruht bis morgen.",
  "error.course": "Die Quelle hat für heute ausgeschenkt. Komm morgen wieder.",
  "error.streakHeld": "Deine Serie wird gehalten.",
  "error.recharge": "Die Quelle lädt nach. Versuch es gleich noch einmal.",
  "error.lnOnly":
    "Echte Schlucke gibt es nur über Lightning. Nutze eine Lightning-Adresse wie du@wallet.com.",
  "error.pasteLn": "Füge eine Lightning-Adresse ein (name@host).",
  "error.sealed": "Die Quelle ist versiegelt. Der Hüter hat Lightning noch nicht verbunden.",
  "error.puzzleExpired": "Das Rätsel ist abgelaufen. Versuch den Schluck noch einmal.",
  "error.tooFast": "Das war zu schnell. Trink wie ein Mensch.",
  "error.puzzleFail": "Das Rätsel der Quelle ist fehlgeschlagen. Versuch es noch einmal.",
  "error.nameTaken": "Dieser Name ist vergeben.",
  "error.dry": "Die Quelle ist trocken. Komm wieder, wenn der Hüter sie auffüllt.",
  "error.walletLow": "Die verbundene Wallet hat nicht genug Sats für einen Schluck.",
  "error.invoicePage":
    "Diese Wallet hat eine Webseite statt einer Rechnung geschickt. Die Adresse wurde nicht abgelehnt. Versuch es noch einmal oder nimm eine andere.",
  "error.invoiceSoft":
    "Diese Wallet konnte keine Rechnung erstellen. Die Adresse wurde nicht abgelehnt. Versuch es noch einmal.",
  "error.addressMissing":
    "Diese Lightning-Adresse wurde nicht gefunden. Prüf sie und versuch es noch einmal.",
  "error.payOffline":
    "Die Quelle konnte den Schluck nicht senden. Deine Adresse ist in Ordnung. Die Wallet des Hüters ist vielleicht leer oder offline.",
  "error.paySlow":
    "Die Quelle konnte den Schluck nicht rechtzeitig senden. Deine Adresse ist in Ordnung. Versuch es noch einmal.",
  "error.payFail": "Lightning-Zahlung fehlgeschlagen.",
  "error.slow": "Mach kurz langsam und versuch es dann noch einmal.",
  "error.maint":
    "Die Quelle ist in Wartung. Serien sind eingefroren. Komm bald wieder.",
  "xmas.kicker": "Winterlichter",
  "xmas.body": "Trink drei Tage in Folge und verdien dir ein Kerzen-Abzeichen.",
  "xmas.mark": "Kerzen-Abzeichen",
  "xmas.progress": "Kerze {n} von 3",
  "xmas.nights": "Noch {n} Nächte",
  "xmas.nightsOne": "Die letzte Nacht",
  "xmas.meterLine": "{n} eingeladen",
  "xmas.meterNext": "Nächste Stufe: {sats} bei {left} weiteren Einladungen",
  "xmas.meterMax": "Die Auffüllung ist auf dem Maximum.",
  "xmas.meterAria": "Größe der letzten Auffüllung",
  "pour.xmas":
    "Kerzen-Abzeichen verdient. Drei Schlucke, keine Füllung. Es bleibt neben deinem Namen.",
  "faq.xmas.title": "Was sind die Winterlichter?",
  "faq.xmas.body":
    "Vom 1. bis 25. Dezember zünden drei Schlucke an aufeinanderfolgenden UTC-Tagen ein Kerzen-Abzeichen neben diesem Namen an. Ein bereits getrunkener Schluck zählt zu den dreien. Ein Schluck reicht nicht. Auffüllen bringt es nicht, und es erhöht weder den Schluck noch die Jackpot-Chance. Einladungen lassen außerdem die letzte Auffüllung wachsen. Jeder erste bezahlte Schluck über einen Einladungslink zählt auf einer gemeinsamen Anzeige. Am 25. Dezember füllt der Hüter die Quelle mit 10.000 Sats auf, plus 3.000 mehr für je zehn eingeladene Personen, bis zu 70.000. Die Anzeige ist ein öffentlicher Zähler, keine Auszahlung. Die Kerze bleibt nach dem Event.",
};
