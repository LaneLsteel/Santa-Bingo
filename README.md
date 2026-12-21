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
  Each phone also has its own **Kid helper** switch for when Kids mode is off.
- **Only the winning line gets checked.** When someone hits SANTA BINGO, the main screen only checks the line they
  completed (or, if it's not a bingo, the full line they were going for). Tapping every space and waiting for the
  check doesn't reveal which numbers weren't called anymore. A 🕵️ next to someone's name on the Gift Board means
  4+ of their marks were never called.
- **🍭 Sugar-rush elf:** click a name on the Gift Board, then **Unleash the sugar-rush elf**. The TV announces that the
  elf ate a mountain of candy canes and syrup, then for a whole minute he marks and un-marks spaces on that board at
  random speeds (they can't tap or claim until he crashes). The TV shows their board live.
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
- **🎵 YouTube in its own tab:** in 🔊 Voice, pick this to play the music in a separate browser tab, so nothing shows on
  the game screen (it still gets quieter while the caller talks).
- **🎁 One gift each**: someone who already won waits (their button says so) until everyone has a gift; the Gift
  Board shows who is still waiting.
- **🎵 Music** (in **🔊 Voice**): real classic Christmas songs from YouTube by default (or paste your own YouTube or
  Spotify link), the simple built-in carols, or Off if you play your own music. YouTube gets quiet by itself
  while the caller talks.
- **Quick-start tour:** the first time someone joins on their phone, a short tour spotlights each part of the screen
  with a pointing arrow (the ball, tapping to mark, the win pattern, SANTA BINGO, Review calls, gifts, the elf).
  They can **Skip** at any step. It only shows once per phone; **❓ How to play** at the bottom replays it.
- **🎵 Music** plays Christmas carols in the background on the main screen (Jingle Bells, Deck the Halls,
  We Wish You a Merry Christmas, Joy to the World) with sleigh bells. It starts after your first click on the
  main screen and gets quiet by itself while the caller talks and during SANTA BINGO checks.
  Click **🎵 Music** to turn it on/off; the volume slider is in **🔊 Voice**.
- Run several games at once from the home page; each has its own QR code.

Games are saved to games-data.json, so restarting the computer or server won't lose them.
