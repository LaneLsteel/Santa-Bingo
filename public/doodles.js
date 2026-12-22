// Player pictures + what the Naughty Elf draws on them.
//  - On a photo: the face is found first (eyes, nose, mouth, chin), so the eye patch lands on an eye and the teeth in the mouth.
//    This happens on the main screen's own computer. Photos aren't sent anywhere, and nobody is identified: it only finds where a face's parts are.
//  - On a letter (no photo): he spells something silly that starts with that letter.
// Everything is drawn on a 100x100 square. K = where each piece was drawn for: a face with eyes at (38,45) and (62,45), and so on.
const INK = '#17120f';
const DOODLES = {
  horns: { name: 'devil horns', emoji: '😈', at: 'eyes', svg: `<path d="M35 25 C22 21 19 8 27 -3 C28 9 34 15 45 18 C41 19 37 22 35 25 Z" fill="#e8232c" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M65 25 C78 21 81 8 73 -3 C72 9 66 15 55 18 C59 19 63 22 65 25 Z" fill="#e8232c" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M28 8 C29 13 32 17 36 20" fill="none" stroke="#ff9b8a" stroke-width="2" stroke-linecap="round"/><path d="M72 8 C71 13 68 17 64 20" fill="none" stroke="#ff9b8a" stroke-width="2" stroke-linecap="round"/>` },
  teeth: { name: 'buck teeth', emoji: '🐰', at: 'mouth', svg: `<path d="M41 67 C44 66 47 66 49.6 67 L49.4 80 C49 83 42.6 83 42 80 Z" fill="#fffdf2" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M50.4 67 C53 66 56 66 59 67 L58 80 C57.4 83 51 83 50.6 80 Z" fill="#fffdf2" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M44 78 L47 78.6 M53 78.6 L56 78" fill="none" stroke="#d9cfae" stroke-width="1.3" stroke-linecap="round"/>` },
  mustache: { name: 'a curly mustache', emoji: '🥸', at: 'lip', svg: `<path d="M50 60 C45 54 37 56 32 61 C28 65 22 65 20 60 C19 57 22 55 24 57 C19 52 13 57 15 63 C18 72 34 73 43 67 C46 65 48 64 50 64 C52 64 54 65 57 67 C66 73 82 72 85 63 C87 57 81 52 76 57 C78 55 81 57 80 60 C78 65 72 65 68 61 C63 56 55 54 50 60 Z" fill="#2a1a12" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M42 60 C38 60 35 63 32 65" fill="none" stroke="#7a5a48" stroke-width="1.6" stroke-linecap="round"/><path d="M58 60 C62 60 65 63 68 65" fill="none" stroke="#7a5a48" stroke-width="1.6" stroke-linecap="round"/>` },
  unibrow: { name: 'a unibrow', emoji: '🤨', at: 'brow', svg: `<path d="M25 38 C31 30 41 31 50 36 C59 31 69 30 75 38" fill="none" stroke="#2a1a12" stroke-width="6.5" stroke-linecap="round"/><path d="M29 33 L27 28 M35 31 L34 26 M42 32 L42 27 M50 34 L50 28 M58 32 L58 27 M65 31 L66 26 M71 33 L73 28" fill="none" stroke="#2a1a12" stroke-width="2.4" stroke-linecap="round"/>` },
  glasses: { name: 'nerdy glasses', emoji: '🤓', at: 'eyes', svg: `<path d="M27.5 37 L48 37 C49 47 46 55 38 55 C30 55 26.5 47 27.5 37 Z" fill="#bfe8ff" fill-opacity=".28" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M52 37 L72.5 37 C73.5 47 70 55 62 55 C54 55 51 47 52 37 Z" fill="#bfe8ff" fill-opacity=".28" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M27.5 39 L15 35 M72.5 39 L85 35" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M46.5 35.5 L53.5 35.5 L53.5 43 L46.5 43 Z" fill="#fffdf2" stroke="${INK}" stroke-width="1.3"/><path d="M31 41 L35 47 M56 41 L60 47" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>` },
  nose: { name: 'a clown nose', emoji: '🤡', at: 'nose', svg: `<circle cx="50" cy="55" r="9.5" fill="#ff2430" stroke="#7d0009" stroke-width="2"/><path d="M44.5 53 C45 50 47 48.6 49 48.4" fill="none" stroke="#ffc2c2" stroke-width="2.6" stroke-linecap="round"/>` },
  goatee: { name: 'a goatee', emoji: '🐐', at: 'chin', svg: `<path d="M39 78 C43 82 57 82 61 78 C62 88 57 96 53 101 C52 97 51 98 50 104 C48 98 47 97 46 100 C42 95 38 88 39 78 Z" fill="#3b2412" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M45 85 L46 93 M50 86 L50 96 M55 85 L54 93" fill="none" stroke="#8a6040" stroke-width="1.5" stroke-linecap="round"/>` },
  patch: { name: 'a pirate eye patch', emoji: '🏴‍☠️', at: 'eyeR', svg: `<path d="M10 22 C28 26 44 32 54 40 M71 45 C79 48 86 50 94 55" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M50.5 38 C57 35 67 35 73.5 38 C75 47 70 56.5 62 56.5 C54 56.5 49 47 50.5 38 Z" fill="#1d1a22" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M58.5 45 C58.5 41.5 65.5 41.5 65.5 45 C65.5 47 64 47.6 63.8 49 L60.2 49 C60 47.6 58.5 47 58.5 45 Z" fill="#fffdf2" stroke="#fffdf2" stroke-width=".8"/><path d="M57.5 52.6 L66.5 50.4 M57.5 50.4 L66.5 52.6" fill="none" stroke="#fffdf2" stroke-width="1.4" stroke-linecap="round"/>` },
  zit: { name: 'a giant zit', emoji: '😖', at: 'eyes', svg: `<circle cx="71" cy="60" r="6.5" fill="#f0525c" stroke="#a01a24" stroke-width="1.6"/><circle cx="70.4" cy="58.4" r="2.4" fill="#fff6c8" stroke="#e8c65a" stroke-width=".8"/><path d="M71 50.5 L71 47.5 M78.5 53.5 L81 51.5 M80.5 61 L83.5 61.5 M63.5 53.5 L61 51.5" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` },
  whiskers: { name: 'cat whiskers', emoji: '🐱', at: 'nose', svg: `<path d="M45.5 52 C47 50 53 50 54.5 52 C54 56 51.5 58 50 58.6 C48.5 58 46 56 45.5 52 Z" fill="#ff8fa8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M36 60 C28 56 20 54 11 55 M36 64 C27 63 19 64 10 66 M37 68 C29 70 22 73 14 78" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M64 60 C72 56 80 54 89 55 M64 64 C73 63 81 64 90 66 M63 68 C71 70 78 73 86 78" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>` },
};


// ---- the rest of his sketchbook. p(path, fill, line width, line color), o(x, y, radius, ...) ----
const p_ = (d, f = 'none', w = 2, c = INK) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, o_ = (x, y, r, f = 'none', w = 2, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const fly_ = (x, y) => p_(`M${x} ${y}C${x - 6} ${y - 7} ${x - 8} ${y - 1} ${x} ${y}C${x + 6} ${y - 7} ${x + 8} ${y - 1} ${x} ${y}`, '#dff1ff', 1) + o_(x, y + 1.4, 2.1, INK, 1);
Object.assign(DOODLES, {
  snot: { name: 'a big green booger', emoji: '🤧', at: 'nose', svg: p_('M43 57C41 63 44 66 43 72C42 79 49 79 48 72C47.5 66 49 62 48 58Z', '#a6d83a', 1.8, '#4f7a10') + p_('M53 58C52 62 54 65 53 68C53 72 58 72 57.5 68C57 64 58 61 57 57Z', '#a6d83a', 1.8, '#4f7a10') + p_('M45 63L45 71', 'none', 1.6, '#e4ff9a') },
  poophat: { name: 'a poop hat', emoji: '💩', at: 'eyes', svg: p_('M29 21C22 21 21 11 30 10C27 3 34 -1 39 0C39 -7 48 -7 52 -14C56 -9 60 -5 58 0C66 -1 71 4 68 10C78 11 78 21 71 21Z', '#7a4a22', 2.4) + p_('M31 11C42 15 57 15 68 10M40 1C46 4 53 4 58 0', 'none', 2, '#4b2a10') + o_(43, 9, 2.6, '#fff', 1.2) + o_(56, 9, 2.6, '#fff', 1.2) + o_(43.5, 9.5, 0.9, INK, 0.8) + o_(56.5, 9.5, 0.9, INK, 0.8) },
  stink: { name: 'stink lines', emoji: '🤢', at: 'eyes', svg: p_('M16 34C10 28 22 22 16 15C11 9 20 4 16 -2', 'none', 3.4, '#7ea51e') + p_('M84 34C78 28 90 22 84 15C79 9 88 4 84 -2', 'none', 3.4, '#7ea51e') + p_('M50 8C45 3 55 -2 50 -8', 'none', 3.4, '#7ea51e') + p_('M8 62C3 56 13 51 8 45M92 62C87 56 97 51 92 45', 'none', 3, '#7ea51e') },
  tprop: { name: 'toilet paper on their head', emoji: '🧻', at: 'eyes', svg: p_('M33 18L33 -4C33 -11 67 -11 67 -4L67 18C67 24 33 24 33 18Z', '#fdfdfd', 2.2) + p_('M33 -4C33 3 67 3 67 -4', 'none', 1.8) + p_('M44 -5C44 -8 56 -8 56 -5C56 -2 44 -2 44 -5Z', '#c9a77c', 1.6) + p_('M67 2C80 4 76 22 82 32C86 40 80 46 85 54L74 57C70 48 74 42 70 33C68 27 69 22 67 18Z', '#fdfdfd', 2) + p_('M72 26L79 23M72 43L82 40', 'none', 1.2, '#b9c3cc') },
  drool: { name: 'drool', emoji: '🤤', at: 'mouth', svg: p_('M56 68C55 76 58 82 56 90C55 98 64 98 63 90C62 82 64 75 62 67Z', '#9fdcff', 1.8, '#2b7fb8') + p_('M58.5 73L59 87', 'none', 1.6, '#fff') + p_('M42 69C41 72 42 74 41.5 77C41 81 46 81 45.5 77C45 74 46 71 45.5 69Z', '#9fdcff', 1.6, '#2b7fb8') },
  tongue: { name: 'a giant tongue', emoji: '😛', at: 'mouth', svg: p_('M42 67C42 80 41 92 50 93C60 93 59 80 58 67C53 69 47 69 42 67Z', '#ff6f8e', 2.2, '#8d1431') + p_('M50 71L50 85', 'none', 1.8, '#c2294e') + p_('M45 73C44 78 44 82 45 85', 'none', 1.5, '#ffc0cd') },
  gaptooth: { name: 'missing teeth', emoji: '😬', at: 'mouth', svg: p_('M36 63C44 66 56 66 64 63C64 77 57 81 50 81C43 81 36 77 36 63Z', '#3a0d14', 2.4) + p_('M39 65L45 66L44.5 72L40 71Z', '#ffeaa0', 1.3) + p_('M53 66L58 65.5L57.5 72L53.5 72Z', '#ffeaa0', 1.3) + p_('M46 80L46 75L51 75L51 80.5Z', '#e8c65a', 1.3) },
  googly: { name: 'googly eyes', emoji: '👀', at: 'eyes', svg: o_(37, 44, 11.5, '#fff', 2.4) + o_(64, 45, 9, '#fff', 2.4) + o_(42, 49, 4.8, INK, 1) + o_(61, 40, 4, INK, 1) },
  blackeye: { name: 'a black eye', emoji: '🥊', at: 'eyeR', svg: `<g opacity=".74">${p_('M50 45C48 36 58 33 64 35C73 35 77 42 74 49C73 57 65 59 60 57C53 57 50 51 50 45Z', '#5a2d82', 2, '#2c1247')}</g>` + p_('M54 54C59 60 68 60 72 53', 'none', 2.4, '#3f7d4a') + p_('M56 47L69 47', 'none', 2.6) },
  nosehair: { name: 'nose hair', emoji: '👃', at: 'nose', svg: p_('M45 57C43 62 40 63 39 68M46 58C45 63 44 66 45 71M47 58C48 63 47 66 49 69M53 58C52 63 53 66 51.5 70M54 58C55 63 56 66 55 71M55 57C57 62 60 63 61 67', 'none', 1.7) },
  earhair: { name: 'ear hair', emoji: '👂', at: 'eyes', svg: p_('M17 47C10 46 7 41 3 42M17 50C10 51 6 49 2 52M17 53C11 56 9 58 4 60M18 45C13 42 12 37 8 35M83 47C90 46 93 41 97 42M83 50C90 51 94 49 98 52M83 53C89 56 91 58 96 60M82 45C87 42 88 37 92 35', 'none', 2.2, '#5a3a20') },
  plunger: { name: 'a plunger on their forehead', emoji: '🪠', at: 'brow', svg: p_('M47 14L44 -14L51 -15L53 14Z', '#d9a45b', 2) + p_('M35 29C34 15 42 12 50 12C58 12 66 15 65 29C58 33 42 33 35 29Z', '#c3352b', 2.4) + p_('M40 25C40 19 43 17 46 16', 'none', 2, '#ff9a8a') },
  undies: { name: 'underpants on their head', emoji: '🩲', at: 'eyes', svg: p_('M23 27C24 14 27 6 30 2C40 6 43 -4 43 -13L57 -13C57 -4 60 6 70 2C73 6 76 14 77 27C60 21 40 21 23 27Z', '#fdfdf6', 2.4) + p_('M23 27C40 21 60 21 77 27L76.5 20C60 14 40 14 23.5 20Z', '#4a90d9', 1.8) + p_('M45 15C46 6 49 2 55 -4M50 15L50 3', 'none', 1.6, '#9aa7b2') + p_('M47 -8C49 -11 53 -9 52 -6C50 -3 46 -4 47 -8Z', '#b98a4a', 1, '#8a6128') + o_(35, 12, 1.7, '#ff5d73', 0.8, '#ff5d73') + o_(41, 9, 1.7, '#ff5d73', 0.8, '#ff5d73') + o_(65, 12, 1.7, '#ff5d73', 0.8, '#ff5d73') + o_(59, 8, 1.7, '#ff5d73', 0.8, '#ff5d73') },
  pacifier: { name: 'a pacifier', emoji: '👶', at: 'mouth', svg: p_('M36 68C36 60 45 63 50 63C55 63 64 60 64 68C64 76 55 74 50 74C45 74 36 76 36 68Z', '#8fd3ff', 2.2) + o_(50, 69, 4.2, '#ffe14a', 1.8) + p_('M44 77C42 88 58 88 56 77', 'none', 3, '#ff8fb0') },
  pig: { name: 'a pig snout', emoji: '🐷', at: 'nose', svg: p_('M38 55C38 47 44 45 50 45C56 45 62 47 62 55C62 62 56 64 50 64C44 64 38 62 38 55Z', '#ffa3b8', 2.4, '#a23a58') + p_('M44 51C46.5 51 46.5 59 44 59C41.5 59 41.5 51 44 51ZM56 51C58.5 51 58.5 59 56 59C53.5 59 53.5 51 56 51Z', '#7d1f3b', 1, '#7d1f3b') },
  clownlips: { name: 'clown lips', emoji: '👄', at: 'mouth', svg: p_('M29 65C34 57 45 60 50 62C55 60 66 57 71 65C68 79 58 83 50 83C42 83 32 79 29 65ZM36 67C43 70 57 70 64 67C60 75 55 76 50 76C45 76 40 75 36 67Z', '#ff2430', 2, '#7d0009') },
  wizard: { name: 'a wizard beard', emoji: '🧙', at: 'chin', svg: p_('M26 62C32 74 40 71 50 72C60 71 68 74 74 62C78 84 68 100 60 108C58 102 55 108 51 118C48 108 44 103 41 108C32 100 22 84 26 62Z', '#f4f6fa', 2.2) + p_('M36 80C37 90 41 95 43 99M50 80C49 92 51 100 51 106M64 80C63 90 60 95 58 99', 'none', 1.6, '#a9b4c2') },
  monocle: { name: 'a fancy monocle', emoji: '🧐', at: 'eyeR', svg: o_(62, 45, 11, 'none', 3.4, '#d6a31c') + p_('M57 40L61 37M56 45L63 39', 'none', 1.8, '#fff') + p_('M72 50C80 58 72 66 79 74C84 80 78 86 81 92', 'none', 1.8, '#d6a31c') },
  tears: { name: 'cry-baby tears', emoji: '😭', at: 'eyes', svg: p_('M34 51C31 60 33 68 29 78C27 86 37 87 37 79C37 69 40 60 42 51C40 53 36 53 34 51Z', '#7ccbff', 1.8, '#1f6fae') + p_('M58 51C60 60 63 69 63 79C63 87 73 86 71 78C67 68 69 60 66 51C64 53 60 53 58 51Z', '#7ccbff', 1.8, '#1f6fae') },
  flies: { name: 'flies buzzing around', emoji: '🪰', at: 'eyes', svg: fly_(20, 14) + fly_(78, 8) + fly_(88, 40) + fly_(50, -2) + fly_(12, 58) + p_('M24 18C32 24 34 14 42 16M74 12C68 18 72 22 66 22', 'none', 1.2, '#6b6b6b') },
  witch: { name: 'a warty witch nose', emoji: '🧙‍♀️', at: 'nose', svg: p_('M46 40C42 52 36 58 42 63C48 67 58 63 57 57C56 52 54 46 54 40', '#8fc04a', 2.2, '#3f6212') + o_(43, 57, 2.8, '#5f8c22', 1.4, '#3f6212') + p_('M42 55L38 50M44 54L44 49M41 58L36 57', 'none', 1.2) },
  lipstick: { name: 'terrible lipstick', emoji: '💄', at: 'mouth', svg: p_('M32 66C38 58 46 59 50 62C55 58 62 58 70 63C76 66 82 62 84 58C82 70 74 72 68 73C60 82 42 82 32 66Z', '#e0195c', 1.8, '#8a0a36') + p_('M37 67C46 69 56 69 66 66', 'none', 1.8, '#8a0a36') },
  threehairs: { name: 'three lonely hairs', emoji: '👨‍🦲', at: 'eyes', svg: p_('M50 16C50 4 44 -4 48 -14M44 17C42 6 32 4 32 -6M56 17C58 6 68 4 67 -7', 'none', 2.6) + p_('M34 14C40 9 60 9 66 14', 'none', 2, '#ffffff') },
  dunce: { name: 'a DUNCE cap', emoji: '📐', at: 'eyes', svg: p_('M28 20L50 -32L72 20C62 25 38 25 28 20Z', '#fdf6dc', 2.4) + p_('M36 9L36 17C40.5 17 40.5 9 36 9M42.5 9L42.5 14C42.5 18 47 18 47 14L47 9M49.5 17L49.5 9L54 17L54 9M60.5 10C56 7 55.5 19 60.5 16.5M67 9L63 9L63 17L67 17M63 13L66 13', 'none', 1.6, '#c8102e') },
  propeller: { name: 'a propeller hat', emoji: '🚁', at: 'eyes', svg: p_('M28 22C28 4 38 -4 50 -4C62 -4 72 4 72 22C60 17 40 17 28 22Z', '#ffd23f', 2.4) + p_('M43 -3C38 4 38 12 39 18.5C46 17 54 17 61 18.5C62 12 62 4 57 -3C53 -4.5 47 -4.5 43 -3Z', '#e8232c', 1.8) + p_('M50 -4L50 -11', 'none', 3) + p_('M50 -11C40 -19 29 -16 27 -11C34 -6 44 -7 50 -11C60 -19 71 -16 73 -11C66 -6 56 -7 50 -11Z', '#3b9be8', 2) },
  birdpoop: { name: 'bird poop', emoji: '🐦', at: 'brow', svg: p_('M34 17C38 9 48 12 53 9C62 7 70 14 65 20C64 26 66 32 62 38C60 43 56 40 57 34C57 29 53 27 51 31C50 37 51 47 47 49C42 49 44 38 43 31C41 26 38 30 36 27C32 24 31 21 34 17Z', '#fbfdf6', 2, '#7f8a7a') + o_(48, 20, 3, '#6d7a52', 1, '#4d5a35') + o_(57, 18, 1.8, '#6d7a52', 1, '#4d5a35') },
  fart: { name: 'a toot cloud', emoji: '💨', at: 'eyes', svg: p_('M66 84C60 82 61 73 68 74C69 66 80 65 82 72C90 69 97 76 92 82C97 88 89 95 83 91C79 96 70 95 70 90C64 92 62 87 66 84Z', '#c9d96a', 2, '#6b7d1a') + p_('M68 79L72 79M70 79L70 86M75 79C72.7 79 72.7 86 75 86C77.3 86 77.3 79 75 79M81 79C78.7 79 78.7 86 81 86C83.3 86 83.3 79 81 79M85 79L89 79M87 79L87 86', 'none', 1.6, '#43500c') },
  bigears: { name: 'enormous ears', emoji: '🐘', at: 'eyes', svg: p_('M18 38C8 18 -10 26 -8 46C-6 64 10 70 19 60Z', '#ffc6a0', 2.4, '#8a4a28') + p_('M82 38C92 18 110 26 108 46C106 64 90 70 81 60Z', '#ffc6a0', 2.4, '#8a4a28') + p_('M12 40C4 32 -3 38 -1 47C1 55 8 58 13 54M88 40C96 32 103 38 101 47C99 55 92 58 87 54', 'none', 2, '#d07a58') },
  burglar: { name: 'a burglar mask', emoji: '🦝', at: 'eyes', svg: `<path d="M16 39C28 32 42 34 50 38C58 34 72 32 84 39C82 54 70 59 60 55C55 53 52 51 50 51C48 51 45 53 40 55C30 59 18 54 16 39ZM30 45C33 40 43 40 46 46C42 51 34 51 30 45ZM54 46C57 40 67 40 70 45C66 51 58 51 54 46Z" fill="#1d1a22" fill-rule="evenodd" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` },
  mullet: { name: 'a mullet', emoji: '🎸', at: 'eyes', svg: p_('M24 34C18 12 34 0 50 0C66 0 82 12 76 34C84 50 80 74 92 90C82 92 76 86 74 78C73 62 76 46 71 28C60 20 40 20 29 28C24 46 27 62 26 78C24 86 18 92 8 90C20 74 16 50 24 34Z', '#8a5a2b', 2.4) + p_('M36 18C38 10 44 6 50 5M56 6C62 8 66 12 68 18M80 60C80 70 82 78 86 84M20 60C20 70 18 78 14 84', 'none', 1.8, '#c98f4e') },
  clownwig: { name: 'a clown wig', emoji: '🤹', at: 'eyes', svg: [[20, 40, '#ff3b4e'], [16, 25, '#ff9f1c'], [25, 11, '#ffe14a'], [80, 40, '#ff3b4e'], [84, 25, '#ff9f1c'], [75, 11, '#ffe14a'], [39, 3, '#39c463'], [61, 3, '#39c463'], [50, -2, '#3b9be8']].map(([x, y, c]) => o_(x, y, 10.5, c, 2)).join('') },
  fangs: { name: 'vampire fangs', emoji: '🧛', at: 'mouth', svg: p_('M38 66C46 68 54 68 62 66', 'none', 2.4) + p_('M41 67L43.5 79L47 67.5Z', '#fff', 1.6) + p_('M53 67.5L56.5 79L59 67Z', '#fff', 1.6) + p_('M43.5 80C42 84 42 87 43.5 87C45.5 87 45 84 43.5 80M57 80C55.5 85 55 91 57 91C59.5 91 58.5 85 57 80', '#d0021b', 1.2, '#7d0009') },
  barf: { name: 'rainbow barf', emoji: '🌈', at: 'mouth', svg: [['#ff3b4e', 40], ['#ff9f1c', 44], ['#ffe14a', 48], ['#39c463', 52], ['#3b9be8', 56], ['#a55eea', 60]].map(([c, x], i) => p_(`M${x} 68C${x - 1} 80 ${x + (i - 2.5) * 1.6} 92 ${x + (i - 2.5) * 3} ${103 - Math.abs(i - 2.5) * 2}`, 'none', 5, c)).join('') + p_('M37 67C44 62 56 62 63 67', 'none', 2.4) },
  spots: { name: 'the polka-dot pox', emoji: '🔴', at: 'eyes', svg: [[28, 28, 3.4], [44, 24, 2.6], [60, 27, 3.2], [73, 33, 2.6], [25, 58, 3], [34, 66, 2.6], [70, 62, 3.4], [77, 52, 2.4], [40, 78, 2.6], [60, 77, 3], [50, 34, 2.2]].map(([x, y, r]) => o_(x, y, r, '#f0525c', 1.2, '#a01a24')).join('') },
  thirdeye: { name: 'a third eye', emoji: '👁️', at: 'brow', svg: p_('M36 24C42 14 58 14 64 24C58 33 42 33 36 24Z', '#fff', 2.4) + o_(50, 23.5, 5.6, '#39a86b', 1.6) + o_(50, 23.5, 2.4, INK, 1) + p_('M40 17L37 12M47 14.5L46 9M54 14.5L55 9M60 17L63 12', 'none', 2) },
  loser: { name: 'LOSER on their forehead', emoji: '🇱', at: 'brow', svg: p_('M28 14L28 28L34 28M41 14C36 14 36 28 41 28C46 28 46 14 41 14M56 16C53 12 48 15 50 19C52 22 57 22 55 26C53 29 49 28 48 26M66 14L60 14L60 28L66 28M60 21L65 21M70 28L70 14C77 14 77 21 70 21L76 28', 'none', 2.8, '#c8102e') },
  bandaid: { name: 'a bandage on their nose', emoji: '🩹', at: 'nose', svg: p_('M36 49C34 45 37 43 40 44L62 52C66 53 66 58 62 58C60 58 40 51 36 49Z', '#f0c08c', 1.8, '#9a6a3a') + p_('M46 46.5L44.5 51.5M55 49.5L53.5 55', 'none', 1.2, '#9a6a3a') + o_(49, 50, 0.7, '#9a6a3a', 0.6, '#9a6a3a') + o_(51.5, 52, 0.7, '#9a6a3a', 0.6, '#9a6a3a') },
  antlers: { name: 'moose antlers', emoji: '🫎', at: 'eyes', svg: p_('M36 18C30 12 28 8 22 8C14 8 8 2 9 -8C13 -5 14 -3 17 -2C16 -8 17 -12 20 -15C22 -10 23 -6 25 -3C27 -7 29 -10 33 -11C32 -4 32 2 34 6C36 10 40 13 42 16Z', '#a9713a', 2.4) + p_('M64 18C70 12 72 8 78 8C86 8 92 2 91 -8C87 -5 86 -3 83 -2C84 -8 83 -12 80 -15C78 -10 77 -6 75 -3C73 -7 71 -10 67 -11C68 -4 68 2 66 6C64 10 60 13 58 16Z', '#a9713a', 2.4) },
  carrot: { name: 'a snowman carrot nose', emoji: '🥕', at: 'nose', svg: p_('M45 49C52 46 57 51 55 57C48 62 30 63 18 66C26 59 38 52 45 49Z', '#ff8a1f', 2.2, '#9c4a05') + p_('M40 52.5L42 56M33 56.5L34.5 60M48 49L49 52', 'none', 1.6, '#9c4a05') },
  candynose: { name: 'a candy cane up their nose', emoji: '🍬', at: 'nose', svg: p_('M54 57C56 66 57 74 58 82C59 92 72 91 71 81', 'none', 6.4) + p_('M54 57C56 66 57 74 58 82C59 92 72 91 71 81', 'none', 4.2, '#fff') + p_('M53.5 63L57 61M55 70L58.800 68M56 77.5L60 75.5M57 85L61.5 82M63 90L64.5 85.5M69 88L68.5 83.5', 'none', 2.2, '#e8232c') },
  stitches: { name: 'monster stitches', emoji: '🧟', at: 'brow', svg: p_('M30 14C38 22 46 18 54 24C58 27 62 26 66 30', 'none', 2.6, '#7a1020') + p_('M34 21L38 14M42 23L45 15.5M50 25L54 18M58 30L61 23', 'none', 2.2) + p_('M10 58L4 58L4 63L10 63ZM90 58L96 58L96 63L90 63Z', '#9aa5b1', 1.8) },
  buttchin: { name: 'a butt chin', emoji: '🍑', at: 'chin', svg: p_('M50 72C43 68 34 73 36 81C38 90 47 90 50 85C53 90 62 90 64 81C66 73 57 68 50 72Z', '#ffbe98', 2.2, '#a0583a') + p_('M50 73L50 84', 'none', 2.2, '#a0583a') },
  toiletseat: { name: 'a toilet seat necklace', emoji: '🚽', at: 'eyes', svg: `<path d="M50 -10C84 -10 98 20 94 54C90 88 72 104 50 104C28 104 10 88 6 54C2 20 16 -10 50 -10ZM50 2C28 2 16 24 18 52C20 80 34 92 50 92C66 92 80 80 82 52C84 24 72 2 50 2Z" fill="#fbfdff" fill-rule="evenodd" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` + p_('M34 -7L33 -14L42 -14L42 -9M66 -7L67 -14L58 -14L58 -9', '#c9d3dc', 2) },
  fishmouth: { name: 'a fish in their mouth', emoji: '🐟', at: 'mouth', svg: p_('M40 69C50 60 66 60 74 69C78 66 84 62 88 61C86 67 86 72 88 78C84 76 78 73 74 70C66 79 50 79 40 69Z', '#56b4d9', 2.2) + o_(48, 68, 1.7, INK, 1) + p_('M56 64C59 67 59 71 56 74M63 65C66 68 66 71 63 73', 'none', 1.5, '#1f6f92') },
});

// ---------- where a photo's face parts are ----------
const Faces = {
  at: {}, busy: {}, lib: null,
  key: p => p.id + ':' + p.photoV,
  load() {
    return this.lib || (this.lib = (async () => {
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/face/face-api.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
      await faceapi.nets.tinyFaceDetector.loadFromUri('/face'); await faceapi.nets.faceLandmark68Net.loadFromUri('/face');
    })().catch(e => { this.lib = null; throw e; }));
  },
  // measure one picture; answers in 0..100 across the photo, or null if there's no face to be seen
  async measure(img) {
    await this.load();
    const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
    for (const pad of [0.18, 0, 0.45]) { // selfies are often too close up: a border helps
      const c = document.createElement('canvas'), n = 320, m = n * pad; c.width = c.height = Math.round(n + m * 2); const x = c.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, m, m, n, n);
      const all = await faceapi.detectAllFaces(c, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.35 })).withFaceLandmarks();
      const r = all.sort((a, b) => b.detection.box.area - a.detection.box.area)[0]; if (!r) continue;
      const q = r.landmarks.positions.map(p => [((p.x - m) / n) * 100, ((p.y - m) / n) * 100]), avg = (...i) => [0, 1].map(k => i.reduce((s, j) => s + q[j][k], 0) / i.length);
      const F = { eyeL: avg(36, 37, 38, 39, 40, 41), eyeR: avg(42, 43, 44, 45, 46, 47), nose: avg(30, 33), mouthL: q[48], mouthR: q[54], lipTop: avg(61, 62, 63), lipUp: avg(50, 51, 52), noseBase: q[33], chin: q[8], brow: avg(17, 18, 19, 20, 21, 22, 23, 24, 25, 26) };
      const d = Math.hypot(F.eyeR[0] - F.eyeL[0], F.eyeR[1] - F.eyeL[1]); if (d < 4) continue;
      return F;
    }
    return null;
  },
  get(p) {
    if (!p.photoV) return null; const k = this.key(p); if (k in this.at) return this.at[k];
    return null;
  },
  // find the face (once per photo), then move any doodles already on screen into place
  ready(p, code, ms = 6000) {
    if (!p.photoV) return Promise.resolve(null); const k = this.key(p); if (k in this.at) return Promise.resolve(this.at[k]);
    const job = this.busy[k] || (this.busy[k] = this.line = (this.line || Promise.resolve()).then(async () => { // one photo at a time
      try { const i = new Image(); i.src = `/photo?code=${encodeURIComponent(code)}&id=${encodeURIComponent(p.id)}&v=${p.photoV}`; await i.decode(); this.at[k] = await this.measure(i); } catch { this.at[k] = null; }
      document.querySelectorAll(`svg[data-face="${CSS.escape(k)}"] g[data-k]`).forEach(g => g.setAttribute('transform', doodleFit(g.dataset.k, this.at[k]))); return this.at[k];
    }));
    return Promise.race([job, new Promise(r => setTimeout(() => r(null), ms))]);
  },
};
// slide, turn and size a doodle so it sits on this face
function doodleFit(kind, F) {
  const d = DOODLES[kind]; if (!d || !F) return '';
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = F.eyeR[0] - F.eyeL[0], dy = F.eyeR[1] - F.eyeL[1], eye = Math.hypot(dx, dy) / 24, roll = Math.atan2(dy, dx) * 57.3, mw = Math.hypot(F.mouthR[0] - F.mouthL[0], F.mouthR[1] - F.mouthL[1]) / 22, near = (x, a, b) => Math.min(b, Math.max(a, x));
  const spot = { eyes: [[50, 45], mid(F.eyeL, F.eyeR), eye], eyeR: [[62, 45], F.eyeR, eye], brow: [[50, 34], F.brow, eye], nose: [[50, 54], F.nose, eye], lip: [[50, 62], mid(F.noseBase, F.lipUp), near(mw, eye * 0.8, eye * 1.15)], mouth: [[50, 67], F.lipTop, near(mw, eye * 0.75, eye * 1.2)], chin: [[50, 82], F.chin, eye] }[d.at];
  const [from, to, s] = spot; return `translate(${to[0].toFixed(2)} ${to[1].toFixed(2)}) rotate(${roll.toFixed(1)}) scale(${s.toFixed(3)}) translate(${-from[0]} ${-from[1]})`;
}

// ---------- spelling something out of a letter ----------
// (the names come from the server, lines.js, so nobody gets the same one twice in a game)
// a one-line marker alphabet, each letter 60 wide and 100 tall
const STROKES = {
  A: 'M0 100L30 0L60 100M12 64L48 64', B: 'M5 0L5 100M5 0C62 0 62 46 5 48C72 50 72 100 5 100', C: 'M58 16C40 -8 0 -4 0 50C0 104 42 108 58 84', D: 'M5 0L5 100M5 0C78 4 78 96 5 100', E: 'M56 0L5 0L5 100L58 100M5 48L46 48', F: 'M56 0L5 0L5 100M5 48L46 48', G: 'M58 16C40 -8 0 -4 0 50C0 104 58 108 58 56L34 56', H: 'M5 0L5 100M55 0L55 100M5 50L55 50', I: 'M30 0L30 100M10 0L50 0M10 100L50 100', J: 'M28 0L60 0M50 0L50 72C50 108 4 108 4 74', K: 'M5 0L5 100M56 0L5 56L58 100', L: 'M5 0L5 100L56 100', M: 'M2 100L8 0L32 62L56 0L62 100',
  N: 'M5 100L5 0L55 100L55 0', O: 'M30 0C-10 0 -10 100 30 100C70 100 70 0 30 0', P: 'M5 100L5 0C68 0 68 54 5 54', Q: 'M30 0C-10 0 -10 100 30 100C70 100 70 0 30 0M36 70L62 104', R: 'M5 100L5 0C68 0 68 52 5 52L58 100', S: 'M56 14C40 -8 2 -2 4 26C6 52 56 44 56 74C56 106 10 108 0 84', T: 'M0 0L60 0M30 0L30 100', U: 'M5 0L5 66C5 110 55 110 55 66L55 0', V: 'M0 0L30 100L60 0', W: 'M0 0L14 100L31 36L48 100L62 0', X: 'M3 0L57 100M57 0L3 100', Y: 'M0 0L30 48L60 0M30 48L30 100', Z: 'M3 0L57 0L3 100L58 100',
};
const initialOf = p => (p.name || '?').trim().charAt(0).toUpperCase();
// the word as SVG: the printed initial, then hand-drawn letters
function spellSVG(word, isNew) {
  const lines = word.split(' '), n = Math.max(...lines.map(w => w.length)), s = Math.min(79 / (n * 76 - 16), 0.245), gap = Math.min(34, 100 * s + 9), top = 50 - (gap * (lines.length - 1)) / 2;
  let out = '', first = null, seed = word.length * 7;
  lines.forEach((w, r) => [...w].forEach((ch, i) => {
    const x = 50 - ((w.length * 76 - 16) * s) / 2 + i * 76 * s, y = top + r * gap - 50 * s; seed = (seed * 73 + 41) % 997; const tilt = ((seed % 13) - 6) * 0.9, hop = ((seed % 7) - 3) * 0.35;
    if (!first) { first = [x + 30 * s, y + 50 * s]; return; }
    const d = STROKES[ch]; if (!d) return; const t = `translate(${x.toFixed(2)} ${(y + hop).toFixed(2)}) scale(${s.toFixed(4)}) rotate(${tilt.toFixed(1)} 30 50)`;
    // one path per pen stroke, so the elf lifts his pencil between them
    const parts = d.split(/(?=M)/); out += `<g transform="${t}">${parts.map(q => `<path d="${q}" class="under" fill="none" stroke="${INK}" stroke-width="${(30).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`).join('')}${parts.map(q => `<path d="${q}" class="ink" pathLength="1" fill="none" stroke="#ffe14a" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
  }));
  return `<g class="spell ${isNew ? 'new' : ''}">${out}</g><text class="ini" x="0" y="0" text-anchor="middle" dominant-baseline="central" font-size="${(122 * s).toFixed(1)}" style="--k:${(50 / (122 * s)).toFixed(2)};transform:translate(${first[0].toFixed(1)}px,${first[1].toFixed(1)}px)">${word[0]}</text>`;
}
function doodleSVG(kind, isNew, F) {
  const d = DOODLES[kind]; if (!d) return '';
  return `<g class="${isNew ? 'new' : ''}" data-k="${kind}" transform="${doodleFit(kind, F)}">${d.svg.replace(/<(path|circle)/g, '<$1 class="ink" pathLength="1"')}</g>`;
}

// p: { id, name, photoV, doodles }; opts: { code, size (css length), drawNew (kind to animate) }
function faceHTML(p, opts = {}) {
  const code = opts.code || (typeof CODE !== 'undefined' ? CODE : ''), size = opts.size || '40px', doodles = (opts.doodles || p.doodles || []).slice();
  const hue = [...(p.name || '?')].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360, word = p.photoV || !doodles.length ? null : p.word || null;
  const pic = p.photoV ? `<img src="/photo?code=${encodeURIComponent(code)}&id=${encodeURIComponent(p.id)}&v=${p.photoV}" alt="">` : `<span class="initial${word ? ' spelled' : ''}" style="background:hsl(${hue} 55% 42%)">${esc(initialOf(p))}</span>`;
  let svg = '';
  if (word) svg = `<svg viewBox="0 0 100 100" data-word="${esc(word)}" class="${opts.drawNew ? 'draw' : ''}">${spellSVG(word, !!opts.drawNew)}</svg>`;
  else if (doodles.length) {
    const F = Faces.get(p); if (p.photoV && !(Faces.key(p) in Faces.at)) Faces.ready(p, code);
    svg = `<svg viewBox="0 0 100 100" data-face="${p.photoV ? esc(Faces.key(p)) : ''}" class="${opts.drawNew ? 'draw' : ''}">${doodles.map(k => doodleSVG(k, k === opts.drawNew, F)).join('')}</svg>`;
  }
  return `<span class="face" style="--s:${size}">${pic}${svg}</span>`;
}

// draw the new part stroke by stroke over about `ms`; onTip(x, y) gets the pencil's place on the page (null = pencil up)
function drawInk(svg, ms, onTip) {
  return new Promise(done => {
    svg.classList.remove('draw'); const g = svg.querySelector('.new'), ink = g ? [...g.querySelectorAll('.ink')] : []; if (!ink.length) return done();
    const under = [...g.querySelectorAll('.under')], len = ink.map(p => { const m = p.getScreenCTM(); return Math.max(6, p.getTotalLength() * Math.hypot(m.a, m.b)); }), total = len.reduce((a, b) => a + b, 0), hop = Math.min(90, (ms * 0.3) / ink.length), draw = ms - hop * ink.length;
    ink.forEach(p => { p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1; p.style.fillOpacity = 0; p.style.opacity = 0; }); under.forEach(p => { p.style.opacity = 0; });
    let i = 0, t0 = performance.now(), up = true, wasX = null;
    const spot = (p, k) => { const q = p.getPointAtLength(p.getTotalLength() * k).matrixTransform(p.getScreenCTM()); return [q.x, q.y]; };
    const step = now => {
      if (!svg.isConnected) return done();
      while (i < ink.length) {
        const p = ink[i], dur = up ? hop : (len[i] / total) * draw, k = Math.min(1, (now - t0) / dur);
        if (up) { const to = spot(p, 0), a = wasX || to; onTip && onTip(a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k); if (k < 1) break; up = false; p.style.opacity = 1; } // moving to the next stroke
        else { p.style.strokeDashoffset = 1 - k; const q = spot(p, k); onTip && onTip(q[0], q[1]); if (k < 1) break; p.style.transition = 'fill-opacity .25s'; p.style.fillOpacity = ''; if (under[i]) under[i].style.opacity = .55; wasX = q; i++; up = true; }
        t0 += dur;
      }
      if (i >= ink.length) { onTip && onTip(null); return done(); }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// ---------- 3D icons instead of flat emoji ----------
// Every emoji we have a 3D picture for gets swapped wherever it shows up. The emoji stays in the page underneath (for screen readers and copying).
const Icons = {
  map: null, rx: null,
  async load() {
    try {
      const j = await (await fetch('/icons.json')).json(), im = new Image(); im.src = '/icons.webp'; await im.decode();
      const xmas = typeof Season === 'undefined' || Season.key === 'christmas', heads = new Set(['🎅', '🧝', '😈', '😏', '🤦', '😂', '🤔', '💤']); // the characters' faces only at Christmas
      this.n = j.n; this.rows = j.rows; this.map = Object.fromEntries(Object.entries(j.map).filter(([e]) => xmas || !heads.has(e)));
      this.rx = new RegExp(`(${Object.keys(this.map).join('|')})\\uFE0F?(?!\\u200D)`, 'gu');
      this.fix(document.body);
      new MutationObserver(list => { for (const m of list) { if (m.type === 'characterData') this.fix(m.target); else m.addedNodes.forEach(n => this.fix(n)); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch {}
  },
  skip: el => !el || el.closest('x-i,script,style,textarea,option,select,title,svg,[data-emoji]'),
  fix(root) {
    if (!root || !root.isConnected) return;
    if (root.nodeType === 3) return this.text(root); if (root.nodeType !== 1 || this.skip(root)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), all = []; for (let n = w.nextNode(); n; n = w.nextNode()) all.push(n); all.forEach(n => this.text(n));
  },
  text(n) {
    const t = n.nodeValue; this.rx.lastIndex = 0; if (!t || !this.rx.test(t) || this.skip(n.parentElement)) return; this.rx.lastIndex = 0;
    const box = document.createElement('x-t'); let at = 0;
    for (const m of t.matchAll(this.rx)) {
      if (m.index > at) box.append(t.slice(at, m.index)); const i = this.map[m[1]], e = document.createElement('x-i'); e.textContent = m[0];
      e.style.backgroundPosition = `${((i % this.n) / (this.n - 1)) * 100}% ${(Math.floor(i / this.n) / (this.rows - 1)) * 100}%`; e.style.backgroundSize = `${this.n * 100}% ${this.rows * 100}%`; box.append(e); at = m.index + m[0].length;
    }
    if (at < t.length) box.append(t.slice(at)); n.replaceWith(box);
  },
};
if (typeof document !== 'undefined') (document.body ? Promise.resolve() : new Promise(r => addEventListener('DOMContentLoaded', r))).then(() => Icons.load());
