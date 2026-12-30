// Conceptaanvraag. Alleen gegevens die de bezoeker zelf aanvinkt komen in de tekst.
// Geschillen, rekeningen, onderhoudsbedragen en checkantwoorden worden hier nooit gelezen.
import { CONFIG } from './config.js';
import { euro, leesAantal } from './format.js';
import { VRAGEN } from './prijs.js';

const OPENING = {
  herstart: 'Onze VvE ligt al een tijd stil. Wij willen graag bespreken hoe we die weer kunnen activeren.',
  nieuw: 'Onze VvE is net gestart. Wij willen graag een startgesprek over de administratie.',
};

export const basisTekst = (status) => [
  'Hallo,',
  '',
  OPENING[status] ?? 'Wij willen graag een voorstel ontvangen voor de administratie van onze VvE.',
  '',
  'Naam:',
  'Telefoonnummer (optioneel):',
  '',
  'Met vriendelijke groet,',
  '',
].join('\n');

const DIENST = {
  standaard: 'VvE-administratie, standaardtarief',
  herstart: 'begeleiding bij het activeren van onze VvE',
  nieuw: 'startgesprek voor een nieuwe VvE',
};

export const AANVRAAG_TITEL = {
  standaard: 'Vraag een voorstel aan',
  herstart: 'Bespreek het activeren',
  nieuw: 'Vraag een startgesprek aan',
};
export const AANVRAAG_ANDERS = 'Bespreek jullie situatie';

export const ONDERWERP = {
  herstart: 'Onze VvE activeren',
  nieuw: 'Startgesprek nieuwe VvE',
};
export const ONDERWERP_ANDERS = 'Voorstel VvE-administratie';

/** Regels die de bezoeker kan overnemen, op basis van de huidige uitkomst. */
export function deelbareRegels(a, u) {
  const regels = [];
  const n = a.woningenOnbekend ? null : leesAantal(a.woningen);
  if (n !== null) regels.push({ id: 'woningen', label: 'Aantal woningen', regel: `Aantal woningen: ${n}` });
  if (a.facturen && a.facturen !== 'onbekend') {
    regels.push({ id: 'facturen', label: 'Aantal inkoopfacturen', regel: `Inkoopfacturen per maand: ${VRAGEN.facturen.opties[a.facturen].toLowerCase()}` });
  }
  regels.push({ id: 'dienst', label: 'Gewenste dienstverlening', regel: `Gewenste dienstverlening: ${DIENST[u.status] ?? 'VvE-administratie, voorstel op maat'}` });
  if (u.status === 'standaard') {
    regels.push({ id: 'prijs', label: 'Prijsindicatie', regel: `Prijsindicatie ${CONFIG.prijs.jaar}: ${euro(u.prijs.maand)} per maand en ${euro(u.prijs.inrichting)} eenmalig, inclusief btw` });
  }
  return regels;
}

/** Eén regel toevoegen of weghalen zonder eigen aanpassingen van de bezoeker te overschrijven. */
export function wisselRegel(tekst, regel, aan) {
  const regels = tekst.split('\n');
  if (!aan) {
    const i = regels.indexOf(regel);
    if (i < 0) return tekst;
    regels.splice(i, 1);
    if (regels[i] === '' && regels[i - 1] === '') regels.splice(i, 1);
    return regels.join('\n');
  }
  if (regels.includes(regel)) return tekst;
  const gegevens = regels.findLastIndex((r) => /^(Aantal woningen|Inkoopfacturen per maand|Gewenste dienstverlening|Prijsindicatie \d+): /.test(r));
  if (gegevens >= 0) regels.splice(gegevens + 1, 0, regel);
  else {
    const naam = regels.findIndex((r) => r.startsWith('Naam:'));
    if (naam >= 0) regels.splice(naam, 0, regel, '');
    else regels.push(regel);
  }
  return regels.join('\n');
}

export function mailLink(onderwerp, tekst) {
  return `mailto:${CONFIG.contact.email}?subject=${encodeURIComponent(onderwerp)}&body=${encodeURIComponent(tekst.replace(/\r?\n/g, '\r\n'))}`;
}
