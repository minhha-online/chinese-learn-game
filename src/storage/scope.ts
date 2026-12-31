// Which game this is, decided before anything signs in or writes (docs/accounts-and-personal-paths.md, A1).

/** day: a simulated day. trial: the picnic trial and its sample players. test: a check is driving. file: a build opened as a
 *  single file, which cannot sign in. null: the player's own game. */
export type Sandbox = 'day' | 'trial' | 'test' | 'file' | null;

export interface Place { search: string; hash: string; protocol: string; mode: string }

/** A sandbox is never uploaded, and reads no account. */
export function sandboxOf({ search, hash, protocol, mode }: Place): Sandbox {
  const params = new URLSearchParams(search);
  if (Number(params.get('day') ?? /^#day-(\d{1,3})$/.exec(hash)?.[1])) return 'day';
  if (mode === 'trial' || /^#picnic(-[a-z]+)?$/.test(hash)) return 'trial';
  if (params.get('manual') === '1' || params.has('scene') || params.has('seed')) return 'test';
  if (mode === 'single' || protocol === 'file:') return 'file';
  return null;
}

/** A random ID. crypto.randomUUID is only there on https, so the bytes are drawn here. */
export function newId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const DEVICE = 'stolen-words-device';
/** This installation's random name. It says nothing about the machine or the player. */
export function deviceId(box: Pick<Storage, 'getItem' | 'setItem'> | null): string {
  try {
    const had = box?.getItem(DEVICE);
    if (had) return had;
    const made = newId(); box?.setItem(DEVICE, made); return made;
  } catch { return newId(); }
}
