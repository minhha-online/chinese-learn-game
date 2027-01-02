// The title screen's way to the home screen, and a way back from a failed load (docs/mobile-app-and-offline.md, M03).
// Only builds with installing on carry this file (tools/build/install.ts). It reads and writes no save.

type Prompt = Event & { prompt: () => Promise<void> };

const installed = (): boolean => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
const apple = (): boolean => /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;

const HOW = {
  apple: ['Trong Safari, bấm nút Chia sẻ, rồi chọn “Thêm vào MH chính”.', 'In Safari, press Share, then “Add to Home Screen”.'],
  other: ['Mở menu của trình duyệt, rồi chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”. Nếu không có, bạn vẫn chơi ở đây như thường.', 'Open the browser’s menu, then “Install app” or “Add to Home screen”. If there is none, play here as usual.'],
  // An installed game may keep its own storage, apart from the browser's.
  save: ['Bản đã cài có thể không thấy tiến trình chơi trong trình duyệt. Tiến trình trong trình duyệt vẫn còn.', 'The installed game may not see the progress you have in the browser. That progress stays there.'],
  close: ['Đóng', 'Close'],
} as const;
const both = (t: readonly [string, string]): HTMLElement => {
  const p = document.createElement('p'), en = document.createElement('small');
  en.textContent = t[1]; en.style.display = 'block'; en.style.opacity = '.85';
  p.append(t[0], en);
  return p;
};
const button = (id: string, text: string, press: () => void): HTMLButtonElement => {
  const b = document.createElement('button');
  b.type = 'button'; b.id = id; b.textContent = text; b.onclick = press;
  return b;
};

let offer: Prompt | null = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e as Prompt; });

function explain(): void {
  const d = document.createElement('dialog');
  d.id = 'installHow';
  d.style.cssText = 'max-width:min(420px,92vw);max-height:90vh;overflow:auto;padding:14px 18px;border:2px solid #f2b32c;border-radius:14px;background:#2a0a14;color:#ffe9c4;text-align:center';
  d.append(both(apple() ? HOW.apple : HOW.other), both(HOW.save), button('installClose', HOW.close.join(' · '), () => d.close()));
  // Keys pressed here are not for the game behind.
  d.addEventListener('keydown', e => e.stopPropagation());
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
}

const title = document.getElementById('title')!;
if (!installed()) {
  const b = button('bInstall', 'Cài vào máy · Install', () => {
    if (!offer) return explain();
    void offer.prompt();
    offer = null;
  });
  b.style.cssText = 'font-size:16px;padding:6px 14px';
  title.append(b);
  addEventListener('appinstalled', () => b.remove());
}

/** An installed game has no reload button of the browser's: a load that failed gets its own. */
function retry(): void {
  if (!document.getElementById('bStart')!.hidden || document.getElementById('bRetry')) return;
  title.append(button('bRetry', 'Thử lại · Try again', () => location.reload()));
}
addEventListener('unhandledrejection', retry);
addEventListener('vite:preloadError', retry);
