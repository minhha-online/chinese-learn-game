# Stage 32 · The crossing that never ends

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-31-plan.md) · [Next](stage-33-plan.md)

**Set** · Signal box and zebra crossing<br>
**Keep in view** · Cyclist and driver<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

Every street in the picture has people on it. The crossing they lead to has no footprints on the far side.

A bicycle reaches the last white stripe and snaps back to the first. At each reset someone offscreen says, “Hold still.” The driver has been waving for three days.

> **先看红绿灯，然后过马路。**<br>
> Nhìn đèn giao thông trước rồi mới qua đường.<br>
> Check the traffic lights before crossing.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 32A · Count the vehicles

Listen for how many cars are at the junction and read where to wait. Count vehicles with 辆. A wrong count rolls an extra paper car out of a newspaper. Reset before anyone crosses.

### Group 1 · 街　马路　路口　路边

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0204 | 街 · jiē | 这条街很长。 | 这条＿很长。 |
| hsk3_0263 | 马路 · mǎlù | 我们要过马路。 | 我们要过＿。 |
| hsk3_0261 | 路口 · lùkǒu | 下个路口见。 | 下个＿见。 |
| hsk3_0260 | 路边 · lùbiān | 请在路边等。 | 请在＿等。 |

### Group 2 · 红绿灯　辆　汽车

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0169 | 红绿灯 · hóng-lǜdēng | 看红绿灯。 | 看＿。 |
| hsk3_0247 | 辆 · liàng | 那辆车是我的。 | 那＿车是我的。 |
| hsk3_0300 | 汽车 · qìchē | 汽车来了。 | ＿来了。 |

**Checkpoint** · `l3s32a_end` · Correct queue.

## 32B · A passenger's bell

Give the cyclist and driver their own safety instructions. Ring the bell when the requested vehicle passes the marker. A wrong selection turns the crossing into piano keys under Pigsy's feet.

### Group 1 · 司机　自行车　骑　安全

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0346 | 司机 · sījī | 他是司机。 | 他是＿。 |
| hsk3_0489 | 自行车 · zìxíngchē | 这是我的自行车。 | 这是我的＿。 |
| hsk3_0295 | 骑 · qí | 我骑车上学。 | 我＿车上学。 |
| hsk3_0004 | 安全 · ānquán | 这里很安全。 | 这里很＿。 |

### Group 2 · 小心　注意　经过

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0388 | 小心 · xiǎoxīn | 小心车！ | ＿车！ |
| hsk3_0485 | 注意 · zhùyì | 请注意！ | 请＿！ |
| hsk3_0215 | 经过 · jīngguò | 我经过学校。 | 我＿学校。 |

**Checkpoint** · `l3s32b_end` · Safe lanes marked.

## 32C · One stripe farther

Lay a measured strip after the last stripe. Follow 先 and 然后 to meet the driver before leaving the road. The shutter clicks on cue, but the cyclist has already ridden beyond the picture.

### Group 1 · 米　段　先

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0267 | 米 · mǐ | 还有二十米。 | 还有二十＿。 |
| hsk3_0105 | 段 · duàn | 这段路很长。 | 这＿路很长。 |
| hsk3_0380 | 先 · xiān | 你先走。 | 你＿走。 |

### Group 2 · 然后　遇到　离开

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0311 | 然后 · ránhòu | 然后向左走。 | ＿向左走。 |
| hsk3_0451 | 遇到 · yùdào | 我遇到他了。 | 我＿他了。 |
| hsk3_0253 | 离开 · líkāi | 她离开了。 | 她＿了。 |

**Checkpoint** · `l3s32c_end` · Cyclist across.

## Closing scene

The driver hands over a hotel key. Its tag shows a small picture of the cyclist still waiting at the lights.

## Handoff and tests

- Claim only Stage 32 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-32`, module `src/stages/land3stage32.ts`, test `tests/integration/land3stage32.spec.ts`. Reserve `l3s32` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s31c_end → `l3s32a_intro`. The incoming owner wires this only after Stage 31 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s32c_end` → l3s33a_intro. Leave the outgoing link for the Stage 33 owner. Preserve Rest and resume.
- **Specific test** · Reverse the spoken order. Never reward crossing against the signal, including on a retry.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## As built (2026-12-30)

- Steps in `src/stages/land3stage32.ts`, the scene and its props in `src/world/crossing.ts`, the lines in `data/stages/crossing_lines.json`, the tests in `tests/integration/land3stage32.spec.ts`. Local IDs start with `l3s32`, props with `zc`.
- Every chapter: teach, read (T6), hear (T10), write (T8), teach, spot the wrong sign (T5), its own task (T10), build a sentence (T6), write from memory (T12), catch Pigsy out (T9). Every word is read, heard and written at least once.
- **32A, count:** four crossroads with one to four cars. They change places between rounds, and after a wrong count a paper car rolls out of the newspaper.
- **32B, bell:** nothing is timed. A vehicle stands at the mark, and the player rings, or lets it pass, by what was called.
- **32C, order:** 先… 然后…, the same places in the opposite order between rounds. A slip, also a late one, begins the round again, so crossing before looking is never right. Then the strip: exactly 20 metres out of rolls of 5 and 10, the lights, and only then across. Walking too early turns the lights red again.
- 还有二十米 is measured from the last stripe. The strip is laid in whole rolls, so 5 + 10 + 5 and 10 + 10 are both right.
- The voice tool read 很长 as zhǎng, to grow; it now says cháng, and the 过 of 过马路 keeps its tone.
- **To connect:** let `l3s31c_end` lead on to `l3s32a_intro`, and add the way to `tests/integration/story.spec.ts`. The outgoing link from `l3s32c_end` is Stage 33's.
- The reading and listening steps have small local copies of helpers that Stages 27 and 29 export on their branches (`one`, `told`, `readTo`, `hearFour`). Once those are on `main`, import them from there.
- **Not checked by a person:** the voice, the Vietnamese and 20 Hán Việt readings, a real phone.
