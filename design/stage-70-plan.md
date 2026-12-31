# Stage 70 · The witness in the mirror

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-69-plan.md) · [Next](stage-71-plan.md)

**Keep in view** · Clothier and Xiaoman<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

A clean sheet names the uniform shop that supplied the carrier's fish-shaped boots.

Every uniform in the mirror has the fish on the wrong side. Xiaoman asks the player to look at the reflected coat more carefully.

> **请把外套挂起来。**<br>
> Hãy treo áo khoác lên.<br>
> Please hang up the coat.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 70A · Dress the stand

Hear what should be worn on the face, head and feet. Move the glasses to the correct stand. A mix-up puts the spectacles on a hat.

### Group 1 · 戴　眼镜　帽子　毛衣

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0119 | 戴 · dài | 外面风大，出门记得戴帽子。 | 外面风大，出门记得＿帽子。 |
| hsk4_0848 | 眼镜 · yǎnjìng | 你看见我的眼镜放在哪里了吗？ | 你看见我的＿放在哪里了吗？ |
| hsk4_0497 | 帽子 · màozi | 外面太阳很大，出门戴上帽子吧。 | 外面太阳很大，出门戴上＿吧。 |
| hsk4_0496 | 毛衣 · máoyī | 天气冷了，记得多穿一件毛衣。 | 天气冷了，记得多穿一件＿。 |

### Group 2 · 外套　袜子　皮鞋

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0757 | 外套 · wàitào | 外面很冷，记得穿外套。 | 外面很冷，记得穿＿。 |
| hsk4_0766 | 袜子 · wàzi | 我买了一双白色的袜子。 | 我买了一双白色的＿。 |
| hsk4_0555 | 皮鞋 · píxié | 他穿了一双黑色的皮鞋。 | 他穿了一双黑色的＿。 |

**Checkpoint** · `rv_s70a_end` · Uniform matched.

## 70B · A fine thread

Read the thick and thin fabric orders and compare weight separately. Remove a coat from a mirror hook to expose the real badge underneath.

### Group 1 · 脱　厚　粗　细

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0754 | 脱 · tuō | 进屋前请先脱鞋。 | 进屋前请先＿鞋。 |
| hsk4_0295 | 厚 · hòu | 冬天冷了，出门要穿厚衣服。 | 冬天冷了，出门要穿＿衣服。 |
| hsk4_0105 | 粗 · cū | 这条线太粗了，请换一条细一点儿的。 | 这条线太＿了，请换一条细一点儿的。 |
| hsk4_0784 | 细 · xì | 妈妈把土豆切得很细。 | 妈妈把土豆切得很＿。 |

### Group 2 · 轻　镜子　样子

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0579 | 轻 · qīng | 这个箱子很轻，我拿得动。 | 这个箱子很＿，我拿得动。 |
| hsk4_0393 | 镜子 · jìngzi | 出门前他照了一下镜子。 | 出门前他照了一下＿。 |
| hsk4_0847 | 样子 · yàngzi | 看你开心的样子，是不是有什么好消息？ | 看你开心的＿，是不是有什么好消息？ |

**Checkpoint** · `rv_s70b_end` · Badge visible.

## 70C · A name sewn inside

Follow the customer's introduction to the barber's chair, hang the coat and wipe the mirror. Use names and requests rather than judging attractiveness.

### Group 1 · 帅　姑娘　小伙子

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0687 | 帅 · shuài | 他今天穿了西装，看起来真帅。 | 他今天穿了西装，看起来真＿。 |
| hsk4_0276 | 姑娘 · gūniang | 那个爱笑的姑娘是我的新邻居。 | 那个爱笑的＿是我的新邻居。 |
| hsk4_0807 | 小伙子 · xiǎohuǒzi | 那个小伙子非常热情，也很爱帮助别人。 | 那个＿非常热情，也很爱帮助别人。 |

### Group 2 · 理发　挂　擦

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0466 | 理发 · lǐfà | 我的头发太长了，周末要去理发。 | 我的头发太长了，周末要去＿。 |
| hsk4_0262 | 挂 · guà | 请把外套挂在门后的衣架上。 | 请把外套＿在门后的衣架上。 |
| hsk4_0059 | 擦 · cā | 他把桌子擦得很干净。 | 他把桌子＿得很干净。 |

**Checkpoint** · `rv_s70c_end` · Name recovered.

## Closing scene

The badge belonged to Xiaoman's grandmother. Its reverse shows three generations of carriers.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-70`. Run `node tools/handover/handover.mjs claim 70 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage70.ts`, focused test `tests/integration/land4stage70.spec.ts`. Put `design/stage-70-plan.md` in the first three lines of the module. Use `rv_s70_` for local dialogue and `rv_s70a_`, `rv_s70b_`, `rv_s70c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s69c_end` → `rv_s70a_intro`. Verify the live exit of Stage 69. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s70c_end` → rv_s71a_intro. Let the Stage 71 owner wire the next link. Keep Rest available.
- **Specific test** · Mirror the scene and keep left and right anchored to the wearer.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.
