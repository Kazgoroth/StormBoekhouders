// Losse rekensituatie voor de onderhoudsreservering. Staat los van check en pakketprijs.
import { CONFIG } from './config.js';
import { deelAfgerond, leesAantal, leesBedrag } from './format.js';

const O = CONFIG.onderhoud;

export function leesInvoer({ herbouw, inleg, rechten }) {
  const fouten = {};
  const h = leesBedrag(herbouw);
  const i = leesBedrag(inleg);
  if (h === null || h === 0) fouten.herbouw = 'Vul een bedrag boven nul in, bijvoorbeeld 1.800.000.';
  if (i === null) fouten.inleg = 'Vul een bedrag van nul of hoger in, bijvoorbeeld 6.000.';
  let r = null;
  if (String(rechten ?? '').trim()) {
    r = leesAantal(rechten);
    if (r === null) fouten.rechten = 'Vul een heel aantal van 1 of hoger in, of laat dit veld leeg.';
  }
  return Object.keys(fouten).length ? { fouten } : { fouten, waarden: { herbouw: h, inleg: i, rechten: r } };
}

export function berekenReservering({ herbouw, inleg, rechten }) {
  const referentie = deelAfgerond(herbouw * O.referentieTeller, O.referentieNoemer);
  const verschil = inleg - referentie;
  const stand = verschil < 0 ? 'lager' : verschil > 0 ? 'hoger' : 'gelijk';
  return {
    referentie,
    stand,
    verschil: Math.abs(verschil),
    perRechtPerMaand: stand === 'lager' && rechten ? deelAfgerond(-verschil, rechten * 12) : null,
  };
}
