// The screens (Phase 1 placeholders: docs/DESIGN.md §10). They read view(state) and send the
// player's choices to advance(); they compute nothing.
//
// Patterns every screen keeps (game-building rules):
//  - Empty and locked states say why and what would change them (rule 6).
//  - Saves autosave after every turn; a save code moves a game between devices.
//  - A throw never leaves a dead button: busy is released in finally, and the error screen
//    offers the save.

import { newGame, advance, view, starts, SAVE_KEY, serialize, deserialize, toCode, fromCode } from '../engine/game.js';
import { drawMap, provinceAt } from './map.js';
import { MAP } from '../data/map.js';
import { STORAGE_OK, lsGet, lsSet } from './storage.js';
import { registerSW, installPrompt } from './sw-register.js';

const app = document.getElementById('app');
let state = null, tab = 'court', modal = null, busy = false, banner = null, install = null;
let plan = {}, picked = null;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const NAMES = { byz: 'Byzantium', hre: 'the Empire', rum: 'the Sultanate of Rum', seljuk: 'the Great Seljuks', fatimid: 'the Fatimids', almoravid: 'the Almoravids', papacy: 'the Papacy', jerusalem: 'Jerusalem', temple: 'the Temple', hospital: 'the Hospital' };
const name = (id) => NAMES[id] || (/^r\d+$/.test(id) ? `a new house (${id})` : String(id).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()));
const pct = (x) => `${Math.round(x)}`;

function save() { if (state) lsSet(SAVE_KEY, serialize(state)); }
function load() {
  const raw = lsGet(SAVE_KEY);
  if (!raw) return null;
  try { return deserialize(raw); } catch (e) { banner = `The saved game could not be read (${e.message}).`; return null; }
}

function title() {
  const saved = load();
  app.innerHTML = `
    <main class="title">
      <h1>Middle Sea</h1>
      <p class="lede">A dynasty on the map of Europe and the Middle East, 1100 to 1200.</p>
      <p class="hint">A working prototype: the rules are whole, the screens are plain.</p>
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
function picker() {
  const order = ['sicily', 'byz', 'castile', 'hungary', 'rum', 'jerusalem'];
  const all = starts();
  return `<h2>Choose your house</h2><div class="stack">${order.map((id) => all.find((x) => x.id === id)).map((h) => `
    <button data-act="pick" data-house="${h.id}"><strong>${esc(name(h.id))}</strong> <small>${esc(DIFFICULTY[h.id])}. Capital ${esc(name(h.capital))}; ${esc(h.faith)}.</small></button>`).join('')}</div>
    <button data-act="close">Back</button>`;
}

function render() {
  if (!state) return title();
  const v = view(state);
  const tabs = [['court', v.season === 'winter' ? 'Court' : 'Campaign'], ['map', 'Map'], ['realm', 'Realm'], ['menu', 'Menu']];
  const r = v.realm;
  app.innerHTML = `
    <header class="hud">
      <span class="turn">${v.year} ${v.season}</span>
      ${r ? `<span>Gold ${r.gold}</span><span class="grip ${r.margin < 0 ? 'bad' : r.margin < 10 ? 'warn' : ''}" title="authority against load">Grip ${pct(r.authority)} / ${pct(r.load)}</span>` : ''}
    </header>
    ${banner ? `<p class="banner">${esc(banner)} <button data-act="dismiss">OK</button></p>` : ''}
    <main class="panel">${v.ended ? endTab(v) : tab === 'court' ? courtTab(v) : tab === 'map' ? mapTab() : tab === 'realm' ? realmTab(v) : menuTab()}</main>
    <nav class="tabs">${tabs.map(([id, label]) => `<button data-tab="${id}" class="${tab === id ? 'on' : ''}">${label}</button>`).join('')}</nav>
    ${modal ? `<div class="scrim"><div class="sheet">${modal}</div></div>` : ''}`;
  if (tab === 'map' && !v.ended) paintMap();
}

function select(field, items, label, fmt) {
  if (!Array.isArray(items)) return `<label>${label}<small class="why">${esc(items?.why || 'nothing to choose')}</small></label>`;
  if (!items.length) return `<label>${label}<small class="why">nothing within reach this winter</small></label>`;
  return `<label>${label}<select data-field="${field}"><option value="">none</option>${items.map((x) => `<option value="${x.id}" ${plan[field] === x.id ? 'selected' : ''} ${x.ok === false ? 'disabled' : ''}>${esc(fmt(x))}</option>`).join('')}</select></label>`;
}

function courtTab(v) {
  const r = v.realm;
  if (v.season === 'summer') {
    const wars = v.wars.length ? `<ul>${v.wars.map((w) => `<li>${w.holy ? `A holy war (${esc(w.holy)}) on ${esc(name(w.target))}: ` : ''}${w.a.map(name).join(', ')} against ${w.d.map(name).join(', ')}, since ${w.since}</li>`).join('')}</ul>` : '<p class="empty">No war this summer. Your levy rests and refills.</p>';
    return `<h2>The campaign</h2>${wars}<p class="hint">Battles are fought and reported when the summer ends. Committing and pressing come with the campaign screen (Phase 2).</p>
      <button class="primary" data-action="advance">End the summer</button>`;
  }
  const o = v.options;
  if (!plan.tax) plan.tax = state.realms[state.player].tax || 'normal';
  return `<h2>The court, winter ${v.year}</h2>
    <p class="hint">Authority ${pct(r.authority)} carries a load of ${pct(r.load)} (${r.margin >= 0 ? `${pct(r.margin)} to spare` : `${pct(-r.margin)} over`}). Gold ${r.gold}, income ${r.income} a half-year. Men ${r.men} of a levy of ${r.levy}.</p>
    <div class="form">
      ${select('tax', o.tax, 'Taxes', (x) => `${x.id}: income ×${x.income}, authority ${x.auth >= 0 ? '+' : ''}${x.auth} a winter`).replace('<option value="">none</option>', '')}
      ${select('build', o.build, 'Build up', (x) => `${name(x.id)} (wealth ${x.dev}): ${x.cost} gold`)}
      ${select('walls', o.walls, 'Raise walls', (x) => `${name(x.id)} (walls ${x.walls}): ${x.cost} gold`)}
      ${select('marry', o.marry, 'Seek a marriage', (x) => `${name(x.id)} (strength ${x.power})`)}
      ${select('post', o.post, 'A trading post', (x) => `${name(x.id)}, held by ${name(x.holder)}: ${x.cost} gold`)}
      ${select('patron', o.patron, 'Patron of an order', (x) => `${name(x.id)} (${x.men} thousand, ${x.patrons} patrons): ${x.cost} gold`)}
      ${select('war', o.war, 'Declare war', (x) => `${name(x.id)} (strength ${x.power}; authority −${x.cost})${x.tied ? ', married into your house' : ''}`)}
      <label class="check"><input type="checkbox" data-field="piety" ${plan.piety ? 'checked' : ''} ${o.piety.ok ? '' : 'disabled'}> Gifts and piety: ${o.piety.cost} gold for ${o.piety.auth} authority</label>
    </div>
    <p class="hint">Standing orders. If a holy war is called: <b>${esc(v.standing.holyAnswer)}</b>. Terms at a won peace: <b>${esc(v.standing.terms)}</b>. Matters to decide each winter come in Phase 2.</p>
    <button class="primary" data-action="advance">End the winter</button>`;
}

function mapTab() {
  return `<h2>The map, held</h2><div class="mapwrap"><canvas id="map" aria-label="map of Europe and the Middle East"></canvas></div>
    <p class="hint" id="mapinfo">${picked ? esc(picked) : 'Tap a province. Your land is in vermilion; other modes come in Phase 2.'}</p>`;
}
function paintMap() {
  const c = document.getElementById('map');
  const scale = drawMap(c, state, Math.min(c.parentElement.clientWidth || 360, 600));
  c.onclick = (e) => {
    const b = c.getBoundingClientRect();
    const pid = provinceAt(Math.floor((e.clientX - b.left) / scale), Math.floor((e.clientY - b.top) / scale));
    if (!pid) return;
    const p = state.prov[pid];
    picked = `${name(pid)}: held by ${name(p.owner)}; wealth ${p.dev}, walls ${p.walls}${p.owner === state.player ? `, loyalty ${Math.round(p.loy)}` : ''}${p.hub ? '; a trade hub' : ''}.`;
    document.getElementById('mapinfo').textContent = picked;
  };
}

function realmTab(v) {
  const r = v.realm;
  if (!r) return '<h2>Your realm</h2><p class="empty">Your house holds nothing now.</p>';
  const ru = r.ruler;
  return `<h2>${esc(name(r.id))}</h2>
    <p>${r.provinces} provinces; capital ${esc(name(r.capital))}. Ruler aged ${Math.floor(ru.age)} (martial ${ru.mar}, stewardship ${ru.stw}, diplomacy ${ru.dip}); ${ru.spouse ? `married` : 'unmarried'}; ${ru.kids.length ? `children ${ru.kids.map((k) => `${k.sex === 'm' ? 'son' : 'daughter'} ${Math.floor(k.age)}`).join(', ')}` : 'no children'}; kin ${r.kin}.</p>
    <p>Authority ${r.authority}, load ${r.load}, margin ${r.margin}. Strength ${r.power}.</p>
    <p>Vassals: ${r.vassals.length ? r.vassals.map((b) => `${esc(name(b.id))} (loyalty ${b.loy})`).join(', ') : 'none'}.</p>
    <p>Trading posts: ${r.posts.length ? r.posts.map(name).join(', ') : 'none'} (up to ${r.maxPosts}). Patron of ${r.patronOf ? esc(name(r.patronOf)) : 'no order'}.</p>
    <p>Zeal: latin ${Math.round(v.zeal.latin)}, Sunni ${Math.round(v.zeal.sunni)}. Legacy so far ${v.legacy.toFixed(2)}, rung ${v.rung} of ${v.of}.</p>`;
}

function endTab(v) {
  const why = { era: 'Your house came through the century.', capital: 'Your capital fell.', extinct: 'Your line ended.', deposed: 'Your ruler was deposed.' }[v.ended.why];
  return `<h2>${v.won ? 'A Legacy that lasts.' : 'The century is done.'}</h2><p>${esc(why)} Legacy ${v.legacy.toFixed(2)}, rung ${v.rung} of ${v.of}.</p>
    <button class="primary" data-act="new">Play again as Sicily</button> <button data-act="choose">Choose a house</button>`;
}

function menuTab() {
  return `<h2>Menu</h2><div class="stack">
    <button data-act="export">Copy a save code</button>
    <button data-act="load-code">Load a save code</button>
    <button data-act="quit">Back to the title</button>
  </div>
  <p class="hint">Saves live in this browser on this device. A save code moves a game anywhere.</p>`;
}

function report(rec) {
  const lines = rec.events.length ? rec.events.map((e) => `<li>${esc(e.kind)}${e.on ? ` ${esc(name(e.on))}` : ''}${e.by ? ` by ${esc(name(e.by))}` : ''}${e.with ? ` with ${esc(name(e.with))}` : ''}${e.who ? `: ${esc(name(e.who))}` : ''}</li>`).join('') : '<li>A quiet season.</li>';
  return `<h2>${1100 + Math.floor(rec.t / 2)} ${rec.t % 2 ? 'summer' : 'winter'}</h2><ul>${lines}</ul><button class="primary" data-act="close">Continue</button>`;
}

function fail(err) {
  console.error(err);
  modal = `<h2>Something went wrong</h2><p>${esc(err?.message || err)}</p>
    <p>Your game was saved before this turn. Copy this code somewhere safe, then reload:</p>
    <textarea readonly rows="4">${state ? esc(toCode(state)) : ''}</textarea>
    <button class="primary" data-act="close">Close</button>`;
  render();
}

app.addEventListener('change', (e) => {
  const f = e.target.dataset?.field;
  if (f) plan[f] = e.target.type === 'checkbox' ? e.target.checked : e.target.value || undefined;
});
app.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act],[data-tab],[data-action]');
  if (!t || busy) return;
  busy = true;
  try {
    if (t.dataset.tab) { tab = t.dataset.tab; }
    else if (t.dataset.action) {
      const winter = state.t % 2 === 0;
      const decisions = winter ? Object.fromEntries(Object.entries(plan).filter(([, x]) => x)) : null;
      const { state: next, record } = advance(state, { decisions });
      state = next; plan = winter ? { tax: decisions.tax } : plan; save(); modal = report(record);
    } else {
      const act = t.dataset.act;
      if (act === 'choose') { modal = picker(); }
      else if (act === 'new' || act === 'pick') { state = newGame({ seed: (Math.random() * 2 ** 31) >>> 0, start: t.dataset.house || 'sicily' }); tab = 'court'; modal = null; plan = {}; save(); }
      else if (act === 'continue') { state = load(); }
      else if (act === 'close') { modal = null; }
      else if (act === 'dismiss') { banner = null; }
      else if (act === 'quit') { state = null; modal = null; }
      else if (act === 'install') { install?.(); }
      else if (act === 'export') { modal = `<h2>Save code</h2><textarea readonly rows="5">${esc(toCode(state))}</textarea><button class="primary" data-act="close">Done</button>`; }
      else if (act === 'load-code') {
        const code = prompt('Paste a save code');
        if (code) { try { state = fromCode(code); save(); tab = 'court'; modal = null; } catch (err) { banner = err.message; } }
      }
    }
    render();
  } catch (err) { fail(err); } finally { busy = false; }
});

addEventListener('error', (e) => fail(e.error || e.message));
addEventListener('unhandledrejection', (e) => fail(e.reason));

installPrompt((go) => { install = go; if (!state) title(); });
render();
registerSW({ onUpdate: (reload) => { banner = 'A new version is ready.'; modal = null; render(); app.querySelector('.banner')?.insertAdjacentHTML('beforeend', ' <button data-act="reload-now">Reload</button>'); app.querySelector('[data-act="reload-now"]')?.addEventListener('click', reload); } });

// For tools/smoke.mjs and tools/check-bundle.mjs: read-only access to the game.
globalThis.__game = { get state() { return state; }, MAP };
