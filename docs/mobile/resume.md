# M07 · Resume after interruptions

Claude (mobile thread), 2027-01-02. [Roadmap](../mobile-app-and-offline.md#m07). **Simulated only**: Chromium on a computer, with the leaving imitated. No real phone, call or low memory.

`tests/integration/upgrade_resume.spec.ts`:

| Case | Result |
|---|---|
| The game is left (another app, lock button) | What is being said stops and the sound is held; both come back with the game. **Added by M07** |
| A key or finger was down when it was left | Nothing goes on walking afterwards. **Added by M07** |
| The system takes the finger away mid-stroke | No miss, no life lost, the stroke is written again |
| The game is closed mid-stroke | The save is unchanged. It opens at the last saved step, which in the opening is the one just before the writing |
| The game is closed after an accepted answer, twice | Words and place are as saved: nothing twice, nothing lost |

Also added: after a call, an iPhone leaves sound “interrupted”, not “suspended”; the next tap now wakes it in both cases.

## Saved, waiting or needing attention

A guest's save is written on the device at each step, and a warning shows when it cannot be written. A signed-in player sees the cloud mark (saved, waiting to sync, needs attention), from the account release.

## Open

Real app switching, screen lock, calls, the system closing the app, low memory, and headphones being pulled out ([list](device-checks.md)).
