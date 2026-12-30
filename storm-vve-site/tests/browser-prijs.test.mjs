import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TARIEF, inEuro } from './tarief.mjs';
import { PT, bestaat, controleerConsole, focusIn, nepPrint, open, optie, p, prijs, tekst, vakFoto } from './hulp.mjs';

const aside = () => tekst('#prijs-samenvatting');
const balk = () => p.js("document.querySelector('[data-balk-prijs]').textContent.replaceAll('\\u00a0', ' ')");
const uitslag = (n) => { const [, m, j, e] = TARIEF.find((r) => r[0] === n); return [`${inEuro(m)} per maand`, inEuro(j), inEuro(e), '€ 195']; };
const oud = /€ 99(?!\d)|€ 295|1\.188|1\.483/;

test('prijs: 2, 3, 6, 8, 11 en 20 woningen', async () => {
  for (const [n, g] of [[2, '€ 24,50'], [3, '€ 16,33'], [8, '€ 9,88'], [11, '€ 8,45'], [20, '€ 6,45'], [6, '€ 11,50']]) {
    await open(); await prijs({ woningen: String(n) });
    const t = await tekst(PT);
    assert.match(t, /Dit past bij ons standaardtarief/);
    for (const x of [g, ...uitslag(n)]) assert.ok(t.includes(x), `${n}: ${x}`);
    assert.match(await aside(), new RegExp(`Jullie prijs bij ${n} woningen`)); assert.ok((await aside()).includes(`${inEuro(TARIEF[n - 2][1])}/ maand`) || (await aside()).includes(inEuro(TARIEF[n - 2][1])));
    assert.equal(await balk(), `${inEuro(TARIEF[n - 2][1])} / maand`);
    assert.ok(await focusIn(`${PT} [data-kop]`), 'focus op uitkomst');
    assert.doesNotMatch(await tekst('.calc'), oud);
  }
  await vakFoto('desktop-prijsuitkomst', '.calc');
});

test('prijs: richtprijs direct na het aantal, daarna afhankelijk van de antwoorden', async () => {
  await open();
  assert.match(await aside(), /vanaf €\s49/i);
  await p.typ('#woningen', '6'); assert.match(await aside(), /Richtprijs bij 6 woningen/); assert.match(await aside(), /€ 69/);
  await vakFoto('desktop-richtprijs', '.calc');
  await optie('extra', 'onbekend'); assert.match(await aside(), /Nog te controleren/); assert.doesNotMatch(await aside(), /€/);
  await optie('extra', 'nee'); assert.match(await aside(), /€ 69/);
  await p.typ('#woningen', '21'); assert.doesNotMatch(await aside(), /€/);
});

test('prijs: route 2, aanpassen naar 6, 21, 3 en opnieuw', async () => {
  await open(); await prijs({ woningen: '2' }); await nepPrint();
  const pas = async (n) => { await p.klik(`${PT} [data-focus=woningen]`); assert.ok(await focusIn('#woningen')); await p.typ('#woningen', String(n)); await p.klik(`${PT} [data-uitkomst]`); };
  const klopt = async (n) => {
    const t = await tekst(PT);
    for (const x of uitslag(n)) assert.ok(t.includes(x), `${n}: ${x}`);
    const ander = [2, 6].filter((x) => x !== n && !(x === 2 && n === 3));
    for (const x of ander) for (const y of uitslag(x).slice(0, 3)) assert.ok(!t.includes(y), `oud bedrag ${y} bij ${n}`);
    const tekstversie = (await p.js("document.querySelector('#prijs-tekst').value")).replaceAll('\u00a0', ' ');
    for (const x of uitslag(n)) assert.ok(tekstversie.includes(x));
    await p.klik(`${PT} [data-print]`);
    const druk = (await p.js("document.querySelector('#afdruk').textContent")).replaceAll('\u00a0', ' ');
    for (const x of uitslag(n)) assert.ok(druk.includes(x), `afdruk ${n}: ${x}`);
  };
  await klopt(2); await pas(6); await klopt(6);
  await pas(21);
  assert.match(await tekst('.calc'), /telt 21 woningen/); assert.doesNotMatch(await tekst('.calc'), /€/); assert.equal(await balk(), 'Op maat');
  await pas(3); await klopt(3); assert.doesNotMatch(await tekst(PT), /21/);
  await p.klik(`${PT} [data-opnieuw]`);
  assert.match(await aside(), /vanaf/i); assert.equal(await p.js("document.querySelector('#woningen').value + document.querySelectorAll('.wizard :checked').length"), '0');
});

test('prijs: slapend, nieuw en onbekend', async () => {
  await open(); await prijs({ woningen: '2', situatie: 'inactief', bestuur: 'nee', jaarrekening: 'nee', bijzonder: ['achterstand'] });
  let t = await tekst('.calc');
  for (const x of ['Vanaf € 495', 'Bespreek het activeren', 'achterstallige boekjaren']) assert.ok(t.includes(x), x);
  assert.doesNotMatch(t, /€ 690|€ 195|€ 49(?!5)/);
  await vakFoto('desktop-herstart-uitkomst', '.calc');
  await p.klik(`${PT} .acties [data-aanvraag]`);
  assert.match(await tekst('#dlg-aanvraag h2'), /activeren/); assert.match(await p.js("document.querySelector('[data-mail]').href"), /subject=Onze%20VvE%20activeren/);
  await p.toets('Escape');
  await open(); await prijs({ situatie: 'nieuw', rekeningen: 'nee', jaarrekening: 'nieuw' });
  t = await tekst('.calc'); assert.match(t, /startgesprek/i); assert.doesNotMatch(t, /€|achterstallig|spaarrekening\./);
  await open(); await prijs({ situatie: 'onbekend' }); assert.match(await tekst(PT), /Nog een paar dingen/);
  await open(); await prijs({ bestuur: 'nee' });
  assert.match(await tekst(PT), /Ligt jullie VvE al langere tijd stil\?/); assert.doesNotMatch(await tekst('.calc'), /€/);
});

test('slapende VvE: aanvraag vanuit de sectie neemt geen antwoorden over', async () => {
  await open(); await p.typ('#woningen', '7'); await p.klik('#slapende-vve [data-open=herstart]');
  assert.match(await tekst('#dlg-aanvraag h2'), /activeren/); assert.doesNotMatch(await tekst('#dlg-aanvraag'), /woningen: 7/);
  await p.toets('Escape'); assert.ok(await focusIn('#slapende-vve'));
});

test('tarieventabel opent via de link in de opening', async () => {
  await open(); assert.equal(await p.js("document.querySelector('#tarieven').open"), false);
  await p.js("document.querySelector('.hero-prijs [href=\"#tarieven\"]').click()"); assert.equal(await p.js("document.querySelector('#tarieven').open"), true);
  await vakFoto('desktop-tarieven', '#tarieven');
});

test('prijs: maatwerk met reden en zonder prijs', async () => {
  for (const [x, reden] of [[{ woningen: '1' }, /één woning/], [{ woningen: '21' }, /21 woningen/], [{ extra: 'ja' }, /eigen appartementsrecht/], [{ facturen: 'meer' }, /meer dan 10/], [{ gebouw: 'meerdere' }, /meerdere gebouwen/], [{ bijzonder: ['achterstand', 'geschil'] }, /achterstallige/]]) {
    await open(); await prijs(x);
    const t = await tekst('.calc');
    assert.match(t, /We maken graag een voorstel op maat/); assert.match(t, reden);
    assert.doesNotMatch(t, /€/);
    assert.equal(await balk(), 'Op maat');
  }
  await vakFoto('desktop-maatwerk', '.calc');
});

test('prijs: ongeldige invoer geeft een veldfout', async () => {
  await open();
  await p.klik(`${PT} [type=submit]`);
  assert.match(await tekst('#woningen-fout'), /Vul het aantal woningen in/); assert.match(await tekst('#gebouw-fout'), /Kies/); assert.match(await tekst('#extra-fout'), /Kies/);
  assert.ok(await focusIn('#woningen'));
  await optie('gebouw', 'een');
  assert.equal(await tekst('#gebouw-fout'), '');
  for (const [x, m] of [['0', /Nul/], ['-1', /negatief/], ['2,5', /hele woningen/], ['1e2', /cijfers/]]) {
    await p.typ('#woningen', x); await p.klik(`${PT} [type=submit]`);
    assert.match(await tekst('#woningen-fout'), m, x);
    assert.ok(await bestaat('#woningen[aria-invalid=true]'));
  }
  await vakFoto('desktop-veldfout', PT);
});

test('prijs: één onbekend antwoord en stepper', async () => {
  await open(); await prijs({ woningen: null });
  const t = await tekst(PT);
  assert.match(t, /Nog een paar dingen om te controleren/); assert.match(t, /splitsingsakte/); assert.doesNotMatch(await tekst('.calc'), /€/);
  await p.klik(`${PT} [data-opnieuw]`);
  assert.equal(await p.js("document.querySelector('#woningen').value"), '');
  for (let i = 0; i < 3; i++) await p.klik('[data-stap="1"]');
  await p.klik('[data-stap="-1"]');
  assert.equal(await p.js("document.querySelector('#woningen').value"), '3');
  assert.match(await tekst('#prijs-samenvatting'), /€ 49/);
  await p.klik('[data-stap="-1"]'); await p.klik('[data-stap="-1"]');
  assert.match(await tekst('#prijs-samenvatting'), /Voorstel op maat/, 'één wordt niet stil twee');
});

test('prijs: antwoord wijzigen houdt alles gelijk', async () => {
  await open(); await prijs({ woningen: '6' }); await nepPrint();
  await p.klik(`${PT} .acties [data-aanvraag]`);
  await p.klik('#dlg-aanvraag [value=woningen]');
  assert.match(await p.js("document.querySelector('#aanvraag-tekst').value"), /woningen: 6/);
  await p.toets('Escape');
  await p.klik(`${PT} [data-print]`);
  assert.match(await p.js("document.querySelector('#afdruk').textContent"), /11,50/);
  await p.klik(`${PT} [data-focus=woningen]`);
  assert.ok(await focusIn('#woningen'));
  assert.equal(await p.js("document.querySelector('#afdruk').textContent"), '');
  await p.typ('#woningen', '22');
  assert.match(await tekst('#prijs-samenvatting'), /Voorstel op maat/);
  await p.klik(`${PT} [data-uitkomst]`);
  assert.match(await tekst(PT), /22 woningen/);
  await p.klik(`${PT} [data-print]`);
  assert.doesNotMatch(await p.js("document.querySelector('#afdruk').textContent"), /€/);
  await p.klik(`${PT} .acties [data-aanvraag]`);
  const concept = await p.js("document.querySelector('#aanvraag-tekst').value");
  assert.doesNotMatch(concept, /woningen: \d/, 'oud concept is weg, niets is vooraf aangevinkt');
  assert.match(await tekst('#dlg-aanvraag'), /woningen: 22/);
});

test('prijs: vorige bewaart keuzes en bijzonderheden zijn exclusief', async () => {
  await open(); await p.typ('#woningen', '5'); await optie('gebouw', 'een'); await optie('extra', 'nee'); await p.klik(`${PT} [type=submit]`);
  await optie('facturen', 'standaard'); await p.klik(`${PT} [data-vorige]`);
  assert.equal(await p.js("document.querySelector('#woningen').value + document.querySelector('[name=gebouw]:checked').value"), '5een');
  await p.klik(`${PT} [type=submit]`);
  assert.ok(await bestaat('[name=facturen][value=standaard]:checked'));
  await optie('situatie', 'actief');
  for (const n of ['bestuur', 'rekeningen', 'jaarrekening']) await optie(n, 'ja');
  await p.klik(`${PT} [type=submit]`);
  const gekozen = () => p.js("[...document.querySelectorAll('[name=bijzonder]:checked')].map(e => e.value).join()");
  await optie('bijzonder', 'achterstand'); await optie('bijzonder', 'geschil'); assert.equal(await gekozen(), 'achterstand,geschil');
  await optie('bijzonder', 'geen'); assert.equal(await gekozen(), 'geen');
  await optie('bijzonder', 'verdeling'); assert.equal(await gekozen(), 'verdeling');
});

controleerConsole();
