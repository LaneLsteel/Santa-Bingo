// Shared helpers for every Santa Bingo screen
const LETTERS = 'SANTA';
const colOf = n => Math.floor((n - 1) / 15);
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
