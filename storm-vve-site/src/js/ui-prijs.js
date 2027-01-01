import { CONFIG } from './config.js';
import { datumNL, esc, euro, leesAantal } from './format.js';
import { AANVRAAG_ANDERS, AANVRAAG_TITEL } from './aanvraag.js';
import { BEREIK, BIJZONDER, INBEGREPEN, VANAF, VRAGEN, antwoordRegels, beoordeel, controleerStap, leegPrijs, omschrijving, tekstUitkomst, tussenstand, wisselBijzonder, woningenTekst } from './prijs.js';
import { printPrijs, wisRapport } from './afdruk.js';
import { MAX_VERGADERINGEN, VERGADER, perWoningTekst, prijsTekst } from './vergadering.js';
import { icoon, keuzeVeld, kopieer, meld, naarKop, toonFouten } from './ui.js';

const P = CONFIG.prijs;
const STAPPEN = ['Jullie gebouw', 'De administratie', 'Bijzonderheden'];

export function startPrijs({ root, aside, balk, openAanvraag }) {
  let a = leegPrijs();
  let scherm = 1; // 1, 2, 3 of 'uitkomst'
  let asideStand = '';

  // ---- Vragen ----
  const stapInhoud = {
    1: () => `
      <p class="introtekst">Vul het aantal woningen in, dan zie je meteen een richtprijs. Jullie andere antwoorden bepalen of het vaste tarief past.</p>
      <div class="q" data-veld="woningen">
        <label class="q-label" for="woningen">Hoeveel woningen telt jullie VvE?</label>
        <p class="help" id="woningen-help">Tel de woningen in deze VvE. Een losse garage, berging of parkeerplaats tel je hier niet als woning mee.</p>
        <div class="aantal-rij">
          <div class="stepper"><button type="button" data-stap="-1" aria-label="Een woning minder">−</button><input id="woningen" type="text" inputmode="numeric" autocomplete="off" maxlength="12" value="${esc(a.woningen)}" aria-describedby="woningen-help woningen-fout"><button type="button" data-stap="1" aria-label="Een woning meer">+</button></div>
          <label class="vink"><input type="checkbox" data-los id="woningen-onbekend"${a.woningenOnbekend ? ' checked' : ''}>Weet ik niet</label>
        </div><p class="fout" id="woningen-fout"></p>
      </div>
      ${vraag('gebouw', 'lijst')}${vraag('extra')}`,
    2: () => ['situatie', 'facturen', 'bestuur', 'rekeningen', 'jaarrekening'].map((v) => vraag(v)).join(''),
    3: () => keuzeVeld({
      naam: 'bijzonder', vraag: 'Speelt er iets van het volgende?', help: 'Je kunt meer dan één antwoord kiezen. Betalen alleen de bovenwoningen mee aan de lift? Dat is een gewone uitzondering, geen complexe verdeling.', meer: true, stijl: 'lijst',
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
    return `<p class="calc-mini"></p>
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
      zetWoningen();
    }
    tekenSamenvatting();
    if (focus) naarKop(root, root.querySelector('[data-kop]'));
  }

  // ---- Uitkomst ----
  function tekenUitkomst() {
    // Gekozen hulp hoort bij een vaste prijs. Past die niet, dan blijft er geen oud bedrag achter.
    if (beoordeel(a).status !== 'standaard') a.vergaderingen = ['zelf'];
    const u = beoordeel(a);
    const antwoorden = `<div><h4>Jullie antwoorden</h4><dl class="antwoorden">${antwoordRegels(a).map((r) =>
      `<div><dt>${r.label}</dt><dd>${esc(r.waarde)}</dd><dd class="knop"><button type="button" class="pas-aan" data-naar="${r.stap}" data-focus="${r.veld}">Pas aan<span class="sr-only">: ${r.label}</span></button></dd></div>`).join('')}</dl></div>`;
    const o = omschrijving(u);
    const open = u.open.length ? `<div class="vak"><h4>Dit kunnen jullie nog opzoeken</h4><dl>${u.open.map((x) => `<dt>${esc(x.wat)}</dt><dd>${esc(x.waar)}</dd>`).join('')}</dl></div>` : '';
    const redenen = u.redenen.length ? `<div class="vak reden"><h4>${u.status === 'maatwerk' ? 'Hierom past het vaste tarief niet' : 'Dit nemen we mee in het gesprek'}</h4><ul>${u.redenen.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>` : '';
    const alineas = o.alineas.map((x) => `<p>${esc(x)}</p>`);
    let midden;
    if (u.status === 'standaard') {
      midden = `${alineas[0]}
        <div class="verg-keuze" data-vergaderingen>${vergaderVelden()}</div>
        <div data-bedragen>${bedragen(u)}</div>
        <p class="klein">${esc(o.noot)}</p>
        <p class="los-bedrag">Dit is de vergoeding voor Storm. De bijdrage die eigenaren elke maand aan de VvE betalen, staat hier los van.</p>`;
    } else {
      midden = alineas.join('') + redenen
        + (u.vraagHerstart ? '<p class="los-bedrag">Ligt jullie VvE al langere tijd stil? <a href="#slapende-vve">Bekijk dan hoe je opnieuw begint</a>, of pas hieronder jullie situatie aan.</p>' : '')
        + open + (o.noot ? `<p class="klein">${esc(o.noot)}</p>` : '');
    }
    root.innerHTML = `<div class="uitkomst" data-status="${u.status}"><h3 tabindex="-1" data-kop>${o.kop}</h3>${midden}
      <div class="acties"><button class="btn btn-amber" type="button" data-aanvraag>${ctaTekst(u.status)}</button><button class="btn btn-ghost" type="button" data-print>${icoon('print')}Print voor de vergadering</button></div>
      ${antwoorden}
      <details class="tekstversie"><summary>Lukt printen niet? Bekijk de tekstversie</summary><label class="sr-only" for="prijs-tekst">Uitkomst als tekst</label><textarea id="prijs-tekst" rows="10" readonly>${esc(tekstUitkomst(a, u, datumNL()))}</textarea><button class="btn btn-ghost btn-small" type="button" data-kopieer>Kopieer tekst</button><p class="form-status" role="status"></p></details>
      <div><button class="tekst-knop" type="button" data-opnieuw>Opnieuw beginnen</button></div></div>`;
  }
  const vergaderVelden = () => `<h4>Hulp bij de vergadering</h4><p class="klein">Vrijblijvend. Zelf vergaderen kost niets extra. <a href="#vergadering">Wat houden de keuzes in?</a></p>
    ${a.vergaderingen.map((gekozen, i) => `<fieldset data-vergadering="${i}"><legend${a.vergaderingen.length > 1 ? '' : ' class="sr-only"'}>Vergadering ${i + 1}</legend><div class="keuzes lijst">${Object.entries(VERGADER).map(([k, v]) =>
      `<label class="keuze v-keuze"><input type="radio" name="vergadering-${i}" value="${k}"${k === gekozen ? ' checked' : ''}><span><b>${v.label}</b><small>${v.kort}</small><strong>${prijsTekst(k)}</strong></span></label>`).join('')}</div></fieldset>`).join('')}
    ${a.vergaderingen.length < MAX_VERGADERINGEN ? '<button class="tekst-knop" type="button" data-verg-erbij>Nog een vergadering meenemen</button>'
      : '<p class="klein">Meer dan twee vergaderingen per jaar kan op aanvraag.</p><button class="tekst-knop" type="button" data-verg-weg>Tweede vergadering weghalen</button>'}`;
  const bedragen = ({ prijs: p, woningen }) => `<dl class="cijfers">
      <div><dt>12 maanden administratie</dt><dd>${euro(p.jaar)}</dd></div>
      <div><dt>${a.vergaderingen.length > 1 ? 'Twee vergaderingen' : 'Eén vergadering'}</dt><dd>${euro(p.begeleiding)}${p.begeleiding ? '' : ' <span class="klein">extra</span>'}</dd></div>
      <div><dt>Totaal voorbeeldjaar</dt><dd>${euro(p.voorbeeldjaar)}</dd></div>
      <div><dt>Eerste 12 maanden, met inrichting</dt><dd>${euro(p.eersteJaar)}</dd></div>
    </dl>${p.begeleiding ? `<p class="klein verg-deel">${perWoningTekst(a.vergaderingen, woningen)} De verdeling is alleen een illustratie.</p>` : ''}`;
  /** Keuze verwerken zonder de keuzerondjes opnieuw te tekenen, zodat de focus blijft staan. */
  function vergaderingGewijzigd(velden) {
    wisRapport();
    const u = beoordeel(a);
    if (velden) root.querySelector('[data-vergaderingen]').innerHTML = vergaderVelden();
    root.querySelector('[data-bedragen]').innerHTML = bedragen(u);
    root.querySelector('#prijs-tekst').value = tekstUitkomst(a, u, datumNL());
    tekenSamenvatting();
    meld(`Totaal voorbeeldjaar ${euro(u.prijs.voorbeeldjaar)}. Eerste twaalf maanden ${euro(u.prijs.eersteJaar)}.`);
  }
  const ctaTekst = (status) => AANVRAAG_TITEL[status] ?? AANVRAAG_ANDERS;

  // ---- Prijs rechts en in de mobiele balk ----
  const stand = () => (scherm === 'uitkomst' ? beoordeel(a) : tussenstand(a));
  const inrichting = `<p class="sum-extra"><strong>${euro(P.inrichtingCent)}</strong> eenmalig voor de inrichting</p>`;
  const lijst = (titel) => `<p class="incl-title">${titel}</p><ul class="incl">${INBEGREPEN.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

  /** Alle prijsweergaven buiten de uitkomst zelf komen uit dit ene overzicht. */
  function weergave(u) {
    const prijs = u.prijs && euro(u.prijs.maand);
    const n = u.woningen && woningenTekst(u.woningen);
    // Bewust gekozen hulp blijft zichtbaar naast de maandprijs, nooit erin verwerkt.
    const hulp = a.vergaderingen.filter((k) => VERGADER[k].cent);
    const som = hulp.reduce((s, k) => s + VERGADER[k].cent, 0);
    const plus = som ? ` · plus ${euro(som)} vergadering` : '';
    const extra = som ? `<div class="sum-verg"><p>${hulp.map((k) => `<strong>${euro(VERGADER[k].cent)}</strong> ${VERGADER[k].label.replace(/^(Online|Begeleiding)/, (x) => x.toLowerCase())}, één keer`).join('<br>')}</p>${u.prijs ? `<p>Voorbeeldjaar ${euro(u.prijs.voorbeeldjaar)}. Eerste twaalf maanden ${euro(u.prijs.eersteJaar)}.</p>` : ''}<button class="tekst-knop" type="button" data-verg-leeg>Haal de vergadering weg</button></div>` : '';
    switch (u.status) {
      case 'leeg': return {
        kop: `Tarieven ${P.jaar}`, groot: `<small>vanaf</small> ${euro(VANAF)}<span class="per">/ maand</span>`, sub: 'Voor de hele VvE, incl. btw',
        onder: inrichting + extra + lijst('Dit zit erin') + `<p class="sum-voorwaarden">Vaste tarieven voor één woongebouw met ${BEREIK} woningen, een reguliere administratie en gemiddeld maximaal ${P.maxFacturen} inkoopfacturen per maand.</p>`,
        mini: ['Hele VvE, incl. btw', `Vanaf ${euro(VANAF)} per maand${plus}`], balk: ['Hele VvE · incl. btw', `Vanaf ${euro(VANAF)}`], knop: 'Bereken prijs',
      };
      case 'richtprijs': return {
        kop: `Richtprijs bij ${n}`, groot: `${prijs}<span class="per">/ maand</span>`, sub: 'Voor de hele VvE, incl. btw',
        onder: `${inrichting}${extra}<p class="sum-voorwaarden sum-eerst">Beantwoord alle vragen om te zien of dit tarief bij jullie past.</p>${lijst('Dit zit erin')}`,
        mini: [`Richtprijs bij ${n}, incl. btw`, `${prijs} per maand · ${euro(P.inrichtingCent)} eenmalig${plus}`], balk: [som ? `Plus ${euro(som)} vergadering` : 'Richtprijs · incl. btw', `${prijs} / maand`], knop: 'Verder',
      };
      case 'standaard': return {
        kop: `Jullie prijs bij ${n}`, groot: `${prijs}<span class="per">/ maand</span>`, sub: `Voor de hele VvE, incl. btw. Tarieven ${P.jaar}`,
        onder: inrichting + extra + lijst('Dit zit erin'), cta: 'btn-amber', balk: [som ? `Plus ${euro(som)} vergadering` : 'Jullie prijs · incl. btw', `${prijs} / maand`], knop: 'Naar uitkomst',
      };
      case 'herstart': return {
        kop: 'Jullie VvE activeren', groot: u.vanaf ? `<small>vanaf</small> ${euro(u.vanaf)}` : 'Eerst samen kijken', tekst: !u.vanaf, sub: u.vanaf ? 'Per traject, incl. btw. Na een intake krijgen jullie een voorstel.' : 'De juridische situatie is nog niet duidelijk.',
        onder: '', cta: 'btn-ink', mini: ['Jullie VvE activeren', u.vanaf ? `Vanaf ${euro(u.vanaf)} per traject` : 'Eerst samen kijken'], balk: ['VvE activeren', u.vanaf ? `Vanaf ${euro(u.vanaf)}` : 'In gesprek'], knop: 'Naar uitkomst',
      };
      case 'nieuw': return {
        kop: 'Voor jullie nieuwe VvE', groot: 'Startgesprek', tekst: true, sub: 'Daarna krijgen jullie een voorstel met de prijs.',
        onder: '', cta: 'btn-ink', mini: ['Voor jullie nieuwe VvE', 'Begin met een startgesprek'], balk: ['Nieuwe VvE', 'Startgesprek'], knop: 'Naar uitkomst',
      };
      case 'maatwerk': return {
        kop: 'Voor jullie VvE', groot: 'Voorstel op maat', tekst: true, sub: 'We bespreken eerst wat er nodig is.',
        onder: lijst('Dit kunnen we verzorgen'), cta: 'btn-ink', mini: ['Voor jullie VvE', 'Voorstel op maat'], balk: ['Voor jullie VvE', 'Op maat'], knop: 'Naar uitkomst',
      };
      default: return {
        kop: 'Voor jullie VvE', groot: 'Nog te controleren', tekst: true, sub: 'Zodra alles bekend is, zie je of het vaste tarief past.',
        onder: '', cta: 'btn-ink', mini: ['Voor jullie VvE', 'Nog te controleren'], balk: ['Voor jullie VvE', 'Bijna klaar'], knop: 'Naar uitkomst',
      };
    }
  }
  function tekenSamenvatting() {
    const u = stand();
    const v = weergave(u);
    const sleutel = JSON.stringify([u.status, u.woningen, u.vanaf, a.vergaderingen]);
    if (sleutel !== asideStand) {
      if (asideStand && scherm !== 'uitkomst' && v.mini) meld(`${v.mini.join(': ')}.`);
      asideStand = sleutel;
      aside.dataset.stand = u.status;
      aside.innerHTML = `<div class="sum-top"><h3 class="summary-label" id="sum-titel" tabindex="-1">${v.kop}</h3>
        <p class="price${v.tekst ? ' op-maat' : ''}">${v.groot}</p><p class="tax-note">${v.sub}</p></div>
        ${v.onder}${v.cta ? `<button class="btn ${v.cta} btn-block" type="button" data-aanvraag>${ctaTekst(u.status)}</button>` : ''}`;
    }
    const mini = root.querySelector('.calc-mini');
    if (mini) mini.innerHTML = `<span>${v.mini[0]}</span><strong>${v.mini[1]}</strong>`;
    balk.querySelector('[data-balk-label]').textContent = v.balk[0];
    balk.querySelector('[data-balk-prijs]').textContent = v.balk[1];
    balk.querySelector('[data-balk-knop]').textContent = scherm === 'uitkomst' ? 'Naar uitkomst' : v.knop === 'Naar uitkomst' ? 'Verder' : v.knop;
  }

  // ---- Bediening ----
  function zetWoningen() {
    const veld = root.querySelector('#woningen');
    if (!veld) return;
    const n = leesAantal(a.woningen);
    veld.disabled = a.woningenOnbekend;
    root.querySelector('.stepper').classList.toggle('uit', a.woningenOnbekend);
    root.querySelector('[data-stap="-1"]').disabled = a.woningenOnbekend || n === null || n <= 1;
    root.querySelector('[data-stap="1"]').disabled = a.woningenOnbekend;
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
    if (e.target.id === 'woningen') { a.woningen = e.target.value; zetWoningen(); gewijzigd('woningen'); }
  });
  root.addEventListener('change', (e) => {
    const { id, name, value, checked } = e.target;
    if (id === 'woningen-onbekend') { a.woningenOnbekend = checked; zetWoningen(); gewijzigd('woningen'); }
    else if (name === 'bijzonder') {
      a.bijzonder = wisselBijzonder(a.bijzonder, value, checked);
      root.querySelectorAll('[name=bijzonder]').forEach((i) => { i.checked = a.bijzonder.includes(i.value); });
      gewijzigd(name);
    } else if (name.startsWith('vergadering-')) { a.vergaderingen[Number(name.slice(12))] = value; vergaderingGewijzigd(); }
    else if (name in VRAGEN) { a[name] = value; gewijzigd(name); }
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
  root.addEventListener('click', async (e) => {
    const k = e.target.closest('button');
    if (!k) return;
    const d = k.dataset;
    if (d.stap) {
      const n = leesAantal(a.woningen);
      a.woningen = String(n === null ? P.minWoningen : Math.max(1, n + Number(d.stap)));
      root.querySelector('#woningen').value = a.woningen;
      zetWoningen(); gewijzigd('woningen');
      meld(`${woningenTekst(Number(a.woningen))}. ${weergave(stand()).mini.join(': ')}.`);
    } else if (d.naar) ga(Number(d.naar), d.focus);
    else if ('vorige' in d) ga(scherm - 1);
    else if ('uitkomst' in d) ga('uitkomst');
    else if ('vergErbij' in d) { a.vergaderingen = [...a.vergaderingen, 'zelf'].slice(0, MAX_VERGADERINGEN); vergaderingGewijzigd(true); root.querySelector('[name=vergadering-1]:checked').focus(); }
    else if ('vergWeg' in d) { a.vergaderingen = a.vergaderingen.slice(0, 1); vergaderingGewijzigd(true); root.querySelector('[data-verg-erbij]').focus(); }
    else if ('opnieuw' in d) { a = leegPrijs(); ga(1); }
    else if ('print' in d) printPrijs(a, beoordeel(a));
    else if ('aanvraag' in d) openAanvraag();
    else if ('kopieer' in d) {
      const gelukt = await kopieer(root.querySelector('#prijs-tekst'));
      k.nextElementSibling.textContent = gelukt ? 'De tekst is gekopieerd.' : 'Kopiëren lukt hier niet. De tekst is geselecteerd, zodat je die zelf kunt kopiëren.';
    }
  });
  aside.addEventListener('click', (e) => {
    if (e.target.closest('[data-aanvraag]')) openAanvraag();
    else if (e.target.closest('[data-verg-leeg]')) {
      zetVergaderingen(['zelf']);
      aside.querySelector('.summary-label').focus({ preventScroll: true });
    }
  });
  function zetVergaderingen(keuzes) {
    a.vergaderingen = keuzes;
    if (scherm === 'uitkomst') vergaderingGewijzigd(true); else tekenSamenvatting();
  }
  /** Vanuit de uitleg over de vergadering. Vervangt de eerste keuze, zodat nog een keer klikken niets verdubbelt. */
  function neemMee(keuze) {
    if (scherm === 'uitkomst' && beoordeel(a).status !== 'standaard') return false;
    zetVergaderingen([keuze, ...a.vergaderingen.slice(1)]);
    return true;
  }

  teken(false);
  return { antwoorden: () => structuredClone(a), uitkomst: () => beoordeel(a), neemMee };
}
