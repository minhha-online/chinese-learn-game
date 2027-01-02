// The pack manager of the demonstration: download, cancel, remove. It reads and writes no save and asks for no permission.
import { PREFIX, check, held, install, olderVersion, prune, remove, sizeOf, status, type Doors, type Manifest, type Pack } from '../../../../src/upgrades/offline/packs';

type Both = { vi: string; en: string };
const T = {
  title: { vi: 'Chơi khi không có mạng', en: 'Play without a connection' },
  how: { vi: 'Tải gói “trò chơi” trước, rồi gói “ngôi làng” để nghe được giọng đọc phần mở đầu. Trên điện thoại, dùng “Thêm vào màn hình chính” trong trình duyệt để cài.', en: 'Download the game pack, then the village pack for the voices of the opening. On a phone, use the browser’s “Add to Home screen” to install.' },
  shell: { vi: 'Trò chơi', en: 'The game' }, village: { vi: 'Giọng đọc ở ngôi làng', en: 'Village voices' },
  download: { vi: 'Tải về', en: 'Download' }, cancel: { vi: 'Dừng', en: 'Cancel' }, remove: { vi: 'Xóa', en: 'Remove' }, retry: { vi: 'Tải tiếp', en: 'Resume' },
  absent: { vi: 'Chưa tải', en: 'Not downloaded' }, incomplete: { vi: 'Còn thiếu, chưa chơi được khi mất mạng', en: 'Incomplete: not available offline' }, available: { vi: 'Dùng được khi không có mạng', en: 'Available offline' },
  cancelled: { vi: 'Đã dừng.', en: 'Stopped.' }, space: { vi: 'Máy không đủ chỗ trống.', en: 'Not enough free space.' }, network: { vi: 'Mất kết nối. Bấm Tải tiếp.', en: 'The connection failed. Press Resume.' }, mismatch: { vi: 'Tệp tải về không đúng. Thử lại sau.', en: 'A file did not match. Try again later.' },
  play: { vi: 'Vào chơi', en: 'Play' }, installApp: { vi: 'Cài ứng dụng', en: 'Install the app' }, refresh: { vi: 'Dùng bản mới', en: 'Use the new version' }, unregister: { vi: 'Gỡ hết phần ngoại tuyến', en: 'Remove everything offline' },
  unsupported: { vi: 'Trình duyệt này không hỗ trợ chơi ngoại tuyến. Bạn vẫn chơi trên mạng như thường.', en: 'This browser can’t play offline. Online play works as usual.' },
  removed: { vi: 'Đã gỡ. Tiến trình chơi vẫn còn.', en: 'Removed. Your progress is untouched.' },
  land: { vi: 'Vùng đất {n}, chặng {from}–{to}', en: 'Land {n}, stages {from}–{to}' },
  size: { vi: 'Dung lượng: {all} MB', en: 'Size: {all} MB' }, part: { vi: 'Đã tải {got} / {all} MB', en: '{got} of {all} MB downloaded' }, installed: { vi: 'Đã cài: {all} MB', en: 'Installed: {all} MB' },
  update: { vi: 'Có bản mới. Bản cũ vẫn chơi được khi mất mạng.', en: 'An update is ready. The old version still works offline.' }, updateNow: { vi: 'Cập nhật', en: 'Update' },
  check: { vi: 'Kiểm tra tệp', en: 'Check files' }, checked: { vi: 'Các tệp đều đúng.', en: 'Every file is right.' }, damaged: { vi: '{n} tệp bị hỏng hoặc thiếu. Bấm Tải tiếp để sửa.', en: '{n} files are damaged or missing. Press Resume to repair.' },
  all: { vi: 'Tải tất cả ({all} MB)', en: 'Download all ({all} MB)' }, free: { vi: 'Máy còn trống khoảng {all} MB.', en: 'About {all} MB free on this device.' },
} satisfies Record<string, Both>;

const $ = <E extends HTMLElement>(id: string): E => document.getElementById(id) as E;
const lang = $<HTMLSelectElement>('lang');
const t = (k: keyof typeof T): string => T[k][lang.value as keyof Both];
const base = new URL('./', location.href).href;
const doors = (): Doors => ({ store: caches, fetch: (url, init) => fetch(url, init), base });
const running = new Map<string, AbortController>();
let manifest: Manifest | null = null;
const note = (text: string): void => { $('note').textContent = text; };
const fill = (k: keyof typeof T, values: Record<string, string | number>): string => t(k).replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));
const mb = (bytes: number): string => (bytes / 1048576).toFixed(1);
const named = (p: Pack): string => p.stages?.length ? fill('land', { n: p.id.replace('land', ''), from: p.stages[0], to: p.stages[p.stages.length - 1] }) : t(p.id as 'shell');
const button = (name: string, text: string, go: () => void): HTMLButtonElement => { const b = document.createElement('button'); b.type = 'button'; b.dataset.do = name; b.textContent = text; b.onclick = go; return b; };

async function paint(): Promise<void> {
  for (const [id, k] of [['title', 'title'], ['how', 'how'], ['play', 'play'], ['installApp', 'installApp'], ['refresh', 'refresh'], ['unregister', 'unregister']] as const) $(id).textContent = t(k);
  const rows: HTMLElement[] = [];
  let wanted = 0, several = 0;
  for (const p of manifest?.packs ?? []) {
    const state = await status(p, doors()), row = document.createElement('section'), got = state === 'available' ? sizeOf(p) : await held(p, doors());
    const update = state !== 'available' && await olderVersion(p, doors());
    if (state !== 'available') { wanted += sizeOf(p) - got; several++; }
    row.dataset.pack = p.id; row.dataset.state = state; row.dataset.update = update ? '1' : '';
    const h = document.createElement('h2'); h.textContent = named(p);
    const size = document.createElement('p'); size.className = 'size';
    size.textContent = state === 'available' ? fill('installed', { all: mb(sizeOf(p)) }) : got ? fill('part', { got: mb(got), all: mb(sizeOf(p)) }) : fill('size', { all: mb(sizeOf(p)) });
    const s = document.createElement('p'); s.className = 'state'; s.textContent = update ? t('update') : t(state);
    const bar = document.createElement('progress'); bar.max = 1; bar.value = got / sizeOf(p); bar.hidden = !running.has(p.id);
    row.append(h, size, s, bar);
    if (running.has(p.id)) row.append(button('cancel', t('cancel'), () => running.get(p.id)?.abort()));
    else {
      if (state !== 'available') row.append(button('download', t(state === 'incomplete' ? 'retry' : update ? 'updateNow' : 'download'), () => void download(p)));
      if (state === 'available') row.append(button('check', t('check'), () => void check(p, doors()).then(async bad => { await paint(); note(bad ? fill('damaged', { n: bad }) : t('checked')); })));
      if (state !== 'absent' || update) row.append(button('remove', t('remove'), () => void remove(p.id, doors()).then(paint)));
    }
    rows.push(row);
  }
  $('packs').replaceChildren(...rows);
  const free = await navigator.storage?.estimate?.().then(e => e.quota === undefined ? null : e.quota - (e.usage ?? 0), () => null) ?? null;
  $('free').textContent = free === null ? '' : fill('free', { all: mb(free) });
  // Offered only when the player asks, with the size first; nothing is downloaded by itself.
  $('all').hidden = several < 2 || running.size > 0;
  $('all').textContent = fill('all', { all: mb(wanted) });
}

async function download(p: Pack): Promise<boolean> {
  await navigator.serviceWorker.register('./sw.js', { scope: './' });
  const stop = new AbortController();
  running.set(p.id, stop);
  note('');
  await paint();
  const result = await install(p, doors(), { signal: stop.signal, onProgress: (done, total) => { const row = document.querySelector<HTMLElement>(`[data-pack="${p.id}"]`); if (!row) return; row.querySelector('progress')!.value = done / total; row.querySelector('.size')!.textContent = fill('part', { got: mb(done), all: mb(total) }); } });
  running.delete(p.id);
  if (!result.ok) note(t(result.why));
  await paint();
  return result.ok;
}
/** One after another, and no further after a failure or a cancel. */
async function downloadAll(): Promise<void> {
  for (const p of manifest?.packs ?? []) if (await status(p, doors()) !== 'available' && !await download(p)) return;
}

/** How many pages of the game are open, as the worker sees it; 2 (keep old versions) if it can't say. */
async function openPages(): Promise<number> {
  const worker = navigator.serviceWorker.controller;
  if (!worker) return 2;
  const channel = new MessageChannel();
  return new Promise(done => { channel.port1.onmessage = e => done(e.data as number); worker.postMessage('count-pages', [channel.port2]); setTimeout(() => done(2), 1000); });
}

async function start(): Promise<void> {
  if (!('serviceWorker' in navigator) || !('caches' in window)) { await paint(); note(t('unsupported')); $('unregister').hidden = true; return; }
  // The list itself is kept so that this page can say what is downloaded when offline.
  try { manifest = await (await fetch('./packs.json', { cache: 'no-cache' })).json() as Manifest; localStorage.setItem('clg-u11-packs', JSON.stringify(manifest)); } catch { manifest = JSON.parse(localStorage.getItem('clg-u11-packs') ?? 'null') as Manifest | null; }
  const pages = await openPages();
  for (const p of manifest?.packs ?? []) await prune(p, doors(), pages);
  const reg = await navigator.serviceWorker.getRegistration('./');
  if (reg?.waiting) $('refresh').hidden = false;
  reg?.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', () => { if (reg.waiting) $('refresh').hidden = false; }));
  await paint();
  document.body.dataset.ready = '1';
}

lang.addEventListener('change', () => void paint());
$('refresh').addEventListener('click', () => void navigator.serviceWorker.getRegistration('./').then(r => {
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  r?.waiting?.postMessage('use-new-version');
}));
$('all').addEventListener('click', () => void downloadAll());
$('unregister').addEventListener('click', () => void (async () => {
  for (const r of await navigator.serviceWorker.getRegistrations()) if (r.scope === base) await r.unregister();
  for (const name of await caches.keys()) if (name.startsWith(PREFIX)) await caches.delete(name);
  localStorage.removeItem('clg-u11-packs');
  await paint();
  note(t('removed'));
})());
// The browser offers installing only when it can; the player decides.
let offer: (Event & { prompt: () => Promise<void> }) | null = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e as typeof offer; $('installApp').hidden = false; });
$('installApp').addEventListener('click', () => { void offer?.prompt(); offer = null; $('installApp').hidden = true; });
void start();
