// The eight accomplishments the world can remember, and which of them show now (docs/upgrades/world.md, U05). Pure.
// It is handed earned IDs; it never decides from a passing estimate that something was earned, and never takes one back.

export interface Both { vi: string; en: string }
export type Region = 'square' | 'market' | 'restaurant' | 'park' | 'station' | 'fair' | 'dock';
/** What the scene is doing. A flashback shows the story as it was; while the player answers, it is as in a puzzle and nothing moves. */
export type Mode = 'explore' | 'puzzle' | 'answer' | 'flashback' | 'replay' | 'cinematic';

export interface Milestone {
  id: string;
  /** The earned ID that shows it. */
  requires: string;
  region: Region;
  /** A named point in the region; the integration gives it a place. */
  anchor: string;
  label: Both;
  /** Modes it stays away in, besides flashback, which hides everything. */
  hiddenIn: readonly Mode[];
  /** A ceiling to keep the model under. */
  cost: { meshes: number; triangles: number };
  /** What is shown with reduced detail. */
  low: Both;
  /** The brief's limit, for whoever attaches it. */
  limit: string;
}

const M = (id: string, region: Region, anchor: string, vi: string, en: string, lowVi: string, lowEn: string, limit: string, hiddenIn: readonly Mode[] = [], meshes = 24, triangles = 2000): Milestone =>
  ({ id, requires: `earned.${id}`, region, anchor, label: { vi, en }, low: { vi: lowVi, en: lowEn }, limit, hiddenIn, cost: { meshes, triangles } });

export const MILESTONES: readonly Milestone[] = [
  M('well_flowers', 'square', 'square.well', 'Hoa bên giếng', 'Flowers by the well', 'vài bông hoa', 'a few blooms', 'Keep the dry and half-filled well of the tutorial and any replay.', ['replay'], 40, 2400),
  M('market_awning', 'square', 'square.bunStall', 'Mái che và đèn lồng ở quầy', 'An awning and lantern at the stall', 'mái che, không đèn', 'the awning without its lantern', 'Keep item labels and sign tests visible.', ['puzzle'], 16, 1500),
  M('restaurant_sign', 'restaurant', 'restaurant.door', 'Biển hiệu quán ăn', 'The restaurant sign', 'biển trơn', 'a plain board', 'Show only in an unlocked area. No text that answers a question.'),
  M('animal_trail', 'park', 'park.path', 'Dấu chân thú', 'An animal trail', 'ba dấu chân', 'three prints', 'Cosmetic until the destination exists.'),
  M('repaired_station', 'station', 'station.platform', 'Ga tàu đã sửa', 'The repaired station', 'ghế đã sửa', 'the mended bench', 'No new story shortcut.'),
  M('weather_banner', 'fair', 'fair.pole', 'Cờ thời tiết', 'A weather banner', 'cờ một màu', 'a one-colour flag', 'Keep scene lighting and answer contrast.', ['puzzle']),
  M('merchant_seal', 'dock', 'dock.desk', 'Con dấu thương nhân', "The merchant's seal", 'con dấu trơn', 'a plain seal', 'No currency or paid rewards.'),
  M('village_mural', 'square', 'square.wall', 'Bức tranh làng được khôi phục', 'The restored village mural', 'tranh đơn sắc', 'a one-colour painting', 'Shown once as new; never removed after later forgetting. Pilot threshold: 100 retained words.', ['puzzle', 'replay']),
];

/** The number of retained words the mural asks for. A pilot value. */
export const MURAL_WORDS = 100;
/** What was earned before, plus what is earned now. Nothing is ever removed. */
export const remember = (before: readonly string[], now: readonly string[]): string[] => [...new Set([...before, ...now])].sort();
/** The IDs a verified count of retained words earns. */
export const fromRetained = (retained: number, threshold = MURAL_WORDS): string[] => retained >= threshold ? ['earned.village_mural'] : [];

export interface Scene {
  region: Region;
  mode: Mode;
  /** Earned IDs whose arrival has already been shown. */
  seen: readonly string[];
  reducedDetail?: boolean;
  reducedMotion?: boolean;
}
export interface Shown { id: string; anchor: string; label: Both; detail: 'full' | 'low'; /** Play its arrival. */ arrive: boolean }

/** The props of a scene, in the catalogue's order. At most one arrival is asked for at a time. */
export function project(earned: Iterable<string>, scene: Scene): Shown[] {
  if (scene.mode === 'flashback') return [];
  const quiet: Mode = scene.mode === 'answer' ? 'puzzle' : scene.mode;
  const have = new Set(earned), seen = new Set(scene.seen);
  let arrived = false;
  return MILESTONES.filter(m => m.region === scene.region && have.has(m.requires) && !m.hiddenIn.includes(quiet)).map(m => {
    const arrive = !arrived && scene.mode === 'explore' && !scene.reducedMotion && !seen.has(m.requires);
    arrived ||= arrive;
    return { id: m.id, anchor: m.anchor, label: m.label, detail: scene.reducedDetail ? 'low' : 'full', arrive };
  });
}
