// One signed-in player's game while the page is open: the live save, the device's copy and the server's
// (docs/accounts-and-personal-paths.md, A3 and A4). A change of account ends it: the page is loaded anew.
import type { Auth, Identity } from '../auth/types';
import { newSave, type Save } from '../game/progress';
import { makeCoordinator, type Coordinator, type Tabs } from '../storage/coordinator';
import { memoryDb, type LocalDb } from '../storage/db';
import { openDb } from '../storage/idb';
import { defaultPreferences, frozen, newSnapshot, type LearningEvent, type Preferences, type Scope, type Snapshot } from '../storage/types';
import { makeEngine, type Engine } from '../sync/engine';
import { canonical, claim, differences, type Box, type Guest } from '../sync/import';
import { parseSnapshot } from '../storage/types';
import { imported } from '../storage/queue';
import { newId } from '../storage/scope';
import type { Transport } from '../sync/transport';
import { isAttempt } from '../learning/events';
import { apply, reduce, type Summaries } from '../learning/mastery';
import type { Playing } from './active';
import { chosenIn } from '../missions/prefs';

/** What the player is told about their progress. confirmed is only said when nothing at all is waiting or wrong. */
export type Status = 'confirmed' | 'pending' | 'offline' | 'failed' | 'conflict' | 'recovery' | 'auth' | 'rejected' | 'deleted' | 'elsewhere' | 'newer';

export interface Runtime extends Playing {
  readonly identity: Identity;
  readonly coordinator: Coordinator;
  readonly engine: Engine;
  readonly transport: Transport;
  readonly db: LocalDb;
  /** The device has no database: progress reaches the account only while online. */
  readonly volatile: boolean;
  preferences: Preferences;
  route: unknown;
  status(): Status;
  /** Is anything here that the server does not have? */
  unsent(): boolean;
  /** Settles the live save from what the device holds now, or from `first` for an account with nothing yet. */
  load(first?: Save): void;
  /** While the player has not said whether the guest's adventure is theirs, nothing is written: the account stays empty. */
  hold(on: boolean): void;
  /** Takes the guest's adventure as this empty account's own, reads it back and claims it. false: nothing was claimed. */
  takeGuest(box: Box, guest: Guest): Promise<boolean>;
  /** Tries again to write and send. */
  sync(): Promise<void>;
  /** Nothing more is written or sent: the page is about to be loaded anew. */
  freeze(): void;
  /** Writes what is left and lets the account go. */
  close(): Promise<void>;
  watch(f: () => void): void;
}

export interface RuntimeOptions { auth: Auth; identity: Identity; deviceId: string; db?: LocalDb; tabs?: Tabs }

/** The fields whose change means the story reached a new place. */
const checkpoint = (s: Save): string => `${s.at.here ?? ''} ${s.at.picnic ?? ''} ${s.at.square ?? ''} ${s.gates.length}`;

export async function makeRuntime({ auth, identity, deviceId, db: given, tabs }: RuntimeOptions): Promise<Runtime> {
  const scope: Scope = `account:${identity.userId}`;
  let volatile = false;
  const db = given ?? await openDb().catch(() => { volatile = true; return memoryDb(); });
  const coordinator = makeCoordinator({ db, scope, deviceId, tabs: tabs ?? { locks: navigator.locks, channel: typeof BroadcastChannel === 'undefined' ? undefined : new BroadcastChannel(`stolen-words:${scope}`) } });
  const transport = auth.transport(identity.userId);
  const engine = makeEngine({ coordinator, transport, deviceId });
  const watchers: (() => void)[] = [];
  const tell = (): void => { for (const f of watchers) f(); };
  let live = false, ended = false, held = false, superseded = false, place = '', events: LearningEvent[] = [];
  /** The sums of learning: the server's, with what was recorded here since. */
  let sums: Summaries = {};
  /** Brings in the server's sums, and adds what has not reached it yet. */
  async function learn(): Promise<void> {
    const server = await transport.loadLearning().catch(() => null), r = coordinator.record();
    const waiting = [...r?.pending.flatMap(p => p.events) ?? [], ...events];
    sums = reduce(waiting, server ?? (r?.learning as Summaries | undefined) ?? {});
    if (server && r && !ended) await coordinator.apply(now => ({ record: { ...now!, learning: server } })).catch(() => {});
  }
  /** The journey the game in memory was last read from or written as. */
  let mine = '';
  await coordinator.open();

  const snapshot = (): Snapshot => ({ ...newSnapshot(game, me.preferences), route: me.route });
  let game: Save = newSave();

  /** The server's copy was taken in while the game runs: the live save is old, and must not be written over the newer one. */
  function look(): void {
    const r = coordinator.record();
    // Only once everything written here is on the device: until then the record is behind the game, not ahead of it.
    if (live && !superseded && coordinator.state() === 'saved' && r && !r.pending.length && r.base.snapshot && canonical(r.snapshot.game) !== mine) superseded = true;
  }

  const me: Runtime = {
    identity, coordinator, engine, transport, db,
    get volatile() { return volatile; },
    get game() { return game; },
    preferences: defaultPreferences(),
    route: null,

    status() {
      const local = coordinator.state(), server = engine.state();
      if (server === 'deleted') return 'deleted';
      if (local === 'reading' || local === 'stale') return 'elsewhere';
      if (superseded) return 'newer';
      if (local === 'failed' || local === 'blocked') return 'failed';
      return server;
    },
    unsent: () => engine.state() !== 'confirmed',

    load(first) {
      const r = coordinator.record();
      game = r ? frozen(r.snapshot.game) : first ?? newSave();
      me.preferences = r?.snapshot.preferences ?? me.preferences;
      me.route = r?.snapshot.route ?? null;
      place = checkpoint(game);
      mine = canonical(game);
      live = true;
      sums = reduce(r?.pending.flatMap(p => p.events) ?? [], r?.learning as Summaries | undefined ?? {});
      void learn();
    },

    changed(save) {
      if (ended || held || superseded || !live) return;
      const at = checkpoint(save), urgent = at !== place;
      place = at;
      mine = canonical(save);
      coordinator.change({ ...snapshot(), game: save }, events);
      events = [];
      engine.changed(urgent);
    },
    record(event) { events.push(event); if (isAttempt(event)) apply(sums, event); },
    learning: () => sums,
    get timeZone() { return me.preferences.timeZone; },
    chosen: () => ({ goal: me.preferences.goal, minutes: me.preferences.minutes }),
    choose(c) { me.preferences = { ...me.preferences, ...c }; me.changed(game); },
    keptRoute: () => me.route,
    keepRoute(route) { me.route = route; me.changed(game); },
    hold(on) { held = on; },

    async takeGuest(box, guest) {
      mine = canonical(guest.save);
      // What the guest chose as goal and daily minutes comes along.
      me.preferences = { ...me.preferences, ...chosenIn(guest.save) };
      coordinator.change(newSnapshot(guest.save, me.preferences));
      await engine.push();
      if (engine.state() !== 'confirmed') return false;
      const head = await transport.load(), parsed = head.state === 'present' ? parseSnapshot(head.snapshot) : null;
      if (head.state !== 'present' || parsed?.state !== 'ok' || differences(guest.save, parsed.snapshot.game).length) return false;
      // Kept under its own name as well, where later saves do not push it out.
      await transport.preserveBranch({ branchId: newId(), baseRevision: 0, snapshot: newSnapshot(guest.save, me.preferences), events: [], reason: 'import' });
      await coordinator.apply(r => ({ record: imported(r!, { fingerprint: guest.fingerprint, at: new Date().toISOString(), revision: head.revision }) }));
      claim(box, { fingerprint: guest.fingerprint, userId: identity.userId, how: 'taken' });
      return true;
    },

    returned() { void coordinator.check().then(() => tell()); },

    async sync() {
      await coordinator.retry();
      await engine.reconcile();
      look();
      tell();
    },

    freeze() { ended = true; engine.stop(); },
    async close() { me.freeze(); await coordinator.close(); },
    watch(f) { watchers.push(f); },
  };

  coordinator.watch(tell);
  engine.watch(() => { look(); tell(); });
  if (typeof addEventListener === 'function') {
    addEventListener('online', () => void me.sync());
    let hidden = 0;
    document.addEventListener('visibilitychange', () => {
      if (ended) return;
      if (document.visibilityState === 'hidden') { hidden = Date.now(); void coordinator.flush().then(() => engine.push()); }
      // Back after a while: another device may have played meanwhile.
      else if (Date.now() - hidden > 60_000) void me.sync();
    });
  }
  return me;
}
