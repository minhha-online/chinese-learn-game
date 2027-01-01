// One small scene drawn at each preset. The label is page text, so it stays sharp at all of them.
import * as THREE from 'three';
import { QUALITIES, effectsRandom, graphics, type Quality } from '../../../../src/upgrades/mobile/presets';

const box = document.querySelector('#box')!, said = document.querySelector('#said')!, nav = document.querySelector('nav')!;
let renderer: THREE.WebGLRenderer | null = null, world: THREE.Scene, camera: THREE.PerspectiveCamera, lost = false;

function show(quality: Quality): void {
  const g = graphics(quality, { devicePixelRatio, small: innerWidth < 640 });
  // The old renderer gives back what it holds; its canvas goes, and its events are no longer heeded.
  renderer?.dispose(); lost = false;
  const canvas = document.createElement('canvas');
  box.querySelector('canvas')!.replaceWith(canvas);
  renderer = new THREE.WebGLRenderer({ canvas, antialias: g.antialias, preserveDrawingBuffer: true });
  renderer.setPixelRatio(g.pixelRatio);
  renderer.setSize(canvas.clientWidth, 320, false);
  renderer.shadowMap.enabled = g.shadows;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!canvas.isConnected) return; lost = true; said.textContent = 'Graphics context lost; waiting.'; });
  canvas.addEventListener('webglcontextrestored', () => { if (!canvas.isConnected) return; lost = false; draw(); });
  world = new THREE.Scene(); world.background = new THREE.Color(0x9fd3e8);
  camera = new THREE.PerspectiveCamera(40, canvas.clientWidth / 320, .1, 60); camera.position.set(0, 5, 10); camera.lookAt(0, .5, 0);
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(4, 8, 5); sun.castShadow = g.shadows; world.add(sun, new THREE.HemisphereLight(0xfff1cf, 0x4a2412, 1.4));
  const add = (geo: THREE.BufferGeometry, color: number, x: number, y: number, z: number): void => { const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; world.add(m); };
  const ground = new THREE.BoxGeometry(14, .2, 10); add(ground, 0x8f7a63, 0, -.1, 0);
  for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(.5, .6, 1 + i % 3 * .5, 20), [0xd8342b, 0x1f9d7a, 0xf2b32c][i % 3], -4 + i * 1.6, .6, i % 2 ? -1.5 : .5);
  const random = effectsRandom(7), petals = Math.round(300 * g.effects), petal = new THREE.SphereGeometry(.05, 6, 4);
  for (let i = 0; i < petals; i++) add(petal, 0xff7fb0, random() * 12 - 6, random() * 4 + .3, random() * 8 - 4);
  draw();
  said.textContent = `${quality}: pixel ratio ${g.pixelRatio}, antialias ${g.antialias ? 'on' : 'off'}, shadows ${g.shadows ? 'on' : 'off'}, ${petals} petals, ${renderer.info.render.calls} draw calls`;
  document.body.dataset.quality = quality; document.body.dataset.pixels = String(canvas.width);
  for (const b of nav.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.textContent === quality));
}
function draw(): void { if (!lost) renderer!.render(world, camera); }
for (const q of QUALITIES) { const b = document.createElement('button'); b.textContent = q; b.onclick = () => show(q); nav.append(b); }
show('standard');
