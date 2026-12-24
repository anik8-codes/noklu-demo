import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { canvasTexture, font } from './kit';
import { buildPouch } from './pouch';

type P = [number, number];
const paintMat = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.14, ...o });

/** Side profile with rounded corners, pushed out to a width with a soft bevel. */
function slab(points: [number, number, number][], width: number, mat: THREE.Material, bevel = 0.07) {
  const s = new THREE.Shape(), n = points.length;
  points.forEach(([x, y, r], i) => {
    const a = points[(i + n - 1) % n], b = points[(i + 1) % n];
    const la = Math.hypot(a[0] - x, a[1] - y), lb = Math.hypot(b[0] - x, b[1] - y), k = Math.min(r, la / 2, lb / 2);
    const p: P = [x + ((a[0] - x) / la) * k, y + ((a[1] - y) / la) * k], q: P = [x + ((b[0] - x) / lb) * k, y + ((b[1] - y) / lb) * k];
    if (i) s.lineTo(...p); else s.moveTo(...p);
    s.quadraticCurveTo(x, y, ...q);
  });
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 6, curveSegments: 14 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
function rod(a: THREE.Vector3Tuple, b: THREE.Vector3Tuple, r: number, mat: THREE.Material) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 6, 14), mat);
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  m.castShadow = true;
  return m;
}
const ball = (x: number, y: number, z: number, r: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat); m.position.set(x, y, z); m.castShadow = true; return m; };

function flower(c: CanvasRenderingContext2D, x: number, y: number, r: number, petal: string, core: string) {
  c.fillStyle = petal;
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.62, 0, 7); c.fill(); }
  c.fillStyle = core; c.beginPath(); c.arc(x, y, r * 0.6, 0, 7); c.fill();
}
const leaf = (c: CanvasRenderingContext2D, x: number, y: number, a: number, l: number) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#17a05a'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l / 2, -l / 2.2, l, 0); c.quadraticCurveTo(l / 2, l / 2.2, 0, 0); c.fill(); c.restore(); };

function signTexture(name: string) {
  const text = name ? `${name}'s Gulaabo` : 'Gulaabo';
  return canvasTexture(1024, 256, c => {
    c.fillStyle = '#f5ee3d'; c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = '#e0104f'; c.lineWidth = 12; c.strokeRect(24, 24, 976, 208);
    c.fillStyle = '#e0104f'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `${Math.min(170, 1650 / text.length)}px ${font('yatra')}`; c.fillText(text, 512, 138);
  });
}

export type AutoModel = ReturnType<typeof buildAuto>;
/** Gulaabo. x is forward, y is up. Returns the group plus the parts that move. */
export function buildAuto() {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const pink = paintMat('#ff3f86'), red = paintMat('#d80a2c'), cream = paintMat('#fff0df'), dark = paintMat('#2b0b14', { roughness: 0.6, clearcoat: 0.2 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 1, roughness: 0.14 }), seat = paintMat('#7c0f2c', { roughness: 0.65, clearcoat: 0.1 });

  // shell
  body.add(slab([[-1.72, 0.42, 0.18], [-1.78, 1.24, 0.12], [-0.72, 1.24, 0.22], [-0.46, 0.62, 0.2], [0.1, 0.56, 0.1], [0.1, 0.4, 0.05]], 1.56, pink));
  body.add(slab([[-0.6, 0.4, 0.05], [-0.6, 0.58, 0.05], [1.0, 0.58, 0.05], [1.0, 0.4, 0.05]], 1.46, red, 0.05));
  body.add(slab([[0.74, 0.44, 0.1], [0.84, 1.3, 0.12], [1.16, 1.34, 0.2], [1.62, 0.82, 0.24], [1.6, 0.52, 0.12]], 1.16, pink, 0.13));
  body.add(slab([[-1.8, 1.18, 0.06], [-1.86, 2.02, 0.3], [-1.6, 2.32, 0.34], [0.95, 2.32, 0.24], [1.28, 2.2, 0.1], [1.24, 2.02, 0.1], [-1.12, 2.04, 0.16], [-1.3, 1.18, 0.06]], 1.62, red, 0.1));
  body.add(slab([[-1.9, 0.4, 0.05], [-1.9, 0.55, 0.05], [-1.6, 0.55, 0.05], [-1.6, 0.4, 0.05]], 1.4, chrome, 0.05));
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.62, 1.3, 5, 0.09), seat); back.position.set(-1.12, 1.5, 0); body.add(back);
  const bench = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.2, 0.62, 5, 0.09), seat); bench.position.set(0.05, 0.92, 0); body.add(bench);
  body.add(rod([0.05, 0.6, 0], [0.05, 0.86, 0], 0.1, dark));
  for (const z of [-0.56, 0.56]) { body.add(rod([1.0, 1.32, z], [0.84, 2.12, z], 0.04, cream)); body.add(rod([-0.6, 1.24, z * 1.25], [-0.6, 2.1, z * 1.25], 0.035, cream)); }
  body.add(rod([1.0, 1.35, -0.52], [1.0, 1.35, 0.52], 0.035, cream));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.76), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', transparent: true, opacity: 0.22, roughness: 0.03, clearcoat: 1, side: THREE.DoubleSide }));
  glass.position.set(0.93, 1.72, 0); glass.rotation.set(0, Math.PI / 2, 0); glass.rotateX(-0.2); body.add(glass);

  // nose
  const lampRim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 16, 36), chrome); lampRim.position.set(1.54, 1.0, 0); lampRim.rotation.y = Math.PI / 2; lampRim.rotateX(-0.35);
  body.add(lampRim, ball(1.5, 1.0, 0, 0.18, new THREE.MeshPhysicalMaterial({ color: '#fff7c9', emissive: '#ffe27a', emissiveIntensity: 0.55, roughness: 0.1, clearcoat: 1 })));
  for (const z of [-0.42, 0.42]) body.add(ball(1.38, 0.96, z, 0.075, paintMat('#ff8a14', { emissive: '#ff6a00', emissiveIntensity: 0.35 })));
  for (const z of [-1, 1]) { body.add(rod([0.98, 1.5, z * 0.56], [1.1, 1.62, z * 0.84], 0.018, chrome)); const m = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.24, 0.17, 4, 0.03), red); m.position.set(1.1, 1.7, z * 0.88); m.castShadow = true; body.add(m); }

  // marigold garland and nimbu-mirchi
  const marigold = [new THREE.MeshStandardMaterial({ color: '#ff9a00', roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: '#ffc91f', roughness: 0.85 })];
  for (let i = 0; i <= 14; i++) { const t = i / 14, m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.066, 1), marigold[i % 2]); m.position.set(1.16 - 0.03, 2.02 - Math.abs(Math.sin(t * Math.PI * 3)) * 0.13, -0.68 + t * 1.36); m.castShadow = true; body.add(m); }
  for (const z of [-0.8, 0.8]) for (let i = 0; i <= 16; i++) { const t = i / 16, m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.052, 1), marigold[i % 2]); m.position.set(-1.0 + t * 1.95, 2.06 - Math.abs(Math.sin(t * Math.PI * 4)) * 0.1, z); body.add(m); }

  // painted sides
  const side = canvasTexture(1024, 512, c => {
    flower(c, 330, 250, 78, '#fff0df', '#ff8a14'); flower(c, 560, 330, 50, '#2036dc', '#f5ee3d'); flower(c, 170, 360, 42, '#f5ee3d', '#d80a2c'); flower(c, 520, 150, 34, '#ffb3cd', '#d80a2c');
    leaf(c, 420, 310, 0.5, 90); leaf(c, 250, 160, -2.3, 80); leaf(c, 240, 330, 2.6, 70); leaf(c, 610, 270, -0.9, 70); leaf(c, 455, 180, 2.7, 60);
  });
  const logo = canvasTexture(1024, 256, c => { c.font = `250px ${font('modak')}`; c.textAlign = 'center'; c.fillStyle = '#fff0df'; c.fillText('noklu', 512, 210); });
  for (const s of [1, -1]) {
    const decal = (t: THREE.Texture, w: number, h: number, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, s * z); if (s < 0) m.rotation.y = Math.PI; body.add(m); };
    decal(side, 0.8, 0.4, -1.32, 1.02, 0.785); decal(side, 0.62, 0.31, 1.1, 0.98, 0.585);
    decal(logo, 0.82, 0.205, 0.05, 2.2, 0.815);
  }

  // driver
  const skin = paintMat('#9a5a34', { clearcoat: 0.2, roughness: 0.6 }), shirt = paintMat('#2036dc', { clearcoat: 0.1, roughness: 0.7 }), hair = paintMat('#1a0a0a', { roughness: 0.5, clearcoat: 0.3 });
  const driver = new THREE.Group(); body.add(driver);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.3, 8, 20), shirt); torso.position.set(0.08, 1.28, 0); torso.castShadow = true;
  const head = new THREE.Group(); head.position.set(0.12, 1.76, 0);
  head.add(ball(0, 0, 0, 0.17, skin));
  const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.182, 28, 18, 0, 7, 0, 1.45), hair); hairM.rotation.z = 0.42; head.add(hairM);
  for (const z of [-0.055, 0.055]) { head.add(ball(0.158, 0.02, z, 0.018, hair)); const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.055, 4, 8), hair); st.position.set(0.168, -0.055, z * 0.75); st.rotation.x = Math.PI / 2 + Math.sign(z) * 0.35; head.add(st); }
  driver.add(torso, head);
  for (const z of [-1, 1]) driver.add(rod([0.12, 1.42, z * 0.22], [0.42, 1.28, z * 0.3], 0.06, shirt), rod([0.42, 1.28, z * 0.3], [0.72, 1.4, z * 0.27], 0.045, skin), rod([0.12, 1.02, z * 0.12], [0.5, 0.98, z * 0.14], 0.085, dark), rod([0.5, 0.98, z * 0.14], [0.56, 0.68, z * 0.14], 0.07, dark));
  body.add(rod([0.74, 1.4, -0.36], [0.74, 1.4, 0.36], 0.025, chrome), rod([0.86, 1.2, 0], [0.74, 1.4, 0], 0.04, dark));

  // roof: rack, pouches and name board
  for (const z of [-0.6, 0.6]) body.add(rod([-1.5, 2.46, z], [0.5, 2.46, z], 0.026, chrome));
  for (const x of [-1.5, -0.5, 0.5]) body.add(rod([x, 2.46, -0.6], [x, 2.46, 0.6], 0.026, chrome), rod([x, 2.3, -0.6], [x, 2.46, -0.6], 0.026, chrome), rod([x, 2.3, 0.6], [x, 2.46, 0.6], 0.026, chrome));
  const load = (['currant', 'pulp', 'lychee'] as const).map((id, i) => {
    const p = buildPouch(id), h = new THREE.Group();
    p.scale.setScalar(0.4); p.position.y = 0.6; h.add(p);
    h.position.set([-1.26, -0.5, 0.24][i], 2.42, [0.1, -0.05, 0.12][i]); h.rotation.set(0, [0.16, -0.05, 0.2][i], [0.1, -0.02, -0.09][i]);
    body.add(h);
    return h;
  });
  const signMat = new THREE.MeshPhysicalMaterial({ map: signTexture(''), roughness: 0.35, clearcoat: 0.8 });
  const board = new THREE.Group(); board.position.set(1.0, 2.58, 0); board.rotation.y = Math.PI / 2; body.add(board);
  const slate = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.42, 0.1, 5, 0.05), paintMat('#e0104f')); slate.castShadow = true;
  const print = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.355), signMat); print.position.z = 0.056;
  board.add(slate, print);

  // wheels
  const rubber = new THREE.MeshStandardMaterial({ color: '#1d1115', roughness: 0.75 });
  const wheel = (x: number, z: number, r: number) => {
    const w = new THREE.Group(); w.position.set(x, r + 0.09, z);
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(r, 0.1, 18, 44), rubber); tyre.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.12, 36), paintMat('#f5ee3d')); hub.rotation.x = Math.PI / 2;
    w.add(tyre, hub, ball(0, 0, 0.05, 0.08, chrome), ball(0, 0, -0.05, 0.08, chrome));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; for (const s of [-1, 1]) w.add(ball(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, s * 0.055, 0.042, red)); }
    root.add(w);
    return w;
  };
  const wheels = [wheel(-1.15, 0.74, 0.29), wheel(-1.15, -0.74, 0.29), wheel(1.32, 0, 0.29)];
  const arch = (x: number, z: number, w: number) => { const s = new THREE.Shape(); s.absarc(0, 0, 0.52, 0.05, Math.PI - 0.05, false); s.absarc(0, 0, 0.42, Math.PI - 0.05, 0.05, true); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 30 }); g.translate(0, 0, -w / 2); const m = new THREE.Mesh(g, red); m.position.set(x, 0.38, z); m.castShadow = true; body.add(m); };
  arch(-1.15, 0.76, 0.2); arch(-1.15, -0.76, 0.2); arch(1.32, 0, 0.3);

  // party kit
  const disco = new THREE.Group(); disco.visible = false; body.add(disco);
  const mirror = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 3), new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 1, roughness: 0.08, flatShading: true })); mirror.position.set(0.7, 3.25, 0); mirror.castShadow = true;
  disco.add(mirror, rod([0.7, 2.4, 0], [0.7, 2.95, 0], 0.025, chrome));
  const bulbs = Array.from({ length: 22 }, (_, i) => { const s = i % 2 ? 1 : -1, t = Math.floor(i / 2) / 10; const b = ball(-1.6 + t * 2.6, 2.34, s * 0.8, 0.055, new THREE.MeshStandardMaterial({ color: '#fff', emissive: ['#f5ee3d', '#58c7ff', '#5dff9a', '#ff5cf0'][i % 4], emissiveIntensity: 2 })); b.castShadow = false; disco.add(b); return b; });
  const beams = ['#58c7ff', '#f5ee3d', '#ff5cf0'].map((c, i) => { const l = new THREE.PointLight(c, 0, 8); l.position.set(i - 1, 3.4, 1.4); disco.add(l); return l; });

  return {
    root, body, wheels, head, load, disco,
    setName(name: string) { signMat.map?.dispose(); signMat.map = signTexture(name); },
    setDisco(on: boolean) { disco.visible = on; beams.forEach(l => { l.intensity = on ? 9 : 0; }); },
    /** dist: metres rolled. shake: 0 parked, 1 driving. */
    tick(t: number, dist: number, shake: number) {
      wheels.forEach(w => { w.rotation.z = -dist / 0.39; });
      body.position.y = Math.sin(t * 13) * 0.012 * shake + Math.sin(t * 2.1) * 0.01;
      body.rotation.x = Math.sin(t * 9) * 0.006 * shake;
      head.rotation.set(0, Math.sin(t * 0.9) * 0.3, Math.sin(t * 3) * 0.04);
      load.forEach((p, i) => { p.rotation.z = [0.1, -0.02, -0.09][i] + Math.sin(t * 5 + i * 1.7) * 0.035 * (0.35 + shake); });
      if (disco.visible) { mirror.rotation.y = t * 1.4; bulbs.forEach((b, i) => { (b.material as THREE.MeshStandardMaterial).emissiveIntensity = Math.sin(t * 7 + i * 1.6) > 0 ? 3 : 0.25; }); beams.forEach((l, i) => { l.position.x = Math.sin(t * 2 + i * 2.1) * 2; }); }
    },
  };
}
