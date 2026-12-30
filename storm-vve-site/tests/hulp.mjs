// Gedeelde hulp voor de browsertests. Ieder testbestand start een eigen browser en server.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startBrowser, wacht } from '../tools/browser.mjs';
import { serveer } from '../tools/serve.mjs';

export const map = join(dirname(fileURLToPath(import.meta.url)), '..');
const beeld = join(map, 'docs/screenshots');
mkdirSync(beeld, { recursive: true });
export let p, url;
let b, s;
const nb = (t) => t.replaceAll('\u00a0', ' ');
export const tekst = async (sel) => nb(await p.js(`document.querySelector(${JSON.stringify(sel)})?.innerText ?? ''`));
export const bestaat = (sel) => p.js(`!!document.querySelector(${JSON.stringify(sel)})`);
export const focusIn = (sel) => p.js(`!!document.activeElement.closest(${JSON.stringify(sel)})`);
export const bewaar = async (naam, o) => writeFileSync(join(beeld, `${naam}.png`), await p.foto(o));
export const vakFoto = async (naam, sel, marge = 16) => {
  // Eerst in beeld brengen en op luie beelden wachten, anders blijven die leeg op de foto.
  await p.js(`(async () => { const v = document.querySelector(${JSON.stringify(sel)}); v.scrollIntoView(); await Promise.race([Promise.all([...v.querySelectorAll('img')].filter((i) => i.offsetParent).map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })), new Promise((k) => setTimeout(k, 3000))]); return 1; })()`);
  const r = await p.js(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: Math.max(0, r.x - ${marge}), y: r.y + scrollY - ${marge}, width: Math.min(innerWidth, r.width + ${marge * 2}), height: r.height + ${marge * 2} }; })()`);
  await p.js("document.querySelector('.site-header').style.position = 'static'; 1");
  await bewaar(naam, { clip: r });
  await p.js("document.querySelector('.site-header').style.position = ''; 1");
};
export const open = async (w = 1280, h = 900) => { await p.scherm(w, h); await p.ga(url); };
export const PT = '#prijs-tool', CT = '#check-tool';
export const optie = (naam, w) => p.klik(`[name=${naam}][value=${w}]`);

export async function prijs({ woningen = '6', gebouw = 'een', extra = 'nee', situatie = 'actief', facturen = 'standaard', bestuur = 'ja', rekeningen = 'ja', jaarrekening = 'ja', bijzonder = ['geen'] } = {}) {
  if (woningen === null) await p.klik('#woningen-onbekend'); else await p.typ('#woningen', woningen);
  await optie('gebouw', gebouw); await optie('extra', extra); await p.klik(`${PT} [type=submit]`);
  for (const [n, w] of Object.entries({ situatie, facturen, bestuur, rekeningen, jaarrekening })) await optie(n, w);
  await p.klik(`${PT} [type=submit]`);
  for (const w of bijzonder) await optie('bijzonder', w);
  await p.klik(`${PT} [type=submit]`);
}
export async function check(antwoorden) {
  await p.klik(`${CT} [data-start]`);
  for (const a of antwoorden) { await optie('check', a); await p.klik(`${CT} [type=submit]`); }
}
export const nepPrint = () => p.js('window.prints = 0; window.print = () => { window.prints++; }; 1');

before(async () => {
  s = await serveer(join(map, '.proef')); url = `http://localhost:${s.poort}/`;
  b = await startBrowser(); p = await b.pagina();
  await p.media([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
});
// Iedere suite controleert aan het eind dat er geen fouten in de console stonden.
export const controleerConsole = () => test('geen fouten in de console', () => assert.deepEqual(p.fouten, []));
after(async () => { await b?.stop(); await s?.stop(); });
export const ja8 = Array(8).fill('ja');
export const telling = () => p.js("[...document.querySelectorAll('.telling b')].map(e => e.textContent).join()");
export const stappen = () => p.js("[...document.querySelectorAll('.stappen [data-stap]')].map(e => e.dataset.stap).join()");
