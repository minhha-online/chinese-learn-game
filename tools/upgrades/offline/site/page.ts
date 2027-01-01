// The pack manager of the demonstration: download, cancel, remove. It reads and writes no save and asks for no permission.
import { PREFIX, install, prune, remove, sizeOf, status, type Doors, type Manifest, type Pack } from '../../../../src/upgrades/offline/packs';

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
} satisfies Record<string, Both>;

const $ = <E extends HTMLElement>(id: string): E => document.getElementById(id) as E;
const lang = $<HTMLSelectElement>('lang');
const t = (k: keyof typeof T): string => T[k][lang.value as keyof Both];
const base = new URL('./', location.href).href;
const doors = (): Doors => ({ store: caches, fetch: (url, init) => fetch(url, init), base });
const running = new Map<string, AbortController>();
let manifest: Manifest | null = null;
const note = (text: string): void => { $('note').textContent = text; };

async function paint(): Promise<void> {
  for (const [id, k] of [['title', 'title'], ['how', 'how'], ['play', 'play'], ['installApp', 'installApp'], ['refresh', 'refresh'], ['unregister', 'unregister']] as const) $(id).textContent = t(k);
  const rows: HTMLElement[] = [];
  for (const p of manifest?.packs ?? []) {
    const state = await status(p, doors()), row = document.createElement('section');
    row.dataset.pack = p.id; row.dataset.state = state;
    const h = document.createElement('h2'); h.textContent = `${t(p.id as 'shell')} · ${(sizeOf(p) / 1048576).toFixed(1)} MB`;
    const s = document.createElement('p'); s.className = 'state'; s.textContent = t(state);
    const bar = document.createElement('progress'); bar.max = 1; bar.value = 0; bar.hidden = !running.has(p.id);
    const button = (name: string, label: keyof typeof T, go: () => void): HTMLButtonElement => { const b = document.createElement('button'); b.type = 'button'; b.dataset.do = name; b.textContent = t(label); b.onclick = go; return b; };
    row.append(h, s, bar);
    if (running.has(p.id)) row.append(button('cancel', 'cancel', () => running.get(p.id)?.abort()));
    else {
      if (state !== 'available') row.append(button('download', state === 'incomplete' ? 'retry' : 'download', () => void download(p)));
      if (state !== 'absent') row.append(button('remove', 'remove', () => void remove(p.id, doors()).then(paint)));
    }
    rows.push(row);
  }
  $('packs').replaceChildren(...rows);
}

async function download(p: Pack): Promise<void> {
  await navigator.serviceWorker.register('./sw.js', { scope: './' });
  const stop = new AbortController();
  running.set(p.id, stop);
  note('');
  await paint();
  const result = await install(p, doors(), { signal: stop.signal, onProgress: (done, total) => { const bar = document.querySelector<HTMLProgressElement>(`[data-pack="${p.id}"] progress`); if (bar) bar.value = done / total; } });
  running.delete(p.id);
  if (!result.ok) note(t(result.why));
  await paint();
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
