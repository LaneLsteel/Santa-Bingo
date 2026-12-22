// Background music for the main screen: a real grand piano. Every note is a recording of a concert piano (Salamander Grand), played from
// written music by src/piano and saved in public/piano, so it works with no internet radio. It gets quiet while the caller talks.
const Music = {
  on: (() => { try { return localStorage.getItem('santaBingoMusic') !== 'off'; } catch { return true; } })(),
  vol: (() => { try { const v = parseFloat(localStorage.getItem('santaBingoMusicVol')); return isNaN(v) ? 0.5 : v; } catch { return 0.5; } })(),
  duckWhen: () => false, // the main screen sets this (caller talking, bingo being checked…)
  playing: false, song: -1, order: [], audio: null, nextAt: 0, fails: 0,
  SONGS: [
    { file: 'jingle', name: "Jingle Bells", xmas: true },
    { file: 'deck', name: "Deck the Halls", xmas: true },
    { file: 'wewish', name: "We Wish You a Merry Christmas", xmas: true },
    { file: 'joy', name: "Joy to the World", xmas: true },
    { file: 'silent', name: "Silent Night", xmas: true },
    { file: 'noel', name: "The First Noel", xmas: true },
    { file: 'faithful', name: "O Come, All Ye Faithful", xmas: true },
    { file: 'midnight', name: "It Came Upon the Midnight Clear", xmas: true },
    { file: 'wenceslas', name: "Good King Wenceslas", xmas: true },
    { file: 'child', name: "What Child Is This?", xmas: true },
    { file: 'soldiers', name: "March of the Wooden Soldiers", xmas: true },
    { file: 'yankee', name: "Yankee Doodle" },
    { file: 'susanna', name: "Oh! Susanna" },
    { file: 'king', name: "In the Hall of the Mountain King", spooky: true },
  ],
  // carols at Christmas; the other tunes (plus the Mountain King at Halloween) the rest of the year
  songsNow() {
    const key = typeof Season !== 'undefined' ? Season.key : 'christmas';
    return this.SONGS.map((s, i) => i).filter(i => key === 'christmas' ? this.SONGS[i].xmas : !this.SONGS[i].xmas && (!this.SONGS[i].spooky || key === 'halloween'));
  },
  nextSong() {
    if (!this.order.length) { this.order = this.songsNow().sort(() => Math.random() - 0.5); if (this.order.length > 1 && this.order[0] === this.song) this.order.push(this.order.shift()); }
    this.song = this.order.shift(); this.nextAt = 0; const a = this.audio;
    a.src = `/piano/${this.SONGS[this.song].file}.mp3`; a.volume = this.level(); a.play().then(() => { this.fails = 0; }).catch(() => { if (this.playing) this.nextAt = Date.now() + 3000; });
  },
  level() { return this.on ? Math.min(1, this.vol * 0.85 * (this.duckWhen() ? 0.2 : 1)) : 0; },
  tick() {
    const ctx = Sound.ctx;
    if (!ctx || ctx.state !== 'running') return; // browsers only allow sound after the first click
    if (!this.on) { if (this.playing) { this.playing = false; if (this.audio) this.audio.pause(); } return; }
    if (!this.audio) { const a = this.audio = new Audio(); a.onended = () => { this.nextAt = Date.now() + 1800; }; a.onerror = () => { this.nextAt = Date.now() + Math.min(30000, 2000 * ++this.fails); }; }
    if (!this.playing) { this.playing = true; this.nextSong(); }
    if (this.nextAt && Date.now() > this.nextAt) this.nextSong(); // a short breather between songs
    const want = this.level(), now = this.audio.volume; this.audio.volume = Math.max(0, Math.min(1, now + (want - now) * (want < now ? 0.4 : 0.12)));
  },
  setOn(on) { this.on = on; try { localStorage.setItem('santaBingoMusic', on ? 'on' : 'off'); } catch {} if (on) this.playing = false; },
  setVol(v) { this.vol = v; try { localStorage.setItem('santaBingoMusicVol', String(v)); } catch {} },
  get songName() { return this.playing && this.song >= 0 ? this.SONGS[this.song].name : ''; },
};
setInterval(() => Music.tick(), 100);
