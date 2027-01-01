// A place to look at the two prototype props on their own: a stand-in well and stall, not the game's square.
import * as THREE from 'three';
import { project, type Scene } from '../../../src/upgrades/restoration/milestones';
import { restorer } from '../../../src/upgrades/restoration/props';

const HAVE = ['earned.well_flowers', 'earned.market_awning'];
const STATES: Record<string, { earned: string[]; scene: Partial<Scene>; night?: boolean }> = {
  locked: { earned: [], scene: {} },
  new: { earned: HAVE, scene: {} },
  earned: { earned: HAVE, scene: { seen: HAVE } },
  replay: { earned: HAVE, scene: { seen: HAVE, mode: 'replay' } },
  night: { earned: HAVE, scene: { seen: HAVE }, night: true },
  low: { earned: HAVE, scene: { seen: HAVE, reducedDetail: true, reducedMotion: true } },
};

const canvas = document.querySelector('canvas')!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
const world = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, .1, 60);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(3, 8, 6);
const sky = new THREE.HemisphereLight(0xfff1cf, 0x4a2412, 1.4);
world.add(sun, sky);

// Stand-ins: a ground, a ring for the well and a counter for the stall, where the game has its own.
const stand = (geo: THREE.BufferGeometry, color: number, x: number, y: number, z: number, rx = 0): void => { const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.x = rx; world.add(m); };
stand(new THREE.CircleGeometry(12, 40), 0x8f7a63, 0, 0, 0, -Math.PI / 2);
stand(new THREE.CylinderGeometry(1.25, 1.3, .9, 16, 1, true), 0xa39db8, -2, .45, 0);
stand(new THREE.BoxGeometry(2.2, .9, .8), 0x8a4a1c, 2.4, .45, 0);

const restore = restorer(world, { 'square.well': [-2, 0], 'square.bunStall': [2.4, 0] });
let seen: string[] = [];
const nav = document.querySelector('nav')!, said = document.querySelector('#said')!;

function choose(name: string): void {
  const s = STATES[name];
  restore.dispose();
  seen = [...(s.scene.seen ?? [])];
  const show = project(s.earned, { region: 'square', mode: 'explore', ...s.scene, seen });
  restore.show(show);
  sun.intensity = s.night ? .35 : 2.2; sky.intensity = s.night ? .6 : 1.4;
  world.background = new THREE.Color(s.night ? 0x141033 : 0x9fd3e8);
  said.textContent = show.map(x => x.label.vi).join(' · ') || 'Chưa có gì được khôi phục.';
  for (const b of nav.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.textContent === name));
  document.body.dataset.state = name;
}
for (const name of Object.keys(STATES)) {
  const b = document.createElement('button');
  b.textContent = name; b.onclick = () => choose(name); nav.append(b);
}

function size(): void {
  const w = canvas.clientWidth, h = Math.round(Math.min(w * .9, innerHeight * .65));
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h, false); canvas.style.height = `${h}px`;
  camera.aspect = w / h;
  // Far enough back that both stand-ins fit on an upright phone.
  const back = Math.max(8.5, 13.5 / camera.aspect);
  camera.position.set(0, back * .5, back); camera.lookAt(0, .8, 0);
  camera.updateProjectionMatrix();
}
addEventListener('resize', size);
size(); choose('locked');
renderer.setAnimationLoop(ms => {
  const done = restore.run(ms / 1000);
  for (const id of done) seen.push(`earned.${id}`);
  renderer.render(world, camera);
  const o = restore.owned();
  Object.assign(document.body.dataset, { props: o.props, meshes: o.meshes, seen: seen.join(' '), geometries: renderer.info.memory.geometries });
});
