// The family tree (the author, 2026-12-29). Each reign is a branch: the ruler and those they
// married, then a rail down to the children, four to a row so a phone shows them whole. The rail
// runs on to the child who ruled next, who heads the next branch.
// Everything here is read from view().tree (src/engine/tree.js); nothing is worked out.
const PER_ROW = 4;
const chunk = (list, n) => list.reduce((rows, x, i) => { if (i % n === 0) rows.push([]); rows.at(-1).push(x); return rows; }, []);
const years = (p) => (p.died ? `${p.born}–${p.died}` : `b. ${p.born}`);
const reignYears = (p) => (p.reign[1] ? `${p.reign[0]} to ${p.reign[1]}` : `since ${p.reign[0]}`);

/** `face(p, ruler)` draws a portrait; `esc` makes text safe. */
export function treePage(tree, { face, esc }) {
  const cell = (p, role, cls = '') => `<button class="kin ${cls}${p.living ? '' : ' past'}" data-act="treeman" data-id="${p.id}">${face(p, role === 'ruler')}<b>${esc(p.name || (role === 'child' ? (p.sex === 'f' ? 'a daughter' : 'a son') : role === 'spouse' ? 'a spouse' : 'unnamed'))}</b><small>${role === 'ruler' ? reignYears(p) : years(p)}</small></button>`;
  const LINK = { kin: 'No child followed: the throne passed to a kinsman', unknown: 'How they were related was not written down' };
  const branch = (g, i) => {
    // Whoever ruled next is not drawn among the children: the rail runs on to them, below.
    const next = g.children.find((k) => k.next), rows = chunk(g.children.filter((k) => k !== next), PER_ROW);
    return `${g.link && g.link !== 'child' ? `<p class="broken">${LINK[g.link]}.</p>` : ''}
    <section class="branch${g.link === 'child' ? ' child' : ''}${next ? ' on' : ''}" ${g.now ? 'id="tree-now"' : ''}>
      <div class="couple">${cell(g.ruler, 'ruler', 'crowned')}${g.spouses.map((x) => `<span class="match"><i class="wed" aria-label="married"></i>${cell(x, 'spouse')}</span>`).join('')}</div>
      ${rows.length ? `<div class="brood">${rows.map((row, n) => `<div class="row${n === rows.length - 1 ? ' last' : ''}">${row.map((k) => cell(k, 'child', k.heir ? 'heir' : '')).join('')}</div>`).join('')}</div>` : next || g.ruler.lost && !g.now ? '' : `<p class="hint none">${g.now ? 'No children yet.' : 'No children.'}</p>`}
    </section>`;
  };
  return `${tree.length > 2 ? '<button class="chip" data-act="treenow">Go to the latest</button>' : ''}<div class="lineage">${tree.map(branch).join('')}</div>
    <p class="hint">Tap a face for their story. Rulers are framed in gold and the heir in colour; the faded are dead, or gone from the record.</p>`;
}

/** One person's sheet: what became of them, in plain words. */
export function personSheet(tree, id, { face, esc }) {
  let p = null, g = null, role = '';
  for (const b of tree) {
    if (b.ruler.id === id) { p = b.ruler; g = tree[tree.indexOf(b) - 1]; role = 'ruler'; }
    else if (!p && b.spouses.some((x) => x.id === id)) { p = b.spouses.find((x) => x.id === id); g = b; role = 'spouse'; }
    else if (!p && b.children.some((x) => x.id === id)) { p = b.children.find((x) => x.id === id); g = b; role = 'child'; }
  }
  if (!p) return '<h2>No record</h2>';
  const branch = tree.find((b) => b.ruler.id === id), asChild = g?.children.find((x) => x.id === id);
  const mother = asChild?.by !== null && asChild?.by !== undefined ? g.spouses.find((x) => x.id === asChild.by) : null;
  const N = (x) => esc(x.name || 'one unnamed');
  const HOW = { fell: 'fell in battle', plague: 'died of the plague', captive: 'died a prisoner' };
  const lines = [];
  if (asChild) lines.push(`${p.sex === 'f' ? 'Daughter' : 'Son'} of ${N(g.ruler)}${mother ? ` and ${N(mother)}` : ''}.`);
  if (role === 'spouse') lines.push(`Married ${N(g.ruler)}${p.from ? `; came from ${esc(p.from)}` : '; a match at home'}.`);
  if (branch) {
    if (p.kin) lines.push('A kinsman of the house, not a child of the ruler before.');
    lines.push(`Ruled ${p.reign[1] ? `from ${p.reign[0]} to ${p.reign[1]}` : `since ${p.reign[0]}`}.`);
    if (p.end === 'usurped') lines.push('Set aside by a regent who took the throne.');
    if (p.end === 'aside') lines.push('Set aside while a prisoner abroad.');
    for (const x of branch.spouses) lines.push(`Married ${N(x)}${x.from ? ` of ${esc(x.from)}` : ''}.`);
    if (branch.children.length) lines.push(`${branch.children.length} ${branch.children.length === 1 ? 'child' : 'children'} written down.`);
  } else {
    if (p.church) lines.push('Given to the church.');
    if (p.wed) lines.push(p.bride ? `Married ${esc(p.bride)} of ${esc(p.wed)}.` : `Married into ${esc(p.wed)}.`);
    if (p.land) lines.push('Took land of his own when the ruler died.');
  }
  lines.push(p.died ? `Born ${p.born}, ${HOW[p.end] || 'died'} in ${p.died} aged ${p.age}.`
    : p.living ? `Born ${p.born}, now ${p.age}.` : `Born ${p.born}. Nothing more was written down after ${branch ? 'the reign' : `the reign of ${N(g.ruler)}`}.`);
  return `<h2>${esc(p.name || 'Unnamed')}${p.epithet ? ` ${esc(p.epithet)}` : ''}</h2><div class="treeman">${face(p, !!branch, 1)}<div>${lines.map((l) => `<p>${l}</p>`).join('')}</div></div>
    <button class="primary" data-act="close">Close</button>`;
}
