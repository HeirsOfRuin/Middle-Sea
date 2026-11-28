// Policies: how a realm decides each winter. The player's arm and every rival's
// temperament are built by the same function from the same parts (rule 7).
//
// A part that changes nothing is decoration; check.js fails it.

import { margin, load, authOf, power, provsOf, neighbours, canAttack, canBind, tied, cost, boundTo, alive, hops, ADJ } from './model.js';
import { HOLY, FAMILY, D } from './data.js';

export const DEFAULT = {
  war: 'careful',        // never | careful | opportunist | always
  terms: 'mixed',        // annex | bind | mixed: what is asked at a won peace
  build: 'some',         // none | some | max
  tax: 'adaptive',       // low | normal | high | adaptive
  piety: true,           // gold into authority when it runs low
  marry: 'strong',       // none | any | strong | heirs
  consolidate: true,     // stop wars and ease taxes when over-reaching
  release: false,        // let go of the worst-held provinces as bound realms
  vassalize: false,      // ask small tied houses to bend the knee
  integrate: true,       // fold a loyal bound realm into the crown
  crusade: true,         // answer a call to Jerusalem (latin realms)
  respectTies: true,     // never attack a house you are married into
  fortify: true,         // raise walls on a border with a stronger realm
  hire: true,            // gold into mercenaries while at war
};

export const TEMPERS = {
  wide: { war: 'opportunist', terms: 'annex', build: 'some', tax: 'adaptive', piety: false, marry: 'strong', consolidate: false },
  tall: { war: 'never', build: 'max', tax: 'normal', piety: true, marry: 'strong', crusade: false },
  dynastic: { war: 'opportunist', terms: 'bind', marry: 'heirs', vassalize: true },
  careful: { war: 'careful', terms: 'mixed', release: true, vassalize: true },
  blob: { war: 'always', terms: 'annex', build: 'none', tax: 'high', piety: false, marry: 'any', consolidate: false, integrate: false, respectTies: false, fortify: false },
  passive: { war: 'never', build: 'none', tax: 'normal', piety: false, marry: 'none', integrate: false, crusade: false, fortify: false, hire: false },
};

const RATIO = { careful: 1.6, opportunist: 1.5, always: 1.1 };

export function policy(parts = {}) {
  const o = { ...DEFAULT, ...parts };
  const decide = (s, r) => {
    const m = margin(s, r), A = authOf(s, r);
    const over = o.consolidate && m < (o.war === 'careful' ? D.carefulFloor : 0);
    const d = {};

    // Taxes.
    if (o.tax === 'adaptive') d.tax = over ? 'low' : r.gold < 20 && m > 10 ? 'high' : 'normal';
    else d.tax = over && o.tax === 'high' ? 'normal' : o.tax;

    d.piety = o.piety && (A < 70 || m < 10);

    // Building: the cheapest province to raise.
    if (o.build !== 'none') {
      const mine = provsOf(s, r.id).filter((p) => !s.prov[p].occ && s.prov[p].dev < D.devMax).sort((a, b) => s.prov[a].dev - s.prov[b].dev || (a < b ? -1 : 1));
      if (mine.length) {
        const c = D.buildCost * (s.prov[mine[0]].dev + 1);
        if (r.gold >= (o.build === 'max' ? c + 10 : 2 * c + 20)) d.build = mine[0];
      }
    }

    // Walls on the border with a stronger realm come before wealth.
    if (o.fortify) {
      const threat = neighbours(s, r).filter((x) => power(s, x) > power(s, r)).map((x) => x.id);
      const edge = provsOf(s, r.id).filter((p) => s.prov[p].walls < 3 && !s.prov[p].occ && ADJ[p].some((n) => threat.includes(s.prov[n].owner)))
        .sort((a, b) => s.prov[b].dev - s.prov[a].dev || (a < b ? -1 : 1));
      if (edge.length && r.gold >= D.wallCost * (s.prov[edge[0]].walls + 1) + 10) { d.walls = edge[0]; d.build = undefined; }
    }

    // Marriage, once in four years at most.
    if (o.marry !== 'none' && s.t - (r.wed ?? -99) >= 8) {
      const cands = alive(s).filter((x) => x.id !== r.id && !tied(r, x) && FAMILY[x.faith] === FAMILY[r.faith] && FAMILY[r.faith] !== 'pagan' && hops(r.capital, x.capital) <= 6);
      let pick = null;
      if (o.marry === 'any') pick = cands.sort((a, b) => hops(r.capital, a.capital) - hops(r.capital, b.capital) || (a.id < b.id ? -1 : 1))[0];
      if (o.marry === 'strong') pick = cands.sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1))[0];
      if (o.marry === 'heirs') {
        // Houses likely to end, and worth inheriting.
        const prospect = (x) => provsOf(s, x.id).reduce((a, p) => a + s.prov[p].dev, 0) * (x.ruler.age >= 45 ? 2 : 1) * (x.ruler.kids.length === 0 ? 2 : 1) * (x.kin === 0 ? 1.5 : 1);
        pick = cands.sort((a, b) => prospect(b) - prospect(a) || (a.id < b.id ? -1 : 1))[0];
      }
      if (pick) { d.marry = pick.id; r.wed = s.t; }
    }

    // Letting go of what cannot be held.
    if (o.release && m < -5) {
      d.release = provsOf(s, r.id).filter((p) => p !== r.capital && s.prov[p].loy < 30 && !s.prov[p].occ)
        .sort((a, b) => cost(s, r, b) - cost(s, r, a) || (a < b ? -1 : 1)).slice(0, 2);
    }

    // Binding and folding in.
    if (o.vassalize) {
      const t = alive(s).filter((x) => tied(r, x) && !x.over && provsOf(s, x.id).length <= 3).sort((a, b) => power(s, a) - power(s, b) || (a.id < b.id ? -1 : 1))[0];
      if (t) d.vassalize = t.id;
    }
    if (o.integrate) {
      const b = boundTo(s, r.id).filter((x) => x.loy >= D.integrateLoy && x.faith === r.faith && s.t - (x.since ?? 0) >= D.integrateAfter)
        .find((x) => m - provsOf(s, x.id).reduce((a, p) => a + cost(s, r, p), 0) * (1 - D.boundShare) >= 10);
      if (b) d.integrate = b.id;
    }

    // War.
    const atWar = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
    if (o.war !== 'never' && !atWar && !over && r.men >= 3) {
      const ok = o.war === 'always' ? true
        : o.war === 'opportunist' ? A >= 25
        : A >= 35 && m >= D.carefulRoom && r.ruler.age < 58 && (r.ruler.age < 45 || r.ruler.kids.some((k) => k.age >= D.adult));
      if (ok) {
        let best = null, bestV = 0;
        for (const x of neighbours(s, r)) {
          if (!canAttack(s, r, x) || (o.respectTies && tied(r, x))) continue;
          const ratio = power(s, r) / Math.max(1, power(s, x));
          if (ratio < RATIO[o.war]) continue;
          let v = 0;
          for (const p of provsOf(s, x.id)) if (ADJ[p].some((q) => s.prov[q].owner === r.id)) v += s.prov[p].dev + (HOLY[p]?.includes(r.faith) ? 3 : 0);
          v *= Math.min(ratio, 3) * (FAMILY[x.faith] !== FAMILY[r.faith] ? 1.2 : 1);
          if (v > bestV || (v === bestV && best && x.id < best.id)) { best = x; bestV = v; }
        }
        if (best) d.war = best.id;
      }
    }
    return d;
  };
  decide.terms = (s, W, L, taken) => {
    if (o.terms === 'annex') return 'annex';
    if (o.terms === 'bind') return 'bind';
    // mixed: take land of your own faith the crown can carry; bind a beaten realm of another faith.
    const foreign = taken.some((p) => s.prov[p].faith !== W.faith);
    const extra = taken.reduce((a, p) => a + cost(s, W, p), 0);
    return foreign || margin(s, W) - extra < 0 ? 'bind' : 'annex';
  };
  decide.crusade = o.crusade;
  decide.hire = o.hire;
  decide.parts = o;
  return decide;
}

export const named = (k) => policy(TEMPERS[k]);
export const policyFor = (temper) => named(temper);
