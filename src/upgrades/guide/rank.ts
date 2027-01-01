// A place where a ranking service could one day choose among approved concepts (design note in docs/upgrades/work/guide/).
// There is no service: nothing here calls a network, and without a provider the first concept is taken.
import { CONCEPTS } from './content';

/** Gets concept keys only, never text, words or anything about the learner; answers with one of them. */
export type Provider = (keys: readonly string[], signal: AbortSignal) => Promise<unknown>;

export async function rank(candidates: readonly string[], provider?: Provider, timeoutMs = 800): Promise<string | null> {
  const approved = candidates.filter(k => CONCEPTS.some(c => c.key === k)).slice(0, 5);
  const local = approved[0] ?? null;
  if (!provider || approved.length < 2) return local;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), timeoutMs);
  try {
    const out = await Promise.race([provider(approved, stop.signal), new Promise<null>(done => stop.signal.addEventListener('abort', () => done(null)))]);
    return typeof out === 'string' && approved.includes(out) ? out : local;
  } catch { return local; } finally { clearTimeout(timer); }
}
