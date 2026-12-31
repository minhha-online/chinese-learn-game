// Writes one account's progress to the device as the game is played (docs/accounts-and-personal-paths.md, A1).
// One writer per scope: a Web Lock where the browser has them, and a sequence number checked in the same transaction everywhere.
import type { LocalDb } from './db';
import { commit, Stale } from './queue';
import { newId } from './scope';
import { frozen, parseSnapshot, type Copy, type LearningEvent, type Scope, type ScopeRecord, type Snapshot } from './types';

/** saved: all is on the device. saving: a write is on its way. failed: it could not be written; it is tried again.
 *  stale: another tab has written since, so this one may not. reading: another tab holds the scope. blocked: a record
 *  that cannot be read in full is there, and is left alone. */
export type LocalState = 'saved' | 'saving' | 'failed' | 'stale' | 'reading' | 'blocked';

/** The browser's lock manager and channel, or stand-ins. Either may be missing. */
export interface Tabs { locks?: LockManager; channel?: BroadcastChannel }
export const browserTabs = (scope: Scope): Tabs => ({
  locks: typeof navigator === 'undefined' ? undefined : navigator.locks,
  channel: typeof BroadcastChannel === 'undefined' ? undefined : new BroadcastChannel(`stolen-words:${scope}`),
});

export interface Coordinator {
  readonly scope: Scope;
  state(): LocalState;
  /** The record as this writer last wrote or read it. */
  record(): ScopeRecord | null;
  /** Claims the scope if it is free and reads what the device holds. */
  open(): Promise<ScopeRecord | null>;
  /** Takes the scope from another tab, after asking it to finish, and reads its latest state. */
  takeOver(): Promise<ScopeRecord | null>;
  /** The game changed. Its state is copied now; the write follows at once, with all calls of one action made into one. */
  change(snapshot: Snapshot, events?: LearningEvent[]): void;
  /** Runs a change of the record (an answer from the server) in turn with the game's writes. */
  apply(change: (record: ScopeRecord | null) => { record: ScopeRecord; copies?: Copy[] }): Promise<ScopeRecord>;
  /** Resolves when nothing is waiting to be written, or writing has stopped. */
  flush(): Promise<void>;
  /** Tries a failed write again. */
  retry(): Promise<void>;
  /** Another tab may have written: find out. */
  check(): Promise<LocalState>;
  watch(f: () => void): void;
  /** Writes what is left and gives up the scope. Nothing is written after this. */
  close(): Promise<void>;
}

/** How long a tab that holds the scope has to let go before it is taken from it. */
const PATIENCE_MS = 2000;

export function makeCoordinator(o: { db: LocalDb; scope: Scope; deviceId: string; tabs?: Tabs; patience?: number }): Coordinator {
  const { db, scope } = o, tabs = o.tabs ?? {}, watchers: (() => void)[] = [];
  let known: ScopeRecord | null = null, sequence = 0, state: LocalState = 'saved', closed = false;
  /** What has not reached the device yet: the newest checkpoint, and every event since the last write. */
  let dirty: { snapshot: Snapshot; events: LearningEvent[] } | null = null;
  let line: Promise<unknown> = Promise.resolve(), release: (() => void) | null = null, queued = false;

  const set = (s: LocalState): void => { if (s !== state) { state = s; for (const f of watchers) f(); } };
  const read = async (): Promise<ScopeRecord | null> => {
    const r = await db.read(scope);
    if (r && (r.format !== 1 || parseSnapshot(r.snapshot).state !== 'ok')) { known = null; set('blocked'); return null; }
    known = r; sequence = r?.sequence ?? 0;
    return r;
  };
  /** One thing at a time, in the order it was asked for. */
  const inTurn = <T>(work: () => Promise<T>): Promise<T> => { const next = line.then(work, work); line = next.catch(() => {}); return next; };
  const checked = (record: ScopeRecord | null): ScopeRecord | null => { if ((record?.sequence ?? 0) !== sequence) throw new Stale(); return record; };
  const stopped = (): boolean => closed || state === 'stale' || state === 'reading' || state === 'blocked';

  async function write(): Promise<void> {
    queued = false;
    if (!dirty || stopped()) return;
    const work = dirty; dirty = null;
    set('saving');
    try {
      known = await db.update(scope, r => ({ record: commit(scope, checked(r), { ...work, deviceId: o.deviceId, newId }) }));
      sequence = known.sequence;
      set(dirty ? 'saving' : 'saved');
      tabs.channel?.postMessage({ type: 'changed', sequence });
    } catch (e) {
      // A newer change may have come in meanwhile: its checkpoint wins, and no event is lost.
      const later = dirty as { snapshot: Snapshot; events: LearningEvent[] } | null;
      dirty = { snapshot: later?.snapshot ?? work.snapshot, events: [...work.events, ...later?.events ?? []] };
      set(e instanceof Stale ? 'stale' : 'failed');
    }
  }
  const soon = (): void => { if (!queued && !stopped()) { queued = true; void inTurn(write); } };

  /** Asks for the lock and holds it until release() is called. false: another tab has it. */
  function claim(options: LockOptions): Promise<boolean> {
    if (!tabs.locks) return Promise.resolve(true);
    return new Promise(answer => {
      tabs.locks!.request(`stolen-words:${scope}`, options, lock => {
        if (!lock) { answer(false); return; }
        answer(true);
        return new Promise<void>(free => { release = () => { release = null; free(); }; });
      }).catch(() => {
        // Aborted while waiting: false. Stolen while held: this tab stops writing.
        if (release) { release = null; set('reading'); }
        answer(false);
      });
    });
  }

  const me: Coordinator = {
    scope,
    state: () => state,
    record: () => known,

    open: () => inTurn(async () => {
      if (!release && !await claim({ ifAvailable: true })) set('reading');
      return read();
    }),

    async takeOver() {
      if (tabs.locks && !release) {
        const patience = new AbortController(), timer = setTimeout(() => patience.abort(), o.patience ?? PATIENCE_MS);
        const wait = claim({ signal: patience.signal });
        tabs.channel?.postMessage({ type: 'release' });
        if (!await wait) await claim({ steal: true });
        clearTimeout(timer);
      }
      return inTurn(async () => { dirty = null; set('saved'); return read(); });
    },

    change(snapshot, events = []) {
      if (closed) return;
      dirty = { snapshot: frozen(snapshot), events: [...dirty?.events ?? [], ...frozen(events)] };
      // Said at once, so that nobody reads "saved" while this still waits for its turn.
      if (!stopped()) set('saving');
      soon();
    },

    apply: change => inTurn(async () => {
      if (stopped()) throw new Stale();
      try {
        known = await db.update(scope, r => change(checked(r)));
      } catch (e) { if (e instanceof Stale) set('stale'); throw e; }
      sequence = known.sequence;
      tabs.channel?.postMessage({ type: 'changed', sequence });
      return known;
    }),

    async flush() { if (dirty) soon(); await inTurn(async () => {}); },
    async retry() { if (state === 'failed') set('saved'); soon(); await inTurn(async () => {}); },

    check: () => inTurn(async () => {
      if (state !== 'reading' && !closed && (await db.read(scope))?.sequence !== (sequence || undefined)) set('stale');
      return state;
    }),

    watch(f) { watchers.push(f); },

    async close() {
      await me.flush();
      closed = true; dirty = null;
      release?.();
      tabs.channel?.close();
    },
  };

  // Another tab asks for the scope: write what is here, then let it go.
  if (tabs.channel) tabs.channel.onmessage = e => {
    if ((e.data as { type?: string }).type === 'release' && release) void me.flush().then(() => { release?.(); set('reading'); });
  };
  return me;
}
