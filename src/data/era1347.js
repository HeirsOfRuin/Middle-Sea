// The second era's world: winter 1347 to 1453, the Pestilence (docs/FRAME-era2.md, approved
// 2026-12-09; built ahead of Phase 4 at the author's word of 2026-12-16, "BC to get to the point
// that the new era is playtest-able").
//
// HISTORY: who held what (docs/HISTORY.md §11), the eight playable rulers (§9, §9b) and their
// families (§10, §10b), and Castile's and Serbia's, rivals since 2026-12-16,
// are checked to the depth those sections say, row by row; the rest is JUDGEMENT. Rulers'
// abilities, every province's wealth and walls, and the faith and tongue of each province's people
// are judgement, not sourced. Every number is TUNED, NOT SOURCED, and none is tuned yet.
//
// FIRST PASS (2026-12-16): the era was drawn on 1100's 199 provinces, their places, sea lanes and
// trade routes. SECOND PASS (2026-12-22, the author: "Go ahead with the 1347 map"): the twenty
// provinces 1100 lacks are added below (ADDED; HISTORY §11's table of the missing provinces, its
// status per row), and the era has its own map (src/data/map-era1347.js, tools/build-map.mjs
// --era=era1347). The research tree and the trade routes are still 1100's.

import { SEA as SEA1100, PROVINCES as P1100, STYLE_BY_CULTURE, STYLE_DEFAULT } from './era1100.js';

const ERA = { id: 'era1347', start: 1347, turns: 212, name: 'The Pestilence',
  // The plague (src/engine/plague.js): the first wave starts at Caffa, which the Horde besieged.
  // galleys: the ports the Genoese and Venetian galleys joined, which pass it to each other
  // (HISTORY §13: Caffa to Constantinople, Messina, Alexandria and Marseille inside a year).
  plague: { origin: 'caffa', galleys: ['caffa', 'pera', 'chios', 'ragusa', 'constantinople', 'trebizond', 'alexandria', 'acre', 'cyprus', 'crete',
    'palermo', 'genoa', 'venice', 'provence', 'pisa', 'dalmatia'] },
  // The late century (src/engine/late.js; FRAME-late1347, approved 2026-12-22). From memory, not
  // checked (HISTORY §14): the companies from the Treaty of Brétigny (1360); the Schism from the
  // double election of 1378; the councils from Pisa (1409) to Constance's end of it (1417).
  late: { companies: 1360, schism: 1378, council: 1409, councilEnd: 1417, avignon: 'provence' } };

// Holder in winter 1347, by realm (HISTORY §11; its row's status holds).
const HELD = {
  castile: ['compostela', 'leon', 'burgos', 'toledo', 'badajoz', 'cordoba', 'seville', 'murcia'],
  portugal: ['coimbra', 'lisbon'],
  navarre: ['pamplona'],
  aragon: ['huesca', 'zaragoza', 'barcelona', 'valencia', 'mallorca', 'sardinia'],
  granada: ['granada'],
  marinid: ['gibraltar', 'fez', 'marrakesh', 'sus', 'sijilmasa', 'tlemcen'],
  hafsid: ['tunis', 'mahdia', 'gabes', 'bejaia', 'constantine', 'algiers', 'zab'],
  thabit: ['tripolitania'],
  fezzan: ['fezzan'],
  barqa: ['barqa'],
  mamluk: ['alexandria', 'cairo', 'qus', 'ascalon', 'jerusalem', 'jaffa', 'acre', 'tyre'],
  damascus: ['damascus', 'homs', 'shaizar', 'tripoli'],
  aleppo: ['aleppo', 'antioch', 'malatya', 'edessa'],
  hejaz: ['medina'],
  cilicia: ['cilicia'],
  cyprus: ['cyprus'],
  jalayirid: ['baghdad', 'khuzestan', 'mosul', 'basra'],
  chobanid: ['tabriz', 'ganja', 'hamadan', 'rayy', 'ahlat'],
  zakarid: ['ani'],
  injuid: ['isfahan', 'fars'],
  bavandids: ['tabaristan'],
  shirvan: ['shirvan', 'derbent'],
  georgia: ['tbilisi', 'kutaisi'],
  trebizond: ['trebizond'],
  eretnid: ['caesarea', 'sivas', 'erzincan', 'erzurum'],
  karaman: ['konya', 'aksaray', 'larende'],
  saruhan: ['saruhan'],
  menteshe: ['menteshe'],
  hospitallers: ['rhodes'],
  germiyan: ['amorium'],
  candarid: ['paphlagonia'],
  ahis: ['ancyra'],
  aydin: ['smyrna'],
  teke: ['attaleia'],
  // Karasi: JUDGEMENT (HISTORY §11), Ottoman as most maps of 1350 draw it.
  ottoman: ['nicaea', 'karasi'],
  // Thessaly and Epirus Byzantine in winter 1347, Serbia's by the end of 1348 (HISTORY §11).
  byz: ['constantinople', 'adrianople', 'peloponnese', 'gallipoli', 'thessaly', 'epirus'],
  zealots: ['thessalonica'],
  athens: ['thebes'],
  venice: ['venice', 'crete', 'dalmatia', 'ragusa'],
  naples: ['naples', 'apulia', 'calabria', 'provence'],
  sicily: ['palermo', 'syracuse'],
  // Dyrrachium: Albania was Dušan's, the port of Durazzo Angevin; one province on the map
  // (JUDGEMENT, 2026-12-16: with two provinces Serbia never grew, KILLGATE R26).
  serbia: ['raska', 'duklja', 'dyrrachium'],
  bulgaria: ['sofia', 'paristrion'],
  wallachia: ['wallachia'],
  hungary: ['esztergom', 'alfold', 'transylvania', 'slavonia'],
  bosnia: ['bosnia'],
  // Genoa's posts in the east: Caffa, Pera across the Golden Horn, Chios through the Maona.
  genoa: ['genoa', 'corsica', 'caffa', 'pera', 'chios'],
  pisa: ['pisa'],
  milan: ['lombardy'],
  florence: ['tuscany'],
  papacy: ['rome', 'ancona'],
  savoy: ['savoy'],
  france: ['paris', 'orleans', 'normandy', 'champagne', 'anjou', 'toulouse', 'poitou'],
  blois: ['blois'],
  auvergne: ['auvergne'],
  brittany: ['brittany'],
  flanders: ['flanders'],
  burgundy: ['burgundy'],
  england: ['london', 'wessex', 'mercia', 'york', 'wales', 'gwynedd', 'aquitaine', 'dublin', 'calais'],
  scotland: ['scotland', 'moray'],
  norway: ['norway', 'bergen', 'viken', 'halogaland', 'orkney'],
  sweden: ['sweden', 'gotaland', 'norrland', 'finland', 'scania'],
  denmark: ['denmark', 'jutland'],
  teutonic: ['prussia', 'pomerania', 'livonia', 'courland', 'estonia'],
  leinster: ['leinster'], connacht: ['connacht'], ailech: ['ailech'], munster: ['munster'],
  franconia: ['franconia'], swabia: ['swabia'], westphalia: ['westphalia'], thuringia: ['thuringia'], lorraine: ['lorraine'],
  bohemia: ['bohemia'],
  silesia: ['silesia'],
  brandenburg: ['brandenburg'],
  bavaria: ['bavaria'],
  saxony: ['saxony'],
  habsburg: ['austria', 'carinthia'],
  holland: ['holland'],
  poland: ['krakow', 'greater_poland', 'galicia'],
  lithuania: ['lithuania', 'polotsk', 'turov', 'volhynia'],
  horde: ['crimea', 'chernigov', 'pereyaslavl', 'cumania', 'lukomorye', 'don_steppe', 'volga_steppe', 'volga_bulgaria',
    'mordvinia', 'bashkiria', 'alania', 'moldavia'],
  kiev: ['kiev'],
  smolensk: ['smolensk'],
  // Moscow and the grand principality of Vladimir (the suzdal province); Konstantin's Suzdal-Nizhny
  // Novgorod apart (HISTORY §11).
  moscow: ['moscow', 'suzdal'],
  nizhny: ['nizhny_novgorod'],
  murom: ['murom'],
  novgorod: ['novgorod', 'pskov', 'karelia', 'zavolochye', 'dvina', 'perm', 'pechora'],
  sami: ['sapmi'],
  ahsa: ['al_ahsa'],
};

// Where the people's faith or tongue, the land's wealth or its walls differ from 1100. JUDGEMENT:
// two centuries of conquest and settlement, from memory. [faith, culture, wealth, walls]; null keeps 1100's.
const LATIN_IB = ['latin', 'iberian', null, null];
const TURK = ['sunni', 'turkic', null, null];
const KIPCHAK = ['sunni', 'cuman', null, null];
const CHANGED = {
  // The Reconquista: Toledo to Seville, the Ebro and the Balearics Christian by 1248.
  zaragoza: LATIN_IB, cordoba: ['latin', 'iberian', 3, 2], seville: ['latin', 'iberian', 3, 3], badajoz: LATIN_IB,
  murcia: LATIN_IB, lisbon: ['latin', 'iberian', 3, 2], valencia: ['latin', 'occitan', 3, 2], mallorca: ['latin', 'occitan', 2, 2],
  barcelona: [null, null, 3, 2],
  // Sicily and the south Latin; the Levant Muslim after 1291.
  palermo: ['latin', 'italian', 3, 2], syracuse: ['latin', 'italian', null, null], calabria: ['latin', 'italian', null, null],
  naples: [null, null, 3, 3], jerusalem: ['sunni', 'arab', 2, 1], antioch: ['sunni', 'arab', 1, 1], edessa: ['sunni', 'arab', null, null],
  cairo: [null, null, 6, 3], baghdad: [null, null, 3, 2], kiev: [null, null, 2, 1],
  // Anatolia Turkish.
  ancyra: TURK, amorium: TURK, smyrna: TURK, attaleia: TURK, nicaea: TURK, paphlagonia: TURK, erzurum: TURK,
  erzincan: TURK, malatya: TURK,
  constantinople: [null, null, 4, 4],
  // The Horde Muslim since Özbeg (1313); the steppe Kipchak.
  crimea: KIPCHAK, cumania: KIPCHAK, lukomorye: KIPCHAK, don_steppe: KIPCHAK, volga_steppe: KIPCHAK,
  bashkiria: ['sunni', null, null, null], wallachia: ['orthodox', 'south_slav', null, null],
  // The Baltic crusades: Prussia, Livonia and Estonia under the Order; Finland Swedish and Latin.
  prussia: ['latin', null, 2, 2], livonia: ['latin', null, null, 1], courland: ['latin', null, null, null],
  estonia: ['latin', null, null, 1], pomerania: ['latin', null, 2, 1], finland: ['latin', null, null, null],
  karelia: ['orthodox', null, null, null],
  // Lithuania: by 1347 a great power of castles (Vilnius, Trakai) and the Rus lands it ruled, no
  // longer 1100's forest tribes (with 1100's wealth it fell in all of 20 strategic centuries).
  lithuania: [null, null, 3, 2], polotsk: [null, null, 2, null], turov: [null, null, 2, null],
  // The great towns of the age.
  paris: [null, null, 4, 3], flanders: [null, null, 4, 2], venice: [null, null, 5, 3], genoa: [null, null, 4, 2],
  lombardy: [null, null, 4, 3], tuscany: [null, null, 4, 2], bohemia: [null, null, 3, 2], novgorod: [null, null, 3, 2],
  dublin: [null, 'english', null, null], london: [null, null, 4, 2],
};

// The twenty provinces 1100's map lacks (HISTORY §11, the table of the missing provinces). Places
// from memory of the towns' positions; faith, tongue, wealth and walls JUDGEMENT. Same shape as
// era1100.js's PROVINCES, the holder from HELD.
const ADDED = [
  ['thessaly', 39.55, 21.77, null, 'orthodox', 'greek', 2, 1],
  ['epirus', 39.66, 20.85, null, 'orthodox', 'greek', 1, 2],
  ['bosnia', 44.0, 18.2, null, 'latin', 'south_slav', 1, 2],
  ['moldavia', 47.4, 26.3, null, 'orthodox', 'south_slav', 1, 0],
  ['rhodes', 36.35, 28.0, null, 'latin', 'frankish', 2, 4],
  ['chios', 38.4, 26.0, null, 'orthodox', 'greek', 2, 1],
  ['caffa', 45.03, 35.38, null, 'latin', 'italian', 3, 2, 'hub'],
  ['pera', 41.03, 28.98, null, 'latin', 'italian', 3, 2],
  ['ragusa', 42.65, 18.09, null, 'latin', 'italian', 2, 2],
  ['gibraltar', 36.14, -5.35, null, 'sunni', 'berber', 1, 3],
  ['calais', 50.95, 1.86, null, 'latin', 'english', 2, 3],
  ['gallipoli', 40.41, 26.67, null, 'orthodox', 'greek', 1, 1],
  ['karasi', 39.65, 27.88, null, 'sunni', 'turkic', 1, 1],
  ['saruhan', 38.61, 27.43, null, 'sunni', 'turkic', 2, 1],
  ['menteshe', 37.3, 27.8, null, 'sunni', 'turkic', 1, 1],
  ['larende', 37.18, 33.22, null, 'sunni', 'turkic', 1, 1],
  ['brandenburg', 52.41, 12.55, null, 'latin', 'german', 2, 1],
  ['silesia', 51.11, 17.03, null, 'latin', 'west_slav', 2, 1],
  ['moscow', 55.75, 37.62, null, 'orthodox', 'rus', 2, 1],
  ['nizhny_novgorod', 56.33, 44.0, null, 'orthodox', 'rus', 1, 1],
];

const OWNER = {};
for (const [realm, pids] of Object.entries(HELD)) for (const pid of pids) {
  if (OWNER[pid]) throw new Error(`era1347: ${pid} held twice`);
  OWNER[pid] = realm;
}
// The trade hubs of 1347 beyond 1100's (src/data/trade.js routes): Caffa (in ADDED), Lübeck (in
// Saxony), Trebizond and Tabriz on the silk road, Sijilmasa at the end of the gold road.
const HUBS = new Set(['saxony', 'trebizond', 'tabriz', 'sijilmasa']);
const PROVINCES = [...P1100, ...ADDED].map(([id, lat, lon, , faith, culture, dev, walls, ...flags]) => {
  if (!OWNER[id]) throw new Error(`era1347: no holder for ${id}`);
  const c = CHANGED[id] || [];
  const f = flags.filter((x) => x !== 'holy');
  if (HUBS.has(id) && !f.includes('hub')) f.push('hub');
  return [id, lat, lon, OWNER[id], c[0] ?? faith, c[1] ?? culture, c[2] ?? dev, c[3] ?? walls, ...f];
});

// Holy places in 1347. The Abbasid caliph sat in Cairo under the Mamluks from 1261 (from memory).
const HOLY = { jerusalem: ['latin', 'orthodox', 'sunni'], rome: ['latin'], constantinople: ['orthodox'], baghdad: ['sunni'],
  cairo: ['sunni'] };

// The realms of 1347. The eight playable houses carry their rulers (HISTORY §9-10, §9b-10b), and
// so do Castile and Serbia, playable until 2026-12-16 and rivals now: [age, martial,
// stewardship, diplomacy]; ages at the start of 1347, abilities JUDGEMENT. over: bound to.
const REALMS = {
  // The tutorial house. Louis I, b. 5 Mar 1326; Margaret of Bohemia, b. 1335; no children;
  // his heir his brother Stephen (kin).
  hungary: { faith: 'latin', culture: 'magyar', capital: 'esztergom', auth: 65,
    ruler: [21, 7, 7, 7], spouse: 12, kids: [], kin: 1 },
  // Philip VI, b. 1293 (from memory), after Crécy; Joan the Lame, b. c. 1293; John (1319), Philip (1336).
  france: { faith: 'latin', culture: 'frankish', capital: 'paris', auth: 40,
    ruler: [53, 4, 5, 5], spouse: 53, kids: [[27, 'm'], [10, 'm']], kin: 1 },
  // Edward III, b. 13 Nov 1312; Philippa of Hainault, b. c. 1314; eight children living in 1347
  // (Edward 1330, Isabella 1332, Joan 1333, Lionel 1338, John 1340, Edmund 1341, Mary 1344, Margaret 1346).
  england: { faith: 'latin', culture: 'english', capital: 'london', auth: 70,
    ruler: [34, 9, 6, 7], spouse: 33, kids: [[16, 'm'], [14, 'f'], [13, 'f'], [8, 'm'], [6, 'm'], [5, 'm'], [2, 'f'], [0, 'f']], kin: 0 },
  // Alfonso XI, b. Aug 1311; Maria of Portugal (b. 1313, from memory); Peter, b. 1334. His ten
  // children by Eleanor de Guzmán (Henry of Trastámara among them) stand as kin.
  castile: { faith: 'latin', culture: 'iberian', capital: 'toledo', auth: 60,
    ruler: [35, 8, 6, 5], spouse: 33, kids: [[12, 'm']], kin: 2 },
  // Stefan Dušan, b. c. 1308, emperor from 1346; Helena of Bulgaria (age JUDGEMENT); Uroš, b. c. 1336.
  serbia: { faith: 'orthodox', culture: 'south_slav', capital: 'raska', auth: 70,
    ruler: [39, 9, 7, 6], spouse: 32, kids: [[11, 'm']], kin: 0 },
  // Orhan, b. c. 1281 (disputed); Theodora Kantakouzene, married 1346 (age JUDGEMENT);
  // Süleyman (b. 1316, disputed) and Murad (b. 1326).
  ottoman: { faith: 'sunni', culture: 'turkic', capital: 'nicaea', auth: 55,
    ruler: [66, 7, 7, 6], spouse: 15, kids: [[31, 'm'], [21, 'm']], kin: 0 },
  // Peter IV the Ceremonious, b. 5 Sep 1319; Maria of Navarre died Apr 1347 and he married
  // Eleanor of Portugal (b. 1328) that year; Constance (1343) and Joanna (1344), no son. His
  // brother and heir James of Urgell died 15 Nov 1347; the Union of Aragon was in arms over the
  // succession (HISTORY §9b): authority low. Kin: his half-brothers Ferdinand and John.
  aragon: { faith: 'latin', culture: 'occitan', capital: 'barcelona', auth: 45,
    ruler: [27, 6, 8, 7], spouse: 18, kids: [[3, 'f'], [2, 'f']], kin: 2 },
  // Algirdas, b. c. 1296, grand duke from 1345 with his brother Kestutis; pagan. Maria of Vitebsk
  // died c. 1346 and he married Uliana of Tver only in 1349 or 1350: no wife in 1347. Five sons
  // by Maria: Andrei (1325) and Dmitry (1327) checked; Vladimir checked as a son, his age and
  // the other two JUDGEMENT (HISTORY §10b).
  lithuania: { faith: 'pagan', culture: 'baltic', capital: 'lithuania', auth: 55,
    ruler: [50, 8, 6, 8], kids: [[22, 'm'], [20, 'm'], [17, 'm'], [15, 'm'], [13, 'm']], kin: 2 },
  // A boy sultan: al-Nasir Hasan, b. 1334/35, raised in Dec 1347 by the emirs who killed his
  // brother Hajji; the emirs governed (HISTORY §9b). Unwed; his brothers, sons of al-Nasir
  // Muhammad, are the kin the emirs raise next.
  mamluk: { faith: 'sunni', culture: 'turkic', capital: 'cairo', auth: 45,
    ruler: [12, 4, 6, 5], kids: [], kin: 3, regent: true },
  // Syria under the sultan's viceroys (the author, 2026-12-29: "Yes, start the Mamluks with the two
  // viceroys"). Governors sent from Cairo, who did rebel (Aleppo's in 1352, Damascus's in 1361:
  // HISTORY §9c); the model has only houses, so each is a house bound to the sultan. With all 16
  // provinces in his own hand the realm broke at its first succession (KILLGATE R41).
  damascus: { faith: 'sunni', culture: 'turkic', capital: 'damascus', over: 'mamluk' },
  aleppo: { faith: 'sunni', culture: 'turkic', capital: 'aleppo', over: 'mamluk' },
  // The hardest house. John VI, in Constantinople from Feb 1347 (b. c. 1292, from memory); Irene
  // Asanina (age JUDGEMENT); Matthew (c. 1325), Manuel (c. 1326), Helena (who marries John V).
  byz: { faith: 'orthodox', culture: 'greek', capital: 'constantinople', auth: 35,
    ruler: [55, 6, 6, 7], spouse: 47, kids: [[22, 'm'], [21, 'm'], [14, 'f']], kin: 1 },

  portugal: { faith: 'latin', culture: 'iberian', capital: 'lisbon' },
  navarre: { faith: 'latin', culture: 'iberian', capital: 'pamplona' },
  granada: { faith: 'sunni', culture: 'andalusi', capital: 'granada' },
  marinid: { faith: 'sunni', culture: 'berber', capital: 'fez', auth: 60 },
  hafsid: { faith: 'sunni', culture: 'arab', capital: 'tunis', auth: 35 },
  thabit: { faith: 'sunni', culture: 'arab', capital: 'tripolitania' },
  fezzan: { faith: 'sunni', culture: 'berber', capital: 'fezzan' },
  barqa: { faith: 'sunni', culture: 'arab', capital: 'barqa' },
  hejaz: { faith: 'sunni', culture: 'arab', capital: 'medina', over: 'mamluk' },
  cilicia: { faith: 'orthodox', culture: 'armenian', capital: 'cilicia' },
  cyprus: { faith: 'latin', culture: 'frankish', capital: 'cyprus' },
  jalayirid: { faith: 'sunni', culture: 'persian', capital: 'baghdad' },
  chobanid: { faith: 'sunni', culture: 'turkic', capital: 'tabriz' },
  zakarid: { faith: 'orthodox', culture: 'armenian', capital: 'ani' },
  injuid: { faith: 'sunni', culture: 'persian', capital: 'isfahan' },
  bavandids: { faith: 'shia', culture: 'persian', capital: 'tabaristan' },
  shirvan: { faith: 'sunni', culture: 'persian', capital: 'shirvan' },
  georgia: { faith: 'orthodox', culture: 'georgian', capital: 'tbilisi' },
  trebizond: { faith: 'orthodox', culture: 'greek', capital: 'trebizond' },
  eretnid: { faith: 'sunni', culture: 'turkic', capital: 'sivas' },
  karaman: { faith: 'sunni', culture: 'turkic', capital: 'konya' },
  germiyan: { faith: 'sunni', culture: 'turkic', capital: 'amorium' },
  candarid: { faith: 'sunni', culture: 'turkic', capital: 'paphlagonia' },
  ahis: { faith: 'sunni', culture: 'turkic', capital: 'ancyra' },
  aydin: { faith: 'sunni', culture: 'turkic', capital: 'smyrna' },
  teke: { faith: 'sunni', culture: 'turkic', capital: 'attaleia' },
  saruhan: { faith: 'sunni', culture: 'turkic', capital: 'saruhan' },
  menteshe: { faith: 'sunni', culture: 'turkic', capital: 'menteshe' },
  // The Knights of St John, on Rhodes since 1310 (from memory): a military order holding land,
  // played as a realm.
  hospitallers: { faith: 'latin', culture: 'frankish', capital: 'rhodes', auth: 60 },
  // Stephen II Kotromanić, ban 1322-1353, under the Hungarian crown (JUDGEMENT on the bond).
  bosnia: { faith: 'latin', culture: 'south_slav', capital: 'bosnia', over: 'hungary' },
  zealots: { faith: 'orthodox', culture: 'greek', capital: 'thessalonica' },
  // The Catalan Company's Athens, under the Aragonese kings of Sicily.
  athens: { faith: 'latin', culture: 'occitan', capital: 'thebes', over: 'sicily' },
  venice: { faith: 'latin', culture: 'italian', capital: 'venice' },
  naples: { faith: 'latin', culture: 'frankish', capital: 'naples' },
  sicily: { faith: 'latin', culture: 'occitan', capital: 'palermo' },
  bulgaria: { faith: 'orthodox', culture: 'south_slav', capital: 'sofia' },
  wallachia: { faith: 'orthodox', culture: 'south_slav', capital: 'wallachia' },
  genoa: { faith: 'latin', culture: 'italian', capital: 'genoa' },
  pisa: { faith: 'latin', culture: 'italian', capital: 'pisa' },
  milan: { faith: 'latin', culture: 'italian', capital: 'lombardy' },
  florence: { faith: 'latin', culture: 'italian', capital: 'tuscany' },
  papacy: { faith: 'latin', culture: 'italian', capital: 'rome', pope: true },
  savoy: { faith: 'latin', culture: 'occitan', capital: 'savoy' },
  blois: { faith: 'latin', culture: 'frankish', capital: 'blois', over: 'france' },
  auvergne: { faith: 'latin', culture: 'occitan', capital: 'auvergne', over: 'france' },
  brittany: { faith: 'latin', culture: 'breton', capital: 'brittany', over: 'france' },
  flanders: { faith: 'latin', culture: 'frankish', capital: 'flanders', over: 'france' },
  burgundy: { faith: 'latin', culture: 'frankish', capital: 'burgundy', over: 'france' },
  // David II a prisoner in England since Neville's Cross, 1346 (HISTORY §11): a guardian governs.
  scotland: { faith: 'latin', culture: 'celtic', capital: 'scotland', held: 'england' },
  norway: { faith: 'latin', culture: 'norse', capital: 'bergen' },
  sweden: { faith: 'latin', culture: 'norse', capital: 'sweden' },
  denmark: { faith: 'latin', culture: 'norse', capital: 'denmark' },
  teutonic: { faith: 'latin', culture: 'german', capital: 'prussia', auth: 60 },
  leinster: { faith: 'latin', culture: 'celtic', capital: 'leinster' },
  connacht: { faith: 'latin', culture: 'celtic', capital: 'connacht' },
  ailech: { faith: 'latin', culture: 'celtic', capital: 'ailech' },
  munster: { faith: 'latin', culture: 'celtic', capital: 'munster' },
  // The Empire as its princes, bound to Charles IV, King of Bohemia and King of the Romans
  // (SPEC 2026-12-09, as recommended). Louis IV of Bavaria, the rival emperor, and the Habsburgs
  // are not bound. Which prince holds which province is JUDGEMENT.
  bohemia: { faith: 'latin', culture: 'west_slav', capital: 'bohemia', auth: 60 },
  franconia: { faith: 'latin', culture: 'german', capital: 'franconia', over: 'bohemia' },
  swabia: { faith: 'latin', culture: 'german', capital: 'swabia', over: 'bohemia' },
  westphalia: { faith: 'latin', culture: 'german', capital: 'westphalia', over: 'bohemia' },
  thuringia: { faith: 'latin', culture: 'german', capital: 'thuringia', over: 'bohemia' },
  lorraine: { faith: 'latin', culture: 'german', capital: 'lorraine', over: 'bohemia' },
  saxony: { faith: 'latin', culture: 'german', capital: 'saxony', over: 'bohemia' },
  holland: { faith: 'latin', culture: 'german', capital: 'holland', over: 'bohemia' },
  bavaria: { faith: 'latin', culture: 'german', capital: 'bavaria' },
  // Louis the Brandenburger, the Wittelsbach margrave since 1323: not bound to Charles IV.
  brandenburg: { faith: 'latin', culture: 'german', capital: 'brandenburg' },
  // The Piast dukes, fiefs of the Bohemian crown since Trentschin, 1335.
  silesia: { faith: 'latin', culture: 'west_slav', capital: 'silesia', over: 'bohemia' },
  habsburg: { faith: 'latin', culture: 'german', capital: 'austria' },
  poland: { faith: 'latin', culture: 'west_slav', capital: 'krakow', auth: 60 },
  horde: { faith: 'sunni', culture: 'cuman', capital: 'volga_steppe', auth: 60 },
  kiev: { faith: 'orthodox', culture: 'rus', capital: 'kiev', over: 'horde' },
  smolensk: { faith: 'orthodox', culture: 'rus', capital: 'smolensk' },
  moscow: { faith: 'orthodox', culture: 'rus', capital: 'moscow', over: 'horde' },
  nizhny: { faith: 'orthodox', culture: 'rus', capital: 'nizhny_novgorod', over: 'horde' },
  murom: { faith: 'orthodox', culture: 'rus', capital: 'murom' },
  novgorod: { faith: 'orthodox', culture: 'rus', capital: 'novgorod' },
  sami: { faith: 'pagan', culture: 'finnic', capital: 'sapmi' },
  ahsa: { faith: 'sunni', culture: 'arab', capital: 'al_ahsa' },
};

// The eight houses (the author, 2026-12-16: "focusing on the best houses for that era. Best
// meaning a good variety in width, breadth, depth, and play styles"): four faiths, every part of
// the map, 1 province to 9, and eight ways to play. Castile and Serbia were the first draft's.
const PLAYABLE = ['hungary', 'france', 'england', 'aragon', 'lithuania', 'mamluk', 'ottoman', 'byz'];

/** The custom of succession in 1347. JUDGEMENT, from memory: the western crowns go to the eldest
 *  son by now; the Ottomans and Byzantium name an heir; the rest by faith and culture as in 1100. */
const CUSTOMS = { castile: 'eld', hungary: 'eld', france: 'eld', england: 'eld', serbia: 'eld', aragon: 'eld', byz: 'des', ottoman: 'des',
  mamluk: 'des', damascus: 'des', aleppo: 'des', poland: 'eld', bohemia: 'eld', horde: 'part', lithuania: 'part', moscow: 'part' };
const customOf = (id, faith, culture) => CUSTOMS[id]
  || (faith === 'pagan' || culture === 'turkic' || culture === 'rus' || culture === 'cuman' ? 'part'
    : faith === 'sunni' || faith === 'shia' ? 'des' : 'eld');

/** How each house plays as a rival. JUDGEMENT, a reading of each house's century. */
const STYLES = {
  hungary: [['wide', 2], ['dynastic', 2], ['strategic', 1]],
  france: [['careful', 2], ['dynastic', 2], ['strategic', 1]],
  england: [['wide', 2], ['strategic', 2], ['dynastic', 1]],
  castile: [['wide', 2], ['strategic', 2], ['dynastic', 1]],
  serbia: [['wide', 3], ['strategic', 2]],
  ottoman: [['wide', 3], ['strategic', 2], ['blob', 1]],
  byz: [['careful', 3], ['dynastic', 2], ['merchant', 1]],
  mamluk: [['careful', 2], ['strategic', 2], ['wide', 1]],
  horde: [['wide', 2], ['blob', 1], ['careful', 1]],
  marinid: [['wide', 3], ['strategic', 1]],
  venice: [['merchant', 4], ['careful', 1]],
  genoa: [['merchant', 4], ['careful', 1]],
  milan: [['strategic', 2], ['wide', 1]],
  florence: [['merchant', 3], ['careful', 1]],
  papacy: [['careful', 3], ['tall', 1]],
  bohemia: [['dynastic', 3], ['careful', 1], ['strategic', 1]],
  poland: [['strategic', 2], ['tall', 1], ['dynastic', 1]],
  lithuania: [['wide', 3], ['strategic', 1]],
  teutonic: [['wide', 2], ['strategic', 1]],
  aragon: [['merchant', 2], ['wide', 1], ['strategic', 1]],
  naples: [['dynastic', 2], ['careful', 1]],
};
const stylesOf = (id, culture) => STYLES[id] || STYLE_BY_CULTURE[culture] || STYLE_DEFAULT;

// The families by name (HISTORY §10). A null is a name not checked: drawn.
const FAMILIES = {
  hungary: { ruler: 'Louis', spouse: 'Margaret', kids: [] },
  france: { ruler: 'Philip', spouse: 'Joan', kids: ['John', 'Philip'] },
  england: { ruler: 'Edward', spouse: 'Philippa', kids: ['Edward', 'Isabella', 'Joan', 'Lionel', 'John', 'Edmund', 'Mary', 'Margaret'] },
  castile: { ruler: 'Alfonso', spouse: 'Maria', kids: ['Peter'] },
  serbia: { ruler: 'Stefan', spouse: 'Helena', kids: ['Uroš'] },
  ottoman: { ruler: 'Orhan', spouse: 'Theodora', kids: ['Süleyman', 'Murad'] },
  byz: { ruler: 'John', spouse: 'Irene', kids: ['Matthew', 'Manuel', 'Helena'] },
  aragon: { ruler: 'Peter', spouse: 'Eleanor', kids: ['Constance', 'Joanna'] },
  lithuania: { ruler: 'Algirdas', spouse: null, kids: ['Andrei', 'Dmitry', 'Vladimir', null, null] },
  mamluk: { ruler: 'Hasan', spouse: null, kids: [] },
};
/** The ruling houses' names, from memory. */
const HOUSES = { hungary: 'Anjou', france: 'Valois', england: 'Plantagenet', castile: 'Ivrea', serbia: 'Nemanjić',
  ottoman: 'Osman', byz: 'Kantakouzenos', aragon: 'Barcelona', lithuania: 'Gediminas', mamluk: 'Qalawun' };

/** What the realms of 1347 are called (on top of 1100's names for the ids both eras share). */
const REALM_NAMES = {
  byz: 'Byzantium', castile: 'Castile', portugal: 'Portugal', navarre: 'Navarre', granada: 'Granada',
  marinid: 'the Marinids', hafsid: 'the Hafsids', thabit: 'the Banu Thabit', fezzan: 'the Fezzan', barqa: 'Barqa',
  mamluk: 'the Mamluks', hejaz: 'the Hejaz', cilicia: 'Armenian Cilicia', cyprus: 'Cyprus', jalayirid: 'the Jalayirids',
  chobanid: 'the Chobanids', zakarid: 'the Zakarids', injuid: 'the Injuids', trebizond: 'Trebizond', eretnid: 'the Eretnids',
  karaman: 'Karaman', germiyan: 'Germiyan', candarid: 'the Candarids', ahis: 'the Ahis of Ankara', aydin: 'Aydin',
  teke: 'Teke', ottoman: 'the Ottomans', zealots: 'the Zealots of Thessalonica', athens: 'Catalan Athens', naples: 'Naples',
  sicily: 'Sicily', bulgaria: 'Bulgaria', wallachia: 'Wallachia', milan: 'Milan', florence: 'Florence', teutonic: 'the Teutonic Order',
  franconia: 'Nuremberg', swabia: 'Württemberg', westphalia: 'Cologne', thuringia: 'Meissen', lorraine: 'Lorraine',
  saxony: 'Saxony', bavaria: 'Bavaria', habsburg: 'Austria', lithuania: 'Lithuania', horde: 'the Golden Horde', kiev: 'Kiev',
  smolensk: 'Smolensk', moscow: 'Moscow', nizhny: 'Suzdal-Nizhny', saruhan: 'Saruhan', menteshe: 'Menteshe',
  hospitallers: 'the Knights of Rhodes', bosnia: 'Bosnia', brandenburg: 'Brandenburg', silesia: 'Silesia', novgorod: 'Novgorod', ahsa: 'al-Ahsa', bohemia: 'Bohemia', aragon: 'Aragon',
};

/** Colours of the new realms (JUDGEMENT; the convention a modern reader knows them by). A realm
 *  of both eras keeps 1100's colour. */
const HOUSE_COLOURS = {
  hungary: '#a8322e', france: '#2b4c9b', england: '#b8282e', castile: '#b0302c', serbia: '#8a2433', ottoman: '#3d7a46',
  byz: '#6a2c70', portugal: '#2f6db0', navarre: '#9b3b5a', granada: '#4f8a5e', marinid: '#6f5a3a', hafsid: '#c8a96b',
  mamluk: '#d1a640', jalayirid: '#567d8c', chobanid: '#7c8f4f', injuid: '#8c6d9e', eretnid: '#5b8f87', karaman: '#2f8f83',
  naples: '#c46b2b', milan: '#3c6e5a', florence: '#b03a48', teutonic: '#3a3a3a', lithuania: '#7a8f3a', horde: '#b8863b',
  moscow: '#8b4a2b', novgorod: '#a0603a', bohemia: '#c0c0c0', bavaria: '#4a86c5', habsburg: '#b33b3b', aragon: '#d6a12b',
  bulgaria: '#5c7a2e', wallachia: '#3a5f8a', hospitallers: '#9a2a2a', bosnia: '#c8a23a', brandenburg: '#6d7f99',
  silesia: '#d4b64a', nizhny: '#7f5a3a', saruhan: '#6e8c4a', menteshe: '#8a6f4a', trebizond: '#7d4a8c', zealots: '#8f6aa0', athens: '#c98a3a',
};

/** Aims for the houses (FRAME-objectives kinds). JUDGEMENT: what each house went on to
 *  attempt. The `why` lines are shown to the player as "In history": every line with a
 *  date was checked on 2026-12-31 (docs/HISTORY.md §9d); the few without one are judgement. */
const HISTORIC = {
  hungary: [
    { id: 'hun-naples', kind: 'take', pids: ['naples', 'apulia'], n: 1, text: 'Avenge Andrew: take Naples', why: 'Louis marched on Naples in November 1347.' },
    { id: 'hun-dalmatia', kind: 'take', pids: ['dalmatia'], n: 1, text: 'Win Dalmatia from Venice', why: 'Venice gave it up at Zadar in 1358.' },
    { id: 'hun-wallachia', kind: 'bind', realms: ['wallachia'], n: 1, text: 'Hold Wallachia as a vassal', why: 'Nicholas Alexander swore loyalty to Louis in 1344.' },
    { id: 'hun-poland', kind: 'tie', realms: ['poland'], text: 'A Polish crown by kinship', why: 'Louis became king of Poland in 1370.' },
    { id: 'hun-serbia', kind: 'bind', realms: ['serbia', 'bulgaria'], n: 1, text: 'Bring a Balkan crown under Hungary', why: 'Louis took Vidin in 1365.' },
    { id: 'hun-keep', kind: 'keep', pids: ['esztergom', 'transylvania'], text: 'Lose nothing of the kingdom', why: 'The heart of the kingdom, and its shield to the east.' },
  ],
  france: [
    { id: 'fra-aquitaine', kind: 'take', pids: ['aquitaine'], n: 1, text: 'Drive the English from Guyenne', why: 'Charles V won most of it back in the 1370s.' },
    { id: 'fra-paris', kind: 'keep', pids: ['paris', 'normandy'], text: 'Hold Paris and Normandy all century', why: 'Lost to the English in 1419-20.' },
    { id: 'fra-brittany', kind: 'bind', realms: ['brittany'], n: 1, text: 'Keep Brittany sworn to France', why: 'Its war of succession ran 1341-1364.' },
    { id: 'fra-flanders', kind: 'tie', realms: ['flanders'], text: 'A marriage with Flanders', why: 'Philip the Bold married its heiress in 1369.' },
    { id: 'fra-burgundy', kind: 'bind', realms: ['burgundy', 'flanders'], n: 2, text: 'Burgundy and Flanders bound to the crown', why: 'Both went to a son of France by 1384.' },
    { id: 'fra-grow', kind: 'grow', factor: 1.5, text: 'A crown half again as great', why: 'By 1453 the English held only Calais.' },
  ],
  england: [
    { id: 'eng-france', kind: 'take', pids: ['paris', 'normandy', 'orleans', 'champagne'], n: 1, text: 'Make good the claim to France', why: 'Henry V held Paris in 1420.' },
    { id: 'eng-aquitaine', kind: 'keep', pids: ['aquitaine'], text: 'Hold Gascony all century', why: 'Lost at Castillon in 1453.' },
    { id: 'eng-poitou', kind: 'take', pids: ['poitou', 'anjou'], n: 1, text: 'Greater Aquitaine', why: 'Won at Brétigny in 1360.' },
    { id: 'eng-scots', kind: 'bind', realms: ['scotland'], n: 1, text: 'Bring Scotland to terms', why: 'David II was Edward\'s prisoner from 1346.' },
    { id: 'eng-brittany', kind: 'bind', realms: ['brittany'], n: 1, text: 'A Montfort Brittany at England\'s side', why: 'Edward backed the Montforts from 1341.' },
    { id: 'eng-castile', kind: 'tie', realms: ['castile'], text: 'A marriage with Castile', why: 'Joan was sent to marry Peter in 1348; John of Gaunt married Constance in 1371.' },
  ],
  castile: [
    { id: 'cas-granada', kind: 'take', pids: ['granada'], n: 1, text: 'Finish the Reconquista: take Granada', why: 'It fell only in 1492.' },
    { id: 'cas-south', kind: 'keep', pids: ['seville', 'cordoba'], text: 'Hold Andalusia all century', why: 'Won in 1236-48 and kept.' },
    { id: 'cas-navarre', kind: 'bind', realms: ['navarre'], n: 1, text: 'Bring Navarre under Castile', why: 'Henry II made war on Navarre in 1378 and dictated the peace at Briones.' },
    { id: 'cas-aragon', kind: 'take', pids: ['valencia', 'zaragoza'], n: 1, text: 'Win the war of the two Peters', why: 'Castile and Aragon went to war in 1356; the last peace came in 1375.' },
    { id: 'cas-portugal', kind: 'tie', realms: ['portugal'], text: 'A marriage with Portugal', why: 'John I of Castile married Beatrice of Portugal in 1383.' },
    { id: 'cas-africa', kind: 'take', pids: ['fez', 'tlemcen', 'sus'], n: 1, text: 'Carry the war into Africa', why: 'Gibraltar and the Strait were the prize of 1340-50.' },
  ],
  serbia: [
    { id: 'srb-thessalonica', kind: 'take', pids: ['thessalonica'], n: 1, text: 'Take Thessalonica', why: 'Dušan tried for it in 1334 and never took it.' },
    { id: 'srb-city', kind: 'take', pids: ['constantinople'], n: 1, text: 'The emperor of the Serbs and Greeks in Constantinople', why: 'Dušan\'s aim from his crowning in 1346.' },
    { id: 'srb-keep', kind: 'keep', pids: ['raska', 'duklja'], text: 'Hold the empire together', why: 'It broke apart after 1355.' },
    { id: 'srb-bulgaria', kind: 'bind', realms: ['bulgaria'], n: 1, text: 'Bulgaria under the Serbian crown', why: 'Dušan was the Bulgarian tsar\'s brother-in-law.' },
    { id: 'srb-coast', kind: 'take', pids: ['thessalonica', 'thebes'], n: 1, text: 'Thessalonica or the Greek south', why: 'Epirus and Thessaly were his by 1348; Thessalonica never was.' }
  ],
  ottoman: [
    { id: 'ott-gallipoli', kind: 'take', pids: ['gallipoli'], n: 1, text: 'Cross into Europe: take Gallipoli', why: 'Süleyman took it after the earthquake of 1354.' },
    { id: 'ott-thrace', kind: 'take', pids: ['adrianople'], n: 1, text: 'Take Adrianople', why: 'Taken in the 1360s; the sources give years from 1361 to 1369.' },
    { id: 'ott-ankara', kind: 'take', pids: ['ancyra'], n: 1, text: 'Take Ankara from the Ahis', why: 'Taken in Orhan\'s last years, by most accounts in 1354.' },
    { id: 'ott-grow', kind: 'grow', factor: 4, text: 'From a beylik to an empire', why: 'A small beylik in 1347; an empire by 1453.' },
    { id: 'ott-sofia', kind: 'take', pids: ['sofia'], n: 1, text: 'Take Sofia', why: 'Taken in the 1380s; the sources differ on the year.' },
    { id: 'ott-byz', kind: 'bind', realms: ['byz'], n: 1, text: 'The emperors as vassals', why: 'John V became the sultan\'s tributary in the early 1370s.' },
    { id: 'ott-city', kind: 'take', pids: ['constantinople'], n: 1, text: 'Constantinople', why: 'Taken by Mehmed II, 29 May 1453.' },
  ],
  aragon: [
    { id: 'arg-sardinia', kind: 'keep', pids: ['sardinia'], text: 'Hold Sardinia all century', why: 'Arborea and Genoa fought Aragon for it from 1353.' },
    { id: 'arg-corsica', kind: 'take', pids: ['corsica'], n: 1, text: 'Take Corsica from Genoa', why: 'Granted to Aragon by the pope in 1297 and never held.' },
    { id: 'arg-sicily', kind: 'tie', realms: ['sicily'], text: 'A marriage with Sicily', why: 'Peter IV\'s daughter Constance married Frederick III of Sicily in 1361.' },
    { id: 'arg-sicily-bind', kind: 'bind', realms: ['sicily'], n: 1, text: 'Sicily back under Aragon', why: 'Joined to the crown of Aragon in 1409.' },
    { id: 'arg-naples', kind: 'take', pids: ['naples', 'apulia'], n: 1, text: 'The crown of Naples', why: 'Alfonso V took Naples in 1442.' },
    { id: 'arg-castile', kind: 'keep', pids: ['valencia', 'zaragoza'], text: 'Hold Valencia and the Ebro against Castile', why: 'Castile invaded in the war of the two Peters, from 1356; Aragon kept Valencia.' },
  ],
  lithuania: [
    { id: 'lit-kiev', kind: 'take', pids: ['kiev'], n: 1, text: 'Take Kiev', why: 'Algirdas took it after the Blue Waters, 1362.' },
    { id: 'lit-rus', kind: 'grow', factor: 2, text: 'Gather the lands of Rus', why: 'Algirdas took Bryansk and Kiev, and made Lithuania Moscow\'s rival.' },
    { id: 'lit-smolensk', kind: 'bind', realms: ['smolensk'], n: 1, text: 'Bring Smolensk under Lithuania', why: 'Smolensk\'s prince became Lithuania\'s vassal in 1386.' },
    { id: 'lit-moscow', kind: 'take', pids: ['moscow'], n: 1, text: 'Take Moscow', why: 'Algirdas besieged it in 1368 and 1370 and failed.' },
    { id: 'lit-keep', kind: 'keep', pids: ['lithuania'], text: 'Hold Lithuania against the Order', why: 'Algirdas fought the Teutonic Order all his reign.' },
    { id: 'lit-poland', kind: 'tie', realms: ['poland'], text: 'A Polish crown by marriage', why: 'Jogaila married Jadwiga in 1386.' },
  ],
  mamluk: [
    { id: 'mam-syria', kind: 'bind', realms: ['damascus', 'aleppo'], n: 2, text: 'Damascus and Aleppo sworn to Cairo, or yours', why: 'Aleppo\'s governor raised Syria against the sultan in 1352.' },
    { id: 'mam-alex', kind: 'keep', pids: ['alexandria'], text: 'Hold Alexandria', why: 'Peter I of Cyprus sacked it in 1365.' },
    { id: 'mam-jerusalem', kind: 'keep', pids: ['jerusalem'], text: 'Keep Jerusalem', why: 'Held by the sultans from 1260 to 1517.' },
    { id: 'mam-cilicia', kind: 'take', pids: ['cilicia'], n: 1, text: 'Take Armenian Cilicia', why: 'Sis fell to the Mamluks in 1375.' },
    { id: 'mam-cyprus', kind: 'bind', realms: ['cyprus'], n: 1, text: 'Cyprus as a tributary', why: 'Barsbay made Cyprus pay tribute in 1426.' },
    { id: 'mam-baghdad', kind: 'take', pids: ['baghdad'], n: 1, text: 'Take Baghdad', why: 'The caliph sat in Cairo; Baghdad was the Mongols\' from 1258.' },
  ],
  byz: [
    { id: 'byz-city', kind: 'keep', pids: ['constantinople'], text: 'Hold the City until the end', why: 'It fell in 1453.' },
    { id: 'byz-morea', kind: 'keep', pids: ['peloponnese'], text: 'Hold the Morea', why: 'Manuel ruled it as despot from 1349.' },
    { id: 'byz-thess', kind: 'take', pids: ['thessalonica'], n: 1, text: 'Bring Thessalonica back from the Zealots', why: 'John VI entered it in 1350.' },
    { id: 'byz-bithynia', kind: 'take', pids: ['nicaea'], n: 1, text: 'Win back Bithynia', why: 'Lost to Orhan in 1331.' },
    { id: 'byz-serbia', kind: 'tie', realms: ['serbia'], text: 'A marriage with the Serbian emperor', why: 'Dušan had taken Macedonia from the empire, and Thessaly and Epirus were next.' },
    { id: 'byz-grow', kind: 'grow', factor: 2, text: 'A greater empire than John VI found', why: 'John VI won the throne in 1347 after six years of civil war.' },
  ],
};

/** What the armies of 1347 are called, where a culture's differ from 1100's (src/data/army.js
 *  armyOf), and the type a culture is known for where that changed. JUDGEMENT, from memory, names
 *  checked as names only: men-at-arms in plate in place of knights, England's longbowmen (its own
 *  type now the archer: Crécy, 1346), the Genoese crossbowmen, the Ottomans' sipahis and azaps,
 *  hobelars, and gunners for the engineers from the bombards' time. */
const LATIN_1347 = { heavy: 'Men-at-arms', spear: 'Pikemen', light: 'Hobelars', engineers: 'Gunners' };
const ARMY = {
  frankish: { names: LATIN_1347 }, occitan: { names: { ...LATIN_1347, light: 'Almogavars' } },
  english: { names: { ...LATIN_1347, archer: 'Longbowmen' }, own: 'archer' }, german: { names: LATIN_1347 },
  italian: { names: { ...LATIN_1347, archer: 'Genoese crossbowmen' } }, iberian: { names: { ...LATIN_1347, light: 'Jinetes' } },
  magyar: { names: { ...LATIN_1347, light: 'Horse archers' } }, west_slav: { names: LATIN_1347 }, celtic: { names: { ...LATIN_1347, spear: 'Galloglass' } },
  turkic: { names: { heavy: 'Sipahis', spear: 'Azaps', archer: 'Foot archers', light: 'Akıncı raiders', engineers: 'Gunners' } },
  greek: { names: { heavy: 'Kavallarioi', spear: 'Infantry of the themes', archer: 'Toxotai', light: 'Turkopouloi', engineers: 'Gunners' } },
  baltic: { names: { heavy: 'Boyars', spear: 'Spearmen', archer: 'Bowmen', light: 'Horse raiders', engineers: 'Engineers' } },
};

// The house cuts of 1347 (sim/hard.js --era=era1347).
import { HARD } from './hard-era1347.js';
// The sea lanes: 1100's, and the galleys' run from Caffa to Pera and Trebizond.
const SEA = [...SEA1100, ['caffa', 'pera'], ['caffa', 'trebizond']];
export const E1347 = { ERA, PROVINCES, SEA, HOLY, REALMS, PLAYABLE, customOf, stylesOf, FAMILIES, HOUSES,
  REALM_NAMES, HOUSE_COLOURS, HISTORIC, HARD, DIFFICULTY: {}, OUTREMER: [], ARMY, HELD };
