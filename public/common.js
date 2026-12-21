// Shared helpers for every Santa Bingo screen
let LETTERS = 'SANTA'; // changes with the season (SPOOK, BUNNY, LUCKY…)
const colOf = n => Math.floor((n - 1) / 15);
// ---------- 🗓️ seasons: swap Santa / elf / Christmas words, letters, emoji and colors on every screen ----------
const Season = {
  key: 'christmas',
  get cur() { return SEASON_DATA.SEASONS[this.key]; },
  rules: [],
  build() {
    const c = this.cur, W = c.word, Word = W[0] + W.slice(1).toLowerCase(), cap = x => x[0].toUpperCase() + x.slice(1);
    const r = [];
    if (this.key !== 'christmas') {
      r.push([/Merry Christmas/g, c.greet], [/MERRY CHRISTMAS/g, c.greet.toUpperCase()], [/Christmas tree/g, c.tree],
        [/\bChristmas\b/g, c.holiday], [/\bCHRISTMAS\b/g, c.holiday.toUpperCase()], [/\bchristmas\b/g, c.holiday.toLowerCase()],
        [/\bHo ho ho\b/g, c.hoho], [/\bHO HO HO\b/g, c.hoho.toUpperCase()], [/\bho ho ho\b/g, c.hoho.toLowerCase()],
[/the North Pole/g, c.place], [/North Pole/g, c.place.replace(/^the /, '')], [/Mrs\. Claus/g, 'Grandma'], [/\breindeer\b/g, 'squirrel'], [/Abominable Snowman/g, 'Bigfoot'],
        [/\bcandy canes\b/g, c.candy + 's'], [/\bcandy cane\b/g, c.candy], [/\beggnog\b/g, c.drink], [/\bEggnog\b/g, c.drink[0].toUpperCase() + c.drink.slice(1)],
        [/\bSANTA\b/g, W], [/\bSanta\b/g, Word], [/\bSANTABINGO\b/g, 'SANTABINGO'],
        [/\belves\b/g, c.mascots], [/\bElves\b/g, cap(c.mascots)], [/\bELVES\b/g, c.mascots.toUpperCase()],
        [/\belf\b/g, c.mascot], [/\bElf\b/g, cap(c.mascot)], [/\bELF\b/g, c.mascot.toUpperCase()],
        [/🎅/g, c.host], [/🧝(\u200d[♀♂]\ufe0f?)?/g, c.mascotEmoji], [/🎄/g, c.decor], [/❄\ufe0f?/g, c.flakes[0]],
        // ball labels: S12 → G12 (only when the letter really is that number's SANTA column)
        [/\b([SANT])(\d{1,2})\b/g, (m, l, n) => { n = +n; return n >= 1 && n <= 75 && 'SANTA'[colOf(n)] === l ? LETTERS[colOf(n)] + n : m; }]);
    }
    this.rules = r;
  },
  fix(t) {
    if (!t || !this.rules.length || typeof t !== 'string') return t;
    for (const [re, to] of this.rules) t = t.replace(re, to);
    return t;
  },
  fixNode(root) {
    if (!this.rules.length || !root) return;
    const skip = el => el && el.closest && el.closest('script,style,textarea,[data-raw]');
    if (root.nodeType === 3) { if (!skip(root.parentElement)) { const v = this.fix(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; } return; }
    if (root.nodeType !== 1 || skip(root)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (skip(n.parentElement)) continue; const v = this.fix(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    const els = [root, ...root.querySelectorAll('[title],[placeholder],[aria-label]')];
    for (const el of els) for (const at of ['title', 'placeholder', 'aria-label']) { const v = el.getAttribute && el.getAttribute(at); if (v) { const f = this.fix(v); if (f !== v) el.setAttribute(at, f); } }
  },
  observer: null,
  set(key) {
    key = SEASON_DATA.SEASONS[key] ? key : SEASON_DATA.today();
    const changed = key !== this.key || !this.rules.length && key !== 'christmas';
    this.key = key; LETTERS = this.cur.word; this.build();
    if (typeof document === 'undefined' || !document.body) return changed;
    document.body.dataset.season = key;
    document.querySelectorAll('.santa-letters').forEach(el => { el.innerHTML = [...LETTERS].map(l => `<span>${l}</span>`).join(''); });
    if (!this.title) this.title = document.title;
    document.title = this.fix(this.title);
    if (key !== 'christmas') {
      this.fixNode(document.body);
      if (!this.observer) {
        this.observer = new MutationObserver(list => {
          if (!this.rules.length) return;
          for (const m of list) {
            if (m.type === 'characterData') this.fixNode(m.target);
            else if (m.type === 'attributes') this.fixNode(m.target.nodeType === 1 ? m.target : null);
            else m.addedNodes.forEach(n => this.fixNode(n));
          }
        });
        this.observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label'] });
      }
    }
    if (changed && typeof Season.onChange === 'function') Season.onChange(key);
    return changed;
  },
};

const labelOf = n => `${LETTERS[colOf(n)]}${n}`;
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function ballHTML(n, extraClass = '') {
  if (!n) return `<div class="ball ${extraClass}" style="--c:#7a7a7a"><div class="face"><b>&nbsp;</b><strong>?</strong></div></div>`;
  return `<div class="ball c${colOf(n)} ${extraClass}"><div class="face"><b>${LETTERS[colOf(n)]}</b><strong>${n}</strong></div></div>`;
}

function santaLettersHTML() {
  return `<span class="santa-letters">${[...LETTERS].map(l => `<span>${l}</span>`).join('')}</span>`;
}

function makeSnow(count = 40) {
  const s = document.createElement('div');
  s.className = 'snow';
  for (let i = 0; i < count; i++) {
    const f = document.createElement('i');
    f.textContent = Math.random() < 0.5 ? '❄' : '•';
    f.style.left = Math.random() * 100 + 'vw';
    f.style.fontSize = 8 + Math.random() * 16 + 'px';
    f.style.animationDuration = 8 + Math.random() * 12 + 's';
    f.style.animationDelay = -Math.random() * 20 + 's';
    f.style.opacity = 0.3 + Math.random() * 0.6;
    s.appendChild(f);
  }
  document.body.prepend(s);
}

function confetti(n = 140) {
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#c8102e', '#f5c542', '#22c55e', '#ffffff', '#60a5fa', '#c084fc'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = 2.5 + Math.random() * 2.5 + 's';
    p.style.animationDelay = Math.random() * 0.8 + 's';
    p.style.borderRadius = Math.random() < 0.5 ? '50%' : '2px';
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 6000);
}

let toastTimer;
function toast(msg, ms = 2600) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.style.display = 'none'), ms);
}

async function api(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  let data = {};
  try { data = await r.json(); } catch {}
  if (!r.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

// live connection that reconnects by itself
function live(params, onState) {
  const qs = new URLSearchParams(params).toString();
  let es;
  const open = () => {
    es = new EventSource('/events?' + qs);
    es.onmessage = e => onState(JSON.parse(e.data));
    es.onerror = () => { /* EventSource retries automatically */ };
  };
  open();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && es.readyState === 2) open();
  });
}

// ---------- tiny sound effects (no files needed) ----------
const Sound = {
  ctx: null,
  unlock() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); },
  tone(freq, dur = 0.15, type = 'sine', vol = 0.2, when = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  roll() { for (let i = 0; i < 14; i++) this.tone(120 + Math.random() * 60, 0.08, 'triangle', 0.08, i * 0.1); },
  ding() { this.tone(1318, 0.5, 'sine', 0.25); this.tone(1976, 0.6, 'sine', 0.12, 0.05); },
  good() { this.tone(880, 0.15, 'sine', 0.2); this.tone(1320, 0.25, 'sine', 0.15, 0.08); },
  bad() { this.tone(160, 0.5, 'sawtooth', 0.18); this.tone(110, 0.6, 'sawtooth', 0.18, 0.2); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.3, 'square', 0.08, i * 0.14)); },
  jingle() { // the first bit of a jingle-bells style tune
    const E = 659, G = 784, C = 523, D = 587, q = 0.16;
    [[E,0],[E,1],[E,2.2],[E,3.4],[E,4.4],[E,5.6],[E,6.8],[G,7.8],[C,8.8],[D,9.8],[E,10.8]]
      .forEach(([f, t]) => this.tone(f, 0.22, 'triangle', 0.22, t * q));
  },
  sad() { [392, 370, 349, 330].forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.18, i * 0.35)); },
};

// ---------- the computer reads balls out loud ----------
const Voice = {
  on: localStorage.getItem('santaBingoVoice') !== 'off',
  voice: null,
  // how human a voice sounds: Edge's "Natural" voices are by far the best, then Google's, then the old Windows ones
  score(v) {
    let sc = 0;
    if (/natural/i.test(v.name)) sc += 100;
    if (/online/i.test(v.name)) sc += 40;
    if (/google/i.test(v.name)) sc += 30;
    if (/^en-US/i.test(v.lang)) sc += 6; else if (/^en-(GB|AU|CA|IE)/i.test(v.lang)) sc += 4;
    if (/guy|christopher|eric|andrew|brian|davis|roger|steffan|ryan|thomas|william/i.test(v.name)) sc += 8; // warm male voices for Santa
    if (/desktop|david|zira|mark|hazel/i.test(v.name) && !/natural/i.test(v.name)) sc -= 20; // the robotic ones
    return sc;
  },
  list() {
    if (!('speechSynthesis' in window)) return [];
    return speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)).sort((a, b) => this.score(b) - this.score(a));
  },
  isNatural(v) { return !!v && (/natural|online|google/i.test(v.name)); },
  pick() {
    const vs = this.list();
    const saved = localStorage.getItem('santaBingoVoiceName');
    this.voice = vs.find(v => v.name === saved) || vs[0] || null;
  },
  choose(name) { localStorage.setItem('santaBingoVoiceName', name); this.pick(); },
  // everything is spoken in order and never cut off; say() resolves once that line is fully finished
  pending: 0,
  idleAt: 0,
  queue: Promise.resolve(),
  get busy() { return this.pending > 0; },
  say(text, rate = 1) {
    text = Season.fix(text);
    if (!this.on || !('speechSynthesis' in window)) return Promise.resolve();
    this.pending++;
    const run = this.queue.then(() => this._speak(text, rate));
    this.queue = run.catch(() => {});
    return run.finally(() => {
      this.pending--;
      if (!this.pending) { this.idleAt = Date.now(); if (this.onIdle) this.onIdle(); }
    });
  },
  async whenIdle() { while (this.pending) await this.queue; },
  _speak(text, rate) {
    return new Promise(resolve => {
      if (!this.voice) this.pick();
      const u = new SpeechSynthesisUtterance(text);
      if (this.voice) { u.voice = this.voice; u.lang = this.voice.lang; }
      const natural = this.isNatural(this.voice);
      u.rate = natural ? rate : rate * 0.95;
      u.pitch = natural ? 1 : 0.85; // natural voices sound odd when pitched down
      u.volume = 1;
      let done = false;
      const finish = () => { if (done) return; done = true; clearTimeout(guard); resolve(); };
      u.onend = finish; u.onerror = finish;
      // safety net in case the browser never reports the end (long enough to never cut a line short)
      const guard = setTimeout(finish, 2500 + text.split(/\s+/).length * 700 / rate);
      this._current = u; // keep a reference so the browser doesn't drop it mid-sentence
      speechSynthesis.speak(u);
    });
  },
  ball(n, speed = 1) {
    const extras = ['Ho ho ho! ', 'Next up! ', 'Here it comes! ', 'Oh oh oh! ', ''];
    const pre = Math.random() < 0.2 && speed < 2 ? extras[Math.floor(Math.random() * extras.length)] : '';
    return this.say(`${pre}${LETTERS[colOf(n)]}... ${n}!`, speed >= 4 ? 1.3 : speed >= 2 ? 1.15 : 1);
  },
};
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => Voice.pick();

// small 5x5 picture of a winning pattern
function miniPattern(cells, cls = '') {
  const on = new Set(cells);
  return `<div class="mini ${cls}">${Array.from({ length: 25 }, (_, i) => `<i class="${on.has(i) ? 'on' : ''}${i === 12 ? ' free' : ''}"></i>`).join('')}</div>`;
}

// sneaky tiptoe music for the Naughty Elf
Sound.sneak = function () {
  [196, 233, 196, 262, 196, 233, 294, 262].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.18, i * 0.27));
};

Sound.laughVol = (() => { try { const v = parseFloat(localStorage.getItem('santaBingoLaughVol')); return isNaN(v) ? 1 : v; } catch { return 1; } })();
// creepy little-elf giggle ("hee-hee-hee-hee... heh-heh... heeeee") made live in the browser, with an echo.
// Returns how long it lasts in seconds. Sound.laughing stays true while it plays (the music ducks under it).
Sound.elfLaugh = function (vol = 0.55, pitch = 1) { // pitch > 1: faster and higher (the sugar-rush elf)
  vol *= Sound.laughVol; // the giggle volume from ⚙️ Settings
  this.unlock();
  const ctx = this.ctx, t0 = ctx.currentTime + 0.05;
  // the giggle: [start (s), length (s), pitch (Hz)]
  const syl = [];
  let t = 0;
  [880, 850, 820, 800, 770, 745, 720].forEach((f, i) => { syl.push([t, 0.085, f]); t += 0.125 - i * 0.004; });
  t += 0.32;
  [560, 540, 525].forEach(f => { syl.push([t, 0.11, f]); t += 0.19; });
  t += 0.12;
  syl.push([t, 0.95, 640]); // the long, sinister "heeeeee"
  if (pitch !== 1) syl.forEach(x => { x[0] /= pitch; x[1] /= pitch; x[2] *= pitch; });
  const total = syl[syl.length - 1][0] + syl[syl.length - 1][1];

  const out = ctx.createGain(); out.gain.value = vol * 0.55; out.connect(ctx.destination);
  // echo, so it sounds like it's coming from somewhere in the room
  const wet = ctx.createGain(); wet.gain.value = 0.5; wet.connect(out);
  [[0.19, 0.4], [0.31, 0.3]].forEach(([dt, fb]) => {
    const d = ctx.createDelay(1); d.delayTime.value = dt;
    const g = ctx.createGain(); g.gain.value = fb;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    wet.connect(d); d.connect(lp).connect(g).connect(d); lp.connect(out);
  });
  // a little grit
  const shaper = ctx.createWaveShaper(); const curve = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(2.2 * x); }
  shaper.curve = curve;
  const mix = ctx.createGain(); mix.gain.value = 0.9;
  shaper.connect(mix); mix.connect(out); mix.connect(wet);
  // vowel "eh/ee" shaped for a tiny creature's mouth
  const env = ctx.createGain(); env.gain.value = 0;
  [[690, 4, 1], [2390, 9, 0.7], [3220, 11, 0.45]].forEach(([f, q, g]) => {
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
    const gg = ctx.createGain(); gg.gain.value = g * 2.2; env.connect(bp).connect(gg).connect(shaper);
  });
  // the voice: a buzzy tone, plus a ghostly one an octave lower that slowly beats against it
  const v1 = ctx.createOscillator(); v1.type = 'sawtooth';
  const v2 = ctx.createOscillator(); v2.type = 'triangle';
  const g2 = ctx.createGain(); g2.gain.value = 0.45;
  v1.connect(env); v2.connect(g2).connect(env);
  const vib = ctx.createOscillator(); vib.frequency.value = 9;
  const vibAmt = ctx.createGain(); vibAmt.gain.value = 22;
  vib.connect(vibAmt); vibAmt.connect(v1.frequency);
  const vib2 = ctx.createGain(); vib2.gain.value = 11; vib.connect(vib2); vib2.connect(v2.frequency);
  // breathy "h" at the start of every giggle
  const nb = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  syl.forEach(([s, len, f], i) => {
    const a = t0 + s, last = i === syl.length - 1;
    v1.frequency.setValueAtTime(f, a);
    v2.frequency.setValueAtTime(f / 2 + 2.5, a);
    if (last) { // rises, then slides down and fades away
      v1.frequency.linearRampToValueAtTime(f * 1.18, a + 0.3); v1.frequency.exponentialRampToValueAtTime(f * 0.62, a + len);
      v2.frequency.linearRampToValueAtTime(f * 0.59 + 2.5, a + 0.3); v2.frequency.exponentialRampToValueAtTime(f * 0.31 + 2.5, a + len);
      env.gain.setValueAtTime(0.0001, a); env.gain.linearRampToValueAtTime(0.5, a + 0.03);
      env.gain.setValueAtTime(0.5, a + 0.35); env.gain.exponentialRampToValueAtTime(0.0001, a + len);
    } else {
      v1.frequency.exponentialRampToValueAtTime(f * 0.86, a + len);
      env.gain.setValueAtTime(0.0001, a); env.gain.linearRampToValueAtTime(1, a + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, a + len);
    }
    const n = ctx.createBufferSource(); n.buffer = nb;
    const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 3200; hp.Q.value = 0.8;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, a - 0.03); ng.gain.linearRampToValueAtTime(0.22, a - 0.01); ng.gain.exponentialRampToValueAtTime(0.0001, a + 0.04);
    n.connect(hp).connect(ng).connect(mix); n.start(a - 0.03); n.stop(a + 0.06);
  });
  [v1, v2, vib].forEach(o => { o.start(t0); o.stop(t0 + total + 0.05); });
  setTimeout(() => out.disconnect(), (total + 2.5) * 1000); // let the echo ring out first
  this.laughing = true; clearTimeout(this.laughTimer);
  this.laughTimer = setTimeout(() => (this.laughing = false), (total + 1.2) * 1000);
  return total;
};

// ---------- player photos + the elf's doodles ----------
// doodles are drawn on a 100x100 face (photo is cropped square, face roughly centered)
const DOODLES = {
  horns: { name: 'devil horns', emoji: '😈', svg: '<path d="M31 30 Q19 13 29 1 Q31 17 42 24 Z" fill="#e01b24" stroke="#5a0000" stroke-width="2.5"/><path d="M69 30 Q81 13 71 1 Q69 17 58 24 Z" fill="#e01b24" stroke="#5a0000" stroke-width="2.5"/>' },
  teeth: { name: 'buck teeth', emoji: '🐰', svg: '<rect x="41" y="66" width="9" height="14" rx="2" fill="#fff" stroke="#111" stroke-width="2"/><rect x="50" y="66" width="9" height="14" rx="2" fill="#fff" stroke="#111" stroke-width="2"/>' },
  mustache: { name: 'a curly mustache', emoji: '🥸', svg: '<path d="M50 62 Q42 55 34 61 Q28 67 21 61 Q28 75 42 67 Q47 64 50 66 Q53 64 58 67 Q72 75 79 61 Q72 67 66 61 Q58 55 50 62 Z" fill="#111" stroke="#111" stroke-width="1.5"/>' },
  unibrow: { name: 'a unibrow', emoji: '🤨', svg: '<path d="M27 38 Q39 30 50 37 Q61 30 73 38" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/>' },
  glasses: { name: 'nerdy glasses', emoji: '🤓', svg: '<circle cx="38" cy="45" r="10" fill="none" stroke="#111" stroke-width="3.5"/><circle cx="62" cy="45" r="10" fill="none" stroke="#111" stroke-width="3.5"/><path d="M48 45 Q50 41 52 45 M28 43 L19 39 M72 43 L81 39" fill="none" stroke="#111" stroke-width="3.5" stroke-linecap="round"/>' },
  nose: { name: 'a clown nose', emoji: '🤡', svg: '<circle cx="50" cy="55" r="7.5" fill="#ff2d2d" stroke="#8a0000" stroke-width="2"/><circle cx="47.5" cy="52.5" r="1.8" fill="#fff"/>' },
  goatee: { name: 'a goatee', emoji: '🐐', svg: '<path d="M41 80 Q50 99 59 80 Q50 85 41 80 Z" fill="#3b2412" stroke="#1a0f06" stroke-width="2"/>' },
  patch: { name: 'a pirate eye patch', emoji: '🏴‍☠️', svg: '<path d="M18 33 L82 58" fill="none" stroke="#111" stroke-width="3"/><ellipse cx="62" cy="46" rx="11" ry="9" fill="#111" stroke="#111" stroke-width="2"/>' },
  zit: { name: 'a giant zit', emoji: '😖', svg: '<circle cx="69" cy="61" r="5" fill="#e8434f" stroke="#a01a24" stroke-width="1.5"/><circle cx="68" cy="59.5" r="1.6" fill="#fff6c8"/>' },
  whiskers: { name: 'cat whiskers', emoji: '🐱', svg: '<path d="M31 58 L13 53 M31 62 L12 62 M31 66 L13 71 M69 58 L87 53 M69 62 L88 62 M69 66 L87 71" fill="none" stroke="#111" stroke-width="2.5" stroke-linecap="round"/>' },
};
function doodleSVG(kind, isNew) {
  const d = DOODLES[kind];
  if (!d) return '';
  return `<g class="${isNew ? 'new' : ''}">${d.svg.replace(/<(path|circle|rect|ellipse)/g, '<$1 class="ink" pathLength="1"')}</g>`;
}
// p: { id, name, photoV, doodles }; opts: { code, size (css length), drawNew (kind to animate) }
function faceHTML(p, opts = {}) {
  const code = opts.code || (typeof CODE !== 'undefined' ? CODE : '');
  const size = opts.size || '40px';
  const doodles = (opts.doodles || p.doodles || []).slice();
  const hue = [...(p.name || '?')].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360;
  const pic = p.photoV
    ? `<img src="/photo?code=${encodeURIComponent(code)}&id=${encodeURIComponent(p.id)}&v=${p.photoV}" alt="">`
    : `<span class="initial" style="background:hsl(${hue} 55% 42%)">${esc((p.name || '?').trim().charAt(0).toUpperCase())}</span>`;
  const svg = doodles.length ? `<svg viewBox="0 0 100 100" class="${opts.drawNew ? 'draw' : ''}">${doodles.map(k => doodleSVG(k, k === opts.drawNew)).join('')}</svg>` : '';
  return `<span class="face" style="--s:${size}">${pic}${svg}</span>`;
}
// turn a camera photo into a small square JPEG (about 10-20 KB)
async function shrinkPhoto(file) {
  // createImageBitmap is the most reliable on phones (and turns sideways photos upright); plain <img> is the backup
  let src, w, h, cleanup = () => {};
  try {
    src = await createImageBitmap(file, { imageOrientation: 'from-image' });
    w = src.width; h = src.height; cleanup = () => src.close && src.close();
  } catch {
    const url = URL.createObjectURL(file);
    src = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    w = src.naturalWidth; h = src.naturalHeight; cleanup = () => URL.revokeObjectURL(url);
  }
  try {
    if (!w || !h) throw new Error('empty picture');
    const side = Math.min(w, h);
    const c = document.createElement('canvas'); c.width = c.height = 200;
    c.getContext('2d').drawImage(src, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 200, 200);
    return c.toDataURL('image/jpeg', 0.8);
  } finally { cleanup(); }
}

// start in the season this screen saw last (or today's); a game's own season arrives with its first update
const SEASON_LS = 'santaBingoSeason';
try { Season.set(localStorage.getItem(SEASON_LS) || 'auto'); } catch { Season.set('auto'); }
// a game says which season it is: switch to it (reloading once, so every board is drawn with the right letters)
function followSeason(key) {
  if (!key || key === Season.key) { try { localStorage.setItem(SEASON_LS, Season.key); sessionStorage.removeItem('santaBingoSeasonReload'); } catch {} return false; }
  try { localStorage.setItem(SEASON_LS, key); } catch {}
  if (sessionStorage.getItem('santaBingoSeasonReload') === key) { Season.set(key); return false; } // never loop
  sessionStorage.setItem('santaBingoSeasonReload', key);
  location.reload();
  return true;
}
