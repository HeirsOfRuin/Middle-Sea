// The screens. The map is the main one: tap a province and a card opens with what it is and
// what you can do there this turn. Court, War, Family and Trade are the panels behind it.
// They read view(state) and send the player's choices to advance(); they compute nothing.
//
// Patterns every screen keeps (game-building rules):
//  - Empty and locked states say why and what would change them (rule 6). A choice that
//    cannot be paid shows why before the turn ends (plan()), and the report says it again.
//  - Saves autosave after every turn; a save code moves a game between devices.
//  - A throw never leaves a dead button: busy is released in finally, and the error screen
//    offers the save.

import { NOTES } from '../data/notes.text.js';
import { chooseEra, eraNow, aimsFor, appraiseDeal, counterOffer, hardLevels, houseRisk, foundable, FOUNDER, kingdoms, newGame, advance, view, starts, march, splitArmy, joinArmies, raiseArmy, plan as planOf, provinceView, placeName, realmName, grip, SAVE_KEY, serialize, deserialize, toCode, toCodeZ, readCode } from '../engine/game.js';
import { men } from './text.js';
import { MapView, drawThumb, middleOf } from './map.js';
import { face as pixelFace } from './portrait.js';
import { treePage, personSheet } from './lineage.js';
import { genesFrom, lookCounts } from './pixel.js';
import { GUIDE } from './guide.js';
import { MAP } from '../data/map.js';
import { say, fold, titleOf, lineOf, effects, MATTER, PAST, ADV, BLD, BRANCH, LAW, fxWords, verb } from './text.js';
import { HOUSE_COLOURS } from '../data/colours.js';
import { PROVINCES, REALMS } from '../data/era.js';
import { armsOf, armsSvg } from './arms.js';
import { STORAGE_OK, lsGet, lsSet } from './storage.js';
import { applyTheme, chosen as themeChosen, choose as chooseTheme, onThemeChange, tone, toneAll, isDark } from './theme.js';
import { cloudReady, cloudOn, cloudPut, cloudList, cloudError, hostSave, SLOTS } from './cloud.js';
import { registerSW, installPrompt } from './sw-register.js';

const app = document.getElementById('app');
let state = null, tab = 'map', modal = null, busy = false, banner = null, install = null;
let armySel = null;   // the army being commanded on the map, if any
let plan = {}, standing = {}, sel = null, mode = 'held', lensOpen = false, mapView = null, lastReport = null, creator = null, pending = null;
let eraPick = 'era1100';   // the era chosen on the title for a new game (src/data/era.js)
const listOf = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`);
let afterStop = null;   // where the screen opens once a year's wait has stopped early (FRAME-century B)

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let V = null;   // the view of the current state, rebuilt on every render
const name = (id) => V?.names?.[id] || (id ? placeName(String(id)) : '');
const ORDERS = { temple: 'the Temple', hospital: 'the Hospital' };
const FAITHS = { latin: 'Latin', orthodox: 'Orthodox', sunni: 'Sunni', shia: 'Shia', pagan: 'Pagan',
  old_gods: 'Old gods', judean: 'Judean', chalcedonian: 'Chalcedonian', miaphysite: 'Miaphysite', arian: 'Arian', zoroastrian: 'Zoroastrian' };
const r0 = (x) => Math.round(x);
// Icons: one shape each, always the same meaning, always beside a number or a word.
const ICONS = {
  gold: '<svg viewBox="0 0 16 16" class="ic"><circle cx="8" cy="8" r="6" fill="#c9a227" stroke="#6b5a1f"/><circle cx="8" cy="8" r="3.2" fill="none" stroke="#6b5a1f"/></svg>',
  crown: '<svg viewBox="0 0 16 16" class="ic"><path d="M2 12 L2 5 L5 8 L8 3 L11 8 L14 5 L14 12 Z" fill="#b8902f" stroke="#5a4512"/></svg>',
  men: '<svg viewBox="0 0 16 16" class="ic"><path d="M3 13 L13 3 M5 3 L13 11 M3 11 L5 13 M11 13 L13 11" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>',
  shield: '<svg viewBox="0 0 16 16" class="ic"><path d="M8 2 L13 4 L13 8 C13 11 10.5 13 8 14 C5.5 13 3 11 3 8 L3 4 Z" fill="#2e4a7d" stroke="#1a2a48"/></svg>',
  heart: '<svg viewBox="0 0 16 16" class="ic"><path d="M8 13 C3 9.5 2 7.5 2 5.8 C2 4 3.4 3 4.8 3 C6.2 3 7.3 4 8 5 C8.7 4 9.8 3 11.2 3 C12.6 3 14 4 14 5.8 C14 7.5 13 9.5 8 13 Z" fill="#a8322e"/></svg>',
  flag: '<svg viewBox="0 0 16 16" class="ic"><path d="M4 14 L4 2 M4 2 L12 4 L4 7" stroke="currentColor" stroke-width="1.4" fill="#b8432f"/></svg>',
};
const icon = (k) => ICONS[k] || '';
// The tabs' marks: drawn in the ink of the label (currentColor), so the open tab's turns red with it.
const TAB_MARK = {
  map: '<circle cx="12" cy="12" r="8.5"/><path d="M12 2.5 L13.9 10.1 L21.5 12 L13.9 13.9 L12 21.5 L10.1 13.9 L2.5 12 L10.1 10.1 Z" fill="currentColor" fill-opacity=".18"/>',
  court: '<path d="M3 20.5 H21 M4.5 18 H19.5 M6 18 V10.5 M10 18 V10.5 M14 18 V10.5 M18 18 V10.5 M4 10.5 H20 L12 4 Z"/>',
  war: '<path d="M4 4 L15 15 M4 4 L4.5 7 M4 4 L7 4.5 M20 4 L9 15 M20 4 L19.5 7 M20 4 L17 4.5 M13 17 L17 13 M11 13 L7 17 M15.5 15.5 L19 19 M8.5 15.5 L5 19"/>',
  diplo: '<path d="M12 3 L19.5 5.5 V11.5 C19.5 16 16 19.2 12 21 C8 19.2 4.5 16 4.5 11.5 V5.5 Z"/><path d="M6 13.5 L12 8.5 L18 13.5"/>',
  family: '<circle cx="12" cy="5.5" r="2.6"/><circle cx="6" cy="17.5" r="2.6"/><circle cx="18" cy="17.5" r="2.6"/><path d="M12 8.1 V12 M6 14.9 V12 H18 V14.9"/>',
  end: '<path d="M6 4 H17 C18.7 4 19 5.5 19 6.5 H8 M8 6.5 V18 C8 19.5 7 20.5 5.5 20.5 H16 C17.5 20.5 18 19.5 18 18 V6.5 M5.5 20.5 C4 20.5 3.5 19.3 3.5 18 H8 M11 10.5 H15 M11 13.5 H15"/>',
  chronicle: '<path d="M4 5.5 C7 4.2 9.5 4.2 12 6 C14.5 4.2 17 4.2 20 5.5 V19 C17 17.8 14.5 17.8 12 19.5 C9.5 17.8 7 17.8 4 19 Z M12 6 V19.5"/>',
  menu: '<path d="M5 7 H19 M5 12 H19 M5 17 H19"/>',
};
const tabMark = (id) => `<svg class="tabic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_MARK[id] || ''}</svg>`;

// Saves: in this browser (SAVE_KEY, a contract), and on claude.ai also in the player's account
// (cloud.js): the autosave every turn and three slots by hand.
const SAVED_AT = 'middlesea.savedAt';
let cloudSaves = [];
const entryOf = (s, code) => ({ code, house: realmName(s, s.player) || '', when: `${eraNow().start + Math.floor(s.t / 2)} ${s.t % 2 === 0 ? 'winter' : 'summer'}`, at: Date.now(), v: s.v });
function save() {
  if (!state) return;
  lsSet(SAVE_KEY, serialize(state)); lsSet(SAVED_AT, String(Date.now()));
  if (cloudOn()) { const s = state; toCodeZ(s).then((code) => { const e = entryOf(s, code); cloudSaves = [{ name: 'auto', ...e }, ...cloudSaves.filter((x) => x.name !== 'auto')].sort((a, b) => b.at - a.at); return cloudPut('auto', e); }).then((ok) => { if (ok === false) { banner = `This turn could not be saved to your account (${cloudError()}). It is saved in this browser.`; render(); } }).catch(() => {}); }
}
/** The newest save there is: this browser's, or the account's when that is newer. */
function newest() {
  const localAt = Number(lsGet(SAVED_AT) || 0), c = cloudSaves[0];
  return c && (!lsGet(SAVE_KEY) || c.at > localAt) ? { cloud: c } : lsGet(SAVE_KEY) ? { local: true } : null;
}
function load() {
  const raw = lsGet(SAVE_KEY);
  if (!raw) return null;
  try { return deserialize(raw); } catch (e) { banner = `The saved game could not be read (${e.message}).`; return null; }
}

// ---------------------------------------------------------------------------------------
// The title.
/** The eras on the title (the author, 2026-12-14): 1100 is played, its new game and tutorial under
 *  its name; the Pestilence of 1347 is the next (docs/FRAME-era2.md); two more are named and
 *  greyed. */
const ERAS = [
  { year: '1100', name: 'The Crusades', play: true, era: 'era1100', tutorial: true },
  // Playable from 2026-12-16 (the author: "the new era is playtest-able"): a first pass.
  { year: '1347', name: 'The Pestilence', play: true, era: 'era1347', note: 'New, and still being balanced' },
  { year: '323 BCE', name: 'Successors of Alexander', state: 'dev' },
  { year: '527 CE', name: 'Justinian and the Sasanians', state: 'dev' },
];
/** The houses of 1100 in the order the picker and the title show them. */
const ORDER_1100 = ['sicily', 'fatimid', 'byz', 'england', 'castile', 'hungary', 'rum', 'jerusalem'];
/** Another era's houses, the one most often lasting the era first (houseRisk), as 1100's run
 *  from the easiest. Read in the era chosen. */
const orderOf = (hs) => hs.map((h) => [h.id, houseRisk(h.id)?.survive ?? 0]).sort((a, b) => b[1] - a[1]).map(([id]) => id);
function title() {
  // Each era's houses, their arms in a row under its name (the author, 2026-12-16: "each era needs
  // its own house selection list"): read from the era itself, then back to 1100 for the map.
  const rows = {};
  for (const e of ERAS.filter((x) => x.play)) {
    chooseEra(e.era);
    const hs = starts(), order = e.era === 'era1100' ? ORDER_1100 : orderOf(hs);
    rows[e.era] = order.map((id) => hs.find((h) => h.id === id)).map((h) => armsSvg(armsOf(h.id, colourOfId(h.id), h.faith), { size: 24, uid: `t${e.era}${h.id}` })).join('');
  }
  chooseEra('era1100');   // the title's map is 1100's
  const saved = newest();
  app.innerHTML = `
    <main class="title">
      <div class="vignette" aria-hidden="true"><canvas id="titlemap"></canvas></div>
      <header class="masthead">
        <h1>Borrowed Crowns</h1>
        <p class="era">A century at a time</p>
        <p class="motto">Rule a dynasty on the map of its age, for a hundred years</p>
      </header>
      ${STORAGE_OK ? '' : '<p class="warn">This browser is refusing to store anything for this page, so progress will not be kept. Open the game in its own tab, or copy a save code from the menu before you leave.</p>'}
      ${banner ? `<p class="warn">${esc(banner)}</p>` : ''}
      <div class="stack">
        ${saved ? `<button class="primary" data-act="continue">Continue${saved.cloud ? ` <small>${esc(saved.cloud.house)}, ${esc(saved.cloud.when)}: saved in your account</small>` : ''}</button>` : ''}
      </div>
      <h4 class="erah">Choose an era</h4>
      <div class="stack eras">${ERAS.map((e) => e.play
        ? `<section class="era-open"><p class="era-name"><span class="yr">${e.year}</span><strong>${e.name}</strong></p>
          <div class="armsrow" aria-hidden="true">${rows[e.era]}</div>
          ${e.note ? `<p class="hint">${e.note}</p>` : ''}
          <button ${saved || !e.tutorial ? '' : 'class="primary"'} data-act="newgame" data-era="${e.era}">New game <small>a house of ${e.year}, or one of your own</small></button>
          ${e.tutorial ? '<button data-act="new">Tutorial <small>Sicily, the easiest house</small></button>' : ''}</section>`
        : `<button class="era ${e.state}" disabled><span class="yr">${e.year}</span><strong>${e.name}</strong><small>${e.state === 'soon' ? 'Coming soon' : 'In development'}</small></button>`).join('')}</div>
      <div class="stack">
        ${cloudSaves.length ? '<button data-act="saves">Saved games <small>in your account</small></button>' : ''}
        <div class="pair"><button data-act="load-file">Load a save file</button><button data-act="load-code">Paste a save code</button></div>
        ${install ? '<button data-act="install">Install on this device</button>' : ''}
        <button data-act="notes">Notes and credits</button>
      </div>
    </main>
    ${modal ? `<div class="scrim"><div class="sheet">${modal}</div></div>` : ''}`;
  paintTitleMap();
  // Back to the era chosen for a new game: the New game sheet re-renders the title behind it,
  // and the picker read 1100's houses under the 1347 button (found 2026-12-16).
  chooseEra(eraPick);
  eraLook(eraPick);
}
/** The title's map: the sea of the title as it stood in 1100, every realm in the faded shade it
 *  wears on the Realms map, the eight houses' capitals marked, and the sea named as the maps of
 *  the age named it. Drawn by the map itself; it takes no taps. */
function paintTitleMap() {
  const c = document.getElementById('titlemap');
  if (!c) return;
  const mv = new MapView(c, () => {});
  mv.size();
  // The middle of the sea, about lon 17, lat 38.5, with about 150 tiles across.
  mv.centre([(17 - MAP.lon0) / MAP.dLon, (MAP.lat1 - 38.5) / MAP.dLat], 150);
  const fills = {}, owner = {};
  for (const [id, , , own] of PROVINCES) { owner[id] = own; fills[id] = tone(fade(colourOfId(own), 0.58)); }
  const marks = ORDER_1100.map((id) => ({ pid: REALMS[id].capital, kind: 'capital' }));
  const labels = [{ at: [(21 - MAP.lon0) / MAP.dLon, (MAP.lat1 - 34.1) / MAP.dLat], text: 'Mare Mediterraneum', sea: true }];
  mv.paint({ fills, owner, marks, labels, selected: null, mine: null });
}
const DIFFICULTY = { sicily: 'The easiest house; the tutorial start', byz: 'Easier', castile: 'Hard', hungary: 'Hard', rum: 'Hard', jerusalem: 'The hardest house', england: 'Easier', fatimid: 'Easier' };
/** An aim's note is what happened in the real century, not in this game: say so, or "Antalya
 *  was taken in 1207" reads as a thing that happened in the player's run. */
const inHistory = (w) => (w ? `In history: ${w}` : '');
const STARTNAME = { sicily: 'Sicily', byz: 'Byzantium', castile: 'León and Castile', hungary: 'Hungary', rum: 'Rum', jerusalem: 'Jerusalem', england: 'England', fatimid: 'The Fatimids' };
/** The eight houses of 1347 (the author, 2026-12-16: variety "in width, breadth, depth, and play
 *  styles"), each with the way it plays. How hard each is comes from the engine (houseRisk: how
 *  often the bot's best play lasts the era; the author, 2026-12-17), and no one has played them yet. */
const HOUSES_1347 = {
  hungary: 'A strong crown with a claim on Naples',
  france: 'A crown weaker than its princes: hold the vassals, win the war',
  england: 'A small kingdom with a war across the sea',
  aragon: 'A merchant crown at sea, its barons in arms',
  mamluk: 'Egypt and its riches, a boy sultan, and Syria under two viceroys',
  lithuania: 'Pagan, wide and poor, with crusaders and Rus on every side',
  ottoman: 'The underdog: one province, and a holy war to grow by',
  byz: 'A great name and three provinces',
};
function picker() {
  const all = starts(), e1347 = eraNow().id === 'era1347';
  const order = e1347 ? orderOf(all) : ORDER_1100;
  const lasts = (id) => { const r = houseRisk(id); return r ? `; good play lasts to ${eraNow().end} in ${r.survive} games of 100` : ''; };
  const diff = (id) => (e1347 ? `${HOUSES_1347[id] || 'A house of 1347'}${lasts(id)}` : DIFFICULTY[id]);
  // A realm's name opens a button: "The Mamluks", not "the Mamluks".
  const startName = (id) => (e1347 ? (all.find((h) => h.id === id)?.name || id).replace(/^the /, 'The ') : STARTNAME[id]);
  // How hard, in lozenges. 1347: from how often the bot's best play lasts the era (houseRisk).
  // 1100 (judgement, and no survival line: the author, 2026-12-19, "Don't add survival lines"):
  // the tutorial's house one, the easier houses two, the hard three, the hardest four.
  const pips = (id) => { const n = e1347 ? houseRisk(id)?.pips || 2 : id === 'sicily' ? 1 : id === 'jerusalem' ? 4 : /^Easier/.test(DIFFICULTY[id]) ? 2 : 3; return `<span class="hard" aria-hidden="true">${[1, 2, 3, 4].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`; };
  return `<h2>Choose your house</h2><div class="houses">${order.map((id) => all.find((x) => x.id === id)).map((h) => `
    <button data-act="pick" data-house="${h.id}">${armsSvg(armsOf(h.id, colourOfId(h.id), h.faith), { size: 34, uid: 'p' + h.id })}<strong>${esc(startName(h.id))}</strong>${pips(h.id)}<small>${esc(diff(h.id))}. Capital ${esc(placeName(h.capital))}; ${esc(FAITHS[h.faith])}.</small></button>`).join('')}</div>
    <p class="hint">Every house can be played harder: the choice comes with your aims.</p>
    <button data-act="close">Back</button>`;
}
/** Choosing the house's three aims for the century (FRAME-objectives). */
function aimsSheet() {
  const list = aimsFor(pending);
  const n = pending.aims.length;
  return `<h2>Your aims for the century</h2><p class="hint">Choose three. Each one met by ${eraNow().end} adds to your Legacy. They do not win by themselves.</p>
    <div class="acts">${list.map((o) => { const on = pending.aims.includes(o.id); return `<button data-act="aim-pick" data-id="${o.id}" class="${on ? 'on' : ''}" ${!on && n >= 3 ? 'disabled' : ''}>${on ? '✓ ' : ''}${esc(o.text)}<small>${esc(inHistory(o.why))}</small></button>`; }).join('')}</div>
    ${hardSeg()}
    <div class="stack"><button class="primary" data-act="begin" ${n === 3 ? '' : 'disabled'}>${n === 3 ? 'Begin' : `Choose ${3 - n} more`}</button><button data-act="newgame">Back</button></div>`;
}
/** A harder start for any house but a lord's; the tutorial has none (the author, 2026-11-30). */
const HARD = ['Standard', 'Hard', 'Very hard'];
function hardSeg() {
  if (pending.lord) return '';
  const levels = hardLevels(pending.start, !!pending.founder), measured = levels.some((h) => h.win !== null);
  // A level's own cut: a cut takes from income and levy, a boost (below zero) adds to them.
  const own = (c) => (c > 0 ? `−${c}% income and levy` : c < 0 ? `+${-c}% income and levy` : '');
  return `<h4>Difficulty</h4><p class="hint">${pending.founder ? 'Each step up, your rivals plan better, fight harder and grow richer, and your realm keeps less.' : 'Each step up, your rivals plan better, fight harder and grow richer. Your realm\'s income and levy are set so each house is about as hard as the others.'}${measured ? ` Measured with good play over ${levels[0].n} centuries.` : ''}</p>
    ${seg('hard', levels.map((h) => ({ ...h, id: h.level })), pending.hard || 0, (h) => `${HARD[h.level]}<small>${[own(h.cut), h.win !== null ? `won ${Math.round(h.win)}%` : ''].filter(Boolean).join('; ')}</small>`, 'data-hard')}
    <details class="why"><summary>What each level does to your rivals</summary><p class="hint">${levels.map((h) => `${HARD[h.level]}: ${h.think}% of rival rulers play as well as the game's best play (drawn again at each succession); they fight ${h.edge}% harder against you, and only against you; their income is ${h.income}% higher.`).join(' ')} Your own realm's share is set for each house by playing it hundreds of times.</p></details>`;
}
function newGameSheet() {
  return `<h2>A new game</h2><div class="stack">
    <button data-act="choose"><strong>A house of ${eraNow().start}</strong> <small>Rule a real family of the age: ${listOf(starts().map((h) => h.name))}.</small></button>
    <button data-act="create"><strong>Found your own house</strong> <small>Name it, shape its founder, and take any throne of ${eraNow().start} bound to no one.</small></button>
  </div><button data-act="close">Back</button>`;
}
const DIFF = (m) => (!m ? '' : m.win >= 30 ? 'easier' : m.win >= 15 ? 'hard' : m.win >= 5 ? 'very hard' : 'near hopeless');
/** The founder's genes: a face drawn from the seed, with the looks the player chose over it. */
const founderGenes = (c) => ({ ...genesFrom(`founder|${c.portrait}|${c.sex}`), ...(c.look || {}) });
function creatorSheet() {
  const c = creator, F = FOUNDER, all = foundable(), ks = kingdoms();
  const left = F.points - c.mar - c.stw - c.dip;
  const lord = c.mode === 'lord';
  const king = ks.find((x) => x.id === c.kingdom) || ks[0];
  const fief = king.provinces.find((x) => x.id === c.pid) || king.provinces[0];
  const realm = lord ? { id: king.id, name: king.name, culture: fief.culture, faith: king.faith, capital: fief.id, measured: null } : all.find((x) => x.id === c.start) || all[0];
  const groups = {};
  for (const x of all) (groups[x.faith] ||= []).push(x);
  const genes = founderGenes(c), counts = lookCounts(realm.culture);
  const face = pixelFace({ name: c.name || 'founder', sex: c.sex, age: F.ages[c.age].age, culture: realm.culture, faith: realm.faith, rank: 'ruler', colour: colourOfId(realm.id), genes }, 1);
  const LOOK = { skin: 'Skin', hair: 'Hair', style: 'Hair cut', eye: 'Eyes', beard: 'Beard' };
  // A look steps from the first to the last and stops there (the author's playtest: it cycled).
  const looks = Object.keys(LOOK).filter((k) => k !== 'beard' || c.sex === 'm').map((k) => { const i = genes[k] % counts[k]; return `<span class="look"><button class="chip" data-look="${k}" data-d="-1" data-n="${counts[k]}" ${i <= 0 ? 'disabled' : ''} aria-label="${LOOK[k]}, the one before">‹</button><small>${LOOK[k]} ${i + 1}/${counts[k]}</small><button class="chip" data-look="${k}" data-d="1" data-n="${counts[k]}" ${i >= counts[k] - 1 ? 'disabled' : ''} aria-label="${LOOK[k]}, the next">›</button></span>`; }).join('');
  const stat = (k, label, what) => `<div class="stat"><span><b>${label}</b> <small>${what}</small></span><span class="stepper"><button class="chip" data-cstep="${k}" data-d="-1" ${c[k] <= F.min ? 'disabled' : ''} aria-label="less">−</button><b>${c[k]}</b><button class="chip" data-cstep="${k}" data-d="1" ${c[k] >= F.max || left <= 0 ? 'disabled' : ''} aria-label="more">+</button></span></div>`;
  return `<h2>Found your house</h2>
    <div class="founder"><div>${face}<button class="chip" data-act="reface">Another face</button></div>
      <div class="form"><label>House<input data-cfield="house" value="${esc(c.house)}" placeholder="the house's name" maxlength="30"></label>
      <label>Founder<input data-cfield="name" value="${esc(c.name)}" placeholder="a name, or leave it to the court" maxlength="30"></label></div></div>
    <div class="looks">${looks}</div>${c.sex === 'f' ? `<p class="hint">A lady of ${eraNow().start} wears her hair under a veil; her children take its colour and cut.</p>` : ''}
    ${seg('sex', ['m', 'f'], c.sex, (x) => (x === 'm' ? 'A lord' : 'A lady'), 'data-cset')}
    ${seg('mode', ['throne', 'lord'], c.mode || 'throne', (x) => (x === 'throne' ? `A throne of your own<small>rule a realm of ${eraNow().start}</small>` : 'A fief in a kingdom<small>serve a king, and rise</small>'), 'data-cset')}
    ${lord ? `<label class="pick">Kingdom<select data-cfield="kingdom">${ks.map((k) => `<option value="${k.id}" ${k.id === king.id ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select></label>
      <label class="pick">Your lands<select data-cfield="pid">${king.provinces.map((p) => `<option value="${p.id}" ${p.id === fief.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
      <p class="hint">Your house holds ${esc(fief.name)}, bound to ${esc(king.name)}: a fifth of your income goes to the king, and when he goes to war he summons you. Serve him for favour and land, marry into his line, or rise against him when he is weak.</p>` : `<label class="pick">Throne<select data-cfield="start">${Object.entries(groups).map(([f, xs]) => `<optgroup label="${FAITHS[f]}">${xs.map((x) => `<option value="${x.id}" ${x.id === realm.id ? 'selected' : ''}>${esc(x.name)}, ${x.provinces} ${x.provinces === 1 ? 'province' : 'provinces'}${x.liege ? `, vassal of ${esc(x.liege)}` : ''}${x.measured ? `, ${DIFF(x.measured)}` : ''}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <p class="hint">${esc(realm.name)}: ${FAITHS[realm.faith]}, ${esc(realm.culture.replace(/_/g, ' '))}; capital ${esc(placeName(realm.capital))}.${realm.measured ? ` Measured: strategic play won ${realm.measured.win}% of ${realm.measured.n} centuries.` : ''}</p>`}
    <h4>The founder's gifts (${left} to place)</h4>
    ${stat('mar', 'Martial', 'leads armies')}${stat('stw', 'Stewardship', 'authority and trade')}${stat('dip', 'Diplomacy', 'posts, vassals, heirs')}
    <h4>Age</h4>${seg('age', ['young', 'settled', 'old'], c.age, (x) => ({ young: `Young <small>${F.ages.young.age}, unwed</small>`, settled: `Settled <small>${F.ages.settled.age}, two children</small>`, old: `Old <small>${F.ages.old.age}, grown heirs</small>` })[x], 'data-cset')}
    <div class="stack"><button class="primary" data-act="found" ${left === 0 ? '' : 'disabled'}>${left === 0 ? 'Found the house' : `Place ${left} more ${left === 1 ? 'point' : 'points'}`}</button><button data-act="newgame">Back</button></div>`;
}

// ---------------------------------------------------------------------------------------
// The frame: the bar along the top, the panel, the tabs along the bottom.
function decisions() {
  // A son named heir is an index into the children, and 0 is a son (laws.js nameHeir).
  const d = Object.fromEntries(Object.entries(plan).filter(([k, x]) => (x || (k === 'name' && x === 0)) && !(Array.isArray(x) && !x.length) && !((k === 'campaign' || k === 'answers') && !Object.values(x).some(Boolean))));
  if (d.answers) d.answers = Object.fromEntries(Object.entries(d.answers).filter(([, x]) => x));
  delete d.land;
  if (d.council) { const a = Object.fromEntries(Object.entries(d.council.appoint || {}).filter(([, x]) => x !== undefined)); d.council = { appoint: a, tasks: d.council.tasks || {} }; }
  return d;
}
// Every tap redraws the screen. The author, 2026-12-10: "screens and tabs will jump back up to the
// top of the page or close the tab when a button is pressed. Like refilling the units in your army
// during a war" (the army is a fold while a war is on, and a fold opened by hand came back closed).
// So, while the page is the same page, the folds keep the state the player left them in and the
// page, its sheet and its card keep their scroll. A new page, tab or turn opens as before.
let lastPlace = null;
const placeOf = () => JSON.stringify([state?.t, tab, sub, familyPage, ledgerPage, ledgerOpen, famOpen, sel, armySel, mode, !!modal]);
const foldKeys = (root) => { const seen = {}; return [...root.querySelectorAll('details')].map((d) => {
  const k = `${d.className}|${(d.querySelector('summary')?.textContent || '').replace(/[\d.,−+-]+/g, '#').replace(/\s+/g, ' ').trim()}`;
  seen[k] = (seen[k] || 0) + 1; return [d, `${k}|${seen[k]}`]; }); };
const scrollers = (root) => [...root.querySelectorAll('.sheet, .card')].map((e) => [e, `${e.className}|${e.querySelector('h2, h3')?.textContent || ''}`]);
function render() {
  const place = state ? placeOf() : null, same = place && place === lastPlace;
  const folds = same ? new Map(foldKeys(app).map(([d, k]) => [k, d.open])) : null;
  const scrolls = same ? new Map(scrollers(app).map(([e, k]) => [k, e.scrollTop])) : null, y = window.scrollY;
  paint();
  lastPlace = place;
  if (!same) return;
  for (const [d, k] of foldKeys(app)) if (folds.has(k)) d.open = folds.get(k);
  for (const [e, k] of scrollers(app)) if (scrolls.has(k)) e.scrollTop = scrolls.get(k);
  window.scrollTo(0, y);
}
/** Each era wears its own page (styles.css, data-era): set before anything is drawn. */
const eraLook = (id) => { const root = globalThis.document?.documentElement; if (root && root.dataset.era !== id) root.dataset.era = id; };
function paint() {
  if (!state) { eraLook('era1100'); return title(); }
  V = view(state);
  eraLook(eraNow().id);
  const v = V, r = v.realm;
  const live = !v.ended;
  const p = live && r ? planOf(state, decisions()) : null;
  const n = live ? plannedCount() : 0;
  // Five tabs (FRAME-phase3 A, the author 2026-12-08: "Go with your recommendations"; he had found
  // that "a new player would get lost in all of the tabs"): Trade is a page of the court, and the
  // menu is a mark in the top bar. Every house and the envoys are 'Houses' (2026-12-02).
  // After the century (the author, 2026-12-05: "I can't save a code from here or look at the
  // chronicle"): the end, the chronicle, the houses and the menu stay open; nothing else can act.
  const tabs = v.ended ? [['map', 'The end'], ['family', 'Chronicle'], ['diplo', 'Houses'], ['menu', '☰']]
    : [['map', 'Map'], ['court', 'Court'], ['war', `War${v.wars?.length ? ` (${v.wars.length})` : ''}`], ['diplo', 'Houses'], ['family', 'Family']];
  if (v.ended && !tabs.some(([id]) => id === tab)) tab = 'map';
  app.innerHTML = `
    <header class="hud">
      <span class="turn">${v.year} <i>${v.season}</i></span>
      ${r && live ? `<button class="chip" data-act="gold" aria-label="gold">${icon('gold')}${p ? p.gold : r.gold}${p && p.left !== p.gold ? ` <small>→ ${p.left}</small>` : ''} ${(() => { const net = r.purse.net - (p?.mercs?.gold || 0); return `<small class="${net < 0 ? 'neg' : ''}">${net >= 0 ? '+' : '−'}${Math.abs(net)}</small>`; })()}</button>
      <button class="chip" data-tab="war" aria-label="army">${icon('men')}${men(r.men)}</button>
      <button class="chip grip ${r.margin < 0 || v.dynasty?.succession.mark ? 'bad' : r.margin < 10 ? 'warn' : ''}${v.dynasty?.succession.mark ? ' risk' : ''}" data-act="grip" aria-label="authority against load${v.dynasty?.succession.mark ? '; a succession now would break provinces away' : ''}">${icon('crown')}${r0(r.authority)}<small>/${r0(r.load)}</small></button>` : ''}
      ${!v.ended ? `<button class="chip menu${tab === 'menu' ? ' on' : ''}" data-tab="menu" aria-label="Menu">☰</button>` : ''}
    </header>
    ${banner ? `<p class="banner">${esc(banner)} <button data-act="dismiss">OK</button></p>` : ''}
    <main class="panel ${tab === 'map' && !v.ended ? `mapmode${guideCard(v) ? ' guided' : ''}` : ''}">${v.ended ? (tab === 'family' ? familyTab(v) : tab === 'diplo' ? housesTab(v) : tab === 'menu' ? menuTab() : endTab(v)) : tab === 'map' ? mapTab(v, n) : tab === 'court' ? courtTab(v, p) : tab === 'war' ? warTab(v) : tab === 'family' ? familyTab(v) :  tab === 'diplo' ? housesTab(v) : menuTab()}</main>
    <nav class="tabs${v.ended ? ' four' : ''}">${tabs.map(([id, label]) => `<button data-tab="${id}" class="${tab === id ? 'on' : ''}"${id === 'menu' ? ' aria-label="Menu"' : ''}>${tabMark(v.ended && id === 'map' ? 'end' : v.ended && id === 'family' ? 'chronicle' : id)}${id === 'menu' ? '' : `<span>${label}</span>`}</button>`).join('')}</nav>
    ${modal ? `<div class="scrim" data-act="scrim"><div class="sheet">${modal}</div></div>` : ''}`;
  if (tab === 'map' && !v.ended) paintMap(v);
  for (const c of app.querySelectorAll('canvas.thumb')) drawThumb(c, tone(colourOf(state.player), true));
  if (v.ended && tab === 'map') { const k = `${state.seed}:${state.player}:${state.t}`; if (heralded !== k) { heralded = k; if (v.won) fanfare(); } }
}
// A fanfare for a won century, played once as the end screen first shows (it follows a tap, so
// the browser lets it sound). Brass from sawtooth through a soft filter; quiet, and skipped
// silently where there is no audio.
let heralded = null;
function fanfare() {
  try {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    const ac = new A(), out = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1800; out.gain.value = 0.12;
    lp.connect(out); out.connect(ac.destination);
    const note = (f, at, len) => {
      for (const d of [0, 4]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d;
        g.gain.setValueAtTime(0, ac.currentTime + at);
        g.gain.linearRampToValueAtTime(0.5, ac.currentTime + at + 0.03);
        g.gain.setValueAtTime(0.4, ac.currentTime + at + len * 0.7);
        g.gain.linearRampToValueAtTime(0, ac.currentTime + at + len);
        o.connect(g); g.connect(lp); o.start(ac.currentTime + at); o.stop(ac.currentTime + at + len + 0.05);
      }
    };
    // G C E G . E G: a herald's call
    [[392, 0, .16], [523, .18, .16], [659, .36, .16], [784, .54, .5], [659, 1.1, .18], [784, 1.3, 1.1]].forEach(([f, a, l]) => note(f, a, l));
    setTimeout(() => ac.close(), 3000);
  } catch { /* no sound is fine */ }
}
function plannedCount() {
  const d = decisions();
  return ['build', 'walls', 'marry', 'post', 'lane', 'pact', 'patron', 'war', 'vassalize', 'integrate', 'peace', 'piety', 'law'].filter((k) => d[k]).length + (Number.isInteger(d.name) ? 1 : 0) + (d.family?.length || 0) + (d.deal?.items?.length ? 1 : 0) + (d.release?.length || 0) + Object.keys(d.campaign || {}).length;
}
const unanswered = (v) => (v.matters || []).filter((m) => !plan.answers?.[m.key]).length;
const dueNow = (v) => (v.matters || []).filter((m) => !plan.answers?.[m.key] && m.dueNow).length;
const endButton = (v, extra = '') => {
  const n = dueNow(v), w = unanswered(v) - n;
  // Wait a year (the author, 2026-12-05: "an auto button to skip 2 turns so players can use it
  // to speed through some money saving/build up turns"): this season ends with what is planned,
  // the next with no new orders, unless something then needs the player.
  return `<div class="ends"><button class="primary end" data-action="advance">End the ${v.season}${extra}${n ? `<small>${n} ${n === 1 ? 'matter is' : 'matters are'} due: unanswered, the marked answer is taken</small>` : w ? `<small>${w} ${w === 1 ? 'matter waits' : 'matters wait'} until next turn</small>` : ''}</button>`
    + `<button class="end wait" data-action="wait">Wait a year<small>${w ? 'stops after this season: a matter waits' : 'the next season with no new orders'}</small></button></div>`;
};
const PLAN = {
  pitched: { name: 'Pitched battle', short: 'a siege or a raid', what: 'meet them in the field' },
  hold: { name: 'Hold strong ground', short: 'holding ground', what: 'wait on hills or walls for them to come; a siege still closes in, and raiders plunder more' },
  raid: { name: 'Raid and harry', short: 'raiding', what: 'burn and plunder: gold, not ground; half again from a side that holds' },
  siege: { name: 'Siege', short: 'a pitched battle', what: 'dig in before a town: faster if they will not come out, and their raiders take half' },
};
PLAN.pitched.short = 'a pitched battle'; PLAN.siege.short = 'a siege'; PLAN.raid.short = 'a raid'; PLAN.hold.short = 'holding ground';

// ---------------------------------------------------------------------------------------
// Cards: decisions the year stops for. No answer is taken for the player: the turn cannot end
// until each is answered (the author: "Make sure no decisions are made without the player").
const capFirst = (x) => String(x).charAt(0).toUpperCase() + String(x).slice(1);
// What the law of succession did at the death (laws.js divide), before the rest of the card.
const splitWords = (x) => (!x ? '' : [...x.shares.map((s) => `By the law of partition, ${s.name || 'a younger son'} takes ${s.places.join(' and ')}, bound to the crown.`),
  ...x.sons.map((s) => `${s.name || 'A younger son'} rises and takes ${s.place} for himself.`)].map((w) => w + ' ').join(''));
const CARD = {
  terms: { ask: (c) => `What do you take for peace?`, title: (c) => `Victory over ${c.foe}`, lede: (c) => (c.haggle ? `They sue for peace. The war's score is ${c.score}: name your terms, and they give what it buys, or bargain.` : `They sue for peace, too weak to bargain: they give the land you name. The war's score is ${c.score}.`),
    answers: { annex: 'Demand the land chosen', bind: 'Make them your vassal', tribute: 'Take tribute', fight: 'Refuse, and fight on' } },
  demand: { ask: (c) => `Do you pay their price, buy land back, or fight on?`, title: (c) => `Defeat by ${c.foe}`,
    lede: (c) => (c.terms === 'annex' ? `They demand ${c.land.map((l) => l.name).join(' and ')} as the price of peace. Each can be kept for gold; your treasury holds ${c.gold}.` : `They demand ${c.tribute} gold in tribute as the price of peace.`),
    answers: { accept: 'Give what they ask', ransom: 'Buy back the land chosen', fight: 'Refuse, and fight on' } },
  haggle: { ask: (c) => `Do you take what they offer, or fight on?`, title: (c) => `${capFirst(c.foe)} ${verb(c.foe, 'bargains', 'bargain')}`,
    lede: (c) => `You asked for ${c.asked.join(' and ')}, which costs ${c.price} of the war's score; it stands at ${c.score}. They are strong enough to refuse, and offer ${c.given.length ? c.given.join(' and ') : `${c.tribute} gold in tribute`} instead.`,
    answers: { accept: 'Accept their offer', fight: 'Refuse, and fight on' } },
  counter: { ask: (c) => `The land, or the gold?`, title: (c) => `${capFirst(c.foe)} ${verb(c.foe, 'bargains', 'bargain')}`,
    lede: (c) => `They will give the peace you named, but offer ${c.gold} gold to keep ${c.land.filter((l) => l.offered !== null).map((l) => l.name).join(' and ')}.`,
    answers: { land: 'Take the land', gold: 'Take the gold' } },
  vote: { ask: (c) => `Whom does your house back to lead it?`, title: (c) => `Who leads the ${c.faith === 'sunni' ? 'jihad' : 'crusade'}?`,
    lede: (c) => `${capFirst(c.preacher)} ${verb(c.preacher, 'has', 'have')} preached it. The faith's four greatest houses (${c.voters.join(', ')}) choose its leader, each vote weighed by the house's influence; yours is ${c.mine}% of the whole. The leader commands the combined host; the rest send their men to it.`,
    answers: (a) => `${a.cand.you ? 'Yourselves' : a.cand.name}` },
  call: { ask: (c) => `How many men do you send?`, title: (c) => `A holy war on ${c.on}`, lede: (c) => `${capFirst(c.caller)} ${verb(c.caller, 'has', 'have')} called the faithful against ${c.foe}. Your court waits for your answer.`,
    answers: { half: 'Send half the army', tenth: 'Send a tenth', home: 'Fight our own frontier', refuse: 'Refuse' } },
  summons: { ask: (c) => `Do you ride with your liege?`, title: (c) => `${capFirst(c.liege)} ${verb(c.liege, 'summons', 'summon')} you`, lede: (c) => `Your liege goes to war against ${c.foe}, and calls on your house. Your favour with him: ${c.favour}.`,
    answers: { join: 'Answer the summons', refuse: 'Refuse' } },
  deal: { ask: (c) => `Do you take the deal?`, title: (c) => `${capFirst(c.from)} ${verb(c.from, 'offers', 'offer')} a deal`, lede: (c) => `${c.lines.map((l) => dealWords(l, c.from)).join('; ')}.${c.balance !== null ? ` By their reckoning it is worth ${c.balance >= 0 ? '+' : '−'}${Math.abs(c.balance)} gold to you.` : ''}`,
    answers: { accept: 'Accept the deal', decline: 'Decline' } },
  pact: { ask: () => `Do you bind your house to theirs?`, title: (c) => `${capFirst(c.from)} ${verb(c.from, 'offers', 'offer')} ${c.pact === 'alliance' ? 'an alliance' : 'a pact of peace'}`, lede: (c) => `For ${c.years} years, if you accept.`,
    answers: { accept: 'Accept', decline: 'Decline' } },
  crown: { ask: (c) => `How does the new ruler hold the lords?`, title: (c) => (c.usurp ? 'A kinsman takes the throne' : 'The ruler is dead'),
    lede: (c) => `${splitWords(c.split)}${c.name || 'The heir'}${c.age !== undefined ? `, aged ${c.age},` : ''} ${c.regent ? 'rules with a regent' : 'rules now'}, with authority ${c.auth} against a load of ${c.load}. The lords wait: loyalty will fall by ${c.shock} everywhere but the capital. ${c.provinces.length ? `Near rising: ${c.provinces.map((p) => `${p.name} ${p.chance}%`).join(', ')}. Your army as it stands would lose about ${c.lost} of the ${c.rise} likely to rise.` : 'No province is near rising.'} Your treasury holds ${c.gold}.`,
    answers: { oaths: 'Buy the oaths', kin: 'Grant land to kin', ride: 'Ride the realm' } },
  reign: { ask: (c) => `Which gift opens the reign?`, title: (c) => `${c.name || 'The heir'} is crowned`,
    lede: (c) => `${splitWords(c.split)}${c.name || 'The heir'}${c.age !== undefined ? `, aged ${c.age},` : ''} ${c.regent ? 'rules with a regent' : 'rules now'}, with authority ${c.auth} against a load of ${c.load}. No province is near rising, and the realm passes quietly. A new reign opens with one gift. Your treasury holds ${c.gold}.`,
    answers: { feast: 'A crowning feast', charters: 'Charters for the lords', hoard: "Open the old ruler's hoard" } },
  revolt: { ask: (c) => `Do you fight the rising, bargain, or let it go?`, title: (c) => (c.rising.length === 1 ? `${c.rising[0].name} rises` : `${c.rising.length} provinces rise`),
    lede: (c) => `${c.rising.map((x) => `${x.name}: ${men(x.rebels)} rebels`).join('; ')}. Your army can spare ${men(c.army)} men to meet them. Your treasury holds ${c.gold}.`,
    answers: (a, c) => ({ down: c.rising.length === 1 ? 'Put it down' : 'Put them down', treat: 'Treat with them', release: c.rising.length === 1 ? 'Release it' : 'Release them' })[a.id] },
  ally: { ask: (c) => `Do you go to war for them?`, title: (c) => c.protector ? `A plea for protection from ${c.asks}` : `A call for help from ${c.asks}`, lede: (c) => c.protector ? `${capFirst(c.foe)}, far stronger than they are, attacked them. You are the strongest house near them. Nothing binds you to answer.` : `${capFirst(c.foe)} attacked them.${c.alliance ? ' They are your ally.' : c.liege ? ' They are your vassal.' : ' Your houses are tied by marriage.'}`,
    answers: { join: 'Join the war', refuse: 'Stand aside' } },
};
const openCards = (v) => (v.cards || []).filter((c) => !plan.cards?.[c.key]);
function cardSheet(v) {
  const c = openCards(v)[0];
  if (!c) return null;
  const K = CARD[c.kind];
  const pick = plan.land?.[c.key] || c.land?.filter((l) => l.chosen).map((l) => l.id) || [];
  // Peace talks (the author, 2026-12-02): each province's price in the war's score, and what they
  // would give for the land chosen, asked of the engine as the player picks.
  const STATE = { held: () => 'you hold it', besieged: (l) => `besieged, ${l.siege}% done`, open: () => 'untouched' };
  const offer = c.kind === 'terms' && c.land.length ? counterOffer(state, c.key, pick) : null;
  const named = (ids) => ids.map((id) => c.land.find((l) => l.id === id)?.name).filter(Boolean).join(' and ');
  const verdict = !offer || !pick.length ? '' : offer.ok ? `<p class="hint">Your demand costs ${offer.price} of the ${offer.score} the war has won: they will give it.</p>`
    : offer.weak ? `<p class="hint">Your demand costs ${offer.price}, more than the ${offer.score} the war has won, but they are too weak to bargain: they will give it.</p>`
    : `<p class="hint">Your demand costs ${offer.price}, more than the ${offer.score} the war has won, and they are strong enough to bargain. They will offer ${offer.given.length ? named(offer.given) : 'tribute'} instead; you can accept that or fight on.</p>`;
  const land = c.kind === 'terms' && c.land.length ? `<h4>Which land (up to ${c.max})</h4><div class="acts">${c.land.map((l) => `<button data-act="cardland" data-key="${esc(c.key)}" data-id="${l.id}" data-max="${c.max}" class="${pick.includes(l.id) ? 'on' : ''}">${pick.includes(l.id) ? '✓ ' : ''}${esc(l.name)} <small>costs ${l.price} of the score · ${esc(STATE[l.state](l))} · ${icon('gold')} wealth ${l.wealth} · ${icon('crown')} weighs ${l.cost} on your grip</small></button>`).join('')}</div>${verdict}` : '';
  // A lost war (the author, 2026-12-02): the land they ask for, each with its price to keep.
  const spend = c.kind === 'demand' ? c.land.filter((l) => pick.includes(l.id)).reduce((a, l) => a + l.gold, 0) : 0;
  const keep = c.kind === 'demand' && c.land.length ? `<h4>Land to buy back</h4><div class="acts">${c.land.map((l) => `<button data-act="cardland" data-key="${esc(c.key)}" data-id="${l.id}" data-max="${c.land.length}" class="${pick.includes(l.id) ? 'on' : ''}">${pick.includes(l.id) ? '✓ ' : ''}${esc(l.name)} <small>${icon('gold')} ${l.gold} to keep · wealth ${l.wealth}</small></button>`).join('')}</div>
    ${pick.length ? `<p class="hint">Keeping it costs ${spend} of your ${c.gold} gold${spend > c.gold ? ': more than you have, so you keep what the treasury covers, in the order listed' : ''}.</p>` : ''}` : '';
  const gate = (a) => (c.kind === 'demand' && a.id === 'ransom' && a.ok && !pick.length ? { ...a, ok: false, why: 'choose the land to keep, above' } : a);
  // An ally's or liege's call (FRAME-pace): what the realm carries, the odds, and the excuse.
  const k = c.carry;
  const carry = !k ? '' : `<ul class="carry">
      <li>${k.wars.length ? `At war with ${esc(k.wars.join(', '))}` : 'At peace'}; grip ${k.grip > 0 ? '+' : ''}${k.grip}${k.weary ? `; the realm is ${k.weary}% weary of war` : ''}.</li>
      ${k.odds ? `<li>Their side against the other: ${k.odds.without} to 1 without you, ${k.odds.with} to 1 with you.</li>` : ''}
      ${k.excused ? `<li>Refusing costs nothing: ${esc(k.excused)}.</li>` : ''}</ul>`;
  return `${sitterOf(c)}<h2>${esc(K.title(c))}</h2><p class="ask">${esc(K.ask(c))}</p><p>${esc(K.lede(c))}</p>${carry}${land}${keep}
    <div class="acts">${c.answers.map(gate).map((a) => a.ok
      ? `<button data-act="card" data-key="${esc(c.key)}" data-id="${a.id}">${esc(typeof K.answers === 'function' ? K.answers(a, c) : K.answers[a.id])}<small>${cardEffects(a, c)}</small></button>`
      : `<button disabled>${esc(typeof K.answers === 'function' ? K.answers(a, c) : K.answers[a.id])}<small>${esc(a.why)}</small></button>`).join('')}</div>
    ${openCards(v).length > 1 ? `<p class="hint">${openCards(v).length - 1} more after this.</p>` : ''}`;
}
/** An item of a deal in words (deals.js); `them` names the other house. */
function dealWords(it, them) {
  const who = (from) => (from === state.player ? 'you give' : `${them} gives`);
  if (it.kind === 'gold') return `${who(it.from)} ${it.gold} gold`;
  if (it.kind === 'tribute') return `${who(it.from)} ${it.gold} gold a year for ${it.years} years`;
  if (it.kind === 'land') return `${who(it.from)} ${it.place} (wealth ${it.dev})`;
  if (it.kind === 'marry') return `${it.from === state.player ? 'your' : `${them}'s`} ${it.sex === 'f' ? 'daughter' : 'son'} ${it.child || ''}, ${it.age}, is wed into ${it.from === state.player ? them : 'your house'}`;
  if (it.kind === 'pact') return it.pact === 'alliance' ? 'an alliance' : 'a pact of peace';
  if (it.kind === 'bound') return `${it.from === state.player ? 'you bend' : `${them} bends`} the knee`;
  return it.kind;
}
/** An item's words from the engine (the house's deal options), for the plan list. */
const dealItemLabel = (it) => { const x = V?.diplomacy?.list.find((y) => y.id === plan.deal?.with)?.deal; return [...(x?.give || []), ...(x?.get || [])].find((y) => itemKey(y) === itemKey(it)) || {}; };
const itemKey = (it) => [it.kind, it.from || '', it.pact || '', it.pid || '', it.i ?? ''].join('|');
const SAME = (a, b) => itemKey(a) === itemKey(b) || ((a.kind === 'gold' || a.kind === 'tribute') && a.kind === b.kind && a.from === b.from);
/** The deal being built with house x: the items each side could put in, and the reckoning. */
function dealBuilder(x, them) {
  const D0 = x.deal;
  if (D0.bar) return `<p class="empty">No deal now: ${esc(D0.bar)}.</p>`;
  const M = D0.money, me = V.realm.id;
  const draft = plan.deal?.with === x.id ? plan.deal : { with: x.id, items: [] };
  const has = (it) => draft.items.some((y) => itemKey(y) === itemKey(it));
  const chip = (it, label) => `<button class="chip ${has(it) ? 'on' : ''}" data-act="dealitem" data-it="${esc(encodeURIComponent(JSON.stringify(it)))}">${has(it) ? '✓ ' : ''}${label}</button>`;
  const amount = (kind, from) => draft.items.find((it) => it.kind === kind && it.from === from);
  // Gold and tribute are amounts on a slider (the author, 2026-12-06); the reckoning below offers
  // the amount that makes the deal pass, or the most they would still give.
  const slider = (kind, from, max, label) => {
    const it = amount(kind, from), v = it?.gold || 0;
    if (max < M.step) return '';
    return `<div class="slide"><label><span>${label}</span> <b data-show="${kind}-${from}">${v}</b></label>
      <input type="range" min="0" max="${max}" step="${M.step}" value="${v}" data-deal="${kind}" data-from="${from}">
      ${kind === 'tribute' && v ? `<div class="chips">${M.years.map((y) => `<button class="chip ${(it.years || M.years[0]) === y ? 'on' : ''}" data-act="dealyears" data-from="${from}" data-years="${y}">${y} years</button>`).join('')}</div>` : ''}</div>`;
  };
  const group = (list, label, from, gold) => {
    const land = list.filter((it) => it.kind === 'land'), kids = list.filter((it) => it.kind === 'marry'), bound = list.filter((it) => it.kind === 'bound');
    return `<h5>${label}</h5>
      ${slider('gold', from, gold, `${icon('gold')} Gold now`)}
      ${slider('tribute', from, M.tributeMax, 'Tribute, gold a year')}
      ${land.length ? `<div class="chips">${land.map((it) => chip(it, `${esc(it.place)} <small>wealth ${it.dev}</small>`)).join('')}</div>` : ''}
      ${kids.length ? `<div class="chips">${kids.map((it) => chip(it, `${it.sex === 'f' ? 'Daughter' : 'Son'} ${esc(it.child || '')}, ${it.age}`)).join('')}</div>` : ''}
      ${bound.length ? `<div class="chips">${bound.map((it) => chip(it, 'They bend the knee')).join('')}</div>` : ''}`;
  };
  const R = draft.items.length ? appraiseDeal(state, draft) : null;
  const mine = amount('gold', me)?.gold || 0, theirs = amount('gold', x.id)?.gold || 0;
  // The fix the reckoning points to: less of their gold first, then more of yours.
  const trib = amount('tribute', x.id), cut = trib && R?.short ? Math.ceil(R.short / trib.years / M.step) * M.step : 0;
  const fix = !R || R.bar || R.ok ? '' : trib && cut <= trib.gold
    ? `<button data-act="dealtrib" data-from="${x.id}" data-gold="${trib.gold - cut}">${cut < trib.gold ? `Ask ${trib.gold - cut} a year instead` : 'Ask no tribute'}</button>`
    : theirs >= R.short
    ? `<button data-act="dealgold" data-from="${x.id}" data-gold="${theirs - R.short}">Ask ${R.short} gold less of them</button>`
    : mine + R.short - theirs <= M.mine ? `<button data-act="dealgold" data-from="${me}" data-gold="${mine + R.short - theirs}" data-clear="${theirs ? x.id : ''}">Give ${R.short - theirs} gold${theirs ? ` and ask none of theirs` : ''}</button>`
    : `<p class="hint">You have not the gold to make it up: put in land, a marriage or tribute instead.</p>`;
  const more = R?.ok && R.room >= M.step ? (mine >= R.room
    ? `<button data-act="dealgold" data-from="${me}" data-gold="${mine - R.room}">Give ${R.room} gold less</button>`
    : theirs + R.room - mine <= M.theirs ? `<button data-act="dealgold" data-from="${x.id}" data-gold="${theirs + R.room - mine}" data-clear="${mine ? me : ''}">Ask ${R.room - mine} gold more of them</button>` : '') : '';
  const verdict = !R ? '<p class="hint">Pick what each side puts in. The reckoning shows here before anything is sent.</p>'
    : R.bar ? `<p class="bad">${esc(R.bar)}.</p>`
    : `<ul class="kv">${R.lines.filter((l) => l.kind !== 'pact').map((l) => `<li><span>${esc(dealWords(l, them))}</span><b>${l.worth > 0 ? '+' : ''}${l.worth}</b></li>`).join('')}
        <li><span>What they think of you</span><b>${R.att > 0 ? '+' : ''}${2 * R.att}</b></li>
        ${R.asks ? `<li><span>What the pact asks of them</span><b>−${R.asks}</b></li>` : ''}</ul>
      <p class="${R.ok ? 'good' : 'warn'}">${R.ok ? `They would accept${R.room >= M.step ? `, with ${R.room} gold to spare` : ''}. It goes with this half-year's orders.` : `They want about ${R.short} gold more.`}</p>${fix}${more}`;
  return `<div class="chips">${D0.pacts.map((it) => chip(it, it.pact === 'alliance' ? `An alliance <small>${esc(x.alliance.odds)}</small>` : `A pact of peace <small>${esc(x.nap.odds)}</small>`)).join('')}</div>
    ${group(D0.give, 'You give', me, M.mine)}${group(D0.get, 'They give', x.id, M.theirs)}
    ${verdict}${draft.items.length ? '<button data-act="dealclear">Clear the deal</button>' : ''}
    <details class="why"><summary>How a house weighs a deal</summary><p class="hint">A house takes a deal when what it gets, less what it gives, plus what it thinks of you (2 gold a point), is at least nothing. No dice: the reckoning above is what happens. Each item is valued in gold: land at ten years of its dues and half again for giving it up, tribute at four fifths, a marriage's tie at 30.</p></details>`;
}
/** Set the gold or tribute one side puts in a draft deal with the open house (0 takes it out). */
function setMoney(kind, from, gold, years) {
  const with_ = ledgerOpen, items = plan.deal?.with === with_ ? plan.deal.items : [];
  const was = items.find((it) => it.kind === kind && it.from === from);
  const rest = items.filter((it) => !(it.kind === kind && it.from === from));
  const it = kind === 'tribute' ? { kind, from, gold, years: years ?? was?.years ?? V.diplomacy.list.find((x) => x.id === with_)?.deal.money.years[0] } : { kind, from, gold };
  plan.deal = { with: with_, items: gold > 0 ? [...rest, it] : rest };
  if (!plan.deal.items.length) plan.deal = undefined;
}
function cardEffects(a, c) {
  const out = [];
  if (a.auth) out.push(`${icon('crown')} ${a.auth > 0 ? '+' : '−'}${Math.abs(a.auth)}`);
  if (a.gold) out.push(`${icon('gold')} ${a.gold > 0 ? '+' : '−'}${Math.abs(a.gold)}`);
  if (a.loy) out.push(`their loyalty −${-a.loy}`);
  if (a.share) out.push(`${icon('men')} ${a.share}% of your army goes`);
  if (a.warier) out.push('your neighbours grow warier');
  if (a.note) out.push(esc(a.note));
  if (a.cand) out.push(`influence ${a.cand.influence}`, `martial ${a.cand.martial}`, a.cand.relations === null ? 'your own house' : `thinks of you ${a.cand.relations > 0 ? '+' : ''}${a.cand.relations}`, `would strike ${esc(a.cand.on)}`, a.cand.votes ? `${a.cand.votes}% of the votes so far` : 'no votes yet');
  if (c.kind === 'terms' && a.id === 'annex') out.push('per province');
  if ((c.kind === 'terms' || c.kind === 'demand') && a.id === 'fight') out.push('the war goes on');
  return out.join(' · ');
}

// ---------------------------------------------------------------------------------------
// The council (FRAME-council): four seats, each on its own judgement or an order with a goal
// (FRAME-turn D), candidates, the heir.
const SEAT_TITLE = {
  latin: { chancellor: 'Chancellor', marshal: 'Constable', steward: 'Chamberlain', chaplain: 'Chaplain' },
  orthodox: { chancellor: 'Logothete', marshal: 'Domestic', steward: 'Sakellarios', chaplain: 'Synkellos' },
  muslim: { chancellor: 'Vizier', marshal: 'Amir of the armies', steward: 'Treasurer', chaplain: 'Qadi' },
};
const seatTitle = (seat) => { const f = state.realms[state.player].faith; return SEAT_TITLE[f === 'orthodox' ? 'orthodox' : f === 'sunni' || f === 'shia' ? 'muslim' : 'latin'][seat]; };
const TASK = {
  court: (n) => ['Court a house', `the next match with them is likelier (+${n.court}%)`],
  calm: (n) => ['Calm a vassal', `their loyalty +${n.calm} a point of skill, each half-year`],
  claim: (n) => ['Press a claim', `war on them costs no authority for ${n.claim} years`],
  drill: (n) => ['Drill the levy', `the army refills ${n.drill}% faster`],
  scout: () => ['Scout a neighbour', 'their plan in a war with you is told'],
  lead: () => ['Lead the army', "the marshal's martial in battle; the ruler stays home"],
  collect: (n) => ['Collect', `+${n.collect} gold a point of skill; loyalty −${n.collectLoy} everywhere`],
  build: (n) => ['Oversee building', `building there costs ${n.build}% less`],
  settle: (n) => ['Settle a province', `its loyalty +${n.settle} a point of skill, each half-year`],
  preach: () => ['Preach', "authority; from a great prince, the faith's zeal"],
  clergy: (n) => ['Win the clergy', `authority +${n.clergy} a point of skill, each half-year`],
  ease: (n) => ['Ease a province of another faith', `its faith weighs less on the grip; in time it converts (${n.ease} a point of skill a half-year, of 100)`],
};
// Where an order ends (council.js orderDone): then the seat goes back to its judgement.
const GOAL = {
  court: 'until a marriage ties your houses', calm: (n) => `until their loyalty reaches ${n.goal}`, claim: 'until the claim is pressed', drill: 'until the levy is full and the realm at peace',
  scout: (n) => `for ${n.orderYears} year`, lead: 'until your wars end', collect: (n) => `for ${n.orderYears} year`, build: "until the province's wealth rises",
  settle: (n) => `until its loyalty reaches ${n.goal}`, preach: 'until a holy war is called', clergy: (n) => `for ${n.orderYears} year`, ease: 'until it converts',
};
const ORIGIN = { kin: 'kin', vassal: 'a vassal\'s', foreign: 'from abroad', church: 'a churchman' };
function councilBox(v) {
  const c = v.council;
  if (!c) return '';
  const pc = plan.council || {};
  const col = colourOf(state.player);
  // The marshal is drawn in mail and helmet: the council's soldier.
  const face = (p, seat) => pixelFace({ name: p.name, sex: p.sex, age: p.age, culture: state.realms[state.player].culture, faith: state.realms[state.player].faith, rank: p.origin === 'church' ? 'cleric' : seat === 'marshal' && p.sex !== 'f' ? 'knight' : 'noble', colour: col, seed: `council|${p.id}|${p.name}` }, 1);
  const loyWord = (l) => (l < c.treachery ? `<span class="bad">loyalty ${l}</span>` : `loyalty ${l}`);
  const seatCard = (st) => {
    const chosen = pc.appoint?.[st.seat];
    const p = st.holder;
    const given = pc.tasks?.[st.seat];
    const task = given === null ? null : given ?? st.task;
    const tdef = st.tasks.find((t) => t.id === task?.id);
    const ordered = given ? true : given === null ? false : !!st.task?.order;
    const goal = (id) => { const g = GOAL[id]; return typeof g === 'function' ? g(c.numbers) : g; };
    const doing = st.task && given === undefined ? (st.task.order ? `<p class="hint"><b>Ordered:</b> ${esc(TASK[st.task.id](c.numbers)[0].toLowerCase())}${st.task.at ? ` (${esc(targetName(st, st.task))})` : ''}, ${esc(goal(st.task.id))}.</p>` : `<p class="hint"><b>Their judgement:</b> ${esc(TASK[st.task.id](c.numbers)[0].toLowerCase())}${st.task.at ? ` (${esc(targetName(st, st.task))})` : ''}.</p>`) : given ? `<p class="hint"><b>Order:</b> ${esc(goal(given.id))}; then back to their judgement.</p>` : given === null ? '<p class="hint">Back to their own judgement from this turn.</p>' : '';
    const cands = c.pool.filter((x) => x.seat === st.seat);
    // FRAME-phase3 D: a seat is who sits, what it gives and what they do; orders and appointments
    // open behind a tap (it was 360 to 435 words for the four seats). Open while a change is planned.
    const open = given !== undefined || chosen !== undefined || (tdef?.aim && !task?.at);
    return `<div class="seatcard">
      <div class="person">${p ? face(p, st.seat) : '<div class="emptyseat"></div>'}<span><b>${seatTitle(st.seat)}</b>${p ? `<br>${esc(p.name || (p.heir ? 'your heir' : 'unnamed'))}${p.heir ? ' <span class="tag">heir</span>' : ''}<small>skill ${p.skill} · ${loyWord(p.loy)} · ${esc(p.heir ? 'learning the seat' : `${ORIGIN[p.origin]}${p.from ? ` (${p.from})` : ''}`)}${p.rumoured ? ' · <span class="bad">rumours</span>' : ''}</small>` : '<small>empty: the seat does nothing</small>'}<small>${esc(st.bonus)}</small></span></div>
      ${!p && !cands.length ? `<button data-act="appoint" data-seat="${st.seat}" data-id="any" class="${chosen === 'any' ? 'on' : ''}">${chosen === 'any' ? '✓ ' : ''}Seat someone at court<small>no one waits for this seat; whoever comes is drawn as any candidate is, and you see them once seated</small></button>` : ''}
      ${p ? doing : ''}<details class="seatmore"${open ? ' open' : ''}><summary>${p ? 'Give an order, or change who sits' : 'Choose who sits'}</summary>
      ${p ? `<div class="seg tasks">${st.tasks.map((t) => `<button data-act="ctask" data-seat="${st.seat}" data-id="${t.id}" class="${task?.id === t.id ? (ordered ? 'on' : 'judged') : ''}">${TASK[t.id](c.numbers)[0]}<small>${esc(TASK[t.id](c.numbers)[1])}</small></button>`).join('')}</div>
        ${ordered ? `<button class="chip small" data-act="cjudge" data-seat="${st.seat}">Leave it to their judgement</button>` : ''}
        ${tdef?.aim ? (tdef.targets.length ? `<label class="pick"><select data-ctarget="${st.seat}"><option value="">choose where</option>${tdef.targets.map((x) => `<option value="${x.id}" ${task?.at === x.id ? 'selected' : ''}>${esc(x.name)}${x.loy !== undefined ? `, loyalty ${x.loy}` : ''}${x.eased !== undefined ? `, eased ${x.eased}%` : ''}</option>`).join('')}</select></label>` : '<p class="hint">Nowhere to aim this task.</p>') : ''}` : ''}
      ${cands.length || (c.heir && !c.heir.seated) ? `<details><summary>${cands.length} waiting for this seat${c.heir && !c.heir.seated ? ', or your heir' : ''}</summary><div class="acts">
        ${cands.map((x) => `<button data-act="appoint" data-seat="${st.seat}" data-id="${x.id}" class="${chosen === x.id ? 'on' : ''}"><span class="person">${face(x, st.seat)}<span>${chosen === x.id ? '✓ ' : ''}${esc(x.name || 'a candidate')}<small>skill ${x.skill} · loyalty ${x.loy} · ${esc(ORIGIN[x.origin])}${x.from ? ` (${esc(x.from)})` : ''}, ${x.age}</small></span></span></button>`).join('')}
        ${c.heir && !c.heir.seated ? `<button data-act="appoint" data-seat="${st.seat}" data-id="heir" class="${chosen === 'heir' ? 'on' : ''}">${chosen === 'heir' ? '✓ ' : ''}Seat your heir, ${esc(c.heir.name || '')}<small>learns ${c.numbers.learn} a year in this seat's skill, carried into the reign</small></button>` : ''}
      </div></details>` : ''}
      ${p && !p.heir ? `<button class="chip small" data-act="appoint" data-seat="${st.seat}" data-id="" ${chosen === null ? 'class="on"' : ''}>${chosen === null ? '✓ ' : ''}Dismiss</button>` : ''}
      </details>
    </div>`;
  };
  return `<section class="box council"><h3>The council</h3><details class="why"><summary class="hint">How the council works</summary><p class="hint">Each seat gives its bonus and works every half-year on its own judgement. An order you give stands until its goal is met; then they go back to judgement and the report says so. A councillor whose loyalty falls under ${c.treachery} may betray you; rumours come first.</p></details>${c.seats.map(seatCard).join('')}</section>`;
}
function targetName(st, t) {
  const tdef = st.tasks.find((x) => x.id === t.id);
  return tdef?.targets?.find((x) => x.id === t.at)?.name || name(t.at) || placeName(t.at);
}

/** Who sits for a card (FRAME-phase3 F): the other house's ruler, or, when a reign begins, your
 *  own new ruler as the family page draws them. A rival's ruler is named once a person born in play
 *  takes the throne, or from the start where the family is checked (FRAME-story §8); until then
 *  the caption names the house. */
function sitterOf(c) {
  const d = V.dynasty, mine = (c.kind === 'crown' || c.kind === 'reign') && d?.ruler;
  if (!c.who && !mine) return '';
  const p = c.who ? { name: c.who.ruler.name, sex: c.who.ruler.sex, age: c.who.ruler.age, culture: c.who.culture, faith: c.who.faith, colour: colourOf(c.who.id), seed: `${c.who.id}|${c.who.ruler.from}|${c.who.ruler.name}` }
    : { name: d.ruler.name, sex: d.ruler.sex, age: d.ruler.age, culture: d.culture, faith: d.faith, colour: colourOf(state.player), genes: d.ruler.genes || null, seed: `${d.house}|${d.ruler.name}|${d.ruler.sex}` };
  const id = c.who ? c.who.id : state.player, faith = c.who ? c.who.faith : d.faith;
  const pope = c.who?.id === 'papacy';
  const caption = p.name ? `${esc(p.name)}${c.who ? (pope ? ', the pope' : ` of ${esc(name(id))}`) : ''}, ${p.age}` : pope ? `the pope, ${p.age}` : `ruler of ${esc(name(id))}, ${p.age}`;
  return `<div class="sitter">${pixelFace({ ...p, rank: c.who?.id === 'papacy' ? 'pope' : 'ruler' }, 1)}<small>${arms(id, faith, 16)}${caption}</small></div>`;
}

/** The person a thread carries (FRAME-story layer 2), named where they first come and again
 *  when they come back, with the year it began. */
const PERSON = {
  heresy: (m) => `The preacher is ${m.facts.person}.`,
  refugee: (m) => `He gives his name as ${m.facts.person}.`,
  bastard: (m) => `He gives his name as ${m.facts.person}.`,
  sect: (m) => `${m.facts.person}'s teaching, let be in ${m.sinceYear}.`,
  claimant: (m) => `${m.facts.person}, at your court since ${m.sinceYear}.`,
  pretender: (m) => `${m.facts.person}, whose blood you denied in ${m.sinceYear}.`,
  admiral: (m) => `${m.facts.person}, your ${m.facts.seat}.`,
  restore: (m) => `${m.facts.person}, whose claim you backed in ${m.sinceYear}. You hold ${m.facts.won.length === 1 ? m.landName : `${m.facts.won.length} provinces of his realm`}.`,
  landask: (m) => `${m.facts.person}, bought off in ${m.sinceYear}.`,
  inheritance: (m) => `Left open: ${m.facts.open.map((k) => ({ bankers: 'a loan unpaid', war: 'a war', thread: `${m.facts.person}, waiting`, claim: `a claim on ${m.claimName || 'a neighbour'}` })[k]).join('; ')}.`,
  bishop: (m) => `${m.facts.person}'s followers, let be since ${m.sinceYear}.`,
  lastheir: (m) => `Your heir is ${m.facts.person}.`,
};
const personLine = (m) => (PERSON[m.kind] && (m.facts.since == null || m.sinceYear != null) ? PERSON[m.kind](m) : '');

/** The matters at court: each with its line, its facts and its answers, priced. */
function mattersBox(v) {
  if (!v.matters?.length) return '<section class="box"><h3>Matters at court</h3><p class="empty">No one waits on you.</p></section>';
  // A price in gold grows with the realm's land and trade before upkeep (matters.js priceIncome),
  // not with the net the top bar shows; a realm deep in upkeep finds answers dearer than its net.
  const gross = v.realm?.purse?.lines.find((l) => l.what === 'land and trade')?.gold;
  const why = gross ? `<details class="why"><summary class="hint">How gold is asked</summary><p class="hint">A gold price is sized by your land and trade, ${Math.round(gross)} a half-year before any upkeep, not by the ${v.realm.purse.net >= 0 ? '+' : '−'}${Math.abs(v.realm.purse.net)} left after it that the top bar shows. A realm paying for a large army finds the same answer dearer than its net suggests.</p></details>` : '';
  return `<section class="box matters"><h3>Matters at court</h3>${why}${v.matters.map((m) => {
    const chosen = plan.answers?.[m.key];
    const facts = m.kind === 'unrest' || m.kind === 'vassal' ? `Loyalty ${m.facts.loy}.` : m.kind === 'threat' ? `Their strength ${men(m.facts.theirs)} men; yours ${men(m.facts.ours)}.`
      : m.kind === 'offer' ? `Their strength ${men(m.facts.theirs)} men; yours ${men(m.facts.ours)}.` : m.kind === 'call' ? `Zeal ${m.facts.zeal}; a holy war is called at ${m.facts.needs}${m.facts.rest ? `, and not before ${m.facts.rest}: the faith rests twenty years between its holy wars` : ''}.`
      : m.kind === 'rumours' ? `${m.facts.name || 'They'}: loyalty ${m.facts.loy}. Trusted now, they may betray you.`
      : m.kind === 'captive' ? `${m.facts.who === 'ruler' ? `Their ruler${m.facts.name ? `, ${m.facts.name},` : ''}` : 'A son of their ruler'} is in your hands. A ransom would be ${m.facts.price} gold${m.landName ? `, or you may ask ${m.landName}` : ''}.`
      : m.kind === 'ransom' ? `${m.facts.name || (m.facts.who === 'ruler' ? 'Your ruler' : 'Your son')}: ${m.facts.years ? `held ${m.facts.years} ${m.facts.years === 1 ? 'year' : 'years'}` : 'taken this year'}. ${m.facts.price ? `They ask ${m.facts.price} gold.` : m.landName ? `They ask for ${m.landName}.` : 'They have named no price.'}`
      : m.kind === 'owed' ? `${m.facts.left} ${m.facts.left === 1 ? 'instalment' : 'instalments'} of ${m.facts.per} gold remain, ${m.facts.rest} in all; the treasury could not meet the last.`
      : m.kind === 'inheritance' ? PERSON.inheritance(m)
      : m.facts?.person ? personLine(m)
      : m.kind === 'company' ? `${Math.round(m.facts.men * 1000).toLocaleString('en')} men living off the land, and moving on to the richest land next to it. Your men at hand: ${Math.round(m.facts.mine * 1000).toLocaleString('en')}; the odds of beating them ${m.facts.odds}%.${m.facts.to ? ` Paid, they march on into ${placeName(m.facts.to)}.` : ''}`
      : m.kind === 'obey' ? `Each Latin court chooses its pope. Those who choose alike draw closer, the others apart, and a crusade is called only among those of one obedience.`
      : m.kind === 'council' ? `You have sent ${m.facts.sent} gold of envoys; the most any court has sent is ${m.facts.most}.`
      : m.kind === 'debt' ? `Gold ${m.facts.gold}; the year runs ${m.facts.net} a half-year.` : m.kind === 'raid' ? `The plunder: about ${m.facts.loot} gold.` : m.kind === 'order' ? (m.facts.men > 0 ? `${men(m.facts.men)} knights in the order.` : 'The order has yet to raise its knights; patrons now are its founders.') : '';
    const when = m.dueNow ? '<p class="hint due">Due this turn: unanswered, the marked answer is taken.</p>' : `<p class="hint">It can wait until ${m.dueWhen.season} ${m.dueWhen.year}.</p>`;
    return `<div class="matter">${sitterOf(m)}<h4>${esc(titleOf(m))}</h4>${lineOf(m) ? `<p class="line">${esc(lineOf(m))}</p>` : ''}${facts ? `<p class="hint">${esc(facts)}</p>` : ''}${m.moment && PAST[m.kind] ? `<details class="why"><summary class="hint">In history</summary><p class="hint">${esc(PAST[m.kind])}</p></details>` : ''}${when}
      <div class="acts">${m.answers.map((a) => {
        const on = chosen === a.id, dflt = !chosen && a.id === m.last && m.dueNow;
        return a.ok ? `<button data-act="answer" data-key="${esc(m.key)}" data-id="${a.id}" class="${on ? 'on' : ''}">${on ? '✓ ' : ''}${esc(MATTER[m.kind].answers[a.id])}<small>${esc(effects(a))}${dflt ? ' (taken if you give no answer)' : ''}</small></button>`
          : `<button disabled>${esc(MATTER[m.kind].answers[a.id])}<small>${esc(a.why)}</small></button>`;
      }).join('')}</div></div>`;
  }).join('')}</section>`;
}

// ---------------------------------------------------------------------------------------
// The map, and the card a tap opens.
/** The tutorial's card for this winter, if the game is guided and it has not been put away. */
function guideCard(v) {
  if (!state.tutorial || v.season !== 'winter' || guideOff()) return '';   // one card a year
  const g = GUIDE[Math.floor(v.t / 2)];
  if (!g || guideSeen === v.t) return '';
  return `<div class="guide"><b>${esc(g.title)}</b><p>${esc(g.text)}</p><div class="guideacts">${g.tab !== tab || (g.page && sub[g.tab] !== g.page) ? `<button class="chip small" data-tab="${g.tab}"${g.page ? ` data-page="${g.page}"` : ''}>Show me</button>` : ''}<button class="chip small" data-act="guide-ok">Got it</button><button class="chip small" data-act="guide-off">No more guidance</button></div></div>`;
}
let guideSeen = -1;
const guideOff = () => { try { return localStorage.getItem('middlesea.guideOff') === '1'; } catch { return false; } };
function mapTab(v, n) {
  // One button names the lens in use and opens the rest: as chips they took two rows over the map
  // (nine in 1347; 2026-12-24). The Plague lens is the Pestilence's (1347); an era without the plague has none.
  const modes = [['held', 'Realms', 'who holds what'], ['bound', 'Bound', 'vassals and lieges'], ['sway', 'Influence', 'who sways whom'], ['reach', 'Reach', 'war and envoys'], ['war', 'War', 'friend and enemy'], ['trade', 'Trade', 'routes and hubs'], ['faith', 'Faith', 'who prays how'], ['zeal', 'Zeal', 'the next holy war'], ...(v.plague ? [['plague', 'Plague', 'where it is now']] : [])];
  if (mode === 'plague' && !v.plague) mode = 'held';
  return `<div class="mapwrap"><canvas id="map" aria-label="map of Europe and the Middle East"></canvas>
      <div class="modes"><button class="chip lens ${mode === 'held' ? '' : 'on'}" data-act="lens" aria-expanded="${lensOpen}" aria-label="what the map shows: ${modes.find(([id]) => id === mode)[1]}">${modes.find(([id]) => id === mode)[1]} <span aria-hidden="true">${lensOpen ? '▴' : '▾'}</span></button>
        ${lensOpen ? `<div class="lenses">${modes.map(([id, l, what]) => `<button class="${mode === id ? 'on' : ''}" data-mode="${id}" aria-pressed="${mode === id}">${l}<small>${what}</small></button>`).join('')}</div>` : ''}</div>
      <div class="zoom"><button class="chip" data-zoom="in" aria-label="zoom in">+</button><button class="chip" data-zoom="out" aria-label="zoom out">−</button><button class="chip" data-zoom="home" aria-label="your capital">⌂</button></div>
      ${legend(v)}
    </div>
    ${armySel && v.armies?.some((a) => a.id === armySel) ? armyCard(v, armySel) : sel ? provinceCard(v, sel) : `<div class="dock">${guideCard(v)}${unanswered(v) ? `<button class="matters-call" data-tab="court" data-page="matters">${unanswered(v)} ${unanswered(v) === 1 ? 'matter waits' : 'matters wait'} at court <small>${v.matters.filter((m) => !plan.answers?.[m.key]).map((m) => esc(titleOf(m))).join(' · ')}</small></button>` : ''}${guideCard(v) ? '' : `<p class="hint">Tap a province to act there.${n ? ` ${n} planned this turn.` : ''}${v.season === 'winter' ? ' Winter: sieges go slower, and an army that marches loses men.' : ''}</p>`}${endButton(v)}</div>`}`;
}
function legend(v) {
  const L = {
    held: [[colourOf(state.player), 'yours'], [mix(colourOf(state.player), '#f6f0e2', 0.4), 'bound to you'], ['repeating-linear-gradient(135deg,#ece6d8 0 3px,#cfc6b2 3px 4px)', 'unclaimed']],
    war: [[colourOf(state.player), 'yours'], [mix(colourOf(state.player), '#f6f0e2', 0.45), 'your side'], [enemy(), 'the enemy']],
    reach: [[colourOf(state.player), 'yours'], [mix('#e6dcc4', '#8c5a2b', 0.55), `war and envoys reach (${v.lens?.reach?.warHops} days' road)`], [mix('#e6dcc4', '#5e7299', 0.4), `envoys reach (${v.lens?.reach?.envoyHops} days' road, from posts too)`], ['#e3dac5', 'beyond reach']],
    trade: [[colourOf(state.player), 'yours'], ['#c9a13a', 'your influence'], ['#b8902f', 'a route you share'], ['#5e7299', 'a route'], ['#8c1c1c', 'cut']],
    faith: Object.entries(FAITH_TINT).map(([f, c]) => [c, FAITHS[f]]),
    bound: [[colourOf(state.player), 'yours'], [mix(colourOf(state.player), '#f6f0e2', 0.45), 'bound to you, loyal'], [WAVER, 'bound to you, wavering'], ['linear-gradient(90deg,#d9c79a 50%,#b9c1cf 50%)', "bound to another, in its liege's shade"], [fade('#8a7f70', 0.62), 'tied to you by marriage'], ['#e3dac5', 'free']],
    sway: [[colourOf(state.player), 'your influence'], ['linear-gradient(90deg,#d9c79a 50%,#b9c1cf 50%)', "another's, in its colour"], ['#e3dac5', 'none from outside'], ['#e3dac5;border:1.5px dashed #8c1c1c;border-radius:50%', 'contested']],
    plague: [['#5b3a2e', v.plague?.wave ? `stricken: wave ${v.plague.wave.n}, from ${v.plague.wave.from} in ${v.plague.wave.since}` : 'stricken'], ['#b59a86', 'scarred: dues and levy cut'], ['#e3dac5', 'clean']],
    zeal: [...Object.entries(v.zeal || {}).map(([f, z]) => [FAITH_TINT[f], `${FAITHS[f]} zeal ${Math.round(z)}${v.zealRest?.[f] ? `, no call before ${v.zealRest[f]}` : z >= v.lens.call ? ', a call may come' : ''}`]), ['#e3dac5', 'other faiths']],
  }[mode];
  return `<div class="legend">${L.map(([c, t], i) => `<span><i style="background:${toneAll(c, i === 0 && c === colourOf(state.player))}"></i>${esc(t)}</span>`).join('')}</div>`;
}
const TINTS = ['#c9b48f', '#b9a37c', '#a9b08a', '#c4a48a', '#b4a99a', '#9fae9c', '#c8b79b', '#aaa088', '#bfae8e', '#a7a38f', '#c2aa95', '#b0b495'];
const colourOfId = (id) => HOUSE_COLOURS[id] || '#8a7f70';
/** A realm's house colour (src/data/colours.js). A realm born in play (a revolt, a release, a
 *  new lordship) is drawn in a shade of the house whose land it began in. */
function colourOf(id) {
  if (HOUSE_COLOURS[id]) return HOUSE_COLOURS[id];
  const r = state.realms[id];
  const from = r && state.stats.startOwner[r.capital];
  const base = HOUSE_COLOURS[from] || TINTS[hash(String(id)) % TINTS.length];
  return mix(base, hash(String(id)) % 2 ? '#f6f0e2' : '#2a2420', 0.3);
}
/** A house's arms beside its name: its own map colour for a field (src/ui/arms.js). */
let armsUid = 0;
const arms = (id, faith, size = 18) => (id ? armsSvg(armsOf(id, colourOf(id), faith), { size, uid: 'u' + armsUid++ }) : '');
/** The arms as an image for the map's capitals, made once per house and colour. */
const ARMS_IMG = new Map();
function armsImage(id, faith) {
  const key = id + colourOf(id);
  if (!ARMS_IMG.has(key)) {
    const img = new Image();
    img.onload = () => { if (mapView && tab === 'map') mapView.draw(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(armsSvg(armsOf(id, colourOf(id), faith), { size: 40, uid: 'm' }).replaceAll('currentColor', '#2a2118'));
    ARMS_IMG.set(key, img);
  }
  return ARMS_IMG.get(key);
}
const WAVER = '#c98a6a';
/** The enemy on the war map: the strongest shade either way, dark on the day page, pale by night. */
const enemy = () => (isDark() ? '#d9a092' : '#4a3434');
const ZEAL_OF = { latin: 'latin', sunni: 'sunni' };
const FAITH_TINT = { latin: '#8fa3c4', orthodox: '#a7849a', sunni: '#8fb39a', shia: '#7fb0ad', pagan: '#c2aa7f' };
const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const hex = (rgb) => '#' + rgb.map((u) => Math.round(u).toString(16).padStart(2, '0')).join('');
/** A soft, faded shade: part of the way to the ground, and a little greyed. By day the ground is
 *  the parchment. By night it is the dark ground, and the shade goes less far, so a house keeps
 *  its own colour: folding the day's pale shades down (theme.js tone) left every realm the same
 *  brown (the author, 2026-12-10: "Dark mode is too dark, I can't see the real colors well"). */
// The greys and grounds come from the page's tokens, so each era's page fades its realms toward its own ground.
const cssv = (n, d) => (globalThis.document ? getComputedStyle(document.documentElement).getPropertyValue(n).trim() : '') || d;
const fade = (c, t) => (isDark() ? mix(mix(c, cssv('--fade-grey', '#8f8676'), 0.15), cssv('--fade-to', '#3b362e'), 0.5 * t)
  : mix(mix(c, cssv('--fade-grey', '#b5ab98'), 0.25), cssv('--fade-to', '#efe8d8'), t));
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return hex(x.map((u, i) => u + (y[i] - u) * t)); };

function paintMap(v) {
  const c = document.getElementById('map');
  if (!mapView || mapView.canvas !== c) {
    const old = mapView;
    // A tap with an army in command marches it there (its own province: hold); else it opens
    // the province.
    mapView = new MapView(c, (pid) => {
      if (lensOpen) { lensOpen = false; render(); return; }   // a tap beside the open list only closes it
      if (armySel && pid) { const a = V.armies.find((x) => x.id === armySel); if (a && !a.contingent) (plan.armies ||= {})[armySel] = pid === a.at ? 'hold' : { to: pid }; }
      else sel = pid;
      render();
    });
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
  const lens = v.lens?.sway || {};
  const envR = new Set(v.lens?.reach?.envoy || []), warR = new Set(v.lens?.reach?.war || []);
  const plagueNow = new Set(v.plague?.stricken || []), plagueScar = new Set(v.plague?.scarred || []);
  // A realm's bloc is its topmost liege; the bound mode shows the realms you are tied to by marriage.
  const top = (id) => { for (let k = 0; k < 8 && state.realms[id]?.over && state.realms[state.realms[id].over]?.alive; k++) id = state.realms[id].over; return id; };
  const ties = new Set(Object.entries(state.realms[me]?.ties || {}).filter(([, u]) => u > 0).map(([id]) => id));
  for (const p of Object.values(state.prov)) {
    owner[p.id] = p.owner;
    const r = state.realms[p.owner];
    const base = colourOf(p.owner);
    if (mode === 'faith') fills[p.id] = FAITH_TINT[p.faith] || base;
    // Zeal: each faith's land, deeper as its pool nears a call; the rest plain.
    // Plague: where the wave is now, and where it has passed and left the land poorer.
    else if (mode === 'plague') fills[p.id] = plagueNow.has(p.id) ? '#5b3a2e' : plagueScar.has(p.id) ? '#b59a86' : '#e3dac5';
    else if (mode === 'zeal') { const f = ZEAL_OF[p.faith]; fills[p.id] = f && v.zeal?.[f] !== undefined ? mix('#ece4d2', FAITH_TINT[f], 0.2 + 0.8 * Math.min(1, v.zeal[f] / 100)) : '#e3dac5'; }
    // Influence: who sways the province from outside it (a realm's sway over its own land is
    // left out), in the leader's colour, deeper with its share; marked contested where two
    // outsiders each hold a third or more.
    else if (mode === 'sway') {
      const out = (lens[p.id] || []).filter((x) => x[0] !== p.owner), lead = out[0];
      fills[p.id] = !lead ? '#e3dac5' : mix('#e6dcc4', lead[0] === me ? mineColour : fade(colourOf(lead[0]), 0.1), Math.max(0.3, lead[1] / 100));
      if (out[1]?.[1] >= 33) marks.push({ pid: p.id, kind: 'contested' });
    }
    else if (p.owner === me) fills[p.id] = mineColour;
    // A bound realm is drawn in a pale shade of its liege's house: the realm map shows blocs.
    // Other realms are soft, faded shades of their house colour, so your own realm stands out
    // (the author: "Any other realm that isn't your own should be coloured more subtly"). A
    // bound realm takes its liege's hue, paler still; one bound to you takes yours, less faded.
    else if (mode === 'held') fills[p.id] = r?.over === me ? mix(mineColour, '#f6f0e2', 0.45)
      : r?.over && state.realms[r.over]?.alive ? fade(colourOf(r.over), 0.72) : fade(base, 0.58);
    // Reach: the houses your envoys reach, deeper where your war reaches too (world.js reachOf).
    else if (mode === 'reach') fills[p.id] = warR.has(p.owner) ? mix('#e6dcc4', '#8c5a2b', 0.55) : envR.has(p.owner) ? mix('#e6dcc4', '#5e7299', 0.4) : '#e3dac5';
    else if (mode === 'war') fills[p.id] = foes.has(p.owner) ? enemy() : ours.has(p.owner) ? mix(mineColour, '#f6f0e2', 0.45) : '#e3dac5';
    else if (mode === 'trade') fills[p.id] = sway.has(p.id) ? mix('#e6dcc4', '#c9a13a', Math.max(0.25, sway.get(p.id) / 100)) : '#e3dac5';
    // Bound: blocs. Your vassals by their loyalty (under boundDefend they will not march with
    // you); every other realm bound to another in a pale shade of its liege; free realms plain.
    else if (mode === 'bound') fills[p.id] = r?.over === me ? (r.loy < v.lens.loyal ? WAVER : mix(mineColour, '#f6f0e2', 0.45))
      : r?.over && state.realms[r.over]?.alive ? fade(colourOf(top(r.over)), 0.5) : ties.has(p.owner) ? fade(base, 0.62) : '#e3dac5';
    if (p.occ) marks.push({ pid: p.id, kind: 'occupied' });
    if (p.siege > 0) marks.push({ pid: p.id, kind: 'siege', p: p.siege });
    if (mode === 'trade' && p.hub) marks.push({ pid: p.id, kind: (state.realms[me]?.posts || []).includes(p.id) ? 'post' : 'hub' });
  }
  for (const r of Object.values(state.realms)) if (r.alive) {
    marks.push({ pid: r.capital, kind: 'capital', mine: r.id === me, arms: armsImage(r.id, r.faith) });
    const ps = Object.values(state.prov).filter((p) => p.owner === r.id).map((p) => middleOf(p.id)).filter(Boolean);
    if (ps.length >= 2 || r.id === me) {
      const cx = ps.reduce((a, t) => a + t[0], 0) / ps.length, cy = ps.reduce((a, t) => a + t[1], 0) / ps.length;
      const at = ps.reduce((b, t) => ((t[0] - cx) ** 2 + (t[1] - cy) ** 2 < (b[0] - cx) ** 2 + (b[1] - cy) ** 2 ? t : b), ps[0]);
      labels.push({ at, text: name(r.id), big: true, weight: ps.length + (r.id === me ? 100 : 0) });
    }
  }
  for (const p of Object.values(state.prov)) if (middleOf(p.id)) labels.push({ at: middleOf(p.id), text: placeName(p.id), big: false, weight: p.id === sel ? 100 : p.dev });
  if (mode === 'zeal') for (const h of v.lens?.holy || []) marks.push({ pid: h.target, kind: 'target' });
  if (mode === 'war') for (const w of v.wars || []) for (const t of w.targets) if (t.id === (w.orders.target || w.targets.find((x) => x.general)?.id)) marks.push({ pid: t.id, kind: 'target' });
  const d = decisions();
  for (const k of ['build', 'walls', 'post']) if (d[k]) marks.push({ pid: d[k], kind: 'planned' });
  for (const pid of d.release || []) marks.push({ pid, kind: 'planned' });
  for (const k of ['war', 'marry', 'vassalize', 'integrate']) if (d[k] && state.realms[d[k]]) marks.push({ pid: state.realms[d[k]].capital, kind: 'planned' });
  const routes = mode === 'trade' ? (v.trade?.routes || []).map((r) => ({ path: r.path, cut: !!r.cut, mine: r.share > 0 })) : [];
  // Armies and, for yours, the road each will take (a planned order's, else as it stands).
  const armies = (v.armies || []).map((a) => ({ pid: a.at, colour: colourOf(a.owner), mine: a.mine, foe: a.foe, selected: a.id === armySel, men: a.men }));
  // A free company: a black pennon, ringed in red where it loots your land.
  for (const c of v.companies || []) armies.push({ pid: c.at, colour: cssv('--ink'), mine: false, foe: c.mine, men: c.men, company: true });
  const roads = (v.armies || []).filter((a) => a.mine && !a.contingent).map((a) => {
    const o = plan.armies?.[a.id];
    const path = o === undefined ? a.road : o === 'hold' ? [] : o === null ? a.road : march(state, a.id, o.to)?.path || [];
    return { path: [a.at, ...path], selected: a.id === armySel };
  });
  for (const k in fills) fills[k] = fills[k] === enemy() ? fills[k] : tone(fills[k], fills[k] === mineColour);
  mapView.paint({ fills, owner, marks, labels, selected: sel, mine: me, routes, armies, roads });
}

/** The army in command: where it is, where it is going, and what a march there would meet. */
const LEAN = { mine: (b) => `you are favoured, about ${b} to 1`, even: () => 'an even fight', theirs: (b) => `they are favoured, about ${b} to 1` };
function armyCard(v, id) {
  const a = v.armies.find((x) => x.id === id);
  if (a.contingent) return `<div class="card"><div class="cardhead"><h2>Your men with the ${esc(a.contingent.host)} host</h2><button class="chip" data-act="army-done" aria-label="close">✕</button></div>
    <p class="facts">${men(a.men)} men at ${esc(a.atName)}. They left your levy for the holy war${a.contingent.on ? ` on ${esc(a.contingent.on)}` : ''} and come home when it ends.</p>
    <p class="hint">${a.contingent.joined ? 'They march with the host, under its leader.' : a.contingent.hostAt ? `They march to join the host at ${esc(a.contingent.hostAt)}.` : 'The host has no army in the field: they march on the goal.'} They take no orders from you.</p>
    ${endButton(v)}</div>`;
  const o = plan.armies?.[id];
  const to = o === undefined ? (a.order === 'march' ? a.dest : null) : o?.to || null;
  const pv = to ? march(state, id, to) : null, sg = pv?.siege;
  const holds = o === 'hold' || (o === undefined && a.order === 'hold' && !a.walls?.ordered), goesIn = o === 'inside' || (o === undefined && !!a.walls?.ordered && !to);
  const now = goesIn ? (a.inside ? `Inside the walls of ${esc(a.atName)}.` : `Going inside the walls of ${esc(a.atName)}.`) : holds ? `${a.inside ? 'Coming out to fight before' : 'Holding at'} ${esc(a.atName)}.` : o === null || (o === undefined && a.order === 'judgement') ? `On its general's judgement: ${a.inside ? `inside the walls of ${esc(a.atName)}` : a.dest === a.at ? `staying at ${esc(a.atName)}` : `marching on ${esc(a.destName)}`}.` : `Marching on ${esc(placeName(to))}${o?.inside ? ', to go inside the walls' : ''}.`;
  const what = pv ? [
    `${pv.turns} ${pv.turns === 1 ? 'turn' : 'turns'} away (${pv.path.length} ${pv.path.length === 1 ? 'province' : 'provinces'}, ${pv.reach} a turn)`,
    pv.enemy ? `${men(pv.enemy.men)} of the enemy stand there: ${LEAN[pv.odds.lean](pv.odds.by)}` : '',
    sg && sg.shieldedBy.length ? `it can be raided but not held while ${sg.shieldedBy.map(placeName).join(' and ')} ${sg.shieldedBy.length === 1 ? 'stands' : 'stand'}` : sg ? `${men(sg.men)} men inside${sg.men > 0 ? `, who fight as ${men(sg.as)} behind the walls` : ''}; ${siegeWords(sg)}${pv.done ? `; ${pv.done}% done` : ''}` : '',
    v.season === 'winter' && pv.path.length ? 'a winter march costs men' : '',
  ].filter(Boolean).join('; ') : '';
  const camp = !to && a.camp ? `<p class="hint">The siege of ${esc(a.atName)} is ${a.camp.done}% done: ${men(a.camp.men)} men inside fight as ${men(a.camp.as)}. ${capFirst(siegeWords(a.camp))}. Choose to starve or storm on the War page.</p>` : '';
  const w = a.walls, rest = a.joins.length ? a.joins.map((j) => `<button data-act="army-join" data-id="${esc(j.id)}">Join your ${j.rank} army<small>it stands here too</small></button>`).join('') : '';
  const L = a.leader, led = { ruler: 'the ruler', marshal: 'your marshal', son: L.name ? `your son ${esc(L.name)}` : 'your son', captain: 'a captain' }[L.who];
  return `<div class="card"><div class="cardhead"><h2>Your ${a.rank} army</h2><button class="chip" data-act="army-done" aria-label="close">✕</button></div>
    <p class="facts">${men(a.men)} men at ${esc(a.atName)}, led by ${led} (martial ${Math.round(L.mar)}). ${now}</p>
    ${what ? `<p class="hint">${esc(what)}.</p>` : ''}${camp}
    <p class="hint">Tap any province to march there.</p>
    <div class="acts"><button data-act="army-hold" class="${holds ? 'on' : ''}">${a.inside ? 'Come out and fight' : 'Hold here'}</button>
      ${w ? `<button data-act="army-inside" class="${goesIn ? 'on' : ''}">Go inside the walls<small>beside ${men(w.garrison)} of the garrison; each man fights as ${Math.round(w.behind * 100) / 100}</small></button>` : ''}
      <button data-act="army-judge" class="${o === null || (o === undefined && a.order === 'judgement') ? 'on' : ''}">Leave it to the general<small>it moves by the rule every general follows</small></button>${rest}</div>
    ${splitBox(a)}${endButton(v)}</div>`;
}
/** How long a siege takes, and the storm's odds, in words. */
const siegeWords = (g) => `starved out in ${g.turns} ${g.turns === 1 ? 'half-year' : 'half-years'}${g.men > 0 ? `; ${g.storm.now ? 'stormed now' : 'stormed once its stores run low'}: ${LEAN[g.storm.lean](g.storm.by)}` : ''}`;
/** Splitting an army (FRAME-strongholds): how many go, whether the men-at-arms go with them, and
 *  whether they stay behind to join a garrison. Done at once; it costs no turn. */
let splitPart = 50, splitGuard = false;
function splitBox(a) {
  if (a.split.why) return `<p class="hint">It cannot be split: ${esc(a.split.why)}.</p>`;
  const low = Math.min(50, Math.ceil((100 * a.split.least) / a.split.men)), part = Math.max(low, Math.min(100 - low, splitPart));
  const mine = `${men((a.split.men * part) / 100)}`;
  return `<details class="split"><summary>Split this army</summary>
    <div class="slide"><label><span>Men who leave it</span><b data-show="split">${mine}</b></label><input type="range" min="${low}" max="${100 - low}" step="1" value="${part}" data-split="${a.split.men}" aria-label="men who leave it"></div>
    <div class="acts">${a.split.guard ? `<button data-act="army-guard" class="${splitGuard ? 'on' : ''}">${splitGuard ? '✓ ' : ''}The men-at-arms go with them</button>` : ''}
      <button data-act="army-split" data-part="${part}">Make a new army<small>a captain leads it unless a son or the marshal is free</small></button>
      ${a.walls ? `<button data-act="army-leave" data-part="${part}">Leave them in the garrison<small>they go inside the walls and stay</small></button>` : ''}</div></details>`;
}
/** A town's walls and the men behind them (armies.js siegeView): how they fight, how long they hold. */
function holdBox(pv) {
  const h = pv.hold;
  if (!h || pv.occupied || !(h.full > 0)) return '';
  const as = h.as ?? h.men * h.behind, half = Math.ceil(h.lasts);
  const lines = [`${men(h.men)} men inside, who fight as ${men(as)} behind ${h.walls ? `walls of ${h.walls}` : 'no walls'}${h.keep ? ' and a keep' : ''}`,
    h.turns ? `stores for ${h.turns} more ${h.turns === 1 ? 'half-year' : 'half-years'}` : `stores for about ${half} ${half === 1 ? 'summer' : 'summers'} of siege`,
    h.guards.length ? `while it stands, nobody can hold ${h.guards.map((x) => esc(placeName(x))).join(', ')}` : '',
    h.shieldedBy.length ? `shielded: it can be raided, not held, until ${h.shieldedBy.map((x) => esc(placeName(x))).join(' and ')} ${h.shieldedBy.length === 1 ? 'falls' : 'fall'}` : ''].filter(Boolean);
  return `<p class="facts">${lines.map(capFirst).join('. ')}.</p>`;
}
function raiseBox(pv) {
  const r = pv.raise;
  return !r || (r.why && !/field/.test(r.why)) ? '' : `<div class="acts"><button data-act="army-raise" data-pid="${pv.id}" ${r.why ? 'disabled' : ''}>Raise an army here<small>${r.why ? esc(r.why) : `${men(r.men)} men still at home, under a captain`}</small></button></div>`;
}
const ACTION_FIELD = { build: 'build', walls: 'walls', post: 'post', war: 'war', marry: 'marry', vassalize: 'vassalize', integrate: 'integrate' };
function provinceCard(v, pid) {
  const pv = provinceView(state, pid);
  if (!pv) return '';
  const o = pv.owner;
  const facts = [
    o ? `${o.mine ? 'Yours' : `Held by <b>${esc(o.name)}</b>`}${o.capital ? ', its capital' : ''}${o.boundTo ? `, bound to ${esc(o.boundTo)}` : ''}${o.tied ? '; married into your house' : ''}` : 'No one holds it',
    `wealth ${pv.wealth}, walls ${pv.walls}${pv.hub ? ', a trade hub' : ''}${pv.holy ? `, holy to the ${pv.holy.map((f) => FAITHS[f]).join(' and ')}` : ''}`,
    `${FAITHS[pv.faith]}, ${esc(pv.culture.replace(/_/g, ' '))}`,
    pv.occupied ? `<span class="bad">occupied by ${esc(pv.occupied)}</span>` : '',
    pv.plague ? (pv.plague.now ? `<span class="bad">the plague is here until ${pv.plague.until}; scarred until ${pv.plague.scar} (dues −${pv.plague.tax}%, levy −${pv.plague.levy}%)</span>` : `scarred by the plague until ${pv.plague.scar} (dues −${pv.plague.tax}%, levy −${pv.plague.levy}%)`) : '',
    pv.siege > 0 ? `<span class="bad">besieged, ${r0(pv.siege * 100)}% of the way</span>` : '',
    o?.mine ? `loyalty ${pv.loyalty}; it weighs ${pv.cost} on your authority` : o ? `strength ${men(o.power)} men; ${pv.distance} ${pv.distance === 1 ? 'step' : 'steps'} from your capital` : '',
    pv.sway.length ? `trade influence: ${pv.sway.map((x) => `${esc(x.name)} ${x.share}%`).join(', ')}` : '',
  ].filter(Boolean);
  let acts = '';
  // Strike here, if it is a target of a war you lead; and whatever the turn offers here.
  const w = (v.wars || []).find((x) => x.lead && x.targets.some((t) => t.id === pid));
  const strike = w ? `<button data-act="aim" data-war="${esc(w.key)}" data-pid="${pid}" class="${(plan.campaign?.[w.key]?.target ?? w.orders.target) === pid ? 'on' : ''}">Strike here <small>against ${esc(w.foe.name)}</small></button>` : '';
  if (pv.actions.length || strike) {
    const p = planOf(state, decisions());
    acts = `<div class="acts">${strike}${pv.actions.map((a) => actionButton(a)).join('')}</div><p class="hint">Gold ${p.gold}; after this turn's plan, ${p.left}.</p>`;
  }
  const here = (v.armies || []).filter((a) => a.at === pid);
  const armiesHere = here.length ? `<p class="facts">${here.map((a) => `${a.mine ? 'Your' : `${esc(a.name)}'s`} ${a.rank} army, ${men(a.men)} men${a.inside ? ' inside the walls' : ''}${a.foe ? ' (the enemy)' : ''}`).join('. ')}.</p>
    ${here.filter((a) => a.mine).map((a) => `<button class="primary" data-act="army" data-id="${esc(a.id)}">Command your ${a.rank} army</button>`).join(' ')}` : '';
  return `<div class="card"><div class="cardhead"><h2>${esc(pv.name)}</h2><button class="chip" data-act="unsel" aria-label="close">✕</button></div>
    <p class="facts">${facts.join('. ')}.</p>${holdBox(pv)}${armiesHere}${raiseBox(pv)}${acts}${slotsBox(pv)}${endButton(v)}</div>`;
}
/** A province's building slots: what stands, what is rising, and (in your own) what could be
 *  raised, each with its price, its time and what it does. One building a turn, realm-wide. */
const fxLine = (b) => [...(b.fx || []), ...(b.realm || [])].map(fxWords).join('; ');
function slotsBox(pv) {
  const sl = pv.slots;
  if (!sl) return '';
  const used = sl.built.length + (sl.raising ? 1 : 0);
  const head = `<h4>Buildings <small>${used} of ${sl.slots} slots${sl.grow !== undefined && sl.grow !== null ? ` · grows on its own: ${sl.grow}% a half-year` : ''}</small></h4>`;
  const built = sl.built.map((b) => `<li><span><b>${BLD[b.id]}</b><small>${esc(fxLine(b))}</small></span></li>`).join('')
    + (sl.raising ? `<li><span><b>${BLD[sl.raising.id]}</b><small>rising; stands by ${sl.raising.season} ${sl.raising.year}</small></span></li>` : '');
  const list = built ? `<ul class="regs">${built}</ul>` : '<p class="empty">No buildings yet.</p>';
  if (!sl.options) return `<div class="slots">${head}${list}</div>`;
  const open = sl.options.filter((o) => o.ok), shut = sl.options.filter((o) => !o.ok && o.why && !/slots are full|already rising|occupied/.test(o.why));
  const cur = plan.raise;
  const btn = (o) => `<button data-act="raise" data-at="${pv.id}" data-id="${o.id}" class="${cur?.at === pv.id && cur.id === o.id ? 'on' : ''}" ${o.ok ? '' : 'disabled'}>${cur?.at === pv.id && cur.id === o.id ? '✓ ' : ''}${BLD[o.id]} <b>${icon('gold')}${o.cost}</b><small>${esc(fxLine(o))} · ${o.turns} ${o.turns === 1 ? 'turn' : 'turns'}${o.ok ? '' : ` · ${esc(o.why)}`}</small></button>`;
  const full = sl.options.find((o) => /slots are full|already rising|occupied/.test(o.why || ''));
  return `<div class="slots">${head}${list}${full && !open.length ? `<p class="hint">${esc(full.why[0].toUpperCase() + full.why.slice(1))}.</p>` : `<details class="raise" ${cur?.at === pv.id ? 'open' : ''}><summary>Raise a building${cur && cur.at !== pv.id ? ` <small>replaces the one planned at ${esc(placeName(cur.at))}</small>` : ''}</summary><div class="acts">${open.map(btn).join('')}${shut.map(btn).join('')}</div></details>`}</div>`;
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
const LABEL = { lane: 'Ships or caravans on', raise: 'Raise', recruit: 'Recruit', refill: 'Refill', venture: 'Venture on', charter: 'Charter at', build: 'Build', walls: 'Walls', piety: 'Gifts and piety', post: 'Trading post', patron: 'Patron', war: 'War on', marry: 'Marriage with', vassalize: 'Vassalage offered to', integrate: 'Fold in', release: 'Release', peace: 'Peace with' };
// Pages within a tab (the author, 2026-12-05: "I feel some of our pages are too full, you have to
// scroll way down to find what you need, like trade posts for an example"). At 390 px in 1150 the
// court ran to 4.8 screens and trade to 4.6, the posts at screen 3.5. Each is now a few pages.
const sub = { court: 'matters', trade: 'routes' };
const subNav = (id, list) => `<div class="seg ledger-pages${list.length > 4 ? ' five' : ''}">${list.map(([k, n]) => `<button data-act="sub" data-tab-id="${id}" data-id="${k}" class="${sub[id] === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
/** One tap to refill every regiment short of men (the author, 2026-12-10: "A refill whole army
 *  button would be nice"). It plans the same refills the single buttons do; the engine pays them in
 *  the order listed and refuses what the treasury cannot cover, and the plan says which. */
function refillAll(a, ref, dis) {
  const hurt = a.regiments.filter((m) => m.refill && !dis.includes(m.id));
  if (hurt.length < 2) return '';
  const all = hurt.every((m) => ref.includes(m.id)), cost = hurt.reduce((t, m) => t + m.refill, 0);
  const spare = planOf(state, { ...decisions(), refill: undefined }).left;
  return `<div class="acts"><button data-act="refill-all" class="${all ? 'on' : ''}">${all ? '✓ ' : ''}Refill the whole army <b>${icon('gold')}${cost}</b><small>${hurt.length} regiments short of men${cost > spare ? `; ${spare} to spare after your other plans, so the treasury pays them in order until it runs out` : ''}</small></button></div>`;
}
/** Who waits for the empty seats, said once for the seats no one waits for. */
function seatWait(seats) {
  const t = (x) => seatTitle(x.seat).toLowerCase(), none = seats.filter((x) => !x.waiting);
  const out = seats.filter((x) => x.waiting).map((x) => `${x.waiting} ${x.waiting === 1 ? 'waits' : 'wait'} for the ${t(x)}'s`);
  if (none.length) out.push(`no one waits for ${none.length === seats.length ? (none.length === 1 ? 'it' : 'them') : none.map((x) => `the ${t(x)}'s`).join(' and ')}, but you can seat someone at court`);
  return out.join('; ');
}
/** The house's notices at the top of the court (views.js notices): the ruler's age, a child
 *  heir, a succession that would break the realm, children with no tutor. */
function houseNotices(v) {
  const N = v.notices || [];
  if (!N.length) return '';
  const nm = (x, d) => esc(x.name || d);
  const line = (n) => n.kind === 'old' ? (n.ill ? `${nm(n, 'The ruler')} is ill and may not live the year.` : `${nm(n, 'The ruler')} is ${n.age}: about ${n.dies} in 100 to die within the year.`)
    : n.kind === 'held' ? `${nm(n, n.ruler ? 'The ruler' : 'A son')} is held prisoner by ${esc(n.by)}, since ${n.since}${n.ruler ? `: authority −${n.fall} a half-year until he is free` : ''}${n.price ? `. They ask ${n.price} gold` : n.ask ? `. They ask for ${esc(n.ask)}` : ''}.${n.ruler ? (n.crownNow ? ' The heir may now be crowned in his place.' : ` From ${n.crownFrom} the heir may be crowned in his place.`) : ''}`
    : n.kind === 'no heir' ? 'There is no heir and no kinsman: if the ruler dies, the house ends.'
    : n.kind === 'child heir' ? `The heir, ${nm(n, 'a child')}, is ${n.age}: ${n.years} ${n.years === 1 ? 'year' : 'years'} from ruling alone.${n.regent ? ' A regent would rule for them.' : ' No kinsman could stand regent.'}`
    : n.kind === 'crown' ? `A succession now would start at ${n.auth} authority and lose about ${n.lost} ${n.lost === 1 ? 'province' : 'provinces'}.`
    : n.kind === 'tutor' ? `No tutor yet: ${n.kids.map((k) => `${nm(k, 'a child')}, ${k.age}`).join('; ')}.`
    : n.kind === 'seat' ? `${capFirst(n.seats.map((x) => `the ${seatTitle(x.seat).toLowerCase()}'s`).join(' and '))} ${n.seats.length === 1 ? 'seat is' : 'seats are'} empty and ${n.seats.length === 1 ? 'does' : 'do'} nothing: ${seatWait(n.seats)}.` : '';
  const seat = N.some((n) => n.kind === 'seat'), house = N.some((n) => n.kind !== 'seat');
  return `<section class="box notices"><h3>Your house</h3><ul>${N.map((n) => `<li class="${n.kind === 'crown' || n.kind === 'no heir' || n.kind === 'held' || n.ill ? 'bad' : ''}">${line(n)}</li>`).join('')}</ul>
    ${house ? '<button class="chip small" data-tab="family">The family</button>' : ''}${seat ? ' <button class="chip small" data-tab="court" data-page="council">The council</button>' : ''}</section>`;
}
function courtTab(v, p) {
  const r = v.realm;
  if (!r) return '<h2>Your house holds nothing now.</h2>';
  const o = v.options;
  if (!plan.tax) plan.tax = state.realms[state.player].tax || 'normal';
  const d = decisions();
  const lines = [];
  for (const it of p.items) lines.push(`<li class="${it.ok ? '' : 'bad'}"><span>${LABEL[it.kind]}${it.id ? ` ${esc(it.kind === 'patron' ? ORDERS[it.id] : it.kind === 'venture' || it.kind === 'lane' ? (V.trade.routes.find((r) => r.id === it.id)?.name || it.id) : it.kind === 'recruit' ? (V.army.types.find((t) => t.id === it.id)?.name || it.id) : it.kind === 'refill' ? (V.army.regiments.find((m) => m.id === it.id)?.name || 'a regiment') : it.kind === 'raise' ? `a ${BLD[plan.raise?.id]?.toLowerCase() || 'building'} at ${placeName(it.id)}` : placeName(it.id))}` : ''}: ${it.cost} gold${it.ok ? '' : ` <small>will not happen: ${esc(it.why)}</small>`}</span><button class="chip" data-act="unplan" data-kind="${it.kind}" aria-label="remove">✕</button></li>`);
  if (d.deal?.items?.length) lines.push(`<li><span>A deal offered to ${esc(name(d.deal.with))}: ${esc(d.deal.items.map((it) => dealWords({ ...it, ...dealItemLabel(it) }, name(d.deal.with))).join('; '))}</span><button class="chip" data-act="unplan" data-kind="deal" aria-label="remove">✕</button></li>`);
  if (d.pact?.with) lines.push(`<li><span>${d.pact.kind === 'alliance' ? 'An alliance offered to' : 'A pact of peace offered to'} ${esc(name(d.pact.with))}</span><button class="chip" data-act="unplan" data-kind="pact" aria-label="remove">✕</button></li>`);
  for (const k of ['marry', 'vassalize', 'integrate', 'war']) if (d[k]) lines.push(`<li class="${k === 'war' && p.war && !p.war.ok ? 'bad' : ''}"><span>${LABEL[k]} ${esc(name(d[k]))}${k === 'war' && p.war && !p.war.ok ? ` <small>will not happen: ${esc(p.war.why)}</small>` : ''}</span><button class="chip" data-act="unplan" data-kind="${k}" aria-label="remove">✕</button></li>`);
  if (d.law) lines.push(`<li><span>Change the law to ${esc(LAW[d.law].name.toLowerCase())}: authority −${V.dynasty.law.cost.auth}</span><button class="chip" data-act="unplan" data-kind="law" aria-label="remove">✕</button></li>`);
  if (Number.isInteger(d.name)) { const k = V.dynasty.children.find((c) => c.i === d.name); lines.push(`<li><span>Name ${esc(k?.name || 'a son')} heir: authority −${V.dynasty.law.cost.nameAuth}</span><button class="chip" data-act="unplan" data-kind="name" aria-label="remove">✕</button></li>`); }
  for (const a of d.family || []) { const k = V.dynasty.children.find((c) => c.i === a.i); lines.push(`<li><span>${esc(k?.name || 'A child')}: ${a.act === 'church' ? 'to the church' : a.act === 'tutor' ? `a tutor in ${{ mar: 'martial', stw: 'stewardship', dip: 'diplomacy' }[a.to]}` : a.act === 'army' ? 'to lead the second army' : a.act === 'land' ? `to hold ${esc(placeName(a.to))}` : `a match with ${esc(name(a.to))}`}</span><button class="chip" data-act="unplan" data-kind="family" data-id="${a.i}" aria-label="remove">✕</button></li>`); }
  for (const pid of d.release || []) lines.push(`<li><span>Release ${esc(placeName(pid))}</span><button class="chip" data-act="unplan" data-kind="release" data-id="${pid}" aria-label="remove">✕</button></li>`);
  if (d.peace) lines.push(`<li><span>${LABEL.peace} ${esc(v.wars.find((w) => w.key === d.peace)?.foe.name || '')}</span><button class="chip" data-act="unplan" data-kind="peace" aria-label="remove">✕</button></li>`);
  const st = { ...v.standing, ...standing };
  const un = unanswered(v);
  const nav = subNav('court', [['matters', `Matters${un ? ` (${un})` : ''}`], ['council', 'Council'], ['learning', 'Learning'], ['trade', 'Trade'], ['treasury', `Plan and taxes${lines.length ? ` (${lines.length})` : ''}`]]);
  const page = sub.court;
  return `<h2>The court, ${v.season} ${v.year}</h2>${nav}${guideCard(v)}
    ${page === 'matters' ? `${houseNotices(v)}${v.liege ? `<section class="box"><h3>Your liege: ${esc(v.liege.name)}</h3>
      <p>Favour ${v.liege.favour}. A fifth of your income goes to him as tribute. His strength ${men(v.liege.power)} men, yours ${men(v.liege.mine)}; ${v.liege.grip >= 0 ? 'his grip on his realm holds' : '<b>his grip on his realm is failing</b>'}.</p>
      <button data-act="rebel" class="${plan.rebel ? 'on' : ''}" ${v.liege.rise ? 'disabled' : ''}>${plan.rebel ? '✓ ' : ''}Rise against him<small>${v.liege.rise ? esc(v.liege.rise) : 'the bond is broken and war declared; his friends may stand with him'}</small></button></section>` : ''}
    ${mattersBox(v)}` : ''}
    ${page === 'council' ? councilBox(v) : ''}
    ${page === 'learning' ? learningBox(v) : ''}
    ${page === 'trade' ? tradeTab(v, true) : ''}
    ${page === 'treasury' ? `<section class="box"><h3>This turn's plan</h3>
      ${lines.length ? `<ul class="plan">${lines.join('')}</ul>` : '<p class="empty">Nothing planned yet. Tap a province on the map to build, raise walls, open a trading post, marry, or make war.</p>'}
      <p>Gold ${p.gold} now${p.fromMatters ? `, ${p.fromMatters > 0 ? '+' : ''}${p.fromMatters} from your answers at court` : ''}; <b>${p.left}</b> left after the plan.</p>
    </section>
    ${(() => { const mg = p.mercs?.gold || 0, net = r.purse.net - mg; return `<section class="box"><h3>This half-year: ${net >= 0 ? '+' : '−'}${Math.abs(net)} gold</h3>
      <ul class="kv">${r.purse.lines.map((l) => `<li><span>${esc(l.what[0].toUpperCase() + l.what.slice(1))}</span><b>${l.gold > 0 ? '+' : l.gold < 0 ? '−' : ''}${Math.abs(l.gold)}</b></li>`).join('')}
        ${p.mercs?.war ? `<li class="${mg ? 'bad' : ''}"><span>Mercenaries while at war: ${mg ? `${men(p.mercs.men)} men` : 'none this half-year'} <small>your standing order keeps ${p.mercs.keep} gold back, a third of what the plan leaves or at least its reserve <button class="chip small" data-tab="war">Change</button></small></span><b>${mg ? `−${mg}` : '0'}</b></li>` : ''}</ul>`; })()}
      <p class="hint">What comes in and goes out besides the plan, as the realm stands now. It changes as the army fills, land changes hands, routes are cut and matters are answered.${p.mercs && !p.mercs.war ? ` If war comes, your standing order hires mercenaries with all but a third of the treasury, at once and every half-year it lasts (War tab).` : ''}</p>
      <p class="hint">Gold is paid in this order: piety, building, walls, then the trading post and patronage. What cannot be paid is not done, and the report says so.</p>
    </section>
    <section class="box"><h3>Taxes</h3>
      ${seg('tax', o.tax, plan.tax, (x) => `${x.id}<small>income ×${x.income}; authority ${x.auth >= 0 ? '+' : ''}${x.auth} a year</small>`)}
      <h3>Gifts and piety</h3>
      ${seg('piety', [{ id: '' }, { id: 'yes' }], plan.piety ? 'yes' : '', (x) => (x.id ? `Give <small>${o.piety.cost} gold for +${o.piety.auth} authority</small>` : 'Not this turn'))}
    </section>
    <section class="box"><h3>The military orders</h3>${patronCard(v, o)}</section>` : ''}
    ${endButton(v)}`;
}
/** Research: what the scholars study, how far along, and every advance by branch. Tap one to
 *  study it; with none chosen the scholars take the cheapest open advance themselves. */
function learningBox(v) {
  const R = v.research;
  if (!R) return '';
  const cur = plan.study || R.study;
  const now = R.all.find((x) => x.id === cur);
  const head = now && !now.known ? `<p>Studying <b>${ADV[now.id]}</b>: ${R.study === now.id ? `${R.rp} of ${now.cost}` : `0 of ${now.cost}`} points; ${R.points} a half-year${R.study === now.id && R.turns ? `, about ${R.turns} ${R.turns === 1 ? 'turn' : 'turns'} more` : ''}.${plan.study && plan.study !== R.study && R.rp ? ' <small>Points gathered so far carry over.</small>' : ''}</p>` : `<p>${R.points} research points a half-year. ${R.study ? '' : 'Nothing chosen: the scholars take the cheapest open advance themselves.'}</p>`;
  const row = (x) => `<li><button data-act="study" data-id="${x.id}" class="${cur === x.id ? 'on' : ''}">${cur === x.id ? '✓ ' : ''}${ADV[x.id]} <b>${x.cost}</b><small>${esc(x.fx.map(fxWords).join('; '))}</small></button></li>`;
  const line = (x, when) => `<li class="known"><span>${x.known ? '✓ ' : ''}${ADV[x.id]}<small>${esc(when)} · ${esc(x.fx.map(fxWords).join('; '))}</small></span></li>`;
  // What can be studied now, by branch, on the page; what is known and what is not yet open fold
  // behind their counts (2026-12-24: the greyed rows stood among the ones to choose from).
  const open = R.all.filter((x) => !x.known && !x.why), known = R.all.filter((x) => x.known), later = R.all.filter((x) => !x.known && x.why);
  const branches = R.branches.map((b) => [b, open.filter((x) => x.branch === b)]).filter(([, l]) => l.length);
  const folded = (title, list, when) => (list.length ? `<details><summary>${title} <small>${list.length}</small></summary><ul class="advs">${list.map((x) => line(x, when(x))).join('')}</ul></details>` : '');
  return `<section class="box learning"><h3>Learning</h3>${head}
    ${branches.map(([b, l]) => `<h4>${BRANCH[b]}</h4><ul class="advs">${l.map(row).join('')}</ul>`).join('') || '<p class="empty">Nothing is open to study now.</p>'}
    ${folded('Not open yet', later.sort((x, y) => x.from - y.from), (x) => x.why)}
    ${folded('Known', known.sort((x, y) => y.at - x.at), (x) => `since ${x.since}`)}
    <p class="hint">An advance costs less when your neighbours, your married houses or your trading partners know it.</p></section>`;
}
function patronCard(v, o) {
  const mine = v.orders.find((x) => x.mine);
  const about = (x) => `${men(x.men)} knights; patrons: ${x.patrons.length ? x.patrons.map(esc).join(', ') : 'none'}`;
  if (mine) return `<p>Your house is a patron of ${ORDERS[mine.id]}: a chapter of its knights is stationed in your realm and fights for you against another faith. ${about(mine)}.</p>`;
  if (!Array.isArray(o.patron)) return `<p class="empty">${esc(o.patron.why)}.</p>${v.orders.map((x) => `<p class="hint">${ORDERS[x.id]}: ${about(x)}.</p>`).join('')}`;
  return `<p class="hint">A patron pays once and a little each half-year; a chapter of the order's knights is stationed in its realm and fights for it against another faith.</p>
    <div class="acts">${o.patron.map((x) => `<button data-act="plan" data-kind="patron" data-id="${x.id}" class="${plan.patron === x.id ? 'on' : ''}">${plan.patron === x.id ? '✓ ' : ''}Patron of ${ORDERS[x.id]} <b>${x.cost} gold</b><small>then ${x.upkeep} gold a half-year; a chapter of ${men(x.chapter)} at home. ${men(x.men)} in the order; ${x.patrons} ${x.patrons === 1 ? 'patron' : 'patrons'}.</small></button>`).join('')}</div>`;
}

// ---------------------------------------------------------------------------------------
// War: each war's front, its score, and your orders.
const PLAN_WORD = { pitched: 'pitched battles', hold: 'holding ground', raid: 'raiding', siege: 'sieges' };
function armyBox(v, folded = false) {
  const a = v.army;
  if (!a) return '';
  const dis = plan.disband || [], ref = plan.refill || [];
  const kept = a.regiments.filter((m) => !dis.includes(m.id)).length;
  // Gold to spare for a regiment: what the turn's other plans leave (the engine's plan).
  const spare = planOf(state, { ...decisions(), recruit: undefined }).left;
  // FRAME-phase3 C: regiments that cannot be paid for this turn fold to one line, and at war the
  // whole box folds below the war (in 1150 at war it pushed the war two screens down).
  const regBtn = (t) => `<button data-act="recruit" data-id="${t.id}" class="${plan.recruit === t.id ? 'on' : ''}" ${t.cost > spare && plan.recruit !== t.id ? 'disabled' : ''}>${plan.recruit === t.id ? '✓ ' : ''}${esc(t.name)}${t.own ? ' <span class="tag">your own</span>' : ''} <b>${icon('gold')}${t.cost}</b><small>best in ${t.best.map((k) => PLAN_WORD[k]).join(' and ')}${t.beatenBy ? `; beaten by ${esc(t.beatenBy)}` : ''}${t.siege ? `; each speeds a siege by ${t.siege}%` : ''}${t.plunder ? `; each raises a raid's plunder by ${t.plunder}%` : ''} · upkeep ${t.upkeep}</small></button>`;
  const can = a.types.filter((t) => t.cost <= spare || plan.recruit === t.id), cannot = a.types.filter((t) => !can.includes(t));
  const head = `${icon('men')} Levy ${men(a.levy.men)} · men-at-arms ${a.regiments.length} of ${a.slots}`;
  const body = `
    <p>${icon('men')} Levy ${men(a.levy.men)} men${a.levy.men < a.levy.full ? ` of ${men(a.levy.full)} (refilling)` : a.levy.men > a.levy.full ? ` (your land raises ${men(a.levy.full)}; the rest drift home)` : ''}. Men-at-arms ${a.regiments.length} of ${a.slots} regiments; upkeep ${icon('gold')} ${a.upkeep} a half-year${a.levy.atWar ? ` (×${a.warUpkeep} at war)` : ''}.</p>
    ${a.levy.weary ? `<p class="hint">The realm is ${a.levy.weary}% weary of war: the levy refills that much slower and every province's loyalty aims ${a.levy.wearyLoy} lower. Peace rests it; a realm past ${a.levy.wearyMax}% is slow to start a war.</p>` : ''}
    ${a.regiments.length ? `${refillAll(a, ref, dis)}<ul class="regs">${a.regiments.map((m) => `<li><span><b>${esc(m.name)}</b>${m.own ? ' <span class="tag">your own</span>' : ''}<small>${m.men} of ${m.full} men · upkeep ${m.upkeep}</small></span>
      ${`<span class="regacts">${m.refill ? `<button class="chip small ${ref.includes(m.id) ? 'on' : ''}" data-act="refill" data-id="${m.id}">${ref.includes(m.id) ? '✓ ' : ''}Refill ${m.refill}</button>` : ''}<button class="chip small ${dis.includes(m.id) ? 'on' : ''}" data-act="disband" data-id="${m.id}">${dis.includes(m.id) ? '✓ ' : ''}Disband</button></span>`}</li>`).join('')}</ul>` : '<p class="empty">No men-at-arms: your levy fights alone.</p>'}
    ${(kept < a.slots ? `<h4>Recruit a regiment (${a.size.toLocaleString("en")} men; one a turn)</h4><p class="hint">${icon('gold')} ${spare} to spare after your other plans this turn.</p>${can.length ? `<div class="acts">${can.map(regBtn).join('')}</div>` : ''}${cannot.length ? `<details class="more"><summary>${can.length ? `${cannot.length} more` : `${cannot.length} ${cannot.length === 1 ? 'kind' : 'kinds'}`}, from ${icon('gold')}${Math.min(...cannot.map((t) => t.cost))}: more than you can spare</summary><div class="acts">${cannot.map(regBtn).join('')}</div></details>` : ''}`
      : '<p class="hint">Every regiment slot is filled: hold more provinces, or a marshal of skill 6, for another.</p>')}`;
  return folded ? `<details class="box army fold"><summary><h3>Your army</h3> <small>${head}</small></summary>${body}</details>` : `<section class="box army"><h3>Your army</h3>${body}</section>`;
}
function warTab(v) {
  const o = v.options;
  const declare = Array.isArray(o?.war) && o.war.length ? `<section class="box declare"><h3>Declare war</h3><p class="hint">Authority falls by ${o.war[0].cost} on declaring. War reaches any house with land within ${o.warReach} days' road of yours or your vassals', by land or sea. Or tap the realm on the map.</p>
    <div class="acts">${o.war.map((x) => `<button data-act="plan" data-kind="war" data-id="${x.id}" class="${plan.war === x.id ? 'on' : ''}">${plan.war === x.id ? '✓ ' : ''}${esc(name(x.id))} <small>strength ${men(x.power)} men${x.neighbour ? '' : '; beyond your border'}${x.tied ? '; married into your house' : ''}${x.pact ? `; <span class="bad">breaks your ${x.pact === 'alliance' ? 'alliance' : 'pact of peace'}</span>` : ''}</small></button>`).join('')}</div></section>`
    : o?.war?.why ? `<p class="hint">No new war now: ${esc(o.war.why)}.</p>` : '';
  const st = { ...v.standing, ...standing };
  const mercs = `<section class="box"><h3>Mercenaries</h3><p class="hint">While you are at war, gold can buy men each turn.</p>${seg('hire', ['true', 'false'], String(st.hire), (x) => (x === 'true' ? `Hire them <small>${icon('gold')} keep a third back, at least ${st.hireKeep}</small>` : 'Hire none'), 'data-stand')}</section>`;
  const mine = (v.armies || []).filter((a) => a.mine);
  const field = mine.length ? `<section class="box"><h3>Your armies in the field</h3><ul class="regs">${mine.map((a) => a.contingent ? `<li><span><b>With the ${esc(a.contingent.host)} host</b><small>${men(a.men)} men at ${esc(a.atName)} · ${a.contingent.joined ? 'marching with the host' : 'marching to join it'}; it takes no orders from you</small></span></li>` : `<li><span><b>${a.rank[0].toUpperCase() + a.rank.slice(1)} army</b><small>${men(a.men)} men at ${esc(a.atName)} · ${a.inside ? 'inside the walls' : a.order === 'hold' ? 'holding' : a.order === 'march' ? `marching on ${esc(a.destName)}` : `general's judgement: ${a.dest === a.at ? 'staying' : `to ${esc(a.destName)}`}`}</small></span><button class="chip small" data-act="army" data-id="${esc(a.id)}">Command</button></li>`).join('')}</ul>
    <details class="why"><summary class="hint">How armies move</summary><p class="hint">Armies are raised when war comes and go home with peace. Each moves up to ${mine.find((a) => a.reach)?.reach ?? 2} provinces a turn; hostile armies in one province fight.</p></details></section>` : '';
  // At peace the list of houses within war's reach can run long (Byzantium's, in 1105): past six
  // it folds behind its count.
  const declarePeace = declare && declare.startsWith('<section') && o.war.length > 6 ? declare.replace('<section class="box declare"><h3>Declare war</h3>', `<details class="box declare fold"><summary><h3>Declare war</h3> <small>${o.war.length} houses within reach</small></summary>`).replace(/<\/section>$/, '</details>') : declare;
  if (!v.wars?.length) return `<h2>War</h2><p class="empty">You are at peace. Your strength: ${men(v.realm?.power ?? 0)} men, with a levy of ${men(v.realm?.levy ?? 0)}.</p>${declarePeace}${armyBox(v)}${endButton(v)}`;
  // FRAME-phase3 C (approved 2026-12-08): a war being fought opens the page; the army, the
  // mercenaries and another declaration follow, folded.
  const declareFold = declare && declare.startsWith('<section') ? declare.replace('<section class="box declare"><h3>Declare war</h3>', `<details class="box declare fold"><summary><h3>Declare another war</h3> <small>${o.war.length} within reach</small></summary>`).replace(/<\/section>$/, '</details>') : declare;
  // At war, "no new war: you are already waging one" says what the page already shows; left out.
  return `<h2>War</h2>${v.wars.map((w) => warCard(v, w)).join('')}${field}${armyBox(v, true)}${mercs}${declare.startsWith('<section') ? declareFold : ''}${endButton(v)}`;
}
// Where to strike shows this many targets, the chosen one first; the rest fold behind their count
// (Byzantium's war in 1195 listed eleven, and the page ran 427 words over 3.3 screens).
const STRIKE_SHOWN = 4;
// The family page shows the eldest three children and the heir; the rest fold behind their count, open when a
// plan concerns one (Byzantium's six in 1150 put the page at 2.1 screens).
const KIDS_SHOWN = 3;
function warCard(v, w) {
  const ord = { ...w.orders, ...(plan.campaign?.[w.key] || {}) };
  const sent = (list) => r0(list.reduce((a, x) => a + x.sends + x.knights, 0) * 10) / 10;
  const toward = (f) => (f >= 0.75 ? 'nearly all the way' : f >= 0.5 ? 'more than halfway' : f >= 0.25 ? 'a quarter of the way or more' : 'a little way');
  const lead = w.score.ours - w.score.theirs, need = w.score.decisive;
  const bar = Math.max(-1, Math.min(1, lead / need));
  const aim = ord.target || w.targets.find((t) => t.general)?.id;
  return `<section class="box war"><h3>${w.holy ? `Holy war on ${esc(w.goal)}: ` : ''}${w.attacker ? 'Your war on' : 'Defending against'} ${esc(w.foe.name)}</h3>
    <p class="hint">${w.met ? `Since ${w.since}. It ends by ${w.by} at the latest.` : `Declared in ${w.since}. No army has reached the enemy yet: the war's ${w.max / 2} years are counted from that day.`}</p>
    <p>${icon('men')} You send ${men(sent(w.ours))} men; they send ${men(sent(w.theirs))}.</p>
    <div class="score"><span style="--l:${50 + Math.min(0, bar) * 50}%;--r:${50 - Math.max(0, bar) * 50}%"></span></div>
    <p><b>${bar >= 1 ? 'You have won it' : bar <= -1 ? 'They have won it' : Math.abs(bar) < 0.1 ? 'Neither side is ahead' : bar > 0 ? `You are ${toward(bar)} to victory` : `They are ${toward(-bar)} to victory`}.</b> <small>Holding their land and winning battles moves it.</small></p>
    ${w.threatened.length ? `<p class="bad">Your land under attack: ${w.threatened.map((t) => `${esc(t.name)}${t.held ? ` (held by ${esc(t.held)})` : ` (siege ${r0(t.siege * 100)}%)`}`).join(', ')}.</p>` : ''}
    ${w.lead ? `<h4>Where to strike</h4>${w.targets.length ? foldTail([...w.targets].sort((a, b) => (b.id === aim) - (a.id === aim)), STRIKE_SHOWN, () => false, 'More within reach', (t) => `<button data-act="aim" data-war="${esc(w.key)}" data-pid="${t.id}" class="${aim === t.id ? 'on' : ''}">${aim === t.id ? '✓ ' : ''}${esc(t.name)}${t.ours ? ' (yours, to retake)' : ''} <small>${t.ours ? '' : `${esc(t.owner)}${t.capital ? "'s capital" : ''}; `}walls ${t.walls}${t.hold.keep ? ', a keep' : ''}, ${men(t.hold.garrison)} inside, wealth ${t.dev}${t.guards.length ? `; it shields ${esc(t.guards.slice(0, 2).join(', '))}${t.guards.length > 2 ? ` and ${t.guards.length - 2} more` : ''}` : ''}${t.siege > 0 ? `; siege ${r0(t.siege * 100)}%` : ''}${t.general ? "; your general's choice" : ''}</small></button>`) : '<p class="empty">Nothing within reach to strike.</p>'}`
      : `<p class="hint">${esc(w.ours[0].name)} leads your side and chooses where to strike.</p>`}
    <h4>How much of your army to send</h4>
    ${seg(w.key, w.commits, ord.commit || 'normal', (x) => ({ light: 'Light<small>half the usual; fewer losses</small>', normal: 'Usual', full: 'Everything<small>all of it; heavier losses</small>' })[x], 'data-commit')}
    ${w.lead ? `<h4>Battle plan</h4>
      <div class="acts plans">${w.plans.map((p) => { const on = (ord.plan || 'pitched') === p.id; return `<button data-act="plan-war" data-war="${esc(w.key)}" data-id="${p.id}" class="${on ? 'on' : ''}"><span>${on ? '✓ ' : ''}${PLAN[p.id].name}</span>${p.beats.length ? `<small>beats ${p.beats.map((x) => PLAN[x].short).join(', ')}</small>` : p.beatenBy.length ? `<small>loses to ${p.beatenBy.map((x) => PLAN[x].short).join(', ')}</small>` : ''}</button>`; }).join('')}</div>
      ${(() => { const p = w.plans.find((x) => x.id === (ord.plan || 'pitched')); return p ? `<p class="hint">${capFirst(PLAN[p.id].what)}.${p.beatenBy.length ? ` Loses to ${p.beatenBy.map((x) => PLAN[x].short).join(' and ')}.` : ''}</p>` : ''; })()}
      ${w.theirPlan ? `<p><b>Your scouts report they favour ${esc(PLAN[w.theirPlan].name.toLowerCase())}.</b></p>` : ''}<details class="why"><summary class="hint">How the plans meet</summary><ul class="hint">${w.plans.map((p) => `<li><b>${PLAN[p.id].name}:</b> ${PLAN[p.id].what}.</li>`).join('')}</ul><p class="hint">They choose their plan at the same moment; neither side sees the other's${w.theirPlan ? '' : ' (a marshal sent to scout them would tell you)'}. The plan that beats the other's fights a third harder.</p></details>
      <h4>How to take a town</h4>${seg(w.key, ['judge', 'starve', 'storm'], ord.take || 'judge', (x) => ({ judge: "General's judgement<small>storms when the odds are good</small>", starve: 'Starve it out<small>slow; a camp loses a few men</small>', storm: 'Storm it<small>quick; costs up to a third</small>' })[x], 'data-take')}
      <h4>Who leads</h4>${seg(w.key, ['ruler', 'captain'], ord.lead || 'ruler', (x) => (x === 'ruler' ? `${esc(w.ruler.name || 'The ruler')} in person<small>martial ${w.ruler.martial}; may fall in battle</small>` : `A captain<small>martial ${w.captain}; the ruler stays safe</small>`), 'data-lead')}` : ''}
    ${w.battles.length ? (() => { const li = (e) => { const [t, tone] = say(e, name); return `<li class="${tone}">${e.year}: ${esc(t)}</li>`; };
      return `<h4>The last battle</h4><ul class="report">${li(w.battles[0])}</ul>${w.battles.length > 1 ? `<details class="fold"><summary class="hint">${w.battles.length - 1} earlier ${w.battles.length === 2 ? 'battle' : 'battles'}</summary><ul class="report">${w.battles.slice(1).map(li).join('')}</ul></details>` : ''}`; })() : ''}
    <button data-act="peace" data-war="${esc(w.key)}" class="${plan.peace === w.key ? 'on' : ''}">${plan.peace === w.key ? '✓ ' : ''}${esc(w.peace)}</button>
  </section>`;
}

// ---------------------------------------------------------------------------------------
// The family.
// The chronicle (DESIGN §5): each reign, newest first, with the realm as the ruler died and the
// events that shaped it, in the report's own words.
let familyPage = 'family';
/** What the ruler's death now would cost, in a line: how many provinces, and the worst of them.
 *  It named all fifteen in one red paragraph (2026-12-24); the rest are a tap away. */
const WORST_SHOWN = 3;
function ifDied(s) {
  if (!s.mark) return `<b>If the ruler died now:</b> ${esc(s.brief)}`;
  const more = s.at.length - WORST_SHOWN;
  return `<b>If the ruler died now:</b> <b class="bad">about ${s.lost} ${s.lost === 1 ? 'province' : 'provinces'} lost.</b>${s.at.length ? ` Most at risk: ${esc(s.at.slice(0, WORST_SHOWN).join(', '))}${more > 0 ? `, and ${more} more` : ''}.` : ''}`;
}
/** What a reign did, in one line, from the engine's record of it (views.js chronicle). */
function reignLine(r) {
  const x = r.record, n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const land = x.land === x.landFrom ? `held ${n(x.land, 'province', 'provinces')}` : `${x.land > x.landFrom ? 'grew' : 'fell'} from ${x.landFrom} to ${n(x.land, 'province', 'provinces')}`;
  const wars = x.won + x.lost ? `won ${x.won} ${x.won === 1 ? 'war' : 'wars'}, lost ${x.lost}` : 'fought no war to its end';
  return `${r.now ? 'So far:' : n(x.years, 'year', 'years') + ':'} ${land}; ${wars}${x.built ? `; ${n(x.built, 'level', 'levels')} built or grown` : ''}.`;
}
function chronicleTab(v) {
  const reigns = v.chronicle || [];
  const NOTED = { 'holy elected': 'war', war: 'war', peace: '', annex: 'good', bound: 'good' };
  return `<section class="chronicle">${reigns.map((r) => `<article class="reign">
    <header><h3>${esc(r.name)}${r.epithet ? ` ${esc(r.epithet)}` : ''}</h3><small>${r.now ? `since ${r.from}, now ${r.age}` : `${r.from} to ${r.to}, ${r.setAside ? `set aside at ${r.age}, a prisoner` : `died at ${r.age}${r.fell ? ', in battle' : r.captive ? ', a prisoner' : ''}`}`}</small></header>
    ${r.held ? `<figure><canvas class="thumb" data-held="${r.held.join(',')}" data-bound="${r.bound.join(',')}" role="img" aria-label="The realm ${r.now ? 'now' : `in ${r.to}`}: ${r.land} provinces"></canvas><figcaption>${r.now ? 'The realm now' : `The realm in ${r.to}`}: ${r.land} ${r.land === 1 ? 'province' : 'provinces'}${r.bound.length ? `, and ${r.bound.length} bound to it` : ''}</figcaption></figure>` : ''}
    ${r.record ? `<p class="hint">${reignLine(r)}</p>` : ''}
    ${r.events.length ? `<ul class="report">${r.events.map((e) => { const [t, tone] = say(e, name); return `<li class="${tone || NOTED[e.kind] || ''}">${e.year}: ${esc(t)}</li>`; }).join('')}</ul>` : '<p class="empty">A quiet reign: no war, no land gained or lost.</p>'}
  </article>`).join('')}</section>`;
}
function familyTab(v) {
  // After the century only the record is left to read: the chronicle and the tree.
  const page = v.ended && familyPage === 'family' ? 'chronicle' : familyPage;
  const pages = `<div class="seg ledger-pages">${[['family', 'The family'], ['tree', 'The tree'], ['chronicle', 'The chronicle']].filter(([id]) => !(v.ended && id === 'family'))
    .map(([id, label]) => `<button data-act="fpage" data-id="${id}" class="${page === id ? 'on' : ''}">${label}</button>`).join('')}</div>`;
  if (page === 'chronicle') return `<h2>The chronicle</h2>${pages}${chronicleTab(v)}`;
  if (page === 'tree') return `<h2>The house of ${esc(houseOf(v))}</h2>${pages}${treePage(v.tree, { face: treeFace(v), esc })}`;
  return familyPage1(v).replace('</h2>', `</h2>${pages}`);
}
const houseOf = (v) => v.dynasty?.house || state.founder?.house || name(state.player);
/** A face from the tree, at the age they were last heard of. The seeds are the family page's own,
 *  so a person wears the same face on both. */
const treeFace = (v) => (p, ruler, scale = 0.6) => { const first = v.tree[0].ruler.id === p.id;
  return pixelFace({ name: p.name, sex: p.sex, age: p.seen, culture: p.culture, faith: p.faith, colour: colourOf(state.player), rank: ruler ? 'ruler' : 'noble', genes: p.genes,
    seed: first && state.founder?.portrait != null ? `founder|${state.founder.portrait}|${p.sex}` : `${houseOf(v)}|${p.name}|${p.sex}` }, scale); };
function familyPage1(v) {
  const d = v.dynasty;
  if (!d) return '<h2>Your house is gone.</h2>';
  const ru = d.ruler;
  const col = colourOf(state.player);
  const face = (x, extra = {}) => pixelFace({ name: x.name, sex: x.sex, age: x.age, culture: x.culture || d.culture, faith: x.faith || d.faith, colour: col, rank: extra.ruler ? 'ruler' : 'noble', genes: x.genes || null, seed: extra.seed || `${d.house}|${x.name}|${x.sex}` }, 1);
  const L = d.law;
  const naming = (k) => (!k.naming || k.heir ? '' : k.naming.why ? `<small>to name him heir: ${esc(k.naming.why)}</small>`
    : `<button class="chip ${plan.name === k.i ? 'on' : ''}" data-act="plan" data-kind="name" data-id="${k.i}">${plan.name === k.i ? '✓ ' : ''}Name him heir <b>authority −${k.naming.auth}</b></button>`);
  const kid = (k) => `<li class="person ${k.heir ? 'heir' : ''}">${face(k, { size: 48 })}<span>${esc(k.name || (k.sex === 'f' ? 'a daughter' : 'a son'))}<small>${k.sex === 'f' ? 'daughter' : 'son'}, ${k.age}${k.adult ? '' : ', a child'}</small>${k.held ? `<small class="bad">held prisoner by ${esc(k.held.by)} since ${k.held.since}</small>` : ''}`
    + `${k.martial != null ? `<small>martial ${k.martial}, stewardship ${k.stewardship}, diplomacy ${k.diplomacy}</small>` : ''}`
    + `${k.content != null ? `<small class="${k.content < L.riseBelow ? 'bad' : ''}">content ${k.content}${k.content < L.riseBelow ? ': he may rise when the ruler dies' : ''}</small>` : ''}`
    + `${k.heir ? '<b class="tag">heir</b>' : ''}${placeWords(k)}${naming(k)}${k.acts ? `<button class="chip ${famOpen === k.i ? 'on' : ''}" data-act="famopen" data-id="${k.i}">${famOpen === k.i ? 'Close' : planned(k) ? `✓ ${esc(planned(k))}` : 'Place this child'}</button>` : ''}</span></li>`
    + (famOpen === k.i && k.acts ? `<li class="fam-acts">${famActs(k)}</li>` : '');
  // The family's acts (family.js): one act a child a half-year, kept in plan.family.
  const STUDY = { mar: 'martial', stw: 'stewardship', dip: 'diplomacy' };
  const planned = (k) => { const a = (plan.family || []).find((x) => x.i === k.i); if (!a) return '';
    return a.act === 'church' ? 'to the church' : a.act === 'tutor' ? `a tutor in ${STUDY[a.to]}` : a.act === 'army' ? 'to lead the second army'
      : a.act === 'land' ? `to hold ${placeName(a.to)}` : `a match with ${name(a.to)}`; };
  const placeWords = (k) => (k.place === 'church' ? '<small>in the church</small>' : k.place === 'wed' ? `<small>married into ${esc(k.wedTo)}</small>`
    : k.place === 'army' ? '<small>leads your second army</small>' : k.place === 'land' ? `<small>holds ${esc(k.landAt)} for the crown</small>` : '')
    + (k.tutor ? `<small>a tutor in ${STUDY[k.tutor]}</small>` : '');
  const famBtn = (k, act, to, label, why) => { const on = (plan.family || []).some((x) => x.i === k.i && x.act === act && (x.to ?? null) === (to ?? null));
    return why ? `<button disabled>${label}<small>${esc(why)}</small></button>` : `<button data-act="fam" data-i="${k.i}" data-a="${act}" data-to="${to ?? ''}" class="${on ? 'on' : ''}">${on ? '✓ ' : ''}${label}</button>`; };
  const famActs = (k) => { const A = k.acts, out = [];
    if (A.tutor) out.push(`<p class="hint">A tutor: ${A.tutor.gold} gold a year; the ability grows ${A.tutor.grow} a year until ${k.sex === 'f' ? 'she' : 'he'} is grown.</p><div class="acts">${A.tutor.studies.map((x) => famBtn(k, 'tutor', x.id, `Tutor in ${STUDY[x.id]}`, x.why)).join('')}</div>`);
    if (A.marry) out.push(`<p class="hint">A match abroad ties your houses as your own marriage does, without spending it.${k.sex === 'f' ? ' She goes to their court and leaves the succession.' : ' His bride comes to your court.'}</p>${A.marry.why ? `<p class="empty">${esc(A.marry.why)}.</p>` : `<div class="acts">${A.marry.houses.map((x) => famBtn(k, 'marry', x.id, `Match with ${esc(x.name)} <small>about ${x.chance} in 100 accept this winter</small>`)).join('')}</div>`}`);
    if (A.land) out.push(`<p class="hint">Land: while he is content, the province's loyalty aims ${A.land.loy} higher and it weighs ${A.land.cost}% less on your grip.${L.id === 'part' ? ' It becomes the first of his share.' : ' If he rises, it goes with him.'}</p>${A.land.provinces.length ? `<div class="acts">${A.land.provinces.map((p) => famBtn(k, 'land', p.id, `Give him ${esc(p.name)} <small>loyalty ${p.loy}</small>`)).join('')}</div>` : '<p class="empty">No province to give.</p>'}`);
    if (A.army) out.push(`<div class="acts">${famBtn(k, 'army', null, 'Give him the second army <small>his martial leads it; he may fall in battle</small>', A.army.why)}</div>`);
    out.push(`<div class="acts">${famBtn(k, 'church', null, `Give ${k.sex === 'f' ? 'her' : 'him'} to the church <small>authority +${A.church.auth}; out of the succession for good</small>`, A.church.why)}</div>`);
    return out.join(''); };
  const law = LAW[L.id];
  const lawBox = `<section class="box"><h3>The law of succession: ${esc(law.name)}</h3>
      <p>${esc(law.heir)}</p><p class="hint">For it: ${esc(law.good)} Against it: ${esc(law.bad)}</p>
      ${L.senior ? `<p>The eldest man of the house is ${esc(L.senior.name || 'a kinsman')}, ${L.senior.age}: he inherits before any son.</p>` : ''}
      ${L.shares.length ? `<p class="warn">If the ruler died now: ${L.shares.map((x) => `${esc(x.name || 'a younger son')} would take ${esc(x.places.join(' and '))}, bound to the heir`).join('; ')}. The crown would keep ${L.keeps} of ${L.of} provinces.</p>` : ''}
      ${L.risers.length ? `<p class="bad">If the ruler died now: ${L.risers.map((x) => `${esc(x.name || 'a younger son')} (content ${x.content}) might rise and take a province, about ${x.chance} in 100`).join('; ')}.</p>` : ''}
      ${L.change ? `<p class="warn">A change to ${esc(LAW[L.change.to].name.toLowerCase())} is under way, done in ${L.change.until}. Until then every province's loyalty aims ${L.cost.loy} lower; if the ruler dies first, it dies with him.</p>`
        : L.fixed ? '' : `${L.hold ? `<p>An old custom. To leave it for the eldest son's law or designation the crown needs a hold on the realm:</p><ul class="checks">${L.hold.map((x) => `<li class="${x.met ? 'good' : 'bad'}">${x.met ? '✓' : '✗'} ${x.id === 'learning' ? 'the learning to write it down: Roman and canon law, or the madrasa (Research)' : x.id === 'crown' ? `a firm crown: authority ${x.want} above its load (now ${x.have})` : `a settled reign: ${x.want} years on the throne (now ${x.have})`}</li>`).join('')}</ul>` : ''}<p>Change the law, once a reign: authority −${L.cost.auth} at the start; it takes ${L.cost.years} years, every province's loyalty aims ${L.cost.loy} lower meanwhile, and it dies with the ruler.</p>
      <div class="acts">${L.options.map((o) => o.why ? `<button disabled>${esc(LAW[o.id].name)}<small>${esc(o.why)}</small></button>`
        : `<button data-act="plan" data-kind="law" data-id="${o.id}" class="${plan.law === o.id ? 'on' : ''}">${plan.law === o.id ? '✓ ' : ''}Change to ${esc(LAW[o.id].name.toLowerCase())}</button>`).join('')}</div>`}
    </section>`;
  // FRAME-phase3 B (approved 2026-12-08): the page leads with what can end a reign, the ruler,
  // the heir and what a death now would cost, then each child's next step; what only explains (the
  // abilities, the law's terms, the ties, the rulers before) is one tap away. It was about 400
  // words and 2.7 screens with 7 controls; the author: "I don't go to the family page much".
  const old = (v.notices || []).find((n) => n.kind === 'old');
  const warnings = [
    ...(L.shares.length ? [`${L.shares.map((x) => `${esc(x.name || 'a younger son')} would take ${esc(x.places.join(' and '))}`).join('; ')}`] : []),
    ...(L.risers.length ? [`${L.risers.map((x) => `${esc(x.name || 'a younger son')} might rise, about ${x.chance} in 100`).join('; ')}`] : []),
  ];
  const fold = (title, body, open = false) => `<details class="box fold"${open ? ' open' : ''}><summary><h3>${title}</h3></summary>${body}</details>`;
  return `<h2><i class="swatch" style="background:${colourOf(state.player)}"></i>The house of ${esc(d.house)}</h2>
    <section class="box"><div class="person big">${face(ru, { ruler: true, size: 84, seed: d.portrait != null && !d.before.length ? `founder|${d.portrait}|${ru.sex}` : `${d.house}|${ru.name}|${ru.sex}` })}<span><b>${esc(ru.name)}</b>${ru.kinsman ? ' <small>(a kinsman)</small>' : ''}<small>${ru.age}, since ${ru.since} · martial ${ru.martial}, stewardship ${ru.stewardship}, diplomacy ${ru.diplomacy}</small>${ru.held ? `<small class="bad">held prisoner by ${esc(ru.held.by)} since ${ru.held.since}: authority −${ru.held.fall} a half-year</small>` : ''}${old ? `<small class="${old.ill || old.dies >= 10 ? 'bad' : ''}">${old.ill ? 'ill: may not live the year' : `about ${old.dies} in 100 to die this year`}</small>` : ''}</span></div>
      ${d.succession.regency ? `<p class="warn">A regent rules until ${d.succession.regency.until}; about ${d.succession.regency.seize} in 100 regents a year take the throne.</p>` : ''}
      <p><b>Heir:</b> ${d.heir ? `${esc(d.heir.name || 'the eldest')}, ${d.heir.age}${d.heir.adult ? '' : ', a child'}` : esc(d.succession.line)}.</p>
      <details class="why"><summary>${ifDied(d.succession)}</summary><p class="hint">${esc(d.succession.words)}</p>${d.succession.at.length > WORST_SHOWN ? `<p class="hint">At risk, worst first: ${esc(d.succession.at.join(', '))}.</p>` : ''}</details>
      ${warnings.map((w) => `<p class="warn">${w}.</p>`).join('')}
      ${d.succession.heirAuthority === null ? '<p class="bad">With no heir and no kin, the death of the ruler ends the game.</p>' : ''}
      ${d.spouse ? `<div class="person">${face({ ...d.spouse, sex: ru.sex === 'f' ? 'm' : 'f' })}<span>${esc(d.spouse.name || 'a spouse')}<small>${ru.sex === 'f' ? 'husband' : 'wife'}${d.spouse.from ? `, of ${esc(d.spouse.from)}` : ''}, ${d.spouse.age}</small></span></div>` : '<p>Unmarried: a match at home, or one sought abroad, brings children.</p>'}
    </section>
    <section class="box"><h3>Children</h3>${d.children.length ? `${(() => { const seen = d.children.filter((k, i) => i < KIDS_SHOWN || k.heir), rest = d.children.filter((k) => !seen.includes(k));
      return `<ul class="people">${seen.map(kid).join('')}</ul>${rest.length ? `<details class="more"${rest.some((k) => famOpen === k.i || planned(k)) ? ' open' : ''}><summary>${rest.length} more ${rest.length === 1 ? 'child' : 'children'}</summary><ul class="people">${rest.map(kid).join('')}</ul></details>` : ''}`; })()}` : '<p class="empty">No children yet.</p>'}</section>
    ${fold(`The law: ${esc(law.name)}`, lawBox.replace(/^<section class="box"><h3>[^<]*<\/h3>/, '').replace(/<\/section>$/, ''), !!plan.law || !!L.change)}
    ${fold(`Ties and kin <small>${d.ties.length} ${d.ties.length === 1 ? 'house' : 'houses'} by marriage · ${d.kin} kin</small>`, `${d.ties.length ? `<ul>${d.ties.map((t) => `<li>${esc(t.name)}, until ${t.until}</li>`).join('')}</ul>` : '<p class="empty">No house is tied to yours by marriage. Seek a match by tapping a realm on the map.</p>'}
      <p>Kin who could inherit if the line fails, or rule as regent for a child: ${d.kin}.</p>`)}
    ${fold(`Rulers before <small>${d.before.length}</small>`, d.before.length ? `<ul>${d.before.map((x) => `<li>${esc(x.name)}, ${x.from} to ${x.to}${x.fell ? ', fell in battle' : x.setAside ? ', set aside while a prisoner' : x.captive ? `, died a prisoner aged ${x.age}` : `, died aged ${x.age}`}</li>`).join('')}</ul>` : '<p class="empty">The first ruler of the century still reigns.</p>')}
    ${fold('What the abilities do', '<p class="hint">Martial leads armies: each point adds to the strength they fight with. Stewardship brings authority every year and trade influence. Diplomacy brings trading posts, is heard when offering vassalage, and steadies an heir\'s start.</p>')}`;
}

// ---------------------------------------------------------------------------------------
// Trade.
// Trade as an investment (the author, 2026-12-02): a post grows through three levels, and a route
// takes ships or caravans at two.
const POST_LV = ['a trading post', 'a fondaco', 'a quarter'];
function postLine(p, v, rivals) {
  const g = p.grow, on = plan.post === p.id;
  const head = `${esc(p.name)}, held by ${esc(p.holder)}: ${POST_LV[p.level - 1]} (${p.level} of ${p.max}); your share of its sway ${p.share}%${p.charter ? `, chartered until ${p.charter}` : ''}`;
  if (g.cost === null) return `<div class="row"><span>${head}${rivals(p.rivals.filter((x) => x.name !== v.realm.name))}</span></div>`;
  return g.why ? `<button disabled>${head}<small>to make it ${POST_LV[p.level]}: ${esc(g.why)}</small></button>`
    : `<button data-act="plan" data-kind="post" data-id="${p.id}" class="${on ? 'on' : ''}">${on ? '✓ ' : ''}${head}<small>make it ${POST_LV[p.level]}: sway ×${g.sway / 100} of a fondaco</small> <b>${g.cost} gold</b></button>`;
}
function laneLine(r, t) {
  const l = r.lane, what = l.by === 'sea' ? 'ships' : 'caravans', on = plan.lane === r.id;
  const now = l.level ? `<small>your ${what}: level ${l.level} of ${l.max}, your share +${l.share}%${l.guarded ? `; guarded: ${t.laneGuard}% of it still comes when the route is cut, and your ventures here are safer` : ''}</small>` : '';
  if (l.cost === null) return now;
  const next = l.level ? `More ${what}${l.level + 1 === l.max ? ', with guards' : ''}` : `Put ${what} on it`;
  return `${now}${l.why ? `<button disabled>${next}<small>${esc(l.why)}</small></button>` : `<button data-act="plan" data-kind="lane" data-id="${r.id}" class="${on ? 'on' : ''}">${on ? '✓ ' : ''}${next} <b>${l.cost} gold</b></button>`}`;
}
// Diplomacy (the author, 2026-12-02: "Alliances and pacts"): what each house thinks of yours and
// why, the ties and pacts between you, and an alliance or a pact of peace to offer.
const MOOD = (a) => (a >= 40 ? 'friendly' : a >= 15 ? 'warm' : a > -15 ? 'cool' : a > -60 ? 'hostile' : 'at enmity');
// ---------------------------------------------------------------------------------------
// The ledger (the author, 2026-12-02: "I almost see a screen similar to HOI4 working better than
// this"): every house side by side, on four pages, sorted by any column and filtered; a house
// opens to all it is. The fifth page is the envoys. Numbers are the engine's (views.js ledger).
let famOpen = null;   // the child whose acts are open on the Family page
let ledgerPage = 'standing', ledgerSort = null, ledgerFilter = 'ladder', ledgerOpen = null;
const LEDGER = {
  standing: { name: 'Standing', sort: 'rung', cols: [
    ['rung', 'Rung', (r) => r.standing.rung ?? '', (r) => r.standing.rung ?? 999, true],
    ['legacy', 'Legacy', (r) => r.standing.legacy?.toFixed(2) ?? '–', (r) => r.standing.legacy ?? -1],
    ['weight', 'Weight', (r) => r.standing.weight, (r) => r.standing.weight],
    ['trend', () => `Since ${eraNow().start}`, (r) => spark(r.standing.trend), (r) => r.standing.trend.at(-1) - r.standing.trend[0]],
    ['provinces', 'Land', (r) => r.standing.provinces, (r) => r.standing.provinces],
    ['sway', 'Sway', (r) => r.standing.sway, (r) => r.standing.sway]] },
  strength: { name: 'Strength', sort: 'power', cols: [
    ['power', 'Strength', (r) => r.strength.power, (r) => r.strength.power],
    ['men', 'Levy', (r) => men(r.strength.men), (r) => r.strength.men],
    ['maa', 'Men-at-arms', (r) => r.strength.maa, (r) => r.strength.maa],
    ['armies', 'Armies out', (r) => r.strength.armies || '', (r) => r.strength.armies],
    ['wars', 'At war with', (r) => esc(r.strength.wars.join(', ')), (r) => r.strength.wars.length]] },
  wealth: { name: 'Wealth', sort: 'wealth', cols: [
    ['wealth', 'Wealth', (r) => r.wealth.wealth, (r) => r.wealth.wealth],
    ['income', 'Income', (r) => r.wealth.income, (r) => r.wealth.income],
    ['gold', 'Treasury', (r) => r.wealth.gold, (r) => r.wealth.gold],
    ['posts', 'Posts', (r) => r.wealth.posts || '', (r) => r.wealth.posts],
    ['advances', 'Advances', (r) => r.wealth.advances, (r) => r.wealth.advances],
    ['buildings', 'Buildings', (r) => r.wealth.buildings || '', (r) => r.wealth.buildings]] },
  court: { name: 'Court', sort: 'authority', cols: [
    ['authority', 'Authority', (r) => r.court.authority, (r) => r.court.authority],
    ['age', 'Ruler, age', (r) => `${esc(r.court.ruler || '')} ${r.court.age}`, (r) => r.court.age],
    ['mar', 'Martial', (r) => r.court.mar, (r) => r.court.mar],
    ['stw', 'Stewardship', (r) => r.court.stw, (r) => r.court.stw],
    ['dip', 'Diplomacy', (r) => r.court.dip, (r) => r.court.dip],
    ['heir', 'Heir', (r) => r.court.heir ?? '–', (r) => r.court.heir ?? -1],
    ['thinks', 'Of you', (r) => (r.court.thinks === null ? '' : `${r.court.thinks > 0 ? '+' : ''}${r.court.thinks}`), (r) => r.court.thinks ?? 999]] },
};
const FILTERS = [['ladder', 'Ladder'], ['near', 'Neighbours'], ['faith', 'Your faith'], ['all', 'All']];
/** A house's weight every five years, as a line; the last point now. */
function spark(trend) {
  if (!trend || trend.length < 2) return '';
  const w = 64, h = 18, lo = Math.min(...trend), hi = Math.max(...trend), k = hi > lo ? (h - 4) / (hi - lo) : 0;
  const pts = trend.map((x, i) => `${(i * (w - 4) / (trend.length - 1) + 2).toFixed(1)},${(h - 2 - (x - lo) * k).toFixed(1)}`);
  const up = trend.at(-1) >= trend[0];
  return `<svg class="spark ${up ? 'up' : 'down'}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts.join(' ')}"/><circle cx="${pts.at(-1).split(',')[0]}" cy="${pts.at(-1).split(',')[1]}" r="2"/></svg>`;
}
function housesTab(v) {
  const L = v.ledger;
  const pages = [...Object.entries(LEDGER).map(([k, p]) => [k, p.name]), ...(v.ended ? [] : [['envoys', 'Envoys']])];
  if (v.ended && ledgerPage === 'envoys') ledgerPage = 'standing';
  const head = `<h2>Houses</h2><div class="seg ledger-pages${pages.length > 4 ? ' five' : ''}">${pages.map(([k, n]) => `<button data-act="lpage" data-id="${k}" class="${ledgerPage === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (ledgerPage === 'envoys' || !L) return head + diploTab(v);
  const P = LEDGER[ledgerPage];
  const me = L.rows.find((r) => r.you);
  const rows = L.rows.filter((r) => r.you || (ledgerFilter === 'ladder' ? r.ladder : ledgerFilter === 'near' ? r.neighbour : ledgerFilter === 'faith' ? r.faith === me?.faith : true));
  const key = ledgerSort?.page === ledgerPage ? ledgerSort.key : P.sort;
  const col = P.cols.find((c) => c[0] === key) || P.cols[0];
  const asc = ledgerSort?.page === ledgerPage ? ledgerSort.asc : !!col[4];
  rows.sort((a, b) => (asc ? 1 : -1) * (col[3](a) - col[3](b)) || a.name.localeCompare(b.name));
  return `${head}
    <div class="seg ledger-filter">${FILTERS.map(([k, n]) => `<button data-act="lfilter" data-id="${k}" class="${ledgerFilter === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${ledgerPage === 'standing' ? `<p class="hint">A win needs Legacy ${L.winLegacy} or more at ${eraNow().end} and a rung in the top ${L.winRung} of ${L.of}. Weight is what a house holds, binds and sways now; the line is its weight every ${L.every} years since ${eraNow().start}.</p>` : ''}
    <div class="ledger-wrap"><table class="ledger">
      <thead><tr><th class="house">House</th>${P.cols.map((c) => `<th><button data-act="lsort" data-id="${c[0]}" class="${c[0] === key ? 'on' : ''}">${typeof c[1] === 'function' ? c[1]() : c[1]}${c[0] === key ? (asc ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr class="${r.you ? 'you' : ''}" data-act="lhouse" data-id="${r.id}"><th class="house">${arms(r.id, r.faith, 14)}${esc(r.name)}${r.over ? `<small>bound to ${esc(r.over)}</small>` : ''}</th>${P.cols.map((c) => `<td>${c[2](r)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>
    <p class="hint">${rows.length} ${rows.length === 1 ? 'house' : 'houses'}. Tap a column to sort by it, a house to open it.</p>`;
}
/** One house, all of it: the four pages' numbers, what it thinks of you and why, and the pacts
 *  you could offer it (from the envoys). */
function houseSheet(v, id) {
  const r = v.ledger.rows.find((x) => x.id === id);
  if (!r) return null;
  const d = v.diplomacy.list.find((x) => x.id === id);
  const line = (P) => LEDGER[P].cols.filter((c) => c[0] !== 'trend').map((c) => `<li><span>${c[1]}</span><b>${c[2](r) === '' ? '–' : c[2](r)}</b></li>`).join('');
  return `<h2>${arms(r.id, r.faith, 24)}${esc(r.name)}${r.you ? ' <small>your house</small>' : ''}</h2>
    <p class="hint">${[FAITHS[r.faith] || r.faith, r.over && `bound to ${esc(r.over)}`, r.bound && `${r.bound} ${r.bound === 1 ? 'house' : 'houses'} bound to it`, r.neighbour && 'your neighbour'].filter(Boolean).join(' · ')}</p>
    ${r.standing.trend.length > 1 ? `<p>${spark(r.standing.trend)} <small>its weight every ${v.ledger.every} years: ${r.standing.trend[0]} in ${eraNow().start}, ${r.standing.weight} now</small></p>` : ''}
    <div class="house-grid">${Object.keys(LEDGER).map((P) => `<section><h4>${LEDGER[P].name}</h4><ul class="kv">${line(P)}</ul></section>`).join('')}</div>
    ${d ? `<h4>Toward you</h4><p>They are <b>${MOOD(d.attitude)}</b> (${d.attitude > 0 ? '+' : ''}${d.attitude}) <small>${d.why.map((w) => `${esc(w.why)} ${w.v > 0 ? '+' : ''}${w.v}`).join(' · ')}</small></p>
      ${d.tribute.length ? `<p>${d.tribute.map((t) => `${t.theyPay ? 'They pay you' : 'You pay them'} ${t.gold} gold a year until ${t.until}`).join('; ')}.</p>` : ''}
      <h4>A deal</h4>${dealBuilder(d, r.name)}` : ''}
    <button data-act="close">Close</button>`;
}
const pactBtn = (x, kind, label) => { const on = plan.pact?.with === x.id && plan.pact?.kind === kind; return x[kind].ok
  ? `<button data-act="pact" data-id="${x.id}" data-kind="${kind}" class="${on ? 'on' : ''}">${on ? '✓ ' : ''}${label}<small>${esc(x[kind].odds)}</small></button>`
  : `<button disabled>${label}<small>${esc(x[kind].why)}</small></button>`; };
function diploTab(v) {
  const d = v.diplomacy;
  if (!d) return '<h2>Diplomacy</h2>';
  const on = (id) => plan.deal?.with === id;
  const status = (x) => [x.war && '<span class="bad">at war</span>', x.vassal && 'your vassal', x.tied && 'married into your house', x.truce && `truce until ${x.truce}`,
    ...x.pacts.map((p) => `${p.kind === 'alliance' ? 'your ally' : 'a pact of peace'} until ${p.until}`)].filter(Boolean).join(' · ');
  const row = (x) => `<button data-act="lhouse" data-id="${x.id}" class="${on(x.id) ? 'on' : ''}">${on(x.id) ? '✓ ' : ''}${esc(x.name)} <b class="mood">${MOOD(x.attitude)} ${x.attitude > 0 ? '+' : ''}${x.attitude}</b><small>strength ${men(x.power)} men${x.neighbour ? ' · your neighbour' : ''}${status(x) ? ` · ${status(x)}` : ''}</small></button>`;
  // At most ten near houses in view, those you deal with first (the engine's order); the rest of
  // the near and every further house fold below (Byzantium's list ran to 4.9 screens, FRAME-phase3).
  const nearAll = d.list.filter((x) => x.near), shown = nearAll.slice(0, 10);
  const far = [...nearAll.slice(10), ...d.list.filter((x) => !x.near)];
  return `<section class="box"><p>Alliances ${d.alliances} of ${d.maxAlliances}; pacts of peace ${d.naps} of ${d.maxNaps}.${d.broke ? ` <span class="bad">Every house remembers the pact you broke, until ${d.broke}.</span>` : ''}</p>
      <details class="why"><summary class="hint">How alliances and pacts work</summary><p class="hint">An ally joins when you are attacked, and you when it is; refusing its call costs ${icon('crown')} ${d.refuseAuth} and ends it. A pact of peace holds ${d.napYears} years; breaking it with a war costs ${icon('crown')} ${d.breakAuth}, and every house trusts you less. An alliance holds ${d.allianceYears} years. A house takes a pact by what it thinks of yours.</p></details></section>
    <div class="acts envoys">${shown.map(row).join('')}</div>
    ${far.length ? `<details class="box"><summary>${nearAll.length > shown.length ? 'More' : 'Further'} within reach (${far.length})</summary><div class="acts envoys">${far.map(row).join('')}</div></details>` : ''}
    <p class="hint">Your envoys reach every house with land within ${d.reach} days' road, by land or sea, of your land, your vassals' land and your trading posts. Tap a house for what it thinks of yours and why, and to offer it a deal: a pact, gold, tribute, land, a marriage.</p>`;
}
/** Trade: a page of the court since 2026-12-08 (FRAME-phase3 A), with its own three pages. */
// A list of buttons with the first `n` in view, in the engine's order, and the rest in a fold. A
// planned choice past `n` keeps the fold open. Byzantium's hubs ran Trade: Posts to 2.2 screens.
// Charters show two hubs; the rest fold, open when one is planned (Byzantium's posts page ran to
// 2.5 screens in 1195, four charters and the posts' standing note).
const CHARTERS_SHOWN = 2;
function foldTail(items, n, isOn, label, row) {
  const head = items.slice(0, n), rest = items.slice(n);
  return `<div class="acts">${head.map(row).join('')}</div>${rest.length ? `<details class="more"${rest.some(isOn) ? ' open' : ''}><summary>${label} (${rest.length})</summary><div class="acts">${rest.map(row).join('')}</div></details>` : ''}`;
}

function tradeTab(v, inCourt = false) {
  const t = v.trade;
  if (!t) return inCourt ? '' : '<h2>Trade</h2>';
  const rivals = (list) => (list.length ? ` <small>others: ${list.map((x) => `${esc(x.name)} ${x.share}%`).join(', ')}</small>` : '');
  const GOOD = { grain: 'grain', timber: 'timber', wool: 'wool', oil: 'oil', wine: 'wine', salt: 'salt', fish: 'fish', iron: 'iron', horses: 'horses', furs: 'furs', amber: 'amber', cloth: 'cloth', alum: 'alum', glass: 'glass', sugar: 'sugar', silk: 'silk', spice: 'spice', paper: 'paper' };
  const ventureOn = (id, g) => plan.venture?.route === id && plan.venture?.gold === g;
  const page = sub.trade;
  return `${inCourt ? '' : '<h2>Trade</h2>'}${subNav('trade', [['routes', 'Routes'], ['posts', `Posts (${t.posts.length} of ${t.maxPosts})`], ['sway', 'Influence']])}
    <p>${icon('gold')} ${t.income.total} a half-year in all; ${t.income.routes} of it from the routes.</p>
    ${page === 'routes' ? `<section class="box"><h3>The routes</h3>
      ${t.routes.map((r) => `<details class="route ${r.cut ? 'cut' : ''}" ${plan.venture?.route === r.id || plan.lane === r.id ? 'open' : ''}><summary class="rhead"><b>${esc(r.name)}</b><span>${r.cut ? '<span class="bad">cut</span>' : `${r.share ? `yours ${r.share}% · ` : ''}${icon('gold')} ${r.pays}`}</span></summary>
        <small>${r.goods.map((g) => GOOD[g]).join(', ')} · hubs ${r.hubs.map((h) => `${esc(h.name)} (${esc(h.holder)})`).join(', ')}</small>
        ${r.cut ? `<small class="bad">${esc(r.cut.why)}</small>` : `<div class="share"><span style="width:${Math.min(100, r.share)}%"></span></div><small>${r.share ? `your share ${r.share}%: ${r.mine} gold a half-year` : 'no share yet: hold a hub on it, or sway one with a post or a marriage'}</small>`}
        ${laneLine(r, t)}
        ${!r.cut ? `<div class="seg stakes">${t.stakes.map((g) => `<button data-act="venture" data-route="${r.id}" data-gold="${g}" class="${ventureOn(r.id, g) ? 'on' : ''}" ${t.ventures.length >= t.maxVentures ? 'disabled' : ''}>${ventureOn(r.id, g) ? '✓ ' : ''}Stake ${g}</button>`).join('')}</div>` : ''}
      </details>`).join('')}
      <p class="hint">Tap a route for its goods and hubs, to put ships or caravans on it, or to stake a venture.</p>
      <p class="hint">A venture comes home in ${t.ventureYears} year with the route's profit; if the route is cut by then, ${t.ventureCut}% of the stake; pirates take a share one time in ${Math.round(100 / t.piracy)}. At most ${t.maxVentures} at sea.</p>
      ${t.ventures.length ? `<h4>At sea</h4><ul>${t.ventures.map((x) => `<li>${esc(x.route)}: ${x.gold} gold, home ${esc(x.back)}</li>`).join('')}</ul>` : ''}
    </section>` : ''}
    ${page === 'posts' ? `<section class="box"><h3>Trading posts (${t.posts.length} of ${t.maxPosts})</h3>
      ${t.posts.length ? `<div class="acts">${t.posts.map((p) => postLine(p, v, rivals)).join('')}</div>` : '<p class="empty">No posts abroad yet.</p>'}
      <details class="why"><summary class="hint">How posts grow and where they open</summary><p class="hint">A post grows: a fondaco, then a quarter. Each level sways its hub and the land around it more; a new post sways half what a fondaco does. A post opens at a hub within ${t.postReach} days' road of your land, or anywhere down a route that runs through one of your fondachi or quarters.</p></details>
      ${t.open.length && t.posts.length < t.maxPosts ? `<h4>Open a post (${t.postCost} gold)</h4>${foldTail(t.open, 6, (o) => o.id === plan.post, 'More hubs within reach', (o) => `<button data-act="plan" data-kind="post" data-id="${o.id}" class="${plan.post === o.id ? 'on' : ''}">${plan.post === o.id ? '✓ ' : ''}${esc(o.name)} <small>${o.gain > 0 ? `about ${o.gain} gold a year as the routes stand, ${o.payback} ${o.payback === 1 ? 'year' : 'years'} to pay back` : 'no route gold here as the routes stand'}; held by ${esc(o.holder)}${o.via ? `; down the route from your post at ${esc(o.via)}` : ''}${o.rivals.length ? `; influence now: ${o.rivals.map((x) => `${esc(x.name)} ${x.share}%`).join(', ')}` : ''}</small></button>`)}`
        : t.posts.length >= t.maxPosts ? `<p class="hint">You keep as many posts as your ruler's diplomacy and authority allow.</p>` : '<p class="empty">No hub within reach is open to you.</p>'}
    </section>
    <section class="box"><h3>Charters</h3>
      ${t.charters.length ? `<ul>${t.charters.map((c) => `<li>${esc(c.name)}, until ${c.until}</li>`).join('')}</ul>` : ''}
      ${t.charterable.length ? `<p class="hint">A charter from a hub's holder doubles your weight there for ${t.charterYears} years; war with them breaks it.</p>${foldTail(t.charterable, CHARTERS_SHOWN, (c) => plan.charter === c.id, 'More hubs', (c) => `<button data-act="plan" data-kind="charter" data-id="${c.id}" class="${plan.charter === c.id ? 'on' : ''}">${plan.charter === c.id ? '✓ ' : ''}${esc(c.name)} <small>from ${esc(c.holder)}</small> <b>${t.charterCost} gold</b></button>`)}` : '<p class="empty">A charter can be bought only at a hub you already sway: open a post there first.</p>'}
    </section>
    <section class="box"><h3>Your hubs</h3>${t.hubs.length ? `<ul>${t.hubs.map((h) => `<li>${esc(h.name)}${h.sways ? ' <small>sways its neighbours</small>' : ' <small>sways its neighbours only while you keep a post abroad</small>'}</li>`).join('')}</ul>` : '<p class="empty">You hold no trade hub.</p>'}</section>` : ''}
    ${page === 'sway' ? `<section class="box"><h3>Your influence abroad</h3>
      ${t.sway.length ? `<p>It adds ${t.legacy} to your Legacy each half-year.</p><ul>${t.sway.slice(0, 12).map((x) => `<li>${esc(x.name)} (${esc(x.owner)}): ${x.share}%${rivals(x.rivals)}</li>`).join('')}</ul>` : '<p class="empty">You hold no influence beyond your borders. Posts abroad and marriages bring it.</p>'}
      <p class="hint">${esc(t.rule)}</p>
    </section>` : ''}`;
}

// ---------------------------------------------------------------------------------------
// The grip's working, the end, the menu, the report.
function gripSheet() {
  // FRAME-phase3 B (approved 2026-12-08): authority against load, what is wavering and what to do
  // about it, first; the full working (each year's sum, every province's weight, the vassals)
  // stays one tap away, as DESIGN §6 asks ("the grip is never simplistic"). It was 245 to 601
  // words for 3 controls.
  const g = grip(state);
  const w = g.winter;
  const d = V.dynasty?.succession;
  const L = g.lines;
  const fold = (title, body, open = false) => `<details class="box fold"${open ? ' open' : ''}><summary><h3>${title}</h3></summary>${body}</details>`;
  const rises = (p) => (p.rise ? `<b class="bad">${p.rise}%</b>` : '–') + (p.riseNext > p.rise ? ` <small class="bad">→ ${p.riseNext}%</small>` : '');
  // What wavers: provinces that may rise now or soon, and vassals that may break away.
  const shaky = g.provinces.filter((p) => p.rise || p.riseNext > p.rise);
  const breaking = g.bound.filter((b) => b.breaks);
  const wavering = shaky.length || breaking.length ? `<ul class="kv">${shaky.slice(0, 4).map((p) => `<li class="bad"><span>${esc(p.name)} <small>loyalty ${p.loyalty} → ${p.heading}</small></span><b>${p.rise ? `${p.rise}%` : `→ ${p.riseNext}%`}</b></li>`).join('')}${breaking.map((b) => `<li class="bad"><span>${esc(b.name)} <small>vassal, loyalty ${b.loyalty}</small></span><b>${b.breaks}%</b></li>`).join('')}</ul>
      <p class="hint">The chance each may rise or break away this half-year. Raise authority, keep the army at home, settle unruly land, or let distant land go.</p>`
    : '<p>Nothing wavers: no province is near rising and no vassal near breaking away.</p>';
  const vassals = g.bound.length ? fold(`Vassals <small>${g.bound.length}</small>`, `<ul>${g.bound.map((b) => `<li>${esc(b.name)}, ${b.provinces} ${b.provinces === 1 ? 'province' : 'provinces'}: loyalty <b>${b.loyalty}</b>. <small>${b.loyalty >= L.attack ? 'Marches with you to attack and to defend.' : b.loyalty >= L.defend ? `Marches to defend you; to attack only at ${L.attack}.` : `Will not march for you under ${L.defend}.`}${b.breaks ? ` <span class="bad">May break away: ${b.breaks}% a half-year.</span>` : ` Breaks away only under ${L.rise}.`}</small></li>`).join('')}</ul>`) : '';
  return `<h2>The realm</h2>
    <p class="${g.margin < 0 ? 'bad' : ''}">Authority <b>${g.authority}</b> carries a load of <b>${g.load}</b>: ${g.margin >= 0 ? `${g.margin} to spare` : `${-g.margin} over`}.</p>
    ${wavering}
    ${d ? `<p>${ifDied(d)} <button class="chip small" data-tab="family">The family</button></p>` : ''}
    ${fold('How authority moves', `<p>Where authority runs short, loyalty falls and provinces break away, most of all when a ruler dies. Each year, at winter: +${w.base} the throne, +${w.stewardship} stewardship, +${w.holy} holy places, ${w.taxes >= 0 ? '+' : ''}${w.taxes} taxes, ${w.pull} the pull back toward a resting level. Victories, gifts and good marriages add; defeats and refusing a holy war take away.</p>${d ? `<p class="hint">${esc(d.words)}</p>` : ''}`)}
    ${fold(`Every province <small>${g.provinces.length}</small>`, `<p class="hint">Nearest to rising first. Under loyalty ${L.rise} a province may rise each half-year, ${L.perPoint} in 100 more for every point below; the capital never does. The arrow is where loyalty is heading. ${esc(g.brake.words)} Now ×${g.brake.factor}.</p>
    <table class="tbl realm"><tr><th>Province</th><th>Loyalty</th><th>Rises</th></tr>
    ${g.provinces.map((p) => `<tr class="${p.rise ? 'risk' : ''}"><td><b>${esc(p.name)}</b>${p.capital ? ' <small>capital</small>' : ''}${p.occupied ? ` <small class="bad">held by ${esc(p.occupied)}</small>` : ''}
      <small>wealth ${p.wealth}, walls ${p.walls}, buildings ${p.built} of ${p.slots}${p.raising ? `, ${esc(BLD[p.raising])} rising` : ''}</small>
      <small>weight ${p.cost}: ${[p.parts.distance && `distance ${p.parts.distance}`, p.parts.faith && `faith ${p.parts.faith}`, p.parts.culture && `culture ${p.parts.culture}`, p.parts.fresh && `newly taken ${p.parts.fresh}`].filter(Boolean).join(', ') || 'home'}</small></td>
      <td>${p.loyalty} <small>→ ${p.heading}</small></td><td>${rises(p)}</td></tr>`).join('')}</table>`)}
    ${vassals}
    <button class="primary" data-act="close">Close</button>`;
}
function endTab(v) {
  const S = v.summary;
  const why = { era: 'Your house came through the century.', capital: 'Your capital fell.', extinct: 'Your line ended.', deposed: 'Your ruler was deposed.', usurped: 'Your governor took the capital, and the throne with it.' }[v.ended.why];
  const head = v.great ? 'A great house' : v.won ? 'A Legacy that lasts' : 'The century is done';
  const sub = v.great ? `${esc(S.house)} stands among the three first houses of the Middle Sea.` : v.won ? `${esc(S.house)} has won its place in the century.` : `${esc(why)}`;
  const tile = (big, label, small = '') => `<div class="tile"><b>${big}</b><span>${label}</span>${small ? `<small>${small}</small>` : ''}</div>`;
  const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  return `<section class="finale ${v.won ? 'won' : 'lost'}">
    ${v.won ? '<div class="petals" aria-hidden="true">' + Array.from({ length: 18 }, (_, i) => `<i style="--i:${i}"></i>`).join('') + '</div>' : ''}
    <p class="years">${S.from} to ${S.to}</p>
    <h2>${head}</h2>
    <p class="lede">${sub}${v.won ? ` ${esc(why)}` : ''}</p>
    <figure class="finale-map"><canvas class="thumb" data-held="${S.painted.held.join(',')}" data-bound="${S.painted.bound.join(',')}" role="img" aria-label="Your realm in ${S.painted.year}: ${S.painted.held.length} provinces"></canvas>
      <figcaption>${S.land.end ? `${esc(S.house)} in ${S.to}: ${pl(S.land.end, 'province', 'provinces')}${S.land.bound ? `, and ${pl(S.land.bound, 'realm', 'realms')} bound to it` : ''}.` : S.painted.held.length ? `${esc(S.house)} in ${S.painted.year}, as ${esc(S.painted.ruler || 'its ruler')} died: ${pl(S.painted.held.length, 'province', 'provinces')}. It held none at the end.` : `${esc(S.house)} held no land at the end.`}</figcaption></figure>
    <div class="tiles">
      ${tile(v.legacy.toFixed(2), 'Legacy', `a win needs ${v.winNeeds.legacy}`)}
      ${tile(`${v.rung}<small>/${v.of}</small>`, 'on the ladder', `a win needs the top ${v.winNeeds.rung}`)}
      ${tile(`${S.land.start} → ${S.land.end}`, 'provinces', `most ${S.land.most}; ${S.land.gained} taken in war`)}
      ${tile(`${S.wars.won}–${S.wars.lost}`, 'wars won and lost', `${S.wars.declared} you declared`)}
      ${tile(`${S.battles.won}–${S.battles.lost}`, 'battles won and lost')}
      ${tile(S.works.built + S.works.grew, 'levels of wealth', `${S.works.built} built, ${S.works.grew} grown; now ${S.wealth} in all`)}
      ${tile(S.works.raised, 'buildings raised', `${S.works.walls} walls built`)}
      ${tile(S.works.learned, 'advances learned', `${pl(S.works.posts, 'trading post', 'trading posts')} founded`)}
      ${tile(S.reigns, S.reigns === 1 ? 'reign' : 'reigns', S.land.lostToRevolt ? `${pl(S.land.lostToRevolt, 'province', 'provinces')} lost to risings` : 'no province lost to a rising')}
    </div>
    ${aimsBox(v)}
    <div class="stack">
      <button data-tab="family">The chronicle <small>every reign, with its map and its deeds</small></button>
      <button data-tab="diplo">The houses <small>where every house ended</small></button>
      <button data-tab="menu">Keep this game <small>save it to a file or copy its code</small></button>
      <button class="primary" data-act="new">Play again as Sicily</button>
      <button data-act="choose">Choose a house</button>
    </div></section>`;
}
function aimsBox(v) {
  if (!v.objectives?.length) return '';
  // After the century an aim is met or it is not; before, an unmet one is still open.
  const done = !!v.ended;
  return `<section class="box"><h3>Your aims</h3><ul class="aims">${v.objectives.map((o) => { const lost = o.failed || (done && !o.met); return `<li class="${o.met ? 'good' : lost ? 'bad' : ''}">${o.met ? '✓' : lost ? '✗' : '○'} ${esc(o.text)}<small>${o.failed ? 'lost: it was not held all century' : o.met ? (done ? `met: +${o.legacy} Legacy` : `met as things stand: +${o.legacy} Legacy at the end`) : done ? `not met. ${esc(inHistory(o.why))}` : esc(inHistory(o.why))}</small></li>`; }).join('')}</ul></section>`;
}
// The century's tally (FRAME-century D), for the author's report: kept beside the save on this
// device, never in the game's state, so no rule or number moves. A sitting starts when a season
// is ended more than an hour after the last.
const TALLY_KEY = 'middlesea.tally';
const tallyId = () => (state ? `${state.seed}:${state.player}` : null);
function tallyNow() { const t = lsGet(TALLY_KEY); try { const x = t ? JSON.parse(t) : null; return x && x.id === tallyId() ? x : null; } catch { return null; } }
function tallied(waited, seasons, stop) {
  const now = Date.now();
  const x = tallyNow() || { id: tallyId(), hand: 0, waited: 0, waits: 0, stops: {}, sittings: 0, last: 0 };
  if (now - x.last > 3600000) x.sittings++;
  x.last = now; x.hand++;
  if (waited) { x.waits++; x.waited += seasons - 1; if (stop) x.stops[stop.why] = (x.stops[stop.why] || 0) + 1; }
  lsSet(TALLY_KEY, JSON.stringify(x));
}
function tallyBox() {
  const x = tallyNow();
  if (!x) return '';
  const why = { card: 'a decision', matter: 'a matter due', war: 'a war begun', land: 'land threatened' };
  const stops = Object.entries(x.stops).map(([k, n]) => `${n} at ${why[k] || k}`).join(', ');
  return `<section class="box"><h3>This game so far</h3><p>${x.hand} ${x.hand === 1 ? 'season' : 'seasons'} ended by hand and ${x.waited} passed waiting, over ${x.sittings} ${x.sittings === 1 ? 'sitting' : 'sittings'}.${x.waits ? ` ${x.waits} ${x.waits === 1 ? 'wait' : 'waits'}${stops ? `, stopped early ${stops}` : ', none stopped early'}.` : ''}</p>
    <p class="hint">For your report on the century. A sitting begins when you come back after an hour away. Kept on this device only.</p></section>`;
}
/** What the game changes and who made what is in it (src/data/notes.text.js). */
function notesSheet() {
  return `<h2>Notes and credits</h2>${NOTES.map(([h, ps]) => `<h3>${esc(h)}</h3>${ps.map((p) => `<p>${esc(p)}</p>`).join('')}`).join('')}
    <button class="primary" data-act="close">Close</button>`;
}
function menuTab() {
  const v = V;
  return `<h2>Menu</h2>${aimsBox(v)}${tallyBox()}
    <p>Legacy so far ${v.legacy.toFixed(2)} (a win needs ${v.winNeeds.legacy} and a rung in the top ${v.winNeeds.rung}); rung ${v.rung} of ${v.of}.${v.hard ? ` Difficulty: ${HARD[v.hard].toLowerCase()}.` : ''} Zeal: Latin ${r0(v.zeal.latin)}${v.zealRest?.latin ? ` (no crusade before ${v.zealRest.latin})` : ''}, Sunni ${r0(v.zeal.sunni)}${v.zealRest?.sunni ? ` (no jihad before ${v.zealRest.sunni})` : ''}.</p>
    <div class="stack">
    ${cloudOn() ? '<button data-act="saves">Saves in your account <small>every turn is saved there; three slots by hand</small></button>' : ''}
    <button data-act="save-file">Save to a file</button>
    ${canShareFiles() ? '<button data-act="share-file">Share the save <small>send it to another app</small></button>' : ''}
    <button data-act="export">Copy a save code</button>
    <button data-act="load-file">Load a save file</button>
    <button data-act="load-code">Paste a save code</button>
    <button data-act="notes">Notes and credits</button>
    <button data-act="quit">Back to the title</button>
  </div>
  <p class="hint">Saves live in this browser on this device. A save file moves a game anywhere and cannot be cut short; a save code is the same text, for pasting.</p>
  ${themePick()}`;
}
/** The page by day or by night (src/ui/theme.js): as the phone is set, or fixed. Kept on this
 *  device, not in the save. */
function themePick() {
  const t = themeChosen();
  return `<h3>The page</h3><div class="seg">${[['auto', 'As the phone'], ['light', 'Light'], ['dark', 'Dark']].map(([id, l]) => `<button class="${t === id ? 'on' : ''}" data-act="theme" data-theme="${id}">${l}</button>`).join('')}</div>`;
}
function reportList(rec) {
  const evs = rec.events;
  if (!evs.length) return '<p class="empty">A quiet season.</p>';
  return `<ul class="report">${fold(evs).map((e) => { const [t, tone] = say(e, name); return `<li class="${tone}${e.news ? ' news' : ''}">${esc(t)}</li>`; }).join('')}</ul>`;
}
/** What stopped a year's wait, in words (FRAME-century B). */
function stopWords(a) {
  if (a.why === 'card') return 'A decision waits on you.';
  if (a.why === 'matter') return `A matter at court is decided this season: ${titleOf(view(state).matters.find((m) => m.key === a.key) || { kind: a.kind })}.`;
  if (a.why === 'war') return `War with ${a.foe} has begun.`;
  return a.held ? `${a.name} is held by ${a.held}.` : `${a.name} is under siege.`;
}
function waitReport(recs, stop, gold) {
  const when = (rec) => `${rec.t % 2 ? 'Summer' : 'Winter'} ${eraNow().start + Math.floor(rec.t / 2)}`;
  return `<h2>${stop ? 'Stopped after one season' : 'A year passes'}</h2>${stop ? `<p class="warn">${esc(stopWords(stop))}</p>` : ''}
    ${recs.map((r) => `<h3>${when(r)}</h3>${reportList(r)}`).join('')}
    ${gold ? `<p>Treasury: ${gold[0]} gold, now ${gold[1]}.</p>` : ''}
    <button class="primary" data-act="close">${stop ? 'See to it' : 'Continue'}</button>`;
}
function report(rec) {
  return `<h2>${rec.t % 2 ? 'Summer' : 'Winter'} ${eraNow().start + Math.floor(rec.t / 2)}</h2>${reportList(rec)}<button class="primary" data-act="close">Continue</button>`;
}
function fail(err) {
  console.error(err);
  modal = `<h2>Something went wrong</h2><p>${esc(err?.message || err)}</p>
    <p>Your game was saved before this turn. Save it to a file, then reload:</p>
    ${state ? '<button class="primary" data-act="save-file">Save to a file</button>' : ''}
    <button data-act="close">Close</button>`;
  render();
}

// ---------------------------------------------------------------------------------------
// Saves as files and codes (the author, 2026-12-02: "We need to make copying a save easier to
// handle"): a file cannot be cut short the way a pasted code can.
const saveName = () => `middle-sea-${(V?.realm?.name || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${V?.year || ''}${V?.season === 'summer' ? 's' : 'w'}.txt`;
function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const canShareFiles = () => { try { return !!navigator.canShare?.({ files: [new File(['x'], 'x.txt', { type: 'text/plain' })] }); } catch { return false; } };
function pickFile() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.txt,text/plain';
  input.addEventListener('change', () => { const f = input.files?.[0]; if (f) later(async () => loadSave(await f.text())); });
  input.click();
}
/** The saves in the player's account: the autosave and three slots, each to load or save over. */
function savesSheet() {
  const by = Object.fromEntries(cloudSaves.map((c) => [c.name, c]));
  const label = { auto: 'Autosave', one: 'Slot one', two: 'Slot two', three: 'Slot three' };
  const ago = (at) => { const m = Math.round((Date.now() - at) / 60000); return m < 2 ? 'just now' : m < 90 ? `${m} minutes ago` : m < 48 * 60 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`; };
  return `<h2>Saves in your account</h2><p class="hint">Kept with your Claude account, so a game started on one device continues on another. Nobody else can see them.</p>
    <ul class="saves">${SLOTS.map((n) => { const c = by[n]; return `<li><b>${label[n]}</b> ${c ? `${esc(c.house)}, ${esc(c.when)} <small>${ago(c.at)}</small>` : '<small>empty</small>'}
      <span class="slot-acts">${c ? `<button data-act="slot-load" data-slot="${n}">Load</button>` : ''}${state && n !== 'auto' ? `<button data-act="slot-save" data-slot="${n}">Save here</button>` : ''}</span></li>`; }).join('')}</ul>
    <button data-act="close">Close</button>`;
}
async function loadSave(text) {
  state = await readCode(text); save(); tab = 'map'; modal = null; mapView = null; plan = {}; standing = {}; sel = null;
}
/** Work that waits on the browser (compression, files, the clipboard): done, then drawn; a
 *  failure is shown, not thrown. */
function later(fn) {
  Promise.resolve().then(fn).catch((err) => { banner = err?.message || String(err); }).finally(() => render());
}

// ---------------------------------------------------------------------------------------
// Input.
function campaignOf(key) { plan.campaign ||= {}; return (plan.campaign[key] ||= { ...(V.wars.find((w) => w.key === key)?.orders || {}) }); }
app.addEventListener('input', (e) => { const f = e.target.dataset?.cfield; if (f && f !== 'start' && creator) creator[f] = e.target.value; });
// A deal's gold and tribute sliders: the figure moves as the bar does, the reckoning when it is let go.
app.addEventListener('input', (e) => { const d = e.target.dataset; if (d?.deal) { const b = app.querySelector(`[data-show="${d.deal}-${d.from}"]`); if (b) b.textContent = e.target.value; } });
app.addEventListener('input', (e) => { const d = e.target.dataset; if (d?.split) { splitPart = +e.target.value; const b = app.querySelector('[data-show="split"]'); if (b) b.textContent = men((d.split * splitPart) / 100); for (const x of app.querySelectorAll('[data-part]')) x.dataset.part = splitPart; } });
app.addEventListener('change', (e) => { const d = e.target.dataset; if (d?.deal && ledgerOpen) { setMoney(d.deal, d.from, +e.target.value); modal = houseSheet(view(state), ledgerOpen); render(); } });
app.addEventListener('change', (e) => {
  const seat = e.target.dataset?.ctarget;
  if (seat) { plan.council ||= {}; plan.council.tasks ||= {}; const cur = plan.council.tasks[seat] ?? V.council.seats.find((x) => x.seat === seat).task; plan.council.tasks[seat] = { ...(cur || {}), at: e.target.value || null }; render(); }
});
app.addEventListener('change', (e) => { const f = e.target.dataset?.cfield; if (['start', 'kingdom', 'pid'].includes(f) && creator) { creator[f] = e.target.value; if (f === 'kingdom') creator.pid = null; modal = creatorSheet(); title(); } });
app.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act],[data-tab],[data-action],[data-set],[data-stand],[data-commit],[data-stance],[data-lead],[data-take],[data-mode],[data-zoom],[data-cset],[data-cstep],[data-look],[data-hard]');
  if (!t || busy) return;
  if (t.dataset.act === 'scrim' && (e.target !== t || openCards(V || {}).length && modal && modal.includes('data-act="card"'))) return;   // a tap inside the sheet, or past a card that must be answered
  busy = true;
  try {
    const ds = t.dataset;
    lensOpen = ds.act === 'lens' && !lensOpen;   // any other tap folds the lens list away
    if (ds.cset) { creator[ds.cset] = ds.val; modal = creatorSheet(); }
    else if (ds.hard) { pending.hard = Number(ds.val); modal = aimsSheet(); }
    if (ds.look) { const g = founderGenes(creator), n = Number(ds.n), i = g[ds.look] % n; creator.look = { ...(creator.look || {}), [ds.look]: Math.max(0, Math.min(n - 1, i + Number(ds.d))) }; modal = creatorSheet(); }
    else if (ds.cstep) { creator[ds.cstep] += Number(ds.d); modal = creatorSheet(); }
    else if (ds.tab === 'trade') { tab = 'court'; sub.court = 'trade'; if (ds.page) sub.trade = ds.page; sel = null; if (t.closest('.sheet')) modal = null; }
    else if (ds.tab) { tab = ds.tab; if (ds.page && sub[ds.tab]) sub[ds.tab] = ds.page; sel = null; if (t.closest('.sheet')) modal = null; }
    else if (ds.mode) { mode = ds.mode; }
    else if (ds.zoom) {
      if (ds.zoom === 'home') mapView.centre(middleOf(state.realms[state.player].capital), 40);
      else mapView.zoomAt(ds.zoom === 'in' ? 1.5 : 1 / 1.5, mapView.w / 2, mapView.h / 2, false);
    }
    else if (ds.set) { plan[ds.set] = ds.set === 'piety' ? !!ds.val : ds.val; }
    else if (ds.stand) { standing[ds.stand] = ds.stand === 'hire' ? ds.val === 'true' : ds.val; }
    else if (ds.commit) { campaignOf(ds.commit).commit = ds.val; }
    else if (ds.stance) { campaignOf(ds.stance).stance = ds.val; }
    else if (ds.lead) { campaignOf(ds.lead).lead = ds.val; }
    else if (ds.take) { campaignOf(ds.take).take = ds.val; }
    else if (ds.action && openCards(V).length) { modal = cardSheet(V); }
    else if (ds.action) {
      const d = decisions(), gold0 = V.realm?.gold;
      const season = (dec) => {
        const input = { decisions: dec };
        if (Object.keys(standing).length) input.standing = standing;
        const { state: next, record } = advance(state, input);
        state = next; plan = { tax: d.tax }; standing = {};
        return record;
      };
      const recs = [season(d)];
      let stop = null;
      if (ds.action === 'wait' && !state.ended) {
        const v2 = view(state);
        // The second season is played only if it asks nothing: no card, no matter due, no war
        // begun, no land besieged or held. Otherwise the wait stops and the screen opens on it.
        if (v2.realm && v2.attention.length) stop = v2.attention[0];
        else if (v2.realm) recs.push(season({ tax: d.tax }));
      }
      save(); tallied(ds.action === 'wait', recs.length, stop);
      if (armySel && !(state.armies || []).some((a) => a.id === armySel)) armySel = null;
      lastReport = recs.at(-1); sel = null;
      const after = view(state);
      modal = ds.action === 'wait' ? waitReport(recs, stop, after.realm ? [gold0, after.realm.gold] : null) : report(recs[0]);
      afterStop = stop && stop.why !== 'card' ? stop : null;
    } else {
      const act = ds.act;
      if (act === 'choose') { modal = picker(); }
      else if (act === 'newgame') { eraPick = ds.era || eraPick || 'era1100'; chooseEra(eraPick); creator = null; modal = newGameSheet(); }
      else if (act === 'create') { creator ||= { start: foundable()[0]?.id || 'aragon', house: '', name: '', sex: 'm', mar: 5, stw: 5, dip: 5, age: 'settled', portrait: 1 }; modal = creatorSheet(); }
      else if (act === 'reface') { creator.portrait++; creator.look = {}; modal = creatorSheet(); }
      else if (act === 'found') {
        const c = creator;
        const ks = kingdoms(), king = ks.find((x) => x.id === c.kingdom) || ks[0];
        const lord = c.mode === 'lord' ? { kingdom: king.id, pid: (king.provinces.find((x) => x.id === c.pid) || king.provinces[0]).id } : null;
        pending = { start: lord ? lord.kingdom : c.start, lord, founder: { house: c.house, name: c.name, sex: c.sex, mar: c.mar, stw: c.stw, dip: c.dip, age: c.age, portrait: c.portrait, genes: founderGenes(c) }, aims: [] };
        modal = aimsSheet();
      }
      else if (act === 'new') { eraPick = 'era1100'; state = newGame({ seed: (Math.random() * 2 ** 31) >>> 0, start: 'sicily', tutorial: true }); tab = 'map'; modal = null; plan = {}; standing = {}; sel = null; mapView = null; save(); }
      else if (act === 'pick') { pending = { start: ds.house, aims: [] }; modal = aimsSheet(); }
      else if (act === 'aim-pick') { pending.aims = pending.aims.includes(ds.id) ? pending.aims.filter((x) => x !== ds.id) : [...pending.aims, ds.id].slice(0, 3); modal = aimsSheet(); }
      else if (act === 'begin') {
        state = newGame({ seed: (Math.random() * 2 ** 31) >>> 0, start: pending.start, founder: pending.founder || null, objectives: pending.aims, lord: pending.lord || null, hard: pending.hard || 0, era: eraPick });
        pending = null; tab = 'map'; modal = null; plan = {}; standing = {}; sel = null; mapView = null; save();
      }
      else if (act === 'continue') { const n = newest(); if (n?.cloud) later(() => loadSave(n.cloud.code)); else { state = load(); tab = 'map'; mapView = null; } }
      else if (act === 'notes') { modal = notesSheet(); }
      else if (act === 'saves') { modal = savesSheet(); }
      else if (act === 'slot-save') { const s = state, name = ds.slot; later(async () => { const ok = await cloudPut(name, entryOf(s, await toCodeZ(s))); cloudSaves = await cloudList(); banner = ok ? 'Saved to your account.' : `Not saved to your account (${cloudError()}).`; modal = savesSheet(); }); }
      else if (act === 'slot-load') { const c = cloudSaves.find((x) => x.name === ds.slot); if (c) later(() => loadSave(c.code)); }
      else if (act === 'close' || act === 'scrim') {
        modal = null;
        if (afterStop) { const a = afterStop; afterStop = null; if (a.why === 'matter') { tab = 'court'; sub.court = 'matters'; } else if (a.why === 'war') tab = 'war'; else { tab = 'map'; sel = a.id; } }
        if (state && openCards(view(state)).length) modal = cardSheet(view(state));
      }
      else if (act === 'card') {
        plan.cards ||= {};
        const land = plan.land?.[ds.key];
        plan.cards[ds.key] = ds.id === 'annex' && land?.length ? `annex:${land.join(',')}` : ds.id === 'ransom' && land?.length ? `ransom:${land.join(',')}` : ds.id;
        modal = cardSheet(view(state));
      }
      else if (act === 'lpage') { ledgerPage = ds.id; }
      else if (act === 'fpage') { familyPage = ds.id; }
      else if (act === 'treeman') { modal = personSheet(V.tree, Number(ds.id), { face: treeFace(V), esc }); }
      else if (act === 'treenow') { app.querySelector('#tree-now, .branch:last-of-type')?.scrollIntoView({ block: 'start' }); return; }
      else if (act === 'sub') { sub[ds.tabId] = ds.id; }
      else if (act === 'lfilter') { ledgerFilter = ds.id; }
      else if (act === 'lsort') { const P = LEDGER[ledgerPage]; const cur = ledgerSort?.page === ledgerPage ? ledgerSort : { key: P.sort, asc: !!P.cols.find((c) => c[0] === P.sort)?.[4] }; ledgerSort = { page: ledgerPage, key: ds.id, asc: cur.key === ds.id ? !cur.asc : !!P.cols.find((c) => c[0] === ds.id)?.[4] }; }
      else if (act === 'lhouse') { ledgerOpen = ds.id; modal = houseSheet(V, ds.id); }
      else if (act === 'dealitem') {
        const it = JSON.parse(decodeURIComponent(ds.it)), with_ = ledgerOpen;
        const items = plan.deal?.with === with_ ? plan.deal.items : [];
        const was = items.find((y) => itemKey(y) === itemKey(it));
        const rest = items.filter((y) => !SAME(y, it));
        plan.deal = { with: with_, items: was ? rest : [...rest, it] };
        if (!plan.deal.items.length) plan.deal = undefined;
        if (modal && ledgerOpen) modal = houseSheet(view(state), ledgerOpen);
      }
      else if (act === 'dealgold') { if (ds.clear) setMoney('gold', ds.clear, 0); setMoney('gold', ds.from, +ds.gold); if (modal && ledgerOpen) modal = houseSheet(view(state), ledgerOpen); }
      else if (act === 'dealtrib') { setMoney('tribute', ds.from, +ds.gold); if (modal && ledgerOpen) modal = houseSheet(view(state), ledgerOpen); }
      else if (act === 'dealyears') { const it = plan.deal?.items.find((y) => y.kind === 'tribute' && y.from === ds.from); if (it) setMoney('tribute', ds.from, it.gold, +ds.years); if (modal && ledgerOpen) modal = houseSheet(view(state), ledgerOpen); }
      else if (act === 'dealclear') { plan.deal = undefined; if (modal && ledgerOpen) modal = houseSheet(view(state), ledgerOpen); }
      else if (act === 'pact') { plan.pact = plan.pact?.with === ds.id && plan.pact?.kind === ds.kind ? undefined : { kind: ds.kind, with: ds.id }; if (modal && ledgerOpen) modal = houseSheet(view(state), ledgerOpen); }
      else if (act === 'cardland') {
        plan.land ||= {};
        const c = view(state).cards.find((x) => x.key === ds.key);
        let l = plan.land[ds.key] || c.land.filter((x) => x.chosen).map((x) => x.id);
        l = l.includes(ds.id) ? l.filter((x) => x !== ds.id) : [...l, ds.id].slice(-Number(ds.max));
        plan.land[ds.key] = l; modal = cardSheet(view(state));
      }
      else if (act === 'dismiss') { banner = null; }
      else if (act === 'unsel') { sel = null; }
      else if (act === 'grip') { modal = gripSheet(); }
      else if (act === 'gold') { tab = 'court'; sub.court = 'treasury'; sel = null; }
      else if (act === 'plan') {
        const k = ds.kind, id = ds.id;
        if (k === 'release') { const l = plan.release || []; plan.release = l.includes(id) ? l.filter((x) => x !== id) : [...l, id]; }
        else if (k === 'name') { const i = +id; plan.name = plan.name === i ? undefined : i; }
        else plan[k] = plan[k] === id ? undefined : id;
      }
      else if (act === 'famopen') { famOpen = famOpen === +ds.id ? null : +ds.id; }
      else if (act === 'fam') {
        const i = +ds.i, a = ds.a, to = ds.to || undefined, list = (plan.family || []).filter((x) => x.i !== i);
        const was = (plan.family || []).find((x) => x.i === i);
        plan.family = was && was.act === a && was.to === to ? list : [...list, { i, act: a, ...(to ? { to } : {}) }];
      }
      else if (act === 'unplan') { if (ds.kind === 'family') plan.family = (plan.family || []).filter((x) => x.i !== +ds.id); else if (ds.kind === 'release') plan.release = (plan.release || []).filter((x) => x !== ds.id); else if (ds.kind === 'piety') plan.piety = false; else plan[ds.kind] = undefined; }
      else if (act === 'army') { splitPart = 50; splitGuard = false; armySel = ds.id; sel = null; tab = 'map'; }
      else if (act === 'army-done') { armySel = null; }
      else if (act === 'army-hold') { (plan.armies ||= {})[armySel] = 'hold'; }
      else if (act === 'army-inside') { (plan.armies ||= {})[armySel] = 'inside'; }
      else if (act === 'army-guard') { splitGuard = !splitGuard; }
      else if (act === 'army-split' || act === 'army-leave') {
        const from = armySel, before = new Set(state.armies.map((x) => x.id)), res = splitArmy(state, from, Number(ds.part) / 100, splitGuard);
        if (!res.why) {
          state = res.state; splitPart = 50; splitGuard = false;
          const made = state.armies.find((x) => !before.has(x.id));
          if (act === 'army-leave') (plan.armies ||= {})[made.id] = 'inside'; else armySel = made.id;
          save();
        }
      }
      else if (act === 'army-join') {
        const res = joinArmies(state, armySel, ds.id);
        if (!res.why) { state = res.state; const left = new Set(state.armies.map((x) => x.id)); for (const k in plan.armies || {}) if (!left.has(k)) delete plan.armies[k]; if (!left.has(armySel)) armySel = ds.id; save(); }
      }
      else if (act === 'army-raise') {
        const before = new Set(state.armies.map((x) => x.id)), res = raiseArmy(state, ds.pid);
        if (!res.why) { state = res.state; armySel = state.armies.find((x) => !before.has(x.id)).id; sel = null; save(); }
      }
      else if (act === 'army-judge') { (plan.armies ||= {})[armySel] = null; }
      else if (act === 'cjudge') { plan.council ||= {}; plan.council.tasks ||= {}; plan.council.tasks[ds.seat] = null; }
      else if (act === 'ctask') { plan.council ||= {}; plan.council.tasks ||= {}; const cur = plan.council.tasks[ds.seat] ?? V.council.seats.find((x) => x.seat === ds.seat).task; plan.council.tasks[ds.seat] = { id: ds.id, at: cur?.id === ds.id ? cur.at : null }; }
      else if (act === 'appoint') { plan.council ||= {}; plan.council.appoint ||= {}; const id = ds.id || null; plan.council.appoint[ds.seat] = plan.council.appoint[ds.seat] === id ? undefined : id; }
      else if (act === 'venture') { const g = Number(ds.gold); plan.venture = plan.venture?.route === ds.route && plan.venture?.gold === g ? undefined : { route: ds.route, gold: g }; }
      else if (act === 'rebel') { plan.rebel = !plan.rebel; }
      else if (act === 'recruit') { plan.recruit = plan.recruit === ds.id ? undefined : ds.id; }
      else if (act === 'raise') { plan.raise = plan.raise?.at === ds.at && plan.raise.id === ds.id ? undefined : { at: ds.at, id: ds.id }; }
      else if (act === 'study') { plan.study = plan.study === ds.id ? undefined : ds.id; }
      else if (act === 'refill-all') { const hurt = V.army.regiments.filter((m) => m.refill && !(plan.disband || []).includes(m.id)).map((m) => m.id), l = plan.refill || [];
        plan.refill = hurt.every((id) => l.includes(id)) ? l.filter((x) => !hurt.includes(x)) : [...new Set([...l, ...hurt])]; }
      else if (act === 'refill') { const l = plan.refill || []; plan.refill = l.includes(ds.id) ? l.filter((x) => x !== ds.id) : [...l, ds.id]; }
      else if (act === 'disband') { const l = plan.disband || []; plan.disband = l.includes(ds.id) ? l.filter((x) => x !== ds.id) : [...l, ds.id]; }
      else if (act === 'guide-ok') { guideSeen = state.t; }
      else if (act === 'theme') { chooseTheme(ds.theme); if (mapView) mapView.base = null; }
      else if (act === 'guide-off') { try { localStorage.setItem('middlesea.guideOff', '1'); } catch { /* the guide just shows again */ } }
      else if (act === 'plan-war') { campaignOf(ds.war).plan = ds.id; }
      else if (act === 'aim') { const c = campaignOf(ds.war); c.target = c.target === ds.pid ? null : ds.pid; }
      else if (act === 'answer') { plan.answers ||= {}; plan.answers[ds.key] = plan.answers[ds.key] === ds.id ? undefined : ds.id; }
      else if (act === 'peace') { plan.peace = plan.peace === ds.war ? undefined : ds.war; }
      else if (act === 'quit') { state = null; modal = null; mapView = null; }
      else if (act === 'install') { install?.(); }
      else if (act === 'export') { later(async () => { const code = await toCodeZ(state); modal = `<h2>Save code</h2><p class="hint">${code.length.toLocaleString()} characters. A chat may cut a long code short; a save file cannot be.</p><textarea readonly rows="5">${esc(code)}</textarea><div class="stack"><button class="primary" data-act="copy-code">Copy it</button><button data-act="close">Done</button></div>`; }); }
      else if (act === 'copy-code') { const t = app.querySelector('.sheet textarea'); later(async () => { try { await navigator.clipboard.writeText(t.value); banner = 'The save code is copied.'; } catch { t.select(); banner = 'Select the code and copy it: this browser would not copy it for you.'; } }); }
      else if (act === 'save-file') { const name = saveName(); later(async () => { const code = await toCodeZ(state); let viaHost = false; try { viaHost = await hostSave(name, code); } catch (err) { if (err?.code === 'declined') { banner = 'Not saved.'; return; } } if (!viaHost) download(name, code); banner = `Saved as ${name}.`; }); }
      else if (act === 'share-file') { later(async () => { const f = new File([await toCodeZ(state)], saveName(), { type: 'text/plain' }); try { await navigator.share({ files: [f], title: 'Borrowed Crowns save' }); } catch (err) { if (err?.name !== 'AbortError') banner = 'This device would not share the file; save it to a file instead.'; } }); }
      else if (act === 'load-file') { pickFile(); }
      // No prompt(): a page on claude.ai cannot show one (it returns null at once).
      else if (act === 'load-code') { modal = '<h2>Paste a save code</h2><p class="hint">A code starts with MSEA. Line breaks from a chat do no harm.</p><textarea id="paste-code" rows="6" placeholder="MSEA2."></textarea><div class="stack"><button class="primary" data-act="load-pasted">Load it</button><button data-act="close">Cancel</button></div>'; }
      else if (act === 'load-pasted') { const code = app.querySelector('#paste-code')?.value?.trim(); if (code) later(() => loadSave(code)); }
    }
    render();
  } catch (err) { fail(err); } finally { busy = false; }
});
addEventListener('resize', () => { if (mapView && tab === 'map') { mapView.size(); mapView.draw(); } });
addEventListener('error', (e) => fail(e.error || e.message));
addEventListener('unhandledrejection', (e) => fail(e.reason));

installPrompt((go) => { install = go; if (!state) title(); });
applyTheme();
onThemeChange(() => { if (mapView) mapView.base = null; render(); });
render();
// On claude.ai, the saves in the player's account (cloud.js), shown once they are read.
cloudReady().then(async (ok) => { if (!ok) return; cloudSaves = await cloudList(); render(); });
registerSW({ onUpdate: (reload) => { banner = 'A new version is ready.'; modal = null; render(); app.querySelector('.banner')?.insertAdjacentHTML('beforeend', ' <button data-act="reload-now">Reload</button>'); app.querySelector('[data-act="reload-now"]')?.addEventListener('click', reload); } });

// For tools/smoke.mjs and tools/check-bundle.mjs: read-only access to the game.
globalThis.__game = { get state() { return state; }, MAP };
