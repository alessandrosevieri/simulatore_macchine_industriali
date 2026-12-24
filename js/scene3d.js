// Officina, luci, camera e punti di misura.
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { M, canvasTex } from './materials.js';
import { V, mesh, box, cyl, cylX, cylZ, label, std } from './kit3d.js';
import { buildDrill } from './drill3d.js';
import { buildLathe } from './lathe3d.js';
import { buildMill } from './mill3d.js';
import { buildGrinder } from './grinder3d.js';
import { buildPneu } from './pneu3d.js';
import { buildHydr } from './hydr3d.js';

const BUILD = { drill: buildDrill, lathe: buildLathe, mill: buildMill, grinder: buildGrinder, pneu: buildPneu, hydr: buildHydr };
function workshop() {
  const w = new THREE.Group(), ob = w.userData.ob = [], floor = canvasTex(1024, 1024, (g, W, H) => { g.fillStyle = '#73797a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 12000; i++) { const v = 90 + Math.random() * 70; g.fillStyle = `rgba(${v},${v},${v},.10)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); } for (let i = 0; i < 9; i++) { const x = Math.random() * W, y = Math.random() * H, r = 12 + Math.random() * 30, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(35,32,28,.28)'); q.addColorStop(1, 'rgba(35,32,28,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.strokeStyle = 'rgba(40,42,43,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, W, H); });
  floor.repeat.set(4, 4); mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), std({ map: floor, roughness: .5, metalness: .05 }), null, V(0, 0, 0), w).castShadow = false; const yl = std({ color: 0xe0ac18, roughness: .6 }); for (const [x, z, a, b] of [[0, 11, 34, .5], [0, -11.5, 34, .5], [-17, 0, .5, 22.5], [17, 0, .5, 22.5]]) mesh(new THREE.BoxGeometry(a, .02, b), yl, null, V(x, .012, z), w).castShadow = false;
  const wall = std({ map: canvasTex(512, 256, (g, W, H) => { g.fillStyle = '#c9cdc8'; g.fillRect(0, 0, W, H); g.fillStyle = '#7f9a90'; g.fillRect(0, H * .66, W, H); g.fillStyle = '#4c5f58'; g.fillRect(0, H * .955, W, H); }), roughness: .9 }); for (const [x, z, r] of [[0, -34, 0], [-60, 0, Math.PI / 2], [60, 0, -Math.PI / 2], [0, 60, Math.PI]]) { const m = mesh(new THREE.PlaneGeometry(130, 44), wall, null, V(x, 22, z), w); m.rotation.y = r; m.castShadow = false; }
  const gl = new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (g, W, H) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#dcebf4'); q.addColorStop(1, '#f6f5ea'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = '#59615f'; for (let i = 0; i <= 6; i++) g.fillRect(i * W / 6 - 2, 0, 4, H); for (const y of [0, H / 2, H]) g.fillRect(0, y - 2, W, 4); }) }); for (const x of [-34, 0, 34]) mesh(new THREE.PlaneGeometry(24, 10), gl, null, V(x, 33, -33.9), w).castShadow = false;
  // banco con morsa, armadio, parete attrezzi, cartelli
  const wood = std({ color: 0x9a7448, roughness: .7 }), blue = std({ color: 0x35608a, metalness: .2, roughness: .5 }), bn = new THREE.Group(); bn.position.set(-26, 0, -28); w.add(bn); mesh(box(24, .6, 7, .08), wood, null, V(0, 8.6, 0), bn); for (const x of [-10, 0, 10]) mesh(box(3.4, 8.2, 6, .1), blue, null, V(x, 4.1, 0), bn); mesh(box(1.6, 1.6, 3, .2), blue, null, V(6, 9.8, 1.4), bn); mesh(box(1.4, .6, .6, .1), M.steel, null, V(6, 10.5, 3.1), bn); mesh(box(18, 9, .3, .05), std({ color: 0x59646a, roughness: .8 }), null, V(0, 16, -3.3), bn); for (let i = 0; i < 9; i++) { const k = mesh(box(.5, 4.4 - i * .32, .16, .06), M.steel, null, V(-7.6 + i * 1.2, 16, -3), bn); mesh(new THREE.TorusGeometry(.42, .15, 8, 20), M.steel, null, V(-7.6 + i * 1.2, 18.2 - i * .16, -3), bn); } for (let i = 0; i < 4; i++) { mesh(cyl(.22, 2.2, 14), i % 2 ? M.red : M.yellow, null, V(4 + i * 1.2, 17.2, -3), bn); mesh(cyl(.08, 2.2, 10), M.steel, null, V(4 + i * 1.2, 15, -3), bn); }
  const ca = new THREE.Group(); ca.position.set(27, 0, -29); w.add(ca); for (const x of [-5.2, 5.2]) { mesh(box(10, 19, 5.5, .1), blue, null, V(x, 9.6, 0), ca); mesh(box(.3, 3, .3, .05), M.steel, null, V(x - 4, 10, 2.9), ca); mesh(box(.05, 18.4, .05, .01), M.dark, null, V(x, 9.6, 2.77), ca); }
  const sg = (t, x, bg, fg) => label(t, 5.6, 3.4, V(x, 21.5, -33.8), w, { bg, fg, edge: false }); sg(['OBBLIGO', 'DI OCCHIALI'], -5, '#1f63ad', '#fff'); sg(['VIETATI I GUANTI', 'CON ORGANI', 'IN ROTAZIONE'], 2.2, '#fff', '#b3211a'); sg(['ESTINTORE'], 9.4, '#b3211a', '#fff');
  mesh(cyl(.9, 5, 28), M.red, null, V(9.4, 5.5, -33), w); mesh(cyl(.35, .9, 16), M.dark, null, V(9.4, 8.4, -33), w);
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffffff }); for (const x of [-20, 0, 20]) for (const z of [-20, 2, 24]) mesh(new THREE.BoxGeometry(2, .3, 14), lamp, null, V(x, 40, z), w).castShadow = false; mesh(new THREE.PlaneGeometry(140, 140).rotateX(Math.PI / 2), std({ color: 0x5c6264, roughness: 1 }), null, V(0, 43, 0), w).castShadow = false; for (let i = -2; i < 3; i++) mesh(box(130, 1.6, .8, .1), blue, null, V(0, 41.5, i * 18), w).castShadow = false; return w;
}
export class Scene3D {
  constructor(canvas) {
    this.canvas = canvas; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; this.ratio = Math.min(devicePixelRatio || 1, 1.75);
    const s = this.scene = new THREE.Scene(); s.background = new THREE.Color(0x5c6264); const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .03).texture; s.environmentIntensity = .6; this.cam = new THREE.PerspectiveCamera(36, 1, .3, 240);
    const c = this.ctl = new OrbitControls(this.cam, canvas); c.enableDamping = true; c.dampingFactor = .08; c.maxPolarAngle = Math.PI * .52; c.minDistance = 3; c.maxDistance = 46; c.addEventListener('start', () => this.fly = null);
    const sun = this.sun = new THREE.DirectionalLight(0xfff5e8, 2.1); sun.position.set(-10, 34, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 20, bottom: -14, near: 4, far: 70 }); s.add(sun); const f = new THREE.DirectionalLight(0xcfe2ff, .5); f.position.set(18, 14, 10); s.add(f);
    this.shop = workshop(); s.add(this.shop); this.ray = new THREE.Raycaster(); this.resize();
  }
  setMachine(id, fault) { this.u?.dispose(); this.hover(null); this.u = BUILD[id](fault); this.scene.add(this.u.group); }
  view(v, now) { const q = this.u.views[v], k = Math.max(1, 1.45 / this.cam.aspect), p = q.p.clone().sub(q.a).multiplyScalar(k).add(q.a); this.v = v; if (now) { this.cam.position.copy(p); this.ctl.target.copy(q.a); this.ctl.update(); this.fly = null; } else this.fly = { t: 0, p0: this.cam.position.clone(), a0: this.ctl.target.clone(), p1: p, a1: q.a.clone() }; }
  wide() { const d = this.cam.position.clone().sub(this.ctl.target), n = this.u.off.size > 1 ? 24 : 0; if (n && d.length() < n) this.fly = { t: 0, p0: this.cam.position.clone(), a0: this.ctl.target.clone(), p1: this.ctl.target.clone().addScaledVector(d.normalize(), n), a1: this.ctl.target.clone() }; }
  hover(id) { if (this.hid === id) return; this.hot?.forEach(([m, a]) => m.material = a); this.hot = null; this.hid = id; if (!id) return; this.hot = []; this.u.group.traverseVisible(m => { if (m.isMesh && m.userData.info === id && m.material.emissive) { const c = m.material.clone(); c.emissive.set(0xf2a541); c.emissiveIntensity = .3; this.hot.push([m, m.material]); m.material = c; } }); }
  pick(x, y) { const b = this.canvas.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), this.cam); for (const h of this.ray.intersectObject(this.u.group, true)) { let vis = true; for (let p = h.object; p; p = p.parent) if (!p.visible) vis = false; if (vis && !(h.object.material.transparent && h.object.material.opacity < .3 && this.u.st.glass) && h.object.userData.info) return h.object.userData.info; } return null; }
  project(o) { const v = o.getWorldPosition(V()).project(this.cam); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, ok: v.z < 1 }; }
  resize() { const p = this.canvas.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setPixelRatio(this.ratio); this.r.setSize(w, h, false); this.cam.aspect = w / h; w > 820 ? this.cam.setViewOffset(w, h, -90, 40, w, h) : this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); }
  update(sim, dt) {
    const p = this.canvas.parentElement; if (p.clientWidth !== this.w || p.clientHeight !== this.h) this.resize(); if (this.fly) { const f = this.fly; f.t = Math.min(1, f.t + dt / 1.2); const k = f.t * f.t * (3 - 2 * f.t); this.cam.position.lerpVectors(f.p0, f.p1, k); this.ctl.target.lerpVectors(f.a0, f.a1, k); if (f.t === 1) this.fly = null; }
    this.u.update(sim, dt); this.ctl.update(); if (this.cam.position.y < .6) this.cam.position.y = .6; this.r.render(this.scene, this.cam);
  }
}
