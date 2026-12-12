// Quick-start tour for first-time players: a spotlight + bouncing arrow on each part of the phone screen.
// Shown once per phone (saved in localStorage). "❓ How to play" plays it again any time.
const Tour = {
  KEY: 'santaBingoTourDone',
  i: 0,
  active: false,
  el: null,
  steps(name) {
    return [
      { emoji: '🎅', title: `Welcome, ${esc(name)}!`, text: 'Want a quick 30-second tour of how to play Santa Bingo?', next: 'Show me! 🎄' },
      { target: '.callbox', emoji: '🎱', title: 'The called ball',
        text: 'Every new ball shows up right here (and on the big screen). Only the newest one shows, so keep watching and listening!' },
      { target: '#card', arrowAt: 'demo', emoji: '👆', title: 'Tap to mark',
        text: 'When a called number is on your board, tap it to mark it red. Tap again to un-mark it. The ⭐ FREE space is already yours.' },
      { target: '#patLine', emoji: '🏆', title: 'How to win',
        text: 'This shows the pattern you need this round. It can change every round, so check it!' },
      { target: '#bingoBtn', emoji: '📣', title: 'SANTA BINGO!',
        text: 'Got the pattern? <b>YELL “SANTA BINGO!” out loud</b>, then tap this. No yell = no gift! Marked a number that was never called? Get ready to be roasted 🤡' },
      { target: '#reviewBtn', emoji: '📋', title: 'Missed a number?',
        text: 'Once per round you can put every called number on the big screen for 15 seconds, so everyone can catch up.' },
      { target: '#gifts', emoji: '🎁', title: 'Your gifts',
        text: 'Every real Santa Bingo = go pick a gift! Your count shows up here.' },
      { emoji: '🧝', title: 'One more thing…',
        text: 'Watch out for the <b>Naughty Elf</b>! It might sneak onto your board and steal a mark. Check your board before you yell!<br><small>Tap <b>❓ How to play</b> at the bottom any time to see this again.</small>',
        next: "Let's play! 🎅" },
    ];
  },
  seen() { try { return localStorage.getItem(this.KEY) === '1'; } catch { return false; } },
  start(name) {
    if (this.active) return;
    this.active = true; this.i = 0; this.list = this.steps(name || 'friend');
    const el = document.createElement('div');
    el.className = 'tour';
    el.innerHTML = `
      <div class="tour-hole"></div>
      <div class="tour-arrow"></div>
      <div class="tour-bubble">
        <button class="tour-skip" type="button">Skip tour ✕</button>
        <div class="tour-emoji"></div>
        <h3 class="tour-title"></h3>
        <p class="tour-text"></p>
        <div class="tour-dots"></div>
        <div class="tour-btns">
          <button class="btn ghost tour-back" type="button">◀ Back</button>
          <button class="btn green tour-next" type="button">Next ▶</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    this.el = el;
    el.querySelector('.tour-skip').onclick = () => this.end();
    el.querySelector('.tour-back').onclick = () => this.go(this.i - 1);
    el.querySelector('.tour-next').onclick = () => (this.i >= this.list.length - 1 ? this.end() : this.go(this.i + 1));
    this.onMove = () => this.place();
    window.addEventListener('resize', this.onMove);
    window.addEventListener('scroll', this.onMove, true);
    this.go(0);
  },
  go(i) {
    this.i = Math.max(0, Math.min(i, this.list.length - 1));
    const s = this.list[this.i], el = this.el;
    el.querySelector('.tour-emoji').textContent = s.emoji;
    el.querySelector('.tour-title').innerHTML = s.title;
    el.querySelector('.tour-text').innerHTML = s.text;
    el.querySelector('.tour-dots').innerHTML = this.list.map((_, k) => `<i class="${k === this.i ? 'on' : ''}"></i>`).join('');
    el.querySelector('.tour-back').style.visibility = this.i === 0 ? 'hidden' : 'visible';
    el.querySelector('.tour-next').textContent = s.next || (this.i === this.list.length - 1 ? 'Done' : 'Next ▶');
    el.querySelector('.tour-skip').style.display = this.i === this.list.length - 1 ? 'none' : '';
    this.demo(s.arrowAt === 'demo');
    const t = s.target && document.querySelector(s.target);
    el.classList.toggle('center', !t);
    const b = el.querySelector('.tour-bubble');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    if (t) {
      t.scrollIntoView({ block: 'center', behavior: 'instant' });
      requestAnimationFrame(() => this.place());
    } else this.place();
  },
  // show a pretend tap on one empty space so new players see what "marking" looks like
  demo(on) {
    document.querySelectorAll('.tour-demo').forEach(c => c.classList.remove('tour-demo'));
    this.demoCell = null;
    if (!on) return;
    const cells = [...document.querySelectorAll('#card .cell[data-i]:not(.on)')];
    this.demoCell = cells.find(c => c.dataset.i === '6') || cells[0] || null;
    if (this.demoCell) this.demoCell.classList.add('tour-demo');
  },
  place() {
    if (!this.active) return;
    const s = this.list[this.i], el = this.el;
    const hole = el.querySelector('.tour-hole'), arrow = el.querySelector('.tour-arrow'), b = el.querySelector('.tour-bubble');
    const t = s.target && document.querySelector(s.target);
    if (!t) { hole.style.display = 'none'; arrow.style.display = 'none'; b.style.top = ''; b.style.bottom = ''; return; }
    const r = t.getBoundingClientRect(), pad = 8;
    Object.assign(hole.style, { display: 'block', left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
    const aim = (s.arrowAt === 'demo' && this.demoCell) ? this.demoCell.getBoundingClientRect() : r;
    const H = window.innerHeight, below = r.top + r.height / 2 < H / 2; // target in top half → bubble goes under it
    arrow.style.display = 'block';
    arrow.textContent = below ? '👆' : '👇';
    arrow.className = 'tour-arrow ' + (below ? 'up' : 'down');
    arrow.style.left = aim.left + aim.width / 2 - 28 + 'px';
    if (below) {
      arrow.style.top = (s.arrowAt === 'demo' ? aim.bottom - 10 : r.bottom + pad + 4) + 'px';
      b.style.bottom = ''; b.style.top = Math.min(H - b.offsetHeight - 10, (s.arrowAt === 'demo' ? aim.bottom + 50 : r.bottom + pad + 66)) + 'px';
    } else {
      arrow.style.top = (s.arrowAt === 'demo' ? aim.top - 52 : r.top - pad - 62) + 'px';
      b.style.top = ''; b.style.bottom = Math.min(H - b.offsetHeight - 10, H - r.top + pad + 66) + 'px';
    }
  },
  end() {
    if (!this.active) return;
    this.active = false;
    try { localStorage.setItem(this.KEY, '1'); } catch {}
    this.demo(false);
    window.removeEventListener('resize', this.onMove);
    window.removeEventListener('scroll', this.onMove, true);
    this.el.remove(); this.el = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
};
