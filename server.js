// Santa Bingo server — run with: node server.js
// No database needed: games are kept in memory and saved to games-data.json.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const QRCode = require('qrcode');
const Lines = require('./lines.js'); // everything the elf says, writes and draws

const PORT = Number(process.env.PORT) || 3000;
const MAX_PLAYERS = 150; // per game
const LETTERS = 'SANTA';
const SEASON_DATA = require('./public/seasons.js');
// the game's season: picked in ⚙️ Settings, or 'auto' = whatever holiday is coming (family's time zone)
const seasonOf = g => SEASON_DATA.resolve(settingsOf(g).season, process.env.STATS_TZ || 'America/Chicago');
// "S column" → "G column" etc. for the game's season
const lineName = (g, name, cells) => /^[A-Z] column$/.test(name) ? `${SEASON_DATA.SEASONS[seasonOf(g)].word[cells[0] % 5]} column` : name;
const PUBLIC = path.join(__dirname, 'public');
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'games-data.json');

// built-in roasts: every one is used at most once per game (the whole night)
const ROASTS = [
  "How embarrassing, you don't know how to read!",
  "Were your eyes closed?! That number was never called!",
  "Santa saw that. You are now on the NAUGHTY list.",
  "Did the eggnog mark that one for you?",
  "Rudolph has better eyesight than you, and he's a reindeer!",
  "Ho ho... NO. That number never came out!",
  "{name}, put the eggnog down and read the board!",
  "Somebody get {name} a pair of reading glasses for Christmas.",
  "That's not a bingo, that's a cry for help.",
  "Even the fruitcake is embarrassed for you.",
  "{name} is the reason the instructions are so simple.",
  "Wow. Bold. Wrong, but bold.",
  "The elves are laughing at you. Out loud. On a group chat.",
  "If being wrong was a gift, you'd be under the tree right now.",
  "Santa just moved you from naughty to \"needs supervision.\"",
  "That number is about as real as your gym membership.",
  "{name}, blink twice if someone else is marking your board.",
  "You marked that like you were sure. You were not.",
  "Grandma could do better, and she thinks the TV remote is the phone.",
  "That's the most confident mistake since someone invented fruitcake.",
  "{name} is playing a totally different game. Alone.",
  "Did you mark that with your elbow?",
  "Mrs. Claus has seen better cheating than that.",
  "You're not on the naughty list. You ARE the naughty list.",
  "Even the snowman saw that wasn't called, and he has coal for eyes.",
  "That number has never been called in the history of bingo.",
  "{name}, this is bingo, not \"make up your own numbers.\"",
  "Somebody check {name}'s cocoa. What's in there?!",
  "Your board has more fake news than a family group chat.",
  "The Grinch called. He wants his strategy back.",
  "I've seen candy canes with better judgment.",
  "That's not a mark, that's a wish.",
  "Bless your heart, {name}. Bless your whole heart.",
  "You hear numbers that aren't there? Should we be worried?",
  "Santa's checking his list twice, and you failed both times.",
  "That number was called... in your dreams, maybe.",
  "{name} just turned a bingo board into modern art.",
  "This is why you get socks every year.",
  "Your board looks like it was filled out by a raccoon.",
  "Even the dog knows that one wasn't called.",
  "Wrong number! Please hang up and try again.",
  "That's a lump-of-coal-level mistake.",
  "{name}, the numbers come from the BALL. Not your heart.",
  "Stop guessing. This isn't the lottery.",
  "I'd roast you more, but your board already did it.",
  "You have the reading skills of a gingerbread man. A headless one.",
  "Did you get your bingo training from a fortune cookie?",
  "{name} believes in Santa AND in that number. Both are a stretch.",
  "That mark should be sent to the North Pole for questioning.",
  "Even Rudolph's nose isn't as red as your face should be right now.",
  "Congratulations! You've won absolutely nothing!",
  "Someone confiscate {name}'s marker. For everyone's safety.",
  "That's a new low, and we've seen your dance moves.",
  "The ball machine wants a word with you.",
  "You must be fun at parties. Wait, you ARE at a party. Yikes.",
  "Somewhere, a bingo hall just lost its license because of you.",
  "{name}, that's not how numbers work. That's not how ANY of this works.",
  "Santa isn't mad. Just disappointed. Very, very disappointed.",
  "That mark has the energy of a re-gifted fruitcake.",
  "You read that board like you read the terms and conditions.",
  "That's a \"don't call us, we'll call you\" kind of mistake.",
  "Not even the elves would cheat that badly.",
  "Your eyes are writing checks your bingo board can't cash.",
  "{name} just invented a brand new number. Patent pending.",
  "Did you mark that during the commercial break?",
  "It's called bingo, not \"bing-oops.\"",
  "You just got out-bingoed by a toddler. Probably. Somewhere.",
  "Ho ho hold on, that's not even close!",
  "That's the saddest thing to happen since the Charlie Brown tree.",
  "The only thing you've won tonight is our pity.",
  "Was that a mark or did you sneeze on your phone?",
  "{name}, are you reading the numbers or making a wish list?",
  "Let me guess, you also think the Grinch was misunderstood.",
  "That number is more fake than a mall Santa's beard.",
  "Someone get {name} an eye exam for Christmas. And a calculator.",
  "That's going straight on your permanent record.",
  "That's not a bingo, that's a confession.",
  "Even the ugly sweater is shaking its head at you.",
  "You couldn't spot a called number if it came gift-wrapped.",
  "I've seen better marks on a kindergarten coloring page.",
  "{name}, step away from the phone. Slowly.",
  "This is the worst thing that's happened at Christmas since Uncle Gary's karaoke.",
  "That number was never called. Not once. Not ever. Not in this lifetime.",
  "You're the human version of tangled Christmas lights.",
  "Your bingo card should come with a warning label.",
  "Did you think nobody would check? Everybody checked.",
  "{name} brought confidence to a bingo game and forgot to bring eyes.",
  "Even the reindeer are dragging you. And they pull sleighs for a living.",
  "That mark is faker than the snow in Florida.",
  "Maybe stick to Go Fish, {name}.",
  "That's a mistake so big it needs its own Christmas special.",
  "You're not a winner. You're a \"participation sticker\" at best.",
  "Were you marking numbers or playing whack-a-mole?",
  "We all saw that. Every single one of us.",
  "{name}, the North Pole has filed a formal complaint.",
  "That's the kind of move that gets you uninvited next year.",
  "Did you mark that to the beat of Jingle Bells?",
  "You're like a Christmas light that's blinking but not working.",
  "Wrong! But you looked so happy for a second there.",
  "{name}'s board has more mistakes than a self-checkout lane.",
  "Santa's sleigh has better navigation than your finger.",
  "You just got roasted harder than chestnuts on an open fire.",
  "That's not a bingo. That's a Christmas miracle of wrongness.",
  "If you squint really hard... nope, still wrong.",
  "Did you get your numbers from a dream? Was it a weird dream?",
  "{name}, I've seen smarter decisions from a turkey in November.",
  "The elves have voted. You're out of the workshop.",
  "You marked that number like it owed you money.",
  "That one wasn't called, but your bluff sure was.",
  "Rumor has it that number is still in the machine, laughing at you.",
  "That's a five-alarm fire of a mistake.",
  "{name} is proof that Santa doesn't give out brains for Christmas.",
  "Even Frosty would melt from that level of embarrassment.",
  "Next year, Santa's bringing you a dictionary of numbers.",
  "That's not a mark, that's a tiny cry for attention.",
  "{name}, you can't just tap random squares and hope.",
  "Did your cat walk across your phone? Blame the cat.",
  "That number is as missing as your sense of direction.",
  "Ladies and gentlemen, the worst bingo player in the building.",
  "You're one bad mark away from being banned from the cookie table.",
  "{name}, we're going to need you to sit in the corner and think about this.",
  "That's an \"unwrap it and it's socks\" level disappointment.",
  "I'm not saying you cheated, but the board is saying it for me.",
  "That mark should come with a laugh track.",
  "Maybe the numbers are just shy around you, {name}.",
  "You just made a snowman look like a genius.",
  "That number is about as called as your ex.",
  "The mistletoe is the only thing that wants to be near you right now.",
  "Wrong again! Is this a hobby for you?",
  "{name}'s board is being studied by scientists as a warning.",
  "You've been elfed, but by your own bad decisions.",
  "That was so wrong, the Christmas lights flickered.",
  "Your board is a crime scene, {name}.",
  "That's a regift of a mistake. We've seen it before and we didn't want it then either.",
  "You're about as sharp as a marshmallow.",
  "Ho ho ho-ly cow, that's wrong.",
  "{name}, did you get your bingo license from a cereal box?",
  "That mark has the same energy as a burnt Christmas cookie.",
  "If wrong answers were presents, you'd be Santa.",
  "We should name that square after you: the Square of Shame.",
  "Your finger has a mind of its own, and it's not a good one.",
  "{name}, please return your bingo card to the nearest adult.",
  "That's a mistake you'll be hearing about at Thanksgiving.",
  "It wasn't called, but your name is about to be. In shame.",
  "That's more wrong than pineapple on a gingerbread house.",
  "Even the star on top of the tree can't look at you right now.",
  "{name} came to play bingo and chose chaos instead.",
  "Pack it up, {name}. The elves are taking your board away.",
];

// ---------- lines on a 5x5 card (cell index = row*5 + col) ----------
const LINES = [];
for (let r = 0; r < 5; r++) LINES.push({ name: `Row ${r + 1}`, cells: [0, 1, 2, 3, 4].map(c => r * 5 + c) });
for (let c = 0; c < 5; c++) LINES.push({ name: `${LETTERS[c]} column`, cells: [0, 1, 2, 3, 4].map(r => r * 5 + c) });
LINES.push({ name: 'Diagonal ↘', cells: [0, 6, 12, 18, 24] });
LINES.push({ name: 'Diagonal ↗', cells: [4, 8, 12, 16, 20] });
const FREE = 12;

// winning patterns the game master picks for each round
const PATTERNS = {
  line:    { name: 'Any line',       emoji: '\u2796', show: [10, 11, 12, 13, 14], shapes: LINES },
  corners: { name: 'Four corners',   emoji: '\u{1F532}', shapes: [{ name: 'Four corners', cells: [0, 4, 20, 24] }] },
  x:       { name: 'Big X',          emoji: '\u274C', shapes: [{ name: 'Big X', cells: [0, 4, 6, 8, 12, 16, 18, 20, 24] }] },
  cane:    { name: 'Candy cane',     emoji: '\u{1F36D}', shapes: [{ name: 'Candy cane', cells: [1, 2, 3, 6, 8, 11, 16, 21] }] },
  tree:    { name: 'Christmas tree', emoji: '\u{1F384}', shapes: [{ name: 'Christmas tree', cells: [2, 6, 7, 8, 10, 11, 12, 13, 14, 17, 22] }] },
  frame:   { name: 'Picture frame',  emoji: '\u{1F5BC}\uFE0F', shapes: [{ name: 'Picture frame', cells: [0, 1, 2, 3, 4, 5, 9, 10, 14, 15, 19, 20, 21, 22, 23, 24] }] },
};
const patternOf = g => PATTERNS[g.pattern] || PATTERNS.line;
const patternInfo = g => {
  const pt = patternOf(g);
  return { key: PATTERNS[g.pattern] ? g.pattern : 'line', name: pt.name, emoji: pt.emoji, cells: pt.show || pt.shapes[0].cells };
};

// ---------- state ----------
let games = {};
const own = (o, k) => o != null && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const G = code => (own(games, code) ? games[code] : undefined);           // game by code (safe for odd input)
const P = (g, pid) => (g && own(g.players, pid) ? g.players[pid] : undefined); // player in a game
function loadGames(file) {
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) || {};
  for (const g of Object.values(parsed)) {
    // a review timer doesn't survive a restart, so don't leave the game stuck paused
    if (g.review && !(g.review.until > Date.now())) g.review = null;
    g.berserk = null; // the sugar-rush timer doesn't survive a restart
  }
  return parsed;
}
try {
  if (fs.existsSync(DATA_FILE)) games = loadGames(DATA_FILE);
} catch (e) {
  // the main file is damaged (e.g. the PC lost power mid-save): fall back to the last good copy
  try { games = loadGames(DATA_FILE + '.bak'); console.warn('Saved games were damaged, restored the backup copy.'); }
  catch { console.warn('Could not read saved games, starting fresh.'); games = {}; }
}
// a review that was on screen when the server restarted still closes itself on time
for (const g of Object.values(games)) {
  if (g.review) { const at = g.review.at; setTimeout(() => { if (g.review && g.review.at === at) { g.review = null; broadcast(g.code); } }, g.review.until - Date.now()); }
}

let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    // write to a temp file, then swap it in, so a crash mid-save can't wipe the games
    const tmp = DATA_FILE + '.tmp';
    fs.writeFile(tmp, JSON.stringify(games), err => {
      if (err) return console.warn('Could not save games:', err.message);
      fs.copyFile(DATA_FILE, DATA_FILE + '.bak', () => fs.rename(tmp, DATA_FILE, e => { if (e) fs.writeFile(DATA_FILE, JSON.stringify(games), () => {}); }));
    });
  }, 300);
}

const id = (n = 8) => crypto.randomBytes(n).toString('hex').slice(0, n);
function newGameCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do { code = Array.from({ length: 4 }, () => chars[crypto.randomInt(chars.length)]).join(''); } while (games[code]);
  return code;
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function newCard() {
  const card = new Array(25);
  for (let c = 0; c < 5; c++) {
    const pool = shuffle(Array.from({ length: 15 }, (_, i) => c * 15 + i + 1)).slice(0, 5).sort((a, b) => a - b);
    for (let r = 0; r < 5; r++) card[r * 5 + c] = pool[r];
  }
  card[FREE] = 0; // free space
  return card;
}
const label = n => `${LETTERS[Math.floor((n - 1) / 15)]}${n}`;

// ---------- claim checking ----------
function paperClaim(g, number) {
  const p = Object.values(g.players).find(x => x.paper && String(x.paper) === String(number).replace(/\D/g, ''));
  if (!p) return { status: 404, body: { error: `There is no paper board #${number}.` } };
  if (p.blackout) return { status: 409, body: { error: `${p.name} is blacked out already.` } };
  if (p.pendingClaim) return { status: 409, body: { error: 'That board is already being checked!' } };
  if (!g.drawn.length) return { status: 409, body: { error: 'No numbers have been drawn yet!' } };
  if (g.oneGift && p.gifts > 0 && waitingForGift(g).length) return { status: 409, body: { error: `${p.name} already got a gift! (One gift each is on.)` } };
  p.marks = [FREE, ...p.card.map((n, i) => i).filter(i => i !== FREE && g.drawn.includes(p.card[i]))]; // a paper board "has" every called number
  p.pendingClaim = true;
  g.review = null;
  const c = checkClaim(g, p);
  c.yelled = true; c.paper = p.paper; // you heard them yell it, that's why you're checking the board
  g.claims.push(c);
  broadcast(g.code);
  return { status: 200, body: { ok: true, name: p.name, number: p.paper } };
}
function readyToWin(game, player) {
  if (player.blackout || player.pendingClaim) return false;
  const drawn = new Set(game.drawn);
  const isGood = idx => idx === FREE || (player.marks.includes(idx) && drawn.has(player.card[idx]));
  const SHAPES = patternOf(game).shapes;
  if (player.card.every((_, i) => isGood(i))) return true;
  return SHAPES.some((l, i) => !player.usedLines.includes(i) && l.cells.every(isGood));
}
// "one gift each": someone who already won waits until every player has a gift
function waitingForGift(game) { return Object.values(game.players).filter(p => !(p.gifts > 0)); }
function checkClaim(game, player) {
  const drawn = new Set(game.drawn);
  const isGood = idx => idx === FREE || (player.marks.includes(idx) && drawn.has(player.card[idx]));
  const isMarked = idx => idx === FREE || player.marks.includes(idx);
  const SHAPES = patternOf(game).shapes;
  const validLines = SHAPES.map((l, i) => (l.cells.every(isGood) ? i : -1)).filter(i => i >= 0);
  const newLines = validLines.filter(i => !player.usedLines.includes(i));
  const blackout = player.card.every((_, i) => isGood(i));
  // Only the spaces of the pattern they're claiming get checked -- never the whole board --
  // so tapping everything and yelling bingo doesn't tell anyone which numbers weren't called.
  let verdict, check = [];
  if (blackout && !player.blackout) { verdict = 'blackout'; check = player.card.map((_, i) => i); } // a full board always counts
  else if (newLines.length) { verdict = 'bingo'; check = newLines.flatMap(i => SHAPES[i].cells); }
  else {
    verdict = 'false';
    // the fully-marked pattern they were probably going for: the one with the fewest uncalled spaces
    const tried = SHAPES.map((l, i) => ({ i, cells: l.cells, bad: l.cells.filter(c => !isGood(c)).length }))
      .filter(t => !player.usedLines.includes(t.i) && t.cells.every(isMarked))
      .sort((a, b) => a.bad - b.bad);
    if (tried.length) check = tried[0].cells;
  }
  const cells = [...new Set(check)].filter(i => i !== FREE);
  // walk the cells column by column (S1, S2, ... like reading down the board)
  const order = cells.sort((a, b) => (a % 5) - (b % 5) || a - b);
  const sequence = order.map(idx => ({ idx, num: player.card[idx], label: label(player.card[idx]), ok: drawn.has(player.card[idx]) }));
  const wrong = sequence.filter(s => !s.ok).length;
  return {
    claimId: id(10),
    playerId: player.id,
    name: player.name,
    card: player.card,
    marks: [...player.marks],
    sequence,
    validLines,
    newLines,
    newLineNames: newLines.map(i => lineName(game, SHAPES[i].name, SHAPES[i].cells)),
    wrong,
    verdict,
    ...pickRoasts(game, player, wrong),
    gift: (verdict === 'bingo' || verdict === 'blackout') ? giftWords(game, player, verdict) : null,
    yelled: null, // the host decides if they really yelled it out loud
    revealed: false,
    applied: false,
  };
}
// 🎁 what a winner gets, in words for the TV, the phone and the caller (⚙️ Settings → 🎁 Gifts)
function giftWords(g, player, verdict) {
  const st = settingsOf(g), name = player.name, black = verdict === 'blackout';
  if (!st.giftsOn) return { kind: 'none', head: black ? `${name} wins with a full board!` : `${name} wins!`, rule: '🏆 Bragging rights!', say: `${name} wins!` };
  // count real bingos already waiting in line ahead of this one, so two at once don't both get "the last new gift"
  const ahead = g.claims.filter(c => c.verdict === 'bingo' || c.verdict === 'blackout').length;
  const left = st.pileSize ? Math.max(0, st.pileSize - (g.giftsOut || 0) - ahead) : null;
  let kind = { newOnly: 'new', stealOnly: 'steal', choice: 'choice', pileFirst: 'pileFirst' }[st.giftRule] || 'choice';
  if (kind === 'pileFirst') kind = left === null || left > 0 ? 'new' : 'steal';
  if (left === 0 && kind !== 'steal') kind = 'steal'; // nothing left under the tree
  const rules = [];
  if (kind !== 'new') {
    if (black && st.blackoutSteal && st.stealFreeze) rules.push('Blackout: you can steal ANY gift, even safe ones!');
    else rules.push(st.stealFreeze ? `A gift is safe after it’s been stolen ${st.stealFreeze} time${st.stealFreeze > 1 ? 's' : ''}.` : 'Every gift is fair game!');
    if (st.noStealBack) rules.push('No stealing right back.');
  }
  if (left !== null && kind !== 'steal') rules.push(left - 1 ? `${left - 1} gift${left - 1 === 1 ? '' : 's'} left in the pile after yours.` : 'That’s the last new gift in the pile!');
  const head = { new: `${name}, pick a new gift from the pile!`, steal: left === 0 && st.giftRule !== 'stealOnly' ? `The pile is empty! ${name}, steal a gift!` : `${name}, steal a gift from someone!`, choice: `${name}, pick a new gift or steal one!` }[kind];
  const say = { new: `${name}, pick a new gift from the pile!`, steal: `${name}, steal a gift from someone!`, choice: `${name}, pick a new gift, or steal one!` }[kind];
  return { kind, head, rule: rules.join(' '), say };
}
// 🔥 adult roast mode (18+, switched on in ⚙️ Settings after an age check). Brutal, but about the bingo, not who people are.
const ADULT_ROASTS = [
  "{name}, you had ONE job. Listen to numbers. A golden retriever could do this, and he'd be less smug about it.",
  "That's not a bingo, {name}. That's a cry for help with a dauber.",
  "{name}, I've seen smarter boards at a Chuck E. Cheese. And those were the ones the kids threw up on.",
  "Congratulations, {name}! You just yelled BINGO with the confidence of a man who has never once been right.",
  "{name}, your board is so wrong it should come with a warning label and a lawyer.",
  "Damn, {name}. Even the elf is embarrassed for you, and he's been eating syrup off the floor.",
  "{name}, you couldn't win this game if we handed you the balls one at a time and pointed.",
  "Somewhere, {name}'s third-grade math teacher just felt a cold chill and doesn't know why.",
  "{name}, that wasn't a bingo. That was a hate crime against the number 75.",
  "Bold move, {name}. Wrong as hell, but bold.",
  "{name}, you're the reason they put instructions on shampoo.",
  "If being wrong burned calories, {name}, you'd be a damn supermodel by now.",
  "{name}, Santa just moved you from the naughty list to the 'genuinely concerning' list.",
  "We're not mad, {name}. We're just disappointed. Okay, we're also a little mad.",
  "{name}, you yelled BINGO like you were proposing, and just like last time, the answer is no.",
  "That board has more made-up numbers than {name}'s tax return.",
  "{name}, the elf has filed a restraining order against your dauber.",
  "{name}, you're like a GPS that only says 'recalculating.' Every damn time.",
  "Even autocorrect couldn't fix what {name} just did.",
  "{name}, I'd explain what went wrong, but I left my crayons in the car.",
  "{name}, you have the confidence of a Christmas tree on a Ford Pinto roof.",
  "Give it up for {name}, who just turned a family bingo night into a cautionary tale!",
  "{name}, your board looks like you played bingo by smelling the numbers.",
  "Somebody check on {name}'s brain. I think it's buffering.",
  "{name}, you've been wrong so many times tonight the elf started a tally on the fridge.",
  "That wasn't a bingo, {name}. That was a confession.",
  "{name}, you're the human version of a participation trophy that got left out in the rain.",
  "Hey {name}, the numbers are CALLED OUT LOUD. You don't have to make your own.",
  "{name}, your gift this year is a hearing test. Merry Christmas.",
  "The only thing {name} has lined up tonight is disappointment.",
  "{name}, even the fruitcake has more going on upstairs than you right now.",
  "I've seen better guesses from a Magic 8 Ball with a cracked window, {name}.",
  "{name}, you're one wrong bingo away from being uninvited from next Christmas.",
  "Damn, {name}, did you mark your board or just sneeze on it?",
  "{name}, that's the most wrong a person has been since somebody said 'hold my eggnog.'",
  "{name}, your bingo card just asked for a new owner.",
  "Ladies and gentlemen, {name}: proof that you can be loud AND wrong at the same time.",
  "{name}, you couldn't find a bingo with a map, a flashlight, and the elf holding your hand.",
  "{name}, if stupidity glowed, you'd be the star on top of the tree.",
  "Not a bingo, {name}. Not even close. Not even in the same ZIP code.",
  "{name}, the reindeer are laughing at you. And they eat lichen off rocks for fun.",
  "{name}, you yelled bingo so fast your brain is still back there trying to catch up.",
  "We're gonna need a bigger roast for {name}. This one's running out of material.",
  "{name}, you're like a snow globe: shaken up, full of crap, and nothing inside makes sense.",
  "Hey {name}, just so you know, the 'B' in bingo doesn't stand for 'bullshit.'",
  "{name}, that's a lot of confidence for somebody holding a board full of lies.",
  "Somebody give {name} a juice box and a nap. It's been a long night for that brain.",
  "{name}, you've single-handedly lowered the IQ of this whole Christmas party.",
  "{name}, the elf took one look at your board and asked for a transfer to the North Pole mailroom.",
  "{name}, if you were a Christmas light, you'd be the one that makes the whole strand go out.",
  "{name}, your bingo skills are like your cooking: everybody's too polite to say it, except me.",
  "Wow, {name}. Just wow. Grab a seat, think about your choices, and maybe a stiff drink.",
  "{name}, that board is faker than Uncle Bob's 'I'll pay you back.'",
  "{name}, I'm not saying you're the worst bingo player ever. The scoreboard is saying it.",
  "Merry Christmas, {name}! Your gift is the shame. Enjoy it, it's one size fits all.",
  "{name}, you've got the attention span of a squirrel that's been mainlining candy canes.",
  "{name}, that's not a winning line. That's a crime scene.",
  "Did {name} just call bingo? Bless your heart. And by that I mean what the hell.",
  "{name}, you're the plot twist nobody asked for.",
  "Breaking news: {name} is still wrong. More at eleven.",
];
// One roast for every wrong square. Nothing said in a game is ever said again in that game (it remembers across rounds and restarts):
// the game master's own lines go first, then the built-in ones, and if those ever run out, mix-and-match ones.
function pickRoasts(game, player, count) {
  if (!count) return { roast: null, extraRoasts: [] };
  if (game.kids) return { roast: Lines.kidNope(game, player.name), extraRoasts: [] }; // kids mode: no roasts, just encouragement
  const set = settingsOf(game), adult = set.roastMode === 'adult', mine = (game.roasts || []).filter(Boolean), out = [];
  if (adult) tally(game, 'adultRoasts');
  while (out.length < count) {
    const own = mine.find(r => !Lines.bag(game, 'say')[Lines.hash(r)]); if (own) Lines.bag(game, 'say')[Lines.hash(own)] = 1;
    const line = own
      || (set.ownOnly && mine.length ? Lines.least(game, 'own', mine) : null) // "only mine": there's nothing else to say, so go around again, evenly
      || (adult ? Lines.fresh(game, 'say', [...ADULT_ROASTS, ...Lines.ADULT_CALLS]) : null) || Lines.fresh(game, 'say', [...ROASTS, ...Lines.CALLS]) || Lines.mixInsult(game);
    out.push(Lines.fill(line, player.name));
  }
  return { roast: out[0], extraRoasts: out.slice(1) };
}

// ---------- the Naughty Elf ----------
function elfTargets(g, exceptId) {
  return Object.values(g.players).filter(p => p.id !== exceptId && !p.pendingClaim && !p.blackout && !p.paper && !(g.berserk && g.berserk.pid === p.id));
}
// what comes with every visit: an insult, a new name for you, a drawing on your picture and one of his letters
function elfExtras(g, target) {
  const set = settingsOf(g), own = set.ownOnly && (g.roasts || []).some(Boolean); // "only my insults" also keeps the elf's own insults quiet
  const doodle = elfDoodle(g, target);
  return { doodle, doodles: target.doodles, word: target.word || null, insult: own && !g.kids ? null : Lines.elfInsult(g, target.name, g.kids ? 'kids' : set.roastMode), alias: Lines.fakeName(g, !!g.kids), letter: g.kids ? 0 : Lines.least(g, 'letter', [...Array(Lines.LETTERS).keys()]) };
}
// the elf either steals a mark off the board or marks a space for them (usually a wrong one)
function elfSend(g, from, target) {
  tally(g, g.kids ? 'elfDoodles' : 'elfPranks', 1, target.name);
  if (g.kids) { // kids mode: the elf only draws silly things on your picture, your board is safe
    target.elfHits = (target.elfHits || 0) + 1;
    g.elf = { on: true, holder: target.id, event: { id: id(10), to: target.id, toName: target.name, toPhotoV: target.photoV || 0, ...elfExtras(g, target), fromName: from ? from.name : null, action: 'doodle', idx: null, num: null, at: Date.now(), kids: true } };
    return;
  }
  const drawn = new Set(g.drawn);
  const marked = target.marks.filter(i => i !== FREE);
  const unmarked = target.card.map((_, i) => i).filter(i => i !== FREE && !target.marks.includes(i));
  let action = marked.length && (crypto.randomInt(2) === 0 || !unmarked.length) ? 'steal' : 'click';
  if (action === 'click' && !unmarked.length) action = 'steal';
  let pool;
  if (action === 'steal') { pool = marked.filter(i => drawn.has(target.card[i])); if (!pool.length) pool = marked; }
  else { pool = unmarked.filter(i => !drawn.has(target.card[i])); if (!pool.length) pool = unmarked; }
  let idx = null;
  if (pool.length) {
    idx = pool[crypto.randomInt(pool.length)];
    target.marks = action === 'steal' ? target.marks.filter(i => i !== idx) : [...target.marks, idx];
  }
  target.elfHits = (target.elfHits || 0) + 1;
  g.elf = {
    on: true, holder: target.id,
    event: { id: id(10), to: target.id, toName: target.name, toPhotoV: target.photoV || 0, ...elfExtras(g, target), fromName: from ? from.name : null, action, idx, num: idx === null ? null : target.card[idx], at: Date.now() },
  };
}
// putting the elf back on the shelf costs that player one random penalty
const FREEZE_MS = 12000;
const BERSERK_INTRO_MS = Number(process.env.BERSERK_INTRO_MS) || 9000; // time for the announcement before he goes wild
const THEMES = ['classic', 'night', 'light', 'rave'];
const DEFAULT_SETTINGS = {
  pranks: true,         // phones can send each other prank gifts
  sugarSecs: 30,        // how long the sugar-rush elf goes wild
  autoSugar: true,      // unleash him by himself on someone tapping lots of numbers that weren't called
  autoSugarAt: 5,       // ...this many uncalled marks
  theme: 'classic',     // colors on every screen
  reviewSecs: 15,       // how long "Review calls" stays on the big screen
  elfPenalties: true,   // putting the elf on the shelf costs a random penalty (off = always a silly dare)
  roastMode: 'classic', // 'classic' or 'adult' (🔥 18+, after an age check on the main screen)
  ownOnly: false,       // only use the game master's own insults
  giftsOn: true,        // a real SANTA BINGO wins a gift (off = just bragging rights 🏆)
  giftRule: 'choice',   // 'choice' new or steal · 'newOnly' · 'stealOnly' · 'pileFirst' new until the pile is empty, then steals
  pileSize: 0,          // how many gifts are under the tree (0 = don't count)
  stealFreeze: 0,       // a gift is safe after this many steals (0 = everything is on limits)
  noStealBack: false,   // can't steal right back the gift that was just stolen from you
  blackoutSteal: true,  // a blackout can steal any gift, even safe ones
  reviews: 1,           // "Review calls" per board per round (0 = none, 99 = unlimited)
  season: 'auto',       // 'auto' (by today's date) or christmas / halloween / thanksgiving / valentine / stpatrick / easter / july4 / party
};
// how many "Review calls" this board has left this round (the elf can take them away for the round)
function reviewsLeftOf(g, p) {
  const limit = settingsOf(g).reviews;
  if (p.noReview) return 0;
  if (limit >= 99) return 99;
  const used = p.reviewsUsed ?? (p.reviewsLeft === 0 ? 1 : 0); // games saved before this setting existed
  return Math.max(0, limit - used);
}
// the sugar-rush elf goes wild on one board: marks and un-marks spaces at random speeds
function startSugar(g, p, auto) {
  const code = g.code;
  const ms = SUGAR_MS() || settingsOf(g).sugarSecs * 1000;
  const run = { id: id(10), pid: p.id, name: p.name, auto: !!auto, until: Date.now() + ms + BERSERK_INTRO_MS, starts: Date.now() + BERSERK_INTRO_MS };
  g.berserk = run;
  tally(g, auto ? 'sugarAuto' : 'sugarManual', 1, p.name);
  p.sugarRound = g.round; // he only comes by himself once per round per person
  broadcast(code);
  // give everyone a few seconds to hear the announcement, then he goes wild
  const step = () => {
    const gg = G(code), pp = gg && P(gg, run.pid);
    if (!gg || gg.berserk !== run || !pp) return;
    if (Date.now() >= run.until) { gg.berserk = null; broadcast(code); return; }
    if (Date.now() >= run.starts) {
      // 1-3 spaces at a time, flipping on or off
      for (let k = 1 + crypto.randomInt(3); k > 0; k--) {
        const i = crypto.randomInt(25);
        if (i === FREE) continue;
        pp.marks = pp.marks.includes(i) ? pp.marks.filter(x => x !== i) : [...pp.marks, i];
      }
      notifyPlayers(code, [pp.id]);
    }
    // random speed: frantic bursts and little pauses
    const r = Math.random();
    setTimeout(step, r < 0.5 ? 90 + crypto.randomInt(160) : r < 0.85 ? 250 + crypto.randomInt(500) : 800 + crypto.randomInt(900));
  };
  setTimeout(step, 50);
}
// someone is tapping a bunch of numbers that were never called? the sugar-rush elf comes out by himself
function maybeAutoSugar(g, p) {
  const st = settingsOf(g);
  if (!st.autoSugar || g.kids || p.paper || p.pendingClaim || !g.drawn.length) return;
  if (g.berserk && g.berserk.until > Date.now()) return;
  if (p.sugarRound === g.round) return;
  const notCalled = p.marks.filter(i => i !== FREE && !g.drawn.includes(p.card[i])).length;
  if (notCalled >= st.autoSugarAt) startSugar(g, p, true);
}
function settingsOf(g) { return Object.assign({}, DEFAULT_SETTINGS, g.settings || {}); }
function cleanSettings(input, old) {
  const s = Object.assign({}, DEFAULT_SETTINGS, old || {});
  if (!input || typeof input !== 'object') return s;
  const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v))));
  if (input.sugarSecs != null && !isNaN(input.sugarSecs)) s.sugarSecs = num(input.sugarSecs, 10, 120);
  if (typeof input.autoSugar === 'boolean') s.autoSugar = input.autoSugar;
  if (input.autoSugarAt != null && !isNaN(input.autoSugarAt)) s.autoSugarAt = num(input.autoSugarAt, 3, 15);
  if (THEMES.includes(input.theme)) s.theme = input.theme;
  if (input.reviewSecs != null && !isNaN(input.reviewSecs)) s.reviewSecs = num(input.reviewSecs, 5, 60);
  if (typeof input.elfPenalties === 'boolean') s.elfPenalties = input.elfPenalties;
  if (['classic', 'adult'].includes(input.roastMode)) s.roastMode = input.roastMode;
  if (typeof input.ownOnly === 'boolean') s.ownOnly = input.ownOnly;
  for (const k of ['pranks', 'giftsOn', 'noStealBack', 'blackoutSteal']) if (typeof input[k] === 'boolean') s[k] = input[k];
  if (['choice', 'newOnly', 'stealOnly', 'pileFirst'].includes(input.giftRule)) s.giftRule = input.giftRule;
  if (input.pileSize != null && !isNaN(input.pileSize)) s.pileSize = num(input.pileSize, 0, 300);
  if ([0, 1, 2, 3, 5, 99].includes(Number(input.reviews))) s.reviews = Number(input.reviews);
  if (input.season === 'auto' || SEASON_DATA.SEASONS[input.season]) s.season = input.season;
  if (input.stealFreeze != null && !isNaN(input.stealFreeze)) s.stealFreeze = num(input.stealFreeze, 0, 5);
  return s;
}
const SUGAR_MS = () => (Number(process.env.BERSERK_MS) || 0); // tests can shorten it
function elfNap(g, p) {
  const drawn = new Set(g.drawn);
  const soft = g.kids || !settingsOf(g).elfPenalties; // kids mode (or penalties switched off): only silly dares
  const kinds = soft ? ['dare'] : ['freeze', 'extra', 'erase', 'dare'];
  if (!soft && reviewsLeftOf(g, p) > 0) kinds.push('noreview');
  let kind = kinds[crypto.randomInt(kinds.length)];
  const unmarked = p.card.map((_, i) => i).filter(i => i !== FREE && !p.marks.includes(i));
  const marked = p.marks.filter(i => i !== FREE);
  if (kind === 'extra' && unmarked.length < 1) kind = 'freeze';
  if (kind === 'erase' && marked.length < 1) kind = 'extra';
  if (kind === 'extra' && unmarked.length < 1) kind = 'freeze';
  const pickN = (list, n) => { const a = list.slice(), out = []; while (a.length && out.length < n) out.push(a.splice(crypto.randomInt(a.length), 1)[0]); return out; };
  let idxs = [], text, dare = null;
  if (kind === 'freeze') { p.frozenUntil = Date.now() + FREEZE_MS; text = `Back on the shelf… but he FROZE your board for ${FREEZE_MS / 1000} seconds first! 🧊`; }
  else if (kind === 'extra') {
    const wrong = unmarked.filter(i => !drawn.has(p.card[i]));
    idxs = pickN(wrong.length >= 2 ? wrong : unmarked, 2);
    p.marks = [...p.marks, ...idxs];
    text = `On his way up to the shelf, the elf scribbled ${idxs.length} extra space${idxs.length > 1 ? 's' : ''} on your board! ✏️ Better find ${idxs.length > 1 ? 'them' : 'it'}…`;
  } else if (kind === 'erase') {
    const good = marked.filter(i => drawn.has(p.card[i]));
    idxs = pickN(good.length ? good : marked, 2);
    p.marks = p.marks.filter(i => !idxs.includes(i));
    text = `Before climbing back on the shelf, the elf rubbed out ${idxs.length} of your marks! 🧽 Find ${idxs.length > 1 ? 'them' : 'it'} again!`;
  } else if (kind === 'noreview') { p.noReview = true; text = 'The elf took your Review button up to the shelf with him. No review for you this round! 📋📚'; }
  else { dare = Lines.least(g, 'dare', g.kids ? Lines.KID_DARES : Lines.DARES); text = `The elf only goes back on the shelf if you do this: ${dare}`; }
  p.elfNaps = (p.elfNaps || 0) + 1;
  g.elf = { on: true, holder: null, sleeping: true, event: null, nap: { id: id(10), to: p.id, name: p.name, kind, text, dare, idxs, at: Date.now() } };
  return g.elf.nap;
}
// ---------- prank gifts: any phone can send another phone a quick silly surprise (the pictures are in public/pranks.js) ----------
const PRANKS = ['wrap', 'glitter', 'snow', 'lights', 'flip', 'slobber', 'boxes', 'socks', 'toot', 'cocoa'];
const PRANK_WAIT = Number(process.env.PRANK_WAIT) || 15000; // between two gifts from the same person
const PRANK_REST = Number(process.env.PRANK_REST) || 25000; // peace and quiet after getting one
const prankable = (g, t, now) => !t.paper && !t.pendingClaim && !(g.berserk && g.berserk.pid === t.id && g.berserk.until > now) && !(t.frozenUntil > now) && (t.prankRest || 0) <= now;
function sendPrank(g, from, t, kind, now) {
  const seen = t.prankSeen || [], pool = PRANKS.filter(k => !seen.includes(k)); // everyone gets all of them before any comes back
  if (!pool.length) t.prankSeen = [];
  const k = PRANKS.includes(kind) ? kind : (pool.length ? pool : PRANKS)[crypto.randomInt(pool.length || PRANKS.length)];
  t.prankSeen = [...(t.prankSeen || []), k].slice(-PRANKS.length + 1);
  t.prank = { id: id(10), kind: k, from: from.id, fromName: from.name, at: now }; t.prankRest = now + PRANK_REST;
  g.lastPrank = { id: t.prank.id, kind: k, fromName: from.name, toName: t.name, at: now };
  tally(g, 'pranks', 1, from.name);
  return t.prank;
}
// selfies: small JPEG data URLs from the phone
function cleanPhoto(photo) {
  if (typeof photo !== 'string' || photo.length > 300000) return null;
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo) ? photo : null;
}
const MAX_DOODLES = 4;
// a new drawing for their photo (the least-used one tonight that isn't already on them) or, with no photo, a new silly name spelled from their first letter
function elfDoodle(g, p) {
  const kids = !!g.kids, have = p.doodles || [], pool = kids ? Lines.KID_DOODLES : Lines.DOODLES;
  if (!p.photo) { const w = Lines.letterName(g, p.name, kids); if (w) { p.word = w; p.wordKids = kids; } }
  const kind = Lines.least(p.photo ? g : { seen: {} }, 'doodle', pool, k => have.includes(k));
  p.doodles = [...have, kind].slice(-MAX_DOODLES);
  return kind;
}
// what everyone's screen may show of it: switching to kids mode hides anything he drew before
const doodlesOf = (g, p) => (p.doodles || []).filter(k => !g.kids || Lines.KID_DOODLES.includes(k));
const wordOf = (g, p) => (p.word && (!g.kids || p.wordKids) ? p.word : null);
function elfSendRandom(g, exceptId, from = null) {
  const list = elfTargets(g, exceptId);
  if (!list.length) { if (g.elf) g.elf.holder = null; return false; }
  elfSend(g, from, list[crypto.randomInt(list.length)]);
  return true;
}

function applyClaim(game, claim) {
  if (claim.applied) return;
  claim.applied = true;
  claim.revealed = true;
  const p = P(game, claim.playerId);
  if (!p) return;
  p.pendingClaim = false;
  tally(game, { forfeit: 'forfeits', false: 'falseBingos', bingo: 'bingos', blackout: 'blackouts' }[claim.verdict] || 'claims', 1, p.name);
  if (claim.verdict === 'false' && claim.wrong && !game.kids) tally(game, 'roasted', 1, p.name);
  if (claim.verdict === 'forfeit') {
    // didn't yell it: no gift, and the bingo they had is burned
    p.forfeits = (p.forfeits || 0) + 1;
    p.usedLines.push(...claim.newLines);
    p.notice = { id: claim.claimId, verdict: 'forfeit' };
    return;
  }
  if (claim.verdict === 'false') { if (claim.wrong && !game.kids) p.falseClaims = (p.falseClaims || 0) + 1; return; } // 🤡 only for marking numbers that were never called
  p.gifts = (p.gifts || 0) + 1;
  game.giftsOut = (game.giftsOut || 0) + 1;
  p.usedLines.push(...claim.newLines);
  if (claim.verdict === 'blackout') p.blackout = true;
}

// ---------- views sent to screens ----------
function onlineCount(code, pid) {
  return clients.filter(c => c.code === code && c.playerId === pid).length;
}
function hostView(g) {
  return {
    role: 'host',
    code: g.code, name: g.name, drawn: g.drawn, current: g.current, round: g.round,
    players: Object.values(g.players).map(p => ({
      id: p.id, name: p.name, gifts: p.gifts || 0, falseClaims: p.falseClaims || 0,
      forfeits: p.forfeits || 0, blackout: !!p.blackout, online: onlineCount(g.code, p.id) > 0, marked: p.marks.length - 1,
      card: p.card, marks: p.marks, pendingClaim: !!p.pendingClaim, pranked: p.pranked || 0, elfHits: p.elfHits || 0, joinedAt: p.joinedAt || 0,
      photoV: p.photoV || 0, doodles: doodlesOf(g, p), word: wordOf(g, p), paper: p.paper || 0, master: g.master === p.id,
      notCalled: p.paper ? 0 : p.marks.filter(i => i !== FREE && !g.drawn.includes(p.card[i])).length, // 🕵️ hint for the game master
    })).sort((a, b) => b.gifts - a.gifts || a.name.localeCompare(b.name)),
    claim: g.claims[0] || null,
    review: g.review || null,
    tally: g.tally || {},
    season: seasonOf(g),
    giftsOut: g.giftsOut || 0,
    reviewsLeft: g.reviewsLeft ?? 2,
    queued: Math.max(0, g.claims.length - 1),
    lines: patternOf(g).shapes.map(l => l.cells),
    pattern: patternInfo(g),
    kids: !!g.kids, oneGift: !!g.oneGift, settings: settingsOf(g),
    prank: g.lastPrank && Date.now() - g.lastPrank.at < 6000 ? g.lastPrank : null,
    berserk: g.berserk && g.berserk.until > Date.now() ? { id: g.berserk.id, pid: g.berserk.pid, name: g.berserk.name, auto: !!g.berserk.auto, left: g.berserk.until - Date.now(), wild: Math.max(0, g.berserk.starts - Date.now()) } : null,
    waiting: waitingForGift(g).map(p => p.name).sort((a, b) => a.localeCompare(b)),
    elf: g.elf ? { on: true, holderName: g.elf.holder && P(g, g.elf.holder) ? P(g, g.elf.holder).name : null, event: g.elf.event || null, sleeping: !!g.elf.sleeping, nap: g.elf.nap || null } : null,
    patterns: Object.entries(PATTERNS).map(([key, pt]) => ({ key, name: pt.name, emoji: pt.emoji, cells: pt.show || pt.shapes[0].cells })),
  };
}
function playerView(g, pid) {
  const p = P(g, pid);
  if (!p) return { role: 'player', code: g.code, kicked: true };
  const c = g.claims[0];
  return {
    role: 'player',
    code: g.code, name: g.name, round: g.round,
    current: g.current, drawnCount: g.drawn.length, drawn: g.drawn,
    kids: !!g.kids, oneGift: !!g.oneGift, readyToWin: readyToWin(g, p), theme: settingsOf(g).theme, reviewSecs: settingsOf(g).reviewSecs, giftsOn: settingsOf(g).giftsOn, season: seasonOf(g),
    giftWait: !!(g.oneGift && p.gifts > 0 && waitingForGift(g).length),
    master: g.master === pid ? {
      players: Object.values(g.players).map(x => ({ id: x.id, name: x.name, paper: x.paper || 0, busy: !!(x.pendingClaim || x.blackout) })).sort((a, b) => (a.paper - b.paper) || a.name.localeCompare(b.name)),
      ask: c && c.yelled === null ? { claimId: c.claimId, name: c.name } : null,
    } : null,
    berserk: g.berserk && g.berserk.until > Date.now() ? { id: g.berserk.id, isMe: g.berserk.pid === pid, name: g.berserk.name, left: g.berserk.until - Date.now() } : null,
    pranks: settingsOf(g).pranks ? { wait: Math.max(0, (p.prankNext || 0) - Date.now()), people: Object.values(g.players).filter(x => x.id !== pid && !x.paper).map(x => ({ id: x.id, name: x.name })) } : null,
    prank: p.prank && Date.now() - p.prank.at < 15000 && !p.pendingClaim ? { id: p.prank.id, kind: p.prank.kind, from: p.prank.from, fromName: p.prank.fromName } : null,
    me: { id: p.id, name: p.name, card: p.card, marks: p.marks, gifts: p.gifts || 0, blackout: !!p.blackout, pendingClaim: !!p.pendingClaim, falseClaims: p.falseClaims || 0, reviewsLeft: reviewsLeftOf(g, p), reviewsLimit: settingsOf(g).reviews, notice: p.notice || null, frozenLeft: Math.max(0, (p.frozenUntil || 0) - Date.now()), photoV: p.photoV || 0, doodles: p.doodles || [] },
    claim: c ? {
      claimId: c.claimId, name: c.name, isMe: c.playerId === pid, revealed: c.revealed, yelled: c.yelled,
      verdict: c.revealed ? c.verdict : null, roast: c.revealed && c.wrong ? c.roast : null, wrong: c.revealed ? c.wrong : null, gift: c.revealed ? c.gift : null,
    } : null,
    queued: Math.max(0, g.claims.length - 1),
    review: g.review || null,
    pattern: patternInfo(g),
    elf: g.elf ? {
      holderIsMe: g.elf.holder === pid,
      holderName: g.elf.holder && P(g, g.elf.holder) ? P(g, g.elf.holder).name : null,
      event: g.elf.event && g.elf.event.to === pid ? g.elf.event : null,
      targets: g.elf.holder === pid ? elfTargets(g, pid).map(x => ({ id: x.id, name: x.name })) : [],
      sleeping: !!g.elf.sleeping,
      nap: g.elf.nap && g.elf.nap.to === pid ? g.elf.nap : null,
    } : null,
  };
}

// ---------- live updates (Server-Sent Events) ----------
let clients = [];
function send(c) {
  const g = G(c.code);
  if (!g) { c.res.write(`data: ${JSON.stringify({ gone: true })}\n\n`); return; }
  const view = c.role === 'host' ? hostView(g) : playerView(g, c.playerId);
  c.res.write(`data: ${JSON.stringify(view)}\n\n`);
}
// Updates are batched: everything that happens within 60 ms goes out as one update per screen.
// A tap on a board only changes that player's phone and the main screen, so only they get an update.
const pending = new Map(); // code -> { all: bool, players: Set }
const BATCH_MS = 60;
function queue(code, playerIds) {
  let p = pending.get(code);
  if (!p) { p = { all: false, players: new Set() }; pending.set(code, p); setTimeout(() => flush(code), BATCH_MS); }
  if (playerIds) playerIds.forEach(id => p.players.add(id)); else p.all = true;
}
function flush(code) {
  const p = pending.get(code); pending.delete(code);
  if (!p) return;
  for (const c of clients) {
    if (c.code !== code) continue;
    if (p.all || c.role === 'host' || p.players.has(c.playerId)) send(c);
  }
  save();
}
function broadcast(code) { queue(code); }                       // everyone in the game
function notifyPlayers(code, ids) { queue(code, ids); }          // just these phones + the main screen
setInterval(() => clients.forEach(c => c.res.write(': ping\n\n')), 20000);

// ---------- helpers ----------
function lanAddresses() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal) out.push({ name, ip: a.address });
    }
  }
  const score = ({ name, ip }) => {
    let s = 0;
    if (/^192\.168\./.test(ip)) s += 3;
    else if (/^10\./.test(ip)) s += 2;
    else if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) s += 1;
    if (/wi-?fi|wlan|wireless/i.test(name)) s += 3;
    if (/ethernet/i.test(name)) s += 2;
    if (/vEthernet|virtual|vmware|virtualbox|hyper-v|wsl|docker|loopback|bluetooth/i.test(name)) s -= 10;
    return s;
  };
  return out.sort((a, b) => score(b) - score(a));
}
function readBody(req) {
  return new Promise(resolve => {
    let body = '';
    req.on('data', d => { body += d; if (body.length > 4e5) req.destroy(); }); // room for a small selfie
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { resolve({}); } });
  });
}
function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
const MIME = { '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.json': 'application/json', '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
// big files that rarely change: send them zipped, and let phones keep them. The 3D characters are asked for by version (?v=).
const bigFiles = {};
function big(name) {
  if (!bigFiles[name]) {
    const raw = fs.readFileSync(path.join(PUBLIC, name));
    bigFiles[name] = { raw, gz: require('zlib').gzipSync(raw, { level: 9 }), v: require('crypto').createHash('sha1').update(raw).digest('hex').slice(0, 10) };
  }
  return bigFiles[name];
}
function serveBig(req, res, name, cache) {
  const f = big(name), zip = /gzip/.test(req.headers['accept-encoding'] || '') && f.gz.length < f.raw.length * 0.95;
  res.writeHead(200, { 'Content-Type': MIME[path.extname(name)] || 'application/octet-stream', 'Cache-Control': cache, Vary: 'Accept-Encoding', ...(zip ? { 'Content-Encoding': 'gzip' } : {}) });
  res.end(zip ? f.gz : f.raw);
}
const BIG = new Set(['/face/face-api.js', '/face/tiny_face_detector_model.bin', '/face/face_landmark_68_model.bin', '/icons.webp']);
function serveFile(res, file) {
  const full = path.join(PUBLIC, file);
  if (!full.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': /[\\/]voice[\\/].*\.bin$/.test(full) ? 'public, max-age=31536000, immutable' : /[\\/]piano[\\/]/.test(full) ? 'public, max-age=86400' : 'no-store' });
    res.end(data);
  });
}

// ---------- API ----------
// ---------- hidden visitor counter (only you can see it, at /stats?key=YOUR_KEY) ----------
// Set the secret key as STATS_KEY in Render's Environment settings. Without a key the page
// only opens on the computer running the server (localhost). Note: on Render's free plan the
// counts start over whenever the server restarts or gets a new version.
const STATS_FILE = process.env.STATS_FILE || path.join(__dirname, 'stats-data.json');
const STATS_KEY = process.env.STATS_KEY || '';
let stats = { since: Date.now(), visits: { home: 0, tv: 0, phone: 0 }, devices: {}, joins: 0, gamesCreated: 0, peakOnline: 0, peakAt: 0, days: {}, recent: [], joined: [], events: {}, people: {} };
try { if (fs.existsSync(STATS_FILE)) stats = Object.assign(stats, JSON.parse(fs.readFileSync(STATS_FILE, 'utf8'))); } catch {}
stats.events = stats.events || {}; stats.people = stats.people || {};
let statsTimer = null;
// count something that happened in a game: site-wide, for this game, and (optionally) for one person by name
function tally(g, key, n = 1, who) {
  stats.events[key] = (stats.events[key] || 0) + n;
  if (g) { g.tally = g.tally || {}; g.tally[key] = (g.tally[key] || 0) + n; }
  if (who) {
    const k = String(who).trim().toLowerCase().slice(0, 30);
    let r = stats.people[k];
    if (!r && Object.keys(stats.people).length < 1000) r = stats.people[k] = { name: String(who).slice(0, 30) };
    if (r) { r[key] = (r[key] || 0) + n; r.name = String(who).slice(0, 30); }
  }
  saveStats();
}
function saveStats() {
  clearTimeout(statsTimer);
  statsTimer = setTimeout(() => fs.writeFile(STATS_FILE + '.tmp', JSON.stringify(stats), e => { if (!e) fs.rename(STATS_FILE + '.tmp', STATS_FILE, () => {}); }), 1000);
}
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: process.env.STATS_TZ || 'America/Chicago' });
function deviceKind(ua = '') {
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? 'Android phone' : 'Android tablet';
  if (/Windows/i.test(ua)) return 'Windows PC';
  if (/Macintosh/i.test(ua)) return 'Mac';
  if (/CrOS/i.test(ua)) return 'Chromebook';
  if (/bot|crawl|spider|preview|curl|wget/i.test(ua)) return 'bot';
  return 'other';
}
// every phone/computer gets an anonymous id cookie so the same person isn't counted twice
function countVisit(req, res, page) {
  const ua = req.headers['user-agent'] || '';
  const kind = deviceKind(ua);
  if (kind === 'bot') return;
  const m = /(?:^|;\s*)sbv=([a-z0-9]{8,20})/.exec(req.headers.cookie || '');
  let vid = m && m[1];
  if (!vid) {
    vid = id(12);
    const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    res.setHeader('Set-Cookie', `sbv=${vid}; Max-Age=31536000; Path=/; SameSite=Lax; HttpOnly${secure}`);
  }
  const d = today();
  const day = stats.days[d] || (stats.days[d] = { visits: 0, devices: [], joins: 0 });
  stats.visits[page] = (stats.visits[page] || 0) + 1;
  day.visits++;
  if (!day.devices.includes(vid)) day.devices.push(vid);
  if (!stats.devices[vid]) stats.devices[vid] = { first: Date.now(), kind };
  stats.devices[vid].last = Date.now();
  stats.recent.unshift({ t: Date.now(), page, kind, vid: vid.slice(0, 4) });
  stats.recent.length = Math.min(stats.recent.length, 60);
  saveStats();
}
function countJoin(g, name, req) {
  stats.joins++;
  const d = today(); const day = stats.days[d] || (stats.days[d] = { visits: 0, devices: [], joins: 0 }); day.joins++;
  stats.joined.unshift({ t: Date.now(), game: g.name, name, kind: deviceKind(req.headers['user-agent']) });
  stats.joined.length = Math.min(stats.joined.length, 200);
  saveStats();
}
function countOnline() {
  const now = new Set(clients.filter(c => c.role === 'player').map(c => c.code + c.playerId)).size;
  if (now > stats.peakOnline) { stats.peakOnline = now; stats.peakAt = Date.now(); saveStats(); }
  return now;
}
// the hidden 📊 window in ⚙️ Settings on the main screen (same secret key as /stats)
function statsJSON(req, res, url) {
  const local = /^(::1|127\.|::ffff:127\.)/.test(req.socket.remoteAddress || '') && !req.headers['x-forwarded-for'];
  if (!(STATS_KEY ? url.searchParams.get('key') === STATS_KEY : local)) return json(res, 403, { error: STATS_KEY ? 'Wrong secret key.' : 'Set STATS_KEY in Render to see stats.' });
  const devs = Object.values(stats.devices), kinds = {};
  for (const d of devs) kinds[d.kind] = (kinds[d.kind] || 0) + 1;
  const people = Object.values(stats.people);
  const top = (key, n = 5) => people.filter(r => r[key]).sort((a, b) => b[key] - a[key]).slice(0, n).map(r => ({ name: r.name, n: r[key] }));
  const live = Object.values(games).filter(g => clients.some(c => c.code === g.code));
  json(res, 200, {
    since: stats.since,
    visits: stats.visits, totalVisits: stats.visits.home + stats.visits.tv + stats.visits.phone,
    uniqueDevices: devs.length, kinds,
    joins: stats.joins, gamesCreated: stats.gamesCreated, peakOnline: stats.peakOnline, peakAt: stats.peakAt,
    events: stats.events, people: people.length,
    today: stats.days[today()] ? { visits: stats.days[today()].visits, devices: stats.days[today()].devices.length, joins: stats.days[today()].joins } : { visits: 0, devices: 0, joins: 0 },
    days: Object.entries(stats.days).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7).map(([d, v]) => ({ d, visits: v.visits, devices: v.devices.length, joins: v.joins })),
    top: { gifts: top('bingos'), blackouts: top('blackouts', 3), roasted: top('roasted'), elfed: top('elfPranks'), sugared: top('sugarAuto'), shelf: top('elfShelf', 3), reviews: top('reviews', 3), forfeits: top('forfeits', 3) },
    liveNow: { games: live.length, online: clients.filter(c => c.role === 'player').length },
    joined: stats.joined.slice(0, 15),
  });
}
function statsPage(req, res, url) {
  const ip = req.socket.remoteAddress || '';
  const local = /^(::1|127\.|::ffff:127\.)/.test(ip) && !req.headers['x-forwarded-for'];
  const ok = STATS_KEY ? url.searchParams.get('key') === STATS_KEY : local;
  if (!ok) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); } // looks like nothing is here
  const e = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tz = process.env.STATS_TZ || 'America/Chicago';
  const when = t => new Date(t).toLocaleString('en-US', { timeZone: tz, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const devs = Object.values(stats.devices);
  const kinds = {}; devs.forEach(d => (kinds[d.kind] = (kinds[d.kind] || 0) + 1));
  const online = countOnline();
  const playersNow = Object.values(games).reduce((n, g) => n + Object.keys(g.players).length, 0);
  const days = Object.entries(stats.days).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14);
  const totalVisits = stats.visits.home + stats.visits.tv + stats.visits.phone;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><meta http-equiv="refresh" content="30"><title>🎅 Stats</title>
<style>body{font-family:system-ui,sans-serif;background:#0b3d2e;color:#fff;margin:0;padding:16px;max-width:760px;margin:auto}
h1{font-size:24px;margin:4px 0 2px}.sub{opacity:.7;font-size:13px;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.box{background:#13513d;border-radius:14px;padding:12px}.box b{display:block;font-size:30px;color:#f5c542}.box span{font-size:13px;opacity:.85}
h2{font-size:17px;margin:20px 0 8px;color:#f5c542}table{width:100%;border-collapse:collapse;font-size:14px}
td,th{text-align:left;padding:6px 4px;border-bottom:1px solid #ffffff22}th{opacity:.7;font-weight:600}.tag{opacity:.75}</style></head><body>
<h1>🎅 Santa Bingo — secret stats</h1>
<div class="sub">Counting since ${e(when(stats.since))} · refreshes every 30 s · only you can see this page</div>
<div class="grid">
<div class="box"><b>${devs.length}</b><span>different phones &amp; computers</span></div>
<div class="box"><b>${stats.joins}</b><span>times someone joined a game</span></div>
<div class="box"><b>${totalVisits}</b><span>page visits (${stats.visits.phone} phone · ${stats.visits.tv} TV · ${stats.visits.home} home)</span></div>
<div class="box"><b>${online}</b><span>playing right now (${playersNow} in games)</span></div>
<div class="box"><b>${stats.peakOnline}</b><span>most playing at once${stats.peakAt ? ' · ' + e(when(stats.peakAt)) : ''}</span></div>
<div class="box"><b>${stats.gamesCreated}</b><span>games created</span></div>
</div>
<h2>Devices</h2><div>${Object.entries(kinds).map(([k, n]) => `${e(k)}: <b>${n}</b>`).join(' · ') || 'none yet'}</div>
<h2>By day</h2><table><tr><th>Day</th><th>People (devices)</th><th>Joins</th><th>Visits</th></tr>
${days.map(([d, v]) => `<tr><td>${e(d)}</td><td>${v.devices.length}</td><td>${v.joins}</td><td>${v.visits}</td></tr>`).join('') || '<tr><td colspan=4>none yet</td></tr>'}</table>
<h2>Who joined (newest first)</h2><table><tr><th>When</th><th>Name</th><th>Game</th><th>Device</th></tr>
${stats.joined.slice(0, 100).map(j => `<tr><td>${e(when(j.t))}</td><td>${e(j.name)}</td><td>${e(j.game)}</td><td class="tag">${e(j.kind)}</td></tr>`).join('') || '<tr><td colspan=4>nobody yet</td></tr>'}</table>
<h2>Recent visits</h2><table><tr><th>When</th><th>Page</th><th>Device</th></tr>
${stats.recent.slice(0, 40).map(r => `<tr><td>${e(when(r.t))}</td><td>${e({ phone: '📱 phone page', tv: '📺 main screen', home: '🏠 home page' }[r.page] || r.page)}</td><td class="tag">${e(r.kind)} #${e(r.vid)}</td></tr>`).join('') || '<tr><td colspan=3>none yet</td></tr>'}</table>
</body></html>`;
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
  res.end(html);
}

const routes = {
  'GET /api/info': (req, res) => json(res, 200, { port: PORT, addresses: lanAddresses() }),
  // the main screen calls this every few minutes so a free cloud host doesn't put the game to sleep mid-party
  'GET /api/ping': (req, res) => json(res, 200, { ok: true, games: Object.keys(games).length }),

  'GET /api/games': (req, res) => json(res, 200, Object.values(games)
    .sort((a, b) => a.createdAt - b.createdAt)
    .map(g => ({ code: g.code, name: g.name, players: Object.keys(g.players).length, drawn: g.drawn.length }))),

  'POST /api/games': async (req, res) => {
    const { name } = await readBody(req);
    const code = newGameCode();
    games[code] = {
      code, name: String(name || `Game ${Object.keys(games).length + 1}`).slice(0, 40),
      createdAt: Date.now(), drawn: [], current: null, round: 1, players: {}, claims: [], reviewsLeft: 2,
    };
    stats.gamesCreated++; saveStats();
    save();
    json(res, 200, { code });
  },

  'POST /api/games/delete': async (req, res) => {
    const { code } = await readBody(req);
    if (G(code)) { delete games[code]; broadcast(code); }
    json(res, 200, { ok: true });
  },

  'POST /api/games/roasts': async (req, res) => {
    const { code, roasts } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, { error: 'Game not found' });
    if (Array.isArray(roasts)) {
      g.roasts = roasts.map(r => String(r).trim().slice(0, 160)).filter(Boolean).slice(0, 100);
      save();
    }
    json(res, 200, { roasts: g.roasts || [], defaults: ROASTS });
  },

  'POST /api/join': async (req, res) => {
    const { code, name, photo } = await readBody(req);
    const g = G(String(code || '').toUpperCase());
    if (!g) return json(res, 404, { error: 'That game does not exist (anymore).' });
    let clean = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 20);
    if (!clean) return json(res, 400, { error: 'Please type your name.' });
    if (Object.keys(g.players).length >= MAX_PLAYERS) return json(res, 409, { error: `This game is full (${MAX_PLAYERS} players). Ask the host to start another game!` });
    // two people named "Mom"? the second one becomes "Mom 2" so everyone can tell them apart
    const taken = new Set(Object.values(g.players).map(p => p.name.toLowerCase()));
    if (taken.has(clean.toLowerCase())) {
      let n = 2; while (taken.has(`${clean.slice(0, 17)} ${n}`.toLowerCase())) n++;
      clean = `${clean.slice(0, 17)} ${n}`;
    }
    const pid = id(12);
    g.players[pid] = { id: pid, name: clean, card: newCard(), marks: [FREE], gifts: 0, falseClaims: 0, usedLines: [], blackout: false, pendingClaim: false, joinedAt: Date.now() };
    const pic = cleanPhoto(photo);
    if (pic) Object.assign(g.players[pid], { photo: pic, photoV: Date.now() });
    countJoin(g, clean, req);
    broadcast(g.code);
    json(res, 200, { playerId: pid });
  },

  // take (or retake) your selfie
  'POST /api/photo': async (req, res) => {
    const { code, playerId, photo } = await readBody(req);
    const g = G(code); const p = P(g, playerId);
    if (!p) return json(res, 404, { error: 'Not in game' });
    const pic = cleanPhoto(photo);
    if (!pic) return json(res, 400, { error: 'That picture didn’t work — try again!' });
    Object.assign(p, { photo: pic, photoV: Date.now() });
    broadcast(code);
    json(res, 200, { ok: true });
  },

  'POST /api/mark': async (req, res) => {
    const { code, playerId, idx, help } = await readBody(req);
    const g = G(code); const p = P(g, playerId);
    if (!p) return json(res, 404, { error: 'Not in game' });
    const i = Number(idx);
    if (!(i >= 0 && i < 25) || i === FREE) return json(res, 400, { error: 'Bad cell' });
    if (p.pendingClaim) return json(res, 409, { error: 'Your board is being checked!' });
    if (p.frozenUntil > Date.now()) return json(res, 409, { error: '🧊 Your board is frozen!' });
    const rush = g.berserk && g.berserk.pid === p.id && g.berserk.until > Date.now(); // sugar rush: they can fight back, and it even seems to work…
    if (!rush && g.kids && help !== false && !p.marks.includes(i) && !g.drawn.includes(p.card[i])) return json(res, 409, { error: 'Not called yet! 👀 Listen for it!', notCalled: true });
    p.marks = p.marks.includes(i) ? p.marks.filter(x => x !== i) : [...p.marks, i];
    notifyPlayers(code, [p.id]);
    if (rush && crypto.randomInt(100) < 45) setTimeout(() => { // …until the elf notices
      const gg = G(code), pp = gg && P(gg, playerId); if (!pp || gg.berserk !== g.berserk || !gg.berserk) return;
      pp.marks = pp.marks.includes(i) ? pp.marks.filter(x => x !== i) : [...pp.marks, i]; notifyPlayers(code, [playerId]);
    }, 350 + crypto.randomInt(900));
    maybeAutoSugar(g, p);
    json(res, 200, { ok: true });
  },

  // a player asks for a review: game pauses and the big screen shows every number called (1 per round)
  'POST /api/review': async (req, res) => {
    const { code, playerId } = await readBody(req);
    const g = G(code); const p = P(g, playerId);
    if (!p) return json(res, 404, { error: 'Not in game' });
    const left = reviewsLeftOf(g, p);
    if (left <= 0) return json(res, 409, { error: settingsOf(g).reviews === 0 && !p.noReview ? 'Reviews are turned off for this game.' : 'You already used your review' + (settingsOf(g).reviews > 1 ? 's' : '') + '!' });
    if (g.claims.length) return json(res, 409, { error: 'Wait — someone is getting checked!' });
    if (g.review) return json(res, 409, { error: 'A review is already on the big screen!' });
    p.reviewsUsed = (p.reviewsUsed ?? (p.reviewsLeft === 0 ? 1 : 0)) + 1; delete p.reviewsLeft;
    tally(g, 'reviews', 1, p.name);
    const REVIEW_MS = settingsOf(g).reviewSecs * 1000;
    g.review = { name: p.name, at: Date.now(), until: Date.now() + REVIEW_MS };
    const at = g.review.at;
    setTimeout(() => { const gg = G(code); if (gg && gg.review && gg.review.at === at) { gg.review = null; broadcast(code); } }, REVIEW_MS);
    broadcast(code);
    json(res, 200, { ok: true });
  },

  // the game master puts every called number on the big screen (doesn't use anyone's review; stays up until closed)
  'POST /api/host/review': async (req, res) => {
    const { code } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    if (g.claims.length) return json(res, 409, { error: 'Finish checking the SANTA BINGO first!' });
    if (!g.drawn.length) return json(res, 409, { error: 'No numbers have been called yet!' });
    if (!g.review) { g.review = { name: 'The game master', host: true, at: Date.now(), until: 0 }; tally(g, 'hostReviews'); broadcast(code); }
    json(res, 200, { ok: true });
  },

  'POST /api/host/endreview': async (req, res) => {
    const { code } = await readBody(req);
    const g = G(code);
    if (g) { g.review = null; broadcast(code); }
    json(res, 200, { ok: true });
  },

  'POST /api/claim': async (req, res) => {
    const { code, playerId } = await readBody(req);
    const g = G(code); const p = P(g, playerId);
    if (!p) return json(res, 404, { error: 'Not in game' });
    if (p.blackout) return json(res, 409, { error: "You're blacked out — no more gift exchanges!" });
    if (p.pendingClaim) return json(res, 409, { error: 'Already being checked!' });
    if (!g.drawn.length) return json(res, 409, { error: 'No numbers have been drawn yet!' });
    if (g.oneGift && p.gifts > 0 && waitingForGift(g).length) return json(res, 409, { error: 'You already got a gift! 🎁 Help a friend find their numbers!', oneGift: true });
    if (g.berserk && g.berserk.pid === p.id && g.berserk.until > Date.now()) return json(res, 409, { error: '🍭 Not while the sugar-rush elf is on your board!' });
    p.pendingClaim = true;
    g.review = null;
    g.claims.push(checkClaim(g, p));
    broadcast(code);
    json(res, 200, { ok: true });
  },

  // game master decides: did they actually yell SANTA BINGO?
  'POST /api/host/yelled': async (req, res) => {
    const { code, claimId, yelled } = await readBody(req);
    const g = G(code);
    const c = g && g.claims[0];
    if (!c || c.claimId !== claimId || c.yelled !== null) return json(res, 409, { error: 'Already decided' });
    if (yelled) c.yelled = true;
    else { c.yelled = false; c.verdict = 'forfeit'; applyClaim(g, c); g.claims.shift(); } // board disappears, game goes on
    broadcast(code);
    json(res, 200, { ok: true });
  },

  // host screen tells us the dramatic reveal finished, so phones can see the verdict
  'POST /api/host/revealed': async (req, res) => {
    const { code, claimId } = await readBody(req);
    const g = G(code);
    const c = g && g.claims[0];
    if (c && c.claimId === claimId) { applyClaim(g, c); broadcast(code); }
    json(res, 200, { ok: true });
  },

  'POST /api/host/continue': async (req, res) => {
    const { code } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    const c = g.claims.shift();
    if (c) applyClaim(g, c);
    broadcast(code);
    json(res, 200, { ok: true });
  },

  'POST /api/host/draw': async (req, res) => {
    const { code } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    if (g.claims.length) return json(res, 409, { error: 'Check the SANTA BINGO first!' });
    if (g.review) return json(res, 409, { error: 'Close the review first!' });
    const left = [];
    for (let n = 1; n <= 75; n++) if (!g.drawn.includes(n)) left.push(n);
    if (!left.length) return json(res, 409, { error: 'All 75 balls have been drawn!' });
    const n = left[crypto.randomInt(left.length)];
    g.drawn.push(n); g.current = n;
    tally(g, 'balls');
    if (!g.played) { g.played = true; tally(g, 'gamesPlayed'); }
    broadcast(code);
    json(res, 200, { n });
  },

  'POST /api/host/undo': async (req, res) => {
    const { code } = await readBody(req);
    const g = G(code);
    if (!g || g.claims.length) return json(res, 409, {});
    g.drawn.pop(); g.current = g.drawn[g.drawn.length - 1] || null;
    broadcast(code);
    json(res, 200, { ok: true });
  },

  // print paper boards for people without a phone: each one becomes a (phone-less) player with a board number
  'POST /api/host/paper': async (req, res) => {
    const { code, count, names } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    const list = (Array.isArray(names) ? names : []).map(n => String(n).trim().replace(/\s+/g, ' ').slice(0, 20)).filter(Boolean);
    const n = Math.max(list.length, Math.min(60, Math.max(0, Number(count) || 0)));
    if (!n) return json(res, 400, { error: 'How many paper boards?' });
    if (Object.keys(g.players).length + n > MAX_PLAYERS) return json(res, 409, { error: 'That would be too many players for one game.' });
    let num = Object.values(g.players).reduce((m, p) => Math.max(m, p.paper || 0), 0);
    const taken = new Set(Object.values(g.players).map(p => p.name.toLowerCase()));
    const made = [];
    for (let k = 0; k < n; k++) {
      num++;
      let name = list[k] || `Board ${num}`;
      if (taken.has(name.toLowerCase())) { let c = 2; while (taken.has(`${name.slice(0, 17)} ${c}`.toLowerCase())) c++; name = `${name.slice(0, 17)} ${c}`; }
      taken.add(name.toLowerCase());
      const pid = id(12);
      g.players[pid] = { id: pid, name, card: newCard(), marks: [FREE], gifts: 0, falseClaims: 0, usedLines: [], blackout: false, pendingClaim: false, joinedAt: Date.now(), paper: num };
      made.push(num);
    }
    broadcast(code);
    json(res, 200, { made });
  },
  // the cards to print (only the paper ones)
  'GET /api/paper': async (req, res) => {
    const url = new URL(req.url, 'http://x');
    const g = G(String(url.searchParams.get('code') || '').toUpperCase());
    if (!g) return json(res, 404, { error: 'Game not found' });
    const only = url.searchParams.get('n');
    const boards = Object.values(g.players).filter(p => p.paper && (!only || String(p.paper) === only)).sort((a, b) => a.paper - b.paper)
      .map(p => ({ number: p.paper, name: p.name, card: p.card }));
    json(res, 200, { name: g.name, code: g.code, boards, season: seasonOf(g) });
  },
  // someone with a paper board yelled SANTA BINGO: check it using every number that has been called
  'POST /api/host/paperclaim': async (req, res) => {
    const { code, number } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    const r = paperClaim(g, number);
    json(res, r.status, r.body);
  },

  // ---------- the master phone (a grown-up helper walking around with a phone) ----------
  'POST /api/host/master': async (req, res) => {
    const { code, playerId } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    const p = playerId ? P(g, playerId) : null;
    if (playerId && (!p || p.paper)) return json(res, 400, { error: 'Pick someone with a phone.' });
    g.master = p ? p.id : null;
    broadcast(code);
    json(res, 200, { master: p ? p.name : null });
  },
  // scan / type a paper board, or pick a phone player: their board goes up on the TV to be checked
  'POST /api/master/check': async (req, res) => {
    const { code, playerId, paper, target } = await readBody(req);
    const g = G(code);
    if (!g || !g.master || g.master !== playerId) return json(res, 403, { error: 'Only the master phone can do that.' });
    if (paper != null) { const r = paperClaim(g, paper); return json(res, r.status, r.body); }
    const p = P(g, target);
    if (!p) return json(res, 404, { error: 'Player not found' });
    if (p.paper) { const r = paperClaim(g, p.paper); return json(res, r.status, r.body); }
    if (p.blackout) return json(res, 409, { error: `${p.name} is blacked out already.` });
    if (p.pendingClaim) return json(res, 409, { error: `${p.name} is already being checked!` });
    if (!g.drawn.length) return json(res, 409, { error: 'No numbers have been drawn yet!' });
    p.pendingClaim = true;
    g.review = null;
    const c = checkClaim(g, p);
    c.yelled = true; c.byMaster = true; // the master phone heard them yell it
    g.claims.push(c);
    broadcast(code);
    json(res, 200, { ok: true, name: p.name });
  },
  // answer "did they yell it?" from the master phone
  'POST /api/master/yelled': async (req, res) => {
    const { code, playerId, claimId, yelled } = await readBody(req);
    const g = G(code);
    if (!g || !g.master || g.master !== playerId) return json(res, 403, { error: 'Only the master phone can do that.' });
    const c = g.claims[0];
    if (!c || c.claimId !== claimId || c.yelled !== null) return json(res, 409, { error: 'Already decided' });
    if (yelled) c.yelled = true;
    else { c.yelled = false; c.verdict = 'forfeit'; applyClaim(g, c); g.claims.shift(); }
    broadcast(code);
    json(res, 200, { ok: true });
  },

  // the sugar-rush elf: for a whole minute he marks and un-marks spaces on one board at random speeds
  'POST /api/host/berserk': async (req, res) => {
    const { code, playerId, stop } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    if (stop) { if (g.berserk) g.berserk.until = 0; g.berserk = null; broadcast(code); return json(res, 200, { ok: true }); }
    const p = P(g, playerId);
    if (!p) return json(res, 404, { error: 'Not in game' });
    if (p.paper) return json(res, 409, { error: 'The elf can’t get onto a paper board!' });
    if (g.berserk && g.berserk.until > Date.now()) return json(res, 409, { error: `The sugar-rush elf is already on ${g.berserk.name}'s board!` });
    if (p.pendingClaim) return json(res, 409, { error: 'Wait until their SANTA BINGO check is done.' });
    startSugar(g, p, false);
    json(res, 200, { ok: true });
  },

  // kids mode (everyone's phone helps them) and "one gift each"
  'POST /api/host/settings': async (req, res) => {
    const { code, kids, oneGift, settings } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    if (typeof kids === 'boolean') { g.kids = kids; if (kids) for (const p of Object.values(g.players)) if (p.word && !p.wordKids) { p.word = Lines.letterName(g, p.name, true); p.wordKids = true; p.doodles = (p.doodles || []).filter(k => Lines.KID_DOODLES.includes(k)); if (!p.doodles.length) p.doodles = ['glasses']; } } // anything rude he already said or drew goes away the moment kids mode goes on
    if (g.kids && g.elf && g.elf.event && !g.elf.event.kids) Object.assign(g.elf.event, { insult: null, word: null, alias: null, doodles: (g.elf.event.doodles || []).filter(k => Lines.KID_DOODLES.includes(k)) });
    if (typeof oneGift === 'boolean') g.oneGift = oneGift;
    if (settings) g.settings = cleanSettings(settings, g.settings);
    broadcast(code);
    json(res, 200, { kids: !!g.kids, oneGift: !!g.oneGift, settings: settingsOf(g) });
  },

  // change how to win in the middle of a round (boards and called numbers stay)
  'POST /api/host/pattern': async (req, res) => {
    const { code, pattern } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    if (!PATTERNS[pattern]) return json(res, 400, { error: 'Pick a pattern' });
    if (g.claims.length) return json(res, 409, { error: 'Finish the SANTA BINGO check first!' });
    if (g.pattern !== pattern) {
      g.pattern = pattern;
      // wins are counted per pattern, so everyone starts fresh on the new one
      for (const p of Object.values(g.players)) p.usedLines = [];
    }
    broadcast(code);
    json(res, 200, { ok: true });
  },

  'POST /api/host/newround': async (req, res) => {
    const { code, keepGifts, pattern } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    if (!keepGifts) g.giftsOut = 0; // fresh gift exchange: the pile is full again
    g.drawn = []; g.current = null; g.claims = []; g.review = null; g.pattern = PATTERNS[pattern] ? pattern : 'line'; g.round = (g.round || 1) + 1; g.reviewsLeft = 2;
    tally(g, 'rounds');
    for (const p of Object.values(g.players)) {
      Object.assign(p, { card: p.paper ? p.card : newCard(), marks: [FREE], usedLines: [], blackout: false, pendingClaim: false, reviewsUsed: 0, noReview: false });
      delete p.reviewsLeft;
      if (!keepGifts) { p.gifts = 0; p.falseClaims = 0; p.forfeits = 0; }
    }
    broadcast(code);
    json(res, 200, { ok: true });
  },

  // the prank: the main screen sneaks a mark onto (or off) someone's board
  'POST /api/host/mark': async (req, res) => {
    const { code, playerId, idx } = await readBody(req);
    const g = G(code); const p = P(g, playerId);
    if (!p) return json(res, 404, { error: 'Player not found' });
    const i = Number(idx);
    if (!(i >= 0 && i < 25) || i === FREE) return json(res, 400, { error: 'Bad cell' });
    if (p.pendingClaim) return json(res, 409, { error: 'Their board is being checked right now!' });
    if (p.marks.includes(i)) p.marks = p.marks.filter(x => x !== i);
    else { p.marks = [...p.marks, i]; p.pranked = (p.pranked || 0) + 1; } // counted for the end-of-night awards
    notifyPlayers(code, [p.id]);
    json(res, 200, { ok: true });
  },

  // main-screen checkbox: let the Naughty Elf loose (or catch it)
  'POST /api/host/elf': async (req, res) => {
    const { code, on } = await readBody(req);
    const g = G(code);
    if (!g) return json(res, 404, {});
    if (!on) { g.elf = null; broadcast(code); return json(res, 200, { ok: true }); }
    g.elf = { on: true, holder: null, event: null };
    if (!elfSendRandom(g)) { g.elf = null; broadcast(code); return json(res, 409, { error: 'Nobody to send the elf to yet!' }); }
    broadcast(code);
    json(res, 200, { ok: true });
  },
  'POST /api/host/elf/random': async (req, res) => {
    const { code } = await readBody(req);
    const g = G(code);
    if (!g || !g.elf) return json(res, 409, { error: 'The elf is not loose' });
    if (!elfSendRandom(g, g.elf.holder)) { broadcast(code); return json(res, 409, { error: 'Nobody to send the elf to!' }); }
    broadcast(code);
    json(res, 200, { ok: true });
  },
  // a victim passes the elf on to someone else
  'POST /api/elf/send': async (req, res) => {
    const { code, playerId, targetId } = await readBody(req);
    const g = G(code);
    const from = P(g, playerId);
    if (!from || !g.elf) return json(res, 409, { error: 'The elf has left the building.' });
    if (g.elf.holder !== playerId) return json(res, 409, { error: "You don't have the elf!" });
    if (targetId === 'sleep') {
      const nap = elfNap(g, from);
      tally(g, 'elfShelf', 1, from.name);
      if (nap.kind === 'freeze') setTimeout(() => notifyPlayers(code, [from.id]), FREEZE_MS + 100);
      broadcast(code);
      return json(res, 200, { ok: true, nap });
    }
    if (targetId === 'random') {
      // nobody else can take it: the elf goes back to "looking for a victim" so this phone isn't stuck on the letter
      if (!elfSendRandom(g, playerId, from)) { broadcast(code); return json(res, 409, { error: 'Nobody else to send it to — the elf will wait for someone new!' }); }
    }
    else {
      const t = P(g, targetId);
      if (!t || t.id === playerId) return json(res, 400, { error: 'Pick someone else!' });
      if (t.pendingClaim || t.blackout) return json(res, 409, { error: `${t.name} can't be elfed right now — pick someone else!` });
      elfSend(g, from, t);
    }
    broadcast(code);
    json(res, 200, { ok: true });
  },

  // a prank gift from one phone to another. No targetId = surprise somebody
  'POST /api/prank': async (req, res) => {
    const { code, playerId, targetId, kind } = await readBody(req);
    const g = G(code), p = P(g, playerId), now = Date.now();
    if (!p) return json(res, 404, { error: 'Not in game' });
    if (!settingsOf(g).pranks) return json(res, 409, { error: '🎁 Prank gifts are turned off for this game.' });
    let t = targetId && targetId !== 'random' ? P(g, targetId) : null;
    if (targetId && targetId !== 'random' && (!t || t.id === p.id)) return json(res, 400, { error: 'Pick someone else!' });
    const revenge = t && p.prank && p.prank.from === t.id && !p.prank.paidBack && now - p.prank.at < 90000; // payback skips the line
    if (!revenge && (p.prankNext || 0) > now) return json(res, 409, { error: `🎁 Your next gift is being wrapped… ${Math.ceil((p.prankNext - now) / 1000)}s` });
    if (t && !prankable(g, t, now)) return json(res, 409, { error: `${t.name} is busy right now. Pick someone else!` });
    if (!t) {
      const all = Object.values(g.players).filter(x => x.id !== p.id && prankable(g, x, now)), here = all.filter(x => onlineCount(code, x.id) > 0), pool = here.length ? here : all;
      if (!pool.length) return json(res, 409, { error: 'Everybody is busy right now. Try again in a few seconds!' });
      t = pool[crypto.randomInt(pool.length)];
    }
    if (revenge) p.prank.paidBack = true;
    p.prankNext = now + PRANK_WAIT;
    const pr = sendPrank(g, p, t, kind, now);
    notifyPlayers(code, [p.id, t.id]);
    json(res, 200, { ok: true, to: t.name, kind: pr.kind, wait: PRANK_WAIT });
  },
  'POST /api/host/kick': async (req, res) => {
    const { code, playerId } = await readBody(req);
    const g = G(code);
    if (P(g, playerId)) {
      delete g.players[playerId];
      if (g.master === playerId) g.master = null;
      if (g.elf && g.elf.holder === playerId) elfSendRandom(g, playerId);
      g.claims = g.claims.filter(c => c.playerId !== playerId);
      broadcast(code);
    }
    json(res, 200, { ok: true });
  },
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    const route = routes[`${req.method} ${p}`];
    if (route) return await route(req, res);

    if (p === '/events') {
      const code = url.searchParams.get('code');
      const role = url.searchParams.get('role') === 'host' ? 'host' : 'player';
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write('retry: 1500\n\n');
      const c = { res, code, role, playerId: url.searchParams.get('playerId') };
      clients.push(c);
      send(c);
      if (role === 'player') { broadcastHostsOnly(code); countOnline(); }
      req.on('close', () => { clients = clients.filter(x => x !== c); if (role === 'player') broadcastHostsOnly(code); });
      return;
    }

    if (p === '/photo') {
      const pl = P(G(url.searchParams.get('code')), url.searchParams.get('id'));
      const m = pl && pl.photo && pl.photo.match(/^data:(image\/\w+);base64,(.*)$/);
      if (!m) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': m[1], 'Cache-Control': 'max-age=86400' });
      return res.end(Buffer.from(m[2], 'base64'));
    }

    if (p === '/qr.svg') {
      const svg = await QRCode.toString(url.searchParams.get('text') || '', { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0b3d2e', light: '#ffffff' } });
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' });
      return res.end(svg);
    }

    if (p === '/nosleep.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'max-age=3600' });
      return fs.createReadStream(require.resolve('nosleep.js/dist/NoSleep.min.js')).pipe(res);
    }
    if (p === '/stats') return statsPage(req, res, url);
    if (p === '/api/stats') return statsJSON(req, res, url);
    if (p === '/' || p === '/index.html') { countVisit(req, res, 'home'); return serveFile(res, 'index.html'); }
    if (/^\/host\/[A-Z0-9]+$/i.test(p)) { countVisit(req, res, 'tv'); return serveFile(res, 'host.html'); }
    if (/^\/print\/[A-Z0-9]+$/i.test(p)) return serveFile(res, 'print.html');
    if (p === '/elf3d.js') return serveBig(req, res, 'elf3d.js', 'public, max-age=31536000, immutable');
    if (BIG.has(p)) return serveBig(req, res, p.slice(1), 'public, max-age=3600');
    if (p === '/elf3d.v') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }); return res.end(big('elf3d.js').v); }
    if (p === '/elf') return serveFile(res, 'elf.html');
    if (p === '/music') return serveFile(res, 'music.html');
    if (/^\/play\/[A-Z0-9]+$/i.test(p)) { countVisit(req, res, 'phone'); return serveFile(res, 'play.html'); }
    if (p === '/play') { countVisit(req, res, 'phone'); return serveFile(res, 'play.html'); }
    return serveFile(res, p.slice(1));
  } catch (e) {
    console.error(e);
    json(res, 500, { error: 'Server error' });
  }
});
function broadcastHostsOnly(code) { queue(code, []); }

server.listen(PORT, '0.0.0.0', () => {
  const addrs = lanAddresses();
  console.log('\n  \u{1F385}  SANTA BINGO is running!\n');
  console.log(`  Open the MAIN SCREEN on this computer:  http://localhost:${PORT}`);
  if (addrs.length) console.log(`  Phones join over Wi-Fi at:             http://${addrs[0].ip}:${PORT}`);
  console.log('\n  Keep this window open while you play. Press Ctrl+C to stop.\n');
});
