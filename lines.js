// Everything the Naughty Elf says, writes and draws, and the rule that nothing repeats in a game.
// Potty humor yes; nothing about anyone's body size, age, race, religion, gender or family troubles. Kids mode only ever uses the KID lists.
const crypto = require('crypto');
const L = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);

// ---------- what he says about you when he draws on your picture ----------
const INSULTS = L(`
{name}, you smell like a reindeer's armpit in July.
{name} farts in elevators and then makes eye contact.
I've met snowmen with more brains than {name}, and theirs are made of slush.
{name}, your breath just melted my candy cane.
{name} still counts on their fingers and somehow gets eleven.
I checked {name}'s stocking. Even the coal asked to be moved.
{name}, your socks filed a police report.
{name} double-dips. Everybody knows. Nobody says it. I'm saying it.
{name} clapped when the plane landed. In a movie.
{name}, you have the reflexes of a frozen burrito.
{name} got lost in a revolving door last Tuesday.
{name} blames the dog. {name} doesn't own a dog.
{name}, I put your toothbrush in the toilet. It came out dirtier.
{name} waved back at someone who was waving at someone else, and then kept waving.
{name} sings in the shower and the shower turned itself off.
{name}, you look like you'd lose an argument with a doorknob.
{name} pushes on doors that say PULL. Every time. For a full minute.
{name} microwaved fish at work and said "what smell?"
{name}, even my jingle bells cringe when you walk by.
{name} has never once been right about which way the USB goes.
I read {name}'s diary. It was mostly drawings of sandwiches.
{name}, Rudolph's nose glows. Yours just drips.
{name} once lost a staring contest with a potato.
{name} says "no offense" and then burps.
{name}, your dance moves look like you're fighting off a bee.
{name} trips on flat ground and then looks back at it.
{name} licked a flagpole. In June.
{name} puts the "ew" in "stew."
{name}, I've seen better-looking faces on gingerbread men that got stepped on.
{name} sneezed into the gravy. Merry Christmas, everyone.
{name}, your snoring got mistaken for a snowplow. Twice.
{name} googled "how to google."
{name} thinks the Christmas tree waters itself.
{name} picks their nose at red lights. Those windows are see-through, champ.
{name}, you couldn't pour water out of a boot if the instructions were on the heel.
{name} ate the wax fruit. Then asked for seconds.
{name} has worn those same undies since the first snowfall.
{name} was the loudest toot at the library. A legend, really.
{name}, your high fives always miss.
{name} brought store-bought cookies and said "family recipe."
{name} got stuck in the sweater again and just lived in there until lunch.
{name}, I'd call you a snack, but you're more like the crumbs in the couch.
{name} says "you too" when the waiter says "enjoy your meal."
{name} replied-all. To the entire North Pole.
{name}, your feet smell so bad your shoes are asking for hazard pay.
{name} let one rip during the moment of silence.
{name} put the milk in before the cereal. Monster.
{name} still thinks the moon is following their car.
{name}, you have the confidence of a turkey in November.
{name} got outsmarted by a childproof cap.
{name} claps on the wrong beat, and there are only two.
{name} forgot their own birthday and then threw a surprise party for it.
{name} tried to swipe a printed photo.
{name}, my grandma throws a better snowball than you. She's four hundred and six.
{name} ran out of toilet paper and used a Christmas card. It was from you, by the way. Yes, you.
{name}, I followed your trail of crumbs. It was three days old.
{name} has a black belt in wedgies. Receiving them.
{name} thinks quicksand was going to be a much bigger problem.
{name} ordered soup to go and brought no bowl.
{name}, you're the one gumdrop everybody picks around.
{name} told a joke in 2019 and we're still waiting for the funny part.
{name} once high-fived a mirror and missed.
{name}'s cooking sets off the smoke alarm. {name} calls it the dinner bell.
{name}, I put a whoopee cushion on your chair and nobody noticed a difference.
{name} wears two different shoes and calls it fashion.
{name} got in a fight with a shopping cart. The cart won.
{name} chews so loud the reindeer thought it was a stampede.
{name}, your wrapping looks like a raccoon did it during an earthquake.
{name} used all the hot water and still smells like that.
{name} is the reason the toilet has a sign on it.
{name} thought "gluten" was a reindeer.
{name}, you've got something on your face. Oh wait. That's just your face.
{name} asks a question, then talks through the answer.
{name} once asked a mannequin for directions. Then argued.
{name} blew out somebody else's birthday candles.
{name}, if brains were tinsel you couldn't decorate a peanut.
{name} parks like the lines are a suggestion.
{name}'s ears could pick up satellite TV and they still can't hear the numbers.
{name} got a splinter from a banana. I don't know how either.
{name} eats string cheese in one bite like a wild animal.
{name}, I replaced your shampoo with eggnog a week ago. Nobody could tell.
{name} is out here wiping back to front in the game of life.
{name} thinks "Feliz Navidad" is a guy who lives down the street.
{name}, your belly button lint knit itself a scarf.
{name} toots when they laugh. Tell {name} a joke. I dare you.
{name} needed a map to find the end of the line.
{name} walked into a glass door and said "excuse me."
{name} left a skid mark on the sled. We burned the sled.
{name}, even the Grinch gave you your stuff back.
{name} gave their Wi-Fi a password and then forgot what Wi-Fi was.
{name} has crumbs from every holiday since Easter in that shirt.
{name}, your handshake feels like a warm noodle.
{name} says "I'm five minutes away" from the shower.
{name} once got lost in a hallway. It was their hallway.
{name} eats the last cookie and leaves the empty box. Criminal.
{name} can't whistle, but boy, do they spit.
{name}, you've been buffering since breakfast.
{name} screamed at a spider. It was a raisin. They ate it after.
{name} snorts when they laugh, and also when they don't.
{name}, my pointy shoes have more depth than you do.
{name} was voted Most Likely to Get Their Head Stuck in a Banister.
{name} took a sick day because the couch "looked lonely."
{name} once got a brain freeze from soup.
{name}, I've seen better teeth on a broken comb.
{name} claims they "don't snore." The neighbors would like a word.
{name} uses the fancy towels. THE FANCY TOWELS.
{name}, you'd bring a spoon to a snowball fight.
{name} holds the flashlight like they're trying to signal a boat.
{name} hums the wrong song during the right song.
{name} keeps a list of enemies. Number one is the fitted sheet.
{name} put an empty milk carton back in the fridge like some kind of villain.
{name} has been "about to clean the garage" since the dinosaurs.
{name}, your toenails scratched the ice rink.
{name} wrote Santa a letter and spelled their own name wrong.
{name} fell UP the stairs. I didn't know you could do that.
{name} smells like wet dog and doesn't even have the decency to be a dog.
{name}, your burps have a zip code.
{name} thinks a balanced diet is a cookie in each hand.
{name} ate glue in school and still has opinions about brands.
{name} farted in the sleigh. We had to land in Ohio.
{name}, you're about as useful as a screen door on a submarine.
{name} lost a race to a snowman. It was a close one, too.
{name} waves at the automatic doors to say thank you.
{name}'s couch has a permanent butt print. Scientists want to study it.
{name}, I asked your phone about you. It asked for a transfer.
{name} peed in the pool. In the kiddie end. Last week.
{name} brought a list of excuses to a bingo game.
{name} tried to pet a Roomba.
{name}, you clearly got dressed in the dark. During a tornado.
{name} calls it "a system." It's a pile.
{name} still has last year's tree up. And last year's leftovers.
{name} takes a selfie and the camera says "try again."
{name} laughed so hard they peed a little. That was today. That was just now.
{name} has eaten off the floor and called it "the five-minute rule."
{name}, you'd get picked last for hide-and-seek, and then nobody would look.
{name} calls tech support to ask what time it is.
{name} plays the air guitar out of tune.
{name}'s gym membership is mostly for the vending machine.
{name}, if I had a cookie for every smart thing you said, I'd be starving.
{name} once tried to unwrap a present that was a wall.
{name} left the bathroom and the bathroom left too.
{name} wore a sweater so ugly the moths brought it back.
{name} thinks mistletoe is a foot problem.
{name}, you've got snow for brains and it's starting to melt out your nose.
{name} got scared by their own sneeze.
{name} has twelve half-empty water bottles in the car and they're naming them.
{name} never returns the shopping cart. Straight to the naughty list.
{name}, your aim is terrible. The bathroom floor sent me.
{name} tells the same story every year, and it gets a bigger fish every time.
{name} asked if the North Pole has a South side.
{name} cut their own bangs once. We don't talk about it.
{name} uses the word "literally" and is literally always wrong.
{name}, you're the human version of stepping on a Lego.
{name} eats pizza with a fork. Look away, children.
{name} got tangled in the Christmas lights and just stayed that way till New Year's.
{name} once spent an hour looking for the glasses on their own head.
{name} smells like a gym bag's older brother.
{name}, I left you a present in your shoe. It's still warm.
{name} says "watch this" right before the ambulance comes.
{name} is why we can't have nice ornaments.
{name} burps the alphabet but skips Q.
{name} told Santa they were good this year. Santa laughed so hard he pulled something.
{name}, you'd trip over a cordless phone.
{name} clogged it. Again. And walked out like nothing happened.
{name} yells at the TV like the TV works for them.
{name} spent forty minutes picking a movie and fell asleep in four.
{name}, your ringtone is the reason people move away.
{name} sprayed air freshener straight at the problem. {name} was the problem.
{name} licks the spoon and puts it back in the bowl.
{name} thought the smoke detector chirping was a bird. For six months.
{name} dressed up as themselves for Halloween and still lost the contest.
{name}, a fruit fly has a longer attention span, and better plans.
{name} makes a noise every time they stand up. It's never the same noise.
{name} got banned from the petting zoo. The goats voted.
{name}'s cologne should come with a gas mask.
{name} mailed a letter to "Mr. North Pole, Snow Street."
{name}, you're not the sharpest icicle on the gutter.
{name} opened the bag of chips upside down and blamed the government.
{name} once put sunscreen on to look at a computer.
{name} wiped their nose on my sleeve. I wasn't wearing it, but still.
{name} thinks a "silent night" means nobody heard that one. We heard it.
{name}, your cooking made the raccoons put the lid back on.
{name} got beat at tic-tac-toe by a chicken. The chicken was sleepy.
{name} keeps saying "one more bite" with a whole new plate.
{name} scratches their butt and then reaches for the chips. Enjoy the chips, everybody.
{name}, if you were a reindeer you'd be named Blunder.
{name} can hear a cookie bag open from three houses away but never hears "take out the trash."
{name}'s eyebrows have been trying to meet for years. I helped.
{name} got a participation ribbon and had it framed. Crooked.
{name}, you walk like your pants are full of jingle bells.
{name} flosses once a year, in the dentist's parking lot.
{name} still owes me five bucks. And a kidney. Long story.
{name} let the elf in. The elf is me. Bad move, genius.
`);
// 🔥 18+ mode: ruder words, still about dumb stuff they'd do
const ADULT = L(`
{name}, you've got the charm of a wet fart in a snowsuit.
{name} is living proof that you can wing it for a whole damn lifetime.
{name}, you couldn't organize a drink at an open bar.
{name}'s singing sounds like a goat backing into an electric fence.
Hell froze over, and {name} still forgot a coat.
{name}, if bullshit were snow, you'd be a ski resort.
{name} got drunk on eggnog and tried to fight the inflatable Santa. Lost, too.
{name}, you're about as sharp as a sack of wet mittens and half as damn useful.
{name}'s browser history made the elf go to confession.
{name} once got kicked out of a bar that was closed.
{name}, I've scraped smarter things off my boot. After the reindeer.
{name} drinks box wine and calls it "a cellar."
{name}, you have an ass for a hat rack and nothing to hang on it.
{name} peaked in the group chat, and even that was a typo.
{name} parallel parks like they're trying to get the hell away from the curb.
{name}, you'd screw up a one-car parade.
{name} left the party early, and that's when the party started.
{name} sent the wrong screenshot to the person in the screenshot.
{name}, your cooking gave the toilet nightmares.
{name} has a drinking problem. It keeps missing their mouth.
Holy crap, {name}, did you iron that shirt with a rock?
{name} calls in sick with a cough you can hear them practicing.
{name}, the only thing you've ever finished is a bottle.
{name} brought a six-pack to share and drank eight.
{name}'s bank account and stocking have a lot in common: one sad candy cane.
{name}, you've got delusions of adequacy.
{name} gives advice like they're not a flaming dumpster on wheels.
{name} is full of holiday spirits. Mostly rum.
{name}, even your hangovers are embarrassed to be seen with you.
{name} flipped off a snowman and still felt like they lost.
{name}, you'd get carded at a lemonade stand and still not get in.
{name} woke up in a manger once. We have photos.
{name} swears they're "fine to do karaoke." Nobody was ever less damn fine.
{name}, your best pickup line is a restraining order with a bow on it.
{name} ate an entire cheese ball alone in the garage and said "work's been crazy."
{name} talks so much crap the toilet's jealous.
{name}, I've seen better decisions made at 3 a.m. in a Waffle House.
{name} got a tattoo from a guy named Skip. In a kitchen. It says "Regerts."
{name} said "hold my beer," and it's the last smart thing they did.
{name}, you're the reason HR has a slideshow.
{name} cried at a truck commercial and then threw up in the truck.
{name}'s five-year plan is a nap.
{name}, you've got two brain cells and they're both fighting for third place.
{name} blacked out at a baby shower.
{name}, my therapist says I should let things go. So I'm letting you go be a dumbass.
{name} bought a treadmill and it's the most expensive coat rack in the damn state.
{name}, you're like a hangover with a haircut.
{name} once drunk-ordered a canoe. They live nowhere near water.
{name} thinks "moderation" is a town in Wisconsin.
{name}, your life has more red flags than a Santa suit factory.
{name} brings nothing to the table but an appetite and an attitude.
{name} would lose a battle of wits with a jar of olives. After drinking the martini.
{name}, you smell like bad choices and gas station nachos.
{name} told the cop "I'm not drunk, I'm festive."
{name}, you're a pain in the ass and I've ridden a reindeer bareback across Canada.
{name} is one mulled wine away from telling everybody what they really think. Hide.
{name}, that outfit says "I give up." It says it loudly.
{name} got ghosted by their own horoscope.
{name} is a hot mess, minus the hot.
{name}, you've got a face for radio and a voice for silent film.
{name} tips in advice. Bad damn advice.
{name} did a shot of vanilla extract and called it "baking."
{name}, somewhere a tree is working its ass off making oxygen for you. Apologize to it.
{name} got in a bar fight with the jukebox. It was playing their song.
{name}, if I wanted crap from you I'd have squeezed your head.
{name} isn't the worst person here. But hell, it's early.
`);
// more wrong-number roasts for 18+ mode, on top of the ones in server.js
const ADULT_CALLS = L(`
{name}, the only thing you nailed tonight is being dead wrong.
What the hell board are YOU playing, {name}?
{name}, that number wasn't called. It wasn't even flirted with.
Nope. {name} pulled that one straight out of their ass.
{name}, put the drink down and the dauber down, and back away from the table.
Holy crap, {name}. That number hasn't been called since 1997.
{name} heard that number the way drunk people hear "one more round."
{name}, that mark is pure fiction. Somebody get this one a damn library card.
Well, hell. {name} is just coloring at this point.
{name}, is that a bingo dauber or are you just swatting at things?
That number is still in the cage, {name}. Unlike your dignity.
{name}, you cheat like you cook: badly, and we can all smell it.
Bless this mess. And by mess I mean {name}'s entire damn board.
{name}, my dead goldfish plays a tighter game.
The balls don't lie, {name}. You do.
{name} marked that on vibes. Terrible, terrible vibes.
{name}, did your last brain cell clock out early for the holidays?
Somebody cut {name} off. From the drinks AND the numbers.
{name}, that's not a mistake, that's a lifestyle.
Hell of a try, {name}. And by "try" I mean "lie."
{name}, I've seen more accurate numbers on a bathroom wall.
{name} is playing bingo the way I do taxes: guessing and sweating.
That one's as fake as {name}'s "I'm only staying for one drink."
{name}, you just got caught with your hand in the damn cookie jar.
Oh, {name}. Sweet, loud, hopelessly wrong {name}.
{name}, that square is calling its lawyer.
No. Nope. Hell no. And also no, {name}.
{name}, you must be exhausted from carrying all that wrong around.
If lying were cardio, {name} would have abs.
{name}, even the drunk uncle caught that one.
{name} saw a blank square and just went for it.
{name}, your dauber needs a breathalyzer.
That number called, {name}. It said it never damn met you.
{name} has now been wrong in every column. That's a wrong bingo. Congrats.
{name}, that's bold, dumb and festive. You hit all three.
{name}, I'd say sleep it off, but I think this is just you.
Crap on a cracker, {name}, not ANOTHER one.
{name}, quit marking numbers you heard in a dream.
{name}, somewhere out there is a game you're good at. Keep looking.
Dammit, {name}, we were all rooting for you. No we weren't.
`);
// and more for the regular list
const CALLS = L(`
{name}, that number is still in the cage, waving at you.
{name} marked that one with their eyes closed and their mouth open.
Who called that one, {name}? The voices?
{name}, that square was minding its own business.
Nope! {name} just made up a number and hoped we were busy.
{name}, that dauber is not a toy. Clearly.
We checked the list twice, {name}. That one's not on it.
{name}, were you listening to the caller or to your stomach?
That number and {name}'s homework: both never happened.
{name} is playing a different game. In a different house. In a different year.
{name}, you can't just mark the ones you think are cute.
Somebody clean {name}'s ears. Bring a shovel.
{name}, the ball said nothing. I asked it.
Ooooh, so close! Just kidding, {name}. Not even warm.
{name} heard "B" and marked... that. Interesting.
{name}, we have the list right here. In writing. With your mistake circled.
That one was a sneeze, {name}. Not a number.
{name}, did a pigeon walk across your board?
Alert the elves: {name} is freestyling again.
{name}, that's not how listening works.
Wrong! And {name} said it with their whole chest.
{name} played that number like it owed them money. It doesn't. It wasn't called.
{name}, your board has more fibs than a fishing trip.
I've seen toddlers with crayons do better, {name}. Neater, too.
{name}, sit down. No, further down.
That's a no from me, a no from Santa, and a no from the fruitcake, {name}.
{name}, somebody left your brain on airplane mode.
{name} got that number from a fortune cookie.
Did you mark that with your elbow, {name}?
{name}, you're supposed to wait for us to say it. That's the whole game.
`);
// kids mode: silly, never mean
const KID_SAYS = L(`
{name}, your nose is ticklish! I checked!
{name}, you giggle like a jelly bean!
{name}, I think there's a cookie crumb on your elbow!
{name}, your hair looks like a happy bird lives there!
{name}, are those your feet or two sleepy puppies?
{name}, you smell like pancakes and sunshine!
{name}, I bet you can't lick your own elbow!
{name}, your socks told me a joke!
{name}, you'd make a great snowman! Hold still!
{name}, you wiggle like a bowl of pudding!
{name}, a penguin asked if you could come over to play!
{name}, I hid a pretend pickle behind your ear!
{name}, your superpower is being super silly!
{name}, Rudolph wants to borrow your nose!
{name}, you're sillier than a goose in galoshes!
{name}, I counted your fingers! You have a whole bunch!
{name}, your laugh is louder than my jingle bells!
{name}, you look like you know a secret about cupcakes!
{name}, did you brush your teeth with frosting?
{name}, I told the reindeer you can moo!
{name}, you've got a tickle spot, and I know where it is!
{name}, your eyebrows are doing a little dance!
{name}, you're as wiggly as a worm on a trampoline!
{name}, I tried on your shoes! They fit my head!
{name}, a snowflake landed on you and said "Whee!"
{name}, you'd be a great banana for Halloween!
{name}, the moon says hi! So does a duck!
{name}, your tummy just said "feed me cookies!"
{name}, I think you're part kangaroo! Hop once to check!
{name}, you're the boss of all the marshmallows!
{name}, stop making me laugh! I'm trying to be naughty!
{name}, your ears are just right for holding candy canes!
{name}, I made you a hat out of spaghetti!
{name}, you blink like a sleepy owl!
{name}, even the snowmen think you're cool!
{name}, I heard you can talk to turtles!
{name}, there's a tiny dinosaur who thinks you're funny!
{name}, your knees are named Bob and Steve now!
{name}, you're a professional giggler!
{name}, I bet your pillow misses you!
`);
const KID_NOPES = L(`
Oops, {name}! Not quite yet. Keep listening, you're so close! ⭐
Almost, {name}! Check your board again with a grown-up! 🔍
Good try, {name}! Keep going, your Santa Bingo is coming! 🎄
Not yet, {name}! The elves say: keep those ears open! 👂
Ooh, nice yelling, {name}! A few more numbers to go! 📣
So close, {name}! Santa is cheering for you! 🎅
Hang in there, {name}! The reindeer believe in you! 🦌
Great energy, {name}! Let's wait for a few more! ✨
Not this time, {name}! But that was a super loud BINGO! 🔔
Keep it up, {name}! Your lucky number could be next! 🍀
Whoopsie, {name}! One of those is still hiding! 🙈
Good eyes, {name}! Let's look one more time together! 👀
Nearly there, {name}! Wiggle your fingers for good luck! 🖐️
Not yet, {name}! Even elves have to check twice! 📝
Super try, {name}! The snowmen gave you a thumbs up! ⛄
Oh so close, {name}! Take a big breath and keep playing! 🎈
Not quite, {name}! Hot cocoa and more numbers coming up! ☕
Yay for trying, {name}! Keep marking those numbers! 🖍️
Hold on, {name}! That number is still in the bag! 🎁
Try again soon, {name}! You're doing a great job! 🌟
`);

// ---------- if a list ever runs dry: mix and match (thousands of combinations) ----------
const MIX = {
  a: 'brains|table manners|singing voice|bingo skills|fashion sense|breath|dance moves|memory|eyesight|reflexes|charm|haircut|survival skills|handshake|sense of direction|poker face|cooking skills|toe odor|gift-wrapping skills|common sense|balance|people skills|secret-keeping skills|parking skills'.split('|'),
  b: "a soggy waffle|a raccoon in a trash can|a snowman in a sauna|a one-legged reindeer|a pigeon with a french fry|a sock behind the dryer|a burnt marshmallow|a goat in a phone booth|a shopping cart with a bad wheel|a mop with a grudge|a turnip in a wig|a sleepy walrus|a half-eaten fruitcake|a possum on espresso|a broken kazoo|a gas station burrito|a deflated yard Santa|a chicken on ice skates|a moldy mitten|a wet cardboard box|a confused squirrel|a gym sock full of gravy|a seagull at a picnic|a moose in a hammock|a jar of old pickles|a tangled ball of lights|a toad in a tuxedo|a plunger with feelings|a leaky eggnog carton|a donkey on roller skates|a haunted potato|a cat in a bathtub|a snowplow with no driver|a clown with the hiccups|a melted candle|a stapler with no staples".split('|'),
  c: "{name}, you have the {a} of {b}.|I asked around, {name}. Everyone says you've got the {a} of {b}.|Elf report on {name}: {a} of {b}. Hopeless.|{name}'s {a}? Picture {b}. Now lower your hopes.".split('|'),
  ka: 'silly|wiggly|giggly|bouncy|goofy|sparkly|squishy|jolly|zippy|snuggly|loopy|jiggly'.split('|'),
  kb: "a penguin in pajamas|a duck on a scooter|a bunny with a drum|a puppy in the snow|a frog in a top hat|a monkey with a cupcake|a dancing snowman|a hippo in a tutu|a turtle on a slide|a kitten with a bow|a marshmallow on a spring|a panda on a swing|a gingerbread man on skates|a baby elephant with bubbles|a reindeer with a kazoo|a goldfish in a party hat|a giraffe in a scarf|a hamster in a race car|a koala with a balloon|a seal with a beach ball".split('|'),
};

// ---------- fake names ----------
// Spelled out from the first letter of your name on the TV: up to two words, each 10 letters or fewer.
const W = s => Object.fromEntries(s.trim().split('\n').map(l => { const [k, v] = l.trim().split(':'); return [k, v.split('|').map(x => x.trim())]; }));
const NAMES = W(`
A:ARMPIT FACE|APE BUTT|ALWAYS GASSY|ANGRY TOENAIL|ARMPIT TOOTS|ANT SNIFFER|ACHY BUTT|AWFUL BREATH|ALLEY CAT|APPLE BUTT|ARMPIT KING|AIR BISCUIT|ATOMIC BURP|ACCORDION NECK
B:BUTT FACE|BOOGER BRAIN|BUTT TRUMPET|BURP MACHINE|BOOGER EATER|BUM NUGGET|BELCH BOSS|BATHROOM BANDIT|BANANA BRAIN|BUTT CRUMBS|BEAN BLASTER|BARF BAG|BARNACLE BUTT|BED WETTER|BURNT BISCUIT
C:CHEESE FEET|CRY BABY|CRUSTY UNDIES|CHEEK SQUEAKER|CROTCHETY GOAT|CRUD MUFFIN|CLOGGED TOILET|CABBAGE FARTS|CHUNKY MILK|CAMEL BREATH|CRUSTY TOES|COUCH FARTER|CORN TOOTH|CREEPY TOES
D:DOOFUS|DUST BUNNY|DIAPER BREATH|DUMPSTER BUTT|DUNG BEETLE|DROOL BUCKET|DORK LORD|DOG BREATH|DIRTY UNDIES|DINGLE BERRY|DOODY HEAD|DUCK BUTT|DUMP TRUCK|DRIPPY NOSE
E:EGG HEAD|EAR WAX|EGG FARTS|EWW FACE|EAR HAIR|EPIC WEDGIE|EXTRA GASSY|ELBOW LICKER|EGGNOG BURPS|EARWAX EATER|EMPTY SKULL|ELEPHANT TOOT|EASILY LOST|EYE BOOGER
F:FART FACE|FUNKY FEET|FART KNOCKER|FANNY BURP|FLEA CIRCUS|FOOT FUNGUS|FROG LIPS|FUZZY BUTT|FART NUGGET|FLUSH TWICE|FISH BREATH|FUNGUS TOES|FARTY PANTS|FLOOR LICKER
G:GAS CLOUD|GOOF BALL|GOAT BREATH|GASSY GOOSE|GRUBBY TOES|GARBAGE GOBLIN|GREASY GOBLIN|GYM SOCK|GRAVY PANTS|GOBLIN BUTT|GUM CHEWER|GROSS BURPS|GERM FACTORY|GIANT TOOT
H:HAIRY TOES|HOT MESS|HAIRY NOSTRIL|HAUNTED UNDIES|HAM SWEATS|HIPPO BREATH|HALF BAKED|HAIRY BUTT|HAMSTER BUTT|HICCUP TOOT|HOG SNORTER|HEAD LICE|HOLY STINK|HORSE TEETH
I:ITCHY BUTT|ICKY FEET|ICKY UNDIES|ITCHY PITS|INNER GOBLIN|ICE HOLE|IDIOT SANDWICH|ILL BURPS|IMP BREATH|ITCHY CRACK|INFLATED EGO|ICKY FINGERS|IRON TOOTS|IGUANA FACE
J:JELLY BUTT|JUNK BRAIN|JIGGLE BUTT|JUMBO TOOT|JOCK SOCK|JAR SNIFFER|JINGLE BUTT|JUNKYARD DOG|JERKY BREATH|JOKE FACE|JUICY BURP|JAM TOES|JANKY TEETH|JOLLY FARTER|JUMBO BOOGER
K:KNUCKLE HEAD|KOOKY PANTS|KRUSTY TOES|KING FART|KITTY LITTER|KAZOO BUTT|KIWI FEET|KRAKEN BREATH|KNOBBY KNEES|KETCHUP NOSE|KING BOOGER|KNEE SNIFFER|KLUTZ|KRINGLE CRUD
L:LINT LICKER|LOUD BURPS|LAZY BUTT|LIZARD BREATH|LEAKY BUTT|LITTLE STINKER|LUMPY GRAVY|LOO LURKER|LICE BUCKET|LUNCH BURPS|LEFTOVER FEET|LEAKY BUCKET|LASAGNA LIPS|LONG BUTT
M:MEAT HEAD|MOLDY SOCK|MONKEY BUTT|MUD BUTT|MOOSE BREATH|MISTER STINKY|MUTT BREATH|MUSTY PITS|MOP HEAD|MEATLOAF FACE|MUCUS KING|MAGGOT LUNCH|MIGHTY TOOT|MOTH BREATH
N:NOSE PICKER|NOODLE ARMS|NOSE HAIR|NASTY TOOTS|NAPPING SLUG|NINCOMPOOP|NACHO FEET|NOSE GOBLIN|NERD BURGER|NAVEL LINT|NUMB SKULL|NAUGHTY BUTT|NOISY FARTS|NOSE JUICE
O:OLD SOCKS|ODD BALL|OUTHOUSE|ONION PITS|OOZY NOSE|OGRE BREATH|OLD CHEESE|OATMEAL FACE|OTTER BUTT|OOPSIE POOPSY|ONION BURPS|OYSTER BREATH|ORNERY GOAT|OUTIE BUTTON
P:POOPY PANTS|PICKLE BREATH|POTTY MOUTH|PIT STAINS|PEE PANTS|PIGEON BRAIN|PLUNGER HEAD|POOP DECK|PANTS TOOTER|PORTA POTTY|PRUNE JUICE|PUKE BUCKET|PIG BREATH|POOT MACHINE|POSSUM FACE
Q:QUEEN TOOT|QUACK HEAD|QUEASY GUTS|QUICK FARTER|QUEEN BOOGER|QUIET TOOTER|QUACK BUTT|QUAKING BUNS|QUILTED BUTT|QUIRKY BURPS|QUITTER
R:ROTTEN EGG|RAT BREATH|RUMP ROAST|RUMBLE BUTT|RANCID SOCK|RUNNY NOSE|ROADKILL HAIR|RACCOON BUTT|REEKY FEET|RAISIN BUTT|RIPE PITS|ROACH MOTEL|RUSTY BUTT|ROYAL STINK
S:STINKY FEET|SNOT ROCKET|SKID MARK|SEWER RAT|SWAMP BUTT|SMELLY CAT|STINK BUG|SOGGY PANTS|SNOT FACE|SEPTIC TANK|STALE FART|SQUEAKY BUTT|SLOPPY JOE|SKUNK BREATH|SPIT BUBBLE
T:TOOT MASTER|TOE JAM|TURD FARM|TOILET HEAD|TRASH PANDA|TURNIP TOOTS|TURKEY BUTT|TOXIC TOOTS|TURTLE BREATH|TOILET WATER|TROLL FEET|TOE CHEESE|TWERP|TACO TOOTS|TURD BURGLAR
U:UGLY SOCKS|UNDIE HEAD|UNDERWEAR HAT|URINAL CAKE|UNWASHED BUTT|UPCHUCK|UNDIE STAIN|USED TISSUE|UBER STINKY|UNIBROW KING|UNFLUSHED|UDDER BREATH|UPSET TUMMY|UNCLE FART
V:VERY GASSY|VEGGIE BURP|VOMIT COMET|VULTURE BAIT|VILE BREATH|VILLAGE IDIOT|VINTAGE FART|VACANT SKULL|VEGGIE TOOTS|VELVET FART|VERY MOLDY|VAMPIRE BUTT
W:WEDGIE KING|WIGGLE BUTT|WET WILLY|WART HOG|WET SNEEZE|WEENIE|WORM FOOD|WET FART|WALRUS BREATH|WEIRDO|WIENER DOG|WHIFFY PITS|WAX EARS|WOBBLE BUTT|WHOOPEE BUTT
X:XTRA STINKY|XTRA GASSY|XTRA BOOGERS|XTRA CRUSTY|XTRA LOUD|XTRA MOLDY|XTRA DROOLY|XTRA CLUELESS|XTRA SWEATY|XTRA BURPY
Y:YUCKY FEET|YAK BREATH|YAK BUTT|YELLOW SNOW|YETI FEET|YUCK MOUTH|YODEL FARTS|YELLOW TEETH|YEAST BEAST|YUCKY UNDIES|YARD GNOME|YOGURT PITS|YAPPY MOUTH
Z:ZIT FACE|ZERO CLUE|ZOO BREATH|ZOMBIE FEET|ZESTY FART|ZIT CREAM|ZONKED OUT|ZEBRA BUTT|ZERO FLUSHES|ZIPPER DOWN|ZOO POO|ZIT WIZARD
`);
const KID_NAMES = W(`
A:APPLE HEAD|ACORN NOSE|ALPACA HAIR|AWESOME SAUCE|ANT DANCER
B:BANANA NOSE|BUBBLE BRAIN|BUNNY TOES|BEAR HUGGER|BOUNCY BEAN
C:COOKIE MONKEY|CUPCAKE HAT|CANDY TOES|CHEESE PUFF|CLOWN SHOES
D:DUCK FEET|DONUT HEAD|DIZZY DUCK|DINO DANCER|DOODLE BUG
E:EGG HEAD|ELF EARS|ELEPHANT EARS|ECHO ECHO|EXTRA GIGGLY
F:FUNKY FEET|FROG HOPPER|FLUFFY SOCKS|FUNNY BUNNY|FISH LIPS
G:GOOF BALL|GIGGLE BUG|GOOSE HONK|GUMDROP NOSE|GRAPE HEAD
H:HAPPY POTATO|HONEY BEAR|HIPPO HAT|HULA HAMSTER|HAPPY FEET
I:ICE CREAM|ITTY BITTY|INCHWORM|ICICLE NOSE|IGLOO HEAD
J:JELLY BEAN|JOLLY JUMPER|JINGLE TOES|JUMPY FROG|JELLY KNEES
K:KOOKY PANTS|KOALA HUGS|KAZOO KID|KITTY PAWS|KANGAROO HOP
L:LEMON HEAD|LOLLIPOP|LLAMA HAIR|LADY BUG|LOUD GIGGLES
M:MONKEY TOES|MUFFIN PAL|MAGIC MITTENS|MOOSE EARS|MARSHMALLOW
N:NOODLE ARMS|NOISY DUCK|NUTTY SQUIRREL|NAPPING BEAR|NOSE WIGGLER
O:ODD SOCKS|OTTER PAL|ORANGE NOSE|OWL EYES|OINK OINK
P:PICKLE PAL|PENGUIN FEET|PANCAKE HAT|POPCORN HEAD|PUPPY PAWS
Q:QUACK QUACK|QUEEN BEE|QUICK BUNNY|QUILT MONSTER|QUIET MOUSE
R:ROBOT DANCE|RAINBOW TOES|ROCKET SOCKS|RUBBER DUCKY|RACCOON EYES
S:SILLY GOOSE|SNOW CONE|SPAGHETTI HAT|SLEEPY SLOTH|SOCK PUPPET
T:TACO HAT|TICKLE TOES|TURTLE TROT|TATER TOT|TEDDY BEAR
U:UPSIDE DOWN|UNICORN HORN|UKULELE KID|UMBRELLA HAT|UNDER WATER
V:VERY SILLY|VANILLA NOSE|VERY WIGGLY|VIOLIN CAT|VELVET BUNNY
W:WIGGLE WORM|WAFFLE HEAD|WACKY SOCKS|WALRUS WINK|WOBBLY KNEES
X:XTRA SILLY|XTRA HAPPY|XTRA FLUFFY|XTRA SPARKLY|XTRA WIGGLY
Y:YO YO HEAD|YODEL DUCK|YELLOW NOSE|YUMMY COOKIE|YAK HAT
Z:ZEBRA PANTS|ZANY BRAIN|ZIPPY ZEBRA|ZIG ZAG|ZOOM ZOOM
`);
// spares, when a lot of people share a first letter: ADJ[letter] + any of these
const ADJ = W(`
A:ACHY|ANCIENT|AWFUL|ANGRY
B:BIG|BURPY|BALD|BUMPY
C:CRUSTY|CHEESY|CRABBY|CLUMSY
D:DIRTY|DROOLY|DOPEY|DUSTY
E:EXTRA|EPIC|EERIE|EGGY
F:FUNKY|FOUL|FUZZY|FILTHY
G:GASSY|GROSS|GRUBBY|GOOEY
H:HAIRY|HUGE|HAUNTED|HICCUPY
I:ITCHY|ICKY|INKY|IFFY
J:JIGGLY|JUMBO|JUNKY|JANKY
K:KOOKY|KRUSTY|KNOBBY|KLUTZY
L:LUMPY|LOUD|LEAKY|LAZY
M:MOLDY|MUSTY|MUDDY|MOODY
N:NASTY|NOISY|NUTTY|NERDY
O:OILY|OOZY|ODD|OLD
P:PUTRID|PIMPLY|PRICKLY|PUKEY
Q:QUEASY|QUIRKY|QUAKY|QUICK
R:ROTTEN|RUSTY|RANCID|ROWDY
S:STINKY|SOGGY|SWEATY|SLIMY
T:TOXIC|TINY|TWISTED|TACKY
U:UGLY|UNWASHED|UPSET|UNHOLY
V:VILE|VULGAR|VAST|VICIOUS
W:WET|WOBBLY|WARTY|WEIRD
X:XTRA
Y:YUCKY|YELLOW|YAPPY|YEASTY
Z:ZITTY|ZESTY|ZANY|ZONKED
`);
const NOUN = 'BUTT|BURP|FART|BOOGER|TOES|PITS|BREATH|UNDIES|TOOT|NOSTRIL|SOCK|GOBLIN|EARS|BUNS|SNOT|BELLY|GOAT|POSSUM|TURNIP|MEATBALL|PLUNGER|DIAPER|MUFFIN|WEASEL|TOAD|NUGGET|PICKLE|TROLL|BUCKET|SLUG|HAGGIS|TOENAIL|WEDGIE|ARMPIT|BELCH|TRASH|MITTEN|CHEESE|WARTHOG|GRAVY|SAUSAGE|LLAMA|PIGEON|BANANA|TROUSERS|BURRITO|KNEES|EYEBROW|SNEEZE|HICCUP|MOP|OGRE|SARDINE|WAFFLE|YETI|GERBIL|EGGROLL|DUMPLING|FUNGUS|LICE|WIG|MULLET|CHICKEN|TATER'.split('|');
const KID_NOUN = 'PENGUIN|COOKIE|PICKLE|NOODLE|MUFFIN|PANCAKE|BUNNY|TURTLE|POTATO|TEAPOT|SNOWMAN|MONKEY|WAFFLE|HAMSTER|PUPPY|CUPCAKE|DUCK|TACO|KITTEN|OTTER|MITTEN|BUBBLE|PANDA|TURNIP|SPROUT|KAZOO|BANANA|SEAL|ROBOT|DINO|LLAMA|KOALA|DONUT|COCOA|PUDDLE|BUTTON|SNAIL|PIRATE|ROCKET|KITE|FROG|GOOSE|PEANUT|BISCUIT|BALLOON'.split('|');
const KID_ADJ = Object.fromEntries('A:AMAZING,B:BOUNCY,C:CUDDLY,D:DANCING,E:EXTRA,F:FLUFFY,G:GIGGLY,H:HAPPY,I:ICY,J:JOLLY,K:KOOKY,L:LUCKY,M:MAGIC,N:NOISY,O:ODD,P:PURPLE,Q:QUICK,R:RED,S:SILLY,T:TINY,U:UPBEAT,V:VERY,W:WIGGLY,X:XTRA,Y:YELLOW,Z:ZIPPY'.split(',').map(x => x.split(':').map((v, i) => i ? [v] : v)));

// what he calls you in his letter: "Dear Captain Fart McStinkface"
const TITLE = 'Sir|Captain|Professor|Doctor|Mayor|Baron|Admiral|Chef|Sheriff|Coach|Grandmaster|Judge|Agent|Inspector|Ambassador|Sergeant|The Great|Emperor|Commander|President'.split('|');
const FIRST = 'Fart|Booger|Stinky|Wedgie|Toot|Butt|Burp|Snot|Smelly|Soggy|Crusty|Gassy|Sweaty|Drool|Armpit|Poopy|Moldy|Barfy|Itchy|Hairy|Leaky|Skidmark|Toejam|Greasy|Musty|Dingle|Turd|Clammy|Rumpy|Whiffy'.split('|');
const LAST = "McStinkface|Von Tootington|Butterbuns|Pantsload|O'Stench|McWedgie|Underpants|Bottomburp|Fartsworth|Snotgrass|Poopenheimer|Butterscratch|Cheeseheel|McNuggetbutt|Toiletson|Gasworthy|Crumbbottom|Stankleton|Wafflebutt|Noodlepits|Flusherton|Dumpington|Boogerby|Swampbottom|Pitstain|Rumpelfart|Turdmore|Stinkwell|Picklebreath|Buttonhole".split('|');
const KID_FIRST = 'Giggle|Wiggle|Waffle|Noodle|Pickle|Bubble|Muffin|Jingle|Snowball|Pancake|Doodle|Cookie|Marshmallow|Banana|Sprinkle|Tickle|Bouncy|Gumdrop|Taco|Zippy'.split('|');
const KID_LAST = 'McSillypants|Von Snickers|Fluffybottom|Sparkletoes|McGiggles|Jellybean|Wobbleknees|Honkernose|Snugglesocks|Sugarplum|Bananahat|Pudding|Tinselton|Ticklefoot|Frostington|McWaffle|Cuddlesworth|Bumblebee|Hopsalot|Cocoa'.split('|');

const DARES = L(`
Stand up and sing the first line of “Jingle Bells” — loud!
Do your best reindeer impression for 5 seconds!
Do a little elf dance in front of everyone!
Yell “HO HO HO, MERRY CHRISTMAS!” as loud as you can!
Tell the room your most embarrassing Christmas memory!
Give a 10-second speech about why you deserve the best gift!
Make the most realistic fart noise you can. The room votes!
Walk like a penguin all the way around the room!
Talk like Santa until the next number is called!
Do your best impression of somebody in this room. They have to guess!
Show everybody your best dance move. Yes, that one.
Sing “Happy Birthday” to the person on your left!
Balance something on your head until the next number!
Act out a gingerbread man falling in hot cocoa!
Say something nice about the person who sent the elf!
Do your best turkey gobble. Really commit!
Pretend you just sat on a cactus!
Sell us the ugliest thing in this room like it's on TV!
Tell us the last thing you ate. Describe it like a fancy chef!
Meow the tune of “Jingle Bells”!
Do ten jumping jacks while counting backwards!
Give your best evil villain laugh!
Let the person on your right pick your new nickname for the night!
Strike three model poses with whatever is closest to you!
Say the alphabet backwards. Get as far as you can!
Propose to the Christmas tree!
Do your best impression of a dog that hears a doorbell!
Describe your outfit like you're on a fashion show!
Flap like a chicken and lay a pretend egg!
Pretend you're stuck in an invisible box for 5 seconds!
Tell us your best joke. If nobody laughs, tell another!
Speak in a fancy accent until the next number is called!
Do the worm. Or the closest thing your back allows!
Make up a two-line rap about bingo!
Do your best slow-motion run across the room!
Show us your “I just got socks for Christmas” face!
Pretend to be a news reporter and report on this party!
Moonwalk! Or at least walk backwards with confidence!
Hug the nearest piece of furniture and tell it you missed it!
Do your best impression of a crying baby who dropped a cookie!
`);
const KID_DARES = L(`
Do your best reindeer dance for 5 seconds! 🦌
Say “HO HO HO, MERRY CHRISTMAS!” in your biggest Santa voice! 🎅
Flap your arms like a snow angel! ❄️
Sing the first line of “Jingle Bells”! 🔔
Wiggle like a happy elf! 🧝
Make your silliest snowman face! ⛄
Hop like a bunny three times! 🐰
Give the person next to you a high five! ✋
Waddle like a penguin! 🐧
Roar like a dinosaur who loves Christmas! 🦖
Spin around one time! 🌀
Pretend to be a melting snowman! ⛄
Quack like a duck! 🦆
Stand on one foot and count to five! 🦩
Pretend to eat a giant cookie! 🍪
Show us your superhero pose! 🦸
Walk like a robot! 🤖
Pretend to fly like Santa's sleigh! 🛷
Do your best monkey noises! 🐒
Tiptoe like a sneaky elf! 🤫
Give yourself a great big hug! 🤗
Pretend to open the best present ever! 🎁
Stomp like an elephant! 🐘
Tell everybody your favorite cookie! 🍪
`);

// which drawings he knows (the pictures are in public/doodles.js)
const DOODLES = 'horns teeth mustache unibrow glasses nose goatee patch zit whiskers snot poophat stink tprop drool tongue gaptooth googly blackeye nosehair earhair plunger undies pacifier pig clownlips wizard monocle tears flies witch lipstick threehairs dunce propeller birdpoop fart bigears burglar mullet clownwig fangs barf spots thirdeye loser bandaid antlers carrot candynose stitches buttchin toiletseat fishmouth'.split(' ');
const KID_DOODLES = 'glasses mustache nose whiskers patch unibrow tongue googly pacifier pig monocle propeller bigears clownwig thirdeye bandaid antlers carrot candynose threehairs wizard fishmouth clownlips teeth'.split(' ');
const LETTERS = 10; // how many different letters there are in public/elf.js

// ---------- the no-repeat rule ----------
const rnd = n => crypto.randomInt(n);
const norm = t => t.toLowerCase().replace(/[^a-z0-9{}]/g, '');
const hash = t => crypto.createHash('sha1').update(norm(t)).digest('base64').slice(0, 8);
const bag = (g, k) => { g.seen = g.seen || {}; return g.seen[k] = g.seen[k] || {}; };
// strict: something from `list` this game has never used, or null
function fresh(g, k, list) {
  const b = bag(g, k), left = list.filter(x => !b[hash(x)]); if (!left.length) return null;
  const x = left[rnd(left.length)]; b[hash(x)] = 1; return x;
}
// loose: whatever has been used the least (for things there can only be so many of, like drawings)
function least(g, k, list, bad = () => false) {
  const b = bag(g, k), pool = list.filter(x => !bad(x)), from = pool.length ? pool : list, min = Math.min(...from.map(x => b[x] || 0)), best = from.filter(x => (b[x] || 0) === min), x = best[rnd(best.length)];
  b[x] = min + 1; return x;
}
// mix and match until it's one nobody has seen; make(i) must be able to give lots of different answers
function mixed(g, k, make) { const b = bag(g, k); for (let i = 0; i < 4000; i++) { const x = make(); if (!b[hash(x)]) { b[hash(x)] = 1; return x; } } return null; }
const mixInsult = g => mixed(g, 'say', () => MIX.c[rnd(MIX.c.length)].replace('{a}', MIX.a[rnd(MIX.a.length)]).replace('{b}', least(g, 'mixb', MIX.b)));
const mixKid = g => mixed(g, 'say', () => `{name}, you're as ${MIX.ka[rnd(MIX.ka.length)]} as ${least(g, 'mixkb', MIX.kb)}!`);
const fill = (t, name) => t.replace(/\{name\}/gi, () => name);
const letterOf = name => { const c = String(name || '').trim().normalize('NFD').charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : null; };

const elfInsult = (g, name, mode) => fill(mode === 'kids' ? fresh(g, 'say', KID_SAYS) || mixKid(g) || '' : (mode === 'adult' ? fresh(g, 'say', ADULT) : null) || fresh(g, 'say', INSULTS) || mixInsult(g) || '', name);
const kidNope = (g, name) => fill(fresh(g, 'say', KID_NOPES) || mixKid(g) + ' Keep playing! ⭐', name);
// spelled out from the first letter of a name; null when it doesn't start with A-Z
function letterName(g, name, kids) {
  const c = letterOf(name); if (!c) return null;
  const [N, A, O] = kids ? [KID_NAMES, KID_ADJ, KID_NOUN] : [NAMES, ADJ, NOUN];
  const again = pool => mixed(g, 'name', () => pool[rnd(pool.length)] + ' ' + O[rnd(O.length)]);
  return fresh(g, 'name', N[c]) || again(A[c]) || again([...new Set(N[c].filter(w => w.includes(' ')).map(w => w.split(' ')[0]))]);
}
const fakeName = (g, kids) => mixed(g, 'name', () => kids ? least(g, 'kf', KID_FIRST) + ' ' + least(g, 'kl', KID_LAST) : `${least(g, 'ft', TITLE)} ${least(g, 'ff', FIRST)} ${least(g, 'fl', LAST)}`) || (kids ? 'Silly Goose' : 'Stinky');

module.exports = { INSULTS, ADULT, ADULT_CALLS, CALLS, KID_SAYS, KID_NOPES, NAMES, KID_NAMES, ADJ, NOUN, KID_ADJ, KID_NOUN, DARES, KID_DARES, DOODLES, KID_DOODLES, LETTERS, hash, bag, fresh, least, mixInsult, elfInsult, kidNope, letterName, fakeName, fill };
