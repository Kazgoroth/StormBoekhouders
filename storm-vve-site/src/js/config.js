// Eén bron voor tarieven, grenzen, contactroute en onderhoudsreferentie.
// De build vult hiermee ook de vaste teksten, FAQ en metadata in.
// Tarieven 2027 volgens de prijslijst van Storm. Voor 2028 is een nieuwe versie nodig: er is geen automatische indexatie.

export const CONFIG = Object.freeze({
  site: {
    url: 'https://vve.stormboekhouders.nl/',
    hoofdsite: 'https://stormboekhouders.nl/',
  },

  // Alle bedragen in hele centen, inclusief 21% btw, voor de hele VvE.
  prijs: {
    versie: 'vve-2027',
    jaar: 2027,
    // Per maand, naar aantal woningen. 11-14 en 16-19: € 4 per extra woning vanaf 10.
    maandCent: Object.freeze({
      2: 4900, 3: 4900, 4: 5900, 5: 6500, 6: 6900, 7: 7500, 8: 7900, 9: 8500, 10: 8900,
      11: 9300, 12: 9700, 13: 10100, 14: 10500, 15: 10900, 16: 11300, 17: 11700, 18: 12100, 19: 12500, 20: 12900,
    }),
    minWoningen: 2,
    maxWoningen: 20,
    inrichtingCent: 19500,
    maxFacturen: 10,
    activerenVanafCent: 49500,
    // Hulp bij de ledenvergadering, per VvE en per keer. De locatieprijs is toevallig gelijk aan de inrichting.
    vergaderCent: Object.freeze({ uitleg: 8000, online: 14900, locatie: 19500 }),
    analyseVanafCent: 14900,
    // Per uur, inclusief btw.
    uurCent: Object.freeze({ administratie: 9680, specialist: 13310, advies: 15730 }),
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
    gecontroleerdOp: '1 januari 2027',
  },
});
