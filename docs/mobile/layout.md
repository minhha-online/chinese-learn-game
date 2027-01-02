# M08 · Phone controls and layout

Claude (mobile thread), 2027-01-02. [Roadmap](../mobile-app-and-offline.md#m08). **Emulated phones in Chromium only.**

## Fixed

**The writing square ran off the bottom while the browser’s bar showed** (2027-01-02, found by the simulated iPhone Safari and Android Chrome checks). On a phone held sideways it was sized from `100vh`, which is more than is seen then; it now uses `100dvh` where the browser knows it. Chromium on a computer has no such bar, so the confirmation comes from the next simulated run.

**A small phone on its side could not be written on.** At 568 × 320 the writing sheet was 105 px wide. The side-by-side layout started only at 641 px of width. Below that, on its side, the sheet now stands beside the panel ([Vietnamese](../../production/qa/evidence/mobile-m08/writing-568x320-vi.jpg), [English](../../production/qa/evidence/mobile-m08/writing-568x320-en.jpg)).

## Checked

`tests/integration/mobile_layout.spec.ts`, at 320 × 568, 568 × 320, 390 × 844 and 844 × 390: the tutorial's listening test is answered, a character is written with touch, the phone is turned after the first stroke, and the character is finished. The sheet is at least 180 px wide and no button of the panel is cut off or covered. With sound off, the listening test shows the pinyin, so it can still be done.

## Still open

- 740 × 360: the card of words won covers the top buttons (book, language, sound) until Continue is pressed.
- On a phone held sideways, two direction arrows can lie partly on each other.
- Only the tutorial was looked at. Later lands' tile, order and card sheets were not checked on its side.
- A real phone: safe areas, the keyboard at sign-in, finger writing at the edge of the screen, Vietnamese marks and pinyin tones at both graphics settings, Safari.
