# 🎅 Santa Bingo

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/LaneLsteel/santa-bingo)

Festive bingo for a white elephant gift exchange. Your computer runs the game;
guests join by scanning a QR code with their phones.

## Start it
1. Double-click **Start Santa Bingo.bat** (needs Node.js from https://nodejs.org).
2. A browser opens at http://localhost:3000. Start a game and click **Open main screen**.
   Put that window on the TV (press F11 for full screen).
3. Guests scan the QR code. **Their phones must be on the same Wi-Fi as this computer.**
   If Windows asks whether to allow Node.js on networks, click **Allow** (private networks).

## Playing
- **DRAW** (or the space bar) rolls out a ball like "S12". It shows on every phone, top middle.
  Only the latest ball is shown anywhere, so pay attention!
- **AUTO** draws a ball every 5 seconds by itself; **x2** = every 2.5 s, **x4** = every 1.25 s.
  It stops while a SANTA BINGO is being decided (or any pop-up is open) and picks back up after **Continue game**.
- **Review calls** is on each phone (1 per player per round). It pauses the game and puts every called number
  on the big screen for 15 seconds so everyone can tap anything they missed (or press **Back to the game** sooner).
- Players tap spaces to mark them. Any space can be marked, even wrong ones.
- When someone has the winning pattern they tap **SANTA BINGO!** on their phone (no confirm screen).
  The game pauses and the main screen pops up: **Did they actually YELL "SANTA BINGO!" out loud?**
  - **Nope:** the pop-up disappears and the game carries on. No gift and no steal (🤐 on the Gift Board),
    and that bingo is burned, so they need a new line.
  - **Yes:** their board comes up. Each marked space turns green (called) or red (never called, with a roast),
    then the winning line glows gold.
- A real bingo = pick a gift 🎁 (+1 on the Gift Board). The same line can't win twice.
- A false bingo (you marked a number that was never called) gets a 🤡 next to your name. Claiming too early with
  only correct marks is just "Not a bingo yet": no gift, but no 🤡 either.
- Once a player's whole board is blacked out, they're marked ⭐ OUT: no more gift exchanges.
- **Continue game** resumes drawing. **Undo** puts the last ball back. **New round** deals new boards.
- **The prank:** click a name on the Gift Board to open that person's board. Click spaces to sneak
  marks onto it. There are no hints on screen, so it stays a secret move. The mark also shows on their phone, so distract them first!
- **🔊 Voice** — the computer reads every ball out loud ("S… 12!") plus the SANTA BINGO moments and roasts.
  Click it to turn the voice on/off, pick a different voice and test it. For a human-sounding voice use
  **Microsoft Edge** (it has free "Natural" voices like Guy and Aria); Start Santa Bingo.bat opens Edge for you.
- **New round** lets you pick how to win: Any line, Four corners, Big X, Candy cane, Christmas tree or
  Picture frame. The pattern shows on the main screen and every phone.
  To change how to win in the middle of a round, use the **Win:** dropdown at the top of the main screen, then
  press **Apply** (it only shows once you pick something new). Boards and called balls stay; phones get a heads-up.
- **✏️ Roasts** (on the home page, next to each game, so the TV never shows them): write your own roast lines.
  Type {name} to put the person's name in, e.g. "{name}, put the eggnog down and read the board!"
  There are 148 built-in roasts, and no roast is ever used twice in the same game (yours are used first).
- **🏆 Awards** reveals the end-of-night awards one by one: Gift Grabber, Can't Read, Silent Night
  (forgot to yell) and Most Pranked, which finally reveals how many fake marks you snuck onto their board.
- Phones play a jingle and buzz when someone hits SANTA BINGO, and try to stay awake while the game is open
  (after the first tap). Some phones still dim, so tell guests to bump up their screen-lock time.
- **🧝 Naughty Elf** (checkbox at the top of the main screen): tick it and an elf sneaks onto a random
  player's phone, then either steals one of their marks or marks a space for them (usually one that wasn't called).
  It leaves a very long, silly letter, and at the bottom the victim picks who gets the elf next.
  Or they can **put the elf on the shelf** so nobody gets him, but it costs them a random penalty: a frozen board
  for 12 seconds, 2 surprise marks, 2 marks erased, losing their review, or a dare shown on the main screen.
  The 🎲 button wakes him up or sends him to someone random if he gets stuck; untick the box to catch the elf.
  The awards include "Elf's Favorite Victim".
- **📸 Selfies:** when guests type their name they can tap **Take a selfie** (optional). Their picture shows next to
  their name on the Gift Board, the join screen and their phone (tap it on the phone to retake). On the website the
  camera opens right inside the page. Every time the elf attacks someone, the big screen shows their picture while
  the elf silently draws on it: devil horns, buck teeth, a mustache, a unibrow, glasses, a clown nose and more.
  It's a secret: no captions, and the victim's own phone never shows the doodles. Doodles stay all night
  (up to 4 at a time). No selfie? The elf draws on their initial instead.
- **🧒 Kids mode** (tick it at the top of the main screen): every phone makes the called numbers glow with a
  pointing hand, numbers that weren't called can't be marked, the SANTA BINGO button lights up gold when a kid
  really has it, each ball is said twice, there are no roasts or 🤡 (just "Not yet! Good try!"), the elf only
  draws friendly doodles and never touches a board, and putting the elf on the shelf is always a silly dare.
  The **🧒 Kid helper** switch only shows on phones while Kids mode is on (it starts on; a kid can switch theirs off).
- **Only the winning line gets checked.** When someone hits SANTA BINGO, the main screen only checks the line they
  completed (or, if it's not a bingo, the full line they were going for). Tapping every space and waiting for the
  check doesn't reveal which numbers weren't called anymore. A 🕵️ next to someone's name on the Gift Board means
  4+ of their marks were never called.
- **🍭 Sugar-rush elf:** he comes out **by himself** when someone taps 5 numbers that were never called (once per
  person per round, never in Kids mode), and you can still send him yourself: click a name on the Gift Board →
  **Unleash the sugar-rush elf**. For 30 seconds he marks and un-marks spaces on that board at random speeds (they
  can't tap or claim until he crashes), and the TV shows their board live.
- **The SANTA BINGO check board** shows on the right side of the main screen, under the Gift Board names, so the
  ball, DRAW and all the buttons stay visible.
- **📄 Paper boards** for kids without a phone: click **📄 Paper**, type how many (or their names), and a print page opens
  with 2 big boards per sheet, each with a board number. When a paper player yells SANTA BINGO, type their board number
  in the 📄 box under the buttons: the TV checks it against the called numbers. Paper boards keep the same card every
  round, so you only print once.
- **How-to-play walkthrough:** right after someone joins, a walkthrough plays by itself on their phone (spotlight +
  arrow on each part of the screen, a teaser about the Naughty Elf). **I know how to play** closes it; ⏸ pauses it.
- **🎮 Waiting-room games:** before the first ball, phones can play **Pong** or **Tic-Tac-Toe** against the elf. The game
  closes by itself the moment the first ball is drawn.
- **👑 Master phone:** click a name on the Gift Board → **Make master phone**. That phone can **📸 scan the QR code** on a
  paper board (or type its number) to put it up on the TV, check any phone player, and answer "did they yell it?".
- **🎁 One gift each**: someone who already won waits (their button says so) until everyone has a gift; the Gift
  Board shows who is still waiting.
- **⚙️ Settings** (button under DRAW) has tabs:
  - **🎵 Music:** 📻 Christmas radio (default; pick a station, nothing shows on screen, gets quieter while the caller
    talks), 🔗 My music app (paste a Spotify, iHeartRadio, Pandora, Apple Music, Amazon or YouTube link; it opens in
    its own tab, because those apps don't let other websites play their music), 🎼 built-in carols, or 🔇 Off.
  - **🔊 Caller:** voice on/off, which voice, test.
  - **🧝 Elf:** sugar-rush elf auto on/off, how many uncalled taps, how long he lasts; whether the elf on the shelf
    costs a penalty or is always a silly dare; elf giggle volume.
  - **🎁 Gifts:** gift exchange on/off (off = a 🏆 Scoreboard, winners get bragging rights). What a real SANTA BINGO
    gets: a new gift or a steal, new gifts only, steals only, or new gifts until the pile runs out, then steals.
    How many gifts are under the tree (shows "gifts left" on the main screen). Steal rules: everything is on limits
    or a gift is safe after 1–3 steals, no stealing right back, a blackout can steal anything. The main screen, the
    caller and the winner's phone all say exactly what they get.
  - **🤦 Insults:** 😏 Classic roasts or 🔥 Adult roast (18+, the heat is turnt up; asks for a birthday first; Kids mode always keeps it
    kid-friendly). Type your own insults (one per line, `{name}` = their name); yours are used first, or tick
    **Only use my insults**.
  - **🎮 Game:** how many Review calls each board gets per round (none, 1, 2, 3, 5 or unlimited; the elf can still
    take one away for the round) and how long a review stays open.
  - **🎨 Look:** the **season** and the colors. 🗓️ Automatic (default) dresses the game up for whatever holiday is
    coming, by today's date (Central time): 🎅 SANTA Bingo (day after Thanksgiving – Jan 6), 🎃 SPOOK Bingo (October),
    🥧 FEAST Bingo (Nov 1 – Thanksgiving), 💝 HEART Bingo (Feb 1–14), 🌈 LUCKY Bingo (Mar 1–17), 🐣 BUNNY Bingo
    (2 weeks before Easter), 🇺🇸 STARS Bingo (Jun 27 – Jul 7) and 🎉 PARTY Bingo the rest of the year. Or pick one.
    The season changes the board letters, the naughty helper (elf, goblin, turkey, cupid, leprechaun, bunny,
    raccoon, gremlin), the emoji, the falling bits, the Classic colors, the radio stations, the music box and the
    printed boards. Every screen switches by itself. Colors: Classic (season colors), 🌙 Night, ☀️ Light, 🪩 Neon Rave.
  The Naughty Elf and Kids mode switches and the speed buttons stay on the main screen.
- **📊 Secret stats:** in ⚙️ Settings, tap the ⚙️ next to the word Settings 5 times. You see this game's numbers right
  away; type your STATS_KEY (the one set in Render) once to unlock the whole site: visitors, games played, bingos,
  roasts, everything the Naughty Elf did, and a hall of fame (and shame).
- **📋 Show calls** (main screen): pauses the game and puts every called number on the big screen without using
  anyone's review. It stays up until you click **Back to the game**.
- **Quick-start tour:** the first time someone joins on their phone, a short tour spotlights each part of the screen
  with a pointing arrow (the ball, tapping to mark, the win pattern, SANTA BINGO, Review calls, gifts, the elf).
  They can **Skip** at any step. It only shows once per phone; **❓ How to play** at the bottom replays it.
- Run several games at once from the home page; each has its own QR code.

Games are saved to games-data.json, so restarting the computer or server won't lose them.

## The animated Naughty Elf

The elf is a real 3D cartoon character (`src/elf3d/`): `model.js` sculpts him, `clips.js` holds his moves, `index.js` plays them.
See every move at **/elf** on the site. He appears at Christmas; other seasons still use their emoji mascot, and any device
that can't do 3D shows the emoji too. The game uses the built file `public/elf3d.js`. After changing `src/elf3d`, rebuild it:

```
npm install --no-save three@0.188 esbuild
npx esbuild src/elf3d/index.js --bundle --minify --format=iife --target=es2019 --outfile=public/elf3d.js
```

Santa (the host) uses the same joints and moves as the elf. `src/elf3d/things.js` has the 3D objects; `node src/elf3d/icons.js` renders
them into `public/icons.webp`, and `Icons` in `public/doodles.js` swaps them in for emoji. The elf's drawings and the alphabet he
writes with are in `public/doodles.js` too.

Doodles on photos are placed by finding the eyes, nose, mouth and chin (`public/face`, the open-source @vladmandic/face-api, MIT
License). It runs in the main screen's own browser: photos aren't sent to any other service, and nobody is identified.

## What the elf says, and why it never repeats

`lines.js` holds all of it: insults, 18+ lines, kid-friendly lines, fake names for every letter, dares, and the list of drawings. The
server picks each one and remembers it with the game (`game.seen`), so an insult or a fake name is used once per game, across every round.
If a list ever runs dry, mix-and-match insults and names take over, and those don't repeat either. Two exceptions: drawings on photos
(there are only so many, so the least-used one comes next) and "only my insults", which goes around again once the host's list is used up.

The elf's giggles (`public/laugh`) are cut from "Child Laughing (wav file)" by OBXJohn, https://freesound.org/people/OBXJohn/sounds/242932/
(CC BY), and "Young girl laughing uncontrollably" by caculo, https://freesound.org/people/caculo/sounds/164243/ (CC0).

## The caller's voice

`public/voice` holds four recorded callers. Holly has everything: calls, announcements, insults and about 560 first names. Nick has the
calls, announcements and names, and Holly says the rest. Poppy and Max are kids: they have everything except the 18+ and grown-up lines
(Holly says those). The kids are grown-up voices reshaped with a child's pitch and throat size (`src/voice/kidify.py`). All of them were made with Kokoro (Apache 2.0, https://github.com/hexgrad/kokoro), a
speech model, so they are lifelike but not recordings of a real person. `Rec` in `public/common.js` matches each line to its clip. A line
with no clip (such as a host's own insults) is read only if the browser has a natural voice; otherwise it's just shown on the screen.
After changing what the caller says, run `src/voice/script.js`, `rec.py` and `pack.py` again (they work in `/tmp/tts`).

## Music

The start-up music (`public/piano`) is a real grand piano: every note is a recording from the Salamander Grand Piano by Alexander Holm
(CC BY 3.0, https://creativecommons.org/licenses/by/3.0/), played from written music by `src/piano/play.py`, with pedal, two hands and
human timing. `src/piano/songs.py` has the arrangements. Silent Night, The First Noel, O Come All Ye Faithful, It Came Upon the Midnight
Clear, Good King Wenceslas, What Child Is This and March of the Wooden Soldiers are played from Mutopia Project scores (CC0). Christmas
radio is still in Settings.

## Prank gifts

Tapping the gift at the top left of a phone sends another phone one of ten quick pranks (`public/pranks.js`): gift wrap to scratch off,
glitter, snow, tangled lights, upside down, reindeer slobber, box in a box, stinky socks, a whoopee cushion, too much cocoa. The server
(`POST /api/prank`) spaces them out: 15 seconds between gifts you send, 25 seconds of peace after you get one, never while your bingo is
being checked. Every prank clears itself within 13 seconds. The game master can switch them off in Settings → Elf.

## Nothing stops the game

The elf's drawings, the sugar rush and the dares show in the dock at the bottom right of the main screen. His talking is `Voice.chat`,
which never blocks DRAW: the next call simply cuts him off (on AUTO x1 the caller waits for the joke; on x2 and x4 he doesn't).
