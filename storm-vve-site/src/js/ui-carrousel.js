import { meld } from './ui.js';

/** Eén carrousel. Iedere instantie houdt zijn eigen positie bij. */
export function startCarrousel(root) {
  const labels = [...root.querySelectorAll('.car-labels button')];
  const dias = [...root.querySelectorAll('.dia')];
  const vorige = root.querySelector('[data-vorige]');
  const volgende = root.querySelector('[data-volgende]');
  const teller = root.querySelector('[data-teller]');
  let nu = 0;

  function ga(i) {
    if (i === nu || i < 0 || i >= dias.length) return;
    nu = i;
    dias.forEach((d, n) => d.classList.toggle('uit', n !== nu));
    labels.forEach((l, n) => { if (n === nu) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    const focus = document.activeElement;
    vorige.disabled = nu === 0;
    volgende.disabled = nu === dias.length - 1;
    // Een uitgeschakelde knop verliest de focus, dus geef die aan de andere knop.
    if (focus === vorige && vorige.disabled) volgende.focus({ preventScroll: true });
    if (focus === volgende && volgende.disabled) vorige.focus({ preventScroll: true });
    teller.textContent = `${nu + 1} van ${dias.length}`;
    meld(`${labels[nu].textContent}, ${nu + 1} van ${dias.length}`);
    // Op een klein scherm staan de knoppen onder het voorbeeld: begin het volgende weer bovenaan.
    if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start' });
  }

  labels.forEach((l, i) => l.addEventListener('click', () => ga(i)));
  vorige.addEventListener('click', () => ga(nu - 1));
  volgende.addEventListener('click', () => ga(nu + 1));

  // Een link elders op de pagina naar een onderwerp zet eerst het goede voorbeeld klaar.
  document.addEventListener('click', (e) => {
    const i = dias.findIndex((d) => e.target.closest('a')?.getAttribute('href') === `#${d.id}`);
    if (i >= 0) ga(i);
  });

  // Pijltjes werken alleen op de onderwerplabels, zodat keuzerondjes en tekst hun eigen toetsen houden.
  root.querySelector('.car-labels').addEventListener('keydown', (e) => {
    const doel = { ArrowLeft: nu - 1, ArrowRight: nu + 1, Home: 0, End: dias.length - 1 }[e.key];
    if (doel === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    ga(doel);
    labels[nu].focus({ preventScroll: true });
  });

  // Vegen: alleen een duidelijke horizontale beweging met één vinger, nooit tijdens zoomen.
  let start = null;
  const vlak = root.querySelector('.dias');
  vlak.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    const rand = t.clientX < 24 || t.clientX > innerWidth - 24; // veegbeweging van de browser zelf
    start = e.touches.length === 1 && !rand && (window.visualViewport?.scale ?? 1) < 1.05 && !e.target.closest('.keuzes') ? { x: t.clientX, y: t.clientY } : null;
  }, { passive: true });
  vlak.addEventListener('touchend', (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) ga(nu + (dx < 0 ? 1 : -1));
  }, { passive: true });
  vlak.addEventListener('touchcancel', () => { start = null; }, { passive: true });
}
