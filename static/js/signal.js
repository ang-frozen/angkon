// Signal lab: synthetic sleep polysomnography traces, one look per sleep stage.
// Everything here is generated from formulas for illustration. It is not patient data.

const STAGES = {
  W:   { name: 'Wake', emg: 1, text: 'Relaxed with eyes closed: an alpha rhythm at 8 to 13 Hz, strongest over the back of the head. Eye blinks, and high muscle tone at the chin.' },
  N1:  { name: 'N1', emg: .6, text: 'Alpha gives way to low-amplitude mixed-frequency activity, mostly 4 to 7 Hz theta. The eyes roll slowly from side to side.' },
  N2:  { name: 'N2', emg: .4, text: 'Sleep spindles (bursts at 11 to 16 Hz lasting at least half a second) and K-complexes stand out from a quiet background.' },
  N3:  { name: 'N3', emg: .3, text: 'Slow-wave sleep: 0.5 to 2 Hz waves larger than 75 µV peak to peak, filling at least a fifth of the 30-second epoch.' },
  REM: { name: 'REM', emg: .07, text: 'Low-amplitude mixed-frequency EEG, often with sawtooth waves, together with rapid eye movements and the lowest muscle tone of the night.' },
};
const ORDER = ['W', 'REM', 'N1', 'N2', 'N3'];                    // rows of the hypnogram, top to bottom
// one night as [stage, minutes]
const NIGHT = [['W', 6], ['N1', 5], ['N2', 16], ['N3', 34], ['N2', 9], ['REM', 8], ['N2', 26], ['N3', 28], ['N2', 10], ['REM', 16], ['N1', 3],
  ['N2', 36], ['N3', 14], ['N2', 12], ['REM', 23], ['W', 2], ['N2', 41], ['N3', 5], ['N2', 14], ['REM', 31], ['N1', 5], ['N2', 29], ['REM', 36], ['W', 5]];
const TOTAL = NIGHT.reduce((n, s) => n + s[1], 0);

const TAU = Math.PI * 2, sin = Math.sin, exp = Math.exp;
const hash = n => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const bump = (u, w) => exp(-(u / w) * (u / w));
const hiss = (t, a) => a * (sin(TAU * 17.3 * t + 1) + sin(TAU * 23.9 * t + 2.1) + sin(TAU * 31.7 * t + .4)) / 3;
// nearest occurrence of an event that repeats about every `period` seconds, with jitter
const since = (t, period, salt) => { const k = Math.round(t / period); return t - (k + (hash(k + salt) - .5) * .5) * period; };

function eeg(stage, t) {                                         // microvolts
  switch (stage) {
    case 'W': return 30 * sin(TAU * 10.2 * t) * (.55 + .45 * sin(TAU * .23 * t)) * (.7 + .3 * sin(TAU * .071 * t + 1)) + hiss(t, 6);
    case 'N1': return 15 * sin(TAU * 5.6 * t + sin(.9 * t)) * (.6 + .4 * sin(TAU * .17 * t)) + 8 * sin(TAU * 7.1 * t + 1) + 5 * sin(TAU * 3.2 * t + 2) + hiss(t, 4);
    case 'N2': {
      const u = since(t, 4.3, 11), k = since(t, 9.1, 47);
      return 8 * sin(TAU * 5.1 * t) + 6 * sin(TAU * 3.3 * t + 2) + hiss(t, 3)
        + 24 * bump(u, .34) * sin(TAU * 13.5 * t)
        - 85 * bump(k, .1) + 55 * bump(k - .3, .2);
    }
    case 'N3': return 52 * sin(TAU * .9 * t + sin(.5 * t)) + 28 * sin(TAU * 1.5 * t + 1.3) + 20 * sin(TAU * .55 * t + .4) + 6 * sin(TAU * 6 * t) + hiss(t, 2);
    default: {                                                   // REM
      const u = since(t, 6.7, 83), saw = Math.abs(((u * 3) % 1 + 1) % 1 - .5) * 4 - 1;
      return 8 * sin(TAU * 5.3 * t) + 7 * sin(TAU * 7.7 * t + .8) + 5 * sin(TAU * 3.1 * t) + hiss(t, 3) + 20 * bump(u, .7) * saw;
    }
  }
}
function eog(stage, t) {
  switch (stage) {
    case 'W': return 70 * bump(since(t, 3.7, 5), .11) + hiss(t, 3);
    case 'N1': return 38 * sin(TAU * .21 * t) + 10 * sin(TAU * .47 * t + 1);
    case 'REM': {
      let v = 0;
      for (const [p, s] of [[1.9, 3], [2.7, 29], [4.1, 61]]) {
        const k = Math.round(t / p), u = t - (k + (hash(k + s) - .5) * .5) * p;
        if (u > 0) v += (hash(k * 3 + s) > .5 ? 1 : -1) * 60 * exp(-u / .32) * (1 - exp(-u / .025));
      }
      return v;
    }
    default: return .16 * eeg(stage, t);
  }
}
const emg = (stage, t) => STAGES[stage].emg * 26 * (sin(TAU * 37 * t) * sin(TAU * 53.3 * t + 1) + .6 * sin(TAU * 71.9 * t + 2) * sin(TAU * 4.3 * t));

const css = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
function fit(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  return { g, w: r.width, h: r.height };
}
function trace(g, fn, x0, x1, yMid, uvPerPx, tEnd, secs) {
  g.beginPath();
  const n = Math.max(2, Math.round((x1 - x0) * 1.5));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = yMid - fn(tEnd - secs * (1 - i / n)) / uvPerPx;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the lab ---------- */
const lab = document.querySelector('#lab');
if (lab) {
  const scope = lab.querySelector('#lab-scope'), hyp = lab.querySelector('#lab-hyp');
  const title = lab.querySelector('#lab-stage'), text = lab.querySelector('#lab-text'), clock = lab.querySelector('#lab-clock');
  const playBtn = lab.querySelector('#lab-play'), buttons = [...lab.querySelectorAll('[data-stage]')];
  let minute = 30, playing = false, visible = false, last = performance.now();

  const stageAt = m => { let a = 0; for (const [s, d] of NIGHT) { if (m < a + d) return s; a += d; } return NIGHT[NIGHT.length - 1][0]; };
  let stage = stageAt(minute);
  function setMinute(m) {
    minute = Math.max(0, Math.min(TOTAL - .01, m));
    const s = stageAt(minute);
    if (s !== stage || !title.textContent) {
      stage = s;
      title.textContent = STAGES[s].name === s ? `Stage ${s}` : `${STAGES[s].name}`;
      text.textContent = STAGES[s].text;
      buttons.forEach(b => b.classList.toggle('active', b.dataset.stage === s));
    }
    const h = Math.floor(minute / 60), mm = Math.floor(minute % 60);
    clock.textContent = `${h} h ${String(mm).padStart(2, '0')} min into the night`;
    drawHyp();
  }
  function drawHyp() {
    const { g, w, h } = fit(hyp), ink = css(lab, '--ink'), muted = css(lab, '--muted'), line = css(lab, '--line'), accent = css(lab, '--accent');
    g.clearRect(0, 0, w, h);
    const L = 44, R = 8, T = 8, B = 20, rowH = (h - T - B) / (ORDER.length - 1);
    const X = m => L + (w - L - R) * m / TOTAL, Y = s => T + ORDER.indexOf(s) * rowH;
    g.font = '11px "JetBrains Mono", monospace'; g.textBaseline = 'middle'; g.fillStyle = muted; g.strokeStyle = line; g.lineWidth = 1;
    for (const s of ORDER) { g.fillText(s, 6, Y(s)); g.beginPath(); g.moveTo(L, Y(s)); g.lineTo(w - R, Y(s)); g.stroke(); }
    g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    for (let hr = 0; hr * 60 <= TOTAL; hr++) g.fillText(`${hr} h`, X(hr * 60), h - 4);
    g.textAlign = 'left';
    let a = 0; g.beginPath(); g.strokeStyle = ink; g.lineWidth = 1.6; g.lineJoin = 'round';
    NIGHT.forEach(([s, d], i) => { i ? g.lineTo(X(a), Y(s)) : g.moveTo(X(a), Y(s)); g.lineTo(X(a + d), Y(s)); a += d; });
    g.stroke();
    a = 0; g.strokeStyle = accent; g.lineWidth = 4; g.lineCap = 'butt';
    for (const [s, d] of NIGHT) { if (s === 'REM') { g.beginPath(); g.moveTo(X(a), Y(s)); g.lineTo(X(a + d), Y(s)); g.stroke(); } a += d; }
    g.strokeStyle = accent; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(minute), T - 6); g.lineTo(X(minute), h - B + 6); g.stroke();
    g.fillStyle = accent; g.beginPath(); g.arc(X(minute), Y(stage), 4.5, 0, TAU); g.fill();
    hyp._x = { L, R };
  }
  function drawScope(t) {
    const { g, w, h } = fit(scope), ink = css(lab, '--ink'), muted = css(lab, '--muted'), line = css(lab, '--line'), accent = css(lab, '--accent');
    g.clearRect(0, 0, w, h);
    const L = 64, secs = w < 520 ? 6 : 10, rows = [['EEG', 'C4–M1', eeg, .26, 1.9], ['EOG', 'eyes', eog, .2, 2.2], ['EMG', 'chin', emg, .12, 1.6]];
    g.strokeStyle = line; g.lineWidth = 1;
    for (let s = 0; s <= secs; s++) { const x = L + (w - L) * s / secs; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    let y = 0;
    rows.forEach(([name, sub, fn, share, uv], i) => {
      const rh = h * (i === 0 ? .46 : .27), mid = y + rh / 2; y += rh;
      g.fillStyle = ink; g.font = '600 12px "Space Grotesk", sans-serif'; g.fillText(name, 4, mid - 2);
      g.fillStyle = muted; g.font = '10.5px "JetBrains Mono", monospace'; g.fillText(sub, 4, mid + 12);
      g.strokeStyle = i === 0 ? accent : ink; g.lineWidth = i === 0 ? 1.7 : 1.1; g.globalAlpha = i === 0 ? 1 : .75; g.lineJoin = 'round';
      trace(g, tt => fn(stage, tt), L, w, mid, uv, t, secs);
      g.globalAlpha = 1;
    });
    // scale bars
    const px = (w - L) / secs;
    g.strokeStyle = muted; g.fillStyle = muted; g.lineWidth = 1.5; g.font = '10.5px "JetBrains Mono", monospace';
    g.beginPath(); g.moveTo(w - 14 - px, 14); g.lineTo(w - 14, 14); g.moveTo(w - 14, 14); g.lineTo(w - 14, 14 + 75 / 1.9); g.stroke();
    g.textAlign = 'right'; g.fillText('1 s', w - 20, 11); g.fillText('75 µV', w - 20, 14 + 28); g.textAlign = 'left';
  }
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (!visible) return;
    if (playing) { setMinute(minute + dt * TOTAL / 45); if (minute >= TOTAL - .5) { playing = false; playBtn.textContent = 'Play the night'; } }
    if (!reduce || playing) drawScope(now / 1000);
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    let a = 0; for (const [s, d] of NIGHT) { if (s === b.dataset.stage) { setMinute(a + d / 2); break; } a += d; }
    if (reduce) drawScope(performance.now() / 1000);
  }));
  playBtn.addEventListener('click', () => {
    playing = !playing; if (playing && minute > TOTAL - 5) setMinute(0);
    playBtn.textContent = playing ? 'Pause' : 'Play the night';
  });
  const seek = e => { const r = hyp.getBoundingClientRect(), { L, R } = hyp._x; setMinute((e.clientX - r.left - L) / (r.width - L - R) * TOTAL); if (reduce) drawScope(performance.now() / 1000); };
  hyp.addEventListener('pointerdown', e => { hyp.setPointerCapture(e.pointerId); seek(e); });
  hyp.addEventListener('pointermove', e => { if (hyp.hasPointerCapture(e.pointerId)) seek(e); });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { setMinute(minute); drawScope(performance.now() / 1000); } }, { threshold: .05 }).observe(lab);
  new MutationObserver(() => { drawHyp(); drawScope(performance.now() / 1000); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('resize', () => { if (visible) { drawHyp(); drawScope(performance.now() / 1000); } });
  setMinute(minute);
  requestAnimationFrame(tick);
}

/* ---------- small live trace in the intro card ---------- */
const mini = document.querySelector('#sig-mini');
if (mini) {
  let on = true;
  new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(mini);
  const draw = now => {
    if (!reduce) requestAnimationFrame(draw);
    if (!on || !mini.offsetParent) return;
    const { g, w, h } = fit(mini);
    g.clearRect(0, 0, w, h);
    g.strokeStyle = css(mini, '--accent'); g.lineWidth = 1.4; g.lineJoin = 'round';
    trace(g, t => eeg('N2', t), 0, w, h / 2 + 3, 190 / h, now / 1000, 7);
  };
  requestAnimationFrame(draw);
}
