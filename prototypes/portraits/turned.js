// Style 2, "turned": a three-quarter portrait, the head turned toward the light, as in the
// portrait tradition (and Crusader Kings). The head is a solid: every pixel is a point on a
// shaped ellipsoid turned by YAW, lit from the upper left, and the features sit on its surface,
// so the far eye and cheek foreshorten and the near cheek falls into shade on every face.
import { clamp, finish, lit, mixc, norm, sheet, sitter, tone, W, H } from './common.js';

const YAW = -0.44;                       // turned toward the viewer's left
const cs = Math.cos(YAW), sn = Math.sin(YAW);
const toWorld = ([x, y, z]) => [x * cs + z * sn, y, -x * sn + z * cs];

/** Ray along the view (z toward the viewer) against an ellipsoid with local centre o and radii;
 *  returns the nearer hit: world z, local point (relative to o) and world normal. */
function cast(X, Y, a, b, c, o = [0, 0, 0]) {
  const yl = Y - o[1];
  // Local x = X cs - Z sn - ox; local z = X sn + Z cs - oz.
  const p = X * cs - o[0], q = X * sn - o[2];
  const A = (sn * sn) / (a * a) + (cs * cs) / (c * c);
  const B = (-2 * p * sn) / (a * a) + (2 * q * cs) / (c * c);
  const C = (p * p) / (a * a) + (q * q) / (c * c) + (yl * yl) / (b * b) - 1;
  const d = B * B - 4 * A * C;
  if (d < 0) return null;
  const Z = (-B + Math.sqrt(d)) / (2 * A);
  const l = [p - Z * sn, yl, q + Z * cs];
  return { Z, l, n: norm(toWorld([l[0] / (a * a), l[1] / (b * b), l[2] / (c * c)])) };
}
/** A local point on the head's surface at longitude phi (0 = the front) and height lam (-1 top). */
const project = (a, b, c, phi, lam) => {
  const k = Math.sqrt(Math.max(0, 1 - lam * lam));
  const l = [a * k * Math.sin(phi), b * lam, c * k * Math.cos(phi)];
  const w = toWorld(l);
  return { x: w[0], y: w[1], z: w[2], facing: toWorld(norm([l[0] / (a * a), l[1] / (b * b), l[2] / (c * c)]))[2] };
};

export function turnedPortrait(p, scale = 2) {
  const f = sitter(p), g = f.g, R = f.R;
  const P = sheet(), { set, get, each } = P;
  const s = f.child ? 0.84 : 1;
  const cx = 41, cy = f.child ? 46 : 42;
  const a0 = (15.2 + 2 * g.width) * s * (f.male ? 1 : 0.93), b = (21 + 1.4 * g.jaw) * s, c = 17 * s;
  const jawK = 0.6 + 0.3 * g.jaw * (f.male ? 1 : 0.55);
  // The head narrows below the cheekbones to the jaw.
  const aAt = (Y) => { const v = Y / b; return v <= 0.1 ? a0 : a0 * Math.max(0.35, 1 - (v - 0.1) * (1 - jawK) * 1.25); };
  const shoulderY = Math.round(cy + b + 4);
  const muslimVeil = [mixc(f.robe, '#efe6d2', 0.62), mixc(f.robe, '#e0d6c0', 0.45), mixc(f.robe, '#c8bca8', 0.3), mixc(f.robe, '#2a2430', 0.3)];
  const veiled = !f.male && f.adult, coif = f.rank === 'knight' && f.male && !f.muslim, turban = f.male && f.muslim && f.adult;

  // Background: the house colour faded, light behind the lit side of the face.
  each((x, y) => { const d = Math.hypot((x - cx + 6) / W, (y - cy) / H); set(x, y, R.bg[d < 0.3 ? 0 : d < 0.5 ? 1 : 2], 'bg'); });

  // A girl's hair falls behind her shoulders.
  if (!f.male && !veiled) each((x, y) => {
    const t = (y - (cy - b * 0.6)) / (b * 2.1); if (t < 0 || t > 1) return;
    const half = a0 * (1.12 + 0.12 * Math.sin(t * 3)) * (t > 0.85 ? 1 - (t - 0.85) * 3 : 1);
    if (Math.abs(x - cx - 2) <= half) set(x, y, tone(R.hair, 0.42 - (x - cx) * 0.012 + 0.08 * Math.sin(x * 1.6), x, y), 'hair');
  });
  // A veil or mail falls from the head to the shoulders.
  if (veiled || coif) each((x, y) => {
    if (y < cy || y > shoulderY + 8) return;
    const half = a0 + 3 + (y - cy) * 0.28;
    if (Math.abs(x - cx - 1.5) <= half) set(x, y, veiled ? tone(f.muslim ? muslimVeil : R.white, 0.5 - (x - cx) * 0.02 + (Math.sin(x * 0.8) > 0.8 ? -0.12 : 0), x, y) : tone(R.mail, 0.5 - (x - cx) * 0.02 - ((x + y) % 2 ? 0.08 : 0), x, y), veiled ? 'veil' : 'mail');
  });

  // The body, turned half as far as the head: shoulders sloping from the neck to the arms,
  // modelled as a broad rounded mass lit from the left.
  each((x, y) => {
    const mid = cx + 2.5, half = 30, dx = (x - mid) / half;
    if (Math.abs(dx) > 1) return;
    const top = shoulderY + 7 * dx * dx + (dx > 0 ? 1 : 0);
    if (y < top) return;
    const ny = clamp(-0.9 + (y - top) * 0.16, -0.9, 0.1);
    const n = norm([dx * 1.1, ny, Math.sqrt(Math.max(0.05, 1 - dx * dx))]);
    set(x, y, tone(R.robe6, lit(n) - (y - shoulderY) * 0.004, x, y), 'robe');
  });
  // The collar: a curved band of the rank's trim, dipping at the front, turned with the body.
  const trim = f.rank === 'ruler' || f.rank === 'noble' ? R.gold : R.robe;
  each((x, y) => { const front = cx - 1, u = (x - front) / 12, cyl = shoulderY + 2 + 3.2 * u * u + Math.abs(u) * 1.5; if (Math.abs(y - cyl) < 1.2 && Math.abs(u) < 1.25) set(x, y, tone(trim, 0.8 - (x - front) * 0.02, x, y), 'robe'); });
  if (f.greek && f.rank === 'ruler') each((x, y) => { if (y > shoulderY + 3 && Math.abs(x - (cx - 1) - (y - shoulderY) * 0.05) <= 4.5) set(x, y, (x * 3 + y * 2) % 7 === 0 ? '#2e4a7d' : (x + y) % 5 === 0 ? '#9e1f4a' : tone(R.gold, 0.7 - (x - cx) * 0.05, x, y), 'robe'); });
  if (f.rank === 'knight') each((x, y) => { const m = cx - 1; if ((Math.abs(x - m) <= 1 && y > shoulderY + 7 && y < shoulderY + 24) || (Math.abs(y - (shoulderY + 12)) <= 1 && Math.abs(x - m) < 7)) set(x, y, '#b0392c', 'robe'); });

  // The neck: a cylinder under the jaw, in the jaw's shadow at the top.
  each((x, y) => {
    if (y < cy + b * 0.35 || y > shoulderY + 2) return;
    const nc = cx + 2, r = 7.4 * s, dx = (x - nc) / r;
    if (Math.abs(dx) > 1) return;
    const under = clamp((cy + b + 3 - y) * 0.05, 0, 0.3);
    set(x, y, tone(R.skin6, lit([dx, 0.1, Math.sqrt(1 - dx * dx)]) * 0.85 - under, x, y), 'skin');
  });

  // Hair: a shell around the skull; it shows beyond the head above the hair's lower edge.
  const vol = [1.6, 2.4, 1.2, 3.0][g.style] + (f.male ? 0 : 1);
  const hairline = (phi) => -0.52 + 0.035 * g.style + 0.22 * phi * phi + 0.025 * Math.sin(phi * 17);   // the front hairline
  const hairEnd = f.male ? 0.42 : 0.75;                                         // the nape
  const earAt = (phi, lam) => phi > 1.32 && phi < 1.72 && lam > -0.16 && lam < 0.24;
  const isHair = (phi, lam) => !(f.male && earAt(phi, lam)) && (Math.abs(phi) > 1.62 ? lam < hairEnd : lam < Math.min(hairline(phi), f.male ? -0.12 : 0.6)) && !(f.male && !f.child && lam > hairEnd);
  const strand = (n, lam, phi) => lit(n) + 0.09 * Math.sin(phi * 26 + lam * 5) + (Math.abs(lam + 0.55) < 0.07 && phi < 0.2 ? 0.12 : 0);
  // A beard: on the face below a line from the mouth's corners up to the sideburn.
  const beardTop = (phi) => (f.beard > 1 ? 0.42 - 0.34 * Math.min(1, (Math.abs(phi) / 1.25) ** 1.3) : 0.5 - 0.2 * Math.min(1, Math.abs(phi) / 1.25));
  const mouthLam = 0.47;
  const inBeard = (phi, lam) => f.beard && Math.abs(phi) < 1.5 && lam > beardTop(phi) && !(Math.abs(phi) < 0.28 && Math.abs(lam - mouthLam) < 0.045);
  const beardTone = (v) => (f.beard === 1 ? mixc(tone(R.hair, v, 0, 0), tone(R.skin, v, 0, 0), 0.45) : null);

  // The head itself, pixel by pixel: hair shell behind, then the skull with skin, hair or beard.
  const headZ = Array.from({ length: H }, () => Array(W).fill(-1e9));
  each((x, y) => {
    const X = x + 0.5 - cx, Y = y + 0.5 - cy;
    const shell = cast(X, Y, a0 + vol, b + vol * 0.9, c + vol, [0, -0.8, -1.2]);
    const a = aAt(Y), head = Math.abs(Y) <= b ? cast(X, Y, a, b, c) : null;
    if (head) {
      headZ[y][x] = head.Z;
      const phi = Math.atan2(head.l[0] / a, head.l[2] / c), lam = head.l[1] / b;
      if (!veiled && !coif && !turban && isHair(phi, lam)) set(x, y, tone(R.hair6, strand(head.n, lam, phi) + 0.04, x, y), 'hair');
      else if (inBeard(phi, lam)) { const v = lit(head.n) * 0.92 + 0.08 * Math.sin(phi * 30); set(x, y, beardTone(v) || tone(R.hair, v, x, y), 'beard'); }
      else {
        // Skin, with the rim darkening where the surface turns away.
        const rim = clamp((0.35 - head.n[2]) * 0.6, 0, 0.25);
        set(x, y, tone(R.skin6, lit(head.n) - rim, x, y), 'skin');
        // A warm flush on the lit cheek.
        if (!f.aged && Math.hypot((phi + 0.45) / 0.22, (lam - 0.2) / 0.12) < 1) set(x, y, mixc(get(x, y)[0], '#d0705a', 0.1), 'skin');
      }
      return;
    }
    if (shell && !veiled && !coif) {
      const phi = Math.atan2(shell.l[0], shell.l[2]), lam = shell.l[1] / (b + vol * 0.9);
      if (lam < (f.male ? 0.12 : 0.55) || (Math.abs(phi) > 1.7 && lam < (f.male ? 0.3 : 0.9))) set(x, y, tone(R.hair6, strand(shell.n, lam, phi) - 0.04, x, y), 'hair');
    }
  });
  // A long beard falls below the chin.
  if (f.beard >= 2) {
    const depth = [0, 0, 4, 9][f.beard];
    each((x, y) => {
      const X = x + 0.5 - cx, Y = y + 0.5 - cy;
      const hit = cast(X, Y, a0 * 0.6, b * 0.3 + depth * 0.5, c * 0.55, [0, b * 0.78 + depth * 0.35, c * 0.38]);
      if (hit && hit.Z > headZ[y][x] - 0.5) set(x, y, tone(R.hair, lit(hit.n) * 0.9 + 0.08 * Math.sin(X * 1.9), x, y), 'beard');
    });
  }

  // The ear on the near side: on the head's side, its rim lit, its bowl in shade.
  if (!veiled && !coif && !turban || turban) each((x, y) => {
    if (veiled || coif) return;
    const X = x + 0.5 - cx, Y = y + 0.5 - cy, a = aAt(Y);
    const head = Math.abs(Y) <= b ? cast(X, Y, a, b, c) : null;
    if (!head || head.Z < headZ[y][x] - 0.01) return;
    const phi = Math.atan2(head.l[0] / a, head.l[2] / c), lam = head.l[1] / b;
    const u = (phi - 1.52) / 0.2, v = (lam - 0.04) / 0.2;
    if (u * u + v * v > 1) return;
    if ((!f.male || g.style === 3) && get(x, y)?.[1] === 'hair') return;
    const bowl = u * u + v * v < 0.35 && u > -0.3;
    set(x, y, tone(R.skin6, bowl ? 0.28 : 0.52 - u * 0.12, x, y), 'skin');
  });

  // Features, placed at their projected points and foreshortened with the turn.
  const at = (phi, lam, A = aAt(b * lam)) => { const q = project(A, b, c, phi, lam); return { x: cx + q.x, y: cy + q.y, k: clamp(q.facing, 0.3, 1) }; };
  const ink = mixc(R.hair[3], R.skin[3], 0.35);
  // Eye sockets and the cheek's hollow, in shade.
  const shadeAt = (x, y, t) => { const c0 = get(x, y); if (c0 && c0[1] === 'skin') set(x, y, mixc(c0[0], R.skin[3], t), 'skin'); };
  const eyeLam = -0.05 + 0.03 * g.eyes;
  for (const side of [-1, 1]) {
    const e = at(side * 0.4, eyeLam);
    each((x, y) => { const dx = (x + 0.5 - e.x) / (3.6 * e.k + 0.8), dy = (y + 0.5 - (e.y - 0.5)) / 2.6; if (dx * dx + dy * dy <= 1) shadeAt(x, y, 0.14); });
  }
  const hollow = at(0.62, 0.3);
  each((x, y) => { const dx = (x + 0.5 - hollow.x) / 2.6, dy = (y + 0.5 - hollow.y) / 1.3; if (dx * dx + dy * dy <= 1) shadeAt(x, y, 0.18); });

  // Eyes: lid, white, iris looking ahead (to the viewer's left), lower lid; near one wider.
  for (const side of [-1, 1]) {
    const e = at(side * 0.4, eyeLam), w = Math.max(3, Math.round(6 * e.k)), x0 = Math.round(e.x - w / 2), y0 = Math.round(e.y);
    for (let i = 0; i < w; i++) set(x0 + i, y0 - 1, i === 0 || i === w - 1 ? mixc(ink, R.skin[2], 0.4) : ink, 'eye');
    for (let i = 0; i < w; i++) {
      const iris = i >= 1 && i <= 2;
      set(x0 + i, y0, iris ? (i === 1 ? mixc(f.iris, '#ffffff', 0.45) : f.iris) : i === 0 || i === w - 1 ? R.skin[2] : R.white[side < 0 ? 2 : 1], 'eye');
      set(x0 + i, y0 + 1, iris ? mixc(f.iris, '#000000', 0.5) : R.skin[2], 'eye');
    }
    if (!f.child) set(x0 + Math.floor(w / 2), y0 - 2, mixc(R.skin[1], R.skin[2], 0.5), 'skin');   // the crease
    // Brow: an arch above, darker and heavier for a man.
    const browCol = f.aged ? '#b5afa5' : mixc(mixc(R.hair[3], R.hair[2], 0.25), R.skin[2], f.male ? 0.15 : 0.35);
    const bw = w + 2, bx = Math.round(e.x - bw / 2), by = y0 - 4 - Math.round(g.brow * 1.2);
    for (let i = 0; i < bw; i++) {
      const outer = side > 0 ? i >= bw - 2 : i <= 1;
      set(bx + i, by + (outer ? 1 : 0), browCol, 'brow');
      if (f.male && !outer && i % 2 === 0) set(bx + i, by - 1, mixc(browCol, R.skin[1], 0.55), 'brow');
    }
    if (f.old) { set(x0 + (side > 0 ? w + 1 : -2), y0, R.skin[2], 'skin'); set(x0 + (side > 0 ? w + 1 : -2), y0 + 1, R.skin[2], 'skin'); }
  }

  // The nose: spheres along its ridge, standing out from the face, so on the far side its line
  // breaks the cheek; lit like the head; nostril and the shadow it casts on the near cheek.
  const len = 0.32 + 0.1 * g.noseLen, hook = g.nose > 0.65 ? 0.06 : 0;
  const spheres = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6, lam = eyeLam + 0.02 + len * t;
    const out = 0.05 + 0.2 * t + hook * Math.sin(t * Math.PI) - (t > 0.85 ? (t - 0.85) * 0.5 : 0);
    const k = Math.sqrt(Math.max(0, 1 - lam * lam));
    spheres.push({ l: [0, b * lam, c * k * (1 + out)], r: (1.1 + 1.3 * t + 0.6 * g.nose * t) * s });
  }
  const tipLam = eyeLam + 0.02 + len;
  for (const side of [-1, 1]) { const k = Math.sqrt(1 - tipLam * tipLam); spheres.push({ l: [side * 2.2 * s, b * (tipLam - 0.01), c * k * 1.04], r: 1.6 * s, wing: side }); }
  each((x, y) => {
    const X = x + 0.5 - cx, Y = y + 0.5 - cy;
    let best = null;
    for (const sp of spheres) {
      const w = toWorld(sp.l), dx = X - w[0], dy = Y - w[1], q = sp.r * sp.r - dx * dx - dy * dy;
      if (q < 0) continue;
      const Z = w[2] + Math.sqrt(q);
      if (!best || Z > best.Z) best = { Z, n: norm([dx, dy, Z - w[2]]), sp };
    }
    if (best && best.Z > headZ[y][x] + 0.2) set(x, y, tone(R.skin, lit(best.n) - (best.sp.wing === 1 ? 0.06 : 0), x, y), 'skin');
  });
  const tip = at(0, tipLam);
  const tw = toWorld(spheres[6].l);
  const nx = Math.round(cx + tw[0]), ny = Math.round(cy + tw[1] + 1.4 * s);
  set(nx, ny, R.skin[3], 'skin'); set(nx + 1, ny, mixc(R.skin[3], '#2a1410', 0.3), 'skin');
  for (let k = 1; k <= Math.round(len * b * 0.6); k++) shadeAt(nx + 2, ny - k, 0.22);            // the nose's shadow on the near cheek
  // A fold from the nose's wing to the mouth's corner, on the near side, deeper with age.
  const m0 = at(0.3, mouthLam);
  if (!f.child) for (let k = 0; k <= 3; k++) shadeAt(Math.round(nx + 3 + (m0.x - nx - 3) * k / 3), Math.round(ny + 1 + (m0.y - ny - 1) * k / 3), f.old ? 0.32 : 0.16);

  // The mouth: its corners projected on the surface, upper lip in shade, a dark line, the lower
  // lip catching light; a shadow beneath.
  const L = at(-0.24, mouthLam), Rr = at(0.24 + 0.04 * g.mouth, mouthLam);
  const lip = mixc(R.skin[1], '#a04a42', f.male ? 0.35 : 0.55);
  const x0 = Math.round(L.x), x1 = Math.round(Rr.x), my = Math.round((L.y + Rr.y) / 2);
  for (let x = x0; x <= x1; x++) {
    const edge = x === x0 || x === x1;
    if (get(x, my - 1)?.[1] !== 'beard') set(x, my - 1, mixc(lip, R.skin[2], 0.45), 'lip');
    set(x, my, edge ? R.skin[3] : mixc(lip, '#3a1a18', 0.55), 'lip');
    if (!edge && get(x, my + 1)?.[1] !== 'beard') set(x, my + 1, mixc(lip, '#ffe8d8', x < (x0 + x1) / 2 ? 0.22 : 0.02), 'lip');
  }
  if (get((x0 + x1) / 2, my + 3)?.[1] === 'skin') shadeAt(Math.round((x0 + x1) / 2), my + 3, 0.25);

  // Headwear.
  const H0 = { a: a0 + vol, b: b + vol * 0.9, c: c + vol, o: [0, -0.8, -1.2] };
  const onShell = (phi, lam) => { const k = Math.sqrt(Math.max(0, 1 - lam * lam)), l = [H0.a * k * Math.sin(phi), H0.b * lam + H0.o[1], H0.c * k * Math.cos(phi) + H0.o[2]], w = toWorld(l); return { x: cx + w[0], y: cy + w[1], facing: toWorld(norm([l[0], l[1] - H0.o[1], l[2] - H0.o[2]]))[2] }; };
  if (veiled || coif) {
    // A veil or coif framing the face: the shell, open where the face is.
    each((x, y) => {
      const X = x + 0.5 - cx, Y = y + 0.5 - cy;
      const hit = cast(X, Y, a0 + 2.6, b + 2.4, c + 2.2, [0, -0.5, -0.6]);
      if (!hit) return;
      const a = aAt(Y), head = Math.abs(Y) <= b ? cast(X, Y, a, b, c) : null;
      if (head) { const phi = Math.atan2(head.l[0] / a, head.l[2] / c), lam = head.l[1] / b; if (Math.abs(phi) < (coif ? 0.95 : 1.02) && lam > (coif ? -0.56 : -0.6) && lam < (veiled && !f.muslim ? 0.86 : 0.92)) return; }
      const v = lit(hit.n);
      set(x, y, veiled ? tone(f.muslim ? muslimVeil : R.white, v + (Math.sin(X * 0.9 + Y * 0.2) > 0.82 ? -0.1 : 0), x, y) : tone(R.mail, v - ((x + y) % 2 ? 0.1 : 0), x, y), veiled ? 'veil' : 'mail');
    });
    if (veiled && !f.muslim) each((x, y) => { const X = x + 0.5 - cx, Y = y + 0.5 - cy; if (Y > b * 0.78 && Y < b + 9 && Math.abs(X - 1.5) < a0 * 0.62 && get(x, y)?.[1] === 'skin') set(x, y, tone(R.white, 0.55 - X * 0.02, x, y), 'veil'); });   // the wimple under the chin
  }
  if (turban) {
    each((x, y) => {
      const X = x + 0.5 - cx, Y = y + 0.5 - cy;
      const hit = cast(X, Y, a0 + 3.6, b * 0.62, c + 3.4, [0, -b * 0.52, -0.6]);
      if (!hit || hit.l[1] / (b * 0.62) > 0.42) return;
      const band = Math.sin((hit.l[1] * 0.75 + Math.atan2(hit.l[0], hit.l[2]) * 4.2) * 1.3);
      set(x, y, tone(R.white, lit(hit.n) - (band > 0.55 ? 0.18 : 0), x, y), 'turban');
    });
    if (f.rank === 'ruler') { const j = onShell(0, -0.62); set(j.x - 0.5, j.y - 2, '#2e7d6b', 'crown'); set(j.x - 0.5, j.y - 3, R.gold[0], 'crown'); set(j.x - 1.5, j.y - 2, R.gold[1], 'crown'); set(j.x + 0.5, j.y - 2, R.gold[2], 'crown'); }
  }
  if (f.rank === 'ruler' && !turban) {
    const top = f.greek ? -0.86 : -0.74, bot = veiled ? -0.82 : -0.6, lo = veiled ? -0.95 : top;
    // A band round the head (on the hair, or on the veil), jewelled; fleurons for the Latins,
    // a closed crown with pendants for the Greeks.
    each((x, y) => {
      const X = x + 0.5 - cx, Y = y + 0.5 - cy;
      const hit = cast(X, Y, H0.a + 0.4 + (veiled ? 2.6 : 0), H0.b + 0.3, H0.c + 0.4 + (veiled ? 2.2 : 0), H0.o);
      if (!hit) return;
      const lam = hit.l[1] / (H0.b + 0.3), phi = Math.atan2(hit.l[0], hit.l[2]);
      if (lam >= lo && lam <= bot) {
        const gem = Math.abs(Math.sin(phi * 4)) < 0.16 && Math.abs(lam - (lo + bot) / 2) < 0.04;
        set(x, y, gem ? (Math.round(phi * 4) % 2 ? '#9e1f4a' : '#2e4a7d') : tone(R.gold, lit(hit.n) + 0.1, x, y), 'crown');
      }
      if (f.greek && lam < lo && lam > lo - 0.25 && Math.abs(phi) < 1.6) set(x, y, tone(R.gold, lit(hit.n), x, y), 'crown');
    });
    if (!f.greek) for (const ph of [-1.1, -0.55, 0, 0.55, 1.1]) {
      const q = onShell(ph, lo); if (q.facing < 0.05) continue;
      const x = Math.round(q.x), y = Math.round(q.y) - 1;
      set(x, y, R.gold[1], 'crown'); set(x, y - 1, R.gold[0], 'crown'); set(x - 1, y, R.gold[2], 'crown'); set(x + 1, y, R.gold[2], 'crown'); if (ph === 0) set(x, y - 2, R.gold[0], 'crown');
    } else {
      const q = onShell(1.3, -0.62);
      for (let k = 0; k < 9; k++) set(q.x, q.y + k, k % 2 ? R.white[0] : R.gold[2], 'crown');
      const t = onShell(0, lo - 0.25); set(t.x, t.y - 1, R.gold[0], 'crown'); set(t.x, t.y - 2, R.gold[1], 'crown');
    }
  }
  return finish(P, f, scale);
}
