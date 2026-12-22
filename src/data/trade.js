import { ERA, onEra } from './era.js';

// Goods and routes (docs/FRAME-trade.md, approved 2026-11-29). The author: "Trade is hollow,
// building is near the only thing you can do."
//
// Each province yields one good; a good sets what a route through it is worth, not stock anyone
// manages. A route runs between hubs (the provinces marked hub in era1100.js) through the land
// and sea between them; its worth is the goods along it, and it is cut while realms along it are
// at war with each other or a province on it is occupied.
//
// JUDGEMENT, not sourced: which good each province is remembered for c. 1100, and the routes as
// the great lines of the age (the Adriatic run, the Levant run, the Nile, the end of the Silk
// Road, the Gulf, the Varangian road, the road to the Champagne fairs, the northern seas, the
// African coast). docs/HISTORY.md §3 records this.

/** What a good is worth on a route, in gold a turn before the route's share is taken. */
export const GOODS = {
  grain: 1, timber: 1, wool: 1, oil: 1.2, wine: 1.3, salt: 1.3, fish: 1, iron: 1.5, horses: 1.5,
  furs: 2, amber: 2, cloth: 2, alum: 2, glass: 2, sugar: 2.5, silk: 3, spice: 3, paper: 2,
};

/** The good each province is known for; a province not listed yields grain. 1100's here; 1347
 *  adds its own below, and GOOD_OF is the era's. */
const G1100 = {
  coimbra: 'salt', leon: 'wool', burgos: 'wool', toledo: 'iron', zaragoza: 'oil', barcelona: 'cloth', valencia: 'paper',
  cordoba: 'oil', seville: 'oil', granada: 'silk', fez: 'cloth', marrakesh: 'sugar', tlemcen: 'horses',
  mahdia: 'oil', tripolitania: 'salt', barqa: 'horses', alexandria: 'spice', cairo: 'sugar', qus: 'spice',
  ascalon: 'wine', acre: 'glass', tyre: 'glass', tripoli: 'silk', damascus: 'cloth', homs: 'cloth', aleppo: 'silk',
  antioch: 'silk', edessa: 'grain', mosul: 'cloth', baghdad: 'paper', basra: 'spice', isfahan: 'silk', rayy: 'silk',
  tabriz: 'silk', tbilisi: 'wine', kutaisi: 'timber', konya: 'horses', sivas: 'horses', malatya: 'iron', cilicia: 'iron',
  trebizond: 'silk', nicaea: 'oil', smyrna: 'alum', constantinople: 'silk', thessalonica: 'cloth', thebes: 'silk',
  crete: 'wine', cyprus: 'sugar', crimea: 'fish', paristrion: 'grain', venice: 'glass', genoa: 'cloth', pisa: 'iron',
  sardinia: 'salt', lombardy: 'cloth', tuscany: 'wine', rome: 'grain', naples: 'wine', apulia: 'oil', palermo: 'sugar',
  syracuse: 'grain', calabria: 'silk', paris: 'grain', champagne: 'cloth', burgundy: 'wine', flanders: 'cloth',
  normandy: 'grain', aquitaine: 'wine', toulouse: 'wine', provence: 'salt', london: 'wool', wessex: 'wool', york: 'wool',
  bohemia: 'iron', austria: 'salt', saxony: 'iron', pomerania: 'amber', kiev: 'furs', chernigov: 'furs', novgorod: 'furs',
  polotsk: 'furs', smolensk: 'furs', denmark: 'fish', norway: 'fish', sweden: 'iron', cumania: 'horses', dalmatia: 'salt',
  transylvania: 'salt', alfold: 'horses',
};
const G1347 = {
  ...G1100,
  // Provinces only 1347 has (src/data/era1347.js ADDED), and those its routes reach that 1100's
  // did not. JUDGEMENT, as above: Caffa the end of the Mongol road, Chios its mastic and
  // Phocaea's alum, Bosnia its silver mines (as iron), Sijilmasa the gold of Mali (as spice).
  caffa: 'silk', pera: 'cloth', chios: 'alum', ragusa: 'salt', calais: 'wool', rhodes: 'wine', bosnia: 'iron',
  moscow: 'furs', nizhny_novgorod: 'furs', silesia: 'cloth', sijilmasa: 'spice', scania: 'fish', prussia: 'amber',
  livonia: 'furs', gibraltar: 'salt', lisbon: 'wine', mallorca: 'salt', erzurum: 'horses',
};

/** The era's goods by province, filled in place when the era changes. */
export const GOOD_OF = {};

/** The great routes: hubs at each end (and any between), the provinces they pass through, and
 *  whether its goods go by ship (sea and river) or by caravan (land): what a realm's upgrade on
 *  the route is called (routes.js lanes). */
const R1100 = [
  { id: 'adriatic', name: 'The Adriatic run', by: 'sea', path: ['venice', 'dalmatia', 'dyrrachium', 'thebes', 'constantinople'] },
  { id: 'levant', name: 'The Levant run', by: 'sea', path: ['genoa', 'pisa', 'naples', 'palermo', 'crete', 'cyprus', 'acre'] },
  { id: 'nile', name: 'The Nile and the Red Sea', by: 'sea', path: ['alexandria', 'cairo', 'qus'] },
  { id: 'silk', name: "The Silk Road's end", by: 'land', path: ['baghdad', 'mosul', 'edessa', 'aleppo', 'antioch'] },
  { id: 'gulf', name: 'The Gulf and Persia', by: 'land', path: ['basra', 'baghdad', 'hamadan', 'rayy', 'isfahan'] },
  { id: 'varangian', name: 'The Varangian road', by: 'sea', path: ['novgorod', 'smolensk', 'kiev', 'crimea', 'constantinople'] },
  { id: 'champagne', name: 'The road to the fairs', by: 'land', path: ['genoa', 'lombardy', 'burgundy', 'champagne', 'flanders'] },
  { id: 'north', name: 'The northern seas', by: 'sea', path: ['flanders', 'london', 'denmark', 'sweden', 'novgorod'] },
  { id: 'africa', name: 'The African coast', by: 'sea', path: ['palermo', 'mahdia', 'tripolitania', 'barqa', 'alexandria'] },
];
// The routes of 1347 (2026-12-22, the author: "build up the other systems needed for the era").
// JUDGEMENT, from memory, as 1100's: the fairs of Champagne had given way to the sea, the
// Varangian road to the Genoese Black Sea, the crusader ports to Venice's spice run at
// Alexandria; the Hanse held the north and Tabriz the end of the Mongol silk road. Syria's road
// and the Levant run stay: the Mamluks' Aleppo and Beirut traded on (a first read without them
// put the Mamluks at 2.5%, KILLGATE R33). A route kept
// from 1100 keeps its id, so a save's ships and ventures on it stay where they were.
const R1347 = [
  { id: 'adriatic', name: 'The Adriatic run', by: 'sea', path: ['venice', 'dalmatia', 'ragusa', 'dyrrachium', 'thebes', 'constantinople'] },
  { id: 'spice', name: 'The spice galleys', by: 'sea', path: ['venice', 'apulia', 'crete', 'alexandria'] },
  // Acre fell in 1291; it stands for Beirut, where the Venetians and Genoese bought Damascus's spice.
  { id: 'levant', name: 'The Levant run', by: 'sea', path: ['genoa', 'pisa', 'naples', 'palermo', 'crete', 'rhodes', 'cyprus', 'acre'] },
  { id: 'silk', name: 'The Syrian road', by: 'land', path: ['baghdad', 'mosul', 'edessa', 'aleppo', 'antioch'] },
  { id: 'nile', name: 'The Nile and the Red Sea', by: 'sea', path: ['alexandria', 'cairo', 'qus'] },
  { id: 'blacksea', name: 'The Black Sea', by: 'sea', path: ['caffa', 'pera', 'constantinople', 'gallipoli', 'chios'] },
  { id: 'tabriz', name: 'The Tabriz road', by: 'land', path: ['tabriz', 'ani', 'erzurum', 'trebizond'] },
  { id: 'gulf', name: 'The Gulf and Persia', by: 'land', path: ['basra', 'baghdad', 'hamadan', 'rayy', 'isfahan'] },
  { id: 'galleys', name: 'The galleys to Flanders', by: 'sea', path: ['genoa', 'barcelona', 'mallorca', 'gibraltar', 'lisbon', 'flanders'] },
  { id: 'north', name: 'The Hanse', by: 'sea', path: ['flanders', 'london', 'saxony', 'scania', 'prussia', 'livonia', 'novgorod'] },
  { id: 'africa', name: 'The African coast', by: 'sea', path: ['palermo', 'mahdia', 'tripolitania', 'barqa', 'alexandria'] },
  { id: 'gold', name: 'The gold road', by: 'land', path: ['sijilmasa', 'fez', 'tlemcen'] },
];
/** The era's routes, filled in place when the era changes (as advances.js). */
export const ROUTES = [];
onEra(() => {
  const late = ERA.id === 'era1347';
  ROUTES.length = 0; ROUTES.push(...(late ? R1347 : R1100));
  for (const k of Object.keys(GOOD_OF)) delete GOOD_OF[k];
  Object.assign(GOOD_OF, late ? G1347 : G1100);
});
