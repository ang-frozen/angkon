// One short looping animation per published paper. Each is a schematic of the paper's idea, not a plot of its data.
// To add a paper: register ANIMS[tag] = { caption, draw(g, W, H, t, C) } below. The page does the rest.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const mix = (a, b, u) => a + (b - a) * u;

let C = {};                                                       // theme colours, refreshed when the theme changes
const readTheme = () => {
  const s = getComputedStyle(root), v = n => s.getPropertyValue(n).trim();
  const dark = root.dataset.theme === 'dark';
  C = { ink: v('--ink'), muted: v('--muted'), line: v('--line'), accent: v('--accent'), teal: v('--teal'), surface: v('--surface'),
    blue: dark ? '#6ea8ff' : '#2f6fd0', soft: dark ? 'rgba(255,255,255,.06)' : 'rgba(15,23,42,.045)',
    sans: '"IBM Plex Sans", system-ui, sans-serif', mono: '"IBM Plex Mono", monospace' };
};
readTheme();
new MutationObserver(readTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

/* ------------------------------------------------------------------ J1 · DecodeMI-Net */
// 22 electrodes of the BCI Competition IV 2a montage, as [x, y] on a unit head (nose up)
const ELECTRODES = [[0, -.62], [-.5, -.34], [-.25, -.34], [0, -.34], [.25, -.34], [.5, -.34],
  [-.75, -.04], [-.5, -.04], [-.25, -.04], [0, -.04], [.25, -.04], [.5, -.04], [.75, -.04],
  [-.5, .26], [-.25, .26], [0, .26], [.25, .26], [.5, .26], [-.25, .52], [0, .52], [.25, .52], [0, .76]];
// imagined movement, and where the motor strip responds (the opposite side for the hands)
const TASKS = [['Left hand', [[.5, -.04]]], ['Right hand', [[-.5, -.04]]], ['Feet', [[0, -.04]]], ['Tongue', [[-.75, .05], [.75, .05]]]];

function decodeMI(g, W, H, t) {
  const small = W < 520, T = 6.5, p = t % T, k = Math.floor(t / T) % TASKS.length;
  const fs = small ? 9.5 : 12, live = ease(0, .6, p) * (1 - ease(5.7, 6.4, p));
  const lanes = small ? ['Time · long', 'Time · short', 'Space · long', 'Space · short', 'Attention']
    : ['Time first · long window', 'Time first · short window', 'Electrodes first · long window', 'Electrodes first · short window', 'Squeeze + channel attention'];
  const hue = [C.blue, C.blue, C.accent, C.accent, C.teal];

  // head, seen from above
  const hx = W * .105, hy = H * .46, hr = Math.min(W * .082, H * .3);
  g.lineWidth = 1.5; g.strokeStyle = C.muted; g.fillStyle = C.soft;
  g.beginPath(); g.moveTo(hx - hr * .14, hy - hr * .98); g.lineTo(hx, hy - hr * 1.16); g.lineTo(hx + hr * .14, hy - hr * .98); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx + s * hr * 1.02, hy, hr * .08, hr * .2, 0, 0, 7); g.stroke(); }
  g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.fill(); g.stroke();
  for (const [ex, ey] of ELECTRODES) {
    let a = 0;
    for (const [fx, fy] of TASKS[k][1]) { const d2 = (ex - fx) * (ex - fx) + (ey - fy) * (ey - fy); a = Math.max(a, Math.exp(-d2 / .1)); }
    a *= live * (.75 + .25 * Math.sin(t * 9 + ex * 5));
    g.globalAlpha = .35 + .65 * a; g.fillStyle = a > .08 ? C.accent : C.muted;
    g.beginPath(); g.arc(hx + ex * hr * .86, hy + ey * hr * .86, hr * (.05 + .06 * a), 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = C.muted; g.font = `${fs}px ${C.mono}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillText(small ? 'imagine:' : 'imagined movement', hx, hy + hr + fs * 1.9);
  g.fillStyle = C.ink; g.font = `600 ${fs + 1}px ${C.sans}`; g.globalAlpha = live;
  g.fillText(TASKS[k][0], hx, hy + hr + fs * 3.3); g.globalAlpha = 1;

  // a few of the EEG channels
  const tx0 = W * .21, tx1 = W * .325;
  g.strokeStyle = C.ink; g.lineWidth = 1; g.globalAlpha = .7;
  for (let r = 0; r < 5; r++) {
    const y = H * (.2 + r * .13);
    g.beginPath();
    for (let x = tx0; x <= tx1; x += 1.5) {
      const u = x * .11 - t * 5 + r * 2.1;
      const v = (Math.sin(u) * .55 + Math.sin(u * 2.3 + r) * .3 + Math.sin(u * 5.1 + r * 3) * .15) * H * .035 * (.5 + .5 * live);
      x === tx0 ? g.moveTo(x, y + v) : g.lineTo(x, y + v);
    }
    g.stroke();
  }
  g.globalAlpha = 1;

  // five branches, drawn as slabs with a little depth
  const lx0 = W * .37, lx1 = W * .69, lh = H * .115, gap = H * .168, ly0 = H * .5 - gap * 2, dx = small ? 4 : 7, dy = small ? 3 : 5;
  const fxn = W * .765, fyn = H * .5, ox0 = W * .825, ox1 = W * .985;
  lanes.forEach((name, i) => {
    const y = ly0 + i * gap, start = .8 + i * .13, u = clamp((p - start) / 2.9, 0, 1);
    const inLane = ease(.18, .78, u), on = ease(0, .3, u) * (1 - ease(5.7, 6.3, p));
    // wires in and out
    g.strokeStyle = C.line; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(tx1 + 4, H * .46); g.bezierCurveTo(mix(tx1, lx0, .6), H * .46, mix(tx1, lx0, .4), y, lx0, y); g.stroke();
    g.beginPath(); g.moveTo(lx1 + dx, y - dy); g.bezierCurveTo(mix(lx1, fxn, .6), y - dy, mix(lx1, fxn, .4), fyn, fxn, fyn); g.stroke();
    // slab
    g.fillStyle = hue[i]; g.globalAlpha = .28;
    g.beginPath(); g.moveTo(lx0, y - lh / 2); g.lineTo(lx0 + dx, y - lh / 2 - dy); g.lineTo(lx1 + dx, y - lh / 2 - dy); g.lineTo(lx1 + dx, y + lh / 2 - dy); g.lineTo(lx1, y + lh / 2); g.lineTo(lx1, y - lh / 2); g.closePath(); g.fill();
    g.globalAlpha = 1; g.fillStyle = C.surface; rr(g, lx0, y - lh / 2, lx1 - lx0, lh, 5); g.fill();
    g.globalAlpha = .1 + .22 * on; g.fillStyle = hue[i]; rr(g, lx0, y - lh / 2, lx1 - lx0, lh, 5); g.fill();
    g.globalAlpha = .9 * on; rr(g, lx0, y - lh / 2, (lx1 - lx0) * inLane, lh, 5); g.save(); g.clip(); g.globalAlpha = .3 * on; g.fillRect(lx0, y - lh / 2, lx1 - lx0, lh); g.restore();
    g.globalAlpha = 1; g.strokeStyle = hue[i]; g.lineWidth = 1.3; rr(g, lx0, y - lh / 2, lx1 - lx0, lh, 5); g.stroke();
    g.fillStyle = C.ink; g.font = `500 ${fs}px ${C.sans}`; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(name, lx0 + (small ? 6 : 10), y + .5);
    // the travelling pulse
    if (u > 0 && u < 1) {
      let px, py;
      if (u < .18) { const v = u / .18; px = mix(tx1, lx0, v); py = mix(H * .46, y, v * v * (3 - 2 * v)); }
      else if (u < .78) { px = mix(lx0, lx1, (u - .18) / .6); py = y + lh / 2; }
      else { const v = (u - .78) / .22; px = mix(lx1, fxn, v); py = mix(y, fyn, v * v * (3 - 2 * v)); }
      g.fillStyle = hue[i]; g.shadowColor = hue[i]; g.shadowBlur = 10; g.beginPath(); g.arc(px, py, small ? 3 : 4, 0, 7); g.fill(); g.shadowBlur = 0;
    }
  });

  // fusion, then the decision
  const fused = ease(3.5, 4.1, p) * (1 - ease(5.7, 6.3, p)), fr = small ? 9 : 13;
  g.fillStyle = C.surface; g.strokeStyle = C.ink; g.lineWidth = 1.5;
  g.shadowColor = C.accent; g.shadowBlur = 16 * fused; g.beginPath(); g.arc(fxn, fyn, fr, 0, 7); g.fill(); g.shadowBlur = 0; g.stroke();
  g.strokeStyle = fused > .5 ? C.accent : C.ink; g.lineWidth = 1.8; g.beginPath(); g.moveTo(fxn - fr * .45, fyn); g.lineTo(fxn + fr * .45, fyn); g.moveTo(fxn, fyn - fr * .45); g.lineTo(fxn, fyn + fr * .45); g.stroke();
  if (!small) { g.fillStyle = C.muted; g.font = `${fs - 1}px ${C.mono}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('fuse', fxn, fyn + fr + 15); }
  const grow = ease(3.9, 4.7, p) * (1 - ease(5.7, 6.3, p)), rowH = H * .15, oy0 = H * .5 - rowH * 1.5;
  TASKS.forEach(([name], i) => {
    const y = oy0 + i * rowH, win = i === k, prob = (win ? .84 : [.07, .05, .04, .06][(i + k) % 4]) * grow;
    g.strokeStyle = C.line; g.lineWidth = 1.2; g.beginPath(); g.moveTo(fxn + fr, fyn); g.bezierCurveTo(mix(fxn, ox0, .7), fyn, mix(fxn, ox0, .4), y, ox0, y); g.stroke();
    g.fillStyle = C.soft; rr(g, ox0, y + 4, ox1 - ox0, small ? 4 : 5, 3); g.fill();
    g.fillStyle = win ? C.accent : C.muted; rr(g, ox0, y + 4, Math.max(0, (ox1 - ox0) * prob), small ? 4 : 5, 3); g.fill();
    g.fillStyle = win && grow > .5 ? C.ink : C.muted; g.font = `${win && grow > .5 ? 600 : 400} ${fs}px ${C.sans}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText(name, ox0, y - 1);
  });
}

/* ------------------------------------------------------------------ C1 · blind low-dose CT reconstruction */
// a drawn chest slice (not a scan), and which tissue each point belongs to: 0 air, 1 lung, 2 bone, 3 soft tissue
const inEll = (u, v, cx, cy, rx, ry) => ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1;
const tissue = (u, v) => !inEll(u, v, .5, .52, .44, .36) ? 0 : inEll(u, v, .5, .79, .055, .055) ? 2
  : (inEll(u, v, .29, .5, .14, .21) || inEll(u, v, .71, .5, .14, .21)) ? 1 : 3;
let ctSlice = null, ctNoise = null, ctFine = null;
function ctAssets() {
  const S = 96, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  ctSlice = mk(S, S);
  const g = ctSlice.getContext('2d'), ell = (cx, cy, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx * S, cy * S, rx * S, ry * S, 0, 0, 7); g.fill(); };
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  ell(.5, .52, .44, .36, '#8b9096'); ell(.5, .52, .41, .33, '#6d7279');
  ell(.29, .5, .14, .21, '#14171b'); ell(.71, .5, .14, .21, '#14171b');
  ell(.51, .47, .085, .1, '#8f959c'); ell(.5, .79, .055, .055, '#ecedee'); ell(.5, .79, .022, .022, '#777b80');
  for (const [x, y] of [[.25, .42], [.33, .56], [.27, .6], [.74, .44], [.68, .58], [.75, .6]]) ell(x, y, .014, .014, '#5c6066');
  ctNoise = [0, 1, 2, 3].map(() => {                             // streaky grain, wider than it is tall
    const small = mk(32, 96), sg = small.getContext('2d'), im = sg.createImageData(32, 96);
    for (let i = 0; i < 32 * 96; i++) { const v = Math.random() * 255; im.data.set([v, v, v, 150], i * 4); }
    sg.putImageData(im, 0, 0);
    const c = mk(S, S); c.getContext('2d').drawImage(small, 0, 0, S, S); return c;
  });
  ctFine = [0, 1, 2, 3].map(() => {                              // plain fine grain, the kind added on purpose in stage 1
    const c = mk(S, S), cg = c.getContext('2d'), im = cg.createImageData(S, S);
    for (let i = 0; i < S * S; i++) { const v = Math.random() * 255; im.data.set([v, v, v, 150], i * 4); }
    cg.putImageData(im, 0, 0); return c;
  });
}
const QUERIES = [[1, 2], [3, 2], [2, 4], [4, 3], [3, 5], [1, 3], [5, 1]];   // grid cells the attention visits, as [column, row]
// the network, left to right: [kind, depth]. E encoder, A attention non-local module, D decoder, R refiner, H output heads
const CT_NET = [['E', 0], ['E', 1], ['E', 2], ['E', 3], ['A', 4], ['D', 3], ['A', 3], ['D', 2], ['D', 1], ['D', 0], ['R', 0], ['H', 0]];
const CT_SKIPS = [[0, 9], [1, 8], [2, 7], [3, 5]];

function blindCT(g, W, H, t) {
  if (!ctSlice) ctAssets();
  const small = W < 520, T = 12.4, p = t % T, S1 = 5.8, stage = p < S1 ? 1 : 2, q = stage === 1 ? p : p - S1, len = stage === 1 ? S1 : T - S1;
  const fs = small ? 9.5 : 12, fade = ease(0, .5, q) * (1 - ease(len - .5, len, q)), frozen = stage === 2 ? ease(.2, 1, q) : 0;
  const green = root.dataset.theme === 'dark' ? '#6fcf8a' : '#2f9e55', ice = root.dataset.theme === 'dark' ? '#8fc7ff' : '#3b8fd6';
  const text = (str, x, y, o = {}) => { g.fillStyle = o.color || C.muted; g.font = `${o.weight || 400} ${o.size || fs}px ${o.mono ? C.mono : C.sans}`; g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'alphabetic'; g.fillText(str, x, y); };
  const picture = (x, y, w, paint) => { g.save(); rr(g, x, y, w, w, 5); g.clip(); paint(); g.restore(); g.strokeStyle = C.line; g.lineWidth = 1; rr(g, x, y, w, w, 5); g.stroke(); };
  const flake = (x, y, r) => { g.strokeStyle = ice; g.lineWidth = 1.4; g.lineCap = 'round'; for (let a = 0; a < 3; a++) { const c = Math.cos(a * Math.PI / 3 + .52) * r, d = Math.sin(a * Math.PI / 3 + .52) * r; g.beginPath(); g.moveTo(x - c, y - d); g.lineTo(x + c, y + d); g.stroke(); } };

  // which stage we are in
  const chips = small ? ['1 · Learn anatomy', '2 · Adapt to noise'] : ['Stage 1 · Learn anatomy', 'Stage 2 · Adapt to real noise'];
  let cx = W * .03; const chipH = fs + 12;
  chips.forEach((name, n) => {
    g.font = `600 ${fs}px ${C.sans}`; const w = g.measureText(name).width + 20, act = n + 1 === stage;
    rr(g, cx, 10, w, chipH, chipH / 2); g.fillStyle = act ? C.accent : C.soft; g.fill();
    text(name, cx + w / 2, 10 + chipH / 2 + 1, { color: act ? '#fff' : C.muted, weight: 600, base: 'middle' });
    cx += w + 8;
  });
  const about = stage === 1 ? (small ? 'full-dose scans + synthetic noise · every weight trains' : 'full-dose scans with synthetic noise added · supervised · every weight trains')
    : (small ? 'real low-dose scans, no clean pairs · anatomy frozen' : 'real low-dose scans, no clean pairs · self-supervised · anatomy weights frozen');
  g.globalAlpha = fade;
  small ? text(about, W * .03, 10 + chipH + fs * 1.6, { align: 'left', size: fs - .5 }) : text(about, W * .97, 10 + chipH / 2 + 1, { align: 'right', base: 'middle' });
  g.globalAlpha = 1;

  const top = 10 + chipH + (small ? fs * 2.6 : 36), bottom = H - (small ? 30 : 34), A = bottom - top, x0 = W * .03;
  const s = Math.min(A * .5, W * .19), iy = top + A * .3, o = Math.min(A * .26, W * .115), ox = W * .97 - o;

  // what goes in
  const grain = stage === 1 ? ctFine[Math.floor(t * 8) % 4] : ctNoise[Math.floor(t * 8) % 4];
  g.globalAlpha = .25 + .75 * fade;
  picture(x0, iy - s / 2, s, () => {
    g.save(); if (stage === 2) { g.translate(2 * x0 + s, 0); g.scale(-1, 1); }       // a different patient: the two sets are not paired
    g.drawImage(ctSlice, x0, iy - s / 2, s, s); g.restore();
    g.globalAlpha = (stage === 1 ? .5 * ease(.5, 1.5, q) : .62) * fade; g.drawImage(grain, x0, iy - s / 2, s, s);
  });
  g.globalAlpha = 1;
  text(stage === 1 ? (small ? 'full dose + noise' : 'full-dose scan + added noise') : (small ? 'low-dose scan' : 'low-dose scan, unknown noise'), x0 + s / 2, iy + s / 2 + fs * 1.5, { color: C.ink, size: fs - .5 });

  // the network
  const nx0 = x0 + s + (small ? 10 : 26), nx1 = ox - (small ? 10 : 26), dx = (nx1 - nx0) / CT_NET.length, bw = dx * .56, base = A * .5, shift = A * .085;
  const geo = CT_NET.map(([kind, lv], n) => { const h = (kind === 'A' ? .7 : 1) * base * (1 - .16 * Math.min(lv, 3.6)), y = top + lv * (shift + .08 * base); return { kind, lv, x: nx0 + n * dx + (dx - bw) / 2, y, h, cy: y + h / 2 }; });
  g.strokeStyle = C.line; g.lineWidth = 1.2;
  for (const [a, b] of CT_SKIPS) { g.beginPath(); g.moveTo(geo[a].x + bw, geo[a].y + 5); g.lineTo(geo[b].x, geo[b].y + 5); g.stroke(); }
  const flow = ((q - .4) % 1.9) / 1.4, at = flow * (CT_NET.length - 1);       // a signal passing through, again and again
  geo.forEach((b, n) => {
    const stays = b.kind === 'E' || b.kind === 'D', hue = { E: C.muted, D: C.ink, A: C.accent, R: C.blue, H: C.teal }[b.kind];
    const ice01 = stays ? frozen : 0, lit = flow >= 0 && flow <= 1 ? Math.max(0, 1 - Math.abs(at - n)) : 0;
    const parts = b.kind === 'H' ? [[b.y, b.h * .46, C.teal], [b.y + b.h * .54, b.h * .46, green]] : [[b.y, b.h, hue]];
    for (const [y, h, col] of parts) {
      rr(g, b.x, y, bw, h, 3); g.fillStyle = C.surface; g.fill();
      g.globalAlpha = mix(stays ? .3 : .78, .1, ice01) + .22 * lit * (1 - ice01); g.fillStyle = col; g.fill();
      if (ice01 > 0) { g.globalAlpha = .2 * ice01; g.fillStyle = ice; g.fill(); }
      g.globalAlpha = 1; g.lineWidth = 1.3;
      if (ice01 < .5) { g.setLineDash([4, 3]); g.lineDashOffset = -t * 14; g.strokeStyle = col; } else g.strokeStyle = ice;      // marching outline: these weights are being updated
      g.stroke(); g.setLineDash([]);
    }
    if (ice01 > .3) { g.globalAlpha = ice01; flake(b.x + bw / 2, b.y - (small ? 7 : 9), small ? 3.5 : 4.5); g.globalAlpha = 1; }
  });
  if (flow >= 0 && flow <= 1) {
    const n = Math.min(CT_NET.length - 2, Math.floor(at)), f = at - n, px = mix(geo[n].x, geo[n + 1].x, f) + bw / 2, py = mix(geo[n].cy, geo[n + 1].cy, f);
    g.fillStyle = C.accent; g.shadowColor = C.accent; g.shadowBlur = 10; g.beginPath(); g.arc(px, py, small ? 3 : 4, 0, 7); g.fill(); g.shadowBlur = 0;
  }
  if (!small) {
    const tag = (str, a, b, col) => text(str, (geo[a].x + geo[b].x + bw) / 2, top - 20, { mono: true, size: 10.5, color: col });
    tag('encoder', 0, 1); tag('decoder', 8, 9); tag('refine', 10, 10, C.blue); tag('heads', 11, 11, C.teal);
  }
  text(small ? 'ATT-NLM' : 'ATT-NLM ×2', (geo[4].x + geo[6].x + bw) / 2, geo[4].y + geo[4].h + fs * 1.4, { mono: true, size: small ? 9 : 10.5, color: C.accent });

  // inside the attention module: a region borrows from its look-alikes elsewhere in the slice
  const cw = small ? Math.min(9, dx * .62) : Math.min(15, dx * .62), ch = cw * .6, sk = -cw * .32, gx = geo[1].x + bw / 2 + (small ? 0 : dx * .2), gy = top + A * .83;
  const cell = (i, j) => [gx + (i - 2.5) * cw + (j - 2.5) * sk, gy + (j - 2.5) * ch];
  const step = Math.floor(q / .62) % QUERIES.length, [qi, qj] = QUERIES[step], kind = tissue((qi + .5) / 6, (qj + .5) / 6), tone = ['#2b3038', '#3d5a80', '#d9dde2', '#8a9099'], mates = [];
  g.strokeStyle = C.accent; g.globalAlpha = .5; g.lineWidth = 1; g.setLineDash([2, 3]);
  g.beginPath(); g.moveTo(geo[4].x + bw / 2, geo[4].y + geo[4].h + fs * 1.8); g.quadraticCurveTo(geo[4].x + bw / 2, gy, gx + 3.4 * cw, gy); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
    const [x, y] = cell(i, j), k = tissue((i + .5) / 6, (j + .5) / 6), isQ = i === qi && j === qj, same = k === kind && !isQ;
    g.beginPath(); g.moveTo(x - cw / 2 - sk / 2, y - ch / 2); g.lineTo(x + cw / 2 - sk / 2, y - ch / 2); g.lineTo(x + cw / 2 + sk / 2, y + ch / 2); g.lineTo(x - cw / 2 + sk / 2, y + ch / 2); g.closePath();
    g.fillStyle = tone[k]; g.globalAlpha = .5; g.fill(); g.globalAlpha = 1;
    if (isQ || same) { g.fillStyle = isQ ? C.accent : C.teal; g.globalAlpha = isQ ? .95 : .6; g.fill(); g.globalAlpha = 1; }
    g.strokeStyle = C.surface; g.lineWidth = 1; g.stroke();
    if (same) mates.push([x, y]);
  }
  const [qx, qy] = cell(qi, qj), grow = ease(0, .35, q % .62);
  g.strokeStyle = C.teal; g.lineWidth = 1.2;
  mates.filter((_, n) => n % Math.ceil(mates.length / 5) === 0).forEach(([x, y]) => {
    const ex = mix(qx, x, grow), ey = mix(qy, y, grow);
    g.beginPath(); g.moveTo(qx, qy); g.quadraticCurveTo((qx + ex) / 2, (qy + ey) / 2 - Math.hypot(x - qx, y - qy) * .35 * grow, ex, ey); g.stroke();
  });
  text(small ? 'non-local attention' : 'non-local attention in latent space', gx, gy + ch * 3 + fs * 1.3, { size: fs - 1 });

  // what comes out: variance map, noise map, and the slice with that noise removed
  const got = ease(1.9, 2.5, q) * fade, wipe = ease(2.6, 3.8, q) * fade, gap = (A - 3 * o - 14) / 2;
  const outs = [[small ? 'variance' : 'variance map', green], [small ? 'noise' : 'estimated noise', C.teal], [small ? 'result' : 'input − noise', C.accent]];
  outs.forEach(([name, col], n) => {
    const y = top + n * (o + gap);
    g.globalAlpha = n < 2 ? .25 + .75 * got : 1;
    picture(ox, y, o, () => {
      if (n === 0) { g.fillStyle = '#23262b'; g.fillRect(ox, y, o, o); g.globalAlpha = got * .55; g.filter = 'blur(2px)'; g.drawImage(ctSlice, ox, y, o, o); g.filter = 'none'; }
      else if (n === 1) { g.fillStyle = '#7d8187'; g.fillRect(ox, y, o, o); g.globalAlpha = got * .7; g.drawImage(grain, ox, y, o, o); }
      else { g.fillStyle = C.soft; g.fillRect(ox, y, o, o); g.save(); g.beginPath(); g.rect(ox, y, o * wipe, o); g.clip();
        if (stage === 2) { g.translate(2 * ox + o, 0); g.scale(-1, 1); } g.drawImage(ctSlice, ox, y, o, o); g.restore();
        if (wipe > 0 && wipe < 1) { g.fillStyle = C.teal; g.fillRect(ox + o * wipe - 1, y, 2, o); } }
    });
    g.globalAlpha = 1;
    text(name, ox + o / 2, y + o + (small ? 11 : 13), { size: small ? 8.5 : 10.5, mono: true, color: col });
  });

  // legend
  const ly = H - 12; let lx = W * .03;
  g.setLineDash([4, 3]); g.lineDashOffset = -t * 14; g.strokeStyle = C.accent; g.lineWidth = 1.3; rr(g, lx, ly - 9, 14, 10, 2); g.stroke(); g.setLineDash([]);
  text(small ? 'training' : 'weights being trained', lx + 20, ly, { align: 'left', size: fs - 1 }); lx += 20 + g.measureText(small ? 'training' : 'weights being trained').width + 18;
  flake(lx + 5, ly - 4, 4.5); text(small ? 'frozen' : 'weights frozen', lx + 15, ly, { align: 'left', size: fs - 1 });
  text(stage === 1 ? (small ? 'target: the clean scan' : 'checked against the clean scan, its edges and gradients') : (small ? 'no clean target' : 'no clean target: noise-aware self-supervised loss'), W * .97, ly, { align: 'right', size: fs - 1, color: C.ink });
}

/* ------------------------------------------------------------------ shared drawing kit for the conference papers */
const hash = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
const speech = u => Math.sin(u * 95) * Math.max(0, Math.sin(u * 10.5 + .8)) ** 1.4 * (.65 + .35 * Math.sin(u * 27));
const TALL = w => w < 520 ? Math.max(280, w * .86) : w * .43;
function kit(g, W, H, t) {
  const small = W < 520, fs = small ? 9.5 : 12;
  const text = (str, x, y, o = {}) => { g.fillStyle = o.color || C.muted; g.font = `${o.weight || 400} ${o.size || fs}px ${o.mono ? C.mono : C.sans}`; g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'alphabetic'; g.fillText(str, x, y); };
  // a block with a centred label (one line, or several). train: marching outline; lit: 0..1 glow; a: overall opacity
  const box = (x, y, w, h, col, label, o = {}) => {
    const a = o.a ?? 1;
    rr(g, x, y, w, h, o.r ?? 5); g.globalAlpha = a; g.fillStyle = C.surface; g.fill();
    g.globalAlpha = a * ((o.fill ?? .14) + .3 * (o.lit || 0)); g.fillStyle = col; g.fill();
    g.globalAlpha = a; g.lineWidth = 1.3; g.strokeStyle = col; if (o.train) { g.setLineDash([4, 3]); g.lineDashOffset = -t * 14; } g.stroke(); g.setLineDash([]);
    const lines = [].concat(label || []), size = o.size || fs, lh = size * 1.25;
    lines.forEach((s, i) => text(s, x + w / 2, y + h / 2 + 1 + (i - (lines.length - 1) / 2) * lh, { color: o.ink || C.ink, base: 'middle', size, weight: 500, mono: o.mono }));
    g.globalAlpha = 1;
  };
  const wire = (pts, o = {}) => {
    g.globalAlpha = o.a ?? 1; g.strokeStyle = g.fillStyle = o.color || C.line; g.lineWidth = o.lw || 1.2; g.lineJoin = 'round';
    if (o.dash) { g.setLineDash(o.dash); g.lineDashOffset = o.march ? -t * o.march : 0; }
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]);
    if (o.arrow) { const [x1, y1] = pts.at(-1), [x0, y0] = pts.at(-2), a = Math.atan2(y1 - y0, x1 - x0), r = small ? 4 : 5;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - r * Math.cos(a - .45), y1 - r * Math.sin(a - .45)); g.lineTo(x1 - r * Math.cos(a + .45), y1 - r * Math.sin(a + .45)); g.closePath(); g.fill(); }
    g.globalAlpha = 1;
  };
  const along = (pts, u) => {
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = seg.reduce((a, b) => a + b, 0);
    let d = clamp(u, 0, 1) * total;
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const f = seg[i] ? d / seg[i] : 0; return [mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f)]; } d -= seg[i]; }
    return pts[0];
  };
  const dot = (pts, u, col = C.accent, r = small ? 3 : 4) => { if (!(u > 0 && u < 1)) return; const [x, y] = along(pts, u); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 10; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.shadowBlur = 0; };
  const wave = (x0, x1, y, amp, f, col = C.ink, o = {}) => {
    g.globalAlpha = o.a ?? 1; g.strokeStyle = col; g.lineWidth = o.lw || 1.1; g.beginPath();
    const end = mix(x0, x1, o.upto ?? 1);
    for (let x = x0; x <= end; x += 1.25) { const v = y - amp * clamp(f((x - x0) / (x1 - x0)), -1.25, 1.25); x === x0 ? g.moveTo(x, v) : g.lineTo(x, v); }
    g.stroke(); g.globalAlpha = 1;
  };
  // the row of stage chips, with a one-line note; returns where the drawing area starts
  const chips = (names, active, note, fade = 1) => {
    let cx = W * .03; const chipH = fs + 12;
    names.forEach((name, n) => {
      g.font = `600 ${fs}px ${C.sans}`; const w = g.measureText(name).width + 20, act = n === active;
      rr(g, cx, 10, w, chipH, chipH / 2); g.fillStyle = act ? C.accent : C.soft; g.fill();
      text(name, cx + w / 2, 10 + chipH / 2 + 1, { color: act ? '#fff' : C.muted, weight: 600, base: 'middle' });
      cx += w + 8;
    });
    g.globalAlpha = fade;
    if (note) small ? text(note, W * .03, 10 + chipH + fs * 1.6, { align: 'left', size: fs - .5 }) : text(note, W * .97, 10 + chipH / 2 + 1, { align: 'right', base: 'middle' });
    g.globalAlpha = 1;
    return 10 + chipH + (small ? fs * 2.6 : 20);
  };
  const node = (x, y, r, sign, col = C.ink, glow = 0) => {
    g.fillStyle = C.surface; g.strokeStyle = col; g.lineWidth = 1.4; g.shadowColor = C.accent; g.shadowBlur = 14 * glow;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.shadowBlur = 0; g.stroke();
    text(sign, x, y + 1, { color: col, base: 'middle', weight: 600, size: r * 1.15 });
  };
  return { small, fs, text, box, wire, along, dot, wave, chips, node };
}

/* ------------------------------------------------------------------ C3 · N2N2N speech enhancement without clean targets */
function n2n2n(g, W, H, t) {
  const { small, fs, text, box, wire, dot, wave, chips } = kit(g, W, H, t);
  const T = 11.6, p = t % T, S1 = 6, train = p < S1, q = train ? p : p - S1, len = train ? S1 : T - S1, fade = ease(0, .5, q) * (1 - ease(len - .5, len, q));
  const top = chips(small ? ['Train', 'Test · 3 passes'] : ['Train · no clean speech needed', 'Test · three passes'], train ? 0 : 1,
    train ? (small ? 'noisy target, noisier input' : 'target: noisy speech · input: the same clip with more noise') : (small ? 'the output goes back in' : 'the output is fed back in, cleaner on every pass'), fade);
  const A = H - top - 8, cy = top + A * .36, amp = A * .1, seed = Math.floor(t * 14);
  const pass = train ? 0 : Math.min(2, Math.floor(q / 1.75)), nin = train ? 1 : [.85, .42, .2][pass], nout = train ? .42 : [.42, .2, .05][pass];
  const sig = (n, s) => u => speech(u) * .8 + hash(Math.floor(u * 80), seed + s) * .5 * n;
  const ix0 = W * .03, ix1 = W * .21, sx = W * .245, sw = W * .075, gx = W * .385, gw = W * .215, bh = A * .19, ox0 = W * .66, ox1 = W * .835, dx0 = W * .875, dw = W * .095;
  const gy = [cy - A * .17, cy + A * .17], m1 = (sx + sw + gx) / 2, m2 = (gx + gw + ox0) / 2, ty = top + A * .86;

  wave(ix0, ix1, cy, amp, sig(nin, 0), C.ink, { a: .3 + .7 * fade });
  text(train ? (small ? 'noisier input' : 'input: target + noise (−5 dB)') : (small ? 'noisy speech' : 'noisy speech in'), (ix0 + ix1) / 2, cy - amp * 1.5 - 4, { color: C.ink, size: fs - .5 });
  wire([[ix1 + 3, cy], [sx, cy]], { arrow: true });
  const paths = gy.map(y => [[ix1 + 3, cy], [sx, cy], [sx + sw, cy], [m1, cy], [m1, y], [gx, y], [gx + gw, y], [m2, y], [m2, cy], [ox0, cy]]);
  const flow = train ? ((q - .3) % 1.9) / 1.5 : ((q % 1.75) - .1) / 1.1;
  gy.forEach((y, i) => {
    wire([[sx + sw, cy], [m1, cy], [m1, y], [gx, y]], { arrow: true }); wire([[gx + gw, y], [m2, y], [m2, cy], [ox0 - 3, cy]]);
    dot(paths[i], flow, C.accent);
  });
  box(sx, cy - bh / 2, sw, bh, C.muted, 'STFT', { mono: true, size: fs - 1 });
  gy.forEach((y, i) => box(gx, y - bh / 2, gw, bh, C.accent, small ? (i ? 'RA-UNet · imag' : 'RA-UNet · real') : (i ? 'RA-UNet · imaginary part' : 'RA-UNet · real part'), { train, lit: flow > .35 && flow < .75 ? 1 : 0, size: small ? 8.5 : fs }));
  text(small ? 'generator' : 'generator: residual + attention U-Nets', gx + gw / 2, gy[0] - bh / 2 - 7, { mono: true, size: small ? 8.5 : 10.5, color: C.accent });
  wave(ox0, ox1, cy, amp, sig(nout, 5), C.accent, { a: .3 + .7 * fade, lw: 1.3 });
  text(train ? 'generated' : (small ? `pass ${pass + 1} of 3` : `enhanced · pass ${pass + 1} of 3`), (ox0 + ox1) / 2, cy - amp * 1.5 - 4, { color: C.ink, size: fs - .5 });

  if (train) {                                                    // training only: the critic, and the noisy target
    const a = fade, mx = (ox0 + ox1) / 2;
    wave(ox0, ox1, ty, amp * .9, sig(.42, 9), C.teal, { a });
    g.globalAlpha = a;
    text(small ? 'noisy target' : 'target: noisy speech, never clean', mx, ty + amp + fs * 1.1, { color: C.teal, size: fs - .5 });
    text(small ? 'MSE' : 'MSE × 100', mx + 6, (cy + ty) / 2 + 3, { align: 'left', mono: true, size: fs - 1.5 });
    text(small ? 'real?' : 'real or generated?', dx0 + dw / 2, cy - bh * .8 - 7, { size: fs - 1.5, color: C.blue });
    g.globalAlpha = 1;
    wire([[mx, cy + amp * 1.3], [mx, ty - amp * 1.2]], { dash: [3, 3], a, color: C.muted });
    wire([[ox1 + 3, cy], [dx0, cy]], { arrow: true, a }); wire([[ox1 + 3, ty], [dx0 + dw / 2, ty], [dx0 + dw / 2, cy + bh * .8 + 2]], { arrow: true, a });
    box(dx0, cy - bh * .8, dw, bh * 1.6, C.blue, small ? ['critic'] : ['critic', 'ResNet-18'], { train: true, a, size: small ? 8.5 : fs - 1 });
  } else {                                                        // test: round it goes
    const by = top + A * .82, loop = [[(ox0 + ox1) / 2, cy + amp * 1.4], [(ox0 + ox1) / 2, by], [(ix0 + ix1) / 2, by], [(ix0 + ix1) / 2, cy + amp * 1.4]];
    wire(loop, { arrow: true, dash: [5, 4], march: 16, color: C.accent, a: fade });
    if (pass < 2) dot(loop, ((q % 1.75) - 1.2) / .5, C.accent);
    g.globalAlpha = fade;
    for (let i = 0; i < 3; i++) { g.fillStyle = i <= pass ? C.accent : C.line; g.beginPath(); g.arc(W * .5 + (i - 1) * 16, by + 14, 4.5, 0, 7); g.fill(); }
    text(small ? 'fed back in' : 'fed back in · works down to −15 dB', W * .5, by - 8, { size: fs - .5 });
    g.globalAlpha = 1;
  }
}

/* ------------------------------------------------------------------ C4 · WnD-UNET */
const U_LV = [0, 1, 2, 3, 4, 3, 2, 1, 0];
function wndUnet(g, W, H, t) {
  const { small, fs, text, wire, dot, wave, chips, node } = kit(g, W, H, t);
  const T = 7.6, p = t % T, hard = Math.floor(t / T) % 2, fade = ease(0, .5, p) * (1 - ease(T - .5, T, p)), seed = Math.floor(t * 14), n = hard ? 1.25 : .5;
  const top = chips(small ? ['at 5 dB', 'at −10 dB'] : ['Noisy speech at 5 dB', 'at −10 dB'], hard, small ? 'waveform in, waveform out' : 'waveform and wavelet view in · clean waveform straight out', fade);
  const A = H - top - 8, ix0 = W * .03, ix1 = W * .2, amp = A * .09, y1 = top + A * .2, y2 = top + A * .6, y3 = top + A * .84, mx = (ix0 + ix1) / 2;
  const noisy = u => speech(u) * .8 + hash(Math.floor(u * 80), seed) * .45 * n;
  wave(ix0, ix1, y1, amp, noisy, C.ink, { a: .3 + .7 * fade });
  text('noisy waveform', mx, y1 - amp * 1.5 - 3, { color: C.ink, size: fs - .5 });
  wire([[mx, y1 + amp * 1.4], [mx, y2 - amp * 1.3]], { arrow: true });
  text(small ? 'DWT' : 'DWT (db1)', mx + 7, (y1 + y2) / 2 + 3, { align: 'left', mono: true, size: fs - 1.5 });
  // wavelet coefficients: a coarse approximation and the fine detail
  const bars = (y, f, col) => { g.fillStyle = col; g.globalAlpha = .3 + .6 * fade; const N = small ? 22 : 34, bw = (ix1 - ix0) / N; for (let i = 0; i < N; i++) { const v = clamp(f(i / N), -1.2, 1.2) * amp * .9; g.fillRect(ix0 + i * bw, y - Math.max(v, 0), bw - 1, Math.abs(v) || 1); } g.globalAlpha = 1; };
  bars(y2, u => (noisy(u) + noisy(u + .012)) * .6, C.blue); bars(y3, u => (noisy(u) - noisy(u + .012)) * .7, C.teal);
  text('approximation', ix0, y2 + amp + fs * .9, { align: 'left', size: fs - 1.5, color: C.blue }); text('detail', ix0, y3 + amp + fs * .9, { align: 'left', size: fs - 1.5, color: C.teal });
  // stack as channels
  const cx = W * .27, cy = top + A * .47, r = small ? 8 : 11, flow = ((p - .5) % 2.3) / 1.7;
  wire([[ix1 + 3, y1], [cx, y1], [cx, cy - r]], { arrow: true }); wire([[ix1 + 3, y3], [cx, y3], [cx, cy + r]], { arrow: true }); wire([[ix1 + 3, y2], [cx, y2]]);
  node(cx, cy, r, '+'); if (!small) text('as channels', cx + r + 4, cy + r + 12, { size: fs - 1.5, align: 'left' });
  // the 1D U-Net
  const ux0 = W * .33, ux1 = W * .74, dx = (ux1 - ux0) / U_LV.length, bw = dx * .56, base = A * .4;
  const geo = U_LV.map((lv, i) => { const h = base * (1 - .15 * lv), y = top + A * .12 + lv * A * .105; return { x: ux0 + i * dx + (dx - bw) / 2, y, h, cy: y + h / 2, enc: i < 5 }; });
  wire([[cx + r, cy], [geo[0].x - 2, cy]], { arrow: true });
  for (const [a, b] of [[0, 8], [1, 7], [2, 6], [3, 5]]) wire([[geo[a].x + bw, geo[a].y + 5], [geo[b].x, geo[b].y + 5]], { dash: [2, 3], color: C.muted });
  const at = flow * (geo.length - 1);
  geo.forEach((b, i) => {
    const col = b.enc ? C.blue : C.accent, lit = flow >= 0 && flow <= 1 ? Math.max(0, 1 - Math.abs(at - i)) : 0;
    rr(g, b.x, b.y, bw, b.h, 3); g.fillStyle = C.surface; g.fill(); g.globalAlpha = .3 + .5 * lit; g.fillStyle = col; g.fill(); g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 1.3; g.stroke();
  });
  if (flow > 0 && flow < 1) { const i = Math.min(geo.length - 2, Math.floor(at)); dot([[geo[i].x + bw / 2, geo[i].cy], [geo[i + 1].x + bw / 2, geo[i + 1].cy]], clamp(at - i, .01, .99)); }
  text(small ? 'encoder' : 'encoder · ConvNeXt', geo[1].x + bw / 2, top + A * .05, { mono: true, size: small ? 8.5 : 10.5, color: C.blue });
  text(small ? 'decoder' : 'decoder · residual', geo[7].x + bw / 2, top + A * .05, { mono: true, size: small ? 8.5 : 10.5, color: C.accent });
  text(small ? '1D U-Net, skip links' : '1D U-Net with skip connections', (ux0 + ux1) / 2, geo[4].y + geo[4].h + fs * 1.6, { size: fs - .5 });
  // out: the waveform itself
  const ox0 = W * .79, ox1 = W * .97, oy = geo[8].cy, done = ease(2.1, 3.3, p) * (1 - ease(T - .5, T, p));
  wire([[geo[8].x + bw, oy], [ox0 - 3, oy]], { arrow: true }); wire([[ox0, oy], [ox1, oy]], { dash: [2, 3] });
  wave(ox0, ox1, oy, amp, u => speech(u) * .8 + hash(Math.floor(u * 80), seed + 3) * (hard ? .13 : .03), C.accent, { upto: done, lw: 1.4 });
  text(small ? 'enhanced' : 'enhanced waveform', (ox0 + ox1) / 2, oy - amp * 1.5 - 3, { color: C.ink, size: fs - .5 });
  g.globalAlpha = ease(3.3, 3.9, p) * fade; text(`STOI ${hard ? '0.79' : '0.97'}`, (ox0 + ox1) / 2, oy + amp + fs * 1.8, { mono: true, color: C.accent, weight: 600, size: fs + 1 }); g.globalAlpha = 1;
  wave(ox0, ox1, y3 - amp * .3, amp * .8, u => speech(u) * .8, C.muted, { a: .7 });
  text(small ? 'clean target (MSE)' : 'clean speech: target (MSE)', (ox0 + ox1) / 2, y3 + amp + fs * .9, { size: fs - 1.5 });
}

/* ------------------------------------------------------------------ C8 · DPMAS-Net */
const GRADS = [[.4, .6], [1.3, 1.55], [2.3, .9], [3.2, 1.9], [4.3, 1.25], [5.4, .7]];      // per-sample gradients as [angle, length]; the clip radius is 1
function dpmas(g, W, H, t) {
  const { small, fs, text, box, wire, dot, wave, chips, node } = kit(g, W, H, t);
  const T = 10.4, p = t % T, S1 = 4.6, priv = p >= S1, q = priv ? p - S1 : p, len = priv ? T - S1 : S1, fade = ease(0, .5, q) * (1 - ease(len - .5, len, q)), loop = Math.floor(t / T);
  const top = chips(small ? ['Recognise', 'Train privately'] : ['Recognise the gesture', 'Train with differential privacy'], priv ? 1 : 0,
    priv ? (small ? 'clip each gradient, add noise' : 'every update is clipped and blurred with noise') : (small ? 'two views, two branches' : 'two views of the signal, two branches, one decision'), fade);
  const A = H - top - 8, R = A * .6, cy = top + R * .5, ix0 = W * .03, ix1 = W * .165;
  // EMG channels with a masked stretch
  const mk = .15 + .5 * (.5 + .5 * Math.sin(loop * 2.1));
  for (let r = 0; r < 4; r++) wave(ix0, ix1, top + R * (.17 + r * .22), R * .08, u => (u > mk && u < mk + .22) ? 0 : hash(Math.floor(u * 70 + t * 30), r) * (.35 + .65 * Math.max(0, Math.sin(u * 7 - t * 2 + r)) ** 2), C.ink, { a: .35 + .55 * fade });
  g.fillStyle = C.muted; g.globalAlpha = .22; g.fillRect(mix(ix0, ix1, mk), top + R * .05, (ix1 - ix0) * .22, R * .9); g.globalAlpha = 1;
  text(small ? 'EMG, masked' : 'EMG · masked', small ? ix0 : (ix0 + ix1) / 2, top + R + fs * 1.1, { color: C.ink, size: fs - .5, align: small ? 'left' : 'center' });
  // two feature maps
  const fx = W * .205, fw = W * .085, fh = R * .36, fy = [top + R * .04, top + R * .54];
  ['STFT', 'MFCC'].forEach((name, i) => {
    const cols = 8, rows = 5, cw = fw / cols, ch = fh / rows;
    for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
      const v = .5 + .5 * Math.sin(a * (i ? 1.3 : .8) + b * (i ? .6 : 1.7) + t * (i ? 1.2 : 2) + i * 2);
      g.globalAlpha = (.15 + .7 * v * (i ? 1 : (rows - b) / rows)) * (.4 + .6 * fade); g.fillStyle = i ? C.teal : C.blue; g.fillRect(fx + a * cw, fy[i] + b * ch, cw - 1, ch - 1);
    }
    g.globalAlpha = 1; text(name, fx + fw / 2, fy[i] + fh + fs * .95, { mono: true, size: fs - 1.5, color: i ? C.teal : C.blue });
    wire([[ix1 + 3, cy], [fx - 4, fy[i] + fh / 2]], { arrow: true });
  });
  // two branches
  const jx = W * .315, bx = W * .36, bw = W * .27, bh = R * .34, by = [top + R * .22, top + R * .76], kx = W * .685, r = small ? 8 : 11, hx = W * .735, hw = W * .065, ox0 = W * .84, ox1 = W * .97;
  wire([[fx + fw + 3, fy[0] + fh / 2], [jx, fy[0] + fh / 2], [jx, fy[1] + fh / 2], [fx + fw + 3, fy[1] + fh / 2]]);
  const flow = priv ? -1 : ((q - .3) % 2) / 1.5;
  by.forEach((y, i) => {
    const path = [[jx, cy], [bx - W * .022, cy], [bx - W * .022, y], [bx, y], [bx + bw, y], [kx - W * .028, y], [kx - W * .028, cy], [kx - r, cy]];
    wire(path.slice(0, 4), { arrow: true }); wire(path.slice(4)); dot(path, flow, i ? C.accent : C.blue);
    box(bx, y - bh / 2, bw, bh, i ? C.accent : C.blue, i ? (small ? ['attention', '16 heads'] : ['Multi-head attention', '16 heads · 8 layers']) : (small ? ['conv ×4'] : ['Conv blocks × 4', 'conv · pool · ReLU · norm']), { train: priv, lit: flow > .3 && flow < .7 ? 1 : 0, size: small ? 8.5 : fs - .5 });
  });
  node(kx, cy, r, '+', C.ink, priv ? 0 : ease(1.3, 1.6, q % 2) * (1 - ease(1.7, 2, q % 2)));
  wire([[kx + r, cy], [hx, cy]], { arrow: true }); box(hx, cy - bh * .4, hw, bh * .8, C.muted, 'FC', { mono: true, train: priv, size: fs - 1 }); wire([[hx + hw, cy], [ox0 - 4, cy]], { arrow: true });
  const win = loop % 5, grow = priv ? 1 : ease(1.6, 2.3, q);
  for (let i = 0; i < 5; i++) {
    const y = top + R * (.12 + i * .19), v = (i === win ? .86 : [.05, .08, .03, .06][(i + win) % 4]) * grow;
    g.fillStyle = C.soft; rr(g, ox0, y, ox1 - ox0, 5, 3); g.fill(); g.fillStyle = i === win ? C.accent : C.muted; rr(g, ox0, y, Math.max(0, (ox1 - ox0) * v), 5, 3); g.fill();
  }
  text(small ? 'gesture' : 'gesture class', (ox0 + ox1) / 2, top + R + fs * 1.1, { color: C.ink, size: fs - .5 });

  // the private update: clip every sample's gradient to the same length, then add Gaussian noise
  const sy = top + A * .86, rad = Math.min(A * .1, W * .05), sx = W * .06 + rad, a = priv ? fade : .3, clip = priv ? ease(.7, 1.9, q) : 0, fuzz = priv ? ease(2.4, 3.3, q) : 0, jig = Math.floor(t * 7);
  g.globalAlpha = a; g.strokeStyle = C.teal; g.lineWidth = 1.2; g.setLineDash([3, 3]); g.beginPath(); g.arc(sx, sy, rad, 0, 7); g.stroke(); g.setLineDash([]);
  GRADS.forEach(([ang, l], i) => {
    const l2 = mix(l, Math.min(l, 1), clip) * .98 + fuzz * hash(i, jig) * .2, a2 = ang + fuzz * hash(i + 9, jig) * .4;
    wire([[sx, sy], [sx + Math.cos(a2) * l2 * rad, sy + Math.sin(a2) * l2 * rad]], { arrow: true, color: l > 1 && clip < .6 ? C.muted : C.accent, lw: 1.5, a });
  });
  g.globalAlpha = a;
  const lx = sx + rad * 2 + 10, on = v => v > .5 ? C.ink : C.muted;
  text(small ? '1 · clip to C = 1.0' : '1 · clip each sample’s gradient to length C = 1.0', lx, sy - fs * .55, { align: 'left', color: on(clip), size: fs - .5, weight: clip > .5 ? 500 : 400 });
  text(small ? '2 · add noise, σ = 1.1' : '2 · add Gaussian noise (σ = 1.1), then update the weights', lx, sy + fs * 1.05, { align: 'left', color: on(fuzz), size: fs - .5, weight: fuzz > .5 ? 500 : 400 });
  const px = W * .945, pw = small ? 13 : 16; g.strokeStyle = g.fillStyle = fuzz > .5 ? C.teal : C.muted; g.lineWidth = 1.8;       // padlock
  g.beginPath(); g.arc(px, sy - pw * .25, pw * .32, Math.PI, 0); g.stroke(); rr(g, px - pw / 2, sy - pw * .25, pw, pw * .8, 2.5); g.fill();
  g.globalAlpha = 1;
  if (priv) { const yb = top + R + fs * 2.3, back = [[px, sy - pw * .8], [px, yb], [bx + bw / 2, yb], [bx + bw / 2, by[1] + bh / 2 + 3]];
    wire(back, { arrow: true, dash: [5, 4], march: 16, color: C.teal, a: fade * fuzz }); if (fuzz > .9) dot(back, ((q - 3.3) % 1.4) / 1.1, C.teal); }
}

/* ------------------------------------------------------------------ C7 · sign language to text */
const SIGNS = ['book', 'drink', 'help', 'thank you'];
function signer(g, x, y, s, pose, col) {                          // head, shoulders and two arms; pose sets the arm angles
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = Math.max(1, s * .07); g.lineCap = 'round';
  g.beginPath(); g.arc(x, y - s * .28, s * .13, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - s * .26, y); g.lineTo(x + s * .26, y); g.moveTo(x, y - s * .12); g.lineTo(x, y + s * .36); g.stroke();
  for (const d of [-1, 1]) {
    const a1 = 1.25 + .5 * Math.sin(pose * 1.7 + d), a2 = a1 - 1.5 - .9 * Math.sin(pose * 2.3 + d * 2), sx = x + d * s * .26, ex = sx + d * Math.cos(a1) * s * .24, ey = y + Math.sin(a1) * s * .24;
    g.beginPath(); g.moveTo(sx, y); g.lineTo(ex, ey); g.lineTo(ex + d * Math.cos(a2) * s * .22, ey + Math.sin(a2) * s * .22); g.stroke();
  }
  g.lineCap = 'butt';
}
function signText(g, W, H, t) {
  const { small, fs, text, box, wire, dot, node } = kit(g, W, H, t);
  const T = 6.4, p = t % T, k = Math.floor(t / T) % SIGNS.length, fade = ease(0, .5, p) * (1 - ease(T - .5, T, p));
  const top = 12, A = H - top - 10, cy = top + A * .47;
  // the clip, and the frames picked from it at random
  const fx0 = W * .03, cols = 4, fw = W * (small ? .056 : .048), fh = fw * 1.1, gap = fw * .14, picks = [[0, 2, 5, 7], [1, 3, 4, 6], [0, 3, 5, 6], [1, 2, 4, 7]][k], fy0 = cy - fh - gap / 2;
  for (let i = 0; i < 8; i++) {
    const x = fx0 + (i % cols) * (fw + gap), y = fy0 + Math.floor(i / cols) * (fh + gap), pick = picks.includes(i) && p > .5 + picks.indexOf(i) * .22;
    rr(g, x, y, fw, fh, 3); g.fillStyle = C.soft; g.fill(); g.strokeStyle = pick ? C.accent : C.line; g.lineWidth = pick ? 1.8 : 1; g.stroke();
    g.globalAlpha = pick ? 1 : .45; signer(g, x + fw / 2, y + fh * .52, fw * .8, k * 3 + i * .55, pick ? C.ink : C.muted); g.globalAlpha = 1;
  }
  const fx1 = fx0 + cols * (fw + gap) - gap;
  text(small ? 'video' : 'video of a sign', (fx0 + fx1) / 2, fy0 - 8, { color: C.ink, size: fs - .5 });
  text(small ? 'random frames' : 'frames sampled at random', (fx0 + fx1) / 2, fy0 + 2 * fh + gap + fs * 1.3, { size: fs - .5, color: C.accent });
  // three parallel paths
  const jx = fx1 + W * .03, bx = W * (small ? .34 : .32), bw = W * (small ? .22 : .29), bh = A * (small ? .15 : .2), ys = [top + A * .15, cy, top + A * .79], kx = W * (small ? .68 : .7), r = small ? 8 : 11, hx = W * (small ? .725 : .745), hw = W * .055;
  const names = small ? [['MaxViT'], ['attention', '+ RPS'], ['squeezed']] : [['MaxViT backbone'], ['Multi-head attention', '+ residual parallel squeeze'], ['Squeezed encoding']], hue = [C.accent, C.blue, C.teal], wts = ['× 0.8', '× 0.2', ''];
  const flow = (p - 1.4) / 1.8;
  wire([[fx1 + 3, cy], [jx, cy]]);
  ys.forEach((y, i) => {
    const path = i === 1 ? [[jx, cy], [bx, cy], [bx + bw, cy], [kx - r, cy]] : [[jx, cy], [jx, y], [bx, y], [bx + bw, y], [kx, y], [kx, cy + Math.sign(y - cy) * r]];
    wire(path.slice(0, i === 1 ? 2 : 3), { arrow: true }); wire(path.slice(i === 1 ? 2 : 3), { arrow: true }); dot(path, flow, hue[i]);
    box(bx, y - bh / 2, bw, bh, hue[i], names[i], { lit: flow > .25 && flow < .7 ? 1 : 0, size: small ? 8.5 : fs - .5 });
    if (wts[i]) text(wts[i], bx + bw + (kx - bx - bw) / 2, y - 6, { mono: true, size: small ? 8.5 : 10.5, color: hue[i], weight: 600 });
  });
  node(kx, cy, r, '+', C.ink, ease(2.9, 3.2, p) * fade);
  wire([[kx + r, cy], [hx, cy]], { arrow: true }); box(hx, cy - bh * .45, hw, bh * .9, C.muted, 'FC', { mono: true, size: fs - 1 });
  // the live caption
  const sx = W * (small ? .81 : .835), sw = W * (small ? .16 : .135), sh = Math.min(sw * 1.05, A * .62), sy = cy - sh / 2 - fs * .4, shown = ease(3.3, 3.5, p) * fade, word = SIGNS[k], typed = word.slice(0, Math.ceil(word.length * ease(3.4, 4.2, p)));
  wire([[hx + hw, cy], [sx - 4, cy]], { arrow: true });
  rr(g, sx, sy, sw, sh, 6); g.fillStyle = C.soft; g.fill(); g.strokeStyle = C.line; g.lineWidth = 1.2; g.stroke();
  signer(g, sx + sw / 2, sy + sh * .42, sw * .6, k * 3 + t * 2.2, C.ink);
  g.fillStyle = '#e5484d'; g.globalAlpha = .5 + .5 * Math.sin(t * 5); g.beginPath(); g.arc(sx + 9, sy + 9, 3, 0, 7); g.fill(); g.globalAlpha = shown;
  rr(g, sx + 4, sy + sh - fs * 1.9 - 4, sw - 8, fs * 1.9, 4); g.fillStyle = C.accent; g.fill();
  text(typed, sx + sw / 2, sy + sh - fs * .95 - 3, { color: '#fff', weight: 600, base: 'middle', size: small ? 9 : fs }); g.globalAlpha = 1;
  text(small ? 'live caption' : 'webcam · live caption', sx + sw / 2, sy + sh + fs * 1.3, { color: C.ink, size: fs - .5 });
}

/* ------------------------------------------------------------------ C9 · OCT biomarkers */
let octScan = null;
function octAssets() {
  const w = 120, h = 80; octScan = document.createElement('canvas'); octScan.width = w; octScan.height = h;
  const g = octScan.getContext('2d'), im = g.createImageData(w, h);
  const bands = [[0, 2.2, .9], [5, 3, .35], [10, 2, .6], [14, 3, .3], [19, 1.8, .7], [24, 2.6, 1], [28, 5, .4]];   // retinal layers as [depth, thickness, brightness]
  for (let x = 0; x < w; x++) {
    const u = x / w, surf = 24 + 9 * Math.exp(-((u - .5) ** 2) / .012) + 3 * Math.sin(u * 5), baseY = 56 + 2 * Math.sin(u * 4 + 1);
    for (let y = 0; y < h; y++) {
      let v = .04; const d = (y - surf) / (baseY - surf) * 26;
      if (d >= 0) for (const [bd, bt, bb] of bands) v = Math.max(v, bb * Math.exp(-(((d - bd) / bt) ** 2)));
      if (y > baseY + 4) v = Math.max(v, .22 * Math.exp(-(y - baseY - 4) / 9));
      if (((u - .34) / .045) ** 2 + ((y - surf - 9) / 4.5) ** 2 < 1) v = .03;       // a dark pocket, the sort of thing being looked for
      v = clamp(v * (.45 + .9 * Math.random()), 0, 1) * 255;
      im.data.set([v, v, v, 255], (y * w + x) * 4);
    }
  }
  g.putImageData(im, 0, 0);
}
const PREP = [['FFT filter', 'blur(1.6px)'], ['median', 'blur(.9px) contrast(1.2)'], ['binarise', 'contrast(40) brightness(1.4)'], ['contrast ↑', 'contrast(2.1) brightness(.82)']];
function octMarks(g, W, H, t) {
  if (!octScan) octAssets();
  const { small, fs, text, box, wire, dot, node } = kit(g, W, H, t);
  const T = 9.2, p = t % T, loop = Math.floor(t / T), fade = ease(0, .5, p) * (1 - ease(T - .5, T, p)), step = Math.min(3, Math.floor(p / .85)), chosen = p > 3.4;
  const top = 12, A = H - top - 10, cy = top + A * .47;
  const pic = (x, y, w, h, filter) => { g.save(); rr(g, x, y, w, h, 4); g.clip(); g.fillStyle = '#000'; g.fillRect(x, y, w, h); if (filter) g.filter = filter; g.drawImage(octScan, x, y, w, h); g.restore(); };
  const sx = W * .03, sw = W * (small ? .15 : .17), sh = sw * .68;
  pic(sx, cy - sh / 2, sw, sh); g.strokeStyle = C.line; g.lineWidth = 1; rr(g, sx, cy - sh / 2, sw, sh, 4); g.stroke();
  text(small ? 'OCT scan' : 'retinal OCT scan', sx + sw / 2, cy - sh / 2 - 8, { color: C.ink, size: fs - .5 });
  // four ways to clean it up; one wins
  const px = W * (small ? .215 : .245), pw = W * (small ? .125 : .095), ph = pw * .68, gx = W * (small ? .02 : .014), gy = fs * 2.3, py = cy - ph - gy / 2 + fs * .2;
  wire([[sx + sw + 3, cy], [px - 5, cy]], { arrow: true });
  PREP.forEach(([name, filter], i) => {
    const x = px + (i % 2) * (pw + gx), y = py + Math.floor(i / 2) * (ph + gy), tried = i <= step, bad = i < 3 && (i < step || chosen), good = i === 3 && chosen;
    g.globalAlpha = tried ? (bad ? .38 : 1) : .18; pic(x, y, pw, ph, filter); g.globalAlpha = 1;
    g.strokeStyle = good ? C.accent : i === step && !chosen ? C.ink : C.line; g.lineWidth = good ? 2.2 : 1; rr(g, x, y, pw, ph, 4); g.stroke();
    text(small ? name.replace(' filter', '').replace('binarise', 'binary') : name, x + pw / 2, y + ph + fs * 1.05, { size: small ? 8 : fs - 1.5, color: good ? C.accent : C.muted, weight: good ? 600 : 400 });
    if (bad) { g.strokeStyle = '#e5484d'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + pw - 14, y + 5); g.lineTo(x + pw - 5, y + 14); g.moveTo(x + pw - 5, y + 5); g.lineTo(x + pw - 14, y + 14); g.stroke(); }
    if (good) { g.strokeStyle = C.accent; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x + pw - 15, y + 10); g.lineTo(x + pw - 11, y + 14); g.lineTo(x + pw - 4, y + 5); g.stroke(); }
  });
  text(small ? 'pre-processing?' : 'which pre-processing helps?', px + pw + gx / 2, py - 8, { color: C.ink, size: fs - .5 });
  // two networks, weighted
  const ex = px + 2 * pw + gx, bx = W * (small ? .545 : .52), bw = W * (small ? .2 : .17), bh = A * (small ? .15 : .2), ys = [cy - A * .19, cy + A * .19], kx = W * (small ? .8 : .76), r = small ? 8 : 11, flow = (p - 3.7) / 1.5, names = ['DenseNet169', 'GoogLeNet'], wts = ['× 0.6', '× 0.4'], hue = [C.blue, C.teal];
  ys.forEach((y, i) => {
    const path = [[ex + 3, cy], [bx - W * .02, cy], [bx - W * .02, y], [bx, y], [bx + bw, y], [kx, y], [kx, cy + Math.sign(y - cy) * r]];
    wire(path.slice(0, 4), { arrow: true }); wire(path.slice(4), { arrow: true }); dot(path, flow, hue[i]);
    box(bx, y - bh / 2, bw, bh, hue[i], names[i], { lit: flow > .3 && flow < .7 ? 1 : 0, size: small ? 8 : fs });
    text(wts[i], small ? bx + bw / 2 : (bx + bw + kx) / 2, small ? y + (i ? 1 : -1) * (bh / 2 + 9) + 3 : y - 6, { mono: true, size: small ? 8.5 : 10.5, color: hue[i], weight: 600 });
  });
  node(kx, cy, r, 'Σ', C.ink, ease(5.1, 5.4, p) * fade);
  if (!small) text('weighted ensemble', (bx + bw + kx) / 2 - W * .03, top + A * .93, { size: fs - 1 });
  // six biomarkers: present or absent
  const ox = W * (small ? .875 : .835), on = ease(5.4, 6, p) * fade, rowH = A * .135, oy = cy - rowH * 2.5;
  for (let i = 0; i < 6; i++) {
    const y = oy + i * rowH, yes = hash(i, loop % 4 + 1) > -.1;
    wire([[kx + r, cy], [ox - W * .028, cy], [ox - W * .028, y], [ox - 7, y]]);
    g.fillStyle = C.surface; g.beginPath(); g.arc(ox, y, small ? 4 : 5.5, 0, 7); g.fill();
    if (yes) { g.fillStyle = C.accent; g.globalAlpha = on; g.fill(); g.globalAlpha = 1; }
    g.strokeStyle = yes && on > .5 ? C.accent : C.muted; g.lineWidth = 1.2; g.stroke();
    text(small ? `B${i + 1}` : `biomarker ${i + 1}`, ox + (small ? 8 : 12), y + 1, { align: 'left', base: 'middle', size: fs - 1, color: yes && on > .5 ? C.ink : C.muted });
  }
  text(small ? 'present?' : 'present or absent', ox + W * (small ? .02 : .05), oy - rowH * .75, { color: C.ink, size: fs - .5 });
}

/* ------------------------------------------------------------------ C10 · dengue drone */
const SITES = [['tyre', .2], ['flower tub', .5], ['container', .8]];
function dengueDrone(g, W, H, t) {
  const { small, fs, text, wire } = kit(g, W, H, t);
  const T = 7.4, p = t % T, k = Math.floor(t / T) % 3, top = 12, A = H - top - 10;
  const gx0 = W * .03, gx1 = W * (small ? .62 : .68), gy = top + A * .82, sx = u => mix(gx0, gx1, u);
  // ground, and three places where water collects
  wire([[gx0, gy], [gx1, gy]], { color: C.muted, lw: 1.5 });
  const water = (x, y, w) => { g.strokeStyle = C.blue; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); };
  const s = Math.min(A * .09, W * (small ? .042 : .03));
  const things = [
    x => { g.strokeStyle = C.ink; g.lineWidth = s * .55; g.beginPath(); g.ellipse(x, gy - s * .6, s * 1.5, s * .42, 0, 0, 7); g.stroke(); water(x, gy - s * .6, s * .9); },
    x => { g.fillStyle = C.muted; g.beginPath(); g.moveTo(x - s * 1.2, gy - s * 1.3); g.lineTo(x + s * 1.2, gy - s * 1.3); g.lineTo(x + s * .8, gy); g.lineTo(x - s * .8, gy); g.closePath(); g.fill();
      g.strokeStyle = C.teal; g.lineWidth = 1.6; for (const d of [-.5, 0, .5]) { g.beginPath(); g.moveTo(x, gy - s * 1.3); g.quadraticCurveTo(x + d * s * 1.4, gy - s * 2.2, x + d * s * 2.2, gy - s * 2.5); g.stroke(); } water(x, gy - s * 1.3, s * 1.05); },
    x => { g.strokeStyle = C.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - s * 1.1, gy - s * 1.7); g.lineTo(x - s * .9, gy); g.lineTo(x + s * .9, gy); g.lineTo(x + s * 1.1, gy - s * 1.7); g.stroke(); water(x, gy - s * 1.1, s * .95); },
  ];
  SITES.forEach(([, u], i) => things[i](sx(u)));
  // the flight: search, see, come down, spray, log, carry on
  const from = sx(SITES[(k + 2) % 3][1]), to = sx(SITES[k][1]), fly = ease(0, 2.2, p), seen = ease(2.2, 2.7, p), down = ease(2.9, 3.6, p) * (1 - ease(6.3, 7, p)), spray = p > 3.7 && p < 5.6, logged = ease(5.7, 6.1, p);
  const dx = mix(from, to, fly), dy = top + A * (.2 + .2 * down) + Math.sin(t * 3) * 1.5, ds = Math.min(A * .13, W * (small ? .07 : .05));
  if (p < 6.3) { g.fillStyle = C.accent; g.globalAlpha = .1 + .06 * seen; g.beginPath(); g.moveTo(dx, dy + ds * .3); g.lineTo(dx - ds * 1.5, gy); g.lineTo(dx + ds * 1.5, gy); g.closePath(); g.fill(); g.globalAlpha = 1; }
  if (seen > 0 && p < 6.6) {
    const bw = s * 5.2, bh = s * 3.3, bx = to - bw / 2, by = gy - bh + 3;
    g.strokeStyle = C.accent; g.lineWidth = 1.8; g.setLineDash([(bw + bh) * 2 * seen, 1e4]); rr(g, bx, by, bw, bh, 2); g.stroke(); g.setLineDash([]);
    if (seen > .9) { const size = small ? 8.5 : 10.5, label = small ? SITES[k][0] : `${SITES[k][0]} · breeding site`; g.font = `600 ${size}px ${C.mono}`; const lw = g.measureText(label).width + 8, lx = clamp(to - lw / 2, gx0, gx1 - lw);
      g.fillStyle = C.accent; g.fillRect(lx, gy + 5, lw, size + 6); text(label, lx + lw / 2, gy + 5 + (size + 6) / 2 + 1, { color: '#fff', mono: true, weight: 600, size, base: 'middle' }); }
  }
  if (spray) for (let i = 0; i < 26; i++) { const life = (t * 1.6 + i * .137) % 1, ang = hash(i, 1) * .42, len = (gy - dy - ds * .3) * life; g.fillStyle = C.teal; g.globalAlpha = .75 * (1 - life); g.beginPath(); g.arc(dx + Math.sin(ang) * len, dy + ds * .3 + Math.cos(ang) * len, 1.6, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // hexacopter, side on
  g.strokeStyle = C.ink; g.fillStyle = C.ink; g.lineWidth = 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(dx - ds * 1.3, dy - ds * .1); g.lineTo(dx + ds * 1.3, dy - ds * .1); g.moveTo(dx - ds * .5, dy + ds * .15); g.lineTo(dx - ds * .7, dy + ds * .5); g.moveTo(dx + ds * .5, dy + ds * .15); g.lineTo(dx + ds * .7, dy + ds * .5); g.stroke();
  rr(g, dx - ds * .5, dy - ds * .22, ds, ds * .4, 3); g.fill(); g.fillStyle = C.accent; g.beginPath(); g.arc(dx, dy + ds * .24, ds * .11, 0, 7); g.fill();
  for (const o of [-1.3, 0, 1.3]) { g.strokeStyle = C.ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(dx + o * ds, dy - ds * .1); g.lineTo(dx + o * ds, dy - ds * .3); g.stroke();
    g.strokeStyle = C.muted; g.lineWidth = 1.3; g.beginPath(); g.ellipse(dx + o * ds, dy - ds * .32, ds * .5 * (.55 + .45 * Math.abs(Math.sin(t * 31 + o))), ds * .05, 0, 0, 7); g.stroke(); }
  g.lineCap = 'butt';
  const status = p < 2.2 ? 'searching' : p < 2.9 ? 'detected' : p < 3.7 ? 'coming down' : p < 5.6 ? 'spraying' : p < 6.3 ? 'location saved' : 'back on mission';
  text(status, clamp(dx, gx0 + 44, gx1 - 44), dy - ds * .75, { mono: true, size: small ? 8.5 : 10.5, color: C.accent, weight: 600 });
  if (logged > 0) { const x = to + s * 2.2, y = gy - s * 3.9 - 6 * (1 - logged); g.globalAlpha = logged; g.fillStyle = '#e5484d'; g.beginPath(); g.arc(x, y, 4.5, Math.PI, 0); g.lineTo(x, y + 10); g.closePath(); g.fill(); g.globalAlpha = 1; }
  // the log it leaves behind, and what is on board
  const cx = W * (small ? .66 : .72), cw = W * .97 - cx, rh = fs * 1.5, chH = rh * 5 + 6, cy0 = top + 2, rows = k + (logged > .5 ? 1 : 0), size = small ? 8 : 10;
  rr(g, cx, cy0, cw, chH, 6); g.fillStyle = C.soft; g.fill(); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke();
  text(small ? 'sites.csv' : 'breeding_sites.csv', cx + 8, cy0 + rh, { align: 'left', mono: true, size: size + .5, color: C.ink, weight: 600 });
  text(small ? 'lat, lon' : 'site, lat, lon', cx + 8, cy0 + rh * 2, { align: 'left', mono: true, size });
  for (let i = 0; i < rows; i++) { const row = `23.72${61 + i * 7}, 90.39${25 + i * 4}`; text(small ? row : `${i + 1}, ${row}`, cx + 8, cy0 + rh * (i + 3), { align: 'left', mono: true, size, color: i === k ? C.accent : C.ink }); }
  const notes = small ? ['Raspberry Pi', 'MobileNet-SSD v2', 'TF-Lite · 17.5 MB'] : ['On board: Raspberry Pi + camera', 'MobileNet-SSD v2 in TensorFlow Lite', '37.8 MB → 17.5 MB'];
  notes.forEach((line, i) => text(line, cx, cy0 + chH + fs * 1.8 + i * fs * 1.45, { align: 'left', size: fs - 1, color: i ? C.muted : C.ink }));
}

/* ------------------------------------------------------------------ C5 · V2G / G2V */
function v2g(g, W, H, t) {
  const { small, fs, text, box, wire, wave, chips, along } = kit(g, W, H, t);
  const T = 5.2, p = t % T, mode = Math.floor(t / T) % 2, fade = ease(0, .5, p) * (1 - ease(T - .45, T, p));   // 0: car to grid, 1: grid to car
  const top = chips(small ? ['V2G', 'G2V'] : ['V2G · the car feeds the grid', 'G2V · the grid charges the car'], mode, small ? 'one chain, both directions' : 'one converter chain, both directions', fade);
  const A = H - top - 8, cy = top + A * .47, bh = A * .24;
  // battery
  const bx = W * .03, bw = W * .1, bbh = bh * .8, level = mode ? mix(.35, .8, p / T) : mix(.8, .4, p / T);
  rr(g, bx, cy - bbh / 2, bw, bbh, 4); g.fillStyle = C.surface; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 1.5; g.stroke(); g.fillStyle = C.ink; g.fillRect(bx + bw, cy - bbh * .18, 3, bbh * .36);
  g.fillStyle = C.teal; g.globalAlpha = .75; rr(g, bx + 3, cy - bbh / 2 + 3, (bw - 6) * level, bbh - 6, 2); g.fill(); g.globalAlpha = 1;
  text(small ? 'EV' : 'EV battery', bx + bw / 2, cy + bbh / 2 + fs * 1.3, { color: C.ink, size: fs - .5 });
  // the chain
  const stages = small ? [['buck /', 'boost'], ['IGBT', 'bridge'], ['HFT +', 'filter']] : [['Buck / boost', 'DC–DC'], ['IGBT bridge', '3-level PWM'], ['Transformer', '+ LC filter']];
  const x0 = W * .18, x1 = W * .75, sw = (x1 - x0) / 3, w = sw * .74, xs = stages.map((_, i) => x0 + i * sw + (sw - w) / 2);
  const ax = W * .805, gxx = W * .9, line = [[bx + bw + 4, cy], [gxx + W * .03, cy]];
  wire(line);
  text(small ? 'dq control' : 'dq-frame control', xs[1] + w / 2, cy + bh / 2 + fs * 1.3, { mono: true, size: small ? 8.5 : 10.5, color: C.accent });
  // solar joins in
  const sxp = (xs[0] + w + xs[1]) / 2, sy = top + A * .05, on = mode === 0 ? fade : .3;
  g.globalAlpha = on; g.fillStyle = C.blue; g.strokeStyle = C.surface; g.lineWidth = 1;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { g.beginPath(); g.rect(sxp - 18 + i * 12, sy + j * 8, 12, 8); g.fill(); g.stroke(); }
  g.globalAlpha = 1; wire([[sxp, sy + 18], [sxp, cy]], { a: .4 + .6 * on });
  text(small ? 'solar' : 'solar array', sxp + 24, sy + 12, { align: 'left', size: fs - 1, color: C.ink });
  if (mode === 0) { g.globalAlpha = fade; text('+ 3,000 W', sxp + 6, (sy + 18 + cy - bh / 2) / 2 + 6, { align: 'left', mono: true, size: fs - 1.5, color: C.blue }); g.globalAlpha = 1; }
  // transfer switch and grid
  const s2 = small ? 9 : 12, swing = ease(0, .2, p) * (1 - ease(.25, .5, p));
  g.fillStyle = C.surface; g.fillRect(ax - s2, cy - 3, s2 * 2, 6);
  g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(ax - s2, cy); g.lineTo(ax - s2 + Math.cos(swing * .7) * s2 * 2, cy - Math.sin(swing * .7) * s2 * 2); g.stroke();
  g.fillStyle = C.ink; for (const d of [-1, 1]) { g.beginPath(); g.arc(ax + d * s2, cy, 2.5, 0, 7); g.fill(); }
  text('ATS', ax, cy + s2 + 12, { mono: true, size: small ? 8.5 : 10.5, color: C.ink, weight: 600 });
  g.strokeStyle = C.ink; g.lineWidth = 1.5; const ph = bh * .9, tx = gxx + W * .03;
  g.beginPath(); g.moveTo(tx, cy - ph); g.lineTo(tx, cy + ph * .6); g.moveTo(tx - W * .03, cy - ph * .7); g.lineTo(tx + W * .03, cy - ph * .7); g.moveTo(tx - W * .022, cy - ph * .35); g.lineTo(tx + W * .022, cy - ph * .35); g.moveTo(tx - W * .018, cy + ph * .6); g.lineTo(tx, cy - ph * .1); g.lineTo(tx + W * .018, cy + ph * .6); g.stroke();
  text('grid', tx, cy + ph * .6 + fs * 1.3, { color: C.ink, size: fs - .5 });
  // energy on the move
  const N = mode ? 5 : 8;
  g.shadowBlur = 8; g.globalAlpha = fade * .9;
  for (let i = 0; i < N; i++) { const u = (t * (mode ? .32 : .42) + i / N) % 1, [x, y] = along(line, mode ? 1 - u : u); g.fillStyle = g.shadowColor = C.accent; g.beginPath(); g.arc(x, y, small ? 2.5 : 3.2, 0, 7); g.fill(); }
  if (mode === 0) for (let i = 0; i < 2; i++) { const u = (t * .5 + i / 2) % 1; g.fillStyle = g.shadowColor = C.blue; g.beginPath(); g.arc(sxp, mix(sy + 18, cy, u), small ? 2.5 : 3.2, 0, 7); g.fill(); }
  g.shadowBlur = 0; g.globalAlpha = 1;
  stages.forEach((lab, i) => box(xs[i], cy - bh / 2, w, bh, [C.blue, C.accent, C.muted][i], lab, { fill: .16, size: small ? 8.5 : fs - .5 }));
  // read-out, and voltage with current in step
  const ry = top + A * .88, wx0 = W * .03, wx1 = W * (small ? .25 : .3), wamp = A * .08;
  wave(wx0, wx1, ry, wamp, u => Math.sin(u * 14 - t * 4), C.ink, { a: .8 }); wave(wx0, wx1, ry, wamp, u => .6 * Math.sin(u * 14 - t * 4), C.accent, { lw: 1.5 });
  text(small ? 'PF ≈ 1' : 'voltage and current in step: power factor ≈ 1', wx1 + 10, ry + 4, { align: 'left', size: fs - .5 });
  g.globalAlpha = fade; text(mode ? '8,500 W → battery' : '14,400 W → grid', W * .97, ry + 4, { align: 'right', mono: true, weight: 600, color: C.accent, size: small ? fs : fs + 2 }); g.globalAlpha = 1;
}

/* ------------------------------------------------------------------ C6 · VOIS+ */
function vois(g, W, H, t) {
  const { small, fs, text, box, wire, dot, chips } = kit(g, W, H, t);
  const T = 11, p = t % T, S1 = 5.5, door = p < S1, q = door ? p : p - S1, fade = ease(0, .5, q) * (1 - ease(S1 - .5, S1, q)), red = '#e5484d';
  const top = chips(small ? ['At the door', 'In the kitchen'] : ['At the door · who is it?', 'In the kitchen · is the burner safe?'], door ? 0 : 1, small ? 'one Raspberry Pi hub' : 'one Raspberry Pi hub · app and web control', fade);
  const A = H - top - 8, cy = top + A * .45;
  // the hub and the phone are always there
  const hx = W * .56, hw = W * .13, hh = A * .3, px = W * .84, pw = W * .13, ph = Math.min(A * .82, pw * 1.75), py = cy - ph / 2;
  box(hx, cy - hh / 2, hw, hh, C.teal, small ? ['Pi 4B'] : ['Raspberry', 'Pi 4B'], { size: small ? 8.5 : fs - .5 });
  wire([[hx + hw, cy], [px - 4, cy]], { arrow: true, dash: [4, 4], march: 14 });
  text(small ? 'IoT' : 'app · web', (hx + hw + px) / 2, cy - 7, { mono: true, size: small ? 8.5 : 10 });
  rr(g, px, py, pw, ph, 9); g.fillStyle = C.surface; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = C.muted; g.fillRect(px + pw * .38, py + 5, pw * .24, 2.5);
  const note = (lines, col, a2) => { const lh = fs * 1.3, nh = lh * lines.length + 10, ny = py + ph * .2; g.globalAlpha = a2; rr(g, px + 5, ny, pw - 10, nh, 5); g.fillStyle = col; g.fill(); lines.forEach((s, i) => text(s, px + pw / 2, ny + 5 + lh * (i + .5) + 1, { color: '#fff', base: 'middle', weight: 600, size: small ? 7.5 : fs - 1.5 })); g.globalAlpha = 1; };

  if (door) {
    // a visitor, seen by the door camera
    const dx = W * .03, dw = W * .15, dh = A * .74, dy = cy - dh / 2, seen = ease(.6, 1, q), vec = ease(1.9, 2.8, q), match = ease(3.2, 3.6, q);
    g.save(); rr(g, dx, dy, dw, dh, 4); g.fillStyle = C.soft; g.fill(); g.clip();
    g.globalAlpha = .3 + .7 * fade; g.fillStyle = C.muted; g.beginPath(); g.arc(dx + dw / 2, dy + dh * .36, dw * .2, 0, 7); g.fill(); g.beginPath(); g.ellipse(dx + dw / 2, dy + dh, dw * .4, dh * .36, 0, Math.PI, 0); g.fill(); g.restore();
    g.strokeStyle = C.line; g.lineWidth = 1; rr(g, dx, dy, dw, dh, 4); g.stroke();
    if (seen > 0) { g.strokeStyle = C.accent; g.lineWidth = 1.8; g.globalAlpha = seen * fade; rr(g, dx + dw * .24, dy + dh * .36 - dw * .26, dw * .52, dw * .52, 3); g.stroke(); g.globalAlpha = 1; }
    g.fillStyle = red; g.globalAlpha = seen * (.5 + .5 * Math.sin(t * 6)); g.beginPath(); g.arc(dx + 9, dy + 9, 3, 0, 7); g.fill(); g.globalAlpha = 1;
    text(seen > .5 ? (small ? 'camera on' : 'movement: camera on') : (small ? 'camera idle' : 'camera idle'), dx + dw / 2, dy + dh + fs * 1.2, { size: fs - 1, color: C.ink });
    // FaceNet, and the 128 numbers it turns a face into
    const fx = W * .235, fw = W * .11, fh = A * .3, ex0 = W * .385, ex1 = W * .52, path = [[dx + dw + 3, cy], [fx, cy], [fx + fw, cy], [ex0, cy], [ex1, cy], [hx, cy]];
    wire([[dx + dw + 3, cy], [fx, cy]], { arrow: true }); wire([[fx + fw, cy], [ex0 - 3, cy]], { arrow: true }); wire([[ex1 + 3, cy], [hx, cy]], { arrow: true });
    dot(path, (q - 1) / 2.4, C.accent);
    box(fx, cy - fh / 2, fw, fh, C.accent, small ? ['FaceNet'] : ['FaceNet', 'TF-Lite'], { lit: q > 1.3 && q < 2 ? 1 : 0, size: small ? 8.5 : fs - .5 });
    const N = small ? 12 : 18, b2 = (ex1 - ex0) / N;
    for (let r = 0; r < 2; r++) for (let i = 0; i < N; i++) {
      const v = hash(i, 3) * .5 + .5, y = cy + (r ? A * .2 : -A * .2), hgt = A * .13 * (.15 + .85 * v) * (r ? 1 : vec);
      g.fillStyle = r ? C.muted : C.accent; g.globalAlpha = (r ? .7 : 1) * (.3 + .7 * fade); g.fillRect(ex0 + i * b2, y + A * .065 - hgt, b2 - 1, hgt);
    }
    g.globalAlpha = 1;
    text(small ? 'this face' : 'this face · 128 numbers', (ex0 + ex1) / 2, cy - A * .2 - A * .085, { size: fs - 1.5, color: C.accent });
    text(small ? 'stored' : 'stored · known people', (ex0 + ex1) / 2, cy + A * .2 + A * .065 + fs * 1.1, { size: fs - 1.5 });
    // the lock
    const lx = hx + hw / 2, ly = top + A * .86, ls = small ? 13 : 16;
    wire([[lx, cy + hh / 2], [lx, ly - ls * .8]], { arrow: true });
    g.strokeStyle = g.fillStyle = match > .5 ? C.teal : C.muted; g.lineWidth = 2;
    g.beginPath(); g.arc(lx + ls * .5 * match, ly - ls * .3, ls * .32, Math.PI, 0); g.stroke(); rr(g, lx - ls / 2, ly - ls * .3, ls, ls * .8, 2.5); g.fill();
    text(match > .5 ? 'unlocked' : 'locked', lx + ls, ly + 4, { align: 'left', size: fs - 1, color: match > .5 ? C.teal : C.muted, weight: 500 });
    g.globalAlpha = match * fade; text(small ? '98% · 350 ms' : 'match · 98% in 350 ms (front view, good light)', small ? (ex0 + ex1) / 2 : W * .03, top + A * .99, { align: small ? 'center' : 'left', mono: true, size: small ? 8.5 : 10.5, color: C.accent, weight: 600 }); g.globalAlpha = 1;
    if (match > 0) note(small ? ['Known', 'visitor'] : ['Known visitor', 'Door unlocked'], C.teal, match * fade);
  } else {
    // a burner left on with no flame
    const bx = W * .03, bw = W * .16, by = cy + A * .12, leak = ease(.5, 2.2, q);
    g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.ellipse(bx + bw / 2, by, bw * .42, A * .05, 0, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(bx + bw * .1, by + A * .1); g.lineTo(bx + bw * .9, by + A * .1); g.stroke();
    for (let i = 0; i < 9; i++) { const life = (t * .5 + i * .23) % 1; g.strokeStyle = C.muted; g.lineWidth = 1.2; g.globalAlpha = leak * (1 - life) * .8; g.beginPath(); g.arc(bx + bw * (.3 + .4 * ((i * .37) % 1)) + Math.sin(t * 2 + i) * 4, by - life * A * .42, 3 + life * 5, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
    text(small ? 'gas, no flame' : 'gas on, no flame', bx + bw / 2, by + A * .1 + fs * 1.5, { size: fs - 1, color: C.ink });
    // two sensors
    const sx = W * .25, sw = W * .2, sh = A * .22, ys = [cy - A * .19, cy + A * .19];
    [[small ? 'gas sensor' : 'MQ gas sensor', leak], [small ? 'flame' : 'flame sensor', 0]].forEach(([name, v], i) => {
      const y = ys[i], path = [[sx + sw, y], [hx - W * .035, y], [hx - W * .035, cy], [hx, cy]];
      wire([[bx + bw + 3, by - A * .1], [sx - 4, y]], { arrow: true }); wire(path, { arrow: i === 0 });
      box(sx, y - sh / 2, sw, sh, i ? C.blue : C.accent, '');
      text(name, sx + 8, y - sh * .1, { align: 'left', size: small ? 8.5 : fs - 1, color: C.ink, weight: 500 });
      g.fillStyle = C.soft; rr(g, sx + 8, y + sh * .16, sw - 16, 5, 3); g.fill(); g.fillStyle = v > .6 ? red : i ? C.blue : C.accent; rr(g, sx + 8, y + sh * .16, Math.max(3, (sw - 16) * v), 5, 3); g.fill();
      if (i && !small) text('none', sx + sw - 8, y - sh * .1, { align: 'right', mono: true, size: 10, color: C.blue });
      dot(path, ((q - 1.6 - i * .15) % 1.6) / 1, i ? C.blue : C.accent);
    });
    // what the hub does about it
    const acts = small ? ['light', 'buzzer', 'SMS · call'] : ['red light', 'buzzer', 'SMS · call · email'], ay = top + A * .88, size = small ? 8.5 : fs - 1;
    wire([[hx + hw / 2, cy + hh / 2], [hx + hw / 2, ay - fs * 1.1]], { arrow: true });
    g.font = `600 ${size}px ${C.sans}`; const ws = acts.map(n => g.measureText(n).width + 14), total = ws.reduce((a, b) => a + b + 6, -6);
    let x = clamp(hx + hw / 2 - total / 2, W * .03, px - 8 - total);
    acts.forEach((name, i) => { const a2 = ease(2.6 + i * .3, 2.9 + i * .3, q), blink = i < 2 ? .6 + .4 * Math.sin(t * 9 + i) : 1;
      rr(g, x, ay - fs * .9, ws[i], fs * 1.8, fs * .9); g.fillStyle = a2 > .5 ? red : C.soft; g.globalAlpha = a2 > .5 ? blink * fade : 1; g.fill(); g.globalAlpha = 1;
      text(name, x + ws[i] / 2, ay + 1, { base: 'middle', weight: 600, size, color: a2 > .5 ? '#fff' : C.muted }); x += ws[i] + 6; });
    note(small ? ['Gas leak!'] : ['Gas leak', 'burner unlit'], red, ease(3.2, 3.6, q) * fade);
  }
}

const ANIMS = {
  J1: {
    still: 5,                                                    // the moment shown when motion is reduced
    draw: decodeMI,
    caption: 'DecodeMI-Net reads each EEG trial five ways at once: time first and electrodes first, each at two window lengths, plus a branch with channel attention. Every branch is trained to decide on its own and all five are fused into one answer. About 10 thousand parameters, and 70.29% accuracy on people it has never seen (BCI Competition IV 2a), about 8 points above the strongest baseline.',
  },
  C1: {
    still: 10.4,
    height: w => w < 520 ? Math.max(330, w * 1.02) : w * .5,
    draw: blindCT,
    caption: 'A U-Net with attention-based non-local modules (at the bottleneck and after the first decoder block), a refiner, and heads that output a noise map and a variance map; the result is the input minus the estimated noise. Stage 1 trains every weight on full-dose scans with synthetic noise added, so the network learns anatomy. Stage 2 freezes those structural weights and adapts the rest to real low-dose noise, with no paired clean images. About 3 to 5 dB higher PSNR than other self-supervised methods across the test datasets.',
  },
  C3: {
    still: 3.4, height: TALL, draw: n2n2n,
    caption: 'Speech enhancement trained without a single clean recording. The target is noisy speech and the input is the same clip with extra noise added at −5 dB, so the network only ever sees noise layered on noise. Two residual-attention U-Nets handle the real and imaginary parts of the spectrogram inside a conditional GAN with a ResNet-18 critic. At test time the output is passed through three times. Tested in English and Bengali across ten noise types, down to −15 dB.',
  },
  C4: {
    still: 4.6, height: TALL, draw: wndUnet,
    caption: 'WnD-UNET gives a 1D U-Net two views of noisy speech at once, the raw waveform and its discrete wavelet coefficients stacked as channels, and has it output the clean waveform directly, with no inverse transform. ConvNeXt blocks in the encoder, residual blocks in the decoder. STOI of 0.97 at 5 dB and 0.79 at −10 dB.',
  },
  C5: {
    still: 2.6, height: TALL, draw: v2g,
    caption: 'A Simulink model of a charger that works both ways: the car can feed the grid (V2G) or charge from it (G2V), with a solar array and an automatic transfer switch to change mode. It holds a near-unity power factor in both directions, delivering 14,400 W to the grid with 3,000 W from solar, or drawing 8,500 W to charge the battery.',
  },
  C6: {
    still: 4.4, height: TALL, draw: vois,
    caption: 'VOIS+ is a home system built around one Raspberry Pi. At the door, movement wakes the camera and FaceNet matches the visitor against known faces for the smart lock (98% in 350 ms for front views in good light; 90% in 420 ms from the side in low light). In the kitchen, gas and flame sensors catch a burner left on unlit and raise a light, a buzzer, and a text, call and email. Everything is reachable from an app and the web.',
  },
  C7: {
    still: 4.6, height: TALL, draw: signText,
    caption: 'Sign language to text in real time. Frames are sampled at random from the clip and sent down three parallel paths: a MaxViT backbone (weighted 0.8), multi-head attention with a residual parallel squeeze block (0.2), and a squeezed encoding, joined before the classifier. 86.15% on WLASL-2000 against 61.23% for the earlier best, and it runs from a webcam.',
  },
  C8: {
    still: 8.6, height: w => w < 520 ? Math.max(330, w * 1.02) : w * .5, draw: dpmas,
    caption: 'DPMAS-Net recognises hand gestures from muscle signals while keeping the training data private. Masked EMG is turned into STFT and MFCC maps, read by convolution blocks and multi-head attention in parallel, and fused. During training every sample’s gradient is clipped and Gaussian noise is added (differential privacy), so the weights give away little about any one recording. 86.4% on Ninapro DB4 with privacy, 92.0% without.',
  },
  C9: {
    still: 6.6, height: TALL, draw: octMarks,
    caption: 'Finding six biomarkers in retinal OCT scans (OLIVES dataset, IEEE VIP Cup 2023). The paper first asks which pre-processing actually helps: FFT filtering, median filtering and binarising all lose to a plain contrast boost with slightly lowered brightness. A weighted ensemble of DenseNet169 (0.6) and GoogLeNet (0.4) then reaches an F1 score of 0.87.',
  },
  C10: {
    still: 4.6, height: TALL, draw: dengueDrone,
    caption: 'A hexacopter that looks for places where dengue mosquitoes breed. A Raspberry Pi on board runs MobileNet-SSD v2, shrunk with TensorFlow Lite from 37.8 MB to 17.5 MB, on a down-facing camera. When it spots standing water in tyres, tubs or containers it comes down, sprays, saves the GPS position to a file for risk mapping, and carries on. 86% detection accuracy in real-time tests.',
  },
};

/* ------------------------------------------------------------------ mounting */
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
const hidden = new Set((store.get('anims-hidden') || '').split(',').filter(Boolean));
const save = () => store.set('anims-hidden', [...hidden].join(','));

function figure(tag) {
  const a = ANIMS[tag], fig = document.createElement('figure'), cv = document.createElement('canvas'), cap = document.createElement('figcaption');
  fig.className = 'paper-anim'; fig.dataset.paper = tag;
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `Animated summary of paper ${tag}`);
  cap.textContent = a.caption;
  const note = document.createElement('span'); note.textContent = ' Schematic animation, not recorded data.'; cap.append(note);
  fig.append(cv, cap);
  let seen = false; const t0 = performance.now();
  new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; }).observe(cv);
  const frame = now => {
    if (!cv.isConnected && fig.dataset.live) return;             // its panel was closed
    if (cv.isConnected) fig.dataset.live = '1';
    if (!reduce) requestAnimationFrame(frame);
    if (!seen || fig.hidden) return;
    const w = cv.clientWidth, h = Math.round(a.height ? a.height(w) : w < 520 ? Math.max(210, w * .6) : w * .36), d = Math.min(devicePixelRatio || 1, 2);
    if (!w) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.style.height = `${h}px`; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    a.draw(g, w, h, reduce ? a.still : (now - t0) / 1000);
  };
  requestAnimationFrame(frame);
  if (reduce) { new IntersectionObserver(() => requestAnimationFrame(frame)).observe(cv); new MutationObserver(() => requestAnimationFrame(frame)).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); }
  return fig;
}

// in the publications list: the animation sits under its paper, with its own show/hide button
const toggles = [];
for (const tag of Object.keys(ANIMS)) {
  const host = document.querySelector(`.ledger li.pub#${tag} > div`);
  if (!host) continue;
  const btn = document.createElement('button'), fig = figure(tag);
  btn.className = 'locate anim-toggle';
  const sync = () => { fig.hidden = hidden.has(tag); btn.textContent = fig.hidden ? 'Show animation' : 'Hide animation'; btn.setAttribute('aria-expanded', !fig.hidden); };
  btn.addEventListener('click', () => { hidden.has(tag) ? hidden.delete(tag) : hidden.add(tag); save(); sync(); syncAll(); });
  if (!host.querySelector('.locate')) host.append(document.createElement('br'));   // sit beside the paper's other button if it has one
  host.append(btn, fig); sync(); toggles.push(sync);
}
// one button for all of them
const all = document.createElement('button');
all.className = 'locate'; all.id = 'anim-all';
const tags = Object.keys(ANIMS);
function syncAll() { all.textContent = tags.every(t => hidden.has(t)) ? 'Show all animations' : 'Hide all animations'; }
all.addEventListener('click', () => {
  const show = tags.every(t => hidden.has(t));
  for (const t of tags) show ? hidden.delete(t) : hidden.add(t);
  save(); toggles.forEach(f => f()); syncAll();
});
document.querySelector('.isle-link')?.append(all); syncAll();

// on the Island of Research: a paper's panel has a stage waiting for its animation
const panel = document.querySelector('#panel-body');
if (panel) new MutationObserver(() => {
  panel.querySelectorAll('.paper-stage[data-paper]:empty').forEach(st => { if (ANIMS[st.dataset.paper]) st.append(figure(st.dataset.paper)); });
}).observe(panel, { childList: true });
