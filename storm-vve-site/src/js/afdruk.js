// Maakt een los A4-rapport en opent het afdrukvenster van het apparaat.
import { CONFIG } from './config.js';
import { datumNL, esc, euro } from './format.js';
import { INBEGREPEN, antwoordRegels } from './prijs.js';
import { BEPERKING, CHECK, GROEP, LABELS, TIP_ALLES_OP_ORDE, kop, telCheck, tellingTekst, toelichting } from './check.js';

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

export function printCheck(antwoorden) {
  const t = telCheck(antwoorden);
  const stappen = t.stappen.length
    ? `<h2>Eerste stappen</h2><ol>${t.stappen.map((nr) => `<li><strong>${esc(CHECK[nr - 1].onderwerp)}.</strong> ${esc(CHECK[nr - 1][antwoorden[nr - 1]])}</li>`).join('')}</ol>`
    : `<h2>Voor de volgende vergadering</h2><p>${esc(TIP_ALLES_OP_ORDE)}</p>`;
  const rijen = CHECK.map((q, i) => `<tr><th scope="row" class="r-onderwerp">${q.nr}. ${esc(q.onderwerp)}</th><td class="r-status">${esc(GROEP[antwoorden[i]].id === 'orde' ? 'Op orde' : GROEP[antwoorden[i]].titel)}<br>(${esc(LABELS[antwoorden[i]].toLowerCase())})</td><td>${esc(q[antwoorden[i]])}</td></tr>`).join('');
  return print(kader(`<h1>VvE-gezondheidscheck</h1><p class="r-telling"><strong>${tellingTekst(t)}</strong></p><p>${esc(kop(t))}. ${esc(toelichting(t))}</p>
    ${stappen}<h2>Alle onderwerpen</h2><table><thead><tr><th scope="col">Onderwerp</th><th scope="col">Volgens jullie</th><th scope="col">Wat jullie kunnen doen</th></tr></thead><tbody>${rijen}</tbody></table>`, BEPERKING), 'VvE-gezondheidscheck Storm');
}

export function printPrijs(a, uitkomst) {
  const kopTekst = { standaard: 'Prijsindicatie voor onze VvE', maatwerk: 'Voorstel op maat', controleren: 'Nog te controleren' }[uitkomst.status];
  const lijst = (titelTekst, items) => (items.length ? `<h2>${titelTekst}</h2><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '');
  let midden = '';
  if (uitkomst.status === 'standaard') {
    const p = uitkomst.prijs;
    midden = `<p>Dit lijkt te passen bij het basispakket van Storm.</p><table><tbody>
      <tr><th scope="row">Per maand voor de hele VvE</th><td class="bedrag">${euro(p.maand)}</td></tr>
      <tr><th scope="row">Eenmalig voor de inrichting</th><td class="bedrag">${euro(p.inrichting)}</td></tr>
      <tr><th scope="row">12 maanden</th><td class="bedrag">${euro(p.jaar)}</td></tr>
      <tr><th scope="row">Eerste 12 maanden, inclusief inrichting</th><td class="bedrag">${euro(p.eersteJaar)}</td></tr>
      <tr><th scope="row">Gemiddeld per appartementsrecht per maand</th><td class="bedrag">${euro(p.perRecht, true)}</td></tr></tbody></table>
      <p>Alle bedragen zijn inclusief btw. Gemiddelde kosten van de dienstverlening bij gelijke verdeling, zonder eenmalige inrichting. De werkelijke verdeling volgt uit jullie splitsingsstukken.</p>
      ${lijst('Inbegrepen', INBEGREPEN.map(esc))}`;
  } else {
    midden = lijst('Dit wijkt af van het basispakket', uitkomst.redenen.map(esc))
      + lijst('Nog op te zoeken', uitkomst.open.map((o) => `<strong>${esc(o.wat)}.</strong> ${esc(o.waar)}`));
  }
  const antwoorden = antwoordRegels(a).map((r) => `<tr><th scope="row">${esc(r.label)}</th><td>${esc(r.waarde)}</td></tr>`).join('');
  return print(kader(`<h1>${kopTekst}</h1>${midden}<h2>Jullie antwoorden</h2><table><tbody>${antwoorden}</tbody></table>`,
    uitkomst.status === 'standaard'
      ? 'Dit is een indicatie op basis van jullie antwoorden. Na controle bij de intake bevestigt Storm de prijs. De jaarbedragen zijn een rekenvoorbeeld, geen contractduur.'
      : 'Voor deze situatie is nog geen prijs berekend. Storm bespreekt met jullie wat er nodig is.'), 'Prijsindicatie VvE Storm');
}
