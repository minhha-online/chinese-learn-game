# Stage 9, The Festival of Returning Lanterns: plan and notes

Stage 9 brings back everything of HSK 1 in small adventures, one session at a time. The story, the goal and the ending are the same for everybody.
What changes with the player is only the support.

## Session 01: The Empty Seat (a prototype)

The old villager who spoke the first line of the game, 我想喝水, lays a picnic. One seat is empty and nobody says who it is for. It is the player's:
through the whole game the player listened to what others wanted, and now somebody asks the player.

New words: 喜欢, 牛奶, 苹果, 水果. Used again: 茶, 水, 喝, 吃, 想, 不, 包子, 你, 我, 什么, 请. 牛 alone is no HSK 1 word: it is shown for the joke and never asked.

| Beat | What the player does | Skill |
|---|---|---|
| The cart | Hears the names of four things | none, only met |
| The villager's cup | Hears what they like, brings it | listen |
| The closed hampers | Reads 我想吃水果。 and finds the fruit behind words: 苹果, 水, 包子 (and 茶) | read, a first guess |
| Pigsy's milk | His note says 牛□, so he brings a cow. Writes 奶 back | write |
| The little girl | She likes other things: the same words, another answer | listen |
| The empty seat | 你喜欢喝什么？ Every answer is right | none |

### Support, skill by skill (`src/game/skill.ts`)
- The save keeps the newest first tries of listening, reading and writing apart. Reading well never hides that listening is hard.
- Under 4 tries nothing is known, and the player gets the usual version. At most 60% right: more support. At least 80% over 8 tries: less. **These numbers are guesses** in `data/config.json`, to be tuned by play.
- One slip only makes the next request easier, in the same visit.
- Never counted against the player: being slow, listening again, playing without sound. Asking again earns nothing for that word, but is no miss either. A first guess never counts.

| | Listening | Reading | Writing |
|---|---|---|---|
| More support | Short sentences, and the game says that one may ask again | Pinyin under the note | Traces 奶, then its right half from memory |
| Usual | Short, then with a contrast after a clean answer | Pinyin under the note | The same |
| Less support | A contrast; strong in all three: two wishes and one refusal | No pinyin, a fourth hamper | All of 奶 from memory; strong in all three: traced once, and 牛奶 from memory on a later visit |

### The words come back
- The four words are due the next day, however the picnic went.
- The Morning Gate keeps up to 4 of its 10 places (`gate_new`) for the newest words that are due and were never asked on a later day. In a simulated save with 133 older words they came back only after weeks.
- At the gate they are not asked in writing: nobody taught how to write all of them yet. 苹果 and 水果 never stand against each other, as an apple is a fruit.

### How to open it
By its address only; nothing in the village leads there, and the player's own save is never written to.
`#picnic` uses the player's own words. `#picnic-beginner`, `#picnic-reader`, `#picnic-nopen` and `#picnic-strong` use made-up players (`data/stages/picnic_players.json`).
`npm run build:trial` makes a small page with the picnic only (4.6 MB; the whole game in one file is 18.7 MB, over the 16 MB that a shared page may have).

### Choices made while building
- The camera goes close to whoever tastes something: from afar the milk moustache could not be seen.
- The three answers at the end stand on their boards as 喝水, 喝茶, 喝牛奶; the whole sentence is said and shown once chosen. Whole sentences were too small to read on a phone.

### Found while testing
- The last line always offered water, whatever the player had chosen.
- After one slip the order with two wishes got a second round, as the support was worked out anew in the middle of the scene. It is now fixed when the scene begins.

### Not checked
- On a real phone, only at phone size on a computer.
- The recorded voice by a native speaker, and the Vietnamese by the user.
- With a person: whether the end moves anybody, how long it takes, and whether the four versions feel different. The sample players only show that the rules work.
- Whether the words are remembered the next day.

Playtest result and the user's words: to come. Session 02 waits for them.
