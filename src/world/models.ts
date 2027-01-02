import { FONT } from '../fonts';
import * as THREE from 'three';
import { HZ } from '../content/content';
import type { Loose } from '../game/types';
// Every figure, building and prop, modelled in code. Units are metres; figures face +z.
const C = { ink: 0x2a0c18, gold: 0xf2b32c, jade: 0x1f9d7a, verm: 0xd8342b, skin: 0xf6c49a, wood: 0x8a4a1c, dark: 0x4a2412, cream: 0xfff1cf, stone: 0xa39db8, blue: 0x2c6fa8, water: 0x46b5e8 };
const ramp = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 185, 185, 185, 255, 235, 235, 235, 255, 255, 255, 255, 255]), 4, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const mats = new Map<string, THREE.MeshToonMaterial>();
/** One shared toon material per colour (and texture), so the whole village stays cheap to draw. */
function mat(color: number, o: Loose = {}): THREE.MeshToonMaterial { const k = color + JSON.stringify(o.k || '') + (o.glow || '') + (o.side || ''); if (!mats.has(k)) mats.set(k, new THREE.MeshToonMaterial({ color, gradientMap: ramp, map: o.map || null, emissive: o.glow ? color : 0, emissiveIntensity: o.glow || 0, side: o.side || THREE.FrontSide })); return mats.get(k)!; }
function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, rx = 1, ry = 1) { const a = document.createElement('canvas'); a.width = w; a.height = h; draw(a.getContext('2d')!, w, h); const t = new THREE.CanvasTexture(a); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; }
const edge = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
edge.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * 0.022;'); };
let outlined = false; // figures get a dark cut edge, like the puppets
function M(parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material | number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: number | number[] = 1): THREE.Mesh<THREE.BufferGeometry, Loose> {
  const o = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); Array.isArray(s) ? o.scale.set(s[0], s[1], s[2]) : o.scale.setScalar(s); o.castShadow = o.receiveShadow = true; parent.add(o);
  if (outlined) { const e = new THREE.Mesh(geo, edge); e.userData.edge = true; o.add(e); } return o;
}
const paintMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
/** Joins the still parts inside each joint into one mesh per material, plain colours together, so a figure costs a few draws and not eighty.
 *  What was joined before keeps its colours. */
function bake<T extends THREE.Object3D>(root: T): T {
  root.updateMatrixWorld(true); const groups: THREE.Object3D[] = []; root.traverse((o: Loose) => { if (o.isGroup && !o.userData.live) groups.push(o); });
  for (const g of groups) { const parts = new Map<string, Loose>(), inv = g.matrixWorld.clone().invert(), gone: THREE.Object3D[] = [];
    const visit = (o: THREE.Object3D): void => { for (const c of o.children as Loose[]) { if (c.isGroup || c.userData.live || c.isInstancedMesh) continue; if (c.isMesh) { const m = c.material, plain = m === paintMat || m.isMeshToonMaterial && !m.map && !m.emissiveIntensity && m.side === THREE.FrontSide, k = (plain ? 'plain' : m.uuid) + c.castShadow; if (!parts.has(k)) parts.set(k, { m: plain ? paintMat : m, plain, cast: c.castShadow, recv: c.receiveShadow, list: [] }); parts.get(k).list.push([c, inv.clone().multiply(c.matrixWorld)]); if (o === g) gone.push(c); } visit(c); } }; visit(g);
    for (const c of gone) g.remove(c);
    for (const p of parts.values()) { const geos = p.list.map(([c, mx]: Loose) => (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()).applyMatrix4(mx)), n = geos.reduce((a: number, q: Loose) => a + q.attributes.position.count, 0), out = new THREE.BufferGeometry(); for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]] as [string, number][]) { const a = new Float32Array(n * size); let at = 0; for (const q of geos) { if (q.attributes[name]) a.set(q.attributes[name].array, at); at += q.attributes.position.count * size; } out.setAttribute(name, new THREE.BufferAttribute(a, size)); }
      if (p.plain) { const a = new Float32Array(n * 3); let at = 0; p.list.forEach(([c]: Loose, i: number) => { const k = c.material.color, had = geos[i].attributes.color; if (had) { a.set(had.array, at); at += had.array.length; return; } for (let v = geos[i].attributes.position.count; v--;) { a[at++] = k.r; a[at++] = k.g; a[at++] = k.b; } }); out.setAttribute('color', new THREE.BufferAttribute(a, 3)); } const mesh = new THREE.Mesh(out, p.m); mesh.castShadow = p.cast; mesh.receiveShadow = p.recv; g.add(mesh); } }
  return root;
}
const G = (parent: THREE.Object3D, x = 0, y = 0, z = 0): Loose => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const geos = new Map<string, Loose>(), geo = (k: string, f: () => Loose): Loose => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
const ball = (r = 1, d = 20) => geo('b' + r + d, () => new THREE.SphereGeometry(r, d, Math.ceil(d * .7)));
const tube = (a: number, b: number, h: number, n = 16) => geo('c' + [a, b, h, n], () => new THREE.CylinderGeometry(a, b, h, n));
const cone = (r: number, h: number, n = 16) => geo('k' + [r, h, n], () => new THREE.ConeGeometry(r, h, n));
const box = (x: number, y: number, z: number) => geo('x' + [x, y, z], () => new THREE.BoxGeometry(x, y, z));
const pill = (r: number, h: number) => geo('p' + [r, h], () => new THREE.CapsuleGeometry(r, h, 6, 14));
const ring = (r: number, t: number, n = 28) => geo('t' + [r, t, n], () => new THREE.TorusGeometry(r, t, 8, n));
const lathe = (k: string, pts: number[][]) => geo('l' + k, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 24));
const wire = (k: string, pts: number[][], r: number) => geo('w' + k, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), 24, r, 8));

// ---- Cloth patterns, after the perforations of a leather puppet ------------------------------
const cloth = (k: string, base: string, fg: string, kind: string, rx = 4, ry = 2) => mat(0xffffff, { k, map: geo('tx' + k, () => canvasTex(64, 64, c => {
  c.fillStyle = base; c.fillRect(0, 0, 64, 64); c.fillStyle = c.strokeStyle = fg; c.lineWidth = 5;
  if (kind === 'grid') { c.strokeRect(0, 0, 64, 64); c.beginPath(); c.moveTo(32, 20); c.lineTo(42, 32); c.lineTo(32, 44); c.lineTo(22, 32); c.fill(); }
  if (kind === 'petal') for (const [x, y] of [[16, 16], [48, 48]]) for (let i = 0; i < 5; i++) { c.save(); c.translate(x, y); c.rotate(i * 1.2566); c.beginPath(); c.ellipse(0, -8, 3.4, 6, 0, 0, 7); c.fill(); c.restore(); }
  if (kind === 'moon') for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.beginPath(); c.arc(16 + x * 32 + y * 10, 14 + y * 32, 10, .2, 2.9); c.stroke(); }
  if (kind === 'tiger') for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(8 + i * 16, 0); c.quadraticCurveTo(18 + i * 16, 30, 6 + i * 16, 52); c.lineWidth = 6; c.stroke(); }
}, rx, ry)) });

// ---- People: a shared body, then what makes each one themselves --------------------------------
function person(o: Loose) {
  outlined = true; const g = new THREE.Group(), j: Loose = { body: G(g) }, b = j.body;
  for (const s of [-1, 1]) { const l = j[s < 0 ? 'legL' : 'legR'] = G(g, s * .16, .55, 0); if (!o.long) M(l, tube(.12, .11, .42), o.legs, 0, -.2, 0); M(l, ball(.16, 14), C.ink, 0, -.46, .07, 0, 0, 0, [.85, .6, 1.35]); }
  M(b, lathe(o.id, o.shape), o.coat, 0, 0, 0);
  if (o.belt) M(b, ring(o.belt[1], .05), o.belt[0], 0, o.belt[2], 0, Math.PI / 2);
  for (const s of [-1, 1]) { const a = j[s < 0 ? 'armL' : 'armR'] = G(b, s * (o.wide || .33), 1.12, .02); a.rotation.z = s * .22; M(a, pill(.105, .26), o.sleeve || o.coat, 0, -.18, 0); M(a, tube(.1, .15, .14), o.cuff, 0, -.38, 0); M(a, ball(.095, 12), o.skin, 0, -.5, 0); }
  const h = j.head = G(b, 0, 1.22, 0); M(h, ball(.36, 26), o.skin, 0, .3, 0, 0, 0, 0, o.head || [1, .96, .95]);
  if (o.eyes !== false) for (const s of [-1, 1]) { const y = o.eyeY || .33, z = o.eyeZ || .32; outlined = false; M(h, ball(.055, 12), 0xffffff, s * .13, y, z, 0, 0, 0, [1.05, 1.25, .5]); M(h, ball(.036, 10), C.ink, s * .125, y, z + .022, 0, 0, 0, [1, 1.35, .6]); M(h, pill(.018, .09), o.brow || C.ink, s * .14, y + .115, z - .01, 0, 0, Math.PI / 2 + s * (o.mood || .18)); outlined = true; }
  g.userData = { j, kind: o.id }; return { g, b, h, j };
}
const slim = [[.001, .5], [.36, .5], [.31, .68], [.26, .88], [.31, 1.08], [.24, 1.22], [.001, 1.25]];
export type Who = 'wukong' | 'pigsy' | 'tripitaka' | 'sandy' | 'villager';
const FIGURES: Record<Who, () => THREE.Group> = {
  wukong() {
    const p = person({ id: 'wukong', shape: slim, coat: cloth('wk', '#d8342b', '#ffd98a', 'petal'), legs: C.gold, cuff: C.gold, sleeve: 0xee7a1f, skin: 0xb8702c, belt: [C.gold, .28, .84], eyeZ: .375, mood: .3 }), { b, h, j } = p;
    M(b, lathe('skirt', [[.27, .86], [.46, .5]]), cloth('tiger', '#f09a2a', '#2a0c18', 'tiger', 5, 1), 0, 0, 0).material.side = THREE.DoubleSide;
    for (const s of [-1, 1]) { M(h, ball(.2, 16), 0xffd9b0, s * .11, .35, .2, 0, 0, 0, [.9, .95, .8]); M(h, ball(.1, 12), 0xffd9b0, s * .37, .32, 0, 0, 0, 0, [.5, 1, 1]); }
    M(h, ball(.2, 16), 0xffd9b0, 0, .2, .24, 0, 0, 0, [1.05, .72, .8]); M(h, ball(.03, 8), C.ink, 0, .26, .405, 0, 0, 0, [1.5, .7, .6]); M(h, wire('smile', [[-.09, .17, .37], [0, .14, .4], [.09, .17, .37]], .014), C.ink);
    M(h, ring(.35, .035), C.gold, 0, .47, 0, Math.PI / 2 - .1); M(h, ball(.07, 12), C.verm, 0, .52, .32);
    for (const s of [-1, 1]) j[s < 0 ? 'plL' : 'plR'] = G(h, s * .1, .6, .05).add(new THREE.Mesh(wire('plume', [[0, 0, 0], [0, .45, -.12], [0, .75, -.55], [0, .6, -1.05]], .032), mat(0x2f8fbf)));
    j.tail = G(b, 0, .62, -.3); M(j.tail, wire('tail', [[0, 0, 0], [0, -.12, -.3], [0, .15, -.55], [0, .45, -.45], [0, .5, -.28]], .045), 0xb8702c);
    const st = j.staff = G(j.armR, .02, -.5, .06); M(st, tube(.032, .032, 1.9, 10), C.verm); M(st, tube(.045, .045, .3, 10), C.gold, 0, .85, 0); M(st, tube(.045, .045, .3, 10), C.gold, 0, -.85, 0); st.rotation.x = .2; return p.g;
  },
  pigsy() {
    const p = person({ id: 'pigsy', wide: .46, shape: [[.001, .42], [.42, .44], [.56, .66], [.52, .9], [.36, 1.14], [.24, 1.24], [.001, 1.26]], coat: cloth('pg', '#23614f', '#8fd0a8', 'moon'), legs: 0x8fd0a8, cuff: C.gold, skin: 0xf2a5a0, belt: [C.gold, .54, .68], eyeZ: .325, eyeY: .37 }), { b, h, j } = p;
    M(b, ball(.44, 22), 0xf7b7ac, 0, .82, .2, 0, 0, 0, [.86, .8, .9]); M(b, ball(.03, 8), 0xc77a78, 0, .8, .6);
    M(h, tube(.13, .16, .2, 18), 0xe88f90, 0, .24, .4, Math.PI / 2); for (const s of [-1, 1]) { M(h, ball(.03, 8), C.ink, s * .05, .25, .5, 0, 0, 0, [.8, 1.3, .4]); j[s < 0 ? 'earL' : 'earR'] = G(h, s * .26, .5, 0); const e = j[s < 0 ? 'earL' : 'earR']; M(e, ball(.24, 18), 0xe88f90, s * .16, -.1, .03, 0, 0, s * .5, [.72, 1.15, .22]); M(e, ball(.17, 16), 0xf9c9bd, s * .16, -.1, .07, 0, 0, s * .5, [.7, 1.1, .16]); }
    M(h, ball(.3, 18), C.ink, 0, .47, -.04, 0, 0, 0, [1, .66, 1]); M(h, ring(.29, .03), C.gold, 0, .47, -.02, Math.PI / 2);
    const r = j.staff = G(j.armR, .03, -.5, .06); M(r, tube(.035, .035, 1.8, 10), C.wood); M(r, box(.62, .09, .09), 0x6f7fae, 0, .92, 0); for (let i = 0; i < 9; i++) M(r, cone(.022, .2, 6), 0xc8d2ef, -.28 + i * .07, .8, .06, Math.PI - .4); r.rotation.x = .15; return p.g;
  },
  tripitaka() {
    const p = person({ id: 'tripitaka', long: 1, wide: .3, shape: [[.001, .06], [.46, .06], [.36, .5], [.27, .92], [.29, 1.1], [.2, 1.24], [.001, 1.26]], coat: cloth('tp', '#c92f3f', '#f2b32c', 'grid', 8, 5), legs: C.cream, cuff: C.gold, sleeve: 0xf0d9a0, skin: 0xfbdcb6, mood: .05 }), { h, j } = p;
    for (const s of [-1, 1]) M(h, ball(.09, 12), 0xfbdcb6, s * .35, .26, 0, 0, 0, 0, [.5, 1.5, .9]); M(h, wire('calm', [[-.05, .16, .325], [0, .145, .335], [.05, .16, .325]], .012), C.verm);
    M(h, tube(.33, .32, .12, 24), C.gold, 0, .52, 0); for (let i = 0; i < 7; i++) { const a = (i - 3) * .55; M(h, ball(.13, 12), i % 2 ? C.gold : C.verm, Math.sin(a) * .29, .74, Math.cos(a) * .29, 0, a, 0, [.85, 1.8 + Number(i === 3) * .4, .3]); } M(h, ball(.26, 16), C.verm, 0, .58, 0, 0, 0, 0, [1, .8, 1]);
    const st = j.staff = G(j.armR, .02, -.5, .06); M(st, tube(.028, .028, 2, 10), C.wood); M(st, ring(.15, .025), C.gold, 0, 1.14, 0); for (const s of [-1, 1]) M(st, ring(.055, .012, 14), C.gold, s * .14, 1.06, 0, 0, 1); st.rotation.x = .12; return p.g;
  },
  sandy() {
    const p = person({ id: 'sandy', wide: .42, shape: [[.001, .4], [.46, .42], [.42, .7], [.4, .92], [.4, 1.1], [.26, 1.24], [.001, 1.27]], coat: cloth('sd', '#2c6fa8', '#bfe3ff', 'moon'), legs: 0xd9c27a, cuff: 0xd9c27a, skin: 0x8fc3c0, belt: [0xd9c27a, .42, .74], eyeY: .35, mood: .3 }), { b, h, j } = p;
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; M(b, ball(.075, 10), 0xf2e6c8, Math.sin(a) * .32, 1.12 - Math.cos(a) * .1 * (Math.cos(a) > 0 ? 1.4 : .4), Math.cos(a) * .32); }
    for (const [x, y, z, r] of [[0, .56, -.1, .28], [-.24, .44, -.12, .22], [.24, .44, -.12, .22], [-.27, .2, -.12, .19], [.27, .2, -.12, .19], [0, .3, -.27, .26], [0, .08, -.24, .2]]) M(h, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0xa5321f, x, y, z, 0, 0, 0, r);
    M(h, cone(.2, .42, 14), 0xa5321f, 0, .01, .24, Math.PI - .25); M(h, ball(.09, 12), 0x8fc3c0, 0, .25, .36, 0, 0, 0, [.8, 1, .9]); M(h, ring(.345, .04), C.gold, 0, .46, 0, Math.PI / 2);
    const q = j.pole = G(b, 0, 1.3, -.06); M(q, wire('pole', [[-1.05, -.1, 0], [0, .06, 0], [1.05, -.1, 0]], .035), C.wood); for (const s of [-1, 1]) { M(q, tube(.01, .01, .4, 6), C.ink, s * 1, -.3, 0); M(q, box(.4, .42, .4), C.wood, s * 1, -.66, 0); M(q, box(.42, .08, .42), C.verm, s * 1, -.6, 0); } j.armL.rotation.x = -2.5; return p.g;
  },
  villager() {
    const p = person({ id: 'villager', shape: slim, coat: 0x9b7a3d, legs: 0x5f7f4a, cuff: 0xc9a868, skin: C.skin, belt: [0x5f7f4a, .28, .84], brow: 0xf6efe0, mood: -.25 }), { h, j } = p;
    M(h, cone(.62, .34, 28), 0xe2b04a, 0, .66, 0); M(h, ring(.6, .02), C.wood, 0, .5, 0, Math.PI / 2); M(h, cone(.15, .44, 14), 0xf6efe0, 0, .0, .24, Math.PI - .2); M(h, ball(.06, 10), 0xe8a878, 0, .25, .36);
    const st = j.staff = G(j.armR, .02, -.5, .06); M(st, wire('stick', [[0, -.55, 0], [.03, 0, 0], [0, .5, 0], [.12, .62, 0], [.2, .5, 0]], .035), 0x6b3a18); return p.g;
  },
};
/** Pigsy's neighbours, who play his family: mother, father, big and little brother, big and little sister. */
export type Kin = 'ma' | 'ba' | 'ge' | 'di' | 'jie' | 'mei';
const gown = [[.001, .06], [.44, .06], [.34, .5], [.26, .92], [.28, 1.1], [.2, 1.24], [.001, 1.26]];
/** People of the later stages, who are no part of Pigsy's family. */
export type Folk = 'operator' | 'graduate' | 'nightcourier' | 'dispatcher' | 'hiker' | 'rider' | 'medalist' | 'mama' | 'tailor' | 'teacher' | 'doctor' | 'keeper' | 'daughter' | 'grandson' | 'an' | 'porter' | 'tian' | 'yu' | 'cook' | 'chemist' | 'granny' | 'grandpa' | 'sister' | 'swimmer' | 'attendant' | 'seller' | 'cyclist' | 'carman' | 'clerk' | 'mover' | 'chef' | 'baker' | 'ranger' | 'panda' | 'gardener' | 'principal' | 'messenger' | 'librarian' | 'runner' | 'nurse' | 'matron' | 'painter' | 'linsis' | 'editor' | 'manager' | 'townclerk' | 'visitor' | 'lin' | 'headmaster' | 'likeness' | 'conductor' | 'clockmaker' | 'officer' | 'groundcrew' | 'innkeeper' | 'courier' | 'guide' | 'forecaster' | 'teaseller' | 'printer' | 'nainai' | 'postman' | 'postlady' | 'translator' | 'graduate' | 'examiner' | 'professor' | 'graduate' | 'singer' | 'pianist' | 'stagehand' | 'stager' | 'comic' | 'reporter' | 'operator' | 'graduate' | 'warden' | 'announcer' | 'lawyer' | 'diarist';
const KIN: Record<Kin | Folk, { size: number; make: () => THREE.Group }> = {
  ma: { size: 1, make() {
    const { g, b, h } = person({ id: 'ma', long: 1, wide: .3, shape: gown, coat: cloth('ma', '#b4476b', '#f6c6d0', 'petal', 6, 4), legs: C.cream, cuff: C.cream, sleeve: 0xb4476b, skin: 0xfbd9b8, belt: [C.gold, .29, .86], mood: .02 });
    M(h, ball(.37, 22), C.ink, 0, .37, -.08); M(h, ball(.2, 16), C.ink, 0, .78, -.1); M(h, ring(.15, .035), C.gold, 0, .67, -.1, Math.PI / 2); M(h, ball(.06, 10), C.verm, .3, .52, .12);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); M(b, box(.36, .5, .04), C.cream, 0, .52, .34, -.18); return g;
  } },
  ba: { size: 1.06, make() {
    const { g, h } = person({ id: 'ba', wide: .36, shape: slim, coat: 0x2f5f94, legs: 0x3a3f5c, cuff: 0xc9d6ea, skin: 0xf0c090, belt: [C.wood, .29, .84], mood: .12 });
    M(h, ball(.37, 22), C.ink, 0, .38, -.08, 0, 0, 0, [1, .96, 1]); M(h, ball(.12, 12), C.ink, 0, .8, -.06); M(h, tube(.09, .11, .1, 12), 0x2f5f94, 0, .72, -.06);
    for (const s of [-1, 1]) M(h, pill(.03, .13), C.ink, s * .08, .17, .34, 0, 0, Math.PI / 2 - s * .35); M(h, cone(.07, .2, 10), C.ink, 0, .0, .29, Math.PI - .2); M(h, ball(.05, 10), 0xe0a070, 0, .25, .36); return g;
  } },
  ge: { size: .92, make() {
    const { g, h } = person({ id: 'ge', shape: slim, coat: 0x1f8a6a, legs: 0x4a5a3a, cuff: C.gold, skin: 0xf6c49a, belt: [C.gold, .29, .84], mood: .2 });
    M(h, ball(.37, 22), C.ink, 0, .38, -.08); M(h, ball(.15, 14), C.ink, 0, .8, -.08, 0, 0, 0, [1, 1.3, 1]); M(h, ring(.11, .035), C.verm, 0, .7, -.08, Math.PI / 2); M(h, wire('smile3', [[-.09, .17, .335], [0, .12, .35], [.09, .17, .335]], .014), C.ink); return g;
  } },
  di: { size: .6, make() {
    const { g, h } = person({ id: 'di', shape: slim, coat: 0xf08a2a, legs: 0x2f6f8f, cuff: C.cream, skin: 0xf9cda4, belt: [C.verm, .29, .84], mood: -.1 });
    M(h, ball(.35, 20), 0xf9cda4, 0, .33, -.03); for (const [x, y, z, r] of [[0, .68, .14, .11], [.05, .72, .2, .07], [-.05, .71, .2, .07]]) M(h, ball(r, 10), C.ink, x, y, z); for (const s of [-1, 1]) { M(h, ball(.09, 10), 0xf9cda4, s * .37, .27, 0, 0, 0, 0, [.5, 1.1, .9]); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]); }
    M(h, ball(.06, 10), 0x8f3a3a, 0, .13, .335, 0, 0, 0, [1.1, .8, .4]); return g;
  } },
  jie: { size: .9, make() {
    const { g, h } = person({ id: 'jie', long: 1, wide: .3, shape: gown, coat: cloth('jie', '#2f8f9a', '#c9f0ec', 'moon', 5, 3), legs: C.cream, cuff: 0xc9f0ec, sleeve: 0x2f8f9a, skin: 0xfbdcb6, belt: [C.cream, .29, .86], mood: .02 });
    M(h, ball(.37, 22), C.ink, 0, .37, -.08); for (const s of [-1, 1]) { M(h, wire('braid' + s, [[s * .3, .4, -.02], [s * .42, .1, .1], [s * .36, -.25, .22], [s * .33, -.5, .24]], .075), C.ink); M(h, ball(.08, 10), C.verm, s * .33, -.52, .24); } M(h, ball(.09, 10), 0xf6a6b8, .2, .68, .14); M(h, ball(.05, 8), C.gold, .21, .7, .22);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** Xiaoming's mother (Stage 11): the orange of his coat, and his red belt. */
  mama: { size: 1, make() {
    const { g, h } = person({ id: 'mama', long: 1, wide: .3, shape: gown, coat: cloth('mama', '#e07a2a', '#ffe6bd', 'moon', 5, 3), legs: C.cream, cuff: C.cream, sleeve: 0xe07a2a, skin: 0xf9cda4, belt: [C.verm, .29, .86], mood: -.06 });
    M(h, ball(.37, 22), 0x4a2a1c, 0, .37, -.08); M(h, ball(.19, 16), 0x4a2a1c, 0, .3, -.44); M(h, ring(.13, .035), C.verm, 0, .33, -.36); M(h, ball(.07, 10), 0xffe6bd, -.27, .56, .13); M(h, ball(.04, 8), C.gold, -.28, .57, .19);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The tailor (Stage 12): grey hair, a tape around her neck, and pins on her sleeve. */
  tailor: { size: .96, make() {
    const { g, b, h } = person({ id: 'tailor', long: 1, wide: .31, shape: gown, coat: cloth('tailor', '#3f6a58', '#cfe6d2', 'petal', 5, 3), legs: C.cream, cuff: 0xcfe6d2, sleeve: 0x3f6a58, skin: 0xf3cda6, belt: [C.wood, .29, .86], mood: .08 });
    M(h, ball(.37, 22), 0xc9c6d2, 0, .37, -.08); M(h, ball(.18, 16), 0xc9c6d2, 0, .76, -.12); M(h, tube(.02, .02, .5, 6), C.gold, 0, .78, -.1, 0, 0, 1.2); for (const s of [-1, 1]) { M(h, ring(.1, .013, 18), C.gold, s * .13, .33, .355); M(b, box(.07, .62, .03), 0xffe08a, s * .14, .78, .3, -.12); }
    M(b, ring(.17, .035, 18), 0xffe08a, 0, 1.12, .02, Math.PI / 2 - .3); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The teacher of the night school (Stage 13): a long dark robe, a black cap, round glasses and a grey beard. */
  teacher: { size: 1.04, make() {
    const { g, b, h } = person({ id: 'teacher', long: 1, wide: .32, shape: gown, coat: cloth('teacher', '#3a4a86', '#c8d4f6', 'grid', 7, 4), legs: C.cream, cuff: C.cream, sleeve: 0x3a4a86, skin: 0xf3c89c, belt: [C.gold, .29, .86], brow: 0xb9b6c4, mood: -.12 });
    M(h, ball(.36, 22), 0xb9b6c4, 0, .34, -.09); M(h, tube(.34, .36, .22, 22), C.ink, 0, .58, -.02); M(h, box(.86, .05, .62), C.ink, 0, .71, -.02); M(h, ball(.05, 8), C.verm, 0, .75, -.02); M(h, tube(.012, .012, .3, 6), C.verm, .4, .57, .2); M(h, ball(.04, 8), C.verm, .4, .41, .2);
    for (const s of [-1, 1]) M(h, ring(.105, .016, 18), C.dark, s * .135, .33, .36); M(h, cone(.12, .4, 14), 0xb9b6c4, 0, -.02, .25, Math.PI - .2); M(h, ball(.055, 10), 0xe0a070, 0, .24, .37); M(b, box(.09, .7, .03), C.gold, 0, .74, .32, -.14); return g;
  } },
  /** The doctor (Stage 15): a white coat, a white cap with a green mark, and a tube around her neck to listen with. */
  doctor: { size: 1, make() {
    const { g, b, h } = person({ id: 'doctor', long: 1, wide: .31, shape: gown, coat: 0xf8f4ea, legs: C.cream, cuff: 0x2f9a76, sleeve: 0xf8f4ea, skin: 0xf6cfa4, belt: [0x2f9a76, .29, .86], mood: .04 });
    M(h, ball(.37, 22), 0x3a2230, 0, .36, -.08); M(h, ball(.16, 14), 0x3a2230, 0, .22, -.44); M(h, tube(.3, .35, .2, 22), 0xffffff, 0, .62, -.02); M(h, box(.2, .06, .03), 0x2f9a76, 0, .63, .33); M(h, box(.06, .18, .03), 0x2f9a76, 0, .63, .33);
    for (const s of [-1, 1]) { M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(b, wire('tubes' + s, [[s * .16, 1.16, .1], [s * .17, 1, .27], [0, .72, .36]], .022), 0x3a4a5a); } M(b, ball(.06, 12), C.gold, 0, .68, .38, 0, 0, 0, [1, 1, .5]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The keeper of the clock tower (Stage 16): a leather apron, a big grey moustache, and a watchmaker's lens pushed up on the bald head. */
  keeper: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'keeper', wide: .36, shape: slim, coat: 0x7a3f4a, legs: 0x3a3f5c, cuff: 0xe6c9a0, skin: 0xf0c49a, belt: [C.dark, .29, .84], brow: 0xd9d6e0, mood: -.2 });
    M(b, box(.44, .6, .05), 0x9a5a2c, 0, .74, .33, -.1); M(b, box(.24, .16, .04), 0x7a421c, 0, .62, .375, -.1); M(b, tube(.02, .02, .26, 6), C.gold, .06, .74, .39); for (const s of [-1, 1]) { M(h, ball(.15, 14), 0xd9d6e0, s * .31, .3, -.1, 0, 0, 0, [.6, 1.1, 1]); M(h, pill(.055, .2), 0xd9d6e0, s * .1, .165, .345, 0, 0, Math.PI / 2 - s * .4); }
    M(h, ring(.35, .03), C.dark, 0, .47, 0, Math.PI / 2 - .25); M(h, tube(.1, .12, .1, 18), C.gold, .12, .56, .29, 1.1); M(h, tube(.085, .085, .11, 18), mat(0xbfe8ff, { glow: .5 }), .12, .565, .3, 1.1); M(h, ball(.065, 10), 0xe0a070, 0, .25, .36); return g;
  } },
  /** The clock keeper's daughter (Stage 17), grown up: a travelling coat, a long yellow scarf, and a little brass clock in her hair. */
  daughter: { size: 1, make() {
    const { g, b, h } = person({ id: 'daughter', long: 1, wide: .31, shape: gown, coat: cloth('daughter', '#4a5fb0', '#dfe6ff', 'grid', 6, 4), legs: C.cream, cuff: C.cream, sleeve: 0x4a5fb0, skin: 0xf6cba2, belt: [C.dark, .29, .86], mood: -.08 });
    M(h, ball(.38, 22), 0x2e1c28, 0, .36, -.08); for (const s of [-1, 1]) { M(h, pill(.1, .26), 0x2e1c28, s * .33, .16, -.02); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); } M(h, tube(.09, .09, .04, 18), C.gold, .24, .6, .2, 1.1); M(h, tube(.065, .065, .05, 18), 0xfff8e6, .24, .605, .205, 1.1);
    M(b, ring(.2, .075, 20), 0xffc23a, 0, 1.13, .02, Math.PI / 2 - .2); M(b, box(.15, .6, .05), 0xffc23a, .15, .84, .32, -.14); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** Her son: a red cap, and a scarf like hers. */
  grandson: { size: .56, make() {
    const { g, b, h } = person({ id: 'grandson', shape: slim, coat: 0x3f9a8a, legs: 0x4a4470, cuff: C.cream, skin: 0xf8cfa6, belt: [C.dark, .29, .84], mood: -.1 });
    M(h, ball(.36, 20), 0x2e1c28, 0, .35, -.06); M(h, ball(.37, 20), C.verm, 0, .47, -.02, 0, 0, 0, [1, .72, 1]); M(h, box(.5, .05, .3), C.verm, 0, .5, .38, .12); M(h, ball(.06, 8), C.gold, 0, .76, -.02); for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]);
    M(b, ring(.2, .07, 18), 0xffc23a, 0, 1.14, .02, Math.PI / 2 - .2); M(h, ball(.055, 10), 0x8f3a3a, 0, .13, .335, 0, 0, 0, [1.1, .8, .4]); return g;
  } },
  /** The pharmacist (Stage 25): a mint coat, a white apron with a green leaf on it, and round glasses. */
  chemist: { size: 1, make() {
    const { g, b, h } = person({ id: 'chemist', long: 1, wide: .31, shape: gown, coat: 0x6fc0a4, legs: C.cream, cuff: C.cream, sleeve: 0x6fc0a4, skin: 0xf3c89c, belt: [C.cream, .29, .86], mood: .02 });
    M(h, ball(.37, 22), 0x5a2f22, 0, .37, -.08); M(h, ball(.17, 16), 0x5a2f22, .2, .74, -.1); M(h, ring(.12, .03), C.cream, .17, .64, -.08, Math.PI / 2); M(b, box(.4, .74, .05), 0xffffff, 0, .56, .345, -.16); M(b, ball(.09, 12), 0x2f9a76, 0, .74, .36, 0, 0, .6, [.6, 1.1, .35]);
    for (const s of [-1, 1]) { M(h, ring(.1, .014, 18), C.dark, s * .135, .33, .36); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); } M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The first driver (Stage 26): An's grandmother, in the blue coat and cap of her route. */
  granny: { size: .96, make() {
    const { g, b, h } = person({ id: 'granny', long: 1, wide: .32, shape: gown, coat: 0x2f5f8a, legs: C.cream, cuff: C.gold, sleeve: 0x2f5f8a, skin: 0xf6cba6, belt: [C.gold, .3, .86], mood: -.04 });
    M(h, ball(.37, 22), 0xc9c4d0, 0, .35, -.09); M(h, ball(.17, 16), 0xc9c4d0, 0, .22, -.42); M(h, tube(.4, .37, .17, 24), 0x2f5f8a, 0, .62, -.02); M(h, ball(.4, 22), 0x2f5f8a, 0, .7, -.03, 0, 0, 0, [1.06, .4, 1.06]); M(h, ball(.3, 18), C.ink, 0, .56, .26, 0, 0, 0, [1, .14, .75]); M(h, ball(.06, 12), C.gold, 0, .66, .38);
    for (const s of [-1, 1]) { M(h, ring(.1, .013, 18), 0x6a5a48, s * .135, .33, .36); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(b, ball(.035, 8), C.gold, s * .1, 1, .3); } M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** Her husband, An's grandfather: bald, a white moustache, and a cook's apron. */
  grandpa: { size: 1, make() {
    const { g, b, h } = person({ id: 'grandpa', wide: .36, shape: slim, coat: 0x8a5a34, legs: 0x5a4a6a, cuff: 0xf2d9a0, sleeve: 0x8a5a34, skin: 0xf0c08c, belt: [C.dark, .3, .84], brow: 0xf6efe0, mood: -.12 });
    for (const s of [-1, 1]) { M(h, ball(.12, 14), 0xf6efe0, s * .33, .3, -.06); M(h, ball(.085, 12), 0xf6efe0, s * .08, .2, .345, 0, 0, s * -.35, [1.3, .55, .6]); } M(b, box(.5, .62, .05), 0xfff1cf, 0, .72, .33, -.1); M(b, box(.2, .16, .04), C.verm, 0, .66, .38, -.1); M(h, ball(.06, 10), 0xe8a878, 0, .26, .37); return g;
  } },
  /** The porter of the hotel in the luggage rack (Stage 21): a red coat with two rows of gold buttons, and a round cap. */
  porter: { size: 1, make() {
    const { g, b, h } = person({ id: 'porter', wide: .35, shape: slim, coat: 0xb8323a, legs: 0x2f3a5c, cuff: C.gold, skin: 0xf0c49a, belt: [C.gold, .29, .84], brow: 0x7a6a62, mood: -.24 });
    M(h, ball(.36, 22), 0x7a6a62, 0, .33, -.07); M(h, tube(.28, .3, .22, 22), 0xb8323a, 0, .68, 0); M(h, ring(.29, .03), C.gold, 0, .6, 0, Math.PI / 2); M(h, ball(.05, 8), C.gold, 0, .81, 0);
    for (const s of [-1, 1]) { M(h, pill(.035, .13), 0x7a6a62, s * .08, .17, .345, 0, 0, Math.PI / 2 - s * .3); for (const y of [.7, .88, 1.05]) M(b, ball(.035, 8), C.gold, s * .11, y, y > 1 ? .29 : .3); M(b, ball(.11, 12), C.gold, s * .3, 1.16, 0, 0, 0, 0, [1.1, .5, 1]); } M(h, ball(.055, 10), 0xe0a070, 0, .25, .36); return g;
  } },
  /** Two of the children of the race (Stage 23). 小天, the tallest: a green jacket with a race number, and a yellow headband. */
  tian: { size: .82, make() {
    const { g, b, h } = person({ id: 'tian', shape: slim, coat: 0x1f8a6a, legs: 0x4a4470, cuff: C.cream, skin: 0xf8cfa6, belt: [C.cream, .29, .84], mood: -.1 });
    M(h, ball(.37, 22), C.ink, 0, .38, -.08); for (const [x, y, z] of [[-.12, .7, .1], [.04, .74, .08], [.18, .69, .06]]) M(h, cone(.1, .22, 8), C.ink, x, y, z, .3); M(h, ring(.35, .035), 0xffc23a, 0, .45, 0, Math.PI / 2 - .2); M(b, box(.3, .26, .04), 0xffffff, 0, .82, .29, -.08);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** 小雨: a blue dress and two plaits. */
  yu: { size: .74, make() {
    const { g, b, h } = person({ id: 'yu', long: 1, wide: .3, shape: gown, coat: 0x2f8fb0, legs: C.cream, cuff: C.cream, sleeve: 0x2f8fb0, skin: 0xfbdcb6, belt: [C.cream, .29, .86], mood: -.08 });
    M(h, ball(.37, 22), C.ink, 0, .37, -.08); for (const s of [-1, 1]) { M(h, wire('plait' + s, [[s * .3, .42, -.04], [s * .5, .3, 0], [s * .52, .02, .06]], .085), C.ink); M(h, ball(.08, 10), 0xffc23a, s * .52, 0, .06); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); } M(b, box(.3, .26, .04), 0xffffff, 0, .84, .3, -.1);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The cook of the endless noodle (Stage 24): white from head to foot, with a tall hat, a red scarf and a moustache. */
  cook: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'cook', wide: .38, shape: slim, coat: 0xfbf8ee, legs: 0x4a5a78, cuff: C.verm, sleeve: 0xfbf8ee, skin: 0xf2bf92, belt: [C.verm, .3, .84], brow: 0x3a2418, mood: -.2 });
    M(h, ball(.36, 22), 0x3a2418, 0, .33, -.07); M(h, tube(.29, .3, .3, 22), 0xffffff, 0, .7, 0); for (let i = 0; i < 6; i++) { const a = i * 1.047; M(h, ball(.17, 14), 0xffffff, Math.sin(a) * .2, .95, Math.cos(a) * .2); } M(h, ball(.2, 14), 0xffffff, 0, 1.04, 0);
    M(b, ring(.2, .06, 18), C.verm, 0, 1.13, .02, Math.PI / 2 - .2); M(b, box(.44, .5, .04), 0xf6e4c4, 0, .72, .31, -.1); for (const s of [-1, 1]) M(h, pill(.04, .13), 0x3a2418, s * .1, .17, .345, 0, 0, Math.PI / 2 - s * .45); M(h, ball(.055, 10), 0xe09a70, 0, .25, .36); return g;
  } },
  /** An's older sister (Stage 27): a sky-blue travel coat, a long plait, a red scarf and a film reel on her back. */
  sister: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'sister', long: 1, wide: .3, shape: gown, coat: 0x4fa8d8, legs: C.cream, cuff: C.cream, sleeve: 0x4fa8d8, skin: 0xfbd9b8, belt: [C.gold, .29, .86], mood: .02 });
    M(h, ball(.37, 22), 0x2e1c28, 0, .37, -.08); for (let i = 0; i < 4; i++) M(h, ball(.13 - i * .015, 12), 0x2e1c28, .3, .12 - i * .17, -.08); M(h, ball(.07, 10), C.verm, .3, -.52, -.08); M(b, ring(.21, .08, 18), C.verm, 0, 1.14, .02, Math.PI / 2 - .2); M(b, box(.13, .4, .06), C.verm, -.14, .92, .3, -.15); M(b, tube(.32, .32, .12, 24), 0x4a3b6b, 0, .82, -.36, Math.PI / 2);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The swimmer (Stage 27): a yellow bathing cap, goggles pushed up, and a red robe with a white towel. */
  swimmer: { size: .96, make() {
    const { g, b, h } = person({ id: 'swimmer', long: 1, wide: .3, shape: gown, coat: 0xd8486a, legs: 0xf3c89c, cuff: C.cream, sleeve: 0xd8486a, skin: 0xf3c89c, belt: [C.cream, .29, .86], mood: .02 });
    M(h, ball(.38, 22), 0xf2b32c, 0, .4, -.06); for (const s of [-1, 1]) { M(h, ball(.1, 12), 0x2f4a78, s * .13, .58, .26, 0, 0, 0, [1, .8, .6]); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]); } M(b, ring(.23, .09, 18), 0xffffff, 0, 1.14, .02, Math.PI / 2 - .2); M(b, box(.17, .5, .07), 0xffffff, .16, .88, .3, -.15); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The cyclist of the crossing (Stage 32): an orange jacket, a teal helmet with a white stripe, and a short plait. */
  cyclist: { size: .95, make() {
    const { g, b, h } = person({ id: 'cyclist', shape: slim, coat: 0xe58a2a, legs: 0x2f4a78, cuff: C.cream, skin: 0xf8cfa6, belt: [C.cream, .29, .84], mood: -.08 });
    M(h, ball(.36, 22), 0x4a2a1c, 0, .34, -.07); M(h, ball(.4, 22), 0x1f9d9a, 0, .48, -.04, 0, 0, 0, [.98, .7, 1.08]); M(h, box(.09, .07, .7), C.cream, 0, .76, -.06); for (let i = 0; i < 3; i++) M(h, ball(.1 - i * .015, 12), 0x4a2a1c, .28, .1 - i * .15, -.1);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(b, box(.36, .42, .2), C.verm, 0, .98, -.36); M(h, wire('smilecy', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The driver who has been waving for three days (Stage 32): a brown jacket, a navy cap and a grey moustache. */
  carman: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'carman', wide: .36, shape: slim, coat: 0x9a6a3a, legs: 0x3a4460, cuff: 0xf8f4ea, skin: 0xf0c49a, belt: [C.dark, .29, .84], brow: 0x6a625c, mood: -.2 });
    M(h, ball(.36, 22), 0x6a625c, 0, .33, -.07); M(h, ball(.4, 22), 0x2f4a78, 0, .56, -.02, 0, 0, 0, [1.02, .5, 1.02]); M(h, box(.46, .05, .26), C.ink, 0, .52, .36, .16); M(h, ball(.05, 10), C.gold, 0, .62, .36);
    for (const s of [-1, 1]) { M(h, pill(.04, .14), 0x6a625c, s * .08, .17, .345, 0, 0, Math.PI / 2 - s * .25); M(b, ball(.035, 8), C.gold, s * .1, .92, .3); } M(h, ball(.055, 10), 0xe0a070, 0, .25, .36); return g;
  } },
  /** The clerk of the hotel (Stage 33): a teal coat with one row of gold buttons, a small round cap and a neat bun. */
  clerk: { size: 1, make() {
    const { g, b, h } = person({ id: 'clerk', long: 1, wide: .3, shape: gown, coat: 0x1f7f86, legs: C.cream, cuff: C.gold, sleeve: 0x1f7f86, skin: 0xf6cba2, belt: [C.gold, .29, .86], mood: .02 });
    M(h, ball(.37, 22), 0x2e1c28, 0, .36, -.08); M(h, ball(.17, 14), 0x2e1c28, 0, .3, -.44); M(h, tube(.22, .24, .18, 22), 0x1f7f86, .04, .72, 0, 0, 0, -.1); M(h, ring(.235, .028), C.gold, .04, .65, 0, Math.PI / 2, -.1); for (const y of [.66, .84, 1.02]) M(b, ball(.035, 8), C.gold, 0, y, y > 1 ? .28 : .31); M(b, box(.2, .1, .03), C.gold, .15, .98, .28, -.15);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The neighbour who moves house (Stage 34): an orange coat under a cream apron, a green headscarf tied in front, and a roll of tape on her arm. */
  mover: { size: 1, make() {
    const { g, b, h, j } = person({ id: 'mover', long: 1, wide: .32, shape: gown, coat: 0xe58a4a, legs: C.cream, cuff: C.cream, sleeve: 0xe58a4a, skin: 0xf6c9a0, belt: [0x5a9a5a, .3, .86], mood: -.04 });
    M(h, ball(.37, 22), 0x5a3424, 0, .36, -.08); M(h, ball(.385, 22), 0x5a9a5a, 0, .42, -.08, 0, 0, 0, [1.01, .92, 1]); for (const s of [-1, 1]) { M(h, ball(.09, 10), 0x5a9a5a, s * .1, .74, .16, 0, 0, s * .5, [1.7, .7, .7]); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]); }
    M(b, box(.42, .56, .05), C.cream, 0, .5, .36, -.18); M(b, box(.2, .16, .04), 0x5a9a5a, 0, .46, .41, -.18); M(b, box(.3, .26, .05), C.cream, 0, .98, .28, -.08); M(j.armL, ring(.13, .05, 18), 0xd8b070, 0, -.3, 0, Math.PI / 2); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The chef of the dinner (Stage 35): a white coat with a red scarf, and a tall hat. */
  chef: { size: 1, make() {
    const { g, b, h } = person({ id: 'chef', long: 1, wide: .32, shape: gown, coat: C.cream, legs: C.ink, cuff: C.cream, sleeve: C.cream, skin: 0xf3c89c, belt: [C.verm, .29, .86], mood: .02 });
    M(h, ball(.37, 22), 0x4a2a1c, 0, .35, -.09); M(h, tube(.31, .33, .3, 22), 0xffffff, 0, .68, -.03); for (const [x, z] of [[-.2, -.03], [.2, -.03], [0, .12], [0, -.2]]) M(h, ball(.23, 16), 0xffffff, x, .95, z); M(h, ball(.22, 16), 0xffffff, 0, 1.05, -.03);
    M(b, ring(.2, .06, 20), C.verm, 0, 1.24, 0, Math.PI / 2); for (const s of [-1, 1]) for (const y of [.98, 1.12]) M(b, ball(.03, 8), C.gold, s * .09, y, .26); return g;
  } },
  /** The baker of the market (Stage 36): a cream coat under a pink apron with a cherry on it, a tall soft hat, and flour on the nose. */
  baker: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'baker', long: 1, wide: .36, shape: gown, coat: 0xfff1d2, legs: C.cream, cuff: 0xe88aa0, sleeve: 0xfff1d2, skin: 0xf6c49a, belt: [0xe88aa0, .35, .86], mood: .03 });
    M(b, box(.5, .74, .05), 0xe88aa0, 0, .56, .38, -.16); M(b, ball(.07, 10), 0xd64036, 0, .74, .41); M(h, ball(.36, 20), 0x7a4a2a, 0, .36, -.1); M(h, tube(.32, .3, .24, 22), 0xffffff, 0, .7, -.02); for (const [x, z] of [[-.17, .05], [.17, .05], [0, -.16], [0, .14]]) M(h, ball(.23, 16), 0xffffff, x, .94, z);
    M(h, ball(.05, 8), 0xffffff, .02, .24, .36); for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('bakersmile', [[-.08, .15, .33], [0, .1, .345], [.08, .15, .33]], .015), C.verm); return g;
  } },
  /** The keeper of the animal park (Stage 38): a green work coat, rubber boots, a wide straw hat with a leaf of bamboo in it, and a whistle. */
  ranger: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'ranger', wide: .36, shape: slim, coat: 0x4f8a4a, legs: 0x6a5a3a, cuff: 0xf2d27a, sleeve: 0x4f8a4a, skin: 0xe8b07a, belt: [C.dark, .29, .84], mood: .04 });
    for (const s of [-1, 1]) M(b, box(.17, .15, .05), 0x3a6b38, s * .15, .98, .27, -.1); M(b, wire('rangercord', [[-.16, 1.18, .2], [0, .98, .32], [.16, 1.18, .2]], .015), C.verm); M(b, ball(.05, 10), C.gold, 0, .97, .34);
    M(h, ball(.35, 20), 0x3a2a24, 0, .36, -.08); M(h, tube(.62, .66, .05, 30), 0xe0b860, 0, .53, 0); M(h, tube(.27, .35, .26, 24), 0xe0b860, 0, .67, 0); M(h, ring(.35, .035, 24), C.verm, 0, .57, 0, Math.PI / 2); M(h, ball(.14, 10), 0x5fa84a, .3, .74, .16, 0, 0, .8, [1.5, .3, .6]);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('rangersmile', [[-.08, .16, .33], [0, .11, .345], [.08, .16, .33]], .015), C.ink); return g;
  } },
  /** The panda of the animal park (Stage 38), grown up: it stands like everybody else, and is a little wider. */
  panda: { size: 1.16, make() {
    const fur = 0xfbf7ec, { g, b, h } = person({ id: 'panda', wide: .44, shape: [[.001, .42], [.4, .44], [.5, .68], [.46, .94], [.3, 1.18], [.001, 1.24]], coat: fur, legs: C.ink, cuff: C.ink, sleeve: C.ink, skin: fur, brow: fur, head: [1.14, 1, 1] });
    M(b, ball(.4, 18), C.ink, 0, 1.02, -.02, 0, 0, 0, [1.12, .42, .95]); for (const s of [-1, 1]) { M(h, ball(.13, 14), C.ink, s * .29, .64, -.02); M(h, ball(.12, 12), C.ink, s * .14, .32, .285, 0, 0, s * .5, [.85, 1.2, .45]); } M(h, ball(.14, 14), 0xffffff, 0, .17, .3, 0, 0, 0, [1.15, .75, .7]); M(h, ball(.05, 10), C.ink, 0, .22, .4, 0, 0, 0, [1.4, .9, .7]); M(h, wire('pandasmile', [[-.07, .13, .39], [0, .1, .405], [.07, .13, .39]], .013), C.ink); return g;
  } },
  /** Who keeps the garden of the four seasons (Stage 39): a wide straw hat, a grey beard, green overalls, and a pair of shears in the belt. */
  gardener: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'gardener', wide: .35, shape: slim, coat: 0x3f7f5a, legs: 0x5a4a3a, cuff: 0xe9dcc0, sleeve: 0xe9dcc0, skin: 0xe6b98a, belt: [0x8a5a2c, .3, .8], brow: 0xd9d6e0, mood: -.16 });
    for (const s of [-1, 1]) { M(b, box(.07, .5, .05), 0x8a5a2c, s * .15, .98, .28, -.12); M(h, pill(.05, .14), 0xe4e0e6, s * .09, .17, .345, 0, 0, Math.PI / 2 - s * .35); M(h, ball(.05, 10), 0xf0957a, s * .21, .23, .28, 0, 0, 0, [1, .7, .4]); }
    M(h, cone(.2, .36, 14), 0xe4e0e6, 0, -.05, .24, Math.PI, 0, 0, [1, 1, .6]); M(h, tube(.62, .66, .05, 28), 0xe8c874, 0, .56, 0, -.08); M(h, tube(.27, .33, .24, 22), 0xe8c874, 0, .68, -.01, -.08); M(h, tube(.335, .345, .07, 22), C.verm, 0, .61, 0, -.08);
    M(b, box(.05, .3, .04), 0xc8d0da, .24, .72, .27, 0, 0, .35); M(b, box(.05, .3, .04), 0xc8d0da, .28, .72, .27, 0, 0, -.1); return g;
  } },
  /** The principal (Stage 40): a plum jacket with a white collar, silver hair in a bun, round glasses and a whistle. */
  principal: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'principal', long: 1, wide: .31, shape: gown, coat: 0x6a3f7a, legs: C.cream, cuff: C.cream, sleeve: 0x6a3f7a, skin: 0xf6cfa4, belt: [C.gold, .29, .86], brow: 0xb9b6c4, mood: -.04 });
    M(h, ball(.37, 22), 0xcfccd8, 0, .37, -.08); M(h, ball(.17, 16), 0xcfccd8, 0, .78, -.08); for (const s of [-1, 1]) { M(h, ring(.105, .016, 18), C.gold, s * .135, .33, .36); M(b, box(.16, .1, .05), 0xffffff, s * .1, 1.12, .27, 0, 0, s * .5); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(b, wire('whistle', [[-.14, 1.1, .24], [0, .82, .34], [.14, 1.1, .24]], .016), C.verm); M(b, ball(.06, 12), C.gold, 0, .8, .36); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The pupil who runs the school's messages (Stage 40): a white shirt, a red scarf, a green cap and a satchel. */
  messenger: { size: .66, make() {
    const { g, b, h } = person({ id: 'messenger', shape: slim, coat: 0xf8f4ea, legs: 0x2f4a78, cuff: 0xf8f4ea, skin: 0xf8cfa6, belt: [0x2f4a78, .29, .84], mood: -.1 });
    M(h, ball(.36, 20), 0x3a2230, 0, .35, -.06); M(h, ball(.37, 20), 0x3f9a62, 0, .47, -.02, 0, 0, 0, [1, .72, 1]); M(h, box(.5, .05, .3), 0x3f9a62, 0, .5, .38, .12); for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]);
    M(b, ring(.2, .06, 18), C.verm, 0, 1.13, .02, Math.PI / 2 - .2); M(b, cone(.1, .3, 4), C.verm, 0, .95, .31, Math.PI); M(b, box(.4, .34, .16), 0x9a5a2c, .36, .72, .1); M(b, box(.42, .14, .18), 0x7a421c, .36, .84, .1); M(b, box(.07, .75, .03), 0x7a421c, -.02, .92, .3, -.1, 0, .62); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The librarian (Stage 41): a dark green coat with a cream shawl, chestnut hair in a high bun with two pencils through it, and round red glasses. */
  librarian: { size: 1, make() {
    const { g, b, h } = person({ id: 'librarian', long: 1, wide: .31, shape: gown, coat: cloth('librarian', '#2f6a5a', '#cfe6d2', 'grid', 6, 4), legs: C.cream, cuff: C.cream, sleeve: 0x2f6a5a, skin: 0xf6cba2, belt: [C.gold, .29, .86], mood: .04 });
    M(h, ball(.37, 22), 0x8a4a26, 0, .37, -.08); M(h, ball(.21, 16), 0x8a4a26, 0, .82, -.1); for (const s of [-1, 1]) { M(h, tube(.025, .025, .72, 6), s < 0 ? C.gold : C.verm, 0, .84, -.06, 0, 0, s * 1.05); M(h, ring(.11, .02, 18), C.verm, s * .135, .33, .36); M(h, ball(.055, 10), 0xf39a94, s * .23, .19, .28, 0, 0, 0, [1, .7, .4]); M(b, box(.16, .52, .05), C.cream, s * .13, .92, .3, -.14, 0, s * -.16); }
    M(h, box(.07, .02, .02), C.verm, 0, .33, .38); M(b, ring(.22, .08, 20), C.cream, 0, 1.13, .02, Math.PI / 2 - .2); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The director of the children's home (Stage 96): a lilac cardigan over a cream dress, grey hair in a high knot with a yellow comb, round glasses, and a red heart sewn on the pocket. */
  matron: { size: 1, make() {
    const { g, b, h } = person({ id: 'matron', long: 1, wide: .32, shape: gown, coat: 0xfff1d8, legs: C.cream, cuff: C.cream, sleeve: 0x8f78c8, skin: 0xf4c8a0, belt: [0x8f78c8, .31, .86], mood: -.04 });
    for (const s of [-1, 1]) { M(b, box(.17, .74, .05), 0x8f78c8, s * .19, .82, .29, -.13, 0, s * .1); M(h, ring(.1, .015, 18), 0x6a4a86, s * .135, .33, .355); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(b, ball(.05, 10), C.verm, .2 + s * .032, .76, .37, 0, 0, 0, [1, 1, .5]); }
    M(b, cone(.075, .12, 10), C.verm, .2, .69, .385, Math.PI, 0, 0, [1, 1, .4]); M(h, ball(.375, 22), 0xb9b4c2, 0, .36, -.08); M(h, ball(.2, 16), 0xb9b4c2, 0, .79, -.08); M(h, box(.3, .07, .06), C.gold, 0, .69, .06); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The last runner (Stage 42): a green track jacket with a 7 on it, a yellow headband, a long ponytail, and a framed picture under one arm. */
  runner: { size: 1, make() {
    const { g, b, h, j } = person({ id: 'runner', wide: .32, shape: slim, coat: 0x1f9d7a, legs: 0x2f3f7a, cuff: C.cream, sleeve: 0x1f9d7a, skin: 0xf6c9a0, belt: [C.cream, .29, .8], mood: -.04 });
    M(h, ball(.37, 22), 0x4a2a1c, 0, .36, -.08); M(h, ring(.345, .05, 26), 0xf6c62c, 0, .42, -.02, Math.PI / 2 - .12); M(h, ball(.15, 14), 0x4a2a1c, 0, .52, -.42); M(h, cone(.15, .62, 14), 0x4a2a1c, 0, .16, -.5, Math.PI + .2); for (const s of [-1, 1]) { M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]); M(b, box(.05, .52, .05), C.cream, s * .22, .98, .25, -.12); }
    M(b, box(.26, .24, .04), C.cream, 0, 1, .3, -.12); M(b, box(.13, .035, .02), C.verm, 0, 1.07, .325, -.12); M(b, box(.035, .15, .02), C.verm, .035, 1, .33, -.12, 0, -.35); M(j.armL, box(.09, .46, .56), C.gold, -.02, -.36, .1); M(j.armL, box(.11, .36, .46), C.cream, -.02, -.36, .1); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The radio host of the east bank (Stage 94): a navy cardigan over a cream shirt, a brown side parting, round glasses, big headphones and a microphone in the hand. */
  announcer: { size: 1.02, make() {
    const { g, b, h, j } = person({ id: 'announcer', wide: .35, shape: slim, coat: 0x2a4a7a, legs: 0x3a3848, cuff: C.cream, sleeve: 0x2a4a7a, skin: 0xf0c49a, belt: [0x5a3424, .3, .8], brow: 0x5a3424, mood: -.05 });
    M(b, box(.2, .5, .04), C.cream, 0, .98, .29, -.08); for (const y of [.74, .9]) M(b, ball(.03, 8), C.gold, .14, y, .3);
    M(h, ball(.37, 22), 0x6a4028, 0, .38, -.08); M(h, ball(.2, 14), 0x6a4028, -.14, .62, .1, 0, 0, .4, [1.5, .6, 1]);
    M(h, wire('announcerband', [[-.4, .34, 0], [-.3, .72, 0], [0, .83, 0], [.3, .72, 0], [.4, .34, 0]], .032), C.ink); for (const s of [-1, 1]) { M(h, ball(.13, 14), 0xe0523a, s * .39, .3, .02, 0, 0, 0, [.6, 1.1, 1]); M(h, ring(.1, .012, 18), 0x6a5a48, s * .135, .33, .36); }
    M(h, wire('announcersmile', [[-.08, .16, .33], [0, .115, .35], [.08, .16, .33]], .015), C.verm);
    M(j.armR, tube(.028, .028, .26, 8), 0x3a3848, 0, -.4, .12, .9); M(j.armR, ball(.075, 12), 0x8a96a8, 0, -.31, .23); return g;
  } },
  /** The nurse of the clinic (Stage 43): a mint dress with a white apron, a small cap with a green plus, and a watch that hangs from the pocket. */
  nurse: { size: 1, make() {
    const { g, b, h } = person({ id: 'nurse', long: 1, wide: .31, shape: gown, coat: 0x8fd0b8, legs: C.cream, cuff: 0xffffff, sleeve: 0x8fd0b8, skin: 0xf3c79c, belt: [0xffffff, .29, .86], mood: .04 });
    M(b, box(.42, .52, .05), 0xffffff, 0, .52, .37, -.12); M(b, box(.3, .26, .05), 0xffffff, 0, 1, .26, -.1); M(b, box(.02, .1, .03), C.gold, .1, .98, .31); M(b, ball(.05, 12), C.gold, .1, .9, .33, 0, 0, 0, [1, 1, .4]);
    M(h, ball(.37, 22), 0x5a3424, 0, .37, -.08); for (const s of [-1, 1]) { M(h, ball(.15, 14), 0x5a3424, s * .32, .16, -.12); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); } M(h, tube(.27, .22, .17, 22), 0xffffff, 0, .7, -.02); M(h, box(.17, .05, .03), 0x35a884, 0, .71, .23); M(h, box(.05, .15, .03), 0x35a884, 0, .71, .23); M(h, wire('nursesmile', [[-.07, .16, .33], [0, .115, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The painter of the photo studio (Stage 44): a red beret, a smock with paint on it, and headphones around the neck. */
  painter: { size: 1, make() {
    const { g, b, h, j } = person({ id: 'painter', shape: slim, coat: 0xf1e6cc, legs: 0x4a5a86, cuff: 0x9fc4c0, skin: 0xf8cfa6, belt: [C.wood, .29, .84], mood: -.12 });
    M(h, ball(.37, 22), 0x7a3f22, 0, .34, -.07); for (const s of [-1, 1]) M(h, ball(.14, 14), 0x7a3f22, s * .29, .1, -.04, 0, 0, 0, [.8, 1.3, .9]); M(h, ball(.4, 22), C.verm, .07, .6, -.04, 0, 0, -.2, [1.08, .38, 1.08]); M(h, pill(.03, .07), C.verm, .12, .78, -.04);
    for (const s of [-1, 1]) { M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(b, tube(.13, .13, .1, 16), 0x1f9d9a, s * .25, 1.14, .2, 0, 0, Math.PI / 2 - s * .3); } M(b, ring(.27, .04), C.ink, 0, 1.17, .02, Math.PI / 2);
    for (const [x, y, c] of [[-.12, .74, C.verm], [.1, .9, 0x2f8fd0], [.17, .64, C.gold], [-.17, .96, 0x35b86a]]) M(b, ball(.05, 10), c, x, y, .3, 0, 0, 0, [1.2, 1, .5]); M(h, wire('smilepa', [[-.06, .16, .33], [0, .135, .345], [.06, .16, .33]], .014), C.verm);
    const st = G(j.armR, .02, -.5, .08); M(st, tube(.022, .022, .5, 8), C.wood, 0, .08, 0, .5); M(st, ball(.045, 10), 0x2f8fd0, 0, .31, .13, 0, 0, 0, [.8, 1.5, .8]); return g;
  } },
  /** Teacher Lin's elder sister (Stage 45): the checked coat that both of them wore, grey in her hair, and a wooden spoon in her belt. */
  linsis: { size: 1, make() {
    const { g, b, h } = person({ id: 'linsis', long: 1, wide: .31, shape: gown, coat: cloth('linsis', '#c8452e', '#ffe08a', 'grid', 6, 4), legs: C.cream, cuff: C.cream, sleeve: 0xc8452e, skin: 0xf6cfa4, belt: [C.cream, .3, .86], brow: 0x6a5a6a, mood: .02 });
    M(h, ball(.37, 22), 0x4a3440, 0, .37, -.08); for (const s of [-1, 1]) { M(h, ball(.13, 12), 0xb9b3c4, s * .27, .42, .12, 0, 0, 0, [.7, 1.2, .9]); M(h, ball(.14, 12), 0x4a3440, s * .3, .08, -.1, 0, 0, 0, [.8, 1.5, .8]); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(b, tube(.025, .025, .5, 8), C.wood, .22, .98, .27, 0, 0, -.25); M(b, ball(.08, 12), C.wood, .28, 1.24, .27, 0, 0, 0, [1, 1.3, .5]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The editor of the newspaper (Stage 46): a green eyeshade, a waistcoat full of ink, a grey moustache and a pencil behind the ear. */
  editor: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'editor', shape: slim, coat: 0xf8f4ea, legs: 0x4a5568, cuff: 0x3a4250, skin: 0xf0c49a, belt: [0x3a4250, .29, .84], brow: 0x8a8694, mood: -.06 });
    M(h, ball(.36, 20), 0x8a8694, 0, .33, -.09); M(h, ball(.34, 20), 0xf0c49a, 0, .42, .01, 0, 0, 0, [1, .72, .95]); M(h, tube(.375, .375, .07, 24), 0x2c6a54, 0, .49, -.01); M(h, box(.6, .035, .32), 0x3f9a62, 0, .49, .36, .18); M(h, tube(.025, .025, .4, 6), C.gold, .36, .42, .05, 1.2);
    for (const s of [-1, 1]) { M(h, ball(.09, 12), 0x8a8694, s * .08, .19, .34, 0, 0, s * .35, [1.25, .5, .6]); M(b, box(.2, .58, .07), 0x6a4a3a, s * .17, .84, .26, -.12, 0, s * .06); } M(b, ball(.05, 8), C.ink, .16, .72, .32); M(b, ball(.035, 8), C.ink, -.2, .95, .31); M(b, cone(.07, .24, 4), C.verm, 0, 1.02, .33, Math.PI); return g;
  } },
  /** The manager of the town office (Stage 47): a navy suit with a red tie, grey hair combed to one side, square glasses, and a folder. */
  manager: { size: 1.03, make() {
    const { g, b, h, j } = person({ id: 'manager', wide: .35, shape: slim, coat: 0x2c3e6b, legs: 0x26314f, cuff: 0xffffff, sleeve: 0x2c3e6b, skin: 0xf0c49a, belt: [C.dark, .3, .8], brow: 0x8a8794, mood: -.1 });
    M(h, ball(.37, 22), 0x8a8794, 0, .38, -.09); M(h, ball(.2, 14), 0x8a8794, .14, .62, .1, 0, 0, -.3, [1.3, .6, .9]); for (const s of [-1, 1]) { M(h, box(.17, .13, .02), C.dark, s * .135, .33, .345); M(h, box(.13, .09, .03), 0xdff0fa, s * .135, .33, .345); M(b, box(.09, .4, .04), 0x1f2c50, s * .13, 1.02, .28, -.12, 0, s * .3); }
    M(h, box(.1, .02, .02), C.dark, 0, .34, .36); M(b, box(.2, .34, .03), 0xffffff, 0, 1.06, .27, -.12); M(b, box(.08, .4, .04), C.verm, 0, 1, .3, -.12); M(b, box(.11, .08, .05), C.verm, 0, 1.2, .27, -.12); M(j.armL, box(.09, .5, .4), 0xe8a93a, -.02, -.36, .1); M(j.armL, box(.1, .42, .32), C.cream, -.02, -.34, .1); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The clerk of the town office (Stage 47): a teal cardigan with a name badge, a round bun with a pencil through it, and red glasses. */
  townclerk: { size: .97, make() {
    const { g, b, h } = person({ id: 'townclerk', long: 1, wide: .31, shape: gown, coat: 0x2a9a92, legs: C.cream, cuff: C.cream, sleeve: 0x2a9a92, skin: 0xf6cfa4, belt: [C.cream, .29, .86], mood: .04 });
    M(h, ball(.37, 22), 0x3a2230, 0, .36, -.08); M(h, ball(.19, 16), 0x3a2230, 0, .78, -.1); M(h, pill(.022, .56), 0xf6c62c, 0, .78, -.06, 0, 0, 1.1); for (const s of [-1, 1]) { M(h, ring(.1, .02, 18), C.verm, s * .135, .33, .35); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(b, box(.05, .5, .04), C.cream, s * .08, .98, .28, -.12); }
    M(b, box(.2, .14, .03), 0xffffff, .16, .98, .3, -.12); M(b, box(.14, .03, .02), 0x2c3e6b, .16, .97, .325, -.12); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The student from abroad (Stage 48): a teal coat, a mustard scarf, a beret on short brown hair and a red backpack. */
  visitor: { size: .94, make() {
    const { g, b, h } = person({ id: 'visitor', long: 1, wide: .3, shape: gown, coat: 0x2a8a8a, legs: 0x2f4a78, cuff: C.cream, sleeve: 0x2a8a8a, skin: 0xf6cba2, belt: [C.gold, .29, .86], mood: -.04 });
    M(h, ball(.38, 22), 0x8a4a2a, 0, .34, -.08); for (const s of [-1, 1]) { M(h, ball(.15, 14), 0x8a4a2a, s * .32, .16, -.02, 0, 0, 0, [.7, 1.3, 1]); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]); } M(h, ball(.36, 20), 0xd23b34, .08, .62, -.04, 0, 0, -.18, [1.1, .42, 1.05]); M(h, ball(.05, 8), 0xd23b34, .12, .79, -.04);
    M(b, ring(.22, .09, 18), 0xf2b32c, 0, 1.14, .02, Math.PI / 2 - .2); M(b, box(.15, .46, .07), 0xf2b32c, .14, .9, .3, -.15); M(b, box(.56, .62, .26), 0xd23b34, 0, .86, -.36); M(b, box(.4, .24, .08), 0xb52a32, 0, .74, -.52); for (const s of [-1, 1]) M(b, box(.07, .5, .04), 0xb52a32, s * .2, .92, .27, -.15);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** Teacher Lin, who holds the camera and is in no picture (first seen in Stage 49): a blue coat with white dots, her hair in a knot with a pencil through it, and a camera on its strap. */
  lin: { size: 1, make() {
    const { g, b, h } = person({ id: 'lin', long: 1, wide: .31, shape: gown, coat: 0x3f7fc0, legs: C.cream, cuff: 0xffffff, sleeve: 0x3f7fc0, skin: 0xf3c79c, belt: [0xffffff, .29, .86], mood: .05 });
    for (const [a, y, r] of [[-.7, .3, .4], [0, .25, .415], [.7, .3, .4], [-.35, .52, .345], [.35, .52, .345], [-.9, .62, .315], [.9, .62, .315], [0, .7, .305], [-.6, 1.05, .285], [.6, 1.05, .285]]) M(b, ball(.036, 10), 0xffffff, Math.sin(a) * r, y, Math.cos(a) * r);
    for (const s of [-1, 1]) { const arm = g.userData.j[s < 0 ? 'armL' : 'armR'] as THREE.Object3D; for (const [x, y, z] of [[-.05, -.12, .09], [.05, -.24, .09], [s * .1, -.17, 0]]) M(arm, ball(.028, 8), 0xffffff, x, y, z); M(b, wire('linstrap' + s, [[s * .15, 1.2, .18], [s * .15, 1, .28], [s * .1, .86, .33]], .018), 0x5a3a24); }
    M(b, box(.3, .2, .14), C.ink, 0, .83, .36); M(b, tube(.075, .075, .1, 18), 0xaab6be, 0, .83, .46, Math.PI / 2); M(b, tube(.052, .052, .11, 18), 0x4a94c4, 0, .83, .465, Math.PI / 2);
    M(h, ball(.375, 22), 0x2a2430, 0, .38, -.08); M(h, ball(.17, 16), 0x2a2430, 0, .8, -.1); M(h, tube(.022, .022, .55, 8), C.gold, 0, .82, -.06, 0, 0, 1.2); for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('linsmile', [[-.07, .16, .33], [0, .115, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The headmaster of the school (Stage 50): a tweed coat with a green bow tie, a cloud of white hair, round glasses, and a hand bell. */
  headmaster: { size: 1.02, make() {
    const { g, b, h, j } = person({ id: 'headmaster', wide: .36, shape: slim, coat: 0xa8743a, legs: 0x5a4634, cuff: 0xffffff, sleeve: 0xa8743a, skin: 0xf3c79c, belt: [C.dark, .3, .8], brow: 0xf2eee6, mood: .04 });
    M(h, ball(.37, 22), 0xf2eee6, 0, .4, -.1); for (const [x, y, z, r] of [[-.3, .5, -.02, .15], [.3, .5, -.02, .15], [-.17, .68, -.02, .16], [.17, .68, -.02, .16], [0, .74, -.06, .16]]) M(h, ball(r, 14), 0xf2eee6, x, y, z);
    for (const s of [-1, 1]) { M(h, tube(.1, .1, .02, 24), C.dark, s * .135, .33, .345, Math.PI / 2); M(h, tube(.082, .082, .03, 24), 0xdff0fa, s * .135, .33, .345, Math.PI / 2); M(b, cone(.075, .17, 10), 0x3f9a62, s * .085, 1.21, .27, 0, 0, s * Math.PI / 2); M(b, box(.11, .4, .04), 0x8a5a2c, s * .15, 1, .28, -.12, 0, s * .28); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); } M(h, box(.08, .02, .02), C.dark, 0, .34, .36); M(b, ball(.045, 10), 0x2c6a44, 0, 1.21, .29); M(b, box(.18, .36, .03), 0xffffff, 0, 1.02, .27, -.12);
    M(j.armL, tube(.035, .035, .24, 8), C.wood, 0, -.42, .12); M(j.armL, cone(.15, .26, 18), C.gold, 0, -.62, .12); M(j.armL, ball(.045, 8), C.dark, 0, -.76, .12); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** Xiaoman's paper likeness (Stage 55): a flat cut-out with a white edge, of a child with a green post cap and a bag with a fish on it. She herself is far away. */
  likeness: { size: .62, make() {
    const { g, b, h, j } = person({ id: 'likeness', long: 1, wide: .3, shape: gown, coat: 0x2f9a72, legs: C.cream, cuff: C.cream, sleeve: 0x2f9a72, skin: 0xf9cda4, belt: [0x8a5a2c, .29, .86], mood: -.06 });
    M(h, ball(.36, 22), 0x4a2a1c, 0, .36, -.08); for (const s of [-1, 1]) { M(h, ball(.12, 12), 0x4a2a1c, s * .36, .1, -.04); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(h, tube(.34, .37, .2, 24), 0x2f9a72, 0, .62, 0); M(h, tube(.3, .3, .05, 24), 0x2f9a72, 0, .52, .2, .2); M(h, ball(.07, 12), C.gold, 0, .64, .36);
    M(b, box(.07, .8, .05), 0x8a5a2c, 0, .86, .32, -.15, 0, .62); M(b, box(.42, .32, .12), 0xb8743a, .3, .52, .36); M(b, ball(.09, 12), C.gold, .28, .52, .43, 0, 0, 0, [1.3, .7, .3]); M(b, cone(.06, .12, 4), C.gold, .42, .52, .43, 0, 0, Math.PI / 2, [1, 1, .4]);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm);
    M(b, ball(.56, 26), 0xffffff, 0, .56, -.1, 0, 0, 0, [1, 1.12, .06]); M(h, ball(.5, 26), 0xffffff, 0, .36, -.2, 0, 0, 0, [1, 1.05, .06]); j.body.scale.z = .3; return g;
  } },
  /** The conductor of the red bus (Stage 56): a navy coat and cap with a red band, a bag of tickets across the chest and a silver punch. */
  conductor: { size: 1, make() {
    const { g, b, h } = person({ id: 'conductor', long: 1, wide: .32, shape: gown, coat: 0x34466e, legs: C.cream, cuff: C.verm, sleeve: 0x34466e, skin: 0xf0bd92, belt: [C.verm, .3, .86], mood: .02 });
    M(h, ball(.36, 22), 0x2a2028, 0, .36, -.08); M(h, tube(.39, .36, .12, 24), C.verm, 0, .58, -.01); M(h, tube(.46, .38, .15, 24), 0x34466e, 0, .7, -.02); M(h, ball(.3, 18), C.ink, 0, .55, .26, 0, 0, 0, [1, .14, .75]); M(h, ball(.06, 12), C.gold, 0, .7, .4);
    for (const s of [-1, 1]) { M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(b, ball(.035, 8), C.gold, s * .1, 1, .3); }
    M(b, box(.07, .8, .05), 0x8a5a2c, 0, .86, .32, -.15, 0, .62); M(b, box(.44, .34, .13), 0xb8743a, .3, .5, .36); for (const [i, c] of [0xfff6dc, C.gold, 0xf0b0a0].entries()) M(b, box(.11, .2, .02), c, .18 + i * .12, .7, .37, 0, 0, (1 - i) * .18);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The clockmaker (Stage 57): a sand-coloured shirt under a dark green apron, white hair and moustache, an eyeglass pushed up on the forehead, and a pocket watch on a chain. */
  clockmaker: { size: .98, make() {
    const { g, b, h } = person({ id: 'clockmaker', long: 1, wide: .33, shape: gown, coat: 0xd9b98a, legs: 0x6a5140, cuff: C.cream, sleeve: 0xd9b98a, skin: 0xf0bd92, belt: [0x2f5a48, .31, .8], mood: .02 });
    M(b, box(.44, .82, .1), 0x2f5a48, 0, .6, .31, -.1); M(b, box(.05, .5, .04), 0x2f5a48, -.13, 1.02, .27, -.2, 0, .12); M(b, box(.05, .5, .04), 0x2f5a48, .13, 1.02, .27, -.2, 0, -.12); M(b, box(.26, .16, .05), 0x3f7a62, 0, .5, .38, -.1);
    M(b, tube(.1, .1, .04, 20), C.gold, .16, .74, .4, Math.PI / 2); M(b, tube(.078, .078, .05, 20), 0xffffff, .16, .74, .405, Math.PI / 2); M(b, pill(.012, .26), C.gold, .04, .84, .38, 0, 0, 1.1);
    M(h, ball(.37, 22), 0xf2efe6, 0, .32, -.1); for (const s of [-1, 1]) { M(h, ball(.13, 14), 0xf2efe6, s * .32, .32, .02); M(h, pill(.045, .13), 0xf2efe6, s * .08, .18, .35, 0, 0, s * 1.25); M(h, ball(.055, 10), 0xf39a94, s * .22, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(h, box(.6, .05, .5), 0x5a3a28, 0, .57, .02, .12); M(h, tube(.11, .09, .16, 18), C.dark, .13, .6, .3, 1.35); M(h, tube(.08, .08, .03, 18), 0xbfe6ff, .13, .62, .385, 1.35); return g;
  } },
  /** The traffic officer (Stage 58): a white cap, a bright yellow vest with two silver bands over a dark blue uniform, white gloves and a whistle. */
  officer: { size: 1, make() {
    const { g, b, h } = person({ id: 'officer', wide: .35, shape: slim, coat: 0x2c3e66, legs: 0x24304e, cuff: 0xffffff, sleeve: 0x2c3e66, skin: 0xf0c49a, belt: [0xffffff, .3, .8], brow: 0x3a2a24, mood: -.1 });
    M(b, box(.56, .52, .08), 0xd8ee3a, 0, .94, .27, -.12); M(b, box(.56, .52, .08), 0xd8ee3a, 0, .94, -.27, .12); for (const y of [.82, 1.02]) for (const s of [-1, 1]) M(b, box(.58, .06, .09), 0xe8eef4, 0, y, s * (.275 + (.94 - y) * .12), s * -.12); M(b, ball(.045, 10), C.gold, .1, 1.1, .33);
    M(h, ball(.36, 22), 0x3a2a24, 0, .32, -.08); M(h, tube(.38, .35, .16, 24), 0x2c3e66, 0, .6, 0); M(h, tube(.47, .38, .16, 24), 0xffffff, 0, .74, 0); M(h, ball(.31, 18), C.ink, 0, .54, .24, 0, 0, 0, [1, .14, .8]); M(h, ball(.07, 12), C.gold, 0, .66, .37);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The airport clerk (Stage 59): a sky blue uniform with a white collar, a red scarf tied in a bow, a small blue hat with a golden wing on it, and a neat bun. */
  groundcrew: { size: .98, make() {
    const { g, b, h } = person({ id: 'groundcrew', long: 1, wide: .31, shape: gown, coat: 0x4a9ad4, legs: C.cream, cuff: 0xffffff, sleeve: 0x4a9ad4, skin: 0xf6cfa4, belt: [0x27508a, .3, .86], mood: .05 });
    M(b, tube(.2, .25, .1, 24), 0xffffff, 0, 1.28, .02); M(b, ball(.06, 12), 0xd8342b, 0, 1.2, .25); for (const s of [-1, 1]) M(b, cone(.09, .2, 10), 0xd8342b, s * .12, 1.21, .24, 0, 0, s * Math.PI / 2); M(b, box(.16, .09, .02), C.gold, .15, 1, .285); M(b, box(.16, .03, .025), 0xffffff, .15, 1, .29);
    M(h, ball(.37, 22), 0x4a2c20, 0, .33, -.07); M(h, ball(.17, 16), 0x4a2c20, 0, .3, -.44); M(h, ring(.13, .03, 16), 0xd8342b, 0, .3, -.36); M(h, tube(.2, .24, .15, 24), 0x27508a, .06, .7, .02, 0, 0, -.14); M(h, ball(.05, 10), C.gold, .06, .7, .24); for (const s of [-1, 1]) M(h, ball(.05, 10), C.gold, .06 + s * .1, .72, .23, 0, 0, s * .3, [1.9, .5, .4]);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The innkeeper (Stage 60): a round man in a plum gown with an apron the colour of straw, a flat cap, a curled black moustache, and a ring of keys on his belt. */
  innkeeper: { size: 1, make() {
    const { g, b, h } = person({ id: 'innkeeper', long: 1, wide: .38, shape: gown, coat: 0x7a4a86, legs: C.cream, cuff: 0xf2d9a0, sleeve: 0x7a4a86, skin: 0xf2c49a, belt: [0x5a3424, .32, .84], brow: 0x3a2a24, mood: .02 });
    M(b, ball(.3, 20), 0xf0d48a, 0, .72, .14, 0, 0, 0, [1.05, 1.25, .8]); M(b, box(.36, .3, .03), 0xf0d48a, 0, 1.06, .3, -.12); M(b, ring(.1, .02, 16), C.gold, .3, .74, .24); for (let i = 0; i < 3; i++) { M(b, box(.03, .2, .02), i % 2 ? 0xb8c2cc : C.gold, .24 + i * .06, .56, .28, 0, 0, (i - 1) * .2); M(b, box(.06, .03, .02), i % 2 ? 0xb8c2cc : C.gold, .26 + i * .06, .48, .28); }
    M(h, ball(.37, 22), 0x3a2a24, 0, .33, -.08); M(h, tube(.36, .38, .12, 24), 0x5a3424, 0, .58, 0); M(h, ball(.4, 22), 0x7a4a86, 0, .66, -.02, 0, 0, 0, [1.02, .34, 1.02]); M(h, ball(.06, 12), C.gold, 0, .8, 0);
    for (const s of [-1, 1]) { M(h, ball(.08, 12), 0x3a2a24, s * .08, .205, .345, 0, 0, s * -.3, [1.4, .5, .6]); M(h, ball(.04, 8), 0x3a2a24, s * .2, .25, .31); M(h, ball(.055, 10), 0xf39a94, s * .23, .16, .27, 0, 0, 0, [1, .7, .4]); } M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The courier of the lamp route (Stage 99): an indigo jacket with a lantern on a short pole, a knitted cap with a bobble and a long braid over one shoulder. */
  nightcourier: { size: .98, make() {
    const { g, b, h } = person({ id: 'nightcourier', long: 1, wide: .31, shape: gown, coat: 0x3a4a8a, legs: 0x2c3050, cuff: 0xffd65a, sleeve: 0x3a4a8a, skin: 0xf4c89c, belt: [0xffd65a, .3, .86], mood: .04 });
    M(b, box(.62, .07, .5), 0xffd65a, 0, 1.04, 0); M(b, box(.09, .92, .05), 0x6a3a5a, 0, .92, .33, -.1, 0, -.72); M(b, box(.32, .3, .18), 0x6a3a5a, -.32, .5, .3); M(b, ball(.03, 8), C.gold, -.32, .54, .41);
    M(b, tube(.025, .025, 1.3, 8), 0x6a4a34, .52, .95, .2, 0, 0, -.12); M(b, ball(.15, 14), 0xffd65a, .6, 1.68, .2, 0, 0, 0, [1, 1.15, 1]); M(b, tube(.09, .09, .05, 12), C.ink, .59, 1.85, .2); M(b, tube(.09, .09, .05, 12), C.ink, .61, 1.5, .2);
    M(h, ball(.37, 22), 0x2a2030, 0, .33, -.08); M(h, ball(.39, 22), 0x6a3a7a, 0, .52, -.03, 0, 0, 0, [1, .7, 1]); M(h, ball(.11, 14), 0xffd65a, 0, .86, -.03); M(h, ball(.12, 12), 0x2a2030, -.3, .05, .2); M(h, ball(.1, 12), 0x2a2030, -.36, -.1, .24); M(h, ball(.08, 10), 0x2a2030, -.4, -.24, .26); M(h, ball(.045, 8), 0xffd65a, -.43, -.33, .27);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The courier who also repairs things (Stage 61): an orange jacket with a silver band, dark trousers, an orange cap with a peak, a big green bag across the chest and a spanner that sticks out of it. */
  courier: { size: 1, make() {
    const { g, b, h } = person({ id: 'courier', wide: .34, shape: slim, coat: 0xf08a2c, legs: 0x3a4a5c, cuff: C.cream, skin: 0xf0c090, belt: [0x5a3424, .3, .84], brow: 0x3a2a24, mood: .02 });
    M(b, box(.62, .07, .5), 0xe4eaf0, 0, 1.02, 0); M(b, box(.09, .98, .05), 0x2f7a5a, 0, .92, .33, -.1, 0, .72); M(b, box(.36, .34, .2), 0x2f7a5a, .32, .5, .3); M(b, box(.38, .14, .22), 0x246048, .32, .62, .3); M(b, ball(.03, 8), C.gold, .32, .56, .42);
    M(b, box(.07, .34, .04), 0xb8c2cc, .42, .8, .26, 0, 0, -.2); M(b, ring(.07, .03, 12), 0xb8c2cc, .46, 1, .26);
    M(h, ball(.37, 22), 0x3a2a24, 0, .33, -.08); M(h, ball(.39, 22), 0xf08a2c, 0, .5, -.03, 0, 0, 0, [1, .72, 1]); M(h, box(.44, .05, .28), 0xd87418, 0, .52, .38, .12); M(h, ball(.09, 14), 0xffffff, 0, .66, .3, 0, 0, 0, [1, 1, .4]);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .22, .19, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The tour guide (Stage 62): a sky-blue jacket, a yellow cap, a badge on a cord, and a little red flag on a long stick. */
  guide: { size: 1, make() {
    const { g, b, h } = person({ id: 'guide', wide: .31, shape: slim, coat: 0x4aa8d8, legs: 0x4a4456, cuff: C.cream, skin: 0xf6cfa4, belt: [0x5a3424, .3, .84], brow: 0x3a2a24, mood: .03 });
    M(b, box(.05, .5, .03), C.gold, -.08, 1.05, .31, -.1, 0, -.25); M(b, box(.05, .5, .03), C.gold, .08, 1.05, .31, -.1, 0, .25); M(b, box(.2, .26, .04), 0xffffff, 0, .76, .34, -.1);
    M(b, tube(.022, .022, 1.9, 8), 0xb8c2cc, .52, 1.25, .2); M(b, box(.46, .3, .03), 0xe0523a, .76, 2.04, .2); M(b, ball(.04, 8), C.gold, .52, 2.22, .2);
    M(h, ball(.37, 22), 0x3a2a24, 0, .33, -.08); M(h, ball(.39, 22), 0xf6c62c, 0, .5, -.03, 0, 0, 0, [1, .7, 1]); M(h, box(.46, .05, .3), 0xd8a81c, 0, .52, .38, .12); M(h, ball(.13, 12), 0x3a2a24, 0, .3, -.44);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .22, .19, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The keeper of the weather station (Stage 63): a teal raincoat with a hood down the back, round glasses, a grey bun and a rain gauge in the hand. */
  forecaster: { size: 1, make() {
    const { g, b, h } = person({ id: 'forecaster', wide: .35, shape: slim, coat: 0x2f8f8a, legs: 0x3a3f5c, cuff: C.cream, skin: 0xf0c49a, belt: [0x2a5a58, .3, .84], brow: 0x6a6472, mood: .02 });
    M(b, ball(.24, 14), 0x257570, 0, 1.02, -.22, 0, 0, 0, [1.3, .9, .7]); M(b, box(.05, .7, .03), C.gold, 0, .78, .34, -.1); M(b, tube(.08, .08, .4, 14), 0xbfe0f5, .42, .62, .28); M(b, tube(.07, .07, .14, 12), 0x3aa0ff, .42, .5, .28); M(b, tube(.1, .09, .05, 14), C.dark, .42, .84, .28);
    M(h, ball(.38, 22), 0xa8a4b0, 0, .38, -.07); M(h, ball(.17, 14), 0xa8a4b0, 0, .72, -.14); M(h, tube(.015, .015, .3, 6), C.gold, 0, .74, -.14, 0, 0, 1.2);
    for (const s of [-1, 1]) { M(h, ring(.1, .016, 18), C.dark, s * .14, .29, .36); M(h, ball(.055, 10), 0xf39a94, s * .22, .17, .29, 0, 0, 0, [1, .7, .4]); } M(h, box(.08, .016, .016), C.dark, 0, .3, .37); M(h, wire('smile3', [[-.07, .15, .33], [0, .11, .345], [.07, .15, .33]], .014), C.verm); return g;
  } },
  /** The tea seller of the market (Stage 65): a long leaf-green coat, a cream apron with a tea leaf on it, silver hair in a bun with a wooden pin, and a tin of tea at the belt. */
  teaseller: { size: 1, make() {
    const { g, b, h } = person({ id: 'teaseller', long: 1, wide: .33, shape: gown, coat: 0x6a9a3f, legs: C.cream, cuff: C.cream, sleeve: 0x6a9a3f, skin: 0xf0c49a, belt: [0x7a4a24, .32, .86], brow: 0x8a8690, mood: .03 });
    M(b, box(.46, .7, .05), C.cream, 0, .54, .37, -.16); for (const s of [-1, 1]) M(b, ball(.09, 12), 0x3f7a34, s * .07, .64, .41, 0, 0, s * .8, [1.4, .5, .3]); M(b, tube(.1, .1, .24, 16), C.verm, .36, .74, .14); M(b, tube(.105, .105, .05, 16), C.gold, .36, .84, .14);
    M(h, ball(.38, 22), 0xc8c4d0, 0, .38, -.08); M(h, ball(.19, 16), 0xc8c4d0, 0, .78, -.1); M(h, tube(.02, .02, .56, 8), C.wood, 0, .8, -.1, 0, 0, 1.3); M(h, ball(.05, 10), 0x3f7a34, .27, .87, -.1);
    for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .18, .29, 0, 0, 0, [1, .7, .4]); M(h, wire('teasmile', [[-.08, .15, .33], [0, .1, .345], [.08, .15, .33]], .015), C.verm); return g;
  } },
  /** The printer of the night shift (Stage 68): blue overalls with ink on them, a square hat folded from newspaper, tired eyes, and a rag in the pocket. */
  printer: { size: 1, make() {
    const { g, b, h, j } = person({ id: 'printer', wide: .35, shape: slim, coat: 0xf2ead6, legs: 0x2f5a9a, cuff: 0xf2ead6, sleeve: 0xf2ead6, skin: 0xf0c49a, belt: [0x2f5a9a, .3, .8], brow: 0x5a3424, mood: .1 });
    M(b, box(.46, .5, .05), 0x2f5a9a, 0, .92, .31, -.12); for (const s of [-1, 1]) M(b, box(.08, .42, .04), 0x2f5a9a, s * .17, 1.14, .23, -.3); M(b, box(.2, .14, .03), 0x244878, .06, .84, .345, -.12); M(b, box(.12, .12, .03), 0xffffff, .08, .92, .35, -.12, 0, .3); for (const [x, y] of [[-.14, .98], [-.09, .76], [.15, 1.04]]) M(b, ball(.035, 8), 0x1f1a3a, x, y, .35, 0, 0, 0, [1.2, .9, .4]); M(j.armR, ball(.1, 12), 0x3a3560, 0, -.52, .02);
    M(h, ball(.375, 22), 0x5a3424, 0, .34, -.08); M(h, box(.56, .26, .5), 0xf4f0e6, 0, .68, -.03); for (const y of [.62, .69, .76]) M(h, box(.42, .018, .01), 0x6a6678, 0, y, .225); for (const s of [-1, 1]) M(h, box(.12, .022, .02), 0xb07a6a, s * .135, .225, .335); M(h, wire('printsmile', [[-.06, .14, .335], [0, .125, .345], [.06, .14, .335]], .014), C.verm); return g;
  } },
  /** Rui, grown up (Stage 76): a dark blue graduate's gown with a gold collar, a flat black cap with a tassel, short black hair and the gold fish on her chest. */
  graduate: { size: .98, make() {
    const { g, b, h } = person({ id: 'graduate', long: 1, wide: .31, shape: gown, coat: 0x2a3a6a, legs: C.cream, cuff: C.gold, sleeve: 0x2a3a6a, skin: 0xf9cda4, belt: [C.gold, .29, .86], mood: -.08 });
    M(h, ball(.37, 22), C.ink, 0, .36, -.08); for (const s of [-1, 1]) { M(h, ball(.14, 12), C.ink, s * .27, .18, .02); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(h, tube(.24, .26, .12, 20), C.ink, 0, .72, -.03); M(h, box(.74, .05, .74), C.ink, 0, .81, -.03, 0, .5, 0); M(h, ball(.04, 8), C.gold, 0, .86, -.03); M(h, box(.03, .26, .03), C.gold, .34, .7, .04); M(h, ball(.055, 8), C.gold, .34, .56, .04);
    M(b, ball(.08, 10), C.gold, .12, .98, .31, 0, 0, 0, [1.3, .75, .3]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The relay operator of the exercise hall (Stage 85): teal overalls, a yellow cap, one big earphone with a little microphone, and a coil of line over the shoulder. */
  operator: { size: 1, make() {
    const { g, b, h, j } = person({ id: 'operator', wide: .34, shape: slim, coat: 0x2f8a8e, legs: 0x1f5a66, cuff: 0xfff1cf, sleeve: 0x2f8a8e, skin: 0xe8b98a, belt: [0xf2b52a, .29, .84], brow: 0x2a1c28, mood: .02 });
    M(h, ball(.37, 22), 0x2a1c28, 0, .38, -.09); M(h, ball(.32, 20), 0xf2b52a, 0, .54, -.02, 0, 0, 0, [1.08, .55, 1.05]); M(h, box(.34, .05, .22), 0xf2b52a, 0, .55, .34, .18); M(h, ball(.14, 14), 0x3a3560, .4, .32, .02, 0, 0, 0, [.6, 1, 1]); M(h, wire('operatormic', [[.4, .28, .06], [.32, .14, .28], [.14, .12, .36]], .02), 0x3a3560); M(h, ball(.05, 10), 0xd8342b, .14, .12, .36);
    M(b, wire('operatorcoil', [[-.34, 1.16, .02], [-.12, .9, .33], [.16, .66, .31], [.33, .62, .05]], .04), 0x241a30); M(j.armR, box(.18, .24, .05), 0xfff1cf, .02, -.52, .14); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** Xiaoman's grandmother (Stage 71), who speaks through a paper likeness too: a flat cut-out with a white edge, of an old woman with white hair, a red jacket and the old post bag with a fish on it. */
  nainai: { size: .9, make() {
    const { g, b, h, j } = person({ id: 'nainai', long: 1, wide: .31, shape: gown, coat: 0xb8483a, legs: C.cream, cuff: C.gold, sleeve: 0xb8483a, skin: 0xf6cba6, belt: [C.gold, .29, .86], mood: -.02 });
    M(h, ball(.36, 22), 0xd8d4de, 0, .36, -.08); M(h, ball(.18, 16), 0xd8d4de, 0, .72, -.12); M(h, tube(.02, .02, .44, 8), C.gold, 0, .74, -.12, 0, 0, 1.2);
    for (const s of [-1, 1]) { M(h, ring(.095, .012, 18), 0x6a5a48, s * .135, .33, .36); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(b, ball(.035, 8), C.gold, s * .09, 1.02, .3); }
    M(b, box(.07, .8, .05), 0x3f7a34, 0, .86, .32, -.15, 0, -.62); M(b, box(.42, .32, .12), 0x3f7a34, -.3, .52, .36); M(b, ball(.09, 12), C.gold, -.32, .52, .43, 0, 0, 0, [1.3, .7, .3]); M(b, cone(.06, .12, 4), C.gold, -.18, .52, .43, 0, 0, Math.PI / 2, [1, 1, .4]);
    M(h, wire('nainaismile', [[-.07, .15, .335], [0, .115, .35], [.07, .15, .335]], .014), C.verm);
    M(b, ball(.56, 26), 0xffffff, 0, .56, -.1, 0, 0, 0, [1, 1.12, .06]); M(h, ball(.5, 26), 0xffffff, 0, .36, -.2, 0, 0, 0, [1, 1.05, .06]); j.body.scale.z = .3; return g;
  } },
  /** The two retired carriers (Stage 72): he has a green cap with a peak and white eyebrows, she a green scarf, grey hair in a bun and a flower. */
  postman: { size: 1, make() {
    const { g, b, h } = person({ id: 'postman', wide: .36, shape: slim, coat: 0x2f7a52, legs: 0x3a4a3c, cuff: C.gold, skin: 0xf0c49a, belt: [0x5a3424, .3, .84], brow: 0xf6efe0, mood: -.1 });
    M(h, ball(.365, 22), 0xe4e2ea, 0, .32, -.08); M(h, tube(.36, .37, .18, 24), 0x2f7a52, 0, .6, -.02); M(h, tube(.44, .38, .1, 24), 0x2f7a52, 0, .72, -.02); M(h, ball(.28, 18), C.ink, 0, .54, .28, 0, 0, 0, [1, .14, .7]); M(h, ball(.07, 12), C.gold, 0, .64, .35, 0, 0, 0, [1.3, .8, .5]);
    for (const s of [-1, 1]) { M(h, ball(.1, 12), 0xf6efe0, s * .09, .19, .34, 0, 0, s * -.3, [1.3, .5, .6]); M(h, ball(.055, 10), 0xf39a94, s * .22, .21, .28, 0, 0, 0, [1, .7, .4]); M(b, ball(.035, 8), C.gold, s * .09, .98, .3); } M(b, ball(.07, 10), 0xe0523a, .18, 1.08, .25); return g;
  } },
  postlady: { size: .96, make() {
    const { g, b, h } = person({ id: 'postlady', long: 1, wide: .32, shape: gown, coat: 0xc8506a, legs: C.cream, cuff: C.cream, sleeve: 0xc8506a, skin: 0xf6cba6, belt: [0x2f7a52, .3, .86], mood: -.06 });
    M(h, ball(.375, 22), 0xe4e2ea, 0, .35, -.09); M(h, ball(.2, 16), 0xe4e2ea, 0, .78, -.1); M(h, ball(.08, 10), 0xe0523a, .3, .58, .12); M(h, ball(.04, 8), C.gold, .33, .58, .19); M(b, ring(.25, .07), 0x2f7a52, 0, 1.16, .02, Math.PI / 2); M(b, box(.14, .36, .05), 0x2f7a52, .12, .98, .3, -.15);
    for (const s of [-1, 1]) { M(h, ring(.1, .013, 18), 0x6a5a48, s * .135, .33, .36); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); } M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The translator (Stage 75): a plum coat, a scarf of two colours for two languages, short grey hair, green glasses, a stick of chalk behind the ear and a red dictionary under the arm. */
  translator: { size: 1.01, make() {
    const { g, b, h, j } = person({ id: 'translator', long: 1, wide: .32, shape: gown, coat: 0x7a4a9a, legs: 0x4a3a5c, cuff: C.gold, sleeve: 0x7a4a9a, skin: 0xe8b88a, belt: [C.gold, .3, .86], mood: .04 });
    M(h, ball(.375, 22), 0xb9b6c4, 0, .37, -.09); for (const s of [-1, 1]) { M(h, ball(.12, 12), 0xb9b6c4, s * .3, .3, .06); M(h, ring(.1, .02, 18), 0x2f9a6a, s * .135, .33, .36); M(h, ball(.055, 10), 0xe89a84, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(b, box(.13, .42, .05), s < 0 ? 0x2f78c4 : 0xf08a3a, s * .1, .95, .3, -.14); }
    M(b, ring(.25, .07), 0xf08a3a, 0, 1.16, .02, Math.PI / 2); M(h, pill(.026, .3), 0xffffff, .36, .46, .1, .9, 0, .3); M(j.armL, box(.12, .34, .28), 0xd8342b, 0, -.42, .08); M(j.armL, box(.1, .3, .25), 0xfff6e8, .02, -.42, .1); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** Rui, grown up (Stage 76): a dark blue graduate's gown with a gold collar, a flat black cap with a tassel, short black hair and the gold fish on her chest. */
  graduate: { size: .98, make() {
    const { g, b, h } = person({ id: 'graduate', long: 1, wide: .31, shape: gown, coat: 0x2a3a6a, legs: C.cream, cuff: C.gold, sleeve: 0x2a3a6a, skin: 0xf9cda4, belt: [C.gold, .29, .86], mood: -.08 });
    M(h, ball(.37, 22), C.ink, 0, .36, -.08); for (const s of [-1, 1]) { M(h, ball(.14, 12), C.ink, s * .27, .18, .02); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(h, tube(.24, .26, .12, 20), C.ink, 0, .72, -.03); M(h, box(.74, .05, .74), C.ink, 0, .81, -.03, 0, .5, 0); M(h, ball(.04, 8), C.gold, 0, .86, -.03); M(h, box(.03, .26, .03), C.gold, .34, .7, .04); M(h, ball(.055, 8), C.gold, .34, .56, .04);
    M(b, ball(.08, 10), C.gold, .12, .98, .31, 0, 0, 0, [1.3, .75, .3]); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** Her old examiner (Stage 76): a long brown robe, white hair and beard, round glasses and a red pen behind his ear. */
  examiner: { size: 1.02, make() {
    const { g, h } = person({ id: 'examiner', long: 1, wide: .32, shape: gown, coat: 0x6a4a3a, legs: 0x3a3f5c, cuff: C.cream, sleeve: 0x6a4a3a, skin: 0xf0c49a, belt: [C.wood, .3, .84], brow: 0xf6efe0, mood: .02 });
    M(h, ball(.365, 22), 0xf4f2f6, 0, .33, -.09); M(h, ball(.2, 14), 0xf4f2f6, 0, .02, .24, 0, 0, 0, [1, 1.1, .55]); M(h, ball(.05, 8), C.verm, -.34, .48, .02); M(h, box(.05, .26, .05), C.verm, -.34, .36, .02, .5, 0, 0);
    for (const s of [-1, 1]) { M(h, ring(.1, .013, 18), C.ink, s * .135, .33, .36); M(h, ball(.09, 10), 0xf4f2f6, s * .08, .18, .34, 0, 0, s * -.3, [1.3, .5, .6]); } return g;
  } },
  /** The professor who sits on the panel (Stage 77): a dark blue gown with a gold hood, a bald top, grey hair at the sides, a grey beard and square glasses. */
  professor: { size: 1.04, make() {
    const { g, b, h, j } = person({ id: 'professor', long: 1, wide: .35, shape: gown, coat: 0x27356a, legs: C.cream, cuff: C.gold, sleeve: 0x27356a, skin: 0xeebf94, belt: [C.gold, .29, .86], brow: 0x9a94a6, mood: .02 });
    for (const s of [-1, 1]) { M(b, box(.11, .9, .04), C.gold, s * .14, .72, .34, -.13, 0, s * .1); M(h, ball(.16, 14), 0xb8b2c2, s * .33, .36, -.1); M(h, box(.17, .12, .02), 0x3a2a24, s * .135, .33, .345); M(h, box(.135, .09, .025), 0xdff0fa, s * .135, .33, .35); M(h, ball(.055, 10), 0xf39a94, s * .22, .19, .28, 0, 0, 0, [1, .7, .4]); }
    M(h, ball(.34, 20), 0xb8b2c2, 0, .24, -.17); M(h, ball(.2, 14), 0xd8d4dc, 0, .0, .24, 0, 0, 0, [1.05, 1.1, .55]); M(h, box(.08, .02, .02), 0x3a2a24, 0, .34, .36);
    M(j.armR, box(.22, .3, .06), 0x8a3a34, 0, -.62, .14); M(j.armR, box(.18, .26, .07), 0xfff6dc, .012, -.62, .14); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The singer of the empty hall (Stage 81): a plum gown with gold dots, long black hair with a red flower, and a microphone. */
  singer: { size: 1, make() {
    const { g, b, h, j } = person({ id: 'singer', long: 1, wide: .32, shape: gown, coat: cloth('singer', '#7a2f8a', '#f6d77a', 'petal', 6, 4), legs: C.cream, cuff: C.gold, sleeve: 0x7a2f8a, skin: 0xf9cda4, belt: [C.gold, .29, .86], mood: .06 });
    M(h, ball(.38, 22), 0x241722, 0, .37, -.08); M(h, ball(.24, 18), 0x241722, 0, .02, -.38); for (const s of [-1, 1]) { M(h, pill(.09, .36), 0x241722, s * .33, .02, -.04); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(h, ball(.1, 10), C.verm, .28, .6, .1); M(h, ball(.05, 8), C.gold, .3, .62, .18); M(j.armR, tube(.032, .022, .3, 10), C.dark, 0, -.46, .1, .7); M(j.armR, ball(.075, 12), 0xc8d2ef, 0, -.34, .2); M(b, ring(.18, .02, 18), C.gold, 0, 1.12, .03, Math.PI / 2 - .3);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The pianist: a black tailcoat, a white shirt with a red bow tie, silver hair and round glasses. */
  pianist: { size: 1.02, make() {
    const { g, b, h } = person({ id: 'pianist', wide: .34, shape: slim, coat: 0x2a2434, legs: 0x1c1822, cuff: 0xffffff, sleeve: 0x2a2434, skin: 0xf0c49a, belt: [C.dark, .3, .8], brow: 0xb9b6c4, mood: -.06 });
    M(b, box(.2, .5, .03), 0xffffff, 0, .94, .29, -.12); for (const s of [-1, 1]) M(b, cone(.07, .15, 8), C.verm, s * .07, 1.19, .3, 0, 0, s * Math.PI / 2); M(b, ball(.035, 8), C.verm, 0, 1.19, .33); for (const y of [.94, .78]) M(b, ball(.022, 8), C.dark, 0, y, .32);
    M(h, ball(.37, 22), 0xcfccd8, 0, .38, -.09); M(h, ball(.19, 14), 0xcfccd8, -.14, .66, .05, 0, 0, .3, [1.3, .6, .9]); for (const s of [-1, 1]) M(h, ring(.1, .013, 18), C.dark, s * .135, .33, .36); M(h, box(.08, .014, .014), C.dark, 0, .34, .365);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The stagehand of the play next door: black clothes, a headset, a cap and a coil of cable over one shoulder. */
  stagehand: { size: .98, make() {
    const { g, b, h } = person({ id: 'stagehand', wide: .34, shape: slim, coat: 0x34363f, legs: 0x23242c, cuff: 0x34363f, sleeve: 0x34363f, skin: 0xeab58a, belt: [0xf6c62c, .29, .8], mood: -.02 });
    M(h, ball(.36, 22), 0x3a2230, 0, .36, -.08); M(h, tube(.3, .34, .17, 22), 0x2c3e6b, 0, .62, -.02); M(h, box(.4, .05, .26), 0x2c3e6b, 0, .56, .34, .12);
    M(h, ring(.38, .025, 26), C.dark, 0, .36, -.02); for (const s of [-1, 1]) M(h, ball(.1, 12), C.dark, s * .37, .28, 0, 0, 0, 0, [.6, 1.1, 1]); M(h, tube(.012, .012, .26, 6), C.dark, -.3, .14, .2, .9, 0, .4); M(h, ball(.035, 8), C.dark, -.2, .08, .32);
    M(b, ring(.22, .035, 22), 0xf6c62c, .22, .86, .1, .3, .5, .1); M(b, ring(.19, .03, 22), 0xf6c62c, .24, .86, .12, .5, .7, .1); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** Behind the scenes (Stage 82): the stage manager, in black with a headset, a list and a roll of tape; and the clown of the opera, with a white patch on the nose and a hat with two wings. */
  stager: { size: 1, make() {
    const { g, b, h } = person({ id: 'stager', wide: .33, shape: slim, coat: 0x34304c, legs: 0x24203a, cuff: 0x34304c, sleeve: 0x34304c, skin: 0xf0c49a, belt: [0x5a3424, .3, .84], brow: 0x3a2430, mood: .08 });
    M(h, ball(.37, 22), 0x3a2430, 0, .37, -.08); M(h, ball(.17, 16), 0x3a2430, 0, .62, -.3); M(h, wire('stagerband', [[-.39, .36, 0], [-.27, .7, 0], [0, .81, 0], [.27, .7, 0], [.39, .36, 0]], .03), C.gold); for (const s of [-1, 1]) M(h, ball(.11, 14), 0xe0523a, s * .39, .34, .02, 0, 0, 0, [.6, 1, 1]); M(h, wire('stagermic', [[-.39, .28, .06], [-.34, .13, .26], [-.17, .1, .36]], .016), 0x8a96a8); M(h, ball(.04, 10), 0x3a3560, -.16, .1, .37);
    M(b, box(.36, .46, .04), 0xc99455, .02, .96, .31, -.12); M(b, box(.3, .38, .02), 0xffffff, .02, .95, .336, -.12); for (const y of [1.06, .98, .9]) M(b, box(.2, .018, .01), 0x8a96a8, .02, y, .345 + (1 - y) * .1, -.12); M(b, ring(.1, .04), C.gold, .33, .8, .06, 0, Math.PI / 2); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  comic: { size: .98, make() {
    const { g, b, h } = person({ id: 'comic', long: 1, wide: .33, shape: gown, coat: 0x2f9a8a, legs: C.cream, cuff: 0xffffff, sleeve: 0x2f9a8a, skin: 0xf6cba6, belt: [C.gold, .31, .84], brow: 0x3a2430, mood: .12 });
    M(h, ball(.36, 22), 0x3a2430, 0, .36, -.08); M(h, ball(.1, 16), 0xffffff, 0, .29, .335, 0, 0, 0, [1.35, 1.1, .3]); M(h, tube(.3, .35, .3, 20), 0x3a2a5c, 0, .7, -.04); M(h, ball(.24, 16), 0x3a2a5c, 0, .9, -.12, 0, 0, 0, [1, .7, .8]); for (const s of [-1, 1]) { M(h, ball(.2, 14), 0x3a2a5c, s * .52, .68, -.08, 0, 0, 0, [1.3, .45, .2]); M(h, ball(.06, 10), 0xf07a6a, s * .22, .19, .28, 0, 0, 0, [1, .7, .4]); M(b, ball(.035, 8), C.gold, s * .09, 1.02, .3); } M(h, ball(.07, 12), C.gold, 0, .72, .29);
    M(h, wire('comicsmile', [[-.12, .18, .325], [-.06, .1, .35], [0, .08, .355], [.06, .1, .35], [.12, .18, .325]], .018), C.verm); M(b, ball(.2, 16), 0xffffff, 0, 1.06, .2, 0, 0, 0, [1.3, .5, .6]); return g;
  } },
  /** The reporter of Echo Village Radio (Stage 83): a coral jacket, a short brown bob under big headphones, a station badge with a wave on it, and a microphone in her hand. */
  reporter: { size: 1, make() {
    const { g, b, h, j } = person({ id: 'reporter', wide: .32, shape: slim, coat: 0xe8705a, legs: 0x2c4a6a, cuff: 0xffffff, sleeve: 0xe8705a, skin: 0xf6cfa4, belt: [0x2c4a6a, .3, .84], brow: 0x5a3424, mood: .06 });
    M(h, ball(.385, 22), 0x7a4a2a, 0, .36, -.08); for (const s of [-1, 1]) { M(h, ball(.17, 14), 0x7a4a2a, s * .32, .17, -.06, 0, 0, 0, [.8, 1.3, 1]); M(h, ball(.13, 14), 0x2f9a92, s * .41, .34, .03, 0, 0, 0, [.6, 1, 1]); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); } M(h, wire('reporterband', [[-.41, .38, 0], [-.29, .72, 0], [0, .83, 0], [.29, .72, 0], [.41, .38, 0]], .035), 0xfff1cf);
    M(b, box(.24, .18, .03), 0xfff1cf, .13, 1, .29, -.12); M(b, wire('reporterwave', [[.05, 1, .315], [.09, 1.04, .315], [.13, .96, .32], [.17, 1.04, .315], [.21, 1, .315]], .012), C.verm); M(b, box(.05, .5, .04), 0xffffff, -.02, .98, .28, -.12);
    M(j.armR, tube(.045, .035, .32, 12), 0x3a3560, .02, -.42, .16, .8); M(j.armR, ball(.1, 14), 0xb8c2cc, .02, -.28, .3); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The relay operator of the exercise hall (Stage 85): teal overalls, a yellow cap, one big earphone with a little microphone, and a coil of line over the shoulder. */
  operator: { size: 1, make() {
    const { g, b, h, j } = person({ id: 'operator', wide: .34, shape: slim, coat: 0x2f8a8e, legs: 0x1f5a66, cuff: 0xfff1cf, sleeve: 0x2f8a8e, skin: 0xe8b98a, belt: [0xf2b52a, .29, .84], brow: 0x2a1c28, mood: .02 });
    M(h, ball(.37, 22), 0x2a1c28, 0, .38, -.09); M(h, ball(.32, 20), 0xf2b52a, 0, .54, -.02, 0, 0, 0, [1.08, .55, 1.05]); M(h, box(.34, .05, .22), 0xf2b52a, 0, .55, .34, .18); M(h, ball(.14, 14), 0x3a3560, .4, .32, .02, 0, 0, 0, [.6, 1, 1]); M(h, wire('operatormic', [[.4, .28, .06], [.32, .14, .28], [.14, .12, .36]], .02), 0x3a3560); M(h, ball(.05, 10), 0xd8342b, .14, .12, .36);
    M(b, wire('operatorcoil', [[-.34, 1.16, .02], [-.12, .9, .33], [.16, .66, .31], [.33, .62, .05]], .04), 0x241a30); M(j.armR, box(.18, .24, .05), 0xfff1cf, .02, -.52, .14); M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The warden of the village (Stage 89): a plum coat with a red armband and brass buttons, short grey hair under a flat cap, and a brass whistle. */
  warden: { size: 1.02, make() {
    const { g, b, h, j } = person({ id: 'warden', wide: .37, shape: slim, coat: 0x7a3a6a, legs: 0x3f2c48, cuff: C.gold, sleeve: 0x7a3a6a, skin: 0xe8b48a, belt: [C.dark, .3, .8], brow: 0x6a6474, mood: -.04 });
    for (const y of [.74, .9, 1.06]) M(b, ball(.035, 10), C.gold, 0, y, .31); M(j.armL, tube(.13, .13, .16, 16), C.verm, 0, -.12, 0); M(j.armL, ball(.04, 8), C.gold, 0, -.12, .13); M(b, wire('wardencord', [[-.17, 1.19, .19], [0, .96, .32], [.17, 1.19, .19]], .015), C.cream); M(b, tube(.035, .035, .12, 10), C.gold, 0, .93, .34, 0, 0, Math.PI / 2);
    M(h, ball(.37, 22), 0xa8a2b2, 0, .37, -.09); for (const s of [-1, 1]) { M(h, ball(.13, 14), 0xa8a2b2, s * .3, .2, -.08); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(h, tube(.3, .34, .17, 24), 0x3f2c48, 0, .66, -.03); M(h, box(.34, .04, .2), 0x3f2c48, 0, .6, .29, .2); M(h, ball(.05, 10), C.gold, 0, .69, .31); M(h, wire('wardensmile', [[-.07, .155, .33], [0, .125, .345], [.07, .155, .33]], .014), C.verm); return g;
  } },
  /** The village lawyer (Stage 90): a navy suit with a white collar and a red tie, grey hair parted at the side, round spectacles and a thick red law book in the arm. */
  lawyer: { size: 1, make() {
    const { g, b, h } = person({ id: 'lawyer', wide: .33, shape: slim, coat: 0x2a3560, legs: 0x23283a, cuff: 0xffffff, sleeve: 0x2a3560, skin: 0xf0c497, belt: [0x23283a, .3, .84], brow: 0x6a6470, mood: .02 });
    M(b, box(.2, .26, .04), 0xffffff, 0, 1.02, .31, -.1); M(b, box(.07, .36, .04), C.verm, 0, .93, .34, -.1); M(b, box(.3, .38, .12), 0xb8342b, .34, .78, .28, 0, -.3); M(b, box(.22, .05, .13), C.gold, .34, .86, .285, 0, -.3); M(b, box(.22, .05, .13), C.gold, .34, .7, .285, 0, -.3);
    M(h, ball(.37, 22), 0x8a8490, 0, .37, -.09); M(h, ball(.2, 14), 0x8a8490, -.14, .72, .04, 0, 0, .3, [1.5, .55, 1.1]); for (const s of [-1, 1]) { M(h, ring(.1, .014, 18), 0x3a2a24, s * .135, .33, .36); M(h, ball(.055, 10), 0xf39a94, s * .22, .19, .28, 0, 0, 0, [1, .7, .4]); } M(h, box(.08, .018, .018), 0x3a2a24, 0, .34, .37);
    M(h, wire('lawyersmile', [[-.07, .15, .335], [0, .118, .35], [.07, .15, .335]], .014), C.verm); return g;
  } },
  /** The old cook who keeps a diary (Stage 93): a plum dress, a cream apron with one drop of water on it, a white headscarf over grey hair, round glasses, and the diary under her arm. */
  diarist: { size: .94, make() {
    const { g, b, h } = person({ id: 'diarist', long: 1, wide: .32, shape: gown, coat: 0x7a4a7a, legs: C.cream, cuff: C.cream, sleeve: 0x7a4a7a, skin: 0xf6cba6, belt: [C.cream, .3, .86], mood: -.04 });
    M(h, ball(.36, 22), 0xc8c4d0, 0, .34, -.08); M(h, ball(.385, 22), 0xffffff, 0, .42, -.09, 0, 0, 0, [1.01, .9, 1]); M(h, ball(.16, 14), 0xc8c4d0, 0, .5, -.42);
    for (const s of [-1, 1]) { M(h, ring(.095, .012, 18), 0x6a5a48, s * .135, .33, .36); M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(b, box(.42, .6, .05), C.cream, 0, .52, .36, -.18); M(b, ball(.06, 10), 0x5ab4e8, 0, .58, .42, 0, 0, 0, [1, 1.3, .4]); M(b, box(.3, .36, .1), 0x8a5a34, -.34, .72, .3, 0, 0, .15); M(b, box(.26, .32, .02), 0xf8ecd0, -.34, .72, .36, 0, 0, .15);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The dispatch clerk (Stage 98): a green eyeshade, a navy waistcoat over a cream shirt, a pencil behind the ear and a bundle of envelopes under the arm. */
  dispatcher: { size: .99, make() {
    const { g, b, h } = person({ id: 'dispatcher', wide: .34, shape: slim, coat: 0x2f4a7a, legs: 0x4a4038, cuff: C.cream, sleeve: C.cream, skin: 0xf2c49a, belt: [C.gold, .29, .84], brow: 0x3a2a24, mood: -.06 });
    M(h, ball(.37, 22), 0x2a2024, 0, .4, -.08); M(h, ring(.35, .04, 24), 0x2f8a5a, 0, .48, 0, Math.PI / 2 - .12); M(h, box(.46, .04, .22), mat(0x4fc07a, { glow: .2 }), 0, .47, .34, .18); M(h, tube(.016, .016, .36, 8), 0xf6c62c, .37, .34, .02, .9);
    M(b, box(.16, .5, .04), C.cream, 0, .98, .29, -.12); for (let i = 0; i < 3; i++) M(b, ball(.022, 8), C.gold, .1, 1.08 - i * .14, .32);
    for (let i = 0; i < 3; i++) M(b, box(.34, .06, .26), 0xfdf6e8, -.38, .68 + i * .07, .24, 0, .2 * i, .1); M(b, box(.06, .22, .28), C.verm, -.38, .75, .24, 0, .2, .1);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The field worker who walks (Stage 98): a straw hat, an olive jacket, a big brown pack with a rolled mat on it and a walking stick. */
  hiker: { size: .98, make() {
    const { g, b, h, j } = person({ id: 'hiker', wide: .36, shape: slim, coat: 0x7a8a3a, legs: 0x5a4a34, cuff: 0xf2d27a, sleeve: 0x7a8a3a, skin: 0xd89a6a, belt: [0x5a3424, .29, .84], brow: 0x2a1c14, mood: -.08 });
    M(h, ball(.36, 22), 0x2a1c14, 0, .34, -.09); M(h, ball(.14, 14), 0x2a1c14, 0, .2, -.4); M(h, cone(.62, .26, 28), 0xe8c46a, 0, .68, 0); M(h, ring(.56, .02), C.verm, 0, .58, 0, Math.PI / 2);
    M(b, box(.6, .66, .34), 0x8a5a34, 0, .9, -.38); M(b, tube(.11, .11, .7, 14), 0x3f8a78, 0, 1.3, -.4, 0, 0, Math.PI / 2); for (const s of [-1, 1]) M(b, box(.07, .5, .05), 0x5a3424, s * .17, 1.0, .29, -.14);
    M(j.armR, tube(.028, .028, 1.3, 8), C.wood, .06, -.62, .14); for (const s of [-1, 1]) M(h, ball(.055, 10), 0xe88a80, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The field worker who rides (Stage 98): a red cycling helmet, a yellow jacket with a silver band, dark shorts and a blue satchel across the chest. */
  rider: { size: 1.01, make() {
    const { g, b, h } = person({ id: 'rider', wide: .34, shape: slim, coat: 0xf6c62c, legs: 0x2c3448, cuff: 0x2c3448, sleeve: 0xf6c62c, skin: 0xeab488, belt: [0xc9d4de, .29, .9], brow: 0x3a2a24, mood: -.1 });
    M(h, ball(.37, 22), 0x3a2418, 0, .36, -.09); M(h, ball(.4, 24), 0xd8453a, 0, .52, -.04, 0, 0, 0, [1.04, .7, 1.1]); for (const x of [-.14, 0, .14]) M(h, box(.05, .05, .62), C.cream, x, .78 - Math.abs(x) * .25, -.04);
    M(b, wire('cyclstrap', [[-.3, 1.16, .16], [0, .9, .33], [.34, .66, .22]], .03), 0x2f5f9a); M(b, box(.3, .3, .14), 0x2f5f9a, .36, .6, .22, 0, -.3); M(b, box(.2, .03, .02), C.cream, .36, .68, .31, 0, -.3);
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm); return g;
  } },
  /** The map seller (Stage 31): a sea-green coat, a straw hat with a paper boat on it, a grey beard, and rolled maps on the back. */
  seller: { size: 1.04, make() {
    const { g, b, h } = person({ id: 'seller', long: 1, wide: .32, shape: gown, coat: 0x2f8a8a, legs: C.cream, cuff: C.gold, sleeve: 0x2f8a8a, skin: 0xeec096, belt: [0x7a4a24, .31, .86], mood: .02 });
    M(h, cone(.62, .3, 22), 0xecd28a, 0, .74, -.02); M(h, cone(.16, .2, 4), 0xffffff, 0, .95, 0); M(h, ball(.2, 14), 0xd8d4dc, 0, .02, .26, 0, 0, 0, [1, 1.15, .5]); for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .29, 0, 0, 0, [1, .7, .4]);
    for (const [x, r] of [[-.2, .35], [0, 0], [.2, -.35]]) M(b, tube(.08, .08, .95, 12), 0xfff6dc, x * 1.4, 1.05, -.34, 0, 0, r); return g;
  } },
  /** The last runner of the race, years later (first drawn for Stage 43; used by Stage 80): grey hair under a red band, her old tracksuit, and the medal that she did win. */
  medalist: { size: 1, make() {
    const { g, b, h } = person({ id: 'medalist', wide: .33, shape: slim, coat: 0xd64036, legs: 0x3a4a6a, cuff: 0xffffff, sleeve: 0xd64036, skin: 0xe8b07a, belt: [0xffffff, .29, .84], mood: .04 });
    M(b, box(.05, .5, .04), 0xffffff, 0, 1, .27, -.08); for (const s of [-1, 1]) M(b, wire('runnercord' + s, [[s * .15, 1.18, .2], [s * .09, .98, .3], [0, .84, .34]], .02), 0x3f7fc0); M(b, ball(.09, 14), C.gold, 0, .8, .36, 0, 0, 0, [1, 1, .35]);
    M(h, ball(.38, 22), 0x9a94a6, 0, .38, -.08); M(h, ball(.17, 14), 0x9a94a6, 0, .74, -.2); for (const [y, z, r] of [[.12, .06, .12], [-.04, .14, .1], [-.18, .2, .085]]) for (const s of [-1, 1]) M(h, ball(r, 12), 0x9a94a6, s * .35, y, z); for (const s of [-1, 1]) M(h, ball(.05, 8), 0xd64036, s * .35, -.27, .22); M(h, tube(.375, .375, .09, 26), 0xd64036, 0, .5, -.03); for (const s of [-1, 1]) M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); M(h, wire('runnersmile', [[-.08, .16, .33], [0, .11, .345], [.08, .16, .33]], .015), C.verm); return g;
  } },
  mei: { size: .58, make() {
    const { g, h } = person({ id: 'mei', long: 1, wide: .3, shape: gown, coat: cloth('mei', '#f2b32c', '#fff1cf', 'petal', 5, 3), legs: C.cream, cuff: C.verm, sleeve: 0xf2b32c, skin: 0xfbdcb6, belt: [C.verm, .29, .86], mood: -.08 });
    M(h, ball(.37, 22), C.ink, 0, .37, -.08); for (const s of [-1, 1]) { M(h, ball(.18, 14), C.ink, s * .3, .7, -.04); M(h, ring(.13, .04), C.verm, s * .24, .6, -.03, Math.PI / 2, s * .5); M(h, ball(.06, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]); }
    M(h, ball(.05, 10), 0x8f3a3a, 0, .13, .33, 0, 0, 0, [1.2, .8, .4]); return g;
  } },
  /** An (安安, Stage 20): the first driver's granddaughter, wearing a sky-blue school jacket and twin braided buns with red ties. */
  an: { size: .62, make() {
    const { g, b, h } = person({ id: 'an', long: 1, wide: .3, shape: gown, coat: cloth('an', '#3a8aa8', '#e6f5fa', 'grid', 6, 4), legs: C.cream, cuff: C.cream, sleeve: 0x3a8aa8, skin: 0xf9cda4, belt: [C.verm, .29, .86], mood: -.06 });
    M(h, ball(.36, 22), 0x2e1c28, 0, .36, -.08);
    for (const s of [-1, 1]) {
      M(h, ball(.16, 14), 0x2e1c28, s * .31, .66, -.04);
      M(h, ring(.12, .035), C.verm, s * .26, .58, -.03, Math.PI / 2, s * .45);
      M(h, ball(.055, 10), 0xf39a94, s * .21, .2, .28, 0, 0, 0, [1, .7, .4]);
    }
    M(b, box(.24, .18, .06), C.verm, 0, 1.06, .31, -.1); // little red school ribbon
    M(h, wire('smile2', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm);
    return g;
  } },
  /** The railway attendant (Stage 30): navy coat with brass buttons, peaked station cap, and gold collar badge. */
  attendant: { size: 1, make() {
    const { g, b, h } = person({ id: 'attendant', wide: .34, shape: slim, coat: 0x263f66, legs: 0x1d2d4a, cuff: C.gold, skin: 0xf2c89c, belt: [C.gold, .29, .84], mood: -.06 });
    M(h, ball(.35, 22), 0x2c2028, 0, .34, -.07);
    M(h, tube(.34, .32, .18, 22), 0x263f66, 0, .66, -.02);
    M(h, ring(.33, .03, 22), C.gold, 0, .59, -.02, Math.PI / 2);
    M(h, box(.54, .05, .3), C.ink, 0, .57, .34, .18);
    M(h, ball(.055, 8), C.gold, 0, .68, .31);
    for (const s of [-1, 1]) for (const y of [.72, .9, 1.06]) M(b, ball(.032, 8), C.gold, s * .11, y, y > 1 ? .29 : .3);
    M(b, box(.18, .12, .04), C.gold, -.16, 1.04, .31);
    M(h, wire('smile3', [[-.07, .16, .33], [0, .12, .345], [.07, .16, .33]], .014), C.verm);
    return g;
  } },
};
/** One of the family, at their own size: the big ones are older. */
function kin(name: Kin | Folk): THREE.Group { const g = KIN[name].make(); g.userData.phase = 260 + name.charCodeAt(0) * 37; outlined = false; g.traverse(o => { if (o.userData.edge) o.castShadow = o.receiveShadow = false; }); bake(g); g.scale.setScalar(KIN[name].size); return g; }
/** Build a figure and keep its outline switch from leaking into the scenery. */
const PHASE = { wukong: 359, pigsy: 452, tripitaka: 559, sandy: 639, villager: 748 }; // so the five never sway in step
function figure(name: Who): THREE.Group { const g = FIGURES[name](); g.userData.phase = PHASE[name]; outlined = false; g.traverse(o => { if (o.userData.edge) o.castShadow = o.receiveShadow = false; }); return bake(g); }
/** walk: 0 to 1. mood: talk, listen, cheer, sad, hurt. pose: how wide arms and legs are spread, 0 to 1, as in the pictures 人 and 大. */
function animate(g: THREE.Object3D, t: number, walk: number, mood: Loose = {}): void {
  const j: Loose = g.userData.j, k = Math.sin(t * 10.5) * walk, breathe = Math.sin(t * 2 + g.userData.phase) * .02; j.legL.rotation.x = k * .8; j.legR.rotation.x = -k * .8;
  j.body.position.y = Math.abs(Math.cos(t * 10.5)) * .07 * walk + breathe + (mood.cheer ? Math.abs(Math.sin(t * 7)) * .3 : 0); j.body.rotation.set((mood.sad ? .16 : 0) + walk * .08, 0, k * .04 + (mood.hurt ? Math.sin(t * 40) * .12 : 0));
  if (!j.pole) j.armL.rotation.x = -k * .7 - (mood.cheer ? 2.4 + Math.sin(t * 12) * .3 : 0) - (mood.talk ? .5 + Math.sin(t * 7) * .3 : 0) - (mood.listen ? 2.3 : 0); j.armR.rotation.x = k * .25 - .55 - (mood.cheer ? 1.2 : 0);
  if (j.staff) j.staff.rotation.set(.55 - k * .2 + (mood.cheer ? .6 : 0), 0, -.42); j.head.rotation.set((mood.sad ? .28 : 0) + (mood.talk ? Math.sin(t * 13) * .07 : Math.sin(t * 1.3 + g.userData.phase) * .03), Math.sin(t * .8 + g.userData.phase) * .12 * (1 - walk), mood.listen ? .2 : 0);
  if (j.tail) j.tail.rotation.y = Math.sin(t * 3) * .35; for (const [n, s] of [['plL', -1], ['plR', 1]] as [string, number][]) if (j[n]) j[n].rotation.set(Math.sin(t * 2.2 + s) * .09 - walk * .25, 0, s * -.16);
  for (const [n, s] of [['earL', -1], ['earR', 1]] as [string, number][]) if (j[n]) j[n].rotation.set(0, mood.listen ? s * -.5 : 0, mood.listen ? s * (.75 + Math.sin(t * 11) * .1) : s * Math.sin(t * 2) * .08);
  const p = mood.pose, wide = p ? p.arms : 0;
  for (const [a, l, s] of [[j.armL, j.legL, -1], [j.armR, j.legR, 1]]) { a.rotation.z = s * (.22 + wide * 1.42); l.rotation.z = p ? s * p.legs * .55 : 0; if (p) a.rotation.x = 0; }
  if (j.staff) j.staff.visible = !p;
  if (j.pole) j.pole.rotation.z = k * .06 + Math.sin(t * 1.5) * .02;
}

// ---- Chinese characters as solid objects and as painted signs ---------------------------------------
function hanziGeo(ch: string, depth = 150): THREE.BufferGeometry {
  return geo('hz' + ch, () => { const shapes = HZ[ch].s.map((d: string) => { const sh = new THREE.Shape(), n: Loose = d.match(/[MLQCZ]|-?[\d.]+/g); let i = 0, c = ''; while (i < n.length) { if (/[A-Z]/.test(n[i])) c = n[i++]; if (c === 'Z') continue; const v = (k: number): [number, number, number, number, number, number] => n.slice(i, i += k).map(Number) as Loose; if (c === 'M') { sh.moveTo(...(v(2) as unknown as [number, number])); c = 'L'; } else if (c === 'L') sh.lineTo(...(v(2) as unknown as [number, number])); else if (c === 'Q') sh.quadraticCurveTo(...(v(4) as unknown as [number, number, number, number])); else if (c === 'C') sh.bezierCurveTo(...v(6)); } return sh; });
    const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelSize: 8, bevelThickness: 10, bevelSegments: 1, curveSegments: 5 }); g.translate(-512, -388, -depth / 2); g.scale(1 / 1024, 1 / 1024, 1 / 1024); return g; });
}
export function paintHanzi(c: CanvasRenderingContext2D, ch: string, x: number, y: number, size: number, col: string, missing: readonly number[] = []) { c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 1024, -size / 1024); c.translate(0, -900); c.fillStyle = col; HZ[ch].s.forEach((d, i) => { if (!missing.includes(i)) c.fill(new Path2D(d)); }); c.restore(); }
function sign(ch: string, turn: number) { const g = new THREE.Group(); M(g, tube(.08, .1, 2.2, 10), C.wood, 0, 1.1, 0); const t = canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#e9bd62'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a4a1c'; c.lineWidth = 8; c.strokeRect(9, 9, w - 18, h - 18); if (ch) paintHanzi(c, ch, w / 2, h / 2, 158, '#5a1020'); else { c.fillStyle = '#4a2412'; for (const [x, y, r] of [[70, 80, 40], [120, 105, 52], [180, 85, 44], [140, 60, 30]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } } }); const b = M(g, box(1.7, 1.25, .12), C.dark, 0, 1.95, .08); M(b, geo('face', () => new THREE.PlaneGeometry(1.6, 1.15)), mat(0xffffff, { k: 'sign' + ch, map: t }), 0, 0, .066); M(g, cone(.3, .5, 4), C.verm, turn * 1.1, 1.95, .08, 0, 0, -turn * Math.PI / 2, [1, 1, .4]); return g; }

// ---- Village -------------------------------------------------------------------------------------------
const roofGeo = (w: number, d: number, h: number) => geo('roof' + [w, d, h], () => { const s = new THREE.Shape(); s.moveTo(-w / 2, .16); s.quadraticCurveTo(-w * .3, 0, -w * .2, h * .32); s.quadraticCurveTo(-w * .07, h * .75, 0, h); s.quadraticCurveTo(w * .07, h * .75, w * .2, h * .32); s.quadraticCurveTo(w * .3, 0, w / 2, .16); s.lineTo(w / 2, .02); s.quadraticCurveTo(w * .28, -.2, 0, -.2); s.quadraticCurveTo(-w * .28, -.2, -w / 2, .02); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g; });
function lanternOn(parent: THREE.Object3D, x: number, y: number, z: number) { M(parent, ball(.2, 14), mat(0xff5a34, { glow: .75 }), x, y, z, 0, 0, 0, [1, 1.15, 1]); M(parent, tube(.1, .1, .07, 10), C.gold, x, y + .23, z); M(parent, tube(.1, .1, .07, 10), C.gold, x, y - .23, z); }
function house(tone: number) {
  const g = new THREE.Group(); M(g, box(5.4, .3, 4.4), C.stone, 0, .15, 0); M(g, box(4.6, 2.5, 3.6), tone, 0, 1.5, 0); for (const x of [-2.35, 2.35]) for (const z of [-1.85, 1.85]) M(g, tube(.13, .13, 2.6, 10), C.verm, x, 1.5, z);
  M(g, roofGeo(5.6, 6.2, 1.9), 0x2b6f68, 0, 2.95, 0, 0, Math.PI / 2); M(g, box(6.3, .16, .2), C.gold, 0, 4.84, 0); for (const s of [-1, 1]) M(g, cone(.14, .5, 6), C.gold, s * 3.1, 5.0, 0, 0, 0, s * -.5);
  M(g, box(1.2, 1.95, .1), C.dark, 0, 1.28, 1.84); for (const s of [-1, 1]) { M(g, box(.52, 1.8, .08), C.verm, s * .28, 1.25, 1.9); M(g, ball(.05, 8), C.gold, s * .1, 1.25, 1.96); M(g, box(.9, .9, .08), mat(0xffd98a, { glow: .55 }), s * 1.5, 1.7, 1.83); for (let i = -1; i < 2; i++) { M(g, box(.05, .9, .1), C.dark, s * 1.5 + i * .28, 1.7, 1.85); M(g, box(.9, .05, .1), C.dark, s * 1.5, 1.7 + i * .28, 1.85); } lanternOn(g, s * 2.1, 2.35, 2.3); } return g;
}
function well() {
  const g = new THREE.Group(), n = 14; for (let y = 0; y < 3; y++) for (let i = 0; i < n; i++) { const a = (i + (y % 2) * .5) / n * 6.283; M(g, box(.5, .3, .34), [C.stone, 0x8f89a6, 0xb5b0c8][(i + y * 2) % 3], Math.sin(a) * 1.08, .16 + y * .31, Math.cos(a) * 1.08, 0, a, 0); }
  M(g, geo('dark', () => new THREE.CircleGeometry(.95, 24)), new THREE.MeshBasicMaterial({ color: 0x1a0a18 }), 0, .04, 0, -Math.PI / 2); for (const s of [-1, 1]) M(g, tube(.09, .1, 2.6, 10), C.wood, s * 1.25, 1.3, 0);
  M(g, tube(.07, .07, 2.6, 10), C.dark, 0, 2.1, 0, 0, 0, Math.PI / 2); M(g, roofGeo(2.6, 3.3, 1), C.jade, 0, 2.75, 0, 0, Math.PI / 2); M(g, tube(.02, .02, .8, 6), C.cream, 0, 1.75, 0);
  const water = g.userData.water = M(g, geo('disc', () => new THREE.CircleGeometry(.93, 28)), new THREE.MeshToonMaterial({ color: C.water, gradientMap: ramp, emissive: 0x1a6fa8, emissiveIntensity: .5 }), 0, .05, 0, -Math.PI / 2); water.visible = false; water.userData.live = true; return g;
}
function campfire(big = 1) { const g = new THREE.Group(); for (let i = 0; i < 8; i++) M(g, ball(.2, 8), C.stone, Math.sin(i * .785) * .72, .1, Math.cos(i * .785) * .72); for (let i = 0; i < 4; i++) M(g, tube(.09, .09, 1.1, 8), C.wood, 0, .2, 0, Math.PI / 2 - .25, i * .785, 0); const f = g.userData.flames = G(g, 0, .25, 0); f.userData.live = true; for (const [r, h, c, x, z] of [[.36, 1.1, 0xff5a24, 0, 0], [.24, .8, 0xffa02e, .1, .1], [.13, .5, 0xffe27a, .02, .16]]) M(f, cone(r, h, 9), mat(c, { glow: .9 }), x, h / 2, z).castShadow = false; g.scale.setScalar(big); return g; }
function bucket() { const g = new THREE.Group(); M(g, geo('buck', () => new THREE.CylinderGeometry(.42, .32, .62, 18, 1, true)), mat(0xb9772f, { side: THREE.DoubleSide }), 0, .33, 0); M(g, geo('buckw', () => new THREE.CircleGeometry(.38, 20)), mat(C.water, { glow: .35 }), 0, .55, 0, -Math.PI / 2); for (const y of [.16, .52]) M(g, ring(.36 + y * .1, .025), C.dark, 0, y, 0, Math.PI / 2); M(g, geo('hoop', () => new THREE.TorusGeometry(.41, .025, 8, 20, Math.PI)), C.dark, 0, .62, 0); return g; }
function boulder() { const g = new THREE.Group(), i = geo('rock', () => new THREE.DodecahedronGeometry(1, 0)); M(g, i, 0x8d8aa6, 0, .42, 0, .3, .5, 0, [.8, .62, .7]); M(g, i, 0xa39db8, .62, .2, .3, 1, .2, 0, .32); M(g, ball(.3, 10), 0x5f8f4a, -.15, .92, 0, 0, 0, 0, [1.3, .28, 1]); return g; }
function teaTable() { const g = new THREE.Group(); M(g, tube(.75, .75, .1, 24), C.wood, 0, .72, 0); M(g, tube(.1, .3, .7, 12), C.dark, 0, .36, 0); M(g, ball(.21, 16), C.jade, 0, .95, 0, 0, 0, 0, [1, .85, 1]); M(g, tube(.025, .05, .25, 8), C.jade, .24, .98, 0, 0, 0, -.9); M(g, ring(.12, .025, 16), C.jade, -.24, .96, 0); M(g, ball(.04, 8), C.gold, 0, 1.16, 0); for (const [x, z] of [[.4, .3], [-.35, .38]]) M(g, tube(.08, .05, .1, 12), C.cream, x, .82, z); for (const s of [-1, 1]) M(g, tube(.24, .24, .42, 14), C.verm, s * 1.15, .21, .15); return g; }
function spring() { const g = new THREE.Group(), i = geo('rock', () => new THREE.DodecahedronGeometry(1, 0)); for (let k = 0; k < 9; k++) { const a = k * .7 - 2.8; M(g, i, [0x8d8aa6, C.stone, 0x77809c][k % 3], Math.sin(a) * 1.7, .3 + (k % 3) * .16, -Math.cos(a) * 1.7, k, k, 0, .55 + (k % 3) * .18); } M(g, i, 0x77809c, 0, 1, -2.1, .4, .2, 0, [1.5, 1.7, .9]); M(g, geo('bed', () => new THREE.CircleGeometry(1.4, 24)), 0xc9a06a, 0, .03, 0, -Math.PI / 2); return g; }
/** The old tree at the end of the north road: seen from the whole village, with red ribbons and two lanterns. */
function oldTree() { const g = new THREE.Group(), leaf = geo('crown', () => new THREE.IcosahedronGeometry(1, 1)); M(g, tube(.7, 1.15, 4.2, 9), C.wood, 0, 2.1, 0); for (const [x, y, z, rz] of [[-1.1, 3.9, 0, .8], [1.1, 4.2, .1, -.75]]) M(g, tube(.22, .38, 2.4, 7), C.wood, x, y, z, 0, 0, rz); for (const [x, y, z, s, c] of [[0, 6.3, 0, 2.5, 0x2f7d5a], [-2.2, 5.2, .2, 1.7, 0x3b9168], [2.3, 5.4, -.1, 1.8, 0x3b9168], [.4, 7.9, .1, 1.5, 0x55a877], [-1, 5, 1.2, 1.2, 0x55a877]]) M(g, leaf, c, x, y, z, 0, x, 0, [s, s * .75, s]); for (let i = 0; i < 9; i++) M(g, box(.11, .85 + (i % 3) * .25, .03), C.verm, -2.6 + i * .65, 3.9 + (i % 2) * .3, 1.4 - Math.abs(i - 4) * .16, 0, 0, (i - 4) * .03); for (const x of [-1.7, 1.7]) lanternOn(g, x, 3.1, 1.5); M(g, ring(1.5, .2, 30), C.stone, 0, .12, 0, Math.PI / 2);
  // The player's own ribbons, hidden until earned: gold, pink, jade and cream, so they stand apart from the tree's red ones.
  g.userData.ribbons = Array.from({ length: 24 }, (_, i) => { const k = (i * 7) % 24, x = -2.9 + k * .25, r = M(g, box(.16, .75, .05), [C.gold, 0xff7fb0, C.jade, C.cream][i % 4], x, 4.55 - (k % 3) * .5, 2.05 - Math.abs(x) * .22, 0, 0, x * .04); r.userData.live = true; r.visible = false; return r; });
  return g; }
/** Many of one thing for the cost of one: trees, grass, stones, blossom. */
function many(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material | number, list: number[][], shadow?: unknown) { const im = new THREE.InstancedMesh(g, typeof m === 'number' ? mat(m) : m, list.length), o = new THREE.Object3D(); list.forEach(([x, y, z, s = 1, r = 0, sy], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.set(s, sy || s, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = !!shadow; im.receiveShadow = !!shadow; im.frustumCulled = false; parent.add(im); return im; }
const ROADS = [[[0, 24], [0, 3]], [[0, 0], [0, -9]], [[0, -9], [-4.5, -13], [-9, -19]], [[0, -9], [4.5, -13], [9, -19]], [[0, 2], [-9, 0]], [[0, 2], [9, 1]]];
/** The road to the old tree. Not one of ROADS: the scenery is scattered by the game's shared random numbers, so what is planted there is taken out afterwards, and every later throw stays as it was. */
const NORTH = [[0, -9], [0, -23]];
const northWay = (x: number, z: number, m: number): boolean => (Math.abs(x) < 3 + m && z < -8 && z > -24) || Math.hypot(x, z + 17) < 5 + m || Math.hypot(x, z + 25) < 4 + m;
function scenery(world: THREE.Object3D, rnd: () => number): number[][] {
  const px = (v: number) => (v + 32) * 16, map = canvasTex(1024, 1024, c => { c.fillStyle = '#7fae58'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 900; i++) { c.fillStyle = ['rgba(150,190,90,.35)', 'rgba(80,130,70,.28)', 'rgba(230,200,110,.16)'][i % 3]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 8 + rnd() * 26, 6 + rnd() * 16, rnd() * 3, 0, 7); c.fill(); }
    for (const [w, col] of [[62, '#b98a50'], [50, '#dcb074'], [30, '#e9c68c']] as [number, string][]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; for (const r of [...ROADS, NORTH]) { c.beginPath(); r.forEach((p, i) => i ? c.lineTo(px(p[0]), px(p[1])) : c.moveTo(px(p[0]), px(p[1]))); c.stroke(); } c.beginPath(); c.arc(px(0), px(1), w * .6 + 72, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(150,100,55,.45)'; c.lineWidth = 3; for (const r of [40, 62, 84]) { c.beginPath(); c.arc(px(0), px(1), r, 0, 7); c.stroke(); } for (let i = 0; i < 24; i++) { const a = i * .2618; c.beginPath(); c.moveTo(px(0) + Math.cos(a) * 40, px(1) + Math.sin(a) * 40); c.lineTo(px(0) + Math.cos(a) * 84, px(1) + Math.sin(a) * 84); c.stroke(); } });
  M(world, geo('ground', () => new THREE.PlaneGeometry(64, 64)), mat(0xffffff, { k: 'ground', map }), 0, 0, 0, -Math.PI / 2).castShadow = false; M(world, geo('plain', () => new THREE.CircleGeometry(95, 40)), 0x7fae58, 0, -.04, 0, -Math.PI / 2).castShadow = false;
  const onRoad = (x: number, z: number, m: number) => Math.hypot(x, z - 1) < 7.5 + m || ROADS.some(r => r.slice(1).some((b, i) => { const a = r[i], dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k) < 2.2 + m; }));
  const solids: number[][] = [], spots = [[-12.5, -4, .7, 0xf3dcb0], [12.8, -4.5, -.75, 0xf0cfa0], [-12.5, 9, 1.75, 0xf6e4c4], [12.8, 9.5, -1.8, 0xeed3a6]]; for (const [x, z, r, col] of spots) { const h = house(col); h.position.set(x, 0, z); h.rotation.y = r; world.add(bake(h)); solids.push([x, z, 3.5]); }
  const near = (x: number, z: number, m: number) => spots.some(s => Math.hypot(x - s[0], z - s[1]) < 4.6 + m) || Math.hypot(x + 9, z + 20) < 3.5 + m || Math.hypot(x - 9, z + 20) < 3.6 + m || Math.hypot(x - 8, z - 4.6) < 2 + m || (Math.abs(z - 23) < 1.6 + m && Math.abs(x) < 8);
  const pines: number[][] = [], bloom: number[][] = []; for (let i = 0; i < 900 && pines.length + bloom.length < 92; i++) { const a = rnd() * 6.283, r = 9 + rnd() * 22, x = Math.sin(a) * r, z = Math.cos(a) * r - 1, s = .8 + rnd() * .6; if (Math.hypot(x, z - 1) < 12.5 || (Math.abs(x) < 8.5 && z > 8) || onRoad(x, z, .8) || near(x, z, 0) || pines.concat(bloom).some(p => Math.hypot(p[0] - x, p[2] - z) < 2.1)) continue; (rnd() < .3 ? bloom : pines).push([x, 0, z, s, rnd() * 6]); solids.push([x, z, .45 * s]); }
  for (const list of [pines, bloom]) for (let i = list.length - 1; i >= 0; i--) { const [x, , z] = list[i]; if (northWay(x, z, 0)) { list.splice(i, 1); solids.splice(solids.findIndex(o => o[0] === x && o[1] === z), 1); } }
  const up = (l: number[][], y: number, k = 1) => l.map(p => [p[0], y * p[3], p[2], p[3] * k, p[4]]); many(world, tube(.13, .22, 1.5, 7), C.wood, up(pines.concat(bloom), .75), 1); [[1.25, 1.7, 1.9, 0x2f7d5a], [1, 1.5, 2.75, 0x3b9168], [.7, 1.3, 3.5, 0x55a877]].forEach(([r, h, y, c]) => many(world, cone(r, h, 9), c, up(pines, y), 1));
  const ico = geo('ico', () => new THREE.IcosahedronGeometry(1, 1)); for (const [x, y, z, s, c] of [[0, 2.3, 0, 1.05, 0xf28fae], [.7, 1.95, .3, .7, 0xf7b0c4], [-.65, 2.05, -.2, .75, 0xe9748f]]) many(world, ico, c, bloom.map(p => [p[0] + x * p[3], y * p[3], p[2] + z * p[3], s * p[3], p[4]]), 1);
  const tuft: number[][] = [], pebble: number[][] = []; for (let i = 0; i < 1500 && tuft.length < 420; i++) { const x = rnd() * 56 - 28, z = rnd() * 56 - 30; if (!onRoad(x, z, -.2) && !near(x, z, -1)) (i % 9 ? tuft : pebble).push([x, i % 9 ? .14 : .05, z, .7 + rnd() * .7, rnd() * 6]); } for (const list of [tuft, pebble]) for (let i = list.length - 1; i >= 0; i--) if (Math.abs(list[i][0]) < 2 && list[i][2] < -8 && list[i][2] > -24) list.splice(i, 1); many(world, cone(.09, .36, 4), 0x5c9a48, tuft); many(world, cone(.07, .3, 4), 0xd9b94e, tuft.filter((_, i) => i % 5 === 0).map(p => [p[0] + .2, .14, p[2] + .1, 1])); many(world, ball(.16, 7), 0xb5b0c8, pebble);
  const peak = lathe('peak', [[5.4, 0], [4.7, 4], [4.1, 9], [3.2, 13], [1.8, 16], [.001, 17]]); for (const [n, rad, cols] of [[15, 43, 0x4f9a86], [17, 60, 0x86a99a]]) many(world, peak, cols, Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + rnd() * .3, s = .8 + rnd() * .7; return [Math.sin(a) * (rad + rnd() * 7), -.5, Math.cos(a) * (rad + rnd() * 7), s, 0, s * (.7 + rnd() * .75)]; }));
  const puff: number[][] = []; for (let i = 0; i < 13; i++) { const a = i * .48, r = 48 + (i % 3) * 8, y = 15 + (i % 4) * 4; for (const [x, k] of [[-3, .7], [0, 1.1], [3.2, .8]]) puff.push([Math.sin(a) * r + Math.cos(a) * x, y, Math.cos(a) * r - Math.sin(a) * x, 3 * k, 0, 1.1 * k]); } many(world, ball(1, 12), mat(0xfff0dc, { glow: .35 }), puff);
  const fence: number[][] = []; for (let x = -7; x <= 7; x += .7) if (Math.abs(x) > 1.9) fence.push([x, .45, 23]); many(world, tube(.05, .06, .9, 6), 0xc9a34e, fence, 1); for (const s of [-1, 1]) { M(world, box(5.2, .07, .07), 0xb98d3c, s * 4.5, .62, 23); solids.push([s * 3, 23, .9], [s * 4.6, 23, .9], [s * 6.2, 23, .9]); M(world, tube(.16, .18, 3.6, 10), C.verm, s * 2.1, 1.8, 23); lanternOn(world, s * 1.5, 2.75, 23); } M(world, box(5.2, .24, .3), C.verm, 0, 3.2, 23); M(world, roofGeo(1.5, 5.6, .7), 0x2b6f68, 0, 3.6, 23, 0, Math.PI / 2);
  return solids;
}
function skyDome() { return new THREE.Mesh(new THREE.SphereGeometry(110, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { day: { value: 0 } }, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float day; varying vec3 p; void main(){ float h = p.y; vec3 c = mix(vec3(1.0,.80,.50), vec3(.96,.52,.40), smoothstep(0.0,.28,h)); c = mix(c, vec3(.62,.30,.50), smoothstep(.25,.8,h)); vec3 s = normalize(vec3(-.45,.24,-.85)); float d = dot(p, s); c += vec3(1.0,.75,.35) * (smoothstep(.9965,.998,d) * .8 + pow(max(d,0.0), 24.0) * .35); vec3 night = mix(vec3(.17,.18,.40), vec3(.04,.05,.18), smoothstep(0.0,.7,h)); vec2 g = floor(p.xz / (abs(p.y) + .25) * 46.0); float star = step(.985, fract(sin(dot(g, vec2(12.9898,78.233))) * 43758.5453)) * smoothstep(.06,.3,h); night += star * .8; vec3 noon = mix(vec3(.82,.92,.96), vec3(.30,.58,.86), smoothstep(0.0,.6,h)); c = day < 0.0 ? mix(c, night, -day) : mix(c, noon, day); gl_FragColor = vec4(c, 1.0); }' })); }

// ---- Boards, doors and what stands in the village square ------------------------------------------------
/** What a board shows. missing: strokes of a one-character text that are bitten off. */
export interface BoardText { hz?: string; caption?: string; missing?: number[] }
function drawBoard(c: CanvasRenderingContext2D, w: number, h: number, b: BoardText): void {
  c.fillStyle = '#e9bd62'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a4a1c'; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24);
  const hz = [...(b.hz ?? '')], tall = b.caption ? .6 : 1;
  if (hz.length) {
    const size = Math.min(h * (b.caption ? .56 : .82), (w - 60) / hz.length), y = h * (b.caption ? .34 : .5);
    hz.forEach((ch, i) => {
      const x = w / 2 + (i - (hz.length - 1) / 2) * size;
      if (HZ[ch]) paintHanzi(c, ch, x, y, size, '#5a1020', b.missing); else { c.fillStyle = '#5a1020'; c.font = `700 ${size * .8}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x, y); }
    });
  }
  if (b.caption) {
    let px = hz.length ? 72 : 84, lines: string[] = [];
    for (; px > 26; px -= 4) { // the largest size that fits in the space
      c.font = `700 ${px}px ${FONT}`; lines = [];
      for (const word of b.caption.split(' ')) { const last = lines[lines.length - 1], next = last === undefined ? word : last + ' ' + word; if (last === undefined || c.measureText(next).width > w - 60) lines.push(word); else lines[lines.length - 1] = next; }
      if (lines.length * px * 1.15 < h * (hz.length ? .34 : .8) && lines.every(l => c.measureText(l).width <= w - 50)) break;
    }
    c.fillStyle = '#2a0a14'; c.textAlign = 'center'; c.textBaseline = 'middle'; const mid = hz.length ? h * (tall + .19) : h / 2;
    lines.forEach((l, i) => c.fillText(l, w / 2, mid + (i - (lines.length - 1) / 2) * px * 1.15));
  }
}
/** A wooden board on a post. show() repaints it. */
function board(first: BoardText, post: number = C.verm): THREE.Group & { show: (b: BoardText) => void } {
  const g = new THREE.Group() as THREE.Group & { show: (b: BoardText) => void }, a = document.createElement('canvas'); a.width = 512; a.height = 400;
  for (const s of [-1, 1]) M(g, tube(.06, .08, 3.5, 10), post, s * .98, .75, -.06);
  M(g, box(2.3, 1.7, .12), C.dark, 0, 1.75, 0); M(g, roofGeo(.6, 2.6, .3), 0x2b6f68, 0, 2.66, 0, 0, Math.PI / 2);
  const t = new THREE.CanvasTexture(a); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  M(g, geo('board', () => new THREE.PlaneGeometry(2.1, 1.55)), new THREE.MeshToonMaterial({ map: t, gradientMap: ramp }), 0, 1.75, .07).castShadow = false;
  g.show = b => { drawBoard(a.getContext('2d')!, a.width, a.height, b); t.needsUpdate = true; };
  g.show(first); return g;
}
/** A closed moon door with its number above. */
function door(number: string, tone: number): THREE.Group {
  const g = new THREE.Group(); M(g, ring(1.15, .2, 36), C.stone, 0, 1.35, 0); M(g, box(3, .22, .8), C.stone, 0, .11, 0);
  M(g, geo('leaf', () => new THREE.CircleGeometry(1.12, 36)), new THREE.MeshToonMaterial({ color: tone, gradientMap: ramp, side: THREE.DoubleSide }), 0, 1.35, 0); M(g, box(.05, 2.2, .08), C.dark, 0, 1.35, .02);
  for (const s of [-1, 1]) { M(g, ring(.12, .025, 16), C.gold, s * .2, 1.3, .06); for (const y of [.75, 1.95]) M(g, ball(.05, 8), C.gold, s * .5, y, .03); }
  M(g, box(.95, .95, .14), C.verm, 0, 3.05, 0); M(g, box(1.1, .1, .3), C.gold, 0, 3.56, 0); M(g, hanziGeo(number), C.gold, 0, 3.05, .1, 0, 0, 0, .8); return g;
}
/** The Word-Eater's door: a mouth. */
function mouth(): THREE.Group {
  const g = new THREE.Group(), dark = 0x3a2a5a; M(g, ring(1.9, .5, 30), dark, 0, 1.9, 0); M(g, geo('gulp', () => new THREE.CircleGeometry(1.8, 30)), new THREE.MeshBasicMaterial({ color: 0x120818, side: THREE.DoubleSide }), 0, 1.9, 0);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; for (const s of [1, -1]) M(g, cone(.17, .5, 6), C.cream, Math.sin(a) * 1.45, 1.9 + s * Math.cos(a) * 1.45, .15, 0, 0, s > 0 ? Math.PI - a : a); }
  for (const s of [-1, 1]) { M(g, ball(.34, 16), mat(0xffcf3a, { glow: .7 }), s * .95, 4.05, .2); M(g, ball(.14, 10), C.ink, s * .95, 4.05, .5, 0, 0, 0, [.6, 1.6, .6]); } return g;
}
/** A steamer of buns on a stand. */
function bunStall(): THREE.Group {
  const g = new THREE.Group(); M(g, box(1.7, .1, 1.1), C.wood, 0, .8, 0); for (const x of [-.7, .7]) for (const z of [-.4, .4]) M(g, tube(.06, .06, .8, 8), C.dark, x, .4, z);
  M(g, tube(.58, .58, .2, 22), 0xc9a34e, 0, .95, 0); M(g, ring(.58, .035, 24), C.dark, 0, 1.05, 0, Math.PI / 2); M(g, tube(.52, .52, .02, 22), C.cream, 0, 1.04, 0);
  for (const [x, z] of [[0, 0], [.32, .1], [-.31, .12], [.12, -.32], [-.18, -.28], [.02, .34]]) { M(g, ball(.17, 14), 0xfff4e2, x, 1.13, z, 0, 0, 0, [1, .8, 1]); M(g, ball(.035, 8), 0xe8c9a4, x, 1.27, z); }
  return g;
}
/** A tea bowl on a small stand; userData.water shows when it is full. */
function cup(): THREE.Group {
  const g = new THREE.Group(); M(g, tube(.45, .5, .7, 18), C.wood, 0, .35, 0); M(g, geo('bowl', () => new THREE.CylinderGeometry(.36, .2, .34, 22, 1, true)), mat(0xf4f0ff, { side: THREE.DoubleSide }), 0, .87, 0); M(g, ring(.36, .025, 24), C.blue, 0, 1.04, 0, Math.PI / 2); M(g, tube(.2, .2, .03, 18), C.cream, 0, .72, 0);
  const w = g.userData.water = M(g, geo('sip', () => new THREE.CircleGeometry(.33, 22)), mat(C.water, { glow: .35 }), 0, .98, 0, -Math.PI / 2); w.visible = false; w.userData.live = true; return g;
}
/** A basket with this many peaches to count, side by side. */
function peaches(n: number): THREE.Group {
  const g = new THREE.Group(); M(g, geo('bask', () => new THREE.CylinderGeometry(.85, .62, .5, 20)), 0xc9a34e, 0, .25, 0); for (const y of [.12, .3, .48]) M(g, ring(.66 + y * .4, .04), C.wood, 0, y, 0, Math.PI / 2);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .56; M(g, ball(.27, 16), 0xf58f7a, x, .72, .1); M(g, ball(.12, 10), 0xffc9a0, x - .08, .8, .28); M(g, cone(.08, .3, 5), C.jade, x + .08, 1.02, .08, 0, 0, -.9); }
  return g;
}
/** The sun or the moon as a lamp on a stand, for a test away from the mountain. */
function skyLamp(kind: 'sun' | 'moon'): THREE.Group { const g = new THREE.Group(), b = kind === 'sun' ? sunBall() : moonBall(); M(g, tube(.06, .2, .9, 10), C.dark, 0, .45, 0); b.position.y = 1.55; b.scale.setScalar(.62); g.add(b); return g; }
/** The sun with its rays. */
function sunBall(): THREE.Group { const g = new THREE.Group(), m = mat(0xffc23a, { glow: .9 }); M(g, ball(.8, 24), m, 0, 0, 0, 0, 0, 0, [1, 1, .4]).castShadow = false; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; M(g, cone(.13, .42, 5), mat(0xff8a2a, { glow: .8 }), Math.sin(a) * 1.08, Math.cos(a) * 1.08, 0, 0, 0, -a).castShadow = false; } return g; }
/** A crescent moon. */
function moonBall(): THREE.Group { const g = new THREE.Group(); M(g, geo('crescent', () => { const s = new THREE.Shape(); s.absarc(0, 0, 1, .9, 5.38, false); s.absarc(.55, 0, .82, 4.95, 1.33, true); return new THREE.ExtrudeGeometry(s, { depth: .22, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, curveSegments: 24 }); }), mat(0xfff2b8, { glow: .85 }), .2, 0, -.1, 0, 0, .35).castShadow = false; return g; }
export { kin, house, peaches, skyLamp, sunBall, moonBall, many, geo, lathe, wire, roofGeo, board, door, mouth, bunStall, cup, lanternOn, C, ramp, mat, canvasTex, M, G, bake, ball, tube, cone, box, pill, ring, figure, animate, hanziGeo, sign, well, campfire, bucket, boulder, teaTable, spring, oldTree, scenery, skyDome, cloth };
