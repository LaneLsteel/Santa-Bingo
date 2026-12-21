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
  },
  status(t) { document.getElementById('mgStatus').innerHTML = t; },

  // ---------- Pong ----------
  pong() {
    const area = document.getElementById('mgArea');
    area.innerHTML = '<canvas id="mgCanvas"></canvas>';
    const cv = document.getElementById('mgCanvas'), ctx = cv.getContext('2d');
    const W = Math.min(area.clientWidth || 340, 420), H = Math.round(W * 1.35), dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.scale(dpr, dpr);
    const PW = W * 0.26, PH = 12;
    const s = { you: 0, elf: 0, px: W / 2, ex: W / 2, bx: W / 2, by: H / 2, vx: 0, vy: 0, wait: performance.now() + 900, over: false };
    const serve = dir => { s.bx = W / 2; s.by = H / 2; const a = (Math.random() - 0.5) * 1.1; const sp = H * 0.0068; s.vx = Math.sin(a) * sp; s.vy = Math.cos(a) * sp * dir; s.wait = performance.now() + 700; };
    serve(1);
    const move = e => { const r = cv.getBoundingClientRect(); const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; s.px = Math.max(PW / 2, Math.min(W - PW / 2, x)); if (e.cancelable) e.preventDefault(); };
    cv.addEventListener('touchstart', move, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('mousemove', move);
    this.status(`You <b>0</b> · <b>0</b> Elf 🧝`);
    const step = t => {
      if (this.open !== 'pong') return;
      // elf paddle: follows the ball, but a little slow (so you can beat him)
      const target = s.vy < 0 ? s.bx : W / 2;
      s.ex += Math.max(-W * 0.0085, Math.min(W * 0.0085, (target - s.ex) * 0.09));
      if (!s.over && t > s.wait) {
        s.bx += s.vx; s.by += s.vy;
        if (s.bx < 8 || s.bx > W - 8) { s.vx *= -1; s.bx = Math.max(8, Math.min(W - 8, s.bx)); }
        // your paddle (bottom)
        if (s.vy > 0 && s.by > H - 30 - 8 && s.by < H - 30 + PH && Math.abs(s.bx - s.px) < PW / 2 + 8) {
          s.vy = -Math.abs(s.vy) * 1.05; s.vx += (s.bx - s.px) / PW * 3.2; Sound.tone(660, 0.06, 'square', 0.08);
        }
        // elf paddle (top)
        if (s.vy < 0 && s.by < 30 + PH + 8 && s.by > 30 - 4 && Math.abs(s.bx - s.ex) < PW / 2 + 8) {
          s.vy = Math.abs(s.vy) * 1.03; s.vx += (s.bx - s.ex) / PW * 2.6; Sound.tone(440, 0.06, 'square', 0.08);
        }
        s.vx = Math.max(-W * 0.012, Math.min(W * 0.012, s.vx));
        if (s.by < -10) { s.you++; Sound.good(); serve(-1); }
        if (s.by > H + 10) { s.elf++; Sound.tone(200, 0.2, 'triangle', 0.12); serve(1); }
        this.status(`You <b>${s.you}</b> · <b>${s.elf}</b> Elf 🧝`);
        if (s.you >= 5 || s.elf >= 5) {
          s.over = true;
          if (s.you >= 5) { this.score.you++; Sound.fanfare(); this.status(`🎉 You beat the elf ${s.you}–${s.elf}! <button class="btn small green" id="mgAgain">Play again</button>`); }
          else { this.score.elf++; this.status(`🧝 The elf wins ${s.elf}–${s.you}… <button class="btn small green" id="mgAgain">Rematch!</button>`); }
          document.getElementById('mgAgain').onclick = () => this.start('pong');
        }
      }
      // draw
      ctx.fillStyle = '#0b3d2e'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#2a9d4a'; ctx.fillRect(s.ex - PW / 2, 30, PW, PH);
      ctx.fillStyle = '#d62828'; ctx.fillRect(s.px - PW / 2, H - 30, PW, PH);
      ctx.font = `${Math.round(W * 0.07)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🧝', s.ex, 30 - W * 0.05);
      ctx.fillText('🎄', s.bx, s.by); // the ball is a little Christmas tree
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  },

  // ---------- Tic-Tac-Toe ----------
  ttt() {
    const area = document.getElementById('mgArea');
    const b = Array(9).fill('');
    let turn = 'you', over = false;
    const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const winner = () => { for (const l of lines) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]], l }; return b.every(Boolean) ? { who: 'tie' } : null; };
    const draw = (win) => {
      area.innerHTML = `<div class="ttt">${b.map((v, i) => `<button data-i="${i}" class="${win && win.l && win.l.includes(i) ? 'win' : ''}">${v === 'you' ? '⭐' : v === 'elf' ? '🧝' : ''}</button>`).join('')}</div>`;
      area.querySelectorAll('button').forEach(btn => btn.onclick = () => play(+btn.dataset.i));
    };
    const finish = w => {
      over = true; draw(w);
      if (w.who === 'you') { this.score.you++; Sound.fanfare(); this.status('🎉 You win! <button class="btn small green" id="mgAgain">Play again</button>'); }
      else if (w.who === 'elf') { this.score.elf++; Sound.tone(200, 0.3, 'triangle', 0.12); this.status('🧝 Hee hee! The elf wins! <button class="btn small green" id="mgAgain">Rematch!</button>'); }
      else this.status('🤝 A tie! <button class="btn small green" id="mgAgain">Play again</button>');
      document.getElementById('mgAgain').onclick = () => this.start('ttt');
    };
    // the elf: wins if he can, blocks you most of the time, otherwise picks a random space
    const elfMove = () => {
      const free = b.map((v, i) => (v ? -1 : i)).filter(i => i >= 0);
      const finishing = who => { for (const l of lines) { const v = l.map(i => b[i]); if (v.filter(x => x === who).length === 2 && v.includes('')) return l[v.indexOf('')]; } return -1; };
      let i = finishing('elf');
      if (i < 0 && Math.random() < 0.7) i = finishing('you');
      if (i < 0 && !b[4] && Math.random() < 0.5) i = 4;
      if (i < 0) i = free[Math.floor(Math.random() * free.length)];
      b[i] = 'elf'; Sound.tone(523, 0.08, 'sine', 0.1);
      const w = winner(); if (w) return finish(w);
      turn = 'you'; this.status('Your turn ⭐'); draw();
    };
    const play = i => {
      if (over || turn !== 'you' || b[i]) return;
      b[i] = 'you'; Sound.tone(880, 0.08, 'sine', 0.1);
      const w = winner(); if (w) return finish(w);
      turn = 'elf'; this.status('The elf is thinking… 🤔'); draw();
      setTimeout(() => { if (this.open === 'ttt') elfMove(); }, 550 + Math.random() * 500);
    };
    draw(); this.status('Your turn ⭐');
  },
};
