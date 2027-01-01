// Inhoud en HTML van de twee productcarrousels. De build zet dit als gewone HTML in de pagina.
// Zonder JavaScript staan de voorbeelden onder elkaar, src/js/ui-carrousel.js maakt er carrousels van.
import { esc, euro } from './js/format.js';
import { LIFT_MAAND, VB, bijdrage } from './js/voorbeeld.js';

const c = bijdrage('C'), a = bijdrage('A');
const per = Object.fromEntries(c.regels.map((r) => [r.id, euro(r.cent)]));

export const reken = (rijen, kop) => `<div class="reken">${kop ? `<p class="reken-kop">${kop}</p>` : ''}<dl>${rijen.map(([l, b, k]) => `<div${k ? ` class="${k}"` : ''}><dt>${l}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`;

/** Liggend scherm met kleinere varianten en, waar nodig, een mobiele uitsnede of mobiel scherm. */
export const scherm = ({ naam, w, h, alt, mobiel }) => `<picture>${mobiel ? `<source media="(max-width:700px)" srcset="${mobiel.srcset}" sizes="${mobiel.sizes ?? 'calc(100vw - 64px)'}" width="${mobiel.w}" height="${mobiel.h}">` : ''}<img ${w > 1280 ? `src="assets/img/${naam}-1280.webp" srcset="assets/img/${naam}-760.webp 760w, assets/img/${naam}-1280.webp 1280w, assets/img/${naam}.webp ${w}w"` : w > 760 ? `src="assets/img/${naam}.webp" srcset="assets/img/${naam}-760.webp 760w, assets/img/${naam}.webp ${w}w"` : `src="assets/img/${naam}.webp"`} sizes="(max-width: 1080px) calc(100vw - 120px), 660px" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"></picture>`;
const staand = (naam, w, h, alt) => `<img src="assets/img/${naam}.webp" srcset="assets/img/${naam}-480.webp 480w, assets/img/${naam}.webp ${w}w" sizes="320px" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy">`;
export const uitsnede = (naam, w, h) => ({ srcset: `assets/img/${naam}.webp ${w}w`, w, h });

export const vergroot = ({ naam, w, h, alt }, titel, tekst = 'Bekijk groter', extra = '') =>
  `<a class="vergroot" href="assets/img/${naam}.webp" data-scherm data-titel="${esc(titel)}" data-alt="${esc(alt)}" data-w="${w}" data-h="${h}"${extra}>${tekst === 'Bekijk groter' ? '<svg class="lijn" aria-hidden="true"><use href="#i-groter"/></svg>' : ''}${tekst}${tekst === 'Bekijk groter' ? `<span class="sr-only">: ${esc(titel)}</span>` : ''}</a>`;

const B1 = { naam: '02-bestuur', w: 1920, h: 1564, alt: 'Bestuursdashboard met banksaldo, financiële ruimte en acties voor de vergadering.' };
const B2 = { naam: '05-jaarrekening', w: 1920, h: 1684, alt: 'Conceptjaarrekening van De Rivierkade met begroting, werkelijke kosten en afrekening per appartement.' };
const B3 = { naam: '04-dakrenovatie', w: 1920, h: 1409, alt: `Onderhoudsscenario met een verwacht tekort van ${euro(VB.tekort)} voor de dakrenovatie in december 2029.` };
const B4 = { naam: '13-jaarplanning-bestuur', w: 1200, h: 812, alt: 'Jaarplanning van De Rivierkade met de openstaande vraag aan het bestuur om het bankafschrift van december aan te leveren.' };
const E1 = { naam: '03-eigenaar', w: 1920, h: 1401, alt: 'Het eigenaarsportaal toont dat april is betaald en dat er geen bijdrage meer openstaat.' };
const E2 = { naam: '10-eigenaar-mobiel', w: 828, h: 1508, alt: `De maandbijdrage van ${euro(c.totaal)} uitgesplitst in algemene kosten, liftcontract en dakreserve.` };
const E3 = { naam: '12-liftverdeling-detail', w: 1800, h: 915, alt: 'Artikel L van de oefenakte koppelt het liftcontract aan C, D, E en F en sluit A en B uit.' };

export const figuur = (beeld, s, titel, peil, klas = '', soort = 'Demo') => `<figure class="dia-beeld"><div class="scherm ${klas}">${beeld}</div><figcaption><span>${soort} · VvE De Rivierkade · fictieve gegevens<br>Stand: ${peil}</span>${vergroot(s, titel)}</figcaption></figure>`;

export const CARROUSELS = {
  bestuur: {
    kop: 'bestuur-title',
    dias: [
      {
        label: 'Overzicht', vraag: 'Hoeveel geld kunnen we nog besteden?',
        tekst: `<p>Op de betaalrekening staat ${euro(VB.bank)}. Na een betaling van ${euro(VB.factuur)} en een buffer van ${euro(VB.buffer)} blijft ${euro(VB.over)} over. Het bestuur ziet meteen welk bedrag nog een bestemming nodig heeft.</p>
          ${reken([['Betaalrekening', euro(VB.bank)], ['Nog te betalen', euro(-VB.factuur)], ['Buffer', euro(-VB.buffer)], ['Nog te bestemmen', euro(VB.over), 'som']])}`,
        beeld: figuur(scherm({ ...B1, mobiel: { srcset: 'assets/img/11-bestuur-mobiel-480.webp 480w, assets/img/11-bestuur-mobiel.webp 828w', sizes: '300px', w: 828, h: 1584 } }), B1, 'Overzicht voor het bestuur', 'december 2027', 'mobiel-staand'),
      },
      {
        label: 'Planning', vraag: 'Wie is nu aan zet?',
        tekst: `<p>Het afschrift van december ontbreekt. Het bestuur ziet welk stuk nodig is en wat er daardoor wacht. Na aanlevering controleert Menno het saldo.</p>
          <p>Ligt de volgende stap bij Storm? Dan willen jullie ook zien wanneer we erop terugkomen.</p>
          ${reken([['Wat ontbreekt er?', 'Afschrift'], ['Wie is aan zet?', 'Bestuur'], ['Wat wacht er?', 'Kascontrole']])}
          <p class="klein">Dit is een fictieve voorvertoning. Deze functie is nog in ontwikkeling.</p>`,
        beeld: figuur(scherm({ ...B4, mobiel: uitsnede('13b-afschrift', 478, 450) }), B4, 'Jaarplanning voor het bestuur', 'april 2028', '', 'Voorvertoning'),
      },
      {
        label: 'Jaarrekening', vraag: 'Waar wijken de kosten af van de begroting?',
        tekst: `<p>De algemene kosten vielen ${euro(VB.lager)} lager uit. Het liftcontract kostte juist ${euro(VB.liftMeer)} meer. De conceptjaarrekening laat zien waarom die twee verschillen per appartement anders uitpakken.</p>
          ${reken([['A en B', `${euro(VB.terugAB)} terug`], ['C tot en met F', `${euro(VB.terugCF)} terug`]], 'Voorstel voor de vergadering, per appartement')}
          <p class="klein">In het voorbeeld houdt de vergadering dit besluit aan. Er is nog niets terugbetaald.</p>`,
        beeld: figuur(scherm({ ...B2, mobiel: uitsnede('05-jaarrekening-uitsnede', 1112, 912) }), B2, 'Conceptjaarrekening', 'december 2027'),
      },
      {
        label: 'Onderhoud en MJOP', vraag: 'Is er straks genoeg geld voor het dak?',
        tekst: `<p><strong>In dit voorbeeld vergelijkt het bestuur ${euro(VB.ineens)} ineens per appartement met ongeveer ${euro(VB.extraMaand)} extra per maand gedurende twee jaar.</strong></p>
          <p>De dakrenovatie is geraamd op ${euro(VB.dakkosten)}. Op de geplande betaaldatum, december 2029, verwacht de VvE ${euro(VB.verwacht)} in kas voor het dak.</p>
          ${reken([['Dakreserve eind 2027', euro(VB.reserve)], [`${VB.maanden} × ${euro(VB.inleg)} inleg`, euro(VB.inlegTotaal)], ['Geraamde kosten', euro(-VB.dakkosten)], ['Verwacht tekort', euro(VB.tekort), 'som']], 'Rekenvoorbeeld bij het meerjarenonderhoudsplan (MJOP)')}
          <p class="klein">Gaat het dak een halfjaar eerder, dan is het tekort ${euro(VB.tekortEerder)}, ofwel ${euro(VB.ineensEerder)} per appartement. Dit is een scenario zonder rente of indexatie. De bijdrage verandert er niet vanzelf door.</p>`,
        beeld: figuur(scherm({ ...B3, mobiel: uitsnede('04-dakrenovatie-uitsnede', 752, 1050) }), B3, 'Onderhoud en MJOP', 'december 2027', 'mobiel-smal'),
      },
    ],
  },
  eigenaar: {
    kop: 'eigenaar-title',
    dias: [
      {
        label: 'Betalingen', vraag: 'Is mijn bijdrage voor april ontvangen?',
        tekst: `<p>Ja. De bijdrage van ${euro(c.totaal)} is verwerkt. Bij ‘Nog te betalen’ staat ${euro(0)}. De eigenaar van appartement C hoeft voor april niets meer over te maken.</p>
          <p class="klein">Als eigenaar zie je alleen je eigen gegevens en de stukken die zijn vrijgegeven.</p>`,
        beeld: figuur(scherm({ ...E1, mobiel: uitsnede('03-eigenaar-uitsnede', 740, 390) }), E1, 'Overzicht voor de eigenaar', 'april 2027'),
      },
      {
        label: 'Mijn bijdrage', vraag: `Wat gebeurt er met mijn ${euro(c.totaal)}?`,
        tekst: `<p>Van je bijdrage gaat ${per.algemeen} naar de algemene kosten, ${per.lift} naar het liftcontract en ${per.dak} naar de reserve voor het dak. Samen sparen de zes appartementen ${euro(VB.inleg)} per maand voor het dak.</p>
          ${reken([...c.regels.map((r) => [r.label, euro(r.cent), `k-${r.id}`]), ['Totaal per maand', euro(c.totaal), 'som']])}`,
        beeld: figuur(staand('10-eigenaar-mobiel', 828, 1508, E2.alt), E2, 'Mijn bijdrage', 'april 2027', 'staand'),
      },
      {
        label: 'Verdeling van de liftkosten', vraag: `Waarom betaalt mijn buur ${euro(VB.verschil)} minder?`,
        tekst: `<p>In de splitsingsakte van De Rivierkade staat dat alleen de appartementen C tot en met F dit liftcontract delen. Daarom betaalt appartement A ${euro(a.totaal)} per maand en appartement C ${euro(c.totaal)}.</p>
          <p class="klein">Op de begane grond wonen geeft op zichzelf geen vrijstelling. De akte bepaalt dat. Hoeveel stemmen je hebt, staat hier los van.</p>`,
        beeld: `<div class="dia-beeld"><div class="lift-kaart"><h4 id="lift-titel">Vergelijk de maandbijdrage</h4><p class="klein">Rekenvoorbeeld op deze website · VvE De Rivierkade, april 2027 · fictieve gegevens</p>
          <div id="lift-tool"></div>
          <table class="zonder-js"><caption class="sr-only">Maandbijdrage van appartement A en appartement C</caption><thead><tr><th scope="col">Per maand</th><th scope="col">A</th><th scope="col">C</th></tr></thead><tbody>${c.regels.map((r, i) => `<tr><th scope="row">${r.label}</th><td>${euro(a.regels[i].cent)}</td><td>${euro(r.cent)}</td></tr>`).join('')}<tr><th scope="row">Totaal</th><td>${euro(a.totaal)}</td><td>${euro(c.totaal)}</td></tr></tbody></table>
          <p class="zonder-js">${a.uitleg} ${c.uitleg}</p>
          <p class="lift-som"><strong>Zo komt Storm aan ${euro(LIFT_MAAND)}</strong>${euro(VB.lift.jaarCent)} per jaar ÷ ${VB.lift.deelnemers.length} appartementen ÷ 12 maanden = ${euro(LIFT_MAAND)} per maand per deelnemend appartement.</p></div></div>
          <div class="dia-bron"><div class="akte" id="akte-passage"><p class="reken-kop">Artikel L · Liftcontract</p><blockquote><p>De kosten van dit contract komen voor gelijke delen voor rekening van de rechten C, D, E en F. De rechten A en B zijn uitgesloten.</p></blockquote><p class="klein">Zo controleert Storm de verdeling tijdens de inrichting. De akte en de AI-uitlezing zijn gesimuleerd.</p></div>
          ${vergroot(E3, 'Passage uit de voorbeeldakte', 'Bekijk de passage uit de voorbeeldakte', ' data-tekst="akte-passage"')}</div>`,
      },
    ],
  },
};

export function carrousel(naam) {
  const { kop, dias } = CARROUSELS[naam];
  const id = (i) => `${naam}-${i + 1}`;
  return `<div class="car" data-carrousel="${naam}" role="group" aria-roledescription="carrousel" aria-labelledby="${kop}">
      <div class="car-labels${dias.length > 3 ? ' vier' : ''}" role="group" aria-label="Kies een onderwerp">${dias.map((d, i) => `<button type="button" aria-controls="${id(i)}"${i ? '' : ' aria-current="true"'}>${d.label}</button>`).join('')}</div>
      <div class="dias">${dias.map((d, i) => `
        <article class="dia${i ? ' uit' : ''}" id="${id(i)}" aria-labelledby="${id(i)}-vraag">
          <div class="dia-tekst"><p class="label-tag zonder-js">${d.label}</p><h3 id="${id(i)}-vraag">${d.vraag}</h3>${d.tekst}</div>
          ${d.beeld}
        </article>`).join('')}
      </div>
      <div class="car-knoppen"><button type="button" class="btn btn-ghost btn-small" data-vorige disabled>Vorige</button><p data-teller>1 van ${dias.length}</p><button type="button" class="btn btn-ghost btn-small" data-volgende>Volgende</button></div>
    </div>`;
}

/** Bij het overstappen: hetzelfde aktevoorbeeld, zonder een tweede carrousel. */
export const akteLink = `<a class="vergroot" href="assets/img/${E3.naam}.webp" data-scherm data-titel="Passage uit de voorbeeldakte" data-alt="${esc(E3.alt)}" data-w="${E3.w}" data-h="${E3.h}" data-tekst="akte-passage">Bekijk hoe we de liftkosten controleren</a>`;

export const samenvattingAC = `<div class="ac"><p><span>Appartement A</span><b>${euro(a.totaal)}</b></p><p><span>Appartement C</span><b>${euro(c.totaal)}</b></p><p class="ac-uitleg"><strong>${euro(VB.verschil)} verschil per maand.</strong> Dat is het liftcontract. A betaalt daar niet aan mee, C betaalt een kwart.</p></div>`;
