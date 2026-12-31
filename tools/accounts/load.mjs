// Measures the accounts database under load (docs/accounts-pilot.md): size of a save, time to sync, growth per player.
// It runs against the local, disposable stack only (supabase/README.md), with made-up players that it removes afterwards.
//   node tools/accounts/load.mjs [players] [saves per player]
import { createClient } from '@supabase/supabase-js';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const [players = 50, rounds = 10] = process.argv.slice(2).map(Number);
const stack = JSON.parse(execFileSync('npx', ['-y', 'supabase@3.6.0', 'status', '-o', 'json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
for (const u of [stack.API_URL, stack.DB_URL]) if (!['127.0.0.1', 'localhost'].includes(new URL(u).hostname)) throw new Error('Only against a local stack.');
const quiet = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(stack.API_URL, stack.SERVICE_ROLE_KEY, quiet);
const sql = text => execFileSync('psql', [stack.DB_URL, '-qtAc', text], { encoding: 'utf8' }).trim();
const databaseBytes = () => Number(sql('select pg_database_size(current_database())'));

const words = readdirSync('assets/data/chinese').filter(f => /^words_hsk[1-4]_/.test(f)).flatMap(f => JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')));
const record = { met: true, heard: 4, read: 3, used: 2, remembered: 2, kinds: ['T5', 'T9', 'T13'], streak: 3, misses: 1, missed_in: 'T9', escaped: false, last: 20800, due: 20810, step: 2 };
/** A save early in the game, and one with every word of four levels met. */
const snapshot = met => ({
  schema: 1, contentVersion: '1', route: null, preferences: { goal: null, minutes: 10, timeZone: 'Asia/Ho_Chi_Minh' },
  game: {
    v: 1, lang: 'vi', words: Object.fromEntries(words.slice(0, met).map(w => [w.id, record])), at: { square: 'free', here: 'picnic', picnic: 'ft_intro' }, day: 20800,
    gates: Array.from({ length: Math.min(60, Math.ceil(met / 10)) }, (_, i) => ({ day: 20740 + i, asked: 10, right: 8 })), skills: { listen: '111111111111', read: '111111111111', write: '101101101101' },
    favorites: words.slice(0, Math.min(30, met)).map(w => w.id), practice: Object.fromEntries(words.slice(0, Math.floor(met / 2)).map(w => [w.id, { day: 20800, rating: 2, due: 20810, step: 1 }])),
  },
});
const events = (n, at) => Array.from({ length: n }, (_, i) => ({ eventId: crypto.randomUUID(), question: crypto.randomUUID(), type: 'first', word: words[i % 200].id, skill: ['listen', 'read', 'write'][i % 3], kind: 'T5', ok: i % 4 !== 0, day: 20800, at: at + i, source: 'story', content: '1' }));

async function player() {
  const email = `load-${crypto.randomUUID()}@example.test`, password = crypto.randomUUID();
  const made = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (made.error) throw made.error;
  const db = createClient(stack.API_URL, stack.ANON_KEY, quiet), got = await db.auth.signInWithPassword({ email, password });
  if (got.error) throw got.error;
  return { id: made.data.user.id, db };
}

const times = { commit: [], load: [], learning: [] }, states = {};
let failures = 0;
async function timed(list, call) {
  const began = performance.now(), { data, error } = await call();
  times[list].push(performance.now() - began);
  if (error) { failures++; states[error.message] = (states[error.message] ?? 0) + 1; }
  return data;
}
const at = (list, share) => Math.round([...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * share))] ?? 0);

const sizes = { early: JSON.stringify(snapshot(40)).length, late: JSON.stringify(snapshot(words.length)).length };
const made = [];
for (let i = 0; i < players; i++) made.push(await player());
const before = databaseBytes(), began = performance.now();
try {
  // Everybody saves at the same moment, again and again: every fourth player is far into the game.
  await Promise.all(made.map(async ({ db }, i) => {
    const save = snapshot(i % 4 === 0 ? words.length : 40);
    for (let r = 0; r < rounds; r++) {
      save.game.day = 20800 + r;
      const answer = await timed('commit', () => db.rpc('commit_progress', { operation_id: crypto.randomUUID(), expected_revision: r, snapshot: save, events: events(10, Date.now()) }));
      if (answer) states[answer.state] = (states[answer.state] ?? 0) + 1;
    }
    await timed('load', () => db.rpc('load_progress'));
    await timed('learning', () => db.rpc('load_learning'));
  }));
  const seconds = (performance.now() - began) / 1000, grown = databaseBytes() - before;
  console.log(JSON.stringify({
    players, rounds, words: words.length,
    saveBytes: sizes,
    milliseconds: Object.fromEntries(Object.entries(times).map(([k, v]) => [k, { p50: at(v, .5), p95: at(v, .95), max: at(v, 1) }])),
    commitsPerSecond: Math.round(times.commit.length / seconds), answers: states, failures,
    databaseBytesPerPlayer: Math.round(grown / players),
  }, null, 2));
} finally {
  for (const p of made) await admin.auth.admin.deleteUser(p.id);
}
