// Justinian and the Sasanians, 527 to 628: a FRAMEWORK (docs/FRAME-era527.md, a draft for the
// author; 2026-12-31). It loads, plays by the rules and switches cleanly (test/era-early.test.js).
// It is not on the title: nothing here is balanced, and its own mechanics are not built.
//
// Who held what is HISTORY §16, row by row: some checked, most from memory. The peoples of the
// north, every wealth, wall and ability, are JUDGEMENT. Laid on 1100's 199 provinces, which lack
// Dara and Nisibis, Himyar, Axum and the lands of the Hephthalites.

import { SEA } from './era1100.js';
import { layWorld } from './era-early.js';

const ERA = { id: 'era527', start: 527, turns: 202, name: 'Justinian and the Sasanians', early: true,
  // No crusade, jihad or military orders; 1100's research tree and buildings wait for their own.
  off: { noHolyWar: true, noOrders: true, noTech: true, noBuildings: true },
  skip: ['call', 'order', 'scholars'] };

// The governors of 527 (governors.js). Who held which command that year is from memory (HISTORY
// §16); abilities JUDGEMENT. Ages in `men` are at the start of the era; from and to, years into it.
ERA.governors = {
  posts: [
    { realm: 'byz', name: 'Belisarius', age: 27, mar: 9, stw: 5, dip: 5, stand: 70, land: ['antioch', 'aleppo', 'homs', 'shaizar', 'tripoli', 'tyre', 'acre', 'jaffa', 'jerusalem', 'ascalon', 'edessa', 'cyprus'] },
    { realm: 'byz', name: 'Timothy', age: 45, mar: 3, stw: 7, dip: 5, stand: 65, land: ['alexandria', 'cairo', 'qus', 'barqa'] },
    { realm: 'byz', name: 'Germanus', age: 35, mar: 7, stw: 6, dip: 6, stand: 75, land: ['thessalonica', 'thebes', 'peloponnese', 'dyrrachium', 'crete', 'sofia', 'paristrion', 'raska', 'duklja'] },
    { realm: 'byz', name: 'Sittas', age: 30, mar: 7, stw: 4, dip: 6, stand: 70, land: ['trebizond', 'cilicia', 'malatya', 'erzincan', 'erzurum', 'sivas', 'caesarea', 'konya', 'aksaray', 'attaleia', 'crimea'] },
    { realm: 'sasanian', name: 'Azarethes', age: 45, mar: 6, stw: 5, dip: 5, stand: 65, land: ['mosul', 'ani', 'ahlat', 'ganja', 'shirvan', 'derbent', 'tbilisi', 'tabriz'] },
    { realm: 'sasanian', name: 'Mihran', age: 45, mar: 6, stw: 6, dip: 5, stand: 65, land: ['fars', 'isfahan', 'rayy', 'tabaristan'] },
    // The Goths: Liberius kept Gaul for Ravenna and Theudis held real power in Spain (from memory);
    // the other two are JUDGEMENT.
    { realm: 'ostrogoth', name: 'Liberius', age: 60, mar: 4, stw: 8, dip: 7, stand: 75, land: ['provence', 'genoa', 'lombardy'] },
    { realm: 'ostrogoth', name: 'Tuluin', age: 45, mar: 7, stw: 4, dip: 4, stand: 65, land: ['rome', 'naples', 'apulia', 'calabria', 'palermo', 'syracuse'] },
    { realm: 'ostrogoth', name: 'Osuin', age: 45, mar: 5, stw: 5, dip: 5, stand: 65, land: ['dalmatia', 'slavonia', 'carinthia'] },
    { realm: 'visigoth', name: 'Theudis', age: 55, mar: 7, stw: 7, dip: 6, stand: 65, land: ['lisbon', 'badajoz', 'seville', 'cordoba', 'granada'] },
    { realm: 'visigoth', name: 'Agila', age: 40, mar: 5, stw: 4, dip: 4, stand: 65, land: ['toledo', 'burgos', 'zaragoza', 'huesca'] },
  ],
  men: [{ realm: 'byz', name: 'Narses', age: 47, mar: 8, stw: 9, dip: 7, stand: 80, from: 5, to: 40 }, { realm: 'byz', name: 'Mundus', age: 40, mar: 7, stw: 4, dip: 5, stand: 65, from: 2, to: 9 }],
};

const HELD = {
  byz: ['constantinople', 'adrianople', 'thessalonica', 'thebes', 'peloponnese', 'dyrrachium', 'crete', 'cyprus', 'sofia', 'paristrion', 'raska', 'duklja',
    'nicaea', 'smyrna', 'attaleia', 'amorium', 'ancyra', 'paphlagonia', 'konya', 'aksaray', 'caesarea', 'sivas', 'trebizond', 'cilicia', 'malatya', 'erzincan', 'erzurum',
    'antioch', 'aleppo', 'homs', 'shaizar', 'tripoli', 'tyre', 'acre', 'jaffa', 'jerusalem', 'ascalon', 'edessa', 'alexandria', 'cairo', 'qus', 'barqa', 'crimea'],
  ghassanid: ['damascus'], lazica: ['kutaisi'],
  sasanian: ['baghdad', 'khuzestan', 'fars', 'isfahan', 'hamadan', 'rayy', 'tabaristan', 'tabriz', 'mosul', 'ani', 'ahlat', 'ganja', 'shirvan', 'derbent', 'tbilisi'],
  lakhmid: ['basra', 'al_ahsa'], hejaz: ['medina'],
  ostrogoth: ['rome', 'naples', 'apulia', 'calabria', 'palermo', 'syracuse', 'ancona', 'tuscany', 'pisa', 'genoa', 'lombardy', 'venice', 'carinthia', 'dalmatia', 'slavonia', 'provence'],
  vandal: ['tunis', 'mahdia', 'gabes', 'tripolitania', 'sardinia', 'corsica', 'mallorca'],
  aures: ['constantine', 'zab'], altava: ['bejaia', 'algiers', 'tlemcen'], mauri: ['fez', 'marrakesh', 'sus', 'sijilmasa'], garamantes: ['fezzan'],
  visigoth: ['toledo', 'burgos', 'lisbon', 'badajoz', 'seville', 'cordoba', 'granada', 'murcia', 'valencia', 'zaragoza', 'barcelona', 'huesca'], suebi: ['compostela', 'coimbra', 'leon'], vascones: ['pamplona'],
  // The sons of Clovis, after Chlodomer's death in 524: the shares JUDGEMENT.
  reims: ['champagne', 'lorraine', 'auvergne', 'franconia'], paris: ['paris', 'orleans', 'normandy', 'aquitaine'], soissons: ['flanders', 'blois', 'anjou', 'poitou', 'toulouse'],
  burgundians: ['burgundy', 'savoy'], bretons: ['brittany'], alamanni: ['swabia'], bavarians: ['bavaria'], thuringians: ['thuringia'], frisians: ['holland'], saxons: ['saxony', 'westphalia'],
  lombards: ['bohemia', 'austria', 'esztergom'], gepids: ['alfold', 'transylvania'],
  kent: ['london'], wessex: ['wessex'], britons: ['wales', 'gwynedd', 'mercia', 'york'], picts: ['scotland', 'moray', 'orkney'], leinster: ['leinster', 'dublin'], munster: ['munster'], connacht: ['connacht'], ailech: ['ailech'],
  danes: ['jutland', 'denmark', 'scania'], geats: ['gotaland'], svear: ['sweden'], northmen: ['norway', 'bergen', 'viken', 'halogaland', 'norrland'],
  sclaveni: ['wallachia', 'krakow', 'greater_poland', 'pomerania'], antes: ['galicia', 'volhynia', 'kiev', 'pereyaslavl', 'chernigov', 'turov'], aestii: ['prussia', 'courland', 'lithuania', 'polotsk'],
  kutrigurs: ['lukomorye', 'cumania'], utigurs: ['don_steppe'], sabirs: ['volga_steppe'], alans: ['alania'],
  forest: ['smolensk', 'suzdal', 'novgorod', 'pskov', 'murom', 'mordvinia', 'volga_bulgaria', 'bashkiria'], fenni: ['finland', 'karelia', 'estonia', 'livonia', 'sapmi', 'zavolochye', 'dvina', 'perm', 'pechora'],
};

// The quarrel of the age is inside Christendom (docs/FRAME-era527.md): Chalcedon's church, the
// eastern churches that refused the council, and the Arian churches of the Gothic kings. Persia's
// is the Zoroastrian.
const CH = 'chalcedonian', MI = 'miaphysite', AR = 'arian', ZO = 'zoroastrian', PG = 'old_gods';
const GO = [AR, 'gothic'], FR = [CH, 'merovingian'], GE = [PG, 'merovingian'], NO = [PG, 'norse'], CE = [CH, 'celtic'], BE = [PG, 'berber'], SL = [PG, 'south_slav'], ST = [PG, 'scythian'], FI = [PG, 'finnic'], BA = [PG, 'baltic'];
const PEOPLE = {
  byz: [CH, 'roman'], ghassanid: [MI, 'aramaean'], lazica: [CH, 'georgian'], sasanian: [ZO, 'iranian'], lakhmid: [PG, 'aramaean'], hejaz: [PG, 'aramaean'],
  ostrogoth: GO, vandal: GO, visigoth: GO, suebi: GO, aures: BE, altava: [CH, 'berber'], mauri: BE, garamantes: BE, vascones: [PG, 'gallic'],
  reims: FR, paris: FR, soissons: FR, burgundians: [CH, 'gothic'], bretons: CE, alamanni: GE, bavarians: GE, thuringians: GE, frisians: GE, saxons: GE, lombards: GE, gepids: GO, kent: GE, wessex: GE,
  britons: CE, picts: [PG, 'celtic'], leinster: CE, munster: CE, connacht: CE, ailech: CE, danes: NO, geats: NO, svear: NO, northmen: NO,
  sclaveni: SL, antes: SL, aestii: BA, kutrigurs: ST, utigurs: ST, sabirs: ST, alans: [CH, 'alan'], forest: FI, fenni: FI,
};
const R = (d = null, w = null, f = CH, c = 'roman') => [f, c, d, w];
const AT = {
  constantinople: [null, null, 6, 5], thessalonica: [null, null, 3, 3], smyrna: [null, null, 4, 2], nicaea: [null, null, 3, 3],
  antioch: [null, null, 4, 3], aleppo: R(2, 2, MI, 'aramaean'), homs: R(2, 1, MI, 'aramaean'), shaizar: R(2, 1, MI, 'aramaean'), tripoli: R(2, 1), tyre: R(3, 2), edessa: R(3, 3, MI, 'aramaean'), malatya: R(2, 2, MI, 'armenian'),
  jerusalem: R(3, 2), ascalon: R(2, 2), alexandria: R(5, 3, MI, 'nile'), cairo: R(4, 2, MI, 'nile'), qus: R(3, 1, MI, 'nile'), erzurum: R(1, 3, CH, 'armenian'), erzincan: R(1, 1, CH, 'armenian'), crimea: R(1, 2),
  baghdad: [null, 'aramaean', 6, 4], mosul: [MI, 'aramaean', 3, 3], khuzestan: [null, null, 4, 2], fars: [null, null, 3, 2], ani: [MI, 'armenian', 2, 2], ahlat: [MI, 'armenian', 2, 2], tbilisi: [CH, 'georgian', 2, 2], ganja: [MI, null, 2, 2], derbent: [null, null, 1, 4],
  // Under Gothic and Vandal kings, the Romans of the west.
  rome: R(4, 4), naples: R(3, 3), apulia: R(2, 1), calabria: R(2, 1), palermo: R(3, 2), syracuse: R(3, 2), ancona: R(2, 2), tuscany: R(2, 1), pisa: R(2, 1), genoa: R(2, 2), lombardy: R(3, 3), venice: R(4, 4), dalmatia: R(2, 2), slavonia: [null, null, 2, 2], provence: R(3, 2),
  tunis: R(4, 2), mahdia: R(3, 0), gabes: R(1, 0), tripolitania: R(1, 1), sardinia: R(1, 1), corsica: R(1, 0), mallorca: R(1, 0),
  toledo: R(2, 2), lisbon: R(2, 1), badajoz: R(3, 2), seville: R(3, 2), cordoba: R(2, 2), granada: R(2, 1), murcia: R(2, 1), valencia: R(2, 1), zaragoza: R(2, 2), barcelona: R(2, 2), burgos: R(1, 1),
  paris: R(2, 2), orleans: R(2, 2), aquitaine: R(2, 1), toulouse: R(2, 2), auvergne: R(2, 1), burgundy: R(2, 2), poitou: R(2, 1),
};
const WILD = ['aures', 'altava', 'mauri', 'garamantes', 'vascones', 'bretons', 'alamanni', 'bavarians', 'thuringians', 'frisians', 'saxons', 'lombards', 'gepids', 'kent', 'wessex', 'britons', 'picts', 'leinster', 'munster', 'connacht', 'ailech',
  'danes', 'geats', 'svear', 'northmen', 'sclaveni', 'antes', 'aestii', 'kutrigurs', 'utigurs', 'sabirs', 'alans', 'forest', 'fenni', 'hejaz'];
const PROVINCES = layWorld({ era: 'era527', held: HELD, people: PEOPLE, at: AT, wild: WILD, cap: 2, hubs: ['constantinople', 'alexandria', 'antioch', 'baghdad', 'tunis', 'venice', 'tyre'] });

const CAPITAL = { ostrogoth: 'venice', visigoth: 'barcelona', suebi: 'coimbra', lombards: 'austria', northmen: 'norway' };   // Ravenna is in the province of Venice
const RULED = {
  // Justinian, b. 482; Theodora (age JUDGEMENT), married c. 525; no children; his cousin Germanus.
  byz: { auth: 60, ruler: [45, 4, 8, 7], spouse: 30, kids: [], kin: 2 },
  // Kavad I, b. 473 (449 in Malalas), his second reign; Kawus and Jamasp (ages JUDGEMENT); Khosrow, b. 512 to 514.
  sasanian: { auth: 65, ruler: [54, 7, 8, 7], spouse: null, kids: [[30, 'm'], [26, 'm'], [14, 'm']], kin: 1 },
  // Athalaric, b. 516, king 526; his mother Amalasuntha regent, and the abilities are hers.
  ostrogoth: { auth: 50, ruler: [11, 4, 7, 7], spouse: null, kids: [], kin: 1, regent: true },
  // Hilderic, king 523, old (age JUDGEMENT); Gelimer his cousin and heir.
  vandal: { auth: 40, ruler: [62, 3, 5, 6], spouse: null, kids: [], kin: 2 },
  // Theuderic, the eldest of Clovis's sons; Theudebert. Ages JUDGEMENT.
  reims: { auth: 60, ruler: [42, 8, 6, 5], spouse: 25, kids: [[25, 'm']], kin: 1 },
  // Amalaric, b. 502 (from memory), ruling for himself since 526; his Frankish queen Chlotilde.
  visigoth: { auth: 45, ruler: [25, 5, 5, 4], spouse: 25, kids: [], kin: 1 },
  // Wacho, king since about 510 (from memory); ages and abilities JUDGEMENT.
  lombards: { auth: 50, ruler: [40, 7, 5, 7], spouse: 28, kids: [[6, 'f']], kin: 1 },
};
const REALMS = Object.fromEntries(Object.keys(HELD).map((id) => [id, { faith: PEOPLE[id][0], culture: PEOPLE[id][1], capital: CAPITAL[id] || HELD[id][0],
  ...(id === 'ghassanid' ? { over: 'byz' } : {}), ...(id === 'lakhmid' ? { over: 'sasanian' } : {}), ...(WILD.includes(id) ? { auth: 35 } : {}), ...(RULED[id] || {}) }]));

const PLAYABLE = ['byz', 'sasanian', 'ostrogoth', 'vandal', 'reims', 'visigoth', 'lombards'];
/** Succession, JUDGEMENT: emperor and king of kings name an heir; the Franks divide (checked:
 *  Clovis's sons did); the Vandals' law gave the throne to the eldest of the house. */
const customOf = (id, faith, culture) => (id === 'byz' || id === 'sasanian' ? 'des' : id === 'vandal' ? 'sen' : ['reims', 'paris', 'soissons'].includes(id) || WILD.includes(id) ? 'part' : 'eld');
const STYLES = { byz: [['strategic', 3], ['wide', 1]], sasanian: [['strategic', 2], ['wide', 2]], ostrogoth: [['careful', 2], ['dynastic', 1]], vandal: [['careful', 2], ['merchant', 1]],
  reims: [['wide', 3], ['strategic', 1]], paris: [['wide', 2], ['dynastic', 1]], soissons: [['wide', 3]], visigoth: [['careful', 2], ['wide', 1]], lombards: [['wide', 2], ['dynastic', 1]] };
const stylesOf = (id) => STYLES[id] || (WILD.includes(id) ? [['careful', 2], ['wide', 1]] : [['careful', 2], ['strategic', 1]]);

const FAMILIES = {
  byz: { ruler: 'Justinian', spouse: 'Theodora', kids: [] }, sasanian: { ruler: 'Kavad', spouse: null, kids: ['Kawus', 'Jamasp', 'Khosrow'] }, ostrogoth: { ruler: 'Athalaric', spouse: null, kids: [] },
  vandal: { ruler: 'Hilderic', spouse: null, kids: [] }, reims: { ruler: 'Theuderic', spouse: null, kids: ['Theudebert'] },
  visigoth: { ruler: 'Amalaric', spouse: 'Chlotilde', kids: [] }, lombards: { ruler: 'Wacho', spouse: 'Austrigusa', kids: ['Wisigarda'] },
};
const HOUSES = { byz: 'Justin', sasanian: 'Sasan', ostrogoth: 'Amal', vandal: 'Hasding', reims: 'Merovech', visigoth: 'Balti', lombards: 'Lething' };
const REALM_NAMES = {
  byz: 'the Roman Empire', sasanian: 'Persia', ghassanid: 'the Ghassanids', lakhmid: 'the Lakhmids', lazica: 'Lazica', hejaz: 'the Hejaz', ostrogoth: 'Ostrogothic Italy', vandal: 'Vandal Africa', visigoth: 'Visigothic Spain',
  suebi: 'the Suebi', aures: 'the Aures', altava: 'Altava', mauri: 'the western Moors', garamantes: 'the Garamantes', vascones: 'the Vascones', reims: 'Reims', paris: 'Paris', soissons: 'Soissons', burgundians: 'Burgundy',
  bretons: 'the Bretons', alamanni: 'the Alamanni', bavarians: 'the Bavarians', thuringians: 'Thuringia', frisians: 'the Frisians', saxons: 'the Saxons', lombards: 'the Lombards', gepids: 'the Gepids', kent: 'Kent', wessex: 'the West Saxons',
  britons: 'the Britons', picts: 'the Picts', danes: 'the Danes', geats: 'the Geats', svear: 'the Svear', northmen: 'the Northmen', sclaveni: 'the Sclaveni', antes: 'the Antes', aestii: 'the Aestii', kutrigurs: 'the Kutrigurs',
  utigurs: 'the Utigurs', sabirs: 'the Sabirs', alans: 'the Alans', forest: 'the Forest peoples', fenni: 'the Fenni',
};
const HOUSE_COLOURS = { byz: '#6a2c70', sasanian: '#2f6f8c', ostrogoth: '#b07a2c', vandal: '#8a2f3a', lombards: '#7a5a3a', visigoth: '#5c7a2e', reims: '#2b4c9b', paris: '#4a7fc0', soissons: '#6f5aa8', burgundians: '#a8475a', ghassanid: '#c99a5a', lakhmid: '#7c8f4f' };
/** Aims, by what each went on to try. HISTORY §16 says which are checked; "why" is left out until
 *  a line is, and no screen shows them yet. */
const HISTORIC = {
  byz: [{ id: 'jus-africa', kind: 'take', pids: ['tunis'], n: 1, text: 'Africa back under Rome' }, { id: 'jus-italy', kind: 'take', pids: ['rome', 'venice'], n: 2, text: 'Rome and Ravenna' }, { id: 'jus-east', kind: 'keep', pids: ['antioch', 'edessa'], text: 'Hold the east against Persia' }],
  sasanian: [{ id: 'sas-antioch', kind: 'take', pids: ['antioch', 'edessa'], n: 1, text: 'Take Antioch or Edessa' }, { id: 'sas-lazica', kind: 'take', pids: ['kutaisi'], n: 1, text: 'Lazica and the Black Sea' }, { id: 'sas-keep', kind: 'keep', pids: ['baghdad'], text: 'Hold Ctesiphon' }],
  ostrogoth: [{ id: 'ost-italy', kind: 'keep', pids: ['venice', 'rome'], text: 'Hold Ravenna and Rome' }, { id: 'ost-tie', kind: 'tie', realms: ['byz'], text: 'A marriage with the emperor\'s house' }, { id: 'ost-provence', kind: 'keep', pids: ['provence'], text: 'Hold Provence against the Franks' }],
  vandal: [{ id: 'van-africa', kind: 'keep', pids: ['tunis'], text: 'Hold Carthage' }, { id: 'van-sicily', kind: 'take', pids: ['palermo', 'syracuse'], n: 1, text: 'Take Sicily' }, { id: 'van-moors', kind: 'take', pids: ['constantine'], n: 1, text: 'Beat the Moors of the Aures' }],
  reims: [{ id: 'rei-thur', kind: 'take', pids: ['thuringia'], n: 1, text: 'Take Thuringia' }, { id: 'rei-burg', kind: 'take', pids: ['burgundy', 'savoy'], n: 1, text: 'Take Burgundy' }, { id: 'rei-one', kind: 'grow', factor: 2, text: 'The kingdom of Clovis again' }],
  visigoth: [{ id: 'vis-suebi', kind: 'take', pids: ['compostela', 'coimbra', 'leon'], n: 1, text: 'Take the land of the Suebi' }, { id: 'vis-spain', kind: 'keep', pids: ['toledo', 'seville', 'barcelona'], text: 'Hold Spain' }, { id: 'vis-franks', kind: 'take', pids: ['toulouse'], n: 1, text: 'Toulouse back from the Franks' }],
  lombards: [{ id: 'lom-gepids', kind: 'take', pids: ['alfold', 'transylvania'], n: 1, text: 'Beat the Gepids' }, { id: 'lom-italy', kind: 'take', pids: ['lombardy', 'venice'], n: 1, text: 'Cross into Italy' }, { id: 'lom-grow', kind: 'grow', factor: 2, text: 'A kingdom south of the Alps' }],
};
/** What the armies are called, from memory: names only. */
const ARMY = { roman: { names: { heavy: 'Bucellarii', spear: 'Comitatenses', archer: 'Foot archers', light: 'Hunnic horse archers', engineers: 'Engineers' }, own: 'heavy' },
  iranian: { names: { heavy: 'Savaran', spear: 'Paighan', archer: 'Archers', light: 'Allied horse', engineers: 'Siege engineers' }, own: 'heavy' },
  gothic: { names: { heavy: 'Lancers', spear: 'Spearmen', archer: 'Foot archers', light: 'Light horse', engineers: 'Engineers' }, own: 'heavy' },
  merovingian: { names: { heavy: 'Antrustiones', spear: 'Axemen', archer: 'Archers', light: 'Horsemen', engineers: 'Engineers' }, own: 'spear' },
  scythian: { names: { heavy: 'Lancers', spear: 'Spearmen', archer: 'Bowmen', light: 'Horse archers', engineers: 'Engineers' }, own: 'light' } };

export const E527 = { ERA, PROVINCES, SEA, HOLY: { jerusalem: [CH, MI], rome: [CH] }, REALMS, PLAYABLE, customOf, stylesOf, FAMILIES, HOUSES, REALM_NAMES, HOUSE_COLOURS, HISTORIC, HARD: {}, DIFFICULTY: {}, OUTREMER: [], ARMY, HELD };
