// What tools/press.mjs photographs (the release kit). Each shot loads a real game: the saves in
// test/fixtures, played by the bot to mid-century.
import { readFileSync } from 'node:fs';
import { newGame, serialize } from '../src/engine/game.js';
import { drawMatters } from '../src/engine/matters.js';
const save = (f) => readFileSync(new URL(`../test/fixtures/${f}`, import.meta.url), 'utf8');
/** Jerusalem in 1120, the court with its moments in the tray. */
const jerusalem = () => { const s = newGame({ seed: 7, start: 'jerusalem' }); s.t = 40; s.matters = {}; drawMatters(s); return serialize(s); };
const open = async (page, f) => {
  await page.evaluate((t) => localStorage.setItem('middlesea.save', t), f === 'jerusalem' ? jerusalem() : save(f));
  await page.reload();
  await page.click('[data-act="continue"]');
  await page.waitForTimeout(400);
  for (let i = 0; i < 6 && await page.locator('.scrim button:not([disabled])').count(); i++) { await page.locator('.scrim button:not([disabled])').last().click(); await page.waitForTimeout(150); }
};
const tab = async (page, t) => { await page.click(`nav [data-tab="${t}"]`); await page.waitForTimeout(400); };
export default {
  site: 'dist/site',
  size: [390, 844],
  cover: 'docs/itch/cover.html',
  hide: ['.toast', '.guide'],
  shots: [
    { name: 'map-1347', async drive({ page }) { await open(page, 'v9-1347-save.json'); await tab(page, 'map'); } },
    { name: 'court', async drive({ page }) { await open(page, 'jerusalem'); await tab(page, 'court'); } },
    { name: 'houses', async drive({ page }) { await open(page, 'v9-1347-save.json'); await tab(page, 'diplo'); } },
    { name: 'family', async drive({ page }) { await open(page, 'v9-save.json'); await tab(page, 'family'); } },
    { name: 'map-1100', async drive({ page }) { await open(page, 'v9-save.json'); await tab(page, 'map'); } },
  ],
};
