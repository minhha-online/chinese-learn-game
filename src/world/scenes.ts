// Scenery a stage brings with it: its scene and its props, installed by name. world/picnic.ts shows it, so a new scene
// needs no line there. It imports no stage and no other scenery.
import * as THREE from 'three';

/** Names of added scenery begin with the stage's number, so two stages can never take the same one: s94_harbour. */
export type Added = `s${number}_${string}`;
export const isAdded = (name: string): name is Added => /^s\d+_/.test(name);

export interface Scene {
  /** What scenery.now says while the player is there. */
  name: Added;
  /** Makes the scene, at the first visit. */
  build: () => THREE.Group;
  /** The model of one of the scene's own props, or nothing if the name is not one of them. */
  prop?: (name: string) => THREE.Group | null | undefined;
  /** Every frame the scene is shown. t: seconds. */
  run?: (root: THREE.Group, t: number) => void;
  /** When the player has left the scene: put back whatever run changed. */
  cleanup?: (root: THREE.Group) => void;
}

const scenes = new Map<Added, Scene>();
/** Installs a scene. Installing the same one again does nothing; another one under a taken name is a mistake. */
export function addScene(scene: Scene): void {
  if (!isAdded(scene.name)) throw new Error(`An added scene's name begins with its stage, like s94_: ${String(scene.name)}`);
  const old = scenes.get(scene.name);
  if (old && old !== scene) throw new Error(`Two scenes are called ${scene.name}`);
  scenes.set(scene.name, scene);
}

/** A prop of an added scene. A copy has a number at its end (s94_crate2), which the scene does not see. */
export function addedProp(name: string): THREE.Group {
  const what = name.replace(/\d+$/, '');
  for (const s of scenes.values()) { const g = s.prop?.(what); if (g) return g; }
  throw new Error(`No installed scene has a prop called ${name}`);
}

/** Shows the added scene that is wanted now, and none of the others, inside parent. */
export function sceneHost(parent: THREE.Object3D): (now: string, t: number) => void {
  const built = new Map<Added, THREE.Group>();
  let shown: Added | null = null;
  return (now, t) => {
    const scene = isAdded(now) ? scenes.get(now) : undefined;
    if (shown && shown !== scene?.name) { const root = built.get(shown)!; root.visible = false; scenes.get(shown)!.cleanup?.(root); shown = null; }
    if (!scene) return;
    let root = built.get(scene.name);
    if (!root) { root = scene.build(); built.set(scene.name, root); parent.add(root); }
    root.visible = true; shown = scene.name; scene.run?.(root, t);
  };
}
