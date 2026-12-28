import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PT, bestaat, controleerConsole, focusIn, nepPrint, open, optie, p, prijs, tekst, vakFoto } from './hulp.mjs';

test('prijs: 4 t/m 8 rechten', async () => {
  for (const [n, g] of [['4', '€ 24,75'], ['5', '€ 19,80'], ['6', '€ 16,50'], ['7', '€ 14,14'], ['8', '€ 12,38']]) {
    await open(); await prijs({ rechten: n });
    const t = await tekst(PT);
    assert.match(t, /Dit lijkt te passen bij ons basispakket/);
    for (const x of [g, '€ 99 per maand', '€ 295', '€ 1.188', '€ 1.483']) assert.ok(t.includes(x), `${n}: ${x}`);
    assert.ok(await focusIn(`${PT} [data-kop]`), 'focus op uitkomst');
  }
  await vakFoto('desktop-prijsuitkomst', '#prijs');
});

test('prijs: maatwerk met reden en zonder prijs', async () => {
  for (const [x, reden] of [[{ rechten: '3' }, /3 appartementsrechten/], [{ rechten: '9' }, /9 appartementsrechten/], [{ facturen: 'meer' }, /meer dan 10/], [{ gebouw: 'meerdere' }, /meerdere gebouwen/], [{ bijzonder: ['achterstand', 'geschil'] }, /achterstallige/]]) {
    await open(); await prijs(x);
    const t = await tekst('.calc');
    assert.match(t, /We maken graag een voorstel op maat/); assert.match(t, reden);
    assert.doesNotMatch(t, /€/);
    assert.match(await p.js("document.querySelector('[data-balk-prijs]').textContent"), /Op maat/);
  }
  await vakFoto('desktop-maatwerk', '.calc');
});

test('prijs: ongeldige invoer geeft een veldfout', async () => {
  await open();
  await p.klik(`${PT} [type=submit]`);
  assert.match(await tekst('#rechten-fout'), /Vul het aantal in/); assert.match(await tekst('#gebouw-fout'), /Kies/);
  assert.ok(await focusIn('#rechten'));
  await optie('gebouw', 'een');
  assert.equal(await tekst('#gebouw-fout'), '');
  for (const x of ['0', '-1', '4,5', '1e2']) {
    await p.typ('#rechten', x); await p.klik(`${PT} [type=submit]`);
    assert.match(await tekst('#rechten-fout'), /heel aantal/, x);
    assert.ok(await bestaat('#rechten[aria-invalid=true]'));
  }
  await vakFoto('desktop-veldfout', PT);
});

test('prijs: één onbekend antwoord en stepper', async () => {
  await open(); await prijs({ rechten: null });
  const t = await tekst(PT);
  assert.match(t, /Nog een paar dingen om te controleren/); assert.match(t, /splitsingsakte/); assert.doesNotMatch(await tekst('.calc'), /€/);
  await p.klik(`${PT} [data-opnieuw]`);
  assert.equal(await p.js("document.querySelector('#rechten').value"), '');
  for (let i = 0; i < 3; i++) await p.klik('[data-stap="1"]');
  await p.klik('[data-stap="-1"]');
  assert.equal(await p.js("document.querySelector('#rechten').value"), '2');
  assert.match(await tekst('#prijs-samenvatting'), /Voorstel op maat/);
});

test('prijs: antwoord wijzigen houdt alles gelijk', async () => {
  await open(); await prijs({ rechten: '6' }); await nepPrint();
  await p.klik(`${PT} .acties [data-aanvraag]`);
  await p.klik('#dlg-aanvraag [value=rechten]');
  assert.match(await p.js("document.querySelector('#aanvraag-tekst').value"), /rechten: 6/);
  await p.toets('Escape');
  await p.klik(`${PT} [data-print]`);
  assert.match(await p.js("document.querySelector('#afdruk').textContent"), /16,50/);
  await p.klik(`${PT} [data-focus=rechten]`);
  assert.ok(await focusIn('#rechten'));
  assert.equal(await p.js("document.querySelector('#afdruk').textContent"), '');
  await p.typ('#rechten', '9');
  assert.match(await tekst('#prijs-samenvatting'), /Voorstel op maat/);
  await p.klik(`${PT} [data-uitkomst]`);
  assert.match(await tekst(PT), /9 appartementsrechten/);
  await p.klik(`${PT} [data-print]`);
  assert.doesNotMatch(await p.js("document.querySelector('#afdruk').textContent"), /€/);
  await p.klik(`${PT} .acties [data-aanvraag]`);
  const concept = await p.js("document.querySelector('#aanvraag-tekst').value");
  assert.doesNotMatch(concept, /rechten: \d/, 'oud concept is weg, niets is vooraf aangevinkt');
  assert.match(await tekst('#dlg-aanvraag'), /rechten: 9/);
});

test('prijs: vorige bewaart keuzes en bijzonderheden zijn exclusief', async () => {
  await open(); await p.typ('#rechten', '5'); await optie('gebouw', 'een'); await p.klik(`${PT} [type=submit]`);
  await optie('facturen', 'standaard'); await p.klik(`${PT} [data-vorige]`);
  assert.equal(await p.js("document.querySelector('#rechten').value + document.querySelector('[name=gebouw]:checked').value"), '5een');
  await p.klik(`${PT} [type=submit]`);
  assert.ok(await bestaat('[name=facturen][value=standaard]:checked'));
  for (const n of ['bestuur', 'rekeningen', 'jaarrekening']) await optie(n, 'ja');
  await p.klik(`${PT} [type=submit]`);
  const gekozen = () => p.js("[...document.querySelectorAll('[name=bijzonder]:checked')].map(e => e.value).join()");
  await optie('bijzonder', 'achterstand'); await optie('bijzonder', 'geschil'); assert.equal(await gekozen(), 'achterstand,geschil');
  await optie('bijzonder', 'geen'); assert.equal(await gekozen(), 'geen');
  await optie('bijzonder', 'verdeling'); assert.equal(await gekozen(), 'verdeling');
});

controleerConsole();
