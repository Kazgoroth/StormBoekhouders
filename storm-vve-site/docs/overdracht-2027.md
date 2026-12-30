# Overdracht: website en tarieven 2027

Voor Terence. Stand van 30 december 2026, branch `vve-carrousels`. Alles is alleen lokaal vastgelegd: niet gepusht, niet gepubliceerd. De hoofdsite, boekhoudapp, klantgegevens en facturatie zijn niet aangeraakt.

## Lokaal bekijken

```bash
cd storm-vve-site && npm start
```

Open daarna http://localhost:4173/. Testen kan met `npm test` en `npm run test:browser`.

## Oude en nieuwe uitkomst

| Woningen | Oud | Nieuw per maand | Per woning | 12 maanden | Eerste 12 maanden |
|---:|---|---:|---:|---:|---:|
| 2 | Alleen maatwerk | € 49 | € 24,50 | € 588 | € 783 |
| 6 | € 99, eenmalig € 295, € 1.188 en € 1.483 | € 69 | € 11,50 | € 828 | € 1.023 |
| 8 | € 99, eenmalig € 295, € 1.188 en € 1.483 | € 79 | € 9,88 | € 948 | € 1.143 |

De inrichting kost nu eenmalig € 195. Alle bedragen zijn inclusief btw en gelden voor de hele VvE.

**Keuze in de prijslijst:** de tussenstappen 11 t/m 14 en 16 t/m 19 zijn ingevuld met € 4 per extra woning vanaf 10. Er is geen automatische indexatie voor 2028.

## Wat is waar gewijzigd?

| Onderdeel | Bestanden |
|---|---|
| Prijslijst `vve-2027` | `src/js/config.js` |
| Beslisregels en uitkomstteksten | `src/js/prijs.js` (`beoordeel`, `tussenstand`, `omschrijving`) |
| Calculator, zijkaart, mobiele balk, tekstversie | `src/js/ui-prijs.js` |
| Aanvraag, ook voor herstart en nieuwe VvE | `src/js/aanvraag.js`, `src/js/ui-contact.js` |
| Afdruk | `src/js/afdruk.js` |
| Herstarthulp in de gratis check | `src/js/check.js`, `src/js/ui-check.js` |
| Opening, `#team`, `#tarieven`, `#slapende-vve`, FAQ, titel en omschrijving | `src/index.html` |
| Tarieventabel en gestructureerde gegevens | `tools/build.mjs` |
| Vormgeving | `src/css/vve.css` |
| Tests, met een losse kopie van de prijslijst | `tests/`, `tests/tarief.mjs` |

## Keuzes die ik heb gemaakt

- Eén gewone uitzondering, zoals liftkosten, is een eigen antwoord en houdt het standaardtarief. Bij de intake lezen we de bepaling na.
- Een afwijkend aantal woonrechten is aan te vinken bij de bijzonderheden en leidt tot beoordeling.
- Is een slapende VvE ook juridisch onduidelijk, dan noemt de uitkomst geen € 495. Eerst kijken we naar de splitsing.
- Met één ‘Weet ik niet’ verdwijnt het bedrag tijdens het invullen al.
- De uitkomst van de calculator heeft nu ook een tekstversie, net als de check.
- De portretten zijn dezelfde als op de pagina Over ons van de hoofdsite.

## Schermafbeeldingen

In `docs/screenshots/`, steeds `desktop-` en `mobiel-`: `opening`, `team`, `prijsuitkomst`, `herstart` en `tarieven`. De uitkomst voor een slapende VvE staat in `desktop-herstart-uitkomst.png`.

## Getest

| Proef | Resultaat |
|---|---|
| Alle 19 rijen, gemiddelden en jaarbedragen, tegen een losse kopie van de prijslijst | Geslaagd |
| 2 → 6 → 21 → 3 → opnieuw, in scherm, zijkaart, balk, afdruk en tekstversie | Geslaagd |
| Alle grensgevallen uit de opdracht, leeg, 0, negatief en 2,5 | Geslaagd |
| Nieuw, slapend, onbekend en slapend met achterstand; nergens € 690 | Geslaagd |
| Check met alles nee, ja en onbekend, herstel, herladen, afdruk en tekstversie | Geslaagd |
| Geen verzoeken naar derden, geen opslag | Geslaagd |
| Carrousels, vergroten, delen (nagebootst), toetsenbord, focus | Geslaagd |
| 320 t/m 1440 px, 200% zoom, ankers onder de vaste kop, zonder JavaScript | Geslaagd |
| Oude prijzen in de gebouwde pagina en scripts | Niet meer aanwezig |
| Safari, Firefox, echte telefoons, schermlezers, fysieke printer, echte e-mailapp | Niet uitgevoerd |
| Lint en typecontrole | Niet aanwezig in dit project |

## Bronnen, gelezen op 30 december 2026

- [Rijksoverheid](https://www.rijksoverheid.nl/themas/bouwen-en-wonen/huis-kopen/vraag-en-antwoord/huis-kopen/vve-geld-reserveren-groot-onderhoud): de VvE kiest zelf tussen een onderhoudsplan en 0,5% van de herbouwwaarde.
- [KVK](https://www.kvk.nl/inschrijven/inschrijven-vereniging-van-eigenaars/), bijgewerkt 6 juli 2026: iedere VvE moet ingeschreven staan zolang het gebouw is gesplitst.
- Artikelen 5:126, 5:135, 2:10 en 2:48 BW via maxius.nl. **wetten.overheid.nl was niet leesbaar** door een veiligheidscontrole. Loop de vragen over MJOP, kascontrole en bewaren daar nog na vóór publicatie.
- De pagina noemt geen ingangsdatum in 2029.

## Nog te bevestigen vóór publicatie

1. **Foto’s.** Zijn Menno, Daniel en Terence akkoord met hun portret op deze pagina?
2. **Bereikbaarheid.** Is Menno het vaste aanspreekpunt en wie vervangt bij afwezigheid? De pagina belooft geen reactietijd.
3. **Activering.** Wat zit er minimaal in het traject vanaf € 495?
4. **Jaarlijks overleg.** Kan Storm elk jaar 30 minuten per VvE leveren binnen deze prijs, ook bij € 49 per maand?
5. **MJOP-vergelijking.** Het pakket belooft een eenvoudige vergelijking als de gegevens er zijn. Is dat werkbaar?
6. **Portalen.** Ze zijn beschikbaar volgens Daniel. Zit toegang voor bestuur én eigenaren in de maandprijs?
7. **Adres.** De pagina noemt Rietbaan 16-20 unit 14 en bezoek op afspraak. Kan dat daar al, en is de KvK bijgewerkt?
