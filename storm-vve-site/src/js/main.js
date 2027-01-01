import { startPrijs } from './ui-prijs.js';
import { startCheck } from './ui-check.js';
import { startOnderhoud } from './ui-onderhoud.js';
import { startContact } from './ui-contact.js';
import { startCarrousel } from './ui-carrousel.js';
import { startLift } from './ui-lift.js';
import { startScherm } from './ui-scherm.js';
import { startDeel } from './ui-deel.js';
import { startVergadering } from './ui-vergadering.js';

const $ = (id) => document.getElementById(id);
const html = document.documentElement;
html.classList.add('js');

// Tools en contact
const balk = $('mobiele-balk');
let calculator;
const contact = startContact({ calculator: () => calculator });
calculator = startPrijs({ root: $('prijs-tool'), aside: $('prijs-samenvatting'), balk, openAanvraag: contact.openAanvraag });
startCheck({ root: $('check-tool'), openKennismaking: contact.openKennismaking });
if ($('reserve-tool')) startOnderhoud($('reserve-tool'));

// Productvoorbeelden
document.querySelectorAll('[data-carrousel]').forEach(startCarrousel);
startLift($('lift-tool'));
startScherm($('dlg-scherm'));
startDeel($('deel'));
startVergadering({ root: $('vergadering'), neemMee: calculator.neemMee });

// Een link naar de tarieventabel klapt die meteen open.
const toonTarieven = () => { if (location.hash === '#tarieven') $('tarieven').open = true; };
document.addEventListener('click', (e) => { if (e.target.closest('a[href="#tarieven"]')) $('tarieven').open = true; });
addEventListener('hashchange', toonTarieven);
toonTarieven();

// Mobiel menu
const knop = document.querySelector('[data-menu]');
const menu = $('mobiel-menu');
const zetMenu = (open) => {
  knop.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
  knop.querySelector('span').textContent = open ? 'Sluiten' : 'Menu';
};
const menuOpen = () => menu.classList.contains('is-open');
knop.addEventListener('click', () => zetMenu(!menuOpen()));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) { zetMenu(false); if (e.target.closest('[data-open]')) knop.focus(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen()) { zetMenu(false); knop.focus(); } });
matchMedia('(min-width: 1081px)').addEventListener('change', () => zetMenu(false));

// Mobiele balk: nooit zichtbaar bij de opening, de tools, het contactblok of de voet.
if ('IntersectionObserver' in window) {
  const inBeeld = new Set();
  const io = new IntersectionObserver((lijst) => {
    for (const i of lijst) inBeeld[i.isIntersecting ? 'add' : 'delete'](i.target);
    balk.hidden = inBeeld.size > 0;
  });
  document.querySelectorAll('[data-geen-balk]').forEach((e) => io.observe(e));

  if (html.classList.contains('rv')) {
    const rv = new IntersectionObserver((lijst) => {
      for (const i of lijst) if (i.isIntersecting) { i.target.classList.add('in'); rv.unobserve(i.target); }
    });
    document.querySelectorAll('[data-rv]').forEach((e) => rv.observe(e));
  }
}

window.stormVve = true;
