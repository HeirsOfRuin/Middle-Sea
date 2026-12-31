// The seam between eras (docs/FRAME-seam.md, option B, built 2026-12-16).
//
// One era is in play at a time. The engine imports the era's world from here, never from an
// era's own file. useEra(id) empties these tables and refills them IN PLACE, and every table
// built from them (the map graph in geo.js, the coasts in buildings.js) is rebuilt in place by a
// hook. In place matters: the phone's one-file build (tools/bundle.js) copies each import when
// the modules link, so a table that was reassigned instead of refilled would leave the phone
// playing the second era on the first era's map while every test in Node passed.
//
// A game keeps its era in s.era; a game without one is 1100 (every save made before the seam).
// newGame, advance and view call useEra, so whatever loads a save plays it in its own era.

import * as E1100 from './era1100.js';
import { E1347 } from './era1347.js';
import { E323 } from './era323.js';
import { E527 } from './era527.js';
import { D } from './tuning.js';
import { FAMILIES, HOUSES, REALM_NAMES } from './names.js';
import { HISTORIC } from './objectives.js';
import { HARD } from './hard.js';
import { DIFFICULTY } from './difficulty.js';
import { HOUSE_COLOURS } from './colours.js';
import { OUTREMER, ARMY_ERA } from './army.js';

export const ERA = {};
export const PROVINCES = [];
export const SEA = [];
export const HOLY = {};
export const REALMS = {};
export const PLAYABLE = [];
const RULES = { customOf: null, stylesOf: null };
export const customOf = (...a) => RULES.customOf(...a);
export const stylesOf = (...a) => RULES.stylesOf(...a);

/** The calendar, from the era (FRAME-seam step 4): the year of half-year t, and the last year. */
export const yearOf = (t) => ERA.start + Math.floor(t / 2);
export const endYear = () => ERA.start + D.turns / 2;
/** A year as it is written: 323 BCE is -323 in the engine. */
export const yearName = (y) => (y < 0 ? `${-y} BCE` : String(y));

// The first era's tables as they stand when the code loads: the base a later era starts from.
const copy = (o) => (Array.isArray(o) ? [...o] : o instanceof Set ? new Set(o) : { ...o });
const BASE = { FAMILIES: copy(FAMILIES), HOUSES: copy(HOUSES), REALM_NAMES: copy(REALM_NAMES), HISTORIC: copy(HISTORIC),
  HARD: copy(HARD), DIFFICULTY: copy(DIFFICULTY), HOUSE_COLOURS: copy(HOUSE_COLOURS), OUTREMER: copy(OUTREMER) };

const ERAS = {
  era1100: { ...E1100, ...BASE },
  // A later era names what it changes. Names and colours start from 1100's (a house of both
  // eras keeps its colour); the families, aims and cuts are its own or none.
  era1347: { ...E1347, REALM_NAMES: { ...BASE.REALM_NAMES, ...E1347.REALM_NAMES },
    HOUSE_COLOURS: { ...BASE.HOUSE_COLOURS, ...E1347.HOUSE_COLOURS } },
  // Frameworks, not on the title (docs/FRAME-era323.md, FRAME-era527.md).
  era323: E323,
  era527: { ...E527, REALM_NAMES: { ...BASE.REALM_NAMES, ...E527.REALM_NAMES } },
};
export const ERA_IDS = Object.keys(ERAS);
/** For a test: an era made up on the spot (FRAME-seam step 7). */
export const registerEra = (id, era) => { ERAS[id] = era; };

function fill(into, from = Array.isArray(into) ? [] : {}) {
  if (Array.isArray(into)) { into.length = 0; into.push(...from); }
  else if (into instanceof Set) { into.clear(); for (const x of from) into.add(x); }
  else { for (const k of Object.keys(into)) delete into[k]; Object.assign(into, from); }
}

const hooks = [];
/** A table built from the era registers here; it runs now and again at every change of era. */
export function onEra(fn) { hooks.push(fn); fn(); }

/** Put era `id` in play. Cheap when it is already in play. */
export function useEra(id = 'era1100') {
  if (ERA.id === id) return;
  const e = ERAS[id];
  if (!e) throw new Error(`no such era: ${id}`);
  fill(ERA, e.ERA); fill(PROVINCES, e.PROVINCES); fill(SEA, e.SEA); fill(HOLY, e.HOLY);
  fill(REALMS, e.REALMS); fill(PLAYABLE, e.PLAYABLE);
  RULES.customOf = e.customOf; RULES.stylesOf = e.stylesOf;
  fill(FAMILIES, e.FAMILIES); fill(HOUSES, e.HOUSES); fill(REALM_NAMES, e.REALM_NAMES); fill(HISTORIC, e.HISTORIC);
  fill(HARD, e.HARD); fill(DIFFICULTY, e.DIFFICULTY); fill(HOUSE_COLOURS, e.HOUSE_COLOURS); fill(OUTREMER, e.OUTREMER || []); fill(ARMY_ERA, e.ARMY || {});
  D.turns = e.ERA.turns;
  for (const fn of hooks) fn();
}
/** The era a game is played in: its own, or 1100 for a game made before eras. */
export const eraOf = (s) => s?.era || 'era1100';
/** Put a game's era in play (the facade calls this before it touches a game). */
export const enterEra = (s) => useEra(eraOf(s));

useEra('era1100');
