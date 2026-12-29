# Research 8 · From familiar clips to everyday Mandarin

[Try the offline listening exercise](listening.html) before reading the examples below. It uses 12 sentences from Cloud Road and Night Market. Choose Vietnamese or English. Hear the game recording before seeing any answer choices. Replays are optional. Chinese, pinyin and a translation appear after each response. No microphone or account is needed.

**The most useful question is what a correct answer proves.** Someone can hand over cold water because they understood an entire request, because they caught the final noun phrase or because they remember the customer's voice clip. Those successes call for different interpretations.

## Listen to the same words in a different order

| Request | What to serve | What was refused |
|---|---|---|
| 我不要热水，我要冷水。 | Cold water · nước lạnh | Hot water · nước nóng |
| 我要冷水，不要热水。 | Cold water · nước lạnh | Hot water · nước nóng |
| 我不要冷水，我要热水。 | Hot water · nước nóng | Cold water · nước lạnh |

Only the first line is in the exercise. The other two are written examples for comparison. A learner following the last item gets the first and third requests right, then serves the wrong drink on the second. A listener following 要 and 不要 can handle all three.

In continuous speech, listen for the groups **我不要热水 / 我要冷水**. In the first group, 不 usually sounds like *bú* before the falling tone of 要. The slash marks a boundary in meaning. A speaker may continue without a clear silence. Vietnamese listeners can think of the contrast as *tôi không muốn nước nóng / tôi muốn nước lạnh*.

## What makes everyday speech harder?

### Speed changes the sounds themselves

In a [controlled study of Taiwan Mandarin](https://doi.org/10.1177/0023830914543286), Cheng and Xu found that time pressure could compress tonal movements in two-syllable sequences. The study involved six male speakers and tightly controlled materials. It illustrates one way natural fast speech can differ from a recording played faster. It offers no universal target speed for this game.

[Tang and colleagues](https://doi.org/10.1017/S0305000918000296) describe Mandarin neutral-tone syllables as short, with pitch affected by preceding tones. In 包子 *bāozi*, the second syllable is light. Expecting every syllable to sound like a carefully pronounced dictionary entry can make a familiar word hard to recognize.

When a sentence seems too fast, identify the smallest part that is missing. Did the learner hear both foods but miss 不? Did they recognize 买 and 卖 in isolation but miss the verb before 鸡蛋? A slow replay can help locate that part. Returning to the original recording helps check whether the learner can hear it in context.

### A new voice and a new sentence test different skills

[Dong and colleagues](https://doi.org/10.7717/peerj.7191) studied 60 English speakers learning Mandarin tones over eight sessions. All groups improved and showed transfer to new voices and items. Training with more speakers showed no clear advantage on the generalization tests. The study concerned tone learning. It cannot establish how many speakers a Vietnamese beginner needs for conversation.

| What changes | What a successful response suggests |
|---|---|
| Same sentence and same voice, without the familiar scene | The learner can respond without the scene's cues. Memory for the clip can still help. |
| Same sentence, unfamiliar speaker | Recognition survives a change of voice. |
| Familiar speaker, changed request using known words | The learner can follow a new combination. |
| Two speakers, one correcting an order | The learner can track whose request matters and update it. |

The included activity addresses the first row. The others describe evidence we do not yet have. A real exchange also gives people a chance to ask for clarification.

### Captions are useful for finding what was missed

[Sheppard and Butler](https://eric.ed.gov/?id=EJ1164373) used paused transcription to examine the details learners misheard. A paper-and-pencil version can be as short as writing the number or item you thought you heard in Vietnamese. [Lai and Wang](https://eric.ed.gov/?id=EJ1322911) found that beginners learning English benefited more from full captions than keyword captions on their comprehension tasks. Their findings concern English videos, so the application to Mandarin is tentative.

A practical listening routine is to make a first guess from audio, check the whole sentence, then listen again with the text hidden. If the learner understands only after seeing pinyin, that identifies a useful sound-to-word connection to revisit. An immediate repeat measures short-term recognition. A fresh phrase on another day is stronger evidence.

## What the current game offers

I inspected the [same fixed snapshot](https://github.com/minhha-online/chinese-learn-game/tree/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3) as the earlier reports. These observations concern existing assets and code.

- [Cloud Road](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/stages/cloud.ts) uses 我喝水 and 你喝水 to distinguish the speaker from the listener. Both sentences contain the same action and object. Recognizing 水 alone cannot answer who drinks.
- The same stage contrasts 四 and 十 in bun orders. The initial consonant and tone both differ. Correct counting demonstrates recognition of the number in that context. It cannot isolate tone perception.
- Its three two-part orders with 不要 in the [line file](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/data/stages/cloud_lines.json) put the wanted item last. The practice activity also asks about the refused item. Word position still gives a clue, so success does not prove that the learner understood negation.
- [Night Market](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/stages/market.ts) pairs 买 *mǎi* and 卖 *mài* with both buns and eggs. These four sentences are particularly useful. Keeping the food the same while changing the verb tests a distinction with a practical consequence.

### Audio and scoring details

The exercise embeds 24 existing [speech files](https://github.com/minhha-online/chinese-learn-game/tree/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/assets/audio/voice), 12 normal and 12 slow, with text from the Cloud Road and [Night Market](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/data/stages/market_lines.json) files. The [voice script](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/tools/voice/make_voice.py) specifies Kokoro speaker zf_008 at a model speed setting of 0.85. The slower version uses a tempo factor of 0.7 on the same take. The model setting cannot be translated directly into a percentage of natural conversation speed.

The normal clips decoded to approximately 1.06–3.10 seconds each. The median slow-to-normal duration ratio was 1.40. I verified decoding and browser playback for both versions, language switching, scoring and restarting. This was a technical check. Native-speaker pronunciation and naturalness have not been independently assessed.

A correct choice after one play is counted separately from a correct choice after additional plays. Replays after an answer leave the score unchanged. Each item has between two and four choices, and the prompt gives context, so guessing is possible. The activity stores no results after closing. It is a practice aid for familiar material, with no validated proficiency cutoff.
