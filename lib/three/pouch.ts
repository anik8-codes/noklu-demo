import * as THREE from 'three';
import type { FlavourId } from '../data';
import { canvasTexture, font } from './kit';

const W = 1024, H = 1500;
const LABEL: Record<FlavourId, { kind: string; name: [string, string]; logo: string; sub: string; text: string }> = {
  pulp: { kind: 'HYDRATION JELLY', name: ['PULP', 'FICTION'], logo: '#ff8a1f', sub: '#ffb765', text: '#5a0f1c' },
  currant: { kind: 'ENERGY JELLY', name: ['ELECTRIC', 'CURRANT'], logo: '#a6dcff', sub: '#ffffff', text: '#1a2bab' },
  lychee: { kind: 'VITAMIN JELLY', name: ['CHEEKY', 'LYCHEE'], logo: '#e30b56', sub: '#d80b50', text: '#ffeaf1' },
};

function paint(c: CanvasRenderingContext2D, id: FlavourId) {
  const l = LABEL[id], split = 745;
  c.fillStyle = { pulp: '#5c0f1e', currant: '#1b2fc4', lychee: '#ffb3cd' }[id];
  c.fillRect(0, 0, W, H);
  c.save();
  c.beginPath();
  if (id === 'currant') { c.moveTo(0, split); for (let x = 0; x <= W; x += 8) c.lineTo(x, split + Math.sin(x / 48) * 34); c.lineTo(W, H); c.lineTo(0, H); } else c.rect(0, split, W, H);
  c.clip();
  if (id === 'pulp') {
    c.fillStyle = '#ff8a14'; c.fillRect(0, 0, W, H);
    for (const [x, y] of [[512, 760], [40, 860], [990, 880], [290, 1090], [760, 1120], [10, 1330], [512, 1440], [1010, 1400]]) for (let r = 250, k = 0; r > 20; r -= 46, k++) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = k % 2 ? '#ff8a14' : '#f4581a'; c.fill(); }
  } else if (id === 'currant') {
    c.fillStyle = '#c8aef5'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#8fd2ff'; c.lineWidth = 50; c.lineCap = 'round';
    for (let y = 700; y < H + 90; y += 128) { c.beginPath(); for (let x = -20; x <= W + 20; x += 10) c.lineTo(x, y + Math.sin(x / 62 + y) * 42); c.stroke(); }
  } else {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { c.fillStyle = (x + y) % 2 ? '#ee1240' : '#ee2f8a'; c.beginPath(); const s = 118, ox = Math.sin(y * 0.9) * 22; c.rect(x * s - 30 + ox, split + y * s, s + 1, s + 1); c.fill(); }
  }
  c.restore();
  c.textAlign = 'center';
  c.fillStyle = l.logo; c.font = `300px ${font('modak')}`; c.fillText('noklu', W / 2, 470);
  const t = (s: string, y: number, px: number, w: number, col: string) => { c.fillStyle = col; c.font = `${w} ${px}px ${font('outfit')}`; c.fillText(s, W / 2, y); };
  t(l.kind, 588, 62, 800, l.sub); t('ZERO ADDED SUGAR', 655, 42, 600, l.sub);
  t(l.name[0], 985, 138, 900, l.text); t(l.name[1], 1110, 138, 900, l.text);
  t('LOW CALORIE FLAVOURED JELLY', 1190, 40, 700, l.text); t('150 ml', 1245, 40, 700, l.text);
  c.fillStyle = '#fff'; c.fillRect(484, 1275, 56, 56); c.strokeStyle = '#138a36'; c.lineWidth = 7; c.strokeRect(488, 1279, 48, 48); c.fillStyle = '#138a36'; c.beginPath(); c.arc(512, 1303, 13, 0, 7); c.fill();
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** One face of a filled pouch: flat welded edges, a soft belly, creases near the seams. */
function face(dir: 1 | -1) {
  const nx = 70, ny = 100, g = new THREE.PlaneGeometry(2, 3, nx, ny), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i) / 3 + 0.5;
    const r = 0.055, edge = Math.min(v, 1 - v), round = edge < r ? 1 - 0.13 * (1 - Math.sqrt(1 - (1 - edge / r) ** 2)) : 1;
    const half = (1 - 0.05 * Math.sin(Math.PI * v)) * round * (1 - 0.05 * smooth(0.75, 1, v));
    const a = Math.min(1, Math.abs(u) / 0.93);
    const belly = Math.pow(1 - Math.pow(a, 2.6), 0.75) * smooth(0, 0.2, v) * smooth(1, 0.74, v) * (0.5 - 0.16 * v);
    const crease = (0.016 * Math.sin(v * 46 + u * 5) * smooth(0.45, 0.9, Math.abs(u)) + 0.018 * Math.sin(u * 17) * (smooth(0.68, 0.9, v) + smooth(0.24, 0.08, v))) * (a < 1 ? 1 - a ** 8 : 0);
    p.setXYZ(i, u * half, (v - 0.5) * 3, dir * (belly + crease + 0.006));
    if (dir < 0) uv.setX(i, 1 - uv.getX(i));
  }
  if (dir < 0) { const ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const b = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, b); } }
  g.computeVertexNormals();
  return g;
}

export function buildPouch(id: FlavourId) {
  const g = new THREE.Group();
  const foil = new THREE.MeshPhysicalMaterial({ map: canvasTexture(W, H, c => paint(c, id)), metalness: 0.28, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 1.25 });
  for (const d of [1, -1] as const) { const m = new THREE.Mesh(face(d), foil); m.castShadow = true; g.add(m); }
  const white = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.32, clearcoat: 0.6 });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.3, 32), white); neck.position.y = 1.56;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 40), white); collar.position.y = 1.66;
  const capG = new THREE.CylinderGeometry(0.3, 0.32, 0.42, 96, 6), p = capG.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); const k = (1 + 0.035 * Math.cos(Math.atan2(z, x) * 24)) * (y > 0.17 ? 0.93 : 1); p.setXYZ(i, x * k, y, z * k); }
  capG.computeVertexNormals();
  const cap = new THREE.Mesh(capG, white); cap.position.y = 1.92; cap.castShadow = true;
  g.add(neck, collar, cap);
  return g;
}
