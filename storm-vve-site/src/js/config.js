// Eén bron voor tarieven, grenzen, contactroute en onderhoudsreferentie.
// De build vult hiermee ook de vaste teksten, FAQ en metadata in.
// LET OP: de bedragen komen uit het voorlopige pilotplan. Storm bevestigt ze vóór livegang.

export const CONFIG = Object.freeze({
  site: {
    url: 'https://vve.stormboekhouders.nl/',
    hoofdsite: 'https://stormboekhouders.nl/',
  },

  // Alle bedragen in hele centen, inclusief btw.
  prijs: {
    maandCent: 9900,
    inrichtingCent: 29500,
    minRechten: 4,
    maxRechten: 8,
    maxFacturen: 10,
  },

  contact: {
    email: 'hello@stormcorp.nl',
    agenda: 'https://outlook.office.com/book/Kennismakingsgesprek@stormcorp.nl/?ismsaljsauthenabled',
  },

  bedrijf: {
    naam: 'Storm Boekhouders',
    juridisch: 'Storm Corp B.V.',
    kvk: '84671416',
    btw: 'NL863307668B01',
    straat: 'Rietbaan 16-20 unit 14',
    plaats: 'Capelle aan den IJssel',
  },

  // Zet actief op false om de losse rekentool uit de build te halen.
  onderhoud: {
    actief: true,
    // 0,5% als breuk in gehele getallen: 5 / 1000.
    referentieTeller: 5,
    referentieNoemer: 1000,
    referentieTekst: '0,5%',
    bron: 'https://www.rijksoverheid.nl/themas/bouwen-en-wonen/huis-kopen/vraag-en-antwoord/huis-kopen/vve-geld-reserveren-groot-onderhoud',
    gecontroleerdOp: '28 december 2026',
  },
});
