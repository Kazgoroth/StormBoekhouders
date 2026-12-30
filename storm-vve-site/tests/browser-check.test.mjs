import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CT, PT, bestaat, check, controleerConsole, focusIn, ja8, nepPrint, open, optie, p, prijs, stappen, tekst, telling, url, vakFoto } from './hulp.mjs';

test('check: alles ja, onbekend en nee', async () => {
  await open(); await check(ja8);
  assert.equal(await telling(), '8,0,0'); assert.equal(await stappen(), ''); assert.match(await tekst(CT), /geen keurmerk/);
  await p.klik(`${CT} [data-opnieuw]`); await check(Array(8).fill('onbekend'));
  assert.equal(await telling(), '0,0,8'); assert.match(await tekst(CT), /nog te weinig informatie om een beeld te geven/);
  await p.klik(`${CT} [data-opnieuw]`); await check(Array(8).fill('nee'));
  assert.equal(await telling(), '0,8,0'); assert.equal(await stappen(), '1,5,4');
  assert.equal(await p.js("document.querySelectorAll('.onderwerpen .actie').length"), 8);
});

test('check: hulp bij herstart zonder de score te veranderen', async () => {
  const hulp = () => p.js("document.querySelector('[data-hulp]')?.dataset.hulp ?? ''");
  const versie = () => p.js("document.querySelector('#check-tekst').value");
  await open(); await nepPrint(); await check(Array(8).fill('nee'));
  assert.equal(await hulp(), 'verwijzing'); assert.equal(await telling(), '0,8,0'); assert.match(await versie(), /LIGT JULLIE VVE STIL/);
  await vakFoto('desktop-check-herstart', CT);
  await p.klik(`${CT} [data-naar="0"]`); await optie('check', 'ja'); await p.klik(`${CT} [type=submit]`);
  assert.equal(await hulp(), '', 'advies verdwijnt na herstel'); assert.equal(await telling(), '1,7,0'); assert.doesNotMatch(await versie(), /STIL/);
  await p.klik(`${CT} [name=stil]`);
  assert.equal(await hulp(), 'advies'); assert.equal(await telling(), '1,7,0'); assert.match(await versie(), /ZO BEGIN JE OPNIEUW/);
  await p.klik(`${CT} [data-print]`); assert.match(await p.js("document.querySelector('#afdruk').textContent"), /Zo begin je opnieuw/);
  await p.ga(url); assert.equal(await p.js("document.querySelectorAll('.telling,[name=stil]:checked').length"), 0, 'weg na herladen');
  await p.klik(`${CT} [name=stil]`); await check(ja8); assert.equal(await hulp(), 'advies'); assert.equal(await telling(), '8,0,0');
});

test('check: volgorde, aanpassen, eerste boekjaar en foutmelding', async () => {
  await open(); await p.klik(`${CT} [data-start]`); await p.klik(`${CT} [type=submit]`);
  assert.match(await tekst('#check-fout'), /Kies een antwoord/);
  await optie('check', 'deels');
  assert.match(await tekst(CT), /Vraag 1 van 8/, 'geen automatische sprong');
  await p.klik(`${CT} [type=submit]`); assert.ok(await focusIn(CT));
  await p.klik(`${CT} [data-vorige]`); assert.ok(await bestaat('[name=check][value=deels]:checked'));
  await p.klik(`${CT} [type=submit]`);
  for (const a of ['ja', 'ja', 'ja', 'nee', 'ja', 'onbekend', 'ja']) { await optie('check', a); await p.klik(`${CT} [type=submit]`); }
  assert.equal(await telling(), '5,2,1'); assert.equal(await stappen(), '5,1,7');
  await vakFoto('desktop-check-resultaat', '#gezondheidscheck');
  await p.klik(`${CT} [data-naar="5"]`);
  assert.equal(await bestaat('.telling'), false, 'oud resultaat is weg');
  await optie('check', 'geenboekjaar'); await p.klik(`${CT} [type=submit]`);
  assert.equal(await telling(), '4,2,1'); assert.match(await tekst(CT), /telling over zeven vragen/); assert.match(await tekst(CT), /eerste boekjaar eindigt/);
});

test('onderhoud: methode, invoer en drie uitkomsten', async () => {
  await open(); await p.klik('#onderhoudsreserve > summary');
  for (const [m, t] of [['mjop', /geen extra minimum/], ['anders', /stukken/], ['onbekend', /notulen/]]) {
    await optie('methode', m); assert.match(await tekst('[data-uitleg]'), t); assert.equal(await p.js("document.querySelector('[data-rekenen]').hidden"), true);
  }
  await optie('methode', 'herbouw');
  await p.klik('#reserve-tool [type=submit]'); assert.match(await tekst('#herbouw-rfout'), /boven nul/);
  await p.typ('#r-herbouw', '1.800.000,00'); await p.typ('#r-inleg', '6.000'); await p.typ('#r-rechten', '8'); await p.klik('#reserve-tool [type=submit]');
  let t = await tekst('[data-uitkomst]');
  for (const x of ['€ 9.000', '€ 3.000', '€ 31,25']) assert.ok(t.includes(x), x);
  await vakFoto('desktop-onderhoud', '#onderhoudsreserve');
  await p.typ('#r-inleg', '9000'); assert.equal(await tekst('[data-uitkomst]'), '');
  await p.klik('#reserve-tool [type=submit]'); assert.match(await tekst('[data-uitkomst]'), /gelijk aan de referentie/);
  await p.typ('#r-inleg', '10000'); await p.klik('#reserve-tool [type=submit]'); t = await tekst('[data-uitkomst]');
  assert.match(t, /€ 1.000 per jaar meer/); assert.match(t, /geen advies om het bedrag te verlagen/);
});

test('tools blijven gescheiden, niets verlaat de pagina', async () => {
  await open(); p.verzoeken.length = 0;
  await check(['nee', ...ja8.slice(1)]); await prijs({ woningen: '7', rekeningen: 'nee' });
  await p.klik(`${PT} .acties [data-aanvraag]`);
  for (const v of ['woningen', 'facturen', 'dienst']) await p.klik(`#dlg-aanvraag [value=${v}]`);
  const mail = decodeURIComponent(await p.js("document.querySelector('[data-mail]').href"));
  assert.match(mail, /^mailto:hello@stormcorp\.nl/); assert.match(mail, /woningen: 7/);
  assert.doesNotMatch(mail, /spaarrekening|geschil|bevoegd|check/i);
  await p.toets('Escape');
  await p.klik(`${PT} [data-opnieuw]`); assert.equal(await telling(), '7,1,0', 'reset prijs laat check staan');
  await p.klik(`${CT} [data-bespreek]`);
  assert.match(await tekst('#dlg-kennismaking'), /niet meegestuurd/);
  assert.equal(await p.js("document.querySelector('#dlg-kennismaking .btn').href"), 'https://outlook.office.com/book/Kennismakingsgesprek@stormcorp.nl/?ismsaljsauthenabled');
  await p.toets('Escape');
  assert.deepEqual(p.verzoeken.filter((v) => !v.url.startsWith(url) && !v.url.startsWith('data:')).map((v) => v.url), []);
  assert.ok(p.verzoeken.every((v) => v.methode === 'GET' && !v.data));
  assert.equal(await p.js('document.cookie + localStorage.length + sessionStorage.length + location.search'), '00');
});

controleerConsole();
