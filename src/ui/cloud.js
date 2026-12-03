// Saves kept in the player's Claude account, when the game runs as a page on claude.ai (the
// author, 2026-12-02: "The save file didn't work very well. Maybe it's because of the html
// through the chat"). A game opened from a chat's file viewer cannot reliably download or pick
// a file, and a pasted code was cut short twice. On claude.ai the page has a private store for
// each person (`data/users/<id>/`, which nobody else can read, the page's owner included): the
// game writes its autosave there every turn and three slots by hand, so a game started on a
// phone continues on a computer. Anywhere else (a file, GitHub Pages) every call here answers
// null and the game keeps its saves in the browser, as before.
//
// One write at a time per save: a turn ended while the last save is still going waits for it,
// and only the newest state is written.

const host = () => { try { return globalThis.claude?.use ? globalThis.claude : null; } catch { return null; } };

let ready = null, db = null, uid = null, files = null;
/** Resolves true when saves can go to the player's account. Asked once; never throws. */
export function cloudReady() {
  if (ready) return ready;
  ready = (async () => {
    const c = host();
    if (!c) return false;
    try {
      const [d, u] = await Promise.all([c.use('db'), c.use('user')]);
      files = await c.use('downloads').catch(() => null);
      if (!d || !u) return false;
      const id = await u.id();
      if (!id) return false;
      db = d; uid = id;
      return true;
    } catch { return false; }
  })();
  return ready;
}
export const cloudOn = () => !!db;
// A document path has an even number of parts: `data/users/<id>` is itself a collection, so a
// save is `data/users/<id>/save-<slot>` (four parts). The first build wrote
// `data/users/<id>/saves/<slot>` (five), which the store refuses; no save ever reached an
// account that way, so nothing needs moving (the author's playtest, 2026-12-03).
export const slotPath = (id, name) => `data/users/${id}/save-${name}`;
const slot = (name) => db.doc(slotPath(uid, name));
export const SLOTS = ['auto', 'one', 'two', 'three'];

const pending = new Map(), busy = new Set();
/** Write a save to a slot: { code, house, when, at }. The newest asked wins. */
export function cloudPut(name, entry) {
  if (!db) return Promise.resolve(false);
  pending.set(name, entry);
  if (busy.has(name)) return Promise.resolve(true);
  busy.add(name);
  return (async () => {
    let ok = true;
    while (pending.has(name)) {
      const e = pending.get(name); pending.delete(name);
      try { await slot(name).set(e); } catch (err) { ok = false; lastError = err?.message || String(err); }
    }
    busy.delete(name);
    return ok;
  })();
}
let lastError = '';
export const cloudError = () => lastError;
/** Every slot that holds a save: [{ name, code, house, when, at }], newest first. */
export async function cloudList() {
  if (!db) return [];
  const out = [];
  for (const name of SLOTS) {
    try { const snap = await slot(name).get(); const d = snap.data?.(); if (d?.code) out.push({ name, ...d }); } catch { /* a slot that cannot be read is skipped */ }
  }
  return out.sort((a, b) => (b.at || 0) - (a.at || 0));
}
export async function cloudDelete(name) { if (db) { try { await slot(name).delete(); } catch { /* nothing to do */ } } }

/** A file offered through the page's host (claude.ai asks the viewer first); false if there is
 *  no such host, so the caller falls back to an ordinary download. Throws the host's refusal. */
export async function hostSave(filename, text) {
  await cloudReady();
  if (!files) return false;
  await files.save({ filename, data: new Blob([text], { type: 'text/plain' }) });
  return true;
}
