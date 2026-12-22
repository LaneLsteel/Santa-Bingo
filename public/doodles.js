// Player pictures + what the Naughty Elf draws on them.
//  - On a photo: the face is found first (eyes, nose, mouth, chin), so the eye patch lands on an eye and the teeth in the mouth.
//    This happens on the main screen's own computer. Photos aren't sent anywhere, and nobody is identified: it only finds where a face's parts are.
//  - On a letter (no photo): he spells something silly that starts with that letter.
// Everything is drawn on a 100x100 square. K = where each piece was drawn for: a face with eyes at (38,45) and (62,45), and so on.
const INK = '#17120f';
const DOODLES = {
  horns: { name: 'devil horns', emoji: '😈', at: 'eyes', svg: `<path d="M35 25 C22 21 19 8 27 -3 C28 9 34 15 45 18 C41 19 37 22 35 25 Z" fill="#e8232c" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M65 25 C78 21 81 8 73 -3 C72 9 66 15 55 18 C59 19 63 22 65 25 Z" fill="#e8232c" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M28 8 C29 13 32 17 36 20" fill="none" stroke="#ff9b8a" stroke-width="2" stroke-linecap="round"/><path d="M72 8 C71 13 68 17 64 20" fill="none" stroke="#ff9b8a" stroke-width="2" stroke-linecap="round"/>` },
  teeth: { name: 'buck teeth', emoji: '🐰', at: 'mouth', svg: `<path d="M41 67 C44 66 47 66 49.6 67 L49.4 80 C49 83 42.6 83 42 80 Z" fill="#fffdf2" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M50.4 67 C53 66 56 66 59 67 L58 80 C57.4 83 51 83 50.6 80 Z" fill="#fffdf2" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M44 78 L47 78.6 M53 78.6 L56 78" fill="none" stroke="#d9cfae" stroke-width="1.3" stroke-linecap="round"/>` },
  mustache: { name: 'a curly mustache', emoji: '🥸', at: 'lip', svg: `<path d="M50 60 C45 54 37 56 32 61 C28 65 22 65 20 60 C19 57 22 55 24 57 C19 52 13 57 15 63 C18 72 34 73 43 67 C46 65 48 64 50 64 C52 64 54 65 57 67 C66 73 82 72 85 63 C87 57 81 52 76 57 C78 55 81 57 80 60 C78 65 72 65 68 61 C63 56 55 54 50 60 Z" fill="#2a1a12" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M42 60 C38 60 35 63 32 65" fill="none" stroke="#7a5a48" stroke-width="1.6" stroke-linecap="round"/><path d="M58 60 C62 60 65 63 68 65" fill="none" stroke="#7a5a48" stroke-width="1.6" stroke-linecap="round"/>` },
  unibrow: { name: 'a unibrow', emoji: '🤨', at: 'brow', svg: `<path d="M25 38 C31 30 41 31 50 36 C59 31 69 30 75 38" fill="none" stroke="#2a1a12" stroke-width="6.5" stroke-linecap="round"/><path d="M29 33 L27 28 M35 31 L34 26 M42 32 L42 27 M50 34 L50 28 M58 32 L58 27 M65 31 L66 26 M71 33 L73 28" fill="none" stroke="#2a1a12" stroke-width="2.4" stroke-linecap="round"/>` },
  glasses: { name: 'nerdy glasses', emoji: '🤓', at: 'eyes', svg: `<path d="M27.5 37 L48 37 C49 47 46 55 38 55 C30 55 26.5 47 27.5 37 Z" fill="#bfe8ff" fill-opacity=".28" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M52 37 L72.5 37 C73.5 47 70 55 62 55 C54 55 51 47 52 37 Z" fill="#bfe8ff" fill-opacity=".28" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M27.5 39 L15 35 M72.5 39 L85 35" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M46.5 35.5 L53.5 35.5 L53.5 43 L46.5 43 Z" fill="#fffdf2" stroke="${INK}" stroke-width="1.3"/><path d="M31 41 L35 47 M56 41 L60 47" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>` },
  nose: { name: 'a clown nose', emoji: '🤡', at: 'nose', svg: `<circle cx="50" cy="55" r="9.5" fill="#ff2430" stroke="#7d0009" stroke-width="2"/><path d="M44.5 53 C45 50 47 48.6 49 48.4" fill="none" stroke="#ffc2c2" stroke-width="2.6" stroke-linecap="round"/>` },
  goatee: { name: 'a goatee', emoji: '🐐', at: 'chin', svg: `<path d="M39 78 C43 82 57 82 61 78 C62 88 57 96 53 101 C52 97 51 98 50 104 C48 98 47 97 46 100 C42 95 38 88 39 78 Z" fill="#3b2412" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M45 85 L46 93 M50 86 L50 96 M55 85 L54 93" fill="none" stroke="#8a6040" stroke-width="1.5" stroke-linecap="round"/>` },
  patch: { name: 'a pirate eye patch', emoji: '🏴‍☠️', at: 'eyeR', svg: `<path d="M10 22 C28 26 44 32 54 40 M71 45 C79 48 86 50 94 55" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M50.5 38 C57 35 67 35 73.5 38 C75 47 70 56.5 62 56.5 C54 56.5 49 47 50.5 38 Z" fill="#1d1a22" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M58.5 45 C58.5 41.5 65.5 41.5 65.5 45 C65.5 47 64 47.6 63.8 49 L60.2 49 C60 47.6 58.5 47 58.5 45 Z" fill="#fffdf2" stroke="#fffdf2" stroke-width=".8"/><path d="M57.5 52.6 L66.5 50.4 M57.5 50.4 L66.5 52.6" fill="none" stroke="#fffdf2" stroke-width="1.4" stroke-linecap="round"/>` },
  zit: { name: 'a giant zit', emoji: '😖', at: 'eyes', svg: `<circle cx="71" cy="60" r="6.5" fill="#f0525c" stroke="#a01a24" stroke-width="1.6"/><circle cx="70.4" cy="58.4" r="2.4" fill="#fff6c8" stroke="#e8c65a" stroke-width=".8"/><path d="M71 50.5 L71 47.5 M78.5 53.5 L81 51.5 M80.5 61 L83.5 61.5 M63.5 53.5 L61 51.5" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` },
  whiskers: { name: 'cat whiskers', emoji: '🐱', at: 'nose', svg: `<path d="M45.5 52 C47 50 53 50 54.5 52 C54 56 51.5 58 50 58.6 C48.5 58 46 56 45.5 52 Z" fill="#ff8fa8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M36 60 C28 56 20 54 11 55 M36 64 C27 63 19 64 10 66 M37 68 C29 70 22 73 14 78" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M64 60 C72 56 80 54 89 55 M64 64 C73 63 81 64 90 66 M63 68 C71 70 78 73 86 78" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>` },
};

// ---------- where a photo's face parts are ----------
const Faces = {
  at: {}, busy: {}, lib: null,
  key: p => p.id + ':' + p.photoV,
  load() {
    return this.lib || (this.lib = (async () => {
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/face/face-api.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
      await faceapi.nets.tinyFaceDetector.loadFromUri('/face'); await faceapi.nets.faceLandmark68Net.loadFromUri('/face');
    })().catch(e => { this.lib = null; throw e; }));
  },
  // measure one picture; answers in 0..100 across the photo, or null if there's no face to be seen
  async measure(img) {
    await this.load();
    const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
    for (const pad of [0.18, 0, 0.45]) { // selfies are often too close up: a border helps
      const c = document.createElement('canvas'), n = 320, m = n * pad; c.width = c.height = Math.round(n + m * 2); const x = c.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, m, m, n, n);
      const all = await faceapi.detectAllFaces(c, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.35 })).withFaceLandmarks();
      const r = all.sort((a, b) => b.detection.box.area - a.detection.box.area)[0]; if (!r) continue;
      const q = r.landmarks.positions.map(p => [((p.x - m) / n) * 100, ((p.y - m) / n) * 100]), avg = (...i) => [0, 1].map(k => i.reduce((s, j) => s + q[j][k], 0) / i.length);
      const F = { eyeL: avg(36, 37, 38, 39, 40, 41), eyeR: avg(42, 43, 44, 45, 46, 47), nose: avg(30, 33), mouthL: q[48], mouthR: q[54], lipTop: avg(61, 62, 63), lipUp: avg(50, 51, 52), noseBase: q[33], chin: q[8], brow: avg(17, 18, 19, 20, 21, 22, 23, 24, 25, 26) };
      const d = Math.hypot(F.eyeR[0] - F.eyeL[0], F.eyeR[1] - F.eyeL[1]); if (d < 4) continue;
      return F;
    }
    return null;
  },
  get(p) {
    if (!p.photoV) return null; const k = this.key(p); if (k in this.at) return this.at[k];
    return null;
  },
  // find the face (once per photo), then move any doodles already on screen into place
  ready(p, code, ms = 6000) {
    if (!p.photoV) return Promise.resolve(null); const k = this.key(p); if (k in this.at) return Promise.resolve(this.at[k]);
    const job = this.busy[k] || (this.busy[k] = this.line = (this.line || Promise.resolve()).then(async () => { // one photo at a time
      try { const i = new Image(); i.src = `/photo?code=${encodeURIComponent(code)}&id=${encodeURIComponent(p.id)}&v=${p.photoV}`; await i.decode(); this.at[k] = await this.measure(i); } catch { this.at[k] = null; }
      document.querySelectorAll(`svg[data-face="${CSS.escape(k)}"] g[data-k]`).forEach(g => g.setAttribute('transform', doodleFit(g.dataset.k, this.at[k]))); return this.at[k];
    }));
    return Promise.race([job, new Promise(r => setTimeout(() => r(null), ms))]);
  },
};
// slide, turn and size a doodle so it sits on this face
function doodleFit(kind, F) {
  const d = DOODLES[kind]; if (!d || !F) return '';
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = F.eyeR[0] - F.eyeL[0], dy = F.eyeR[1] - F.eyeL[1], eye = Math.hypot(dx, dy) / 24, roll = Math.atan2(dy, dx) * 57.3, mw = Math.hypot(F.mouthR[0] - F.mouthL[0], F.mouthR[1] - F.mouthL[1]) / 22, near = (x, a, b) => Math.min(b, Math.max(a, x));
  const spot = { eyes: [[50, 45], mid(F.eyeL, F.eyeR), eye], eyeR: [[62, 45], F.eyeR, eye], brow: [[50, 34], F.brow, eye], nose: [[50, 54], F.nose, eye], lip: [[50, 62], mid(F.noseBase, F.lipUp), near(mw, eye * 0.8, eye * 1.15)], mouth: [[50, 67], F.lipTop, near(mw, eye * 0.75, eye * 1.2)], chin: [[50, 82], F.chin, eye] }[d.at];
  const [from, to, s] = spot; return `translate(${to[0].toFixed(2)} ${to[1].toFixed(2)}) rotate(${roll.toFixed(1)}) scale(${s.toFixed(3)}) translate(${-from[0]} ${-from[1]})`;
}

// ---------- spelling something out of a letter ----------
const SILLY = {
  A: ['ARMPIT FACE', 'APE BUTT'], B: ['BUTT FACE', 'BOOGER BRAIN'], C: ['CHEESE FEET', 'CRY BABY'], D: ['DOOFUS', 'DUST BUNNY'], E: ['EGG HEAD', 'EAR WAX'], F: ['FART FACE', 'FUNKY FEET'], G: ['GAS CLOUD', 'GOOF BALL'], H: ['HAIRY TOES', 'HOT MESS'], I: ['ITCHY BUTT', 'ICKY FEET'], J: ['JELLY BUTT', 'JUNK BRAIN'], K: ['KNUCKLE HEAD', 'KOOKY PANTS'], L: ['LINT LICKER', 'LOUD BURPS'], M: ['MEAT HEAD', 'MOLDY SOCK'],
  N: ['NOSE PICKER', 'NOODLE ARMS'], O: ['OLD SOCKS', 'ODD BALL'], P: ['POOPY PANTS', 'PICKLE BREATH'], Q: ['QUEEN TOOT', 'QUACK HEAD'], R: ['ROTTEN EGG', 'RAT BREATH'], S: ['STINKY FEET', 'SNOT ROCKET'], T: ['TOOT MASTER', 'TOE JAM'], U: ['UGLY SOCKS', 'UNDIE HEAD'], V: ['VERY GASSY', 'VEGGIE BURP'], W: ['WEDGIE KING', 'WIGGLE BUTT'], X: ['XTRA STINKY'], Y: ['YUCKY FEET', 'YAK BREATH'], Z: ['ZIT FACE', 'ZERO CLUE'],
};
const SILLY_KIDS = {
  A: ['APPLE HEAD'], B: ['BANANA NOSE', 'BUBBLE BRAIN'], C: ['COOKIE MONKEY'], D: ['DUCK FEET'], E: ['EGG HEAD'], F: ['FUNKY FEET'], G: ['GOOF BALL'], H: ['HAPPY POTATO'], I: ['ICE CREAM'], J: ['JELLY BEAN'], K: ['KOOKY PANTS'], L: ['LEMON HEAD'], M: ['MONKEY TOES'], N: ['NOODLE ARMS'], O: ['ODD SOCKS'], P: ['PICKLE PAL'], Q: ['QUACK QUACK'], R: ['ROBOT DANCE'], S: ['SILLY GOOSE'], T: ['TACO HAT'], U: ['UPSIDE DOWN'], V: ['VERY SILLY'], W: ['WIGGLE WORM'], X: ['XTRA SILLY'], Y: ['YO YO HEAD'], Z: ['ZEBRA PANTS'],
};
// a one-line marker alphabet, each letter 60 wide and 100 tall
const STROKES = {
  A: 'M0 100L30 0L60 100M12 64L48 64', B: 'M5 0L5 100M5 0C62 0 62 46 5 48C72 50 72 100 5 100', C: 'M58 16C40 -8 0 -4 0 50C0 104 42 108 58 84', D: 'M5 0L5 100M5 0C78 4 78 96 5 100', E: 'M56 0L5 0L5 100L58 100M5 48L46 48', F: 'M56 0L5 0L5 100M5 48L46 48', G: 'M58 16C40 -8 0 -4 0 50C0 104 58 108 58 56L34 56', H: 'M5 0L5 100M55 0L55 100M5 50L55 50', I: 'M30 0L30 100M10 0L50 0M10 100L50 100', J: 'M28 0L60 0M50 0L50 72C50 108 4 108 4 74', K: 'M5 0L5 100M56 0L5 56L58 100', L: 'M5 0L5 100L56 100', M: 'M2 100L8 0L32 62L56 0L62 100',
  N: 'M5 100L5 0L55 100L55 0', O: 'M30 0C-10 0 -10 100 30 100C70 100 70 0 30 0', P: 'M5 100L5 0C68 0 68 54 5 54', Q: 'M30 0C-10 0 -10 100 30 100C70 100 70 0 30 0M36 70L62 104', R: 'M5 100L5 0C68 0 68 52 5 52L58 100', S: 'M56 14C40 -8 2 -2 4 26C6 52 56 44 56 74C56 106 10 108 0 84', T: 'M0 0L60 0M30 0L30 100', U: 'M5 0L5 66C5 110 55 110 55 66L55 0', V: 'M0 0L30 100L60 0', W: 'M0 0L14 100L31 36L48 100L62 0', X: 'M3 0L57 100M57 0L3 100', Y: 'M0 0L30 48L60 0M30 48L30 100', Z: 'M3 0L57 0L3 100L58 100',
};
const initialOf = p => (p.name || '?').trim().charAt(0).toUpperCase();
function sillyWord(p, doodles, kids) {
  const L = initialOf(p), list = (kids ? SILLY_KIDS : SILLY)[L]; if (!list || !doodles.length) return null;
  let h = 0; for (const c of (p.id || p.name) + doodles.join()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return list[h % list.length];
}
// the word as SVG: the printed initial, then hand-drawn letters
function spellSVG(word, isNew) {
  const lines = word.split(' '), n = Math.max(...lines.map(w => w.length)), s = Math.min(79 / (n * 76 - 16), 0.245), gap = Math.min(34, 100 * s + 9), top = 50 - (gap * (lines.length - 1)) / 2;
  let out = '', first = null, seed = word.length * 7;
  lines.forEach((w, r) => [...w].forEach((ch, i) => {
    const x = 50 - ((w.length * 76 - 16) * s) / 2 + i * 76 * s, y = top + r * gap - 50 * s; seed = (seed * 73 + 41) % 997; const tilt = ((seed % 13) - 6) * 0.9, hop = ((seed % 7) - 3) * 0.35;
    if (!first) { first = [x + 30 * s, y + 50 * s]; return; }
    const d = STROKES[ch]; if (!d) return; const t = `translate(${x.toFixed(2)} ${(y + hop).toFixed(2)}) scale(${s.toFixed(4)}) rotate(${tilt.toFixed(1)} 30 50)`;
    // one path per pen stroke, so the elf lifts his pencil between them
    const parts = d.split(/(?=M)/); out += `<g transform="${t}">${parts.map(q => `<path d="${q}" class="under" fill="none" stroke="${INK}" stroke-width="${(30).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`).join('')}${parts.map(q => `<path d="${q}" class="ink" pathLength="1" fill="none" stroke="#ffe14a" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
  }));
  return `<g class="spell ${isNew ? 'new' : ''}">${out}</g><text class="ini" x="0" y="0" text-anchor="middle" dominant-baseline="central" font-size="${(122 * s).toFixed(1)}" style="--k:${(50 / (122 * s)).toFixed(2)};transform:translate(${first[0].toFixed(1)}px,${first[1].toFixed(1)}px)">${word[0]}</text>`;
}
function doodleSVG(kind, isNew, F) {
  const d = DOODLES[kind]; if (!d) return '';
  return `<g class="${isNew ? 'new' : ''}" data-k="${kind}" transform="${doodleFit(kind, F)}">${d.svg.replace(/<(path|circle)/g, '<$1 class="ink" pathLength="1"')}</g>`;
}

// p: { id, name, photoV, doodles }; opts: { code, size (css length), drawNew (kind to animate), kids }
function faceHTML(p, opts = {}) {
  const code = opts.code || (typeof CODE !== 'undefined' ? CODE : ''), size = opts.size || '40px', doodles = (opts.doodles || p.doodles || []).slice();
  const kids = opts.kids != null ? opts.kids : typeof state !== 'undefined' && state && state.kids, hue = [...(p.name || '?')].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360, word = p.photoV ? null : sillyWord(p, doodles, kids);
  const pic = p.photoV ? `<img src="/photo?code=${encodeURIComponent(code)}&id=${encodeURIComponent(p.id)}&v=${p.photoV}" alt="">` : `<span class="initial${word ? ' spelled' : ''}" style="background:hsl(${hue} 55% 42%)">${esc(initialOf(p))}</span>`;
  let svg = '';
  if (word) svg = `<svg viewBox="0 0 100 100" data-word="${word}" class="${opts.drawNew ? 'draw' : ''}">${spellSVG(word, !!opts.drawNew)}</svg>`;
  else if (doodles.length) {
    const F = Faces.get(p); if (p.photoV && !(Faces.key(p) in Faces.at)) Faces.ready(p, code);
    svg = `<svg viewBox="0 0 100 100" data-face="${p.photoV ? esc(Faces.key(p)) : ''}" class="${opts.drawNew ? 'draw' : ''}">${doodles.map(k => doodleSVG(k, k === opts.drawNew, F)).join('')}</svg>`;
  }
  return `<span class="face" style="--s:${size}">${pic}${svg}</span>`;
}

// draw the new part stroke by stroke over about `ms`; onTip(x, y) gets the pencil's place on the page (null = pencil up)
function drawInk(svg, ms, onTip) {
  return new Promise(done => {
    svg.classList.remove('draw'); const g = svg.querySelector('.new'), ink = g ? [...g.querySelectorAll('.ink')] : []; if (!ink.length) return done();
    const under = [...g.querySelectorAll('.under')], len = ink.map(p => { const m = p.getScreenCTM(); return Math.max(6, p.getTotalLength() * Math.hypot(m.a, m.b)); }), total = len.reduce((a, b) => a + b, 0), hop = Math.min(90, (ms * 0.3) / ink.length), draw = ms - hop * ink.length;
    ink.forEach(p => { p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1; p.style.fillOpacity = 0; p.style.opacity = 0; }); under.forEach(p => { p.style.opacity = 0; });
    let i = 0, t0 = performance.now(), up = true, wasX = null;
    const spot = (p, k) => { const q = p.getPointAtLength(p.getTotalLength() * k).matrixTransform(p.getScreenCTM()); return [q.x, q.y]; };
    const step = now => {
      if (!svg.isConnected) return done();
      while (i < ink.length) {
        const p = ink[i], dur = up ? hop : (len[i] / total) * draw, k = Math.min(1, (now - t0) / dur);
        if (up) { const to = spot(p, 0), a = wasX || to; onTip && onTip(a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k); if (k < 1) break; up = false; p.style.opacity = 1; } // moving to the next stroke
        else { p.style.strokeDashoffset = 1 - k; const q = spot(p, k); onTip && onTip(q[0], q[1]); if (k < 1) break; p.style.transition = 'fill-opacity .25s'; p.style.fillOpacity = ''; if (under[i]) under[i].style.opacity = .55; wasX = q; i++; up = true; }
        t0 += dur;
      }
      if (i >= ink.length) { onTip && onTip(null); return done(); }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// ---------- 3D icons instead of flat emoji ----------
// Every emoji we have a 3D picture for gets swapped wherever it shows up. The emoji stays in the page underneath (for screen readers and copying).
const Icons = {
  map: null, rx: null,
  async load() {
    try {
      const j = await (await fetch('/icons.json')).json(), im = new Image(); im.src = '/icons.webp'; await im.decode();
      const xmas = typeof Season === 'undefined' || Season.key === 'christmas', heads = new Set(['🎅', '🧝', '😈', '😏', '🤦', '😂', '🤔', '💤']); // the characters' faces only at Christmas
      this.n = j.n; this.rows = j.rows; this.map = Object.fromEntries(Object.entries(j.map).filter(([e]) => xmas || !heads.has(e)));
      this.rx = new RegExp(`(${Object.keys(this.map).join('|')})\\uFE0F?(?!\\u200D)`, 'gu');
      this.fix(document.body);
      new MutationObserver(list => { for (const m of list) { if (m.type === 'characterData') this.fix(m.target); else m.addedNodes.forEach(n => this.fix(n)); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch {}
  },
  skip: el => !el || el.closest('x-i,script,style,textarea,option,select,title,svg,[data-emoji]'),
  fix(root) {
    if (!root || !root.isConnected) return;
    if (root.nodeType === 3) return this.text(root); if (root.nodeType !== 1 || this.skip(root)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), all = []; for (let n = w.nextNode(); n; n = w.nextNode()) all.push(n); all.forEach(n => this.text(n));
  },
  text(n) {
    const t = n.nodeValue; this.rx.lastIndex = 0; if (!t || !this.rx.test(t) || this.skip(n.parentElement)) return; this.rx.lastIndex = 0;
    const box = document.createElement('x-t'); let at = 0;
    for (const m of t.matchAll(this.rx)) {
      if (m.index > at) box.append(t.slice(at, m.index)); const i = this.map[m[1]], e = document.createElement('x-i'); e.textContent = m[0];
      e.style.backgroundPosition = `${((i % this.n) / (this.n - 1)) * 100}% ${(Math.floor(i / this.n) / (this.rows - 1)) * 100}%`; e.style.backgroundSize = `${this.n * 100}% ${this.rows * 100}%`; box.append(e); at = m.index + m[0].length;
    }
    if (at < t.length) box.append(t.slice(at)); n.replaceWith(box);
  },
};
if (typeof document !== 'undefined') (document.body ? Promise.resolve() : new Promise(r => addEventListener('DOMContentLoaded', r))).then(() => Icons.load());
