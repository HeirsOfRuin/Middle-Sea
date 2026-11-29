// The screens. The map is the main one: tap a province and a card opens with what it is and
// what you can do there this winter. Court, War, Family and Trade are the panels behind it.
// They read view(state) and send the player's choices to advance(); they compute nothing.
//
// Patterns every screen keeps (game-building rules):
//  - Empty and locked states say why and what would change them (rule 6). A choice that
//    cannot be paid shows why before the turn ends (plan()), and the report says it again.
//  - Saves autosave after every turn; a save code moves a game between devices.
//  - A throw never leaves a dead button: busy is released in finally, and the error screen
//    offers the save.

import { newGame, advance, view, starts, plan as planOf, provinceView, placeName, grip, SAVE_KEY, serialize, deserialize, toCode, fromCode } from '../engine/game.js';
import { MapView, middleOf } from './map.js';
import { MAP } from '../data/map.js';
import { say, titleOf, lineOf, effects, MATTER } from './text.js';
import { HOUSE_COLOURS } from '../data/colours.js';
import { STORAGE_OK, lsGet, lsSet } from './storage.js';
import { registerSW, installPrompt } from './sw-register.js';

const app = document.getElementById('app');
let state = null, tab = 'map', modal = null, busy = false, banner = null, install = null;
let plan = {}, standing = {}, sel = null, mode = 'held', mapView = null, lastReport = null;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let V = null;   // the view of the current state, rebuilt on every render
const name = (id) => V?.names?.[id] || (id ? placeName(String(id)) : '');
const ORDERS = { temple: 'the Temple', hospital: 'the Hospital' };
const FAITHS = { latin: 'Latin', orthodox: 'Orthodox', sunni: 'Sunni', shia: 'Shia', pagan: 'Pagan' };
const r0 = (x) => Math.round(x);

function save() { if (state) lsSet(SAVE_KEY, serialize(state)); }
function load() {
  const raw = lsGet(SAVE_KEY);
  if (!raw) return null;
  try { return deserialize(raw); } catch (e) { banner = `The saved game could not be read (${e.message}).`; return null; }
}

// ---------------------------------------------------------------------------------------
// The title.
function title() {
  const saved = load();
  app.innerHTML = `
    <main class="title">
      <h1>Middle Sea</h1>
      <p class="lede">A dynasty on the map of Europe and the Middle East, 1100 to 1200.</p>
      <p class="hint">A working prototype. The rules are whole; the look is plain.</p>
      ${STORAGE_OK ? '' : '<p class="warn">This browser is refusing to store anything for this page, so progress will not be kept. Open the game in its own tab, or copy a save code from the menu before you leave.</p>'}
      ${banner ? `<p class="warn">${esc(banner)}</p>` : ''}
      <div class="stack">
        ${saved ? '<button class="primary" data-act="continue">Continue</button>' : ''}
        <button ${saved ? '' : 'class="primary"'} data-act="new">New game <small>as Sicily, the tutorial house</small></button>
        <button data-act="choose">Choose a house</button>
        <button data-act="load-code">Load a save code</button>
        ${install ? '<button data-act="install">Install on this device</button>' : ''}
      </div>
    </main>
    ${modal ? `<div class="scrim"><div class="sheet">${modal}</div></div>` : ''}`;
}
const DIFFICULTY = { sicily: 'The easiest house; the tutorial start', byz: 'Easier', castile: 'Hard', hungary: 'Hard', rum: 'Hard', jerusalem: 'The hardest house' };
const STARTNAME = { sicily: 'Sicily', byz: 'Byzantium', castile: 'León and Castile', hungary: 'Hungary', rum: 'Rum', jerusalem: 'Jerusalem' };
function picker() {
  const order = ['sicily', 'byz', 'castile', 'hungary', 'rum', 'jerusalem'];
  const all = starts();
  return `<h2>Choose your house</h2><div class="stack">${order.map((id) => all.find((x) => x.id === id)).map((h) => `
    <button data-act="pick" data-house="${h.id}"><strong>${esc(STARTNAME[h.id])}</strong> <small>${esc(DIFFICULTY[h.id])}. Capital ${esc(placeName(h.capital))}; ${esc(FAITHS[h.faith])}.</small></button>`).join('')}</div>
    <p class="hint">Founding a house of your own inside a kingdom is proposed, not built (docs/FRAME-newhouse.md).</p>
    <button data-act="close">Back</button>`;
}

// ---------------------------------------------------------------------------------------
// The frame: the bar along the top, the panel, the tabs along the bottom.
function decisions() {
  const d = Object.fromEntries(Object.entries(plan).filter(([k, x]) => x && !(Array.isArray(x) && !x.length) && !((k === 'campaign' || k === 'answers') && !Object.values(x).some(Boolean))));
  if (d.answers) d.answers = Object.fromEntries(Object.entries(d.answers).filter(([, x]) => x));
  return d;
}
function render() {
  if (!state) return title();
  V = view(state);
  const v = V, r = v.realm;
  const winter = v.season === 'winter' && !v.ended;
  const p = winter && r ? planOf(state, decisions()) : null;
  const n = winter ? plannedCount() : 0;
  const tabs = [['map', 'Map'], ['court', winter ? 'Court' : 'Summer'], ['war', `War${v.wars?.length ? ` (${v.wars.length})` : ''}`], ['family', 'Family'], ['trade', 'Trade'], ['menu', 'Menu']];
  app.innerHTML = `
    <header class="hud">
      <span class="turn">${v.year} ${v.season}</span>
      ${r ? `<button class="chip" data-act="gold">Gold ${p ? p.gold : r.gold}${p && p.left !== p.gold ? ` <small>→ ${p.left}</small>` : ''}</button>
      <button class="chip grip ${r.margin < 0 ? 'bad' : r.margin < 10 ? 'warn' : ''}" data-act="grip">Grip ${r0(r.authority)}/${r0(r.load)}</button>` : ''}
    </header>
    ${banner ? `<p class="banner">${esc(banner)} <button data-act="dismiss">OK</button></p>` : ''}
    <main class="panel ${tab === 'map' && !v.ended ? 'mapmode' : ''}">${v.ended ? endTab(v) : tab === 'map' ? mapTab(v, n) : tab === 'court' ? courtTab(v, p) : tab === 'war' ? warTab(v) : tab === 'family' ? familyTab(v) : tab === 'trade' ? tradeTab(v) : menuTab()}</main>
    <nav class="tabs">${tabs.map(([id, label]) => `<button data-tab="${id}" class="${tab === id ? 'on' : ''}">${label}</button>`).join('')}</nav>
    ${modal ? `<div class="scrim" data-act="scrim"><div class="sheet">${modal}</div></div>` : ''}`;
  if (tab === 'map' && !v.ended) paintMap(v);
}
function plannedCount() {
  const d = decisions();
  return ['build', 'walls', 'marry', 'post', 'patron', 'war', 'vassalize', 'integrate', 'peace', 'piety'].filter((k) => d[k]).length + (d.release?.length || 0) + Object.keys(d.campaign || {}).length;
}
const unanswered = (v) => (v.matters || []).filter((m) => !plan.answers?.[m.key]).length;
const endButton = (v, extra = '') => {
  const n = v.season === 'winter' ? unanswered(v) : 0;
  return `<button class="primary end" data-action="advance">${v.season === 'winter' ? 'End the winter' : 'End the summer'}${extra}${n ? `<small>${n} ${n === 1 ? 'matter' : 'matters'} unanswered: ignoring is the answer taken</small>` : ''}</button>`;
};
/** The matters at court: each with its line, its facts and its answers, priced. */
function mattersBox(v) {
  if (!v.matters?.length) return '<section class="box"><h3>Matters at court</h3><p class="empty">No one waits on you this winter.</p></section>';
  return `<section class="box matters"><h3>Matters at court</h3>${v.matters.map((m) => {
    const chosen = plan.answers?.[m.key];
    const facts = m.kind === 'unrest' || m.kind === 'vassal' ? `Loyalty ${m.facts.loy}.` : m.kind === 'threat' ? `Their strength ${m.facts.theirs} thousand; yours ${m.facts.ours}.`
      : m.kind === 'offer' ? `Their strength ${m.facts.theirs}; yours ${m.facts.ours}.` : m.kind === 'call' ? `Zeal ${m.facts.zeal}; a holy war is called at ${m.facts.needs}.`
      : m.kind === 'debt' ? `Gold ${m.facts.gold}; the year runs ${m.facts.net} a half-year.` : m.kind === 'raid' ? `The plunder: about ${m.facts.loot} gold.` : m.kind === 'order' ? (m.facts.men > 0 ? `${m.facts.men} thousand knights in the order.` : 'The order has yet to raise its knights; patrons now are its founders.') : '';
    return `<div class="matter"><h4>${esc(titleOf(m))}</h4>${lineOf(m) ? `<p class="line">${esc(lineOf(m))}</p>` : ''}${facts ? `<p class="hint">${esc(facts)}</p>` : ''}
      <div class="acts">${m.answers.map((a) => {
        const on = chosen === a.id, dflt = !chosen && a.id === m.last;
        return a.ok ? `<button data-act="answer" data-key="${esc(m.key)}" data-id="${a.id}" class="${on ? 'on' : ''}">${on ? '✓ ' : ''}${esc(MATTER[m.kind].answers[a.id])}<small>${esc(effects(a))}${dflt ? ' (taken if you give no answer)' : ''}</small></button>`
          : `<button disabled>${esc(MATTER[m.kind].answers[a.id])}<small>${esc(a.why)}</small></button>`;
      }).join('')}</div></div>`;
  }).join('')}</section>`;
}

// ---------------------------------------------------------------------------------------
// The map, and the card a tap opens.
function mapTab(v, n) {
  const modes = [['held', 'Realms'], ['war', 'War'], ['trade', 'Trade'], ['faith', 'Faith']];
  return `<div class="mapwrap"><canvas id="map" aria-label="map of Europe and the Middle East"></canvas>
      <div class="modes">${modes.map(([id, l]) => `<button class="chip ${mode === id ? 'on' : ''}" data-mode="${id}">${l}</button>`).join('')}</div>
      <div class="zoom"><button class="chip" data-zoom="in" aria-label="zoom in">+</button><button class="chip" data-zoom="out" aria-label="zoom out">−</button><button class="chip" data-zoom="home" aria-label="your capital">⌂</button></div>
      ${legend(v)}
    </div>
    ${sel ? provinceCard(v, sel) : `<div class="dock">${v.season === 'winter' && unanswered(v) ? `<button class="matters-call" data-tab="court">${unanswered(v)} ${unanswered(v) === 1 ? 'matter waits' : 'matters wait'} at court <small>${v.matters.filter((m) => !plan.answers?.[m.key]).map((m) => esc(titleOf(m))).join(' · ')}</small></button>` : ''}<p class="hint">${v.season === 'winter' ? `Tap a province to act there.${n ? ` ${n} planned this winter.` : ''}` : 'Summer: armies march. Tap a province to see it, or open War to give orders.'}</p>${endButton(v)}</div>`}`;
}
function legend(v) {
  const L = {
    held: [[colourOf(state.player), 'yours'], [mix(colourOf(state.player), '#f6f0e2', 0.4), 'bound to you'], ['repeating-linear-gradient(135deg,#ece6d8 0 3px,#cfc6b2 3px 4px)', 'unclaimed']],
    war: [[colourOf(state.player), 'yours'], [mix(colourOf(state.player), '#f6f0e2', 0.45), 'your side'], ['#4a3434', 'the enemy']],
    trade: [[colourOf(state.player), 'yours'], ['#c9a13a', 'your influence']],
    faith: Object.entries(FAITH_TINT).map(([f, c]) => [c, FAITHS[f]]),
  }[mode];
  return `<div class="legend">${L.map(([c, t]) => `<span><i style="background:${c}"></i>${esc(t)}</span>`).join('')}</div>`;
}
const TINTS = ['#c9b48f', '#b9a37c', '#a9b08a', '#c4a48a', '#b4a99a', '#9fae9c', '#c8b79b', '#aaa088', '#bfae8e', '#a7a38f', '#c2aa95', '#b0b495'];
/** A realm's house colour (src/data/colours.js). A realm born in play (a revolt, a release, a
 *  new lordship) is drawn in a shade of the house whose land it began in. */
function colourOf(id) {
  if (HOUSE_COLOURS[id]) return HOUSE_COLOURS[id];
  const r = state.realms[id];
  const from = r && state.stats.startOwner[r.capital];
  const base = HOUSE_COLOURS[from] || TINTS[hash(String(id)) % TINTS.length];
  return mix(base, hash(String(id)) % 2 ? '#f6f0e2' : '#2a2420', 0.3);
}
const FAITH_TINT = { latin: '#8fa3c4', orthodox: '#a7849a', sunni: '#8fb39a', shia: '#7fb0ad', pagan: '#c2aa7f' };
const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const hex = (rgb) => '#' + rgb.map((u) => Math.round(u).toString(16).padStart(2, '0')).join('');
/** A soft, faded shade: part of the way to the parchment, and a little greyed. */
const fade = (c, t) => mix(mix(c, '#b5ab98', 0.25), '#efe8d8', t);
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return hex(x.map((u, i) => u + (y[i] - u) * t)); };

function paintMap(v) {
  const c = document.getElementById('map');
  if (!mapView || mapView.canvas !== c) {
    const old = mapView;
    mapView = new MapView(c, (pid) => { sel = pid; render(); });
    mapView.size();
    if (old) { mapView.k = old.k; mapView.x = old.x; mapView.y = old.y; } else mapView.centre(middleOf(state.realms[state.player]?.capital) || [MAP.W / 2, MAP.H / 2], 40);
  }
  const me = state.player, fills = {}, owner = {}, marks = [], labels = [];
  const mineColour = colourOf(me);
  const ours = new Set(), foes = new Set();
  for (const w of state.wars) {
    if (w.a.includes(me)) { w.a.forEach((x) => ours.add(x)); w.d.forEach((x) => foes.add(x)); }
    if (w.d.includes(me)) { w.d.forEach((x) => ours.add(x)); w.a.forEach((x) => foes.add(x)); }
  }
  const sway = new Map((v.trade?.sway || []).map((x) => [x.id, x.share]));
  for (const p of Object.values(state.prov)) {
    owner[p.id] = p.owner;
    const r = state.realms[p.owner];
    const base = colourOf(p.owner);
    if (mode === 'faith') fills[p.id] = FAITH_TINT[p.faith] || base;
    else if (p.owner === me) fills[p.id] = mineColour;
    // A bound realm is drawn in a pale shade of its liege's house: the realm map shows blocs.
    // Other realms are soft, faded shades of their house colour, so your own realm stands out
    // (the author: "Any other realm that isn't your own should be coloured more subtly"). A
    // bound realm takes its liege's hue, paler still; one bound to you takes yours, less faded.
    else if (mode === 'held') fills[p.id] = r?.over === me ? mix(mineColour, '#f6f0e2', 0.45)
      : r?.over && state.realms[r.over]?.alive ? fade(colourOf(r.over), 0.72) : fade(base, 0.58);
    else if (mode === 'war') fills[p.id] = foes.has(p.owner) ? '#4a3434' : ours.has(p.owner) ? mix(mineColour, '#f6f0e2', 0.45) : '#e3dac5';
    else if (mode === 'trade') fills[p.id] = sway.has(p.id) ? mix('#e6dcc4', '#c9a13a', Math.max(0.25, sway.get(p.id) / 100)) : '#e3dac5';
    if (p.occ) marks.push({ pid: p.id, kind: 'occupied' });
    if (p.siege > 0) marks.push({ pid: p.id, kind: 'siege', p: p.siege });
    if (mode === 'trade' && p.hub) marks.push({ pid: p.id, kind: (state.realms[me]?.posts || []).includes(p.id) ? 'post' : 'hub' });
  }
  for (const r of Object.values(state.realms)) if (r.alive) {
    marks.push({ pid: r.capital, kind: 'capital', mine: r.id === me });
    const ps = Object.values(state.prov).filter((p) => p.owner === r.id).map((p) => middleOf(p.id)).filter(Boolean);
    if (ps.length >= 2 || r.id === me) {
      const cx = ps.reduce((a, t) => a + t[0], 0) / ps.length, cy = ps.reduce((a, t) => a + t[1], 0) / ps.length;
      const at = ps.reduce((b, t) => ((t[0] - cx) ** 2 + (t[1] - cy) ** 2 < (b[0] - cx) ** 2 + (b[1] - cy) ** 2 ? t : b), ps[0]);
      labels.push({ at, text: name(r.id), big: true, weight: ps.length + (r.id === me ? 100 : 0) });
    }
  }
  for (const p of Object.values(state.prov)) if (middleOf(p.id)) labels.push({ at: middleOf(p.id), text: placeName(p.id), big: false, weight: p.id === sel ? 100 : p.dev });
  if (mode === 'war') for (const w of v.wars || []) for (const t of w.targets) if (t.id === (w.orders.target || w.targets.find((x) => x.general)?.id)) marks.push({ pid: t.id, kind: 'target' });
  const d = decisions();
  for (const k of ['build', 'walls', 'post']) if (d[k]) marks.push({ pid: d[k], kind: 'planned' });
  for (const pid of d.release || []) marks.push({ pid, kind: 'planned' });
  for (const k of ['war', 'marry', 'vassalize', 'integrate']) if (d[k] && state.realms[d[k]]) marks.push({ pid: state.realms[d[k]].capital, kind: 'planned' });
  mapView.paint({ fills, owner, marks, labels, selected: sel, mine: me });
}

const ACTION_FIELD = { build: 'build', walls: 'walls', post: 'post', war: 'war', marry: 'marry', vassalize: 'vassalize', integrate: 'integrate' };
function provinceCard(v, pid) {
  const pv = provinceView(state, pid);
  if (!pv) return '';
  const o = pv.owner;
  const winter = v.season === 'winter';
  const facts = [
    o ? `${o.mine ? 'Yours' : `Held by <b>${esc(o.name)}</b>`}${o.capital ? ', its capital' : ''}${o.boundTo ? `, bound to ${esc(o.boundTo)}` : ''}${o.tied ? '; married into your house' : ''}` : 'No one holds it',
    `wealth ${pv.wealth}, walls ${pv.walls}${pv.hub ? ', a trade hub' : ''}${pv.holy ? `, holy to the ${pv.holy.map((f) => FAITHS[f]).join(' and ')}` : ''}`,
    `${FAITHS[pv.faith]}, ${esc(pv.culture.replace(/_/g, ' '))}`,
    pv.occupied ? `<span class="bad">occupied by ${esc(pv.occupied)}</span>` : '',
    pv.siege > 0 ? `<span class="bad">besieged, ${r0(pv.siege * 100)}% of the way</span>` : '',
    o?.mine ? `loyalty ${pv.loyalty}; it weighs ${pv.cost} on your authority` : o ? `strength ${o.power}; ${pv.distance} ${pv.distance === 1 ? 'step' : 'steps'} from your capital` : '',
    pv.sway.length ? `trade influence: ${pv.sway.map((x) => `${esc(x.name)} ${x.share}%`).join(', ')}` : '',
  ].filter(Boolean);
  let acts = '';
  if (winter && pv.actions.length) {
    const p = planOf(state, decisions());
    acts = `<div class="acts">${pv.actions.map((a) => actionButton(a)).join('')}</div><p class="hint">Gold ${p.gold}; after this winter's plan, ${p.left}.</p>`;
  } else if (!winter) {
    // In summer: strike here, if it is a target of a war you lead.
    const w = (v.wars || []).find((x) => x.targets.some((t) => t.id === pid));
    acts = w ? `<div class="acts"><button data-act="aim" data-war="${esc(w.key)}" data-pid="${pid}" class="${(plan.campaign?.[w.key]?.target ?? w.orders.target) === pid ? 'on' : ''}">Strike here this summer <small>against ${esc(w.foe.name)}</small></button></div>` : '<p class="hint">Choices are made at court, in winter.</p>';
  }
  return `<div class="card"><div class="cardhead"><h2>${esc(pv.name)}</h2><button class="chip" data-act="unsel" aria-label="close">✕</button></div>
    <p class="facts">${facts.join('. ')}.</p>${acts}${endButton(v)}</div>`;
}
function actionButton(a) {
  const field = ACTION_FIELD[a.kind];
  const on = a.kind === 'release' ? (plan.release || []).includes(a.id) : field && plan[field] === a.id;
  const other = field && plan[field] && plan[field] !== a.id ? ` <small>replaces the one planned at ${esc(field === 'build' || field === 'walls' || field === 'post' ? placeName(plan[field]) : name(plan[field]))}</small>` : '';
  if (!a.ok) return `<button disabled>${esc(a.label || a.kind)} <small>${esc(a.why)}</small></button>`;
  return `<button data-act="plan" data-kind="${a.kind}" data-id="${esc(a.id)}" class="${on ? 'on' : ''}">${on ? '✓ ' : ''}${esc(a.label)}${a.cost ? ` <b>${a.cost} gold</b>` : ''}${a.note ? ` <small>${esc(a.note)}</small>` : ''}${other}</button>`;
}

// ---------------------------------------------------------------------------------------
// The court: the plan, the realm-wide choices, the standing orders.
function seg(field, items, cur, fmt, attr = 'data-set') {
  return `<div class="seg">${items.map((x) => `<button ${attr}="${field}" data-val="${esc(x.id ?? x)}" class="${String(cur) === String(x.id ?? x) ? 'on' : ''}">${fmt(x)}</button>`).join('')}</div>`;
}
const LABEL = { build: 'Build', walls: 'Walls', piety: 'Gifts and piety', post: 'Trading post', patron: 'Patron', war: 'War on', marry: 'Marriage with', vassalize: 'Vassalage offered to', integrate: 'Fold in', release: 'Release', peace: 'Peace with' };
function courtTab(v, p) {
  const r = v.realm;
  if (!r) return '<h2>Your house holds nothing now.</h2>';
  if (v.season === 'summer') {
    return `<h2>Summer ${v.year}</h2>
      ${v.wars.length ? `<p>${v.wars.length === 1 ? 'One war' : `${v.wars.length} wars`} this summer. Orders can still be changed before the battle.</p><button data-tab="war">Open the war orders</button>` : '<p class="empty">No war this summer. Your levy rests and refills.</p>'}
      ${lastReport ? `<h3>Last winter</h3>${reportList(lastReport)}` : ''}
      ${endButton(v)}`;
  }
  const o = v.options;
  if (!plan.tax) plan.tax = state.realms[state.player].tax || 'normal';
  const d = decisions();
  const lines = [];
  for (const it of p.items) lines.push(`<li class="${it.ok ? '' : 'bad'}"><span>${LABEL[it.kind]}${it.id ? ` ${esc(it.kind === 'patron' ? ORDERS[it.id] : placeName(it.id))}` : ''}: ${it.cost} gold${it.ok ? '' : ` <small>will not happen: ${esc(it.why)}</small>`}</span><button class="chip" data-act="unplan" data-kind="${it.kind}" aria-label="remove">✕</button></li>`);
  for (const k of ['marry', 'vassalize', 'integrate', 'war']) if (d[k]) lines.push(`<li class="${k === 'war' && p.war && !p.war.ok ? 'bad' : ''}"><span>${LABEL[k]} ${esc(name(d[k]))}${k === 'war' && p.war && !p.war.ok ? ` <small>will not happen: ${esc(p.war.why)}</small>` : ''}</span><button class="chip" data-act="unplan" data-kind="${k}" aria-label="remove">✕</button></li>`);
  for (const pid of d.release || []) lines.push(`<li><span>Release ${esc(placeName(pid))}</span><button class="chip" data-act="unplan" data-kind="release" data-id="${pid}" aria-label="remove">✕</button></li>`);
  if (d.peace) lines.push(`<li><span>${LABEL.peace} ${esc(v.wars.find((w) => w.key === d.peace)?.foe.name || '')}</span><button class="chip" data-act="unplan" data-kind="peace" aria-label="remove">✕</button></li>`);
  const st = { ...v.standing, ...standing };
  return `<h2>The court, winter ${v.year}</h2>
    ${mattersBox(v)}
    <section class="box"><h3>This winter's plan</h3>
      ${lines.length ? `<ul class="plan">${lines.join('')}</ul>` : '<p class="empty">Nothing planned yet. Tap a province on the map to build, raise walls, open a trading post, marry, or make war.</p>'}
      <p>Gold ${p.gold} now${p.fromMatters ? `, ${p.fromMatters > 0 ? '+' : ''}${p.fromMatters} from your answers at court` : ''}; <b>${p.left}</b> left after the plan. Income ${r.income} a half-year.</p>
      <p class="hint">Gold is paid in this order: piety, building, walls, then the trading post and patronage. What cannot be paid is not done, and the report says so.</p>
    </section>
    <section class="box"><h3>Taxes</h3>
      ${seg('tax', o.tax, plan.tax, (x) => `${x.id}<small>income ×${x.income}; authority ${x.auth >= 0 ? '+' : ''}${x.auth} a winter</small>`)}
      <h3>Gifts and piety</h3>
      ${seg('piety', [{ id: '' }, { id: 'yes' }], plan.piety ? 'yes' : '', (x) => (x.id ? `Give <small>${o.piety.cost} gold for +${o.piety.auth} authority</small>` : 'Not this winter'))}
    </section>
    <section class="box"><h3>The military orders</h3>${patronCard(v, o)}</section>
    <section class="box"><h3>Standing orders</h3>
      <p class="hint">How your house answers when the engine asks between your decisions.</p>
      <h4>If a holy war is called</h4>${seg('holyAnswer', ['auto', 'half', 'tenth', 'home', 'refuse'], st.holyAnswer, (x) => ({ auto: 'Judge it', half: 'Send half', tenth: 'Send a tenth', home: 'Fight our frontier', refuse: 'Refuse' })[x], 'data-stand')}
      <h4>Terms at a won peace</h4>${seg('terms', ['carry', 'annex', 'bind', 'mixed'], st.terms, (x) => ({ carry: 'What we can hold', annex: 'Take land', bind: 'Bind them', mixed: 'Either' })[x], 'data-stand')}
      <h4>Mercenaries in war</h4>${seg('hire', ['true', 'false'], String(st.hire), (x) => (x === 'true' ? `Hire <small>keep ${st.hireKeep} gold back</small>` : 'Never'), 'data-stand')}
    </section>
    ${endButton(v)}`;
}
function patronCard(v, o) {
  const mine = v.orders.find((x) => x.mine);
  const about = (x) => `${x.men} thousand knights; patrons: ${x.patrons.length ? x.patrons.map(esc).join(', ') : 'none'}`;
  if (mine) return `<p>Your house is a patron of ${ORDERS[mine.id]}: a chapter of its knights is stationed in your realm and fights for you against another faith. ${about(mine)}.</p>`;
  if (!Array.isArray(o.patron)) return `<p class="empty">${esc(o.patron.why)}.</p>${v.orders.map((x) => `<p class="hint">${ORDERS[x.id]}: ${about(x)}.</p>`).join('')}`;
  return `<p class="hint">A patron pays once and a little each half-year; a chapter of the order's knights is stationed in its realm and fights for it against another faith.</p>
    <div class="acts">${o.patron.map((x) => `<button data-act="plan" data-kind="patron" data-id="${x.id}" class="${plan.patron === x.id ? 'on' : ''}">${plan.patron === x.id ? '✓ ' : ''}Patron of ${ORDERS[x.id]} <b>${x.cost} gold</b><small>then ${x.upkeep} gold a half-year; a chapter of ${x.chapter} thousand at home. ${x.men} thousand in the order; ${x.patrons} ${x.patrons === 1 ? 'patron' : 'patrons'}.</small></button>`).join('')}</div>`;
}

// ---------------------------------------------------------------------------------------
// War: each war's front, its score, and your orders.
function warTab(v) {
  const winter = v.season === 'winter';
  const o = v.options;
  const declare = winter && Array.isArray(o?.war) && o.war.length ? `<section class="box"><h3>Declare war</h3><p class="hint">Authority falls by ${o.war[0].cost} on declaring. Or tap the realm on the map.</p>
    <div class="acts">${o.war.map((x) => `<button data-act="plan" data-kind="war" data-id="${x.id}" class="${plan.war === x.id ? 'on' : ''}">${plan.war === x.id ? '✓ ' : ''}${esc(name(x.id))} <small>strength ${x.power}${x.tied ? '; married into your house' : ''}</small></button>`).join('')}</div></section>`
    : winter && o?.war?.why ? `<p class="hint">No new war this winter: ${esc(o.war.why)}.</p>` : '';
  if (!v.wars?.length) return `<h2>War</h2><p class="empty">You are at peace. Your strength: ${v.realm?.power ?? 0} thousand, with a levy of ${v.realm?.levy ?? 0}.</p>${declare}${endButton(v)}`;
  return `<h2>War</h2>${v.wars.map((w) => warCard(v, w)).join('')}${declare}${endButton(v)}`;
}
function warCard(v, w) {
  const winter = v.season === 'winter';
  const ord = { ...w.orders, ...(plan.campaign?.[w.key] || {}) };
  const side = (list) => list.map((x) => `${esc(x.name)} ${x.sends}${x.sends !== x.men ? ` <small>of ${x.men}</small>` : ''}${x.knights ? ` <small>+${x.knights} knights</small>` : ''}`).join(', ');
  const lead = w.score.ours - w.score.theirs, need = w.score.decisive;
  const bar = Math.max(-1, Math.min(1, lead / need));
  const aim = ord.target || w.targets.find((t) => t.general)?.id;
  return `<section class="box war"><h3>${w.holy ? `Holy war on ${esc(w.goal)}: ` : ''}${w.attacker ? 'Your war on' : 'Defending against'} ${esc(w.foe.name)}</h3>
    <p class="hint">Since ${w.since}; ${w.length / 2} of at most ${w.max / 2} years.</p>
    <p>Sent to this war (thousands): your side ${side(w.ours)}.<br>Their side: ${side(w.theirs)}.</p>
    <p class="hint">Each army thins with its distance from home to the province fought over; a defender fights with everything on its own ground.</p>
    <div class="score"><span style="--l:${50 + Math.min(0, bar) * 50}%;--r:${50 - Math.max(0, bar) * 50}%"></span></div>
    <p>Score: you ${w.score.ours}, they ${w.score.theirs} (land held: ${w.score.held.ours} against ${w.score.held.theirs}). ${lead >= 0 ? `You lead by ${r0(lead * 100) / 100}; ${need} wins it.` : `They lead by ${r0(-lead * 100) / 100}; ${need} wins it.`}</p>
    <p class="hint">${esc(w.ends)}</p>
    ${w.threatened.length ? `<p class="bad">Your land under attack: ${w.threatened.map((t) => `${esc(t.name)}${t.held ? ` (held by ${esc(t.held)})` : ` (siege ${r0(t.siege * 100)}%)`}`).join(', ')}.</p>` : ''}
    ${w.lead ? `<h4>Where to strike</h4>${w.targets.length ? `<div class="acts">${w.targets.map((t) => `<button data-act="aim" data-war="${esc(w.key)}" data-pid="${t.id}" class="${aim === t.id ? 'on' : ''}">${aim === t.id ? '✓ ' : ''}${esc(t.name)}${t.ours ? ' (yours, to retake)' : ''} <small>${t.ours ? '' : `${esc(t.owner)}${t.capital ? "'s capital" : ''}; `}walls ${t.walls}, wealth ${t.dev}${t.siege > 0 ? `; siege ${r0(t.siege * 100)}%` : ''}${t.general ? "; your general's choice" : ''}</small></button>`).join('')}</div>` : '<p class="empty">Nothing within reach to strike.</p>'}`
      : `<p class="hint">${esc(w.ours[0].name)} leads your side and chooses where to strike.</p>`}
    <h4>How much of your army to send</h4>
    ${seg(w.key, w.commits, ord.commit || 'normal', (x) => ({ light: 'Light<small>half the usual; fewer losses</small>', normal: 'Usual', full: 'Everything<small>all of it; heavier losses</small>' })[x], 'data-commit')}
    ${w.lead ? `<h4>Press or hold</h4>${seg(w.key, ['press', 'hold'], ord.stance || 'press', (x) => (x === 'press' ? 'Press on<small>march if stronger</small>' : 'Hold<small>no march; fight only if attacked</small>'), 'data-stance')}` : ''}
    ${w.battles.length ? `<h4>The last battles</h4><ul class="report">${w.battles.map((e) => { const [t, tone] = say(e, name); return `<li class="${tone}">${e.year}: ${esc(t)}</li>`; }).join('')}</ul>` : ''}
    ${winter ? `<button data-act="peace" data-war="${esc(w.key)}" class="${plan.peace === w.key ? 'on' : ''}">${plan.peace === w.key ? '✓ ' : ''}${esc(w.peace)}</button>` : ''}
  </section>`;
}

// ---------------------------------------------------------------------------------------
// The family.
function familyTab(v) {
  const d = v.dynasty;
  if (!d) return '<h2>Your house is gone.</h2>';
  const ru = d.ruler;
  const kid = (k) => `<li class="${k.heir ? 'heir' : ''}">${esc(k.name || (k.sex === 'f' ? 'a daughter' : 'a son'))}, ${k.sex === 'f' ? 'daughter' : 'son'}, ${k.age}${k.adult ? '' : ' (a child)'}${k.heir ? ' <b>heir</b>' : ''}</li>`;
  return `<h2><i class="swatch" style="background:${colourOf(state.player)}"></i>The house of ${esc(d.house)}</h2>
    <section class="box"><h3>${esc(ru.name)}${ru.kinsman ? ' <small>(a kinsman)</small>' : ''}</h3>
      <p>${ru.sex === 'f' ? 'Queen' : 'Ruler'} of ${esc(v.realm.name)} since ${ru.since}, aged ${ru.age}. Martial ${ru.martial}, stewardship ${ru.stewardship}, diplomacy ${ru.diplomacy}.</p>
      <p class="hint">Martial leads armies (each point adds to the strength they fight with). Stewardship brings authority every winter and trade influence. Diplomacy brings trading posts, is heard when offering vassalage, and steadies an heir's start.</p>
      <p>${d.spouse ? `Married to ${esc(d.spouse.name || 'a spouse')}${d.spouse.from ? ` of ${esc(d.spouse.from)}` : ''}, aged ${d.spouse.age}.` : 'Unmarried. A match at home, or one sought abroad at court, brings children.'}</p>
    </section>
    <section class="box"><h3>Children</h3>${d.children.length ? `<ul>${d.children.map(kid).join('')}</ul>` : '<p class="empty">No children yet.</p>'}
      <p>Kin who could inherit if the line fails: ${d.kin}.</p></section>
    <section class="box"><h3>The succession</h3>
      <p>The heir: ${d.heir ? `${esc(d.heir.name || 'the eldest')}, ${d.heir.age}${d.heir.adult ? '' : ', a child'}` : esc(d.succession.line)}.</p>
      <p>${esc(d.succession.words)}</p>
      ${d.succession.heirAuthority !== null ? `<p>The new ruler would start with about ${d.succession.heirAuthority} authority (now ${r0(v.realm.authority)}).</p>` : '<p class="bad">With no heir and no kin, the death of the ruler ends the game.</p>'}
    </section>
    <section class="box"><h3>Houses tied by marriage</h3>${d.ties.length ? `<ul>${d.ties.map((t) => `<li>${esc(t.name)}, until ${t.until}</li>`).join('')}</ul>` : '<p class="empty">None. Seek a marriage by tapping a realm on the map in winter.</p>'}</section>
    <section class="box"><h3>Rulers before</h3>${d.before.length ? `<ul>${d.before.map((x) => `<li>${esc(x.name)}, ${x.from} to ${x.to}${x.fell ? ', fell in battle' : `, died aged ${x.age}`}</li>`).join('')}</ul>` : '<p class="empty">The first ruler of the century still reigns.</p>'}</section>`;
}

// ---------------------------------------------------------------------------------------
// Trade.
function tradeTab(v) {
  const t = v.trade;
  if (!t) return '<h2>Trade</h2>';
  const winter = v.season === 'winter';
  const rivals = (list) => (list.length ? ` <small>others: ${list.map((x) => `${esc(x.name)} ${x.share}%`).join(', ')}</small>` : '');
  return `<h2>Trade</h2>
    <section class="box"><h3>Income</h3><p>${t.income.total} gold a half-year in all: ${t.income.hubs} from your trade hubs, ${t.income.posts} from posts abroad, the rest from taxes on your land.</p></section>
    <section class="box"><h3>Your hubs</h3>${t.hubs.length ? `<ul>${t.hubs.map((h) => `<li>${esc(h.name)}${h.sways ? ' <small>sways its neighbours</small>' : ' <small>sways its neighbours only while you keep a post abroad</small>'}</li>`).join('')}</ul>` : '<p class="empty">You hold no trade hub.</p>'}</section>
    <section class="box"><h3>Trading posts (${t.posts.length} of ${t.maxPosts})</h3>
      ${t.posts.length ? `<ul>${t.posts.map((p) => `<li>${esc(p.name)}, held by ${esc(p.holder)}: ${p.gold} gold a half-year; your share of its influence ${p.share}%${rivals(p.rivals.filter((x) => x.name !== v.realm.name))}</li>`).join('')}</ul>` : '<p class="empty">No posts abroad yet.</p>'}
      ${t.open.length && t.posts.length < t.maxPosts ? `<h4>Open a post (${t.postCost} gold)</h4><div class="acts">${t.open.map((o) => `<button ${winter ? `data-act="plan" data-kind="post" data-id="${o.id}"` : 'disabled'} class="${plan.post === o.id ? 'on' : ''}">${plan.post === o.id ? '✓ ' : ''}${esc(o.name)} <small>held by ${esc(o.holder)}${o.rivals.length ? `; influence now: ${o.rivals.map((x) => `${esc(x.name)} ${x.share}%`).join(', ')}` : ''}</small></button>`).join('')}</div>${winter ? '' : '<p class="hint">Posts are opened at court, in winter.</p>'}`
        : t.posts.length >= t.maxPosts ? `<p class="hint">You keep as many posts as your ruler's diplomacy and authority allow.</p>` : '<p class="empty">No hub within reach is open to you.</p>'}
    </section>
    <section class="box"><h3>Your influence abroad</h3>
      ${t.sway.length ? `<p>It adds ${t.legacy} to your Legacy each half-year.</p><ul>${t.sway.slice(0, 12).map((x) => `<li>${esc(x.name)} (${esc(x.owner)}): ${x.share}%${rivals(x.rivals)}</li>`).join('')}</ul>` : '<p class="empty">You hold no influence beyond your borders. Posts abroad and marriages bring it.</p>'}
      <p class="hint">${esc(t.rule)}</p>
    </section>`;
}

// ---------------------------------------------------------------------------------------
// The grip's working, the end, the menu, the report.
function gripSheet() {
  const g = grip(state);
  const w = g.winter;
  return `<h2>The grip</h2>
    <p>Authority <b>${g.authority}</b> carries a load of <b>${g.load}</b>: ${g.margin >= 0 ? `${g.margin} to spare` : `${-g.margin} over`}. Where authority runs short, loyalty falls and provinces break away, most of all when a ruler dies.</p>
    <h3>Each winter</h3><p>+${w.base} the throne, +${w.stewardship} stewardship, +${w.holy} holy places, ${w.taxes >= 0 ? '+' : ''}${w.taxes} taxes, ${w.pull} the pull back toward a resting level. Victories, gifts and good marriages add; defeats and refusing a holy war take away.</p>
    <h3>The load</h3><p class="hint">${esc(g.brake.words)} Now ×${g.brake.factor}.</p>
    <table class="tbl"><tr><th>Province</th><th>Weight</th><th>Why</th><th>Loyalty</th></tr>
    ${g.provinces.map((p) => `<tr><td>${esc(p.name)}</td><td>${p.cost}</td><td><small>${[p.parts.distance && `distance ${p.parts.distance}`, p.parts.faith && `faith ${p.parts.faith}`, p.parts.culture && `culture ${p.parts.culture}`, p.parts.fresh && `newly taken ${p.parts.fresh}`].filter(Boolean).join(', ') || 'home'}</small></td><td>${p.loyalty} <small>→ ${p.heading}</small></td></tr>`).join('')}</table>
    ${g.bound.length ? `<p>Bound realms (each weighs ${'a share'} of its land): ${g.bound.map((b) => `${esc(b.name)}, loyalty ${b.loyalty}`).join('; ')}.</p>` : ''}
    <button class="primary" data-act="close">Close</button>`;
}
function endTab(v) {
  const why = { era: 'Your house came through the century.', capital: 'Your capital fell.', extinct: 'Your line ended.', deposed: 'Your ruler was deposed.' }[v.ended.why];
  return `<h2>${v.won ? 'A Legacy that lasts.' : 'The century is done.'}</h2><p>${esc(why)} Legacy ${v.legacy.toFixed(2)}, rung ${v.rung} of ${v.of}.</p>
    <button class="primary" data-act="new">Play again as Sicily</button> <button data-act="choose">Choose a house</button>`;
}
function menuTab() {
  const v = V;
  return `<h2>Menu</h2>
    <p>Legacy so far ${v.legacy.toFixed(2)} (a win needs 1.1 and the top third); rung ${v.rung} of ${v.of}. Zeal: latin ${r0(v.zeal.latin)}, Sunni ${r0(v.zeal.sunni)}.</p>
    <div class="stack">
    <button data-act="export">Copy a save code</button>
    <button data-act="load-code">Load a save code</button>
    <button data-act="quit">Back to the title</button>
  </div>
  <p class="hint">Saves live in this browser on this device. A save code moves a game anywhere.</p>`;
}
function reportList(rec) {
  const evs = rec.events;
  if (!evs.length) return '<p class="empty">A quiet season.</p>';
  return `<ul class="report">${evs.map((e) => { const [t, tone] = say(e, name); return `<li class="${tone}${e.news ? ' news' : ''}">${esc(t)}</li>`; }).join('')}</ul>`;
}
function report(rec) {
  return `<h2>${1100 + Math.floor(rec.t / 2)} ${rec.t % 2 ? 'summer' : 'winter'}</h2>${reportList(rec)}<button class="primary" data-act="close">Continue</button>`;
}
function fail(err) {
  console.error(err);
  modal = `<h2>Something went wrong</h2><p>${esc(err?.message || err)}</p>
    <p>Your game was saved before this turn. Copy this code somewhere safe, then reload:</p>
    <textarea readonly rows="4">${state ? esc(toCode(state)) : ''}</textarea>
    <button class="primary" data-act="close">Close</button>`;
  render();
}

// ---------------------------------------------------------------------------------------
// Input.
function campaignOf(key) { plan.campaign ||= {}; return (plan.campaign[key] ||= { ...(V.wars.find((w) => w.key === key)?.orders || {}) }); }
app.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act],[data-tab],[data-action],[data-set],[data-stand],[data-commit],[data-stance],[data-mode],[data-zoom]');
  if (!t || busy) return;
  if (t.dataset.act === 'scrim' && e.target !== t) return;   // a tap inside the sheet
  busy = true;
  try {
    const ds = t.dataset;
    if (ds.tab) { tab = ds.tab; sel = null; }
    else if (ds.mode) { mode = ds.mode; }
    else if (ds.zoom) {
      if (ds.zoom === 'home') mapView.centre(middleOf(state.realms[state.player].capital), 40);
      else mapView.zoomAt(ds.zoom === 'in' ? 1.5 : 1 / 1.5, mapView.w / 2, mapView.h / 2, false);
    }
    else if (ds.set) { plan[ds.set] = ds.set === 'piety' ? !!ds.val : ds.val; }
    else if (ds.stand) { standing[ds.stand] = ds.stand === 'hire' ? ds.val === 'true' : ds.val; }
    else if (ds.commit) { campaignOf(ds.commit).commit = ds.val; }
    else if (ds.stance) { campaignOf(ds.stance).stance = ds.val; }
    else if (ds.action) {
      const winter = state.t % 2 === 0;
      const d = decisions();
      const input = winter ? { decisions: d } : { decisions: d.campaign ? { campaign: d.campaign } : null };
      if (Object.keys(standing).length) input.standing = standing;
      const { state: next, record } = advance(state, input);
      state = next; plan = winter ? { tax: d.tax } : {}; standing = {}; save();
      lastReport = record; modal = report(record); sel = null;
    } else {
      const act = ds.act;
      if (act === 'choose') { modal = picker(); }
      else if (act === 'new' || act === 'pick') { state = newGame({ seed: (Math.random() * 2 ** 31) >>> 0, start: ds.house || 'sicily' }); tab = 'map'; modal = null; plan = {}; standing = {}; sel = null; mapView = null; save(); }
      else if (act === 'continue') { state = load(); tab = 'map'; mapView = null; }
      else if (act === 'close' || act === 'scrim') { modal = null; }
      else if (act === 'dismiss') { banner = null; }
      else if (act === 'unsel') { sel = null; }
      else if (act === 'grip') { modal = gripSheet(); }
      else if (act === 'gold') { tab = 'court'; sel = null; }
      else if (act === 'plan') {
        const k = ds.kind, id = ds.id;
        if (k === 'release') { const l = plan.release || []; plan.release = l.includes(id) ? l.filter((x) => x !== id) : [...l, id]; }
        else plan[k] = plan[k] === id ? undefined : id;
      }
      else if (act === 'unplan') { if (ds.kind === 'release') plan.release = (plan.release || []).filter((x) => x !== ds.id); else if (ds.kind === 'piety') plan.piety = false; else plan[ds.kind] = undefined; }
      else if (act === 'aim') { const c = campaignOf(ds.war); c.target = c.target === ds.pid ? null : ds.pid; }
      else if (act === 'answer') { plan.answers ||= {}; plan.answers[ds.key] = plan.answers[ds.key] === ds.id ? undefined : ds.id; }
      else if (act === 'peace') { plan.peace = plan.peace === ds.war ? undefined : ds.war; }
      else if (act === 'quit') { state = null; modal = null; mapView = null; }
      else if (act === 'install') { install?.(); }
      else if (act === 'export') { modal = `<h2>Save code</h2><textarea readonly rows="5">${esc(toCode(state))}</textarea><button class="primary" data-act="close">Done</button>`; }
      else if (act === 'load-code') {
        const code = prompt('Paste a save code');
        if (code) { try { state = fromCode(code); save(); tab = 'map'; modal = null; mapView = null; } catch (err) { banner = err.message; } }
      }
    }
    render();
  } catch (err) { fail(err); } finally { busy = false; }
});
addEventListener('resize', () => { if (mapView && tab === 'map') { mapView.size(); mapView.draw(); } });
addEventListener('error', (e) => fail(e.error || e.message));
addEventListener('unhandledrejection', (e) => fail(e.reason));

installPrompt((go) => { install = go; if (!state) title(); });
render();
registerSW({ onUpdate: (reload) => { banner = 'A new version is ready.'; modal = null; render(); app.querySelector('.banner')?.insertAdjacentHTML('beforeend', ' <button data-act="reload-now">Reload</button>'); app.querySelector('[data-act="reload-now"]')?.addEventListener('click', reload); } });

// For tools/smoke.mjs and tools/check-bundle.mjs: read-only access to the game.
globalThis.__game = { get state() { return state; }, MAP };
