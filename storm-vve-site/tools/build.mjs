// Bouwt de losse webroot voor vve.stormboekhouders.nl.
//   node tools/build.mjs          -> dist/    productie, indexeerbaar
//   node tools/build.mjs --proef  -> .proef/  proefversie met noindex
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../src/js/config.js';
import { CHECK } from '../src/js/check.js';
import { INBEGREPEN } from '../src/js/prijs.js';
import { esc, euro } from '../src/js/format.js';
import { VB, bijdrage } from '../src/js/voorbeeld.js';
import { carrousel, samenvattingAC } from '../src/carrousels.mjs';

export const CSP = "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'";

const map = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(map, 'src');
const merk = join(map, '../assets'); // merkbestanden van de hoofdsite, alleen lezen

const MERKBESTANDEN = [
  'fonts/eb-garamond-latin-700-normal.woff2', 'fonts/eb-garamond-latin-700-italic.woff2', 'fonts/quicksand-latin-500-normal.woff2',
  'icons/favicon-32.png', 'icons/apple-touch-icon.png', 'img/logo.svg',
  'img/gesprek.webp', 'img/gesprek-320.webp', 'img/werk-verwerken.webp', 'img/werk-verwerken-320.webp', 'img/werk-overzicht.webp', 'img/werk-overzicht-320.webp',
  'img/werk-vooruitkijken.webp', 'img/werk-vooruitkijken-320.webp', 'img/opstart-afspraken.webp',
];

export function bouw({ proef = false, onderhoud = CONFIG.onderhoud.actief, uit = join(map, proef ? '.proef' : 'dist') } = {}) {
  const { prijs: p, contact, bedrijf, site } = CONFIG;

  const hash = createHash('sha256');
  for (const d of ['js', 'css', 'img']) for (const f of readdirSync(join(src, d)).sort()) hash.update(readFileSync(join(src, d, f)));
  const versie = hash.digest('hex').slice(0, 10);

  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AccountingService', '@id': `${site.hoofdsite}#bedrijf`, name: bedrijf.naam, legalName: bedrijf.juridisch, url: site.hoofdsite,
        logo: `${site.hoofdsite}assets/img/logo.svg`, image: `${site.hoofdsite}assets/img/og-image.jpg`, email: contact.email, vatID: bedrijf.btw,
        identifier: { '@type': 'PropertyValue', propertyID: 'KvK', value: bedrijf.kvk },
        address: { '@type': 'PostalAddress', streetAddress: bedrijf.straat, addressLocality: bedrijf.plaats, addressCountry: 'NL' },
      },
      {
        '@type': 'Service', '@id': `${site.url}#dienst`, name: 'VvE-administratie voor kleine VvE’s', serviceType: 'Financiële administratie voor verenigingen van eigenaars',
        url: site.url, provider: { '@id': `${site.hoofdsite}#bedrijf` },
        areaServed: ['Rotterdam', 'Capelle aan den IJssel'].map((name) => ({ '@type': 'City', name })),
        audience: { '@type': 'Audience', audienceType: `Besturen van VvE’s met ${p.minRechten} t/m ${p.maxRechten} appartementsrechten` },
        offers: {
          '@type': 'Offer', url: `${site.url}#prijs`,
          priceSpecification: [
            { '@type': 'UnitPriceSpecification', name: 'Maandprijs voor de hele VvE', price: (p.maandCent / 100).toFixed(2), priceCurrency: 'EUR', unitCode: 'MON', valueAddedTaxIncluded: true },
            { '@type': 'PriceSpecification', name: 'Eenmalige inrichting', price: (p.inrichtingCent / 100).toFixed(2), priceCurrency: 'EUR', valueAddedTaxIncluded: true },
          ],
        },
      },
      { '@type': 'WebPage', '@id': site.url, url: site.url, name: 'VvE-administratie voor kleine VvE’s', inLanguage: 'nl', about: { '@id': `${site.url}#dienst` } },
    ],
  };

  const w = {
    url: site.url, hoofdsite: site.hoofdsite, versie, jaar: new Date().getFullYear(), csp: CSP,
    robots: proef ? '<meta name="robots" content="noindex, nofollow">\n' : '',
    maand: euro(p.maandCent), inrichting: euro(p.inrichtingCent), eerstejaar: euro(12 * p.maandCent + p.inrichtingCent),
    min: p.minRechten, max: p.maxRechten, facturen: p.maxFacturen, fictief: euro(15000),
    email: contact.email, agenda: esc(contact.agenda), juridisch: bedrijf.juridisch, kvk: bedrijf.kvk, btw: bedrijf.btw, straat: bedrijf.straat, plaats: bedrijf.plaats,
    referentie: CONFIG.onderhoud.referentieTekst, bron: CONFIG.onderhoud.bron, controledatum: CONFIG.onderhoud.gecontroleerdOp,
    inbegrepen: INBEGREPEN.map((i) => `<li>${esc(i)}</li>`).join(''),
    checklijst: CHECK.map((q) => `<li>${esc(q.vraag)}<br><span class="klein">${esc(q.nee)}</span></li>`).join(''),
    carrouselBestuur: carrousel('bestuur'), carrouselEigenaar: carrousel('eigenaar'), samenvattingAC,
    vbBijdrage: euro(bijdrage('C').totaal), vbVerwacht: euro(VB.verwacht), vbDak: euro(VB.dakkosten), vbTekort: euro(VB.tekort),
    jsonld: JSON.stringify(jsonld).replaceAll('<', '\\u003c'),
  };
  const vul = (naam) => readFileSync(join(src, naam), 'utf8')
    .replace(/\{\{#onderhoud\}\}\n?([\s\S]*?)\{\{\/onderhoud\}\}\n?/g, onderhoud ? '$1' : '')
    .replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in w)) throw new Error(`Onbekende waarde {{${k}}} in ${naam}`); return w[k]; });

  rmSync(uit, { recursive: true, force: true });
  for (const d of ['js', 'css', 'img', 'fonts', 'icons']) mkdirSync(join(uit, 'assets', d), { recursive: true });
  for (const f of MERKBESTANDEN) {
    if (!existsSync(join(merk, f))) throw new Error(`Merkbestand ontbreekt: assets/${f}`);
    cpSync(join(merk, f), join(uit, 'assets', f));
  }
  cpSync(join(merk, '../favicon.ico'), join(uit, 'favicon.ico'));
  for (const d of ['js', 'css', 'img']) cpSync(join(src, d), join(uit, 'assets', d), { recursive: true });
  // Versie in alle module-imports, zodat een nieuwe uitgave nooit oude en nieuwe scripts mengt.
  for (const f of readdirSync(join(uit, 'assets/js'))) {
    const pad = join(uit, 'assets/js', f);
    writeFileSync(pad, readFileSync(pad, 'utf8').replace(/(from '\.\/[\w-]+\.js)'/g, `$1?v=${versie}'`));
  }
  writeFileSync(join(uit, 'index.html'), vul('index.html'));
  writeFileSync(join(uit, '404.html'), vul('404.html'));
  writeFileSync(join(uit, '.htaccess'), vul('htaccess.txt'));
  // Proef: crawlen mag, anders kan een zoekmachine de noindex-regel niet lezen.
  writeFileSync(join(uit, 'robots.txt'), proef ? 'User-agent: *\nAllow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${site.url}sitemap.xml\n`);
  if (!proef) {
    writeFileSync(join(uit, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site.url}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`);
  }
  return uit;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`Gebouwd: ${bouw({ proef: process.argv.includes('--proef') })}`);
