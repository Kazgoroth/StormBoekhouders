import test from 'node:test';
import assert from 'node:assert/strict';
import { euro, leesAantal, leesBedrag, deelAfgerond } from '../src/js/format.js';
import { leegPrijs, beoordeel, bereken, wisselBijzonder, afwijkingen } from '../src/js/prijs.js';
import { CHECK, telCheck, tellingTekst, kop, tekstSamenvatting, GEEN_BOEKJAAR } from '../src/js/check.js';
import { leesInvoer, berekenReservering } from '../src/js/onderhoud.js';
import { BASISTEKST, deelbareRegels, wisselRegel, mailLink } from '../src/js/aanvraag.js';

const nb = (s) => s.replaceAll('\u00a0', ' ');
const regulier = (extra = {}) => ({
  ...leegPrijs(), rechten: '6', gebouw: 'een', facturen: 'standaard', bestuur: 'ja', rekeningen: 'ja', jaarrekening: 'ja', bijzonder: ['geen'], ...extra,
});

test('bedragen in Nederlandse notatie', () => {
  assert.equal(nb(euro(9900)), '€ 99');
  assert.equal(nb(euro(118800)), '€ 1.188');
  assert.equal(nb(euro(1980)), '€ 19,80');
  assert.equal(nb(euro(9900, true)), '€ 99,00');
  assert.equal(nb(euro(180000000)), '€ 1.800.000');
  assert.equal(deelAfgerond(5, 2), 3);
});

test('gemiddelden en jaartotalen voor 4 t/m 8 rechten', () => {
  const verwacht = { 4: '€ 24,75', 5: '€ 19,80', 6: '€ 16,50', 7: '€ 14,14', 8: '€ 12,38' };
  for (const [n, bedrag] of Object.entries(verwacht)) {
    const u = beoordeel(regulier({ rechten: n }));
    assert.equal(u.status, 'standaard');
    assert.equal(nb(euro(u.prijs.perRecht, true)), bedrag);
    assert.equal(nb(euro(u.prijs.maand)), '€ 99');
    assert.equal(nb(euro(u.prijs.inrichting)), '€ 295');
    assert.equal(nb(euro(u.prijs.jaar)), '€ 1.188');
    assert.equal(nb(euro(u.prijs.eersteJaar)), '€ 1.483');
  }
  assert.equal(bereken(7).jaar, 12 * 9900, 'jaartotaal komt uit het VvE-totaal, niet uit het afgeronde gemiddelde');
});

test('ongeldige aantallen geven een fout en geen prijs', () => {
  for (const r of ['', ' ', '0', '-1', '−1', '4,5', '4.5', '1e2', 'zes', '99999999999999999999', '+4']) {
    const u = beoordeel(regulier({ rechten: r }));
    assert.equal(u.status, 'onvolledig', r);
    assert.ok(u.fouten.rechten, r);
    assert.equal(u.prijs, undefined);
  }
  assert.equal(leesAantal('6'), 6);
});

test('bekende afwijkingen leiden tot maatwerk met reden en zonder prijs', () => {
  const gevallen = [
    [{ rechten: '3' }, /3 appartementsrechten/], [{ rechten: '9' }, /9 appartementsrechten/], [{ rechten: '1' }, /1 appartementsrecht\./],
    [{ facturen: 'meer' }, /meer dan 10/], [{ gebouw: 'meerdere' }, /meerdere gebouwen/], [{ gebouw: 'gemengd' }, /bedrijfsruimtes/],
    [{ gebouw: 'ondersplitsing' }, /ondersplitsing/], [{ bestuur: 'nee' }, /bestuur/], [{ rekeningen: 'nee' }, /spaarrekening/],
    [{ jaarrekening: 'nee' }, /jaarrekening/], [{ bijzonder: ['achterstand'] }, /achterstallige/], [{ bijzonder: ['geschil'] }, /geschil/],
    [{ bijzonder: ['verdeling'] }, /verdeeld/], [{ bijzonder: ['anders'] }, /andere/],
  ];
  for (const [extra, reden] of gevallen) {
    const u = beoordeel(regulier(extra));
    assert.equal(u.status, 'maatwerk');
    assert.equal(u.redenen.length, 1);
    assert.match(u.redenen[0], reden);
    assert.equal(u.prijs, undefined);
  }
});

test('alleen onbekend geeft controleren met tip', () => {
  for (const extra of [
    { rechtenOnbekend: true, rechten: '' }, { gebouw: 'onbekend' }, { facturen: 'onbekend' }, { bestuur: 'onbekend' },
    { rekeningen: 'onbekend' }, { jaarrekening: 'onbekend' }, { bijzonder: ['onbekend'] },
  ]) {
    const u = beoordeel(regulier(extra));
    assert.equal(u.status, 'controleren');
    assert.equal(u.open.length, 1);
    assert.ok(u.open[0].wat && u.open[0].waar);
    assert.equal(u.prijs, undefined);
  }
});

test('afwijking gaat voor onbekend en open vragen blijven zichtbaar', () => {
  const u = beoordeel(regulier({ rechten: '9', facturen: 'onbekend' }));
  assert.equal(u.status, 'maatwerk');
  assert.equal(u.open.length, 1);
});

test('een overgeslagen vraag is geen "Weet ik niet"', () => {
  assert.equal(beoordeel(leegPrijs()).status, 'onvolledig');
  assert.equal(beoordeel(regulier({ bestuur: null })).stap, 2);
  assert.equal(beoordeel(regulier({ bijzonder: [] })).stap, 3);
  assert.deepEqual(afwijkingen(leegPrijs()), []);
});

test('exclusieve bijzonderheden', () => {
  assert.deepEqual(wisselBijzonder(['achterstand', 'geschil'], 'geen', true), ['geen']);
  assert.deepEqual(wisselBijzonder(['geen'], 'geschil', true), ['geschil']);
  assert.deepEqual(wisselBijzonder(['onbekend'], 'geen', true), ['geen']);
  assert.deepEqual(wisselBijzonder(['geschil', 'verdeling'], 'geschil', false), ['verdeling']);
});

const alle = (v) => CHECK.map(() => v);

test('check: alles ja', () => {
  const t = telCheck(alle('ja'));
  assert.equal(tellingTekst(t), '8 op orde · 0 aandachtspunten · 0 nog uitzoeken');
  assert.deepEqual(t.stappen, []);
});
test('check: alles onbekend', () => {
  const t = telCheck(alle('onbekend'));
  assert.equal(t.uitzoeken, 8);
  assert.equal(kop(t), 'Er is nog te weinig informatie om een beeld te geven');
  assert.deepEqual(t.stappen, [1, 5, 4]);
});
test('check: 1 deels, 5 nee, 7 onbekend', () => {
  const a = alle('ja'); a[0] = 'deels'; a[4] = 'nee'; a[6] = 'onbekend';
  const t = telCheck(a);
  assert.equal(tellingTekst(t), '5 op orde · 2 aandachtspunten · 1 nog uitzoeken');
  assert.deepEqual(t.stappen, [5, 1, 7]);
});
test('check: eerste boekjaar', () => {
  const a = alle('ja'); a[5] = GEEN_BOEKJAAR;
  const t = telCheck(a);
  assert.equal(t.beoordeeld, 7);
  assert.equal(t.orde, 7);
  assert.ok(t.zonderBoekjaar && t.allesOpOrde);
  assert.match(tekstSamenvatting(a, '1 januari 2027'), /eerste boekjaar eindigt/);
});
test('check: alles nee', () => {
  const t = telCheck(alle('nee'));
  assert.equal(t.aandacht, 8);
  assert.deepEqual(t.stappen, [1, 5, 4]);
});
test('check: volgorde nee, deels, onbekend buiten vraag 1 en 5', () => {
  const a = alle('ja'); a[3] = 'onbekend'; a[7] = 'deels'; a[5] = 'nee';
  assert.deepEqual(telCheck(a).stappen, [6, 8, 4]);
});
test('check: onvolledig geeft geen telling', () => assert.equal(telCheck([...alle('ja').slice(1), null]), null));

test('alle combinaties: telling klopt, stappen uniek en nooit een positief antwoord', () => {
  const k = ['ja', 'deels', 'nee', 'onbekend'];
  for (let i = 0; i < 4 ** 8; i++) {
    const a = CHECK.map((_, j) => k[Math.floor(i / 4 ** j) % 4]);
    const t = telCheck(a);
    assert.equal(t.orde + t.aandacht + t.uitzoeken, 8);
    assert.equal(new Set(t.stappen).size, t.stappen.length);
    assert.equal(t.stappen.length, Math.min(3, 8 - t.orde));
    assert.ok(t.stappen.every((nr) => a[nr - 1] !== 'ja'));
  }
});

test('onderhoud: bedragen lezen', () => {
  assert.equal(leesBedrag('1.800.000,00'), 180000000);
  assert.equal(leesBedrag('1800000'), 180000000);
  assert.equal(leesBedrag('€ 6.000,5'), 600050);
  assert.equal(leesBedrag('0'), 0);
  for (const f of ['-1', '1,800,000', '1.80', '12.5000', 'abc', '', '1e6', '6000,123', '99999999999999']) assert.equal(leesBedrag(f), null, f);
});
test('onderhoud: lager, gelijk en hoger dan de referentie', () => {
  const lees = (inleg, rechten = '8') => berekenReservering(leesInvoer({ herbouw: '1.800.000', inleg, rechten }).waarden);
  assert.deepEqual(lees('6.000'), { referentie: 900000, stand: 'lager', verschil: 300000, perRechtPerMaand: 3125 });
  assert.deepEqual(lees('9000'), { referentie: 900000, stand: 'gelijk', verschil: 0, perRechtPerMaand: null });
  assert.deepEqual(lees('10.500'), { referentie: 900000, stand: 'hoger', verschil: 150000, perRechtPerMaand: null });
  assert.equal(lees('6.000', '').perRechtPerMaand, null);
  assert.ok(leesInvoer({ herbouw: '0', inleg: '-5', rechten: '2,5' }).fouten.herbouw);
  assert.deepEqual(Object.keys(leesInvoer({ herbouw: '0', inleg: '-5', rechten: '2,5' }).fouten), ['herbouw', 'inleg', 'rechten']);
});

test('aanvraag: deelt niets gevoeligs en respecteert eigen tekst', () => {
  const a = regulier({ bijzonder: ['geschil'], rekeningen: 'nee', jaarrekening: 'nee' });
  const regels = deelbareRegels(a, 'maatwerk');
  assert.deepEqual(regels.map((r) => r.id), ['rechten', 'facturen', 'dienst']);
  assert.doesNotMatch(JSON.stringify(regels), /geschil|rekening|sluit/i);
  assert.doesNotMatch(BASISTEKST, /\d/);
  let t = BASISTEKST.replace('Hallo,', 'Dag Storm,');
  const begin = t;
  for (const r of regels) t = wisselRegel(t, r.regel, true);
  assert.match(t, /^Dag Storm,/);
  assert.match(t, /rechten: 6\nInkoopfacturen per maand: 0 t\/m 10\nGewenste/);
  for (const r of regels) t = wisselRegel(t, r.regel, false);
  assert.equal(t, begin);
  assert.match(mailLink('A & B', 'één\ntwee'), /subject=A%20%26%20B&body=%C3%A9%C3%A9n%0D%0Atwee$/);
});

test('voorbeeldvereniging: bijdragen en verschillen kloppen onderling', async () => {
  const { VB, bijdrage } = await import('../src/js/voorbeeld.js');
  assert.deepEqual([bijdrage('A').totaal, bijdrage('C').totaal, VB.verschil], [15000, 17500, 2500]);
  assert.equal(VB.appartementen.reduce((s, a) => s + bijdrage(a).regels[1].cent, 0) * 12, VB.lift.jaarCent);
  assert.equal(VB.appartementen.reduce((s, a) => s + bijdrage(a).totaal, 0) * 12, 1200000);
  assert.deepEqual([VB.over, VB.inleg, VB.verwacht, VB.tekort, VB.ineens, VB.extraMaand], [12000, 30000, 2280000, 600000, 100000, 4167]);
  assert.deepEqual([VB.terugAB, VB.terugCF, 2 * VB.terugAB + 4 * VB.terugCF], [4000, 1000, VB.lager - VB.liftMeer]);
});
