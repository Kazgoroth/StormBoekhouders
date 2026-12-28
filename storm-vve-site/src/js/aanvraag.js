// Conceptaanvraag. Alleen gegevens die de bezoeker zelf aanvinkt komen in de tekst.
// Geschillen, rekeningen, onderhoudsbedragen en checkantwoorden worden hier nooit gelezen.
import { CONFIG } from './config.js';
import { leesAantal } from './format.js';
import { VRAGEN } from './prijs.js';

export const BASISTEKST = [
  'Hallo,',
  '',
  'Wij willen graag een voorstel ontvangen voor de administratie van onze VvE.',
  '',
  'Naam:',
  'Telefoonnummer (optioneel):',
  '',
  'Met vriendelijke groet,',
  '',
].join('\n');

/** Regels die de bezoeker kan overnemen, op basis van de huidige calculatorantwoorden. */
export function deelbareRegels(a, status) {
  const regels = [];
  const n = a.rechtenOnbekend ? null : leesAantal(a.rechten);
  if (n !== null) regels.push({ id: 'rechten', label: 'Aantal appartementsrechten', regel: `Aantal appartementsrechten: ${n}` });
  if (a.facturen && a.facturen !== 'onbekend') {
    regels.push({ id: 'facturen', label: 'Aantal inkoopfacturen', regel: `Inkoopfacturen per maand: ${VRAGEN.facturen.opties[a.facturen].toLowerCase()}` });
  }
  const dienst = status === 'standaard' ? 'basispakket VvE-administratie' : 'VvE-administratie, voorstel op maat';
  regels.push({ id: 'dienst', label: 'Gewenste dienstverlening', regel: `Gewenste dienstverlening: ${dienst}` });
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
  const gegevens = regels.findLastIndex((r) => /^(Aantal appartementsrechten|Inkoopfacturen per maand|Gewenste dienstverlening): /.test(r));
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
