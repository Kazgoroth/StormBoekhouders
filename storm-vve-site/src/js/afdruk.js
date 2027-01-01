// Maakt een los A4-rapport en opent het afdrukvenster van het apparaat.
import { CONFIG } from './config.js';
import { datumNL, esc, euro } from './format.js';
import { INBEGREPEN, antwoordRegels, omschrijving } from './prijs.js';
import { perWoningTekst, vergaderRegels } from './vergadering.js';
import { BEPERKING, CHECK, GROEP, LABELS, TIP_ALLES_OP_ORDE, herstartHulp, kop, telCheck, tellingTekst, toelichting } from './check.js';

const { contact, bedrijf, site } = CONFIG;
const titel = document.title;
const doel = () => document.getElementById('afdruk');

const kader = (inhoud, voet) => `
  <header><img src="assets/img/logo.svg" alt="Storm Boekhouders" width="160" height="64"><span>${datumNL()}</span></header>
  ${inhoud}
  <div class="r-voet"><p>${esc(voet)}</p><p>${bedrijf.naam} · ${contact.email} · ${bedrijf.straat}, ${bedrijf.plaats} · ${site.url.replace(/^https:\/\/|\/$/g, '')}</p></div>`;

export function wisRapport() {
  if (!document.documentElement.classList.contains('print-rapport')) return;
  document.documentElement.classList.remove('print-rapport');
  doel().replaceChildren();
  document.title = titel;
}

async function print(html, naam) {
  wisRapport();
  doel().innerHTML = html;
  await doel().querySelector('img').decode().catch(() => {});
  document.documentElement.classList.add('print-rapport');
  document.title = naam;
  window.print();
}

// Het rapport blijft staan tot de volgende handeling: op sommige telefoons komt afterprint te vroeg.
for (const e of ['pointerdown', 'keydown']) window.addEventListener(e, wisRapport, { capture: true });

export function printCheck(antwoorden, stil) {
  const t = telCheck(antwoorden);
  const stappen = t.stappen.length
    ? `<h2>Eerste stappen</h2><ol>${t.stappen.map((nr) => `<li><strong>${esc(CHECK[nr - 1].onderwerp)}.</strong> ${esc(CHECK[nr - 1][antwoorden[nr - 1]])}</li>`).join('')}</ol>`
    : `<h2>Voor de volgende vergadering</h2><p>${esc(TIP_ALLES_OP_ORDE)}</p>`;
  const hulp = herstartHulp(antwoorden, stil);
  const herstart = hulp ? `<h2>${esc(hulp.kop)}</h2><p>${esc(hulp.tekst)}</p>` : '';
  const rijen = CHECK.map((q, i) => `<tr><th scope="row" class="r-onderwerp">${q.nr}. ${esc(q.onderwerp)}</th><td class="r-status">${esc(GROEP[antwoorden[i]].id === 'orde' ? 'Op orde' : GROEP[antwoorden[i]].titel)}<br>(${esc(LABELS[antwoorden[i]].toLowerCase())})</td><td>${esc(q[antwoorden[i]])}</td></tr>`).join('');
  return print(kader(`<h1>VvE-gezondheidscheck</h1><p class="r-telling"><strong>${tellingTekst(t)}</strong></p><p>${esc(kop(t))}. ${esc(toelichting(t))}</p>
    ${stappen}${herstart}<h2>Alle onderwerpen</h2><table><thead><tr><th scope="col">Onderwerp</th><th scope="col">Volgens jullie</th><th scope="col">Wat jullie kunnen doen</th></tr></thead><tbody>${rijen}</tbody></table>`, BEPERKING), 'VvE-gezondheidscheck Storm');
}

export function printPrijs(a, u) {
  const o = omschrijving(u);
  const lijst = (titelTekst, items) => (items.length ? `<h2>${titelTekst}</h2><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '');
  const alineas = o.alineas.map((x) => `<p>${esc(x)}</p>`).join('');
  let midden;
  if (u.status === 'standaard') {
    const p = u.prijs;
    midden = `<p>${esc(o.alineas[0])}</p><table><tbody>
      <tr><th scope="row">Per maand voor de hele VvE</th><td class="bedrag">${euro(p.maand)}</td></tr>
      <tr><th scope="row">Eenmalig voor de inrichting</th><td class="bedrag">${euro(p.inrichting)}</td></tr>
      <tr><th scope="row">12 maanden administratie</th><td class="bedrag">${euro(p.jaar)}</td></tr>
      ${vergaderRegels(p.vergaderingen).map((r) => `<tr><th scope="row">${r.label}: ${esc(r.waarde.split(', ')[0])}</th><td class="bedrag">${esc(r.waarde.split(', ')[1])}</td></tr>`).join('')}
      <tr><th scope="row">Totaal voorbeeldjaar</th><td class="bedrag">${euro(p.voorbeeldjaar)}</td></tr>
      <tr><th scope="row">Eerste 12 maanden, inclusief inrichting</th><td class="bedrag">${euro(p.eersteJaar)}</td></tr>
      <tr><th scope="row">Gemiddeld per woning per maand</th><td class="bedrag">${euro(p.perWoning, true)}</td></tr></tbody></table>
      <p>Alle bedragen zijn inclusief btw. Dit is de vergoeding voor Storm, niet de bijdrage van eigenaren aan de VvE.${p.begeleiding ? ` ${esc(perWoningTekst(p.vergaderingen, u.woningen))} De hulp bij de vergadering is vrijblijvend gekozen en nog niet afgesproken.` : ''}</p>
      <div class="r-kolommen">${lijst('Inbegrepen', INBEGREPEN.map(esc))}</div>`;
  } else {
    midden = alineas + lijst(u.status === 'maatwerk' ? 'Hierom past het vaste tarief niet' : 'Dit nemen we mee in het gesprek', u.redenen.map(esc))
      + lijst('Nog op te zoeken', u.open.map((x) => `<strong>${esc(x.wat)}.</strong> ${esc(x.waar)}`));
  }
  const antwoorden = antwoordRegels(a).map((r) => `<li>${esc(r.label)}: ${esc(r.waarde)}</li>`).join('');
  return print(kader(`<h1>${o.kop}</h1>${midden}<h2>Jullie antwoorden</h2><div class="r-kolommen"><ul>${antwoorden}</ul></div>`,
    `Gebaseerd op jullie eigen antwoorden en de tarieven ${CONFIG.prijs.jaar} van Storm. ${o.noot || 'Voor deze situatie is nog geen prijs berekend. Storm bespreekt met jullie wat er nodig is.'}`), 'Prijsindicatie VvE Storm');
}
