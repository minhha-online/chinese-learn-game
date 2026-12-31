// Says when the game cannot save or could not read the save (docs/accounts-and-personal-paths.md, A0).
// Both help languages at once: a save that cannot be read does not say which one the player reads.
import './savewarn.css';
import type { Both } from '../game/types';
import type { Problem } from '../storage/keeper';
import { down, held, hit } from './move';
import { V, keeper, save, store } from './play';

const TEXT: Record<Problem, Both> = {
  blocked: V('Trình duyệt này không cho trò chơi đọc bản lưu. Bạn vẫn chơi được, nhưng tiến độ sẽ không được lưu.', 'This browser won’t let the game read your save. You can still play, but your progress will not be saved.'),
  damaged: V('Không đọc được bản lưu của bạn. Trò chơi giữ nguyên nó và không ghi đè. Nếu chơi tiếp bây giờ, tiến độ sẽ không được lưu.', 'Your saved game couldn’t be read. It is left as it was and will not be written over. If you play on now, your progress will not be saved.'),
  future: V('Bản lưu này do một phiên bản mới hơn của trò chơi tạo ra, và được giữ nguyên. Hãy tải lại trang để lấy bản mới nhất.', 'This save was made by a newer version of the game and is left as it is. Reload the page to get the newest version.'),
  partial: V('Một phần bản lưu không đọc được. Trò chơi đã giữ một bản sao của bản lưu cũ trên thiết bị này.', 'Part of your saved game couldn’t be read. A copy of the old save is kept on this device.'),
  unsaved: V('Không lưu được. Hãy giữ trang này mở và thử lại.', 'Couldn’t save. Keep this page open and retry.'),
};
const both = (b: Both): string => `${b.vi} · ${b.en}`;
const NOT_SAVING = V('Chưa lưu được', 'Not saving');

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, o: Partial<HTMLElementTagNameMap[K]> = {}): HTMLElementTagNameMap[K] => Object.assign(document.createElement(tag), o);
const dialog = make('dialog', { id: 'savewarn' });
dialog.setAttribute('aria-labelledby', 'savewarnTitle');
/** Stays on the screen as long as nothing is being saved. */
const flag = make('button', { id: 'saveflag', hidden: true, textContent: `⚠ ${NOT_SAVING.vi}\n${NOT_SAVING.en}` });
flag.dataset.own = '';
const live = make('div');
live.setAttribute('role', 'status');
live.append(flag);
document.body.append(live, dialog);

/** Is the warning up? The game stands still under it. */
export const warningOpen = (): boolean => dialog.open;

/** Each trouble opens the window once; after that the flag is enough. */
const told = new Set<Problem>();
let shown: Problem | null = null, was = false;

/** Hands the player a file of what was read, or of the game as it is now. */
function download(text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  make('a', { href: url, download: 'stolen-words-save.json' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function paint(p: Problem): void {
  shown = p;
  const note = make('p', { className: 'again' });
  note.setAttribute('role', 'status');
  const act = (text: Both, press: () => void, hot = false): HTMLButtonElement => {
    const b = make('button', { textContent: both(text), className: hot ? 'hot' : '', onclick: press });
    b.dataset.own = '';
    return b;
  };
  const old = keeper.original(), buttons: HTMLButtonElement[] = [];
  if (p === 'unsaved') buttons.push(
    act(V('Thử lại', 'Retry'), () => { store(); if (keeper.problem() === 'unsaved') note.textContent = both(V('Vẫn chưa lưu được.', 'Still not saved.')); }, true),
    act(V('Tải tiến độ về máy', 'Download progress'), () => download(JSON.stringify(save))),
    act(V('Chơi tiếp', 'Keep playing'), () => dialog.close()));
  else {
    if (p !== 'partial') buttons.push(act(V('Thử lại', 'Try again'), () => location.reload(), true));
    if (old !== null) buttons.push(act(V('Tải bản lưu cũ', 'Download the old save'), () => download(old)));
    if (p === 'damaged' && old !== null) buttons.push(act(V('Giữ bản sao, lưu lại từ đầu', 'Keep a copy, start a new save'), () => { if (keeper.startAnew()) { store(); dialog.close(); } else note.textContent = both(V('Không tạo được bản sao.', 'No copy could be made.')); }));
    buttons.push(act(p === 'partial' ? V('Chơi tiếp', 'Continue') : V('Chơi mà không lưu', 'Play without saving'), () => dialog.close(), p === 'partial'));
  }
  const btns = make('div', { className: 'btns' });
  btns.append(...buttons);
  dialog.replaceChildren(make('h2', { id: 'savewarnTitle', textContent: `⚠ ${both(p === 'partial' ? V('Bản lưu cũ', 'Your old save') : NOT_SAVING)}` }),
    make('p', { lang: 'vi', textContent: TEXT[p].vi }), make('p', { lang: 'en', textContent: TEXT[p].en }), note, btns);
}

function open(p: Problem): void {
  paint(p);
  if (dialog.open) return;
  was = held.on; held.on = true; down.clear(); hit.clear();
  dialog.showModal();
}
dialog.addEventListener('close', () => { held.on = was; down.clear(); hit.clear(); });
flag.onclick = () => { const p = keeper.problem(); if (p) open(p); };

function look(): void {
  const p = keeper.problem();
  flag.hidden = !p || p === 'partial';
  if (!p) { if (dialog.open) dialog.close(); return; }
  if (!told.has(p)) { told.add(p); open(p); }
  else if (dialog.open && shown !== p) paint(p);
}
keeper.watch(look);
look();
