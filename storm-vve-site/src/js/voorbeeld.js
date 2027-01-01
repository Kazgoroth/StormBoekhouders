// Fictieve cijfers van voorbeeldvereniging De Rivierkade. Eén bron voor de carrousels, de FAQ en de vergelijking A/C.
// Dit zijn bedragen van de voorbeeld-VvE, geen tarieven van Storm. Alles in hele centen.

const lift = { jaarCent: 120000, deelnemers: ['C', 'D', 'E', 'F'] };
const algemeenCent = 10000;
const dakCent = 5000;
const appartementen = ['A', 'B', 'C', 'D', 'E', 'F'];

export const LIFT_MAAND = lift.jaarCent / lift.deelnemers.length / 12;

/** Maandbijdrage van een appartement, met het totaal berekend uit de regels. */
export function bijdrage(appartement) {
  const doetMee = lift.deelnemers.includes(appartement);
  const regels = [
    { id: 'algemeen', label: 'Algemene kosten', cent: algemeenCent },
    { id: 'lift', label: 'Liftcontract', cent: doetMee ? LIFT_MAAND : 0 },
    { id: 'dak', label: 'Reserve voor het dak', cent: dakCent },
  ];
  return {
    appartement, regels, totaal: regels.reduce((s, r) => s + r.cent, 0),
    uitleg: doetMee ? `${appartement} betaalt een kwart van dit liftcontract.` : `${appartement} betaalt niet mee aan dit liftcontract.`,
  };
}

const bank = 236200, factuur = 24200, buffer = 200000;
const reserve = 1560000, dakkosten = 2880000, maanden = 24;
const inleg = dakCent * appartementen.length;
const verwacht = reserve + maanden * inleg;
// Halfjaar eerder: 1 januari 2028 tot juni 2029 is 18 maanden inleg. Zonder rente of indexatie.
const tekortEerder = dakkosten - (reserve + 18 * inleg);
// Prijzen zoals ze op de schermen 16 t/m 19 staan. Veranderen de tarieven, dan moeten die beelden opnieuw.
const online = 14900, meerwerk = 14900;
const lager = 24000, liftMeer = 12000;

export const VB = Object.freeze({
  appartementen, lift,
  bank, factuur, buffer, over: bank - factuur - buffer,
  lager, liftMeer,
  terugAB: lager / appartementen.length,
  terugCF: lager / appartementen.length - liftMeer / lift.deelnemers.length,
  reserve, inleg, maanden, inlegTotaal: maanden * inleg, verwacht, dakkosten, tekort: dakkosten - verwacht,
  ineens: (dakkosten - verwacht) / appartementen.length,
  tekortEerder, ineensEerder: tekortEerder / appartementen.length, ineensVerschil: (tekortEerder - (dakkosten - verwacht)) / appartementen.length,
  online, meerwerk, extraDiensten: online + meerwerk,
  extraMaand: Math.round((dakkosten - verwacht) / appartementen.length / maanden),
  verschil: bijdrage('C').totaal - bijdrage('A').totaal,
});
