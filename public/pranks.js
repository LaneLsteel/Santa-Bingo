// 🎁 Prank gifts: tap the gift at the top left of your phone and somebody else's screen gets wrapped, glittered, licked by a reindeer…
// All of them are quick: they clear by themselves after a few seconds, and right away when your bingo is being checked.
const Pranks = {
  KINDS: {
    wrap: ['🎁', 'Gift wrap', 'wrapped', "'s whole phone"], glitter: ['✨', 'Glitter bomb', 'glitter-bombed', ''], snow: ['☃️', 'Snowed in', 'buried', ' in snow'],
    lights: ['🎄', 'Tangled lights', 'tangled up', ' in Christmas lights'], flip: ['🙃', 'Upside down', 'flipped', ' upside down'], slobber: ['🦌', 'Reindeer lick', 'had a reindeer lick', "'s phone"],
    boxes: ['📦', 'Box in a box', 'sent a very important box to', ''], socks: ['🧦', 'Stinky socks', 'threw stinky socks at', ''], toot: ['💨', 'Whoopee cushion', 'put a whoopee cushion under', ''], cocoa: ['☕', 'Too much cocoa', 'gave too much cocoa to', ''],
  },
  MAX: 13000, seen: new Set(), cur: null, waiting: null, readyAt: 0, pick: null, send: null,
  tell(p) { const k = this.KINDS[p.kind]; return k ? `${k[0]} ${p.fromName} ${k[2]} ${p.toName}${k[3]}!` : ''; }, // for the big screen

  // ---------- getting one ----------
  // called with every update from the server
  update(s, busy) {
    if (s.pranks) this.readyAt = Date.now() + s.pranks.wait;
    if (s.me && s.me.pendingClaim) { this.waiting = null; if (this.cur) this.cur.end(true); return; }
    const p = s.prank; if (p && !this.seen.has(p.id)) { this.seen.add(p.id); this.waiting = { p, till: Date.now() + 20000 }; }
    this.busy = busy; this.next();
  },
  next() {
    const w = this.waiting; if (!w || this.cur) return;
    if (Date.now() > w.till) { this.waiting = null; return; }
    if (this.busy && this.busy()) { clearTimeout(this.t); this.t = setTimeout(() => this.next(), 700); return; } // wait until they've closed whatever is open
    this.waiting = null; this.show(w.p);
  },
  show(p) {
    if (!this.KINDS[p.kind]) return;
    document.querySelectorAll('.prankfrom').forEach(x => x.remove());
    const el = document.createElement('div'); el.className = 'prank ' + p.kind; document.body.appendChild(el);
    const me = this.cur = { p, el, off: [], over: false, end: quiet => {
      if (me.over) return; me.over = true; clearTimeout(cap); me.off.forEach(f => f()); this.cur = null;
      if (quiet) { el.remove(); return; }
      el.classList.add('gone'); setTimeout(() => el.remove(), 700); this.after(p);
    } };
    const cap = setTimeout(() => me.end(), this.MAX); // nobody is ever stuck
    if (navigator.vibrate) navigator.vibrate([60, 40, 60, 40, 200]);
    this[p.kind](el, me, p);
  },
  after(p) { // who did it, and a chance to get even
    const d = document.createElement('div'); d.className = 'prankfrom'; d.innerHTML = `<span>${this.KINDS[p.kind][0]} From <b>${esc(p.fromName)}</b>!</span><button class="btn small" type="button">😈 Get them back</button>`;
    document.querySelectorAll('.prankfrom').forEach(x => x.remove()); document.body.appendChild(d);
    d.querySelector('button').onclick = () => { d.remove(); this.go(p.from, null); }; setTimeout(() => d.remove(), 7000);
  },

  // ---------- things to rub off with a finger ----------
  scratch(el, me, paint, { r = 0.095, need = 0.5, dust, tick, hint } = {}) {
    const W = innerWidth, H = innerHeight, k = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), x = cv.getContext('2d');
    cv.width = W * k; cv.height = H * k; x.scale(k, k); paint(x, W, H); el.appendChild(cv);
    if (hint) { const h = document.createElement('div'); h.className = 'hint'; h.textContent = hint; el.appendChild(h); }
    const R = Math.max(26, Math.min(W, H) * r), cols = 12, rows = 20, hit = new Set(); let last = null;
    const at = e => {
      const p = { x: e.clientX, y: e.clientY }, a = last || p; x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = R * 2; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(p.x + 0.1, p.y); x.stroke();
      const n = Math.max(1, Math.ceil(Math.hypot(p.x - a.x, p.y - a.y) / (R / 2)));
      for (let i = 0; i <= n; i++) { const X = a.x + (p.x - a.x) * i / n, Y = a.y + (p.y - a.y) * i / n; for (let c = 0; c < cols; c++) for (let q = 0; q < rows; q++) if (Math.hypot((c + .5) * W / cols - X, (q + .5) * H / rows - Y) < R * 1.05) hit.add(c + q * cols); }
      last = p; if (tick) tick(); if (dust && Math.random() < 0.6) this.bits(el, p.x, p.y, dust);
      const h = el.querySelector('.hint'); if (h) h.remove(); if (hit.size > cols * rows * need) me.end();
    };
    el.addEventListener('pointerdown', e => { last = null; at(e); }); el.addEventListener('pointermove', e => { if (last && (e.buttons || e.pointerType !== 'mouse')) at(e); }); addEventListener('pointerup', this.up = () => { last = null; }); me.off.push(() => removeEventListener('pointerup', this.up));
    return cv;
  },
  bits(el, x, y, list) { // a few crumbs fly off
    for (let i = 0; i < 3; i++) { const b = document.createElement('i'); b.className = 'bit'; const c = list[Math.floor(Math.random() * list.length)]; if (/^#/.test(c)) b.style.background = c; else { b.textContent = c; b.style.fontSize = '18px'; } b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--x', (Math.random() * 160 - 80) + 'px'); b.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); el.appendChild(b); setTimeout(() => b.remove(), 900); }
  },
  noise(freq, dur, vol, q = 0.8, type = 'bandpass') {
    const c = Sound.ctx; if (!c || c.state !== 'running') return; const n = Math.ceil(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) * (Math.random() < 0.3 ? 1.6 : 0.7);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start();
  },
  every(ms, fn) { let t = 0; return () => { const n = performance.now(); if (n - t > ms) { t = n; fn(); } }; },

  wrap(el, me, p) {
    const looks = [['#c8102e', '#fff', '❄️'], ['#0f7a3d', '#ffe27a', '🎄'], ['#1f5fbf', '#e9f3ff', '⛄'], ['#7a2fa8', '#ffd1f2', '⭐']], [bg, fg, pic] = looks[Math.floor(Math.random() * looks.length)], rib = bg === '#c8102e' ? '#ffd23f' : '#e3122f';
    this.scratch(el, me, (x, W, H) => {
      x.fillStyle = bg; x.fillRect(0, 0, W, H); x.save(); x.globalAlpha = 0.28; x.strokeStyle = fg; x.lineWidth = 16; for (let i = -H; i < W + H; i += 54) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); } x.restore();
      x.font = '30px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let r = 0, y = 40; y < H + 30; y += 82, r++) for (let X = (r % 2) * 46 + 24; X < W + 30; X += 92) x.fillText(pic, X, y);
      // creases, so it looks like paper
      for (let i = 0; i < 12; i++) { const X = Math.random() * W, Y = Math.random() * H, g = x.createLinearGradient(X, Y, X + 60, Y + 40); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.48, 'rgba(255,255,255,.16)'); g.addColorStop(0.52, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X - 120, Y - 120, 300, 260); }
      const by = H * 0.36, cx = W / 2, gold = (a, b, c, d) => { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, '#0003'); g.addColorStop(0.5, '#fff6'); g.addColorStop(1, '#0003'); return g; };
      x.fillStyle = rib; x.fillRect(cx - 26, 0, 52, H); x.fillRect(0, by - 26, W, 52); x.fillStyle = gold(cx - 26, 0, cx + 26, 0); x.fillRect(cx - 26, 0, 52, H); x.fillStyle = gold(0, by - 26, 0, by + 26); x.fillRect(0, by - 26, W, 52);
      for (const s of [-1, 1]) { x.fillStyle = rib; x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, by); x.bezierCurveTo(cx + s * 40, by - 110, cx + s * 150, by - 90, cx + s * 120, by - 6); x.bezierCurveTo(cx + s * 100, by + 40, cx + s * 40, by + 20, cx, by); x.fill(); x.stroke(); x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(cx + s * 78, by - 34, 24, 16, s * -0.5, 0, 7); x.fill(); x.fillStyle = rib; x.beginPath(); x.moveTo(cx, by); x.lineTo(cx + s * 70, by + 120); x.lineTo(cx + s * 44, by + 112); x.lineTo(cx + s * 26, by + 130); x.closePath(); x.fill(); x.stroke(); }
      x.fillStyle = rib; x.beginPath(); x.ellipse(cx, by, 26, 22, 0, 0, 7); x.fill(); x.stroke();
      x.save(); x.translate(cx, H * 0.68); x.rotate(-0.06); x.fillStyle = '#fffaf0'; x.strokeStyle = '#b98a2e'; x.lineWidth = 4; const w = Math.min(300, W * 0.8); x.beginPath(); x.roundRect(-w / 2, -58, w, 116, 14); x.fill(); x.stroke(); x.fillStyle = '#7a1020'; x.font = '900 22px system-ui, sans-serif'; x.fillText('To: YOU', 0, -26); x.font = '900 26px system-ui, sans-serif'; x.fillText(('From: ' + p.fromName).slice(0, 22), 0, 6, w - 24); x.font = '800 15px system-ui, sans-serif'; x.fillStyle = '#1f7a3f'; x.fillText('👆 Scratch the paper off!', 0, 38); x.restore();
    }, { dust: [bg, fg, rib], tick: this.every(70, () => this.noise(2600 + Math.random() * 1800, 0.11, 0.35)) });
  },
  glitter(el, me) {
    const C = ['#ff4fa3', '#ffd23f', '#4fd1ff', '#b36bff', '#ffffff', '#52e0a4', '#ff7a3d'];
    this.scratch(el, me, (x, W, H) => {
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#d63a8c'); g.addColorStop(0.5, '#c79a1e'); g.addColorStop(1, '#7b3fc4'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0, n = W * H / 26; i < n; i++) { x.globalAlpha = 0.45 + Math.random() * 0.55; x.fillStyle = C[Math.floor(Math.random() * C.length)]; const s = 1.5 + Math.random() * 3.6; x.save(); x.translate(Math.random() * W, Math.random() * H); x.rotate(Math.random() * 3); x.fillRect(-s / 2, -s / 2, s, s * (0.5 + Math.random() * 0.6)); x.restore(); } x.globalAlpha = 1;
    }, { dust: C, need: 0.46, hint: '✨ GLITTER! Wipe it off! ✨', tick: this.every(120, () => Sound.tone(1800 + Math.random() * 2400, 0.12, 'sine', 0.05)) });
    for (let i = 0; i < 26; i++) { const s = document.createElement('b'); s.className = 'twinkle'; s.textContent = '✦'; s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;font-size:${14 + Math.random() * 26}px;animation-delay:${-Math.random() * 1.4}s`; el.appendChild(s); }
  },
  snow(el, me) {
    this.scratch(el, me, (x, W, H) => {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#dbeaf8'); g.addColorStop(1, '#ffffff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 170; i++) { const X = Math.random() * W, Y = Math.random() * H, r = 18 + Math.random() * 50, q = x.createRadialGradient(X - r * .3, Y - r * .4, 2, X, Y, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.7, 'rgba(226,238,250,.5)'); q.addColorStop(1, 'rgba(170,196,224,0)'); x.fillStyle = q; x.fillRect(X - r, Y - r, r * 2, r * 2); }
      x.font = '92px serif'; x.textAlign = 'center'; x.fillText('☃️', W * 0.5, H * 0.82);
    }, { dust: ['#ffffff', '❄️'], hint: '❄️ Dig yourself out! ❄️', tick: this.every(90, () => this.noise(900, 0.14, 0.22, 0.5)) });
    for (let i = 0; i < 22; i++) { const f = document.createElement('b'); f.className = 'flake'; f.textContent = '❄'; f.style.cssText = `left:${Math.random() * 100}%;font-size:${14 + Math.random() * 18}px;animation-delay:${-Math.random() * 4}s`; el.appendChild(f); }
  },
  slobber(el, me) {
    const H0 = innerHeight; this.noise(420, 0.7, 0.5, 2);
    const cv = this.scratch(el, me, (x, W, H) => {
      const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(178,214,140,.9)'); g.addColorStop(0.5, 'rgba(206,236,170,.86)'); g.addColorStop(1, 'rgba(160,200,120,.9)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) { const X = Math.random() * W, w = 8 + Math.random() * 26; x.fillStyle = 'rgba(235,250,210,.35)'; x.beginPath(); x.roundRect(X, Math.random() * H * .5, w, H * (.2 + Math.random() * .5), w / 2); x.fill(); }
      for (let i = 0; i < 60; i++) { const X = Math.random() * W, Y = Math.random() * H, r = 5 + Math.random() * 17; x.fillStyle = 'rgba(120,165,80,.35)'; x.beginPath(); x.arc(X + 2, Y + 3, r, 0, 7); x.fill(); x.fillStyle = 'rgba(220,245,190,.8)'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - r * .35, Y - r * .4, r * .25, 0, 7); x.fill(); }
      for (let i = 0; i < 16; i++) { x.strokeStyle = 'rgba(110,72,40,.8)'; x.lineWidth = 1.6; const X = Math.random() * W, Y = Math.random() * H; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + 16, Y - 14, X + 30, Y + Math.random() * 20); x.stroke(); } // reindeer hair. Sorry.
    }, { hint: '🦌 Eww! Wipe off the slobber!', need: 0.46, tick: this.every(150, () => this.noise(500 + Math.random() * 500, 0.13, 0.3, 4)) });
    cv.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: 'ease-out' });
    const t = document.createElement('div'); t.className = 'lick'; t.innerHTML = '<svg viewBox="0 0 100 220" width="46vw"><path d="M12 220V70C12 26 28 4 50 4s38 22 38 66v150z" fill="#ff7f97" stroke="#a83250" stroke-width="4"/><path d="M50 30v180" stroke="#d8506f" stroke-width="5" stroke-linecap="round"/></svg>'; el.appendChild(t);
    t.animate([{ transform: `translate(-50%, ${H0}px)` }, { transform: 'translate(-50%, -18vh)' }, { transform: `translate(-50%, ${H0}px)` }], { duration: 1500, easing: 'ease-in-out' }).onfinish = () => t.remove();
  },
  lights(el, me) { // tap every bulb; the board underneath still works
    const W = innerWidth, H = innerHeight, n = 9, C = ['#ff3b4e', '#ffd23f', '#39c463', '#3b9be8', '#ff7ad1'], P = [...Array(n)].map((_, i) => ({ x: W * (i % 2 ? 0.8 - Math.random() * .2 : 0.2 + Math.random() * .2), y: H * (0.09 + 0.84 * i / (n - 1)) }));
    let d = `M${W / 2} -20`; P.forEach((p, i) => { const q = P[i - 1] || { x: W / 2, y: -20 }; d += ` C${q.x + (i % 2 ? -W * .5 : W * .5)} ${q.y + 40} ${p.x + (i % 2 ? W * .4 : -W * .4)} ${p.y - 50} ${p.x} ${p.y}`; });
    el.innerHTML = `<svg width="${W}" height="${H}"><path d="${d}" fill="none" stroke="#0b3d1f" stroke-width="7"/><path d="${d}" fill="none" stroke="#1f8a48" stroke-width="3"/></svg><div class="hint">🎄 Pop all the bulbs!</div>` + P.map((p, i) => `<button type="button" class="bulb" style="left:${p.x}px;top:${p.y}px;--c:${C[i % 5]};animation-delay:${-i * .17}s"></button>`).join('');
    let left = n; el.querySelectorAll('.bulb').forEach(b => b.onpointerdown = () => { if (b.classList.contains('pop')) return; b.classList.add('pop'); this.bits(el, parseFloat(b.style.left), parseFloat(b.style.top), [b.style.getPropertyValue('--c').trim(), '#ffffff']); this.noise(3200, 0.09, 0.5); Sound.tone(1500 + left * 90, 0.12, 'sine', 0.12); if (!--left) me.end(); });
  },
  flip(el, me) {
    const g = document.getElementById('gameScreen'); el.innerHTML = '<div class="hint low">🙃 Merry Christmas from Australia!</div>'; g.classList.add('flipped'); this.noise(300, 0.5, 0.4, 1);
    const t = setTimeout(() => me.end(), 7000); me.off.push(() => { clearTimeout(t); g.classList.remove('flipped'); });
  },
  boxes(el, me) {
    const inside = ['🧦', 'a sock. Just one.'], prizes = [inside, ['🥔', 'a potato. You earned it.'], ['🪨', 'a lump of coal. Wow.'], ['🧻', 'one square of toilet paper.'], ['🍬', 'candy! It has been licked.'], ['🦷', 'a tooth. Not yours. Probably.'], ['💨', 'nothing! It was a toot.']], prize = prizes[Math.floor(Math.random() * prizes.length)]; let left = 5;
    const C = [['#c8102e', '#ffd23f'], ['#0f7a3d', '#ffffff'], ['#1f5fbf', '#ffd23f'], ['#7a2fa8', '#ffb3ec'], ['#d9820f', '#ffffff']];
    const draw = () => {
      const [a, b] = C[left - 1], w = 38 + left * 9; el.innerHTML = `<div class="hint">${left === 5 ? '📦 A gift! Tap to open!' : ['', 'So tiny!', 'Are you kidding?', 'Another box?!', 'Huh. A box.'][left]}</div><button type="button" class="box" style="width:${w}vmin"><svg viewBox="0 0 120 120"><rect x="14" y="48" width="92" height="64" rx="5" fill="${a}" stroke="#0005" stroke-width="3"/><rect x="51" y="48" width="18" height="64" fill="${b}"/><g class="lid"><rect x="7" y="32" width="106" height="22" rx="5" fill="${a}" stroke="#0005" stroke-width="3"/><rect x="51" y="32" width="18" height="22" fill="${b}"/><path d="M60 32C42 4 20 12 34 28C40 33 52 33 60 32C68 33 80 33 86 28C100 12 78 4 60 32Z" fill="${b}" stroke="#0004" stroke-width="3"/></g></svg></button>`;
      el.querySelector('.box').onpointerdown = e => { const r = e.currentTarget; if (r.dataset.o) return; r.dataset.o = 1; r.classList.add('open'); this.noise(1500, 0.16, 0.45); Sound.tone(300 + (6 - left) * 110, 0.14, 'triangle', 0.2); setTimeout(() => { if (me.over) return; if (--left) draw(); else { el.innerHTML = `<div class="prize"><span>${prize[0]}</span>It’s ${prize[1]}</div>`; Sound.piano('sad', 0.6); setTimeout(() => me.end(), 1900); } }, 330); };
    }; draw();
  },
  socks(el, me) { // flick them off; the board underneath still works
    const W = innerWidth, H = innerHeight, n = 7; let left = n; el.innerHTML = '<div class="hint">🧦 Pee-yew! Flick them off!</div>';
    for (let i = 0; i < n; i++) setTimeout(() => {
      if (me.over) return; const s = document.createElement('button'); s.type = 'button'; s.className = 'sock'; const c = ['#c8102e', '#1f7a3f', '#3b6fd4', '#8a5a2b', '#7a7a7a'][i % 5];
      s.innerHTML = `<svg viewBox="0 0 100 120"><path d="M34 6h34l4 62 20 14c12 10 4 30-14 28L42 104C28 100 28 88 32 74z" fill="${c}" stroke="#0006" stroke-width="3" stroke-linejoin="round"/><path d="M33 6h36l1 16H33z" fill="#fff" stroke="#0004" stroke-width="2"/><path d="M34 40h37M34 54h38" stroke="#fff9" stroke-width="6"/><path d="M80 90c6 4 6 12-2 14" stroke="#0005" stroke-width="3" fill="none"/><path d="M20 30c-8-8 6-12 0-20M88 40c-6-8 8-12 2-22" stroke="#9fc23a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
      s.style.left = W * (0.08 + 0.62 * ((i * 0.37) % 1)) + 'px'; s.style.top = H * (0.06 + 0.76 * i / n) + 'px'; s.style.setProperty('--r', (Math.random() * 80 - 40) + 'deg'); el.appendChild(s); this.noise(240, 0.12, 0.6, 1);
      s.onpointerdown = () => { if (s.classList.contains('fly')) return; s.style.setProperty('--fx', (Math.random() < .5 ? -1 : 1) * W * 1.1 + 'px'); s.classList.add('fly'); this.noise(700, 0.2, 0.3); setTimeout(() => s.remove(), 500); if (!--left) me.end(); };
    }, i * 170);
  },
  tootSound() {
    const c = Sound.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime, d = 0.18 + Math.random() * 0.5, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), b = 75 + Math.random() * 70;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(b * 1.25, t); for (let i = 1; i < 9; i++) o.frequency.linearRampToValueAtTime(b * (0.75 + Math.random() * 0.6), t + d * i / 8); l.type = 'square'; l.frequency.value = 24 + Math.random() * 16; lg.gain.value = 0.3;
    f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(420, t + d); f.Q.value = 5; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.02); g.gain.setValueAtTime(0.5, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    l.connect(lg).connect(g.gain); o.connect(f).connect(g).connect(c.destination); o.start(t); l.start(t); o.stop(t + d + .02); l.stop(t + d + .02);
  },
  toot(el, me) { // nothing is blocked. But every tap…
    el.innerHTML = '<div class="hint low">💨 Somebody left a whoopee cushion under your phone…</div>'; this.tootSound();
    const f = e => { this.tootSound(); this.bits(el, e.clientX, e.clientY, ['💨']); }; document.addEventListener('pointerdown', f, true); const t = setTimeout(() => me.end(), 11000); me.off.push(() => { document.removeEventListener('pointerdown', f, true); clearTimeout(t); });
  },
  cocoa(el, me) {
    const g = document.getElementById('gameScreen'); g.classList.add('woozy'); el.innerHTML = '<div class="hint low">☕ Whoa… too much hot cocoa…</div>' + [...Array(9)].map(() => `<b class="mallow" style="left:${Math.random() * 92}%;animation-delay:${-Math.random() * 5}s"></b>`).join('');
    const t = setTimeout(() => me.end(), 8000); me.off.push(() => { clearTimeout(t); g.classList.remove('woozy'); });
  },

  // ---------- sending one ----------
  open(s) {
    if (!s.pranks) return; const m = document.getElementById('giftModal'), wait = () => Math.max(0, Math.ceil((this.readyAt - Date.now()) / 1000)); this.pick = null;
    m.innerHTML = `<div class="box"><h2>Send a silly gift!</h2><button class="btn gold" id="gmRandom" type="button">🎲 Surprise somebody!</button><div class="gmw" id="gmWait"></div>
      <p>…or pick the gift:</p><div class="gmk">${Object.entries(this.KINDS).map(([k, v]) => `<button type="button" data-k="${k}"><span>${v[0]}</span>${v[1]}</button>`).join('')}</div>
      <p>…and who gets it:</p><div class="gmp">${s.pranks.people.slice().sort((a, b) => a.name.localeCompare(b.name)).map(p => `<button type="button" class="btn small" data-p="${p.id}">${esc(p.name)}</button>`).join('') || 'Nobody else is here yet!'}</div>
      <button class="btn ghost" id="gmClose" type="button">Back to my board</button></div>`;
    const tick = () => { const w = wait(); document.getElementById('gmWait').textContent = w ? `Your next gift is being wrapped… ${w}s` : ''; m.querySelectorAll('#gmRandom, .gmp button').forEach(b => { b.disabled = w > 0; }); }; tick(); clearInterval(this.iv); this.iv = setInterval(tick, 300);
    const close = () => { clearInterval(this.iv); m.classList.remove('show'); }; m.querySelector('#gmClose').onclick = close; m.onclick = e => { if (e.target === m) close(); };
    m.querySelector('.gmk').onclick = e => { const b = e.target.closest('button'); if (!b) return; this.pick = this.pick === b.dataset.k ? null : b.dataset.k; m.querySelectorAll('.gmk button').forEach(x => x.classList.toggle('on', x.dataset.k === this.pick)); };
    m.querySelector('#gmRandom').onclick = () => { close(); this.go('random', this.pick); }; m.querySelector('.gmp').onclick = e => { const b = e.target.closest('button'); if (b) { close(); this.go(b.dataset.p, this.pick); } };
    m.classList.add('show');
  },
  async go(to, kind) {
    try { const r = await this.send({ targetId: to, kind }); this.readyAt = Date.now() + r.wait; toast(`${this.KINDS[r.kind][0]} Your “${this.KINDS[r.kind][1]}” is on its way to ${r.to}! 😈`); Sound.piano('jingle', 0.35); }
    catch (e) { toast(e.message); }
  },
};
