// Maakt hero- en deelafbeeldingen uit de lijntekening en de bestaande merkillustratie.
// Alleen nodig als de tekening verandert: npm run beelden
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startBrowser } from './browser.mjs';
import { gebouw, fiets, overzicht } from './scene.svg.mjs';

const hier = dirname(fileURLToPath(import.meta.url));
const merk = join(hier, '../../assets');
const uit = join(hier, '../src/img');
mkdirSync(uit, { recursive: true });
const data = (pad, type) => `data:${type};base64,${readFileSync(join(merk, pad)).toString('base64')}`;

const scene = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 30 1200 940" width="1200" height="940">
  ${gebouw()}
  <g opacity="1">${fiets(975, 852, 1.12)}</g>
  <image href="${data('img/contact.webp', 'image/webp')}" x="70" y="300" width="910" height="682.5"/>
  ${overzicht(482, 330, 1.08)}
</svg>`;

const b = await startBrowser();
const p = await b.pagina();
try {
  await p.scherm(1200, 1000, false);
  const maak = (breedte, hoogte) => p.js(`(async () => {
    const i = new Image(); i.src = 'data:image/svg+xml;base64,${Buffer.from(scene).toString('base64')}'; await i.decode();
    const c = document.createElement('canvas'); c.width = ${breedte}; c.height = ${hoogte};
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, ${breedte}, ${hoogte});
    return c.toDataURL('image/webp', .86).split(',')[1]; })()`);
  await p.ga('about:blank');
  await maak(10, 8);
  for (const [naam, w] of [['vve-hero', 1200], ['vve-hero-800', 800], ['vve-hero-600', 600]]) {
    writeFileSync(join(uit, `${naam}.webp`), Buffer.from(await maak(w, Math.round((w * 940) / 1200)), 'base64'));
  }
  // Deelafbeelding 1200 x 630
  await p.scherm(1200, 630, false);
  await p.js(`document.write(${JSON.stringify(`<!doctype html><meta charset=utf-8><style>
    @font-face{font-family:G;src:url(${data('fonts/eb-garamond-latin-700-normal.woff2', 'font/woff2')})}
    @font-face{font-family:G;font-style:italic;src:url(${data('fonts/eb-garamond-latin-700-italic.woff2', 'font/woff2')})}
    @font-face{font-family:Q;src:url(${data('fonts/quicksand-latin-500-normal.woff2', 'font/woff2')})}
    body{margin:0;width:1200px;height:630px;background:#fbefdc;position:relative;overflow:hidden;font:500 27px/1.5 Q;color:#5c574f}
    .t{position:absolute;left:64px;top:64px;width:560px}.t img{height:76px;display:block;margin:0 0 64px -2px}
    h1{font:700 84px/.98 G;letter-spacing:-.035em;color:#1a1a18;margin:0 0 26px}em{color:#a8661f}
    .s{position:absolute;right:14px;bottom:20px;width:610px}</style>
    <div class=t><img src="${data('img/logo.svg', 'image/svg+xml')}"><h1>Jullie VvE.<br><em>De cijfers<br>op orde.</em></h1>Administratie voor kleine VvE’s</div>
    <div class=s>${scene.replace('width="1200" height="940"', 'width="610"')}</div>`)}); document.close();`);
  await p.js('document.fonts.ready.then(() => new Promise(r => setTimeout(r, 300)))');
  const { data: og } = await p.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
  writeFileSync(join(uit, 'vve-og.jpg'), Buffer.from(og, 'base64'));
  console.log('Beelden gemaakt in src/img');
} finally { await b.stop(); }
