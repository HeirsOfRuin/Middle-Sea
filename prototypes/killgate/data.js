// The kill gate's world: the map of 1100 and every tuned number.
//
// HISTORY: who held what in 1100 and the six playable rulers' ages and families were
// checked on 2026-11-28 against tertiary sources; docs/HISTORY.md lists each claim, its
// source and how far it is checked. Rulers' abilities, every province's wealth and walls,
// and the faith and tongue of each province's people are still judgement, not sourced.
// Every number in D is TUNED, NOT SOURCED.
//
// Provinces carry the location of their main town (lat, lon). Land links are worked
// out from distance (D.linkKm), and the sea lanes that distance misses are listed in
// SEA. The model refuses a map that is not connected.

// [id, lat, lon, holder in 1100, faith, culture, wealth (1-6), walls (0-4), flags]
export const PROVINCES = [
  // Iberia and the Maghreb
  ['coimbra', 40.2, -8.4, 'castile', 'latin', 'iberian', 2, 1],
  ['leon', 42.6, -5.6, 'castile', 'latin', 'iberian', 2, 1],
  ['burgos', 42.3, -3.7, 'castile', 'latin', 'iberian', 2, 1],
  ['toledo', 39.9, -4.0, 'castile', 'latin', 'iberian', 3, 2],
  ['pamplona', 42.8, -1.6, 'aragon', 'latin', 'iberian', 1, 1],
  ['huesca', 42.1, -0.4, 'aragon', 'latin', 'iberian', 1, 1],
  ['zaragoza', 41.6, -0.9, 'hud', 'sunni', 'andalusi', 3, 2],
  ['barcelona', 41.4, 2.2, 'barcelona', 'latin', 'occitan', 2, 2],
  ['valencia', 39.5, -0.4, 'valencia', 'sunni', 'andalusi', 2, 2],
  ['cordoba', 37.9, -4.8, 'almoravid', 'sunni', 'andalusi', 3, 2],
  ['seville', 37.4, -6.0, 'almoravid', 'sunni', 'andalusi', 3, 2],
  ['granada', 37.2, -3.6, 'almoravid', 'sunni', 'andalusi', 2, 2],
  ['fez', 34.0, -5.0, 'almoravid', 'sunni', 'berber', 2, 1],
  ['marrakesh', 31.6, -8.0, 'almoravid', 'sunni', 'berber', 2, 2],
  ['tlemcen', 34.9, -1.3, 'almoravid', 'sunni', 'berber', 1, 1],
  ['algiers', 36.7, 3.1, 'hammadid', 'sunni', 'berber', 1, 1],
  ['bejaia', 36.75, 5.1, 'hammadid', 'sunni', 'berber', 2, 2],
  ['constantine', 36.4, 6.6, 'hammadid', 'sunni', 'berber', 1, 1],
  ['mahdia', 35.5, 11.0, 'zirid', 'sunni', 'arab', 2, 2],
  ['tripolitania', 32.9, 13.2, 'zirid', 'sunni', 'berber', 1, 1],
  ['barqa', 32.1, 20.1, 'fatimid', 'sunni', 'arab', 1, 1],
  // Egypt and the Levant
  ['alexandria', 31.2, 29.9, 'fatimid', 'sunni', 'egyptian', 4, 2, 'hub'],
  ['cairo', 30.0, 31.2, 'fatimid', 'sunni', 'egyptian', 5, 3, 'holy'],
  ['qus', 26.0, 32.7, 'fatimid', 'sunni', 'egyptian', 2, 1],
  ['ascalon', 31.7, 34.6, 'fatimid', 'sunni', 'arab', 2, 2],
  ['jerusalem', 31.8, 35.2, 'jerusalem', 'orthodox', 'arab', 3, 2, 'holy'],
  ['jaffa', 32.1, 34.8, 'jerusalem', 'sunni', 'arab', 1, 1],
  ['acre', 32.9, 35.1, 'fatimid', 'sunni', 'arab', 2, 2, 'hub'],
  ['tyre', 33.3, 35.2, 'fatimid', 'sunni', 'arab', 2, 3],
  ['tripoli', 34.4, 35.8, 'ammar', 'sunni', 'arab', 2, 3],
  ['damascus', 33.5, 36.3, 'damascus', 'sunni', 'arab', 3, 2],
  ['homs', 34.7, 36.7, 'homs', 'sunni', 'arab', 2, 1],
  ['aleppo', 36.2, 37.2, 'aleppo', 'sunni', 'arab', 3, 2, 'hub'],
  ['antioch', 36.2, 36.2, 'antioch', 'orthodox', 'greek', 3, 3],
  ['edessa', 37.2, 38.8, 'edessa', 'orthodox', 'armenian', 2, 2],
  // Mesopotamia, Persia, the Caucasus
  ['mosul', 36.3, 43.1, 'seljuk', 'sunni', 'arab', 3, 2],
  ['baghdad', 33.3, 44.4, 'seljuk', 'sunni', 'arab', 4, 2, 'hub', 'holy'],
  ['basra', 30.5, 47.8, 'seljuk', 'sunni', 'arab', 2, 1, 'hub'],
  ['isfahan', 32.7, 51.7, 'seljuk', 'sunni', 'persian', 4, 2],
  ['hamadan', 34.8, 48.5, 'seljuk', 'sunni', 'persian', 2, 1],
  ['rayy', 35.6, 51.4, 'seljuk', 'sunni', 'persian', 3, 1],
  ['tabriz', 38.1, 46.3, 'seljuk', 'sunni', 'persian', 2, 1],
  ['ani', 40.5, 43.6, 'seljuk', 'orthodox', 'armenian', 2, 2],
  ['tbilisi', 41.7, 44.8, 'seljuk', 'orthodox', 'georgian', 2, 2],
  ['kutaisi', 42.3, 42.7, 'georgia', 'orthodox', 'georgian', 2, 2],
  // Anatolia
  ['konya', 37.9, 32.5, 'rum', 'sunni', 'turkic', 2, 2],
  ['ancyra', 39.9, 32.9, 'rum', 'orthodox', 'greek', 2, 1],
  ['aksaray', 38.4, 34.0, 'rum', 'sunni', 'turkic', 2, 1],
  ['amorium', 39.0, 31.3, 'rum', 'orthodox', 'greek', 1, 1],
  ['caesarea', 38.7, 35.5, 'danishmend', 'sunni', 'turkic', 2, 1],
  ['sivas', 39.7, 37.0, 'danishmend', 'sunni', 'turkic', 2, 2],
  ['malatya', 38.4, 38.3, 'melitene', 'orthodox', 'armenian', 2, 2],
  ['cilicia', 37.0, 35.3, 'cilicia', 'orthodox', 'armenian', 2, 2],
  ['trebizond', 41.0, 39.7, 'byz', 'orthodox', 'greek', 2, 2],
  ['nicaea', 40.4, 29.7, 'byz', 'orthodox', 'greek', 3, 2],
  ['smyrna', 38.4, 27.1, 'byz', 'orthodox', 'greek', 2, 1],
  ['attaleia', 36.9, 30.7, 'byz', 'orthodox', 'greek', 2, 2],
  // The Balkans and the islands
  ['constantinople', 41.0, 29.0, 'byz', 'orthodox', 'greek', 6, 4, 'hub', 'holy'],
  ['thessalonica', 40.6, 22.9, 'byz', 'orthodox', 'greek', 3, 2],
  ['thebes', 38.3, 23.3, 'byz', 'orthodox', 'greek', 2, 1],
  ['dyrrachium', 41.3, 19.4, 'byz', 'orthodox', 'greek', 2, 3],
  ['crete', 35.3, 25.1, 'byz', 'orthodox', 'greek', 2, 1],
  ['cyprus', 35.1, 33.4, 'byz', 'orthodox', 'greek', 2, 1],
  ['sofia', 42.7, 23.3, 'byz', 'orthodox', 'south_slav', 2, 1],
  ['paristrion', 44.1, 27.3, 'byz', 'orthodox', 'south_slav', 1, 1],
  ['crimea', 44.6, 33.5, 'byz', 'orthodox', 'greek', 1, 1],
  ['raska', 43.1, 20.5, 'serbia', 'orthodox', 'south_slav', 1, 2],
  // Hungary and Croatia
  ['esztergom', 47.8, 18.7, 'hungary', 'latin', 'magyar', 3, 2],
  ['alfold', 47.0, 20.5, 'hungary', 'latin', 'magyar', 3, 1],
  ['transylvania', 46.8, 23.6, 'hungary', 'latin', 'magyar', 2, 1],
  ['slavonia', 45.8, 16.0, 'hungary', 'latin', 'south_slav', 1, 1],
  ['dalmatia', 43.5, 16.4, 'croatia', 'latin', 'south_slav', 2, 2],
  // Italy
  ['venice', 45.4, 12.3, 'venice', 'latin', 'italian', 4, 3, 'hub'],
  ['genoa', 44.4, 8.9, 'genoa', 'latin', 'italian', 3, 2, 'hub'],
  ['pisa', 43.7, 10.4, 'pisa', 'latin', 'italian', 3, 2],
  ['sardinia', 40.0, 9.0, 'sardinia', 'latin', 'italian', 1, 1],
  ['lombardy', 45.5, 9.2, 'hre', 'latin', 'italian', 3, 2],
  ['tuscany', 43.8, 11.3, 'tuscany', 'latin', 'italian', 3, 2],
  ['rome', 41.9, 12.5, 'papacy', 'latin', 'italian', 3, 2, 'holy'],
  ['naples', 40.9, 14.3, 'capua', 'latin', 'italian', 2, 2],
  ['apulia', 41.1, 16.9, 'apulia', 'latin', 'italian', 3, 2],
  ['calabria', 38.9, 16.6, 'sicily', 'orthodox', 'greek', 2, 1],
  ['palermo', 38.1, 13.4, 'sicily', 'sunni', 'arab', 4, 2, 'hub'],
  ['syracuse', 37.1, 15.3, 'sicily', 'orthodox', 'greek', 2, 2],
  // France
  ['paris', 48.9, 2.3, 'france', 'latin', 'frankish', 3, 2],
  ['orleans', 47.9, 1.9, 'france', 'latin', 'frankish', 2, 1],
  ['normandy', 49.4, 1.1, 'normandy', 'latin', 'frankish', 3, 2],
  ['brittany', 48.1, -1.7, 'brittany', 'latin', 'breton', 1, 1],
  ['flanders', 51.0, 3.2, 'flanders', 'latin', 'frankish', 3, 2, 'hub'],
  ['champagne', 48.3, 4.1, 'champagne', 'latin', 'frankish', 3, 1],
  ['burgundy', 47.3, 5.0, 'burgundy', 'latin', 'frankish', 2, 1],
  ['aquitaine', 45.5, 0.0, 'aquitaine', 'latin', 'occitan', 3, 2],
  ['toulouse', 43.6, 1.4, 'toulouse', 'latin', 'occitan', 3, 2],
  ['provence', 43.5, 5.4, 'provence', 'latin', 'occitan', 2, 1],
  // Britain
  ['london', 51.5, -0.1, 'england', 'latin', 'english', 3, 2],
  ['wessex', 51.1, -1.3, 'england', 'latin', 'english', 2, 2],
  ['york', 54.0, -1.1, 'england', 'latin', 'english', 2, 2],
  ['wales', 52.3, -3.7, 'wales', 'latin', 'celtic', 1, 1],
  ['scotland', 56.0, -3.5, 'scotland', 'latin', 'celtic', 1, 1],
  // The Empire, Bohemia, Poland
  ['lorraine', 50.8, 6.1, 'hre', 'latin', 'german', 2, 2],
  ['franconia', 50.0, 8.3, 'hre', 'latin', 'german', 3, 2],
  ['saxony', 52.3, 10.5, 'hre', 'latin', 'german', 2, 1],
  ['bavaria', 48.1, 11.6, 'hre', 'latin', 'german', 2, 1],
  ['swabia', 48.5, 9.0, 'hre', 'latin', 'german', 2, 1],
  ['austria', 48.2, 16.4, 'hre', 'latin', 'german', 1, 1],
  ['bohemia', 50.1, 14.4, 'bohemia', 'latin', 'west_slav', 2, 2],
  ['krakow', 50.1, 19.9, 'poland', 'latin', 'west_slav', 2, 1],
  ['greater_poland', 52.4, 16.9, 'poland', 'latin', 'west_slav', 2, 1],
  ['pomerania', 53.9, 14.5, 'pomerania', 'pagan', 'west_slav', 1, 1],
  // The Rus and the steppe
  ['kiev', 50.4, 30.5, 'kiev', 'orthodox', 'rus', 4, 2, 'hub'],
  ['volhynia', 50.8, 25.3, 'kiev', 'orthodox', 'rus', 2, 1],
  ['chernigov', 51.5, 31.3, 'chernigov', 'orthodox', 'rus', 2, 1],
  ['pereyaslavl', 50.1, 31.5, 'pereyaslavl', 'orthodox', 'rus', 2, 1],
  ['smolensk', 54.8, 32.0, 'pereyaslavl', 'orthodox', 'rus', 2, 1],
  ['suzdal', 56.4, 40.4, 'pereyaslavl', 'orthodox', 'rus', 2, 1],
  ['novgorod', 58.5, 31.3, 'pereyaslavl', 'orthodox', 'rus', 3, 1, 'hub'],
  ['polotsk', 55.5, 28.8, 'polotsk', 'orthodox', 'rus', 1, 1],
  ['galicia', 49.8, 24.0, 'galicia', 'orthodox', 'rus', 2, 1],
  ['cumania', 47.0, 35.0, 'cumans', 'pagan', 'cuman', 1, 0],
  // Scandinavia
  ['denmark', 55.6, 12.1, 'denmark', 'latin', 'norse', 2, 1],
  ['norway', 63.4, 10.4, 'norway', 'latin', 'norse', 1, 1],
  ['sweden', 59.9, 17.6, 'sweden', 'latin', 'norse', 1, 1],
];

// Sea lanes and long land roads the distance rule misses.
export const SEA = [
  ['tripolitania', 'barqa'], ['barqa', 'alexandria'], ['seville', 'marrakesh'], ['granada', 'fez'],
  ['norway', 'sweden'], ['denmark', 'sweden'], ['sweden', 'novgorod'], ['suzdal', 'smolensk'],
  ['rayy', 'tabriz'], ['isfahan', 'basra'], ['mahdia', 'palermo'], ['venice', 'dyrrachium'],
  ['venice', 'dalmatia'], ['crete', 'alexandria'], ['cyprus', 'acre'], ['london', 'flanders'],
  ['wessex', 'normandy'], ['genoa', 'barcelona'], ['denmark', 'pomerania'], ['crimea', 'trebizond'],
  ['crimea', 'constantinople'], ['qus', 'cairo'], ['palermo', 'calabria'],
  ['tlemcen', 'algiers'], ['constantine', 'mahdia'], ['baghdad', 'basra'], ['baghdad', 'hamadan'],
  ['sardinia', 'pisa'], ['sardinia', 'genoa'], ['cumania', 'pereyaslavl'], ['cumania', 'kiev'],
  ['constantinople', 'thessalonica'], ['constantinople', 'sofia'], ['scotland', 'york'],
];

// Holy places: holding one of your own faith steadies the ruler (D.holyAuth a winter)
// and draws the armies of every faith that wants it.
export const HOLY = {
  jerusalem: ['latin', 'orthodox', 'sunni', 'shia'],
  rome: ['latin'],
  constantinople: ['orthodox'],
  baghdad: ['sunni'],
  cairo: ['shia'],
};

// Realms in 1100. faith/culture are the ruling house's. over = the realm it is bound to
// (a vassal or tributary). The six playable houses carry their ruler as remembered;
// every other ruler is drawn from the seed. [age, martial, stewardship, diplomacy],
// kids as [age, 'm'|'f'], kin = collateral heirs, auth = authority in 1100.
export const REALMS = {
  byz: { faith: 'orthodox', culture: 'greek', capital: 'constantinople', auth: 60,
    ruler: [43, 7, 7, 8], spouse: 34, kids: [[17, 'f'], [15, 'f'], [13, 'm'], [9, 'm'], [7, 'm'], [4, 'f']], kin: 2 },
  castile: { faith: 'latin', culture: 'iberian', capital: 'toledo', auth: 62,
    ruler: [60, 7, 5, 6], spouse: 30, kids: [[20, 'f'], [7, 'm']], kin: 1 },
  sicily: { faith: 'latin', culture: 'frankish', capital: 'palermo', auth: 66,
    ruler: [69, 8, 7, 6], spouse: 25, kids: [[7, 'm'], [4, 'm']], kin: 2 },
  rum: { faith: 'sunni', culture: 'turkic', capital: 'konya', auth: 50,
    ruler: [21, 8, 5, 4], spouse: 18, kids: [[2, 'm']], kin: 1 },
  jerusalem: { faith: 'latin', culture: 'frankish', capital: 'jerusalem', auth: 45,
    ruler: [42, 8, 5, 5], spouse: 30, kids: [], kin: 1 },
  hungary: { faith: 'latin', culture: 'magyar', capital: 'esztergom', auth: 55,
    ruler: [30, 5, 7, 6], spouse: 22, kids: [], kin: 1 },

  aragon: { faith: 'latin', culture: 'iberian', capital: 'huesca' },
  hud: { faith: 'sunni', culture: 'andalusi', capital: 'zaragoza' },
  barcelona: { faith: 'latin', culture: 'occitan', capital: 'barcelona' },
  almoravid: { faith: 'sunni', culture: 'berber', capital: 'marrakesh', auth: 65 },
  hammadid: { faith: 'sunni', culture: 'berber', capital: 'bejaia' },
  valencia: { faith: 'latin', culture: 'iberian', capital: 'valencia' },
  homs: { faith: 'sunni', culture: 'turkic', capital: 'homs' },
  sardinia: { faith: 'latin', culture: 'italian', capital: 'sardinia' },
  capua: { faith: 'latin', culture: 'frankish', capital: 'naples' },
  provence: { faith: 'latin', culture: 'occitan', capital: 'provence' },
  zirid: { faith: 'sunni', culture: 'arab', capital: 'mahdia' },
  fatimid: { faith: 'shia', culture: 'arab', capital: 'cairo', auth: 40 },
  ammar: { faith: 'shia', culture: 'arab', capital: 'tripoli' },
  damascus: { faith: 'sunni', culture: 'turkic', capital: 'damascus' },
  aleppo: { faith: 'sunni', culture: 'turkic', capital: 'aleppo' },
  antioch: { faith: 'latin', culture: 'frankish', capital: 'antioch' },
  edessa: { faith: 'latin', culture: 'frankish', capital: 'edessa' },
  seljuk: { faith: 'sunni', culture: 'turkic', capital: 'isfahan', auth: 35 },
  georgia: { faith: 'orthodox', culture: 'georgian', capital: 'kutaisi' },
  danishmend: { faith: 'sunni', culture: 'turkic', capital: 'sivas' },
  melitene: { faith: 'orthodox', culture: 'armenian', capital: 'malatya' },
  cilicia: { faith: 'orthodox', culture: 'armenian', capital: 'cilicia' },
  serbia: { faith: 'orthodox', culture: 'south_slav', capital: 'raska', over: 'byz' },
  croatia: { faith: 'latin', culture: 'south_slav', capital: 'dalmatia' },
  venice: { faith: 'latin', culture: 'italian', capital: 'venice' },
  genoa: { faith: 'latin', culture: 'italian', capital: 'genoa' },
  pisa: { faith: 'latin', culture: 'italian', capital: 'pisa' },
  hre: { faith: 'latin', culture: 'german', capital: 'franconia', auth: 35 },
  tuscany: { faith: 'latin', culture: 'italian', capital: 'tuscany', over: 'hre' },
  papacy: { faith: 'latin', culture: 'italian', capital: 'rome' },
  apulia: { faith: 'latin', culture: 'frankish', capital: 'apulia' },
  france: { faith: 'latin', culture: 'frankish', capital: 'paris', auth: 40 },
  normandy: { faith: 'latin', culture: 'frankish', capital: 'normandy', over: 'france' },
  brittany: { faith: 'latin', culture: 'breton', capital: 'brittany', over: 'france' },
  flanders: { faith: 'latin', culture: 'frankish', capital: 'flanders', over: 'france' },
  champagne: { faith: 'latin', culture: 'frankish', capital: 'champagne', over: 'france' },
  burgundy: { faith: 'latin', culture: 'frankish', capital: 'burgundy', over: 'france' },
  aquitaine: { faith: 'latin', culture: 'occitan', capital: 'aquitaine', over: 'france' },
  toulouse: { faith: 'latin', culture: 'occitan', capital: 'toulouse', over: 'france' },
  england: { faith: 'latin', culture: 'english', capital: 'london' },
  wales: { faith: 'latin', culture: 'celtic', capital: 'wales' },
  scotland: { faith: 'latin', culture: 'celtic', capital: 'scotland' },
  bohemia: { faith: 'latin', culture: 'west_slav', capital: 'bohemia', over: 'hre' },
  poland: { faith: 'latin', culture: 'west_slav', capital: 'greater_poland' },
  pomerania: { faith: 'pagan', culture: 'west_slav', capital: 'pomerania' },
  kiev: { faith: 'orthodox', culture: 'rus', capital: 'kiev' },
  chernigov: { faith: 'orthodox', culture: 'rus', capital: 'chernigov' },
  pereyaslavl: { faith: 'orthodox', culture: 'rus', capital: 'pereyaslavl' },
  polotsk: { faith: 'orthodox', culture: 'rus', capital: 'polotsk' },
  galicia: { faith: 'orthodox', culture: 'rus', capital: 'galicia' },
  cumans: { faith: 'pagan', culture: 'cuman', capital: 'cumania' },
  denmark: { faith: 'latin', culture: 'norse', capital: 'denmark' },
  norway: { faith: 'latin', culture: 'norse', capital: 'norway' },
  sweden: { faith: 'latin', culture: 'norse', capital: 'sweden' },
};

export const PLAYABLE = ['byz', 'castile', 'sicily', 'rum', 'jerusalem', 'hungary'];

// Faiths that marry each other's houses.
export const FAMILY = { latin: 'christian', orthodox: 'christian', sunni: 'muslim', shia: 'muslim', pagan: 'pagan' };

// Every tuned number. TUNED, NOT SOURCED. Turns are half-years: even turns are
// winters (the court), odd turns summers (the campaign). 200 turns = 1100 to 1200.
export const D = {
  turns: 200,
  // How rivals are drawn: [temperament, weight]. Every one runs the player's policy builder.
  tempers: [['wide', 15], ['tall', 5], ['dynastic', 10], ['careful', 5], ['merchant', 15], ['strategic', 50]],
  linkKm: 400,

  // Authority (0-100): the ruler's standing.
  authMax: 100,
  authBase: 1.5,          // a winter, before the pull back
  authStw: 0.25,          // a winter, per point of stewardship
  authPull: 0.05,         // a winter, times authority: the level it settles at
  holyAuth: 1,            // a winter, per holy place of your faith held
  taxAuth: { low: 1, normal: 0, high: -2 },
  warDeclare: -6,         // declaring an offensive war
  campaignAuth: -2,       // each summer an offensive war is fought: the levies
  battleWon: 2, battleLost: -3,
  warWon: 4, warLost: -8, warNothing: -4,
  annexAuth: -3,          // each province taken at the peace
  pietyGold: 30, pietyAuth: 5,
  carefulRoom: 12, carefulFloor: 5, infamyCap: 3.5, strategicRoom: 8,   // the careful bot's margins: room before a war, the line it will not cross
  marryUp: 3,             // marrying into a stronger house
  // Fear of a realm that grows fast: each province annexed (or realm bound) adds to its infamy,
  // which fades by infamyDecay a turn; a neighbour joins its victim with chance fear x infamy.
  infamyAnnex: 1, infamyBind: 0.5, infamyDecay: 0.96, fear: 0.08, fearMax: 0.5,
  plotLoy: 45, plot: 0.5,                // a vassal under this loyalty may go when another breaks free
  bindMaxProvs: 4, bindRatio: 0.5, integrateAfter: 60, integrateLoy: 80, boundPride: 10,
  boundDefend: 40, boundAttack: 50,     // a bound realm's loyalty before it marches with its overlord

  // The holding cost of a province (its load on the ruler's authority).
  costBase: 1, costHop: 0.5, costHopCap: 6, costFaith: 3, costCulture: 1.5,
  costFresh: 3, freshTurns: 40,   // conquered land is dearer for twenty years
  boundShare: 0.3,                  // a bound realm's land weighs this much
  sizeScale: 20,                    // load is multiplied by 1 + (provinces held) / sizeScale

  // Legacy: each province-half-year counts its wealth times this weight.
  boundWeight: 1 / 3, swayWeight: 0.25,
  // Contested influence (round 4): share = influence^swayPow / sum of all; under swayFloor of
  // the leader's influence, nothing. Influence is multiplied by 1 + tradeNet per hub held or post
  // kept, by 1 + tradeSkill per point of the ruler's stewardship and diplomacy above 5, and by
  // tradeTie in a married house's land.
  swayPow: 2, swayFloor: 0.1, tradeNet: 0.15, tradeSkill: 0.06, tradeTie: 1.5,
  winFloor: 1.1,                    // a win needs the house to have grown by a tenth
  ladderTop: 1 / 3,                 // ...and to stand in the top third of the ladder
  legacyBase: 6,                    // Legacy is measured against 1100 holdings, or this, whichever is larger

  // Loyalty (0-100) of each province and each bound realm.
  loyBase: 45, loyMargin: 0.7, loyFaith: 10, loyCulture: 5, loyFresh: 15,
  loyTax: { low: 6, normal: 0, high: -10 }, loyCapital: 30, loyTie: 10,
  loyDrift: 0.2, loyNoise: 5,
  revoltBelow: 25, revoltScale: 40,
  rebelsPerDev: 1.5, suppressRatio: 1.2,

  // Succession.
  inherit: 0.4, heirBase: 10, heirDip: 1.5, heirAdult: 8, heirChild: -5, heirKin: -10,
  shockBase: 12, shockOver: 25, shockFrom: 0.7,

  // Life (annual rates; a turn takes half).
  death: [[15, 0.04], [40, 0.015], [50, 0.03], [60, 0.05], [70, 0.09], [200, 0.16]],
  birth: 0.25, fertileTo: 42, rulerFertileTo: 60, adult: 16,
  battleDeathLost: 0.04, battleDeathWon: 0.01,
  tieTurns: 40, maxTies: 3, marryAccept: 0.7,
  union: 0.5, kinGrow: 0.04,                       // a tied house inherits a realm whose line ends

  // Money and men.
  tax: { low: 0.75, normal: 1, high: 1.35 },
  hubGold: 3, buildCost: 6, devMax: 6, wallCost: 20, wallMax: 4,
  postCost: 60, postGold: 2, postReach: 4,   // a trading post abroad: price, income a turn, hops from your land
  postDip: 4, postAuth: 50,                  // posts kept: 1, plus 1 a postDip points of diplomacy and a postAuth of authority
  mercCost: 2, mercMax: 0.5, mercKeep: 10,   // gold per thousand; up to half the levy again; gold kept back
  menPerDev: 0.8, refill: 0.12, upkeep: 0.4,
  horse: { turkic: 2, cuman: 1.5 },   // steppe peoples raise more riders from the same land

  // War.
  commit: 0.8, defCommit: 1, allyCommit: 0.5, reach: 0.07, reachFloor: 0.5, crushing: 0.8, homeBonus: 1.15, generalBonus: 0.06, luck: 0.6,
  lossLoser: 0.35, lossWinner: 0.12,
  siegeWalls: 4, siegeRate: 0.5, capitalWalls: 2, lastStand: 1.5,
  warMax: 10, warScore: 0.4, whitePeace: 4, truce: 20, takeMax: 2, rest: 8,
  // Holy war (docs/FRAME-holywar.md). Zeal 0-100 for each faith that calls holy war: latin
  // high in 1100, a year after Jerusalem fell to the First Crusade; Sunni low and divided.
  zeal0: { latin: 50, sunni: 20 },
  zealCall: 50, zealSpend: 25, zealCool: 1,           // a call needs 50; it spends 25; zeal cools 1 a winter
  zealGrievance: { latin: 1.5, sunni: 0.7 },          // ...and grows each winter while another faith holds Jerusalem
  holyLandFirst: 4,                                    // a latin call's preference for targets near Jerusalem
  zealProv: 3, zealHoly: 15, zealJerusalem: 30,        // land lost to another faith; a holy place; Jerusalem
  zealWin: 10, zealFail: 15,                           // the other faith's zeal after a win; the caller's after a failure
  callAuth: 60, romeGrant: 0.7, romeTie: 0.2,          // authority to call; Rome grants, more readily to a tied house
  jihadReach: 4,                                       // hops from the target within which Sunni realms are called
  answerHalf: 10, answerTenth: 3, answerHome: 5,       // authority for sending half the army, a tenth, fighting at home
  refuseShame: 0.2,                                    // authority lost refusing: this share of the zeal at the call
  answerWon: 4, lootPerDev: 10,                        // for a half contingent when the holy war wins: authority, and gold per wealth taken
  roadGold: 10,                                        // gold spent on the road by a half contingent
  crusaderKeep: 0.5,                                   // a crusade called for Byzantium: chance the crusaders keep a conquest
  jihadBind: 0.8, jihadBindRatio: 0.8,                 // a won jihad binds a reluctant neighbour this weak, with this chance
  // The military orders (with the armed pilgrims before them): from 1100; each grows toward orderBase + orderZeal x latin zeal +
  // orderPatron a patron (thousands of men), by orderDrift a winter.
  orders: ['temple', 'hospital'], orderFrom: 0,
  orderBase: 1, orderZeal: 0.02, orderPatron: 1.3, orderDrift: 0.25,
  pilgrims: 1, pilgrimCap: 5,                          // armed pilgrims to a latin Jerusalem: thousands a summer, the most above its levy
  chapterMen: 1, patronCost: 40, patronUpkeep: 1,      // a patron's chapter at home (each patron funds more than its chapter: the rest goes East); its gift; gold a turn
};
