// Bedragen zijn overal hele centen. Geen drijvendekommaberekeningen op euro's.

const groepeer = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** 9900 -> "€ 99", 2475 -> "€ 24,75". Met centen=true altijd twee decimalen. */
export function euro(cent, centen = false) {
  const teken = cent < 0 ? '−' : '';
  const abs = Math.abs(cent);
  const rest = abs % 100;
  const heel = groepeer((abs - rest) / 100);
  const decimalen = centen || rest ? `,${String(rest).padStart(2, '0')}` : '';
  return `${teken}€\u00a0${heel}${decimalen}`;
}

/** Commerciële afronding van een niet-negatieve deling van gehele getallen. */
export function deelAfgerond(teller, noemer) {
  return Math.floor((2 * teller + noemer) / (2 * noemer));
}

/** Alleen positieve gehele aantallen, als gewone cijfers. Anders null. */
export function leesAantal(tekst) {
  const schoon = String(tekst ?? '').trim();
  if (!/^\d+$/.test(schoon)) return null;
  const n = Number(schoon);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

const MAX_CENT = 1e12; // € 10 miljard, ruim binnen veilige gehele getallen

/** Nederlands bedrag naar centen: "1.800.000,00", "1800000", "€ 6.000". Anders null. */
export function leesBedrag(tekst) {
  const schoon = String(tekst ?? '').replace(/^\s*€/, '').replace(/,-$/, '').trim();
  const m = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(schoon);
  if (!m) return null;
  const heel = Number(m[1].replace(/\./g, ''));
  const cent = heel * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(cent) && cent <= MAX_CENT ? cent : null;
}

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const datumNL = (d = new Date()) =>
  d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
