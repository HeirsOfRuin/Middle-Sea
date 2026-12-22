// A thread's third beat (FRAME-story §10 B, approved by the author 2026-12-18: "Yes, yes"). The
// exile whose claim you backed, once you hold land of his realm; the son you bought off, grown and
// asking for land; the sect you let be, asking for a bishop. Each closes its thread one of three
// ways, and carries the person and the year it began.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/engine/game.js';
import { answerMatters, mattersOf } from '../src/engine/matters.js';
import { provsOf } from '../src/engine/world.js';
import { D } from '../src/data/tuning.js';

const game = () => newGame({ seed: 7, start: 'castile' });
function answer(s, r, kind, id) {
  const mt = mattersOf(s, r).find((m) => m.kind === kind);
  assert.ok(mt, `${kind} did not come`);
  s.matters = { ...(s.matters || {}), [r.id]: [mt] };
  answerMatters(s, r, { [mt.key]: id });
  return mt;
}
/** Castile has backed an exile from a neighbour, and now holds one of its provinces. */
function exile() {
  const s = game(), r = s.realms[s.player];
  const x = Object.values(s.realms).find((y) => y.alive && y.id !== r.id && provsOf(s, y.id).length >= 2 && provsOf(s, y.id).some((p) => provsOf(s, r.id).length && true));
  const pid = provsOf(s, x.id).find((p) => p !== x.capital);
  (r.claims ||= {})[x.id] = s.t + 10;
  r.chains = [{ kind: 'restore', at: x.id, due: s.t, person: 'Alfonso', since: s.t - 6, from: provsOf(s, x.id) }];
  return { s, r, x, pid };
}

test('the exile waits until his realm\'s land is in your hands', () => {
  const { s, r, pid } = exile();
  assert.ok(!mattersOf(s, r).some((m) => m.kind === 'restore'));
  assert.equal(r.chains.length, 1, 'the thread still waits');
  s.prov[pid].owner = r.id;
  const mt = mattersOf(s, r).find((m) => m.kind === 'restore');
  assert.equal(mt.facts.person, 'Alfonso');
  assert.deepEqual(mt.facts.won, [pid]);
});

test('setting the exile on his throne gives the land back and binds his realm to you', () => {
  const { s, r, x, pid } = exile();
  s.prov[pid].owner = r.id;
  answer(s, r, 'restore', 'throne');
  assert.equal(s.prov[pid].owner, x.id);
  assert.equal(x.over, r.id);
  assert.equal(x.ruler.name, 'Alfonso');
});

test('keeping the land sends him away and ends the claim', () => {
  const { s, r, x, pid } = exile();
  s.prov[pid].owner = r.id;
  const a0 = r.auth;
  answer(s, r, 'restore', 'keep');
  assert.equal(s.prov[pid].owner, r.id);
  assert.ok(r.auth < a0);
  assert.equal(r.claims[x.id], undefined);
});

test('the son bought off asks for land; a fief makes a realm bound to you, refusing may raise him', () => {
  const s = game(), r = s.realms[s.player];
  const own = provsOf(s, r.id);
  assert.ok(own.length >= D.matters.fiefLand, 'Castile can grant a fief');
  r.chains = [{ kind: 'landask', at: null, due: s.t, person: 'Sancho', since: s.t - 20 }];
  const mt = answer(s, r, 'landask', 'fief');
  const nr = s.realms[s.prov[mt.at].owner];
  assert.notEqual(nr.id, r.id);
  assert.equal(nr.over, r.id);
  assert.equal(nr.ruler.name, 'Sancho');
  r.chains = [{ kind: 'landask', at: null, due: s.t, person: 'Sancho', since: s.t - 20 }];
  answer(s, r, 'landask', 'refuse');
  assert.ok(r.chains.some((c) => c.kind === 'pretender' && c.person === 'Sancho'));
});

test('the sect\'s bishop: recognised, the province is steadier; let be, the teaching moves next door', () => {
  const s = game(), r = s.realms[s.player], at = r.capital;
  r.chains = [{ kind: 'bishop', at, due: s.t, person: 'Ramon', since: s.t - 30 }];
  const l0 = s.prov[at].loy;
  answer(s, r, 'bishop', 'recognise');
  assert.ok(s.prov[at].loy > l0 || s.prov[at].loy === 100);
  r.chains = [{ kind: 'bishop', at, due: s.t, person: 'Ramon', since: s.t - 30 }];
  answer(s, r, 'bishop', 'spread');
  assert.ok(r.chains.some((c) => c.kind === 'sect' && c.at !== at && c.person === 'Ramon'));
});

test('a backed claim, a son paid off and a sect let be each start their thread', () => {
  const s = game(), r = s.realms[s.player];
  const x = Object.values(s.realms).find((y) => y.alive && y.id !== r.id && provsOf(s, y.id).length);
  s.matters = { [r.id]: [{ key: 'k1', kind: 'claimant', at: x.id, facts: { person: 'Alfonso' }, t: s.t, due: s.t, answers: [{ id: 'back', ok: true }, { id: 'refuse', ok: true }] }] };
  answerMatters(s, r, { k1: 'back' });
  assert.ok(r.chains.some((c) => c.kind === 'restore' && c.at === x.id && c.from.length));
  s.matters = { [r.id]: [{ key: 'k2', kind: 'sect', at: r.capital, facts: { person: 'Ramon' }, t: s.t, due: s.t, answers: [{ id: 'root', ok: true }, { id: 'accommodate', ok: true }] }] };
  answerMatters(s, r, { k2: 'accommodate' });
  assert.ok(r.chains.some((c) => c.kind === 'bishop' && c.person === 'Ramon'));
});

// The inheritance (FRAME-story §10 C): at a succession the new ruler is shown what the old reign
// left open, one road for each of up to three, and a fresh start.
test('the inheritance lists a loan, a war and a waiting thread, and each road does what it says', () => {
  const s = game(), r = s.realms[s.player];
  const x = Object.values(s.realms).find((y) => y.alive && y.id !== r.id && provsOf(s, y.id).length);
  r.loan = { pay: 5, until: s.t + 10 };
  s.wars.push({ a: [r.id], d: [x.id], t: s.t });
  r.chains = [{ kind: 'inheritance', at: null, due: s.t }, { kind: 'bishop', at: r.capital, due: s.t + 20, person: 'Ramon', since: s.t - 30 }];
  r.gold = 500;
  const mt = mattersOf(s, r).find((m) => m.kind === 'inheritance');
  assert.deepEqual(mt.answers.map((a) => a.id), ['bankers', 'war', 'thread', 'fresh']);
  assert.equal(mt.answers[0].gold, -Math.round(5 * 10 * D.matters.inheritLoan));
  answer(s, r, 'inheritance', 'bankers');
  assert.equal(r.loan, null);
  r.chains = [{ kind: 'inheritance', at: null, due: s.t }, { kind: 'bishop', at: r.capital, due: s.t + 20, person: 'Ramon', since: s.t - 30 }];
  answer(s, r, 'inheritance', 'thread');
  assert.equal(r.chains.find((c) => c.kind === 'bishop').due, s.t + 1);
});

test('a reign that left nothing open shows no inheritance', () => {
  const s = game(), r = s.realms[s.player];
  r.loan = null; r.claims = {}; s.wars = s.wars.filter((w) => !w.a.includes(r.id) && !w.d.includes(r.id));
  r.chains = [{ kind: 'inheritance', at: null, due: s.t }];
  assert.ok(!mattersOf(s, r).some((m) => m.kind === 'inheritance'));
  assert.equal(r.chains.length, 0);
});

test('the exile\'s return waits twenty years from the backing, whatever the claim', () => {
  const s = game(), r = s.realms[s.player];
  const x = Object.values(s.realms).find((y) => y.alive && y.id !== r.id && provsOf(s, y.id).length >= 2);
  s.matters = { [r.id]: [{ key: 'k1', kind: 'claimant', at: x.id, facts: { person: 'Alfonso' }, t: s.t, due: s.t, answers: [{ id: 'back', ok: true }, { id: 'refuse', ok: true }] }] };
  answerMatters(s, r, { k1: 'back' });
  const c = r.chains.find((y) => y.kind === 'restore');
  assert.equal(c.until, s.t + D.matters.restoreWait);
  s.t += 30; delete r.claims[x.id];
  const pid = c.from.find((p) => p !== x.capital) || c.from[0];
  s.prov[pid].owner = r.id;
  assert.ok(mattersOf(s, r).some((m) => m.kind === 'restore'), 'still waiting after the claim lapsed');
});
