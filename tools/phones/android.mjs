// Chrome in Google's Android emulator. Taps, strokes and the back and home keys go through Android (adb); the page is read through
// Chrome's own debugging socket.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { sleep, until } from './wait.mjs';

const CHROME = 'com.android.chrome', DEBUG = 9333;
const adb = (...args) => execFileSync('adb', args, { maxBuffer: 1 << 28, timeout: 120_000 });
const sh = command => adb('shell', command).toString();

export async function android({ port }) {
  adb('wait-for-device');
  adb('reverse', `tcp:${port}`, `tcp:${port}`);
  adb('forward', `tcp:${DEBUG}`, 'localabstract:chrome_devtools_remote');
  sh(`am set-debug-app --persistent ${CHROME}`);
  sh(`echo "_ --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line`);
  sh(`pm grant ${CHROME} android.permission.POST_NOTIFICATIONS || true`);
  sh('settings put global window_animation_scale 0; settings put global transition_animation_scale 0; settings put system accelerometer_rotation 0; settings put system user_rotation 0');
  let target = null, socket = null, n = 0;
  const waiting = new Map();
  const pages = async () => (await (await fetch(`http://127.0.0.1:${DEBUG}/json`, { signal: AbortSignal.timeout(5000) })).json()).filter(t => t.type === 'page');
  const attach = async (url, old = [], ms = 120_000) => {
    socket?.close(); socket = null;
    const wanted = p => p.url.startsWith(url) && !old.includes(p.id);
    const t = (await until(pages, l => l.some(wanted), ms, `a new page at ${url}`)).find(wanted);
    target = t.id;
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('Chrome closed the debugging socket')); });
    ws.onmessage = m => { const a = JSON.parse(m.data); waiting.get(a.id)?.(a); waiting.delete(a.id); };
    ws.onclose = () => { for (const f of waiting.values()) f({ error: { message: 'the page is gone' } }); waiting.clear(); };
    socket = ws;
  };
  const send = (method, params) => new Promise((ok, no) => {
    if (!socket || socket.readyState !== 1) return no(new Error('no page'));
    const id = ++n, late = setTimeout(() => { waiting.delete(id); no(new Error(`${method}: no answer`)); }, 300_000);
    waiting.set(id, a => { clearTimeout(late); a.error ? no(new Error(a.error.message)) : ok(a.result); });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const see = () => { sh('uiautomator dump /sdcard/ui.xml >/dev/null 2>&1'); return adb('exec-out', 'cat', '/sdcard/ui.xml').toString(); };
  const nodes = () => [...see().matchAll(/<node [^>]*>/g)].map(([t]) => {
    const a = k => new RegExp(` ${k}="([^"]*)"`).exec(t)?.[1] ?? '', [x, y, r, b] = a('bounds').match(/\d+/g).map(Number);
    return { text: a('text'), about: a('content-desc'), id: a('resource-id'), x: (x + r) / 2, y: (y + b) / 2 };
  });
  const press = async (match, what, ms = 30_000) => { const e = (await until(nodes, l => l.some(match), ms, `on the screen: ${what}`)).find(match); sh(`input tap ${e.x} ${e.y}`); return e; };
  const called = words => e => words.test(e.text) || words.test(e.about);
  const home = async () => { sh('input keyevent KEYCODE_HOME'); await sleep(1500); };
  const phone = {
    name: 'Android emulator',
    about: async () => `${sh('getprop ro.product.model').trim()}, Android ${sh('getprop ro.build.version.release').trim()}, Chrome ${/versionName=(\S+)/.exec(sh(`dumpsys package ${CHROME}`))[1]}`,
    evaluate: async (fn, ...args) => {
      const r = await send('Runtime.evaluate', { expression: `(${fn}).apply(null, ${JSON.stringify(args)})`, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    // A Chrome that has never run can swallow the first address, so it is asked again.
    open: async url => {
      for (let i = 1; ; i++) {
        sh(`am start -W -n ${CHROME}/com.google.android.apps.chrome.Main -a android.intent.action.VIEW -d '${url}'`);
        try { return await attach(url, [], 40_000); } catch (e) { if (i === 4) throw e; }
      }
    },
    go: async url => { await send('Page.navigate', { url }); },
    finger: async line => {
      const p = line.map(a => a.map(Math.round).join(' '));
      sh([`input motionevent DOWN ${p[0]}`, ...p.slice(1).map(a => `input motionevent MOVE ${a}`), `input motionevent UP ${p.at(-1)}`].join('; '));
    },
    screen: async () => { const [w, h] = /cur=(\d+)x(\d+)/.exec(sh('dumpsys window displays')).slice(1).map(Number); return { width: w, height: h }; },
    turn: async sideways => { sh(`settings put system user_rotation ${sideways ? 1 : 0}`); await sleep(3000); },
    picture: async path => { writeFileSync(path, adb('exec-out', 'screencap', '-p')); },
    sight: async () => see(),
    away: async seconds => { await home(); await sleep(seconds * 1000); sh('input keyevent KEYCODE_APP_SWITCH'); await sleep(1500); sh('input keyevent KEYCODE_APP_SWITCH'); await sleep(2000); },
    lock: async () => { sh('input keyevent KEYCODE_SLEEP'); await sleep(3000); sh('input keyevent KEYCODE_WAKEUP'); await sleep(1000); sh('wm dismiss-keyguard'); await sleep(2000); },
    close: async () => { await home(); sh(`am force-stop ${CHROME}`); await sleep(1500); },
    install: async () => {
      await press(e => e.id.endsWith('menu_button') || /^More options|Customi[sz]e and control/.test(e.about), 'Chrome’s menu');
      await sleep(1500);
      for (let i = 0; i < 4 && !nodes().some(called(/^(Add to home screen|Install app|Install and open…?)$/i)); i++) { const { width, height } = await phone.screen(); sh(`input swipe ${width * .7} ${height * .7} ${width * .7} ${height * .3} 400`); await sleep(1000); }
      await press(called(/^(Add to home screen|Install app)$/i), 'Add to home screen');
      await sleep(2500);
      await phone.picture(`${phone.out}/install-sheet.png`);
      if (nodes().some(e => e.text === 'Install' && !/title/.test(e.id)) === false) await press(called(/^(Create shortcut|Add)$/i), 'Create shortcut');
      else await press(e => e.text === 'Install' && !/title/.test(e.id), 'Install');
      await sleep(4000);
      await phone.picture(`${phone.out}/install-second.png`);
      // Android's own question, or Chrome's second step.
      for (let i = 0; i < 2; i++) { const e = nodes().find(called(/^(Add to home screen|Add automatically|Add|Install)$/i)); if (!e) break; sh(`input tap ${e.x} ${e.y}`); await sleep(4000); }
      // The launcher shows the manifest's short name.
      phone.icon = /Chữ Hán|Stolen Words/;
      return 'The Stolen Words';
    },
    openIcon: async url => {
      await home();
      if (!nodes().some(called(phone.icon))) { const { width, height } = await phone.screen(); sh(`input swipe ${width * .9} ${height / 2} ${width * .1} ${height / 2} 300`); await sleep(1500); }
      await phone.picture(`${phone.out}/home-screen.png`);
      // The browser's own tab shows the same address: only a page that appears now is the icon's.
      const old = (await pages().catch(() => [])).map(p => p.id);
      await press(called(phone.icon), 'the game’s icon', 90_000);
      await sleep(3000);
      await attach(url, old);
      return true;
    },
    end: async () => { socket?.close(); },
  };
  return phone;
}
