import { CONFIG } from './config.js';
import { esc, euro, leesAantal } from './format.js';
import { BIJZONDER, INBEGREPEN, VRAGEN, afwijkingen, antwoordRegels, beoordeel, controleerStap, leegPrijs, wisselBijzonder } from './prijs.js';
import { printPrijs, wisRapport } from './afdruk.js';
import { icoon, keuzeVeld, meld, naarKop, toonFouten } from './ui.js';

const P = CONFIG.prijs;
const STAPPEN = ['Jullie gebouw', 'De administratie', 'Bijzonderheden'];

export function startPrijs({ root, aside, balk, openAanvraag }) {
  let a = leegPrijs();
  let scherm = 1; // 1, 2, 3 of 'uitkomst'
  let asideStand = '';

  const prijsRegel = `${euro(P.maandCent)} per maand · ${euro(P.inrichtingCent)} eenmalig`;

  // ---- Vragen ----
  const stapInhoud = {
    1: () => `
      <p class="introtekst">Het basispakket is voor kleine VvE’s met ${P.minRechten} t/m ${P.maxRechten} appartementsrechten.</p>
      <div class="q" data-veld="rechten">
        <label class="q-label" for="rechten">Hoeveel appartementsrechten heeft de VvE?</label>
        <p class="help" id="rechten-help">Het aantal staat in de splitsingsstukken. Een losse garage of parkeerplaats kan een apart recht zijn.</p>
        <div class="aantal-rij">
          <div class="stepper"><button type="button" data-stap="-1" aria-label="Een recht minder">−</button><input id="rechten" type="text" inputmode="numeric" autocomplete="off" maxlength="12" value="${esc(a.rechten)}" aria-describedby="rechten-help rechten-fout"><button type="button" data-stap="1" aria-label="Een recht meer">+</button></div>
          <label class="vink"><input type="checkbox" data-los id="rechten-onbekend"${a.rechtenOnbekend ? ' checked' : ''}>Weet ik niet</label>
        </div><p class="fout" id="rechten-fout"></p>
      </div>
      ${vraag('gebouw', 'lijst')}`,
    2: () => ['facturen', 'bestuur', 'rekeningen', 'jaarrekening'].map((v) => vraag(v)).join(''),
    3: () => keuzeVeld({
      naam: 'bijzonder', vraag: 'Speelt er iets van het volgende?', help: 'Je kunt meer dan één antwoord kiezen.', meer: true, stijl: 'lijst',
      opties: Object.fromEntries(Object.entries(BIJZONDER).map(([k, v]) => [k, v.label])), gekozen: a.bijzonder,
    }),
  };
  function vraag(naam, stijl) {
    const v = VRAGEN[naam];
    return keuzeVeld({ naam, vraag: v.vraag, help: v.help, opties: v.opties, gekozen: a[naam], stijl });
  }

  const bereikbaar = () => { const u = beoordeel(a); return u.status === 'onvolledig' ? u.stap : 4; };

  function kopbalk() {
    const reik = bereikbaar();
    return `<p class="calc-mini"><span>Basispakket, hele VvE</span><strong>${prijsRegel}</strong></p>
      <ol class="wiz-steps" aria-label="Stappen">${STAPPEN.map((naam, i) => {
        const nr = i + 1; const nu = scherm === nr; const klaar = reik > nr;
        return `<li><button type="button" data-naar="${nr}" class="${nu ? 'is-current' : klaar ? 'is-done' : ''}"${nu ? ' aria-current="step"' : ''}${nr > reik ? ' disabled' : ''}><span class="wiz-num">${nr}</span><span class="wiz-label">${naam}</span></button></li>`;
      }).join('')}</ol>
      <div class="wiz-progress" aria-hidden="true"><i></i></div>`;
  }

  function teken(focus = true) {
    wisRapport();
    if (scherm === 'uitkomst') tekenUitkomst();
    else {
      const heel = bereikbaar() === 4;
      root.innerHTML = `${kopbalk()}<form class="wiz-form" novalidate>
        <h3 tabindex="-1" data-kop><span class="sr-only">Stap ${scherm} van 3: </span>${STAPPEN[scherm - 1]}</h3>
        ${stapInhoud[scherm]()}
        <div class="wiz-nav">${scherm > 1 ? '<button class="btn btn-ghost btn-small" type="button" data-vorige>← Vorige</button>' : ''}
          <span class="wiz-count">Stap ${scherm} van 3</span>
          ${scherm < 3 && heel ? '<button class="btn btn-ghost btn-small" type="button" data-uitkomst>Naar uitkomst</button>' : ''}
          <button class="btn ${scherm < 3 ? 'btn-ink' : 'btn-teal'} btn-small" type="submit">${scherm < 3 ? 'Volgende →' : 'Bekijk de uitkomst'}</button></div></form>`;
      root.querySelector('.wiz-progress i').style.width = `${(scherm / 3) * 100}%`;
      zetRechten();
    }
    tekenSamenvatting();
    if (focus) naarKop(root, root.querySelector('[data-kop]'));
  }

  // ---- Uitkomst ----
  function tekenUitkomst() {
    const u = beoordeel(a);
    const antwoorden = `<div><h4>Jullie antwoorden</h4><dl class="antwoorden">${antwoordRegels(a).map((r) =>
      `<div><dt>${r.label}</dt><dd>${esc(r.waarde)}</dd><dd class="knop"><button type="button" class="pas-aan" data-naar="${r.stap}" data-focus="${r.veld}">Pas aan<span class="sr-only">: ${r.label}</span></button></dd></div>`).join('')}</dl></div>`;
    const open = u.open?.length ? `<div class="vak"><h4>Dit kunnen jullie nog opzoeken</h4><dl>${u.open.map((o) => `<dt>${esc(o.wat)}</dt><dd>${esc(o.waar)}</dd>`).join('')}</dl></div>` : '';
    let kop; let midden;
    if (u.status === 'standaard') {
      const p = u.prijs;
      kop = 'Dit lijkt te passen bij ons basispakket';
      midden = `<p>Jullie betalen ${euro(p.maand)} per maand voor de hele VvE en eenmalig ${euro(p.inrichting)} voor de inrichting.</p>
        <dl class="cijfers">
          <div class="breed"><dt>Gemiddeld per appartementsrecht, bij ${u.rechten} rechten</dt><dd>${euro(p.perRecht, true)} <span class="klein">per maand</span></dd><p>Dit zijn de gemiddelde kosten van onze dienstverlening. Bij gelijke verdeling, zonder eenmalige inrichting. De werkelijke verdeling volgt uit jullie splitsingsstukken.</p></div>
          <div><dt>12 maanden</dt><dd>${euro(p.jaar)}</dd></div>
          <div><dt>Eerste 12 maanden, met inrichting</dt><dd>${euro(p.eersteJaar)}</dd></div>
        </dl>
        <p class="klein">Alle bedragen zijn inclusief btw. De jaarbedragen zijn een rekenvoorbeeld, geen contractduur. Dit is een indicatie. Bij de intake controleren we of alles klopt.</p>`;
    } else if (u.status === 'maatwerk') {
      kop = 'We maken graag een voorstel op maat';
      midden = `<p>Jullie situatie wijkt af van het basispakket. Daarom noemen we hier geen prijs.</p>
        <div class="vak reden"><h4>Dit is anders dan bij het basispakket</h4><ul>${u.redenen.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>${open}`;
    } else {
      kop = 'Nog een paar dingen om te controleren';
      midden = `<p>Er is niets bekend dat afwijkt van het basispakket. Met de informatie hieronder weten jullie of het echt past. Kom je er niet uit? Dan kijken we samen naar de stukken.</p>${open}`;
    }
    root.innerHTML = `<div class="uitkomst" data-status="${u.status}"><h3 tabindex="-1" data-kop>${kop}</h3>${midden}
      <div class="acties"><button class="btn btn-amber" type="button" data-aanvraag>${ctaTekst(u.status)}</button><button class="btn btn-ghost" type="button" data-print>${icoon('print')}Print voor de vergadering</button></div>
      ${antwoorden}<div><button class="tekst-knop" type="button" data-opnieuw>Opnieuw beginnen</button></div></div>`;
  }
  const ctaTekst = (status) => (status === 'standaard' ? 'Vraag een voorstel aan' : 'Bespreek jullie situatie');

  // ---- Prijs rechts en in de mobiele balk ----
  function stand() {
    if (scherm === 'uitkomst') return beoordeel(a).status;
    return afwijkingen(a).length ? 'maatwerk' : 'basis';
  }
  function tekenSamenvatting() {
    const s = stand();
    const metPrijs = s === 'basis' || s === 'standaard';
    if (asideStand && s !== asideStand && scherm !== 'uitkomst') {
      meld(s === 'maatwerk' ? 'Voor deze situatie maken we een voorstel op maat.' : `Basispakket: ${prijsRegel}.`);
    }
    if (s !== asideStand) {
      asideStand = s;
      const kop = { basis: 'Basispakket', standaard: 'Jullie prijsindicatie', maatwerk: 'Voor jullie VvE', controleren: 'Voor jullie VvE' }[s];
      aside.dataset.stand = s;
      aside.innerHTML = `<div class="sum-top"><h3 class="summary-label" id="sum-titel">${kop}</h3>
        ${metPrijs
          ? `<p class="price">${euro(P.maandCent)}<span class="per">/ maand</span></p><p class="tax-note">Voor de hele VvE, incl. btw</p><p class="sum-extra"><strong>${euro(P.inrichtingCent)}</strong> eenmalig voor de inrichting</p>`
          : `<p class="price op-maat">${s === 'maatwerk' ? 'Voorstel op maat' : 'Nog te controleren'}</p><p class="tax-note">${s === 'maatwerk' ? 'We bespreken eerst wat er nodig is.' : 'Zodra alles bekend is, zie je of het basispakket past.'}</p>`}</div>
        ${s === 'controleren' ? '' : `<p class="incl-title">${s === 'maatwerk' ? 'Dit kunnen we verzorgen' : 'Dit zit erin'}</p><ul class="incl">${INBEGREPEN.map((i) => `<li>${i}</li>`).join('')}</ul>`}
        ${s === 'basis' ? `<p class="sum-voorwaarden">Voor één woongebouw met ${P.minRechten} t/m ${P.maxRechten} appartementsrechten, een reguliere administratie en gemiddeld maximaal ${P.maxFacturen} inkoopfacturen per maand.</p>` : ''}
        ${s === 'basis' ? '' : `<button class="btn ${s === 'standaard' ? 'btn-amber' : 'btn-ink'} btn-block" type="button" data-aanvraag>${ctaTekst(s)}</button>`}`;
    }
    const mini = root.querySelector('.calc-mini');
    if (mini) mini.innerHTML = metPrijs ? `<span>Basispakket, hele VvE</span><strong>${prijsRegel}</strong>` : '<span>Voor jullie VvE</span><strong>Voorstel op maat</strong>';
    balk.querySelector('[data-balk-label]').textContent = { basis: 'Hele VvE · incl. btw', standaard: 'Jullie indicatie · incl. btw', maatwerk: 'Voor jullie VvE', controleren: 'Voor jullie VvE' }[s];
    balk.querySelector('[data-balk-prijs]').textContent = metPrijs ? `${euro(P.maandCent)} / maand` : s === 'maatwerk' ? 'Op maat' : 'Bijna klaar';
    balk.querySelector('[data-balk-knop]').textContent = s === 'basis' ? 'Bereken prijs' : 'Naar uitkomst';
  }

  // ---- Bediening ----
  function zetRechten() {
    const veld = root.querySelector('#rechten');
    if (!veld) return;
    const n = leesAantal(a.rechten);
    veld.disabled = a.rechtenOnbekend;
    root.querySelector('.stepper').classList.toggle('uit', a.rechtenOnbekend);
    root.querySelector('[data-stap="-1"]').disabled = a.rechtenOnbekend || n === null || n <= 1;
    root.querySelector('[data-stap="1"]').disabled = a.rechtenOnbekend;
  }
  function gewijzigd(veld) {
    const vak = root.querySelector(`[data-veld="${veld}"]`);
    if (vak?.classList.contains('heeft-fout') && !controleerStap(a, scherm)[veld]) {
      vak.classList.remove('heeft-fout');
      vak.querySelector('.fout').textContent = '';
      vak.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
    }
    const reik = bereikbaar();
    root.querySelectorAll('.wiz-steps [data-naar]').forEach((b) => { b.disabled = Number(b.dataset.naar) > reik; b.classList.toggle('is-done', Number(b.dataset.naar) < reik && Number(b.dataset.naar) !== scherm); });
    const door = root.querySelector('[data-uitkomst]');
    if (door) door.hidden = reik !== 4;
    tekenSamenvatting();
  }
  function ga(naar, focusVeld) {
    scherm = naar;
    teken(!focusVeld);
    if (focusVeld) {
      const vak = root.querySelector(`[data-veld="${focusVeld}"]`);
      (vak.querySelector('input:checked') ?? vak.querySelector('input:not(:disabled)')).focus({ preventScroll: true });
      vak.scrollIntoView({ block: 'center' });
    }
  }

  root.addEventListener('input', (e) => {
    if (e.target.id === 'rechten') { a.rechten = e.target.value; zetRechten(); gewijzigd('rechten'); }
  });
  root.addEventListener('change', (e) => {
    const { id, name, value, checked } = e.target;
    if (id === 'rechten-onbekend') { a.rechtenOnbekend = checked; zetRechten(); gewijzigd('rechten'); }
    else if (name === 'bijzonder') {
      a.bijzonder = wisselBijzonder(a.bijzonder, value, checked);
      root.querySelectorAll('[name=bijzonder]').forEach((i) => { i.checked = a.bijzonder.includes(i.value); });
      gewijzigd(name);
    } else if (name in VRAGEN) { a[name] = value; gewijzigd(name); }
  });
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    const fouten = controleerStap(a, scherm);
    if (Object.keys(fouten).length) return toonFouten(root, fouten);
    if (scherm < 3) return ga(scherm + 1);
    const u = beoordeel(a);
    if (u.status === 'onvolledig') { ga(u.stap); return toonFouten(root, u.fouten); }
    return ga('uitkomst');
  });
  root.addEventListener('click', (e) => {
    const k = e.target.closest('button');
    if (!k) return;
    const d = k.dataset;
    if (d.stap) {
      const n = leesAantal(a.rechten) ?? 0;
      a.rechten = String(Math.max(1, n + Number(d.stap)));
      root.querySelector('#rechten').value = a.rechten;
      zetRechten(); gewijzigd('rechten'); meld(`${a.rechten} appartementsrechten`);
    } else if (d.naar) ga(Number(d.naar), d.focus);
    else if ('vorige' in d) ga(scherm - 1);
    else if ('uitkomst' in d) ga('uitkomst');
    else if ('opnieuw' in d) { a = leegPrijs(); ga(1); }
    else if ('print' in d) printPrijs(a, beoordeel(a));
    else if ('aanvraag' in d) openAanvraag();
  });
  aside.addEventListener('click', (e) => { if (e.target.closest('[data-aanvraag]')) openAanvraag(); });

  teken(false);
  return { antwoorden: () => structuredClone(a), status: () => beoordeel(a).status };
}
