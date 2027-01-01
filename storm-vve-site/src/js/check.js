// Inhoud en telling van de gezondheidscheck. Zonder weergave of DOM.

export const KEUZES = { ja: 'Ja', deels: 'Deels', nee: 'Nee', onbekend: 'Weet ik niet' };
export const GEEN_BOEKJAAR = 'geenboekjaar';
export const LABELS = { ...KEUZES, [GEEN_BOEKJAAR]: 'Nog geen afgesloten boekjaar' };

export const GROEP = {
  ja: { id: 'orde', titel: 'Op orde volgens jullie antwoorden' },
  deels: { id: 'aandacht', titel: 'Aandacht nodig' },
  nee: { id: 'aandacht', titel: 'Aandacht nodig' },
  onbekend: { id: 'uitzoeken', titel: 'Nog uitzoeken' },
  [GEEN_BOEKJAAR]: { id: 'tip', titel: 'Voorbereiden' },
};

export const CHECK = [
  {
    nr: 1,
    onderwerp: 'Bevoegdheden',
    vraag: 'Is duidelijk wie namens de VvE geldzaken regelt en betalingen mag goedkeuren?',
    help: 'Denk aan het bestuursbesluit en de machtigingen bij de bank.',
    uitleg: 'Als namen en machtigingen kloppen, weet iedereen wie een betaling mag klaarzetten en goedkeuren.',
    ja: 'Loop de namen en machtigingen na als het bestuur wisselt.',
    deels: 'Kijk na of de namen in het laatste bestuursbesluit gelijk zijn aan de namen op de bankmachtigingen.',
    nee: 'Pak het laatste bestuursbesluit en de bankmachtigingen erbij. Leg daarna vast wie betalingen klaarzet en wie ze goedkeurt.',
    onbekend: 'Vraag de voorzitter naar het laatste bestuursbesluit en de bank naar de actuele machtigingen.',
  },
  {
    nr: 2,
    onderwerp: 'Eigenaars en aandelen',
    vraag: 'Hebben jullie een actueel overzicht van de eigenaars en hun aandeel in de kosten?',
    help: 'Het aandeel per appartementsrecht staat in de splitsingsstukken.',
    uitleg: 'Het aandeel bepaalt wat iedere eigenaar bijdraagt. Voor bijvoorbeeld de lift of garage kan een aparte regel gelden.',
    ja: 'Werk het overzicht bij zodra een appartement wordt verkocht.',
    deels: 'Kijk na of recente verkopen zijn verwerkt en of er aparte regels gelden voor bijvoorbeeld de lift of garage.',
    nee: 'Begin met een lijst van alle appartementsrechten. Zet er per recht de eigenaar en het aandeel uit de splitsingsstukken bij.',
    onbekend: 'Zoek de splitsingsakte op, of vraag een afschrift op bij het Kadaster of jullie notaris.',
  },
  {
    nr: 3,
    onderwerp: 'Begroting en bijdragen',
    vraag: 'Is de begroting voor dit jaar vastgesteld en weten jullie welk bedrag per recht verschuldigd is?',
    help: 'De ledenvergadering stelt de begroting vast. Het besluit staat in de notulen.',
    uitleg: 'De vastgestelde begroting is de basis voor de maandelijkse bijdrage per appartementsrecht.',
    ja: 'Zet de begroting voor volgend jaar op tijd op de agenda.',
    deels: 'Kijk na of het bedrag per recht en de ingangsdatum in het besluit van de vergadering staan.',
    nee: 'Zet een conceptbegroting op papier en breng die in de eerstvolgende ledenvergadering in stemming.',
    onbekend: 'Zoek de begroting en de notulen van de laatste ledenvergadering op, of vraag ze aan de voorzitter.',
  },
  {
    nr: 4,
    onderwerp: 'Betaalde bijdragen',
    vraag: 'Kunnen jullie per appartementsrecht zien wat betaald is en wat nog openstaat?',
    help: 'Ook vooruitbetalingen horen apart in beeld te zijn.',
    uitleg: 'Het banktotaal laat niet zien wie er heeft betaald. Een overzicht per recht wel.',
    ja: 'Bespreek openstaande bijdragen op een vast moment in het bestuur.',
    deels: 'Kijk na of vooruitbetalingen en betalingen zonder duidelijke omschrijving bij het juiste recht staan.',
    nee: 'Vergelijk de verwachte bijdragen met de bankontvangsten van deze maand. Zet achterstanden en vooruitbetalingen apart.',
    onbekend: 'Vraag de penningmeester naar het laatste overzicht van bijdragen per appartementsrecht.',
  },
  {
    nr: 5,
    onderwerp: 'Bankstanden',
    vraag: 'Sluiten de saldi in de administratie aan op de laatste afschriften van alle VvE-rekeningen?',
    help: 'Vergelijk de betaalrekening en de spaarrekening op dezelfde datum.',
    uitleg: 'Als de standen gelijk zijn, kunnen jullie de rest van de cijfers beter beoordelen.',
    ja: 'Herhaal deze vergelijking elke maand, voor alle rekeningen.',
    deels: 'Kijk na welke rekening nog niet is vergeleken en neem voor alle rekeningen dezelfde datum.',
    nee: 'Vergelijk per rekening de eindstand op dezelfde datum. Zoek een onbekend verschil uit voordat je de cijfers deelt.',
    onbekend: 'Pak de laatste afschriften van alle VvE-rekeningen en vraag de penningmeester naar de stand in de administratie.',
  },
  {
    nr: 6,
    onderwerp: 'Jaarstukken',
    vraag: 'Zijn de jaarstukken van het laatste afgesloten boekjaar beschikbaar en is duidelijk hoe deze worden gecontroleerd?',
    help: 'Bijvoorbeeld door een kascommissie. Is jullie VvE net gestart? Kies dan de laatste optie.',
    uitleg: 'Met een jaarrekening en een afgesproken controle kan de vergadering de cijfers bespreken.',
    ja: 'Bewaar de jaarrekening, onderbouwing en het controleverslag bij elkaar.',
    deels: 'Kijk na of de jaarrekening, de onderbouwing en de afspraken over de controle alle drie aanwezig zijn.',
    nee: 'Verzamel de jaarrekening en onderbouwing. Spreek af wie ze controleert en wanneer de ledenvergadering ze bespreekt.',
    onbekend: 'Vraag de penningmeester of de kascommissie welke jaarstukken er zijn en wie ze heeft gecontroleerd.',
    [GEEN_BOEKJAAR]: 'Leg vast op welke datum het eerste boekjaar eindigt en wie de eerste jaarstukken controleert. Vaak staat de einddatum in het splitsingsreglement.',
  },
  {
    nr: 7,
    onderwerp: 'Basis van de reservering',
    vraag: 'Weten jullie hoeveel er jaarlijks voor groot onderhoud wordt gereserveerd en waarop dat bedrag is gebaseerd?',
    help: 'Bijvoorbeeld op een meerjarenonderhoudsplan (MJOP) of op de herbouwwaarde.',
    uitleg: 'Er zijn verschillende manieren om de reservering te bepalen. Het ontbreken van een MJOP is op zichzelf geen tekortkoming.',
    ja: 'Controleer af en toe of de berekening nog bij het gebouw past.',
    deels: 'Kijk na of zowel het jaarbedrag als de berekening erachter in een besluit van de vergadering staat.',
    nee: 'Zoek op welk bedrag jullie nu jaarlijks opzijzetten. Bespreek daarna in de vergadering op welke basis jullie dat bepalen.',
    onbekend: 'Zoek de vastgestelde berekening op, bijvoorbeeld in een meerjarenonderhoudsplan of op basis van de herbouwwaarde op het polisblad.',
  },
  {
    nr: 8,
    onderwerp: 'Geplande uitgaven',
    vraag: 'Hebben jullie de geplande onderhoudsuitgaven naast de beschikbare reserve en toekomstige inleg gelegd?',
    help: 'Zo zie je in welk jaar er mogelijk extra geld nodig is.',
    uitleg: 'Een jaarbedrag zegt pas iets als je het naast de verwachte uitgaven legt.',
    ja: 'Werk het overzicht bij na iedere grote uitgave of nieuwe offerte.',
    deels: 'Kijk na of alle grote uitgaven een jaar en een bedrag hebben, en of de verwachte inleg is meegenomen.',
    nee: 'Zet de grote uitgaven per jaar naast het beginsaldo en de verwachte inleg. Markeer het eerste mogelijke tekort.',
    onbekend: 'Vraag het bestuur naar de onderhoudsplanning en de stand van de spaarrekening op dezelfde datum.',
  },
];

export const TIP_ALLES_OP_ORDE =
  'Zet voor de volgende bestuursvergadering één punt op de agenda: loop de onderhoudsplanning en de reservering na en noteer wat er is veranderd.';

export const BEPERKING =
  'Dit is een zelfcheck op basis van jullie eigen antwoorden. Er zijn geen stukken gecontroleerd. De uitkomst zegt niets definitiefs over bouwkundige veiligheid, het naleven van regels, de financiële positie of de vraag of jullie reserve genoeg is.';

const VOLGORDE = [1, 5, 4, 7, 8, 3, 2, 6];

export const leegCheck = () => CHECK.map(() => null);

/** Maximaal drie eerste stappen, in een vaste en herhaalbare volgorde. */
export function prioriteiten(antwoorden) {
  const van = (nr) => antwoorden[nr - 1];
  const kies = (keuze, nrs = VOLGORDE) => nrs.filter((nr) => van(nr) === keuze);
  const eerst = [1, 5];
  const rest = VOLGORDE.filter((nr) => !eerst.includes(nr));
  return [
    ...kies('nee', eerst),
    ...kies('deels', eerst),
    ...kies('nee', rest),
    ...kies('deels', rest),
    ...kies('onbekend'),
  ].slice(0, 3);
}

export function telCheck(antwoorden) {
  if (antwoorden.some((a) => a === null)) return null;
  const aantal = (id) => antwoorden.filter((a) => GROEP[a].id === id).length;
  const telling = { orde: aantal('orde'), aandacht: aantal('aandacht'), uitzoeken: aantal('uitzoeken') };
  const beoordeeld = telling.orde + telling.aandacht + telling.uitzoeken;
  return {
    ...telling,
    beoordeeld,
    zonderBoekjaar: beoordeeld < CHECK.length,
    allesOnbekend: telling.uitzoeken === beoordeeld,
    allesOpOrde: telling.orde === beoordeeld,
    stappen: prioriteiten(antwoorden),
  };
}

export const tellingTekst = (t) =>
  `${t.orde} op orde · ${t.aandacht} ${t.aandacht === 1 ? 'aandachtspunt' : 'aandachtspunten'} · ${t.uitzoeken} nog uitzoeken`;

export function kop(t) {
  if (t.allesOnbekend) return 'Er is nog te weinig informatie om een beeld te geven';
  if (t.allesOpOrde) return 'Jullie hebben de basis op orde, volgens jullie antwoorden';
  if (t.aandacht === 0) return 'Er zijn nog een paar dingen uit te zoeken';
  return 'Hier kunnen jullie mee aan de slag';
}

export function toelichting(t) {
  const delen = [];
  if (t.allesOnbekend) delen.push('Dat zegt niets over jullie financiën. Zoek eerst de stukken hieronder op en doe de check daarna opnieuw.');
  else if (t.allesOpOrde) delen.push('Mooi. Dit is geen keurmerk, wel een goede reden om het zo te houden.');
  else if (t.aandacht === 0) delen.push('Ontbrekende informatie is geen tekort. Hieronder staat per onderwerp waar je het antwoord vindt.');
  else delen.push('Begin met de eerste stappen hieronder. De rest kan daarna.');
  if (t.zonderBoekjaar) delen.push('Jullie hebben nog geen afgesloten boekjaar. Daarom tellen de jaarstukken niet mee en gaat de telling over zeven vragen.');
  return delen.join(' ');
}

/**
 * Hulp voor een slapende VvE. Telt nooit mee in de uitkomst.
 * stil: de bezoeker geeft zelf aan dat de VvE stilligt. Anders pas bij twee signalen samen:
 * zowel bevoegdheden als jaarstukken met 'Nee'. Eén antwoord bewijst geen inactiviteit.
 */
export function herstartHulp(antwoorden, stil = false) {
  if (stil) {
    return {
      soort: 'advies',
      kop: 'Jullie VvE ligt stil. Zo begin je opnieuw',
      tekst: 'Verzamel samen met de andere eigenaren de splitsingsakte, de laatste besluiten, de inschrijving bij de KvK en de bankgegevens. Breng daarna in kaart welke cijfers ontbreken. Storm kan helpen met de administratie en de eerste begroting.',
    };
  }
  if (antwoorden[0] === 'nee' && antwoorden[5] === 'nee') {
    return {
      soort: 'verwijzing',
      kop: 'Ligt jullie VvE stil?',
      tekst: 'Zo pakken jullie de draad weer op: breng eerst de stukken, de rollen en de rekeningen in kaart. Is jullie VvE wel actief? Dan kun je dit overslaan.',
    };
  }
  return null;
}

/** Verwijzing naar uitleg op de pagina bij een open punt. Telt niet mee en noemt geen betaalde keuze. */
export function uitlegLink(nr, antwoord) {
  if (antwoord === 'ja') return null;
  if (nr === 6) return { href: '#bestuur-3', tekst: 'Bekijk een voorbeeld van de jaarstukken' };
  if (nr === 3) return { href: '#vergadering', tekst: 'Lees hoe je de vergadering aanpakt' };
  return null;
}

/** Platte tekst, bruikbaar als afdrukken op het apparaat niet lukt. */
export function tekstSamenvatting(antwoorden, datum, stil = false) {
  const t = telCheck(antwoorden);
  const r = ['VvE-gezondheidscheck', datum, '', kop(t), tellingTekst(t), toelichting(t), ''];
  if (t.stappen.length) {
    r.push('EERSTE STAPPEN');
    t.stappen.forEach((nr, i) => r.push(`${i + 1}. ${CHECK[nr - 1].onderwerp}: ${CHECK[nr - 1][antwoorden[nr - 1]]}`));
  } else r.push('VOOR DE VOLGENDE VERGADERING', TIP_ALLES_OP_ORDE);
  const hulp = herstartHulp(antwoorden, stil);
  if (hulp) r.push('', hulp.kop.toUpperCase(), hulp.tekst);
  r.push('', 'ALLE ANTWOORDEN');
  CHECK.forEach((q, i) => r.push(`${q.nr}. ${q.onderwerp} (${LABELS[antwoorden[i]]}): ${GROEP[antwoorden[i]].titel}. ${q[antwoorden[i]]}`));
  r.push('', BEPERKING);
  return r.join('\n');
}
