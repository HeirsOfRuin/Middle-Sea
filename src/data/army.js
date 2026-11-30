// Men-at-arms (docs/FRAME-army.md, approved 2026-11-30): five types, the battle each is made for,
// and what beats it; and the name each culture gives them, and the type each culture is known for.
// JUDGEMENT, not sourced: the names are the era's usual ones (knights, cataphracts, mamluks,
// turcopoles, jinetes, toxotai...), checked as names, not as numbers (docs/HISTORY.md §3).

/** worth: how many levymen a man of this type is worth, by the plan his side fights with.
 *  beatenBy: the type that takes his edge away. */
export const TYPES = {
  heavy: { cost: 50, upkeep: 2.5, worth: { pitched: 3.0, hold: 1.5, raid: 1.4, siege: 1.5 }, beatenBy: 'spear' },
  spear: { cost: 25, upkeep: 1, worth: { pitched: 1.6, hold: 2.4, raid: 1.2, siege: 1.5 }, beatenBy: 'archer' },
  archer: { cost: 30, upkeep: 1.5, worth: { pitched: 1.6, hold: 2.4, raid: 1.2, siege: 1.9 }, beatenBy: 'light' },
  light: { cost: 35, upkeep: 1.5, worth: { pitched: 1.8, hold: 1.3, raid: 2.8, siege: 1.3 }, beatenBy: 'heavy' },
  engineers: { cost: 40, upkeep: 1.5, worth: { pitched: 0.8, hold: 1.0, raid: 0.7, siege: 1.0 }, beatenBy: null },
};
export const TYPE_IDS = Object.keys(TYPES);

/** What each culture calls each type, and its own type (cheaper, a little better). A culture not
 *  listed takes its family's names (FAMILY in era1100.js). */
const LATIN = { heavy: 'Knights', spear: 'Serjeants', archer: 'Crossbowmen', light: 'Turcopoles', engineers: 'Engineers' };
const GREEK = { heavy: 'Cataphracts', spear: 'Skoutatoi', archer: 'Toxotai', light: 'Trapezitai', engineers: 'Mangonel crews' };
const MUSLIM = { heavy: 'Mamluks', spear: 'Ahdath militia', archer: 'Foot archers', light: 'Horse archers', engineers: 'Naffatun' };
const RUS = { heavy: 'Druzhina', spear: 'Town militia', archer: 'Archers', light: 'Steppe horse', engineers: 'Engineers' };
export const CULTURE_ARMY = {
  frankish: { names: LATIN, own: 'heavy' }, occitan: { names: LATIN, own: 'heavy' }, english: { names: LATIN, own: 'spear' },
  german: { names: LATIN, own: 'heavy' }, breton: { names: LATIN, own: 'light' }, celtic: { names: { ...LATIN, light: 'Hobelars' }, own: 'light' },
  italian: { names: LATIN, own: 'archer' }, iberian: { names: { ...LATIN, light: 'Jinetes' }, own: 'light' },
  magyar: { names: { ...LATIN, light: 'Horse archers' }, own: 'light' }, west_slav: { names: LATIN, own: 'spear' },
  south_slav: { names: LATIN, own: 'spear' }, norse: { names: { ...LATIN, spear: 'Huscarls' }, own: 'spear' },
  greek: { names: GREEK, own: 'heavy' }, armenian: { names: { ...GREEK, heavy: 'Azat horse' }, own: 'heavy' }, georgian: { names: { ...GREEK, heavy: 'Monaspa' }, own: 'heavy' },
  turkic: { names: { ...MUSLIM, light: 'Turcoman horse archers' }, own: 'light' }, cuman: { names: { ...MUSLIM, heavy: 'Noble horse', light: 'Horse archers' }, own: 'light' },
  arab: { names: MUSLIM, own: 'heavy' }, egyptian: { names: { ...MUSLIM, archer: 'Sudanese archers' }, own: 'archer' },
  berber: { names: { ...MUSLIM, light: 'Zanata horse' }, own: 'light' }, andalusi: { names: { ...MUSLIM, light: 'Jinetes' }, own: 'light' },
  persian: { names: { ...MUSLIM, heavy: 'Ghulams' }, own: 'heavy' }, rus: { names: RUS, own: 'heavy' },
};
export const armyOf = (culture) => CULTURE_ARMY[culture] || { names: LATIN, own: null };
