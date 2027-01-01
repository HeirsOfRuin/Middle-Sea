// Successors of Alexander, 323 to 223 BCE: a FRAMEWORK (docs/FRAME-era323.md, a draft for the
// author; 2026-12-31). It loads, plays by the rules and switches cleanly (test/era-early.test.js).
// It is not on the title: nothing here is balanced, and its own mechanic is not built.
//
// The settlement at Babylon is HISTORY §15, row by row: some checked, most from memory. The peoples
// beyond the empire, every wealth, wall and ability, are JUDGEMENT. Alexander's east beyond
// Persis and Parthia, Epirus, Caria and Hellespontine Phrygia have no province on 1100's map.

import { SEA } from './era1100.js';
import { layWorld } from './era-early.js';

// Years before the era are negative: 323 BCE is -323 (era.js yearName). The hundred years end
// before year 1, so the missing year 0 never matters.
const ERA = { id: 'era323', start: -323, turns: 200, name: 'Successors of Alexander', early: true,
  // Rules of 1100 that have no place here (turn.js puts them in the game's options): no holy war,
  // no military orders; the research tree and the buildings are 1100's and wait for their own.
  off: { noHolyWar: true, noOrders: true, noTech: true, noBuildings: true },
  // Court matters that speak of bishops, pilgrims, relics and sects (matters.js).
  skip: ['clergy', 'see', 'pilgrims', 'relic', 'heresy', 'call', 'order', 'scholars'] };

const HELD = {
  // The regent Perdiccas, with the kings and the royal army at Babylon; the satraps bound to him.
  perdiccas: ['baghdad', 'khuzestan'],
  // Seleucus had a command and no land until 321; the author gives him a little to start (SPEC
  // 2027-01-01): southern Babylonia, held of the regent.
  seleucid: ['basra'],
  persis: ['fars'], media: ['hamadan', 'rayy', 'isfahan'], atropatene: ['tabriz'], parthia: ['tabaristan'],
  mesopotamia: ['mosul', 'edessa'], syria: ['damascus', 'homs', 'aleppo', 'antioch', 'shaizar', 'tripoli', 'tyre', 'acre', 'jaffa', 'jerusalem', 'ascalon'],
  cilicia: ['cilicia'], lydia: ['smyrna'],
  antigonid: ['ancyra', 'amorium', 'konya', 'aksaray', 'attaleia'],
  antipatrid: ['thessalonica'], athens: ['thebes'], sparta: ['peloponnese'],
  lysimachid: ['adrianople', 'constantinople'], odrysians: ['sofia'],
  ptolemy: ['alexandria', 'cairo', 'qus'], cyrene: ['barqa'], cyprus: ['cyprus'], crete: ['crete'],
  bithynia: ['nicaea'], paphlagonia: ['paphlagonia'], cappadocia: ['caesarea', 'sivas', 'trebizond'],
  armenia: ['ani', 'erzurum', 'erzincan', 'ahlat', 'malatya'], colchis: ['kutaisi', 'tbilisi'], albania: ['ganja', 'shirvan', 'derbent'],
  // The west.
  carthage: ['tunis', 'mahdia', 'gabes', 'tripolitania', 'palermo', 'sardinia', 'mallorca'], syracuse: ['syracuse'], taras: ['calabria'],
  rome: ['rome', 'naples'], samnites: ['apulia'], etruscans: ['tuscany', 'pisa', 'corsica'], picentes: ['ancona'],
  cisalpine: ['lombardy'], veneti: ['venice'], ligures: ['genoa', 'savoy'], massalia: ['provence'],
  numidians: ['constantine', 'zab', 'bejaia', 'algiers'], mauri: ['tlemcen', 'fez', 'marrakesh', 'sus', 'sijilmasa'], garamantes: ['fezzan'],
  turdetani: ['seville', 'cordoba', 'granada'], iberians: ['murcia', 'valencia', 'barcelona', 'zaragoza'], lusitani: ['lisbon', 'badajoz', 'coimbra'],
  celtiberians: ['toledo', 'burgos', 'leon'], cantabri: ['compostela', 'pamplona', 'huesca'],
  // The north.
  volcae: ['toulouse', 'aquitaine'], arverni: ['auvergne', 'poitou', 'orleans', 'blois'], aedui: ['burgundy', 'champagne'], armorici: ['brittany', 'anjou'],
  belgae: ['flanders', 'paris', 'normandy', 'holland'], treveri: ['lorraine', 'franconia'], helvetii: ['swabia'], boii: ['bohemia', 'bavaria'], norici: ['austria', 'carinthia'],
  britons: ['london', 'wessex', 'mercia', 'york', 'wales', 'gwynedd'], caledonians: ['scotland', 'moray', 'orkney'], ierne: ['dublin', 'munster', 'leinster', 'connacht', 'ailech'],
  germans: ['saxony', 'westphalia', 'thuringia', 'jutland', 'denmark', 'scania'], northmen: ['norway', 'bergen', 'viken', 'halogaland', 'sweden', 'gotaland', 'norrland'],
  illyrians: ['dalmatia', 'slavonia'], taulantii: ['dyrrachium', 'duklja'], dardani: ['raska'], pannonians: ['esztergom', 'alfold'], getae: ['transylvania', 'wallachia', 'paristrion'],
  vistula: ['pomerania', 'greater_poland', 'krakow'], aestii: ['prussia', 'courland', 'lithuania'], neuri: ['galicia', 'volhynia', 'turov', 'polotsk'],
  bosporus: ['crimea'], scythians: ['lukomorye', 'cumania', 'kiev', 'pereyaslavl', 'chernigov'], sarmatians: ['don_steppe', 'volga_steppe', 'alania'],
  forest: ['smolensk', 'suzdal', 'novgorod', 'pskov', 'murom', 'mordvinia', 'volga_bulgaria', 'bashkiria'], fenni: ['finland', 'karelia', 'estonia', 'livonia', 'sapmi', 'zavolochye', 'dvina', 'perm', 'pechora'],
  gerrha: ['al_ahsa'], lihyan: ['medina'],
};

// One faith, the old gods: men of the age honoured the gods of wherever they stood, so a ruler's
// faith is not what loosens his grip; his people's tongue is. Judea keeps its own.
const G = 'old_gods', M = [G, 'macedonian'], H = [G, 'hellenic'], I = [G, 'iranian'], P = [G, 'punic'], B = [G, 'berber'], C = [G, 'gallic'], S = [G, 'scythian'], IT = [G, 'italic'], N = [G, 'finnic'];
const PEOPLE = {
  perdiccas: M, seleucid: M, persis: M, media: M, atropatene: I, parthia: I, mesopotamia: M, syria: M, cilicia: M, lydia: M, antigonid: M, antipatrid: M, lysimachid: M, ptolemy: M,
  athens: H, sparta: H, cyrene: H, cyprus: H, crete: H, syracuse: H, taras: H, massalia: H, bosporus: H, odrysians: C, bithynia: C, paphlagonia: I, cappadocia: I,
  armenia: [G, 'armenian'], colchis: [G, 'georgian'], albania: I, carthage: P, rome: IT, samnites: IT, etruscans: IT, picentes: IT, veneti: IT, ligures: C, cisalpine: C,
  numidians: B, mauri: B, garamantes: B, turdetani: C, iberians: C, lusitani: C, celtiberians: C, cantabri: C,
  volcae: C, arverni: C, aedui: C, armorici: C, belgae: C, treveri: C, helvetii: C, boii: C, norici: C, britons: C, caledonians: C, ierne: C,
  germans: [G, 'norse'], northmen: [G, 'norse'], illyrians: C, taulantii: C, dardani: C, pannonians: C, getae: C,
  vistula: [G, 'baltic'], aestii: [G, 'baltic'], neuri: [G, 'baltic'], scythians: S, sarmatians: S, forest: N, fenni: N, gerrha: [G, 'aramaean'], lihyan: [G, 'aramaean'],
};
const A = (c, d = null, w = null) => [null, c, d, w];
const AT = {
  baghdad: A('aramaean', 5, 4), basra: A('aramaean', 2), khuzestan: A('iranian', 4, 3), fars: A('iranian', 3, 2), hamadan: A('iranian', 3, 3), rayy: A('iranian', 2), isfahan: A('iranian', 2),
  mosul: A('aramaean', 2), edessa: A('aramaean', 2), damascus: A('aramaean', 3, 2), homs: A('aramaean', 1), aleppo: A('aramaean', 2), antioch: A('aramaean', 1), shaizar: A('aramaean', 1),
  tripoli: A('punic', 2), tyre: A('punic', 2, 3), acre: A('punic', 2), jaffa: A('aramaean', 1), ascalon: A('punic', 2, 3), jerusalem: ['judean', 'aramaean', 1, 2],
  cilicia: A('aramaean', 2), smyrna: A('hellenic', 4, 3), ancyra: A('gallic', 1), amorium: A('gallic', 2), konya: A('gallic', 1), aksaray: A('gallic', 1), attaleia: A('hellenic', 2),
  alexandria: A('nile', 4, 2), cairo: A('nile', 5, 3), qus: A('nile', 3, 1), adrianople: A('gallic', 2), constantinople: A('hellenic', 3, 4),
  thessalonica: [null, null, 4, 3], thebes: [null, null, 4, 3], peloponnese: [null, null, 3, 2], syracuse: [null, null, 4, 4], tunis: [null, null, 5, 4], rome: [null, null, 3, 3], naples: [null, null, 3, 2],
  sardinia: A('berber', 1), mallorca: A('gallic', 1), crimea: A('hellenic', 3, 2),
};
const WILD = ['numidians', 'mauri', 'garamantes', 'lusitani', 'celtiberians', 'cantabri', 'volcae', 'arverni', 'aedui', 'armorici', 'belgae', 'treveri', 'helvetii', 'boii', 'norici', 'britons', 'caledonians', 'ierne',
  'germans', 'northmen', 'illyrians', 'taulantii', 'dardani', 'pannonians', 'getae', 'vistula', 'aestii', 'neuri', 'scythians', 'sarmatians', 'forest', 'fenni', 'lihyan', 'ligures', 'cisalpine', 'albania'];
const PROVINCES = layWorld({ era: 'era323', held: HELD, people: PEOPLE, at: AT, wild: WILD, cap: 2, hubs: ['alexandria', 'tyre', 'tunis', 'syracuse', 'constantinople', 'baghdad', 'smyrna'] });

const CAPITAL = { perdiccas: 'baghdad', antigonid: 'amorium', ptolemy: 'cairo', syria: 'damascus', media: 'hamadan', lysimachid: 'adrianople', carthage: 'tunis', armenia: 'ani', cappadocia: 'caesarea', rome: 'rome' };
const SATRAPS = ['persis', 'media', 'atropatene', 'parthia', 'mesopotamia', 'syria', 'cilicia', 'lydia'];
// [age, martial, stewardship, diplomacy]; ages by HISTORY §15, abilities JUDGEMENT.
const RULED = {
  perdiccas: { auth: 50, ruler: [32, 7, 5, 4], spouse: null, kids: [], kin: 1 },          // brother Alcetas
  antipatrid: { auth: 60, ruler: [76, 7, 8, 7], spouse: null, kids: [[35, 'm'], [27, 'f'], [22, 'f']], kin: 2 },   // Cassander; Phila; Eurydice and Nicaea were others
  antigonid: { auth: 60, ruler: [59, 8, 7, 5], spouse: 45, kids: [[13, 'm']], kin: 1 },   // Stratonice; Demetrius
  ptolemy: { auth: 60, ruler: [43, 7, 9, 8], spouse: null, kids: [], kin: 1 },            // brother Menelaus
  lysimachid: { auth: 50, ruler: [37, 8, 7, 4], spouse: null, kids: [], kin: 1 },
  seleucid: { auth: 50, ruler: [35, 8, 7, 6], spouse: 20, kids: [], kin: 1 },             // Apama, married at Susa in 324 (her age JUDGEMENT); Antiochus not yet born or an infant
};
const REALMS = Object.fromEntries(Object.keys(HELD).map((id) => [id, { faith: PEOPLE[id][0], culture: PEOPLE[id][1], capital: CAPITAL[id] || HELD[id][0],
  ...(SATRAPS.includes(id) || id === 'seleucid' ? { over: 'perdiccas' } : {}), ...(id === 'athens' || id === 'sparta' ? { over: 'antipatrid' } : {}), ...(WILD.includes(id) ? { auth: 35 } : {}), ...(RULED[id] || {}) }]));

const PLAYABLE = ['perdiccas', 'antipatrid', 'antigonid', 'ptolemy', 'lysimachid', 'seleucid'];
/** Succession, JUDGEMENT: the Successors named their heirs; peoples without kings of a line part. */
const customOf = (id, faith, culture) => (culture === 'macedonian' || culture === 'iranian' ? 'des' : WILD.includes(id) ? 'part' : 'eld');
const STYLES = { perdiccas: [['wide', 2], ['blob', 1]], antigonid: [['wide', 3], ['strategic', 2]], antipatrid: [['careful', 2], ['strategic', 1]], ptolemy: [['tall', 2], ['careful', 2], ['strategic', 1]],
  lysimachid: [['strategic', 2], ['tall', 1]], seleucid: [['strategic', 2], ['wide', 2]], carthage: [['merchant', 3], ['wide', 1]], rome: [['wide', 3], ['strategic', 1]], syracuse: [['merchant', 1], ['wide', 1]] };
const stylesOf = (id) => STYLES[id] || (WILD.includes(id) ? [['careful', 3], ['tall', 1]] : [['careful', 2], ['strategic', 1], ['wide', 1]]);

const FAMILIES = {
  perdiccas: { ruler: 'Perdiccas', spouse: null, kids: [] }, antipatrid: { ruler: 'Antipater', spouse: null, kids: ['Cassander', 'Phila', 'Nicaea'] },
  antigonid: { ruler: 'Antigonus', spouse: 'Stratonice', kids: ['Demetrius'] }, ptolemy: { ruler: 'Ptolemy', spouse: null, kids: [] }, lysimachid: { ruler: 'Lysimachus', spouse: null, kids: [] },
  seleucid: { ruler: 'Seleucus', spouse: 'Apama', kids: [] },
};
const HOUSES = { perdiccas: 'Orestis', antipatrid: 'Antipatrid', antigonid: 'Antigonid', ptolemy: 'Lagid', lysimachid: 'Agathoclid', seleucid: 'Seleucid' };
const REALM_NAMES = {
  perdiccas: 'the Regency', seleucid: 'Southern Babylonia', persis: 'Persis', media: 'Media', atropatene: 'Atropatene', parthia: 'Parthia', mesopotamia: 'Mesopotamia', syria: 'Syria', cilicia: 'Cilicia', lydia: 'Lydia',
  antigonid: 'Phrygia', antipatrid: 'Macedon', athens: 'Athens', sparta: 'Sparta', lysimachid: 'Thrace', odrysians: 'the Odrysians', ptolemy: 'Egypt', cyrene: 'Cyrene', cyprus: 'Cyprus', crete: 'Crete',
  bithynia: 'Bithynia', paphlagonia: 'Paphlagonia', cappadocia: 'Cappadocia', armenia: 'Armenia', colchis: 'Colchis', albania: 'Albania', carthage: 'Carthage', syracuse: 'Syracuse', taras: 'Taras',
  rome: 'Rome', samnites: 'the Samnites', etruscans: 'the Etruscans', picentes: 'the Picentes', cisalpine: 'the Cisalpine Gauls', veneti: 'the Veneti', ligures: 'the Ligures', massalia: 'Massalia',
  numidians: 'the Numidians', mauri: 'the Mauri', garamantes: 'the Garamantes', turdetani: 'the Turdetani', iberians: 'the Iberians', lusitani: 'the Lusitani', celtiberians: 'the Celtiberians', cantabri: 'the Cantabri',
  volcae: 'the Volcae', arverni: 'the Arverni', aedui: 'the Aedui', armorici: 'the Armorici', belgae: 'the Belgae', treveri: 'the Treveri', helvetii: 'the Helvetii', boii: 'the Boii', norici: 'the Norici',
  britons: 'the Britons', caledonians: 'the Caledonians', ierne: 'Ierne', germans: 'the Germans', northmen: 'the Northern peoples', illyrians: 'the Illyrians', taulantii: 'the Taulantii', dardani: 'the Dardani',
  pannonians: 'the Pannonians', getae: 'the Getae', vistula: 'the Vistula peoples', aestii: 'the Aestii', neuri: 'the Neuri', bosporus: 'the Bosporan kingdom', scythians: 'the Scythians', sarmatians: 'the Sarmatians',
  forest: 'the Forest peoples', fenni: 'the Fenni', gerrha: 'Gerrha', lihyan: 'Lihyan',
};
const HOUSE_COLOURS = { perdiccas: '#7a2f6a', antipatrid: '#2f5f9b', antigonid: '#b0552c', ptolemy: '#c9a02f', lysimachid: '#3d7a5a', seleucid: '#a8863a', carthage: '#8a2f3a', rome: '#a8322e', syracuse: '#4f86a5', athens: '#5a7fb0', sparta: '#8c3b2e' };
/** Aims, by what each man went on to try. HISTORY §15 says which are checked; "why" is left out
 *  until a line is, and no screen shows them yet. */
const HISTORIC = {
  perdiccas: [{ id: 'per-egypt', kind: 'take', pids: ['cairo'], n: 1, text: 'Take Egypt from Ptolemy' }, { id: 'per-keep', kind: 'keep', pids: ['baghdad'], text: 'Hold Babylon' }, { id: 'per-grow', kind: 'grow', factor: 1.5, text: 'Hold the empire together' }],
  antipatrid: [{ id: 'atp-greece', kind: 'keep', pids: ['thessalonica'], text: 'Hold Macedon' }, { id: 'atp-athens', kind: 'bind', realms: ['athens'], n: 1, text: 'Athens under Macedon' }, { id: 'atp-tie', kind: 'tie', realms: ['ptolemy'], text: 'A daughter married into Egypt' }],
  antigonid: [{ id: 'atg-syria', kind: 'take', pids: ['damascus', 'tyre'], n: 1, text: 'Take Syria' }, { id: 'atg-east', kind: 'take', pids: ['baghdad'], n: 1, text: 'Take Babylon' }, { id: 'atg-grow', kind: 'grow', factor: 2, text: 'Alexander\'s empire again' }],
  ptolemy: [{ id: 'pto-egypt', kind: 'keep', pids: ['cairo', 'alexandria'], text: 'Hold Egypt' }, { id: 'pto-cyrene', kind: 'take', pids: ['barqa'], n: 1, text: 'Take Cyrene' }, { id: 'pto-cyprus', kind: 'take', pids: ['cyprus'], n: 1, text: 'Take Cyprus' }],
  lysimachid: [{ id: 'lys-thrace', kind: 'keep', pids: ['adrianople'], text: 'Hold Thrace' }, { id: 'lys-asia', kind: 'take', pids: ['smyrna', 'amorium'], n: 1, text: 'Cross into Asia' }, { id: 'lys-macedon', kind: 'take', pids: ['thessalonica'], n: 1, text: 'The crown of Macedon' }],
  seleucid: [{ id: 'sel-babylon', kind: 'take', pids: ['baghdad'], n: 1, text: 'Take Babylon' }, { id: 'sel-east', kind: 'take', pids: ['hamadan', 'fars'], n: 1, text: 'Take Media or Persis' }, { id: 'sel-syria', kind: 'take', pids: ['antioch', 'damascus'], n: 1, text: 'Reach the Syrian sea' }],
};
/** What the armies are called, from memory: names only. */
const PHALANX = { names: { heavy: 'Companion cavalry', spear: 'Phalangites', archer: 'Cretan archers', light: 'Light horse', engineers: 'Siege engineers' }, own: 'spear' };
const ARMY = { macedonian: PHALANX, hellenic: { names: { heavy: 'Horsemen', spear: 'Hoplites', archer: 'Archers', light: 'Peltasts', engineers: 'Siege engineers' }, own: 'spear' },
  iranian: { names: { heavy: 'Noble horse', spear: 'Spearmen', archer: 'Archers', light: 'Horse archers', engineers: 'Engineers' }, own: 'light' },
  punic: { names: { heavy: 'Citizen horse', spear: 'Libyan spearmen', archer: 'Balearic slingers', light: 'Numidian horse', engineers: 'Engineers' }, own: 'light' },
  italic: { names: { heavy: 'Horsemen', spear: 'Legionaries', archer: 'Skirmishers', light: 'Allied horse', engineers: 'Engineers' }, own: 'spear' },
  gallic: { names: { heavy: 'Noble horse', spear: 'Swordsmen', archer: 'Slingers', light: 'Javelin men', engineers: 'Engineers' }, own: 'spear' },
  scythian: { names: { heavy: 'Lancers', spear: 'Spearmen', archer: 'Bowmen', light: 'Horse archers', engineers: 'Engineers' }, own: 'light' } };

export const E323 = { ERA, PROVINCES, SEA, HOLY: {}, REALMS, PLAYABLE, customOf, stylesOf, FAMILIES, HOUSES, REALM_NAMES, HOUSE_COLOURS, HISTORIC, HARD: {}, DIFFICULTY: {}, OUTREMER: [], ARMY, HELD };
