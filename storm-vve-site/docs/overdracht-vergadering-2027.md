# Overdracht: vergadering, Rob en extra werk

Stand op 1 januari 2027. Lokaal gebouwd, getest en gecommit op `vve-carrousels`. Nog niet gepusht of gepubliceerd.

## Bekijken

Voer uit in `storm-vve-site/` en open http://localhost:4173/:

```bash
npm start
```

Kijk vooral bij `#team`, `#vergadering`, `#meerwerk`, `#prijs` en `#vragen`.

## Wat is er per eis

| Eis | Waar | Getest |
|---|---|---|
| Rob in het team, bestaande rollen behouden | `src/index.html`, `#team`. Portret komt van de over-onspagina van de hoofdsite | Desktop, tablet en mobiel bekeken |
| Oude online ALV voor € 195 weg, inrichting en locatie blijven € 195 | Tarieventabel, "Drie gesprekken", FAQ, JSON-LD | `build.test.mjs`, ook met vaste spaties |
| Vier vergaderkeuzes met prijs en voorwaarden in HTML | `src/vergadering.mjs`, `#vergadering` | Build- en browsertest, ook zonder JavaScript |
| Vooraf, Na afloop, Extra werk. Geen derde carrousel | `#vergadering`, `src/js/ui-vergadering.js` | `browser-vergadering.test.mjs` |
| Afwijzen en akkoord als voorbeeld, start zonder keuze, terug kan | `#meerwerk` | Calculator blijft letterlijk gelijk na beide voorbeelden |
| Hulp bij de vergadering in de uitkomst, maximaal twee, nooit dubbel | `ui-prijs.js`, `prijs.js`, `vergadering.js` | Kiezen, wijzigen, wissen, terug en maatwerk |
| Zelfde bedragen in zijkaart, mobiele balk, uitkomst, print, tekst en aanvraag | `prijs.js`, `afdruk.js`, `aanvraag.js` | 247 rekenproeven in de rekenkern, tekstversie en aanvraag. Zes combinaties door alle weergaven in de browser |
| Beschikbaarheid aanvragen met bewerkbaar concept | `aanvraag.js`, `ui-contact.js` | Concept, mailadres en kopiëren. Niets verstuurd |
| Bestuursslide "Wie is nu aan zet?" | `src/carrousels.mjs`, `#bestuur-2` | `browser-voorbeeld.test.mjs` |
| Aangehouden besluit, eerder dak, eigen gegevens, stemgewicht | Carrouselteksten, `voorbeeld.js` | Unittest op € 7.800, € 1.300 en € 300 |
| Uitleg over splitsingsakte bij overstappen | `#overstappen` | Vergroting en tekstalternatief |
| Check linkt naar jaarstukken of vergadering, score gelijk | `check.js`, `ui-check.js` | Unit- en browsertest |
| FAQ in vijf groepen met de gevraagde antwoorden | `#vragen` | Buildtest op de zoekvragen |
| Titel, omschrijving, gestructureerde gegevens | `index.html`, `tools/build.mjs` | Buildtest. Canonical, sitemap en robots ongewijzigd |
| Oude en nieuwe ankers | Hele pagina | `build.test.mjs`, `browser-weergave.test.mjs` |
| Geen briefing, rekenproeven of originele JPEG's in de build | `tools/build.mjs` | Buildtest |

De browsertests lopen op 320, 360, 375, 390, 768, 1024, 1100 en 1440 px, met toetsenbord, 200% zoom en verminderde beweging. De prijsafdruk past ook met twee vergaderingen op één A4.

Gewijzigde ankers: "Jaarrekening" is nu `#bestuur-3` en "Onderhoud en MJOP" `#bestuur-4`, omdat de planning op plek twee staat. Alle ankers uit de opdracht werken nog.

## Keuzes die afwijken van de letterlijke tekst

- De FAQ zegt over opnemen alleen dat notulen ook zonder opname kunnen en dat transcriptie in voorbereiding is. Het langere antwoord kan erin na de privacycontrole.
- Er is geen FAQ-markup toegevoegd. De antwoorden staan gewoon in de HTML.
- De vraag over notulen heet "Wie maakt de notulen van de VvE?". Daarin zit ook het antwoord op "Zijn de notulen inbegrepen?".

## Controlelijst voor Daniel

1. Kloppen de prijzen van € 0, € 80, € 149 en € 195 en de voorwaarden eronder?
2. Is Rob beschikbaar voor dit werk en akkoord met naam, tekst en portret op deze pagina?
3. Vanaf welk vertrekpunt gelden de 30 minuten retourreis?
4. Bestaan de voorbeeldagenda en besluitenlijst al? De pagina belooft ze bij zelf vergaderen.
5. Kloppen hello@stormcorp.nl, de Outlook-agenda en Rietbaan 16-20 unit 14? De KvK-inschrijving moest nog worden gewijzigd.
6. Ben je akkoord met de teksten over kascontrole, bewaren, inschrijven en onderhoud?

## Openstaande controles voor Terence

1. Welke functies op de schermen 13 tot en met 19 bestaan al? Ze staan nu als fictieve voorvertoning op de pagina.
2. Mag transcriptie worden aangeboden? Eerst de privacycontrole afronden.
3. Blijven de schermbeelden gelijk aan de tarieven? Bij een prijswijziging moeten 14, 16, 17 en 19 opnieuw.

## Niet getest of niet vast te stellen

- Safari, Firefox, echte telefoons, een echte schermlezer en een echt mailprogramma.
- wetten.overheid.nl toonde een veiligheidscontrole. De wetsartikelen zijn via maxius.nl gelezen, niet bij de officiële bron. Rijksoverheid en KVK zijn wel rechtstreeks gelezen.
- Of de regels voor digitaal vergaderen in Boek 2 BW rechtstreeks gelden voor een VvE. De FAQ verwijst daarom naar akte en reglement.
