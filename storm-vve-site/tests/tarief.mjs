// Onafhankelijk overgenomen uit de prijslijst 2027, dus niet uit src/js/config.js.
// woningen, per maand, 12 maanden, eerste 12 maanden inclusief inrichting (hele euro's)
export const TARIEF = [
  [2, 49, 588, 783], [3, 49, 588, 783], [4, 59, 708, 903], [5, 65, 780, 975], [6, 69, 828, 1023], [7, 75, 900, 1095], [8, 79, 948, 1143],
  [9, 85, 1020, 1215], [10, 89, 1068, 1263], [11, 93, 1116, 1311], [12, 97, 1164, 1359], [13, 101, 1212, 1407], [14, 105, 1260, 1455],
  [15, 109, 1308, 1503], [16, 113, 1356, 1551], [17, 117, 1404, 1599], [18, 121, 1452, 1647], [19, 125, 1500, 1695], [20, 129, 1548, 1743],
];
export const inEuro = (n) => `€ ${String(n).replace(/(\d)(\d{3})$/, '$1.$2')}`;
