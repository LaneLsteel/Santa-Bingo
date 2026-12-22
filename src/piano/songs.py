# Lead sheets (melody "note:beats", chords one bar per |, beats split evenly). All public domain.
SONGS = {
 'jingle': dict(name='Jingle Bells', bpm=184, bar=4, up=0, xmas=1, verses=2, mel=
  'G4:1 E5:1 D5:1 C5:1 G4:3 G4:.5 G4:.5 G4:1 E5:1 D5:1 C5:1 A4:4 A4:1 F5:1 E5:1 D5:1 B4:4 G5:1 G5:1 F5:1 D5:1 E5:4 '
  'G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:3 A4:1 A4:1 F5:1 E5:1 D5:1 G5:1 G5:1 G5:1 G5:1 A5:1 G5:1 F5:1 D5:1 C5:4 '
  'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 '
  'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4',
  ch='C|C|C|F|F Dm|G7|G7|C|C|C|C|F|Dm|G7|G7|C|C|C|C|C C7|F|C|D7|G7|C|C|C|C C7|F|C|G7|C'),
 'deck': dict(name='Deck the Halls', bpm=152, bar=4, up=0, xmas=1, verses=2, mel=
  'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 '
  'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 '
  'D5:1.5 E5:.5 F5:1 D5:1 E5:1.5 F5:.5 G5:1 D5:1 E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2 '
  'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5:1 D5:1 C5:2',
  ch='C|C|G7 C|C G7 C C|C|C|G7 C|C G7 C C|G7|C C C G|C G D7 D7|G D7 G G|C|C|F C|C G7 C C'),
 'wewish': dict(name='We Wish You a Merry Christmas', bpm=176, bar=3, up=12, pick=1, xmas=1, verses=2, mel=
  'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 '
  'D4:1 G4:1 G4:1 G4:1 F#4:2 F#4:1 G4:1 F#4:1 E4:1 D4:2 A4:1 B4:1 A4:1 G4:1 D5:1 D4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2',
  ch='G|C|A7|D|B7|Em|Am Am D7|G|G|D|Em Em A7|D|G D7 G|D|Am Am D7|G'),
 'joy': dict(name='Joy to the World', bpm=132, bar=4, up=0, xmas=1, verses=2, mel=
  'C5:2 B4:1.5 A4:.5 G4:3 F4:1 E4:2 D4:2 C4:3 G4:1 A4:3 A4:1 B4:3 B4:1 C5:3 C5:1 '
  'C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1 C5:1 C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1 E4:1 E4:1 E4:1 E4:1 E4:.5 F4:.5 G4:3 '
  'F4:.5 E4:.5 D4:1 D4:1 D4:1 D4:.5 E4:.5 F4:3 E4:.5 D4:.5 C4:1 C5:2 A4:1 G4:1.5 F4:.5 E4:1 F4:1 E4:2 D4:2 C4:4',
  ch='C C G7 G7|C C C F|C C G7 G7|C|F|G7|C|C|C|C|C|C|C|G7|G7|C C C F|C C C Dm|C C G7 G7|C'),
 'yankee': dict(name='Yankee Doodle', bpm=168, bar=4, up=12, verses=2, mel=
  'C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 D4:1 G3:1 C4:1 C4:1 D4:1 E4:1 C4:2 B3:2 '
  'C4:1 C4:1 D4:1 E4:1 F4:1 E4:1 D4:1 C4:1 B3:1 G3:1 A3:1 B3:1 C4:2 C4:2 '
  'A3:1.5 B3:.5 A3:1 G3:1 A3:1 B3:1 C4:2 G3:1.5 A3:.5 G3:1 F3:1 E3:2 G3:2 '
  'A3:1.5 B3:.5 A3:1 G3:1 A3:1 B3:1 C4:1 A3:1 G3:1 C4:1 B3:1 D4:1 C4:2 C4:2',
  ch='C C G7 C|C C G7 G7|C C G7 C|C G7|C C G7 C|F F Dm Dm|G7|C|F|F F C C|C C C F|C|F|F F C F|C C G7 G7|C'),
 'susanna': dict(name='Oh! Susanna', bpm=160, bar=4, up=12, pick=1, verses=2, mel=
  'C4:.5 D4:.5 E4:1 G4:1 G4:1.5 A4:.5 G4:1 E4:1 C4:1.5 D4:.5 E4:1 E4:1 D4:1 C4:1 D4:3 '
  'C4:.5 D4:.5 E4:1 G4:1 G4:1.5 A4:.5 G4:1 E4:1 C4:1.5 D4:.5 E4:1 E4:1 D4:1 D4:1 C4:4 '
  'F4:2 F4:2 A4:1 A4:2 A4:1 G4:1 G4:1 E4:1 C4:1 D4:3 '
  'C4:.5 D4:.5 E4:1 G4:1 G4:1.5 A4:.5 G4:1 E4:1 C4:1.5 D4:.5 E4:1 E4:1 D4:1 D4:1 C4:3',
  ch='C|C|C D7|G7|C|C|C G7|C|F|F|C|G7|C|C|C G7|C'),
 'king': dict(name='In the Hall of the Mountain King', bpm=138, bar=4, up=0, spooky=1, verses=2, accel=1.55, mel=
  'A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:1 D#4:.5 B3:.5 D#4:1 D4:.5 Bb3:.5 D4:1 '
  'A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:.5 A4:.5 G4:.5 E4:.5 C4:.5 E4:.5 G4:2 '
  'E4:.5 F#4:.5 G#4:.5 A4:.5 B4:.5 G#4:.5 B4:1 C5:.5 G#4:.5 C5:1 B4:.5 G#4:.5 B4:1 '
  'E4:.5 F#4:.5 G#4:.5 A4:.5 B4:.5 G#4:.5 B4:.5 E5:.5 D5:.5 B4:.5 G#4:.5 B4:.5 D5:2 '
  'A4:.5 B4:.5 C5:.5 D5:.5 E5:.5 C5:.5 E5:1 D#5:.5 B4:.5 D#5:1 D5:.5 Bb4:.5 D5:1 '
  'A4:.5 B4:.5 C5:.5 D5:.5 E5:.5 C5:.5 E5:.5 A5:.5 G5:.5 E5:.5 C5:.5 E5:.5 A5:2',
  ch='Am|B7 B7 Bb Bb|Am|C|E|C C E E|E|E7|Am|B7 B7 Bb Bb|Am|C C Am Am'),
}
# engraved scores from the Mutopia Project (all CC0): file, tempo factor, how many times through
SCORES = {
 'silent': dict(name='Silent Night', mid='stille_nacht', k=1.0, verses=2),
 'noel': dict(name='The First Noel', mid='first_noel', k=1.06, verses=2),
 'faithful': dict(name='O Come, All Ye Faithful', mid='adeste_fideles', k=.56, verses=2),
 'midnight': dict(name='It Came Upon the Midnight Clear', mid='carol', k=1.05, verses=2),
 'wenceslas': dict(name='Good King Wenceslas', mid='GoodKingWenceslas', k=1.0, verses=2),
 'child': dict(name='What Child Is This?', mid='greensleeves', k=1.0, verses=2),
 'soldiers': dict(name='March of the Wooden Soldiers', mid='05MarchOfTheWoodenSoldiers', k=1.0, verses=1, piano=1),
}
