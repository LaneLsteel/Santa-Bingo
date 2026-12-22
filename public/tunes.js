// Background music on the main screen. Nothing shows on screen:
//  • Christmas radio: real Christmas songs from internet radio stations, played hidden, and it gets
//    quieter by itself while the caller talks.
//  • Your own music service (Spotify, iHeartRadio, Pandora, Apple Music, Amazon Music, YouTube…): those services
//    don't let other websites play their music, so it opens in its own browser tab and plays from there.
//  • The grand piano (default): carols played on real recorded piano notes, or Off.
const Tunes = {
  // the rest of the year (not Christmas): family-friendly 181.FM stations (all checked to play)
  YEAR_ROUND: [
    { id: 'themix', name: 'The Mix (181.FM)', note: 'Pop hits from the 80s to now', url: 'https://listen.181fm.com/181-themix_128k.mp3' },
    { id: 'party', name: 'Party (181.FM)', note: 'Upbeat party songs', url: 'https://listen.181fm.com/181-party_128k.mp3' },
    { id: 'goodtime', name: 'Good Time Oldies (181.FM)', note: '50s and 60s feel-good oldies', url: 'https://listen.181fm.com/181-goodtime_128k.mp3' },
    { id: 'awesome80s', name: 'Awesome 80s (181.FM)', note: 'Totally 80s', url: 'https://listen.181fm.com/181-awesome80s_128k.mp3' },
    { id: 'kickincountry', name: 'Kickin’ Country (181.FM)', note: 'Today’s country', url: 'https://listen.181fm.com/181-kickincountry_128k.mp3' },
    { id: 'frontporch', name: 'Front Porch (181.FM)', note: 'Bluegrass and folk', url: 'https://listen.181fm.com/181-frontporch_128k.mp3' },
    { id: 'soul', name: 'Soul (181.FM)', note: 'Classic soul and Motown', url: 'https://listen.181fm.com/181-soul_128k.mp3' },
    { id: 'classical', name: 'Classical (181.FM)', note: 'Calm classical music', url: 'https://listen.181fm.com/181-classical_128k.mp3' },
  ],
  get STATIONS() { return typeof Season !== 'undefined' && Season.key !== 'christmas' ? this.YEAR_ROUND : this.CHRISTMAS; },
  CHRISTMAS: [
    { id: 'classics', name: 'Christmas Classics (181.FM)', note: 'Bing, Nat King Cole, Sinatra… the classics', url: 'https://listen.181fm.com/181-xtraditional_128k.mp3' },
    { id: 'kids', name: 'Christmas Kids (181.FM)', note: 'Rudolph, Frosty, Jingle Bells and kids’ favorites', url: 'https://listen.181fm.com/181-xkids_128k.mp3' },
    { id: 'oldies', name: 'Christmas Oldies (181.FM)', note: 'Rockin’ Around the Christmas Tree, Jingle Bell Rock…', url: 'https://listen.181fm.com/181-xoldies_128k.mp3' },
    { id: 'mix', name: 'Christmas Mix (181.FM)', note: 'Old and new Christmas hits', url: 'https://listen.181fm.com/181-xmix_128k.mp3' },
    { id: 'swing', name: 'Christmas Swing (181.FM)', note: 'Big band and swing', url: 'https://listen.181fm.com/181-xswing_128k.mp3' },
    { id: 'country', name: 'Christmas Country (181.FM)', note: 'Country Christmas', url: 'https://listen.181fm.com/181-xkkountry_128k.mp3' },
    { id: 'vinyl', name: 'Christmas Vinyl', note: 'Vintage records from the 40s–60s', url: 'https://icecast.walmradio.com:8443/christmas' },
    { id: 'smooth', name: 'Smooth Christmas (UK)', note: 'Easy-listening Christmas', url: 'https://media-ice.musicradio.com/SmoothXmasMP3' },
  ],
  src: localStorage.getItem('santaBingoTunesSrc3') || 'builtin',             // radio | link | builtin | off
  station: localStorage.getItem('santaBingoStation') || 'classics',
  custom: localStorage.getItem('santaBingoStreamUrl') || '',               // a radio stream address they pasted
  link: localStorage.getItem('santaBingoMusicLink') || '',                 // their Spotify / iHeart / Pandora… link
  on: localStorage.getItem('santaBingoTunesOn') !== 'off',
  vol: (() => { const v = parseFloat(localStorage.getItem('santaBingoMusicVol')); return isNaN(v) ? 0.5 : v; })(),
  duck: localStorage.getItem('santaBingoDuck') !== 'off',
  duckWhen: () => false,
  started: false,
  audio: null, fails: 0, playingUrl: '',
  ch: (() => { try { return new BroadcastChannel('santa-bingo-music'); } catch { return null; } })(), // talks to a YouTube music tab

  save() {
    localStorage.setItem('santaBingoTunesSrc3', this.src);
    localStorage.setItem('santaBingoStation', this.station);
    localStorage.setItem('santaBingoStreamUrl', this.custom);
    localStorage.setItem('santaBingoMusicLink', this.link);
    localStorage.setItem('santaBingoTunesOn', this.on ? 'on' : 'off');
    localStorage.setItem('santaBingoMusicVol', String(this.vol));
    localStorage.setItem('santaBingoDuck', this.duck ? 'on' : 'off');
  },
  streamUrl() {
    if (this.station === 'custom') return this.custom;
    if (!this.STATIONS.some(s => s.id === this.station)) this.station = this.STATIONS[0].id; // a Christmas station in July (or the other way round)
    return (this.STATIONS.find(s => s.id === this.station) || this.STATIONS[0]).url;
  },
  // which service a pasted link belongs to
  service(url) {
    const u = String(url || '').toLowerCase();
    if (/spotify/.test(u)) return 'Spotify';
    if (/iheart/.test(u)) return 'iHeartRadio';
    if (/pandora/.test(u)) return 'Pandora';
    if (/music\.apple|itunes/.test(u)) return 'Apple Music';
    if (/music\.amazon|amazon\.[a-z.]+\/music/.test(u)) return 'Amazon Music';
    if (/youtu/.test(u)) return 'YouTube';
    if (/soundcloud/.test(u)) return 'SoundCloud';
    if (/\.(mp3|aac|m3u8?|pls|ogg)(\?|$)|icecast|shoutcast|stream|listen\./.test(u)) return 'stream';
    return u ? 'link' : '';
  },
  // called on every click on the main screen (browsers only allow music after a click)
  start() { this.started = true; this.apply(); },
  apply() {
    Music.vol = this.vol;
    const builtinOn = this.on && this.src === 'builtin';
    if (Music.on !== builtinOn) { Music.on = builtinOn; Music.playing = false; }
    if (this.ch && !(this.on && this.src === 'link')) this.ch.postMessage({ stop: true });
    const want = this.on && this.started && this.src === 'radio' ? this.streamUrl() : '';
    if (!want) { if (this.audio) { this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load(); } this.playingUrl = ''; return; }
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = 'none';
      this.audio.addEventListener('playing', () => { this.fails = 0; });
      this.audio.addEventListener('error', () => this.retry());
      this.audio.addEventListener('stalled', () => this.retry(4000));
    }
    if (this.playingUrl !== want || this.audio.paused) {
      this.playingUrl = want;
      this.audio.src = want;
      this.audio.volume = Math.max(0, Math.min(1, this.target() / 100));
      this.audio.play().catch(() => {});
    }
  },
  // a radio stream dropped: reconnect; after a few tries move to the next station
  retry(wait = 2500) {
    if (!this.on || this.src !== 'radio' || !this.playingUrl) return;
    clearTimeout(this.retryT);
    this.retryT = setTimeout(() => {
      this.fails++;
      if (this.fails >= 3 && this.station !== 'custom') {
        const i = this.STATIONS.findIndex(s => s.id === this.station);
        this.station = this.STATIONS[(i + 1) % this.STATIONS.length].id; this.save(); this.fails = 0;
        if (typeof toast === 'function') toast(`🎵 That station isn’t working right now, switching to ${this.STATIONS.find(s => s.id === this.station).name}`);
      }
      this.playingUrl = ''; this.apply();
    }, wait);
  },
  // open their own music service in its own tab (it plays from there; this screen shows nothing)
  openLink() {
    const url = this.link.trim();
    if (!url) return false;
    if (this.service(url) === 'YouTube') { localStorage.setItem('santaBingoTunesUrl', url); window.open('/music', 'santaBingoMusic'); }
    else window.open(/^https?:/i.test(url) ? url : 'https://' + url, 'santaBingoMusic');
    return true;
  },
  target() { return Math.round(this.vol * 100 * (this.duck && this.duckWhen() ? 0.2 : 1)); },
  tick() { // smooth volume dips under the caller's voice
    if (this.on && this.src === 'link' && this.ch && (this.n = (this.n || 0) + 1) % 2 === 0) this.ch.postMessage({ vol: this.target() });
    if (!this.audio || this.audio.paused) return;
    const now = this.audio.volume * 100, want = this.target();
    if (Math.abs(now - want) > 1) this.audio.volume = Math.max(0, Math.min(1, (now + (want - now) * (want < now ? 0.5 : 0.2)) / 100));
  },
  nowPlaying() {
    if (!this.on || this.src === 'off') return 'Music is off.';
    if (!this.started) return 'Click anywhere on the main screen to start the music.';
    if (this.src === 'builtin') return Music.songName ? `🎹 Now playing: ${Music.songName}` : 'Starting…';
    if (this.src === 'link') return this.link ? `Your ${this.service(this.link)} music plays in its own tab. Not hearing it? Click that tab and press play, then come back here.` : 'Paste a link from your music app above, then press Open.';
    const st = this.station === 'custom' ? { name: 'your radio stream' } : this.STATIONS.find(s => s.id === this.station) || this.STATIONS[0];
    if (this.audio && !this.audio.paused && this.audio.currentTime > 0) return `📻 Playing ${st.name} 🎶`;
    return `📻 Tuning in to ${st.name}…`;
  },
};
setInterval(() => Tunes.tick(), 150);
