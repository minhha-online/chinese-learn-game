import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { addScene, addedProp, isAdded, sceneHost, type Scene } from '../../src/world/scenes';

const log: string[] = [];
const scene = (name: Scene['name'], prop: string): Scene => ({ name, build: () => { log.push(`build ${name}`); return new THREE.Group(); },
  prop: w => w === prop ? new THREE.Group() : null, run: () => log.push(`run ${name}`), cleanup: () => log.push(`cleanup ${name}`) });
const A = scene('s900_quay', 's900_crate'), B = scene('s901_hill', 's901_kite');

describe('scenery a stage brings with it', () => {
  it('has names that begin with the stage', () => {
    expect([isAdded('s94_harbour'), isAdded('stop'), isAdded('sorting'), isAdded('seasons')]).toEqual([true, false, false, false]);
    expect(() => addScene({ ...A, name: 'harbour' as Scene['name'] })).toThrow();
  });
  it('is installed once, and no other may take its name', () => {
    addScene(A); addScene(A); addScene(B);
    expect(() => addScene({ ...A })).toThrow(/Two scenes/);
  });
  it('finds a prop, also a numbered copy of it', () => {
    expect(addedProp('s900_crate2')).toBeInstanceOf(THREE.Group);
    expect(addedProp('s901_kite')).toBeInstanceOf(THREE.Group);
    expect(() => addedProp('s900_boat')).toThrow();
  });
  it('builds at the first visit, shows one at a time and cleans up on leaving', () => {
    const parent = new THREE.Group(), show = sceneHost(parent);
    log.length = 0; show('field', 0); expect(log).toEqual([]);
    show('s900_quay', 1); show('s900_quay', 2); show('s901_hill', 3);
    expect(log).toEqual(['build s900_quay', 'run s900_quay', 'run s900_quay', 'cleanup s900_quay', 'build s901_hill', 'run s901_hill']);
    expect(parent.children.map(c => c.visible)).toEqual([false, true]);
    log.length = 0; show('field', 4); show('field', 5); show('s900_quay', 6);
    expect(log).toEqual(['cleanup s901_hill', 'run s900_quay']);
  });
});
