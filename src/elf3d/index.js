// window.Elf3D: puts the animated Naughty Elf anywhere on a page.
//   const a = Elf3D.actor({ clip: 'idle' }); someDiv.appendChild(a.el); a.play('laugh'); a.turn(1.2); a.stop();
// One 3D model and one WebGL context are shared; each actor is a plain canvas that gets a copy of its own pose.
import { ElfModel, makeRenderer, lerp, clamp } from './model.js';
import { CLIPS, REST, LENGTH, PROPS } from './clips.js';

let model = null, gl = null, broken = false, raf = 0, last = 0, slow = 0, frames = 0, quality = 2;
const actors = new Set();
const KEYS = Object.keys(REST);

function boot() {
  if (model || broken) return !broken;
  try {
    model = new ElfModel(); gl = makeRenderer();
    gl.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); broken = true; actors.forEach(a => a.lost()); });
  } catch (e) { broken = true; }
  return !broken;
}
function poseOf(clip, t) {
  const o = CLIPS[clip](t), p = Object.assign({}, REST, o);
  if (o.FR) [p.fz, p.fy, p.fp] = o.FR; if (o.FRx != null) p.fx = o.FRx; if (o.FRt != null) p.ft = o.FRt;
  return p;
}

class Actor {
  constructor(o) {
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
  ball(text, color) { this.ballText = [text, color]; return this; }
  stop() { this.dead = true; actors.delete(this); this.el.remove(); }
  lost() { this.dead = true; actors.delete(this); if (this.onlost) this.onlost(); }
  frame(dt) {
    dt *= this.speed; this.t += dt; const L = LENGTH[this.clip];
    if (L && this.t >= L && this.then) { const n = this.then; this.then = null; if (typeof n === 'function') n(this); else this.play(n); }
    let p = poseOf(this.clip, this.t);
    if (this.from) { this.fade = Math.min(1, this.fade + dt / this.fadeSecs); const k = this.fade * this.fade * (3 - 2 * this.fade), q = {}; for (const n of KEYS) q[n] = lerp(this.from[n], p[n], k); p = q; if (this.fade >= 1) this.from = null; }
    this.pose = Object.assign({}, p); this.turnNow += (this.turnTo - this.turnNow) * Math.min(1, dt * 11);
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
  const [p, d] = a.frame(dt), cam = model.camera, v = a.view;
  if (a.ballText) model.setBall(...a.ballText);
  model.apply(p, a.st, d); model.hold(Object.assign({}, a.props, a.extra, a.clip === 'grab' && a.t < 0.6 ? { R: null } : null), a.t);
  const dist = v.h / 2 / Math.tan((cam.fov * Math.PI) / 360); cam.aspect = W / H;
  cam.position.set(v.x || 0, v.y + Math.sin(v.tilt) * dist, Math.cos(v.tilt) * dist); cam.lookAt(v.x || 0, v.y, 0); cam.updateProjectionMatrix();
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
  clips: Object.keys(CLIPS), LENGTH,
  actor(o = {}) { if (!boot()) return null; const a = new Actor(o); actors.add(a); if (!raf) raf = requestAnimationFrame(loop); return a; },
  // for tests and for recording: draw one exact moment
  still(a, t) { a.t = 0; a.st = {}; a.from = null; a.fade = 1; const n = Math.max(1, Math.round(t * 60)); for (let i = 0; i < n; i++) { const [p, d] = a.frame(1 / 60); if (i < n - 1) model.apply(p, a.st, d); } a.t -= 1e-9; const [p] = [0]; draw(a, 0.00001); return p; },
  get quality() { return quality; }, set quality(q) { quality = q; },
  _pause() { cancelAnimationFrame(raf); raf = 1; },
};
window.Elf3D = Elf3D;
if (window.onElf3D) window.onElf3D(Elf3D);
document.dispatchEvent(new Event('elf3d'));
