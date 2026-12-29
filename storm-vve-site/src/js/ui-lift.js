import { euro } from './format.js';
import { icoon, keuzeVeld, meld } from './ui.js';
import { bijdrage } from './voorbeeld.js';

/** Vergelijking van appartement A en C. Staat los van de prijscalculator. */
export function startLift(root) {
  root.innerHTML = `${keuzeVeld({ naam: 'appartement', vraag: 'Kies een appartement', opties: { A: 'Appartement A', C: 'Appartement C' }, gekozen: 'C', stijl: 'lijst' })}<div data-uit></div>`;
  const uit = root.querySelector('[data-uit]');
  const teken = (naam) => {
    const b = bijdrage(naam);
    uit.innerHTML = `<div class="reken"><dl>${b.regels.map((r) => `<div class="k-${r.id}${r.cent ? '' : ' nul'}"><dt>${r.label}</dt><dd>${euro(r.cent)}</dd></div>`).join('')}<div class="som"><dt>Totaal per maand</dt><dd>${euro(b.totaal)}</dd></div></dl></div><p class="lift-uitleg">${icoon(naam === 'A' ? 'let' : 'vink')}<span>${b.uitleg}</span></p>`;
    return b;
  };
  teken('C');
  root.addEventListener('change', (e) => {
    const b = teken(e.target.value);
    meld(`Appartement ${b.appartement}: ${euro(b.totaal)} per maand. ${b.uitleg}`);
  });
}
