// What the parts of My Words share: the window itself, and how its pieces are made.
export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, html = '', props: Partial<HTMLElementTagNameMap[K]> = {}): HTMLElementTagNameMap[K] => Object.assign(document.createElement(tag), { innerHTML: html }, props);
/** A button that keeps the keyboard to itself, so the game never takes its Enter. */
export const own = (html: string, press: () => void, className = ''): HTMLButtonElement => { const b = el('button', html, { type: 'button', className, onclick: press }); b.dataset.own = ''; return b; };

export const dialog = el('dialog', '', { id: 'book' });
dialog.setAttribute('aria-labelledby', 'bookTitle');
document.body.append(dialog);
