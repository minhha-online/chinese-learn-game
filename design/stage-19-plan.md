# Stage 19 · The stop that ran away

[Land 2 and assessment rules](land-2-plan.md) · [Word register](land-2-words.csv) · [Next stop](stage-20-plan.md)

**The well** · Follow a route and ask someone to wait. Introduce 20 entries across three chapters.

The old villager holds out the ticket. A bus rolls in. The moment he steps towards the sign, the sign scuttles three paces down the road. Pigsy follows it all the way round the well. The bus opens its doors for precisely nobody. On its dashboard a counter is one click short of ten thousand.

## 19A · One ticket, three noises

Let the player ride a lift down to the metro and back up to the bus. Replay the announcement with both vehicles out of sight. Choose the matching sign, then answer 你从哪儿来？ with the well as the departure stamp. The old man calls 请等一下！ Hold the doors for him. The paper unrolls a finger's width.

> **我在车站等你。**<br>
> Mình đợi bạn ở bến xe.<br>
> I'll wait for you at the bus stop.

**Second pass.** Take the ticket to the spoken meeting place. The metro rumbles below the player if they descend too early. Keep the departure stamp when they return.

### Group 1 · 车站　公交车　地铁　站

| Target | Practice line | Write from memory |
|---|---|---|
| 车站 · chēzhàn | 车站在哪儿？ | ＿在哪儿？ |
| 公交车 · gōngjiāochē | 我坐公交车去学校。 | 我坐＿去学校。 |
| 地铁 · dìtiě | 我们坐地铁去。 | 我们坐＿去。 |
| 站 · zhàn | 请站在这儿。 | 请＿在这儿。 |

### Group 2 · 票　等　从

| Target | Practice line | Write from memory |
|---|---|---|
| 票 · piào | 这是我的票。 | 这是我的＿。 |
| 等 · děng | 请等一下。 | 请＿一下。 |
| 从 · cóng | 你从哪儿来？ | 你＿哪儿来？ |

**Save after this scene** · A punched ticket and a held door.

## 19B · A race against a sign

Read two routes laid across the square. Send Pigsy on foot along the short one while Wukong follows the taxi. The sign keeps pace with whoever is chasing it. Rebuild 路 on the ground from memory to see both trails.

> **跟我走。**<br>
> Đi theo mình.<br>
> Follow me.

**Second pass.** Swap the two routes after the first trip. Ask Pigsy to find the stop labelled 很近 even when its path looks longer on screen. Let him compare the sign with the actual walk.

### Group 1 · 路　路上　走　走路

| Target | Practice line | Write from memory |
|---|---|---|
| 路 · lù | 这是什么路？ | 这是什么＿？ |
| 路上 · lùshang | 我在路上。 | 我在＿。 |
| 走 · zǒu | 我们走吧。 | 我们＿吧。 |
| 走路 · zǒulù | 我走路去学校。 | 我＿去学校。 |

### Group 2 · 打车　跟　近

| Target | Practice line | Write from memory |
|---|---|---|
| 打车 · dǎchē | 我们打车去吧。 | 我们＿去吧。 |
| 跟 · gēn | 你跟我走。 | 你＿我走。 |
| 近 · jìn | 车站很近。 | 车站很＿。 |

**Save after this scene** · Two chalk trails meet.

## 19C · Give the order to the right listener

Hear which landmark is far from the stop. Turn the sign towards it, then address 别动 to the sign. Address Pigsy instead and he freezes, one foot in the air, while the sign keeps going. Tell the villager where to board.

> **别动！**<br>
> Đừng cử động!<br>
> Don't move!

**Second pass.** Freeze the sign while the old man is still walking. If both stop, offer his voice alone and let the player release him without repeating the journey.

### Group 1 · 离　远　往

| Target | Practice line | Write from memory |
|---|---|---|
| 离 · lí | 学校离这儿很近。 | 学校＿这儿很近。 |
| 远 · yuǎn | 车站很远。 | 车站很＿。 |
| 往 · wǎng | 往那边走。 | ＿那边走。 |

### Group 2 · 别　动　告诉

| Target | Practice line | Write from memory |
|---|---|---|
| 别 · bié | 别走！ | ＿走！ |
| 动 · dòng | 你别动。 | 你别＿。 |
| 告诉 · gàosu | 请告诉我。 | 请＿我。 |

**Save after this scene** · First passenger, first unfolded stop.

## Closing scene

The villager gets on. He puts his hand over the little print on the glass. From the other side of a painted door a child answers, “I'm here.”

## Acceptance checks

- Recall 等 when a second passenger calls. The villager must stay seated after a reload and the painted door must still answer.
- Check all 20 IDs in the [register](land-2-words.csv) against this stage. Offer each learner a reading turn, a listening turn and an unaided writing turn per entry. Keep incomplete turns available after departure.
- Restore each chapter checkpoint after a reload. Test both help languages, a guided retry and a clean run. Continue must reach Stage 20 on the same save. Test Rest and resume separately.

## Choices made while building

- Land 2 loads sequentially right after Land 1 (`src/content/land1.ts`) and is included in `data/stages/stages.json` (`"lands": [1, 2]`), keeping all Land 1 entries first in `book.byHanzi`.
- Step prefixes in use now: `ra`, `rb`, `rc`. Lines begin with `st_` in `data/stages/stop_lines.json`.
- The village well plaza and props (`bus`, `busopen`, `busseated`, `metro`, `lift`, `stopsign`, `stopstill`, `ticketwell`, `ticketpunched`, `taxi`, `shortroad`, `longroad`, `chalkroads`, `schoolnear`, `schoolfar`, `stopnear`, `stopfar`, `arrowleft`, `arrowright`, `wellprop`, `painteddoor`) live in `src/world/stop.ts` and are toggled as `scenery.now = 'stop'` with `scenery.unfold` (`0..3`) unrolling the paper ticket strip along the curb.
- Never against each other in `src/game/holds.ts`: `车站`/`站`, `公交车`/`车`, `打车`/`车`, `路`/`路上`, `走`/`走路`, `走`/`去`, `别`/`不要`, `告诉`/`说`.
- Characters with 10+ strokes (`站`, `铁`, `票`, `等`, `路`, `跟`, `离`) write their meaningful component part from `PARTS` in `src/play/cards.ts`.
- Every single one of the 20 HSK 2 entries receives a teaching turn, a reading turn (`T5`/`T6`), a listening turn (`T10`/`T9`), and a writing-from-memory turn (`T8`/`T12`), with no two consecutive scored steps sharing the same `kind`.
- At `rc_end`, reloading restores the seated villager inside `busseated` beside `painteddoor`, and re-voices `我在这儿。`.

## In the one story

- `hc_end` (end of Stage 17) temporarily leads on to `ra_intro` until Stage 18 is built and merged, so every player can reach Land 2 / Stage 19 by playing from the start on the normal save.
- **For Stage 18:** when Stage 18 is finished, point `hc_end` to Stage 18's start and Stage 18's ending to `ra_intro`, and update the first test in `tests/integration/stop.spec.ts`.
- Each chapter begins and ends with “Nghỉ, về làng”. `tests/integration/story.spec.ts` plays all three chapters (`ra`, `rb`, `rc`) on the normal save.
- After `rc_end` the story waits. Stage 20 begins where `rc_end` gets its `next`.

## Not checked

- All 79 Stage 19 voice clips (`hsk2_*` words & examples, `st_*` lines, normal and `_slow`) were generated with Kokoro 82M v1.1-zh (0 failures, 0 reading warnings) and measured by `tools/voice/check_voice.py` (1215/1215 clips; 0 `<- listen` tone flags among Stage 19 clips, 5 pre-existing overall). A native speaker has not listened to them yet.
- The 20 new Hán Việt readings and Vietnamese dialogue lines have not been read by a second person.
- Not tested on a real physical phone.
- `tests/integration/stop.spec.ts` checks `hc_end -> ra_intro -> rc_end`; `rc_end -> Stage 20` waits for Stage 20.
