// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does using Chinese to solve small story problems feel like play rather than a quiz?
// Date: 2026-12-29
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  stroke_leniency: { value: 1, min: 0.5, max: 2, step: 0.05 },    // how rough a stroke may be; higher forgives more
  hint_after: { value: 2, min: 1, max: 5, step: 1 },              // misses on one stroke before it is shown
  guide_fades_at: { value: 2, min: 1, max: 5, step: 1 },          // writing score at which the outline disappears
  gate_burn: { value: 95, min: 30, max: 240, step: 5 },           // seconds for a full lamp to burn out in stage 3
  boss_burn: { value: 80, min: 30, max: 240, step: 5 },           // the same, against the Word-Eater
  boss_rounds: { value: 8, min: 3, max: 14, step: 1 },            // words in its belly
  memory_strokes: { value: 6, min: 2, max: 14, step: 1 },         // longest character the boss asks for from memory
  miss_cost: { value: 0.12, min: 0, max: 0.5, step: 0.01 },       // lamp lost for a wrong answer
  hit_gain: { value: 0.1, min: 0, max: 0.5, step: 0.01 },         // lamp won back for a right one
  camp_orders: { value: 5, min: 1, max: 10, step: 1 },            // ghosts served in one camp
  oil_gain: { value: 0.04, min: 0, max: 0.2, step: 0.01 },        // lamp oil for each clean camp order
  oil_max: { value: 0.4, min: 0, max: 1, step: 0.05 },            // most oil carried into the boss fight
  voice_rate: { value: 0.85, min: 0.5, max: 1.3, step: 0.05 },    // speed of the Chinese voice
  slow_rate: { value: 0.55, min: 0.3, max: 1, step: 0.05 },       // speed after pressing Slow
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
};
