import test from 'node:test';
import assert from 'node:assert/strict';
import { euro, leesAantal, leesBedrag, deelAfgerond } from '../src/js/format.js';
import { BIJZONDER, leegPrijs, beoordeel, bereken, tekstUitkomst, tussenstand, wisselBijzonder, afwijkingen } from '../src/js/prijs.js';
import { CHECK, telCheck, tellingTekst, kop, tekstSamenvatting, herstartHulp, GEEN_BOEKJAAR } from '../src/js/check.js';
import { CONFIG } from '../src/js/config.js';
import { TARIEF } from './tarief.mjs';
import { leesInvoer, berekenReservering } from '../src/js/onderhoud.js';
import { basisTekst, deelbareRegels, wisselRegel, mailLink } from '../src/js/aanvraag.js';

import { readFileSync } from 'node:fs';
import { uitlegLink } from '../src/js/check.js';
import { begeleidingCent, perWoningTekst } from '../src/js/vergadering.js';

const nb = (s) => s.replaceAll('\u00a0', ' ');
const regulier = (extra = {}) => ({
  ...leegPrijs(), woningen: '6', gebouw: 'een', extra: 'nee', situatie: 'actief', facturen: 'standaard', bestuur: 'ja', rekeningen: 'ja', jaarrekening: 'ja', bijzonder: ['geen'], ...extra,
});

test('bedragen in Nederlandse notatie', () => {
  assert.equal(nb(euro(9900)), '€ 99');
  assert.equal(nb(euro(118800)), '€ 1.188');
  assert.equal(nb(euro(1980)), '€ 19,80');
  assert.equal(nb(euro(9900, true)), '€ 99,00');
  assert.equal(nb(euro(180000000)), '€ 1.800.000');
  assert.equal(deelAfgerond(5, 2), 3);
});

test('tarieven 2027: elke rij van de prijslijst', () => {
  assert.equal(TARIEF.length, 19);
  for (const [n, maand, jaar, eerste] of TARIEF) {
    const u = beoordeel(regulier({ woningen: String(n) }));
    assert.equal(u.status, 'standaard', n);
    assert.equal(u.tariefversie, 'vve-2027');
    assert.deepEqual([u.prijs.maand, u.prijs.jaar, u.prijs.eersteJaar, u.prijs.inrichting], [maand * 100, jaar * 100, eerste * 100, 19500], `${n} woningen`);
  }
  for (const n of [0, 1, 21, 2.5, -2, '6', null]) assert.equal(bereken(n), null, String(n));
  assert.equal(Object.keys(CONFIG.prijs.maandCent).length, 19);
});

test('gemiddelde per woning wordt alleen bij weergave afgerond', () => {
  const verwacht = { 2: '€ 24,50', 3: '€ 16,33', 6: '€ 11,50', 7: '€ 10,71', 8: '€ 9,88', 11: '€ 8,45', 20: '€ 6,45' };
  for (const [n, bedrag] of Object.entries(verwacht)) assert.equal(nb(euro(bereken(Number(n)).perWoning, true)), bedrag);
  assert.notEqual(3 * bereken(3).perWoning, bereken(3).maand);
  assert.equal(bereken(3).jaar, 58800);
});

test('standaardresultaat bij zes woningen, letterlijk', () => {
  const a = regulier();
  const t = nb(tekstUitkomst(a, beoordeel(a), '1 januari 2027'));
  assert.ok(t.includes('Voor jullie VvE rekenen we € 69 per maand, inclusief btw. De inrichting kost eenmalig € 195. Bij gelijke verdeling komt de maandprijs neer op € 11,50 per woning. De werkelijke verdeling volgt uit jullie splitsingsstukken.'));
  assert.ok(t.includes('Twaalf maanden administratie kosten € 828. Inclusief de eenmalige inrichting is dat € 1.023 in de eerste twaalf maanden.'));
  assert.doesNotMatch(t, /ALV|analyse|€ 149|€ 495/, 'geen voorgeselecteerde extra’s');
});

test('alle 247 rekenproeven uit het aangeleverde pakket', () => {
  const proef = JSON.parse(readFileSync(new URL('./rekenproeven.json', import.meta.url), 'utf8'));
  assert.equal(proef.gevallen.length, 247);
  assert.deepEqual({ ...CONFIG.prijs.vergaderCent }, proef.vergaderprijzen);
  for (const g of proef.gevallen) {
    for (const keuzes of [g.keuzes, [...g.keuzes, 'zelf'].slice(0, 2)]) {
      const a = regulier({ woningen: String(g.woningen), vergaderingen: keuzes });
      const u = beoordeel(a); const p = u.prijs;
      assert.deepEqual([p.maand, p.jaar, p.begeleiding, p.voorbeeldjaar, p.eersteJaar], [g.maand, g.basisjaar, g.begeleiding, g.voorbeeldjaar, g.eerstetwaalfmaanden], JSON.stringify(g));
      const t = tekstUitkomst(a, u, '');
      assert.ok(t.includes(euro(g.eerstetwaalfmaanden)) && (!g.begeleiding || t.includes(euro(g.voorbeeldjaar))));
      const regel = deelbareRegels(a, u).find((r) => r.id === 'vergadering');
      assert.equal(!!regel, g.begeleiding > 0);
      if (regel) assert.ok(regel.regel.includes(euro(g.voorbeeldjaar)) && regel.regel.includes(euro(g.eerstetwaalfmaanden)));
    }
  }
});

test('vergadering: illustratie per woning, grens en aanvraag', () => {
  assert.equal(nb(perWoningTekst(['online'], 3)), 'Deze vergadering kost samen € 149. Bij een gelijke verdeling is dat ongeveer € 49,67 per woning, één keer.');
  assert.equal(perWoningTekst(['zelf'], 3), '');
  assert.throws(() => begeleidingCent(['online', 'online', 'online']));
  assert.throws(() => begeleidingCent(['onbekend']));
  assert.equal(beoordeel(regulier({ woningen: '21', vergaderingen: ['online'] })).prijs, undefined);
  const t = nb(basisTekst('vergadering', 'online'));
  assert.match(t, /Rob beschikbaar[\s\S]*online begeleiding, € 149 per vergadering[\s\S]*Gewenste datum[\s\S]*Online of plaats/);
  assert.doesNotMatch(basisTekst('vergadering', 'zelf'), /€/);
});

test('check: uitleg bij open punten verandert de telling niet', () => {
  assert.equal(uitlegLink(6, 'ja'), null); assert.equal(uitlegLink(6, 'nee').href, '#bestuur-3'); assert.equal(uitlegLink(3, 'deels').href, '#vergadering'); assert.equal(uitlegLink(1, 'nee'), null);
});

test('ongeldige aantallen geven een gerichte fout en geen prijs', () => {
  for (const [r, melding] of [['', /Vul het aantal woningen in/], [' ', /Vul het aantal/], ['0', /Nul woningen/], ['-1', /negatief/], ['−1', /negatief/], ['2,5', /hele woningen/], ['4.5', /hele woningen/], ['1e2', /cijfers/], ['zes', /cijfers/], ['99999999999999999999', /cijfers/], ['+4', /cijfers/]]) {
    const u = beoordeel(regulier({ woningen: r }));
    assert.equal(u.status, 'onvolledig', r);
    assert.match(u.fouten.woningen, melding, r);
    assert.equal(u.prijs, undefined);
    assert.equal(tussenstand(regulier({ woningen: r })).status, 'leeg', r);
  }
  assert.equal(leesAantal('6'), 6);
});

test('bekende afwijkingen leiden tot maatwerk met reden en zonder prijs', () => {
  const gevallen = [
    [{ woningen: '1' }, /één woning/], [{ woningen: '21' }, /telt 21 woningen/], [{ extra: 'ja' }, /eigen appartementsrecht/],
    [{ facturen: 'meer' }, /meer dan 10/], [{ gebouw: 'meerdere' }, /meerdere gebouwen/], [{ gebouw: 'gemengd' }, /bedrijfsruimtes/],
    [{ gebouw: 'ondersplitsing' }, /ondersplitsing/], [{ bestuur: 'nee' }, /bestuur/], [{ rekeningen: 'nee' }, /spaarrekening/],
    [{ jaarrekening: 'nee' }, /jaarrekening/], [{ bijzonder: ['achterstand'] }, /achterstallige/], [{ bijzonder: ['geschil'] }, /geschil/],
    [{ bijzonder: ['verdeling'] }, /verdeeld/], [{ bijzonder: ['verbruik'] }, /verbruik/], [{ bijzonder: ['woonrechten'] }, /woonrechten/], [{ bijzonder: ['anders'] }, /andere/],
  ];
  for (const [extra, reden] of gevallen) {
    const u = beoordeel(regulier(extra));
    assert.equal(u.status, 'maatwerk');
    assert.equal(u.redenen.length, 1);
    assert.match(u.redenen[0], reden);
    assert.equal(u.prijs, undefined);
    assert.equal(u.vraagHerstart, extra.bestuur === 'nee');
    assert.equal(tussenstand(regulier(extra)).status, 'maatwerk');
  }
});

test('grensgevallen uit de opdracht', () => {
  const st = (extra) => beoordeel(regulier(extra));
  const gevallen = [
    [{ woningen: '2', extra: 'ja' }, 'maatwerk'], [{ woningen: '2', extra: 'nee' }, 'standaard', 4900], [{ woningen: '4', gebouw: 'gemengd' }, 'maatwerk'],
    [{ woningen: '6', bijzonder: ['uitzondering'] }, 'standaard', 6900], [{ woningen: '8', facturen: 'standaard' }, 'standaard', 7900], [{ woningen: '8', facturen: 'meer' }, 'maatwerk'],
    [{ woningen: '9', bijzonder: ['achterstand'] }, 'maatwerk'], [{ woningen: '10', bijzonder: ['verbruik'] }, 'maatwerk'],
    [{ woningen: '11' }, 'standaard', 9300], [{ woningen: '15' }, 'standaard', 10900], [{ woningen: '20' }, 'standaard', 12900], [{ woningen: '21' }, 'maatwerk'],
  ];
  for (const [extra, status, maand] of gevallen) {
    const u = st(extra);
    assert.equal(u.status, status, JSON.stringify(extra));
    assert.equal(u.prijs?.maand, maand, JSON.stringify(extra));
  }
  assert.equal(st({ woningen: '9', extra: 'ja', facturen: 'meer', bijzonder: ['achterstand', 'geschil'] }).redenen.length, 4, 'alle redenen');
});

test('nieuw, slapend en onbekend zijn drie verschillende routes', () => {
  const nieuw = beoordeel(regulier({ situatie: 'nieuw', rekeningen: 'nee', bestuur: 'nee', jaarrekening: 'nieuw' }));
  assert.equal(nieuw.status, 'nieuw');
  assert.deepEqual(nieuw.redenen, [], 'een nieuwe VvE heeft geen achterstand');
  assert.equal(beoordeel(regulier({ jaarrekening: 'nieuw' })).status, 'nieuw');
  assert.equal(beoordeel(regulier({ situatie: 'onbekend' })).status, 'controleren');
  const a = regulier({ situatie: 'inactief', bestuur: 'nee', jaarrekening: 'nee', bijzonder: ['achterstand'] });
  const stil = beoordeel(a);
  assert.deepEqual([stil.status, stil.vanaf, stil.prijs], ['herstart', 49500, undefined]);
  assert.match(stil.redenen.join(), /achterstallige/);
  const t = nb(tekstUitkomst(a, stil, 'vandaag'));
  assert.match(t, /Vanaf € 495/);
  assert.doesNotMatch(t, /€ 690|€ 195|€ 69\b/, 'inrichting en activering worden niet opgeteld');
  for (const x of [{ gebouw: 'onbekend' }, { extra: 'onbekend' }, { woningenOnbekend: true }, { woningen: '1' }]) {
    const u = beoordeel(regulier({ situatie: 'inactief', ...x }));
    assert.deepEqual([u.status, u.eerstBeoordelen, u.vanaf], ['herstart', true, undefined]);
    assert.doesNotMatch(tekstUitkomst(regulier(), u, ''), /€/);
  }
  assert.equal(beoordeel(regulier({ bestuur: 'nee' })).status, 'maatwerk', 'alleen geen bestuur is niet slapend');
});

test('tussenstand: richtprijs zodra het aantal bekend is', () => {
  assert.equal(tussenstand(leegPrijs()).status, 'leeg');
  const u = tussenstand({ ...leegPrijs(), woningen: '6' });
  assert.deepEqual([u.status, u.prijs.maand], ['richtprijs', 6900]);
  assert.equal(tussenstand({ ...leegPrijs(), woningen: '6', gebouw: 'onbekend' }).status, 'controleren');
  assert.equal(tussenstand({ ...leegPrijs(), woningen: '6', situatie: 'inactief' }).prijs, undefined);
});

test('alleen onbekend geeft controleren met tip', () => {
  for (const extra of [
    { woningenOnbekend: true, woningen: '' }, { gebouw: 'onbekend' }, { extra: 'onbekend' }, { situatie: 'onbekend' }, { facturen: 'onbekend' }, { bestuur: 'onbekend' },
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
  const u = beoordeel(regulier({ woningen: '21', facturen: 'onbekend' }));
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
  for (const k of Object.keys(BIJZONDER).filter((x) => !BIJZONDER[x].exclusief)) for (const e of ['geen', 'onbekend']) assert.deepEqual(wisselBijzonder([e], k, true), [k]);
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
test('check: hulp bij herstart staat los van de telling', () => {
  const nee = alle('nee');
  assert.equal(herstartHulp(nee).soort, 'verwijzing');
  assert.equal(herstartHulp(alle('onbekend')), null);
  for (const i of [0, 5]) { const a = alle('ja'); a[i] = 'nee'; assert.equal(herstartHulp(a), null, 'één nee bewijst niets'); }
  assert.equal(herstartHulp(alle('ja'), true).soort, 'advies');
  assert.match(tekstSamenvatting(nee, 'vandaag'), /LIGT JULLIE VVE STIL/);
  assert.match(tekstSamenvatting(alle('ja'), 'vandaag', true), /8 op orde[\s\S]*ZO BEGIN JE OPNIEUW/);
  assert.doesNotMatch(tekstSamenvatting(alle('ja'), 'vandaag'), /STIL/);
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
  const regels = deelbareRegels(a, beoordeel(a));
  assert.deepEqual(regels.map((r) => r.id), ['woningen', 'facturen', 'dienst']);
  assert.doesNotMatch(JSON.stringify(regels), /geschil|rekening|sluit/i);
  for (const x of ['standaard', 'herstart', 'nieuw', 'maatwerk']) assert.doesNotMatch(basisTekst(x), /\d/);
  assert.equal(nb(deelbareRegels(regulier(), beoordeel(regulier())).at(-1).regel), 'Prijsindicatie 2027: € 69 per maand en € 195 eenmalig, inclusief btw');
  let t = basisTekst('maatwerk').replace('Hallo,', 'Dag Storm,');
  const begin = t;
  for (const r of regels) t = wisselRegel(t, r.regel, true);
  assert.match(t, /^Dag Storm,/);
  assert.match(t, /woningen: 6\nInkoopfacturen per maand: 0 t\/m 10\nGewenste/);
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
  assert.deepEqual([VB.tekortEerder, VB.ineensEerder, VB.ineensVerschil, VB.extraDiensten], [780000, 130000, 30000, 29800]);
  // De schermen tonen deze prijs. Faalt dit na een tariefwijziging, maak dan eerst nieuwe beelden 14, 16, 17 en 19.
  assert.equal(VB.online, CONFIG.prijs.vergaderCent.online);
  assert.deepEqual([VB.terugAB, VB.terugCF, 2 * VB.terugAB + 4 * VB.terugCF], [4000, 1000, VB.lager - VB.liftMeer]);
});
