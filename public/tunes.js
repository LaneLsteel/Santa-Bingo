// Real Christmas music on the main screen: a YouTube or Spotify link, the built-in carols, or off.
// YouTube gets quieter by itself while the caller talks (Spotify's player can't be turned down from here).
const Tunes = {
  // used when no link is pasted: "Christmas Classics" (67 official videos: Bing Crosby, Nat King Cole, Brenda Lee, Burl Ives…)
  DEFAULT_YT: 'https://www.youtube.com/playlist?list=PL7Sv7aQs2p0U6acfljozxXAFXKUd1El7g',
  src: localStorage.getItem('santaBingoTunesSrc') || 'youtube',
  url: localStorage.getItem('santaBingoTunesUrl') || '',
  on: localStorage.getItem('santaBingoTunesOn') !== 'off',
  vol: (() => { const v = parseFloat(localStorage.getItem('santaBingoMusicVol')); return isNaN(v) ? 0.5 : v; })(),
  duckWhen: () => false,
  ch: (() => { try { return new BroadcastChannel('santa-bingo-music'); } catch { return null; } })(), // talks to the music tab
  yt: null, ytReady: false, ytLoading: false, started: false, built: '',

  // understands youtube.com/watch?v=…&list=…, youtube.com/playlist?list=…, youtu.be/…, music.youtube.com/…,
  // and open.spotify.com/playlist|album|track|artist/… (also spotify:playlist:… links)
  parse(url) {
    url = String(url || '').trim();
    if (!url) return null;
    const sp = url.match(/spotify(?:\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?|:)(playlist|album|track|artist|show|episode)[/:]([A-Za-z0-9]{10,})/i);
    if (sp) return { kind: 'spotify', type: sp[1].toLowerCase(), id: sp[2] };
    let u; try { u = new URL(/^https?:/i.test(url) ? url : 'https://' + url); } catch { return null; }
    if (!/youtu\.?be/i.test(u.hostname)) return null;
    const list = u.searchParams.get('list');
    let v = u.searchParams.get('v');
    if (!v && /youtu\.be$/i.test(u.hostname)) v = u.pathname.slice(1);
    const em = u.pathname.match(/\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{6,})/); if (!v && em && em[1] !== 'videoseries') v = em[1];
    if (!list && !v) return null;
    return { kind: 'youtube', list: list || null, v: v || null };
  },
  current() {
    if (this.src === 'youtube') return this.parse(this.url) || this.parse(this.DEFAULT_YT);
    if (this.src === 'spotify') return this.parse(this.url);
    return null;
  },
  save() {
    localStorage.setItem('santaBingoTunesSrc', this.src);
    localStorage.setItem('santaBingoTunesUrl', this.url);
    localStorage.setItem('santaBingoTunesOn', this.on ? 'on' : 'off');
    localStorage.setItem('santaBingoMusicVol', String(this.vol));
  },

  // called on every click on the main screen (browsers only allow music after a click)
  start() { this.started = true; this.apply(); },
  // "YouTube in its own tab": the game screen shows nothing, the music plays in another tab
  openTab() { this.tabWin = window.open('/music', 'santaBingoMusic'); },
  apply() {
    if (this.ch) this.ch.postMessage(this.on && this.src === 'tab' ? { play: true, vol: this.target() } : { stop: true });
    // the built-in music box only plays when it's the chosen source
    Music.vol = this.vol;
    const builtinOn = this.on && this.src === 'builtin';
    if (Music.on !== builtinOn) { Music.on = builtinOn; Music.playing = false; }
    const box = document.getElementById('tunesBox');
    const want = this.on && this.started ? this.current() : null;
    const key = want ? JSON.stringify(want) : '';
    if (!want) {
      if (this.yt && this.ytReady) try { this.yt.pauseVideo(); } catch {}
      if (this.built.startsWith('{"kind":"spotify"')) { box.querySelector('#tunesHolder').innerHTML = ''; this.built = ''; }
      box.classList.remove('show'); document.body.classList.remove('has-tunes');
      return;
    }
    box.classList.add('show'); document.body.classList.add('has-tunes');
    if (key === this.built) { if (want.kind === 'youtube' && this.yt && this.ytReady) try { if (this.yt.getPlayerState() !== 1) this.yt.playVideo(); } catch {} return; }
    this.built = key;
    const holder = box.querySelector('#tunesHolder');
    if (this.yt) { try { this.yt.destroy(); } catch {} this.yt = null; this.ytReady = false; }
    holder.innerHTML = '<div id="tunesFrame"></div>';
    if (want.kind === 'spotify') {
      box.querySelector('.tname').textContent = '🎵 Spotify: press ▶ to play';
      holder.innerHTML = `<iframe id="tunesFrame" title="Spotify" src="https://open.spotify.com/embed/${want.type}/${want.id}?utm_source=generator" width="300" height="152" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
      return;
    }
    box.querySelector('.tname').textContent = '🎵 Christmas music';
    this.loadYT(() => {
      const vars = { autoplay: 1, controls: 1, playsinline: 1, rel: 0, modestbranding: 1, origin: location.origin };
      if (want.list) Object.assign(vars, { listType: 'playlist', list: want.list });
      else Object.assign(vars, { loop: 1, playlist: want.v });
      const opts = { width: 200, height: 200, playerVars: vars }; // YouTube asks for at least 200x200
      if (want.v) opts.videoId = want.v; // a playlist alone must not pass an empty video id
      this.yt = new YT.Player('tunesFrame', Object.assign(opts, {
        events: {
          onReady: e => {
            this.ytReady = true;
            try { if (want.list) { e.target.setShuffle(true); e.target.setLoop(true); } e.target.setVolume(this.target()); e.target.playVideo(); } catch {}
          },
          onStateChange: e => { if (e.data === 0 && !want.list) try { e.target.playVideo(); } catch {} }, // single video: loop it
          onError: e => { // video can't be embedded / was removed: skip to the next one in the playlist
            try { if (want.list) e.target.nextVideo(); else toast('🎵 That YouTube video can’t play here. Try a different link in 🔊 Voice & music.'); } catch {}
          },
        },
      }));
    });
  },
  loadYT(cb) {
    if (window.YT && YT.Player) return cb();
    (this.ytWait = this.ytWait || []).push(cb);
    if (this.ytLoading) return;
    this.ytLoading = true;
    window.onYouTubeIframeAPIReady = () => { const w = this.ytWait; this.ytWait = []; w.forEach(f => f()); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  },
  target() { return Math.round(this.vol * 100 * (this.duckWhen() ? 0.2 : 1)); },
  tick() { // smooth volume dips under the caller's voice
    if (this.on && this.src === 'tab' && this.ch && (this.n = (this.n || 0) + 1) % 2 === 0) this.ch.postMessage({ vol: this.target() });
    if (!this.yt || !this.ytReady || !this.on) return;
    try {
      const now = this.yt.getVolume(), want = this.target();
      if (Math.abs(now - want) > 1) this.yt.setVolume(Math.round(now + (want - now) * (want < now ? 0.6 : 0.25)));
    } catch {}
  },
  nowPlaying() {
    if (!this.on) return 'Music is off.';
    if (!this.started) return 'Click anywhere on this screen to start the music.';
    if (this.src === 'tab') return 'Playing in its own tab (nothing shows here). Not hearing it? Click the 🎵 music tab, press ▶, then come back to this tab.';
    if (this.src === 'builtin') return Music.songName ? `Now playing: ${Music.songName} 🎶` : 'Starting…';
    if (this.src === 'spotify') return this.current() ? 'Press ▶ on the little Spotify player in the corner. Sign in to Spotify in this browser for full songs.' : 'Paste a Spotify playlist link above, then press Use this link.';
    try { const d = this.yt && this.ytReady && this.yt.getVideoData(); if (d && d.title) return `Now playing: ${d.title} 🎶`; } catch {}
    return 'Loading YouTube…';
  },
};
setInterval(() => Tunes.tick(), 150);
