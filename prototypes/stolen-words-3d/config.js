// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does walking a 3D world make using Chinese more fun, or only slower?
// Date: 2026-12-29
// Every tuning value lives here, each with value, min, max and step, read live through tune.<name>.
window.CONFIG = {
  seed: 7, // places the trees; every random call reads rng()
  walk_speed: { value: 6.2, min: 2, max: 14, step: 0.2 },         // metres a second
  turn_speed: { value: 12, min: 3, max: 30, step: 1 },            // how fast Wukong faces where he goes
  camera_distance: { value: 9.2, min: 4, max: 16, step: 0.5 },    // metres behind
  camera_height: { value: 0.34, min: 0.15, max: 1.2, step: 0.02 },// radians above the ground
  camera_follow: { value: 1.3, min: 0, max: 5, step: 0.1 },       // how eagerly it swings behind you
  friend_gap: { value: 1.5, min: 0.8, max: 3, step: 0.05 },       // metres between friends, side by side
  stroke_leniency: { value: 1, min: 0.5, max: 2, step: 0.05 },    // how rough a stroke may be
  hint_after: { value: 2, min: 1, max: 5, step: 1 },              // misses on a stroke before it is shown
  guide_fades_at: { value: 2, min: 1, max: 5, step: 1 },          // writing score at which the outline disappears
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
};
