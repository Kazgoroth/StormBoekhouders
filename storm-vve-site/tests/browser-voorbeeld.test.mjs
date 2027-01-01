import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wacht } from '../tools/browser.mjs';
import { PT, bestaat, bewaar, controleerConsole, focusIn, open, p, prijs, tekst, url, vakFoto } from './hulp.mjs';

const B = '#voor-besturen', E = '#voor-eigenaren', D = '#dlg-scherm';
const label = (s, n) => p.klik(`${s} .car-labels button:nth-child(${n})`);
const actief = (s) => p.js(`[...document.querySelectorAll('${s} .dia')].filter(d => getComputedStyle(d).visibility === 'visible' && d.getClientRects().length).map(d => d.id).join()`);
const boven = (sel) => p.js(`document.querySelector('${sel}').getBoundingClientRect().top`);
const status = async () => { await wacht(560); return (await p.js("document.querySelector('#melding').textContent")).replaceAll('\u00a0', ' '); };

test('carrousels: labels, knoppen, teller, uiteinden en eigen positie', async () => {
  await open(1440, 900);
  assert.equal(await actief(B), 'bestuur-1'); assert.equal(await p.js(`document.querySelector('${B} [data-vorige]').disabled`), true);
  await p.klik(`${B} [data-volgende]`); assert.equal(await actief(B), 'bestuur-2'); assert.match(await tekst(`${B} [data-teller]`), /2 van 4/);
  assert.equal(await status(), 'Planning, 2 van 4');
  const hoogte = await boven(`${B} .car-knoppen`);
  await p.klik(`${B} [data-volgende]`); assert.equal(await actief(B), 'bestuur-3'); await p.klik(`${B} [data-volgende]`); assert.equal(await actief(B), 'bestuur-4');
  assert.equal(await boven(`${B} .car-knoppen`), hoogte, 'bediening verspringt niet');
  assert.ok(await focusIn(`${B} [data-vorige]`), 'focus gaat naar de knop die nog werkt');
  assert.equal(await actief(E), 'eigenaar-1');

  // Calculator invullen, daarna de vergelijking: B4 en de prijsuitkomst blijven staan.
  await prijs(); const uitkomst = await tekst(PT);
  await label(E, 3); assert.match(await tekst('#lift-tool .som'), /€ 175/); assert.match(await tekst('#lift-tool'), /C betaalt een kwart/);
  await vakFoto('desktop-voorbeeld-liftkosten-c', E);
  await p.klik('[name=appartement][value=A]'); assert.match(await tekst('#lift-tool .som'), /€ 150/); assert.match(await tekst('#lift-tool'), /A betaalt niet mee/);
  assert.match(await status(), /Appartement A: € 150 per maand/); await vakFoto('desktop-voorbeeld-liftkosten-a', E);
  await p.klik('[name=appartement][value=C]'); assert.match(await tekst('#lift-tool .som'), /€ 175/);
  assert.equal(await actief(E), 'eigenaar-3'); assert.equal(await actief(B), 'bestuur-4'); assert.equal(await tekst(PT), uitkomst);
  for (const [s, n] of [[B, 'bestuur'], [E, 'eigenaar']]) for (const i of [1, 2, ...(n === 'bestuur' ? [3, 4] : [])]) {
    await label(s, i); await wacht(150); assert.ok(await p.js(`(() => { const i = document.querySelector('#${n}-${i} img'); return i.complete && i.naturalWidth > 0; })()`)); await vakFoto(`desktop-voorbeeld-${n}-${i}`, s);
  }
});

test('toetsenbord: pijltjes alleen op de labels en in de keuzerondjes', async () => {
  await open(); await label(E, 1);
  await p.toets('ArrowRight'); assert.equal(await actief(E), 'eigenaar-2'); await p.toets('End'); assert.equal(await actief(E), 'eigenaar-3');
  await p.toets('Tab'); assert.ok(await focusIn('#lift-tool'), 'geen verborgen dia in de tabvolgorde');
  await p.toets('ArrowUp'); assert.match(await tekst('#lift-tool .som'), /€ 150/); assert.equal(await actief(E), 'eigenaar-3');
});

test('ankers komen onder de vaste kop uit', async () => {
  for (const w of [1440, 390]) {
    await open(w, 844);
    for (const [link, doel] of [['.rolkeuze [href="#voor-besturen"]', B], ['.rolkeuze [href="#voor-eigenaren"]', E], [`${E} .link-arrow`, B]]) {
      await p.klik(link); await wacht(120); const t = await boven(doel);
      assert.ok(t >= 70 && t < 130, `${w} ${doel} ${t}`);
    }
    await p.klik(`${B} .toon-actie .btn`); await wacht(120); assert.ok(await boven('#prijs-title') < 200);
  }
});

test('vergroting: openen, ware grootte, akte, sluiten en focus terug', async () => {
  for (const w of [1440, 390]) {
    await open(w, 844);
    await p.klik('#bestuur-1 [data-scherm]'); await wacht(200);
    assert.ok(await focusIn(D)); assert.match(await p.js(`document.querySelector('${D} img').src`), /02-bestuur\.webp$/);
    const breed = await p.js(`document.querySelector('${D} img').clientWidth`);
    if (w === 390) { assert.equal(breed, 960); await bewaar('mobiel-voorbeeld-vergroot'); }
    await p.klik(`${D} [data-grootte]`); assert.notEqual(await p.js(`document.querySelector('${D} img').clientWidth`), breed);
    assert.ok(await p.js('document.documentElement.scrollWidth <= innerWidth'));
    await p.toets('Escape'); assert.equal(await bestaat('dialog[open]'), false); assert.ok(await focusIn('#bestuur-1 [data-scherm]'));
    await p.klik('#bestuur-1 .scherm img'); assert.ok(await bestaat(`${D}[open]`), 'klik op het beeld'); await p.klik(`${D} [data-sluit]`);
    await label(E, 3); await p.klik('#eigenaar-3 [data-scherm]'); await wacht(150);
    assert.match(await tekst(D), /A en B zijn uitgesloten[\s\S]*gesimuleerd/); await bewaar(`${w === 390 ? 'mobiel' : 'desktop'}-voorbeeld-akte`);
    await p.klik(`${D} [data-sluit]`); assert.ok(await focusIn('#eigenaar-3 [data-scherm]'));
  }
});

test('delen: apparaatfunctie, annuleren en kopiëren', async () => {
  await open();
  const zet = (naam, code) => p.js(`Object.defineProperty(navigator, '${naam}', { configurable: true, value: ${code} }); 1`);
  const paneel = () => p.js("!document.querySelector('[data-paneel]').hidden");
  await p.js("history.replaceState(null, '', '/?utm_source=test'); 1");
  await zet('share', 'async (d) => { window.gedeeld = d; }'); await p.klik('[data-deel]');
  assert.equal(await p.js('window.gedeeld.url'), 'https://vve.stormboekhouders.nl/#voor-besturen'); assert.equal(await paneel(), false);
  await zet('share', "() => Promise.reject(new DOMException('x', 'AbortError'))"); await p.klik('[data-deel]'); assert.equal(await paneel(), false, 'annuleren');
  await zet('share', 'undefined'); await p.klik('[data-deel]'); assert.equal(await paneel(), true); assert.ok(await focusIn('[data-paneel] button'));
  await zet('clipboard', "{ writeText: async (t) => { window.gekopieerd = t; } }"); await p.klik('[data-paneel] button');
  assert.equal(await p.js('window.gekopieerd'), 'https://vve.stormboekhouders.nl/#voor-besturen'); assert.match(await tekst('#deel [role=status]'), /gekopieerd/);
  await zet('clipboard', "{ writeText: () => Promise.reject(new Error('nee')) }"); await p.klik('[data-paneel] button');
  assert.match(await tekst('#deel [role=status]'), /geselecteerd/); assert.equal(await p.js('document.activeElement.id'), 'deel-link');
});

test('mobiel: vegen, begin van het volgende voorbeeld en beelden één keer geladen', async () => {
  await p.ga('about:blank'); p.verzoeken.length = 0; await open(390, 844);
  const beelden = () => p.verzoeken.map((v) => v.url.split('/').pop()).filter((n) => /^\d\d-/.test(n));
  assert.deepEqual(await beelden(), [], 'niets vooraf geladen');
  await p.cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  const veeg = async (s, dx, dy) => {
    await p.js(`document.querySelector('${s} .dias').scrollIntoView(); 1`); await wacht(80);
    await p.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 400 }] });
    for (const f of [0.5, 1]) await p.cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200 + dx * f, y: 400 + dy * f }] });
    await p.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wacht(120);
  };
  await veeg(B, -120, 5); assert.equal(await actief(B), 'bestuur-2'); await veeg(B, 120, 5); assert.equal(await actief(B), 'bestuur-1');
  await veeg(B, -60, -200); assert.equal(await actief(B), 'bestuur-1', 'verticaal scrollen wisselt niet');
  for (let y = -1, i = 0; i < 20 && y !== (y = await p.js('scrollY')); i++) await wacht(200); // uitrollen
  await p.klik(`${B} [data-volgende]`); await wacht(120); const t = await boven(`${B} .car`); assert.ok(t >= 72 && t < 110, `begin in beeld ${t}`);
  await p.klik(`${B} [data-volgende]`); await wacht(300);
  const b = await beelden(); assert.equal(new Set(b).size, b.length, b.join()); assert.ok(b.every((n) => !/^(0[245]|13)-\w+(-bestuur)?(-760|-1280)?\.webp/.test(n)), `alleen mobiele varianten: ${b}`);
  await p.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
  for (const [s, n] of [[B, 'bestuur'], [E, 'eigenaar']]) for (const i of s === B ? [1, 2, 3, 4] : [1, 2, 3]) { await label(s, i); await wacht(250); await vakFoto(`mobiel-voorbeeld-${n}-${i}`, s, 8); }
  assert.ok(p.verzoeken.every((v) => v.url.startsWith(url) || v.url.startsWith('data:')), 'geen derden');
});

test('200% zoom en contrast', async () => {
  await open(720, 450);
  for (const s of [B, E]) for (const i of s === B ? [1, 2, 3, 4] : [1, 2, 3]) { await label(s, i); assert.ok(await p.js('document.documentElement.scrollWidth <= innerWidth')); }
  const zwak = await p.js(`(() => {
    const rgb = (c) => c.match(/[\\d.]+/g).map(Number);
    const L = (c) => c.slice(0, 3).map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    const grond = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] === 1) return c; } return [255, 255, 255]; };
    return [...document.querySelectorAll('.voorbeeld-intro *, .toon *, .verg *')].filter((e) => !e.disabled && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).flatMap((e) => {
      const s = getComputedStyle(e), a = L(rgb(s.color)), b = L(grond(e)); const r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      return r < (parseFloat(s.fontSize) >= 24 ? 3 : 4.5) ? [e.textContent.slice(0, 30) + ' ' + r.toFixed(2)] : []; });
  })()`);
  assert.deepEqual(zwak, []);
});

controleerConsole();
