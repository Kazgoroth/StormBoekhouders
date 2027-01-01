// Hulp bij de ledenvergadering: vier keuzes, per VvE en per keer. Zonder weergave of DOM.
import { CONFIG } from './config.js';
import { deelAfgerond, euro } from './format.js';

const V = CONFIG.prijs.vergaderCent;

export const VERGADER = {
  zelf: {
    label: 'Zelf vergaderen', cent: 0, kort: 'Met een voorbeeldagenda en besluitenlijst',
    wat: 'Financiële stukken, een voorbeeldagenda en een besluitenlijst. Jullie leiden de vergadering en notuleren zelf.',
  },
  uitleg: {
    label: 'Rob licht de cijfers toe', cent: V.uitleg, kort: 'Maximaal 30 minuten online, jullie notuleren zelf',
    wat: 'Maximaal 30 minuten online tijdens de ALV. Jullie leiden de vergadering en notuleren zelf.',
  },
  online: {
    label: 'Online begeleiding', cent: V.online, kort: 'Maximaal 60 minuten, met conceptnotulen',
    wat: 'Korte afstemming vooraf, maximaal 60 minuten begeleiding en beknopte conceptnotulen met besluiten, stemuitslagen en acties. Inclusief één gebundelde correctieronde.',
  },
  locatie: {
    label: 'Begeleiding op locatie', cent: V.locatie, kort: 'Maximaal 60 minuten, met conceptnotulen, regio Rotterdam en Capelle',
    wat: 'Dezelfde begeleiding in de regio Rotterdam en Capelle aan den IJssel. Tot 30 minuten retourreis vanaf het afgesproken vertrekpunt is inbegrepen.',
  },
};

export const MAX_VERGADERINGEN = 2;
export const prijsTekst = (k) => `${euro(VERGADER[k].cent)}${VERGADER[k].cent ? '' : ' extra'}`;

/** Som van de gekozen vergaderingen. Een onbekende keuze is een programmeerfout, geen nul. */
export function begeleidingCent(keuzes) {
  if (keuzes.length > MAX_VERGADERINGEN) throw new RangeError('Te veel vergaderingen');
  return keuzes.reduce((som, k) => som + VERGADER[k].cent, 0);
}

/** "Online begeleiding, € 149". Scherm, afdruk, tekstversie en aanvraag gebruiken dezelfde regels. */
export const vergaderRegels = (keuzes) => keuzes.map((k, i) => ({
  label: keuzes.length > 1 ? `Vergadering ${i + 1}` : 'Hulp bij de vergadering', waarde: `${VERGADER[k].label}, ${prijsTekst(k)}`,
}));

/** Alleen een illustratie per woning, geen bedrag dat Storm of de VvE int. */
export function perWoningTekst(keuzes, woningen) {
  const som = begeleidingCent(keuzes);
  if (!som) return '';
  const meer = keuzes.filter((k) => VERGADER[k].cent).length > 1;
  return `${meer ? 'Deze vergaderingen kosten' : 'Deze vergadering kost'} samen ${euro(som)}. Bij een gelijke verdeling is dat ongeveer ${euro(deelAfgerond(som, woningen), true)} per woning, ${meer ? 'voor allebei samen' : 'één keer'}.`;
}
