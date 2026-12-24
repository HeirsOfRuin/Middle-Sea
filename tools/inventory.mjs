// The screen inventory (FRAME-phase3): how much each page asks a player to read, at phone size.
//   node tools/inventory.mjs [house = castile] [seed = 4] [--shots]
// Strategic play is run to 1105, 1150 and 1195 (a realm that falls stops the list), each state is
// loaded into the built game (dist/middle-sea.html; run `npm run build` first) as a save, and
// every tab and page is read: words in the page body (not the top bar or the tabs), visible
// controls, height in phone screens, folds. With --shots each page and each map mode is
// screenshotted to out/baseline/<year>-<page>.png, the look Phase 3 is compared with.
// The smoke's own player clicks the first button and can lose its realm, which is why the
// states come from the bot and not from clicking.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { newGame, advance, toCode } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
import { TEMPERS } from '../src/engine/policy.js';
import { launch } from './browser.mjs';
import { TABS } from './smoke.mjs';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const house = args[0] || 'castile', seed = Number(args[1] || 4), shots = process.argv.includes('--shots');
const YEARS = [1105, 1150, 1195];
const html = new URL('../dist/middle-sea.html', import.meta.url).pathname;
if (!existsSync(html)) { console.error('dist/middle-sea.html is missing: run npm run build'); process.exit(1); }
mkdirSync('out/baseline', { recursive: true });

const states = [];
let s = newGame({ seed, start: house, standing: TEMPERS.strategic });
for (const y of YEARS) {
  while (!s.ended && 1100 + (s.t >> 1) < y) s = advance(s, decide(s, 'strategic')).state;
  if (s.ended) break;
  const file = `out/baseline/${house}-${seed}-${y}.save.txt`;
  writeFileSync(file, toCode(s));
  states.push({ y, file });
}

const { browser, page } = await launch({ phone: true });
const measure = () => page.evaluate(() => {
  const m = document.querySelector('main.panel') || document.body;
  const t = m.innerText.replace(/\s+/g, ' ').trim();
  // Inside a closed fold a control is not seen, though Chromium still gives it a size.
  const vis = (e) => { const r = e.getBoundingClientRect(); const d = e.parentElement?.closest('details'); return r.width > 0 && r.height > 0 && !(d && !d.open && !(e.tagName === 'SUMMARY' && e.parentElement === d)); };
  return { words: t ? t.split(' ').length : 0, controls: [...m.querySelectorAll('button,input,select,summary')].filter(vis).length,
    screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1), folds: m.querySelectorAll('details').length };
});
const shoot = async (name) => { if (shots) await page.screenshot({ path: `out/baseline/${name}.png`, fullPage: true }); };

const rows = [];
for (const { y, file } of states) {
  await page.goto('file://' + html);
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-act="load-file"]')]);
  await fc.setFiles(file);
  await page.waitForTimeout(1000);
  // Cards that stop the year are left as they are: the pages behind them are what is measured.
  for (const sel of TABS) {
    await page.click(sel).catch(() => {}); await page.waitForTimeout(150);
    const tab = sel.match(/"(\w+)"/)[1];
    if (tab === 'map' && shots) {
      await page.click('[data-act="lens"]');
      const modes = await page.$$eval('[data-mode]', (bs) => bs.map((b) => b.dataset.mode));
      for (const m of modes) { if (!(await page.locator('[data-mode]').count())) await page.click('[data-act="lens"]'); await page.click(`[data-mode="${m}"]`); await page.waitForTimeout(250); await page.screenshot({ path: `out/baseline/${y}-map-${m}.png` }); }
    }
    const subs = await page.$$eval('.ledger-pages button', (bs) => bs.map((b) => ({ act: b.dataset.act, id: b.dataset.id, tabId: b.dataset.tabId, name: b.innerText.trim().replace(/\s*\(.*\)$/, '') })));
    for (const sub of subs.length ? subs : [{ name: '-' }]) {
      if (sub.act) { await page.locator(`.ledger-pages button[data-act="${sub.act}"][data-id="${sub.id}"]`).first().click(); await page.waitForTimeout(150); }
      // A page with pages of its own (the court's Trade page has Routes, Posts, Influence).
      const inner = sub.tabId ? await page.$$eval(`.ledger-pages button[data-tab-id]:not([data-tab-id="${sub.tabId}"])`, (bs) => bs.map((b) => ({ id: b.dataset.id, tabId: b.dataset.tabId, name: b.innerText.trim().replace(/\s*\(.*\)$/, '') }))) : [];
      for (const ip of inner.length ? inner : [null]) {
        if (ip) { await page.locator(`.ledger-pages button[data-tab-id="${ip.tabId}"][data-id="${ip.id}"]`).first().click(); await page.waitForTimeout(150); }
        await page.evaluate(() => scrollTo(0, 0));
        rows.push({ y, tab, page: ip ? `${sub.name}: ${ip.name}` : sub.name, ...(await measure()) });
        await shoot(`${y}-${tab}-${sub.id || 'page'}${ip ? `-${ip.id}` : ''}`);
      }
    }
  }
  // The realm sheet, behind the crown in the top bar.
  if (await page.locator('[data-act="grip"]').count()) {
    await page.click('[data-tab="map"]'); await page.click('[data-act="grip"]'); await page.waitForTimeout(200);
    const sheet = await page.evaluate(() => { const m = document.querySelector('.sheet'); if (!m) return null; const t = m.innerText.replace(/\s+/g, ' ').trim();
      return { words: t.split(' ').length, controls: [...m.querySelectorAll('button,input,select,summary')].filter((e) => { const d = e.parentElement?.closest('details'); return !(d && !d.open && !(e.tagName === 'SUMMARY' && e.parentElement === d)); }).length, screens: +(m.scrollHeight / innerHeight).toFixed(1), folds: m.querySelectorAll('details').length }; });
    if (sheet) { rows.push({ y, tab: 'realm sheet', page: '-', ...sheet }); await shoot(`${y}-realm-sheet`); }
  }
}
await browser.close();

console.log(`SCREEN INVENTORY  ${house}, seed ${seed}, strategic play; 390 x 844. Words in the page body.`);
console.log('year\ttab\tpage\twords\tcontrols\tscreens\tfolds');
for (const r of rows) console.log([r.y, r.tab, r.page, r.words, r.controls, r.screens, r.folds].join('\t'));
for (const { y } of states) { const rs = rows.filter((r) => r.y === y); console.log(`${y}: ${rs.length} pages, ${rs.reduce((a, r) => a + r.words, 0)} words`); }
if (states.length < YEARS.length) console.log(`the realm fell before ${YEARS[states.length]}`);
