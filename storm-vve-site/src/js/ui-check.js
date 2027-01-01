import { datumNL, esc } from './format.js';
import { BEPERKING, CHECK, GEEN_BOEKJAAR, GROEP, KEUZES, LABELS, TIP_ALLES_OP_ORDE, herstartHulp, kop, leegCheck, telCheck, tekstSamenvatting, toelichting, uitlegLink } from './check.js';
import { printCheck, wisRapport } from './afdruk.js';
import { icoon, keuzeVeld, kopieer, meld, naarKop, toonFouten } from './ui.js';

const ICOON = { orde: 'vink', aandacht: 'let', uitzoeken: 'vraag', tip: 'vooruit' };

export function startCheck({ root, openKennismaking }) {
  // Antwoorden staan alleen hier, in het geheugen van de pagina.
  let antwoorden = leegCheck();
  let stil = false; // vrijwillig, telt niet mee in de score
  let scherm = 'start'; // 'start', 0 t/m 7 of 'resultaat'

  const compleet = () => antwoorden.every((a) => a !== null);

  function teken(focus = true) {
    wisRapport();
    root.innerHTML = scherm === 'start' ? startScherm() : scherm === 'resultaat' ? resultaat() : vraag(scherm);
    if (focus) naarKop(root, root.querySelector('[data-kop]'));
  }

  const stilVink = () => `<label class="vink"><input type="checkbox" name="stil"${stil ? ' checked' : ''}><span>Onze VvE ligt al een tijd stil <span class="klein">(optioneel, telt niet mee in de score)</span></span></label>`;

  function hulpBlok() {
    const h = herstartHulp(antwoorden, stil);
    return h ? `<div class="vak reden" data-hulp="${h.soort}"><h4>${esc(h.kop)}</h4><p>${esc(h.tekst)}</p><p><a class="link-arrow" href="#slapende-vve">Bekijk de drie stappen</a></p></div>` : '';
  }

  const startScherm = () => `<div class="check-start"><h3 tabindex="-1" data-kop>Acht vragen, direct een overzicht</h3>
    <ul class="incl"><li>Een telling van wat op orde is en wat aandacht vraagt</li><li>Maximaal drie eerste stappen voor het bestuur</li><li>Een rapport om te printen voor de vergadering</li></ul>
    ${stilVink()}
    <button class="btn btn-teal" type="button" data-start>Start de gratis check</button>
    <p class="klein">Je antwoorden blijven op deze pagina en worden niet verstuurd of opgeslagen. Ververs of sluit je de pagina, dan zijn ze weg.</p></div>`;

  function vraag(i) {
    const q = CHECK[i];
    const opties = q[GEEN_BOEKJAAR] ? { ...KEUZES, [GEEN_BOEKJAAR]: LABELS[GEEN_BOEKJAAR] } : KEUZES;
    const laatste = i === CHECK.length - 1;
    const anderenKlaar = antwoorden.every((a, j) => a !== null || j === i);
    const naarUitkomst = laatste || anderenKlaar;
    return `<form class="wiz-form" novalidate>
      <div class="check-voortgang"><p tabindex="-1" data-kop>Vraag ${q.nr} van ${CHECK.length}</p><progress max="${CHECK.length}" value="${q.nr}" aria-label="Voortgang van de check">${q.nr} van ${CHECK.length}</progress></div>
      <div class="check-vraag">${keuzeVeld({ naam: 'check', vraag: q.vraag, help: q.help, opties, gekozen: antwoorden[i], breed: GEEN_BOEKJAAR })}</div>
      <div class="wiz-nav"><button class="btn btn-ghost btn-small" type="button" data-vorige>← Vorige</button><span class="wiz-count"></span>
        <button class="btn ${naarUitkomst ? 'btn-teal' : 'btn-ink'} btn-small" type="submit">${naarUitkomst ? 'Bekijk mijn resultaat' : 'Volgende →'}</button></div></form>`;
  }

  const status = (a) => `<span class="status t-${GROEP[a].id}">${icoon(ICOON[GROEP[a].id])}${GROEP[a].titel}</span>`;

  function resultaat() {
    const t = telCheck(antwoorden);
    const stappen = t.stappen.length
      ? `<div><h4>${t.stappen.length === 1 ? 'Jullie eerste stap' : 'Jullie eerste stappen'}</h4><ol class="stappen">${t.stappen.map((nr, i) =>
          `<li data-stap="${nr}"><span aria-hidden="true">${i + 1}</span><div><strong>${CHECK[nr - 1].onderwerp}</strong><p>${esc(CHECK[nr - 1][antwoorden[nr - 1]])}</p></div></li>`).join('')}</ol></div>`
      : `<div class="vak"><h4>Tip voor de volgende bestuursvergadering</h4><p>${esc(TIP_ALLES_OP_ORDE)}</p></div>`;
    return `<div class="uitkomst"><h3 tabindex="-1" data-kop>${kop(t)}</h3>
      <ul class="telling" aria-label="Telling"><li class="t-orde"><b>${t.orde}</b> op orde</li><li class="t-aandacht"><b>${t.aandacht}</b> ${t.aandacht === 1 ? 'aandachtspunt' : 'aandachtspunten'}</li><li class="t-uitzoeken"><b>${t.uitzoeken}</b> nog uitzoeken</li></ul>
      <p>${toelichting(t)}</p>${stappen}
      <div data-herstart>${hulpBlok()}</div>${stilVink()}
      <div class="acties"><button class="btn btn-teal" type="button" data-print>${icoon('print')}Print of bewaar als pdf</button><button class="btn btn-ghost" type="button" data-bespreek>Bespreek de uitkomst met Storm</button></div>
      <div><h4>Alle onderwerpen</h4><ul class="onderwerpen">${CHECK.map((q, i) => {
        const a = antwoorden[i];
        const link = uitlegLink(q.nr, a);
        return `<li><div class="ow-kop"><strong>${q.nr}. ${q.onderwerp}</strong>${status(a)}<button type="button" class="pas-aan" data-naar="${i}">Pas aan<span class="sr-only">: ${q.onderwerp}</span></button></div><p>Jullie antwoord: ${LABELS[a]}. ${esc(q.uitleg)}</p><p class="actie">${esc(q[a])}</p>${link ? `<p><a href="${link.href}">${link.tekst}</a></p>` : ''}</li>`;
      }).join('')}</ul></div>
      <details class="tekstversie"><summary>Lukt printen niet? Bekijk de tekstversie</summary><label class="sr-only" for="check-tekst">Samenvatting als tekst</label><textarea id="check-tekst" rows="10" readonly>${esc(tekstSamenvatting(antwoorden, datumNL(), stil))}</textarea><button class="btn btn-ghost btn-small" type="button" data-kopieer>Kopieer tekst</button><p class="form-status" role="status"></p></details>
      <p class="klein">${BEPERKING}</p>
      <div><button class="tekst-knop" type="button" data-opnieuw>Opnieuw beginnen</button></div></div>`;
  }

  root.addEventListener('change', (e) => {
    if (e.target.name === 'stil') {
      stil = e.target.checked;
      wisRapport();
      if (scherm === 'resultaat') {
        root.querySelector('[data-herstart]').innerHTML = hulpBlok();
        root.querySelector('#check-tekst').value = tekstSamenvatting(antwoorden, datumNL(), stil);
        meld(stil ? 'Herstartadvies toegevoegd.' : 'Herstartadvies bijgewerkt.');
      }
      return;
    }
    if (e.target.name !== 'check') return;
    antwoorden[scherm] = e.target.value;
    toonFouten(root, {}, false);
  });
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    if (antwoorden[scherm] === null) return toonFouten(root, { check: 'Kies een antwoord. Twijfel je? Kies ‘Weet ik niet’.' });
    scherm = compleet() ? 'resultaat' : scherm === CHECK.length - 1 ? antwoorden.indexOf(null) : scherm + 1;
    return teken();
  });
  root.addEventListener('click', async (e) => {
    const k = e.target.closest('button');
    if (!k) return;
    const d = k.dataset;
    if ('start' in d) { scherm = 0; teken(); }
    else if ('vorige' in d) { scherm = scherm === 0 ? 'start' : scherm - 1; teken(); }
    else if (d.naar) { scherm = Number(d.naar); teken(); }
    else if ('opnieuw' in d) { antwoorden = leegCheck(); stil = false; scherm = 'start'; teken(); }
    else if ('print' in d) printCheck(antwoorden, stil);
    else if ('bespreek' in d) openKennismaking({ vanuitCheck: true });
    else if ('kopieer' in d) {
      const gelukt = await kopieer(root.querySelector('#check-tekst'));
      k.nextElementSibling.textContent = gelukt ? 'De tekst is gekopieerd.' : 'Kopiëren lukt hier niet. De tekst is geselecteerd, zodat je die zelf kunt kopiëren.';
    }
  });
  teken(false);
}
