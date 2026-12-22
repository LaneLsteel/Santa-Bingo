// Renders the game's icon sheet (public/icons.webp) from the 3D objects and characters.
// Run: node src/elf3d/icons.js   (needs Playwright with Chromium; see README)
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/npm-tools/node_modules/playwright'); }
// emoji in the game's text -> picture. Heads are the characters making a face.
const ICONS = [
  ['🎁', 'gift'], ['⭐', 'star'], ['📋', 'clipboard'], ['🏆', 'trophy'], ['🎄', 'tree'], ['🍭', 'lollipop'], ['⚙', 'gear'], ['🔥', 'flame'], ['🤡', 'clown'], ['📚', 'books'],
  ['👑', 'crown'], ['📣', 'megaphone'], ['📸', 'camera'], ['🎵', 'note'], ['✏', 'pencil'], ['🧊', 'ice'], ['🔒', 'lock'], ['📱', 'phone'], ['👀', 'eyes'], ['🎲', 'die'],
  ['🔊', 'speaker'], ['🎮', 'gamepad'], ['🍬', 'candy'], ['🎉', 'popper'], ['💥', 'boom'], ['👆', 'point'], ['👇', 'point:down'], ['✅', 'check'], ['🎱', 'ball'], ['🏓', 'paddle'],
  ['⭕', 'ring'], ['🔔', 'bigbell'], ['📦', 'box'], ['🎨', 'palette'], ['🔍', 'glass'], ['⏳', 'hourglass'], ['📊', 'chart'],
  ['🎅', '@santa:wave:0.3'], ['🧝', '@elf:idle:0.5'], ['😈', '@elf:sugar:0.3'], ['😏', '@elf:shh:1.3'], ['🤦', '@elf:sad:0.5'], ['😂', '@elf:laugh:0.7'], ['🤔', '@elf:think:0.4'], ['💤', '@elf:crash:3'],
];
(async () => {
  const S = 160, N = 8, b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.setContent('<body></body>'); await p.addScriptTag({ content: fs.readFileSync(path.join(ROOT, 'public/elf3d.js'), 'utf8') });
  const url = await p.evaluate(async ([icons, S, N]) => {
    if (!Elf3D.ok) throw new Error('no 3D'); Elf3D._pause();
    const { modelOf, THINGS, gl } = Elf3D._kit, r = gl(), m = modelOf('elf'), R = 2, out = document.createElement('canvas'); out.width = S * N; out.height = S * Math.ceil(icons.length / N); const x = out.getContext('2d'); x.imageSmoothingQuality = 'high';
    icons.forEach(([, k], i) => {
      const X = (i % N) * S, Y = Math.floor(i / N) * S;
      if (k[0] === '@') { // a character's head
        const [who, clip, t] = k.slice(1).split(':'), d = document.createElement('div'); d.style.cssText = `position:fixed;left:0;top:0;width:${S * R}px;height:${S * R}px`; document.body.appendChild(d);
        const a = Elf3D.actor({ who, clip, props: {}, view: { h: who === 'santa' ? 1.95 : 1.85, y: who === 'santa' ? 1.86 : 1.92, tilt: 0.06 } }); a.props = null; Elf3D._pause(); a.el.style.cssText = 'width:100%;height:100%'; d.appendChild(a.el); a.st = {};
        const P = Object.assign; if (clip === 'sugar' || clip === 'crash') a.view.y = clip === 'crash' ? 1.35 : 2.2; Elf3D.still(a, +t); x.drawImage(a.el, X, Y, S, S); a.stop(); d.remove(); return;
      }
      const [n, mod] = k.split(':'), g = THINGS[n](), cam = m.camera.clone(), vis = m.scene.children.map(c => [c, c.visible]);
      m.scene.children.forEach(c => { if (!c.isLight) c.visible = false; }); m.key.castShadow = false; g.rotation.set(0.16, mod ? 0 : -0.32, mod === 'down' ? Math.PI : 0); g.position.y = 1.1; m.scene.add(g);
      // fit it to the frame, whatever its shape
      g.updateMatrixWorld(true); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; g.traverse(o => { if (!o.isMesh) return; const q = o.geometry.attributes.position, v = o.position.clone(); for (let j = 0; j < q.count; j += 2) { v.fromBufferAttribute(q, j).applyMatrix4(o.matrixWorld); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, h = Math.max(x1 - x0, y1 - y0) * 1.1, D = h / 2 / Math.tan((cam.fov * Math.PI) / 360); cam.aspect = 1; cam.position.set(cx, cy + 0.02, D); cam.lookAt(cx, cy, 0); cam.updateProjectionMatrix();
      r.setSize(S * R, S * R, false); r.setScissorTest(false); r.setViewport(0, 0, S * R, S * R); r.clear(); r.render(m.scene, cam); x.drawImage(r.domElement, X, Y, S, S);
      m.scene.remove(g); vis.forEach(([c, v]) => { c.visible = v; });
    });
    return out.toDataURL('image/webp', 0.86);
  }, [ICONS, S, N]);
  fs.writeFileSync(path.join(ROOT, 'public/icons.webp'), Buffer.from(url.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(ROOT, 'public/icons.json'), JSON.stringify({ n: N, rows: Math.ceil(ICONS.length / N), map: Object.fromEntries(ICONS.map(([e], i) => [e, i])) }));
  console.log(ICONS.length, 'icons', Math.round(fs.statSync(path.join(ROOT, 'public/icons.webp')).size / 1024) + ' KB'); await b.close();
})();
