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
  // short bits played on the real piano (public/piano/fx-*.mp3); load() fetches them ahead of time
  fx: {},
  async piano(k, vol = 0.8) {
    try {
      const f = this.fx[k] = this.fx[k] || fetch(`/piano/fx-${k}.mp3`).then(r => r.arrayBuffer()); if (!this.ctx) return;
      const b = this.fx[k + '!'] = this.fx[k + '!'] || await this.ctx.decodeAudioData((await f).slice(0)), s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(this.ctx.destination); s.start();
    } catch { delete this.fx[k]; }
  },
  fanfare() { this.piano('fanfare'); },
  jingle() { this.piano('jingle'); },
  sad() { this.piano('sad'); },
};

// ---------- the computer reads balls out loud ----------
// 🎙️ The recorded caller (public/voice): every number, announcement and insult, plus about 900 first names, said by a natural voice.
// A line is matched to its recording by its words; a player's name inside it is said from its own clip, first.
const Rec = {
  who: localStorage.getItem('santaBingoCaller') || 'holly', people: { holly: 'Holly', nick: 'Nick', poppy: 'Poppy (kid)', max: 'Max (kid)' }, sets: {},
  norm: t => t.normalize('NFD').toLowerCase().replace(/[^a-z0-9{}]/g, ''),
  get wanted() { return this.who in this.people; },
  names: () => [], // the page says who's playing
  load() { // resolves true when the calls can be spoken; the insults and names keep loading behind them
    if (!this.wanted) return Promise.resolve(false); if (this.who !== 'holly') this.get('holly'); // anything he didn't record, she says
    return this.get(this.who);
  },
  get(w) {
    const had = this.sets[w]; if (had) return had.ready;
    const st = this.sets[w] = { idx: null, bin: {} };
    st.ready = (async () => {
      const j = await (await fetch(`/voice/${w}.json`, { cache: 'no-cache' })).json(), get = async k => { const r = await fetch(`/voice/${w}-${k}.bin?v=${j.v}`); if (!r.ok) throw Error('voice ' + r.status); st.bin[k] = await r.blob(); };
      st.idx = j.packs; await get('calls'); st.rest = Promise.all(Object.keys(j.packs).filter(k => k !== 'calls').map(k => get(k).catch(() => {}))); return true;
    })().catch(() => { delete this.sets[w]; return false; });
    return st.ready;
  },
  find(k, only) { const st = this.sets[this.as]; if (!st || !st.idx) return null; for (const p in st.idx) if ((!only || p === only) && Object.hasOwn(st.idx[p], k) && st.bin[p]) { const [a, n, first] = st.idx[p][k]; return { blob: st.bin[p].slice(a, a + n, 'audio/mpeg'), first }; } return null; },
  name(n) { const w = n.trim().split(/\s+/), c = w.map(x => this.find(this.norm(x), 'names')); return c.length && c.every(Boolean) ? c : c[0] ? [c[0]] : null; }, // "Uncle Bob", or just "Mike" from "Mike Smith"
  // the clips for one piece of a line, or null if it was never recorded
  clips(t) { for (this.as of new Set([this.who, 'holly'])) { const c = this.match(t); if (c) return c; } return null; },
  match(t) {
    const call = t.match(/^([A-Z])\.\.\. (\d+)!?$/);
    if (call) { const n = +call[2], c = colOf(n), whole = LETTERS === 'SANTA' && this.find(('santa'[c] + (c === 1 || c === 4 ? c : '') + n).toLowerCase()); if (whole) return [whole]; const a = this.find('letter' + call[1].toLowerCase()), b = this.find('n' + n); return a && b ? [a, b] : null; }
    const same = this.find(this.norm(t)); if (same && !same.first) return [same];
    const people = this.names().filter(n => n && t.includes(n)).sort((a, b) => b.length - a.length);
    for (const n of people) {
      const w = t.split(n), who = this.name(n), ways = [w.join('{name}'), ...w.slice(1).map((_, i) => w.slice(0, i + 1).join(n) + '{name}' + w.slice(i + 1).join(n))]; // (somebody will sign up as "Santa")
      for (const x of ways) {
        const k = this.norm(x), named = who && this.find(k + '+'); if (named) return [...who, named];
        const any = this.find(k); if (any) return any.first && who ? [...who, any] : [any];
      }
    }
    return people.includes(t) ? this.name(t) : same ? [same] : null;
  },
  halt: null, // cuts the clip that's playing short
  play(clip, rate) {
    return new Promise(done => {
      const url = URL.createObjectURL(clip.blob), a = this.now = new Audio(url); let over = false; a.playbackRate = rate; a.preservesPitch = true;
      const end = () => { if (over) return; over = true; clearTimeout(guard); this.halt = null; URL.revokeObjectURL(url); done(); }, guard = setTimeout(end, 2500 + (clip.blob.size / 4500) * 1000 / rate); // in case the browser never says it ended
      this.halt = () => { a.pause(); end(); }; a.onended = end; a.onerror = end; a.play().catch(end);
    });
  },
};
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
  get busy() { return this.pending > 0; }, // the elf's chatter doesn't count: the game never waits for a joke
  chatter: 0, cut: 0,
  get talking() { return this.pending + this.chatter > 0; },
  // a real call is coming: drop whatever joke is being told, mid-word if needed
  hush() { if (!this.chatter) return; this.cut++; if (this.joking) { if (Rec.halt) Rec.halt(); if ('speechSynthesis' in window) speechSynthesis.cancel(); } },
  chat(text, rate = 1) {
    const parts = [].concat(text).filter(Boolean).map(t => Season.fix(t)), mine = this.cut;
    if (!this.on || !parts.length || !(Rec.wanted || 'speechSynthesis' in window)) return Promise.resolve();
    this.chatter++;
    const run = this.queue.then(async () => { if (this.cut !== mine) return; this.joking = true; try { await this._line(parts, rate, () => this.cut !== mine); } finally { this.joking = false; } });
    this.queue = run.catch(() => {});
    return run.finally(() => { this.chatter--; this.chatAt = Date.now(); });
  },
  // text: one line, or a list of pieces to say one after another
  say(text, rate = 1) {
    const parts = [].concat(text).filter(Boolean).map(t => Season.fix(t));
    if (!this.on || !parts.length || !(Rec.wanted || 'speechSynthesis' in window)) return Promise.resolve();
    this.hush(); this.pending++;
    const run = this.queue.then(() => this._line(parts, rate));
    this.queue = run.catch(() => {});
    return run.finally(() => {
      this.pending--;
      if (!this.pending) { this.idleAt = Date.now(); if (this.onIdle) this.onIdle(); }
    });
  },
  async _line(parts, rate, stop = () => false) {
    const late = ms => new Promise(r => setTimeout(r, ms, false)), browser = 'speechSynthesis' in window;
    if (!Rec.wanted || !(await Promise.race([Rec.load(), late(9000)]))) return browser ? this._speak(parts.join(' '), rate) : null;
    if (parts.some(t => !Rec.clips(t))) await Promise.race([Promise.all(Object.values(Rec.sets).map(s => s.ready.then(() => s.rest))), late(5000)]);
    if (!this.voice) this.pick();
    for (const t of parts) {
      if (stop()) return;
      const c = Rec.clips(t);
      if (c) for (const x of c) { if (stop()) return; await Rec.play(x, rate); }
      else if (browser && this.isNatural(this.voice)) await this._speak(t, rate); // not recorded (your own insults): only a natural computer voice may read it
      // otherwise it's just shown on the screen: better quiet than a robot
    }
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
    return this.say([pre, `${LETTERS[colOf(n)]}... ${n}!`], speed >= 4 ? 1.3 : speed >= 2 ? 1.15 : 1);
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
// The elf's giggle: real recordings of kids laughing (public/laugh, credits in README and on /elf), never the same one twice in a row.
// Returns how long it lasts in seconds. Sound.laughing stays true while it plays (the music ducks under it).
const LAUGHS = { secs: [2.43, 2.2, 2.26, 1, 1.88, 1.5], data: [], bufs: [], last: -1 };
LAUGHS.secs.forEach((_, i) => { LAUGHS.data[i] = fetch(`/laugh/${i + 1}.mp3`).then(r => r.arrayBuffer()).catch(() => null); });
Sound.elfLaugh = function (vol = 0.55, pitch = 1) { // pitch > 1: faster and higher (the sugar rush)
  this.unlock(); const ctx = this.ctx; vol *= Sound.laughVol;
  let i; do { i = Math.floor(Math.random() * LAUGHS.secs.length); } while (i === LAUGHS.last); LAUGHS.last = i;
  // slowed down so it's low and sneaky, and it sags lower toward the end (only the sugar-rush elf is fast)
  const rate = (pitch > 1 ? 1 + (pitch - 1) * 0.5 : 0.78) * (0.98 + Math.random() * 0.05), total = LAUGHS.secs[i] / (rate * 0.96);
  (async () => {
    const raw = LAUGHS.bufs[i] || await LAUGHS.data[i]; if (!raw || !ctx) return;
    const buf = LAUGHS.bufs[i] = raw instanceof ArrayBuffer ? await ctx.decodeAudioData(raw) : raw;
    const src = ctx.createBufferSource(), g = ctx.createGain(), air = ctx.createBiquadFilter(); src.buffer = buf; src.playbackRate.setValueAtTime(rate * 1.06, ctx.currentTime); src.playbackRate.linearRampToValueAtTime(rate * 0.86, ctx.currentTime + total); g.gain.value = Math.min(1.3, vol * 1.7);
    air.type = 'highshelf'; air.frequency.value = 3500; air.gain.value = pitch > 1 ? 3 : -1; src.connect(air).connect(g).connect(ctx.destination);
    const d = ctx.createDelay(0.5), w = ctx.createGain(); d.delayTime.value = 0.13; w.gain.value = pitch > 1 ? 0.16 : 0.3; g.connect(d).connect(w).connect(ctx.destination); // a hint of room
    src.start();
  })().catch(() => {});
  this.laughing = true; clearTimeout(this.laughTimer); this.laughTimer = setTimeout(() => (this.laughing = false), (total + 0.5) * 1000);
  return total;
};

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
