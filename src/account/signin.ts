// Signing in: a code by mail, or Google where the project has it set up. A password is never asked for.
import { returnAddress } from '../auth/callback';
import { AuthError, type Auth, type Identity } from '../auth/types';
import type { Both } from '../game/types';
import { T, V, button, make, own, paint, para, show, hide } from './view';

const WRONG: Record<AuthError['kind'], Both> = {
  'bad-code': V('Mã sai hoặc đã hết hạn.', 'The code is wrong or too old.'),
  offline: V('Không kết nối được. Hãy thử lại.', 'No connection. Try again.'),
  rate: V('Thử quá nhiều lần. Đợi một phút nhé.', 'Too many tries. Wait a minute.'),
  cancelled: V('Đã hủy đăng nhập.', 'Sign-in was cancelled.'),
  other: V('Chưa đăng nhập được. Hãy thử lại.', 'Sign-in did not work. Try again.'),
};

/** The player signs in, or closes the window: null. again: the same player proves it once more, by a code to their address. */
export function signIn(auth: Auth, google: boolean, again?: { email: string; why: Both }): Promise<Identity | null> {
  return new Promise(done => {
    let email = again?.email ?? '', sent = false, busy = false, error: Both | null = null;
    const finish = (who: Identity | null): void => { hide(); done(who); };
    const run = async (work: () => Promise<void>): Promise<void> => {
      if (busy) return;
      busy = true; error = null; paint();
      try { await work(); } catch (e) { error = WRONG[e instanceof AuthError ? e.kind : 'other']; }
      busy = false; paint();
    };
    const field = (name: string, o: Partial<HTMLInputElement>, label: Both): HTMLInputElement => {
      const i = own(make('input', { name, required: true, ...o }));
      i.setAttribute('aria-label', T(label)); i.placeholder = T(label);
      return i;
    };
    const form = (submit: (value: string) => void, ...inside: Node[]): HTMLFormElement => make('form', { onsubmit: e => { e.preventDefault(); submit((e.target as HTMLFormElement).querySelector('input')!.value); } }, ...inside);
    const send = (): Promise<void> => run(async () => { await auth.sendCode(email); sent = true; });

    show({
      title: again ? V('Xác nhận là bạn', 'Confirm it is you') : V('Đăng nhập', 'Sign in'),
      dismiss: () => finish(null),
      body: () => {
        const status = make('p', { className: 'bad', textContent: busy ? '…' : error ? T(error) : '' });
        status.setAttribute('role', 'status');
        if (!sent && again) return [
          para(again.why),
          make('div', { className: 'btns' }, button(V('Gửi mã cho tôi', 'Send me a code'), () => void send(), { hot: true, id: 'account-code' })),
          status,
        ];
        if (!sent) return [
          para(V('Đăng nhập để tiếp tục hành trình trên máy khác và không mất tiến độ.', 'Sign in to go on with your journey on another device, and not lose your progress.')),
          form(value => { email = value.trim(); void send(); },
            field('email', { type: 'email', autocomplete: 'email' }, V('Địa chỉ email', 'Email address')),
            own(make('button', { type: 'submit', className: 'hot', textContent: T(V('Gửi mã cho tôi', 'Send me a code')) }))),
          ...google ? [make('div', { className: 'btns' }, button(V('Tiếp tục với Google', 'Continue with Google'), () => void run(() => auth.withGoogle(returnAddress(location.href)))))] : [],
          status,
        ];
        return [
          para(V(`Đã gửi mã sáu số tới ${email}. Nhập mã ở đây.`, `A six-digit code is on its way to ${email}. Type it here.`)),
          form(value => void run(async () => finish(await auth.verifyCode(email, value))),
            field('code', { type: 'text', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, pattern: '[0-9]{6}' }, V('Mã sáu số', 'Six-digit code')),
            own(make('button', { type: 'submit', className: 'hot', textContent: T(V('Xác nhận', 'Confirm')) }))),
          make('div', { className: 'btns' }, button(V('Gửi lại mã', 'Send the code again'), () => void send()),
            ...again ? [] : [button(V('Dùng email khác', 'Use another address'), () => { sent = false; error = null; paint(); })]),
          status,
        ];
      },
    });
  });
}
