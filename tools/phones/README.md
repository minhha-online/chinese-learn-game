# Phone checks without a phone

**Phone checks** ([workflow](../../.github/workflows/phone-checks.yml)) plays the game on a pretend iPhone (Safari in Apple's Simulator) and a pretend Android phone (Chrome in Google's emulator), on GitHub's machines. It runs every night at 11:30 PM in Vietnam, when these files change, and by hand from the Actions page. It costs nothing while the repository is public. It does not hold back the official game.

**A pass is a simulated pass.** It never closes a real-device row in [device-checks.md](../../docs/mobile/device-checks.md).

## What it does

1. Opens the game; its title and buttons are on the screen, upright and on its side.
2. Starts it with a finger.
3. Writes a character with a finger, turning the phone in the middle.
4. Goes to another app and the lock screen and back.
5. Closes the browser and opens it again: same checkpoint, same words.
6. Adds the game to the home screen and opens it from the icon.
7. Downloads the offline packs, stops the server, closes the app, opens it again and plays the whole tutorial with its voices, first in the browser and then from the home screen icon.

The taps and strokes go through iOS or Android, not through the page. Between them the game is moved on by its own hook (`?manual=1`), so a slow machine gives the same answer as a fast one. The build is a guest build with the install button on and the offline demonstration beside it; the official build has neither.

## What it cannot tell

Speed, heat, battery, how writing feels, how the sound is heard, Google sign-in, the same account on two devices, a real phone call, and phones by other makers.

## Files

- `check.mjs`: the scenarios and the report. `iphone.mjs`, `android.mjs`: how each phone is touched.
- Pictures and the report of a run are its artifacts `phones-iphone` and `phones-android`, kept 14 days.

A new iOS or Android version can move the “Add to Home Screen” button; then the install check fails, its picture and `07-screen.xml` show where the button went, and `install` in that phone's file needs the new name.
