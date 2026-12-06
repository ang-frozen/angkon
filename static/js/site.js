// Angkon Deb: a globe you explore with a drone.
// Places are beacons; the profile below the globe supplies the records shown for each place.

import * as THREE from '../vendor/three.module.min.js';

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const PLACES = [
  { id: 'dhaka', name: 'Dhaka', country: 'Bangladesh', lat: 23.73, lon: 90.39, zoom: 4.6, home: true,
    epithet: 'Home base · 2019 to the present',
    intro: 'Where I live, study and teach. Both degrees at BUET, my research with Dr. Celia Shahnaz, and my lectureships at United International University, BRAC University and Southeast University are all here. Every route on this globe starts from Dhaka.' },
  { id: 'bagerhat', name: 'Bagerhat', country: 'Bangladesh', lat: 22.66, lon: 89.79, zoom: 7, minor: true,
    epithet: 'Where it began · 2011 to 2019',
    intro: 'The district of my school years, in the south-west of Bangladesh near the Sundarbans.' },
  { id: 'coxsbazar', name: 'Cox’s Bazar', country: 'Bangladesh', lat: 21.43, lon: 91.98, zoom: 7, minor: true,
    epithet: 'First paper · 2023 and 2024',
    intro: 'ICCIT is held on the coast of the Bay of Bengal. My first conference paper appeared here in 2023, and another followed in 2024.' },
  { id: 'karachi', name: 'Karachi', country: 'Pakistan', lat: 24.86, lon: 67.01, zoom: 2.2,
    epithet: 'Hult Prize regional summit · 2022',
    intro: 'After winning the campus round, our team went on to the Hult Prize regional summit in Karachi.' },
  { id: 'newdelhi', name: 'New Delhi', country: 'India', lat: 28.61, lon: 77.21, zoom: 2.2,
    epithet: 'IEEE TENSYMP · 2024',
    intro: 'Venue of the 2024 IEEE Region 10 Symposium, where our EMG gesture-recognition paper was published.' },
  { id: 'bangkok', name: 'Bangkok', country: 'Thailand', lat: 13.75, lon: 100.5, zoom: 2.2,
    epithet: 'Champion, IEEE Region 10 Robotics · 2023',
    intro: 'Where our autonomous dengue-prevention drone won the IEEE Region 10 Robotics Competition.' },
  { id: 'kualalumpur', name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.14, lon: 101.69, zoom: 2.2,
    epithet: 'Competitions and a paper · 2023 and 2024',
    intro: 'Two IEEE Signal Processing Society competitions in 2023, and the R10 Humanitarian Technology Conference in 2024.' },
  { id: 'singapore', name: 'Singapore', country: 'Singapore', lat: 1.35, lon: 103.82, zoom: 2.2,
    epithet: 'IEEE TENCON · 2024',
    intro: 'Venue of TENCON 2024, where the speech-enhancement paper from my undergraduate thesis was published.' },
  { id: 'copenhagen', name: 'Copenhagen', country: 'Denmark', lat: 55.68, lon: 12.57, zoom: 2.0,
    epithet: 'IEEE EMBC · 2025',
    intro: 'I presented our sleep-staging work at the 47th IEEE EMBC, supported by a travel grant.' },
  { id: 'tampere', name: 'Tampere', country: 'Finland', lat: 61.5, lon: 23.76, zoom: 2.0,
    epithet: 'IEEE ICIP · 2026',
    intro: 'I presented our low-dose CT reconstruction paper at ICIP 2026, supported by a travel grant.' },
  { id: 'kobe', name: 'Kobe', country: 'Japan', lat: 34.69, lon: 135.2, zoom: 2.0,
    epithet: 'IEEE FMLDS · 2026',
    intro: 'Travel grant to attend the IEEE International Conference on Future Machine Learning and Data Science.' },
  { id: 'richardson', name: 'Richardson, Texas', country: 'USA', lat: 32.95, lon: -96.73, zoom: 1.8, remote: true,
    epithet: 'Long-distance collaboration',
    intro: 'Home of The University of Texas at Dallas, where my collaborator Dr. Mohammad Saquib is Professor of Electrical Engineering. These are the published papers we have written together.' },
  { id: 'sweden', name: 'Sweden', country: 'Sweden', lat: 59.33, lon: 18.07, zoom: 2.4, travel: true, minor: true, from: 'copenhagen',
    epithet: 'Side trip · 2025',
    intro: 'A side trip from the EMBC 2025 conference in Copenhagen.' },
  { id: 'turkey', name: 'Turkey', country: 'Turkey', lat: 41.01, lon: 28.98, zoom: 2.2, travel: true, from: 'copenhagen',
    epithet: 'Side trip · 2025',
    intro: 'A side trip from the EMBC 2025 conference in Copenhagen.' },
  { id: 'estonia', name: 'Estonia', country: 'Estonia', lat: 59.44, lon: 24.75, zoom: 2.4, travel: true, minor: true, from: 'tampere',
    epithet: 'Side trip · 2026',
    intro: 'A side trip from the ICIP 2026 conference in Tampere.' },
  { id: 'qatar', name: 'Qatar', country: 'Qatar', lat: 25.29, lon: 51.53, zoom: 2.2, travel: true, from: 'tampere',
    epithet: 'Side trip · 2026',
    intro: 'A side trip from the ICIP 2026 conference in Tampere.' },
  { id: 'island', name: 'Island of Research', country: 'Bay of Bengal (invented)', lat: 10.5, lon: 87.3, zoom: 15, isle: true,
    epithet: 'Where the published papers live',
    intro: 'An invented island in the Bay of Bengal. Every published paper has its own site here, and four rivers running from Lake Synapse divide it into districts by research area: Cortex Heights, Radiance Bay, Echo Valley and Rotor Works. Zoom in and pick one, or fly the drone over and land beside it.' },
];

// The island's outline and one site per published paper: [tag, short name, theme, x, y] with x, y in island units.
const ISLE = { lat: 10.5, lon: 87.3, a: 3.0, b: 2.0 };
// The island is divided into districts, one per research area, by four rivers that run from a lake to the sea.
// nx, ny: where the district's name sits, in island units.
const DISTRICTS = {
  cortex:   { name: 'Cortex Heights', about: 'Brain signals', color: 0x2f6fd0, nx: -.04, ny: 1.08 },
  radiance: { name: 'Radiance Bay', about: 'Medical imaging', color: 0x1f9d8f, nx: .98, ny: .42 },
  echo:     { name: 'Echo Valley', about: 'Speech, muscle and sign', color: 0xb0338a, nx: -.66, ny: -.52 },
  rotor:    { name: 'Rotor Works', about: 'Robotics and embedded systems', color: 0xd08a00, nx: .08, ny: -1.02 },
};
const LAKE = { x: 0, y: .12 }, RIVERS = [40, 135, 245, 318];      // river bearings from the lake, in degrees
const PAPERS = [
  ['J1', 'DecodeMI-Net', 'Brain–computer interfaces', 'cortex', -.24, .54],
  ['C2', 'Sleep staging', 'Sleep EEG', 'cortex', .22, .58],
  ['C1', 'Low-dose CT', 'Low-dose CT', 'radiance', .66, .1],
  ['C9', 'Retinal OCT', 'Retinal OCT', 'radiance', .86, -.14],
  ['C8', 'EMG gestures', 'Muscle signals', 'echo', -.78, .22],
  ['C7', 'Sign language', 'Sign language', 'echo', -.48, .05],
  ['C3', 'N2N2N speech', 'Speech enhancement', 'echo', -.86, -.1],
  ['C4', 'WnD-UNET speech', 'Speech enhancement', 'echo', -.58, -.28],
  ['C6', 'VOIS+ intercom', 'Embedded systems', 'rotor', .14, -.3],
  ['C5', 'Vehicle-to-grid', 'Power systems', 'rotor', -.06, -.62],
  ['C10', 'Dengue drone', 'Aerial robotics', 'rotor', .34, -.74],
];
const isleLL = (x, y) => [ISLE.lat + y * ISLE.b * .8, ISLE.lon + x * ISLE.a * .8];
for (const [tag, name, theme, district, x, y] of PAPERS) {
  const [lat, lon] = isleLL(x, y);
  PLACES.push({ id: `paper-${tag}`, paper: tag, site: true, minor: true, name: `${tag} · ${name}`, country: 'Island of Research', district,
    lat, lon, zoom: 16, epithet: `${DISTRICTS[district].name} · ${theme}`, intro: '' });
}
const isleCoast = t => 1 + .15 * Math.sin(3 * t + 1) + .09 * Math.sin(5 * t + .3) + .045 * Math.sin(9 * t + 2);
// The lake and the rivers, as [lon, lat, ...] lines that wander a little on their way to the coast.
function isleWaters() {
  const rivers = RIVERS.map((deg, n) => {
    const a = deg * Math.PI / 180, r = [];
    for (let d = .06; d < 2.2; d += .03) {
      const w = Math.sin(d * 7 + n * 2) * .05 * Math.min(1, d * 3), x = LAKE.x + Math.cos(a) * d - Math.sin(a) * w, y = LAKE.y + Math.sin(a) * d + Math.cos(a) * w;
      const [lat, lon] = isleLL(x, y); r.push(lon, lat);
      if (Math.hypot(x, y) * .8 > isleCoast(Math.atan2(y, x)) + .06) break;
    }
    return r;
  });
  const [lat, lon] = isleLL(LAKE.x, LAKE.y);
  return { rivers, lake: { lat, lon, rx: .3, ry: .17 } };
}
function isleRing() {
  const r = [];
  for (let i = 0; i <= 96; i++) {
    const t = i / 96 * Math.PI * 2, k = isleCoast(t);
    r.push(+(ISLE.lon + Math.cos(t) * ISLE.a * k).toFixed(3), +(ISLE.lat + Math.sin(t) * ISLE.b * k).toFixed(3));
  }
  return r;
}

const TOUR = [
  { year: '2011 – 2019', place: 'bagerhat', title: 'School years in Bagerhat', text: 'Government merit scholarships at all four public examinations.' },
  { year: '2019', place: 'dhaka', title: 'To Dhaka, and to BUET', text: 'Began the B.Sc. in Electrical and Electronic Engineering.' },
  { year: '2022', place: 'karachi', title: 'Hult Prize regional summit', text: 'Campus winner at BUET, then regional finalist in Karachi.' },
  { year: '2023', place: 'bangkok', title: 'Champion, IEEE Region 10 Robotics', text: 'An autonomous drone that finds mosquito breeding zones.' },
  { year: '2023', place: 'kualalumpur', title: 'Two IEEE SPS competitions', text: 'VIP Cup, 8th internationally; 5-MICC, 1st runner-up.' },
  { year: '2023', place: 'coxsbazar', title: 'First paper, at ICCIT', text: 'The dengue drone, written up and published.' },
  { year: '2024', place: 'newdelhi', title: 'TENSYMP 2024', text: 'Privacy-preserving EMG hand-gesture recognition.' },
  { year: '2024', place: 'dhaka', title: 'B.Sc. finished, M.Sc. begun', text: 'Graduated in July; started graduate research on sleep EEG in September.' },
  { year: '2024', place: 'singapore', title: 'TENCON 2024', text: 'Speech enhancement without clean reference recordings.' },
  { year: '2025', place: 'copenhagen', title: 'EMBC 2025, on a travel grant', text: 'Presented robust sleep-stage classification from EEG.' },
  { year: '2025', place: 'dhaka', title: 'Into the lecture hall', text: 'Guest Lecturer at Southeast University; Adjunct Lecturer at BRAC University.' },
  { year: '2026', place: 'tampere', title: 'ICIP 2026, on a travel grant', text: 'Presented blind reconstruction of low-dose CT.' },
  { year: '2026', place: 'kobe', title: 'FMLDS 2026, on a travel grant', text: 'Future Machine Learning and Data Science, in Kobe.' },
  { year: '2026', place: 'richardson', title: 'First journal article', text: 'DecodeMI-Net in IEEE Access, written with Dr. Saquib of UT Dallas.' },
  { year: '2023 – 2026', place: 'island', title: 'Eleven published papers', text: 'Each one has a site on the Island of Research.' },
  { year: 'Present', place: 'dhaka', title: 'Lecturer, United International University', text: 'Full-time since October 2026, while finishing the M.Sc. thesis at BUET.' },
];

const THEMES = {
  light: { ocean: 0xb4cfe4, land: 0xfbfcfd, shore: 0xd9e8f3, grid: 0x7f9bb0, gridA: .22, rim: 0xdcebf6, coast: 0x5f7a90, border: 0xa9b8c5,
           halo: 0x8fbfe6, haloA: .55, accent: 0xf0562e, remote: 0x0f8f86, visited: 0x0f8f86, travel: 0x3f6fc4, isle: 0xffe0d2, body: 0x1d2835, trim: 0xf0562e, prop: 0x1d2835, shadow: .4, stars: 0 },
  dark:  { ocean: 0x0d1826, land: 0x1e2e41, shore: 0x183049, grid: 0x5d83a8, gridA: .2, rim: 0x2c5f94, coast: 0x587896, border: 0x33495f,
           halo: 0x2f7fd0, haloA: .5, accent: 0xff6a3d, remote: 0x3fd6c8, visited: 0x3fd6c8, travel: 0x7fb0ff, isle: 0x4d3226, body: 0xdfe7ef, trim: 0xff6a3d, prop: 0xdfe7ef, shadow: .5, stars: .6 },
};

const byId = Object.fromEntries(PLACES.map(p => [p.id, p]));
const HOME = byId.dhaka;
const short = p => p.name.replace(', Texas', '');

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const $ = s => document.querySelector(s);
const rad = d => d * Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isNarrow = () => innerWidth <= 860;
const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
const qAbout = (axis, a) => new THREE.Quaternion().setFromAxisAngle(axis, a);

function llToVec(lat, lon, r = 1) {
  const phi = rad(lon + 180), c = Math.cos(rad(lat));
  return new THREE.Vector3(-Math.cos(phi) * c * r, Math.sin(rad(lat)) * r, Math.sin(phi) * c * r);
}
function fmtCoord(lat, lon) {
  const f = (v, pos, neg) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;
  return `${f(lat, 'N', 'S')}  ${f(lon, 'E', 'W')}`;
}

/* ------------------------------------------------------------------ */
/*  Page wiring that works without WebGL                               */
/* ------------------------------------------------------------------ */

const stage = $('#atlas'), canvas = $('#globe'), labelsEl = $('#labels');
const panel = $('#panel'), panelBody = $('#panel-body');
const introCard = $('#intro'), tourEl = $('#tour'), hud = $('#hud');

let globeApi = null;   // set once WebGL is running

// theme
const root = document.documentElement;
$('#theme-toggle').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private mode */ }
  globeApi?.setTheme(root.dataset.theme);
});

// mobile navigation
const menuBtn = $('#menu-btn'), topnav = $('#topnav');
menuBtn.addEventListener('click', () => menuBtn.setAttribute('aria-expanded', topnav.classList.toggle('open')));
topnav.addEventListener('click', e => { if (e.target.tagName === 'A') topnav.classList.remove('open'); });

// place chips
const chipsEl = $('#chips');
for (const p of PLACES) {
  if (p.site) continue;
  const b = document.createElement('button');
  b.className = `chip${p.travel ? ' travel' : ''}${p.isle ? ' isle' : ''}`; b.textContent = short(p); b.dataset.go = p.id;
  chipsEl.append(b);
}

// "show on the globe" buttons on profile records
for (const el of document.querySelectorAll('.ledger [data-place]')) {
  const ids = el.dataset.place.split(' ').filter(id => id !== 'dhaka' && id !== 'richardson');
  const host = el.classList.contains('pub') ? el.querySelector('div') : el;
  for (const id of ids) {
    const b = document.createElement('button');
    b.className = 'locate'; b.dataset.go = id; b.textContent = `Fly to ${byId[id].name}`;
    if (el.classList.contains('pub')) host.append(document.createElement('br'));
    host.append(b);
  }
}

// The record for a place is assembled from the profile entries tagged with it.
function buildPaper(p) {
  const src = document.getElementById(p.paper), frag = document.createDocumentFragment();
  const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; frag.append(e); return e; };
  add('p', 'coords', `Island of Research · ${p.epithet}`);
  add('p', 'epithet', `${DISTRICTS[p.district].name}: ${DISTRICTS[p.district].about.toLowerCase()}`);
  add('h2', '', p.name);
  add('div', 'paper-stage').dataset.paper = p.paper;            // room for an animation of this paper
  const ul = add('ul', 'pubs'), c = src.cloneNode(true);
  c.removeAttribute('id'); c.querySelectorAll('.locate, .paper-anim, br').forEach(n => n.remove()); ul.append(c);
  const venue = (src.dataset.place || '').split(' ').find(id => id !== 'richardson');
  if (venue) add('button', 'locate', `Fly to ${byId[venue].name}, where it was published`).dataset.go = venue;
  add('button', 'locate', 'All papers on the island').dataset.go = 'island';
  panelBody.replaceChildren(frag);
  panelBody.scrollTop = 0;
}
function buildPanel(p) {
  if (p.paper) return buildPaper(p);
  const groups = [];
  for (const sec of document.querySelectorAll('.ledger section[data-group]')) {
    const items = [...sec.querySelectorAll(p.isle ? '.pub' : `[data-place~="${p.id}"]`)];
    if (items.length) groups.push({ title: sec.dataset.group, items });
  }
  const fold = groups.reduce((n, g) => n + g.items.length, 0) > 6;
  const frag = document.createDocumentFragment();
  const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; frag.append(e); return e; };
  add('p', 'coords', `${fmtCoord(p.lat, p.lon)} · ${p.country}`);
  add('h2', '', p.name);
  add('p', 'epithet', p.epithet);
  add('p', 'intro-text', p.intro);
  if (p.from) add('button', 'locate', `Fly to ${byId[p.from].name}, the conference city`).dataset.go = p.from;
  const trips = PLACES.filter(q => q.from === p.id);
  if (trips.length) {
    const row = add('p', 'trips', 'Side trips from here: ');
    for (const q of trips) { const b = document.createElement('button'); b.className = 'locate'; b.dataset.go = q.id; b.textContent = q.name; row.append(b, ' '); }
  }
  if (p.isle) for (const [key, d] of Object.entries(DISTRICTS)) {   // the districts, each with its papers
    const row = add('p', 'trips district-row'); row.style.setProperty('--c', '#' + d.color.toString(16).padStart(6, '0'));
    const b = document.createElement('b'); b.textContent = d.name; row.append(b, ` · ${d.about} `);
    for (const q of PLACES.filter(q => q.district === key)) { const btn = document.createElement('button'); btn.className = 'locate'; btn.dataset.go = q.id; btn.textContent = q.paper; btn.title = q.name; row.append(btn, ' '); }
  }
  groups.forEach((g, i) => {
    let box;
    if (fold) {
      box = add('details'); if (i === 0) box.open = true;
      const s = document.createElement('summary'); s.textContent = `${g.title} (${g.items.length})`; box.append(s);
    } else {
      add('h3', 'group', g.title); box = add('div');
    }
    const isPubs = g.items[0].classList.contains('pub');
    const list = isPubs ? document.createElement('ul') : box;
    if (isPubs) { list.className = 'pubs'; box.append(list); }
    for (const it of g.items) {
      const c = it.cloneNode(true);
      c.removeAttribute('id');
      c.querySelectorAll('.locate, .paper-anim, br').forEach(n => n.remove());
      if (p.isle && byId[`paper-${it.id}`]) {
        const b = document.createElement('button'); b.className = 'locate'; b.dataset.go = `paper-${it.id}`; b.textContent = 'Go to its site';
        c.querySelector('div').append(document.createElement('br'), b);
      }
      list.append(c);
    }
  });
  const a = add('a', 'to-ledger', 'See the full profile ↓');
  a.href = '#about';
  panelBody.replaceChildren(frag);
  panelBody.scrollTop = 0;
}

let selected = null;
function openPanel(p) { buildPanel(p); panel.classList.add('open'); }
function closePanel() { panel.classList.remove('open'); }
function markActive(id) {
  selected = id;
  document.querySelectorAll('.chip, .pin-label').forEach(el => el.classList.toggle('active', el.dataset.go === id));
}
function selectPlace(id, { open = true, scroll = false } = {}) {
  const p = byId[id]; if (!p) return;
  markActive(id);
  if (scroll) stage.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  if (open) openPanel(p); else closePanel();
  globeApi?.flyTo(p.lat, p.lon, p.zoom);
  globeApi?.highlight(id);
}

/* ---------- the tour ---------- */
let step = -1, playTimer = null;
const vCount = $('#v-count'), vYear = $('#v-year'), vTitle = $('#v-title'), vDesc = $('#v-desc'), vOpen = $('#v-open'), vPlay = $('#v-play');

function goStep(i) {
  step = (i + TOUR.length) % TOUR.length;
  const s = TOUR[step], p = byId[s.place];
  vCount.textContent = `Stop ${step + 1} of ${TOUR.length}`;
  vYear.textContent = s.year;
  vTitle.textContent = `${short(p)}: ${s.title}`;
  vDesc.textContent = s.text;
  vOpen.hidden = false;
  document.body.classList.add('touring');
  selectPlace(s.place, { open: false });
}
function endTour() {
  stopPlay(); step = -1; closePanel(); markActive(null);
  document.body.classList.remove('touring');
  vCount.textContent = 'Explore'; vYear.textContent = ''; vOpen.hidden = true;
  vTitle.textContent = 'Pick a place and the drone flies there.';
  vDesc.textContent = 'Each beacon marks a place in my studies, teaching, papers or competitions.';
  globeApi?.highlight(null); globeApi?.flyTo(HOME.lat, HOME.lon, 1);
}
$('#v-exit').addEventListener('click', endTour);
function showPlace(p) {            // caption for a place picked directly
  if (!p) return;
  step = -1;
  vCount.textContent = 'Place'; vYear.textContent = p.country;
  vTitle.textContent = p.name; vDesc.textContent = p.epithet; vOpen.hidden = true;
}
function stopPlay() {
  clearInterval(playTimer); playTimer = null;
  vPlay.classList.remove('on'); vPlay.textContent = '▶'; vPlay.setAttribute('aria-label', 'Play the tour');
}
function startPlay() {
  stopPlay();
  vPlay.classList.add('on'); vPlay.textContent = '❚❚'; vPlay.setAttribute('aria-label', 'Pause the tour');
  playTimer = setInterval(() => {
    if (step >= TOUR.length - 1) { stopPlay(); return; }
    goStep(step + 1);
  }, 5200);
}
$('#v-prev').addEventListener('click', () => { stopPlay(); goStep(step < 0 ? TOUR.length - 1 : step - 1); });
$('#v-next').addEventListener('click', () => { stopPlay(); goStep(step + 1); });
vPlay.addEventListener('click', () => {
  if (playTimer) { stopPlay(); return; }
  if (step < 0 || step >= TOUR.length - 1) goStep(0);
  startPlay();
});
vOpen.addEventListener('click', () => { stopPlay(); if (step >= 0) selectPlace(TOUR[step].place); });
$('#start-tour').addEventListener('click', () => { goStep(0); startPlay(); });

document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (!go) return;
  if (document.body.classList.contains('flying')) {            // in flight a label opens the record without moving the drone
    if (go.classList.contains('pin-label')) { openPanel(byId[go.dataset.go]); markActive(go.dataset.go); }
    return;
  }
  stopPlay();
  selectPlace(go.dataset.go, { scroll: !!go.closest('.ledger') });
  showPlace(byId[go.dataset.go]);
});
$('#panel-close').addEventListener('click', closePanel);

/* ------------------------------------------------------------------ */
/*  Land mask: red = land, green = soft glow along the coasts          */
/* ------------------------------------------------------------------ */

const onSeam = (x, y) => Math.abs(Math.abs(x) - 180) < .02 || Math.abs(y) > 89.9;
const onBox = (x, y, b) => Math.abs(x - b[0]) < .002 || Math.abs(x - b[2]) < .002 || Math.abs(y - b[1]) < .002 || Math.abs(y - b[3]) < .002;
const inBox = (x, y, b) => x > b[0] && x < b[2] && y > b[1] && y < b[3];

// box = [lon0, lat0, lon1, lat1] paints just that window; without it, the whole world.
function paintMask(data, W, H, box, isle) {
  const b = box || [-180, -90, 180, 90], degPx = W / (b[2] - b[0]);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const X = lon => (lon - b[0]) / (b[2] - b[0]) * W, Y = lat => (b[3] - lat) / (b[3] - b[1]) * H;
  const edge = box ? (x, y) => onBox(x, y, box) : onSeam;

  // Outlines that cross the 180th meridian are made continuous, then drawn once per
  // copy of the map they touch. A ring that circles a pole is closed through the pole.
  const unwrap = r => {
    const o = [r[0], r[1]]; let off = 0, min = r[0], max = r[0];
    for (let i = 2; i < r.length; i += 2) {
      const d = r[i] - r[i - 2];
      if (d > 180) off -= 360; else if (d < -180) off += 360;
      const x = r[i] + off; o.push(x, r[i + 1]); if (x < min) min = x; if (x > max) max = x;
    }
    if (off !== 0) { const pole = r[1] < 0 ? -90 : 90; o.push(o[o.length - 2], pole, o[0], pole); }
    o.min = min; o.max = max;
    return o;
  };
  const land = data.land.map(unwrap);
  const trace = open => {
    g.beginPath();
    for (const r of land) for (const off of box ? [0] : [-360, 0, 360]) {
      if (r.max + off < b[0] || r.min + off > b[2]) continue;
      let pen = false;
      for (let i = 0; i < r.length; i += 2) {
        const seam = open && i > 0 && edge(r[i], r[i + 1]) && edge(r[i - 2], r[i - 1]);
        if (!pen || seam) g.moveTo(X(r[i] + off), Y(r[i + 1])); else g.lineTo(X(r[i] + off), Y(r[i + 1]));
        pen = true;
      }
      if (!open) g.closePath();
    }
  };
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
  for (const [deg, a] of [[3.9, .16], [2.3, .24], [1.05, .34]]) { trace(true); g.lineWidth = Math.min(deg, box ? 1.2 : 9) * degPx; g.strokeStyle = `rgba(0,255,0,${a})`; g.stroke(); }
  trace(false); g.fillStyle = '#f00'; g.fill('evenodd');
  if (isle) {
    g.beginPath();
    for (let i = 0; i < isle.length; i += 2) i ? g.lineTo(X(isle[i]), Y(isle[i + 1])) : g.moveTo(X(isle[i]), Y(isle[i + 1]));
    g.closePath(); g.fillStyle = '#00f'; g.fill();
    // its lake and rivers are water again, widening toward the sea
    const { rivers, lake } = isleWaters();
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = g.fillStyle = 'rgb(0,150,0)'; g.lineCap = 'round';
    for (const r of rivers) for (let i = 2; i < r.length; i += 2) {
      g.lineWidth = Math.max(1.3, (.05 + .11 * i / r.length) * degPx);
      g.beginPath(); g.moveTo(X(r[i - 2]), Y(r[i - 1])); g.lineTo(X(r[i]), Y(r[i + 1])); g.stroke();
    }
    g.beginPath(); g.ellipse(X(lake.lon), Y(lake.lat), X(lake.lon + lake.rx) - X(lake.lon), Y(lake.lat - lake.ry) - Y(lake.lat), 0, 0, Math.PI * 2); g.fill();
  }
  return cv;
}

// skip: leave out what lies inside this box (drawn in finer detail elsewhere). edge: drop segments lying on this box.
function outlineGeometry(rings, r, { skip, edge } = {}) {
  const pos = [];
  for (const ring of rings) for (let i = 2; i < ring.length; i += 2) {
    const x0 = ring[i - 2], y0 = ring[i - 1], x1 = ring[i], y1 = ring[i + 1];
    if (Math.abs(x1 - x0) > 180) continue;
    if (onSeam(x1, y1) && onSeam(x0, y0)) continue;
    if (skip && inBox(x0, y0, skip) && inBox(x1, y1, skip)) continue;
    if (edge && onBox(x0, y0, edge) && onBox(x1, y1, edge)) continue;
    const a = llToVec(y0, x0, r), b = llToVec(y1, x1, r);
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return geo;
}

/* ------------------------------------------------------------------ */
/*  The drone: a hexacopter with a payload canister, nose along +Y     */
/* ------------------------------------------------------------------ */

function buildDrone() {
  const body = new THREE.MeshStandardMaterial({ color: 0x1d2835, roughness: .45, metalness: .35 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xf0562e, roughness: .4, metalness: .2, emissive: 0x000000 });
  const prop = new THREE.MeshBasicMaterial({ color: 0x1d2835, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide });
  const blade = new THREE.MeshBasicMaterial({ color: 0x1d2835, transparent: true, opacity: .55, depthWrite: false });
  const cyl = (rt, rb, h, seg = 20) => new THREE.CylinderGeometry(rt, rb, h, seg).rotateX(Math.PI / 2);   // axis along Z
  const g = new THREE.Group(), rotors = [];

  g.add(new THREE.Mesh(cyl(.2, .25, .1, 6), body));
  const cap = new THREE.Mesh(cyl(.12, .17, .05, 6), trim); cap.position.z = .07; g.add(cap);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .05), trim); nose.position.set(0, .26, 0); g.add(nose);
  const can = new THREE.Mesh(cyl(.075, .075, .15), body); can.position.z = -.12; g.add(can);
  for (const sx of [-1, 1]) {                                   // landing skids
    const skid = new THREE.Mesh(new THREE.BoxGeometry(.025, .44, .025), body); skid.position.set(sx * .17, 0, -.24); g.add(skid);
    for (const sy of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(.02, .02, .2), body); leg.position.set(sx * .16, sy * .12, -.14); g.add(leg);
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3, arm = new THREE.Group(); arm.rotation.z = a;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(.46, .04, .03), body); beam.position.x = .4; arm.add(beam);
    const motor = new THREE.Mesh(cyl(.045, .05, .08), body); motor.position.set(.62, 0, .02); arm.add(motor);
    const front = Math.sin(a) > .1;                              // nav lights: accent ahead, plain behind
    const led = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), front ? trim : body); led.position.set(.62, 0, -.04); arm.add(led);
    const rotor = new THREE.Group(); rotor.position.set(.62, 0, .075);
    rotor.add(new THREE.Mesh(new THREE.CircleGeometry(.2, 28), prop));
    rotor.add(new THREE.Mesh(new THREE.BoxGeometry(.4, .035, .006), blade));
    rotor.userData.dir = i % 2 ? 1 : -1;
    arm.add(rotor); rotors.push(rotor); g.add(arm);
  }
  return { group: g, rotors, mats: { body, trim, prop, blade } };
}

/* ------------------------------------------------------------------ */
/*  Scene                                                              */
/* ------------------------------------------------------------------ */

async function startGlobe() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    $('#nogl').hidden = false; canvas.style.display = 'none'; $('#start-fly').hidden = true; $('#nav-fly').hidden = true;
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const [world, region] = await Promise.all(['world', 'region'].map(n => fetch(new URL(`../data/${n}.json`, import.meta.url)).then(r => r.json())));

  const scene = new THREE.Scene();
  const FOV = 34;
  const camera = new THREE.PerspectiveCamera(FOV, 1, .004, 200);
  camera.up.set(0, 0, 1);

  /* ---------- globe ---------- */
  const texW = (renderer.capabilities.maxTextureSize >= 4096 && !isNarrow()) ? 4096 : 2048;
  const isle = isleRing(); world.land.push(isle); region.land.push(isle);
  const mask = new THREE.CanvasTexture(paintMask(world, texW, texW / 2, null, isle));
  mask.anisotropy = renderer.capabilities.getMaxAnisotropy();
  mask.wrapS = THREE.RepeatWrapping;

  const col = hex => ({ value: new THREE.Color(hex) });
  // uv = where this surface's texture sits within the whole-world map; fade softens the rim of a regional patch
  const surface = (tex, uv, fade) => new THREE.ShaderMaterial({
    transparent: !!fade, depthWrite: !fade,
    uniforms: { uMask: { value: tex }, uOcean: col(0), uLand: col(0), uIsle: col(0), uShore: col(0), uGrid: col(0), uRim: col(0), uGridA: { value: .2 },
                uUv: { value: new THREE.Vector4(...uv) }, uFade: { value: fade ? 1 : 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vN = normalMatrix * normal; vec4 mv = modelViewMatrix * vec4(position, 1.); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uMask; uniform vec3 uOcean, uLand, uIsle, uShore, uGrid, uRim; uniform float uGridA, uFade; uniform vec4 uUv;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vec4 t = texture2D(uMask, vUv);
        float fw = clamp(fwidth(t.r) * .9, .004, .5);
        float land = smoothstep(.5 - fw, .5 + fw, t.r);
        vec3 sea = mix(uOcean, uShore, t.g * .6);
        vec2 gr = (vUv * uUv.zw + uUv.xy) * vec2(24., 12.);
        vec2 gl = abs(fract(gr - .5) - .5) / max(fwidth(gr), vec2(1e-5));
        float line = 1. - min(min(gl.x, gl.y), 1.);
        sea = mix(sea, uGrid, line * uGridA);
        vec3 c = mix(sea, mix(uLand, uIsle, smoothstep(.3, .7, t.b)), land);
        vec3 n = normalize(vN), v = normalize(vV);
        c *= mix(.8, 1.04, clamp(dot(n, normalize(vec3(-.4, .5, .75))), 0., 1.));
        c = mix(c, uRim, pow(1. - clamp(dot(n, v), 0., 1.), 3.) * .55);
        float a = uFade > .5 ? smoothstep(0., .05, min(min(vUv.x, 1. - vUv.x), min(vUv.y, 1. - vUv.y))) : 1.;
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  });
  const globeMat = surface(mask, [0, 0, 1, 1], false);
  // a finer patch over South Asia, so Bangladesh holds up when the view closes in
  const RB = region.box;
  const regionTex = new THREE.CanvasTexture(paintMask(region, 2048, 2048, RB, isle));
  regionTex.anisotropy = mask.anisotropy;
  const regionMat = surface(regionTex, [(RB[0] + 180) / 360, (RB[1] + 90) / 180, (RB[2] - RB[0]) / 360, (RB[3] - RB[1]) / 180], true);
  const surfaces = [globeMat, regionMat];
  const globe = new THREE.Group(); scene.add(globe);
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(1, 160, 100), globeMat));
  const coastMat = new THREE.LineBasicMaterial({ color: 0, transparent: true, opacity: .9 });
  const borderMat = new THREE.LineBasicMaterial({ color: 0, transparent: true, opacity: .55 });
  const patch = new THREE.Mesh(new THREE.SphereGeometry(1.00025, 64, 64, rad(RB[0] + 180), rad(RB[2] - RB[0]), rad(90 - RB[3]), rad(RB[3] - RB[1])), regionMat);
  patch.renderOrder = 1; globe.add(patch);
  for (const [rings, r, mat] of [[world.borders, 1.0005, borderMat], [world.land, 1.0007, coastMat]]) {
    const ln = new THREE.LineSegments(outlineGeometry(rings, r, { skip: RB }), mat); ln.renderOrder = 2; globe.add(ln);
  }
  for (const [rings, r, mat] of [[region.borders, 1.0005, borderMat], [region.land, 1.0007, coastMat]]) {
    const ln = new THREE.LineSegments(outlineGeometry(rings, r, { edge: RB }), mat); ln.renderOrder = 2; globe.add(ln);
  }

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(-2, -1.5, 5); scene.add(sun);

  const haloMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false,
    uniforms: { uColor: col(0), uA: { value: .5 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalMatrix * normal; vec4 mv = modelViewMatrix * vec4(position,1.); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `varying vec3 vN; varying vec3 vV; uniform vec3 uColor; uniform float uA;
      void main(){ float i = pow(clamp(-dot(normalize(vN), normalize(vV)) / .55, 0., 1.), 2.2) * uA; gl_FragColor = vec4(uColor, i);
      #include <colorspace_fragment>
      }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 64, 48), haloMat));

  const starMat = new THREE.PointsMaterial({ color: 0xbfd6f0, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0 });
  {
    const n = 900, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(60 + Math.random() * 30); pos.set([v.x, v.y, v.z], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    globe.add(new THREE.Points(geo, starMat));
  }

  /* ---------- beacons ---------- */
  const ghost = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const beacons = [], hitTargets = [];
  for (const p of PLACES) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false });
    const grp = new THREE.Group(), k = p.home ? 1.35 : (p.minor ? .7 : 1), h = .06 * k;
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.009 * k, 24).rotateX(-Math.PI / 2), mat); dot.position.y = .0016;
    const pulse = new THREE.Mesh(new THREE.RingGeometry(.016 * k, .021 * k, 40).rotateX(-Math.PI / 2), pulseMat); pulse.position.y = .0014;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.0016, .0016, h, 6), mat); stem.position.y = h / 2;
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(.011 * k), mat); head.position.y = h + .008;
    const hit = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), ghost); hit.position.y = h; hit.userData.id = p.id;
    grp.add(dot, pulse, stem, head, hit);
    grp.position.copy(llToVec(p.lat, p.lon));
    grp.quaternion.setFromUnitVectors(AY, grp.position.clone().normalize());
    globe.add(grp); hitTargets.push(hit);

    const label = document.createElement('button');
    label.className = `pin-label${p.home ? ' home' : ''}${p.minor ? ' minor' : ''}${p.site ? ' site' : ''}`;
    label.textContent = p.site ? p.paper : short(p); label.dataset.go = p.id;
    if (p.site) { const more = document.createElement('span'); more.textContent = p.name.slice(p.paper.length); label.append(more); label.title = p.name; }
    if (p.district) label.style.setProperty('--c', '#' + DISTRICTS[p.district].color.toString(16).padStart(6, '0'));
    labelsEl.append(label);
    beacons.push({ p, grp, head, pulse, mat, pulseMat, label, vec: llToVec(p.lat, p.lon), phase: Math.random() });
  }

  /* ---------- the island's districts: an outline and a name for each ---------- */
  const districts = Object.values(DISTRICTS).map(d => {
    const label = document.createElement('div'); label.className = 'district-label off'; label.style.setProperty('--c', '#' + d.color.toString(16).padStart(6, '0'));
    label.innerHTML = `<b>${d.name}</b><span>${d.about}</span>`; labelsEl.append(label);
    const [lat, lon] = isleLL(d.nx, d.ny);
    return { d, label, vec: llToVec(lat, lon, 1.0008) };
  });

  /* ---------- routes from home ---------- */
  const routes = [];
  const a0 = llToVec(HOME.lat, HOME.lon);
  for (const p of PLACES) {
    if (p.home || p.site) continue;
    const a1 = p.from ? llToVec(byId[p.from].lat, byId[p.from].lon) : a0;      // side trips branch off their conference city
    const b = llToVec(p.lat, p.lon), ang = a1.angleTo(b);
    const lift = .012 + .3 * Math.pow(ang / Math.PI, 1.15);
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const v = new THREE.Vector3().copy(a1).multiplyScalar(Math.sin((1 - t) * ang)).addScaledVector(b, Math.sin(t * ang)).normalize();
      pts.push(v.multiplyScalar(1.004 + lift * Math.sin(Math.PI * t)));
    }
    const radius = p.minor ? .0016 : .003;
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uGrow: { value: 0 }, uTime: { value: 0 }, uReveal: { value: 0 }, uAlpha: { value: .9 }, uColor: col(0), uDash: { value: Math.max(5, ang * (p.remote ? 70 : 40)) }, uGap: { value: p.remote ? .4 : .6 } },
      vertexShader: 'varying vec2 vUv; uniform float uGrow; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * uGrow, 1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime, uReveal, uAlpha, uDash, uGap; uniform vec3 uColor;
        void main(){ if (vUv.x > uReveal) discard; if (fract(vUv.x * uDash - uTime) > uGap) discard;
        gl_FragColor = vec4(uColor, uAlpha);
        #include <colorspace_fragment>
        }`,
    });
    globe.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, radius, 6, false), mat));
    routes.push({ id: p.id, remote: p.remote, travel: p.travel, mat, radius, target: .9 });
  }
  function highlight(id) {
    for (const r of routes) r.target = id ? (r.id === id ? 1 : (id === 'dhaka' ? .8 : .22)) : .85;
  }

  /* ---------- drone and its shadow ---------- */
  const drone = buildDrone();
  scene.add(drone.group);
  const shadowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, '#fff'); gr.addColorStop(.35, '#bbb'); gr.addColorStop(1, '#000');
    x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: shadowTex, transparent: true, opacity: .3, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), shadowMat);
  shadow.position.set(0, 0, 1.0012); scene.add(shadow);

  /* ---------- theme ---------- */
  let T = THEMES.light;
  const hexCss = h => '#' + h.toString(16).padStart(6, '0');
  function paintBeacon(b) {
    const c = game.on && game.visited.has(b.p.id) ? T.visited : (b.p.remote ? T.remote : b.p.travel ? T.travel : T.accent);
    b.mat.color.setHex(c); b.pulseMat.color.setHex(c);
  }
  function setTheme(name) {
    T = THEMES[name] || THEMES.light;
    for (const m of surfaces) {
      const u = m.uniforms;
      u.uOcean.value.setHex(T.ocean); u.uLand.value.setHex(T.land); u.uIsle.value.setHex(T.isle); u.uShore.value.setHex(T.shore);
      u.uGrid.value.setHex(T.grid); u.uRim.value.setHex(T.rim); u.uGridA.value = T.gridA;
    }
    coastMat.color.setHex(T.coast); borderMat.color.setHex(T.border);
    haloMat.uniforms.uColor.value.setHex(T.halo); haloMat.uniforms.uA.value = T.haloA;
    starMat.opacity = T.stars;
    for (const r of routes) r.mat.uniforms.uColor.value.setHex(r.remote ? T.remote : r.travel ? T.travel : T.accent);
    drone.mats.body.color.setHex(T.body); drone.mats.trim.color.setHex(T.trim);
    drone.mats.prop.color.setHex(T.prop); drone.mats.blade.color.setHex(T.prop);
    shadowMat.opacity = T.shadow;
    beacons.forEach(paintBeacon);
    miniBase.world = miniBase.region = miniBase.island = null;
  }

  /* ---------- state ---------- */
  // Q turns the globe so that the point under the drone sits on +Z; the drone's nose is +Y.
  const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(4), -rad(52 + 90), 0));
  const view = { zoom: .55 };
  const game = { on: false, blend: 0, v: 0, yaw: 0, alt: .05, lift: 1, mode: 'air', zone: 1, hub: 0, rpm: 0, target: null,
                 visited: new Set(), time: 0, started: false, finished: false, hits: 0, close: 0, score: 0, storm: 0, samples: 0, studies: 0, rejected: 0 };
  const mouse = { down: false, boost: false, x: 0, y: 0 };
  const hubs = [llToVec(HOME.lat, HOME.lon), llToVec(ISLE.lat, ISLE.lon)];   // areas where flight closes in
  const TOTAL = PLACES.filter(p => !p.site).length;
  const counted = () => [...game.visited].filter(id => !byId[id].site).length;
  let flight = null, shiftX = 0, shiftY = 0, dOverview = 4.2, W = 1, H = 1, stageLeft = 0, stageTop = 0;
  let speedVis = 0, yawVis = 0;

  function flyTo(lat, lon, zoom, dur = 2300) {
    if (game.on) return;
    const P = llToVec(lat, lon).applyQuaternion(Q);
    const theta = Math.acos(clamp(P.z, -1, 1));
    const yaw = theta < .004 ? 0 : Math.atan2(P.x, P.y);
    const end = Q.clone().premultiply(qAbout(AZ, yaw)).premultiply(qAbout(AX, theta));
    const north = new THREE.Vector3(0, 1, 0).applyQuaternion(end);
    const settle = Math.hypot(north.x, north.y) < .02 ? 0 : Math.atan2(north.x, north.y);   // turn that puts north up on arrival
    flight = { t0: performance.now(), dur: dur * clamp(.5 + theta * .55, .55, 1.7), Q0: Q.clone(), yaw, theta, settle, z0: view.zoom, z1: zoom,
               dip: Math.min(1.1, theta * .8), e: 0, ey: 0, es: 0 };
    if (reduceMotion) flight.dur = 1;
  }
  function zoomTo(z) { flight = { t0: performance.now(), dur: 600, Q0: Q.clone(), yaw: 0, theta: 0, settle: 0, z0: view.zoom, z1: clamp(z, .8, 9), dip: 0, e: 0, ey: 0, es: 0 }; }

  function layout() {
    const r = stage.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height)); stageLeft = r.left; stageTop = r.top;
    const pr = renderer.getPixelRatio();
    if (canvas.width !== Math.round(W * pr) || canvas.height !== Math.round(H * pr)) renderer.setSize(W, H, false);
    let x0 = 0, x1 = W, y0 = 56, y1 = H;                      // space left free by the cards
    if (!game.on) {
      const c = introCard.getBoundingClientRect(), v = tourEl.getBoundingClientRect(), pn = panel.getBoundingClientRect();
      const cardShown = !document.body.classList.contains('touring');
      if (isNarrow()) {
        if (cardShown) y0 = c.bottom - r.top + 6;
        y1 = (panel.classList.contains('open') ? Math.max(pn.top, r.top + H * .38) : v.top) - r.top - 6;
      } else {
        if (cardShown) x0 = c.right - r.left;
        y1 = v.top - r.top;
        if (panel.classList.contains('open')) x1 = W - (pn.width + 22);
      }
    }
    const fw = Math.max(120, x1 - x0), fh = Math.max(120, y1 - y0);
    const tx = game.on ? 0 : (x0 + x1) / 2 - W / 2, ty = game.on ? 0 : (y0 + y1) / 2 - H / 2;
    shiftX = lerp(shiftX, tx, .08); shiftY = lerp(shiftY, ty, .08);
    const d = H / (2 * Math.tan(rad(FOV / 2)) * Math.min(fw, fh) * (isNarrow() ? .46 : .42));
    dOverview = lerp(dOverview, clamp(d, 2.6, 14), .08);
  }

  function isFacing(worldPos) {
    const toCam = camera.position.clone().sub(worldPos).normalize();
    return worldPos.clone().normalize().dot(toCam) > .1;
  }

  /* ---------- sound: a synthesised rotor hum that follows the motors ---------- */
  const sound = (() => {
    let ctx = null, master, oscs = [], sub, filt, hiss, enabled = true;
    try { enabled = localStorage.getItem('sound') !== 'off'; } catch { /* private mode */ }
    function init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (ctx || !enabled || !AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 500; filt.Q.value = 1.1; filt.connect(master);
      for (const [detune, level] of [[1, .42], [1.012, .3], [.986, .3]]) {   // rotors never spin at quite the same speed
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; g.gain.value = level;
        o.connect(g).connect(filt); o.start(); oscs.push([o, detune]);
      }
      sub = ctx.createOscillator(); sub.type = 'triangle'; const sg = ctx.createGain(); sg.gain.value = .5; sub.connect(sg).connect(master); sub.start();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = .5;
      hiss = ctx.createGain(); hiss.gain.value = 0; src.connect(bp).connect(hiss).connect(master); src.start();
    }
    return {
      get enabled() { return enabled; },
      start() { init(); ctx?.resume(); },
      stop() { if (!ctx) return; master.gain.setTargetAtTime(0, ctx.currentTime, .08); setTimeout(() => { if (!game.on) ctx.suspend(); }, 500); },
      // power: 0 = motors stopped, about .5 = hover, 1 = full boost. air: 0..1 airspeed, for wind noise.
      set(power, air) {
        if (!ctx) return;
        const t = ctx.currentTime, f = 58 + power * 132, tc = .022;
        for (const [o, detune] of oscs) o.frequency.setTargetAtTime(f * detune, t, tc);
        sub.frequency.setTargetAtTime(f / 2, t, tc);
        filt.frequency.setTargetAtTime(260 + power * power * 2600, t, tc);
        hiss.gain.setTargetAtTime(.06 * power + .3 * air * air, t, .05);
        master.gain.setTargetAtTime(enabled && power > .02 ? .03 + .11 * Math.pow(power, 1.6) : 0, t, tc);
      },
      chime(freqs, type = 'sine') {
        if (!ctx || !enabled) return;
        freqs.forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .09;
          o.type = type; o.frequency.value = f;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .4);
          o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .45);
        });
      },
      toggle() {
        enabled = !enabled;
        try { localStorage.setItem('sound', enabled ? 'on' : 'off'); } catch { /* private mode */ }
        if (enabled) { init(); ctx?.resume(); }
        return enabled;
      },
    };
  })();

  /* ---------- pointer: drag slides the globe; in flight, hold to steer toward the cursor ---------- */
  let drag = null;
  const readMouse = e => { mouse.down = !!(e.buttons & 1); mouse.boost = !!(e.buttons & 2); mouse.x = e.clientX; mouse.y = e.clientY; };
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    if (game.on) { readMouse(e); return; }
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
  });
  canvas.addEventListener('pointermove', e => {
    if (game.on) { if (mouse.down || mouse.boost || e.buttons) readMouse(e); return; }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved < 4) return;
    canvas.classList.add('dragging'); flight = null; stopPlay();
    const s = .0021 * (dOverview - 1) / view.zoom;
    Q.premultiply(qAbout(AY, dx * s)).premultiply(qAbout(AX, dy * s)).normalize();
    speedVis = Math.min(.8, Math.hypot(dx, dy) * .05);
  });
  canvas.addEventListener('pointerup', e => {
    if (game.on) { readMouse(e); return; }
    if (!drag) return;
    const wasClick = drag.moved < 6; drag = null; canvas.classList.remove('dragging');
    if (!wasClick) return;
    const r = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, camera);
    const hit = rc.intersectObjects(hitTargets, false)[0];
    if (hit && isFacing(hit.object.getWorldPosition(new THREE.Vector3()))) {
      stopPlay(); selectPlace(hit.object.userData.id); showPlace(byId[hit.object.userData.id]);
    }
  });
  canvas.addEventListener('pointercancel', () => { drag = null; mouse.down = mouse.boost = false; canvas.classList.remove('dragging'); });
  canvas.addEventListener('contextmenu', e => { if (game.on) e.preventDefault(); });
  canvas.addEventListener('wheel', e => {
    if (!game.on) return;
    e.preventDefault();
    game.alt = clamp(game.alt - e.deltaY * .00012, .022, .2);
  }, { passive: false });

  $('#zoom-in').addEventListener('click', () => { stopPlay(); zoomTo(view.zoom * 1.5); });
  $('#zoom-out').addEventListener('click', () => { stopPlay(); zoomTo(view.zoom / 1.5); });
  $('#zoom-reset').addEventListener('click', () => {
    stopPlay(); closePanel(); markActive(null); highlight(null);
    flyTo(HOME.lat, HOME.lon, 1, 1600);
  });

  /* ---------- free flight ---------- */
  const keys = new Set(), stick = { x: 0, y: 0 };
  let boostHeld = false, toastTimer = 0, toastPlace = null;
  const CONTROL = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyL', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
  const hudCount = $('#hud-count'), hudTime = $('#hud-time'), hudNext = $('#hud-next'), hudArrow = $('#hud-arrow');
  const hudLand = $('#hud-land'), hudSound = $('#hud-sound');
  const toast = $('#toast'), toastName = $('#toast-name'), toastText = $('#toast-text'), toastMore = $('#toast-more'), done = $('#done');
  const fmtTime = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const POINTS = { place: 100, site: 50, shave: 250, storm: 150, hit: -100, item: 50, step: 100, study: 500, extra: 25, reject: -150 };
  const CRUISE = .2, BOOST = .52, CAPTURE = rad(.85), LAND = rad(2.4);

  function showToast(name, text, place, ms = 4200) {
    toastName.textContent = name; toastText.textContent = text; toastPlace = place; toastMore.hidden = !place;
    toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), ms);
  }
  function setMode(m) {
    game.mode = m;
    hudLand.textContent = m === 'landed' ? 'Take off' : (m === 'takeoff' ? 'Taking off' : (m === 'landing' ? 'Landing' : 'Land'));
    hudLand.disabled = m === 'landing' || m === 'takeoff';
  }
  function resetGame() {
    game.visited.clear(); game.time = 0; game.started = false; game.finished = false; game.v = 0; game.yaw = 0; game.alt = .05; game.lift = 1; game.hits = game.close = 0; game.score = 0; addScore(0); traffic.clear(); weather.start(); samples.start();
    setMode('air'); done.hidden = true; toast.classList.remove('show'); closePanel(); markActive(null);
    hudCount.textContent = `0 / ${TOTAL}`; hudTime.textContent = '0:00';
    for (const b of beacons) { b.label.classList.remove('visited'); paintBeacon(b); }
  }
  function enterGame() {
    stopPlay(); document.body.classList.remove('touring'); highlight(null); flight = null; keys.clear();
    game.on = true; game.snap = true; resetGame();
    document.body.classList.add('flying'); hud.hidden = false;
    scrollTo({ top: stage.offsetTop, behavior: 'auto' });
    sound.start(); hudSound.setAttribute('aria-pressed', sound.enabled); hudSound.classList.toggle('muted', !sound.enabled);
  }
  function exitGame() {
    game.on = false; keys.clear(); stick.x = stick.y = 0; mouse.down = mouse.boost = false;
    document.body.classList.remove('flying'); hud.hidden = true; closePanel(); markActive(null); sound.stop(); traffic.clear(); weather.stop(); samples.stop();
    for (const b of beacons) { b.label.classList.remove('visited'); paintBeacon(b); }
    view.zoom = 1.6;
    flyTo(HOME.lat, HOME.lon, 1, 1800);
  }
  const hudScore = $('#hud-score');
  function addScore(n) {
    game.score = Math.max(0, game.score + n); hudScore.textContent = game.score.toLocaleString('en');
    if (!n) return;
    hudScore.classList.remove('pop', 'drop'); void hudScore.offsetWidth; hudScore.classList.add(n > 0 ? 'pop' : 'drop');
  }
  function visit(b, quiet) {
    const pts = b.p.site ? POINTS.site : POINTS.place; addScore(pts);
    game.visited.add(b.p.id); b.label.classList.add('visited'); paintBeacon(b);
    hudCount.textContent = `${counted()} / ${TOTAL}`;
    sound.chime([660, 880, 1320]);
    if (!quiet) showToast(`${b.p.name} · +${pts}`, `${b.p.epithet}. Land here (L) to ${b.p.site ? 'open the paper' : 'read the full record'}.`, b.p);
    if (!game.finished && counted() === TOTAL) {
      game.finished = true; $('#done-title').textContent = `All ${TOTAL} places visited`;
      let record = game.hits ? `${game.hits} brush${game.hits > 1 ? 'es' : ''} with traffic` : (game.close ? `no collisions, ${game.close} close shave${game.close > 1 ? 's' : ''}` : 'a clean flight through the traffic');
      let best = 0; try { best = +localStorage.getItem('best-score') || 0; if (game.score > best) localStorage.setItem('best-score', game.score); } catch { /* private mode */ }
      if (game.studies) record += `, ${game.studies} ${game.studies > 1 ? 'studies' : 'study'} published`;
      if (game.rejected) record += `, ${game.rejected} rejection${game.rejected > 1 ? 's' : ''} from Reviewer 2`;
      $('#done-text').textContent = `Score ${game.score.toLocaleString('en')}${game.score > best ? (best ? ', a new best' : '') : ` (best ${best.toLocaleString('en')})`}. Flight time ${fmtTime(game.time)}, ${record}. Every place has a story in the profile below.`;
      done.hidden = false;
    }
  }
  function land() {
    if (game.mode !== 'air') return;
    const reach = LAND * Math.max(game.zone, game.hub ? .25 : .4);
    let best = null, bestAng = reach;
    for (const b of beacons) { const a = Math.acos(clamp(tmp.copy(b.vec).applyQuaternion(Q).z, -1, 1)); if (a < bestAng) { bestAng = a; best = b; } }
    game.target = best; setMode('landing');
  }
  function touchdown() {
    setMode('landed'); sound.chime([82], 'triangle');
    const b = game.target;
    if (b) {
      if (!game.visited.has(b.p.id)) visit(b, true);
      toast.classList.remove('show'); openPanel(b.p); markActive(b.p.id);
    } else showToast('Landed', 'No beacon here. Take off and land beside a beacon to read its record.', null);
  }
  function takeOff() { if (game.mode !== 'landed') return; closePanel(); markActive(null); setMode('takeoff'); }
  const landOrLift = () => (game.mode === 'landed' ? takeOff() : land());

  $('#start-fly').addEventListener('click', enterGame);
  $('#nav-fly').addEventListener('click', () => { topnav.classList.remove('open'); enterGame(); });
  $('#hud-exit').addEventListener('click', exitGame);
  $('#done-exit').addEventListener('click', exitGame);
  $('#done-again').addEventListener('click', resetGame);
  hudLand.addEventListener('click', landOrLift);
  hudSound.addEventListener('click', () => { const on = sound.toggle(); hudSound.setAttribute('aria-pressed', on); hudSound.classList.toggle('muted', !on); });
  toastMore.addEventListener('click', () => { if (toastPlace) { openPanel(toastPlace); markActive(toastPlace.id); toast.classList.remove('show'); } });
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { if (panel.classList.contains('open')) closePanel(); else if (game.on) exitGame(); return; }
    if (!game.on || !CONTROL.includes(e.code) || e.target.closest?.('input, textarea')) return;
    e.preventDefault();
    if (e.code === 'KeyL') { if (!e.repeat) landOrLift(); return; }
    keys.add(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => { keys.clear(); mouse.down = mouse.boost = false; });
  {
    const el = $('#stick'), knob = $('#stick-knob');
    const move = e => {
      const r = el.getBoundingClientRect(), R = r.width / 2;
      let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
      const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
      stick.x = x; stick.y = y; knob.style.transform = `translate(${x * R * .6}px, ${y * R * .6}px)`;
    };
    const end = () => { stick.x = stick.y = 0; knob.style.transform = ''; };
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener('pointermove', e => { if (el.hasPointerCapture(e.pointerId)) move(e); });
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    const boost = $('#boost');
    boost.addEventListener('pointerdown', e => { boost.setPointerCapture(e.pointerId); boostHeld = true; boost.classList.add('on'); });
    const off = () => { boostHeld = false; boost.classList.remove('on'); };
    boost.addEventListener('pointerup', off); boost.addEventListener('pointercancel', off);
  }


  /* ---------- traffic: aeroplanes cross the drone's path and have to be given way ---------- */
  const traffic = (() => {
    const list = [], spare = [], CALL = ['ECG', 'EEG', 'EMG', 'CT', 'MRI', 'OCT'], alertEl = $('#traffic');
    const u = new THREE.Vector3(), f = new THREE.Vector3(), r = new THREE.Vector3(), n = new THREE.Vector3(), m4 = new THREE.Matrix4(), inv = new THREE.Quaternion();
    const trailMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false });
    const trailGeo = new THREE.BoxGeometry(.028, 1, .008).translate(0, -.5, 0);
    const altiFill = $('#alti-fill'), altiVal = $('#alti-val'), altiMarks = [...document.querySelectorAll('#alti-bar u')];
    const LEVELS = [.07, .1, .13, .16, .19];                  // flight levels, all well clear of the ground
    const LIVERY = [0x1f9d8f, 0x2f6fd0, 0xe0a100, 0xb0338a, 0xd9363e, 0x6a4fd8];
    let wait = 6, safe = 0, built = Math.floor(Math.random() * 6);
    function build() {                                          // nose along +Y, like the drone
      const g = new THREE.Group(), add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); };
      const paint = hex => new THREE.MeshStandardMaterial({ color: hex, roughness: .45, metalness: .15 });
      const b = paint(LIVERY[built++ % LIVERY.length]), w = paint(0x2c3a4a), t = paint(0xf6f8fa);   // each aeroplane in its own colours
      add(new THREE.CylinderGeometry(.09, .09, 1.1, 12), b, 0, 0, 0);
      add(new THREE.ConeGeometry(.09, .22, 12), t, 0, .66, 0);
      add(new THREE.BoxGeometry(1.35, .26, .03), w, 0, .05, 0);
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(.14, .26, .034), b, s * .61, .05, 0);       // wing tips
      add(new THREE.BoxGeometry(.5, .16, .03), w, 0, -.48, 0);
      add(new THREE.BoxGeometry(.03, .22, .24), b, 0, -.46, .13);
      add(new THREE.BoxGeometry(.034, .1, .08), t, 0, -.44, .2);
      for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.045, .045, .2, 8), t, s * .36, .12, -.05);
      const trail = new THREE.Mesh(trailGeo, trailMat); trail.position.y = -.6; trail.scale.y = 2.4; g.add(trail);
      return g;
    }
    function spawn(z, zs) {
      inv.copy(Q).invert(); u.copy(AZ).applyQuaternion(inv); f.copy(AY).applyQuaternion(inv); r.copy(AX).applyQuaternion(inv);
      const D = .5 * z, th = (Math.random() - .5) * 3.4, speed = (.13 + Math.random() * .12) * zs;
      const p = u.clone().multiplyScalar(Math.cos(D)).addScaledVector(f, Math.cos(th) * Math.sin(D)).addScaledVector(r, Math.sin(th) * Math.sin(D)).normalize();
      const lead = clamp(game.v * D / speed * .6, -D * .3, D * .7);       // aim near where the drone is heading, not always straight at it
      const aim = u.clone().addScaledVector(f, lead + (Math.random() - .5) * .3 * D).addScaledVector(r, (Math.random() - .5) * .3 * D);
      const d = aim.addScaledVector(p, -p.dot(aim)).normalize();
      const mesh = spare.pop() || build(); globe.add(mesh);
      list.push({ p, d, speed, mesh, alt: LEVELS[Math.floor(Math.random() * LEVELS.length)], age: 0, min: 9, last: 9, hit: false, told: false,
        call: `${CALL[Math.floor(Math.random() * CALL.length)]} ${10 + Math.floor(Math.random() * 890)}` });
    }
    function crash(a, zs) {
      a.hit = true; safe = 2.5; game.hits++;
      game.v = -Math.abs(game.v) * .6 - .05 * zs;               // knocked back
      stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
      setTimeout(() => stage.classList.remove('shake'), 700);
      try { navigator.vibrate?.(160); } catch { /* not allowed */ }
      sound.chime([150, 95, 60], 'sawtooth');
      addScore(POINTS.hit);
      showToast('Watch out, Captain!', `You clipped flight ${a.call}: ${POINTS.hit} points. Turn away or change altitude to give way.`, null, 3400);
    }
    function drop(i) { const [a] = list.splice(i, 1); globe.remove(a.mesh); spare.push(a.mesh); }
    return {
      list,
      clear() { while (list.length) drop(0); wait = 6; safe = 0; alertEl.classList.remove('show'); },
      step(dt, z, zs) {
        safe = Math.max(0, safe - dt);
        if (game.mode === 'air' && game.started && !panel.classList.contains('open')) { wait -= dt; if (wait <= 0 && list.length < 3) { spawn(z, zs); wait = 3 + Math.random() * 5; } }
        inv.copy(Q).invert(); u.copy(AZ).applyQuaternion(inv);
        trailMat.color.copy(drone.mats.body.color);
        const rc = .042 * z; let near = false;
        for (let i = list.length - 1; i >= 0; i--) {
          const a = list[i]; a.age += dt;
          n.crossVectors(a.p, a.d).normalize(); a.p.applyAxisAngle(n, a.speed * dt).normalize(); a.d.applyAxisAngle(n, a.speed * dt).normalize();
          m4.makeBasis(r.crossVectors(a.d, a.p), a.d, a.p); a.mesh.quaternion.setFromRotationMatrix(m4);
          a.mesh.position.copy(a.p).multiplyScalar(1 + a.alt * z); a.mesh.scale.setScalar(.045 * z);
          const ang = a.p.angleTo(u), level = Math.abs(a.alt - game.alt) < .035;
          if (game.mode === 'air' && level) {
            if (ang < rc * 4.5 && ang < a.last) near = true;
            if (!a.hit && safe === 0 && ang < rc) crash(a, zs);
            a.min = Math.min(a.min, ang);
          }
          if (!a.hit && !a.told && a.min < rc * 2 && ang > rc * 3) {   // it went by with little to spare
            a.told = true; game.close++; sound.chime([990, 1320, 1760]); addScore(POINTS.shave);
            showToast(`Close shave · +${POINTS.shave}`, `Flight ${a.call} went by with metres to spare.`, null, 2200);
          }
          a.last = ang;
          if ((ang > .8 * z && a.age > 4) || a.age > 60) drop(i);
        }
        alertEl.classList.toggle('show', near);
        const pct = v => `${((clamp(v, .022, .2) - .022) / .178 * 100).toFixed(1)}%`, mine = game.alt * game.lift;
        altiFill.style.height = pct(mine); altiVal.textContent = `${Math.round(mine * 2000 / 5) * 5} m`;
        altiMarks.forEach((m, i) => {
          const a = list[i]; m.hidden = !a; if (!a) return;
          m.style.bottom = pct(a.alt); m.classList.toggle('level', Math.abs(a.alt - game.alt) < .035);
        });
      },
    };
  })();

  /* ---------- weather: storm cells. Inside one, below the cloud tops, flying is slow and rough ---------- */
  const weather = (() => {
    const cells = [], TOP = .15, RADIUS = .085, noteEl = $('#storm'), band = $('#alti-cloud');
    const soft = (() => {                                       // one soft-edged puff, used for every cloud sprite
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 6, 64, 64, 62);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
    })();
    const mat = new THREE.SpriteMaterial({ map: soft, color: 0x7f97b3, transparent: true, opacity: .62, depthWrite: false });
    const core = new THREE.SpriteMaterial({ map: soft, color: 0x44597a, transparent: true, opacity: .5, depthWrite: false });
    const boltMat = new THREE.LineBasicMaterial({ color: 0xffe27a, transparent: true, opacity: .95 });
    const u = new THREE.Vector3(), inv = new THREE.Quaternion(), ax = new THREE.Vector3();
    const group = new THREE.Group(); group.visible = false; globe.add(group);
    const spots = PLACES.filter(p => !p.site).map(p => llToVec(p.lat, p.lon));
    let strike = 3, inside = false, spent = 0;
    function seed() {
      group.clear(); cells.length = 0;
      for (let i = 0; i < 4; i++) {
        let c, tries = 0;
        do {                                                    // near the routes, but never on top of a place or a hub
          const base = spots[Math.floor(Math.random() * spots.length)];
          ax.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).cross(base).normalize();
          c = base.clone().applyAxisAngle(ax, .14 + Math.random() * .3);
        } while (++tries < 40 && (hubs.some(h => h.angleTo(c) < .3) || spots.some(p => p.angleTo(c) < RADIUS * 1.3) || cells.some(o => o.c.angleTo(c) < RADIUS * 2.2)));
        const g = new THREE.Group();
        for (let k = 0; k < 6; k++) {
          const m = new THREE.Sprite(k ? mat : core), a = k * 1.05 + Math.random() * .5, d = k ? RADIUS * (.3 + Math.random() * .3) : 0, s = RADIUS * (k ? .75 + Math.random() * .4 : 1.15);
          m.position.set(Math.cos(a) * d, Math.sin(a) * d, 1.085 + (k ? Math.random() * .02 : -.008)); m.scale.set(s, s * .6, 1); g.add(m);
        }
        const pts = []; for (let k = 0; k <= 6; k++) pts.push(new THREE.Vector3(k && k < 6 ? (Math.random() - .5) * .014 : 0, k && k < 6 ? (Math.random() - .5) * .014 : 0, 1.08 - k * .0132));
        const bolt = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), boltMat); bolt.visible = false; g.add(bolt);
        g.quaternion.setFromUnitVectors(AZ, c); group.add(g);
        cells.push({ c, g, bolt, next: 1 + Math.random() * 4, drift: new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize() });
      }
    }
    return {
      cells, RADIUS,
      start() { seed(); group.visible = true; inside = false; spent = 0; game.storm = 0; },
      stop() { group.visible = false; game.storm = 0; stage.classList.remove('storm', 'bolt'); noteEl.classList.remove('show'); band.hidden = true; },
      step(dt) {
        inv.copy(Q).invert(); u.copy(AZ).applyQuaternion(inv);
        let k = 0;
        const night = root.dataset.theme === 'dark'; mat.color.setHex(night ? 0x9db1c9 : 0x7f97b3); core.color.setHex(night ? 0x6f86a6 : 0x44597a);
        for (const cell of cells) {
          cell.c.applyAxisAngle(cell.drift, .004 * dt); cell.g.quaternion.setFromUnitVectors(AZ, cell.c); k = Math.max(k, 1 - cell.c.angleTo(u) / RADIUS);
          cell.next -= dt; cell.bolt.visible = cell.next < .16 && (cell.next > .1 || cell.next < .05);      // a double flicker
          if (cell.next < 0) cell.next = 1.5 + Math.random() * 4;
        }
        const under = k > 0, hit = under && game.alt * game.lift < TOP && game.mode !== 'landed';
        game.storm += ((hit ? clamp(k * 3, 0, 1) : 0) - game.storm) * (1 - Math.exp(-dt * 3));
        stage.classList.toggle('storm', game.storm > .15); noteEl.classList.toggle('show', hit); band.hidden = !under;
        if (hit) {
          spent += dt; strike -= dt;
          if (strike <= 0) {                                    // lightning
            strike = 2 + Math.random() * 4; sound.chime([70, 52, 40], 'sawtooth');
            stage.classList.remove('bolt'); void stage.offsetWidth; stage.classList.add('bolt');
          }
        } else if (inside) {
          if (spent > 2.5 && !under) { addScore(POINTS.storm); sound.chime([523, 784]); showToast(`Through the storm · +${POINTS.storm}`, 'Rough air behind you. Next time, climb above 300 m to fly over it.', null, 2600); }
          spent = 0;
        }
        inside = hit;
      },
    };
  })();


  /* ---------- research plan: each study is a run of steps, and each step is something to collect over the sea ---------- */
  const samples = (() => {
    const list = [], group = new THREE.Group(), u = new THREE.Vector3(), inv = new THREE.Quaternion(), ax = new THREE.Vector3(), v = new THREE.Vector3(), mark = $('#alti-pick');
    const card = $('#mission'), elTitle = $('#mission-title'), elDots = $('#mission-dots'), elStep = $('#mission-step'), elNeed = $('#mission-need'), elArrow = $('#mission-arrow'), elDist = $('#mission-dist');
    group.visible = false; globe.add(group);
    const paint = (hex, glow = .3) => new THREE.MeshStandardMaterial({ color: hex, roughness: .4, metalness: .1, emissive: hex, emissiveIntensity: glow });
    const red = paint(0xd9363e), dark = paint(0xa3222a), white = paint(0xf4f6f8, .08), teal = paint(0x1f9d8f), blue = paint(0x2f6fd0), amber = paint(0xe0a100),
      pink = paint(0xe58aa5), grey = paint(0xaab4c0, .12), slate = paint(0x33404f, .1), green = paint(0x2f9e55);
    const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
    const grp = (...parts) => { const g = new THREE.Group(); g.add(...parts); return g; };
    const heartGeo = (() => {
      const s = new THREE.Shape(); s.moveTo(0, .25);
      s.bezierCurveTo(0, .25, -.05, 0, -.25, 0); s.bezierCurveTo(-.55, 0, -.55, .35, -.55, .35); s.bezierCurveTo(-.55, .55, -.35, .77, 0, .95);
      s.bezierCurveTo(.35, .77, .55, .55, .55, .35); s.bezierCurveTo(.55, .35, .55, 0, .25, 0); s.bezierCurveTo(.1, 0, 0, .25, 0, .25);
      return new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }).translate(0, -.48, -.1).rotateZ(Math.PI);
    })();
    const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z); m.scale.set(sx, sy, sz); return m; };
    const KINDS = {                                             // each model is built standing along +Y
      brain: { name: 'EEG recording', make() {                 // a small monitor showing a brain-wave trace, the same on both faces
          const ys = [0, .02, -.03, .05, -.02, .16, -.2, .1, -.04, .03, -.02, .06, -.05, 0], pts = ys.map((y, i) => new THREE.Vector3(-.29 + i * .58 / (ys.length - 1), y, 0));
          const wave = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .022, 6);
          return grp(mesh(new THREE.BoxGeometry(.78, .56, .06), white), mesh(new THREE.BoxGeometry(.68, .46, .08), slate), mesh(wave, pink, 0, 0, .05), mesh(wave, pink, 0, 0, -.05),
            mesh(new THREE.CylinderGeometry(.03, .03, .14, 8), white, 0, -.35), mesh(new THREE.BoxGeometry(.3, .03, .16), white, 0, -.42));
        } },
      scan: { name: 'CT scan', make: () => grp(mesh(new THREE.TorusGeometry(.33, .13, 12, 28), grey), mesh(new THREE.BoxGeometry(.16, .05, .8), slate, 0, -.08, 0), ball(.09, blue, 0, .02, 0)) },
      heart: { name: 'ECG recording', make: () => grp(mesh(heartGeo, red)) },
      dna: { name: 'DNA sample', make() { const g = new THREE.Group(), b = new THREE.SphereGeometry(.075, 10, 8), rung = new THREE.BoxGeometry(.46, .028, .028);
          for (let i = 0; i < 10; i++) { const y = (i - 4.5) * .115, a = i * .62, r = mesh(rung, white, 0, y); r.rotation.y = -a;
            g.add(r, mesh(b, blue, Math.cos(a) * .25, y, Math.sin(a) * .25), mesh(b, amber, -Math.cos(a) * .25, y, -Math.sin(a) * .25)); }
          return g; } },
      cell: { name: 'Blood sample', make() { const g = grp(mesh(new THREE.TorusGeometry(.3, .17, 12, 24), red), mesh(new THREE.CylinderGeometry(.3, .3, .14, 20).rotateX(Math.PI / 2), dark)); g.rotation.y = .6; return g; } },
      filter: { name: 'Filter', make: () => grp(mesh(new THREE.ConeGeometry(.36, .44, 20, 1, true).rotateX(Math.PI), teal, 0, .12), mesh(new THREE.CylinderGeometry(.06, .06, .3, 10), teal, 0, -.24), mesh(new THREE.TorusGeometry(.36, .035, 8, 24).rotateX(Math.PI / 2), white, 0, .34)) },
      label: { name: 'Label', make() { const g = grp(mesh(new THREE.BoxGeometry(.6, .34, .07), amber), mesh(new THREE.BoxGeometry(.3, .04, .08), white, .06, .05), mesh(new THREE.BoxGeometry(.3, .04, .08), white, .06, -.06), ball(.05, slate, -.2, 0, 0)); g.rotation.z = .35; return g; } },
      layer: { name: 'Network layer', make() { const g = new THREE.Group();
          for (const y of [-.3, 0, .3]) g.add(ball(.11, blue, -.22, y, 0)); for (const y of [-.15, .15]) g.add(ball(.11, amber, .22, y, 0));
          for (const y0 of [-.3, 0, .3]) for (const y1 of [-.15, .15]) { const link = mesh(new THREE.CylinderGeometry(.012, .012, Math.hypot(.44, y1 - y0), 5), white, 0, (y0 + y1) / 2); link.rotation.z = Math.PI / 2 + Math.atan2(y1 - y0, .44); g.add(link); }
          return g; } },
      target: { name: 'Test set', make: () => grp(mesh(new THREE.TorusGeometry(.34, .06, 10, 28), green), mesh(new THREE.TorusGeometry(.19, .05, 10, 24), white), ball(.08, green, 0, 0, 0)) },
      paper: { name: 'Manuscript', make() { const g = grp(mesh(new THREE.BoxGeometry(.46, .6, .04), white)); for (let i = 0; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(i ? .32 : .2, .035, .05), i ? slate : red, i ? 0 : -.06, .18 - i * .11)); g.rotation.z = -.2; return g; } },
    };
    const STUDIES = [
      { title: 'Sleep staging from EEG', kind: 'brain', steps: ['Record EEG from sleepers', 'Filter out the noise', 'Label the sleep stages', 'Test on people it has never seen'] },
      { title: 'Low-dose CT denoising', kind: 'scan', steps: ['Collect low-dose CT scans', 'Normalise the scans', 'Estimate the noise in each', 'Measure image quality on new scans'] },
      { title: 'Heart rhythm from ECG', kind: 'heart', steps: ['Record ECG from patients', 'Remove the baseline drift', 'Mark the arrhythmias', 'Test at a new hospital'] },
      { title: 'Genetic markers of disease', kind: 'dna', steps: ['Sequence DNA samples', 'Clean and align the reads', 'Match them with diagnoses', 'Replicate in a new cohort'] },
      { title: 'Counting blood cells', kind: 'cell', steps: ['Collect blood smears', 'Correct the staining', 'Outline every cell', 'Check against a lab count'] },
    ];
    // the plan every study follows: [what to do, what to collect, how many a sound study needs, how many are out there]
    const plan = st => [[st.steps[0], st.kind, 5, 8], [st.steps[1], 'filter', 2, 3], [st.steps[2], 'label', 2, 3], ['Train the deep-learning model', 'layer', 3, 4], [st.steps[3], 'target', 1, 1]];
    const PAPER = 5;                                            // the manuscript is always out there: collecting it submits the study as it stands
    // what Reviewer 2 says about each kind of shortcut: [warning when you move on early, verdict when you submit]
    const REVIEW = [
      n => [`You have collected only ${n} sample${n === 1 ? '' : 's'}. Reviewer 2 will reject your paper.`, `Reviewer 2: “n = ${n}? This is an anecdote, not a study.”`],
      n => [n ? 'The data is only half cleaned. Reviewer 2 has sharp eyes.' : 'Raw, unfiltered data? Reviewer 2 will love that.', 'Reviewer 2: “The signals are full of noise. Did anyone look at the data?”'],
      n => [n ? 'Half the data is unlabelled. Reviewer 2 will ask about it.' : 'No labels at all? Bold. Reviewer 2 will ask what the model learned from.', 'Reviewer 2: “Who labelled this, and were they awake?”'],
      n => [n ? 'The model is barely trained. Reviewer 2 can tell.' : 'No model? Reviewer 2 will wonder what the paper is about.', n ? 'Reviewer 2: “The model is underfitting. Please train it properly.”' : 'Reviewer 2: “There is no model in this paper.”'],
      () => ['No test? Reviewer 2 lives for this.', 'Reviewer 2: “Evaluated on the training set. Reject.”'],
    ];
    const toLL = c => { let lon = Math.atan2(c.z, -c.x) / Math.PI * 180 - 180; if (lon < -180) lon += 360; return [Math.asin(clamp(c.y, -1, 1)) / Math.PI * 180, lon]; };
    const onLand = (lat, lon) => {                              // even-odd test against the coastline rings
      let inside = false;
      for (const r of world.land) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
        if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    const atSea = c => { const [lat, lon] = toLL(c); return Math.abs(lat) < 66 && Math.abs(lon) < 176 && [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].every(([a, b]) => !onLand(lat + a, lon + b)); };
    let study = 0, stepNo = 0, steps = [], counts = [];
    function spawn(kind, n, stage) {                            // put n of them over open water within reach of the drone
      inv.copy(Q).invert(); u.copy(AZ).applyQuaternion(inv);
      for (let made = 0, tries = 0; made < n && tries < 5000; tries++) {
        ax.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).cross(u).normalize();
        const c = u.clone().applyAxisAngle(ax, .08 + Math.random() * (.26 + tries * .0005));
        if (!atSea(c) || hubs.some(h => h.angleTo(c) < .12) || list.some(o => o.c.angleTo(c) < .05)) continue;
        const g = new THREE.Group(), body = new THREE.Group(), model = KINDS[kind].make();
        model.rotation.x += Math.PI / 2; body.add(model); g.add(body); g.quaternion.setFromUnitVectors(AZ, c); group.add(g);
        list.push({ c, g, body, kind, stage, alt: .04 + Math.random() * .15, phase: Math.random() * 6 }); made++;
      }
    }
    const lay = k => { if (k < steps.length) spawn(steps[k][1], steps[k][3], k); };
    const clearStage = k => { for (let i = list.length - 1; i >= 0; i--) if (list[i].stage === k) { group.remove(list[i].g); list.splice(i, 1); } };
    function show() {
      const st = STUDIES[study % STUDIES.length];
      elTitle.textContent = `Study ${study + 1} · ${st.title}`;
      elDots.replaceChildren(...[...steps, 0].map((_, i) => { const d = document.createElement('i'); d.className = i < stepNo ? (counts[i] < steps[i][2] ? 'short' : 'done') : i === stepNo ? 'now' : ''; return d; }));
      if (stepNo === PAPER) { elStep.textContent = '6. Write it up and publish'; elNeed.textContent = 'Manuscript 0 / 1'; return; }
      const [text, kind, need] = steps[stepNo];
      elStep.textContent = `${stepNo + 1}. ${text}`;
      elNeed.textContent = `${KINDS[kind].name}${need > 1 ? 's' : ''} ${counts[stepNo]} / ${need}`;
    }
    function begin() {
      while (list.length) group.remove(list.pop().g);
      steps = plan(STUDIES[study % STUDIES.length]); counts = steps.map(() => 0); stepNo = 0;
      lay(0); lay(1); spawn('paper', 1, PAPER); show();
    }
    function moveOn() { clearStage(stepNo); stepNo++; lay(stepNo + 1); }
    function submit() {
      const title = STUDIES[study % STUDIES.length].title, flaw = steps.findIndex((st, i) => counts[i] < st[2]);
      if (flaw < 0) {
        const extra = (counts[0] - steps[0][2]) * POINTS.extra; addScore(POINTS.study + extra); game.studies++; study++;
        sound.chime([523, 659, 784, 1047, 1319]);
        showToast(`Accepted! · +${POINTS.study + extra}`, `Reviewer 2 could not find a single flaw in “${title}”${extra ? `, and liked the extra data (+${extra})` : ''}. Next study: ${STUDIES[study % STUDIES.length].title}.`, null, 5200);
      } else {
        addScore(POINTS.reject); game.rejected++; sound.chime([196, 147, 98], 'sawtooth');
        stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); setTimeout(() => stage.classList.remove('shake'), 700);
        showToast(`Rejected · ${POINTS.reject}`, `${REVIEW[flaw](counts[flaw])[1]} Revise and resubmit: the study starts again.`, null, 5600);
      }
      begin();
    }
    function collect(a) {
      if (a.stage === PAPER) return submit();
      const name = KINDS[a.kind].name; let note = null;
      if (a.stage > stepNo) {                                   // skipped ahead
        if (counts[stepNo] < steps[stepNo][2]) note = REVIEW[stepNo](counts[stepNo])[0]; else addScore(POINTS.step);
        moveOn();
      }
      counts[stepNo]++; game.samples++; addScore(POINTS.item);
      const [text, , need, out] = steps[stepNo], n = counts[stepNo];
      if (note) { sound.chime([330, 262], 'triangle'); showToast('Cutting corners?', note, null, 4600); }
      else if (n === need && n < out && stepNo === 0) { sound.chime([784, 1175, 1568]); showToast(`Enough samples · +${POINTS.item}`, `${n} will satisfy Reviewer 2. More data earns a bonus, or move on to the filters.`, null, 3600); }
      else if (n < need || (stepNo === 0 && n < out)) { sound.chime([784, 1175]); showToast(`${name} · +${POINTS.item}`, n < need ? `${n} of ${need} for this step.` : `${n} collected: a bigger dataset.`, null, 1600); }
      if ((stepNo > 0 && n >= need) || n >= out) {              // this step is finished: on to the next
        addScore(POINTS.step); moveOn();
        if (!note) { sound.chime([784, 1175, 1568]); showToast(`Step done · +${POINTS.step}`, `${text}: finished. Next: ${stepNo === PAPER ? 'submit the manuscript' : steps[stepNo][0].toLowerCase()}.`, null, 3200); }
      }
      show();
    }
    return {
      list, toLL,
      start() { study = 0; game.samples = 0; game.studies = 0; game.rejected = 0; group.visible = true; card.hidden = false; begin(); },
      stop() { group.visible = false; mark.hidden = true; card.hidden = true; },
      step(dt, z) {
        inv.copy(Q).invert(); u.copy(AZ).applyQuaternion(inv);
        const mine = game.alt * game.lift, now = performance.now() / 1000; let nearest = null, nearAng = 9, hit = null;
        for (const a of list) {
          const ang = a.c.angleTo(u);
          a.body.position.z = 1 + a.alt * z + Math.sin(now * 2 + a.phase) * .003 * z; a.body.scale.setScalar(.024 * z); a.body.rotation.z += dt * 1.3;
          if (a.stage === stepNo && ang < nearAng) { nearAng = ang; nearest = a; }
          if (game.mode === 'air' && ang < .034 * z && Math.abs(a.alt - mine) < .03) hit = a;
        }
        if (hit) { group.remove(hit.g); list.splice(list.indexOf(hit), 1); collect(hit); return; }
        mark.hidden = !nearest || nearAng > .35 * z;
        if (nearest) {
          mark.style.bottom = `${((clamp(nearest.alt, .022, .2) - .022) / .178 * 100).toFixed(1)}%`; mark.classList.toggle('level', Math.abs(nearest.alt - mine) < .03);
          v.copy(nearest.c).applyQuaternion(Q); elArrow.style.transform = `rotate(${Math.atan2(v.x, v.y)}rad)`;
          const km = nearAng * 6371; elDist.textContent = `${(km < 300 ? Math.round(km) : Math.round(km / 10) * 10).toLocaleString('en')} km · ${Math.round(nearest.alt * 400) * 5} m up`;
        }
      },
    };
  })();

  const tmp = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
  function stepGame(dt) {
    // near home everything shrinks, so the three Bangladesh places are comfortably apart
    let dHome = 9;
    hubs.forEach((hv, i) => { const a = Math.acos(clamp(tmp.copy(hv).applyQuaternion(Q).z, -1, 1)); if (a < dHome) { dHome = a; game.hub = i; } });
    const zt = lerp(game.hub ? .16 : .26, 1, clamp((dHome - rad(3.5)) / rad(7), 0, 1));   // the island's sites sit closer together than Bangladesh's
    if (game.snap) { game.zone = zt; game.snap = false; }
    game.zone += (zt - game.zone) * (1 - Math.exp(-dt * 1.8));
    const z = game.zone, zs = lerp(.36, 1, (z - .26) / .74);

    const has = (...c) => c.some(k => keys.has(k)) ? 1 : 0;
    let fwd = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') - stick.y;
    let turn = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft') + stick.x;
    let climb = has('KeyE') - has('KeyQ');
    let boost = keys.has('Space') || boostHeld;
    if (mouse.down || mouse.boost) {                            // steer toward the cursor
      turn += clamp((mouse.x - stageLeft - W / 2) / (W * .2), -1, 1);
      fwd += clamp((H * .6 - (mouse.y - stageTop)) / (H * .22), -.6, 1);
      boost = boost || mouse.boost;
    }
    fwd = clamp(fwd, -1, 1); turn = clamp(turn, -1, 1);
    if (game.mode === 'landed' && (fwd > .3 || climb > 0)) takeOff();
    if (game.mode !== 'air') { fwd = 0; turn = 0; climb = 0; boost = false; }
    if (!game.started && (fwd || turn)) game.started = true;
    if (game.started && !game.finished) { game.time += dt; hudTime.textContent = fmtTime(game.time); }

    const vT = (fwd > 0 ? fwd * (boost ? BOOST : CRUISE) : fwd * CRUISE * .5) * zs * (1 - .4 * game.storm);
    game.v += (vT - game.v) * (1 - Math.exp(-dt * (game.mode === 'air' ? 2.4 : 5)));
    game.yaw += (turn * 1.5 - game.yaw) * (1 - Math.exp(-dt * 6));
    game.alt = clamp(game.alt + climb * .07 * dt, .022, .2);
    Q.premultiply(qAbout(AZ, game.yaw * dt)).premultiply(qAbout(AX, game.v * dt)).normalize();
    if (game.storm > .01 && game.mode === 'air') {              // gusts: the nose swings and the drone is pushed sideways
      const tt = performance.now() / 1000;
      Q.premultiply(qAbout(AZ, (Math.sin(tt * 2.3) + .6 * Math.sin(tt * 5.1)) * .4 * game.storm * dt)).premultiply(qAbout(AY, Math.sin(tt * 1.3 + 1) * .05 * zs * game.storm * dt)).normalize();
    }
    speedVis = game.v / (BOOST * zs); yawVis = game.yaw;

    if (game.mode === 'landing') {
      if (game.target) {                                        // glide onto the beacon while descending
        tmp.copy(game.target.vec).applyQuaternion(Q);       // ...and stop just short of it, not on top of it
        const a = Math.acos(clamp(tmp.z, -1, 1)), stop = .02 * z, k = Math.min(1, dt * 3.5);
        if (a > stop) Q.premultiply(tmpQ.identity().slerp(new THREE.Quaternion().setFromUnitVectors(tmp, AZ), k * (a - stop) / a)).normalize();
        else Q.premultiply(qAbout(AX, -(stop - a) * k)).normalize();
      }
      game.lift = Math.max(0, game.lift - dt / 1.4);
      if (game.lift === 0) touchdown();
    } else if (game.mode === 'takeoff') {
      game.lift = Math.min(1, game.lift + dt / 1.1);
      if (game.lift === 1) setMode('air');
    }
    // motor power follows what the pilot is asking for right now, not only the speed already reached
    const push = clamp(Math.abs(vT - game.v) / (BOOST * zs), 0, 1);
    const rpmT = game.mode === 'landed' ? 0 : game.mode === 'landing' ? .3 + .15 * game.lift : game.mode === 'takeoff' ? .95
      : clamp(.5 + .42 * Math.abs(speedVis) + .3 * push + (climb > 0 ? .22 : climb < 0 ? -.12 : 0) + .07 * Math.abs(turn), .3, 1.15);
    game.rpm += (rpmT - game.rpm) * (1 - Math.exp(-dt * (rpmT < game.rpm ? 4.5 : 9)));
    sound.set(game.rpm, Math.abs(speedVis));

    let best = null, bestAng = 9;
    const capture = CAPTURE * Math.max(z, game.hub ? .3 : .45);
    for (const b of beacons) {
      tmp.copy(b.vec).applyQuaternion(Q);
      const ang = Math.acos(clamp(tmp.z, -1, 1));
      if (!game.visited.has(b.p.id)) {
        if (ang < capture && game.mode === 'air') { visit(b); continue; }
        if (!b.p.site && ang < bestAng) { bestAng = ang; best = { b, dir: Math.atan2(tmp.x, tmp.y) }; }
      }
    }
    if (best) {
      const km = bestAng * 6371;
      hudNext.textContent = `${short(best.b.p)} · ${(km < 300 ? Math.round(km) : Math.round(km / 10) * 10).toLocaleString('en')} km`;
      hudArrow.style.transform = `rotate(${best.dir}rad)`;
    } else { hudNext.textContent = 'All visited'; hudArrow.style.transform = ''; }
    traffic.step(dt, z, zs); weather.step(dt); samples.step(dt, z);
    drawMini();
  }

  /* ---------- minimap ---------- */
  const mini = $('#minimap'), miniLabel = $('#minimap-label'), mg = mini.getContext('2d');
  const MW = mini.width, MH = mini.height;
  const miniBase = { world: null, region: null, island: null };
  const MINI = { world: { box: [-180, -90, 180, 90], data: world, label: 'World' }, region: { box: [83.5, 19.25, 97.5, 26.25], data: region, label: 'Bangladesh' },
                 island: { box: [81.8, 7.75, 92.8, 13.25], data: region, label: 'Island of Research' } };
  function miniImage(kind) {
    if (miniBase[kind]) return miniBase[kind];
    const { box, data } = MINI[kind], c = document.createElement('canvas'); c.width = MW; c.height = MH;
    const g = c.getContext('2d');
    g.fillStyle = hexCss(T.ocean); g.fillRect(0, 0, MW, MH);
    g.beginPath();
    for (const r of data.land) {
      for (let i = 0; i < r.length; i += 2) {
        const x = (r[i] - box[0]) / (box[2] - box[0]) * MW, y = (box[3] - r[i + 1]) / (box[3] - box[1]) * MH;
        (i && Math.abs(r[i] - r[i - 2]) < 180) ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
    }
    g.fillStyle = hexCss(T.land); g.fill('evenodd'); g.strokeStyle = hexCss(T.coast); g.lineWidth = 1; g.stroke();
    if (kind !== 'world') {
      g.beginPath();
      for (const r of data.borders) for (let i = 0; i < r.length; i += 2) {
        const x = (r[i] - box[0]) / (box[2] - box[0]) * MW, y = (box[3] - r[i + 1]) / (box[3] - box[1]) * MH;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokeStyle = hexCss(T.coast); g.lineWidth = 1.2; g.stroke();
    }
    return (miniBase[kind] = c);
  }
  const inv = new THREE.Quaternion(), pos = new THREE.Vector3();
  function drawMini() {
    const kind = game.zone < .6 ? (game.hub ? 'island' : 'region') : 'world', { box, label } = MINI[kind];
    if (miniLabel.textContent !== label) miniLabel.textContent = label;
    const X = lon => (lon - box[0]) / (box[2] - box[0]) * MW, Y = lat => (box[3] - lat) / (box[3] - box[1]) * MH;
    mg.drawImage(miniImage(kind), 0, 0);
    for (const b of beacons) {
      const x = X(b.p.lon), y = Y(b.p.lat);
      if (x < 0 || x > MW || y < 0 || y > MH || (b.p.site && kind === 'world')) continue;
      mg.fillStyle = hexCss(game.visited.has(b.p.id) ? T.visited : (b.p.remote ? T.remote : b.p.travel ? T.travel : T.accent));
      mg.beginPath(); mg.arc(x, y, kind === 'world' ? 5 : 7, 0, Math.PI * 2); mg.fill();
    }
    if (kind === 'island') {                                     // rivers, lake and district names
      const { rivers, lake } = isleWaters();
      mg.strokeStyle = mg.fillStyle = hexCss(T.ocean); mg.lineWidth = 4; mg.lineCap = 'round';
      for (const r of rivers) { mg.beginPath(); for (let i = 0; i < r.length; i += 2) i ? mg.lineTo(X(r[i]), Y(r[i + 1])) : mg.moveTo(X(r[i]), Y(r[i + 1])); mg.stroke(); }
      mg.beginPath(); mg.ellipse(X(lake.lon), Y(lake.lat), X(lake.lon + lake.rx) - X(lake.lon), Y(lake.lat - lake.ry) - Y(lake.lat), 0, 0, Math.PI * 2); mg.fill();
      mg.font = '600 15px "IBM Plex Sans", sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle';
      for (const d of Object.values(DISTRICTS)) { const [lat, lon] = isleLL(d.nx, d.ny); mg.fillStyle = hexCss(d.color); mg.fillText(d.name, X(lon), Y(lat)); }
      mg.textBaseline = 'alphabetic';
    }
    mg.fillStyle = hexCss(T.travel);
    for (const a of samples.list) {                              // samples still to collect
      const [slat, slon] = samples.toLL(a.c), x = X(slon), y = Y(slat);
      if (x < 0 || x > MW || y < 0 || y > MH) continue;
      mg.beginPath(); mg.arc(x, y, kind === 'world' ? 2.6 : 5, 0, Math.PI * 2); mg.fill();
    }
    for (const cell of weather.cells) {                          // storm cells
      let clon = Math.atan2(cell.c.z, -cell.c.x) / Math.PI * 180 - 180; if (clon < -180) clon += 360;
      const x = X(clon), y = Y(Math.asin(clamp(cell.c.y, -1, 1)) / Math.PI * 180), rr = Math.max(5, weather.RADIUS * 180 / Math.PI / (box[2] - box[0]) * MW);
      if (x < -rr || x > MW + rr || y < -rr || y > MH + rr) continue;
      mg.fillStyle = 'rgba(95, 120, 155, .55)'; mg.beginPath(); mg.arc(x, y, rr, 0, Math.PI * 2); mg.fill();
    }
    for (const a of traffic.list) {                              // radar blips
      let alon = Math.atan2(a.p.z, -a.p.x) / Math.PI * 180 - 180; if (alon < -180) alon += 360;
      const x = X(alon), y = Y(Math.asin(clamp(a.p.y, -1, 1)) / Math.PI * 180);
      if (x < 0 || x > MW || y < 0 || y > MH) continue;
      mg.fillStyle = hexCss(T.body); mg.strokeStyle = hexCss(T.land); mg.lineWidth = 2;
      mg.beginPath(); mg.moveTo(x, y - 6); mg.lineTo(x + 6, y); mg.lineTo(x, y + 6); mg.lineTo(x - 6, y); mg.closePath(); mg.stroke(); mg.fill();
    }
    pos.copy(AZ).applyQuaternion(inv.copy(Q).invert());
    const lat = Math.asin(clamp(pos.y, -1, 1)) / Math.PI * 180;
    let lon = Math.atan2(pos.z, -pos.x) / Math.PI * 180 - 180; if (lon < -180) lon += 360;
    pos.copy(AY).applyQuaternion(Q);                            // where north points on screen
    const heading = -Math.atan2(pos.x, pos.y);
    mg.save(); mg.translate(clamp(X(lon), 8, MW - 8), clamp(Y(lat), 8, MH - 8)); mg.rotate(heading);
    mg.beginPath(); mg.moveTo(0, -13); mg.lineTo(9, 10); mg.lineTo(0, 5); mg.lineTo(-9, 10); mg.closePath();
    mg.fillStyle = hexCss(T.body); mg.strokeStyle = hexCss(T.land); mg.lineWidth = 2.5; mg.stroke(); mg.fill();
    mg.restore();
  }

  /* ---------- frame loop ---------- */
  let visible = true, t0 = performance.now(), prev = t0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: .02 }).observe(stage);

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { prev = now; return; }
    const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    const age = (now - t0) / 1000;
    layout();

    if (game.on) stepGame(dt);
    else if (flight) {
      const t = clamp((now - flight.t0) / flight.dur, 0, 1), e = ease(t), ey = ease(Math.min(1, t / .4));
      const es = ease(clamp((t - .55) / .45, 0, 1));
      Q.copy(flight.Q0).premultiply(qAbout(AZ, flight.yaw * ey)).premultiply(qAbout(AX, flight.theta * e)).premultiply(qAbout(AZ, flight.settle * es)).normalize();
      view.zoom = lerp(flight.z0, flight.z1, e) / (1 + flight.dip * Math.sin(Math.PI * e) * Math.min(1, flight.z0, flight.z1));
      speedVis = clamp(flight.theta * (e - flight.e) / dt * .9, 0, 1);
      yawVis = (flight.yaw * (ey - flight.ey) + flight.settle * (es - flight.es)) / dt;
      flight.e = e; flight.ey = ey; flight.es = es;
      if (t >= 1) flight = null;
    } else { speedVis *= .9; yawVis *= .85; }

    // camera: looks down on the drone when exploring, chases it when flying
    game.blend += ((game.on ? 1 : 0) - game.blend) * (1 - Math.exp(-dt * 3.2));
    const g = game.blend, z = lerp(1, game.zone, g);
    const scaleG = .03 * z, groundG = scaleG * .27, altG = lerp(groundG, game.alt * z, game.lift);
    const hE = (dOverview - 1) / view.zoom, hG = (.1 + game.alt * 1.1) * z * lerp(.72, 1, game.lift);
    const h = Math.exp(lerp(Math.log(hE), Math.log(hG), g)), tilt = lerp(rad(20), rad(63), g);
    const dist = h / Math.cos(tilt);
    const alt = lerp(dist * .04, altG, g), scale = lerp(dist * .046, scaleG, g);
    const spin = g > .5 ? game.rpm : 1;
    const bob = Math.sin(age * 2.1) * scale * .035 * Math.min(1, spin * 2) * lerp(1, game.lift, g);
    drone.group.position.set(0, 0, 1 + alt + bob);
    drone.group.scale.setScalar(scale);
    const gust = game.on ? game.storm : 0;
    drone.group.rotation.set(-clamp(speedVis, -1, 1) * .42 + Math.sin(age * 17) * .1 * gust, clamp(yawVis * .22, -.5, .5) + Math.sin(age * 13 + 1) * .16 * gust, 0);
    for (const r of drone.rotors) r.rotation.z += dt * (g > .5 ? 4 + 46 * spin : 38) * r.userData.dir * (spin < .02 ? 0 : 1);
    shadow.scale.setScalar(scale * .95);

    camera.near = Math.max(.0006, h * .04); camera.updateProjectionMatrix();
    camera.position.set(0, -h * Math.tan(tilt), 1 + alt + h);
    camera.aspect = W / H;
    camera.setViewOffset(W, H, -shiftX, -shiftY, W, H);
    camera.lookAt(0, lerp(0, .09 * z, g), 1 + alt * (1 - g * .4));
    globe.quaternion.copy(Q);
    stage.classList.toggle('zoomed', view.zoom > 1.7 || game.on);
    const deep = game.on ? (game.zone < .6 && game.hub === 1) : view.zoom > 5;      // close enough to tell the paper sites apart
    stage.classList.toggle('deep', deep);

    const sPin = lerp(clamp(dist / 2.8, .05, 1.6), .5 * z, g);
    routes.forEach((r, i) => {
      const u = r.mat.uniforms;
      u.uTime.value = age * (r.remote ? .5 : .35);
      u.uReveal.value = reduceMotion ? 1 : clamp((age - 2.4 - i * .2) / 1.4, 0, 1);
      u.uAlpha.value = lerp(u.uAlpha.value, game.on ? .22 : r.target, .08);
      u.uGrow.value = r.radius * (Math.min(1, sPin * 1.15) * (1 - g * .6) - 1);
    });
    for (const b of beacons) {
      const k = (b.p.id === selected ? 1.3 : 1) * (b.p.site ? .6 : 1);
      b.grp.visible = !b.p.site || deep;
      b.grp.scale.set(sPin * k, sPin * k * lerp(1, 2.6, g), sPin * k);
      const ph = (age * .7 + b.phase) % 1;
      b.pulse.scale.setScalar(1 + ph * 1.8); b.pulseMat.opacity = .65 * (1 - ph);
    }

    renderer.render(scene, camera);

    for (const b of beacons) {
      b.head.getWorldPosition(tmp);
      const facing = isFacing(tmp);
      tmp.project(camera);
      const on = facing && tmp.z < 1 && Math.abs(tmp.x) < 1.2 && Math.abs(tmp.y) < 1.2;
      b.label.classList.toggle('off', !on);
      if (on) b.label.style.transform = `translate(${((tmp.x * .5 + .5) * W).toFixed(1)}px, ${((-tmp.y * .5 + .5) * H).toFixed(1)}px)`;
    }
    for (const k of districts) {
      tmp.copy(k.vec).applyQuaternion(Q);
      const facing = deep && isFacing(tmp);
      tmp.project(camera);
      const on = facing && tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
      k.label.classList.toggle('off', !on);
      if (on) k.label.style.transform = `translate(${((tmp.x * .5 + .5) * W).toFixed(1)}px, ${((-tmp.y * .5 + .5) * H).toFixed(1)}px) translate(-50%, -50%)`;
    }
  }

  setTheme(root.dataset.theme);
  highlight(null);
  globeApi = { flyTo, highlight, setTheme };

  const m = location.hash.match(/^#place-([a-z]+)$/);
  if (m && byId[m[1]]) { view.zoom = 1; selectPlace(m[1]); showPlace(byId[m[1]]); }
  else flyTo(HOME.lat, HOME.lon, 1, 2400);
  requestAnimationFrame(frame);
}

startGlobe().catch(err => {
  console.error(err);
  $('#nogl').hidden = false;
});
