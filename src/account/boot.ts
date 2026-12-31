// Before the game loads: who is playing, and the save it starts from (docs/accounts-and-personal-paths.md, A3).
// Until this is done no game code runs, so no key, click or automatic write can reach a half-opened account.
import { readCallback } from '../auth/callback';
import { supabaseAuth } from '../auth/supabase';
import { inspect } from '../storage/legacy';
import { deviceId, sandboxOf } from '../storage/scope';
import { newSnapshot } from '../storage/types';
import { GUEST_KEY, guestProgress, moveOut, offered } from '../sync/import';
import { playOn } from './active';
import { accountsConfig } from './config';
import { settle, type Accounts } from './context';
import { makeRuntime } from './runtime';
import { signIn } from './signin';
import { ask, setLang, V } from './view';
import type { Identity } from '../auth/types';

/** A simulated day, a trial or a test run reads no account. The account checks drive the game by the test hooks, so their own build lets those through. */
export function accountsHere(): boolean {
  const sandbox = sandboxOf({ search: location.search, hash: location.hash, protocol: location.protocol, mode: import.meta.env.MODE });
  return !sandbox || sandbox === 'test' && import.meta.env.MODE === 'accounts-test';
}

const box = (): Storage | null => { try { return localStorage; } catch { return null; } };
const say = (text: string): void => { const e = document.getElementById('how'); if (e) e.textContent = text; };

export async function openAccount(): Promise<void> {
  const config = accountsConfig();
  if (!config || !accountsHere()) return;
  const guest = (): string | null => { try { return localStorage.getItem(GUEST_KEY); } catch { return null; } };
  const read = inspect(guest());
  setLang(new URLSearchParams(location.search).get('lang') === 'en' || 'save' in read && read.save.lang === 'en' ? 'en' : 'vi');
  say('Đang mở tài khoản… / Opening your account…');

  const auth = supabaseAuth(config), accounts: Accounts = { auth, config, runtime: null, note: null, offer: null };
  settle(accounts);
  const back = readCallback(location.href);
  if (back.clean) history.replaceState(null, '', back.clean);
  if (back.failed) accounts.note = 'cancelled';
  if (back.code) await auth.finish(back.code).catch(() => { accounts.note = 'failed'; });

  const who = await auth.restore();
  let identity: Identity | null = who.state === 'signed-in' ? who.identity : null;
  if (who.state === 'expired') {
    // What this device holds of the account stays unseen until the same player signs in again.
    const choice = await ask(V('Phiên đăng nhập đã hết', 'Your sign-in has ended'), [
      V(`Đăng nhập lại (${who.identity.email ?? ''}) để tiếp tục hành trình của bạn. Tiến độ chưa đồng bộ vẫn được giữ trên máy này.`, `Sign in again (${who.identity.email ?? ''}) to go on with your journey. Progress not yet synced is kept on this device.`),
    ], [{ key: 'signin', text: V('Đăng nhập lại', 'Sign in again'), hot: true }, { key: 'guest', text: V('Chơi với tư cách khách', 'Play as a guest') }]);
    if (choice === 'signin') identity = await signIn(auth, config.google);
  }
  if (!identity) return;

  const runtime = await makeRuntime({ auth, identity, deviceId: deviceId(box()) });
  if (runtime.coordinator.state() === 'reading') {
    await ask(V('Trò chơi đang mở ở tab khác', 'The game is open in another tab'), [
      V('Tiến độ của tài khoản này đang được lưu ở tab kia. Muốn chơi ở đây, hãy chuyển sang tab này.', 'This account’s progress is being saved in the other tab. To play here, move it to this tab.'),
    ], [{ key: 'here', text: V('Chơi ở tab này', 'Play in this tab'), hot: true }]);
    await runtime.coordinator.takeOver();
  }
  await runtime.engine.reconcile();
  // Nothing of this account is on the device and the server cannot say what it has: a new game here could be mistaken for theirs.
  if (!runtime.coordinator.record() && runtime.engine.state() !== 'confirmed') {
    const choice = await ask(V('Chưa mở được tài khoản', 'Your account could not be opened'), [
      V('Thiết bị này chưa có bản nào của hành trình của bạn, và chưa đọc được bản trên máy chủ. Hãy kiểm tra mạng rồi thử lại.', 'This device has no copy of your journey yet, and the server’s could not be read. Check the connection and try again.'),
    ], [{ key: 'retry', text: V('Thử lại', 'Try again'), hot: true }, { key: 'guest', text: V('Chơi với tư cách khách', 'Play as a guest') }]);
    await runtime.close();
    if (choice === 'retry') { location.reload(); await new Promise(() => {}); }
    return;
  }
  const store = box(), found = store && guestProgress(store);
  if (store && found) {
    // Taken at an earlier visit and now read back by a fresh page: the shared copy goes, and a private one stays.
    if (runtime.engine.state() === 'confirmed') await moveOut(store, identity.userId, runtime.coordinator.record()?.snapshot ?? null,
      async g => { await runtime.db.update(runtime.coordinator.scope, r => ({ record: r!, copies: [{ scope: runtime.coordinator.scope, id: `guest-${g.fingerprint}`, reason: 'guest', at: new Date().toISOString(), baseRevision: 0, snapshot: newSnapshot(g.save), events: [] }] })); });
  }
  const guestNow = store && guestProgress(store);
  runtime.load();
  // Asked once per account, when the server has been heard from.
  if (store && guestNow && runtime.engine.state() === 'confirmed' && offered(store, guestNow, identity.userId)) {
    accounts.offer = guestNow;
    if (!runtime.coordinator.record()) runtime.hold(true);
  }
  accounts.runtime = runtime;
  playOn(runtime);
  // Another tab signs out or changes the account: what this page shows is no longer anyone's to see or to write.
  auth.watch(now => { if (now?.userId !== identity.userId) { runtime.freeze(); location.reload(); } });
}
