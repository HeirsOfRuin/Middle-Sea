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

/** The good each province is known for; a province not listed yields grain. */
export const GOOD_OF = {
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
  // Provinces only 1347 has (src/data/era1347.js ADDED). JUDGEMENT, as above: Caffa the end of the
  // Mongol road, Chios its mastic and Phocaea's alum, Bosnia its silver mines (as iron).
  caffa: 'silk', pera: 'cloth', chios: 'alum', ragusa: 'salt', calais: 'wool', rhodes: 'wine', bosnia: 'iron',
  moscow: 'furs', nizhny_novgorod: 'furs', silesia: 'cloth',
};

/** The great routes: hubs at each end (and any between), the provinces they pass through, and
 *  whether its goods go by ship (sea and river) or by caravan (land): what a realm's upgrade on
 *  the route is called (routes.js lanes). */
export const ROUTES = [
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
