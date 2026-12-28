import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
