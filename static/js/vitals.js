// Biomedical touches for the profile: an ECG trace drawn by scrolling, a scan-line reveal for each
// section, and a small CT bench (synthetic phantom, real filtered back-projection).

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const css = name => getComputedStyle(root).getPropertyValue(name).trim();
const bump = (u, w) => Math.exp(-(u / w) * (u / w));
let pulseFrom = () => ({ x: innerWidth * .5, y: 56 });           // where the scroll trace currently ends, in viewport pixels

/* ---------- ECG scroll trace along the bottom edge of the top bar ---------- */
const ecg = document.querySelector('#ecg');
if (ecg) {
  // one heartbeat, phase 0..1: P wave, QRS complex, T wave
  const beat = u => .13 * bump(u - .2, .035) - .13 * bump(u - .365, .012) + bump(u - .39, .013) - .26 * bump(u - .417, .014) + .3 * bump(u - .63, .06);
  const BEAT = 104, BASE = 19, AMP = 17;                         // pixels per beat, baseline y, R-wave height
  let queued = false;
  const draw = () => {
    queued = false;
    const r = ecg.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    if (ecg.width !== Math.round(r.width * d)) { ecg.width = Math.round(r.width * d); ecg.height = Math.round(r.height * d); }
    const g = ecg.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    if (p < .002) return;
    const end = p * r.width, accent = css('--accent'), y = x => BASE - AMP * beat((x / BEAT) % 1);
    g.strokeStyle = accent; g.lineWidth = 1.7; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, y(0));
    for (let x = 1; x <= end; x++) g.lineTo(x, y(x));
    g.stroke();
    g.fillStyle = accent; g.shadowColor = accent; g.shadowBlur = 9;
    g.beginPath(); g.arc(end, y(end), 3, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  new MutationObserver(ask).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  ask();
  pulseFrom = () => {
    const r = ecg.getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight, end = (max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0) * r.width;
    return { x: r.left + end, y: r.top + BASE - AMP * beat((end / BEAT) % 1) };
  };
}

/* ---------- the pulse leaves the trace and lands on each section title as an electrode ---------- */
{
  const LEAD = '<svg class="tlead" viewBox="0 0 58 22" aria-hidden="true"><path class="lead-trace" pathLength="1" d="M14 13h7l3-3 3 3h3l2 3 4-14 4 17 2-6h4l3-4 3 4h4"/><circle class="lead-ring" cx="7" cy="13" r="5.5"/><circle class="lead-pad" cx="7" cy="13" r="5.5"/><circle class="lead-snap" cx="7" cy="13" r="1.9"/></svg>';
  const titles = [...document.querySelectorAll('.ledger .sheet > h2')];
  for (const h of titles) { h.classList.add('wired'); h.insertAdjacentHTML('afterbegin', LEAD); }
  if (!reduce && 'IntersectionObserver' in window) {
    const launch = h => {
      const dot = document.createElement('i'), from = pulseFrom(), t0 = performance.now(), lead = h.querySelector('.tlead');
      dot.className = 'pulse-fly'; document.body.append(dot);
      const tick = now => {
        const u = Math.min(1, (now - t0) / 640), r = lead.getBoundingClientRect(), tx = r.left + r.width * 7 / 58, ty = r.top + r.height * 13 / 22;
        const x = from.x + (tx - from.x) * u, y = from.y + (ty - from.y) * u * u - Math.sin(Math.PI * u) * 34 * (1 - u);   // a hop off the line, then a fall
        dot.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1 + .5 * Math.sin(Math.PI * u)).toFixed(2)})`;
        if (u < 1) requestAnimationFrame(tick); else { dot.remove(); h.classList.add('landed'); }
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); setTimeout(launch, 260, e.target); }
    }, { rootMargin: '-60px 0px -14% 0px', threshold: 1 });
    titles.forEach(h => io.observe(h));
  }
}

/* ---------- each section is revealed by a scan line the first time it comes into view ---------- */
if (!reduce && 'IntersectionObserver' in window) {
  root.classList.add('fx');
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target; io.unobserve(el);
      if (el.getBoundingClientRect().top < 0) { el.classList.add('seen'); continue; }   // entered from below or by a jump: nothing to scan
      el.style.setProperty('--scan-h', `${Math.min(el.offsetHeight, innerHeight * .9)}px`);
      el.classList.add('scan');
      const finish = () => { el.classList.add('seen'); el.classList.remove('scan'); };
      el.addEventListener('animationend', ev => { if (ev.target === el) finish(); });
      setTimeout(finish, 1600);                                  // in case the animation never runs
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.ledger .sheet').forEach(s => io.observe(s));
}

/* ---------- CT bench ---------- */
const ct = document.querySelector('#ct');
if (ct) {
  const N = 128, D = 185, A = 120, C = (N - 1) / 2, DC = (D - 1) / 2;
  const $ = id => ct.querySelector(id);
  const cvObj = $('#ct-obj'), cvSino = $('#ct-sino'), cvRec = $('#ct-recon'), dose = $('#ct-dose'), doseVal = $('#ct-dose-val'), smooth = $('#ct-smooth'), stat = $('#ct-stat');
  cvObj.width = cvObj.height = 384; cvSino.width = D; cvSino.height = A; cvRec.width = cvRec.height = N;

  // modified Shepp–Logan phantom: [value, a, b, x0, y0, tilt in degrees]
  const ELL = [[1, .69, .92, 0, 0, 0], [-.8, .6624, .874, 0, -.0184, 0], [-.2, .11, .31, .22, 0, -18], [-.2, .16, .41, -.22, 0, 18], [.1, .21, .25, 0, .35, 0],
    [.1, .046, .046, 0, .1, 0], [.1, .046, .046, 0, -.1, 0], [.1, .046, .023, -.08, -.605, 0], [.1, .023, .023, 0, -.606, 0], [.1, .023, .046, .06, -.605, 0]];
  const truth = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let v = 0;
    for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) {
      const x = (i + .25 + sx * .5) / N * 2 - 1, y = 1 - (j + .25 + sy * .5) / N * 2;
      for (const [val, a, b, x0, y0, deg] of ELL) {
        const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), u = (x - x0) * c + (y - y0) * s, w = -(x - x0) * s + (y - y0) * c;
        if (u * u / (a * a) + w * w / (b * b) <= 1) v += val;
      }
    }
    truth[j * N + i] = v / 4;
  }
  const at = (x, y) => {                                         // bilinear sample of the phantom
    const i = Math.floor(x), j = Math.floor(y);
    if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return 0;
    const fx = x - i, fy = y - j, k = j * N + i;
    return (truth[k] * (1 - fx) + truth[k + 1] * fx) * (1 - fy) + (truth[k + N] * (1 - fx) + truth[k + N + 1] * fx) * fy;
  };
  let clean = null, maxP = 1;
  function measure() {                                           // noise-free line integrals for every view
    clean = new Float32Array(A * D);
    const R2 = (N * .72) * (N * .72);
    for (let a = 0; a < A; a++) {
      const th = a * Math.PI / A, c = Math.cos(th), s = Math.sin(th);
      for (let d = 0; d < D; d++) {
        const o = d - DC, tm = Math.sqrt(Math.max(0, R2 - o * o));
        let sum = 0;
        for (let t = -tm; t <= tm; t++) sum += at(C + o * c - t * s, C + o * s + t * c);
        clean[a * D + d] = sum; if (sum > maxP) maxP = sum;
      }
    }
  }
  const randn = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const RAMP = new Float32Array(D * 2 + 1);                      // Ram-Lak kernel, centred at index D
  for (let n = -D; n <= D; n++) RAMP[n + D] = n === 0 ? .25 : n % 2 ? -1 / (Math.PI * Math.PI * n * n) : 0;

  const film = (cv, w, h, get) => {
    const g = cv.getContext('2d'), im = g.createImageData(w, h);
    for (let k = 0; k < w * h; k++) { const v = Math.min(1, Math.max(0, get(k))) * 255; im.data[k * 4] = v * .9; im.data[k * 4 + 1] = v * .96; im.data[k * 4 + 2] = v; im.data[k * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
  };
  const objImg = document.createElement('canvas'); objImg.width = objImg.height = N; film(objImg, N, N, k => truth[k]);
  function drawObject(th) {
    const g = cvObj.getContext('2d'), S = 384, k = S / D, half = S / 2 - 6;
    g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    g.imageSmoothingEnabled = true; g.drawImage(objImg, S / 2 - N * k / 2, S / 2 - N * k / 2, N * k, N * k);
    if (th == null) return;
    g.save(); g.translate(S / 2, S / 2); g.rotate(th);
    g.strokeStyle = 'rgba(255, 138, 92, .30)'; g.lineWidth = 1;
    const far = half * .8, wide = half * .55;
    for (let o = -6; o <= 6; o++) { g.beginPath(); g.moveTo(o * wide / 6, -far); g.lineTo(o * wide / 6, far); g.stroke(); }
    g.lineWidth = 5; g.lineCap = 'round';
    g.strokeStyle = '#ff8a5c'; g.beginPath(); g.moveTo(-wide, -far); g.lineTo(wide, -far); g.stroke();      // source
    g.strokeStyle = '#7fd6cf'; g.beginPath(); g.moveTo(-wide, far); g.lineTo(wide, far); g.stroke();        // detector
    g.restore();
  }

  let run = 0;
  function scan() {
    const id = ++run;
    if (!clean) measure();
    const I0 = Math.pow(10, 1.5 + 3.5 * dose.value / 100), mu = 4.5 / maxP, soft = smooth.checked;
    const acc = new Float32Array(N * N), sino = new Float32Array(A * D), p = new Float32Array(D), q = new Float32Array(D), q2 = new Float32Array(D);
    let a = 0;
    const view = () => {
      const th = a * Math.PI / A, c = Math.cos(th), s = Math.sin(th);
      for (let d = 0; d < D; d++) {                              // photon-counting noise on this view
        const I = I0 * Math.exp(-mu * clean[a * D + d]);
        p[d] = -Math.log(Math.max(.5, I + Math.sqrt(I) * randn()) / I0) / mu; sino[a * D + d] = p[d];
      }
      for (let d = 0; d < D; d++) { let v = 0; for (let e = 0; e < D; e++) v += p[e] * RAMP[d - e + D]; q[d] = v; }
      if (soft) { for (let d = 0; d < D; d++) q2[d] = .25 * (q[d - 1] || 0) + .5 * q[d] + .25 * (q[d + 1] || 0); q.set(q2); }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {  // smear the filtered view back across the slice
        const u = (i - C) * c + (j - C) * s + DC, f = Math.floor(u), w = u - f;
        acc[j * N + i] += q[f] * (1 - w) + q[f + 1] * w;
      }
      a++;
    };
    const show = () => {
      const k = Math.PI / a;
      film(cvSino, D, A, n => n < a * D ? sino[n] / maxP : 0);
      film(cvRec, N, N, n => acc[n] * k);
      drawObject(a < A ? a * Math.PI / A : null);
      if (a < A) { stat.textContent = `View ${a} of ${A}`; return; }
      let mse = 0; for (let n = 0; n < N * N; n++) { const e = Math.min(1, Math.max(0, acc[n] * k)) - truth[n]; mse += e * e; }
      stat.textContent = `${A} views · PSNR ${(10 * Math.log10(N * N / mse)).toFixed(1)} dB against the true object`;
    };
    const t0 = performance.now();
    const step = () => {
      if (id !== run) return;
      const want = reduce ? A : Math.min(A, Math.max(a + 1, Math.ceil((performance.now() - t0) / 2600 * A)));   // one rotation takes about 2.6 s
      while (a < want) view();
      show();
      if (a < A) requestAnimationFrame(step);
    };
    step();
  }
  const label = () => { doseVal.textContent = `about ${Math.round(Math.pow(10, 1.5 + 3.5 * dose.value / 100)).toLocaleString('en-US')} photons per reading`; };
  dose.addEventListener('input', label); dose.addEventListener('change', scan);
  smooth.addEventListener('change', scan); $('#ct-scan').addEventListener('click', scan);
  label(); drawObject(null);
  const first = new IntersectionObserver(es => { if (es[0].isIntersecting) { first.disconnect(); scan(); } }, { threshold: .25 });
  first.observe(ct);
}
