// Waiting-room mini games (phones, before the first ball): Pong and Tic-Tac-Toe against the elf.
// The elf is beatable on purpose, so kids win plenty.
const MiniGames = {
  open: null, // 'pong' | 'ttt' | null
  score: { you: 0, elf: 0 },
  start(kind) {
    this.stop();
    this.open = kind;
    const m = document.getElementById('mgModal');
    m.classList.add('show');
    document.getElementById('mgTitle').textContent = kind === 'pong' ? '🏓 Pong vs the Elf' : '⭕ Tic-Tac-Toe vs the Elf';
    document.getElementById('mgHelp').textContent = kind === 'pong' ? 'Slide your finger to move your paddle. First to 5 wins!' : 'You are ⭐. Get 3 in a row before the elf 🧝 does!';
    if (kind === 'pong') this.pong(); else this.ttt();
  },
  stop() {
    this.open = null;
    cancelAnimationFrame(this.raf); this.raf = null;
    const m = document.getElementById('mgModal');
    if (m) m.classList.remove('show');
    const area = document.getElementById('mgArea');
    if (area) area.innerHTML = '';
    if (this.elf) this.elf.stop(); this.elf = null; clearInterval(this.iv);
  },
  status(t) { document.getElementById('mgStatus').innerHTML = t; },

  // ---------- Pong ----------
  pong() {
    const area = document.getElementById('mgArea');
    area.innerHTML = '<div class="mgpong"><canvas id="mgCanvas"></canvas><div class="mgelf"></div></div>';
    const cv = document.getElementById('mgCanvas'), ctx = cv.getContext('2d'), box = area.querySelector('.mgelf');
    const ES = 128, TOP = 92; // the elf stands behind the top edge, holding his paddle
    const W = Math.min(area.clientWidth || 340, 420), H = Math.round(Math.min(W * 1.3, window.innerHeight * 0.52)), dpr = window.devicePixelRatio || 1;
    area.querySelector('.mgpong').style.cssText = `width:${W}px;height:${H + TOP}px`; cv.style.top = TOP + 'px';
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.scale(dpr, dpr);
    const PW = W * 0.26, PH = 13, EY = 14, elf = this.elf = ElfShow.put(box, 'paddle', { w: ES, view: { h: 3.7, y: 1.42 } });
    if (!elf) { box.textContent = '🧝'; box.classList.add('flat'); }
    const s = { you: 0, elf: 0, px: W / 2, ex: W / 2, bx: W / 2, by: H / 2, vx: 0, vy: 0, wait: performance.now() + 900, over: false, spin: 0, trail: [], hit: 0, moodUntil: 0 };
    const mood = (clip, ms) => { if (elf) { elf.play(clip); s.moodUntil = performance.now() + ms; } };
    const serve = dir => { s.bx = W / 2; s.by = H / 2; const a = (Math.random() - 0.5) * 1.1; const sp = H * 0.0068; s.vx = Math.sin(a) * sp; s.vy = Math.cos(a) * sp * dir; s.wait = performance.now() + 1000; s.trail = []; };
    serve(1);
    const move = e => { const r = cv.getBoundingClientRect(); const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; s.px = Math.max(PW / 2, Math.min(W - PW / 2, x)); if (e.cancelable) e.preventDefault(); };
    cv.addEventListener('touchstart', move, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('mousemove', move);
    const score = () => this.status(`You <b>${s.you}</b> · <b>${s.elf}</b> Elf 🧝`); score();
    // the rink, painted once
    const bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr; const g = bg.getContext('2d'); g.scale(dpr, dpr);
    const ice = g.createLinearGradient(0, 0, 0, H); ice.addColorStop(0, '#bfe9ff'); ice.addColorStop(1, '#7cc4ee'); g.fillStyle = ice; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const x = (i * 97) % W, y = (i * 61) % H, a = (i % 7) * 0.4; g.beginPath(); g.arc(x, y, 24 + (i % 5) * 14, a, a + 0.7); g.stroke(); }
    g.strokeStyle = 'rgba(216,38,44,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(W / 2, H / 2, W * 0.14, 0, 7); g.stroke();
    const sn = g.createLinearGradient(0, 0, 0, 16); sn.addColorStop(0, '#fff'); sn.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sn; g.fillRect(0, 0, W, 16);
    const bar = (x, y, a, b) => { // a candy-striped paddle with a shadow
      ctx.fillStyle = 'rgba(20,60,90,.28)'; ctx.beginPath(); ctx.roundRect(x - PW / 2 + 2, y + 5, PW, PH, PH / 2); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.roundRect(x - PW / 2, y, PW, PH, PH / 2); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(x - PW / 2, y, PW, PH);
      ctx.fillStyle = a; for (let k = -1; k < PW / 14 + 1; k++) { ctx.beginPath(); ctx.moveTo(x - PW / 2 + k * 18, y + PH); ctx.lineTo(x - PW / 2 + k * 18 + 9, y + PH); ctx.lineTo(x - PW / 2 + k * 18 + 18, y); ctx.lineTo(x - PW / 2 + k * 18 + 9, y); ctx.fill(); }
      const sh = ctx.createLinearGradient(0, y, 0, y + PH); sh.addColorStop(0, 'rgba(255,255,255,.65)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, b); ctx.fillStyle = sh; ctx.fillRect(x - PW / 2, y, PW, PH); ctx.restore();
    };
    const puck = (x, y, r) => { // a shiny ornament that rolls
      ctx.fillStyle = 'rgba(20,60,90,.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + r * 0.75, r, r * 0.55, 0, 0, 7); ctx.fill(); ctx.save(); ctx.translate(x, y); ctx.rotate(s.spin); ctx.fillStyle = '#ffc22e'; ctx.beginPath(); ctx.roundRect(-r * 0.24, -r * 1.3, r * 0.48, r * 0.5, 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#d8262c'; ctx.fill(); ctx.clip(); ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = r * 0.22; ctx.beginPath(); for (let k = -4; k <= 4; k++) ctx.lineTo(k * r * 0.34, (k % 2 ? 1 : -1) * r * 0.2); ctx.stroke(); ctx.restore();
      const q = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.05, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.25, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(60,0,10,.45)'); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    };
    let was = performance.now();
    const step = t => {
      if (this.open !== 'pong') return;
      const f = Math.min(3, (t - was) / 16.7); was = t; // same speed on every phone
      // elf paddle: follows the ball, but a little slow (so you can beat him)
      const target = s.vy < 0 ? s.bx : W / 2, dx = Math.max(-W * 0.0085, Math.min(W * 0.0085, (target - s.ex) * 0.09)) * f;
      s.ex = Math.max(PW / 2, Math.min(W - PW / 2, s.ex + dx));
      if (elf) { elf.vx += ((dx / (W * 0.0085 * f)) - elf.vx) * 0.25; if (s.moodUntil && t > s.moodUntil && !s.over) { s.moodUntil = 0; elf.play('paddle'); } }
      box.style.transform = `translate(${s.ex - (elf ? ES / 2 : 24)}px,${elf ? TOP + EY - ES * 0.82 : TOP - 46}px)`;
      if (!s.over && t > s.wait) {
        s.bx += s.vx * f; s.by += s.vy * f; s.spin += s.vx * f * 0.08;
        s.trail.push([s.bx, s.by]); if (s.trail.length > 9) s.trail.shift();
        if (s.bx < 10 || s.bx > W - 10) { s.vx *= -1; s.bx = Math.max(10, Math.min(W - 10, s.bx)); }
        // your paddle (bottom)
        if (s.vy > 0 && s.by > H - 30 - 9 && s.by < H - 30 + PH && Math.abs(s.bx - s.px) < PW / 2 + 9) {
          s.vy = -Math.abs(s.vy) * 1.05; s.vx += (s.bx - s.px) / PW * 3.2; Sound.tone(660, 0.06, 'square', 0.08);
        }
        // elf paddle (top)
        if (s.vy < 0 && s.by < EY + PH + 9 && s.by > EY - 4 && Math.abs(s.bx - s.ex) < PW / 2 + 9) {
          s.vy = Math.abs(s.vy) * 1.03; s.vx += (s.bx - s.ex) / PW * 2.6; Sound.tone(440, 0.06, 'square', 0.08);
        }
        s.vx = Math.max(-W * 0.012, Math.min(W * 0.012, s.vx));
        if (s.by < -12) { s.you++; Sound.good(); mood('sad', 950); serve(-1); score(); }
        else if (s.by > H + 12) { s.elf++; Sound.tone(200, 0.2, 'triangle', 0.12); mood('cheer', 950); serve(1); score(); }
        if (s.you >= 5 || s.elf >= 5) {
          s.over = true; s.moodUntil = 0;
          if (s.you >= 5) { this.score.you++; Sound.fanfare(); if (elf) elf.play('sad'); this.status(`🎉 You beat the elf ${s.you}–${s.elf}! <button class="btn small green" id="mgAgain">Play again</button>`); }
          else { this.score.elf++; if (elf) elf.play('laugh'); Sound.elfLaugh(0.35); this.status(`🧝 The elf wins ${s.elf}–${s.you}… <button class="btn small green" id="mgAgain">Rematch!</button>`); }
          document.getElementById('mgAgain').onclick = () => this.start('pong');
        }
      }
      // draw
      ctx.drawImage(bg, 0, 0, W, H);
      s.trail.forEach(([x, y], i) => { ctx.fillStyle = `rgba(255,255,255,${i * 0.035})`; ctx.beginPath(); ctx.arc(x, y, 3 + i * 0.7, 0, 7); ctx.fill(); });
      bar(s.ex, EY, '#2f9e44', 'rgba(0,50,15,.4)'); bar(s.px, H - 30, '#d8262c', 'rgba(70,0,10,.4)');
      if (!s.over) puck(s.bx, s.by, 10);
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  },

  // ---------- Tic-Tac-Toe ----------
  ttt() {
    const area = document.getElementById('mgArea');
    area.innerHTML = `<div class="mgttt"><div class="ttt">${Array.from({ length: 9 }, (_, i) => `<button data-i="${i}"></button>`).join('')}</div><div class="mgelf"></div></div>`;
    const wrap = area.querySelector('.mgttt'), box = area.querySelector('.mgelf'), cells = [...area.querySelectorAll('.ttt button')], ES = 136;
    // he waits on top of the board, thinks, hops onto a square and stamps it
    const elf = this.elf = ElfShow.put(box, 'idle', { w: ES, view: { h: 3.8, y: 1.45 } }); wrap.classList.toggle('flat', !elf);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const go = (x, y, ms) => { box.style.transition = `transform ${ms}ms cubic-bezier(.35,0,.6,1)`; box.style.transform = `translate(${x}px,${y}px)`; return wait(ms); };
    const home = () => { const g = area.querySelector('.ttt'); return [g.offsetLeft + g.offsetWidth / 2 - ES / 2, g.offsetTop - ES * 0.86]; }, on = i => { const g = area.querySelector('.ttt'), c = cells[i]; return [g.offsetLeft + c.offsetLeft + c.offsetWidth / 2 - ES / 2, g.offsetTop + c.offsetTop + c.offsetHeight * 0.45 - ES * 0.86]; };
    box.style.transform = `translate(${home().join('px,')}px)`;
    const b = Array(9).fill('');
    let turn = 'you', over = false;
    const live = () => this.open === 'ttt' && wrap.isConnected;
    const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const winner = () => { for (const l of lines) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]], l }; return b.every(Boolean) ? { who: 'tie' } : null; };
    const mark = (i, who) => { b[i] = who; cells[i].textContent = who === 'you' ? '⭐' : '🧝'; cells[i].classList.add('in'); };
    const finish = w => {
      over = true; (w.l || []).forEach(i => cells[i].classList.add('win'));
      if (elf) elf.turn(0).play(w.who === 'you' ? 'sad' : w.who === 'elf' ? 'laugh' : 'idle');
      if (w.who === 'you') { this.score.you++; Sound.fanfare(); this.status('🎉 You win! <button class="btn small green" id="mgAgain">Play again</button>'); }
      else if (w.who === 'elf') { this.score.elf++; Sound.elfLaugh(0.35); this.status('🧝 Hee hee! The elf wins! <button class="btn small green" id="mgAgain">Rematch!</button>'); }
      else this.status('🤝 A tie! <button class="btn small green" id="mgAgain">Play again</button>');
      document.getElementById('mgAgain').onclick = () => this.start('ttt');
    };
    // the elf: wins if he can, blocks you most of the time, otherwise picks a random space
    const pick = () => {
      const free = b.map((v, i) => (v ? -1 : i)).filter(i => i >= 0);
      const finishing = who => { for (const l of lines) { const v = l.map(i => b[i]); if (v.filter(x => x === who).length === 2 && v.includes('')) return l[v.indexOf('')]; } return -1; };
      let i = finishing('elf');
      if (i < 0 && Math.random() < 0.7) i = finishing('you');
      if (i < 0 && !b[4] && Math.random() < 0.5) i = 4;
      return i < 0 ? free[Math.floor(Math.random() * free.length)] : i;
    };
    const elfMove = async () => {
      const i = pick();
      if (elf) {
        elf.play('think'); await wait(450 + Math.random() * 350); if (!live()) return;
        const [x, y] = on(i), [hx] = home(); elf.turn(x > hx + 8 ? 0.9 : x < hx - 8 ? -0.9 : 0).play('run', { fade: 0.08 }); await go(x, y, 330); if (!live()) return;
        elf.turn(0).play('stamp', { fade: 0.06 }); elf.speed = 1.35; await wait(340); if (!live()) return;
        mark(i, 'elf'); wrap.classList.add('thud'); setTimeout(() => wrap.classList.remove('thud'), 220); Sound.tone(150, 0.12, 'triangle', 0.22); await wait(260); if (!live()) return; elf.speed = 1;
        elf.turn(x > hx + 8 ? -0.9 : x < hx - 8 ? 0.9 : 0).play('run', { fade: 0.1 }); await go(...home(), 330); if (!live()) return; elf.turn(0).play('idle');
      } else { await wait(550 + Math.random() * 500); if (!live()) return; mark(i, 'elf'); Sound.tone(523, 0.08, 'sine', 0.1); }
      const w = winner(); if (w) return finish(w);
      turn = 'you'; this.status('Your turn ⭐');
    };
    cells.forEach(btn => { btn.onclick = () => {
      const i = +btn.dataset.i; if (over || turn !== 'you' || b[i]) return;
      mark(i, 'you'); Sound.tone(880, 0.08, 'sine', 0.1);
      const w = winner(); if (w) return finish(w);
      turn = 'elf'; this.status('The elf is thinking… 🤔'); elfMove();
    }; });
    this.status('Your turn ⭐');
  },
};
