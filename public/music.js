// Background Christmas music for the main screen, played live by the browser (no music files needed).
// Classic public-domain carols on a music box with sleigh bells. It gets quiet while the caller talks.
const Music = {
  on: (() => { try { return localStorage.getItem('santaBingoMusic') !== 'off'; } catch { return true; } })(),
  vol: (() => { try { const v = parseFloat(localStorage.getItem('santaBingoMusicVol')); return isNaN(v) ? 0.5 : v; } catch { return 0.5; } })(),
  duckWhen: () => false, // the main screen sets this (caller talking, bingo being checked…)
  playing: false,
  master: null,
  song: -1, order: [], events: [], ei: 0, songStart: 0, songEnd: 0,

  // "note:beats" ... R = rest. bpm = speed, beat = beats per bar (for the sleigh bells), up = shift in semitones
  SONGS: [
    { name: 'Jingle Bells', xmas: true, bpm: 150, beat: 4, up: 0, notes:
      'G4:1 E5:1 D5:1 C5:1 G4:3 G4:.5 G4:.5 G4:1 E5:1 D5:1 C5:1 A4:4 A4:1 F5:1 E5:1 D5:1 B4:4 G5:1 G5:1 F5:1 D5:1 E5:4 ' +
      'G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:3 A4:1 A4:1 F5:1 E5:1 D5:1 G5:1 G5:1 G5:1 G5:1 A5:1 G5:1 F5:1 D5:1 C5:4 ' +
      'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' +
      'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4' },
    { name: 'Deck the Halls', xmas: true, bpm: 132, beat: 4, up: 0, notes:
      'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 ' +
      'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 ' +
      'D5:1.5 E5:.5 F5:1 D5:1 E5:1.5 F5:.5 G5:1 D5:1 E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2 ' +
      'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5:1 D5:1 C5:2' },
    { name: 'We Wish You a Merry Christmas', xmas: true, bpm: 160, beat: 3, up: 12, notes:
      'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 ' +
      'D4:1 G4:1 G4:1 G4:1 F#4:2 F#4:1 G4:1 F#4:1 E4:1 D4:2 A4:1 B4:1 A4:1 G4:1 D5:1 D4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3' },
    { name: 'Joy to the World', xmas: true, bpm: 112, beat: 2, up: 12, notes:
      'C5:2 B4:1.5 A4:.5 G4:3 F4:1 E4:2 D4:2 C4:3 G4:1 A4:3 A4:1 B4:3 B4:1 C5:3 C5:1 ' +
      'C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1 C5:1 C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1 E4:1 E4:1 E4:1 E4:1 E4:.5 F4:.5 G4:3 ' +
      'F4:.5 E4:.5 D4:1 D4:1 D4:1 D4:.5 E4:.5 F4:3 E4:.5 D4:.5 C4:1 C5:2 A4:1 G4:1.5 F4:.5 E4:1 F4:1 E4:2 D4:2 C4:4' },
    // the rest of the year (all public domain)
    { name: 'Yankee Doodle', bpm: 150, beat: 4, up: 12, notes:
      'C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 D4:1 G3:1 C4:1 C4:1 D4:1 E4:1 C4:2 B3:2 ' +
      'C4:1 C4:1 D4:1 E4:1 F4:1 E4:1 D4:1 C4:1 B3:1 G3:1 A3:1 B3:1 C4:2 C4:2 ' +
      'A3:1.5 B3:.5 A3:1 G3:1 A3:1 B3:1 C4:2 G3:1.5 A3:.5 G3:1 F3:1 E3:2 G3:2 ' +
      'A3:1.5 B3:.5 A3:1 G3:1 A3:1 B3:1 C4:1 A3:1 G3:1 C4:1 B3:1 D4:1 C4:2 C4:2' },
    { name: 'Oh! Susanna', bpm: 140, beat: 4, up: 12, notes:
      'C4:.5 D4:.5 E4:1 G4:1 G4:1.5 A4:.5 G4:1 E4:1 C4:1.5 D4:.5 E4:1 E4:1 D4:1 C4:1 D4:3 ' +
      'C4:.5 D4:.5 E4:1 G4:1 G4:1.5 A4:.5 G4:1 E4:1 C4:1.5 D4:.5 E4:1 E4:1 D4:1 D4:1 C4:3 R:1 ' +
      'F4:2 A4:2 A4:1 A4:1 G4:1 G4:1 E4:1 C4:1 D4:3 ' +
      'C4:.5 D4:.5 E4:1 G4:1 G4:1.5 A4:.5 G4:1 E4:1 C4:1.5 D4:.5 E4:1 E4:1 D4:1 D4:1 C4:4' },
    { name: 'In the Hall of the Mountain King', spooky: true, bpm: 126, beat: 4, up: 0, notes:
      'A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:1 D#4:.5 B3:.5 D#4:1 D4:.5 Bb3:.5 D4:1 ' +
      'A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:.5 A4:.5 G4:.5 E4:.5 C4:.5 E4:.5 G4:2 ' +
      'E4:.5 F#4:.5 G#4:.5 A4:.5 B4:.5 G#4:.5 B4:1 C5:.5 G#4:.5 C5:1 B4:.5 G#4:.5 B4:1 ' +
      'E4:.5 F#4:.5 G#4:.5 A4:.5 B4:.5 G#4:.5 B4:.5 E5:.5 D5:.5 B4:.5 G#4:.5 B4:.5 D5:2' },
  ],
  // carols at Christmas; the other tunes (plus the Mountain King at Halloween) the rest of the year
  songsNow() {
    const key = typeof Season !== 'undefined' ? Season.key : 'christmas';
    return this.SONGS.map((s, i) => i).filter(i => key === 'christmas' ? this.SONGS[i].xmas : !this.SONGS[i].xmas && (!this.SONGS[i].spooky || key === 'halloween'));
  },

  freq(name, up) {
    const m = /^([A-G])(#|b)?(\d)$/.exec(name);
    const semi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const midi = (Number(m[3]) + 1) * 12 + semi + up;
    return 440 * Math.pow(2, (midi - 69) / 12);
  },
  // turn a song into timed notes + sleigh-bell hits
  build(song, start) {
    const spb = 60 / song.bpm, ev = [];
    let t = 0;
    for (const tok of song.notes.trim().split(/\s+/)) {
      const [n, b] = tok.split(':'); const beats = parseFloat(b);
      if (n !== 'R') ev.push({ t: start + t * spb, kind: 'note', f: this.freq(n, song.up), d: beats * spb });
      t += beats;
    }
    if (song.xmas) for (let k = 0; k < Math.ceil(t); k++) ev.push({ t: start + k * spb, kind: 'bell', accent: k % song.beat === 0 });
    ev.sort((a, b) => a.t - b.t);
    return { ev, end: start + t * spb };
  },
  nextSong(start) {
    if (!this.order.length) this.order = this.songsNow().sort(() => Math.random() - 0.5);
    this.song = this.order.shift();
    const b = this.build(this.SONGS[this.song], start);
    this.events = b.ev; this.ei = 0; this.songEnd = b.end;
  },

  // ---------- instruments ----------
  noise: null,
  box(f, t, d) { // music box: bright ping that fades, plus a soft note an octave below
    const ctx = Sound.ctx, len = Math.min(1.6, Math.max(0.35, d * 1.8));
    const g = ctx.createGain(); g.connect(this.master);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 3; // sparkle
    const g2 = ctx.createGain(); g2.gain.value = 0.12; o2.connect(g2).connect(g);
    o1.connect(g); o1.start(t); o2.start(t); o1.stop(t + len + 0.05); o2.stop(t + len + 0.05);
    const lo = ctx.createOscillator(), gl = ctx.createGain(); lo.type = 'triangle'; lo.frequency.value = f / 2;
    gl.gain.setValueAtTime(0.0001, t); gl.gain.exponentialRampToValueAtTime(0.09, t + 0.02); gl.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(1.2, d * 1.2 + 0.2));
    lo.connect(gl).connect(this.master); lo.start(t); lo.stop(t + 1.3);
  },
  bell(t, accent) { // sleigh bells: a quick shimmer of filtered noise
    const ctx = Sound.ctx;
    if (!this.noise) {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate), data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.noise = buf;
    }
    const src = ctx.createBufferSource(); src.buffer = this.noise;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
    const g = ctx.createGain(); const v = accent ? 0.11 : 0.06;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    src.connect(hp).connect(g).connect(this.master); src.start(t); src.stop(t + 0.2);
  },

  // ---------- control ----------
  level() { return this.on ? this.vol * 0.55 * (this.duckWhen() ? 0.22 : 1) : 0; },
  tick() {
    const ctx = Sound.ctx;
    if (!ctx || ctx.state !== 'running') return; // browsers only allow sound after the first click
    if (!this.master) { this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination); }
    this.master.gain.setTargetAtTime(this.level(), ctx.currentTime, 0.25);
    if (!this.on) { this.playing = false; return; }
    if (!this.playing) { this.playing = true; this.nextSong(ctx.currentTime + 0.3); }
    const until = ctx.currentTime + 0.8;
    while (true) {
      if (this.ei >= this.events.length) {
        if (this.songEnd + 2.5 > until) break;
        this.nextSong(this.songEnd + 2.5); // short breather between songs
      }
      const e = this.events[this.ei];
      if (e.t > until) break;
      this.ei++;
      if (e.t < ctx.currentTime - 0.05) continue; // fell behind (tab was asleep): skip, don't pile up
      e.kind === 'note' ? this.box(e.f, e.t, e.d) : this.bell(e.t, e.accent);
    }
  },
  setOn(on) { this.on = on; try { localStorage.setItem('santaBingoMusic', on ? 'on' : 'off'); } catch {} if (on) this.playing = false; },
  setVol(v) { this.vol = v; try { localStorage.setItem('santaBingoMusicVol', String(v)); } catch {} },
  get songName() { return this.playing && this.song >= 0 ? this.SONGS[this.song].name : ''; },
};
setInterval(() => Music.tick(), 100);
