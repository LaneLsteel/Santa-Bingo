// window.Elf3D: puts the animated Naughty Elf anywhere on a page.
//   const a = Elf3D.actor({ clip: 'idle' }); someDiv.appendChild(a.el); a.play('laugh'); a.turn(1.2); a.stop();
// One 3D model and one WebGL context are shared; each actor is a plain canvas that gets a copy of its own pose.
import { ElfModel, makeRenderer, lerp, clamp } from './model.js';
import { CLIPS, REST, LENGTH, PROPS } from './clips.js';
import { THINGS } from './things.js';
import { BackSide, Mesh, MeshBasicMaterial, PMREMGenerator, Raycaster, Scene, SphereGeometry, BoxGeometry, Color, Vector2, Vector3 } from 'three';

const models = {}, ray = new Raycaster(), P2 = new Vector2(), P3 = new Vector3();
let gl = null, broken = false, raf = 0, last = 0, slow = 0, frames = 0, quality = 2;
const actors = new Set();
const KEYS = Object.keys(REST);

function boot() {
  if (gl || broken) return !broken;
  try {
    gl = makeRenderer(); modelOf('elf');
    gl.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); broken = true; actors.forEach(a => a.lost()); });
  } catch (e) { broken = true; }
  return !broken;
}
// a soft studio around him (big window lights), so eyes, buttons and skin have something to catch
let studio = null;
function surroundings() {
  if (studio) return studio; const s = new Scene(), M = (c, k = 1) => { const m = new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: BackSide }); return m; };
  s.add(new Mesh(new SphereGeometry(20, 24, 16), M('#c9b8a6', 0.55))); const panel = (x, y, z, w, h, c, k) => { const m = new Mesh(new BoxGeometry(w, h, 0.2), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(-7, 8, 8, 9, 7, '#fff2dc', 5); panel(9, 4, 5, 4, 9, '#cfe6ff', 2.2); panel(0, 12, -3, 14, 6, '#ffffff', 2.2); panel(0, -10, 0, 22, 22, '#8a5f4a', 0.5);
  const g = new PMREMGenerator(gl); studio = g.fromScene(s, 0.03).texture; g.dispose(); return studio;
}
function modelOf(who) { let m = models[who]; if (!m) { m = models[who] = new ElfModel(who); m.scene.environment = surroundings(); m.scene.environmentIntensity = 0.55; } m.things = THINGS; return m; }
function poseOf(clip, t, a) {
  const o = CLIPS[clip](t, a), p = Object.assign({}, REST, o);
  if (o.FR) [p.fz, p.fy, p.fp] = o.FR; if (o.FRx != null) p.fx = o.FRx; if (o.FRt != null) p.ft = o.FRt;
  return p;
}

// how quickly each part catches up (higher = snappier)
const SPRING = { hp: 17, hr: 13, ht: 16, br: 19, bt: 19, bp: 22, Lx: 24, Ly: 24, Lz: 24, Rx: 24, Ry: 24, Rz: 24, Lrx: 15, Lry: 15, Lrz: 15, Rrx: 15, Rry: 15, Rrz: 15, ear: 12, by: 22, ba: 22, ms: 24, mw: 24 };
class Actor {
  constructor(o) {
    this.who = o.who || 'elf'; this.dir = null; this.target = null; this.vx = 0;
    this.el = document.createElement('canvas'); this.el.className = 'elf3d'; this.el.setAttribute('aria-hidden', 'true');
    this.ctx = this.el.getContext('2d'); this.st = {}; this.t = 0; this.fade = 1; this.from = null; this.pose = null; this.seen = false; this.idleFor = 0;
    this.view = { h: 3.4, y: 1.5, tilt: 0.12, w: 1, ...(o.view || {}) }; // how much of the world fits in the canvas
    this.speed = o.speed || 1; this.turnTo = this.turnNow = o.turn || 0; this.scaleTo = 1; this.dead = false; this.onlost = o.onlost;
    this.props = null; this.extra = o.props || null; this.play(o.clip || 'idle', { cut: true });
  }
  // switch moves (blends smoothly). then: what to do when a one-time move ends
  play(clip, { cut = false, then = null, fade = 0.2, props } = {}) {
    if (!CLIPS[clip]) return this;
    this.clip = clip; this.t = 0; this.then = then; this.from = cut || !this.pose ? null : this.pose; this.fade = this.from ? 0 : 1; this.fadeSecs = fade;
    this.props = props !== undefined ? props : PROPS[clip] || null; return this;
  }
  turn(a, cut) { this.turnTo = a; if (cut) this.turnNow = a; return this; }
  hold(p) { this.extra = p; return this; }
  // point at something: dx right, dy up (null = stop pointing)
  point(dx, dy) { this.dir = dx == null ? null : { x: dx, y: dy }; return this; }
  // keep the tip of the pencil on this spot of the page (client pixels; null = stop)
  touch(x, y) { this.target = x == null ? null : [x, y]; return this; }
  ball(text, color) { this.ballText = [text, color]; return this; }
  stop() { this.dead = true; actors.delete(this); this.el.remove(); }
  lost() { this.dead = true; actors.delete(this); if (this.onlost) this.onlost(); }
  frame(dt) {
    dt *= this.speed; this.t += dt; const L = LENGTH[this.clip];
    if (L && this.t >= L && this.then) { const n = this.then; this.then = null; if (typeof n === 'function') n(this); else this.play(n); }
    let p = poseOf(this.clip, this.t, this);
    if (this.dir) { // pointing at something on the screen
      const { x, y } = this.dir, k = x > 0 ? 'L' : 'R', n = Math.hypot(x, y) || 1, dx = x / n, dy = y / n; p[k + 'x'] = dx * 0.72 + (x > 0 ? 0.12 : -0.12); p[k + 'y'] = 0.5 + dy * 0.62; p[k + 'z'] = 0.42; p[k + 'c'] = 1; p[k + 'pt'] = 1; p[k + 'e'] = 0; p[k + 'rx'] = p[k + 'ry'] = p[k + 'rz'] = 0; p.ht += dx * 0.28; p.hp -= dy * 0.16; p.ex = dx * 0.55 * (Math.sin(this.t * 1.7) > -0.2 ? 1 : 0); p.ey = dy * 0.4; p.br -= dx * 0.07; }
    if (this.from) { this.fade = Math.min(1, this.fade + dt / this.fadeSecs); const k = this.fade * this.fade * (3 - 2 * this.fade), q = {}; for (const n of KEYS) q[n] = lerp(this.from[n], p[n], k); p = q; if (this.fade >= 1) this.from = null; }
    this.pose = Object.assign({}, p); this.turnNow += (this.turnTo - this.turnNow) * Math.min(1, dt * 11);
    if (!this.sp || dt > 0.2) this.sp = {}; const sp = this.sp, tight = this.clip === 'stamp' || this.clip === 'grab' || this.clip === 'sugar';
    for (const n in SPRING) { const k = SPRING[n] * (tight ? 1.9 : 1), q = sp[n] || (sp[n] = [p[n], 0]), steps = Math.max(1, Math.ceil(dt / 0.012)), h = dt / steps; for (let i = 0; i < steps; i++) { q[1] += ((p[n] - q[0]) * k * k - q[1] * 2 * 0.62 * k) * h; q[0] += q[1] * h; } p[n] = q[0]; }
    // little eye darts, the way real eyes never quite hold still
    const n2 = Math.floor(this.t * 1.3); p.ex += 0.09 * Math.sin(n2 * 12.9); p.ey += 0.05 * Math.sin(n2 * 7.7);
    const w = Object.assign({}, p, { ry: p.ry + this.turnNow }); return [w, dt];
  }
}

function draw(a, dt) {
  const r = a.el.getBoundingClientRect ? { w: a.el.clientWidth, h: a.el.clientHeight } : { w: 0, h: 0 };
  if (!r.w || !r.h) { a.frame(dt); return; }
  // sharp, but never more pixels than he needs (and never stretched)
  const dpr = Math.min(quality >= 2 ? 2 : 1.25, window.devicePixelRatio || 1, (quality >= 2 ? 760 : 480) / Math.max(r.w, r.h)), W = Math.max(1, Math.round(r.w * dpr)), H = Math.max(1, Math.round(r.h * dpr));
  a.W = W; a.H = H;
  if (a.el.width !== W || a.el.height !== H) { a.el.width = W; a.el.height = H; }
  const model = modelOf(a.who), [p, d] = a.frame(dt), cam = model.camera, v = a.view;
  if (a.ballText) model.setBall(...a.ballText);
  const dist0 = v.h / 2 / Math.tan((cam.fov * Math.PI) / 360); cam.aspect = W / H; cam.position.set(v.x || 0, v.y + Math.sin(v.tilt) * dist0, Math.cos(v.tilt) * dist0); cam.lookAt(v.x || 0, v.y, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  let T = null;
  if (a.target) { // where on the page -> where in his world, then lean, shuffle and look that way
    const b = a.el.getBoundingClientRect(); P2.set(((a.target[0] - b.left) / b.width) * 2 - 1, 1 - ((a.target[1] - b.top) / b.height) * 2); ray.setFromCamera(P2, cam); T = P3; ray.ray.at((0.55 - ray.ray.origin.z) / ray.ray.direction.z, T);
    a.lean = lerp(a.lean == null ? T.x : a.lean, T.x, Math.min(1, d * 6)); const far = clamp(-a.lean - 0.7, 0, 2.4), hi = T.y - 1.25; p.x -= far * 0.3; p.br += far * 0.1; p.bt += far * 0.12; p.ht -= 0.25 + far * 0.1; p.ex = -0.7; p.ey = clamp(hi * 0.6, -0.8, 0.8); p.hp -= hi * 0.12; p.hy += clamp(hi * 0.12, -0.16, 0.05); if (hi > 0.75) { p.lp += 0.5; p.fp += 0.5; p.ly += 0.06; p.fy += 0.06; p.hy += 0.05; }
  }
  model.apply(p, a.st, d); if (T) model.touch(p, T); model.hold(Object.assign({}, a.props, a.extra, a.clip === 'grab' && a.t < 0.6 ? { R: null } : null), a.t);
  // the shared drawing surface is only as big as the biggest elf on screen: a big one costs every frame, even when he's small
  let mw = 0, mh = 0; for (const q of actors) if (q === a || q.el.isConnected) { mw = Math.max(mw, q.W || 0); mh = Math.max(mh, q.H || 0); }
  const g = gl.domElement; if (g.width !== mw || g.height !== mh) gl.setSize(mw, mh, false);
  gl.shadowMap.enabled = quality >= 1; model.key.castShadow = quality >= 1;
  gl.setViewport(0, 0, W, H); gl.setScissor(0, 0, W, H); gl.setScissorTest(true); gl.clear(); gl.render(model.scene, cam);
  a.ctx.clearRect(0, 0, W, H); a.ctx.drawImage(g, 0, g.height - H, W, H, 0, 0, W, H);
}

function loop(now) {
  raf = 0; if (!actors.size) { last = 0; return; }
  raf = requestAnimationFrame(loop);
  const gap = last ? (now - last) / 1000 : 0.016; last = now; if (document.hidden) return;
  // slower phone? drop the extras before the smoothness
  if (gap < 0.5) { frames++; slow += gap > 0.036 ? 1 : 0; if (frames >= 45) { if (slow > 24 && quality > 0) quality--; frames = slow = 0; } }
  for (const a of [...actors]) {
    if (a.el.isConnected) a.seen = true; else if (a.seen) { a.stop(); continue; } else { a.idleFor += gap; if (a.idleFor > 5) a.stop(); continue; }
    try { draw(a, clamp(gap, 0, 0.1)); } catch (e) { broken = true; [...actors].forEach(x => x.lost()); return; }
  }
}

const Elf3D = {
  get ok() { return boot(); },
  clips: Object.keys(CLIPS), LENGTH, things: Object.keys(THINGS), _kit: { modelOf, THINGS, gl: () => gl },
  actor(o = {}) { if (!boot()) return null; const a = new Actor(o); actors.add(a); if (!raf) raf = requestAnimationFrame(loop); return a; },
  // for tests and for recording: draw one exact moment
  still(a, t) { a.t = 0; a.st = {}; a.from = null; a.fade = 1; const n = Math.max(1, Math.round(t * 60)); for (let i = 0; i < n; i++) { const [p, d] = a.frame(1 / 60); if (i < n - 1) modelOf(a.who).apply(p, a.st, d); } a.t -= 1e-9; const [p] = [0]; draw(a, 0.00001); return p; },
  get quality() { return quality; }, set quality(q) { quality = q; },
  _pause() { cancelAnimationFrame(raf); raf = 1; },
};
window.Elf3D = Elf3D;
if (window.onElf3D) window.onElf3D(Elf3D);
document.dispatchEvent(new Event('elf3d'));
