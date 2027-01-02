# Checks that need real devices and people

[Roadmap](../mobile-app-and-offline.md). Kept by the mobile thread. A row passes only with the device, its system and browser, and what was seen.

## Reported

| Date | Who | What was done | What was seen | Not said |
|---|---|---|---|---|
| 2027-01-02 | Trang | The published game, coming back to it | It remembered where Trang was last time | Which devices; whether a second one was signed in |
| 2027-01-02 | Trang | The published game with the internet turned off | Play goes on, words have no sound, and reloading the page fails | Which device; whether what was played offline was still there after reconnecting |
| 2027-01-02 | Trang | Private tab, not signed in: played, then reloaded | The game started again from the beginning | Which device and browser; whether it was the same tab |

The offline result is expected: no offline pack is on in the published game. **It is a partial result, not a pass** of M02.

**The lost place was not reproduced** (2027-01-02). In Chromium, a guest who played with the network off, reconnected and reloaded the same private window came back to the same step, on the plain build and on the sign-in build. A private tab that is closed, or a new one, starts from nothing, and the game gets no warning from the browser about that. Safari's private tabs were not tried.

## Still to do

| Task | Check |
|---|---|
| M02 | Sign in on two devices, one an iPhone; play, go offline and back online; the same progress on both |
| M02 | The account pilot: 5 to 10 players for two weeks ([guide](../accounts-pilot.md)) |
| M03 | Add to Home Screen on an iPhone and install on Android; reopen from the icon |
| M03 | Sign in with Google from the installed home-screen app, above all on an iPhone (not possible on a preview, which is for guests) |
| M06 | Standard against Lite on the same phone: walking, writing, market, audio start, heat, battery |
| M07 | App switching, screen lock, a call, and the app closed in the middle of a stroke |
| M08 | Safe areas, the keyboard at sign-in, finger writing at the screen edge, Vietnamese marks and pinyin tones, Safari |
| M09 | Update the offline copy and roll it back, on an iPhone and an Android phone; also signed in |

The person asked not to test by hand (2027-01-02), so these rows have no tester yet. Simulator and emulator checks, kept by the phone-testing work in `docs/mobile/phone-checks.md`, are **simulated** and do not close a row.
