import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wacht } from '../tools/browser.mjs';
import { CT, PT, bestaat, bewaar, check, controleerConsole, focusIn, nepPrint, open, optie, p, prijs, tekst, url, vakFoto } from './hulp.mjs';

const V = '#vergadering';
const aside = () => tekst('#prijs-samenvatting');
const kies = (i, k) => p.klik(`[name=vergadering-${i}][value=${k}]`);
const schoon = (t) => t.replaceAll('\u00a0', ' ');
const tekstversie = async () => schoon(await p.js("document.querySelector('#prijs-tekst').value"));
const concept = async () => schoon(await p.js("document.querySelector('#aanvraag-tekst').value"));
const zichtbaar = (sel) => p.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getClientRects().length).map((e) => e.dataset.mw ?? e.id).join()`);

test('calculator: nul, één en twee vergaderingen overal gelijk', async () => {
  await open(); await prijs({ woningen: '3' }); await nepPrint();
  assert.equal(await p.js("document.querySelector('[name=vergadering-0]:checked').value"), 'zelf');
  const klopt = async (som, jaar, eerste) => {
    await p.klik(`${PT} [data-print]`);
    const druk = schoon(await p.js("document.querySelector('#afdruk').textContent"));
    await p.klik(`${PT} .acties [data-aanvraag]`);
    const aanvraag = await tekst('#dlg-aanvraag'); await p.toets('Escape');
    for (const [waar, t] of [['uitkomst', await tekst(PT)], ['tekst', await tekstversie()], ['afdruk', druk], ...(som ? [['zijkaart', await aside()], ['aanvraag', aanvraag]] : [])]) {
      for (const x of ['€ 49', eerste, ...(som ? [jaar] : [])]) assert.ok(t.includes(x), `${waar} mist ${x}`);
    }
    if (som) assert.match(schoon(await p.js("document.querySelector('[data-balk-label]').textContent")), new RegExp(som)); else assert.doesNotMatch(aanvraag, /Hulp bij de vergadering/);
    assert.match(await aside(), /€ 49\s*\/ maand/);
  };
  await klopt('', '€ 588', '€ 783');
  await kies(0, 'uitleg'); await klopt('€ 80', '€ 668', '€ 863');
  await kies(0, 'locatie'); await klopt('€ 195', '€ 783', '€ 978');
  await kies(0, 'online'); await klopt('€ 149', '€ 737', '€ 932');
  assert.ok((await tekst(PT)).includes('Deze vergadering kost samen € 149. Bij een gelijke verdeling is dat ongeveer € 49,67 per woning, één keer.'));
  await p.klik('[data-verg-erbij]'); assert.ok(await focusIn('[name=vergadering-1]')); assert.equal(await bestaat('[data-verg-erbij]'), false, 'maximaal twee');
  await klopt('€ 149', '€ 737', '€ 932');
  await kies(1, 'locatie'); await klopt('€ 344', '€ 932', '€ 1.127'); await vakFoto('desktop-prijs-vergadering', '.calc');
  await kies(0, 'locatie'); await klopt('€ 390', '€ 978', '€ 1.173');
  await p.klik('[data-verg-weg]'); await klopt('€ 195', '€ 783', '€ 978'); assert.equal(await bestaat('[name=vergadering-1]'), false);
  await p.klik('#prijs-samenvatting [data-verg-leeg]'); await klopt('', '€ 588', '€ 783');
});

test('calculator: gewijzigde antwoorden laten geen oude vergadering achter', async () => {
  await open(); await prijs({ woningen: '6' }); await kies(0, 'online');
  assert.match(await tekst(PT), /€ 977[\s\S]*€ 1.172/);
  await p.klik(`${PT} [data-focus=woningen]`); await p.typ('#woningen', '3'); await p.klik(`${PT} [data-uitkomst]`);
  assert.match(await tekst(PT), /€ 737[\s\S]*€ 932/, 'keuze blijft bij een vaste prijs');
  await p.klik(`${PT} [data-focus=woningen]`); await p.typ('#woningen', '21'); assert.doesNotMatch(await aside(), /€/); await p.klik(`${PT} [data-uitkomst]`);
  assert.doesNotMatch(await tekst('.calc'), /€|begeleiding/); assert.doesNotMatch(await tekstversie(), /€/);
  await p.klik(`${V} .v-kaart:nth-child(3)`); await p.klik('[data-neem-mee]'); assert.match(await tekst(`${V} [data-status]`), /voorstel op maat/); assert.doesNotMatch(await aside(), /€/);
  await p.klik(`${PT} [data-focus=woningen]`); await p.typ('#woningen', '6'); await p.klik(`${PT} [data-uitkomst]`);
  assert.match(await tekst(PT), /€ 828[\s\S]*€ 1.023/); assert.equal(await p.js("document.querySelector('[name=vergadering-0]:checked').value"), 'zelf');
  await kies(0, 'locatie'); await p.klik(`${PT} [data-opnieuw]`); assert.doesNotMatch(await aside(), /op locatie/);
});

test('liftuitzondering houdt de gewone route, ook met een vergadering', async () => {
  await open(); await prijs({ woningen: '6', bijzonder: ['uitzondering'] }); await kies(0, 'online'); assert.match(await tekst(PT), /€ 977/);
});

test('neem mee: alleen de gekozen hulp, nooit dubbel', async () => {
  await open(); assert.equal(await p.js(`document.querySelector('${V} [name=v-dienst]:checked').value`), 'zelf');
  await p.klik(`${V} .v-kaart:nth-child(3)`); assert.doesNotMatch(await aside(), /€ 149/, 'kiezen alleen telt nog niet mee');
  await vakFoto('desktop-vergadering', V);
  await p.klik('[data-neem-mee]'); await wacht(150); await p.klik('[data-neem-mee]'); await wacht(150);
  assert.match(await aside(), /€ 149 online begeleiding, één keer/); assert.ok(await focusIn('#prijs-samenvatting'));
  await p.klik(`${V} .v-kaart:nth-child(2)`); await p.klik('[data-neem-mee]'); assert.match(await aside(), /€ 80/); assert.doesNotMatch(await aside(), /€ 149/);
  await prijs({ woningen: '3' }); assert.match(await tekst(PT), /€ 668[\s\S]*€ 863/);
  await p.js("location.reload()"); await wacht(700); assert.doesNotMatch(await aside(), /€ 80/, 'na herladen leeg');
  assert.equal(await p.js('localStorage.length + sessionStorage.length + document.cookie.length'), 0);
});

test('beschikbaarheid: bewerkbaar concept, niets vooraf ingevuld of verstuurd', async () => {
  await open(); await p.typ('#woningen', '7');
  await p.klik(`${V} .v-kaart:nth-child(4)`); await p.klik(`${V} [data-open=vergadering]`);
  assert.match(await tekst('#dlg-aanvraag h2'), /beschikbaarheid/i); assert.match(await concept(), /begeleiding op locatie, € 195 per vergadering[\s\S]*Gewenste datum/); assert.doesNotMatch(await concept(), /woningen: 7/);
  await p.klik('#dlg-aanvraag [value=woningen]'); assert.match(await concept(), /Aantal woningen: 7/);
  const href = decodeURIComponent(await p.js("document.querySelector('[data-mail]').href")); assert.match(href, /^mailto:hello@stormcorp\.nl\?subject=Hulp bij onze ledenvergadering/); assert.match(href, /woningen: 7/);
  await bewaar('desktop-vergadering-aanvraag'); assert.match(await tekst('#dlg-aanvraag'), /hello@stormcorp\.nl/);
  await p.toets('Escape'); assert.ok(await focusIn(V));
  await p.klik(`${V} .v-kaart:nth-child(1)`); await p.klik(`${V} [data-open=vergadering]`); assert.match(await concept(), /nog te bespreken/); assert.doesNotMatch(await concept(), /€/); await p.toets('Escape');
  assert.ok(p.verzoeken.every((v) => v.url.startsWith(url) || v.url.startsWith('data:')), 'geen derden');
});

test('drie momenten, meerwerk zonder opdracht en de calculator blijft gelijk', async () => {
  await open(1440, 900); await prijs({ woningen: '6' }); const voor = await tekst('.calc');
  assert.equal(await zichtbaar(`${V} .v-deel`), 'vergadering-vooraf'); await wacht(200); await vakFoto('desktop-vergadering-vooraf', `${V} .v-verloop`);
  await p.klik(`${V} .car-labels button:nth-child(2)`); assert.equal(await zichtbaar(`${V} .v-deel`), 'vergadering-notulen'); await vakFoto('desktop-vergadering-notulen', `${V} .v-verloop`);
  await p.klik(`${V} .car-labels button:nth-child(3)`); assert.equal(await zichtbaar('[data-mw]'), 'offerte', 'start zonder keuze'); await vakFoto('desktop-meerwerk', `${V} .v-verloop`);
  await p.klik('[data-mw=offerte] [data-toon=afwijzen]'); assert.equal(await zichtbaar('[data-mw]'), 'afwijzen'); assert.ok(await focusIn('[data-mw=afwijzen] h3'));
  assert.match(await tekst('#meerwerk'), /€ 0 bij[\s\S]*Totaal extra diensten\s*€ 149/); await vakFoto('desktop-meerwerk-afwijzen', `${V} .v-verloop`);
  await p.klik('[data-mw=afwijzen] [data-toon=akkoord]'); assert.match(await tekst('#meerwerk'), /€ 298[\s\S]*€ 1.000[\s\S]*€ 1.300[\s\S]*€ 300/); await vakFoto('desktop-meerwerk-akkoord', `${V} .v-verloop`);
  await p.klik('[data-mw=akkoord] [data-toon=offerte]'); assert.equal(await zichtbaar('[data-mw]'), 'offerte');
  assert.equal(await tekst('.calc'), voor, 'casus wijzigt geen prijs of aanvraag');
});

test('links en vergroting: meerwerk, jaarstukken vanuit de check, focus terug', async () => {
  for (const w of [1440, 390]) {
    await open(w, 844); await p.js(`document.querySelector('.faq-list [href="#meerwerk"]').closest('details').open = true; 1`);
    await p.klik('.faq-list [href="#meerwerk"]'); await wacht(150); assert.equal(await zichtbaar(`${V} .v-deel`), 'meerwerk');
    assert.ok(await p.js("(() => { const t = document.querySelector('#meerwerk').getBoundingClientRect().top; return t >= 60 && t < 200; })()"), `${w} anker`);
    await p.klik('[data-mw=offerte] .vergroot'); await wacht(150); assert.ok(await focusIn('#dlg-scherm')); await p.toets('Escape'); assert.ok(await focusIn('[data-mw=offerte] .vergroot'));
    await p.klik('.wie-rob a'); await wacht(150); assert.ok(await p.js("document.querySelector('#vergadering-title').getBoundingClientRect().top < 400"));
  }
  await p.ga('about:blank'); await p.ga(`${url}#meerwerk`); await wacht(300); assert.equal(await zichtbaar(`${V} .v-deel`), 'meerwerk', 'directe link');
  await open(); await check(['ja', 'ja', 'nee', 'ja', 'ja', 'nee', 'ja', 'ja']); await p.klik(`${CT} [href="#bestuur-3"]`); await wacht(150);
  assert.match(await p.js("[...document.querySelectorAll('#voor-besturen .dia')].filter((d) => getComputedStyle(d).visibility === 'visible').map((d) => d.id).join()"), /^bestuur-3$/);
  await p.klik('.akte-uitleg .vergroot'); await wacht(150); assert.match(await tekst('#dlg-scherm'), /A en B zijn uitgesloten/); await p.toets('Escape');
});

test('mobiel: keuzes, momenten en uitkomst', async () => {
  await open(390, 844); await vakFoto('mobiel-vergadering', V, 8);
  for (const [n, naam] of [[2, 'notulen'], [3, 'meerwerk']]) { await p.klik(`${V} .car-labels button:nth-child(${n})`); await wacht(150); await vakFoto(`mobiel-${naam}`, `${V} .v-verloop`, 8); }
  await p.klik('[data-mw=offerte] [data-toon=afwijzen]'); await wacht(100); await vakFoto('mobiel-meerwerk-afwijzen', `${V} .v-verloop`, 8);
  await p.klik('[data-mw=afwijzen] [data-toon=akkoord]'); await wacht(100); await vakFoto('mobiel-meerwerk-akkoord', `${V} .v-verloop`, 8);
  await prijs({ woningen: '3' }); await kies(0, 'online'); await p.klik('[data-verg-erbij]'); await kies(1, 'locatie'); await vakFoto('mobiel-prijs-vergadering', '.calc', 8);
});

controleerConsole();
