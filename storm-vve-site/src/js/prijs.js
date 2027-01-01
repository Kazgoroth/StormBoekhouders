// Beslisregels en berekening van de prijscalculator. Zonder weergave of DOM.
import { CONFIG } from './config.js';
import { deelAfgerond, euro, leesAantal } from './format.js';
import { begeleidingCent, vergaderRegels } from './vergadering.js';

const P = CONFIG.prijs;
export const BEREIK = `${P.minWoningen} t/m ${P.maxWoningen}`;
export const VANAF = P.maandCent[P.minWoningen];

/** Wat er in het pakket zit: calculator, vaste pagina en afdruk gebruiken deze lijst. */
export const INBEGREPEN = [
  'Verwerking van aangeleverde facturen en bankmutaties',
  'Controle van bijdragen per appartementsrecht',
  'Een seintje bij achterstanden',
  'Reserveoverzicht, naast de geplande uitgaven uit jullie MJOP als die gegevens er zijn',
  'Jaarrekening en conceptbegroting',
  'Financiële stukken voor de vergadering en kascontrole',
  'Antwoord op gewone financiële vragen',
  'Eén online financieel overleg van 30 minuten per jaar met het bestuur',
];

export const leegPrijs = () => ({
  woningen: '',
  woningenOnbekend: false,
  gebouw: null,
  extra: null,
  situatie: null,
  facturen: null,
  bestuur: null,
  rekeningen: null,
  jaarrekening: null,
  bijzonder: [],
  vergaderingen: ['zelf'], // vrijwillig, één of twee keuzes uit vergadering.js
});

const JNO = { ja: 'Ja', nee: 'Nee', onbekend: 'Weet ik niet' };

// Per keuzevraag: weergave, stap, en wat een afwijkend of onbekend antwoord betekent.
// juridisch: onzekerheid hierover vraagt eerst een beoordeling van de splitsing.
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
    juridisch: true,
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
  extra: {
    stap: 1,
    label: 'Losse garages of bergingen',
    vraag: 'Heeft een garage, parkeerplaats of berging een eigen appartementsrecht?',
    help: 'Hoort de berging in de akte bij een woning? Dan kies je ‘Nee’.',
    opties: JNO,
    goed: 'nee',
    juridisch: true,
    reden: { ja: 'Er zijn garages, parkeerplaatsen of bergingen met een eigen appartementsrecht.' },
    open: {
      wat: 'Of garages, parkeerplaatsen of bergingen een eigen appartementsrecht hebben',
      waar: 'Kijk in de splitsingsakte of een garage of berging een eigen nummer (index) heeft.',
    },
  },
  situatie: {
    stap: 2,
    label: 'Situatie',
    vraag: 'Hoe staat jullie VvE er nu voor?',
    help: 'Inactief is bijvoorbeeld: al jaren geen vergadering, bestuur of bijgehouden administratie.',
    opties: { actief: 'Actief', nieuw: 'Net opgericht', inactief: 'Al langere tijd inactief', onbekend: 'Weet ik niet' },
    goed: 'actief',
    reden: {},
    open: {
      wat: 'Of jullie VvE actief is',
      waar: 'Zoek de laatste notulen, jaarstukken en afschrijvingen van de VvE-rekening op.',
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
    help: 'Dus: is het geld dat er volgens de jaarrekening was, gelijk aan het saldo op de bank op diezelfde dag? En zijn alle verschillen verklaard?',
    opties: { ja: 'Ja', nee: 'Nee', nieuw: 'Nieuw gestart, nog geen afgesloten boekjaar', onbekend: 'Weet ik niet' },
    goed: 'ja',
    reden: { nee: 'De laatste jaarrekening sluit nog niet.' },
    open: {
      wat: 'Of de laatste jaarrekening aansluit op de bank',
      waar: 'Leg de balans naast de bankafschriften van 31 december, of vraag de kascommissie naar haar controle.',
    },
  },
};

export const BIJZONDER = {
  achterstand: { label: 'Achterstallige boekjaren', reden: 'Er zijn achterstallige boekjaren. Herstel daarvan begroten we apart.' },
  geschil: { label: 'Een geschil dat de administratie raakt', reden: 'Er speelt een geschil dat de administratie raakt.' },
  verdeling: { label: 'Een complexe kostenverdeling, bijvoorbeeld meerdere verdeelsleutels per kostenpost', kort: 'Een complexe kostenverdeling', reden: 'De kosten worden op een complexe manier verdeeld.' },
  verbruik: { label: 'Verrekening van individueel warmte- of waterverbruik', reden: 'Warmte- of waterverbruik wordt per woning verrekend.' },
  woonrechten: { label: 'Het aantal woonrechten in de akte is anders dan het aantal woningen', kort: 'Ander aantal woonrechten dan woningen', juridisch: true, reden: 'Het aantal woonrechten in de akte is anders dan het aantal woningen.' },
  anders: { label: 'Iets anders bijzonders', reden: 'Er speelt nog een andere bijzonderheid.' },
  // Past gewoon binnen het standaardtarief; bij de intake lezen we de bepaling na.
  uitzondering: { label: 'Eén gewone uitzondering, zoals liftkosten voor een deel van de woningen', kort: 'Eén gewone uitzondering in de kostenverdeling' },
  geen: { label: 'Geen van deze', exclusief: true },
  onbekend: { label: 'Weet ik niet', exclusief: true },
};

const OPEN_WONINGEN = {
  wat: 'Het aantal woningen in de VvE',
  waar: 'Tel de woningen in de splitsingsakte of op de splitsingstekening. Losse garages en parkeerplaatsen tellen niet mee.',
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

const aantalVan = (a) => (a.woningenOnbekend ? null : leesAantal(a.woningen));
export const woningenTekst = (n) => `${n} ${n === 1 ? 'woning' : 'woningen'}`;
const inBereik = (n) => n >= P.minWoningen && n <= P.maxWoningen;

function foutAantal(tekst) {
  const t = String(tekst ?? '').trim();
  if (leesAantal(t) !== null) return '';
  if (!t) return 'Vul het aantal woningen in of kies ‘Weet ik niet’.';
  if (/^0+$/.test(t)) return 'Nul woningen kan niet. Vul een aantal van 1 of hoger in.';
  if (/^[-−]\s*\d/.test(t)) return 'Een negatief aantal kan niet. Vul een heel aantal in, bijvoorbeeld 6.';
  if (/^\d+[.,]\d+$/.test(t)) return 'Tel alleen hele woningen, bijvoorbeeld 2 of 3.';
  return 'Vul een heel aantal in cijfers in, bijvoorbeeld 6.';
}

export function controleerStap(a, stap) {
  const fouten = {};
  if (stap === 1 && !a.woningenOnbekend) {
    const fout = foutAantal(a.woningen);
    if (fout) fouten.woningen = fout;
  }
  for (const [k, v] of Object.entries(VRAGEN)) {
    if (v.stap === stap && !(a[k] in v.opties)) fouten[k] = 'Kies het antwoord dat het beste past.';
  }
  if (stap === 3 && a.bijzonder.length === 0) fouten.bijzonder = 'Kies minimaal één antwoord. Speelt er niets? Kies ‘Geen van deze’.';
  return fouten;
}

const isNieuw = (a) => a.situatie !== 'inactief' && (a.situatie === 'nieuw' || a.jaarrekening === 'nieuw');

/** Bekende afwijkingen, ook als de vragenlijst nog niet af is. */
export function afwijkingen(a) {
  const redenen = [];
  const n = aantalVan(a);
  if (n === 1) redenen.push('Jullie noemen één woning. Of er dan een VvE met meerdere eigenaren is, hangt af van de splitsing in de akte. Dat bekijken we graag samen.');
  else if (n !== null && !inBereik(n)) redenen.push(`Jullie VvE telt ${woningenTekst(n)}. De vaste tarieven gelden voor ${BEREIK} woningen.`);
  for (const [k, v] of Object.entries(VRAGEN)) {
    // Een nieuwe VvE zonder cijfers of rekeningen heeft geen achterstand.
    if (isNieuw(a) && ['bestuur', 'rekeningen', 'jaarrekening'].includes(k)) continue;
    if (v.reden[a[k]]) redenen.push(v.reden[a[k]]);
  }
  for (const k of a.bijzonder) if (BIJZONDER[k].reden) redenen.push(BIJZONDER[k].reden);
  return redenen;
}

function openVragen(a) {
  const open = [];
  if (a.woningenOnbekend) open.push(OPEN_WONINGEN);
  for (const [k, v] of Object.entries(VRAGEN)) if (a[k] === 'onbekend') open.push(v.open);
  if (a.bijzonder.includes('onbekend')) open.push(OPEN_BIJZONDER);
  return open;
}

const juridischOnzeker = (a) => a.woningenOnbekend || aantalVan(a) === 1
  || Object.entries(VRAGEN).some(([k, v]) => v.juridisch && a[k] === 'onbekend')
  || a.bijzonder.some((k) => BIJZONDER[k].juridisch);

/** Alleen voor 2 t/m 20 woningen. Daarbuiten null, nooit een afgekapt aantal. Vergaderingen veranderen de maandprijs niet. */
export function bereken(woningen, vergaderingen = []) {
  const maand = P.maandCent[woningen];
  if (!Number.isInteger(woningen) || !maand) return null;
  const jaar = 12 * maand;
  const begeleiding = begeleidingCent(vergaderingen);
  return {
    maand,
    inrichting: P.inrichtingCent,
    jaar,
    vergaderingen,
    begeleiding,
    voorbeeldjaar: jaar + begeleiding,
    eersteJaar: jaar + begeleiding + P.inrichtingCent,
    perWoning: deelAfgerond(maand, woningen),
  };
}

/** De route die bij de antwoorden tot nu toe hoort. Ook bruikbaar halverwege. */
function route(a) {
  const redenen = afwijkingen(a);
  const open = openVragen(a);
  const basis = { tariefversie: P.versie, redenen, open };
  if (a.situatie === 'inactief') {
    const eerstBeoordelen = juridischOnzeker(a);
    return { ...basis, status: 'herstart', eerstBeoordelen, ...(eerstBeoordelen ? {} : { vanaf: P.activerenVanafCent }) };
  }
  if (isNieuw(a)) return { ...basis, status: 'nieuw' };
  if (redenen.length) return { ...basis, status: 'maatwerk', vraagHerstart: a.bestuur === 'nee' };
  if (open.length) return { ...basis, status: 'controleren' };
  const woningen = aantalVan(a);
  return { ...basis, status: 'standaard', woningen, prijs: woningen === null ? null : bereken(woningen, a.vergaderingen) };
}

/** status: onvolledig | herstart | nieuw | maatwerk | controleren | standaard */
export function beoordeel(a) {
  for (const stap of [1, 2, 3]) {
    const fouten = controleerStap(a, stap);
    if (Object.keys(fouten).length) return { status: 'onvolledig', stap, fouten, tariefversie: P.versie, redenen: [], open: [] };
  }
  return route(a);
}

/** Voor de zijkaart tijdens het invullen: leeg | richtprijs | herstart | nieuw | maatwerk | controleren */
export function tussenstand(a) {
  const r = route(a);
  if (r.status !== 'standaard') return r;
  return { ...r, status: r.prijs ? 'richtprijs' : 'leeg' };
}

/** Kop en tekst van de uitkomst. Scherm, afdruk en tekstversie gebruiken dezelfde zinnen. */
export function omschrijving(u) {
  switch (u.status) {
    case 'standaard': return {
      kop: 'Dit past bij ons standaardtarief',
      alineas: [
        `Voor jullie VvE rekenen we ${euro(u.prijs.maand)} per maand, inclusief btw. De inrichting kost eenmalig ${euro(u.prijs.inrichting)}. Bij gelijke verdeling komt de maandprijs neer op ${euro(u.prijs.perWoning, true)} per woning. De werkelijke verdeling volgt uit jullie splitsingsstukken.`,
        `Twaalf maanden administratie kosten ${euro(u.prijs.jaar)}. ${u.prijs.begeleiding ? `Met ${euro(u.prijs.begeleiding)} voor hulp bij ${u.prijs.vergaderingen.length > 1 ? 'de vergaderingen' : 'de vergadering'} komt het voorbeeldjaar op ${euro(u.prijs.voorbeeldjaar)}. ` : ''}Inclusief de eenmalige inrichting is dat ${euro(u.prijs.eersteJaar)} in de eerste twaalf maanden.`,
      ],
      noot: 'De jaarbedragen zijn een rekenvoorbeeld, geen minimale contractduur. Na de intake bevestigen we de prijs.',
    };
    case 'herstart': return {
      kop: 'We helpen jullie de draad weer op te pakken',
      alineas: u.eerstBeoordelen
        ? ['Bij jullie VvE is de juridische situatie nog niet duidelijk. Die bekijken we eerst samen. Daarna weten we wat er nodig is om de VvE te activeren.']
        : [`Vanaf ${euro(u.vanaf)} voor begeleiding bij het activeren, inclusief btw. In het voorstel staat welke inrichting, welk herstelwerk en welke eventuele externe kosten zijn inbegrepen.`],
      noot: 'Een maandprijs spreken we pas af als duidelijk is hoe de administratie ervoor staat. We starten na akkoord van de VvE.',
    };
    case 'nieuw': return {
      kop: 'Begin met een startgesprek',
      alineas: ['Jullie VvE is net gestart. Dat er nog geen jaarrekening is, is dus logisch. In een startgesprek bekijken we de splitsingsstukken, de rekeningen en de eerste begroting.'],
      noot: 'Na het gesprek krijgen jullie een voorstel met de prijs.',
    };
    case 'maatwerk': return {
      kop: 'We maken graag een voorstel op maat',
      alineas: ['Jullie situatie past niet binnen de voorwaarden van ons vaste tarief. Daarom noemen we hier geen bedrag. Dat zijn voorwaarden van Storm. Ze zeggen niets over wat wettelijk moet.'],
      noot: '',
    };
    default: return {
      kop: 'Nog een paar dingen om te controleren',
      alineas: ['Er is niets bekend dat afwijkt van ons standaardtarief. Met de informatie hieronder weten jullie of het echt past. Kom je er niet uit? Dan kijken we samen naar de stukken.'],
      noot: '',
    };
  }
}

/** Gebruikte antwoorden als leesbare regels, met de stap waar je ze aanpast. */
export function antwoordRegels(a) {
  const kort = (k) => BIJZONDER[k].kort ?? BIJZONDER[k].label;
  return [
    { stap: 1, veld: 'woningen', label: 'Aantal woningen', waarde: a.woningenOnbekend ? 'Weet ik niet' : String(leesAantal(a.woningen) ?? '') },
    ...Object.entries(VRAGEN).map(([k, v]) => ({ stap: v.stap, veld: k, label: v.label, waarde: v.opties[a[k]] ?? '' })),
    { stap: 3, veld: 'bijzonder', label: 'Bijzonderheden', waarde: a.bijzonder.map((k, i) => (i ? kort(k).toLowerCase() : kort(k))).join(', ') },
  ];
}

/** Platte tekst van dezelfde uitkomst, voor als printen niet lukt. */
export function tekstUitkomst(a, u, datum) {
  const o = omschrijving(u);
  const r = ['Prijsindicatie Storm VvE', `${datum}, tarieven ${P.jaar}`, '', o.kop, ...o.alineas];
  if (o.noot) r.push(o.noot);
  if (u.redenen.length) r.push('', 'DIT IS ANDERS OF VRAAGT AANDACHT', ...u.redenen.map((x) => `- ${x}`));
  if (u.open.length) r.push('', 'NOG OP TE ZOEKEN', ...u.open.map((x) => `- ${x.wat}. ${x.waar}`));
  if (u.status === 'standaard') r.push('', 'HULP BIJ DE VERGADERING, VRIJBLIJVEND GEKOZEN', ...vergaderRegels(u.prijs.vergaderingen).map((x) => `${x.label}: ${x.waarde}`));
  if (u.status === 'standaard') r.push('', 'INBEGREPEN', ...INBEGREPEN.map((x) => `- ${x}`));
  r.push('', 'JULLIE ANTWOORDEN', ...antwoordRegels(a).map((x) => `${x.label}: ${x.waarde}`));
  return r.join('\n');
}
