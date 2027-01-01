// Maakt kleinere varianten en mobiele uitsneden van de demoschermen in src/img.
// Alleen nodig als een scherm verandert: npm run schermen
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startBrowser } from './browser.mjs';

const img = join(dirname(fileURLToPath(import.meta.url)), '../src/img');
// bron, uitvoer, breedte, [x, y, breedte, hoogte] van de uitsnede
const WERK = [
  ...['02-bestuur', '03-eigenaar', '04-dakrenovatie', '05-jaarrekening'].flatMap((n) => [[n, `${n}-760`, 760], [n, `${n}-1280`, 1280]]),
  ...['13-jaarplanning-bestuur', '15-notulen-bestuur', '16-offerte-bestuur', '17-geen-meerwerk'].map((n) => [n, `${n}-760`, 760]),
  ['17-geen-meerwerk', '17-geen-meerwerk-uitsnede', 670, [28, 545, 670, 268]],
  ['10-eigenaar-mobiel', '10-eigenaar-mobiel-480', 480],
  ['11-bestuur-mobiel', '11-bestuur-mobiel-480', 480],
  ['12-liftverdeling-detail', '12-liftverdeling-detail-960', 960],
  ['03-eigenaar', '03-eigenaar-uitsnede', 740, [34, 612, 740, 390]],
  ['04-dakrenovatie', '04-dakrenovatie-uitsnede', 752, [1134, 336, 752, 1050]],
  ['05-jaarrekening', '05-jaarrekening-uitsnede', 1112, [34, 336, 1112, 912]],
];

const b = await startBrowser();
try {
  const p = await b.pagina();
  await p.ga('about:blank');
  for (const [bron, uit, w, vak] of WERK) {
    const data = await p.js(`(async () => {
      const i = new Image(); i.src = 'data:image/webp;base64,${readFileSync(join(img, `${bron}.webp`)).toString('base64')}'; await i.decode();
      const [x, y, bw, bh] = ${JSON.stringify(vak ?? null)} ?? [0, 0, i.naturalWidth, i.naturalHeight];
      const c = document.createElement('canvas'); c.width = ${w}; c.height = Math.round(${w} * bh / bw);
      const t = c.getContext('2d'); t.imageSmoothingQuality = 'high'; t.drawImage(i, x, y, bw, bh, 0, 0, c.width, c.height);
      return c.width + 'x' + c.height + '|' + c.toDataURL('image/webp', .86).split(',')[1]; })()`);
    const [maat, b64] = data.split('|');
    const buf = Buffer.from(b64, 'base64');
    writeFileSync(join(img, `${uit}.webp`), buf);
    console.log(uit, maat, `${Math.round(buf.length / 1024)} kB`);
  }
} finally { await b.stop(); }
