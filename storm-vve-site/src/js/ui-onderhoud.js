import { CONFIG } from './config.js';
import { esc, euro } from './format.js';
import { berekenReservering, leesInvoer } from './onderhoud.js';
import { keuzeVeld, naarKop, toonFouten } from './ui.js';

const METHODEN = {
  mjop: 'Een vastgesteld MJOP',
  herbouw: 'Een percentage van de herbouwwaarde',
  anders: 'Een andere methode',
  onbekend: 'Weet ik niet',
};
const UITLEG = {
  mjop: `<h4>Kijk naar jullie MJOP</h4><p>Zoek in het plan de verwachte kosten per jaar op. Leg die naast het beginsaldo en de inleg die de vergadering heeft vastgesteld. Zo zie je in welk jaar er mogelijk een tekort ontstaat.</p><p>De methode met ${CONFIG.onderhoud.referentieTekst} van de herbouwwaarde is dan geen extra minimum. Kijk wel na of het plan nog actueel is en door de vergadering is vastgesteld.</p>`,
  anders: '<h4>Leg de methode naast de stukken</h4><p>Zoek op waar de vergadering deze methode heeft vastgelegd en welke berekening erbij hoort. Laat daarna beoordelen of die nog past bij jullie gebouw en de geldende regels.</p>',
  onbekend: '<h4>Zoek eerst de basis op</h4><p>Kijk in de begroting en de notulen van de ledenvergadering. Daar staat meestal waarop het jaarbedrag is gebaseerd. Is er een MJOP? Vraag het bestuur dan naar de laatste vastgestelde versie.</p>',
};

export function startOnderhoud(form) {
  const veld = (naam, label, help, euroteken) => `<div class="veld" data-veld="${naam}"><label for="r-${naam}">${label}</label>
    <div class="invoer${euroteken ? ' euro' : ''}">${euroteken ? '<span aria-hidden="true">€</span>' : ''}<input id="r-${naam}" name="${naam}" type="text" inputmode="${euroteken ? 'decimal' : 'numeric'}" autocomplete="off" maxlength="20" aria-describedby="${naam}-rhelp ${naam}-rfout"></div>
    <p class="help" id="${naam}-rhelp">${help}</p><p class="fout" id="${naam}-rfout"></p></div>`;

  form.innerHTML = `${keuzeVeld({ naam: 'methode', vraag: 'Waarop baseren jullie de reservering nu?', opties: METHODEN, gekozen: null, stijl: 'lijst' })}
    <div class="reserve-uit" data-uitleg aria-live="polite"></div>
    <div data-rekenen hidden><div class="velden">
      ${veld('herbouw', 'Herbouwwaarde van het gebouw', 'Van het polisblad, bijvoorbeeld 1.800.000', true)}
      ${veld('inleg', 'Reservering per jaar', 'Wat jullie nu per jaar opzijzetten', true)}
      ${veld('rechten', 'Aantal appartementsrechten <span class="klein">(optioneel)</span>', 'Voor het gemiddelde per recht', false)}
    </div><div class="acties reserve-uit"><button class="btn btn-ink btn-small" type="submit">Bereken het verschil</button></div>
    <div class="reserve-uit" data-uitkomst></div></div>`;
  const uitleg = form.querySelector('[data-uitleg]');
  const rekenen = form.querySelector('[data-rekenen]');
  const uitkomst = form.querySelector('[data-uitkomst]');

  form.addEventListener('change', (e) => {
    if (e.target.name !== 'methode') return;
    const herbouw = e.target.value === 'herbouw';
    uitleg.innerHTML = herbouw ? '' : UITLEG[e.target.value];
    rekenen.hidden = !herbouw;
    uitkomst.innerHTML = '';
  });
  form.addEventListener('input', (e) => {
    if (e.target.name === 'methode') return;
    uitkomst.innerHTML = '';
    const vak = e.target.closest('[data-veld]');
    if (vak.classList.contains('heeft-fout')) { vak.classList.remove('heeft-fout'); vak.querySelector('.fout').textContent = ''; e.target.removeAttribute('aria-invalid'); }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (rekenen.hidden) return;
    const { fouten, waarden } = leesInvoer(Object.fromEntries(new FormData(form)));
    toonFouten(form, fouten);
    if (!waarden) { uitkomst.innerHTML = ''; return; }
    const r = berekenReservering(waarden);
    const kop = {
      lager: `Jullie reserveren ${euro(r.verschil)} per jaar minder dan de referentie`,
      gelijk: 'Jullie reservering is gelijk aan de referentie',
      hoger: `Jullie reserveren ${euro(r.verschil)} per jaar meer dan de referentie`,
    }[r.stand];
    uitkomst.innerHTML = `<h4 tabindex="-1" data-kop>${esc(kop)}</h4><dl class="cijfers">
      <div><dt>Referentie per jaar (${CONFIG.onderhoud.referentieTekst})</dt><dd>${euro(r.referentie)}</dd></div>
      <div><dt>Jullie reservering per jaar</dt><dd>${euro(waarden.inleg)}</dd></div>
      ${r.perRechtPerMaand === null ? '' : `<div class="breed"><dt>Gemiddeld extra per recht per maand, bij ${waarden.rechten} gelijke rechten</dt><dd>${euro(r.perRechtPerMaand, true)}</dd></div>`}</dl>
      ${r.stand === 'hoger' ? '<p>Meer reserveren kan een goede reden hebben, zoals gepland onderhoud. Deze uitkomst is geen advies om het bedrag te verlagen.</p>' : ''}
      <p>De vergadering stelt het werkelijke bedrag vast. Deze berekening zegt niets over de echte onderhoudskosten in de toekomst of over de financiële gezondheid van de VvE. Het bedrag staat los van de prijs van Storm.</p>`;
    naarKop(uitkomst, uitkomst.querySelector('[data-kop]'));
  });
}
