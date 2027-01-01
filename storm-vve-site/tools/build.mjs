// Bouwt de losse webroot voor vve.stormboekhouders.nl.
//   node tools/build.mjs          -> dist/    productie, indexeerbaar
//   node tools/build.mjs --proef  -> .proef/  proefversie met noindex
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../src/js/config.js';
import { CHECK } from '../src/js/check.js';
import { BEREIK, INBEGREPEN, VANAF, bereken } from '../src/js/prijs.js';
import { esc, euro } from '../src/js/format.js';
import { VB, bijdrage } from '../src/js/voorbeeld.js';
import { akteLink, carrousel, samenvattingAC } from '../src/carrousels.mjs';
import { vergaderSectie } from '../src/vergadering.mjs';
import { VERGADER, prijsTekst } from '../src/js/vergadering.js';

export const CSP = "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'";

const map = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(map, 'src');
const merk = join(map, '../assets'); // merkbestanden van de hoofdsite, alleen lezen

const MERKBESTANDEN = [
  'fonts/eb-garamond-latin-700-normal.woff2', 'fonts/eb-garamond-latin-700-italic.woff2', 'fonts/quicksand-latin-500-normal.woff2',
  'icons/favicon-32.png', 'icons/apple-touch-icon.png', 'img/logo.svg',
  'img/gesprek.webp', 'img/gesprek-320.webp', 'img/werk-verwerken.webp', 'img/werk-verwerken-320.webp', 'img/werk-overzicht.webp', 'img/werk-overzicht-320.webp',
  'img/werk-vooruitkijken.webp', 'img/werk-vooruitkijken-320.webp', 'img/opstart-afspraken.webp',
  // Portretten zoals ze al op stormboekhouders.nl/over-ons.html staan.
  'img/tm-menno-400.webp', 'img/tm-daniel-400.webp', 'img/tm-rob-400.webp', 'img/tm-terence-400.webp',
];

export function bouw({ proef = false, onderhoud = CONFIG.onderhoud.actief, uit = join(map, proef ? '.proef' : 'dist') } = {}) {
  const { prijs: p, contact, bedrijf, site } = CONFIG;

  const hash = createHash('sha256');
  for (const d of ['js', 'css', 'img']) for (const f of readdirSync(join(src, d)).sort()) hash.update(readFileSync(join(src, d, f)));
  const versie = hash.digest('hex').slice(0, 10);

  const vergaderHulp = Object.entries(VERGADER).filter(([, v]) => v.cent);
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
        audience: { '@type': 'Audience', audienceType: `Besturen van VvE’s met ${BEREIK} woningen` },
        offers: [{
          '@type': 'Offer', name: 'VvE-administratie', url: `${site.url}#prijs`,
          priceSpecification: [
            { '@type': 'UnitPriceSpecification', name: `Maandprijs voor de hele VvE, ${BEREIK} woningen, tarieven ${p.jaar}`, minPrice: (VANAF / 100).toFixed(2), maxPrice: (p.maandCent[p.maxWoningen] / 100).toFixed(2), priceCurrency: 'EUR', unitCode: 'MON', valueAddedTaxIncluded: true },
            { '@type': 'PriceSpecification', name: 'Eenmalige inrichting', price: (p.inrichtingCent / 100).toFixed(2), priceCurrency: 'EUR', valueAddedTaxIncluded: true },
          ],
        }, ...vergaderHulp.map(([, v]) => ({
          '@type': 'Offer', name: `${v.label} tijdens de ledenvergadering, per keer`, description: v.wat, url: `${site.url}#vergadering`,
          priceSpecification: { '@type': 'PriceSpecification', price: (v.cent / 100).toFixed(2), priceCurrency: 'EUR', valueAddedTaxIncluded: true },
        }))],
      },
      { '@type': 'WebPage', '@id': site.url, url: site.url, name: 'VvE-administratie voor kleine VvE’s', inLanguage: 'nl', about: { '@id': `${site.url}#dienst` } },
    ],
  };

  const aantallen = Array.from({ length: p.maxWoningen - p.minWoningen + 1 }, (_, i) => p.minWoningen + i);
  const tariefrijen = aantallen.map((n) => {
    const r = bereken(n);
    return `<tr><th scope="row">${n}</th><td>${euro(r.maand)}</td><td>${euro(r.jaar)}</td><td>${euro(r.eersteJaar)}</td></tr>`;
  }).join('\n');
  const uur = p.uurCent;
  const extraWerk = [
    ['Reguliere inrichting', euro(p.inrichtingCent), 'eenmalig per VvE', 'Voor een bestaande administratie die aansluit. We controleren de beginstanden, de gegevens en de kostenverdeling die jullie aanleveren.'],
    ['Slapende VvE activeren', `vanaf ${euro(p.activerenVanafCent)}`, 'per traject', 'Na een intake. De prijs hangt af van ontbrekende stukken en het werk dat nodig is. In het voorstel staat welke inrichting, welk herstelwerk en welke eventuele externe kosten zijn inbegrepen.'],
    ...vergaderHulp.map(([k, v]) => [`${v.label} bij de ALV`.replace('toe bij de ALV', 'toe tijdens de ALV'), prijsTekst(k), 'per vergadering', v.wat]),
    ['Aanvullende financiële analyse', `vanaf ${euro(p.analyseVanafCent)}`, 'per vraag', 'Vooraf een offerte voor de vraag en de uitwerking. Een gewone financiële vraag zit in het pakket.'],
    ['Herstel van achterstallige boekjaren', 'Op offerte', '', 'Dit begroten we altijd apart.'],
    ['Extra administratiewerk', euro(uur.administratie), 'per uur', ''],
    ['Financieel specialist', euro(uur.specialist), 'per uur', ''],
    ['Complex advies', euro(uur.advies), 'per uur', ''],
  ].map(([werk, prijs, eenheid, uitleg]) => `<div><dt>${werk}${uitleg ? `<span>${uitleg}</span>` : ''}</dt><dd><b>${prijs}</b>${eenheid ? `<span>${eenheid}</span>` : ''}</dd></div>`).join('\n');

  const w = {
    url: site.url, hoofdsite: site.hoofdsite, versie, jaar: new Date().getFullYear(), csp: CSP,
    robots: proef ? '<meta name="robots" content="noindex, nofollow">\n' : '',
    vanaf: euro(VANAF), inrichting: euro(p.inrichtingCent), activeren: euro(p.activerenVanafCent), vUitleg: prijsTekst('uitleg'), vOnline: prijsTekst('online'), vLocatie: prijsTekst('locatie'), vergadering: vergaderSectie, akteLink, tariefjaar: p.jaar,
    maand2: euro(bereken(2).maand), maand3: euro(bereken(3).maand), maand6: euro(bereken(6).maand), maand8: euro(bereken(8).maand), eerstejaar6: euro(bereken(6).eersteJaar), maandMax: euro(bereken(p.maxWoningen).maand),
    tariefrijen, extraWerk, min: p.minWoningen, max: p.maxWoningen, facturen: p.maxFacturen, fictief: euro(15000),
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
