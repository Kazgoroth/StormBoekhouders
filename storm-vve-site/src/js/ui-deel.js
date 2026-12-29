import { CONFIG } from './config.js';
import { kopieer } from './ui.js';

// Altijd het openbare adres, nooit localhost, een keuze of een parameter uit de adresbalk.
const DEELLINK = `${CONFIG.site.url}#voor-besturen`;

export function startDeel(root) {
  const paneel = root.querySelector('[data-paneel]');
  const veld = paneel.querySelector('input');
  const status = root.querySelector('[role=status]');
  const knop = root.querySelector('[data-deel]');
  veld.value = DEELLINK;

  knop.addEventListener('click', async () => {
    status.textContent = '';
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Wat ziet het VvE-bestuur in het bestuursportaal?', url: DEELLINK });
        return;
      } catch (fout) {
        if (fout.name === 'AbortError') return; // de bezoeker heeft geannuleerd
      }
    }
    paneel.hidden = false;
    paneel.querySelector('button').focus();
  });
  paneel.querySelector('button').addEventListener('click', async () => {
    status.textContent = (await kopieer(veld))
      ? 'De link is gekopieerd. Je kunt hem nu in een bericht plakken.'
      : 'Kopiëren lukt hier niet. De link is geselecteerd, zodat je die zelf kunt kopiëren.';
  });
}
