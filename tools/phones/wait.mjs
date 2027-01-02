export const sleep = ms => new Promise(done => setTimeout(done, ms));
/** Asks again until the answer is good, and says what was waited for when it never is. */
export async function until(ask, good, ms, what) {
  const end = Date.now() + ms;
  let last;
  for (;;) {
    try { const a = await ask(); if (good(a)) return a; last = JSON.stringify(a)?.slice(0, 400); } catch (e) { last = e.message; }
    if (Date.now() > end) throw new Error(`Waited ${ms / 1000} s for ${what}. Last: ${last}`);
    await sleep(700);
  }
}
