import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wacht } from '../tools/browser.mjs';
import { CT, PT, bestaat, bewaar, check, controleerConsole, focusIn, ja8, open, p, prijs, tekst, telling } from './hulp.mjs';

test('dialogen: focus, Escape, klembord en geen schijnbevestiging', async () => {
  await open(); await p.klik('.header-cta [data-open]');
  assert.ok(await focusIn('#dlg-kennismaking'));
  for (let i = 0; i < 6; i++) { await p.toets('Tab'); assert.ok(await p.js("document.activeElement === document.body || !!document.activeElement.closest('#dlg-kennismaking')")); }
  await bewaar('desktop-kennismaking');
  await p.toets('Escape');
  assert.equal(await bestaat('dialog[open]'), false); assert.ok(await focusIn('.header-cta [data-open]'), 'focus hersteld');
  await prijs(); await p.klik(`${PT} .acties [data-aanvraag]`); await bewaar('desktop-aanvraag');
  await p.js("Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('nee')) } }); 1");
  await p.klik('#dlg-aanvraag [data-kopieer]'); assert.match(await tekst('#dlg-aanvraag [data-status]'), /geselecteerd/);
  await p.js("navigator.clipboard.writeText = async (t) => { window.gekopieerd = t; }; 1");
  await p.klik('#dlg-aanvraag [data-kopieer]'); assert.match(await tekst('#dlg-aanvraag [data-status]'), /verstuur hem zelf/); assert.match(await p.js('window.gekopieerd'), /voorstel/);
  assert.doesNotMatch(await tekst('#dlg-aanvraag'), /ontvangen\b(?!.*voor)|bedankt/i);
  await p.klik('#dlg-aanvraag [data-wissel]'); assert.equal(await p.js("document.querySelector('dialog[open]').id"), 'dlg-kennismaking');
  await p.klik('#dlg-kennismaking [data-sluit]'); assert.ok(await focusIn(`${PT} [data-aanvraag]`));
});

test('toetsenbord: prijs en check zonder muis', async () => {
  await open();
  await p.js("document.querySelector('#woningen').focus()"); await p.cdp('Input.insertText', { text: '6' });
  const naar = async (sel) => { for (let i = 0; i < 40; i++) { if (await p.js(`document.activeElement.matches(${JSON.stringify(sel)})`)) return; await p.toets('Tab'); } throw new Error(`Niet bereikbaar met Tab: ${sel}`); };
  await naar('[name=gebouw]'); await p.toets(' '); await naar('[name=extra]'); await p.toets('ArrowDown'); await naar(`${PT} [type=submit]`); await p.toets('Enter');
  assert.match(await tekst(PT), /Stap 2 van 3/);
  await p.js(`document.querySelector('${CT} [data-start]').focus()`); await p.toets('Enter');
  await naar('[name=check]'); await p.toets('ArrowDown'); assert.ok(await bestaat('[name=check][value=deels]:checked'));
  await p.toets('Enter'); assert.match(await tekst(CT), /Vraag 2 van 8/);
});

test('mobiel: menu en vaste balk bedekken niets', async () => {
  await open(390, 780); await bewaar('mobiel-opening');
  assert.equal(await p.js("document.querySelector('#mobiele-balk').hidden"), true);
  await p.klik('.menu-toggle'); assert.ok(await bestaat('.mobile-nav.is-open')); await bewaar('mobiel-menu');
  await p.toets('Escape'); assert.equal(await bestaat('.mobile-nav.is-open'), false); assert.ok(await focusIn('.menu-toggle'));
  await p.klik('.menu-toggle'); await p.klik('.mobile-nav [data-open]'); assert.ok(await bestaat('#dlg-kennismaking[open]')); await p.toets('Escape');
  await p.js("document.querySelector('.wie-grid').scrollIntoView(); 1"); await wacht(150);
  assert.equal(await p.js("document.querySelector('#mobiele-balk').hidden"), false); await bewaar('mobiel-balk');
  await p.klik('#mobiele-balk a'); await wacht(200);
  assert.equal(await p.js("document.querySelector('#mobiele-balk').hidden"), true, 'weg bij de calculator');
  assert.ok(await p.js("document.querySelector('#prijs-title').getBoundingClientRect().top >= 72"), 'anker niet achter de kop');
  await p.klik('.menu-toggle'); await p.klik('.mobile-nav [href="#gezondheidscheck"]'); await wacht(150);
  assert.ok(await p.js("(() => { const t = document.querySelector('#check-title').getBoundingClientRect().top; return t >= 72 && t < 500; })()"));
});

test('tekst op 200%', async () => {
  await open(640, 450); // 1280 px breed bij 200% zoom
  assert.ok(await p.js('document.documentElement.scrollWidth <= innerWidth'));
  await prijs(); assert.match(await tekst(PT), /standaardtarief/); await check(ja8); assert.equal(await telling(), '8,0,0');
});

controleerConsole();
