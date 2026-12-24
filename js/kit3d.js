// Mattoni comuni a tutte le macchine: solidi, ingranaggi, cinghie, trucioli, smontaggio.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { M, canvasTex } from './materials.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), std = o => new THREE.MeshStandardMaterial(o);
export function mesh(geo, mat, info, pos, parent) { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; if (info) m.userData.info = info; if (pos) m.position.copy(pos); if (parent) parent.add(m); return m; }
export const box = (w, h, d, r = .06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const cyl = (r, h, n = 32, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);                  // asse Y: r sotto, r2 sopra
export const cylX = (r, h, n = 32, r2 = r) => cyl(r, h, n, r2).rotateZ(-Math.PI / 2);                   // asse X: r a sinistra, r2 a destra
export const cylZ = (r, h, n = 32, r2 = r) => cyl(r, h, n, r2).rotateX(Math.PI / 2);
export const ring = (R, r, h, n = 48) => { const s = new THREE.Shape(); s.absarc(0, 0, R, 0, TAU); s.holes.push(new THREE.Path().absarc(0, 0, r, 0, TAU)); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: n }).translate(0, 0, -h / 2); };   // asse Z
export function tube(pts, r, mat, info, parent, n = 12) { return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .5), pts.length * 12, r, n), mat, info, null, parent); }

/* ingranaggio con denti veri, asse X. rad = raggio primitivo; passo uguale per tutti, così ingranano */
export const TEETH = r => Math.round(r * 40);
export function gear(r, w, mat, info, parent, hole = .12, broken = -1) {
  const n = TEETH(r), a = 1 / 40 * .95, s = new THREE.Shape(), P = (R, t, f) => { const x = Math.cos(t) * R, y = Math.sin(t) * R; f ? s.moveTo(x, y) : s.lineTo(x, y); }, q = TAU / n;
  for (let i = 0; i < n; i++) { const t = i * q, top = i === broken || i === broken + 1 ? r - a * .7 : r + a; P(r - a * 1.2, t - q * .36, !i); P(r, t - q * .22); P(top, t - q * .11); P(top, t + q * .11); P(r, t + q * .22); P(r - a * 1.2, t + q * .36); }
  s.closePath(); s.holes.push(new THREE.Path().absarc(0, 0, hole, 0, TAU)); return mesh(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -w / 2).rotateY(Math.PI / 2).rotateX(Math.PI / 2), mat, info, null, parent);
}
/* angolo della ruota condotta perché i denti entrino nei vani. th = direzione (nel piano Y-Z) dal centro 1 al centro 2 */
export const meshAngle = (f1, n1, n2, th) => th + Math.PI + ((th - f1) * n1 - Math.PI) / n2;

/* cinghia trapezoidale fra due pulegge nel piano locale XY; slack = freccia del ramo lento */
const beltMat = () => { const t = canvasTex(64, 16, (g, w, h) => { g.fillStyle = '#26282a'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9d9cf'; g.fillRect(30, 0, 3, h); }); return std({ map: t, roughness: .85 }); };
export function belt(d, r1, r2, info, parent, th = .1, slack = 0) {
  const p = [], b = Math.asin((r1 - r2) / d), A = Math.PI / 2, arc = (cx, r, a0, a1) => { for (let i = 0; i <= 14; i++) { const t = a0 + (a1 - a0) * i / 14; p.push(V(cx + Math.cos(t) * r, Math.sin(t) * r)); } }, line = (a, c, s) => { for (let i = 1; i < 14; i++) { const k = i / 14; p.push(a.clone().lerp(c, k).add(V(0, s * Math.sin(k * Math.PI)))); } };
  const s1 = V(Math.cos(A - b) * r1, Math.sin(A - b) * r1), e1 = V(d + Math.cos(A - b) * r2, Math.sin(A - b) * r2); arc(0, r1, A - b, TAU - A + b); line(V(s1.x, -s1.y), V(e1.x, -e1.y), -slack * .4); arc(d, r2, -A + b, A - b); line(e1, s1, -slack);
  const c = new THREE.CatmullRomCurve3(p, true), L = c.getLength(), m = mesh(new THREE.TubeGeometry(c, 150, th, 5, true), beltMat(), info, null, parent); m.material.map.repeat.set(Math.round(L / 2.5), 1); m.userData.L = L; m.userData.run = x => m.material.map.offset.x = -x / (L / Math.round(L / 2.5)); return m;
}
export const bolt = (p, at, r = .08, axis = 'z') => mesh((axis === 'x' ? cylX : axis === 'y' ? cyl : cylZ)(r, r * 1.1, 6), M.steel, null, at, p);
export function label(t, w, h, at, p, o = {}) { const k = 200, m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: canvasTex(Math.round(w * k), Math.round(h * k), (g, W, H) => { g.fillStyle = o.bg || '#e9ebe6'; g.fillRect(0, 0, W, H); g.strokeStyle = o.fg || '#222'; g.lineWidth = W * .012; if (o.edge !== false) g.strokeRect(W * .02, W * .02, W * .96, H - W * .04); g.fillStyle = o.fg || '#222'; const l = [].concat(t), fs = Math.min(H / l.length * .62, W / Math.max(...l.map(x => x.length)) * 1.55); g.font = `600 ${fs}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; l.forEach((x, i) => g.fillText(x, W / 2, H * (i + .5) / l.length)); }), roughness: .6 }), o.info, at, p); m.castShadow = false; return m; }

/* macchina smontabile: parti che si allontanano, punti di misura, carter trasparenti */
export function machine(parts, opt) {
  const root = new THREE.Group(), off = new Set(), amt = {}, mv = [], pts = {}, shells = [], st = { glass: false }, gl = new THREE.MeshPhysicalMaterial({ color: 0xc9d6dc, transparent: true, opacity: .13, roughness: .1, depthWrite: false, side: 2 });
  const u = {
    group: root, parts: parts.map(([id, name, deps, note]) => ({ id, name, deps, note })), off, amt, pts, st, views: opt.views,
    part(id, x, y, z, parent = root) { const g = new THREE.Group(); parent.add(g); mv.push({ g, id, v: V(x, y, z) }); return g; },
    anchor(id, parent, p) { const o = new THREE.Object3D(); o.position.copy(p); parent.add(o); pts[id] = o; },
    shell(geo, mat, info, pos, p) { const m = mesh(geo, mat, info, pos, p); shells.push([m, mat]); return m; },
    setOff(id, v) { v ? off.add(id) : off.delete(id); }, glass(v) { st.glass = v; for (const [m, a] of shells) { m.material = v ? gl : a; m.castShadow = !v; } },
    update(sim, dt) { const k = 1 - Math.exp(-dt * 5); for (const p of u.parts) { const t = off.has(p.id) ? 1 : 0, a = amt[p.id] ?? 0; amt[p.id] = Math.abs(t - a) < .002 ? t : a + (t - a) * k; } for (const m of mv) m.g.position.copy(m.v).multiplyScalar(amt[m.id] ?? 0); u.tick?.(sim, dt); u.box?.(sim); },
    dispose() { root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); root.removeFromParent(); }
  }; return u;
}

/* quadro elettrico della macchina: interruttore generale lucchettabile, lucchetto e cartello */
export function mainSwitch(u, at, rot = 0) {
  const g = new THREE.Group(); g.position.copy(at); g.rotation.y = rot; u.group.add(g); mesh(box(1.9, 2.5, .8, .06), M.body2, 'cabinet', V(0, 0, 0), g); label('INTERRUTTORE GENERALE', 1.5, .2, V(0, .98, .41), g, { edge: false }); mesh(cylZ(.52, .06, 40), M.yellow, 'mainsw', V(0, .3, .43), g);
  const h = new THREE.Group(); h.position.set(0, .3, .5); g.add(h); mesh(cylZ(.34, .16, 32), M.red, 'mainsw', null, h); mesh(box(.2, .78, .24, .05), M.red, 'mainsw', V(0, 0, .12), h); mesh(box(.05, .3, .02, .01), M.mark, 'mainsw', V(0, .2, .25), h); label('I', .16, .2, V(0, .87 - .0, .41), g, { edge: false }); label('0', .16, .2, V(.66, .3, .41), g, { edge: false });
  const l = new THREE.Group(); l.position.set(.34, .02, .62); g.add(l); mesh(box(.32, .3, .14, .04), M.red, 'padlock', V(0, -.18, 0), l); const sh = mesh(new THREE.TorusGeometry(.11, .03, 8, 20, Math.PI), M.steel, 'padlock', V(0, -.04, 0), l); sh.scale.y = 1.4;
  const tg = new THREE.Group(); tg.position.set(-.1, -.66, .5); g.add(tg); label(['NON AVVIARE', 'manutenzione', 'in corso'], .95, .72, V(0, 0, .04), tg, { bg: '#fff4f0', fg: '#b3211a', info: 'tag' }); mesh(cyl(.01, .4, 6), M.steel, null, V(.25, .5, .0), tg).rotation.z = -.5;
  u.box = m => { h.rotation.z += ((m.power ? 0 : -Math.PI / 2) - h.rotation.z) * .2; l.visible = !!m.lock; tg.visible = !!m.tag; }; return g;
}
/* pulsantiera: verde, rosso e fungo di emergenza */
export function panel(u, at, p, rot = 0) { const g = new THREE.Group(); g.position.copy(at); g.rotation.y = rot; p.add(g); mesh(box(1.5, .75, .22, .05), M.body2, 'panel', null, g); const b = (x, m, r) => mesh(cylZ(r, .12, 26), m, 'panel', V(x, 0, .15), g); mesh(cylZ(.24, .03, 30), M.yellow, 'estop', V(.47, 0, .12), g); return [b(-.5, M.green, .13), b(-.15, M.red, .13), mesh(new THREE.SphereGeometry(.2, 26, 14, 0, TAU, 0, 1.4).rotateX(Math.PI / 2), M.red, 'estop', V(.47, 0, .15), g)]; }

/* trucioli: piccoli riccioli che saltano via e cadono */
export function chips(parent, floor, n = 60) {
  const c = []; for (let i = 0; i <= 14; i++) c.push(V(Math.cos(i * .9) * .05, i * .012, Math.sin(i * .9) * .05)); const im = new THREE.InstancedMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 22, .009, 4), std({ color: 0xffffff, metalness: .8, roughness: .35, side: 2 }), n); im.frustumCulled = false; im.castShadow = true; parent.add(im); const P = [...Array(n)].map(() => ({ p: V(0, -50, 0), v: V(), r: V(), on: false })), o = new THREE.Object3D(), col = new THREE.Color(); let k = 0, acc = 0; for (let i = 0; i < n; i++) im.setColorAt(i, col.setHex(0xc7ccd0));
  return { tick(rate, at, hot, dt) { acc += rate * dt; while (acc > 1) { acc--; const q = P[k = (k + 1) % n]; q.on = true; q.p.copy(at); q.v.set((Math.random() - .5) * 3, 1.5 + Math.random() * 2, 1.5 + Math.random() * 2.5); q.r.set(Math.random() * 6, Math.random() * 6, 0); im.setColorAt(k, col.setHex(hot ? 0x4a5f92 : Math.random() < .3 ? 0xcbb98a : 0xc7ccd0)); im.instanceColor.needsUpdate = true; }
    P.forEach((q, i) => { if (q.on) { q.v.y -= 16 * dt; q.p.addScaledVector(q.v, dt); const f = floor(q.p.x, q.p.z); if (q.p.y < f) { q.p.y = f; q.on = false; } q.r.x += dt * 9; } o.position.copy(q.p); o.rotation.set(q.r.x, q.r.y, 0); o.scale.setScalar(1.3); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; }, clear() { P.forEach(q => { q.on = false; q.p.y = -50; }); } };
}

/* volantino con manopola, asse Z */
export function handwheel(p, r, info) { const q = new THREE.Group(); p.add(q); mesh(new THREE.TorusGeometry(r, .07, 12, 40), M.machined, info, null, q); mesh(cylZ(.15, .24, 22), M.steel, info, null, q); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, b = mesh(cyl(.045, r, 10), M.steel, info, V(Math.sin(a) * r / 2, Math.cos(a) * r / 2, 0), q); b.rotation.z = -a; } mesh(cylZ(.075, .42, 14), M.plastic, info, V(0, r, .24), q); return q; }
/* scintille: tratti luminosi che partono dal contatto e si spengono */
export function sparks(parent, n = 90) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .012, .012), new THREE.MeshBasicMaterial({ color: 0xffc36a, toneMapped: false }), n); im.frustumCulled = false; parent.add(im); const P = [...Array(n)].map(() => ({ p: V(0, -50, 0), v: V(), l: 0 })), o = new THREE.Object3D(); let k = 0, acc = 0; const X = V(1, 0, 0);
  return { tick(rate, at, dir, dt) { acc += rate * dt; while (acc > 1) { acc--; const q = P[k = (k + 1) % n]; q.l = .25 + Math.random() * .4; q.p.copy(at).add(V(0, 0, (Math.random() - .5) * .3)); q.v.set(dir * (8 + Math.random() * 7), Math.random() * 1.6 - .3, (Math.random() - .5) * 2.4); } P.forEach((q, i) => { q.l -= dt; if (q.l > 0) { q.v.y -= 12 * dt; q.p.addScaledVector(q.v, dt); } o.position.copy(q.l > 0 ? q.p : V(0, -50, 0)); if (q.l > 0) o.quaternion.setFromUnitVectors(X, q.v.clone().normalize()); o.scale.set(q.l > 0 ? .12 + q.l * .5 : .001, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; } };
}
/* sfere d'olio che corrono in un tubo */
export function flow(parent, pts, n, r = .06) { const c = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .3), im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n), o = new THREE.Object3D(), L = c.getLength(); im.frustumCulled = false; parent.add(im); let u = 0; return { m: im, tick(v, col, dt) { u = ((u + v * dt / L) % 1 + 1) % 1; im.material.color.setHex(col); for (let i = 0; i < n; i++) { o.position.copy(c.getPointAt((i / n + u) % 1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; } }; }
