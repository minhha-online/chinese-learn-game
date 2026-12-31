// The account while the game runs: its corner button and window, and what has to be asked of the player
// (docs/accounts-and-personal-paths.md, A3 and A4). Wired only in a build with accounts (src/boot.ts).
import type { Save } from '../game/progress';
import type { Both } from '../game/types';
import { held, modal } from '../play/move';
import { g, save } from '../play/play';
import { titleOfStep } from '../play/meadow/life';
import { newId } from '../storage/scope';
import { newSnapshot, parseSnapshot } from '../storage/types';
import { claim, forgetClaims, keepAsBranch, type Guest } from '../sync/import';
import { accountsHere } from './boot';
import { accounts, type Accounts } from './context';
import type { Runtime, Status } from './runtime';
import { signIn } from './signin';
import { T, V, accountOpen, ask, button, hide, make, own, paint, para, setLang, show, showing, whileOpen, type Screen } from './view';

/** What each state says (the wording of the plan). */
const SAYS: Record<Status, Both> = {
  confirmed: V('Đã lưu vào tài khoản', 'Saved to your account'),
  pending: V('Đã lưu trên thiết bị này. Đang chờ đồng bộ.', 'Saved on this device. Waiting to sync.'),
  offline: V('Đã lưu trên thiết bị này. Đang chờ đồng bộ (chưa có mạng).', 'Saved on this device. Waiting to sync (no connection).'),
  failed: V('Không lưu được. Hãy giữ trang này mở và thử lại.', 'Couldn’t save. Keep this page open and retry.'),
  conflict: V('Có hai hành trình. Hãy chọn hành trình để chơi tiếp.', 'Two journeys found. Choose where to continue.'),
  recovery: V('Bản trong tài khoản cũ hơn bản trên thiết bị này. Hãy chọn bản muốn giữ.', 'The account’s copy is older than this device’s. Choose which to keep.'),
  auth: V('Đăng nhập lại để đồng bộ. Tiến độ vẫn được giữ trên thiết bị này.', 'Sign in again to sync. Your progress is kept on this device.'),
  rejected: V('Hãy tải lại trang để lấy bản mới của trò chơi rồi đồng bộ.', 'Reload the page to get the newest game before it can sync.'),
  deleted: V('Tài khoản này đã bị xóa. Không gửi gì thêm.', 'This account was deleted. Nothing more is sent.'),
  elsewhere: V('Trò chơi đang mở ở tab khác. Tải lại để chơi ở đây.', 'The game is open in another tab. Reload to play here.'),
  newer: V('Có tiến độ mới hơn từ thiết bị khác.', 'There is newer progress from another device.'),
};
const GUEST = V('Chỉ lưu trên thiết bị này', 'Saved on this device only');
const BAD = new Set<Status>(['failed', 'conflict', 'recovery', 'auth', 'rejected', 'deleted', 'elsewhere']);

const reload = (): void => location.reload();
function download(name: string, value: unknown): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value)], { type: 'application/json' }));
  make('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Where a save stands, in words: the chapter it is in, or the village. */
const place = (s: Save): string => {
  const title = s.at.picnic ? titleOfStep(s.at.picnic) : undefined;
  return title ? T(title) : T(V('Trong làng', 'In the village'));
};
const facts = (s: Save): Node[] => [
  make('span', { textContent: place(s) }),
  make('span', { textContent: T(V(`${Object.keys(s.words).length} chữ đã gặp`, `${Object.keys(s.words).length} words met`)) }),
  make('span', { textContent: T(V(`${s.favorites.length} chữ gắn sao`, `${s.favorites.length} starred`)) }),
  ...s.day === null ? [] : [make('span', { textContent: T(V('Chơi lần cuối: ', 'Last played: ')) + new Date(s.day * 86_400_000).toLocaleDateString(document.documentElement.lang === 'en' ? 'en-GB' : 'vi-VN', { timeZone: 'UTC' }) })],
];
const card = (title: Both, s: Save, extra: string, pick: Both | null, press: () => void, id: string): HTMLElement =>
  make('div', { className: 'card' }, make('h3', { textContent: T(title) }), ...facts(s), ...extra ? [make('span', { textContent: extra })] : [], ...pick ? [button(pick, press, { hot: false, id })] : []);

export function wire(): void {
  if (!accountsHere() || !accounts) return;
  const a: Accounts = accounts, runtime = a.runtime;
  setLang(save.lang);
  modal.open = accountOpen;
  whileOpen(open => { held.on = open; });
  document.body.classList.add('accounts');
  const chip = own(make('button', { id: 'bAccount', type: 'button' }));
  document.body.append(chip);

  function mark(): void {
    const status = runtime?.status(), says = status ? SAYS[status] : GUEST;
    chip.textContent = !status ? '👤' : status === 'confirmed' ? '☁ ✓' : status === 'pending' || status === 'offline' || status === 'newer' ? '☁ …' : '☁ !';
    chip.dataset.state = status && BAD.has(status) ? 'bad' : '';
    chip.setAttribute('aria-label', T(says));
    chip.title = T(says);
  }
  chip.onclick = () => { setLang(save.lang); if (runtime?.status() === 'conflict' || runtime?.status() === 'recovery') void choose(); else panel(); };
  document.getElementById('bLang')!.addEventListener('click', () => { setLang(save.lang); mark(); paint(); });

  // ---- The account window ------------------------------------------------------------------------------------------
  let open: Screen | null = null;
  function panel(note: Both | null = null): void {
    const screen: Screen = {
      title: runtime ? V('Tài khoản', 'Your account') : V('Lưu tiến độ', 'Your progress'),
      dismiss: () => hide(),
      body: () => {
        if (!runtime) return [
          para(GUEST, 'state'),
          para(V('Đăng nhập để tiếp tục trên máy khác.', 'Sign in to go on on another device.')),
          make('div', { className: 'btns' }, button(V('Đăng nhập', 'Sign in'), () => void enter(), { hot: true, id: 'account-signin' })),
        ];
        const status = runtime.status(), at = runtime.engine.confirmedAt();
        const state = make('p', { className: `state${BAD.has(status) ? ' bad' : ''}`, textContent: T(SAYS[status]) });
        state.setAttribute('role', 'status');
        if (status === 'deleted') return [
          state,
          para(V('Trên thiết bị này vẫn còn một bản. Bạn có thể tải về trước khi xóa.', 'A copy is still on this device. You may download it before removing it.')),
          make('div', { className: 'btns' },
            button(V('Tải tiến độ về máy', 'Download my progress'), () => download('stolen-words-account.json', runtime.coordinator.record()), { id: 'account-download' }),
            button(V('Xóa khỏi thiết bị này', 'Remove from this device'), () => void remove(), { hot: true, id: 'account-remove' })),
        ];
        return [
          make('p', { textContent: T(V('Đang đăng nhập: ', 'Signed in as ')) + (runtime.identity.email ?? runtime.identity.userId.slice(0, 8)) }),
          state,
          para(at === null ? V('Lần này máy chủ chưa xác nhận gì.', 'The server has confirmed nothing on this visit.') : V(`Máy chủ xác nhận lúc ${new Date(at).toLocaleTimeString('vi-VN')}.`, `Last confirmed by the server at ${new Date(at).toLocaleTimeString('en-GB')}.`), 'small'),
          ...status === 'pending' || status === 'offline' || status === 'auth' ? [para(V('Nếu xóa dữ liệu trình duyệt trước khi đồng bộ, phần chưa đồng bộ sẽ mất.', 'If the browser’s data is cleared before it syncs, what has not synced is lost.'), 'small')] : [],
          ...runtime.volatile ? [para(V('Trình duyệt này không giữ bản sao trên máy: chỉ lưu khi có mạng.', 'This browser keeps no copy on this device: progress is saved only while online.'), 'bad')] : [],
          ...note ? [para(note, 'bad')] : [],
          make('div', { className: 'btns' },
            status === 'conflict' || status === 'recovery' ? button(V('Chọn hành trình', 'Choose a journey'), () => void choose(), { hot: true, id: 'account-choose' })
              : status === 'auth' ? button(V('Đăng nhập lại', 'Sign in again'), () => void enter(), { hot: true, id: 'account-signin' })
              : status === 'newer' || status === 'elsewhere' || status === 'rejected' ? button(V('Tải lại', 'Reload'), reload, { hot: true, id: 'account-reload' })
              : button(V('Đồng bộ ngay', 'Sync now'), () => void runtime.sync().then(() => paint()), { id: 'account-sync' }),
            button(V('Điểm khôi phục', 'Recovery points'), () => void recovery(), { id: 'account-recovery' }),
            button(V('Tải tiến độ về máy', 'Download my progress'), () => void take(), { id: 'account-download' }),
            button(V('Đăng xuất', 'Sign out'), () => void leave(), { id: 'account-signout' }),
            button(V('Đăng xuất mọi thiết bị', 'Sign out on every device'), () => void leave(true), { id: 'account-signout-all' }),
            button(V('Xóa tài khoản', 'Delete account'), () => void erase(), { id: 'account-delete' })),
        ];
      },
    };
    open = screen;
    show(screen);
  }

  async function enter(): Promise<void> {
    if (await signIn(a.auth, a.config.google)) reload(); else panel();
  }

  /** Everything the server holds, with what is on this device; offline, the device's part only. */
  async function take(): Promise<void> {
    const server = await runtime!.transport.exportAccount().catch(() => null);
    download('stolen-words-account.json', { device: newSnapshot(save, runtime!.preferences), server });
  }

  /** The account's copy leaves this device. The guest's own save is never touched. */
  async function remove(): Promise<void> {
    await runtime!.close();
    await runtime!.db.forget(runtime!.coordinator.scope).catch(() => {});
    await a.auth.signOut();
    reload();
  }

  async function erase(): Promise<void> {
    const email = runtime!.identity.email;
    const sure = await ask(V('Xóa tài khoản?', 'Delete your account?'), [
      V('Bản lưu, các điểm khôi phục và mọi ghi nhận học tập trên máy chủ sẽ bị xóa. Không thể hoàn tác.', 'Your save, its recovery points and all learning records on the server are deleted. This cannot be undone.'),
      V('Hãy tải một bản về trước nếu bạn muốn giữ.', 'Download a copy first if you want to keep it.'),
    ], [{ key: 'export', text: V('Tải một bản về', 'Download a copy') }, { key: 'delete', text: V('Xóa tài khoản', 'Delete account'), hot: true }, { key: 'cancel', text: V('Hủy', 'Cancel') }]);
    if (sure === 'export') { await take(); void erase(); return; }
    if (sure === 'cancel') { panel(); return; }
    // The server only takes this right after a sign-in.
    if (!email || !await signIn(a.auth, false, { email, why: V(`Để xóa tài khoản, hãy nhập mã gửi tới ${email}.`, `To delete the account, enter the code sent to ${email}.`) })) { panel(); return; }
    runtime!.hold(true);
    try { await runtime!.transport.deleteAccount(); } catch {
      runtime!.hold(false);
      panel(V('Chưa xóa được. Hãy kiểm tra mạng rồi thử lại.', 'It was not deleted. Check the connection and try again.'));
      return;
    }
    await runtime!.close();
    await runtime!.db.forget(runtime!.coordinator.scope).catch(() => {});
    try { forgetClaims(localStorage, runtime!.identity.userId); } catch { /* no store */ }
    await ask(V('Tài khoản đã được xóa', 'Your account was deleted'), [V('Bạn có thể chơi tiếp với tư cách khách.', 'You can go on playing as a guest.')], [{ key: 'ok', text: V('Được', 'All right'), hot: true }]);
    await a.auth.signOut();
    reload();
  }

  async function leave(everywhere = false): Promise<void> {
    if (!runtime) return;
    await runtime.sync().catch(() => {});
    while (runtime.unsent()) {
      const choice = await ask(V('Còn tiến độ chưa đồng bộ', 'Progress not yet synced'), [
        V('Đăng xuất sẽ xóa bản trên máy này. Hãy đồng bộ, hoặc tải một bản về trước.', 'Signing out removes the copy on this device. Sync first, or download a copy.'),
      ], [{ key: 'sync', text: V('Đồng bộ lại', 'Try syncing again'), hot: true }, { key: 'export', text: V('Tải một bản rồi đăng xuất', 'Download a copy, then sign out') }, { key: 'cancel', text: V('Hủy', 'Cancel') }]);
      if (choice === 'cancel') return;
      if (choice === 'export') { download('stolen-words-unsent.json', runtime.coordinator.record()); break; }
      await runtime.sync().catch(() => {});
    }
    await runtime.close();
    // A shared device keeps nothing of the account. The guest's own save was never touched.
    await runtime.db.forget(runtime.coordinator.scope).catch(() => {});
    await a.auth.signOut(everywhere);
    reload();
  }

  // ---- Two journeys -----------------------------------------------------------------------------------------------
  async function choose(): Promise<void> {
    if (!runtime) return;
    const status = runtime.status();
    let other: Awaited<ReturnType<Runtime['engine']['other']>>;
    try { other = await runtime.engine.other(); } catch { panel(SAYS.offline); return; }
    const screen: Screen = {
      title: status === 'recovery' ? V('Khôi phục', 'Recovery') : V('Có hai hành trình', 'Two journeys found'),
      dismiss: () => hide(),
      body: () => [
        para(status === 'recovery' ? SAYS.recovery : V('Bản trên thiết bị này và bản trong tài khoản đã đi hai hướng. Chọn một bản để chơi tiếp. Bản kia vẫn được giữ trong Điểm khôi phục.', 'This device and the account went different ways. Choose one to continue. The other is kept in Recovery points.')),
        para(V('Việc chọn sẽ quyết định cốt truyện, chữ gắn sao và lịch ôn bạn quay về.', 'Your choice sets the story, stars and review you return to.'), 'small'),
        make('div', { className: 'cards' },
          card(V('Trên thiết bị này', 'On this device'), save, T(V('Chưa đồng bộ', 'Not yet synced')), V('Chơi tiếp bản này', 'Continue from this device'), () => void pick('device'), 'account-device'),
          other.snapshot
            ? card(V('Trong tài khoản', 'In your account'), other.snapshot.game, other.updatedAt ? new Date(other.updatedAt).toLocaleString(save.lang === 'en' ? 'en-GB' : 'vi-VN') : '', V('Chơi tiếp bản này', 'Continue from the account'), () => void pick('account'), 'account-account')
            : make('div', { className: 'card' }, make('h3', { textContent: T(V('Trong tài khoản', 'In your account')) }), make('span', { textContent: T(V('Không có gì', 'Nothing')) }))),
        make('div', { className: 'btns' }, button(V('Để sau', 'Decide later'), () => hide(), { id: 'account-later' })),
      ],
    };
    const pick = async (choice: 'device' | 'account'): Promise<void> => {
      // The game in memory must not be written over the account's journey once that one is chosen.
      if (choice === 'account') runtime.hold(true);
      try {
        const done = await runtime.engine.resolve(choice);
        if (done === 'again') { runtime.hold(false); void choose(); return; }
        if (choice === 'account') { await runtime.coordinator.flush(); await runtime.close(); reload(); return; }
        hide(); mark();
      } catch { runtime.hold(false); panel(SAYS.offline); }
    };
    open = screen;
    show(screen);
  }

  // ---- Recovery points ----------------------------------------------------------------------------------------------
  async function recovery(): Promise<void> {
    if (!runtime) return;
    await runtime.sync().catch(() => {});
    let points: Awaited<ReturnType<Runtime['transport']['recoveryPoints']>>;
    try { points = await runtime.transport.recoveryPoints(); } catch { panel(SAYS.offline); return; }
    const reasons: Record<string, Both> = {
      replaced: V('Điểm tự động', 'Automatic checkpoint'), conflict: V('Hành trình bị thay', 'Replaced journey'), 'before-restore': V('Trước khi khôi phục', 'Before a restore'), import: V('Từ khách', 'From a guest'),
    };
    const line = (label: Both, when: string, summary: { step: string | null; words: number }, press: () => void, id: string): HTMLElement => {
      const title = summary.step ? titleOfStep(summary.step) : undefined;
      return make('li', {}, make('span', { textContent: `${T(label)} · ${new Date(when).toLocaleString(save.lang === 'en' ? 'en-GB' : 'vi-VN')} · ${title ? T(title) : T(V('Trong làng', 'In the village'))} · ${T(V(`${summary.words} chữ`, `${summary.words} words`))}` }), button(V('Khôi phục', 'Restore'), press, { id }));
    };
    const restore = async (what: { revision: number } | { branchId: string }): Promise<void> => {
      const sure = await ask(V('Khôi phục điểm này?', 'Restore this point?'), [
        V('Cốt truyện, chữ gắn sao và lịch ôn sẽ quay về điểm đó. Bản hiện tại vẫn được giữ trong Điểm khôi phục, và những gì đã học vẫn được ghi lại.', 'The story, stars and review go back to that point. What you have now is kept in Recovery points, and what you learned stays recorded.'),
      ], [{ key: 'yes', text: V('Khôi phục', 'Restore'), hot: true }, { key: 'no', text: V('Hủy', 'Cancel') }]);
      if (sure === 'no') { void recovery(); return; }
      runtime.hold(true);
      try {
        await runtime.engine.push();
        const revision = runtime.coordinator.record()?.base.revision ?? 0;
        if (runtime.unsent()) throw new Error('unsent');
        if ('revision' in what) {
          const got = await runtime.transport.restore({ operationId: newId(), revision: what.revision, expectedRevision: revision });
          if (got.state !== 'applied' && got.state !== 'duplicate') throw new Error(got.state);
        } else {
          const kept = await runtime.transport.recoveryPoint(what), parsed = kept && parseSnapshot(kept.snapshot);
          if (!parsed || parsed.state !== 'ok') throw new Error('unreadable');
          const got = await runtime.transport.commit({ operationId: newId(), expectedRevision: revision, snapshot: parsed.snapshot, events: kept!.events, reason: 'conflict' });
          if (got.state !== 'applied') throw new Error(got.state);
          await runtime.transport.resolveBranch(what.branchId);
        }
        await runtime.close();
        reload();
      } catch { runtime.hold(false); panel(V('Chưa khôi phục được. Hãy đồng bộ rồi thử lại.', 'Restoring did not work. Sync, then try again.')); }
    };
    const screen: Screen = {
      title: V('Điểm khôi phục', 'Recovery points'),
      dismiss: () => panel(),
      body: () => {
        const branches = points.branches.map(b => line(b.reason === 'import' ? V('Hành trình chơi khách', 'The adventure played as a guest') : V('Hành trình được giữ riêng', 'A journey kept aside'), b.createdAt, b.summary, () => void restore({ branchId: b.branchId }), `restore-branch-${b.branchId}`));
        const history = points.history.map(h => line(reasons[h.reason] ?? reasons.replaced, h.createdAt, h.summary, () => void restore({ revision: h.revision }), `restore-${h.revision}`));
        return branches.length || history.length ? [make('ul', {}, ...branches, ...history)] : [para(V('Chưa có điểm khôi phục nào.', 'There is no recovery point yet.'))];
      },
    };
    open = screen;
    show(screen);
  }

  // ---- A guest's adventure on this device --------------------------------------------------------------------------
  async function offer(guest: Guest): Promise<void> {
    if (!runtime) return;
    const empty = !runtime.coordinator.record();
    const screen: Screen = {
      title: V('Hành trình trên thiết bị này', 'An adventure on this device'),
      body: () => [
        para(empty ? V('Đây có phải hành trình của bạn? Đưa nó vào tài khoản để tiếp tục trên mọi máy.', 'Is this your adventure? Add it to your account to go on with it anywhere.')
          : V('Tài khoản đã có hành trình riêng. Bạn có thể giữ một bản của hành trình trên máy này trong tài khoản.', 'Your account already has its own journey. You can keep a copy of this device’s journey in it.')),
        make('div', { className: 'cards' }, make('div', { className: 'card' }, ...facts(guest.save))),
        para(V('Bản lưu cũ chỉ có tổng số lần luyện; không dựng lại được từng câu trả lời trước đây.', 'An old save holds totals only; the single answers from before cannot be rebuilt.'), 'small'),
        make('div', { className: 'btns' },
          button(empty ? V('Đúng, đưa vào tài khoản', 'Yes, add it to my account') : V('Giữ một bản trong tài khoản', 'Keep a copy in my account'), () => void take(), { hot: true, id: 'account-take' }),
          button(empty ? V('Không phải của tôi', 'It is not mine') : V('Chỉ dùng hành trình của tài khoản', 'Only use the account’s journey'), () => void skip(), { id: 'account-skip' })),
      ],
    };
    const take = async (): Promise<void> => {
      try {
        const ok = empty ? await runtime.takeGuest(localStorage, guest) : await keepAsBranch(localStorage, runtime.transport, guest, runtime.identity.userId, runtime.preferences);
        if (!ok) throw new Error('not verified');
        if (empty) { await runtime.close(); reload(); return; }
        hide();
      } catch {
        hide();
        await ask(V('Chưa chuyển được', 'It was not moved'), [V('Hành trình trên máy này vẫn nguyên vẹn. Hãy thử lại lúc khác.', 'The adventure on this device is untouched. Try again another time.')], [{ key: 'ok', text: V('Được', 'All right'), hot: true }]);
        // The account may now hold a part of it: read it afresh.
        reload();
      }
    };
    const skip = async (): Promise<void> => {
      try { claim(localStorage, { fingerprint: guest.fingerprint, userId: runtime.identity.userId, how: 'left' }); } catch { /* asked again next time */ }
      runtime.hold(false);
      hide();
    };
    open = screen;
    show(screen);
  }

  // ---- What happens while playing ------------------------------------------------------------------------------------
  let asked: Status | null = null;
  function follow(): void {
    mark();
    if (open && showing(open)) paint();
    const status = runtime!.status();
    if (status === asked) return;
    asked = status;
    if (status === 'conflict' || status === 'recovery') void choose();
    else if (status === 'newer') { if (g.scene === 'title') reload(); else panel(); }
    else if (status === 'elsewhere' || status === 'deleted' || status === 'failed') panel();
  }
  mark();
  if (!runtime) {
    if (a.note) void ask(V('Đăng nhập', 'Sign in'), [a.note === 'cancelled' ? V('Đã hủy đăng nhập. Bạn đang chơi với tư cách khách.', 'Sign-in was cancelled. You are playing as a guest.') : V('Chưa đăng nhập được. Bạn đang chơi với tư cách khách.', 'Sign-in did not work. You are playing as a guest.')], [{ key: 'ok', text: V('Được', 'All right'), hot: true }]);
    return;
  }
  runtime.watch(follow);
  if (a.offer) void offer(a.offer); else follow();
}
