import { sluitbaar } from './ui.js';

/** Vergroting van een demoscherm in een native dialoog. Zonder JavaScript opent de link de afbeelding zelf. */
export function startScherm(d) {
  const img = d.querySelector('img');
  const vlak = d.querySelector('.kijk-vlak');
  const knop = d.querySelector('[data-grootte]');
  const extra = d.querySelector('[data-extra]');
  let opener, maat, groot;

  const teken = () => {
    const smal = innerWidth < 768;
    // De brede schermen zijn op dubbele dichtheid gemaakt: de halve breedte is daar de ware grootte op een telefoon.
    const breed = smal && maat.w > 1300 ? maat.w / 2 : maat.w;
    const passend = maat.w < 1000 && maat.h > maat.w * 1.3 ? Math.min(vlak.clientWidth, 420) : vlak.clientWidth;
    img.width = Math.round(groot ? breed : Math.min(passend, maat.w));
    img.height = Math.round((img.width * maat.h) / maat.w);
    knop.textContent = groot ? 'Toon hele scherm' : 'Toon op ware grootte';
  };

  function open(link) {
    opener = link;
    maat = { w: Number(link.dataset.w), h: Number(link.dataset.h) };
    d.querySelector('h2').textContent = link.dataset.titel;
    const bron = link.dataset.tekst && document.getElementById(link.dataset.tekst);
    extra.replaceChildren(...(bron ? [...bron.cloneNode(true).childNodes] : []));
    extra.hidden = !bron;
    img.alt = link.dataset.alt;
    img.src = link.getAttribute('href');
    d.showModal();
    // Op een telefoon is een breed scherm passend gemaakt onleesbaar, dus begin daar op ware grootte.
    groot = innerWidth < 768 && maat.w > 1000;
    teken();
    vlak.scrollTo(bron ? img.width * 0.54 : 0, 0); // de aktepassage staat rechts in het beeld
    d.scrollTop = 0;
  }

  sluitbaar(d);
  d.addEventListener('close', () => opener?.focus({ preventScroll: true }));
  knop.addEventListener('click', () => { groot = !groot; teken(); });
  addEventListener('resize', () => { if (d.open) teken(); });
  document.addEventListener('click', (e) => {
    // Ook een klik op het beeld zelf opent de vergroting.
    const link = e.target.closest('[data-scherm]') ?? e.target.closest('.scherm')?.closest('figure').querySelector('[data-scherm]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(link);
  });
}
