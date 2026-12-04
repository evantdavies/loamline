# Soundtrack prompts

One instrumental track per musical identity in the game. Tempo and key match the generated score
(`src/audio/MusicScore.ts`) so the two soundtracks feel like the same game and the in-key chimes
still fit. Suno follows tempo and key loosely; `prepare.mjs` measures the real values.

Rules for every track: instrumental, no vocals, no spoken word, no sound effects. A steady groove
from start to finish with no tempo changes, no long breakdown and no key change, so a section of
it loops cleanly. Original music: no artist, band or song names in a prompt.

Common tail for every style line:
`instrumental, no vocals, steady tempo throughout, consistent groove, loopable, clean mix, video game soundtrack`

| Theme | Trail(s) | Title | BPM | Key | Style |
| --- | --- | --- | --- | --- | --- |
| meadow | Honey Run, Skills Park | Loamline: Honey Run | 90 | D major | warm folktronica, fingerpicked acoustic guitar, soft mallets, brushed drums, upright bass, golden hour, gentle and hopeful |
| mesa | Red Mesa | Loamline: Red Mesa | 84 | E dorian | desert rock groove, twangy baritone guitar, slide guitar swells, dry tight drums, shaker, wide open sunset, confident and loose |
| forest | Mossback | Loamline: Mossback | 96 | A minor | earthy downtempo, hand percussion, marimba, deep sub bass, woody plucks, misty old forest, focused and mysterious |
| quarry | Slate Works | Loamline: Slate Works | 108 | C minor | industrial breakbeat, gritty bass guitar, metallic percussion, distorted synth stabs, abandoned quarry, heavy and driving |
| autumn | Tinderbox | Loamline: Tinderbox | 116 | F major | upbeat indie rock, bright jangly guitars, driving drums, melodic bass, handclaps, crisp autumn air, fast and joyful |
| night | Night Shift | Loamline: Night Shift | 100 | F sharp dorian | nocturnal synth funk, electric piano, slap bass, syncopated drum machine, neon lantern glow, cool and playful |
| alpine | First Light | Loamline: First Light | 120 | E lydian | soaring post-rock, shimmering delay guitars, big toms, sustained synth pads, sunrise over a ridge, wide and triumphant |
| coast | Headland | Loamline: Headland | 96 | G mixolydian | breezy surf rock, clean reverb guitar, light organ, tambourine, loping bass, sea cliffs and salt air, bright and carefree |
| winter | Whiteout | Loamline: Whiteout | 76 | B flat lydian | glassy ambient electronica, bells, celesta, soft sub bass, sparse brushed beat, falling snow, hushed and weightless |
| menu | main menu | Loamline: Trailhead | 72 | G major | calm acoustic ambient, slow fingerpicked guitar, warm pads, no drums, early morning trailhead, peaceful and inviting |
| garage | garage | Loamline: Workshop | 88 | F dorian | laid-back lo-fi hip hop, dusty drums, mellow electric piano, round bass, workshop tinkering, relaxed and head-nodding |

Style line to pass as tags, per track: the Style cell, then `<BPM> bpm`, `key of <Key>`, then the
common tail.

Each generation makes two clips and spends credits. Generate each theme once, keep both clips,
and do not regenerate a theme that already has clips in the library.
