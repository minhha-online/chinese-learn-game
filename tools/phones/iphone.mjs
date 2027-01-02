// Safari in Apple's iPhone Simulator, driven through Appium's own web addresses (https://appium.github.io/appium-xcuitest-driver/).
// Taps and strokes go through iOS, not through the page.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { sleep, until } from './wait.mjs';

const APPIUM = 'http://127.0.0.1:4723';
const SPRINGBOARD = 'com.apple.springboard', SAFARI = 'com.apple.mobilesafari';

/** Not fetch: it gives up on a reply after 5 minutes, and the first session takes longer while Apple's test driver is built. */
function ask(method, path, body) {
  const data = body && JSON.stringify(body);
  return new Promise((ok, no) => {
    const req = request(APPIUM + path, { method, headers: data ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } : {}, signal: AbortSignal.timeout(900_000) }, res => {
      let text = '';
      res.setEncoding('utf8').on('data', d => { text += d; }).on('error', no).on('end', () => {
        try {
          const { value } = JSON.parse(text);
          if (res.statusCode < 300) ok(value); else no(new Error(`${method} ${path.replace(/^\/session\/[^/]+/, '')}: ${value?.message ?? res.statusCode}`));
        } catch (e) { no(e); }
      });
    });
    req.on('error', no);
    req.end(data);
  });
}

export async function iphone({ udid }) {
  const made = await ask('POST', '/session', { capabilities: { alwaysMatch: {
    platformName: 'iOS', browserName: 'Safari', 'appium:automationName': 'XCUITest', 'appium:udid': udid, 'appium:noReset': true,
    'appium:safariInitialUrl': 'about:blank', 'appium:additionalWebviewBundleIds': ['*'], 'appium:newCommandTimeout': 1200,
    'appium:wdaLaunchTimeout': 600_000, 'appium:wdaConnectionTimeout': 600_000, 'appium:webviewConnectTimeout': 60_000, 'appium:simulatorStartupTimeout': 600_000,
  } }, firstMatch: [{}] });
  const s = `/session/${made.sessionId}`, call = (script, ...args) => ask('POST', `${s}/execute/sync`, { script, args });
  const context = name => ask('POST', `${s}/context`, { name });
  let web = await ask('GET', `${s}/context`), now = web;
  const native = async () => { if (now !== 'NATIVE_APP') { await context('NATIVE_APP'); now = 'NATIVE_APP'; } };
  const page = async () => { if (now !== web) { await context(web); now = web; } };
  const find = async predicate => {
    await native();
    const all = await ask('POST', `${s}/elements`, { using: '-ios predicate string', value: predicate });
    return all.map(e => Object.values(e)[0]);
  };
  const press = async (predicate, ms = 15_000) => { const [e] = await until(() => find(predicate), a => a.length, ms, `on the screen: ${predicate}`); await ask('POST', `${s}/element/${e}/click`, {}); };
  /** Goes to the page that shows this address; other apps' pages are left alone. */
  const attach = async (url, bundle, ms = 90_000) => {
    const list = await until(async () => { await native(); return (await call('mobile: getContexts', { waitForWebviewMs: 5000 })).filter(c => c.url?.startsWith(url) && (!bundle || c.bundleId?.includes(bundle))); }, l => l.length, ms, `a page at ${url}`);
    web = list.at(-1).id; await page();
    return list.at(-1).bundleId;
  };
  const phone = {
    name: 'iPhone Simulator', base: 'http://127.0.0.1',
    about: async () => { await native(); const i = await call('mobile: deviceInfo'); return `${i.name ?? ''} ${i.model ?? ''} ${execFileSync('xcrun', ['simctl', 'getenv', udid, 'SIMULATOR_RUNTIME_VERSION']).toString().trim()}`; },
    evaluate: async (fn, ...args) => { await page(); return ask('POST', `${s}/execute/sync`, { script: `return (${fn}).apply(null, arguments)`, args }); },
    open: async url => {
      await native(); await call('mobile: activateApp', { bundleId: SAFARI });
      execFileSync('xcrun', ['simctl', 'openurl', udid, url]);
      await attach(url, 'mobilesafari');
    },
    go: async url => { await page(); await ask('POST', `${s}/url`, { url }); },
    /** Finger lines, each a list of [x, y] on the screen. */
    finger: async line => {
      await native();
      const move = ([x, y], duration) => ({ type: 'pointerMove', duration, origin: 'viewport', x: Math.round(x), y: Math.round(y) });
      await ask('POST', `${s}/actions`, { actions: [{ type: 'pointer', id: 'f', parameters: { pointerType: 'touch' }, actions: [move(line[0], 0), { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 60 }, ...line.slice(1).map(p => move(p, 90)), { type: 'pointerUp', button: 0 }] }] });
    },
    screen: async () => { await native(); return ask('GET', `${s}/window/rect`); },
    turn: async sideways => { await native(); await ask('POST', `${s}/orientation`, { orientation: sideways ? 'LANDSCAPE' : 'PORTRAIT' }); await sleep(2500); },
    picture: async path => { writeFileSync(path, Buffer.from(await ask('GET', `${s}/screenshot`), 'base64')); },
    sight: async () => { await native(); return ask('GET', `${s}/source`); },
    /** Another app comes to the front, then the page again. */
    away: async seconds => { await native(); await call('mobile: backgroundApp', { seconds }); },
    lock: async () => { await native(); await call('mobile: lock'); await sleep(3000); await call('mobile: unlock'); await sleep(1500); },
    close: async () => { await native(); for (const bundleId of [SAFARI, 'com.apple.webapp']) await call('mobile: terminateApp', { bundleId }).catch(() => {}); await sleep(1500); },
    /** Share, then Add to Home Screen, as the game's own instructions say. */
    install: async () => {
      await native();
      if (!(await find('name == "ShareButton" AND visible == 1')).length) await press('name IN {"MoreMenuButton", "More", "PageFormatMenuButton"} AND visible == 1');
      await press('(name == "ShareButton" OR label BEGINSWITH "Share") AND visible == 1');
      await sleep(2500);
      for (let i = 0; i < 6; i++) {
        const found = await find('label == "Add to Home Screen" AND visible == 1');
        if (found.length) break;
        const more = await find('label IN {"View More", "More"} AND visible == 1 AND type IN {"XCUIElementTypeCell", "XCUIElementTypeButton"}');
        if (more.length && i === 0) { await ask('POST', `${s}/element/${more.at(-1)}/click`, {}); await sleep(1500); continue; }
        const { width, height } = await ask('GET', `${s}/window/rect`);
        await phone.finger([[width / 2, height * .8], [width / 2, height * .6], [width / 2, height * .35]]); await sleep(1200);
      }
      await press('label == "Add to Home Screen" AND visible == 1');
      await sleep(1500);
      const name = (await ask('GET', `${s}/element/${(await until(() => find('type == "XCUIElementTypeTextField" AND visible == 1'), a => a.length, 15_000, 'the name field'))[0]}/attribute/value`));
      await phone.picture(`${phone.out}/install-sheet.png`);
      await press('label == "Add" AND visible == 1 AND type == "XCUIElementTypeButton"');
      await sleep(3000);
      phone.icon = name;
      return name;
    },
    /** Opens the game from its icon and goes to its page. */
    openIcon: async url => {
      await native(); await call('mobile: pressButton', { name: 'home' }); await sleep(1500);
      await call('mobile: activateApp', { bundleId: SPRINGBOARD });
      const icon = `type == "XCUIElementTypeIcon" AND label == "${phone.icon}" AND visible == 1`;
      for (let i = 0; i < 4 && !(await find(icon)).length; i++) { const { width, height } = await ask('GET', `${s}/window/rect`); await phone.finger([[width * .9, height / 2], [width * .5, height / 2], [width * .08, height / 2]]); await sleep(1500); }
      await phone.picture(`${phone.out}/home-screen.png`);
      await press(icon);
      // What iOS itself shows: the game's title, with no address bar of Safari's around it.
      await until(() => phone.sight(), s => s.includes('Bắt đầu'), 240_000, 'the game to open from its icon');
      const sight = await phone.sight();
      if (/label="(Address|Page Menu)"/.test(sight)) throw new Error('the icon opened Safari, with its bar around the game');
      await phone.picture(`${phone.out}/from-icon.png`);
      // The Simulator may not let the inside of a home screen app be read.
      try { await attach(url, undefined, 30_000); return true; } catch {
        await native();
        console.log(`     pages that can be read: ${JSON.stringify(await call('mobile: getContexts', { waitForWebviewMs: 3000 })).slice(0, 600)}`);
        return false;
      }
    },
    end: () => ask('DELETE', s).catch(() => {}),
  };
  return phone;
}
