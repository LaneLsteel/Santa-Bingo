// The Naughty Elf: sneaks onto a phone, messes with one space, leaves a (very long) letter.
const ELF_LETTERS = [
  (n, deed, from) => `
    <p>Dear ${n},</p>
    <p>Hello! It is me, Jingleberry Q. Mischiefpants, Senior Associate Naughty Elf (Third Class, Probationary), reporting from the North Pole Department of Shenanigans, Sub-Office of Bingo Interference, Desk 47B, right next to the vending machine that only sells cocoa and regret.</p>
    <p>${from ? `I was sent here personally by <b>${from}</b>, who described you as "the perfect target" and "honestly kind of asking for it."` : 'Nobody sent me. I chose you. You looked like you were having too much fun.'}</p>
    <p>${deed}</p>
    <p>Now, you may be wondering, "Jingleberry, why would you do such a thing?" Great question. The answer is complicated and involves a reindeer named Gary, a lost bet, three gingerbread men in a trench coat, and a very strongly worded memo from Mrs. Claus about "elves touching other people's bingo boards." I did not read the memo. It was very long. Kind of like this letter.</p>
    <p>Speaking of long, did you know an average elf can read 12 words per minute, but only 4 if the words are about vegetables? Fun fact. You can use that at parties. You are at a party right now. Use it now. Actually, don't. Keep reading.</p>
    <p>While you are reading this, the bingo balls are still rolling. Just thought you should know. Probably nothing important got called. Probably.</p>
    <p>Anyway, rules are rules: now that I have visited you, YOU get to send me to someone else. Choose wisely. Or choose chaotically. I prefer chaotically.</p>
    <p>Warmest regards and sticky fingers,<br><b>Jingleberry Q. Mischiefpants</b> 🧝<br><small>P.S. I also ate one of your cookies. Not a real cookie. A browser cookie. It tasted like data.</small></p>`,
  (n, deed, from) => `
    <p>⚠️ OFFICIAL NOTICE OF ELF VISITATION ⚠️<br>Form NE-1225, Revision 7, To Be Read In Full</p>
    <p>To: ${n}<br>From: The Naughty Elf (name withheld for legal reasons, it's Kevin)<br>Re: Your Bingo Board${from ? `<br>Requested by: <b>${from}</b> (they paid me in candy canes, I am not ashamed)` : ''}</p>
    <p>Section 1. What Happened.<br>${deed}</p>
    <p>Section 2. Your Rights.<br>You have the right to remain festive. Anything you say can and will be repeated loudly at the dessert table. You have the right to a lawyer, but all the lawyers at the North Pole are just elves in tiny ties, and they are on my side.</p>
    <p>Section 3. Frequently Asked Questions.<br><b>Q:</b> Can I complain to Santa?<br><b>A:</b> Santa is busy. Santa is always busy. Santa has been "about to answer that email" since 1987.<br><b>Q:</b> Is this legal?<br><b>A:</b> Under North Pole Code §4.12(b), elves may perform "minor holiday mischief" on any board left unattended for more than 0 seconds.<br><b>Q:</b> Why is this letter so long?<br><b>A:</b> No reason. Definitely not to distract you while more numbers get called. That would be very naughty. Haha. Ha.</p>
    <p>Section 4. What Happens Next.<br>You must now pass me on to another player. Below is a list of people who have been suspiciously nice this year. Pick one. Ruin their night (a tiny bit).</p>
    <p>Section 5. Signature.<br>Signed with a candy-cane pen,<br><b>Kevin</b> 🧝 (Naughty Elf, Employee of the Month, Every Month, Because Nobody Else Applied)</p>`,
  (n, deed, from) => `
    <p>Psssst. ${n}. Hey. Down here. No, lower. LOWER. I'm an elf.</p>
    <p>Okay, don't freak out, and don't make it obvious, but I've just been on your bingo board. ${from ? `<b>${from}</b> sent me. I'm just a messenger. A tiny, sneaky messenger who also does crimes.` : 'Nobody sent me. I just wandered in. The door was open. The door is always open on a phone.'}</p>
    <p>${deed}</p>
    <p>Let me tell you a little about myself while you're here. My name is Twinkle McFumbleToes. I enjoy long walks on the snow, wrapping presents badly on purpose, and hiding Santa's reading glasses in the freezer. My hobbies include knitting tiny scarves for snowmen, competitive tinsel throwing, and this. Mostly this.</p>
    <p>My biggest fear is the Roomba at the North Pole. It knows what it did.</p>
    <p>My favorite bingo number is all of them, especially the ones you didn't mark. Did you know there are 75 bingo balls and I have personally licked 31 of them? Not these ones. Probably not these ones.</p>
    <p>Anyway, here's the deal. I'm too tired to walk home, so you have to send me to someone else. It's the law. Elf Law. Very strict. Very real. Look it up (do not look it up).</p>
    <p>Who's it gonna be? Someone who's winning? Someone smug? Someone who laughed when you got roasted? I support all choices equally, but I secretly hope you pick the smug one.</p>
    <p>Byeeee 💚<br><b>Twinkle McFumbleToes</b> 🧝<br><small>P.P.S. If you hear jingling behind you right now, that's not me. That's just the house. Probably.</small></p>`,
  (n, deed, from) => `
    <p>🎄 BREAKING NEWS FROM THE NORTH POLE 🎄</p>
    <p>This just in: local bingo player <b>${n}</b> has been visited by a Naughty Elf in what witnesses are calling "hilarious" and "honestly deserved." ${from ? `Sources confirm the elf was dispatched by <b>${from}</b>, who could not be reached for comment because they were laughing too hard.` : 'The elf acted alone. Investigators are calling it "a lone wolf situation, but smaller, and in pointy shoes."'}</p>
    <p>Our reporter on the scene says: ${deed}</p>
    <p>In other news, a reindeer was spotted at a drive-thru ordering "one of everything, extra carrots." Mrs. Claus has once again asked everyone to stop putting tinsel in the garbage disposal. And the Abominable Snowman has announced he is "actually pretty nice once you get to know him" and has started a podcast.</p>
    <p>Weather: 100% chance of snow, 80% chance of eggnog, and a 0% chance that ${n} saw that coming.</p>
    <p>Sports: The North Pole Penguins defeated the South Pole Polar Bears 3–2 in a game of hockey that nobody understood, because penguins and polar bears don't even live in the same place, which raises a lot of questions that we don't have time for.</p>
    <p>And finally: under ancient holiday tradition, the visited player must now choose the elf's next victim. Experts recommend choosing whoever has been smiling the most. Smiling is suspicious.</p>
    <p>Back to you in the studio.<br><b>Snowflake Newsington</b> 🧝, North Pole Action News</p>`,
  (n, deed, from) => `
    <p>🌟 1 out of 5 stars 🌟</p>
    <p>I recently stayed at <b>${n}'s bingo board</b> and I have complaints.${from ? ` It was recommended by <b>${from}</b>, who I will never trust again.` : ' I found it by smell.'}</p>
    <p>The spaces were small. The free space was not free, it was sticky. Nobody offered me cocoa, and the person holding the phone breathes with their mouth open. I could see everything. EVERYTHING.</p>
    <p>${deed}</p>
    <p>The bathroom situation: there was no bathroom. I made do. Do not mark N-41 with your bare finger.</p>
    <p>Would I come back? Absolutely. I already hid under the G column.</p>
    <p>Checkout was easy. Just pick the next poor soul below and I'll haunt their board instead.</p>
    <p>Reviewed by<br><b>Pickles Von Snoop</b> 🧝, Platinum Elite Trespasser</p>`,
  (n, deed, from) => `
    <p>Dear Diary,</p>
    <p>Today I broke into another bingo board. This one belongs to somebody called ${n}.${from ? ` <b>${from}</b> gave me the address and a cookie. I would have done it for half a cookie.` : ' Nobody told me to. I have a problem, Diary.'}</p>
    <p>${deed}</p>
    <p>Then I sat in the corner and watched them play. It was like watching a cow try to use a ladder. I felt feelings, Diary. Mostly gas.</p>
    <p>Mrs. Claus says I should "make friends" and "stop biting." I'm doing one of those.</p>
    <p>Tomorrow I'll be good. Tonight I'm going to somebody else's board, and ${n} has to pick whose. That's not my fault. That's teamwork.</p>
    <p>Love,<br><b>Me, Fizzy Tinkerpants</b> 🧝<br><small>P.S. Diary, if someone is reading this: they're reading my DIARY. How rude.</small></p>`,
  (n, deed, from) => `
    <p>☎️ Thank you for calling the North Pole Complaint Line.</p>
    <p>Your complaint is important to us. You are number <b>four million and six</b> in line.${from ? ` If you are calling about <b>${from}</b> sending an elf to your board, press 1. If you want revenge, press harder.` : ' If an elf showed up for no reason, that is called Tuesday.'}</p>
    <p>For ${n}, we have the following note on file: ${deed}</p>
    <p>To speak with Santa, hang up. To speak with a reindeer, moo. To hear these options in Elvish: jingle jingle, jangle, ding, HONK.</p>
    <p>Please hold. While you hold, please enjoy this music: 🎵 doo doo doo, somebody stepped in reindeer poo 🎵</p>
    <p>Our representatives have reviewed your case, laughed, and gone to lunch.</p>
    <p>To close this ticket, transfer the elf to another customer using the buttons below.</p>
    <p>Goodbye,<br><b>Brenda</b> 🧝, Elf Resources</p>`,
  (n, deed, from) => `
    <p>🍪 RECIPE: One Ruined Bingo Board 🍪<br><small>Serves: you right</small></p>
    <p><b>Ingredients:</b><br>1 ${n}, room temperature<br>1 bingo board, unattended<br>2 cups of mischief<br>A pinch of whatever is under my fingernails${from ? `<br>1 sneaky friend named <b>${from}</b>` : ''}</p>
    <p><b>Step 1.</b> Sneak in. Do not wipe your feet.</p>
    <p><b>Step 2.</b> ${deed}</p>
    <p><b>Step 3.</b> Stir with a sock. Any sock. You know which sock.</p>
    <p><b>Step 4.</b> Let ${n} sit and panic for 10 to 15 minutes, or until golden brown.</p>
    <p><b>Step 5.</b> Serve to another player while hot. (Buttons are below. Oven mitts are not provided.)</p>
    <p>Bon appétit,<br><b>Chef Crumbs LeStink</b> 🧝<br><small>Allergy warning: may contain nuts, glitter, and one of my teeth.</small></p>`,
  (n, deed, from) => `
    <p>⚖️ THE PEOPLE OF THE NORTH POLE vs. ${n} ⚖️</p>
    <p>All rise. No, not you. You stay there. The Honorable Judge Candy Cane is now in session, and he skipped breakfast.</p>
    <p>${from ? `The star witness, <b>${from}</b>, swears you did it. We never asked what "it" was.` : 'There are no witnesses. That has never stopped us before.'}</p>
    <p>Exhibit A: ${deed}</p>
    <p>Exhibit B is a sandwich. It isn't part of the case. Please stop looking at it.</p>
    <p>The jury (nine elves, two snowmen and a goose) talked it over for six seconds and found ${n} <b>GUILTY</b> of Being Easy to Mess With in the First Degree.</p>
    <p>Your sentence: choose who gets the elf next. No appeals. The goose has spoken.</p>
    <p>Court is adjourned,<br><b>Bailiff Nibbles</b> 🧝</p>`,
  (n, deed, from) => `
    <p>💌 To my dearest ${n},</p>
    <p>By the time you read this, I'll be gone. About four feet away. I have short legs.</p>
    <p>${from ? `It was <b>${from}</b> who brought us together. They said, "go bother that one." And I looked at you, chewing, staring at nothing, and I thought: yes. That one.` : 'I saw you from across the room, staring at a number that was called nine minutes ago, and I just knew.'}</p>
    <p>I left you something to remember me by. ${deed}</p>
    <p>I also left a smell. It isn't part of the prank. It's just what happens now. I'm on a diet of syrup.</p>
    <p>Don't cry for me. Don't call. Don't check behind the couch.</p>
    <p>Send me to somebody new. Somebody with snacks.</p>
    <p>Forever yours until the next board,<br><b>Romano Jinglebuns</b> 🧝</p>`,
];

function elfDeed(ev) {
  return elfDeedBase(ev); // (the doodle on their picture stays a secret)
}
function elfDeedBase(ev) {
  if (ev.idx === null) return 'I tried to mess with your board, but there was nothing to mess with, so I just licked your screen. You may want to wipe it. Or not. Your choice.';
  const label = labelOf(ev.num);
  return ev.action === 'steal'
    ? `I <b>STOLE your ${label}</b> right off your board! 😈 It's in my pocket now, next to a half-eaten candy cane, two jingle bells and a button I found under the couch. You might want to check if you still need it…`
    : `I <b>marked ${label}</b> on your board for you! You're welcome! 😇 Was ${label} actually called? Who knows! Not me! I can't read! Hopefully you check before you yell SANTA BINGO…`;
}

// kids mode: short and easy to read, and the elf never touches the board
function elfKidLetter(ev, myName) {
  return `<p style="font-size:20px;text-align:center"><b>Hee hee hee! 🧝</b></p>
    <p style="font-size:19px">Hi <b>${esc(myName)}</b>! I'm the Naughty Elf!${ev.fromName ? ` <b>${esc(ev.fromName)}</b> sent me!` : ''}</p>
    ${ev.kids && ev.insult ? `<p class="elfsays">“${esc(ev.insult)}”</p>` : ''}${ev.kids && ev.alias ? `<p style="font-size:19px">Your silly name is <b>${esc(ev.alias)}</b>!</p>` : ''}
    <p style="font-size:19px">I drew something silly on your picture on the big TV! 😜 Go look!</p>
    <p style="font-size:19px">Don't worry, your bingo board is safe. ✅</p>
    <p style="font-size:19px">Now YOU pick a friend to send me to! 👇</p>`;
}
function elfLetter(ev, myName) {
  let h = ev.letter; if (typeof h !== 'number') { h = 0; for (const ch of ev.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; }
  // his new name for you and his insult come from the server, which never uses the same one twice in a game
  return elfTag(ev, myName) + ELF_LETTERS[h % ELF_LETTERS.length](esc(ev.alias || myName), elfDeed(ev), ev.fromName ? esc(ev.fromName) : null);
}
function elfTag(ev, myName) {
  return (ev.alias ? `<p class="elfalias">✉️ To: <s>${esc(myName)}</s> <b>${esc(ev.alias)}</b></p>` : '') + (ev.insult ? `<p class="elfsays">“${esc(ev.insult)}”</p>` : '');
}

// ---------- 🎬 the animated elf ----------
// The cartoon elf (public/elf3d.js) loads quietly in the background. Until it's ready, or on a phone that can't do 3D,
// or in seasons with another mascot, everything falls back to the emoji.
const ElfShow = {
  loading: null, cast: new Set(),
  get wanted() { return typeof Season === 'undefined' || Season.key === 'christmas'; },
  get ready() { return this.wanted && !!window.Elf3D && window.Elf3D.ok; },
  load() {
    if (!this.wanted) return Promise.resolve(false);
    return this.loading || (this.loading = (async () => {
      try {
        const v = await fetch('/elf3d.v').then(r => r.text());
        await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/elf3d.js?v=' + v; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
        return this.ready;
      } catch { this.loading = null; return false; }
    })());
  },
  // swap the emoji inside el for the elf doing `clip`. Returns the actor, or null (the emoji stays).
  put(el, clip, { w = 180, h = w, view, turn, cls, who = 'elf', hold, keep } = {}) {
    if (!el || !this.ready) return null;
    const old = el.innerHTML, a = Elf3D.actor({ clip, view, turn, who, props: hold ? { R: hold } : null, onlost: () => { if (a && el.contains(a.el)) el.innerHTML = old; } });
    if (!a) return null;
    const size = x => typeof x === 'number' ? x + 'px' : x;
    a.el.style.cssText = `width:${size(w)};height:${size(h)};display:inline-block;vertical-align:bottom`; if (cls) a.el.classList.add(cls);
    this.cast.forEach(x => { if (x.dead) this.cast.delete(x); }); this.cast.add(a);
    if (!keep) el.textContent = ''; el.appendChild(a.el); return a;
  },
};
// put a character in as soon as the 3D is ready (the emoji shows until then); `still()` says whether it's still wanted
function elfWhenReady(el, clip, opts, still = () => true) { let a = ElfShow.put(el, clip, opts); if (!a) ElfShow.load().then(ok => { if (ok && el && el.isConnected && still()) a = ElfShow.put(el, clip, opts); }); return { stop: () => a && a.stop(), get actor() { return a; } }; }
const ELF_BALL = ['#d8262c', '#2f9e44', '#2563c9', '#e0901a', '#8b2fa8'];

// the full act on a phone: tiptoe in, "shhh", dart around, do the deed, laugh about it, leg it
function elfAct(cardEl, ev, onDeed) {
  return new Promise(resolve => {
    const size = Math.round(Math.min(230, Math.max(150, window.innerWidth * 0.46))), wait = ms => new Promise(r => setTimeout(r, ms));
    const box = document.createElement('div'); box.className = 'elfact'; box.style.cssText = `width:${size}px;height:${size}px`;
    document.body.appendChild(box);
    const a = ElfShow.put(box, 'sneak', { w: size, turn: 1.15, view: { h: 3.9, y: 1.4 } });
    if (!a) { box.remove(); return resolve(false); }
    const cells = [...cardEl.querySelectorAll('.cell[data-i]')], real = ev.idx === null ? null : cardEl.querySelector(`.cell[data-i="${ev.idx}"]`);
    const decoys = cells.filter(c => c !== real).sort(() => Math.random() - 0.5).slice(0, 3);
    let X = -size, Y = 0;
    // his feet land on the middle of the cell
    const at = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - size / 2, r.top + r.height / 2 - size * 0.84]; };
    const go = (x, y, ms, ease = 'linear') => { a.turn(x > X ? 1.15 : -1.15); box.style.transition = `transform ${ms}ms ${ease}`; box.style.transform = `translate(${x}px,${y}px)`; X = x; Y = y; return wait(ms); };
    const poke = el => { el.classList.add('elfwiggle'); setTimeout(() => el.classList.remove('elfwiggle'), 260); };
    let done = false; const deed = () => { if (!done) { done = true; onDeed(); } };
    (async () => {
      const [sx, sy] = decoys[0] ? at(decoys[0]) : at(cardEl);
      box.style.transform = `translate(${-size}px,${sy}px)`; Y = sy; await wait(40);
      Sound.elfLaugh(0.4); if (navigator.vibrate) navigator.vibrate([40, 60, 40, 60, 40]);
      await go(Math.min(sx, window.innerWidth * 0.5 - size / 2), sy, 1000);
      a.turn(0).play('shh'); await wait(850);
      a.play('run', { fade: 0.1 }); a.speed = 1.25;
      for (const d of decoys.slice(1)) { await go(...at(d), 300); poke(d); }
      if (real) {
        await go(...at(real), 320); a.speed = 1; a.turn(0.12);
        const steal = ev.action === 'steal', cs = getComputedStyle(real), rect = real.getBoundingClientRect();
        if (steal && ev.num) a.ball(labelOf(ev.num), ELF_BALL[colOf(ev.num)]);
        a.play(steal ? 'grab' : 'stamp', { fade: 0.1 });
        await wait(steal ? 560 : 450);
        real.classList.add('elfwiggle'); deed();
        const puff = document.createElement('div'); puff.className = 'elfpuff'; puff.textContent = steal ? '💨' : '💥';
        puff.style.left = (rect.left + rect.width / 2 - 20) + 'px'; puff.style.top = (rect.top + rect.height / 2 - 20) + 'px'; document.body.appendChild(puff); setTimeout(() => puff.remove(), 900);
        Sound.tone(steal ? 523 : 160, 0.2, 'triangle', 0.25); if (navigator.vibrate) navigator.vibrate(60);
        await wait(260); real.classList.remove('elfwiggle'); await wait(steal ? 900 : 950);
        const keep = steal && ev.num ? { R: 'ball' } : null;
        a.hold(keep).play(keep ? 'cheer' : 'laugh'); await wait(1050); a.play('run', { fade: 0.12, props: keep }); a.speed = 1.3;
      } else { // nothing to steal (or kids mode): just says hi
        await go(...at(cardEl.querySelector('.cell[data-i="12"]') || cardEl), 320); a.speed = 1; a.turn(0).play('wave'); deed(); await wait(1500); a.play('laugh'); await wait(1100); a.play('run', { fade: 0.12 }); a.speed = 1.3;
      }
      await go(window.innerWidth + 20, Y - 30, Math.max(350, (window.innerWidth - X) * 1.5));
    })().catch(() => {}).then(() => { deed(); a.stop(); box.remove(); resolve(true); });
  });
}
// the sugar-rush elf bouncing all over a board; returns a function that stops him
function elfSugarOn(cardEl, size) {
  if (!ElfShow.ready) return null;
  const box = document.createElement('div'); box.className = 'elfact'; box.style.cssText = `width:${size}px;height:${size}px`; document.body.appendChild(box);
  const a = ElfShow.put(box, 'sugar', { w: size, view: { h: 4.2, y: 1.6 } }); if (!a) { box.remove(); return null; }
  const hop = () => {
    const c = [...cardEl.querySelectorAll('.cell')]; if (!c.length) return; const r = c[Math.floor(Math.random() * c.length)].getBoundingClientRect(); if (!r.width) { box.style.opacity = 0; return; }
    box.style.opacity = 1; box.style.transition = 'transform .32s cubic-bezier(.3,1.4,.6,1)'; box.style.transform = `translate(${r.left + r.width / 2 - size / 2}px,${r.top + r.height / 2 - size * 0.86}px)`;
  };
  hop(); const iv = setInterval(hop, 480);
  return () => { clearInterval(iv); a.stop(); box.remove(); };
}

async function elfAnimate(cardEl, ev, onDeed) {
  let did = false; const once = () => { if (!did) { did = true; onDeed(); } };
  if (ElfShow.ready && await elfAct(cardEl, ev, once)) return;
  return elfEmojiAct(cardEl, ev, once);
}

// the elf darts around the board (a couple of fake-outs), does the deed fast, and runs off
function elfEmojiAct(cardEl, ev, onDeed) {
  return new Promise(resolve => {
    const elf = document.createElement('div');
    elf.className = 'elfwalker';
    elf.innerHTML = '<span class="bod">🧝</span><span class="loot"></span>';
    document.body.appendChild(elf);
    const cells = [...cardEl.querySelectorAll('.cell[data-i]')];
    const real = ev.idx === null ? null : cardEl.querySelector(`.cell[data-i="${ev.idx}"]`);
    const decoys = cells.filter(c => c !== real).sort(() => Math.random() - 0.5).slice(0, 3);
    const stops = [...decoys, real || cardEl];
    const at = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - 30, y: r.top + r.height / 2 - 40, r }; };
    const move = (x, y, ms) => { elf.style.transition = `left ${ms}ms ease-in-out, top ${ms}ms ease-in-out`; elf.style.left = x + 'px'; elf.style.top = y + 'px'; };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    elf.style.left = '-80px'; elf.style.top = (window.innerHeight - 120) + 'px';
    Sound.elfLaugh(0.4); // creepy giggle as he sneaks across the board
    if (navigator.vibrate) navigator.vibrate([40, 60, 40, 60, 40]);
    (async () => {
      await wait(30);
      for (let k = 0; k < stops.length; k++) {
        const p = at(stops[k]);
        move(p.x, p.y, k === 0 ? 450 : 220);
        await wait(k === 0 ? 460 : 230);
        elf.classList.add('busy');
        stops[k].classList.add('elfwiggle');
        await wait(k === stops.length - 1 ? 260 : 140); // fake-outs are quick, the real one barely longer
        stops[k].classList.remove('elfwiggle');
        elf.classList.remove('busy');
      }
      onDeed();
      const p = at(stops[stops.length - 1]);
      if (ev.action === 'steal' && ev.num) elf.querySelector('.loot').textContent = labelOf(ev.num);
      const puff = document.createElement('div');
      puff.className = 'elfpuff'; puff.textContent = '✨';
      puff.style.left = (p.r.left + p.r.width / 2 - 20) + 'px'; puff.style.top = (p.r.top + p.r.height / 2 - 20) + 'px';
      document.body.appendChild(puff);
      setTimeout(() => puff.remove(), 900);
      Sound.tone(ev.action === 'steal' ? 523 : 1047, 0.2, 'triangle', 0.2);
      // one more fake-out on the way out, then gone
      const last = at(decoys[0] || cardEl);
      move(last.x, last.y, 180); await wait(190);
      move(window.innerWidth + 80, p.y - 80, 380); await wait(400);
      elf.remove(); resolve();
    })();
  });
}
