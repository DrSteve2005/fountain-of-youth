type Dict = Record<string, string>;

/**
 * Swedish. Fixed terms, so the site reads as one voice:
 *   fountain = fontänen (hero: Ungdomens källa), spring = källan, well = brunnen,
 *   pot = potten, pour / sip = klunk, fill = påfyllning / fylla på,
 *   keeper = väktaren, streak = svit, grace day = nådedag, badge = märke,
 *   board = topplistan, basin = bassängen, invoice = faktura, wallet = plånbok.
 * Numbers group with a non-breaking space and percent takes one too, written
 * as \u00a0 ("1\u00a0000", "25\u00a0%") so a line never breaks inside a number.
 */
export const sv: Dict = {
  "status.maintenance": "Underhåll",
  "status.flowing": "Flödar",
  "status.sealed": "Förseglad",
  "status.dry": "Torr",
  "hero.kicker": "Ungdomens källa",
  "hero.title": "Drick en slumpad klunk.",
  "hero.body":
    "Klistra in en Lightning-adress. Fontänen betalar ut en slumpad klunk via Lightning – från tjugoett sats upp till en jackpot som växer med källan.",
  "hallow.kicker": "Spökeriet",
  "hallow.body":
    "Tre klunkar i rad ger ett pumpalyktsmärke. En påfyllning räknas inte, och klunken blir densamma.",
  "hallow.mark": "Spökerimärke",
  "hallow.progress": "Märke {n} av 3",
  "hallow.nights": "{n} nätter kvar",
  "hallow.nightsOne": "Sista natten",
  "refill.kicker": "Den stora påfyllningen",
  "refill.wait": "Källan stiger kl. 20.00 CET den 31 oktober.",
  "refill.today": "Källan stiger i kväll.",
  "well.reading": "Läser av källan…",
  "well.readFail": "Kunde inte läsa av fontänen.",
  "well.sealed": "Förseglad – väntar på väktaren",
  "well.remaining": "{sats} kvar",
  "well.jackpot": " · jackpot {sats}",
  "well.tap": "Tryck på fontänen för att fylla på",
  "maint.title": "Under underhåll",
  "maint.body":
    "Väktaren har stängt källan för att jobba med den. Drick och fyll på är pausade tills den öppnar igen. Din svit är fryst – den bryts inte medan källan är stängd.",
  "stats.spring": "I källan",
  "stats.poured": "Utdelat",
  "stats.drips": "Klunkar",
  "stats.dripsHint": "Betalda Lightning-klunkar",
  "stats.yours": "Din statistik",
  "stats.streak": "Svit",
  "stats.longest": "Längsta svit",
  "stats.total": "Totalt",
  "stats.pours": "Klunkar",
  "stats.sip": "Klunkbonus",
  "stats.jackpot": "Jackpotchans",
  "stats.oneIn": "1 på {n}",
  "stats.jackpotWon": "Vunnen i dag",
  "stats.hint":
    "Skriv in din Lightning-adress för att se dina sviter, totaler och märken.",
  "stats.none":
    "Inga betalda klunkar på den här adressen än. Din statistik börjar med den första, och jackpotten öppnar från den andra.",
  "claim.title": "Drick",
  "claim.body":
    "En slumpad Lightning-klunk. Fullare källa, större klunkar och större jackpot. Sviter höjer klunken och jackpotchansen.",
  "claim.lightning": "Lightning",
  "claim.onchain": "On-chain",
  "claim.address": "Lightning-adress",
  "claim.boardName": "Namn på topplistan",
  "claim.optional": "valfritt",
  "claim.boardPlaceholder": "visas på topplistan",
  "claim.streakWaiting": "Ingen svit · drick i dag för att starta en",
  "nav.wallet": "Skaffa en plånbok",
  "wallet.updated": "8 december 2026",
  "wallet.lead":
    "Fontänen betalar via Lightning och behöver därför en Lightning-adress att hälla i. Den ser ut som en e-postadress: du@wallet.com. Har du ingen än tar det ungefär två minuter.",
  "wallet.install.title": "1. Installera en plånboksapp",
  "wallet.install.body":
    "Phoenix, Wallet of Satoshi, Blink och Alby fungerar alla och ger dig en Lightning-adress. Vilken som helst av dem räcker för att dricka här. Installera en i mobilen.",
  "wallet.copy.title": "2. Kopiera din Lightning-adress",
  "wallet.copy.body":
    "Öppna appen och leta efter Ta emot (Receive på engelska). I Phoenix: Receive, sedan Lightning address. Kopiera raden som ser ut som du@phoenixwallet.me.",
  "wallet.paste.title": "3. Klistra in och drick",
  "wallet.paste.body":
    "Tillbaka vid fontänen klistrar du in den i adressfältet och trycker på Drick. Satsen kommer fram på några sekunder. En klunk per adress och UTC-dygn.",
  "wallet.onchain.title": "En bc1-adress fungerar inte",
  "wallet.onchain.body":
    "Det är en on-chain-adress för bitcoin, och den här källan betalar bara via Lightning. En lång sträng som börjar med lnbc är en faktura, inte en adress – den fungerar inte heller. Du vill ha den korta med ett @ i.",
  "wallet.after.title": "När det blir mer än växelpengar",
  "wallet.after.body":
    "En mobilplånbok är till för att spendera. Den är alltid uppkopplad, och en mobil kan tappas bort eller bli stulen. Ha bara det där som du inte skulle sakna, och inte mer.",
  "claim.noWallet": "Ingen Lightning-adress än?",
  "claim.getWallet": "Skaffa en plånbok",
  "claim.graceReady": "Nådedag redo – en missad dag nollställer dig inte.",
  "claim.onchainWarn":
    "On-chain-adresser kan inte ta emot en riktig klunk. Använd en Lightning-adress.",
  "claim.recharge": "Laddar {s}s",
  "claim.powChallenge": "Hämtar ett pussel…",
  "claim.powSolving": "Visar att du inte är en bot…",
  "claim.powSending": "Skickar din klunk…",
  "claim.cancel": "Avbryt",
  "claim.submit": "Drick en slumpad klunk",
  "claim.solving": "Löser pusslet",
  "claim.paying": "Betalar via Lightning",
  "claim.starting": "Startar",
  "claim.maintBtn": "Källan är under underhåll",
  "claim.sealedBtn": "Källan är förseglad",
  "claim.dryBtn": "Håll sviten",
  "claim.dryHold":
    "Källan är torr. Tomma dagar bryter inte en svit. Tryck ändå för att hålla dagen. Inga sats.",
  "claim.wait": "Vänta {s}s",
  "claim.powFoot":
    "Innan du dricker löser din enhet snabbt ett pussel mot spam (~2–4 s processortid på de flesta mobiler). Det finns också gränser per IP och adress. Sats betalas ut via Lightning, inte utlovade i en liggare.",
  "pour.jackpot": "Jackpotklunk",
  "pour.rare": "Sällsynt klunk",
  "pour.paid": "Betald",
  "pour.to": "Betald via Lightning till",
  "pour.day": "Svit dag {n}",
  "pour.graceUsed": "Nådedag använd. Sviten håller.",
  "pour.graceEarned": "Nådedag intjänad. Missar du en gång håller den ändå.",
  "pour.hallow":
    "Spökerimärke intjänat. Tre klunkar, ingen påfyllning. Det stannar bredvid ditt namn.",
  "pour.close": "Stäng",
  "claim.thousand": "1000:e",
  "claim.legacy": "Legacy",
  "mark.medal": "500:e klunken",
  "well.fillAria": "Fyll på källan",
  "board.pours": "{n} klunkar",
  "board.pourOne": "1 klunk",
  "board.streakDays": "{n} dagars svit",
  "board.noStreak": "ingen svit",
  "board.streakShort": "{n}\u00a0d",
  "basin.fills": "{n} påfyllningar",
  "basin.fillOne": "1 påfyllning",
  "basin.hide": "Dölj",
  "recent.lightning": "Lightning",
  "relative.justNow": "nyss",
  "relative.s": "{n} s sedan",
  "relative.m": "{n} min sedan",
  "relative.h": "{n} tim sedan",
  "relative.d": "{n} d sedan",
  "error.reach": "Kunde inte nå fontänen. Försök igen.",
  "know.updated": "9 november 2026",
  "know.lead":
    "Fontänen betalar små sats. Här står hur du inte tappar större. Det är inget skäl att köpa.",
  "know.home":
    "Om mynten börjar betyda något, läs det här innan du lämnar dem någonstans.",
  "know.fromFaq": "Så tappar du dem inte:",
  "know.keys.title": "Inte dina nycklar",
  "know.keys.body":
    "Om någon annan kan frysa mynten är de inte dina. Ett saldo på en börs är ett löfte. Ett löfte kan brytas.",
  "know.exchange.title": "Lämna inte mynt på en börs",
  "know.exchange.body":
    "Bra för en affär. Inte för att hålla. Börser blir hackade, går i konkurs och stoppar uttag. När affären är klar, ta ut mynten.",
  "know.hot.title": "En hot wallet är till för att spendera",
  "know.hot.body":
    "Phoenix, Wallet of Satoshi, Alby och de andra är det du dricker med här. De är alltid uppkopplade. Mobiler blir stulna. Appar blir hackade. Ha fickpengar där. Lämna inte en hög du skulle hata att förlora.",
  "know.cold.title": "Kall förvaring är valvet",
  "know.cold.body":
    "En hårdvaruplånbok håller nycklarna offline. Köp den från tillverkaren, inte från en främling på en marknadsplats. Skriv seed-orden på papper eller stål. Enheten kan gå sönder. Orden är mynten. Två kopior, två platser. Inget foto. Ingen molnanteckning. Ingen chatt.",
  "know.seed.title": "Skriv aldrig in seed-orden",
  "know.seed.body":
    "Ingen sajt kommer att be om dem, inte den här heller. Inte support. Inte en återbetalning. Inte en verifiering. Den som ber om orden tar mynten.",
  "know.lightning.title": "Lightning är inte valvet",
  "know.lightning.body":
    "Den här källan betalar via Lightning. Lightning är för små, snabba sats. Ett Lightning-saldo ligger ofta fortfarande på någon annans nod om du inte kör en egen. När beloppet betyder något, flytta det on-chain till en adress du själv kontrollerar.",
  "know.address.title": "Två sorters adresser",
  "know.address.body":
    "namn@wallet.com är Lightning. bc1… är on-chain. Den här fontänen betalar bara via Lightning. En bc1-adress kan inte dricka.",
  "know.test.title": "Skicka lite först",
  "know.test.body":
    "Ny plånbok, ny adress: skicka ett litet test. Vänta tills det kommer fram. Skicka sedan resten.",
  "know.price.title": "Priset rör sig",
  "know.price.body":
    "Fontänen säger inte åt dig att köpa. Om du gör det, köp bara så mycket som du kan låta ligga i flera år. Låna inte till det.",
  "know.tonight.title": "Kolla i kväll",
  "know.tonight.body":
    "Om mobilen dör, kommer du fortfarande åt mynten? Är svaret nej, fixa det innan stacken växer.",
  "faq.phoenix.title": "Jag använder Phoenix",
  "faq.phoenix.body":
    "I Phoenix: Receive → Lightning address. Kopiera strängen i stil med name@phoenixwallet.me. Inte en bolt11-faktura. Inte en on-chain-adress (bc1…). Inte en QR-kod för en faktura med fast belopp. Phoenix måste vara uppkopplad tillräckligt länge för att ta emot. Om klunken misslyckas, vänta och drick igen efter nedkylningen – dagens klunk räknas bara som använd om sats faktiskt kom fram.",
  "faq.wallets.title": "Vilka plånböcker fungerar?",
  "faq.wallets.body":
    "Alla plånböcker som ger dig en Lightning-adress: Phoenix, Wallet of Satoshi, Alby, Zeus, Blink, Muun (Lightning-adress om den erbjuder en) och de flesta andra. On-chain-adresser för bitcoin får inget utbetalt. Nya drickare behöver formen namn@wallet.com. En ren LNURL-kod (lnurl1…) fungerar bara om den drack här före den 18 december 2026.",
  "faq.legacy.title": "Vad är Legacy?",
  "faq.legacy.body":
    "De 100 första unika betalda drickarna i den ursprungliga källan fick ett Legacy-märke. Den gruppen är stängd för gott, och inga nya Legacy-märken delas ut. Märken som överlevde ombyggnaden i november 2026 finns kvar på topplistan.",
  "faq.animals.title": "Räka, fisk, delfin, val?",
  "faq.animals.body":
    "Totalt antal betalda sats på den hashade adressen. Under 1\u00a0000 är räka. 1\u00a0000–4\u00a0999 är fisk. 5\u00a0000–9\u00a0999 är delfin. 10\u00a0000 och uppåt är val. Det är en nivå, inte ett pris.",
  "faq.fill.title": "Hur fyller jag på källan?",
  "faq.fill.body":
    "Tryck på fontänen. Klistra in din Lightning-adress (för dagsgränsen), välj ett belopp och betala fakturan. Minst 100 sats. Högst 10\u00a0000 sats. En adress per dygn. 100\u00a0% går till klunkar. Betalda påfyllningar listas under bassängen efter totalt påfyllt belopp: Droppe under 1\u00a0000 sats, Bäck 1\u00a0000–4\u00a0999, Flod från 5\u00a0000.",
  "faq.cap.title": "Varför finns det ett tak?",
  "faq.cap.body":
    "Det här är en liten offentlig källa, inte en insamling och inte en mixer. Att fylla på ger inga extra klunkar och inga bättre odds. Men din maskerade adress hamnar under bassängen.",
  "faq.sealed.title": "Förseglad eller torr?",
  "faq.sealed.body":
    "Förseglad betyder att väktarens plånbok inte är ansluten – ingen kan dricka eller fylla på. Torr betyder att plånboken är på men att potten är under 21 sats. Tomma dagar bryter inte en svit. Fyll på om du kan.",
  "faq.puzzle.title": "Varför ett pussel innan jag dricker?",
  "faq.puzzle.body":
    "Proof-of-work. Det bromsar bottar. Din mobil löser det i bakgrunden. Människor ska knappt märka det.",
  "faq.mixer.title": "Är det här en mixer?",
  "faq.mixer.body":
    "Nej. Påfyllningar har ett tak, fakturor har fasta belopp och klunkar är slumpade små belopp till den som dyker upp. Skicka inte stulna mynt. Vi gör ingen KYC. Vi tvättar inte heller pengar.",
  "faq.feedback.title": "Hur skickar jag feedback?",
  "faq.feedback.body":
    "Använd feedbacksidan. Den öppnar ett mejl till väktaren. Skicka inte seed-ord eller NWC-strängar.",
  "faq.data.title": "Hur är det med min data?",
  "faq.data.body":
    "Inga konton. Vi sparar hashar av IP och Lightning-adress, ett maskerat namn på topplistan och betalda belopp. En hash är inte anonym. Läs Integritet och Villkor.",
  "recent.title": "Senaste klunkarna",
  "recent.body": "De senaste betalda klunkarna från fontänen.",
  "recent.empty": "Inga klunkar än. Bli först.",
  "recent.paid": " · Betald",
  "recent.jackpot": " · Jackpot",
  "board.title": "Källan",
  "board.body": "Bara betalda klunkar.",
  "board.leaders": "Topplista",
  "board.streaks": "Sviter",
  "board.guides": "Guider",
  "guides.title": "Guiderna",
  "guides.body": "Vem som har tagit med flest till källan. Bara första betalda klunkar.",
  "guides.empty":
    "Inga inbjudningar än. Efter din första klunk finns din länk på dryckeskortet.",
  "guides.count": "{n} inbjudna",
  "guides.countOne": "1 inbjuden",
  "board.empty": "Inga betalda drickare än. Första klunken startar en svit.",
  "board.frozen":
    "Sviterna är frysta medan källan är under underhåll.",
  "animal.shrimp": "Räka",
  "animal.fish": "Fisk",
  "animal.dolphin": "Delfin",
  "animal.whale": "Val",
  "donor.drop": "Droppe",
  "donor.stream": "Bäck",
  "donor.flood": "Flod",
  "basin.title": "Bassängen",
  "basin.tab": "Bassäng",
  "basin.body": "Vem som fyllt på källan. Listat. Ingen extra klunk, inga bättre odds.",
  "basin.empty": "Inga påfyllningar än. Den första betalda fakturan listas här.",
  "how.aimTitle": "Sikta",
  "how.aimBody":
    "Ange en Lightning-adress som name@walletofsatoshi.com eller du@getalby.com.",
  "how.drinkTitle": "Drick",
  "how.drinkBody":
    "Ett pussel visar att du inte är en bot. Sedan betalar fontänen en slumpad klunk. En fullare källa ger en större klunk. Jackpotten växer snabbare än klunken.",
  "how.returnTitle": "Kom tillbaka",
  "how.returnBody":
    "Varje UTC-dygn förlänger sviten: +1\u00a0% på den vanliga klunken (max +25\u00a0%) och +1\u00a0% på jackpotchansen (max +50\u00a0%). Sju dagar ger en nådedag. Tomma dagar bryter inte en svit.",
  "footer.blurb":
    "Fountain of Youth betalar riktiga satoshis via Lightning från väktarens anslutna plånbok. En klunk per adress och dag. Sviter, Legacy och topplistan räknar bara betalda klunkar. Inga konton. IP hashas för gränser. Lightning-adressen hashas för sviter. Ingen data säljs.",
  "footer.fill": "Fyll på källan",
  "footer.tips":
    "Påfyllningar är Lightning-fakturor, max 10\u00a0000 sats, en adress per dag. 100\u00a0% till klunkar.",
  "nav.faq": "Vanliga frågor",
  "nav.know": "Bra att veta",
  "nav.changelog": "Changelog",
  "nav.feedback": "Feedback",
  "feedback.lead":
    "Säg till väktaren om något har gått sönder, om en granne blivit utelåst eller om du har en idé. Det skapar inget konto. Det öppnar din mejlapp med ett meddelande till",
  "feedback.warn": "Skicka inte seed-ord, NWC-strängar eller väktarfrasen.",
  "feedback.write": "Skriv",
  "feedback.updated": "12 december 2026",
  "feedback.bug": "Bugg",
  "feedback.idea": "Idé",
  "feedback.translation": "Översättning",
  "feedback.other": "Annat",
  "feedback.message": "Meddelande",
  "feedback.placeholder": "Vad ska väktaren veta?",
  "feedback.translationHint": "Vilket språk, vilken text och vad borde det stå i stället?",
  "feedback.send": "Öppna mejl",
  "nav.privacy": "Integritet",
  "nav.terms": "Villkor",
  "nav.github": "GitHub",
  "nav.x": "@FOYBTC",
  "nav.embed": "Bädda in",
  "nav.home": "Hem",
  "nav.back": "Tillbaka till källan",
  "legal.lang": "Språk",
  "embed.kicker": "Brunnen",
  "embed.title": "Fountain of Youth",
  "embed.flowing": "Flödar",
  "embed.resting": "Vilar",
  "embed.sealed": "Förseglad",
  "embed.jackpot": "Jackpot {sats}",
  "embed.drips": "{n} klunkar",
  "embed.drink": "Drick",
  "embed.help":
    "En levande badge för din sajt. Potten och jackpotten uppdateras av sig själva. Inget konto. Ingen spårning.",
  "embed.iframe": "Iframe",
  "embed.copy": "Kopiera",
  "embed.copied": "Kopierat",
  "embed.json": "JSON",
  "embed.jsonHelp": "Öppen pott. CORS öppet. Cachas cirka 20 sekunder.",
  "guide.scout": "Spejare",
  "guide.guide": "Guide",
  "guide.pathfinder": "Stigfinnare",
  "guide.cartographer": "Kartograf",
  "guide.markLabel": "{tier} · {n} inbjudna",
  "guide.markLabelOne": "{tier} · 1 inbjuden",
  "guide.lineNone": "Ta med en vän, få ett märke",
  "guide.lineOne": "1 inbjuden · {left} kvar till {tier}",
  "guide.line": "{n} inbjudna · {left} kvar till {tier}",
  "guide.lineTop": "{n} inbjudna · högsta nivån",
  "guide.copyLink": "Kopiera länk",
  "guide.yourLink": "Din inbjudningslänk",
  "guide.copyAria": "Kopiera inbjudningslänk",
  "guide.none":
    "Dela den. När någon tar sin första betalda klunk genom den får du märket Spejare.",
  "guide.progressOne": "1 person inbjuden · {left} till för {tier}",
  "guide.progress": "{n} personer inbjudna · {left} till för {tier}",
  "guide.top": "{n} personer inbjudna · högsta nivån",
  "guide.invitedLine":
    "Du kom via en inbjudningslänk. Nu räknas du till din guides märke.",
  "faq.guide.title": "Vad är guidemärket?",
  "faq.guide.body":
    "Efter din första betalda klunk visar dryckeskortet din inbjudningslänk. När någon tar sin första betalda klunk genom den räknas den personen för dig. Spejare vid 1, Guide vid 3, Stigfinnare vid 10, Kartograf vid 21. Det är bara ett märke: inga extra sats, inga bättre odds. Varje person räknas en gång, för en guide. En adress som redan har druckit räknas inte, och inte heller en klunk från en uppkoppling du själv har druckit från. Länken innehåller en slumpad kod, inte din adress. Inget konto.",
  "faq.updated": "18 december 2026",
  "faq.maint.title": "Varför är källan stängd?",
  "faq.maint.body":
    "Väktaren stänger källan när den behöver arbete, till exempel en uppdatering av sajten eller en lagning av Lightning-kopplingen som betalar ut klunkarna. Drick och fyll på pausas tills den öppnar igen. Sviterna fryses de dagarna, så du förlorar ingen dag för att källan var stängd.",
  "faq.what.title": "Vad är det här?",
  "faq.what.body":
    "En offentlig Lightning-källa. Klistra in en adress och drick en slumpad klunk sats. Inget konto. Potten fylls av väktaren och genom påfyllningar. 100\u00a0% av påfyllningarna går tillbaka till klunkar.",
  "faq.why.title": "Varför ge bort gratis bitcoin?",
  "faq.why.body":
    "Så att fler upptäcker bitcoin. En första sat som du faktiskt tar emot slår en tråd du bara läser. Det här är ingen affärsverksamhet. Påfyllningar fyller på källan. De betalar ingen lön.",
  "faq.fees.title": "Tar väktaren en del?",
  "faq.fees.body":
    "Nej. Varje sat i potten kommer från påfyllningar och väktarens egen stack, och varje sat som går ut går till någon som dricker. Att skicka via Lightning kostar en routingavgift ovanpå varje klunk, och källan betalar den. Avgiften dras från potten direkt, så potten stämmer alltid med plånboken bakom den. Inget hålls inne. Utbetalningskoden är öppen källkod.",
  "faq.fees.total": "Routingavgifter betalda hittills: {sats}.",
  "faq.how.title": "Hur dricker jag?",
  "faq.how.body":
    "Du behöver en Lightning-adress som ser ut som en e-postadress: du@wallet.com. Klistra in den på startsidan och tryck på Drick. En betald klunk per Lightning-adress och UTC-dygn. Via ett delat wifi i ett hus kan man dricka två gånger om dagen, så att grannar inte blir utelåsta. Ett valfritt namn på topplistan (3–16 tecken) är offentligt om du väljer ett.",
  "faq.howMuch.title": "Hur mycket kan jag få?",
  "faq.howMuch.body":
    "Slumpat. Golvet är 21 sats. En fullare källa ger en större klunk och en större jackpot. Jackpotten är 10\u00a0% av brunnen. Chansen är högre när priset är litet och lägre när det är enormt, så att en träff inte kan tömma en full källa. Med upp till 16\u00a0000 sats i källan är den 5\u00a0% per klunk, 1 på 20. Vid 50\u00a0000 är den 1,6\u00a0%, vid 100\u00a0000 är den 0,8\u00a0%. Din första klunk kan inte vinna jackpotten, så att ingen kan jaga den med högar av nya adresser. Från och med den andra kan du. En jackpot per UTC-dygn. Ett dygn betalar ut ungefär 30\u00a0% av potten i vanliga klunkar och vilar sedan. Under 1\u00a0000 sats vilar dygnet inte. Jackpottar räknas inte in i det. En svit ger upp till +25\u00a0% på klunken och gör jackpotchansen upp till 1,5 gånger större.",
  "faq.streak.title": "Vad är en svit?",
  "faq.streak.body":
    "Drick flera dygn i rad (UTC) med samma Lightning-adress. Missar du en dag börjar den om – om du inte har en nådedag. Sju betalda dagar i rad ger en nådedag. En missad dag förbrukar den. Två missade dagar nollställer sviten ändå. Hade du redan sju dagar när det här infördes har du en. Dagar då källan är tom räknas inte som missade, även om du inte dyker upp. Om den vilar, tryck ändå på knappen för att hålla sviten utan sats.",
  "faq.hallow.title": "Vad är spökerimärket?",
  "faq.hallow.body":
    "I oktober ger tre klunkar på tre UTC-dygn i rad ett pumpalyktsmärke bredvid namnet. En klunk som redan tagits räknas in i de tre. En klunk räcker inte. Att fylla på ger det inte. Det höjer inte klunken eller jackpotchansen. Den 1 november stängs erbjudandet. Märken som redan tjänats in finns kvar.",
  "faq.embed.title": "Kan jag lägga brunnen på min sajt?",
  "faq.embed.body":
    "Ja. En liten levande badge: iframe /embed, eller hämta /api/pot som JSON. Ingen nyckel. Siffrorna finns redan på startsidan.",
  "faq.lang.title": "Språk / language",
  "faq.lang.body":
    "Engelska, spanska, malajiska, tyska eller svenska. Väljaren finns i sidhuvudet. Valet sparas på den här enheten.",
  "error.alreadyDrank": "Den Lightning-adressen har redan druckit i dag.",
  "error.ipCap":
    "Den här uppkopplingen har redan druckit nog i dag. Delat wifi får två klunkar per dag.",
  "error.farmClosed":
    "Den här uppkopplingen har öppnat nog med nya adresser. Drick från en som redan känner källan.",
  "error.freshClosed":
    "Källan har betalat ut nog med första klunkar i dag. Kom tillbaka i morgon, eller drick från en adress som redan känner den.",
  "error.lnurlClosed":
    "Nya drickare behöver en Lightning-adress som du@wallet.com. Din plånbok visar den under Ta emot.",
  "error.hostBanned":
    "Klunkar till den här plånbokens domän är pausade: för många nya adresser kom därifrån. Använd en annan plånbok, eller skriv till väktaren under Feedback.",
  "error.puzzleLight": "Pusslet var för lätt. Försök med klunken igen.",
  "error.resting": "Fontänen vilar till i morgon.",
  "error.course": "Dagens källa har runnit ut. Kom tillbaka i morgon.",
  "error.streakHeld": "Din svit hålls.",
  "error.recharge": "Källan laddar om. Försök igen om en stund.",
  "error.lnOnly":
    "Riktiga klunkar går bara via Lightning. Använd en Lightning-adress som du@wallet.com.",
  "error.pasteLn": "Klistra in en Lightning-adress (namn@host).",
  "error.sealed": "Källan är förseglad. Väktaren har inte anslutit Lightning än.",
  "error.puzzleExpired": "Pusslet har gått ut. Försök med klunken igen.",
  "error.tooFast": "Det gick för fort. Drick som en människa.",
  "error.puzzleFail": "Källans pussel misslyckades. Försök igen.",
  "error.nameTaken": "Det namnet är upptaget.",
  "error.dry": "Källan är torr. Kom tillbaka när väktaren fyller på den.",
  "error.walletLow": "Den anslutna plånboken har inte tillräckligt med sats för en klunk.",
  "error.invoicePage":
    "Plånboken skickade en webbsida i stället för en faktura. Adressen avvisades inte. Försök igen, eller använd en annan.",
  "error.invoiceSoft":
    "Plånboken kunde inte skapa en faktura. Adressen avvisades inte. Försök igen.",
  "error.addressMissing":
    "Lightning-adressen hittades inte. Kontrollera den och försök igen.",
  "error.payOffline":
    "Källan kunde inte skicka klunken. Din adress är okej. Väktarens plånbok kan vara tom eller offline.",
  "error.paySlow": "Källan hann inte skicka klunken. Din adress är okej. Försök igen.",
  "error.payFail": "Lightning-betalningen misslyckades.",
  "error.slow": "Ta det lugnt en stund och försök sedan igen.",
  "error.maint":
    "Källan är under underhåll. Sviterna är frysta. Kom tillbaka snart.",
  "xmas.kicker": "Vinterljus",
  "xmas.body": "Drick tre dagar i rad för att få ett ljusmärke.",
  "xmas.mark": "Ljusmärke",
  "xmas.progress": "Ljus {n} av 3",
  "xmas.nights": "{n} nätter kvar",
  "xmas.nightsOne": "Sista natten",
  "xmas.meterLine": "{n} inbjudna",
  "xmas.meterNext": "Nästa: {sats} vid {left} fler inbjudna",
  "xmas.meterMax": "Påfyllningen är på max.",
  "xmas.meterAria": "Storlek på slutpåfyllningen",
  "pour.xmas":
    "Ljusmärke intjänat. Tre klunkar, ingen påfyllning. Det stannar bredvid ditt namn.",
  "faq.xmas.title": "Vad är Vinterljus?",
  "faq.xmas.body":
    "Mellan 1 och 25 december tänder tre klunkar på tre UTC-dygn i rad ett ljusmärke bredvid namnet. En klunk som redan tagits räknas in i de tre. En klunk räcker inte. Att fylla på ger det inte, och det höjer inte klunken eller jackpotchansen. Inbjudningar får också slutpåfyllningen att växa. Varje första betalda klunk via en inbjudningslänk läggs till en gemensam mätare. Den 25 december fyller väktaren på källan med 10\u00a0000 sats, plus 3\u00a0000 till för var tionde inbjuden person, upp till 70\u00a0000. Mätaren är en offentlig räknare, inte en utbetalning. Ljuset finns kvar efter eventet.",
};
