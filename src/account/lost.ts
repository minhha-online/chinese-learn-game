// The account's code did not load, on a device where somebody was signed in. A guest game would look like lost
// progress, so the player is asked first. It needs nothing of the account's code, which is what failed.
import { LAST_ACCOUNT } from './config';

/** Who was last signed in on this device, by the address to show; null: nobody. */
export function lastAccount(): { email: string | null } | null {
  try {
    const who = JSON.parse(localStorage.getItem(LAST_ACCOUNT) ?? 'null') as { email?: unknown } | null;
    return who ? { email: typeof who.email === 'string' ? who.email : null } : null;
  } catch { return null; }
}

/** Resolves when the player chooses to play as a guest. "Try again" loads the page anew. */
export function askLost(email: string | null): Promise<void> {
  return new Promise(guest => {
    const dialog = document.createElement('dialog');
    dialog.id = 'accountLost';
    dialog.style.cssText = 'max-width:min(30rem,90vw);padding:1.1rem;border:2px solid #c98a2e;border-radius:14px;background:#2a0a17;color:#ffefc9;text-align:center;line-height:1.4';
    const line = (text: string): HTMLParagraphElement => Object.assign(document.createElement('p'), { textContent: text });
    const button = (id: string, text: string, press: () => void): HTMLButtonElement => {
      const b = Object.assign(document.createElement('button'), { type: 'button', id, textContent: text, onclick: press });
      b.style.cssText = 'margin:.3rem;padding:.7rem 1rem;border:2px solid #c98a2e;border-radius:10px;background:#65172b;color:inherit;font:inherit;font-weight:700';
      return b;
    };
    const who = email ? ` (${email})` : '';
    dialog.append(
      line(`Chưa mở được tài khoản của bạn${who}. Tiến độ vẫn còn đó. Hãy kiểm tra mạng rồi thử lại.`),
      line(`Your account${who} could not be opened. Your progress is still there. Check the connection and try again.`),
      button('accountRetry', 'Thử lại · Try again', () => location.reload()),
      button('accountAsGuest', 'Chơi với tư cách khách · Play as a guest', () => { dialog.close(); dialog.remove(); guest(); }),
    );
    // Escape may not leave it: one of the two has to be chosen.
    dialog.addEventListener('cancel', e => e.preventDefault());
    dialog.addEventListener('close', () => { if (dialog.isConnected) dialog.showModal(); });
    document.body.append(dialog);
    dialog.showModal();
  });
}
