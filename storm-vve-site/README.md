# Storm VvE: landingpage voor vve.stormboekhouders.nl

Zelfstandige microsite zonder externe pakketten. De bestaande hoofdsite is niet aangepast. De build kopieert logo, lettertypen en een paar illustraties uit `../assets` en is daarna los te hosten.

## Starten, testen en bouwen

Uitvoeren vanuit `storm-vve-site/`. Starten en bouwen kan met Node 20 of nieuwer. De browsertests vragen Node 22 of nieuwer en Chrome of Edge (`BROWSER_PATH` voor een ander pad).

| Opdracht | Wat het doet |
|---|---|
| `npm start` | Bouwt de proefversie (noindex) en opent de server op http://localhost:4173/ |
| `npm test` | Rekenregels, beslisregels en build |
| `npm run test:browser` | Gebruikersroutes in een echte browser, vernieuwt `docs/screenshots` en de voorbeeld-pdf's |
| `npm run build` | Productieversie in `dist/` |
| `npm run beelden` | Maakt de hero- en deelafbeelding opnieuw |
| `npm run schermen` | Maakt kleinere varianten en mobiele uitsneden van de demoschermen |

## Waar pas je wat aan?

| Onderdeel | Bestand |
|---|---|
| Tarieven en grenzen | `src/js/config.js`, `prijs`. Werkt door in tekst, FAQ, calculator, afdruk en metadata |
| E-mailadres, agenda, bedrijfsgegevens | `src/js/config.js`, `contact` en `bedrijf` |
| Onderhoudsreferentie en uitschakelen | `src/js/config.js`, `onderhoud` (`actief: false` haalt de rekentool uit de build) |
| Paginateksten en FAQ | `src/index.html` |
| Teksten en beelden van de twee carrousels | `src/carrousels.mjs` |
| Bedragen van voorbeeldvereniging De Rivierkade | `src/js/voorbeeld.js`. Werkt door in de carrousels, de vergelijking A/C en de FAQ. De demoschermen zelf zijn afbeeldingen en veranderen niet mee |
| Vragen en redenen van de calculator, lijst "Dit zit erin" | `src/js/prijs.js` |
| Vragen, adviezen en volgorde van de check | `src/js/check.js` |
| Conceptaanvraag | `src/js/aanvraag.js` |
| Rapport op papier | `src/js/afdruk.js` en het blok `@media print` in `src/css/vve.css` |
| Vormgeving | `src/css/vve.css` |
| Illustratie | `tools/scene.svg.mjs` |

Het fictieve maandoverzicht staat als vaste tekst in `src/index.html`. Dat zijn ledenbijdragen, geen tarieven van Storm.

## Online zetten

Het subdomein heeft bij one.com de map `webroots/dab410c4`. DNS en https werkten op 28 december 2026.

1. Voeg de branch samen met `main`. De hoofdsite-deploy draait dan opnieuw en slaat `storm-vve-site/` over. De VvE-pagina komt nog niet online.
2. Ga in GitHub naar **Actions > Deploy VvE naar vve.stormboekhouders.nl > Run workflow** en kies `proef`. Iedereen met de link kan de pagina zien, maar zoekmachines worden gevraagd hem niet te tonen.
3. Akkoord? Start dezelfde workflow met `productie`.

Latere wijzigingen gaan op dezelfde manier: samenvoegen met `main` en daarna de workflow starten. De workflow verwijdert geen bestanden van de server en gebruikt dezelfde drie `ONECOM_`-secrets als de hoofdsite.

Een link vanaf de hoofdsite of een verwijzing vanaf stormvve.nl is een los voorstel en is niet uitgevoerd.

## Bronnen voor de onderhoudsreservering

Gecontroleerd op 28 december 2026.

- [Rijksoverheid](https://www.rijksoverheid.nl/themas/bouwen-en-wonen/huis-kopen/vraag-en-antwoord/huis-kopen/vve-geld-reserveren-groot-onderhoud): reserveren kan op basis van een MJOP of minimaal 0,5% van de herbouwwaarde per jaar. De herbouwwaarde staat op het polisblad. De pagina toont geen wijzigingsdatum.
- Artikel 5:126 BW, gelezen via [Maxius](https://maxius.nl/burgerlijk-wetboek-boek-5/artikel126), versie geldig vanaf 1 januari 2024. Een onderhoudsplan is vastgesteld door de vergadering, hoogstens vijf jaar oud en beslaat minstens tien jaar.
- **Niet gecontroleerd:** wetten.overheid.nl gaf een veiligheidscontrole en kon niet worden gelezen. Lopende wetsvoorstellen zijn niet onderzocht. De pagina noemt geen algemene MJOP-plicht.

## Privacy en techniek

- Antwoorden staan alleen in het geheugen van de pagina. Geen cookies, opslag, tracking of serververzoeken.
- Er is geen formulierkoppeling op de hoofdsite gevonden. Daarom opent de aanvraag de e-mailapp van de bezoeker, met kopiëren als alternatief.
- De calculator en check hebben eigen toestand. De aanvraag leest alleen het aantal rechten en de factuurcategorie, en alleen als de bezoeker die aanvinkt.
- De lokale server gebruikt dezelfde Content-Security-Policy als `.htaccess`.

## Testresultaat, 28 december 2026

| Proef | Resultaat |
|---|---|
| 4 t/m 8 rechten: prijs, gemiddelde en jaarbedragen | Geslaagd |
| 3 of 9 rechten, meer dan 10 facturen, meerdere gebouwen, achterstallig jaar | Geslaagd |
| Leeg, 0, −1, 4,5 en 1e2 | Geslaagd |
| Eén onbekend antwoord | Geslaagd |
| Terug, wijzigen, consistente balk, afdruk en aanvraag | Geslaagd |
| Check: alles ja, onbekend, nee, gemengd en eerste boekjaar | Geslaagd |
| Alle 65.536 combinaties van ja, deels, nee en onbekend | Geslaagd |
| Reservering lager, gelijk en hoger | Geslaagd |
| Tools gescheiden, geen verzoeken naar derden, geen opslag | Geslaagd |
| A4-afdruk: check en prijs | Geslaagd, bekeken als pdf |
| Menu, dialogen, focus, Escape, klembord | Geslaagd |
| Toetsenbord in de eerste stappen van prijs en check | Geslaagd |
| 320, 375, 390, 768, 1024 en 1440 px, 200% zoom (nagebootst met een smal venster) | Geslaagd |
| Zonder JavaScript | Geslaagd |
| Hoofdsite: calculator (€ 105, € 139, € 195) en vier andere pagina's | Geslaagd, bestanden ongewijzigd |
| Agendalink | Geopend en juist, geen afspraak gemaakt |
| Safari, Firefox en echte telefoons | Niet uitgevoerd |
| Schermlezer (VoiceOver, NVDA) | Niet uitgevoerd |
| `.htaccess` op de echte Apache-server | Niet uitgevoerd |
| Fysieke printer en echte e-mailapp | Niet uitgevoerd |

## Productvoorbeelden, toegevoegd op 29 december 2026

`src/carrousels.mjs` levert gewone HTML. `src/js/ui-carrousel.js` maakt daar twee onafhankelijke carrousels van. De vergelijking A/C (`ui-lift.js`), de vergroting (`ui-scherm.js`) en het delen (`ui-deel.js`) staan los van de prijscalculator. Delen gebruikt altijd het openbare adres met `#voor-besturen`.

| Proef | Resultaat |
|---|---|
| Labels, vorige/volgende, uiteinden, teller, statusmelding | Geslaagd |
| B3 open, dan C → A → C: € 175 → € 150 → € 175, B3 en prijsuitkomst onveranderd | Geslaagd |
| Ankers, vergroting, akte, Escape, focus terug | Geslaagd |
| Delen, annuleren, kopiëren en kopiëren mislukt (nagebootst, niets verstuurd) | Geslaagd |
| Vegen, verticaal scrollen, geen dubbele beelddownloads | Geslaagd |
| 320 t/m 1440 px, 200% zoom, contrast, zonder JavaScript | Geslaagd |
| Safari, Firefox, echte telefoons, schermlezers en het deelvenster van een echt apparaat | Niet uitgevoerd |

## Te bevestigen door Daniel vóór publicatie

1. **Tarief en doelgroep.** € 99 per maand, € 295 eenmalig, inclusief btw, 4 t/m 8 rechten en maximaal 10 facturen komen uit het voorlopige pilotplan.
2. **Dienstverlening.** Klopt de lijst onder "Storm verzorgt", en lukt een maandelijks overzicht met controle door een medewerker?
3. **Agenda en contact.** De agenda is de algemene kennismaking van 30 minuten en hetzelfde als op de hoofdsite. Is die ook voor VvE's bedoeld?
4. **Vestigingsadres.** Daniel bevestigde op 29 december 2026 Rietbaan 16-20 unit 14 in Capelle aan den IJssel. Dat staat op deze pagina en op alle pagina's van de hoofdsite, ook in de privacyverklaring en voorwaarden. De inschrijving bij de KvK moet nog worden gewijzigd.
5. **Beeldrechten.** Het gebouw en de fiets zijn nieuw getekend. De personen komen uit de bestaande merkillustraties. Mogen die worden bewerkt en hergebruikt?
6. **Privacyverklaring en voorwaarden.** Die richten zich op ondernemers en particulieren. Passen ze ook bij gegevens van VvE-eigenaars?
7. **Portalen.** Daniel bevestigde op 29 december 2026 dat ze beschikbaar zijn. Of ze in het basispakket van € 99 zitten, staat niet op de pagina en is nog te bevestigen.
8. **Liftkosten.** Een aparte liftverdeling kan met kostenplaatsen (bevestigd op 29 december 2026). De calculator stuurt een complexe kostenverdeling nog naar maatwerk. Of een liftverdeling binnen de vaste prijs valt, is nog te bevestigen.
9. **Reservering.** Laat de actuele wettekst op wetten.overheid.nl nog nakijken, of zet de rekentool uit.
