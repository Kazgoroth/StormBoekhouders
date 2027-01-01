// De sectie over de ledenvergadering, als gewone HTML. src/js/ui-vergadering.js maakt er keuzeknoppen van.
// Zonder JavaScript staan alle onderdelen en beide uitkomsten van het voorbeeld onder elkaar.
import { CONFIG } from './js/config.js';
import { esc, euro } from './js/format.js';
import { VB } from './js/voorbeeld.js';
import { VERGADER, prijsTekst } from './js/vergadering.js';
import { figuur, reken, scherm, uitsnede } from './carrousels.mjs';

const S14 = { naam: '14-vergaderen-met-rob', w: 674, h: 554, alt: 'Vier vergaderkeuzes voor de VvE met online begeleiding voor € 149 als voorbeeldselectie.' };
const S15 = { naam: '15-notulen-bestuur', w: 1200, h: 816, alt: 'Conceptnotulen met een correctiemogelijkheid, besluitenlijst en de vraag om een prijs voor twee dakscenario’s.' };
const S16 = { naam: '16-offerte-bestuur', w: 1200, h: 572, alt: 'Afzonderlijke offerte van € 149 met de keuzes akkoord, wijziging vragen en afwijzen.' };
const S17 = { naam: '17-geen-meerwerk', w: 1200, h: 818, alt: 'Afgewezen offerte met € 0 goedgekeurd meerwerk naast de afzonderlijke vergadervergoeding.' };
const S18 = { naam: '18-dakscenario', w: 634, h: 354, alt: 'Tekort per woning van € 1.000 bij betaling in december en € 1.300 bij betaling in juni 2029.' };
const S19 = { naam: '19-akkoordbewijs', w: 477, h: 548, alt: 'Verloop van aanvraag tot akkoord en oplevering van de extra berekening voor € 149.' };
const beeld = (s, titel, peil, mobiel, klas = '') => figuur(scherm({ ...s, mobiel }), s, titel, peil, klas, 'Voorvertoning');

const kaarten = Object.entries(VERGADER).map(([k, v]) => `<label class="v-kaart"><input type="radio" name="v-dienst" value="${k}"${k === 'zelf' ? ' checked' : ''}><span class="v-in"><span class="v-naam">${v.label}</span><span class="v-prijs">${prijsTekst(k)}</span><span class="v-wat">${esc(v.wat)}</span></span></label>`).join('\n        ');

const ONDERDELEN = [
  ['vergadering-vooraf', 'Vooraf', `<div class="dia-tekst"><h3>Hoeveel hulp willen jullie?</h3>
            <p>Jullie bepalen hoeveel hulp er nodig is. We spreken vooraf af wat Rob doet en wat het kost.</p>
            <p>In dit voorbeeld koos het bestuur voor online begeleiding. Jullie eigen berekening begint bij € 0 extra.</p></div>
          ${beeld(S14, 'Keuzes voor de vergadering', 'april 2028')}`],
  ['vergadering-notulen', 'Na afloop', `<div class="dia-tekst"><h3>Wat spraken we af over het dak?</h3>
            <p>In de conceptnotulen staan de besluiten, open vragen en acties bij elkaar. Het bestuur kan de tekst controleren en een correctie doorgeven.</p>
            ${reken([['Teruggave van € 120', 'Aangehouden'], ['Vraag over het dak', 'Eerst een prijs'], ['Verslag controleren', 'Bestuur']])}
            <p class="klein">Wie de notulen vaststelt en verspreidt, staat in jullie reglement. Conceptnotulen horen bij online begeleiding en begeleiding op locatie. Ze horen niet bij de toelichting van ${prijsTekst('uitleg')} of het jaarlijkse overleg met het bestuur.</p>
            <details class="uitklap"><summary>Kunnen we ook zonder opname vergaderen?<i aria-hidden="true"></i></summary><p>Ja. We verzorgen de notulen ook zonder opname. Eventuele transcriptie is nog in voorbereiding.</p></details></div>
          ${beeld(S15, 'Conceptnotulen', 'mei 2028', uitsnede('15b-besluiten', 480, 650), 'mobiel-smal')}`],
];

const meerwerk = `
          <div class="mw" data-mw="offerte"><div class="dia-tekst"><h3 tabindex="-1">Een vraag is nog geen opdracht</h3>
            <p>Wat kost het om het dak eerder te vervangen? Voor zo’n vraag kijken we eerst wat bij het abonnement hoort. Voor extra werk zien jullie vooraf wat het oplevert en wat het kost. De bevoegde vertegenwoordiger van de VvE beslist.</p>
            <p><strong>Akkoord op de tekst van de notulen is geen opdracht voor extra werk.</strong></p>
            <div class="mw-knoppen"><button class="btn btn-ghost" type="button" data-toon="afwijzen">Toon voorbeeld bij afwijzen</button><button class="btn btn-ghost" type="button" data-toon="akkoord">Toon voorbeeld bij akkoord</button></div>
            <p class="klein">Je bekijkt alleen een voorbeeld. Er wordt niets ondertekend, bewaard of verstuurd.</p></div>
          ${beeld(S16, 'Voorstel voor extra werk', 'mei 2028', uitsnede('16b-opdracht', 673, 488))}</div>
          <div class="mw" data-mw="afwijzen"><div class="dia-tekst"><p class="label-tag">Voorbeeld bij afwijzen</p><h3 tabindex="-1">Er komt ${euro(0)} bij</h3>
            <p>De online begeleiding kost ${euro(VB.online)}. De VvE kiest geen extra berekening. Er komt ${euro(0)} bij.</p>
            ${reken([['Online begeleiding', euro(VB.online)], ['Extra berekening', euro(0)], ['Totaal extra diensten', euro(VB.online), 'som']])}
            <div class="mw-knoppen"><button class="btn btn-ghost" type="button" data-toon="offerte">Terug naar het voorstel</button><button class="btn btn-ghost" type="button" data-toon="akkoord">Toon voorbeeld bij akkoord</button></div></div>
          ${beeld(S17, 'Voorstel afgewezen', 'mei 2028', uitsnede('17-geen-meerwerk-uitsnede', 670, 268))}</div>
          <div class="mw" data-mw="akkoord"><div class="dia-tekst"><p class="label-tag">Voorbeeld bij akkoord</p><h3 tabindex="-1">Een halfjaar eerder scheelt ${euro(VB.ineensVerschil)} per woning</h3>
            <p>Na akkoord rekent Daniel twee momenten voor het dak door. De berekening kost in dit voorbeeld ${euro(VB.meerwerk)} extra. Samen met de online begeleiding is dat ${euro(VB.extraDiensten)}.</p>
            ${reken([['Dak in december 2029', `${euro(VB.ineens)} per woning`], ['Dak in juni 2029', `${euro(VB.ineensEerder)} per woning`], ['Verschil', euro(VB.ineensVerschil), 'som']], `Tekort ${euro(VB.tekort)} of ${euro(VB.tekortEerder)}, gedeeld door zes`)}
            <p class="klein">Een illustratie zonder rente of indexatie, met zes gelijke aandelen. Deze casus telt niet mee in jullie prijsberekening. De levertijd op het scherm hoort bij het voorbeeld.</p>
            <div class="mw-knoppen"><button class="btn btn-ghost" type="button" data-toon="offerte">Terug naar het voorstel</button><button class="btn btn-ghost" type="button" data-toon="afwijzen">Toon voorbeeld bij afwijzen</button></div></div>
          <div class="mw-beelden">${beeld(S18, 'Twee momenten voor het dak', 'mei 2028')}
          ${beeld(S19, 'Verloop tot en met akkoord', 'mei 2028', null, 'klein-beeld')}</div></div>`;

const alle = [...ONDERDELEN, ['meerwerk', 'Extra werk', meerwerk]];

export const vergaderSectie = `<section class="wrap verg" id="vergadering" aria-labelledby="vergadering-title" data-geen-balk>
    <div class="section-head">
      <h2 id="vergadering-title">Liever samen <em>door de vergadering?</em></h2>
      <p class="lead">Jullie ontvangen de financiële stukken al bij het abonnement. Willen jullie zelf vergaderen? Gebruik dan de voorbeeldagenda en besluitenlijst. Willen jullie iemand die de cijfers uitlegt of het gesprek begeleidt? Vraag of Rob kan aansluiten.</p>
    </div>
    <fieldset class="v-keuzes"><legend>Hulp bij de ledenvergadering <span>Per VvE per keer, inclusief btw</span></legend>
      <div class="v-kaarten">
        ${kaarten}
      </div>
    </fieldset>
    <div class="v-acties"><button class="btn btn-amber" type="button" data-neem-mee>Neem mee in prijsberekening</button><a class="btn btn-ghost" href="mailto:${CONFIG.contact.email}?subject=Hulp%20bij%20onze%20ledenvergadering" data-open="vergadering">Vraag beschikbaarheid aan</a></div>
    <p class="form-status" role="status" data-status></p>
    <p class="klein v-noot">Voor VvE’s waarvan wij de administratie verzorgen. Op afspraak en afhankelijk van beschikbaarheid. Extra reistijd, parkeren en een langere agenda bespreken we vooraf. De prijs geldt per bijeenkomst, een tweede bijeenkomst is een nieuwe keuze.</p>
    <div class="v-verloop" data-verloop>
      <div class="car-labels" role="group" aria-label="Kies een moment">${alle.map(([id, label], i) => `<button type="button" aria-controls="${id}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
      ${alle.map(([id, , inhoud]) => `<div class="${id === 'meerwerk' ? 'v-deel' : 'v-deel dia'}" id="${id}">
          ${inhoud}
        </div>`).join('\n      ')}
    </div>
  </section>`;
