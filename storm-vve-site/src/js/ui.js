// Gedeelde weergavehulpjes voor beide tools.
import { esc } from './format.js';

export const icoon = (id) => `<svg class="lijn" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;

let timer;
/** Korte melding voor schermlezers. Snel opeenvolgende meldingen worden samengevoegd. */
export function meld(tekst) {
  clearTimeout(timer);
  timer = setTimeout(() => { document.getElementById('melding').textContent = tekst; }, 500);
}

/** Sluitknop en klik op de achtergrond voor een native dialoog. */
export function sluitbaar(d) {
  d.querySelector('[data-sluit]').addEventListener('click', () => d.close());
  let opAchtergrond = false;
  d.addEventListener('pointerdown', (e) => { opAchtergrond = e.target === d; });
  d.addEventListener('click', (e) => { if (e.target === d && opAchtergrond) d.close(); });
}

/** Zet focus op een kop en scroll alleen als die niet goed in beeld staat. */
export function naarKop(tool, kop) {
  kop.focus({ preventScroll: true });
  const top = kop.getBoundingClientRect().top;
  if (top < 110 || top > innerHeight * 0.55) tool.scrollIntoView({ block: 'start' });
}

/** Groep keuzes als fieldset. opties: {waarde: label} */
export function keuzeVeld({ naam, vraag, help, opties, gekozen, meer = false, stijl = '', breed = null }) {
  const lijst = Object.entries(opties).map(([w, label]) => {
    const aan = meer ? gekozen.includes(w) : gekozen === w;
    return `<label class="keuze${w === breed ? ' breed' : ''}"><input type="${meer ? 'checkbox' : 'radio'}" name="${naam}" value="${w}"${aan ? ' checked' : ''}><span>${esc(label)}</span></label>`;
  }).join('');
  return `<fieldset class="q" data-veld="${naam}" aria-describedby="${naam}-help ${naam}-fout">
    <legend>${esc(vraag)}</legend>${help ? `<p class="help" id="${naam}-help">${esc(help)}</p>` : ''}
    <div class="keuzes ${stijl}">${lijst}</div><p class="fout" id="${naam}-fout"></p></fieldset>`;
}

/** Zet fouten bij de velden en geef de focus aan het eerste veld met een fout. */
export function toonFouten(root, fouten, focus = true) {
  let eerste;
  for (const veld of root.querySelectorAll('[data-veld]')) {
    const tekst = fouten[veld.dataset.veld] ?? '';
    veld.classList.toggle('heeft-fout', !!tekst);
    veld.querySelector('.fout').textContent = tekst;
    for (const i of veld.querySelectorAll('input:not([data-los])')) {
      if (tekst) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
    }
    if (tekst) eerste ??= veld;
  }
  if (focus && eerste) {
    const doel = eerste.querySelector('input:not(:disabled)');
    doel.focus({ preventScroll: true });
    eerste.scrollIntoView({ block: 'nearest' });
  }
}

/** Kopieer tekst. Lukt het klembord niet, dan wordt de tekst geselecteerd. Geeft true bij succes. */
export async function kopieer(veld) {
  try {
    await navigator.clipboard.writeText(veld.value);
    return true;
  } catch {
    veld.focus();
    veld.select();
    return false;
  }
}
