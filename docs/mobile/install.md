# M03 · Install from the home screen

Claude (mobile thread), 2027-01-02. [Roadmap](../mobile-app-and-offline.md#m03). **Switched off in the official game.** No service worker.

## Switch it on

```
VITE_INSTALL=on npm run build
```

A Cloudflare preview of a branch named `preview/install` switches it on by itself ([previews](../previews.md)): guests only, and nothing reaches the official game or its accounts.

## What it adds

- The manifest and icons of the offline demonstration, with addresses relative to the page and the id `/chinese-learn-game/`.
- A button on the title, “Cài vào máy · Install”. It uses the browser's own prompt where there is one, and otherwise says how: Share then Add to Home Screen on an iPhone, the browser menu elsewhere. It says that the installed game may not see the progress kept in the browser. Nothing shows once opened from the home screen.
- “Thử lại · Try again” when the game fails to load, as an installed game has no reload button.

Pictures: [title](../../production/qa/evidence/mobile-m03/title-360x740.jpg), [instructions](../../production/qa/evidence/mobile-m03/how-to-360x740.jpg).

## Checked

`tests/integration/upgrade_install.spec.ts`, in Chromium under `/chinese-learn-game/`: the manifest is read without errors and its icons load; the button and both languages at 320 wide; the browser prompt; the retry; the official build has no manifest. Chromium's only reason not to install was the private window of the check itself.

## Not checked

- Installing and reopening from the icon on a real iPhone and Android phone.
- Sign-in from an installed app, above all Google on an iPhone. A preview cannot check it, as previews are for guests.
- Turning it on in the official game waits for those checks and for X05's release rules.
