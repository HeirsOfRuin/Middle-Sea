// Drive the real page at phone size: node tools/smoke.mjs [dir]   (default: .)
//
// What it catches that no engine test can: a page that does not parse (two
// unescaped apostrophes blanked The Company), a button that does nothing, a
// modal eating every click, a screen that renders empty, buttons 650px tall,
// a layout that breaks at 390px (Touchline was never looked at on a phone),
// raw {tokens} on screen, console errors, a save that does not survive reload.
// It also proves PROGRESS through the UI: the clock must move on every turn.
//
// ---- ADAPT THESE to the game's screens (the rest is generic) ---------------
// ERA=1347 begins the Pestilence as the Mamluks (a house 1100 lacks, so a picker
// showing 1100's houses fails here) with the first three aims (npm run check runs both).
const AIM = '[data-act="aim-pick"]:not(.on):not([disabled])';
export const START = process.env.ERA === '1347'
  ? ['[data-act="newgame"][data-era="era1347"]', '[data-act="choose"]', '[data-act="pick"][data-house="mamluk"]', AIM, AIM, AIM, '[data-act="begin"]']
  : ['[data-act="new"]'];                             // clicks that begin a game
export const CLOCK = '.hud .turn';                    // element whose text is the game clock
export const TABS = ['[data-tab="map"]', '[data-tab="court"]', '[data-tab="war"]', '[data-tab="diplo"]', '[data-tab="family"]', '[data-tab="menu"]'];   // Trade is a page of the court (2026-12-08)
export const TURNS = Number(process.env.TURNS || 10);

/** Take one turn the way a player would; return true if the clock moved. */
export async function advanceOnce(page) {
  const before = (await page.locator(CLOCK).textContent())?.trim();
  const btn = page.locator('[data-action]:not([disabled])').first();
  if (!(await btn.count())) return false;
  await btn.click();
  // A card the year stops for must be answered (the first answer that can be given), then the
  // report closed; a turn that opened a card instead of ending is ended again.
  for (let g = 0; g < 8; g++) {
    if (await page.locator('.scrim [data-act="card"]').count()) { await page.locator('.scrim [data-act="card"]').first().click(); continue; }
    if (await page.locator('.scrim [data-act="close"]').count()) { await page.locator('.scrim [data-act="close"]').first().click(); continue; }
    if ((await page.locator(CLOCK).textContent())?.trim() === before && (await page.locator('[data-action]:not([disabled])').count())) { await page.locator('[data-action]:not([disabled])').first().click(); continue; }
    break;
  }
  if (await page.locator('[data-act="new"]').count()) return true; // the game ended: also progress
  return (await page.locator(CLOCK).textContent())?.trim() !== before;
}
// -----------------------------------------------------------------------------

import { newGame, advance, view, serialize } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
import { launch, serve, checker, overflow } from './browser.mjs';
import { mkdir } from 'node:fs/promises';

/** A save with the player at war and an army large enough to divide, played by the bot. */
function warSave(era) {
  for (let seed = 3; seed < 12; seed++) {
    let s = newGame({ seed, start: era === 'era1347' ? 'france' : 'byz', era });
    for (let i = 0; i < 60 && !s.ended; i++) {
      s = advance(s, decide(s, 'blob')).state;
      const v = view(s), a = v.armies.filter((x) => x.mine && !x.contingent);
      if (a.length && a.length < 3 && !a[0].split.why && v.wars[0]?.lead && !v.cards?.length) return serialize(s);
    }
  }
  return null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const SHOTS = process.env.SHOTS || 'out/shots';
  await mkdir(SHOTS, { recursive: true });
  const ck = checker();
  const { check } = ck;
  const { url, close } = await serve(process.argv[2] || '.');
  const { browser, page, errors } = await launch({ phone: true });
  const flush = (step) => { const e = [...new Set(errors.splice(0))]; check(`no errors: ${step}`, !e.length, e.slice(0, 4).join(' | ')); };

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${SHOTS}/0-title.png` });
  flush('load');
  check('title: no horizontal scroll', (await overflow(page)) <= 1);
  const tallest = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('button')].map((b) => b.getBoundingClientRect().height)));
  check('title: buttons are button-sized', tallest < 160, `${Math.round(tallest)}px tallest`);

  for (const sel of START) await page.click(sel, { timeout: 5000 });
  flush('start');
  let turns = 0;
  for (let i = 0; i < TURNS; i++) {
    if (!(await advanceOnce(page))) { check(`clock advanced on turn ${i + 1}`, false); break; }
    turns++;
    if (await page.locator('[data-act="new"]').count()) break;
  }
  check(`played ${turns} turns through the UI`, turns > 0);
  await page.screenshot({ path: `${SHOTS}/1-played.png` });
  flush('turns');

  for (const t of TABS) {
    if (!(await page.locator(t).count())) { check(`tab ${t} exists`, false); continue; }
    await page.click(t);
    const text = (await page.locator('#app').innerText()).trim();
    check(`tab ${t} renders`, text.length > 40, `${text.length} chars`);
    check(`tab ${t}: no horizontal scroll`, (await overflow(page)) <= 1);
    const raw = text.match(/\{[a-z_.]+\}|\bundefined\b|\bNaN\b|\[object Object\]/g);
    check(`tab ${t}: no raw tokens`, !raw, raw ? raw.slice(0, 3).join(' ') : '');
    await page.screenshot({ path: `${SHOTS}/tab-${t.replace(/\W+/g, '')}.png` });
  }
  flush('tabs');

  // The family tree (2026-12-29): the ruler heads it, and a face opens that person's sheet.
  if (await page.locator('[data-tab="family"]').count()) {
    await page.click('[data-tab="family"]');
    await page.click('[data-act="fpage"][data-id="tree"]');
    check('the tree draws', (await page.locator('.lineage .kin').count()) > 0);
    check('the tree: no horizontal scroll', (await overflow(page)) <= 1);
    await page.screenshot({ path: `${SHOTS}/tree.png` });
    await page.locator('.lineage .kin').first().click();
    check('a face opens its sheet', (await page.locator('.sheet .treeman').count()) === 1);
    await page.click('.sheet [data-act="close"]');
    if (await page.locator('[data-act="fpage"][data-id="family"]').count()) await page.click('[data-act="fpage"][data-id="family"]');
    flush('tree');
  }

  // Armies by hand (2026-12-29): a save with a war in it, one army divided, sent inside, and joined.
  const war = warSave(process.env.ERA === '1347' ? 'era1347' : 'era1100');
  if (war) {
    const kept = await page.evaluate(() => localStorage.getItem('middlesea.save'));
    const open = async (text) => { await page.evaluate((x) => localStorage.setItem('middlesea.save', x), text); await page.reload({ waitUntil: 'networkidle' }); if (await page.locator('[data-act="continue"]').count()) await page.click('[data-act="continue"]'); };
    await open(war);
    for (let i = 0; i < 6 && await page.locator('.scrim .sheet [data-act="close"]').count(); i++) await page.locator('.scrim .sheet [data-act="close"]').first().click();
    await page.click('[data-tab="war"]');
    check('the war page: no horizontal scroll', (await overflow(page)) <= 1);
    check('starve or storm can be chosen', (await page.locator('[data-take]').count()) === 3 || (await page.locator('[data-act="aim"]').count()) === 0);
    await page.screenshot({ path: `${SHOTS}/war.png`, fullPage: true });
    const count = () => page.locator('[data-tab="war"]').first().click().then(() => page.locator('.regs [data-act="army"]').count());
    const before = await count();
    await page.locator('.regs [data-act="army"]').first().click();
    await page.click('details.split summary');
    await page.screenshot({ path: `${SHOTS}/army.png`, fullPage: true });
    check('the army card: no horizontal scroll', (await overflow(page)) <= 1);
    await page.click('[data-act="army-split"]');
    check('a split makes an army', (await count()) === before + 1);
    await page.locator('.regs [data-act="army"]').first().click();
    await page.locator('[data-act="army-join"]').first().click();
    await page.waitForTimeout(200); await page.screenshot({ path: `${SHOTS}/joined.png` });
    check('joined, they are one again', (await count()) === before);
    await open(kept);
    flush('armies');
  }

  if (TABS[0]) await page.click(TABS[0]);
  const clock = (await page.locator(CLOCK).textContent().catch(() => ''))?.trim();
  await page.reload({ waitUntil: 'networkidle' });
  if (await page.locator('[data-act="continue"]').count()) await page.click('[data-act="continue"]');
  check('save survives a reload', (await page.locator(CLOCK).textContent().catch(() => ''))?.trim() === clock, clock);
  flush('reload');

  await browser.close();
  await close();
  console.log(`\n${ck.failures ? `${ck.failures} FAILURE(S)` : 'smoke clean'}. Screenshots in ${SHOTS}: look at them.`);
  process.exit(ck.failures ? 1 : 0);
}
