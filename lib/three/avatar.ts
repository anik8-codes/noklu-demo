import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ball, canvasTexture, paintMat, rod } from './kit';

/** Everything that makes one face theirs. Angles are in radians around the head: az 0 is the nose, el 0 is eye level. */
export type Face = {
  skin: string; blush: string; lip: string; hair: string; iris: string;
  /** head shape: height, width, how much the jaw narrows, chin and cheek fullness */
  tall: number; wide: number; taper: number; chin: number; cheek: number;
  nose: number; noseWide: number; brow: number; eye: number;
  mouth: number; open: number; style: 'tousled' | 'cap'; glasses?: boolean; stubble?: number;
};
const V = THREE.Vector3, { smoothstep, clamp } = THREE.MathUtils;
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const cloth = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, shadow = true) => { const o = new THREE.Mesh(g, m); o.castShadow = shadow; return o; };

/** A grid of points turned into a smooth surface. */
function sheet(nu: number, nv: number, at: (u: number, v: number) => THREE.Vector3, uv?: (u: number, v: number) => [number, number]) {
  const p: number[] = [], t: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = at(i / nu, j / nv); p.push(q.x, q.y, q.z); t.push(...(uv ? uv(i / nu, j / nv) : [i / nu, j / nv])); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/** Tapered strand along a path. */
function strand(path: THREE.Vector3[], r: number, steps = 12, tip = 0.15) {
  const c = new THREE.CatmullRomCurve3(path), g = new THREE.TubeGeometry(c, steps, 1, 7, false), pos = g.attributes.position, q = new V(), m = new V();
  for (let i = 0; i <= steps; i++) {
    const k = i / steps, rad = r * Math.max(tip, Math.min(1, 0.55 + k * 2.4) * Math.sqrt(Math.max(0, 1 - Math.pow(k, 2.6)))); c.getPointAt(k, m);
    for (let j = 0; j <= 7; j++) { const n = i * 8 + j; q.fromBufferAttribute(pos, n).sub(m).multiplyScalar(rad).add(m); pos.setXYZ(n, q.x, q.y, q.z); }
  }
  g.computeVertexNormals();
  return g;
}

/** Sculpts a head about two units tall, looking down +x. */
export function buildHead(f: Face, seed: number) {
  const root = new THREE.Group(), rnd = seeded(seed);
  const bump = (az: number, el: number, a0: number, e0: number, sa: number, se: number) => Math.exp(-(((az - a0) / sa) ** 2) - (((el - e0) / se) ** 2));
  const pair = (az: number, el: number, a0: number, e0: number, sa: number, se: number) => bump(Math.abs(az), el, a0, e0, sa, se);
  /** Point on the skin, lifted off it by `out`. */
  const skinAt = (az: number, el: number, out = 0) => {
    const dy = Math.sin(el), c = Math.cos(el), low = Math.max(0, -dy), n = new V(c * Math.cos(az), dy, c * Math.sin(az));
    const p = new V(n.x * 0.94, dy * f.tall, n.z * f.wide * (1 - f.taper * Math.pow(low, 1.7)));
    if (n.x < 0) p.x *= 1.06 - low * 0.3;
    const grow = f.cheek * pair(az, el, 0.62, -0.33, 0.3, 0.24) + 0.05 * bump(az, el, 0, -0.62, 0.42, 0.24) + f.chin * bump(az, el, 0, -1.0, 0.5, 0.2)
      + 0.035 * pair(az, el, 0.36, 0.27, 0.3, 0.09) - 0.085 * pair(az, el, 0.37, 0.02, 0.2, 0.15) - 0.03 * bump(az, el, 0, -0.83, 0.3, 0.07);
    p.addScaledVector(n, grow + out);
    p.x += f.nose * (0.24 * bump(az, el, 0, -0.27, 0.13 * f.noseWide, 0.11) + 0.15 * bump(az, el, 0, -0.08, 0.1, 0.17) + 0.07 * pair(az, el, 0.16 * f.noseWide, -0.32, 0.075, 0.07));
    return p;
  };

  // skin, painted: blush, warmth round the eyes, lips' shadow, stubble
  const W = 1024, H = 512, px = (az: number, el: number): [number, number] => [(0.5 - az / (2 * Math.PI)) * W, (0.5 - el / Math.PI) * H];
  const map = canvasTexture(W, H, c => {
    c.fillStyle = f.skin; c.fillRect(0, 0, W, H);
    const glow = (az: number, el: number, r: number, col: string, a: number) => { const [x, y] = px(az, el), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, `${col}00`); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
    for (const s of [-1, 1]) { glow(s * 0.62, -0.3, 60, f.blush, 0.36); glow(s * 0.37, 0.02, 46, f.blush, 0.2); }
    glow(0, -0.28, 26, f.blush, 0.42); glow(0, -0.6, 60, f.blush, 0.25);
    if (f.stubble) { c.fillStyle = f.hair; for (let i = 0; i < 5200; i++) { const az = (rnd() - 0.5) * 2.7, el = -0.42 - rnd() * 0.85; if (Math.abs(az) < 0.62 && el > -0.47 - Math.abs(az) * 0.1) continue; const [x, y] = px(az, el); c.globalAlpha = f.stubble * rnd(); c.fillRect(x, y, 1.6, 1.6); } c.globalAlpha = 1; }
  });
  const skin = new THREE.MeshPhysicalMaterial({ map, roughness: 0.52, clearcoat: 0.12, clearcoatRoughness: 0.5, sheen: 0.35, sheenColor: new THREE.Color(f.blush), sheenRoughness: 0.5 });
  const plain = new THREE.MeshPhysicalMaterial({ color: f.skin, roughness: 0.52, clearcoat: 0.12, clearcoatRoughness: 0.5 });
  const azOf = (u: number) => { const s = u * 2 - 1; return -Math.PI * s * (0.4 + 0.6 * s * s); }, elOf = (v: number) => (v - 0.5) * Math.PI;
  root.add(mesh(sheet(132, 110, (u, v) => skinAt(azOf(u), elOf(v)), (u, v) => [0.5 - azOf(u) / (2 * Math.PI), v]), skin));

  // ears
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.copy(skinAt(s * 1.62, -0.1, 0.02)); e.rotation.set(0, s * 0.35, -0.12);
    const outer = ball(0, 0, 0, 0.2, plain); outer.scale.set(0.72, 1.12, 0.38);
    const rim = mesh(new THREE.TorusGeometry(0.15, 0.035, 10, 26), plain); rim.scale.y = 1.25; rim.position.z = s * 0.055;
    e.add(outer, rim); root.add(e);
  }

  // eyes: a real eyeball each, with lids that close over it
  const R = 0.158 * f.eye, eyeMap = canvasTexture(512, 256, c => {
    c.fillStyle = '#fbf5f0'; c.fillRect(0, 0, 512, 256);
    const g = c.createRadialGradient(256, 128, 8, 256, 128, 45); g.addColorStop(0, f.iris); g.addColorStop(0.75, f.iris); g.addColorStop(1, '#140806');
    c.fillStyle = g; c.beginPath(); c.arc(256, 128, 45, 0, 7); c.fill();
    c.fillStyle = '#0b0506'; c.beginPath(); c.arc(256, 128, 22, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(243, 112, 9, 0, 7); c.fill(); c.globalAlpha = 0.6; c.beginPath(); c.arc(270, 143, 4.5, 0, 7); c.fill();
  });
  const eyeMat = new THREE.MeshPhysicalMaterial({ map: eyeMap, roughness: 0.12, clearcoat: 1 }), ink = new THREE.MeshStandardMaterial({ color: f.hair, roughness: 0.6 });
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.copy(skinAt(s * 0.365, 0.01)); g.position.x -= R * 0.72; g.rotation.y = -s * 0.1; root.add(g);
    const globe = mesh(new THREE.SphereGeometry(R, 32, 24), eyeMat, false), up = new THREE.Group(), down = new THREE.Group();
    up.add(mesh(new THREE.SphereGeometry(R * 1.09, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2), plain, false));
    down.add(mesh(new THREE.SphereGeometry(R * 1.07, 30, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), plain, false));
    const lash = new THREE.TorusGeometry(R * 1.1, R * 0.085, 8, 30, Math.PI); lash.rotateZ(-Math.PI / 2); lash.rotateX(Math.PI / 2); up.add(mesh(lash, ink, false));
    g.add(globe, up, down);
    return { globe, up, down };
  });
  const brows = [-1, 1].map(s => {
    const parts = Array.from({ length: 9 }, (_, i) => { const k = i / 8, a = s * (0.14 + k * 0.42), e = 0.345 + Math.sin(k * 2.6) * 0.045 - k * 0.055, w = f.brow * (1 - k * 0.45);
      return strand([skinAt(a, e - 0.035 * w, 0.012), skinAt(a + s * 0.07, e + 0.018 * w, 0.03), skinAt(a + s * 0.15, e + 0.022 * w - k * 0.03, 0.014)], 0.036 * w, 6); });
    const b = mesh(mergeGeometries(parts), ink, false); root.add(b); return b;
  });

  // mouth: laid over the skin, hung from the upper lip so opening it drops the jaw line
  const mouth = new THREE.Group(), el0 = -0.545, hang = skinAt(0, el0); mouth.position.y = hang.y; root.add(mouth);
  const topY = (s: number) => el0 + 0.12 * s * s, lowY = (s: number) => topY(s) - f.open * (1 - s ** 4) * (1 - 0.35 * s * s);
  const on = (s: number, el: number, out: number) => { const p = skinAt(s * f.mouth, el, out); p.y -= hang.y; return p; };
  const patch = (a: (s: number) => number, b: (s: number) => number, out: number, m: THREE.Material, w = 1) => mouth.add(mesh(sheet(28, 8, (u, v) => { const s = (1 - u * 2) * w; return on(s, a(s) + (b(s) - a(s)) * v, out); }), m, false));
  patch(lowY, topY, 0.012, new THREE.MeshStandardMaterial({ color: '#4a0d16', roughness: 0.8 }));
  patch(lowY, s => lowY(s) + f.open * 0.38 * (1 - s * s), 0.02, new THREE.MeshStandardMaterial({ color: '#d4616b', roughness: 0.5 }), 0.62);
  patch(s => topY(s) - f.open * 0.36 * (1 - s ** 4), topY, 0.026, new THREE.MeshPhysicalMaterial({ color: '#fffaf4', roughness: 0.25, clearcoat: 0.6 }), 0.9);
  const lipMat = new THREE.MeshPhysicalMaterial({ color: f.lip, roughness: 0.42, clearcoat: 0.35 });
  const lip = (y: (s: number) => number, r: number, dy: number) => {
    const pts = Array.from({ length: 15 }, (_, i) => { const s = i / 7 - 1; return on(s, y(s) + dy * (1 - s * s), 0.012); }), c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, 40, 1, 9), pos = g.attributes.position, m = new V(), q = new V();
    for (let i = 0; i <= 40; i++) { const s = i / 20 - 1; c.getPointAt(i / 40, m); for (let j = 0; j <= 9; j++) { const n = i * 10 + j; q.fromBufferAttribute(pos, n).sub(m).multiplyScalar(r * (0.35 + 0.65 * Math.sqrt(Math.max(0, 1 - s * s)))).add(m); pos.setXYZ(n, q.x, q.y, q.z); } }
    g.computeVertexNormals(); return g;
  };
  mouth.add(mesh(mergeGeometries([lip(topY, 0.031, 0.012), lip(lowY, 0.042, -0.014)]), lipMat, false));

  // hair
  const hairMat = new THREE.MeshPhysicalMaterial({ color: f.hair, roughness: 0.62, clearcoat: 0.08, clearcoatRoughness: 0.5 }), mop = new THREE.Group(); root.add(mop);
  const lineAt = (az: number) => { const k = [[0, 0.66], [0.75, 0.6], [1.1, 0.18], [1.4, 0.12], [1.85, -0.3], [3.2, -0.55]], a = Math.abs(az); let i = 0; while (i < k.length - 2 && a > k[i + 1][0]) i++; return k[i][1] + (k[i + 1][1] - k[i][1]) * smoothstep(a, k[i][0], k[i + 1][0]); };
  mop.add(mesh(sheet(64, 20, (u, v) => { const az = Math.PI - u * Math.PI * 2, lo = lineAt(az); return skinAt(az, lo + (Math.PI / 2 - lo) * v, 0.055 * Math.min(1, v * 6)); }), hairMat));
  if (f.style === 'tousled') {
    const locks: THREE.BufferGeometry[] = [];
    for (let layer = 0; layer < 5; layer++) for (let i = 0; i < 44; i++) {
      const a0 = ((i + layer * 0.37) / 44) * Math.PI * 2 - Math.PI, front = Math.max(0, Math.cos(a0)), side = Math.abs(Math.sin(a0));
      const end = (front > 0.45 ? 0.36 + rnd() * 0.17 : side > 0.75 ? -0.12 + rnd() * 0.24 : -0.62 + rnd() * 0.3) + layer * 0.11, lift = 0.1 + layer * 0.045 + rnd() * 0.06, curlAt = rnd() * 6, wob = 0.05 + rnd() * 0.07;
      const sweep = front > 0.45 ? 0.55 + rnd() * 0.3 : (rnd() - 0.5) * 0.5, from = 1.32 - layer * 0.04;
      locks.push(strand([0, 0.25, 0.5, 0.75, 1].map(k => skinAt(a0 - sweep * 0.4 + sweep * k * k * 1.3 + Math.sin(k * 6 + curlAt) * wob * k, from + (end - from) * k, lift * (0.75 + Math.sin(k * 2.7) * 0.9) - k * 0.02 + (k === 1 ? rnd() * 0.09 : 0))), 0.062 + rnd() * 0.034, 11));
    }
    mop.add(mesh(mergeGeometries(locks), hairMat));
  } else {
    const curls: THREE.BufferGeometry[] = [], curl = (az: number, el: number, r: number, tube: number) => {
      const o = skinAt(az, el, 0.05), n = o.clone().normalize(), t = new V(rnd() - 0.5, -1, rnd() - 0.5).cross(n).normalize(), b = n.clone().cross(t), ph = rnd() * 6;
      curls.push(strand(Array.from({ length: 10 }, (_, i) => { const k = i / 9, a = ph + k * 9.5; return o.clone().addScaledVector(t, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r).addScaledVector(n, k * 0.12); }), tube, 20, 0.4));
    };
    for (let i = 0; i < 40; i++) { const k = i / 39, az = (k - 0.5) * 2.15; curl(az, 0.56 - Math.abs(az) * 0.06 + (i % 3) * 0.085 - (i % 5 === 0 ? 0.08 : 0), 0.07 + rnd() * 0.03, 0.042); }
    for (const s of [-1, 1]) for (let i = 0; i < 22; i++) curl(s * (1.12 + rnd() * 0.42), 0.02 + rnd() * 0.5, 0.055, 0.036);
    for (let i = 0; i < 46; i++) { const az = Math.PI + (rnd() - 0.5) * 2.4; curl(az > Math.PI ? az - 2 * Math.PI : az, -0.45 + rnd() * 0.45, 0.065, 0.042); }
    mop.add(mesh(mergeGeometries(curls), hairMat));
    // cap, worn backwards: arched opening over the forehead, peak behind
    const cap = new THREE.Group(), felt = cloth('#d3b48a'), edge = (az: number) => { const a = Math.abs(az); return a < 0.55 ? 0.72 + 0.17 * Math.cos((a / 0.55) * (Math.PI / 2)) : 0.72 - (a - 0.55) * 0.235; }, puff = (v: number) => 0.19 + 0.09 * Math.sin(Math.min(1, v * 1.3) * Math.PI);
    const at = (az: number, v: number, o = 0) => skinAt(az, edge(az) + (Math.PI / 2 - edge(az)) * v, puff(v) + o);
    cap.add(mesh(sheet(80, 24, (u, v) => at(Math.PI - u * Math.PI * 2, v)), felt));
    const hem = Array.from({ length: 60 }, (_, i) => at((i / 60) * Math.PI * 2 - Math.PI, 0, 0)); cap.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hem, true), 120, 0.03, 8, true), cloth('#bd9b70')));
    const strap = Array.from({ length: 13 }, (_, i) => skinAt((i / 12 - 0.5) * 1.2, 0.7, 0.16)); cap.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strap), 30, 0.04, 8), cloth('#bd9b70')));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 - Math.PI + 0.52; cap.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0.02, 0.25, 0.5, 0.75, 0.97].map(v => at(a > Math.PI ? a - 2 * Math.PI : a, v, 0.004))), 16, 0.011, 5), cloth('#bd9b70'), false)); }
    cap.add(ball(0, f.tall + 0.24, 0, 0.05, cloth('#bd9b70')));
    const peak = sheet(30, 10, (u, v) => { const a = Math.PI + (u - 0.5) * 1.7, p = at(a > Math.PI ? a - 2 * Math.PI : a, 0.02, 0); const k = v * Math.sqrt(Math.max(0, 1 - ((u - 0.5) * 2) ** 2)); return new V(p.x - 0.72 * k, p.y - 0.2 * k - 0.12 * ((u - 0.5) * 2) ** 2 * v, p.z); });
    const felt2 = cloth('#c6a57a'); felt2.side = THREE.DoubleSide; cap.add(mesh(peak, felt2));
    mop.add(cap);
  }

  if (f.glasses) {
    const wire = paintMat('#17110f', { roughness: 0.22 }), g = new THREE.Group(), rr = (w: number, h: number, r: number, S: THREE.Path) => { S.moveTo(-w + r, h); S.lineTo(w - r, h); S.quadraticCurveTo(w, h, w, h - r); S.lineTo(w * 0.94, -h + r); S.quadraticCurveTo(w * 0.92, -h, w * 0.92 - r, -h); S.lineTo(-w * 0.92 + r, -h); S.quadraticCurveTo(-w * 0.92, -h, -w * 0.94, -h + r); S.lineTo(-w, h - r); S.quadraticCurveTo(-w, h, -w + r, h); return S; };
    const x = skinAt(0.365, 0.01).x + 0.17;
    for (const s of [-1, 1]) {
      const shape = rr(0.3, 0.245, 0.12, new THREE.Shape()) as THREE.Shape; shape.holes.push(rr(0.258, 0.203, 0.095, new THREE.Path()));
      const rim = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3, curveSegments: 10 }), wire, false);
      rim.position.set(x - 0.02, -0.01, s * 0.345); rim.rotation.y = Math.PI / 2 - s * 0.13; g.add(rim);
      g.add(rod([x - 0.05, 0.12, s * 0.64], [-0.02, 0.06, s * (f.wide + 0.07)], 0.026, wire));
    }
    g.add(rod([x + 0.035, 0.05, -0.06], [x + 0.035, 0.05, 0.06], 0.026, wire)); root.add(g);
  }

  return {
    root, mop, skin: plain,
    /** open: 0 lips nearly closed, 1 full laugh. smile lifts brows and lower lids. look: where the eyes go. */
    pose(open: number, smile: number, blink: number, lookY: number) {
      mouth.scale.y = clamp(0.3 + open * 0.75, 0.2, 1.1);
      for (const e of eyes) { e.up.rotation.z = THREE.MathUtils.lerp(0.62 - smile * 0.14, -0.4, blink); e.down.rotation.z = -0.5 + smile * 0.2; e.globe.rotation.y = lookY; }
      for (const b of brows) b.position.y = smile * 0.05;
    },
  };
}

/** Stacked oval rings: [height, half depth, half width]. */
export function loft(rings: [number, number, number][], mat: THREE.Material) {
  const c = new THREE.CatmullRomCurve3(rings.map(r => new V(...r)));
  return mesh(sheet(30, 28, (u, v) => { const r = c.getPoint(v), a = -u * Math.PI * 2; return new V(Math.cos(a) * r.y, r.x, Math.sin(a) * r.z); }), mat);
}

/** A hand reaching up from the wrist, palm facing +x. */
export function buildHand(mat: THREE.Material, side: number, grip: boolean) {
  const g = new THREE.Group(), palm = ball(0, 0.05, 0, 0.046, mat); palm.scale.set(0.58, 1.12, 1); g.add(palm);
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.023, l = [0.052, 0.062, 0.058, 0.044][i];
    if (grip) g.add(rod([0.01, 0.088, z], [0.046, 0.1, z], 0.0125, mat), rod([0.046, 0.1, z], [0.058, 0.062, z], 0.0118, mat));
    else g.add(rod([0, 0.088, z], [0.004, 0.09 + l, z * 1.55], 0.0122, mat));
  }
  g.add(rod([0.008, 0.03, side * 0.034], grip ? [0.05, 0.055, side * 0.03] : [0.016, 0.085, side * 0.078], 0.0145, mat));
  return g;
}
