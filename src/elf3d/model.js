// The Naughty Elf, sculpted in code: chunky toy-like 3D character with bendy limbs, a drawn face and a floppy hat.
// He faces +z, stands on y = 0 and is about 2.5 units tall. His LEFT is +x.
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  BufferGeometry, BufferAttribute, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Euler, ExtrudeGeometry,
  Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Path, PerspectiveCamera, PCFShadowMap, PlaneGeometry,
  Quaternion, RepeatWrapping, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3, WebGLRenderer,
} from 'three';

const V = (x, y, z) => new Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));

export const COL = {
  skin: '#ffbe8c', skinDark: '#e58a55', blush: '#f0705a', nose: '#ef8560',
  green: '#3fa535', greenDark: '#1d6b2a', red: '#d8262c', redDark: '#8e1220',
  gold: '#ffc22e', brown: '#6b3a1c', hair: '#b4501a', white: '#fff6e8', belt: '#5a2e16',
};

// ---------- materials: matte toy paint + a bright fake rim light, like a mobile-game render ----------
function paintMat(opts = {}) {
  const m = new MeshStandardMaterial({ vertexColors: !opts.map && !opts.color, roughness: 0.62, metalness: 0, ...opts });
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);
      totalEmissiveRadiance += (diffuseColor.rgb * 0.75 + vec3(0.10, 0.09, 0.05)) * rimF * smoothstep(-0.5, 0.9, normal.y + normal.x * 0.35);`);
  };
  return m;
}
const c3 = hex => new Color(hex);
// skin: the edge of a shadow glows warm, like light passing through a kid's cheeks
function skinMat(opts = {}) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0, ...opts });
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      #if NUM_DIR_LIGHTS > 0
        float nl = dot(normal, directionalLights[0].direction);
        totalEmissiveRadiance += diffuseColor.rgb * vec3(0.34, 0.1, 0.05) * smoothstep(-0.55, 0.05, nl) * (1.0 - smoothstep(0.05, 0.6, nl));
      #endif
      float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0);
      totalEmissiveRadiance += vec3(0.5, 0.3, 0.2) * rimF * smoothstep(-0.4, 0.9, normal.y + normal.x * 0.3) * 0.4;`);
  };
  return m;
}
// tiny bumps: 'felt' (fuzzy) or 'knit' (little rows)
const bumps = {};
function cloth(kind, rx, ry) {
  if (!bumps[kind]) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), im = x.createImageData(128, 128); let r = 7;
    for (let i = 0; i < 16384; i++) { r = (r * 16807) % 2147483647; const u = i % 128, v = (i / 128) | 0, n = (r % 1000) / 1000, k = kind === 'knit' ? 0.5 + 0.5 * Math.sin(u * 0.785 + Math.sin(v * 0.785) * 1.1) : n; const q = 90 + 130 * (kind === 'knit' ? k * 0.8 + n * 0.2 : n); im.data.set([q, q, q, 255], i * 4); }
    x.putImageData(im, 0, 0); bumps[kind] = c;
  }
  const t = new CanvasTexture(bumps[kind]); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry); return t;
}
function plaid(rx, ry) { // red and black buffalo check
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#d42a30'; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(20,10,14,.62)'; x.fillRect(0, 0, 64, 128); x.fillRect(0, 0, 128, 64); x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 2; for (let i = -128; i < 128; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t;
}
// one mesh out of many painted pieces (fewer things for a phone to draw)
function merged(list, mat) { const g = mergeGeometries(list.map(m => { m.updateMatrix(); const q = m.geometry.clone().applyMatrix4(m.matrix); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(k)) q.deleteAttribute(k); return q; })); return shadowed(new Mesh(g, mat)); }

// paint a geometry per vertex: fn(position, normal) -> Color
function paint(geo, fn) {
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, out = new Float32Array(p.count * 3), a = V(), b = V();
  for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(n, i); fn(a, b).toArray(out, i * 3); }
  geo.setAttribute('color', new BufferAttribute(out, 3));
  return geo;
}
// hand-painted look: dark at the bottom, light at the top
const shade = (dark, light, y0, y1) => { const d = c3(dark), l = c3(light); return p => d.clone().lerp(l, smooth(y0, y1, p.y)); };

// a surface from a function of (u, v) in 0..1
function surf(nu, nv, f, closedU = true) {
  const pos = [], idx = [], uv = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx);
  g.computeVertexNormals();
  if (closedU) { // hide the seam
    const n = g.attributes.normal;
    for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu; const v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  }
  return g;
}

// ---------- a bendy tube whose center line can change every frame (arms, legs, hat, ears, shoe tips) ----------
class Tube {
  constructor(rings, sides, mat, flat = 1) {
    this.rings = rings; this.sides = sides; this.flat = flat;
    const n = rings * (sides + 1), g = this.geo = new BufferGeometry(), idx = [], uv = new Float32Array(n * 2);
    this.p = new Float32Array(n * 3); this.n = new Float32Array(n * 3);
    for (let j = 0; j < rings; j++) for (let i = 0; i <= sides; i++) { uv[(j * (sides + 1) + i) * 2] = i / sides; uv[(j * (sides + 1) + i) * 2 + 1] = j / (rings - 1); }
    for (let j = 0; j < rings - 1; j++) for (let i = 0; i < sides; i++) { const a = j * (sides + 1) + i, b = a + 1, c = a + sides + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
    g.setAttribute('position', new BufferAttribute(this.p, 3)); g.setAttribute('normal', new BufferAttribute(this.n, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = new Mesh(g, mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
  }
  set(pts, radii, ref = V(0, 0, 1)) {
    const { rings, sides, p, n, flat } = this, T = V(), N = V(), B = V(), q = V();
    N.copy(ref);
    for (let j = 0; j < rings; j++) {
      T.subVectors(pts[Math.min(j + 1, rings - 1)], pts[Math.max(j - 1, 0)]).normalize();
      N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
      const r = radii[j], dr = (radii[Math.min(j + 1, rings - 1)] - radii[Math.max(j - 1, 0)]) / (pts[Math.min(j + 1, rings - 1)].distanceTo(pts[Math.max(j - 1, 0)]) + 1e-5);
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (j * (sides + 1) + i) * 3;
        q.set(0, 0, 0).addScaledVector(N, c * r * flat).addScaledVector(B, s * r);
        p[k] = pts[j].x + q.x; p[k + 1] = pts[j].y + q.y; p[k + 2] = pts[j].z + q.z;
        q.set(0, 0, 0).addScaledVector(N, c / flat).addScaledVector(B, s).normalize().addScaledVector(T, -clamp(dr, -2, 2)).normalize();
        n[k] = q.x; n[k + 1] = q.y; n[k + 2] = q.z;
      }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
    return this;
  }
}
const curvePts = (ctrl, n) => { // smooth line through control points
  const out = [], m = ctrl.length - 1;
  for (let k = 0; k < n; k++) {
    const x = (k / (n - 1)) * m, i = Math.min(m - 1, Math.floor(x)), t = x - i;
    const a = ctrl[Math.max(0, i - 1)], b = ctrl[i], c = ctrl[i + 1], d = ctrl[Math.min(m, i + 2)];
    const h = (q, w, e, r) => 0.5 * (2 * w + (e - q) * t + (2 * q - 5 * w + 4 * e - r) * t * t + (3 * w - q - 3 * e + r) * t * t * t);
    out.push(V(h(a.x, b.x, c.x, d.x), h(a.y, b.y, c.y, d.y), h(a.z, b.z, c.z, d.z)));
  }
  return out;
};
const curveNum = (ctrl, n) => curvePts(ctrl.map(r => V(r, 0, 0)), n).map(p => Math.max(0.001, p.x));
function staticTube(ctrl, radii, rings, sides, mat, colorFn, flat = 1, ref) {
  const t = new Tube(rings, sides, mat, flat).set(curvePts(ctrl, rings), curveNum(radii, rings), ref);
  paint(t.geo, colorFn); return t.mesh;
}

// ---------- head shape ----------
function headAt(d, k = 1) { // d = unit direction -> point on the head
  const w = 0.53 * (1 + 0.13 * bump(d.y, -0.28, 0.34) - 0.05 * smooth(0.3, 1, d.y));
  const jaw = smooth(-0.55, -1, d.y);
  return V(d.x * w * (1 - 0.22 * jaw), d.y * 0.49, d.z * 0.49 * (1 + 0.06 * bump(d.y, -0.3, 0.3)) + 0.05 * jaw * (d.z > -0.2 ? 1 : 0)).multiplyScalar(k);
}

// a little kid's head: big round forehead, chubby cheeks, small chin
function kidAt(d, k = 1) {
  const ax = Math.abs(d.x), w = 0.52 * (1 + 0.1 * bump(d.y, -0.42, 0.36)), jaw = smooth(-0.62, -1, d.y);
  const p = V(d.x * w * (1 - 0.2 * jaw), d.y * (d.y > 0 ? 0.53 : 0.46), d.z * (0.5 + 0.02 * bump(d.y, 0.25, 0.4)) + 0.035 * jaw * (d.z > 0 ? 1 : 0));
  const ch = Math.exp(-(((ax - 0.52) / 0.27) ** 2 + ((d.y + 0.42) / 0.26) ** 2)) * smooth(0, 0.5, d.z); p.addScaledVector(d, 0.05 * ch); // cheeks
  p.addScaledVector(d, 0.022 * Math.exp(-((ax / 0.2) ** 2 + ((d.y + 0.83) / 0.13) ** 2)) * smooth(0, 0.3, d.z)); // chin
  p.z -= 0.022 * Math.exp(-(((ax - 0.39) / 0.2) ** 2 + ((d.y - 0.02) / 0.2) ** 2)) * smooth(0, 0.5, d.z); // the eyes sit in a little
  const fz = smooth(0.2, 0.8, d.z), g = (x, y, wx, wy) => Math.exp(-(((ax - x) / wx) ** 2 + ((d.y - y) / wy) ** 2)) * fz;
  const blob = (x, y, wx, wy) => Math.exp(-Math.pow(((ax - x) / wx) ** 2 + ((d.y - y) / wy) ** 2, 1.55)) * fz; // rounder than a plain bump
  p.z += 0.082 * blob(0, -0.225, 0.128, 0.105) + 0.03 * blob(0.105, -0.255, 0.062, 0.062) + 0.022 * g(0, -0.05, 0.085, 0.16) - 0.014 * g(0.052, -0.325, 0.03, 0.022) - 0.007 * g(0, -0.42, 0.035, 0.05); // round tip, wings, bridge, nostrils, the little groove
  p.y += 0.012 * g(0, -0.24, 0.1, 0.08); // turned up
  p.z += 0.016 * g(0.36, 0.2, 0.22, 0.09); // brow
  return p.multiplyScalar(k);
}
// how his face moves: smiling lifts the cheeks, opening his mouth drops his jaw
function faceWeights(p) { const f = smooth(0, 0.25, p.z), ax = Math.abs(p.x); return [Math.exp(-(((ax - 0.29) / 0.13) ** 2 + ((p.y + 0.17) / 0.12) ** 2)) * f, smooth(-0.14, -0.42, p.y) * f]; }
const shadowed = m => { m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return m; };
const sphere = (r, mat, sx = 1, sy = 1, sz = 1, w = 24, h = 18) => { const m = new Mesh(new SphereGeometry(r, w, h), mat); m.scale.set(sx, sy, sz); return m; };

function bell(r) {
  const g = new Group(), gold = paintMat({ color: COL.gold, roughness: 0.28, metalness: 0.25 }), dark = new MeshStandardMaterial({ color: '#5d3606' });
  g.add(sphere(r, gold, 1, 1, 1, 14, 10)); const slit = new Mesh(new TorusGeometry(r * 0.98, r * 0.1, 5, 16), gold); slit.rotation.x = Math.PI / 2; g.add(slit);
  const hole = sphere(r * 0.24, dark, 1, 1, 1, 10, 8); hole.position.set(0, -r * 0.45, r * 0.82); g.add(hole);
  return shadowed(g);
}

// soft lumpy fur trim (Santa)
const FUR = () => paintMat({ color: '#fff8ee', roughness: 0.95 });
// lots of tiny hairs standing on a surface: at(u, v) -> [point, direction]
function fuzz(n, len, wide, at, tint = ['#cfc4b8', '#ffffff']) {
  const pos = new Float32Array(n * 9 * 3), nor = new Float32Array(n * 9 * 3), col = new Float32Array(n * 9 * 3), a = c3(tint[0]), b = c3(tint[1]); let r = 9; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, X = V(), Y = V(), tip = V(), q = V(), c = new Color();
  for (let i = 0; i < n; i++) {
    const [p, d] = at(R(), R()); d.add(V(R() - 0.5, R() - 0.62, R() - 0.5).multiplyScalar(0.95)).normalize(); const L = len * (0.6 + R() * 0.8); X.set(d.y, d.z, d.x).cross(d).normalize(); Y.crossVectors(d, X); tip.copy(p).addScaledVector(d, L);
    for (let k = 0; k < 3; k++) for (let m = 0; m < 3; m++) { const j = (i * 9 + k * 3 + m) * 3; if (m === 2) q.copy(tip); else { const t = ((k + m) / 3) * 6.283; q.copy(p).addScaledVector(X, Math.cos(t) * wide).addScaledVector(Y, Math.sin(t) * wide); } q.toArray(pos, j); const t = ((k + 0.5) / 3) * 6.283; X.clone().multiplyScalar(Math.cos(t) * 0.5).addScaledVector(Y, Math.sin(t) * 0.5).add(d).normalize().toArray(nor, j); c.copy(a).lerp(b, m === 2 ? 1 : 0.35 + R() * 0.3).toArray(col, j); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(nor, 3)); g.setAttribute('color', new BufferAttribute(col, 3)); const m = new Mesh(g, paintMat({ roughness: 0.95 })); m.receiveShadow = true; return m;
}
function furRing(r, t, sx = 1, sz = 1, hairs = 0) {
  const g = surf(r > 0.3 ? 72 : 44, r > 0.3 ? 14 : 9, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, l = 1 + 0.13 * Math.sin(a * 13 + Math.sin(b * 2) * 1.2) * Math.sin(b * 1 + a * 5) + 0.05 * Math.sin(a * 29 + b * 3); const q = r + Math.cos(b) * t * l; return V(Math.sin(a) * q * sx, Math.sin(b) * t * l, Math.cos(a) * q * sz); });
  const m = shadowed(new Mesh(g, FUR())); if (hairs) m.add(fuzz(hairs, t * 0.44, t * 0.045, (u, v) => { const a = u * 6.283, b = v * 6.283, q = r + Math.cos(b) * t * 0.98; return [V(Math.sin(a) * q * sx, Math.sin(b) * t * 0.98, Math.cos(a) * q * sz), V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))]; })); return m;
}
// ---------- the whole character: 'elf' or 'santa' (same joints, same moves, different clothes) ----------
export class ElfModel {
  constructor(who = 'elf') {
    this.who = who; const SA = this.santa = who === 'santa';
    this.sh = SA ? 0.37 : 0.29; this.reach = SA ? [1.2, 1.28] : [1, 1]; // shoulders; hands go around his belly
    const s = this.scene = new Scene();
    this.root = new Group(); s.add(this.root);
    this.mat = paintMat(); this.mat2 = paintMat({ side: DoubleSide });
    this.body = new Group(); this.root.add(this.body); // pivot at the hips
    this.hs = SA ? 1 : 1.1; // little kid, biggish head
    SA ? this.santaTorso() : this.kidTorso(); SA ? this.buildHead() : this.kidHead(); this.buildHat(); this.buildLimbs(); this.buildProps(); this.buildFloor(); this.buildLights();
    this.camera = new PerspectiveCamera(20, 1, 0.1, 60);
  }

  buildLights() {
    const s = this.scene;
    s.add(new HemisphereLight('#fff3e0', '#a0787a', 1.05));
    const key = this.key = new DirectionalLight('#fff0d8', 2.35); key.position.set(-2.4, 5.2, 4.6); key.castShadow = true;
    key.shadow.mapSize.set(640, 640); Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -2.2, near: 1, far: 14 });
    key.shadow.radius = 3.5; key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03; key.shadow.intensity = 0.6;
    key.target.position.set(0, 1.1, 0); s.add(key, key.target);
    const rim = new DirectionalLight('#8fd0ff', 1.5); rim.position.set(3.5, 3, -4); s.add(rim);
  }

  buildFloor() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.55, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    this.blob = new Mesh(new PlaneGeometry(1.9, 1.3), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = -1; this.scene.add(this.blob);
  }

  kidTorso() {
    const b = this.body, TAU = Math.PI * 2, tri = u => Math.abs(((u % 1) + 1) % 1 * 2 - 1);
    const prof = [[0.47, -0.1], [0.45, 0.0], [0.415, 0.12], [0.405, 0.24], [0.395, 0.36], [0.355, 0.48], [0.28, 0.59], [0.19, 0.67], [0.12, 0.71]];
    const at = v => { const x = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(x)), t = x - i, e = t * t * (3 - 2 * t) * 0.5 + t * 0.5; return [lerp(prof[i][0], prof[i + 1][0], e), lerp(prof[i][1], prof[i + 1][1], e)]; };
    const skin = (u, v, k = 1) => { const [r, y] = at(v), hem = smooth(0.18, 0, v) * tri(u * 8 + 0.5), a = u * TAU, fold = 0.012 * Math.sin(a * 8) * smooth(0.45, 0, v); return V(Math.sin(a) * (r + fold) * k, y - hem * 0.1, Math.cos(a) * (r + fold) * 0.92 * k + 0.05 * bump(y, 0.18, 0.2) * Math.max(0, Math.cos(a))); };
    const felt = paintMat({ side: DoubleSide, roughness: 0.92, bumpMap: cloth('felt', 9, 5), bumpScale: 1.6 });
    const tunic = surf(96, 30, (u, v) => skin(u, v)); paint(tunic, shade('#1c6a2c', '#4fb63f', -0.2, 0.55)); b.add(shadowed(new Mesh(tunic, felt)));
    const cream = paintMat({ color: '#fff3dc', roughness: 0.95 }), ring = (f, r, n = 97) => { const t = new Tube(n, 10, cream); t.set([...Array(n)].map((_, i) => f(i / (n - 1))), Array(n).fill(r), V(0, 1, 0)); return t.mesh; };
    b.add(ring(u => skin(u, 0, 1.005), 0.024, 129)); // a soft edge, so the cloth looks thick
    const under = sphere(0.36, paintMat({ color: '#4a1218' }), 1, 0.6, 0.86); under.position.y = 0; b.add(under);
    const belt = surf(56, 8, (u, v) => { const q = skin(u, 0.3 + v * 0.11, 1.05 + 0.035 * Math.sin(v * Math.PI)); q.y = 0.1 + v * 0.135; return q; }); paint(belt, shade('#40200f', '#8d5228', 0.09, 0.24)); b.add(shadowed(new Mesh(belt, paintMat({ side: DoubleSide, roughness: 0.42 }))));
    const gold = paintMat({ color: '#ffc531', roughness: 0.22, metalness: 0.55 }), rr = (o, w, h, r) => { o.moveTo(-w + r, -h); o.lineTo(w - r, -h); o.quadraticCurveTo(w, -h, w, -h + r); o.lineTo(w, h - r); o.quadraticCurveTo(w, h, w - r, h); o.lineTo(-w + r, h); o.quadraticCurveTo(-w, h, -w, h - r); o.lineTo(-w, -h + r); o.quadraticCurveTo(-w, -h, -w + r, -h); };
    const sh = new Shape(), hole = new Path(); rr(sh, 0.12, 0.1, 0.045); rr(hole, 0.068, 0.05, 0.02); sh.holes.push(hole); const buckle = new Mesh(new ExtrudeGeometry(sh, { depth: 0.025, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 5, curveSegments: 10 }), gold); buckle.position.set(0, 0.17, 0.455); b.add(shadowed(buckle));
    for (const [y, z] of [[0.345, 0.405], [0.47, 0.345]]) { const k = sphere(0.036, gold, 1, 1, 0.6, 18, 12); k.position.set(0, y, z); b.add(shadowed(k)); }
    // plaid scarf-collar with a soft fur neck
    const pts = 6, cf = (u, v, d = 0) => { const a = u * TAU, k = tri(u * pts + 0.5), o = 1 - v, r = 0.14 + o * (0.24 + 0.07 * k); return V(Math.sin(a) * r, 0.735 - o * o * (0.16 + 0.1 * k) - d, Math.cos(a) * r * 0.97); };
    const col = surf(96, 12, (u, v) => cf(u, v)); paint(col, shade('#9c1420', '#ec3b38', 0.48, 0.74)); b.add(shadowed(new Mesh(col, paintMat({ side: DoubleSide, roughness: 0.92, bumpMap: cloth('felt', 8, 2), bumpScale: 1.6 })))); b.add(ring(u => cf(u, 0), 0.019, 121));
    const neck = furRing(0.2, 0.06, 1.05, 1, 700); neck.position.y = 0.715; b.add(neck);
    for (const i of [0, 1, 5]) { const a = (i / pts) * TAU, q = bell(0.04); q.position.set(Math.sin(a) * 0.455, 0.44, Math.cos(a) * 0.45); b.add(q); }
  }

  // a cartoon of a real little boy: blond curls, big brown eyes, chubby pink cheeks, button nose, tiny teeth
  kidHead() {
    const h = this.head = new Group(); this.body.add(h); h.position.y = 0.67; const g = this.headIn = new Group(); g.scale.setScalar(this.hs); g.position.y = 0.46; h.add(g);
    const TAU = Math.PI * 2, base = c3('#ffcfae'), deep = c3('#f7b592'), light = c3('#ffe3cc'), pink = c3('#ff8f80'), skin = this.skin = skinMat(), dirOf = (a, p) => V(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p));
    const tone = p => { const ax = Math.abs(p.x), c = base.clone().lerp(light, 0.55 * smooth(0, 0.35, p.y)).lerp(deep, 0.5 * smooth(-0.2, -0.5, p.y)); const k = Math.exp(-(((ax - 0.31) / 0.125) ** 2 + ((p.y + 0.165) / 0.1) ** 2)) * smooth(0, 0.3, p.z); return c.lerp(pink, 0.6 * k); };
    const turn = u => TAU * (u - 0.66 * Math.sin(TAU * u) / TAU); // more detail toward the front
    const skull = surf(92, 74, (u, v) => { const q = v * 2 - 1; return kidAt(dirOf(turn(u), (0.62 * q + 0.38 * q * Math.abs(q)) * Math.PI / 2 - 0.0)); }); { const t = skull.attributes.uv; for (let i = 0; i < t.count; i++) { const a = turn(t.getX(i)) / TAU; t.setXY(i, a + 0.5, t.getY(i)); } }
    const tone2 = p => { const c = tone(p), ax = Math.abs(p.x), n = Math.exp(-(((ax - 0.028) / 0.015) ** 2 + ((p.y + 0.153) / 0.009) ** 2)) * smooth(0.42, 0.5, p.z), tip = Math.exp(-((ax / 0.05) ** 2 + ((p.y + 0.108) / 0.04) ** 2)) * smooth(0.45, 0.54, p.z), sock = Math.exp(-(((ax - 0.188) / 0.13) ** 2 + ((p.y - 0.03) / 0.09) ** 2)) * smooth(0.2, 0.4, p.z); return c.lerp(c3('#e8886a'), 0.22 * sock).lerp(pink, 0.32 * tip).lerp(c3('#b4604c'), 0.7 * n); };
    paint(skull, tone2); this.skinTex(skin); const head = shadowed(new Mesh(skull, skin)); g.add(head);
    this.nose = new Object3D(); this.noseBase = [1, 1, 1];
    // eyes: set into the face, nearly all dark brown iris
    const white = paintMat({ roughness: 0.16 }), glint = new MeshBasicMaterial({ color: '#ffffff' }), cap = (r, th) => new SphereGeometry(r, 32, 12, 0, TAU, 0, th).rotateX(Math.PI / 2);
    this.eyes = [1, -1].map(side => {
      const e = new Group(); e.position.set(side * 0.188, -0.018, 0.338); e.scale.set(0.158, 0.17, 0.152); e.rotation.y = side * 0.26; g.add(e); const ball = new Mesh(paint(new SphereGeometry(1, 32, 24), p => c3('#fffaf6').lerp(c3('#e8a99c'), 0.55 * smooth(0.45, 0.95, Math.abs(p.x))).lerp(c3('#b9a49c'), 0.5 * smooth(0.25, 0.8, p.y))), white); ball.receiveShadow = true; e.add(ball); const look = new Group(); e.add(look);
      const iris = new Mesh(cap(1.012, 0.6), new MeshStandardMaterial({ map: this.irisTex(), roughness: 0.06 })), pupil = new Mesh(cap(1.019, 0.25), new MeshStandardMaterial({ color: '#060202', roughness: 0.05 }));
      const g1 = new Mesh(cap(1.03, 0.115), glint), g2 = new Mesh(cap(1.03, 0.05), glint); g1.rotation.set(-0.25, -0.2, 0); g2.rotation.set(0.24, 0.2, 0); const iw = new Group(); iw.add(iris, pupil); look.add(iw, g1, g2); const shine = [g1, g2];
      const lidG = k => paint(new SphereGeometry(1.036 * k, 32, 14, 0, TAU, 0, Math.PI / 2), p => c3('#ffcbaa').lerp(c3('#f2a988'), smooth(0.3, 0, p.y)));
      const up = new Mesh(lidG(1), skin), low = new Mesh(lidG(0.993), skinMat({ side: DoubleSide })); low.scale.y = -1; const lash = new Mesh(new TorusGeometry(1.07, 0.04, 8, 36, Math.PI).rotateX(Math.PI / 2), new MeshStandardMaterial({ color: '#4a2412', roughness: 0.7 })); up.add(lash);
      const hairs = []; for (let i = 0; i < 17; i++) { const q = -0.92 + i * 0.115, o = side * (i - 8) * 0.012; hairs.push(staticTube([V(Math.sin(q) * 1.07, -0.01, Math.cos(q) * 1.07), V(Math.sin(q) * 1.15 + o, 0.02, Math.cos(q) * 1.14), V(Math.sin(q) * 1.2 + o * 2.4, 0.1, Math.cos(q) * 1.17)], [0.016, 0.012, 0.002], 5, 4, this.mat, () => c3('#5a3216'))); } up.add(merged(hairs, this.mat));
      const uw = new Group(), lw = new Group(); uw.add(up); lw.add(low); e.add(uw, lw); return { side, e, look, iris: iw, pupil, up, low, uw, lw, shine };
    });
    // soft sandy eyebrows
    this.brows = [1, -1].map(side => { const w = new Group(); w.position.set(side * 0.2, 0.2, 0.46); g.add(w); const line = curvePts([V(-0.105 * side, -0.012, 0.024), V(-0.03 * side, 0.012, 0.018), V(0.06 * side, 0.014, -0.016), V(0.135 * side, -0.018, -0.072)], 40), hs = []; let r = 5; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 64; i++) { const t = i / 63, q = line[Math.min(39, Math.floor(t * 39))], th = 0.017 * Math.sin(Math.min(1, t * 1.5 + 0.25) * Math.PI * 0.62) * (1 - 0.55 * t), y = (R() - 0.5) * 2 * th, a = q.clone().add(V(0, y - 0.004, 0.002)); hs.push(staticTube([a, a.clone().add(V(0.02 * side, 0.011 * (1 - t * 1.5), 0.005 - t * 0.008)), a.clone().add(V(0.042 * side, 0.012 * (1 - t * 2), -0.002 - t * 0.022))], [0.0032, 0.0042, 0.0008], 4, 3, this.mat, () => c3('#a97a40').lerp(c3('#d9b170'), R()))); }
      w.add(merged(hs, this.mat)); return { side, w }; });
    // mouth
    const mc = this.mc = document.createElement('canvas'); mc.width = 384; mc.height = 288; this.mx = mc.getContext('2d'); const mt = this.mt = new CanvasTexture(mc); mt.colorSpace = SRGBColorSpace; mt.generateMipmaps = false; mt.minFilter = 1006; mt.anisotropy = 4;
    const patch = surf(32, 26, (u, v) => kidAt(dirOf((u - 0.5) * 1.25, -1.04 + v * 0.86), 1.004), false); this.mouth = new Mesh(patch, skinMat({ vertexColors: false, map: mt, transparent: true, roughness: 0.38, polygonOffset: true, polygonOffsetFactor: -3 })); g.add(this.mouth);
    // things that move with his smile and his jaw
    this.soft = [skull, patch].map(q => { const rest = q.attributes.position.array.slice(), w = new Float32Array((rest.length / 3) * 2), a = V(); for (let i = 0; i < rest.length / 3; i++) w.set(faceWeights(a.fromArray(rest, i * 3)), i * 2); return { g: q, rest, w }; }); this.softKey = '';
    // small pointy ears
    this.ears = [1, -1].map(side => {
      const w = new Group(); w.position.set(side * 0.5, -0.055, -0.02); g.add(w); const c = [V(-0.07 * side, -0.02, 0), V(0.05 * side, -0.005, 0.015), V(0.16 * side, 0.06, 0.0), V(0.255 * side, 0.15, -0.04), V(0.315 * side, 0.255, -0.08)];
      w.add(staticTube(c, [0.09, 0.128, 0.115, 0.066, 0.008], 20, 18, skin, p => base.clone().lerp(pink, 0.55 * smooth(0.12, 0.31, Math.abs(p.x))), 0.46)); w.add(staticTube(c.map((p, i) => p.clone().add(V(0.012 * side, -0.004, [0.015, 0.046, 0.042, 0.024, 0][i]))), [0.02, 0.075, 0.064, 0.028, 0.002], 14, 12, skin, () => c3('#f59a80'), 0.32)); return { side, w };
    });
    this.kidHair(g, dirOf);
  }

  // loose golden curls spilling out from under the hat
  kidHair(g, dirOf) {
    const bits = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const paintCurl = (len) => { const d = c3('#b98a48'), m = c3('#ecc581'), l = c3('#fff0c4'); return (p, n) => m.clone().lerp(d, 0.75 * smooth(0.25, -0.75, n.y)).lerp(l, 0.75 * smooth(0.3, 0.95, n.y)); };
    // a curl is a spiral that hangs off the scalp, opens up, then tucks under
    const curl = (a, p, len, r, turns, out, thick, sweep = 0) => {
      const s0 = kidAt(dirOf(a, p), 1.0), nrm = dirOf(a, p), side = V(Math.cos(a), 0, -Math.sin(a)), n = 20, pts = [], rad = [], ph = rnd() * 6.28, hand = rnd() > 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++) { const t = i / (n - 1), an = ph + hand * t * turns * TAUc, rr = r * (0.35 + 0.65 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62)); pts.push(s0.clone().addScaledVector(nrm, out * Math.sin(Math.min(1, t * 1.4) * Math.PI / 2) + Math.cos(an) * rr * 0.8).addScaledVector(side, Math.sin(an) * rr + sweep * t).add(V(0, -len * t + 0.01, 0))); rad.push(thick * (0.55 + 0.6 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.8)) * (t > 0.86 ? 1 - (t - 0.86) / 0.15 : 1)); }
      const core = new Tube(n, 6, this.mat).set(pts, rad.map(q => Math.max(0.002, q * 0.62))); paint(core.geo, () => c3('#b0803f')); bits.push(core.mesh);
      for (let h = 0; h < 9; h++) { // strands around the core, each a slightly different gold
        const a0 = (h / 9) * TAUc + rnd(), tw = 1.6 + rnd() * 1.6, off = 0.62 + rnd() * 0.42, c = c3('#c08a45').lerp(c3('#fbe3ab'), rnd() * 0.95), T = V(), N = V(), B = V(), P = pts.map((q, i) => { T.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); N.set(0, 0, 1).addScaledVector(T, -T.z).normalize(); B.crossVectors(T, N); const an = a0 + (i / n) * tw; return q.clone().addScaledVector(N, Math.cos(an) * rad[i] * off).addScaledVector(B, Math.sin(an) * rad[i] * off); });
        const st = new Tube(n, 4, this.mat).set(P, rad.map((q, i) => Math.max(0.0012, q * 0.29))); paint(st.geo, (p, m) => c.clone().multiplyScalar(0.8 + 0.26 * smooth(-0.4, 0.9, m.y))); bits.push(st.mesh);
      }
    }, TAUc = Math.PI * 2;
    // the fringe: loose ringlets falling onto his forehead
    for (let i = 0; i < 8; i++) { const a = -0.7 + i * 0.2; curl(a + (rnd() - 0.5) * 0.08, 0.86 + (rnd() - 0.5) * 0.08, 0.2 + rnd() * 0.07 + Math.abs(a) * 0.06, 0.05 + rnd() * 0.012, 1.0 + rnd() * 0.45, 0.075, 0.044, (rnd() - 0.45) * 0.12); }
    // sides and back, in layers
    for (const k of [1, -1]) for (let i = 0; i < 8; i++) { const a = k * (0.92 + i * 0.3), front = i < 2 ? 0 : 0.08; curl(a, 0.62 + (rnd() - 0.5) * 0.12, 0.28 + rnd() * 0.08 + front, 0.06 + rnd() * 0.014, 1.25 + rnd() * 0.45, 0.1, 0.05, k * 0.03); if (i !== 1) curl(a + 0.14 * k, 0.26 + (rnd() - 0.5) * 0.12, 0.2 + rnd() * 0.08 + front, 0.056 + rnd() * 0.014, 1.1 + rnd() * 0.45, 0.09, 0.048); }
    for (let i = 0; i < 7; i++) curl(Math.PI + (i - 3) * 0.36, -0.1 + (rnd() - 0.5) * 0.1, 0.2 + rnd() * 0.07, 0.058, 1.2, 0.08, 0.05);
    const back = sphere(0.5, null, 1.055, 0.97, 0.97, 32, 24); back.geometry = paint(back.geometry.clone(), shade('#a87431', '#e9bb66', -0.35, 0.3)); back.material = this.mat; back.position.set(0, 0.045, -0.055); bits.push(back);
    g.add(merged(bits, paintMat({ roughness: 0.42 })));
  }

  // cheeks go up when he grins, jaw drops when he opens wide
  moveFace(smile, open) {
    const key = smile.toFixed(2) + open.toFixed(2); if (key === this.softKey) return; this.softKey = key;
    for (const q of this.soft) { const out = q.g.attributes.position.array, r = q.rest, w = q.w; for (let i = 0, j = 0; j < r.length; i += 2, j += 3) { const c = w[i], k = w[i + 1]; out[j] = r[j] * (1 + c * smile * 0.05 - k * open * 0.05); out[j + 1] = r[j + 1] + c * smile * 0.042 - k * open * 0.085; out[j + 2] = r[j + 2] + c * smile * 0.03 - k * open * 0.02; } q.g.attributes.position.needsUpdate = true; }
  }
  skinTex(mat) { // faint freckles, uneven tone and pores
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 512); let r = 21; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${R() > 0.5 ? '255,190,175' : '255,236,214'},.12)`; x.beginPath(); x.ellipse(R() * 1024, R() * 512, 8 + R() * 26, 6 + R() * 16, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(190,110,70,${0.1 + R() * 0.16})`; x.beginPath(); x.arc(512 + (R() + R() - 1) * 95, 300 + (R() + R() - 1) * 26, 0.8 + R() * 1.1, 0, 7); x.fill(); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = 4; const m = skinMat({ map: t, bumpMap: cloth('felt', 14, 8), bumpScale: 0.28 }); Object.assign(mat, { map: m.map, bumpMap: m.bumpMap, bumpScale: m.bumpScale }); this.skin = skinMat();
  }
  irisTex() { // spokes of brown and amber with a dark rim
    if (this._iris) return this._iris; const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 96); g.addColorStop(0.3, '#2a1106'); g.addColorStop(0.55, '#5c2f13'); g.addColorStop(0.74, '#4a250e'); g.addColorStop(0.88, '#2b1207'); g.addColorStop(1, '#120603'); x.fillStyle = g; x.fillRect(0, 0, 512, 96); let r = 3; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) { const a = R() * 512, y0 = 34 + R() * 14, y1 = 60 + R() * 24; x.strokeStyle = R() > 0.45 ? `rgba(186,116,58,${0.08 + R() * 0.24})` : `rgba(40,16,6,${0.15 + R() * 0.3})`; x.lineWidth = 0.8 + R() * 1.6; x.beginPath(); x.moveTo(a, y0); x.quadraticCurveTo(a + R() * 6 - 3, (y0 + y1) / 2, a + R() * 5 - 2.5, y1); x.stroke(); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = 4; return this._iris = t;
  }

  santaTorso() {
    const b = this.body, TAU = Math.PI * 2, prof = [[0.52, -0.12], [0.53, 0.02], [0.54, 0.14], [0.535, 0.28], [0.49, 0.42], [0.4, 0.55], [0.27, 0.65], [0.15, 0.71]];
    const at = v => { const x = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(x)), t = x - i, e = t * t * (3 - 2 * t) * 0.5 + t * 0.5; return [lerp(prof[i][0], prof[i + 1][0], e), lerp(prof[i][1], prof[i + 1][1], e)]; };
    const skin = (a, v, k = 1) => { const [r, y] = at(v); return V(Math.sin(a) * r * k, y, Math.cos(a) * r * 0.9 * k + 0.07 * bump(y, 0.16, 0.22) * Math.max(0, Math.cos(a))); };
    const coat = surf(64, 26, (u, v) => skin(u * TAU, v)); paint(coat, shade('#9c1420', '#f23b35', -0.2, 0.6)); b.add(shadowed(new Mesh(coat, this.mat2)));
    const under = sphere(0.42, paintMat({ color: '#8e1220' }), 1, 0.5, 0.85); b.add(under);
    const hem = furRing(0.5, 0.075, 1.02, 0.95); hem.position.y = -0.1; b.add(hem);
    const strip = surf(8, 40, (u, v) => { const l = 1 + 0.12 * Math.sin(v * 60 + u * 4), q = skin((u - 0.5) * 0.34 * l, v * 0.86, 1.03); q.z += 0.03 * Math.sin(u * Math.PI); return q; }, false); b.add(shadowed(new Mesh(strip, FUR())));
    const belt = surf(56, 6, (u, v) => { const q = skin(u * TAU, 0.3 + v * 0.1, 1.05 + 0.03 * Math.sin(v * Math.PI)); q.y = 0.1 + v * 0.15; return q; }); paint(belt, shade('#14100e', '#4a423c', 0.08, 0.26)); b.add(shadowed(new Mesh(belt, this.mat2)));
    const gold = paintMat({ color: COL.gold, roughness: 0.3, metalness: 0.25 }), fr = new Mesh(new TorusGeometry(0.115, 0.03, 10, 4), gold); fr.rotation.z = Math.PI / 4; fr.scale.set(1.05, 1.05, 1); fr.position.set(0, 0.175, 0.6); b.add(shadowed(fr));
    const col = furRing(0.25, 0.09, 1.1, 1); col.position.y = 0.665; b.add(col);
  }

  buildHead() {
    const SA = this.santa;
    const h = this.head = new Group(); this.body.add(h); h.position.y = 0.66; // pivot at the neck
    const g = this.headIn = new Group(); g.position.y = 0.43; h.add(g);
    // skull with painted cheeks
    const TAU = Math.PI * 2, skin = c3(COL.skin), dark = c3(COL.skinDark), blush = c3(COL.blush), lightS = c3('#ffd3a6');
    const skull = surf(64, 44, (u, v) => { const a = u * TAU, p = (v - 0.5) * Math.PI; return headAt(V(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p))); });
    if (SA) { skin.set('#ffc7a0'); dark.set('#e8906a'); }
    const skinAt = p => { const c = skin.clone().lerp(dark, 0.75 * smooth(-0.12, -0.5, p.y)).lerp(lightS, 0.5 * smooth(-0.05, 0.3, p.y)); const k = Math.max(bump(Math.hypot(Math.abs(p.x) - 0.35, p.y + 0.14), 0, 0.12), 0); return c.lerp(blush, 0.62 * k * smooth(0.05, 0.3, p.z)); };
    paint(skull, skinAt); g.add(shadowed(new Mesh(skull, this.mat)));
    // nose: big and round
    const nose = sphere(0.125, null, 1.05, 0.95, 1.05); nose.geometry = paint(nose.geometry.clone(), shade('#d25a35', '#ff9f78', -0.1, 0.09)); nose.material = this.mat; nose.position.set(0, -0.085, 0.555); g.add(shadowed(nose)); this.nose = nose;
    // eyes
    const white = paintMat({ color: '#ffffff', roughness: 0.25 }), black = new MeshStandardMaterial({ color: '#140a08', roughness: 0.2 }), glint = new MeshBasicMaterial({ color: '#ffffff' });
    const lidMat = this.mat, cap = (r, th) => new SphereGeometry(r, 28, 10, 0, TAU, 0, th).rotateX(Math.PI / 2); // cap that looks at +z
    this.eyes = [1, -1].map(side => {
      const e = new Group(); e.position.set(side * 0.185, 0.045, 0.39); e.scale.set(0.158, 0.19, 0.135); e.rotation.y = side * 0.2; g.add(e);
      const ball = new Mesh(new SphereGeometry(1, 28, 20), white); ball.receiveShadow = true; e.add(ball);
      const look = new Group(); e.add(look);
      const iris = new Mesh(paint(cap(1.012, 0.56), p => c3(SA ? '#123f8a' : '#0f5c22').lerp(c3(SA ? '#6fc0ff' : '#8fe04a'), smooth(0.45, -0.45, p.y))), paintMat({ roughness: 0.2 }));
      const ring = new Mesh(cap(1.007, 0.62), new MeshStandardMaterial({ color: '#0b2f14', roughness: 0.3 }));
      const pupil = new Mesh(cap(1.02, 0.31), black); const g1 = new Mesh(cap(1.035, 0.15), glint); g1.rotation.set(-0.36, -0.3, 0); const g2 = new Mesh(cap(1.035, 0.07), glint); g2.rotation.set(0.3, 0.28, 0);
      const iw = new Group(); iw.add(ring, iris, pupil); look.add(iw, g1, g2);
      const lidG = () => paint(new SphereGeometry(1.09, 28, 12, 0, TAU, 0, Math.PI / 2), p => c3('#e39a68').lerp(c3('#c9713f'), smooth(0.35, 0, p.y)));
      const up = new Mesh(lidG(), lidMat), low = new Mesh(lidG(), lidMat); low.scale.set(0.985, -0.985, 0.985); low.material = this.mat2;
      const lash = new Mesh(new TorusGeometry(1.13, 0.075, 8, 30, Math.PI).rotateX(Math.PI / 2), new MeshStandardMaterial({ color: '#5a2010', roughness: 0.6 })); up.add(lash);
      const uw = new Group(), lw = new Group(); uw.add(up); lw.add(low); e.add(uw, lw);
      return { side, e, look, iris: iw, pupil, up, low, uw, lw };
    });
    // eyebrows
    this.brows = [1, -1].map(side => {
      const w = new Group(); w.position.set(side * 0.2, 0.31, 0.475); g.add(w);
      const m = staticTube([V(-0.16 * side, -0.015, 0.035), V(-0.05 * side, 0.03, 0.03), V(0.07 * side, 0.035, -0.02), V(0.19 * side, -0.02, -0.12)], SA ? [0.03, 0.062, 0.058, 0.02] : [0.012, 0.047, 0.043, 0.006], 14, 12, this.mat, SA ? shade('#cfc6bd', '#ffffff', -0.05, 0.05) : shade('#7d300c', '#d56a26', -0.05, 0.08)); w.add(m);
      return { side, w };
    });
    // mouth: painted on a patch that hugs the face
    const mc = this.mc = document.createElement('canvas'); mc.width = 320; mc.height = 224; this.mx = mc.getContext('2d');
    const mt = this.mt = new CanvasTexture(mc); mt.colorSpace = SRGBColorSpace; mt.generateMipmaps = false; mt.minFilter = 1006;
    const patch = surf(28, 20, (u, v) => { const a = (u - 0.5) * 1.5, p = -1.02 + v * 0.92; return headAt(V(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)), 1.008); }, false);
    this.mouth = new Mesh(patch, paintMat({ map: mt, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })); this.mouth.receiveShadow = true; g.add(this.mouth);
    // ears
    this.ears = [1, -1].map(side => {
      const w = new Group(); w.position.set(side * 0.5, 0.0, -0.02); g.add(w);
      if (SA) { const e = sphere(0.12, null, 0.55, 1, 0.8); e.geometry = paint(e.geometry.clone(), shade('#e8906a', '#ffc7a0', -0.1, 0.08)); e.material = this.mat; e.position.set(side * 0.06, -0.06, 0); w.add(shadowed(e)); return { side, w }; }
      const ctrl = [V(-0.08 * side, -0.02, 0), V(0.1 * side, 0.0, 0.01), V(0.27 * side, 0.09, -0.02), V(0.43 * side, 0.2, -0.08), V(0.56 * side, 0.33, -0.14)];
      w.add(staticTube(ctrl, [0.12, 0.175, 0.15, 0.085, 0.004], 18, 16, this.mat, p => skinAt(V(0, p.y + 0.12, 0)).lerp(blush, 0.5 * smooth(0.25, 0.56, Math.abs(p.x))), 0.42));
      const ic = ctrl.map((p, i) => p.clone().add(V(0.02 * side, -0.005, [0.02, 0.055, 0.05, 0.03, 0][i])));
      w.add(staticTube(ic, [0.03, 0.105, 0.085, 0.035, 0.002], 14, 12, this.mat, () => c3('#d9694a'), 0.3));
      return { side, w };
    });
    // hair: a scruffy swoop and sideburns
    if (SA) return this.santaBeard(g, headAt);
    const hc = shade('#8a370e', '#e07a2e', -0.05, 0.35), tuft = (a, b, c, r) => g.add(staticTube([V(...a), V(...b), V(...c)], [r * 0.7, r, 0.004], 12, 10, this.mat, hc));
    tuft([0.02, 0.4, 0.33], [0.14, 0.4, 0.49], [0.3, 0.31, 0.5], 0.062); tuft([-0.04, 0.4, 0.33], [0.03, 0.41, 0.5], [0.12, 0.29, 0.555], 0.056); tuft([-0.1, 0.4, 0.32], [-0.16, 0.4, 0.47], [-0.28, 0.33, 0.475], 0.05);
    for (const k of [1, -1]) { tuft([k * 0.47, 0.24, 0.12], [k * 0.53, 0.1, 0.15], [k * 0.5, -0.07, 0.22], 0.06); tuft([k * 0.48, 0.2, 0.0], [k * 0.56, 0.12, 0.05], [k * 0.6, 0.0, 0.13], 0.045); }
    const back = sphere(0.5, null, 1.05, 0.9, 0.9); back.geometry = paint(back.geometry.clone(), shade('#8a370e', '#c9631f', -0.3, 0.3)); back.material = this.mat; back.position.set(0, 0.03, -0.08); back.scale.set(1.06, 0.86, 0.94); g.add(shadowed(back));
  }

  santaBeard(g) {
    const wc = p => c3('#b9b0ab').lerp(c3('#ffffff'), smooth(-0.95, -0.25, p.y)), dir = (a, p) => V(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p));
    const back = sphere(0.5, null); back.geometry = paint(back.geometry.clone(), shade('#c9c0ba', '#ffffff', -0.3, 0.2)); back.material = this.mat; back.position.set(0, 0.02, -0.09); back.scale.set(1.07, 0.9, 0.95); g.add(shadowed(back));
    // a full beard: a soft base with big chunky curls over it
    const base = surf(48, 18, (u, v) => { const a = (u - 0.5) * 4.0, f = Math.cos(a / 2.1), top = lerp(0.02, -0.72, smooth(1.35, 0.35, Math.abs(a))), p = lerp(top, -1.35, v), q = headAt(dir(a, p), 1.07 + 0.1 * Math.sin(v * Math.PI)); q.y -= smooth(0.1, 1, v) * 0.3 * f; q.z += 0.1 * f * smooth(0, 0.6, v) + v * 0.1; return q; }, false);
    paint(base, wc); g.add(shadowed(new Mesh(base, this.mat2)));
    const lock = (a, p0, len, r, out) => { const s0 = headAt(dir(a, p0), 1.07), k = Math.sin(a); g.add(staticTube([s0, V(s0.x * 1.1 + k * out * 0.5, s0.y - len * 0.4, s0.z + 0.07), V(s0.x * 0.95 + k * out, s0.y - len * 0.78, s0.z + 0.04), V(s0.x * 0.78 + k * out * 0.4, s0.y - len, s0.z + 0.03)], [r * 0.55, r, r * 0.8, 0.01], 14, 12, this.mat, wc)); };
    for (const k of [-1, 1]) { lock(k * 1.62, 0.12, 0.3, 0.085, 0.03); lock(k * 1.4, -0.12, 0.36, 0.1, 0.04); lock(k * 1.12, -0.36, 0.4, 0.115, 0.04); lock(k * 0.8, -0.6, 0.42, 0.12, 0.03); lock(k * 0.46, -0.78, 0.44, 0.125, 0.02); }
    lock(-0.15, -0.84, 0.47, 0.125, 0); lock(0.16, -0.86, 0.43, 0.12, 0);
    // mustache that rides on the smile
    this.stache = [1, -1].map(k => { const m = staticTube([V(0.01 * k, 0, 0.045), V(0.13 * k, -0.035, 0.035), V(0.26 * k, -0.02, -0.045), V(0.345 * k, 0.065, -0.13)], [0.05, 0.078, 0.06, 0.008], 16, 12, this.mat, shade('#d8d0ca', '#ffffff', -0.08, 0.05)); const w = new Group(); w.position.set(0, -0.19, 0.505); w.add(m); g.add(w); return { side: k, w }; });
    // half-moon glasses
    const wire = paintMat({ color: '#e9b63a', roughness: 0.3, metalness: 0.3 });
    for (const k of [1, -1]) { const t = new Mesh(new TorusGeometry(0.1, 0.0125, 8, 30), wire); t.scale.set(1.15, 0.85, 1); t.position.set(k * 0.165, -0.085, 0.6); t.rotation.set(-0.1, k * 0.28, 0); g.add(t); g.add(staticTube([V(k * 0.275, -0.07, 0.57), V(k * 0.44, -0.03, 0.4), V(k * 0.5, 0.0, 0.2)], [0.011, 0.011, 0.011], 8, 6, wire, () => c3('#e9b63a'))); }
  }

  buildHat() {
    const SA = this.santa;
    // brim: a chunky red band with points, tilted back a little
    const TAU = Math.PI * 2, brim = this.brim = new Group(); brim.position.set(0, SA ? 0.3 : 0.262, SA ? -0.03 : -0.07); brim.rotation.x = SA ? -0.27 : -0.36; this.headIn.add(brim);
    const tri = u => Math.abs((u % 1) * 2 - 1);
    const band = surf(90, 14, (u, v) => { const a = u * TAU, k = tri(u * 9), t = v * TAU, up = Math.max(0, Math.sin(t)); const r = 0.5 + 0.05 * Math.cos(t); return V(Math.sin(a) * r * 1.03, 0.055 + Math.sin(t) * 0.085 + up * k * 0.1, Math.cos(a) * r * 0.99); });
    paint(band, shade(COL.redDark, '#f5473d', -0.05, 0.17)); if (1) { const f = SA ? furRing(0.5, 0.105, 1.04, 1) : furRing(0.5, 0.085, 1.05, 1.02, 2800); f.position.y = 0.06; brim.add(f); } else brim.add(shadowed(new Mesh(band, this.mat2)));
    const fill = sphere(0.5, null, 0.99, 0.5, 0.97); fill.geometry = paint(fill.geometry.clone(), () => c3(SA ? '#e9e2da' : '#a87c3f')); fill.material = this.mat; fill.position.set(0, -0.02, 0); brim.add(fill);
    this.hatN = 12;
    this.hatTube = new Tube(this.hatN, 28, paintMat({ roughness: 0.92, bumpMap: cloth('knit', 9, 5), bumpScale: 2 })); // drawn in world space, moved by springs
    const l = c3(SA ? '#ff5a4a' : '#64cc4a'), d = c3(SA ? '#8e1220' : COL.greenDark), m = c3(SA ? '#d8262c' : COL.green), col = new Float32Array(this.hatN * 29 * 3);
    for (let j = 0; j < this.hatN; j++) for (let i = 0; i <= 28; i++) m.clone().lerp(d, 0.55 * smooth(3, 0, j)).lerp(l, 0.55 * smooth(3, 10, j)).toArray(col, (j * 29 + i) * 3);
    this.hatTube.geo.setAttribute('color', new BufferAttribute(col, 3));
    this.scene.add(this.hatTube.mesh); this.hatBell = 1 ? shadowed(new Group().add(new Mesh(surf(28, 18, (u, v) => { const a = u * TAU, p = (v - 0.5) * Math.PI, l = 0.125 * (1 + 0.09 * Math.sin(a * 7 + p * 5) * Math.cos(p * 3)); return V(Math.sin(a) * Math.cos(p) * l, Math.sin(p) * l, Math.cos(a) * Math.cos(p) * l); }), FUR()))) : bell(0.088); if (!SA) this.hatBell.add(fuzz(1300, 0.045, 0.0042, (u, v) => { const a = u * TAU, y = v * 2 - 1, q = Math.sqrt(1 - y * y), d = V(Math.sin(a) * q, y, Math.cos(a) * q); return [d.clone().multiplyScalar(0.115), d]; })); this.scene.add(this.hatBell);
    this.hatRest = curvePts(!SA ? [V(0, 0.04, 0), V(0, 0.2, -0.01), V(0.05, 0.37, -0.04), V(0.19, 0.5, -0.08), V(0.4, 0.5, -0.09), V(0.57, 0.36, -0.06), V(0.64, 0.17, -0.01)] : [V(0, 0.04, 0), V(0, 0.22, -0.01), V(0.02, 0.42, -0.05), V(0.1, 0.6, -0.16), V(0.25, 0.65, -0.28), V(0.4, 0.54, -0.36), V(0.48, 0.37, -0.36)], this.hatN);
    this.hatR = curveNum([0.47, 0.43, 0.34, 0.235, 0.15, 0.085, 0.035], this.hatN);
  }

  buildLimbs() {
    const SA = this.santa;
    // striped stockings
    const c = document.createElement('canvas'); c.width = 8; c.height = 128; const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff4e4' : '#dc2a2e'; x.fillRect(0, i * 16, 8, 16); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = 4;
    const sock = SA ? paintMat({ color: '#c21d28' }) : paintMat({ map: plaid(3, 2.2), roughness: 0.95, bumpMap: cloth('felt', 5, 4), bumpScale: 1.2 }), gold = paintMat({ color: COL.gold, roughness: 0.3, metalness: 0.25 });
    this.legs = [1, -1].map(side => {
      const tube = new Tube(12, 16, sock); this.root.add(tube.mesh);
      const foot = new Group(); this.root.add(foot);
      const shoeC = SA ? shade('#0c0a0a', '#4d4744', -0.02, 0.26) : shade('#164d24', '#46b04a', -0.02, 0.26);
      const body = surf(28, 20, (u, v) => { const a = u * Math.PI * 2, p = (v - 0.5) * Math.PI, d = V(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)); return V(d.x * 0.16 * (1 + 0.12 * smooth(-0.3, 0.8, d.z)), Math.max(-0.03, d.y * 0.15 * (1 - 0.18 * smooth(0, 1, d.z))) + 0.035, d.z * 0.255 + 0.07); });
      paint(body, shoeC); foot.add(new Mesh(body, this.mat));
      if (!SA) foot.add(staticTube([V(0, 0.07, 0.2), V(0, 0.08, 0.35), V(0, 0.17, 0.45), V(0, 0.28, 0.42), V(0, 0.3, 0.33)], [0.1, 0.085, 0.06, 0.042, 0.025], 16, 14, this.mat, shoeC));
      const bl = bell(0.05); bl.position.set(0, 0.29, 0.3); if (!SA) foot.add(bl);
      const sole = surf(28, 3, (u, v) => { const a = u * Math.PI * 2, r = v < 0.34 ? 0 : v < 0.67 ? 1.03 : 1.03; return V(Math.sin(a) * 0.165 * r * (1 + 0.1 * Math.cos(a)), v < 0.67 ? -0.005 : 0.03, Math.cos(a) * 0.262 * r + 0.07); });
      paint(sole, () => c3('#4a2410')); foot.add(new Mesh(sole, this.mat2));
      const cuff = surf(48, 8, (u, v) => { const a = u * Math.PI * 2, k = Math.abs(((u * 7) % 1) * 2 - 1), o = 1 - v; const r = 0.105 + o * (0.055 + 0.03 * k); return V(Math.sin(a) * r, 0.235 - o * (0.07 + 0.05 * k), Math.cos(a) * r - 0.01); });
      paint(cuff, shade(COL.greenDark, '#62c94a', 0.1, 0.24)); if (1) { const f = furRing(0.125, 0.053, 1, 1, SA ? 0 : 420); f.position.set(0, 0.21, -0.02); foot.add(f); } else foot.add(new Mesh(cuff, this.mat2));
      return { side, tube, foot: shadowed(foot) };
    });
    // arms + hands
    this.arms = [1, -1].map(side => {
      const tube = new Tube(14, 18, SA ? this.mat : paintMat({ map: plaid(3, 2.6), roughness: 0.95, bumpMap: cloth('felt', 5, 5), bumpScale: 1.2 })); this.body.add(tube.mesh);
      const col = new Float32Array(14 * 19 * 3), a = c3(SA ? '#f23b35' : '#5cc545'), b = c3(SA ? '#a8161f' : '#2c8a30');
      for (let j = 0; j < 14; j++) for (let i = 0; i <= 18; i++) a.clone().lerp(b, j / 13).toArray(col, (j * 19 + i) * 3);
      tube.geo.setAttribute('color', new BufferAttribute(col, 3));
      const hand = new Group(); this.body.add(hand);
      const cuff = new Mesh(new TorusGeometry(0.108, 0.05, 14, 30), paintMat({ color: '#e63433' })); cuff.rotation.x = Math.PI / 2; cuff.position.y = 0.03; { const f = furRing(SA ? 0.115 : 0.1, SA ? 0.066 : 0.05, 1, 1, SA ? 0 : 420); f.position.y = 0.02; hand.add(f); }
      const sk = SA ? shade('#14502a', '#3fa957', -0.16, 0.08) : shade('#f2a985', '#ffdcc2', -0.16, 0.08), palm = sphere(0.125, null, 1, 1, 1); palm.geometry = paint(palm.geometry.clone(), sk); palm.material = SA ? this.mat : this.skin; palm.scale.set(0.78, 1.0, 1.02); palm.position.y = -0.1; hand.add(palm);
      const seg = (r, l) => { const m = new Mesh(paint(new CapsuleGeometry(r, l, 6, 14), SA ? shade('#1f6b38', '#48b862', -0.1, 0.06) : shade('#f4ab88', '#ffdcc2', -0.1, 0.06)), SA ? this.mat : this.skin); m.position.y = -l / 2 - r * 0.4; return m; };
      const bendy = SA ? null : [-1, 0, 1].map(k => { const t = new Tube(9, 9, this.skin); paint(t.geo, () => c3('#ffd3b6')); const c = t.geo.attributes.color; for (let j = 0; j < 9; j++) for (let i = 0; i <= 9; i++) c3('#ffd3b6').lerp(c3('#ff9d86'), j > 5 ? (j - 5) * 0.13 : 0).toArray(c.array, (j * 10 + i) * 3); hand.add(t.mesh); const nail = sphere(0.02, paintMat({ color: '#ffe6da', roughness: 0.25 }), 0.35, 1, 0.85, 10, 8); hand.add(nail); return { k, t, nail }; });
      const fingers = SA ? [-1, 0, 1].map(k => { const f = new Group(); f.position.set(0, -0.185, k * 0.077); f.rotation.x = -k * 0.13; f.add(seg(0.046, 0.055)); const f2 = new Group(); f2.position.y = -0.085; f2.add(seg(0.042, 0.045)); f.add(f2); hand.add(f); return { f, f2 }; }) : [];
      const th = new Group(); th.position.set(-side * 0.035, -0.07, 0.1); th.rotation.set(-0.85, 0, 0); th.add(seg(0.046, 0.075)); hand.add(th);
      const grip = new Group(); grip.position.set(-side * 0.075, -0.2, 0.01); hand.add(grip);
      return { side, tube, hand: shadowed(hand), fingers, bendy, th, grip };
    });
  }

  buildProps() {
    const P = this.props = {}, add = (n, g) => { shadowed(g); g.visible = false; P[n] = g; };
    // pencil (held in his right fist, tip down)
    let g = new Group(); const cyl = (r1, r2, h, y, mat, s = 18) => { const m = new Mesh(new CylinderGeometry(r1, r2, h, s), mat); m.position.y = y; g.add(m); return m; };
    cyl(0.055, 0.055, 0.6, 0.1, paintMat({ color: '#ffc21f', roughness: 0.4 }), 6); cyl(0.055, 0.012, 0.14, -0.27, paintMat({ color: '#f3cf9c' })); cyl(0.02, 0.002, 0.05, -0.33, paintMat({ color: '#2b2b2b' }));
    cyl(0.06, 0.06, 0.07, 0.43, paintMat({ color: '#c9ced6', metalness: 0.4, roughness: 0.3 })); cyl(0.058, 0.055, 0.09, 0.5, paintMat({ color: '#ff7f9a' })); add('pencil', g);
    // bingo dauber: fat bottle with an ink sponge
    g = new Group(); cyl(0.105, 0.115, 0.3, 0.1, paintMat({ color: '#e0262f', roughness: 0.3 })); cyl(0.118, 0.118, 0.12, 0.09, paintMat({ color: '#fff4e0' })); cyl(0.08, 0.08, 0.08, -0.09, paintMat({ color: '#f7f7f7' })); cyl(0.085, 0.07, 0.06, -0.15, paintMat({ color: '#ff3b4f' })); cyl(0.07, 0.1, 0.06, 0.28, paintMat({ color: '#a5141f' })); add('dauber', g);
    // candy cane
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#e2202b';
    for (let i = -1; i < 9; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(64, i * 32 + 32); x.lineTo(64, i * 32 + 48); x.lineTo(0, i * 32 + 16); x.fill(); }
    const ct = new CanvasTexture(c); ct.colorSpace = SRGBColorSpace; g = new Group();
    const cane = new Tube(28, 14, paintMat({ map: ct, roughness: 0.25 })); cane.set(curvePts([V(0, -0.3, 0), V(0, 0, 0), V(0, 0.3, 0), V(0, 0.52, 0.02), V(0, 0.63, 0.14), V(0, 0.55, 0.27), V(0, 0.42, 0.28)], 28), Array(28).fill(0.055), V(1, 0, 0)); g.add(cane.mesh);
    for (const [y, z] of [[-0.3, 0], [0.42, 0.28]]) { const e = sphere(0.055, paintMat({ color: '#e2202b' }), 1, 1, 1, 14, 10); e.position.set(0, y, z); g.add(e); } add('cane', g);
    // stolen bingo ball (its label is painted on)
    g = new Group(); const bc = this.ballC = document.createElement('canvas'); bc.width = 256; bc.height = 128; const bt = this.ballT = new CanvasTexture(bc); bt.colorSpace = SRGBColorSpace;
    this.ball = new Mesh(new SphereGeometry(0.25, 32, 22).rotateY(-Math.PI / 2), paintMat({ map: bt, roughness: 0.22 })); g.add(this.ball); add('ball', g); this.setBall('B7', '#d8262c');
    // the shelf he sits on
    g = new Group(); const wood = paintMat({ color: '#9a5a2b', roughness: 0.75 }), edge = paintMat({ color: '#c47a3d', roughness: 0.7 });
    const box = (w, h, d, X, Y, Z, m) => { const q = new Mesh(new ExtrudeGeometry((() => { const s = new Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); return s; })(), { depth: d, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), m); q.position.set(X, Y, Z); g.add(q); return q; };
    box(2.5, 0.12, 0.8, 0, -0.08, -0.62, wood); box(2.54, 0.07, 0.04, 0, -0.055, 0.19, edge);
    const books = [['#2d6cc4', 0.62, 0.16], ['#e0a21c', 0.5, 0.13], ['#8b2fa8', 0.68, 0.15]]; let bx = -1.14; for (const [col, h, w] of books) { box(w, h, 0.42, bx + w / 2, h / 2, -0.5, paintMat({ color: col })); box(w + 0.006, 0.05, 0.425, bx + w / 2, h * 0.75, -0.5, edge); bx += w + 0.025; }
    const b2 = box(0.14, 0.6, 0.42, 1.0, 0.29, -0.5, paintMat({ color: '#1f9a58' })); b2.rotation.z = 0.24; add('shelf', g); this.scene.add(g);
    // dizzy stars
    g = new Group(); this.stars = [...Array(5)].map(() => { const s = new Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.035 : 0.085; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const m = new Mesh(new ExtrudeGeometry(s, { depth: 0.02, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }), paintMat({ color: '#ffd83d', emissive: '#a86a00' })); g.add(m); return m; }); add('stars', g); this.scene.add(g);
  }

  setBall(text, color) {
    if (this.ballText === text + color) return; this.ballText = text + color;
    const x = this.ballC.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 256, 128);
    for (const cx of [128]) { x.save(); x.translate(cx, 64); x.scale(0.62, 1); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); x.fillStyle = '#1a1a1a'; x.font = '900 34px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, 2); x.restore(); }
    this.ballT.needsUpdate = true;
  }

  // a little kid's mouth: soft lips, small round baby teeth
  kidMouth(p) {
    const x = this.mx, W = 384, H = 288; x.clearRect(0, 0, W, H); const cx = W / 2 + p.mx * 22, w = 52 + p.mw * 46, open = clamp(p.mo) * 104, sm = p.ms * 30, top = 104, L = [cx - w, top - sm - p.sk * 13], R = [cx + w, top - sm + p.sk * 13], up = top + sm * 0.62, lo = up + open;
    x.lineCap = x.lineJoin = 'round'; const lip = () => { x.beginPath(); x.moveTo(...L); x.bezierCurveTo(cx - w * 0.55, up + 5, cx - w * 0.22, up - 1, cx, up + 3); x.bezierCurveTo(cx + w * 0.22, up - 1, cx + w * 0.55, up + 5, ...R); };
    const soft = (c, b, f) => { x.save(); x.shadowColor = c; x.shadowBlur = b; f(); x.restore(); };
    if (open > 5) {
      const path = () => { lip(); x.bezierCurveTo(cx + w * 0.86, lo + open * 0.3, cx - w * 0.86, lo + open * 0.3, ...L); x.closePath(); };
      path(); x.strokeStyle = '#e8786c'; x.lineWidth = 15; x.stroke(); path(); x.strokeStyle = '#f59a8c'; x.lineWidth = 8; x.stroke(); // lips
      path(); const g = x.createLinearGradient(0, up, 0, lo + 20); g.addColorStop(0, '#5e1019'); g.addColorStop(1, '#8c1f2a'); x.fillStyle = g; x.fill(); x.save(); path(); x.clip();
      const ty = lo + open * 0.16 - p.to * 12, tg = x.createRadialGradient(cx, ty - 8, 4, cx, ty, w * 0.6); tg.addColorStop(0, '#ff9a94'); tg.addColorStop(1, '#ee5f66'); x.fillStyle = tg; x.beginPath(); x.ellipse(cx + p.mx * 8, ty, w * 0.55, Math.max(6, open * 0.36), 0, 0, 7); x.fill();
      // six baby teeth following the lip
      const th = Math.min(25, 9 + open * 0.24), tw = w * 0.255; for (let i = -3; i < 3; i++) { const c = (i + 0.5) * tw, k = Math.abs(i + 0.5) / 3, y = up + 1 - k * k * sm * 1.25 - 5, h = th * (1 - k * 0.32); x.fillStyle = '#fffdf6'; x.beginPath(); x.roundRect(cx + c - tw * 0.44, y - 7, tw * 0.88, h + 8, [2, 2, tw * 0.34, tw * 0.34]); x.fill(); x.strokeStyle = 'rgba(200,160,140,.5)'; x.lineWidth = 1.6; x.stroke(); }
      if (open > 45) for (let i = -2; i < 2; i++) { const c = (i + 0.5) * tw * 0.92; x.fillStyle = '#fff6ea'; x.beginPath(); x.roundRect(cx + c - tw * 0.36, lo + open * 0.14 - Math.abs(i + 0.5) * 3, tw * 0.72, 22, 6); x.fill(); }
      const s = x.createLinearGradient(0, up - 4, 0, up + 20); s.addColorStop(0, 'rgba(60,0,8,.5)'); s.addColorStop(1, 'rgba(60,0,8,0)'); x.fillStyle = s; x.fillRect(0, up - sm - 30, W, 60 + sm); x.restore();
    } else { // closed: a soft lip line with a rosy lower lip
      x.beginPath(); x.ellipse(cx, up + 13, w * 0.42, 7, 0, 0, 7); x.fillStyle = 'rgba(240,120,110,.55)'; x.save(); x.filter = 'blur(3px)'; x.fill(); x.restore(); lip(); x.strokeStyle = '#a84a3e'; x.lineWidth = 7; x.stroke();
    }
    if (p.ms > 0.2) { x.strokeStyle = 'rgba(214,110,86,.8)'; x.lineWidth = 6; for (const [q, k] of [[L, -1], [R, 1]]) { x.beginPath(); x.arc(q[0] - k * 5, q[1] + 1, 14, k > 0 ? -0.95 : Math.PI - 0.6, k > 0 ? 0.6 : Math.PI + 0.95); x.stroke(); } }
    this.mt.needsUpdate = true;
  }

  drawMouth(p) {
    const x = this.mx, W = 320, H = 224; x.clearRect(0, 0, W, H);
    const cx = W / 2 + p.mx * 40, w = 62 + p.mw * 62, open = clamp(p.mo) * 92, sm = p.ms * 34, top = 78; // canvas y grows downward
    const L = [cx - w, top - sm - p.sk * 16], R = [cx + w, top - sm + p.sk * 16], up = top + sm * 0.75, lo = up + open;
    const lip = () => { x.beginPath(); x.moveTo(...L); x.bezierCurveTo(cx - w * 0.55, up + 4, cx + w * 0.55, up + 4, ...R); };
    x.lineCap = x.lineJoin = 'round';
    if (open > 4) {
      const path = () => { lip(); x.bezierCurveTo(cx + w * 0.78, lo + open * 0.32, cx - w * 0.78, lo + open * 0.32, ...L); x.closePath(); };
      path(); x.fillStyle = '#4a0b14'; x.fill(); x.save(); path(); x.clip();
      x.fillStyle = '#ff6f6f'; x.beginPath(); x.ellipse(cx + p.mx * 10, lo + open * 0.2 - p.to * 14, w * 0.52, Math.max(6, open * 0.42), 0, 0, 7); x.fill(); x.fillStyle = '#f2545b'; x.fillRect(cx - 2, lo - open * 0.12, 4, open);
      const th = Math.min(30, 8 + open * 0.3); x.fillStyle = '#fffaf0'; x.beginPath(); x.moveTo(L[0], L[1] - 6); x.bezierCurveTo(cx - w * 0.55, up + 4, cx + w * 0.55, up + 4, R[0], R[1] - 6); x.lineTo(R[0], R[1] + th * 0.4); x.bezierCurveTo(cx + w * 0.55, up + th + 6, cx - w * 0.55, up + th + 6, L[0], L[1] + th * 0.4); x.fill();
      x.fillStyle = '#4a0b14'; if (!this.santa) x.fillRect(cx - 6, up - 14, 11, th + 26); // the gap in his teeth
      x.strokeStyle = 'rgba(190,150,120,.55)'; x.lineWidth = 2.5; for (const k of [-0.5, 0.45]) { x.beginPath(); x.moveTo(cx + w * k, up - 26); x.lineTo(cx + w * k, up + th - 2); x.stroke(); }
      x.restore(); path(); x.strokeStyle = '#8a3a22'; x.lineWidth = 7; x.stroke();
    } else { lip(); x.strokeStyle = '#7a2e1a'; x.lineWidth = 9; x.stroke(); }
    if (p.ms > 0.25) { x.strokeStyle = 'rgba(160,70,40,.75)'; x.lineWidth = 6; for (const [q, k] of [[L, -1], [R, 1]]) { x.beginPath(); x.arc(q[0] - k * 3, q[1], 13, k > 0 ? -1.1 : Math.PI - 0.7, k > 0 ? 0.7 : Math.PI + 1.1); x.stroke(); } }
    this.mt.needsUpdate = true;
  }

  // bend a limb from A to B (it stretches a little if B is too far, like rubber)
  limb(tube, A, B, len, pole, r0, r1, bulge = 0) {
    const d = V().subVectors(B, A), L = d.length(), half = Math.max(len, L * 1.002) / 2, h = Math.sqrt(Math.max(0, half * half - (L * L) / 4)), dir = d.clone().divideScalar(L || 1);
    const side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize(), mid = A.clone().add(B).multiplyScalar(0.5).addScaledVector(side, h);
    const q = [A, A.clone().lerp(mid, 0.55).addScaledVector(side, h * 0.12), mid.clone().addScaledVector(side, -h * 0.08), B.clone().lerp(mid, 0.45).addScaledVector(side, h * 0.12), B];
    const n = tube.rings, thin = clamp(Math.sqrt(len / Math.max(L, 0.01)), 0.72, 1.12);
    tube.set(curvePts(q, n), [...Array(n)].map((_, i) => lerp(r0, r1, i / (n - 1)) * (L > len ? thin : 1) * (1 + bulge * Math.sin((i / (n - 1)) * Math.PI))), Math.abs(dir.z) > 0.9 ? V(1, 0, 0) : V(0, 0, 1));
    return B.clone().sub(q[3]).normalize();
  }

  // one arm: hand targets are in body space
  arm(i, k, p) {
    const a = this.arms[i], sd = a.side, S = V(sd * this.sh, 0.56, 0.0), H = V(p[k + 'x'] * (Math.abs(p[k + 'x']) < 0.62 ? this.reach[0] : 1), p[k + 'y'], p[k + 'z'] * (p[k + 'z'] > 0.3 && p[k + 'y'] < 0.6 ? this.reach[1] : 1));
    const dir = this.limb(a.tube, S, H, 0.56, V(sd * (0.55 + p[k + 'e']), -0.45 + p[k + 'e'] * 0.7, -0.6), this.santa ? 0.155 : 0.128, this.santa ? 0.122 : 0.108, 0.04);
    a.hand.position.copy(H); const q = new Quaternion().setFromUnitVectors(V(0, -1, 0), dir); a.hand.quaternion.copy(q).multiply(new Quaternion().setFromEuler(new Euler(p[k + 'rx'], p[k + 'ry'], p[k + 'rz'], 'YXZ')));
    const c = p[k + 'c'], pt = p[k + 'pt']; a.fingers.forEach((f, n) => { const cc = n === 2 ? c * (1 - pt) : Math.max(c, pt); f.f.rotation.z = -sd * lerp(-0.08, 1.35, cc); f.f2.rotation.z = -sd * lerp(0.06, 1.5, cc); f.f.rotation.x = -(n - 1) * lerp(0.24, 0.03, cc); });
    if (a.bendy) for (const f of a.bendy) {
      const cc = f.k === 1 ? c * (1 - pt) : Math.max(c, pt), pts = [], fan = f.k * lerp(0.16, 0.02, cc), q = V(0, -0.175 + Math.abs(f.k) * 0.012, f.k * 0.072); let an = lerp(-0.1, 0.55, cc); pts.push(q.clone());
      for (let j = 1; j < 9; j++) { an += lerp(0.035, 0.36, cc) * (j > 1 ? 1 : 0.4); q.add(V(-sd * Math.sin(an) * 0.0215, -Math.cos(an) * 0.0215, fan * 0.02)); pts.push(q.clone()); }
      f.t.set(pts, [0.047, 0.046, 0.044, 0.043, 0.043, 0.041, 0.037, 0.028, 0.006], V(0, 0, 1)); f.nail.position.copy(pts[6]).add(V(sd * Math.cos(an) * 0.03, -Math.sin(an) * 0.03, 0)); f.nail.rotation.z = -sd * an;
    }
    a.th.rotation.set(lerp(-0.95, -0.25, c), 0, -sd * lerp(0.1, 0.9, c));
  }
  // stretch the right arm until the tip of what he's holding touches world point T
  touch(p, T, tip = -0.35) {
    const q = Object.assign({}, p), sc = this.root.scale, inv = this.body.getWorldQuaternion(new Quaternion()).invert(), g = this.arms[1].grip, w = V();
    for (let n = 0; n < 4; n++) {
      this.body.updateMatrixWorld(true); w.set(0, 0, 0); // the prop hangs along the fist's z axis
      const at = g.localToWorld(V(0, 0, tip)); w.subVectors(T, at).applyQuaternion(inv); q.Rx += w.x / sc.x; q.Ry += w.y / sc.y; q.Rz += w.z / sc.z; this.arm(1, 'R', q);
    }
    this.body.updateMatrixWorld(true);
  }

  // put the whole character into pose p; st = this actor's own spring state; dt in seconds
  apply(p, st, dt) {
    const K = p.k * (this.santa ? 1 : 0.94), r = this.root; r.position.set(p.x, p.y, p.z); r.rotation.set(0, p.ry, 0); r.rotation.z = p.rz; r.rotation.x = p.rx;
    const sq = p.sq; r.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)).multiplyScalar(K);
    const HIP = 0.6; this.body.position.set(p.hx, HIP + p.hy, p.hz); this.body.rotation.set(p.bp, p.bt, p.br, 'YXZ');
    this.head.rotation.set(p.hp, p.ht, p.hr, 'YXZ');
    // face
    for (const e of this.eyes) {
      const wob = p.crazy * (e.side > 0 ? 1 : -1);
      e.look.rotation.set(-p.ey * 0.55 + wob * 0.35, p.ex * 0.6 - e.side * 0.12 + wob * 0.3, 0); e.iris.scale.setScalar(1); e.pupil.scale.set(p.pu, p.pu, 1); e.pupil.position.z = Math.max(0, 1 - p.pu) * 0.05;
      const lid = clamp(p.lid + (e.side > 0 ? p.winkL : p.winkR)); if (e.shine) for (const g of e.shine) g.visible = lid < 0.62; e.up.rotation.x = lerp(-0.75, this.santa ? 0.62 : lerp(0.26, -0.3, smooth(0.5, 1, p.low)), lid); e.uw.rotation.z = e.side * (this.santa ? 0.25 - p.lidA * 0.3 : p.lidA * 0.75 - 0.05) * 0.45; e.low.rotation.x = lerp(1.0, -0.28, clamp(Math.max(this.santa ? p.low : p.low * 1.15 - 0.3, smooth(0.45, 1, lid) * 1.45), 0, 1.45)); e.lw.rotation.z = e.side * 0.12;
    }
    for (const b of this.brows) { b.w.position.y = (this.santa ? 0.262 : 0.212) + p.by * 0.1 + (b.side > 0 ? p.bq : 0) * 0.09; b.w.rotation.z = b.side * ((this.santa ? p.ba * 0.35 - 0.24 : p.ba * 0.75 - 0.08) * 0.5); b.w.position.z = (this.santa ? 0.475 : 0.47) - p.by * 0.02; }
    for (const e of this.ears) e.w.rotation.set(0, -e.side * p.ear * 0.35, e.side * (p.ear * 0.28));
    const nb = this.noseBase || [1.05, 0.95, 1.05]; this.nose.scale.set(nb[0] * p.no * (1 + (this.santa ? 0 : p.ms * 0.05)), nb[1] * p.no, nb[2] * p.no);
    if (this.santa) this.drawMouth(p); else { this.kidMouth(p); this.moveFace(clamp(p.ms * 0.85 + (p.low > 0.5 ? 0.35 : 0), 0, 1.2), clamp(p.mo)); }
    this.arm(0, 'L', p); this.arm(1, 'R', p);
    if (this.stache) for (const m of this.stache) { m.w.rotation.z = m.side * (0.05 + p.ms * 0.12 - clamp(p.mo) * 0.05); m.w.position.y = -0.185 + clamp(p.mo) * 0.012; }
    // legs (feet are in root space)
    for (const l of this.legs) {
      const k = l.side > 0 ? 'l' : 'f', F = V(p[k + 'x'], p[k + 'y'], p[k + 'z']), hip = V(l.side * 0.165, -0.0, 0).applyEuler(this.body.rotation).add(this.body.position);
      l.foot.position.copy(F); l.foot.rotation.set(p[k + 'p'], p[k + 't'] * l.side, 0, 'YXZ');
      const ank = V(0, 0.17, -0.02).applyEuler(l.foot.rotation).add(F); this.limb(l.tube, hip, ank, 0.55, V(l.side * 0.25, 0.1, 1), 0.112, 0.092);
    }
    this.root.updateMatrixWorld(true);
    // hat: springs pull each ring toward where it would rest, so the tail lags, flops and settles
    const M = this.brim.matrixWorld, n = this.hatN, sc = K * this.hs * (this.santa ? 1 : 0.96);
    const want = this.hatRest.map((q, i) => { const g = smooth(3, 11, i) * p.droop; return V(q.x * (1 - g * 0.2), q.y - g * 0.12, q.z).applyMatrix4(M); });
    if (!st.hat || dt > 0.25) { st.hat = want.map(q => q.clone()); st.hv = want.map(() => V()); }
    const steps = Math.max(1, Math.ceil(dt / 0.008)), h = Math.min(dt, 0.1) / steps, f = V();
    for (let s = 0; s < steps; s++) for (let i = 0; i < n; i++) {
      if (i < 3) { st.hat[i].copy(want[i]); continue; }
      const t = (i - 2) / (n - 3), stiff = lerp(900, 95, Math.sqrt(t)), damp = lerp(38, 7.5, Math.sqrt(t));
      f.subVectors(want[i], st.hat[i]).multiplyScalar(stiff).addScaledVector(st.hv[i], -damp); st.hv[i].addScaledVector(f, h); st.hat[i].addScaledVector(st.hv[i], h);
      const lim = 0.09 + 0.42 * t, off = f.subVectors(st.hat[i], want[i]); if (off.length() > lim * sc) st.hat[i].copy(want[i]).add(off.setLength(lim * sc));
    }
    this.hatTube.set(st.hat, this.hatR.map((q, i) => q * sc * lerp(1 / Math.sqrt(sq), 1, i / n)), V(0, 0, 1).applyQuaternion(this.brim.getWorldQuaternion(new Quaternion())));
    const tip = st.hat[n - 1], prev = st.hat[n - 2]; f.subVectors(tip, prev).normalize(); this.hatBell.position.copy(tip).addScaledVector(f, 0.05 * sc); this.hatBell.scale.setScalar(sc); this.hatBell.quaternion.setFromUnitVectors(V(0, -1, 0), f);
    // floor shadow fades as he jumps
    const up = Math.max(0, p.y); this.blob.visible = p.shadow > 0.01; this.blob.position.set(p.x + p.hx * 0.5, 0.004 + p.fl, p.z); this.blob.scale.setScalar((1 - Math.min(0.6, up * 0.35)) * K * (1 + p.wide)); this.blob.material.opacity = p.shadow * (1 - Math.min(0.75, up * 0.55));
    this.scene.updateMatrixWorld();
  }

  // which props he's holding: { R: 'pencil', L: 'ball', shelf: true, stars: true }
  hold(h, t) {
    for (const k in this.props) this.props[k].visible = false;
    for (const [i, k] of [[0, 'L'], [1, 'R']]) { const n = h && h[k]; if (!n) continue; const g = this.props[n] || (this.things && this.things[n] ? (this.props[n] = shadowed(this.things[n]())) : null); if (!g) continue; g.visible = true; this.arms[i].grip.add(g); g.position.set(0, 0, 0); g.rotation.set(Math.PI / 2, 0, 0); g.scale.setScalar(1); if (n === 'ball') g.position.set(this.arms[i].side * 0.06, -0.24, 0); else if (HELD[n]) { const [k2, x2, y2, z2] = HELD[n]; g.scale.setScalar(k2); g.position.set(this.arms[i].side * x2, y2, z2); g.userData.face = true; } }
    if (h && h.shelf != null) { this.props.shelf.visible = true; this.props.shelf.position.set(0, h.shelf, 0); }
    for (const k in this.props) { const b = this.props[k]; if (b.visible && b.userData.face) { b.quaternion.copy(b.parent.getWorldQuaternion(new Quaternion()).invert()); b.quaternion.multiply(new Quaternion().setFromEuler(new Euler(0, Math.sin(t * 2) * 0.35, 0))); } }
    if (this.props.ball.visible) { const b = this.props.ball; b.quaternion.copy(b.parent.getWorldQuaternion(new Quaternion()).invert()); }
    if (h && h.stars) { const g = this.props.stars; g.visible = true; const w = this.headIn.getWorldPosition(V()); g.position.set(w.x, w.y + 0.42, w.z); this.stars.forEach((s, i) => { const a = t * 3.2 + (i / 5) * Math.PI * 2; s.position.set(Math.cos(a) * 0.66, Math.sin(a * 2) * 0.04, Math.sin(a) * 0.5); s.rotation.y = -a; }); }
  }
}

// how things sit in a raised hand: size, sideways, along the fingers, depth
const HELD = { gift: [0.42, 0.05, -0.3, 0], trophy: [0.42, 0.05, -0.34, 0], star: [0.38, 0.05, -0.3, 0], clipboard: [0.5, 0, -0.2, 0.1], bigbell: [0.4, 0, -0.1, 0.05] };
export function makeRenderer() {
  const c = document.createElement('canvas');
  const r = new WebGLRenderer({ canvas: c, alpha: true, antialias: true, powerPreference: 'low-power', premultipliedAlpha: true });
  r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.outputColorSpace = SRGBColorSpace;
  return r;
}
export { V, lerp, clamp, smooth, bump };
export { paintMat, paint, shade, surf, Tube, staticTube, curvePts, sphere, shadowed, bell, c3, furRing };
