// A world that remembers (U05): the same earned things give the same scene, nothing is lost, and leaving frees everything.
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { MILESTONES, MURAL_WORDS, fromRetained, project, remember, type Mode, type Scene } from '../../../../src/upgrades/restoration/milestones';
import { ARRIVAL, hasModel, restorer } from '../../../../src/upgrades/restoration/props';

const ALL = MILESTONES.map(m => m.requires);
const square = (more: Partial<Scene> = {}): Scene => ({ region: 'square', mode: 'explore', seen: [], ...more });
const ids = (list: { id: string }[]) => list.map(x => x.id);
const ANCHORS = { 'square.well': [0, 0], 'square.bunStall': [-5.6, 4.4, .7] } as const;

describe('which props show', () => {
  it('has the eight of the brief, each with a way to show less', () => {
    expect(MILESTONES).toHaveLength(8);
    for (const m of MILESTONES) expect([m.label.vi, m.label.en, m.low.vi, m.low.en, m.anchor, m.limit].every(Boolean), m.id).toBe(true);
  });
  it('a new learner sees none; earned ones only in their region', () => {
    expect(project([], square())).toEqual([]);
    expect(ids(project(ALL, square()))).toEqual(['well_flowers', 'market_awning', 'village_mural']);
    expect(ids(project(ALL, square({ region: 'station' })))).toEqual(['repaired_station']);
  });
  it('is the same however often and in whatever order the achievements arrive', () => {
    const once = project(['earned.well_flowers', 'earned.market_awning'], square());
    expect(project(['earned.market_awning', 'earned.well_flowers', 'earned.well_flowers'], square())).toEqual(once);
    expect(remember(['earned.well_flowers'], ['earned.well_flowers', 'earned.market_awning'])).toEqual(['earned.market_awning', 'earned.well_flowers']);
  });
  it('keeps what was earned when the count later falls, and gives the mural at its threshold', () => {
    const earned = remember([], fromRetained(MURAL_WORDS));
    expect(remember(earned, fromRetained(3))).toEqual(['earned.village_mural']);
    expect(fromRetained(MURAL_WORDS - 1)).toEqual([]);
  });
  it.each<[Mode, string[]]>([['answer', ['well_flowers']], ['flashback', []], ['puzzle', ['well_flowers']], ['replay', ['market_awning']], ['cinematic', ['well_flowers', 'market_awning', 'village_mural']]])('in %s the story wins', (mode, want) => {
    const list = project(ALL, square({ mode }));
    expect(ids(list)).toEqual(want);
    expect(list.some(x => x.arrive)).toBe(false);
  });
  it('ninety days later it is the same decoration: nothing depends on the date', () => {
    const first = project(ALL, square({ seen: ALL }));
    vi.useFakeTimers(); vi.setSystemTime(Date.now() + 90 * 86400000);
    expect(project(ALL, square({ seen: ALL }))).toEqual(first);
    vi.useRealTimers();
  });
  it('asks for one arrival, once, and none with motion reduced', () => {
    expect(project(ALL, square()).map(x => x.arrive)).toEqual([true, false, false]);
    expect(project(ALL, square({ seen: ['earned.well_flowers'] })).map(x => x.arrive)).toEqual([false, true, false]);
    expect(project(ALL, square({ seen: ALL })).some(x => x.arrive)).toBe(false);
    expect(project(ALL, square({ reducedMotion: true })).some(x => x.arrive)).toBe(false);
  });
});

describe('putting them out', () => {
  it('mounting and leaving many times returns everything to nothing', () => {
    const parent = new THREE.Group(), r = restorer(parent, ANCHORS), freed: unknown[] = [];
    let first;
    for (let round = 0; round < 10; round++) {
      r.show(project(ALL, square())); r.show(project(ALL, square()));
      first ??= r.owned();
      expect(r.owned()).toEqual(first);
      expect(parent.children).toHaveLength(2);
      parent.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.addEventListener('dispose', () => freed.push(m)); });
      r.dispose();
      expect([r.owned(), parent.children.length]).toEqual([{ props: 0, geometries: 0, materials: 0, meshes: 0, triangles: 0 }, 0]);
    }
    expect(freed.length).toBeGreaterThan(0);
  });
  it('stays inside its budget, with less in reduced detail, and no prop without an anchor', () => {
    const r = restorer(new THREE.Group(), ANCHORS);
    for (const detail of [false, true]) for (const m of MILESTONES.filter(x => hasModel(x.id))) {
      r.show(project([m.requires], square({ region: m.region, reducedDetail: detail })));
      expect(r.owned().meshes, m.id).toBeLessThanOrEqual(m.cost.meshes);
      expect(r.owned().triangles, m.id).toBeLessThanOrEqual(m.cost.triangles);
      r.show([]);
    }
    r.show(project(ALL, square())); const full = r.owned().meshes;
    r.show(project(ALL, square({ reducedDetail: true }))); expect(r.owned().meshes).toBeLessThan(full);
    const none = restorer(new THREE.Group(), {});
    none.show(project(ALL, square())); expect(none.owned().props).toBe(0);
  });
  it('an arrival grows once, finishes, and is cut short when the scene no longer wants it', () => {
    const parent = new THREE.Group(), r = restorer(parent, ANCHORS);
    r.show(project(['earned.well_flowers'], square()));
    const g = parent.children[0];
    expect(g.scale.x).toBeLessThan(.1);
    expect(r.run(10)).toEqual([]);
    expect(r.run(10.01 + ARRIVAL)).toEqual(['well_flowers']);
    expect([g.scale.x, r.run(20)]).toEqual([1, []]);
    r.dispose(); r.show(project(['earned.well_flowers'], square()));
    r.show(project(['earned.well_flowers'], square({ mode: 'puzzle' })));
    expect(parent.children[0].scale.x).toBe(1);
  });
});
