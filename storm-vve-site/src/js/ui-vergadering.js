/** Sectie over de vergadering: drie momenten, het voorbeeld voor extra werk en de stap naar de calculator. */
export function startVergadering({ root, neemMee }) {
  const knoppen = [...root.querySelectorAll('[data-verloop] .car-labels button')];
  const delen = knoppen.map((k) => document.getElementById(k.getAttribute('aria-controls')));
  const casus = [...root.querySelectorAll('[data-mw]')];
  const status = root.querySelector('[data-status]');

  const toonDeel = (n) => {
    delen.forEach((d, i) => { d.hidden = i !== n; });
    knoppen.forEach((k, i) => k.setAttribute('aria-pressed', String(i === n)));
  };
  // Het voorbeeld start zonder keuze. Er wordt niets bewaard en de calculator weet hier niets van.
  const toonCasus = (naam) => casus.forEach((c) => { c.hidden = c.dataset.mw !== naam; });
  toonDeel(0);
  toonCasus('offerte');

  root.addEventListener('click', (e) => {
    const k = e.target.closest('button');
    if (!k) return;
    if (knoppen.includes(k)) toonDeel(knoppen.indexOf(k));
    else if (k.dataset.toon) {
      toonCasus(k.dataset.toon);
      const kop = casus.find((c) => !c.hidden).querySelector('h3');
      kop.focus({ preventScroll: true });
      const top = kop.getBoundingClientRect().top;
      if (top < 110 || top > innerHeight * 0.6) delen.at(-1).scrollIntoView({ block: 'start' });
    } else if ('neemMee' in k.dataset) {
      if (neemMee(root.querySelector('[name=v-dienst]:checked').value)) {
        status.textContent = 'Jullie keuze staat in de prijsberekening. Die is vrijblijvend.';
        document.getElementById('prijs').scrollIntoView({ block: 'start' });
        document.getElementById('sum-titel').focus({ preventScroll: true });
      } else status.textContent = 'Voor jullie situatie maken we eerst een voorstel op maat. Vraag beschikbaarheid aan, dan bespreken we ook de vergadering.';
    }
  });
  root.addEventListener('change', (e) => { if (e.target.name === 'v-dienst') status.textContent = ''; });

  // Links naar een onderdeel openen het eerst, zodat het anker bestaat als de browser ernaartoe gaat.
  const open = (hash) => { const n = delen.findIndex((d) => `#${d.id}` === hash); if (n >= 0) toonDeel(n); return n >= 0; };
  document.addEventListener('click', (e) => open(e.target.closest('a')?.getAttribute('href')));
  const naarHash = () => { if (open(location.hash)) document.querySelector(location.hash).scrollIntoView(); };
  addEventListener('hashchange', naarHash);
  naarHash();
}
