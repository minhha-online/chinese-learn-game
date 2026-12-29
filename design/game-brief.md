# Game Brief: Journey to the West: The Stolen Words

## In your words
- "a game that can help user playing fun but can learn chinese very well"
- "Remember it has 9 levels and we need to have the most suitable for each. Or we can make a game like an adventure with many stages."
- "It should enhance all 4 skills: read, lis, writing, speaking"
- "Leave speaking out, i will test by my self"
- "If don't need words data now"
- Answers: "you pick, bright shadow-puppet look"
- After play: "No voice." "I have words data in assets. Have you follow that"

**Pitch:** Win back the world's stolen words by hearing, reading, writing and building Chinese on a glowing shadow-puppet stage. *(guessed)*

**Genre:** point-and-click adventure with a word game inside *(guessed)*

**Controls:** tap or click people and objects, draw strokes with a finger or mouse, and tap words into order *(provisional)*

**Question:** Does using Chinese to solve small story problems feel like play rather than a quiz? *(guessed)*

**Hooks:** Chinese is the only control: write 水 and the well fills. Wukong changes one part of a character and the world changes with it. *(guessed)*

## Look and references
- Look: bright shadow-puppet theatre with jointed, paper-cut figures in translucent colour and dark, lacy outlines. Every figure drawn, no emoji, no plain circles.
- Palette: glowing amber-to-rose screen, jade and vermilion heroes, indigo demons *(guessed)*
- Signature: the lamp behind the screen is your health, so the stage dims as you struggle *(guessed)*
- References: traditional Chinese shadow puppetry and the original novel *(guessed)*
- View: 2D · Camera: fixed, one drawn scene at a time *(provisional)*

## First minute
The curtain lifts on a dry village. A villager says 我想喝水 and Pigsy cups his big ears. You replay the line, tap what they need, and follow the sign for 水 instead of 火. You then draw 水 stroke by stroke, and water bursts into the well. *(guessed)*

## Challenge
Stages 1 and 2 are gentle: a wrong answer gets a joke and another try. In stage 3 the lamp burns down as you work. The boss hides pinyin and tests listening, reading, writing and sentences. Losing restarts only the boss. *(provisional)*

## Core loop
- Hear or read a problem, then answer it in Chinese
- The scene changes and you win back words
- Camp ghosts order food using your weakest words
- Go on to a harder stage
- *Leads:* the adventure leads scenes and story; the word game leads what counts as correct

## Goal & fail state
- Beat the Word-Eater and restore the village. You lose the boss fight if the lamp goes out. *(provisional)*

## Features
- [x] Three Village stages, each using listening, reading, writing and sentence building
- [x] Stroke-by-stroke writing with a guide that fades
- [x] Transformation stage: 青 becomes 清, 晴 and 请
- [x] Boss fight mixing every skill
- [x] Camp market that reviews your weakest words
- [x] Separate listening, reading and writing scores per word, saved in the browser
- [x] Vietnamese help with an English switch
- [x] A recorded Chinese voice, normal and slow, on every device

- [x] The village square in 3D, with the real HSK 1 words and seven stage doors (`design/land-1-plan.md`, Session 0)
- [x] The Morning Gate: words of the days before, asked once on a later day
- [x] Words that got away hide in the village and come back in another kind of test
- [x] Stage 1, 72 Transformations: Wukong turns into characters to solve a mountain (Session 1)
- [x] Stage 2, Cloud Road: hear a tone, fly its shape, and the wish comes true (Session 2)
- [x] Stage 3, Pigsy's House: forge characters from their parts, and house and family come together (Session 3)
- [x] Stage 4, Night Market: sell buns, haggle, and tell Pigsy what to do in Chinese, for the ferry fare (Session 4)
- [ ] Land 1, Stages 5 to 7 and the boss (`design/land-1-plan.md`, Sessions 5 to 8)

The first eight lines are the 2D prototype's. The 3D game in `src/` has the writing, the help, the voice and the progress per word so far.

## Your systems
- adventure with many stages · in the slice *(guessed)*
- reading, listening, writing · in the slice *(guessed)*
- 9 levels · thin stand-in *(guessed)*

## Keep
-

## Avoid
- speaking
- needing the real word data now
- copying any film's or game's version of these characters *(guessed)*

## Out of scope
- Lands 2 to 9: grow it
- The real HSK word lists: add it as a feature
- Review scheduled across days: add it as a feature

## Build order
1. The slice, starting with writing 水 at the well *(guessed)*
2. Remaining stages, camp and boss *(guessed)*
3. Polish *(guessed)*

---
**Kill condition:** drop it if writing still feels like homework after two rounds of changes *(guessed)*

**Who it's for / what they feel:** Vietnamese-speaking beginners who want to feel clever in 5-minute sessions *(guessed)*

**Games you love / don't:** none named
