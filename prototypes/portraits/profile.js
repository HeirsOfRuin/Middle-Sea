// Style 3, "profile": the head in profile, facing left, on a roundel in the house colour, as on
// the coins and seals of the period. A face is its line: brow, nose, lips, chin, drawn from the
// genes so a family's profiles share a nose. Light falls from the front, so the face is lit and
// the back of the head and the hair fall into shade.
import { clamp, finish, lit, mixc, norm, ramp, sheet, sitter, tone, W, H } from './common.js';

export function profilePortrait(p, scale = 2) {
  const f = sitter(p), g = f.g, R = f.R;
  const P = sheet(), { set, get, each } = P;
  const s = f.child ? 0.9 : 1.1;
  const cx = 44, cy = f.child ? 46 : 41;                // the middle of the skull
  const veiled = !f.male && f.adult, coif = f.rank === 'knight' && f.male && !f.muslim, turban = f.male && f.muslim && f.adult;
  const fem = !f.male || f.child;
  const crx = (14.5 + 1.2 * g.width) * s, cry = (16.5 + g.jaw) * s;   // the skull

  // The roundel: the house colour, a gold ring, the field beyond darker.
  const field = ramp(mixc(f.robe, '#3a3040', 0.35), '#140c18'), disc = ramp(mixc(f.robe, '#efe6d2', 0.55), '#6a5a50');
  each((x, y) => {
    const d = Math.hypot(x + 0.5 - 40, y + 0.5 - 50);
    if (d > 37) set(x, y, field[1], 'bg');
    else if (d > 35.2) set(x, y, d > 36.2 ? R.gold[2] : R.gold[0], 'bg');
    else if (d > 34.2 && (Math.round(Math.atan2(y - 50, x - 40) * 18) % 2 === 0)) set(x, y, R.gold[1], 'bg');   // the beaded edge of a seal
    else set(x, y, tone(disc, 0.62 - (x - 40) * 0.006 - (y - 50) * 0.004, x, y), 'bg');
  });

  // The face's line, as x by height: forehead, brow, the bridge, the nose, lips, chin.
  const nl = (2 + 2.2 * g.noseLen) * (fem ? 0.75 : 1) * s, nose = (4.5 + 2.4 * g.nose) * (fem ? 0.75 : 1) * s, hook = g.nose > 0.62 && !fem ? 1 : 0;
  const chin = (1 + 1.6 * g.jaw) * (fem ? 0.6 : 1);
  const pts = [
    [-17, -9.5], [-13, -11.6], [-8, -12.8], [-4, -13.4], [-1.5, -12.6],
    [2 + nl * 0.4, -13.6 - nose * 0.35 - hook], [5 + nl, -13 - nose], [6.6 + nl, -13.4 - nose * 0.55], [7.6 + nl, -12.8],
    [9.6 + nl, -13.2], [10.8 + nl, -12.6], [12 + nl, -13], [13.6 + nl, -11.8], [16.4 + nl, -12.2 - chin], [18.6 + nl, -10.8 - chin * 0.5], [19.6 + nl, -8],
  ].map(([y, x]) => [cy + y * s, cx + x * s]);
  const yTop = pts[0][0], yChin = pts[pts.length - 1][0];
  const frontX = (y) => {
    if (y <= pts[0][0]) return null;
    for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [y0, x0] = pts[i - 1], [y1, x1] = pts[i]; return x0 + (x1 - x0) * (y - y0) / (y1 - y0); }
    return null;
  };
  // The jaw runs back from under the chin to the angle below the ear.
  const jawX = (y) => { const y0 = cy + 9 * s, y1 = yChin; if (y < y0) return cx + crx; const t = (y - y0) / (y1 - y0); return cx + 4 * s - t * (4 * s + 8 * s); };
  const inSkull = (x, y, grow = 0) => ((x - cx) / (crx + grow)) ** 2 + ((y - (cy - 2 * s)) / (cry + grow)) ** 2 <= 1;
  const inFace = (x, y) => { const fx = frontX(y); return fx != null && x >= fx && x <= Math.min(jawX(y), cx + crx) && (inSkull(x, y, 1) || y > cy); };
  const inHead = (x, y) => inSkull(x, y) || inFace(x, y);

  // Skin, lit from the front: brightest at the face's line, darker toward the back of the head.
  const skinAt = (x, y) => { const fx = frontX(y) ?? cx - crx; return clamp(0.86 - (x - fx) / (crx * 2.3) - Math.max(0, y - (cy + 12 * s)) * 0.02, 0.05, 0.95); };

  // A girl's hair, or a veil, falls down the back.
  const vol = [2, 3, 1.5, 3.6][g.style] * s + (fem ? 1 : 0);
  const shoulderY = Math.round(cy + 25 * s);
  if (!f.male && !veiled) each((x, y) => { if (y > cy - 4 && y < shoulderY + 10 - (x - cx) * 0.2 && x > cx - 2 && x < cx + crx + vol + 2 - Math.max(0, y - cy - 10) * 0.25) set(x, y, tone(R.hair6, 0.4 - (x - cx) * 0.02 + 0.08 * Math.sin(y * 0.9 + x * 0.3), x, y), 'hair'); });

  // The body in profile: the chest forward and lower, the shoulder rising behind the neck and
  // falling away down the back; lit from the front.
  each((x, y) => {
    const front = cx - 16 * s, back = cx + 19 * s;
    if (x < front || x > back) return;
    const u = (x - (cx + 3 * s)) / (18 * s);
    const top = shoulderY - 2 + (u < 0 ? 7 * u * u : 4 * u * u) + (x < front + 3 ? (front + 3 - x) * 1.5 : 0);
    if (y < top) return;
    const w = (x - front) / (back - front);
    set(x, y, tone(R.robe6, lit(norm([-0.75 + w * 1.4, clamp(-0.8 + (y - top) * 0.14, -0.8, 0.3), 0.6])), x, y), 'robe');
  });
  // The neck: slanting forward from the shoulders to the jaw.
  each((x, y) => { if (y < cy + 6 * s || y > shoulderY + 1) return; const t = (y - cy) / 20, x0 = cx - 7 * s - t * 1.5, x1 = cx + 6 * s + t * 1; if (x >= x0 && x <= x1) set(x, y, tone(R.skin6, 0.6 - (x - x0) / 22 - (y < yChin + 2 ? 0.18 : 0), x, y), 'skin'); });
  const trim = f.rank === 'ruler' || f.rank === 'noble' ? R.gold : R.robe;
  each((x, y) => { const u = (x - (cx - 7 * s)) / (15 * s); const yy = shoulderY - 1 + u * 2.5 - Math.sin(u * Math.PI) * 1.5; if (u >= -0.1 && u <= 1.1 && Math.abs(y - yy) < 1.3) set(x, y, tone(trim, 0.78 - u * 0.3, x, y), 'robe'); });
  if (f.rank === 'knight') each((x, y) => { const m = cx - 4; if ((Math.abs(x - m) <= 1 && y > shoulderY + 5 && y < shoulderY + 20) || (Math.abs(y - (shoulderY + 10)) <= 1 && Math.abs(x - m) < 6)) set(x, y, '#b0392c', 'robe'); });

  // The head: skull and face in skin.
  each((x, y) => { if (inHead(x + 0.5, y + 0.5)) set(x, y, tone(R.skin6, skinAt(x + 0.5, y + 0.5), x, y), 'skin'); });
  // Shade under the brow, beside the nose's wing, under the lower lip and the chin.
  const shade = (x, y, t) => { const c = get(x, y); if (c && c[1] === 'skin') set(x, y, mixc(c[0], R.skin6[5], t), 'skin'); };
  const fxAt = (dy) => frontX(cy + dy * s);
  const eyeY = Math.round(cy - 2.6 * s), eyeX = Math.round(fxAt(-2.6) + 4.2 * s);
  for (let k = 0; k < 5; k++) shade(eyeX - 1 + k, eyeY - 1, 0.18), shade(eyeX + k, eyeY + 2, 0.12);
  const tipY = cy + (5 + nl) * s, subY = Math.round(cy + (7.6 + nl) * s), mouthY = Math.round(cy + (10.8 + nl) * s);
  for (let k = 0; k < 3; k++) shade(Math.round(frontX(subY) + 1 + k), subY + 1, 0.2);
  for (let k = 0; k < 4; k++) shade(Math.round(frontX(mouthY + 2) + 1 + k), mouthY + 2, 0.22);
  for (let k = 0; k < 6; k++) shade(Math.round(frontX(yChin - 1) + 2 + k), Math.round(yChin) - 1, 0.25);

  // The ear, and hair: the skull behind the hairline, swept back over the ear to the nape.
  const ear = { x: cx + 3.5 * s, y: cy + 1.5 * s };
  const hairFront = (y) => cx - 5 * s + Math.max(0, y - (cy - 11 * s)) * 0.7;      // the hair's edge, from the temple back
  const topEdge = (x) => cy - 13.5 * s - (x - (cx - 12 * s)) * 0.12 + 0.6 * Math.sin(x * 1.3);
  if (!veiled && !coif && !turban) each((x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    if (!inSkull(X, Y, vol) || Y > cy + (f.male ? 9 : 20) * s) return;
    if (inHead(X, Y) && X < hairFront(Y) && Y > topEdge(X)) return;               // the forehead and face
    if (Y > cy - 2 * s && X < ear.x - 2.6 * s && f.male) return;                    // the cheek before the ear
    const ang = Math.atan2(Y - (cy - 2 * s), X - cx);
    const v = lit(norm([(X - cx) / (crx + vol) * -0.2 - 0.3, (Y - cy) / (cry + vol), 0.7])) - (X - cx) * 0.012 + 0.09 * Math.sin(ang * 22 + Math.hypot(X - cx, Y - cy) * 0.4);
    set(x, y, tone(R.hair6, v, x, y), 'hair');
  });
  if (!veiled && !coif) each((x, y) => {
    const u = (x + 0.5 - ear.x) / (2.7 * s), v = (y + 0.5 - ear.y) / (4.8 * s);
    if (u * u + v * v > 1 || (fem && g.style !== 2)) return;
    set(x, y, tone(R.skin6, u * u + v * v < 0.4 && u > -0.2 ? 0.22 : 0.5 - u * 0.15, x, y), 'skin');
  });

  // The eye, seen from the side: the lids meeting at an angle, the iris at the front.
  const ink = mixc(R.hair[3], R.skin[3], 0.3);
  set(eyeX, eyeY, ink, 'eye'); set(eyeX + 1, eyeY - 1, ink, 'eye'); set(eyeX + 2, eyeY - 1, ink, 'eye'); set(eyeX + 3, eyeY - 1, mixc(ink, R.skin[2], 0.5), 'eye');
  set(eyeX + 1, eyeY, mixc(f.iris, '#000000', 0.3), 'eye'); set(eyeX + 2, eyeY, R.white[1], 'eye'); set(eyeX + 1, eyeY + 1, mixc(R.skin[2], ink, 0.4), 'eye'); set(eyeX + 2, eyeY + 1, R.skin[2], 'eye');
  if (!f.child) set(eyeX + 2, eyeY - 2, R.skin6[3], 'skin');
  const browCol = f.aged ? '#b5afa5' : mixc(R.hair[3], R.hair[2], 0.25);
  for (let k = -1; k < 5; k++) set(eyeX + k, eyeY - 3 - (k > 0 && k < 4 ? 1 : 0) - Math.round(g.brow), browCol, 'brow');
  if (f.old) { set(eyeX + 4, eyeY, R.skin6[4], 'skin'); set(eyeX + 5, eyeY + 1, R.skin6[4], 'skin'); set(Math.round(frontX(mouthY - 2) + 3), mouthY - 2, R.skin6[4], 'skin'); set(Math.round(frontX(mouthY - 1) + 4), mouthY - 1, R.skin6[4], 'skin'); }
  // The nostril, and the mouth: a short line back from the lips, the lips coloured.
  set(Math.round(frontX(subY - 1) + 2.5), subY - 1, R.skin6[5], 'skin');
  const lip = mixc(R.skin[1], '#a04a42', fem ? 0.6 : 0.4);
  const mx = Math.round(frontX(mouthY));
  for (let k = 0; k < 4; k++) set(mx + k, mouthY, k === 3 ? R.skin6[4] : mixc(lip, '#3a1a18', 0.5), 'lip');
  set(mx, mouthY - 1, lip, 'lip'); set(mx + 1, mouthY - 1, mixc(lip, R.skin[2], 0.4), 'lip'); set(mx, mouthY + 1, mixc(lip, '#ffe8d8', 0.2), 'lip'); set(mx + 1, mouthY + 1, lip, 'lip');

  // The beard: on the jaw and chin below a line from the ear to the mouth's corner, standing a
  // little proud of the face's line, longer below the chin; a moustache over the lip.
  if (f.beard) {
    const depth = [0, 1, 5, 11][f.beard] * s;
    const top = (x) => { const t = clamp((x - (mx + 3)) / (ear.x - 1 - (mx + 3)), 0, 1); return mouthY - 1 - t * (mouthY - 1 - (ear.y + (f.beard > 1 ? 3 : 6) * s)); };
    each((x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const fx = frontX(Y);
      const onFace = inHead(X, Y) && Y >= top(X) && X < ear.x + 1.5 && !(Math.abs(Y - mouthY - 0.5) < 1.2 && X < mx + 4.5);
      const proud = fx != null && Y > mouthY + 1 && X >= fx - (f.beard > 1 ? 1.5 : 0.5) && X < fx;
      const tb = (Y - (yChin - 3)) / (depth + 3);
      const below = f.beard > 1 && tb > 0 && tb < 1 && X > frontX(yChin - 0.5) - 1.5 + tb * 4 && X < jawX(Math.min(Y, yChin - 0.5)) + 2 - tb * 6;
      if (!onFace && !proud && !below) return;
      if (f.beard === 1 && !below && Y < mouthY + 2 && X < ear.x - 4) return;
      const v = 0.62 - (X - (fx ?? cx - 10)) / 30 + 0.1 * Math.sin(X * 1.4 + Y * 0.3);
      set(x, y, f.beard === 1 ? mixc(tone(R.hair6, v, x, y), tone(R.skin6, v, x, y), 0.4) : tone(R.hair6, v, x, y), 'beard');
    });
    if (f.beard > 1) for (let k = -1; k < 4; k++) set(mx + k, mouthY - 1 - (k > 1 ? 0 : 0), tone(R.hair6, 0.55, mx + k, mouthY - 1), 'beard');
  }

  // Headwear.
  if (veiled || coif) each((x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    const shell = inSkull(X, Y, 3) || (Y > cy && Y < shoulderY + 4 && X > cx - 12 * s && X < cx + crx + 3 + (Y - cy) * 0.22) || (veiled && !f.muslim && Y > yChin - 3 && Y < shoulderY + 2 && X > (frontX(Math.min(Y, yChin)) ?? cx) - 1 && X < cx + crx + 2);
    if (!shell) return;
    const fx = frontX(Y);
    // The face's opening: an oval round the brow, cheek and mouth.
    const oy = cy + 3 * s, ry0 = (veiled && !f.muslim ? 17 : coif ? 17.5 : 19.5) * s, rx0 = (coif ? 10.5 : 11) * s;
    if (fx != null && ((X - (fx - 1)) / rx0) ** 2 + ((Y - oy) / ry0) ** 2 < 1) return;
    if (fx != null && X < fx - 0.5) return;
    const wimple = veiled && !f.muslim && Y >= oy + ry0 * 0.6 && Y < shoulderY + 2 && X < cx + 6;
    if (coif) set(x, y, tone(R.mail, 0.6 - (X - cx) * 0.02 - ((x + y) % 2 ? 0.1 : 0), x, y), 'mail');
    else set(x, y, tone(f.muslim ? ramp(mixc(f.robe, '#e0d8c4', 0.4), '#2a2430') : R.white, (wimple ? 0.62 : 0.7) - (X - cx) * 0.018 + (Math.sin(X * 0.7 + Y * 0.35) > 0.85 ? -0.12 : 0), x, y), 'veil');
  });
  if (turban) each((x, y) => {
    const X = x + 0.5, Y = y + 0.5, ty = cy - 10 * s;
    const dx = (X - (cx + 1)) / (crx + 3.5), dy = (Y - ty) / (11 * s);
    if (dx * dx + dy * dy > 1 || Y > cy - 3 * s + (X - cx) * 0.25) return;
    const band = ((Y - ty) * 1.1 + (X - cx) * 0.5 + 300) % 3.4 < 0.8;
    set(x, y, tone(R.white, lit(norm([dx * 0.6 - 0.2, dy, 0.7])) - (band ? 0.18 : 0), x, y), 'turban');
  });
  if (turban && f.rank === 'ruler') { const x = Math.round(cx - crx + 3), y = Math.round(cy - 13 * s); set(x, y, '#2e7d6b', 'crown'); set(x, y - 1, R.gold[0], 'crown'); set(x - 1, y, R.gold[1], 'crown'); set(x + 1, y, R.gold[2], 'crown'); }
  if (f.rank === 'ruler' && !turban) {
    // A crown in profile: a band round the head, slanting down to the back; fleurons for the
    // Latins; for the Greeks the stemma, domed, with a string of pearls before the ear.
    const grow = veiled ? 3 : vol * 0.6;
    const bandAt = (x) => cy - (veiled ? 17 : 14.5) * s + (x - cx) * 0.16;
    each((x, y) => { const X = x + 0.5, Y = y + 0.5; if (!inSkull(X, Y, grow + 0.8)) return; const b0 = bandAt(X); if (Y >= b0 - (f.greek ? 6 : 1.4) && Y <= b0 + 1.4) set(x, y, (Math.abs(Y - b0) < 0.6 && Math.round(X) % 4 === 0) ? (Math.round(X) % 8 ? '#2e4a7d' : '#9e1f4a') : tone(R.gold, 0.8 - (X - cx) * 0.02 - (Y < b0 - 2 ? 0.1 : 0), x, y), 'crown'); });
    if (!f.greek) for (const k of [-11, -5, 1, 7]) { const x = Math.round(cx + k * s), y = Math.round(bandAt(x) - 2); if (!inSkull(x + 0.5, y + 2.5, grow + 0.8)) continue; set(x, y, R.gold[1], 'crown'); set(x, y - 1, R.gold[0], 'crown'); set(x - 1, y, R.gold[2], 'crown'); set(x + 1, y, R.gold[2], 'crown'); }
    else for (let k = 1; k <= 9; k++) set(Math.round(ear.x - 3.5), Math.round(bandAt(ear.x) + k), k % 2 ? R.white[0] : R.gold[2], 'crown');
  }
  return finish(P, f, scale);
}
