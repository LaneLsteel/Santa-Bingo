// How-to-play walkthrough: shows right after someone joins, then plays itself step by step
// (a spotlight + bouncing arrow on each part of the phone screen). "I know how to play" closes it,
// Back/Next move by hand, and "❓ How to play" at the bottom plays it again any time.
const Tour = {
  KEY: 'santaBingoTourDone',
  i: 0,
  active: false,
  paused: false,
  el: null,
  timer: null,
  steps({ name = 'friend', kids = false, waiting = false } = {}) {
    return [
      { emoji: '🎅', title: `Welcome, ${esc(name)}!`, text: 'Here’s how to play Santa Bingo. It plays by itself, so just watch, or tap <b>I know how to play</b> to jump right in.' },
      { target: '.callbox', emoji: '🎱', title: 'The called ball',
        text: 'Every new ball shows up right here and on the big screen, and the caller reads it out loud. Only the newest one shows, so keep watching and listening!' },
      { target: '#card', arrowAt: 'demo', emoji: '👆', title: 'Tap to mark',
        text: kids
          ? 'When a number is called, it <b>glows</b> on your board. Tap it to mark it red! The ⭐ FREE space is already yours.'
          : 'When a called number is on your board, tap it to mark it red. Tap again to un-mark it. The ⭐ FREE space is already yours.' },
      { target: '#patLine', emoji: '🏆', title: 'How to win',
        text: 'This shows the pattern you need this round (like any line across, down or corner to corner). It can change every round, so check it!' },
      { target: '#bingoBtn', emoji: '📣', title: 'SANTA BINGO!',
        text: kids
          ? 'Got the pattern? This button lights up! <b>YELL “SANTA BINGO!” out loud</b>, then tap it. Real bingo = go pick a gift!'
          : 'Got the pattern? <b>YELL “SANTA BINGO!” out loud</b>, then tap this. Your winning line goes up on the big screen to be checked. No yell = no gift! And a fake bingo gets you roasted 🤡' },
      { target: '#reviewBtn', emoji: '📋', title: 'Missed a number?',
        text: 'Once per round you can put every called number on the big screen for 15 seconds, so you can catch up.' },
      { target: '#gifts', emoji: '🎁', title: 'Your gifts',
        text: 'Every real Santa Bingo = a gift! Your count shows up here.' },
      { emoji: '🧝', title: 'Psst… one more thing',
        text: 'Somewhere in this game lives a <b>Naughty Elf</b>. He’s sneaky, he giggles, and he <i>loves</i> mischief. If he ever visits you… trust us, you’ll know. 😈' },
      ...(waiting ? [{ target: '#waitRoom', emoji: '🎮', title: 'While you wait',
        text: 'Before the first ball, play <b>Pong</b> or <b>Tic-Tac-Toe</b> against the elf! It closes by itself when the game starts.' }] : []),
      { emoji: '🎄', title: 'That’s it!', text: 'Listen for the numbers, tap them, and YELL when you win.<br><small>Tap <b>❓ How to play</b> at the bottom any time to see this again.</small>', next: "Let's play! 🎅" },
    ];
  },
  seen() { try { return localStorage.getItem(this.KEY) === '1'; } catch { return false; } },
  start(opts) {
    if (this.active) return;
    if (typeof opts === 'string') opts = { name: opts };
    this.active = true; this.i = 0; this.paused = false; this.list = this.steps(opts || {});
    const el = document.createElement('div');
    el.className = 'tour';
    el.innerHTML = `
      <div class="tour-hole"></div>
      <div class="tour-arrow"></div>
      <div class="tour-bubble">
        <button class="tour-skip" type="button">I know how to play ✕</button>
        <div class="tour-emoji"></div>
        <h3 class="tour-title"></h3>
        <p class="tour-text"></p>
        <div class="tour-prog"><i></i></div>
        <div class="tour-dots"></div>
        <div class="tour-btns">
          <button class="btn ghost tour-back" type="button">◀</button>
          <button class="btn ghost tour-pause" type="button" title="Pause">⏸</button>
          <button class="btn green tour-next" type="button">Next ▶</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    this.el = el;
    el.querySelector('.tour-skip').onclick = () => this.end();
    el.querySelector('.tour-back').onclick = () => this.go(this.i - 1);
    el.querySelector('.tour-next').onclick = () => (this.i >= this.list.length - 1 ? this.end() : this.go(this.i + 1));
    el.querySelector('.tour-pause').onclick = () => this.togglePause();
    this.onMove = () => this.place();
    window.addEventListener('resize', this.onMove);
    window.addEventListener('scroll', this.onMove, true);
    this.go(0);
  },
  // how long each step stays up: enough time to read it (a bit longer for longer text)
  dur(s) { return Math.min(11000, 4200 + s.text.replace(/<[^>]+>/g, '').length * 38); },
  go(i) {
    this.i = Math.max(0, Math.min(i, this.list.length - 1));
    const s = this.list[this.i], el = this.el;
    el.querySelector('.tour-emoji').textContent = s.emoji;
    if (s.emoji === '🧝' && typeof ElfShow !== 'undefined') ElfShow.put(el.querySelector('.tour-emoji'), 'shh', { w: 170, view: { h: 3.15, y: 1.45 } });
    el.querySelector('.tour-title').innerHTML = s.title;
    el.querySelector('.tour-text').innerHTML = s.text;
    el.querySelector('.tour-dots').innerHTML = this.list.map((_, k) => `<i class="${k === this.i ? 'on' : ''}"></i>`).join('');
    el.querySelector('.tour-back').style.visibility = this.i === 0 ? 'hidden' : 'visible';
    el.querySelector('.tour-next').textContent = s.next || 'Next ▶';
    el.querySelector('.tour-skip').style.display = this.i === this.list.length - 1 ? 'none' : '';
    this.demo(s.arrowAt === 'demo');
    const t = s.target && document.querySelector(s.target);
    const visible = t && t.offsetParent !== null;
    el.classList.toggle('center', !visible);
    const b = el.querySelector('.tour-bubble');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    if (visible) {
      t.scrollIntoView({ block: 'center', behavior: 'instant' });
      requestAnimationFrame(() => this.place());
    } else this.place();
    this.schedule();
  },
  // auto-advance with a little progress bar
  schedule() {
    clearTimeout(this.timer);
    const bar = this.el.querySelector('.tour-prog i');
    bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth;
    if (this.paused) return;
    const ms = this.dur(this.list[this.i]);
    bar.style.transition = `width ${ms}ms linear`; bar.style.width = '100%';
    this.timer = setTimeout(() => { if (!this.active) return; this.i >= this.list.length - 1 ? this.end() : this.go(this.i + 1); }, ms);
  },
  togglePause() {
    this.paused = !this.paused;
    this.el.querySelector('.tour-pause').textContent = this.paused ? '▶' : '⏸';
    this.el.querySelector('.tour-pause').title = this.paused ? 'Keep playing' : 'Pause';
    this.schedule();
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
    if (!t || t.offsetParent === null) { hole.style.display = 'none'; arrow.style.display = 'none'; b.style.top = ''; b.style.bottom = ''; return; }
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
    clearTimeout(this.timer);
    try { localStorage.setItem(this.KEY, '1'); } catch {}
    this.demo(false);
    window.removeEventListener('resize', this.onMove);
    window.removeEventListener('scroll', this.onMove, true);
    this.el.remove(); this.el = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
};
