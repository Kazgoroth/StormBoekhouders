import { AANVRAAG_ANDERS, AANVRAAG_TITEL, ONDERWERP, ONDERWERP_ANDERS, basisTekst, deelbareRegels, mailLink, wisselRegel } from './aanvraag.js';
import { esc } from './format.js';
import { leegPrijs } from './prijs.js';
import { kopieer, sluitbaar } from './ui.js';

/** Native dialogen: Escape, focus binnen het venster en herstel van de focus zitten er al in. */
export function startContact({ calculator }) {
  const kennis = document.getElementById('dlg-kennismaking');
  const aanvraag = document.getElementById('dlg-aanvraag');
  const tekst = aanvraag.querySelector('textarea');
  const mail = aanvraag.querySelector('[data-mail]');
  const status = aanvraag.querySelector('[data-status]');
  let vorige = null; // antwoorden waarop het huidige concept is gebaseerd
  let regels = [];
  let onderwerp = ONDERWERP_ANDERS;
  let terug = null;

  const open = (d) => { terug ??= document.activeElement; d.showModal(); d.scrollTop = 0; };
  for (const d of [kennis, aanvraag]) {
    sluitbaar(d);
    d.addEventListener('close', () => {
      if (document.querySelector('dialog[open]')) return;
      if (terug?.isConnected) terug.focus({ preventScroll: true });
      terug = null;
    });
  }

  function openKennismaking({ vanuitCheck = false } = {}) {
    kennis.querySelector('[data-check-noot]').hidden = !vanuitCheck;
    open(kennis);
  }

  const zetLink = () => { mail.href = mailLink(onderwerp, tekst.value); };

  /** losse: een vaste route buiten de calculator om. Dan gaan er geen calculatorantwoorden mee. */
  function openAanvraag({ losse = null } = {}) {
    const a = losse ? leegPrijs() : calculator().antwoorden();
    const u = losse ? { status: losse } : calculator().uitkomst();
    const s = u.status;
    const sleutel = JSON.stringify([losse, a]);
    if (sleutel !== vorige) {
      vorige = sleutel;
      regels = deelbareRegels(a, u);
      tekst.value = basisTekst(s);
      aanvraag.querySelector('[data-regels]').innerHTML = regels.map((r) => `<label class="vink"><input type="checkbox" value="${r.id}">${esc(r.regel)}</label>`).join('');
    }
    aanvraag.querySelector('h2').textContent = AANVRAAG_TITEL[s] ?? AANVRAAG_ANDERS;
    aanvraag.querySelector('legend').textContent = losse ? 'Meesturen' : 'Overnemen uit de calculator';
    onderwerp = ONDERWERP[s] ?? ONDERWERP_ANDERS;
    status.textContent = '';
    zetLink();
    open(aanvraag);
  }

  aanvraag.addEventListener('change', (e) => {
    const r = regels.find((x) => x.id === e.target.value && e.target.type === 'checkbox');
    if (!r) return;
    tekst.value = wisselRegel(tekst.value, r.regel, e.target.checked);
    status.textContent = '';
    zetLink();
  });
  tekst.addEventListener('input', () => { status.textContent = ''; zetLink(); });
  aanvraag.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
  mail.addEventListener('click', () => { status.textContent = 'Je e-mailapp zou nu moeten openen. De aanvraag is pas verstuurd als jij daar op verzenden drukt.'; });
  aanvraag.querySelector('[data-kopieer]').addEventListener('click', async () => {
    status.textContent = (await kopieer(tekst))
      ? 'De tekst is gekopieerd. Plak die in een e-mail en verstuur hem zelf.'
      : 'Kopiëren lukt hier niet. De tekst is geselecteerd, zodat je die zelf kunt kopiëren.';
  });
  aanvraag.querySelector('[data-wissel]').addEventListener('click', () => { openKennismaking(); aanvraag.close(); });

  document.addEventListener('click', (e) => {
    const k = e.target.closest('[data-open]');
    if (!k || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (k.dataset.open === 'herstart') openAanvraag({ losse: 'herstart' });
    else openKennismaking();
  });
  return { openKennismaking, openAanvraag };
}
