// Beslisregels en berekening van de prijscalculator. Zonder weergave of DOM.
import { CONFIG } from './config.js';
import { deelAfgerond, leesAantal } from './format.js';

const P = CONFIG.prijs;
const BEREIK = `${P.minRechten} t/m ${P.maxRechten}`;

/** Wat er in het basispakket zit: calculator, vaste pagina en afdruk gebruiken deze lijst. */
export const INBEGREPEN = [
  'Verwerking van aangeleverde facturen en bankmutaties',
  'Controle van bijdragen per appartementsrecht',
  'Signalering van open posten',
  'Reserveoverzicht',
  'Jaarrekening en conceptbegroting',
  'Stukken voor de kascommissie',
];

export const leegPrijs = () => ({
  rechten: '',
  rechtenOnbekend: false,
  gebouw: null,
  facturen: null,
  bestuur: null,
  rekeningen: null,
  jaarrekening: null,
  bijzonder: [],
});

const JNO = { ja: 'Ja', nee: 'Nee', onbekend: 'Weet ik niet' };

// Per keuzevraag: weergave, stap, en wat een afwijkend of onbekend antwoord betekent.
export const VRAGEN = {
  gebouw: {
    stap: 1,
    label: 'Gebouw',
    vraag: 'Gaat het om één woongebouw?',
    help: 'Bijvoorbeeld één portiek of één pand met alleen woningen.',
    opties: {
      een: 'Ja, één woongebouw',
      gemengd: 'Er zijn ook winkels of bedrijfsruimtes',
      meerdere: 'Het zijn meerdere gebouwen',
      ondersplitsing: 'Er is een ondersplitsing',
      onbekend: 'Weet ik niet',
    },
    goed: 'een',
    reden: {
      gemengd: 'Er zijn ook winkels of bedrijfsruimtes in het gebouw.',
      meerdere: 'De VvE bestaat uit meerdere gebouwen.',
      ondersplitsing: 'Er is een ondersplitsing.',
    },
    open: {
      wat: 'Of jullie VvE één woongebouw is, zonder ondersplitsing',
      waar: 'Dit staat in de splitsingsakte en op de splitsingstekening. Die zijn op te vragen bij het Kadaster of jullie notaris.',
    },
  },
  facturen: {
    stap: 2,
    label: 'Inkoopfacturen',
    vraag: 'Hoeveel inkoopfacturen krijgt de VvE gemiddeld per maand?',
    help: 'Denk aan energie, schoonmaak, verzekering en reparaties.',
    opties: { standaard: `0 t/m ${P.maxFacturen}`, meer: `Meer dan ${P.maxFacturen}`, onbekend: 'Weet ik niet' },
    goed: 'standaard',
    reden: { meer: `Er komen gemiddeld meer dan ${P.maxFacturen} inkoopfacturen per maand binnen.` },
    open: {
      wat: 'Het gemiddelde aantal inkoopfacturen per maand',
      waar: 'Tel de facturen of afschrijvingen op de bankrekening van het afgelopen jaar en deel het aantal door twaalf.',
    },
  },
  bestuur: {
    stap: 2,
    label: 'Bestuur',
    vraag: 'Is het bestuur actief, met één aanspreekpunt?',
    help: 'Eén persoon met wie wij de vragen en stukken afstemmen.',
    opties: JNO,
    goed: 'ja',
    reden: { nee: 'Er is nog geen actief bestuur met één aanspreekpunt.' },
    open: {
      wat: 'Wie het bestuur vormt en wie het aanspreekpunt is',
      waar: 'Kijk in de notulen van de laatste ledenvergadering en in de inschrijving bij de Kamer van Koophandel.',
    },
  },
  rekeningen: {
    stap: 2,
    label: 'Bankrekeningen',
    vraag: 'Heeft de VvE een eigen betaalrekening én spaarrekening?',
    help: 'Op naam van de VvE, dus los van privérekeningen.',
    opties: JNO,
    goed: 'ja',
    reden: { nee: 'De VvE heeft nog geen eigen betaal- en spaarrekening.' },
    open: {
      wat: 'Of beide rekeningen op naam van de VvE staan',
      waar: 'Kijk op een recent afschrift of vraag het de penningmeester. Je hoeft ons geen rekeningnummers te sturen.',
    },
  },
  jaarrekening: {
    stap: 2,
    label: 'Laatste jaarrekening',
    vraag: 'Sluit de laatste jaarrekening?',
    help: 'De eindstand klopt met de bankafschriften en er zijn geen onverklaarde verschillen.',
    opties: JNO,
    goed: 'ja',
    reden: { nee: 'De laatste jaarrekening sluit nog niet.' },
    open: {
      wat: 'Of de laatste jaarrekening aansluit op de bank',
      waar: 'Leg de balans naast de bankafschriften van 31 december, of vraag de kascommissie naar haar controle.',
    },
  },
};

export const BIJZONDER = {
  achterstand: { label: 'Achterstallige boekjaren', reden: 'Er zijn achterstallige boekjaren die eerst hersteld moeten worden.' },
  geschil: { label: 'Een geschil dat de administratie raakt', reden: 'Er speelt een geschil dat de administratie raakt.' },
  verdeling: { label: 'Een complexe kostenverdeling', reden: 'De kosten worden op een complexe manier verdeeld.' },
  anders: { label: 'Iets anders bijzonders', reden: 'Er speelt nog een andere bijzonderheid.' },
  geen: { label: 'Geen van deze', exclusief: true },
  onbekend: { label: 'Weet ik niet', exclusief: true },
};

const OPEN_RECHTEN = {
  wat: 'Het aantal appartementsrechten',
  waar: 'Dit staat in de splitsingsakte of splitsingstekening. Losse garages en parkeerplaatsen kunnen aparte rechten zijn.',
};
const OPEN_BIJZONDER = {
  wat: 'Of er achterstanden, geschillen of een afwijkende kostenverdeling zijn',
  waar: 'Loop de laatste notulen en jaarstukken na, of vraag het aan de vorige penningmeester.',
};

/** Selectie bijwerken waarbij "Geen van deze" en "Weet ik niet" exclusief zijn. */
export function wisselBijzonder(huidig, sleutel, aan) {
  if (!aan) return huidig.filter((k) => k !== sleutel);
  if (BIJZONDER[sleutel].exclusief) return [sleutel];
  return [...huidig.filter((k) => !BIJZONDER[k].exclusief && k !== sleutel), sleutel];
}

export function controleerStap(a, stap) {
  const fouten = {};
  if (stap === 1 && !a.rechtenOnbekend && leesAantal(a.rechten) === null) {
    fouten.rechten = a.rechten.trim()
      ? 'Vul een heel aantal van 1 of hoger in, bijvoorbeeld 6.'
      : 'Vul het aantal in of kies ‘Weet ik niet’.';
  }
  for (const [k, v] of Object.entries(VRAGEN)) {
    if (v.stap === stap && !a[k]) fouten[k] = 'Kies het antwoord dat het beste past.';
  }
  if (stap === 3 && a.bijzonder.length === 0) fouten.bijzonder = 'Kies minimaal één antwoord. Speelt er niets? Kies ‘Geen van deze’.';
  return fouten;
}

/** Bekende afwijkingen, ook als de vragenlijst nog niet af is. */
export function afwijkingen(a) {
  const redenen = [];
  const n = a.rechtenOnbekend ? null : leesAantal(a.rechten);
  if (n !== null && (n < P.minRechten || n > P.maxRechten)) {
    redenen.push(`Jullie VvE heeft ${n} ${n === 1 ? 'appartementsrecht' : 'appartementsrechten'}. Het basispakket is voor ${BEREIK}.`);
  }
  for (const [k, v] of Object.entries(VRAGEN)) if (v.reden[a[k]]) redenen.push(v.reden[a[k]]);
  for (const k of a.bijzonder) if (BIJZONDER[k].reden) redenen.push(BIJZONDER[k].reden);
  return redenen;
}

function openVragen(a) {
  const open = [];
  if (a.rechtenOnbekend) open.push(OPEN_RECHTEN);
  for (const [k, v] of Object.entries(VRAGEN)) if (a[k] === 'onbekend') open.push(v.open);
  if (a.bijzonder.includes('onbekend')) open.push(OPEN_BIJZONDER);
  return open;
}

export function bereken(rechten) {
  return {
    maand: P.maandCent,
    inrichting: P.inrichtingCent,
    jaar: 12 * P.maandCent,
    eersteJaar: 12 * P.maandCent + P.inrichtingCent,
    perRecht: deelAfgerond(P.maandCent, rechten),
  };
}

/** status: onvolledig | standaard | maatwerk | controleren */
export function beoordeel(a) {
  for (const stap of [1, 2, 3]) {
    const fouten = controleerStap(a, stap);
    if (Object.keys(fouten).length) return { status: 'onvolledig', stap, fouten };
  }
  const redenen = afwijkingen(a);
  const open = openVragen(a);
  if (redenen.length) return { status: 'maatwerk', redenen, open };
  if (open.length) return { status: 'controleren', redenen: [], open };
  const rechten = leesAantal(a.rechten);
  return { status: 'standaard', rechten, prijs: bereken(rechten) };
}

/** Gebruikte antwoorden als leesbare regels, met de stap waar je ze aanpast. */
export function antwoordRegels(a) {
  return [
    { stap: 1, veld: 'rechten', label: 'Appartementsrechten', waarde: a.rechtenOnbekend ? 'Weet ik niet' : String(leesAantal(a.rechten) ?? '') },
    ...Object.entries(VRAGEN).map(([k, v]) => ({ stap: v.stap, veld: k, label: v.label, waarde: v.opties[a[k]] ?? '' })),
    { stap: 3, veld: 'bijzonder', label: 'Bijzonderheden', waarde: a.bijzonder.map((k, i) => (i ? BIJZONDER[k].label.toLowerCase() : BIJZONDER[k].label)).join(', ') },
  ];
}
