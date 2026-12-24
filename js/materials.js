// Materiali e texture generati da codice: nessuna immagine esterna.
import * as THREE from 'three';

export function canvasTex(w, h, draw, color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const grain = (scale, lo, hi, rep) => {
  const t = canvasTex(256, 256, (g, w, h) => {
    const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = lo + Math.random() * (hi - lo); im.data.set([v, v, v, 255], i * 4); }
    g.putImageData(im, 0, 0); if (scale > 1) { g.imageSmoothingEnabled = true; g.drawImage(g.canvas, 0, 0, w / scale, h / scale, 0, 0, w, h); }
  }, false); t.repeat.set(rep, rep); return t;
};
const castB = grain(2, 60, 200, 2.5), fineB = grain(1, 100, 160, 4), rough = grain(8, 150, 255, 1);
const std = o => new THREE.MeshStandardMaterial(o), phy = o => new THREE.MeshPhysicalMaterial(o);
const teeth = (bg, fg, across) => canvasTex(64, 64, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; if (across) g.fillRect(0, 0, w * .4, h); else for (let i = 0; i < 5; i++) g.fillRect(0, i * h / 5, w, h / 12); if (!across) { g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(0, 0, w * .12, h); } });

export const M = {
  body: std({ color: 0x5f7f73, metalness: .15, roughness: .42, bumpMap: fineB, bumpScale: .25 }),
  body2: std({ color: 0xd9dcd6, metalness: .1, roughness: .45, bumpMap: fineB, bumpScale: .25 }),
  castm: std({ color: 0x777b7d, metalness: .7, roughness: .48, bumpMap: castB, bumpScale: .5 }),
  ground: std({ color: 0xbfc4c6, metalness: .95, roughness: .28 }),
  red: std({ color: 0xc62f22, roughness: .4 }),
  green: std({ color: 0x2f9a4a, roughness: .4 }),
  blue: std({ color: 0x2c6fb0, roughness: .45 }),
  copper: std({ color: 0xb8693a, metalness: .8, roughness: .4 }),
  alu: std({ color: 0x8e9295, metalness: .82, roughness: .52, bumpMap: castB, bumpScale: .9, roughnessMap: rough }),
  iron: std({ color: 0x61666b, metalness: .6, roughness: .62, bumpMap: castB, bumpScale: 1.3 }),
  machined: std({ color: 0xcfd3d6, metalness: 1, roughness: .22 }),
  forged: std({ color: 0x8b8f93, metalness: .9, roughness: .42, bumpMap: fineB, bumpScale: .3 }),
  steel: std({ color: 0xb9bec2, metalness: 1, roughness: .32 }),
  gear: std({ color: 0x6f757a, metalness: .9, roughness: .4 }),
  pulley: std({ color: 0x2b2e31, metalness: .7, roughness: .38 }),
  brass: std({ color: 0xb8954a, metalness: 1, roughness: .35 }),
  plastic: std({ color: 0x1b1d1f, metalness: 0, roughness: .58, bumpMap: fineB, bumpScale: .5 }),
  conn: std({ color: 0x4a4d50, roughness: .6 }),
  rubber: std({ color: 0x141516, roughness: .82, bumpMap: fineB, bumpScale: .3 }),
  loom: std({ color: 0x101112, roughness: .7 }),
  dark: std({ color: 0x0c0d0e, roughness: .9 }),
  yellow: std({ color: 0xf0b414, roughness: .45 }),
  mark: std({ color: 0xffffff, roughness: .5 }),
  cut: std({ color: 0xb3261e, roughness: .55 }),
  stand: std({ color: 0xb4431f, metalness: .2, roughness: .45 }),
  ghost: phy({ color: 0xbfd4e2, metalness: 0, roughness: .12, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }),
  glass: phy({ color: 0x0d1418, metalness: 0, roughness: .04, transparent: true, opacity: .62, clearcoat: 1, side: THREE.DoubleSide }),
  bluish: std({ color: 0x8fa6bd, metalness: .92, roughness: .3 }),
  straw: std({ color: 0xc2b28c, metalness: .9, roughness: .32 }),
};
