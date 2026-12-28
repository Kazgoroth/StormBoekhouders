// Eigen lijntekening: Rotterdams portiekgebouw met fiets, in de stijl van de Storm-illustraties.
// De twee buren aan tafel komen uit de bestaande merkillustratie contact.webp.
const INKT = '#1a1a18', AMBER = '#e8a95c', PETROL = '#2f5d62', LUCHT = '#e3edef', TINT = '#fbefdc', WIT = '#fff';

const raam = (x, y, w = 74, h = 92, extra = '') => `
  <g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${LUCHT}"/>
  <path d="M${x} ${y + h * 0.3}h${w}M${x + w / 2} ${y + h * 0.3}v${h * 0.7}"/>
  <path d="M${x - 7} ${y + h}h${w + 14}v8h-${w + 14}z" fill="${WIT}"/>${extra}</g>`;

const gordijn = (x, y, h = 92) => `<path d="M${x + 4} ${y + h * 0.3}q14 ${h * 0.35} 2 ${h * 0.7}h-4v-${h * 0.7}z" fill="${WIT}"/>`;
const plantje = (x, y) => `<path d="M${x} ${y}q-12-10-9-24q11 6 9 24q-2-20 8-30q8 14-8 30z" fill="${AMBER}"/><path d="M${x - 9} ${y}h18l-3 13h-12z" fill="${WIT}"/>`;

const balkon = (x, y, w) => `
  <path d="M${x} ${y}h${w}v8h-${w}z" fill="${WIT}"/>
  <path d="M${x + 4} ${y}v-38h${w - 8}v38" fill="${WIT}"/>
  ${Array.from({ length: 11 }, (_, i) => `<path d="M${x + 4 + ((w - 8) / 12) * (i + 1)} ${y - 38}v38"/>`).join('')}`;

const steentjes = (lijst) => lijst.map(([x, y]) => `<path d="M${x} ${y}h16m5 0h9m-22 7h15"/>`).join('');

export const gebouw = () => {
  const x0 = 210, w = 780, top = 96, g = 848;
  const kol = [262, 372, 754, 864];
  const lagen = [196, 356];
  return `
  <g stroke="${INKT}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <path d="M${x0} ${g}V${top + 30}h${w}V${g}z" fill="${WIT}"/>
    <path d="M${x0 - 14} ${top + 8}h${w + 28}v22h-${w + 28}z" fill="${TINT}"/>
    <path d="M300 ${top + 8}v-44h44v44M846 ${top + 8}v-34h36v34" fill="${WIT}"/>
    <path d="M292 ${top - 36}h60M838 ${top - 26}h52"/>
    <path d="M${x0} 330h${w}M${x0} 490h${w}" stroke-width="1.6" opacity=".55"/>
    ${lagen.map((y) => kol.map((x, i) => raam(x, y, 74, 92, i % 2 ? '' : gordijn(x, y))).join('')).join('')}
    ${[kol[0], kol[3]].map((x) => raam(x, 540, 74, 110)).join('')}
    ${plantje(410, 288)}${plantje(792, 448)}
    <path d="M492 ${top + 30}V${g}M716 ${top + 30}V${g}" stroke-width="1.6" opacity=".55"/>
    <g>
      <path d="M548 178h112v106h-112z" fill="${LUCHT}"/><path d="M604 178v106M548 206h112"/>${balkon(520, 296, 168)}
      <path d="M548 338h112v106h-112z" fill="${LUCHT}"/>
    </g>
    <path d="M512 ${g}V604a92 92 0 0 1 184 0V${g}z" fill="${TINT}"/>
    <path d="M530 ${g}V608a74 74 0 0 1 148 0V${g}z" fill="${WIT}"/>
    <path d="M530 612h148" />
    <path d="M604 534v78M565 545l14 67M643 545l-14 67" stroke-width="1.8"/>
    <path d="M544 ${g}V630h54V${g}z" fill="${PETROL}"/><path d="M610 ${g}V630h54V${g}z" fill="${AMBER}"/>
    <path d="M554 642h34v44h-34zM620 642h34v44h-34z" fill="${LUCHT}"/>
    <circle cx="590" cy="722" r="3" fill="${WIT}"/><circle cx="618" cy="722" r="3" fill="${WIT}"/>
    ${steentjes([[228, 160], [940, 176], [236, 318], [936, 470], [330, 512], [838, 516], [726, 160], [452, 166], [226, 700], [948, 690], [726, 640], [456, 560]]).replaceAll('<path', '<path stroke-width="1.6" opacity=".5"')}
  </g>`;
};

export const fiets = (x, y, s = 1) => {
  const wiel = (cx) => `<circle cx="${cx}" cy="0" r="46" fill="${WIT}"/><circle cx="${cx}" cy="0" r="4" fill="${INKT}"/>
    ${[0, 30, 60, 90, 120, 150].map((h) => `<path d="M${cx - 42} 0h84" transform="rotate(${h} ${cx} 0)" stroke-width="1"/>`).join('')}`;
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INKT}" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${wiel(0)}${wiel(140)}
    <g stroke="${INKT}" stroke-width="8.5"><path d="M0 0L34-62M62 0L34-62M0 0H62M62 0Q96-22 114-66M140 0L112-78"/></g>
    <g stroke="${PETROL}" stroke-width="3.8"><path d="M0 0L34-62M62 0L34-62M0 0H62M62 0Q96-22 114-66M140 0L112-78"/></g>
    <path d="M34-62L29-76"/><path d="M12-78q18-7 36-1q-4 9-14 8q-14 0-22-7z" fill="${INKT}"/>
    <path d="M112-78l-5-18q-14-7-25 2"/><circle cx="118" cy="-66" r="5.5" fill="${AMBER}"/>
    <circle cx="62" cy="0" r="10" fill="${WIT}"/><path d="M62 0l9 15m-5 1h11"/>
    <path d="M-28-52q26-14 52 2" /><path d="M-22-56v-26h36v24" fill="${AMBER}"/><path d="M-4-82v24"/>
  </g>`;
};

// Overzicht tussen de twee buren: staafjes en een cirkel, zonder tekst.
export const overzicht = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INKT}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="none">
  <path d="M14 0h172a14 14 0 0 1 14 14v88a14 14 0 0 1-14 14h-72l-14 18-14-18h-72a14 14 0 0 1-14-14v-88a14 14 0 0 1 14-14z" fill="${WIT}"/>
  <g stroke="none"><rect x="26" y="58" width="17" height="34" fill="${AMBER}"/><rect x="50" y="42" width="17" height="50" fill="${PETROL}"/><rect x="74" y="28" width="17" height="64" fill="${AMBER}"/>
  <circle cx="146" cy="58" r="33" fill="${AMBER}"/><path d="M146 58V25a33 33 0 0 1 33 33z" fill="${PETROL}"/></g>
  <path d="M20 93h78" stroke-width="2"/><path d="M146 58V25M146 58h33" stroke="${WIT}" stroke-width="3"/></g>`;
