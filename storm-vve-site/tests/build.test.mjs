import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TARIEF, inEuro } from './tarief.mjs';
import { bouw } from '../tools/build.mjs';

const tijdelijk = () => mkdtempSync(join(tmpdir(), 'vve-build-'));
const lees = (m, f = 'index.html') => readFileSync(join(m, f), 'utf8');

test('productiebuild is indexeerbaar en zelfstandig', () => {
  const m = bouw({ uit: tijdelijk() });
  const h = lees(m);
  assert.doesNotMatch(h, /noindex|\{\{/);
  assert.match(h, /<html lang="nl">/);
  assert.match(h, /rel="canonical" href="https:\/\/vve\.stormboekhouders\.nl\/"/);
  assert.equal((h.match(/<h1/g) ?? []).length, 1);
  assert.doesNotMatch(h, /\sstyle=|\son\w+="/, 'de beveiligingsheader staat geen inline stijl of script toe');
  assert.match(lees(m, 'robots.txt'), /Allow: \/\n\nSitemap: https:\/\/vve/);
  assert.match(lees(m, 'sitemap.xml'), /<loc>https:\/\/vve\.stormboekhouders\.nl\/<\/loc>/);
  JSON.parse(/ld\+json">(.*?)<\/script>/s.exec(h)[1]);
  const lokaal = [...h.matchAll(/(?:src|href)="((?:assets|favicon)[^"?#]*)/g), ...h.matchAll(/(assets\/img\/[\w-]+\.webp)/g)].map((x) => x[1]);
  assert.ok(lokaal.length > 20);
  for (const f of lokaal) assert.ok(existsSync(join(m, f)), f);
  for (const [, id] of h.matchAll(/href="#([\w-]+)"/g)) assert.match(h, new RegExp(`id="${id}"`), id);
  rmSync(m, { recursive: true });
});

test('voorbeelden staan volledig in de HTML', () => {
  const m = bouw({ uit: tijdelijk() });
  const h = lees(m).replaceAll('\u00a0', ' ');
  for (const t of ['blijft € 120 over', '€ 40 terug', '€ 10 terug', '€ 1.000 ineens', '€ 41,67', '€ 22.800', '€ 15.600', '€ 6.000', 'mijn € 175?', 'De rechten A en B zijn uitgesloten', '€ 1.200 per jaar ÷ 4 appartementen ÷ 12 maanden = € 25', '€ 25 verschil per maand']) assert.ok(h.includes(t), t);
  for (const id of ['voor-besturen', 'voor-eigenaren']) assert.equal((h.match(new RegExp(`id="${id}"`, 'g')) ?? []).length, 1);
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]);
  assert.equal(new Set(ids).size, ids.length, 'unieke id\'s');
  assert.equal((h.match(/fictieve gegevens/g) ?? []).length >= 7, true);
  assert.doesNotMatch(h, /localhost|<iframe|\buw\b/i);
  for (const [img] of h.matchAll(/<img[^>]*assets\/img\/\d[^>]*>/g)) for (const a of ['width="', 'height="', 'loading="lazy"', 'alt="']) assert.ok(img.includes(a) && !img.includes('alt=""'), img);
  rmSync(m, { recursive: true });
});

test('tarieven 2027 staan volledig in de HTML, oude prijzen nergens', () => {
  const m = bouw({ uit: tijdelijk() });
  const h = lees(m).replaceAll('\u00a0', ' ');
  for (const [n, ...bedragen] of TARIEF) assert.ok(h.includes(`<tr><th scope="row">${n}</th>${bedragen.map((b) => `<td>${inEuro(b)}</td>`).join('')}</tr>`), `rij ${n}`);
  for (const t of ['vanaf € 495', '€ 96,80', '€ 133,10', '€ 157,30', 'vanaf € 149', 'Vanaf € 49 per maand voor de hele VvE.', 'Tarieven 2027', 'VvE-administratie vanaf 2 woningen | Storm Boekhouders']) assert.ok(h.includes(t), t);
  for (const id of ['prijs', 'gezondheidscheck', 'contact', 'vragen', 'voorbeeld', 'voor-besturen', 'voor-eigenaren', 'team', 'slapende-vve', 'tarieven', 'diensten', 'vergadering', 'meerwerk', 'wie-doet-wat', 'overstappen', 'deel']) assert.equal(h.split(`id="${id}"`).length, 2, id);
  const alles = [h, ...['config', 'prijs', 'ui-prijs', 'afdruk', 'aanvraag'].map((f) => lees(m, `assets/js/${f}.js`))].join('\n').replaceAll('\u00a0', ' ').replaceAll('&nbsp;', ' ');
  assert.doesNotMatch(alles, /€ ?99(?!\d)|€ ?295|1\.188|1\.483|4 t\/m 8|\b(9900|29500|118800|148300)\b|basispakket/i);
  assert.doesNotMatch(alles, /€ 690/);
  const offer = JSON.parse(/ld\+json">(.*?)<\/script>/s.exec(h)[1])['@graph'][1].offers;
  const [maand, inrichting] = offer[0].priceSpecification;
  assert.deepEqual([maand.minPrice, maand.maxPrice, inrichting.price], ['49.00', '129.00', '195.00']);
  assert.deepEqual(offer.slice(1).map((o) => o.priceSpecification.price), ['80.00', '149.00', '195.00']);
  rmSync(m, { recursive: true });
});

test('vergadering: prijzen, voorwaarden en casus staan in de HTML, het oude aanbod nergens', () => {
  const m = bouw({ uit: tijdelijk() });
  const h = lees(m).replaceAll('\u00a0', ' ');
  for (const t of ['€ 0 extra', '<span class="v-prijs">€ 80</span>', '<span class="v-prijs">€ 149</span>', '<span class="v-prijs">€ 195</span>', 'afhankelijk van beschikbaarheid', 'één gebundelde correctieronde', 'is geen opdracht voor extra werk', '€ 298', '€ 1.300 per woning', '€ 7.800', 'Rob Storm', 'Vergaderbegeleiding', 'Wat kost VvE-administratie voor 3 appartementen?', 'Wie maakt de notulen van de VvE?', 'Hoe activeer ik een slapende VvE?']) assert.ok(h.includes(t), t);
  const kaal = h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  // Elke € 195 hoort bij de inrichting, een bezoek op locatie of een jaarbedrag.
  for (const x of kaal.matchAll(/€ 195(?!\d)/g)) assert.match(kaal.slice(Math.max(0, x.index - 240), x.index + 160), /inrichting|locatie/i);
  assert.doesNotMatch(kaal, /(online begeleiding|ALV)[^.€]{0,40}€ 195(?! op locatie)/i);
  assert.match(kaal, /eenmalige? inrichting € 195|inrichting kost eenmalig € 195/i);
  assert.doesNotMatch(kaal, /24\/7|goedkoopste|alles geregeld|MJOP[^.]{0,40}2029 verplicht|weeklimiet/i);
  assert.doesNotMatch(h, /chatgpt|Voorbeeld\.html|rekenproeven|origineel\//i);
  assert.ok(!existsSync(join(m, 'rekenproeven.json')));
  rmSync(m, { recursive: true });
});

test('proefbuild blijft buiten de index', () => {
  const m = bouw({ proef: true, uit: tijdelijk() });
  assert.match(lees(m), /name="robots" content="noindex, nofollow"/);
  // Niet blokkeren: een zoekmachine moet de noindex-regel kunnen lezen.
  assert.doesNotMatch(lees(m, 'robots.txt'), /Disallow|Sitemap/);
  assert.ok(!existsSync(join(m, 'sitemap.xml')));
  rmSync(m, { recursive: true });
});

test('rekentool voor onderhoud is uit te schakelen', () => {
  const m = bouw({ onderhoud: false, uit: tijdelijk() });
  assert.doesNotMatch(lees(m), /reserve-tool|onderhoudsreserve/);
  rmSync(m, { recursive: true });
});
