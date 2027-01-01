// Two of the props as Three.js groups, and what puts them out and takes them away (U05). Each prop owns its geometries and
// materials, so removing it frees them; it adds no collision, target or listener, and never draws a character.
import * as THREE from 'three';
import type { Shown } from './milestones';

const COLOR = { stem: 0x3f8f5a, gold: 0xf2b32c, rose: 0xff7fb0, cream: 0xfff1cf, red: 0xd8342b, wood: 0x8a4a1c, jade: 0x1f9d7a };

interface Owned { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] }
function kit(owned: Owned): { mesh: (g: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => THREE.Mesh; geo: <G extends THREE.BufferGeometry>(x: G) => G; mat: (color: number, glow?: number) => THREE.Material } {
  return {
    geo: x => { owned.geometries.push(x); return x; },
    mat: (color, glow = 0) => { const m = new THREE.MeshToonMaterial({ color, emissive: glow ? color : 0, emissiveIntensity: glow }); owned.materials.push(m); return m; },
    mesh: (g, geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; },
  };
}

/** Two beds of flowers at the well's sides (radius in metres): the front, where the player comes from, stays clear, and a bed
 *  behind the well would be hidden by it. */
function flowers(owned: Owned, low: boolean): THREE.Group {
  const k = kit(owned), g = new THREE.Group(), n = low ? 6 : 12, radius = 2.25;
  const stem = k.geo(new THREE.CylinderGeometry(.025, .025, .3, 5)), head = k.geo(new THREE.SphereGeometry(.1, 7, 5));
  const leaf = k.mat(COLOR.stem), heads = [k.mat(COLOR.gold), k.mat(COLOR.rose), k.mat(COLOR.cream)];
  for (let i = 0; i < n; i++) {
    const half = n / 2, a = (i < half ? 1 : -1) * Math.PI * (.3 + .4 * (i % half) / (half - 1)), r = radius + (i % 2) * .28, x = Math.sin(a) * r, z = Math.cos(a) * r;
    k.mesh(g, stem, leaf, x, .15, z);
    k.mesh(g, head, heads[i % 3], x, .33, z);
  }
  return g;
}
/** A striped awning on two poles over a stall, with a lantern. It stands above head height. */
function awning(owned: Owned, low: boolean): THREE.Group {
  const k = kit(owned), g = new THREE.Group(), pole = k.geo(new THREE.CylinderGeometry(.05, .05, 2.5, 6)), strip = k.geo(new THREE.BoxGeometry(.4, .07, 1.1)), wood = k.mat(COLOR.wood);
  for (const x of [-1.2, 1.2]) k.mesh(g, pole, wood, x, 1.25, .55);
  const cloth = [k.mat(COLOR.red), k.mat(COLOR.cream)];
  for (let i = 0; i < 6; i++) k.mesh(g, strip, cloth[i % 2], -1 + i * .4, 2.55, .15).rotation.x = .28;
  if (!low) {
    const body = k.geo(new THREE.SphereGeometry(.18, 10, 8)), cap = k.geo(new THREE.CylinderGeometry(.09, .09, .06, 8));
    const lamp = k.mat(COLOR.red, .35), gold = k.mat(COLOR.gold);
    k.mesh(g, body, lamp, 1.2, 2.05, .75).scale.y = 1.15;
    for (const y of [1.84, 2.26]) k.mesh(g, cap, gold, 1.2, y, .75);
  }
  return g;
}
const MODELS: Record<string, (owned: Owned, low: boolean) => THREE.Group> = { well_flowers: flowers, market_awning: awning };
export const hasModel = (id: string): boolean => id in MODELS;

interface Placed { group: THREE.Group; owned: Owned; key: string; arrived: number | null; arriving: boolean }
export const ARRIVAL = 1.2;

/** Keeps the scene's props as the projection says. anchors: where each anchor is now; a prop with none is left out. */
export function restorer(parent: THREE.Object3D, anchors: Readonly<Record<string, readonly [number, number, number?]>>) {
  const placed = new Map<string, Placed>();
  const drop = (id: string): void => {
    const p = placed.get(id)!;
    parent.remove(p.group);
    for (const x of [...p.owned.geometries, ...p.owned.materials]) x.dispose();
    placed.delete(id);
  };
  return {
    /** Applies a projection. Doing it twice changes nothing. */
    show(list: readonly Shown[]): void {
      const want = new Map(list.filter(s => hasModel(s.id) && anchors[s.anchor]).map(s => [s.id, s]));
      for (const [id, p] of [...placed]) if (want.get(id)?.detail !== p.key) drop(id);
      for (const [id, s] of want) {
        const old = placed.get(id);
        // An arrival under way is not restarted, and one no longer asked for is finished at once.
        if (old) { if (!s.arrive && old.arriving) { old.arriving = false; old.group.scale.setScalar(1); } continue; }
        const owned: Owned = { geometries: [], materials: [] }, group = MODELS[id](owned, s.detail === 'low'), [x, z, turn = 0] = anchors[s.anchor];
        group.name = `restoration:${id}`; group.position.set(x, 0, z); group.rotation.y = turn;
        if (s.arrive) group.scale.setScalar(.01);
        parent.add(group);
        placed.set(id, { group, owned, key: s.detail, arrived: null, arriving: s.arrive });
      }
    },
    /** Moves arrivals on. t: seconds from the caller's own clock. Returns the IDs that have just finished arriving. */
    run(t: number): string[] {
      const done: string[] = [];
      for (const [id, p] of placed) {
        if (!p.arriving) continue;
        p.arrived ??= t;
        const at = Math.min(1, (t - p.arrived) / ARRIVAL);
        p.group.scale.setScalar(Math.max(.01, 1 - (1 - at) ** 3));
        if (at === 1) { p.arriving = false; done.push(id); }
      }
      return done;
    },
    /** What is held now, for the checks and the budget. */
    owned(): { props: number; geometries: number; materials: number; meshes: number; triangles: number } {
      let geometries = 0, materials = 0, meshes = 0, triangles = 0;
      for (const p of placed.values()) { geometries += p.owned.geometries.length; materials += p.owned.materials.length; p.group.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { meshes++; triangles += (m.geometry.index ?? m.geometry.attributes.position).count / 3; } }); }
      return { props: placed.size, geometries, materials, meshes, triangles };
    },
    /** On leaving the scene or changing learner. */
    dispose(): void { for (const id of [...placed.keys()]) drop(id); },
  };
}
