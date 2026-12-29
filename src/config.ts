// Every tuning value, from data/config.json: each with value, min, max and step.
// The tweak panel is on the dev server only: no build has it.
import data from '../data/config.json';

export const CONFIG = data;

type Keys = { [K in keyof typeof data]: (typeof data)[K] extends { value: number } ? K : never }[keyof typeof data];

/** The live value of a tuning entry: tune.walk_speed. */
export const tune = new Proxy({} as Record<Keys, number>, { get: (_, k) => (CONFIG as unknown as Record<string, { value: number }>)[k as string].value });

if (import.meta.env.DEV) await import('./dev/tune');
