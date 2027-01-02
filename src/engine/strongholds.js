// Strongholds (docs/FRAME-strongholds.md, approved 2026-12-29). The author: "garrisons in keeps
// should be a thing, so opponents have to besiege it and take it before it takes surrounding
// territories, also ensure the besieged army is treated as stronger due to the wall size and keep".
//
// Every walled town has men of its own inside; walls and a keep multiply whoever fights behind
// them. A capital or a built keep is a stronghold: while it stands, its realm's provinces next to
// it can be raided but not held. A besieger starves the town out or storms it (armies.js siege).
// One rule for the player and every rival; the screens ask these functions for their working.
import { D } from '../data/tuning.js';
import { ADJ } from './geo.js';
import { provFx, realmFx } from './tech.js';
import { small } from './world.js';
import { guardOf } from './governors.js';

const H = () => D.hold;
export const hasKeep = (p) => (p.bld || []).includes('keep');
export const isCapital = (s, p) => s.realms[p.owner]?.capital === p.id;
/** A stronghold still held by its own realm: it shields the land beside it. */
export const stands = (s, pid) => { const p = s.prov[pid]; return !p.occ && (hasKeep(p) || isCapital(s, p)); };
/** The strongholds that shield `pid`: its own realm's, next to it and standing. None shield a stronghold. */
export function shields(s, pid) {
  if (s.opts.noShield) return [];
  const p = s.prov[pid];
  if (hasKeep(p) || isCapital(s, p)) return [];
  return ADJ[pid].filter((q) => s.prov[q].owner === p.owner && stands(s, q)).sort();
}
/** The men a town's walls keep, in thousands, when it is at full strength. */
export function garrisonMax(s, p) {
  if (s.opts.noGarrison) return 0;
  return (H().wall * p.walls + (hasKeep(p) ? H().keep : 0) + (isCapital(s, p) ? H().capital : 0)) * guardOf(s, p.id);
}
/** The men inside now: `gar` is kept only while the garrison is short. An occupied town has none. */
export const garrison = (s, p) => (p.occ ? 0 : Math.min(p.gar ?? Infinity, garrisonMax(s, p)));
/** How many times his own strength a man inside is worth. */
export const behind = (p) => 1 + H().perWall * p.walls + (hasKeep(p) ? H().perKeep : 0);
/** The half-years of summer a town's stores last against a camp that closes it, with `extra`
 *  thousand of an army inside eating too. Walls count with the realm's advances and buildings
 *  (tech.js), a capital's more, and a granary's stores go further. */
export function stores(s, p, extra = 0) {
  const o = s.realms[p.owner];
  const walls = p.walls + realmFx(s, o, 'walls') + provFx(s, p, o, 'walls') + (isCapital(s, p) ? H().capitalWalls : 0);
  return (1 + H().perStore * (p.walls || isCapital(s, p) ? walls : 0)) * (1 + provFx(s, p, o, 'hold')) * (small(s, p.owner) ? H().small : 1) / (1 + extra / (H().fed + 2 * garrisonMax(s, p)));
}
/** The men a camp needs to close a town, in thousands: fewer, and food still gets in. */
export const campNeeds = (s, p, extra = 0) => Math.max(H().campMin, H().campPer * (garrison(s, p) + extra));
/** Garrisons fill again where no camp stands: a share of the full strength each half-year. */
export function refillGarrisons(s) {
  for (const pid of s.order) {
    const p = s.prov[pid];
    if (p.gar === undefined) continue;
    const full = garrisonMax(s, p);
    if (p.occ) { p.gar = 0; continue; }
    if (p.siege > 0) continue;
    p.gar += full * H().refill;
    if (p.gar >= full - 1e-9) delete p.gar;
  }
}
/** The work a town would be to take, for a general choosing between them. */
export const toil = (s, pid) => stores(s, s.prov[pid]) + garrison(s, s.prov[pid]) * behind(s.prov[pid]);
/** What stands between an army and `pid`: the easiest of its shields, or the place itself. */
export function wayTo(s, pid) {
  const sh = shields(s, pid);
  return sh.length ? sh.sort((a, b) => toil(s, a) - toil(s, b) || (a < b ? -1 : 1))[0] : pid;
}
