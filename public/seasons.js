// Seasons: the game dresses up for whatever holiday is coming (or the one picked in ⚙️ Settings → 🎨 Look).
// Shared by the server (column letters, which season it is today) and every screen (words, emoji, colors).
(function (root) {
  const SEASONS = {
    christmas: {
      place: 'the North Pole', candy: 'candy cane', drink: 'eggnog',
      name: 'Christmas', word: 'SANTA', holiday: 'Christmas', greet: 'Merry Christmas', hoho: 'Ho ho ho',
      mascot: 'elf', mascots: 'elves', mascotEmoji: '🧝', host: '🎅', decor: '🎄', flakes: ['❄', '•'], tree: 'Christmas tree',
      when: 'day after Thanksgiving – Jan 6',
    },
    halloween: {
      place: 'the haunted house', candy: 'candy corn', drink: 'witch’s brew',
      name: 'Halloween', word: 'SPOOK', holiday: 'Halloween', greet: 'Happy Halloween', hoho: 'Mwahaha',
      mascot: 'goblin', mascots: 'goblins', mascotEmoji: '👺', host: '🎃', decor: '🎃', flakes: ['🦇', '🍂', '•'], tree: 'Spooky tree',
      when: 'October',
    },
    thanksgiving: {
      place: 'the turkey farm', candy: 'pumpkin pie', drink: 'apple cider',
      name: 'Thanksgiving', word: 'FEAST', holiday: 'Thanksgiving', greet: 'Happy Thanksgiving', hoho: 'Gobble gobble',
      mascot: 'turkey', mascots: 'turkeys', mascotEmoji: '🦃', host: '🥧', decor: '🍂', flakes: ['🍂', '🍁', '•'], tree: 'Harvest tree',
      when: 'Nov 1 – Thanksgiving',
    },
    valentine: {
      place: 'Cupid’s cloud', candy: 'chocolate heart', drink: 'pink lemonade',
      name: "Valentine's Day", word: 'HEART', holiday: "Valentine's Day", greet: "Happy Valentine's Day", hoho: 'Ooh la la',
      mascot: 'cupid', mascots: 'cupids', mascotEmoji: '👼', host: '💝', decor: '🌹', flakes: ['♥', '•'], tree: 'Love tree',
      when: 'Feb 1 – 14',
    },
    stpatrick: {
      place: 'the end of the rainbow', candy: 'gold coin', drink: 'green milkshake',
      name: "St. Patrick's Day", word: 'LUCKY', holiday: "St. Patrick's Day", greet: "Happy St. Patrick's Day", hoho: 'Top o’ the mornin’',
      mascot: 'leprechaun', mascots: 'leprechauns', mascotEmoji: '🧚', host: '🌈', decor: '🍀', flakes: ['☘', '•'], tree: 'Lucky tree',
      when: 'Mar 1 – 17',
    },
    easter: {
      place: 'the bunny burrow', candy: 'jelly bean', drink: 'chocolate milk',
      name: 'Easter', word: 'BUNNY', holiday: 'Easter', greet: 'Happy Easter', hoho: 'Hop hop hooray',
      mascot: 'bunny', mascots: 'bunnies', mascotEmoji: '🐰', host: '🐣', decor: '🥚', flakes: ['🌸', '•'], tree: 'Spring tree',
      when: '2 weeks before Easter',
    },
    july4: {
      place: 'the fireworks stand', candy: 'popsicle', drink: 'lemonade',
      name: 'Fourth of July', word: 'STARS', holiday: 'the Fourth of July', greet: 'Happy Fourth of July', hoho: 'Yee-haw',
      mascot: 'raccoon', mascots: 'raccoons', mascotEmoji: '🦝', host: '🇺🇸', decor: '🎆', flakes: ['✨', '★', '•'], tree: 'Tall tree',
      when: 'Jun 27 – Jul 7',
    },
    party: {
      place: 'the party bus', candy: 'cupcake', drink: 'fruit punch',
      name: 'Party (any time)', word: 'PARTY', holiday: 'party night', greet: 'Happy party night', hoho: 'Woo-hoo',
      mascot: 'gremlin', mascots: 'gremlins', mascotEmoji: '😈', host: '🎉', decor: '🎈', flakes: ['🎊', '•'], tree: 'Tree',
      when: 'the rest of the year',
    },
  };
  const ORDER = ['christmas', 'halloween', 'thanksgiving', 'valentine', 'stpatrick', 'easter', 'july4', 'party'];

  // Easter Sunday (Anonymous Gregorian algorithm)
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(Date.UTC(y, month - 1, day));
  }
  // 4th Thursday of November
  function thanksgiving(y) { const first = new Date(Date.UTC(y, 10, 1)).getUTCDay(); return 1 + ((4 - first + 7) % 7) + 21; }

  // which season a calendar day (in the family's time zone) belongs to
  function seasonFor(y, m, d) { // m = 1..12
    const day = Date.UTC(y, m - 1, d), DAY = 86400000;
    if (m === 12 || (m === 1 && d <= 6) || (m === 11 && d > thanksgiving(y))) return 'christmas';
    if (m === 11) return 'thanksgiving';
    if (m === 10) return 'halloween';
    if (m === 2 && d <= 14) return 'valentine';
    if (m === 3 && d <= 17) return 'stpatrick';
    const e = easter(y).getTime();
    if (day >= e - 14 * DAY && day <= e) return 'easter';
    if ((m === 6 && d >= 27) || (m === 7 && d <= 7)) return 'july4';
    return 'party';
  }
  function today(tz) {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
    return seasonFor(p[0], p[1], p[2]);
  }
  // 'auto' (or anything unknown) means "whatever season it is today"
  function resolve(key, tz) { return SEASONS[key] ? key : today(tz); }

  const api = { SEASONS, ORDER, seasonFor, today, resolve, easter, thanksgiving };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SEASON_DATA = api;
})(typeof window !== 'undefined' ? window : globalThis);
