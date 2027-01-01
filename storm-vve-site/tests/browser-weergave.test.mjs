import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { wacht } from '../tools/browser.mjs';
import { CT, PT, bewaar, check, controleerConsole, map, nepPrint, open, p, prijs, stappen, tekst, url, vakFoto } from './hulp.mjs';

test('breedtes: geen horizontale scroll en grote raakvlakken', async () => {
  for (const w of [320, 360, 375, 390, 768, 1024, 1100, 1440]) {
    await open(w, 800);
    const over = async (waar) => assert.ok(await p.js('document.documentElement.scrollWidth <= innerWidth'), `${w}px ${waar}`);
    await over('begin'); await prijs(); await over('prijs'); await p.js("document.querySelector('#tarieven').open = true; 1"); await over('tarieven'); for (const n of [2, 3]) { await p.klik(`[data-verloop] .car-labels button:nth-child(${n})`); await over(`vergadering ${n}`); } for (const x of ['afwijzen', 'akkoord']) { await p.klik(`[data-mw]:not([hidden]) [data-toon=${x}]`); await over(x); } await check(['nee', 'deels', 'onbekend', 'ja', 'ja', 'geenboekjaar', 'ja', 'ja']); await over('check');
    const klein = await p.js(`[...document.querySelectorAll('.btn,.menu-toggle,summary,.keuze,.vink,.stepper button,.tekst-knop,.car button,.vergroot')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 43.5).map(e => e.className + e.textContent.slice(0, 30))`);
    assert.deepEqual(klein, [], `${w}px`);
    const afgesneden = await p.js(`[...document.querySelectorAll('.telling li,.btn,.keuze span,.cijfers div,.wiz-steps li,.ramen li,.status,.car-labels button,.reken dl>div,.main-nav,.tarief-tabel,.extra-werk div,.slapend,.team-lijst li,.momenten li,.v-in,.v-keuze span,.mw,.header-inner,.sum-verg')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)`);
    assert.deepEqual(afgesneden, [], `${w}px afgesneden tekst`);
    if (w === 390) { await vakFoto('mobiel-tarieven', '#tarieven', 8); await vakFoto('mobiel-team', '#team', 8); await vakFoto('mobiel-herstart', '#slapende-vve', 8); await vakFoto('mobiel-prijsuitkomst', '.calc', 8); await vakFoto('mobiel-check-resultaat', CT, 8); }
    if (w === 320) { await vakFoto('mobiel-320-check', CT, 8); await vakFoto('mobiel-320-prijs', PT, 8); }
  }
});

test('afdruk: A4 met alleen het rapport', async () => {
  await open(); await nepPrint();
  const paginas = (buf) => (buf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
  await check(Array(8).fill('nee')); await p.klik(`${CT} [data-print]`); await wacht(100);
  assert.equal(await p.js('window.prints'), 1);
  await p.media([], 'print');
  assert.equal(await p.js("getComputedStyle(document.querySelector('.page')).display"), 'none');
  const t = await tekst('#afdruk');
  for (const x of [/8 aandachtspunten/, /Eerste stappen/, /geen stukken gecontroleerd/, /hello@stormcorp\.nl/, /20\d\d/]) assert.match(t, x);
  assert.doesNotMatch(t, /€|Storm-prijs/);
  const c = await p.pdf(); writeFileSync(join(map, 'docs/voorbeeld-check.pdf'), c); assert.ok(paginas(c) <= 2, `check ${paginas(c)} pagina's`);
  await p.media([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await prijs(); await p.klik('[name=vergadering-0][value=online]'); await p.klik('[data-verg-erbij]'); await p.klik('[name=vergadering-1][value=locatie]'); await p.klik(`${PT} [data-print]`); await wacht(100); await p.media([], 'print');
  assert.doesNotMatch(await tekst('#afdruk'), /gezondheidscheck/i);
  const d = await p.pdf(); writeFileSync(join(map, 'docs/voorbeeld-prijs.pdf'), d); assert.equal(paginas(d), 1);
  await p.media([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.toets('Tab'); assert.equal(await p.js("document.querySelector('#afdruk').textContent"), '');
});

test('zonder JavaScript blijft de kern leesbaar', async () => {
  await p.cdp('Emulation.setScriptExecutionDisabled', { value: true });
  await p.scherm(390, 800);
  await p.cdp('Page.navigate', { url }); await wacht(700);
  await bewaar('mobiel-zonder-js');
  await p.cdp('Emulation.setScriptExecutionDisabled', { value: false });
  const zichtbaar = async (sel) => p.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return !!e && e.getClientRects().length > 0; })()`);
  for (const x of ['.hero-prijs', '#prijs-tool .zonder-js', '#check-tool .zonder-js', '#prijs-samenvatting .price', '.mobile-nav', '#contact .btn', '#bestuur-1 h3', '#bestuur-2 h3', '#bestuur-3 h3', '#eigenaar-1 h3', '#eigenaar-2 h3', '#eigenaar-3 table', '#bestuur-4 .reken', '#vergadering .v-prijs', '#vergadering-notulen h3', '#meerwerk [data-mw=afwijzen] h3', '#meerwerk [data-mw=akkoord] h3', '#vergadering [data-open]', '#deel .zonder-js', '#team h3', '#slapende-vve .btn', '#tarieven summary']) assert.ok(await zichtbaar(x), x);
  for (const x of ['.menu-toggle', '.car-labels', '.car-knoppen', '[data-deel]', '#lift-tool fieldset', '[data-neem-mee]', '.mw-knoppen']) assert.equal(await zichtbaar(x), false, x);
});

test('ankers: koppen blijven vrij van de vaste navigatie', async () => {
  for (const w of [360, 390, 768, 1440]) {
    await open(w, 800);
    for (const id of ['prijs', 'gezondheidscheck', 'contact', 'vragen', 'voorbeeld', 'voor-besturen', 'voor-eigenaren', 'team', 'slapende-vve', 'tarieven', 'diensten', 'vergadering', 'meerwerk']) {
      await p.js(`location.hash = ''; location.hash = ${JSON.stringify(id)}; 1`); await wacht(60);
      const [kop, top] = await p.js(`[document.querySelector('.site-header').getBoundingClientRect().bottom, (document.getElementById(${JSON.stringify(id)}).querySelector('h2,.v-deel h3,h3,strong,.voorbeeld-tekst') ?? document.getElementById(${JSON.stringify(id)})).getBoundingClientRect().top]`);
      assert.ok(top >= kop - 1 && top < 800, `${w}px #${id}: ${top} onder ${kop}`);
    }
  }
});

test('desktop: opening', async () => {
  await open(1440, 900); await bewaar('desktop-opening');
  await vakFoto('desktop-team', '#team'); await vakFoto('desktop-herstart', '#slapende-vve'); await vakFoto('desktop-momenten', '.momenten');
});

controleerConsole();
