// THE PAPACY (docs/FRAME-papacy.md, the author 2026-12-23: "I don't think the papcy should be
// easily conquered or subjigated. that should be a major defining moment"; the frame's B, all
// four parts, both eras). Measured before: over 24 runs of 1100 the Papacy was gone by 1200 in 20
// and Rome changed hands in 21, to whoever was next door.
//
// A realm marked `pope` in the era's data (REALMS.papacy.pope):
// - is ruled by an elected pope: no wife, no sons, 55 to 75 when chosen (authority.js elect);
// - is never annexed, bound by a peace or a deal, or broken by revolt; with no land it lives on
//   in exile (realm.js moveCapital) and keeps its say in crusades (holywar.js);
// - war on it is sacrilege for a Latin house (war.js declare);
// - Rome in a rival's hands is a moment (matters.js 'rome'), and Rome held is excommunication
//   (here) until it is given back ('romeback').
import { D } from '../data/tuning.js';
import { addAuth, alive, bindTo, bump, note } from './world.js';
import { power, transfer } from './realm.js';

const P = () => D.papacy;
/** The living pope's realm, or null. */
export const popeOf = (s) => alive(s).find((r) => r.pope) || null;
/** The house a rival pope is raised by, against the one who chose his own: the strongest Latin
 *  house that is not r, the pope, or bound to either. */
export const latinRival = (s, r) => alive(s).filter((y) => latin(y) && !y.pope && y.id !== r.id && y.over !== r.id && !y.over).sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1))[0] || null;
/** Whether r is of the faith that obeys the pope. */
export const latin = (r) => r?.faith === 'latin';

/** Peace between r and the pope: a war either leads ends (a truce, both worn); one where they are
 *  allies only, they leave it. The moment's answers all make peace. */
export function peaceWithPope(s, r, pope) {
  for (const w of [...s.wars]) {
    const ra = w.a.includes(r.id) ? 'a' : w.d.includes(r.id) ? 'd' : null, pa = w.a.includes(pope.id) ? 'a' : w.d.includes(pope.id) ? 'd' : null;
    if (!ra || !pa || ra === pa) continue;
    if (w[ra][0] === r.id || w[pa][0] === pope.id) s.wars.splice(s.wars.indexOf(w), 1);
    else w[ra] = w[ra].filter((x) => x !== r.id);
  }
  s.truce[[r.id, pope.id].sort().join('|')] = s.t + D.truce;
  r.rest = s.t + D.rest; pope.rest = s.t + D.rest;
  const seat = s.prov[P().seat];
  if (seat.occ === r.id) { seat.occ = null; seat.siege = 0; }
  bump(s);
}
/** Rome given back to the pope (the 'terms' road, or the holder's 'return'). */
export function restoreSeat(s, pope) {
  if (s.prov[P().seat].owner !== pope.id) transfer(s, P().seat, pope.id);
  pope.capital = P().seat; delete pope.exile; bump(s);
}

/** Every half-year, after the realms have lived: the pope's own state. */
export function papacy(s) {
  const pope = popeOf(s), t = P();
  for (const r of alive(s)) if (r.excom && (!pope || s.prov[t.seat].owner !== r.id)) delete r.excom;
  if (!pope) return;
  // A pope of another's choosing serves him for a generation; no other house binds the pope.
  if (pope.over && !(pope.puppet && pope.puppet.by === pope.over && pope.puppet.until > s.t)) { bindTo(s, pope, null); delete pope.puppet; note(s, pope, 'pope free', {}); }
  const seat = s.prov[t.seat], holder = s.realms[seat.owner];
  // Rome taken in a war on the pope: the taker decides what it means (matters.js 'rome').
  const taker = seat.owner === pope.id && seat.occ ? s.realms[seat.occ] : null;
  if (taker?.alive && !(taker.chains || []).some((c) => c.kind === 'rome')) (taker.chains ||= []).push({ kind: 'rome', at: t.seat, due: s.t });
  // Rome held by another: a Latin holder is excommunicated, and the pope asks for it back.
  if (holder && holder.id !== pope.id && holder.alive) {
    if (latin(holder)) {
      if (!holder.excom) { holder.excom = s.t; note(s, holder, 'excommunicated', {}); }
      if (s.t % 2 === 0) addAuth(holder, -t.excomAuth);
      if ((s.t - holder.excom) % t.askEvery === t.askEvery - 1 && !(holder.chains || []).some((c) => c.kind === 'romeback')) (holder.chains ||= []).push({ kind: 'romeback', at: t.seat, due: s.t + 1 });
    }
  }
}
/** Why a realm's land may not change hands to `to` by peace, deal or revolt: the pope's is never
 *  given. (Taken by force and held, it is the 'hold' road.) */
export const papal = (r) => !!r?.pope;
/** What a war on the pope is worth to a Latin house, as a share of the land's worth (war.js prize). */
export const prizeShare = (r, x) => (x.pope && latin(r) ? P().prizeMul : 1);
/** The sacrilege of a war on the pope (war.js declare), and the regard of every Latin house. */
export function sacrilege(s, r, x, claimed) {
  if (!x.pope || !latin(r)) return;
  if (!claimed) addAuth(r, -P().sacrilege);
  for (const y of alive(s)) if (latin(y) && y.id !== r.id && y.id !== x.id) regard(s, y, r, -P().regard, 'it made war on the pope');
  note(s, r, 'sacrilege', { on: x.id });
}
/** A deed house y remembers of r (as matters.js remember): its regard, for D.matters.mindTurns. */
export function regard(s, y, r, v, why) { (y.mind ||= {})[r.id] = { v, why, until: s.t + D.matters.mindTurns }; }
