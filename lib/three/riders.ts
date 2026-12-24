import * as THREE from 'three';
import { buildHand, buildHead, loft, type Face } from './avatar';
import { ball, canvasTexture, font, rod } from './kit';
import { buildPouch } from './pouch';

type Look = Face & { top: string; legs: string; shoes: string; wear: 'hoodie' | 'tee' };
/** NoKlu's two founders. Faces, hair and clothes are all set here. */
const LOOKS: [Look, Look] = [
  // Dyumna: round soft face, big dark glasses, tousled hair, black hoodie
  { skin: '#e2ad87', blush: '#d9694f', lip: '#c2685c', hair: '#17100f', iris: '#3a2013', tall: 1.12, wide: 0.9, taper: 0.17, chin: 0.03, cheek: 0.075, nose: 0.86, noseWide: 1.08, brow: 0.95, eye: 1.08, mouth: 0.46, open: 0.27, style: 'tousled', glasses: true, top: '#26222b', legs: '#4a68b0', shoes: '#fff0df', wear: 'hoodie' },
  // Madhav: longer face, strong jaw and brows, curls under a cap worn backwards
  { skin: '#a8693f', blush: '#93381f', lip: '#94493c', hair: '#120b0a', iris: '#2b160c', tall: 1.22, wide: 0.84, taper: 0.1, chin: 0.09, cheek: 0.035, nose: 1.02, noseWide: 1.02, brow: 1.4, eye: 1.02, mouth: 0.43, open: 0.3, style: 'cap', stubble: 0.16, top: '#fffaf2', legs: '#6f7f4a', shoes: '#ff8a14', wear: 'tee' },
];
const V = THREE.Vector3, { lerp: mix, clamp } = THREE.MathUtils, UP = new V(0, 1, 0);
const HEAD = 0.25, SEAT = 1.11, SIZE = 1.2;

/** Upper arm and forearm that always reach the point they are given. */
function buildArm(look: Look, side: number, grip: boolean, skin: THREE.Material, top: THREE.Material) {
  const root = new THREE.Group(), A = 0.235, B = 0.225, upper = new THREE.Group(), fore = new THREE.Group(), hood = look.wear === 'hoodie';
  upper.add(rod([0, 0, 0], [0, A, 0], hood ? 0.062 : 0.047, hood ? top : skin));
  fore.add(rod([0, 0, 0], [0, B - 0.02, 0], hood ? 0.053 : 0.039, hood ? top : skin));
  if (hood) fore.add(rod([0, B - 0.03, 0], [0, B - 0.012, 0], 0.047, top)); else upper.add(rod([0, 0, 0], [0, A * 0.5, 0], 0.068, top));
  const hand = buildHand(skin, -side, grip); hand.position.y = B - 0.005; hand.scale.setScalar(1.25); fore.add(hand); root.add(upper, fore);
  const d = new V(), bend = new V(), elbow = new V(), roll = new THREE.Quaternion();
  return { root, hand, reach(from: THREE.Vector3, to: THREE.Vector3, pole: THREE.Vector3, twist = 0) {
    d.copy(to).sub(from); const l = clamp(d.length(), 0.08, A + B - 0.004); d.normalize();
    const k = (A * A - B * B + l * l) / (2 * l), h = Math.sqrt(Math.max(0, A * A - k * k));
    bend.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); elbow.copy(from).addScaledVector(d, k).addScaledVector(bend, h);
    upper.position.copy(from); upper.quaternion.setFromUnitVectors(UP, bend.copy(elbow).sub(from).normalize());
    fore.position.copy(elbow); fore.quaternion.setFromUnitVectors(UP, bend.copy(from).addScaledVector(d, l).sub(elbow).normalize()).multiply(roll.setFromAxisAngle(UP, twist));
  } };
}

/** One founder, sitting. The origin is the hip, x is forward. side: which open side of the auto they are on. */
function buildRider(look: Look, side: 1 | -1, seed: number) {
  const root = new THREE.Group(), chest = new THREE.Group(), neck = new THREE.Group(), head = buildHead(look, seed); root.add(chest);
  const fabric = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.86 }), top = fabric(look.top), legs = fabric(look.legs), shoes = fabric(look.shoes);
  for (const z of [-0.09, 0.09]) root.add(rod([0, 0.05, z], [0.36, 0.04, z * 1.1], 0.084, legs), rod([0.36, 0.04, z * 1.1], [0.37, -0.36, z * 1.1], 0.064, legs), rod([0.35, -0.41, z * 1.1], [0.47, -0.42, z * 1.15], 0.055, shoes));
  chest.add(loft([[-0.06, 0.02, 0.02], [-0.05, 0.15, 0.19], [0.1, 0.135, 0.17], [0.26, 0.135, 0.19], [0.37, 0.12, 0.2], [0.43, 0.095, 0.15], [0.465, 0.07, 0.08]], top), rod([-0.005, 0.42, 0], [0.012, 0.55, 0], 0.068, head.skin));
  const print = canvasTexture(256, 256, c => {
    if (look.wear === 'hoodie') { c.fillStyle = '#fff6f0'; c.textAlign = 'center'; c.font = `96px ${font('modak')}`; c.fillText('noklu', 128, 150); return; }
    c.fillStyle = '#e0104f'; c.beginPath(); c.moveTo(128, 205); c.bezierCurveTo(10, 120, 60, 40, 128, 92); c.bezierCurveTo(196, 40, 246, 120, 128, 205); c.fill();
  });
  const chestPrint = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.2, 20, 1, true, Math.PI / 2 - 0.68, 1.36), new THREE.MeshStandardMaterial({ map: print, transparent: true, roughness: 0.85 })); chestPrint.position.set(-0.004, 0.24, 0); chestPrint.scale.z = 1.12; chest.add(chestPrint);
  if (look.wear === 'hoodie') {
    const hood = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.045, 14, 36), top); hood.position.set(-0.03, 0.455, 0); hood.rotation.set(Math.PI / 2, -0.32, 0); hood.scale.set(1, 1.2, 1.15); hood.castShadow = true; chest.add(hood);
    const cord = fabric('#fff6f0'); for (const z of [-0.045, 0.045]) chest.add(rod([0.098, 0.41, z], [0.142, 0.3, z * 1.1], 0.0075, cord));
  } else {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.014, 10, 32), top); collar.position.set(0, 0.458, 0); collar.rotation.set(Math.PI / 2, -0.2, 0); chest.add(collar);
    const steel = new THREE.MeshStandardMaterial({ color: '#d9d9de', metalness: 1, roughness: 0.25 }), pts = [-1, -0.6, 0, 0.6, 1].map(s => new V(0.115 - Math.abs(s) * 0.06 + (1 - s * s) * 0.022, 0.375 + s * s * 0.085, s * 0.075));
    chest.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.005, 6), steel), ball(0.142, 0.362, 0, 0.014, steel));
  }
  neck.position.set(0.015, 0.52, 0); chest.add(neck); head.root.scale.setScalar(HEAD); head.root.position.set(0.02, HEAD * look.tall * 0.86, 0); neck.add(head.root);
  const wave = buildArm(look, side, false, head.skin, top), hold = buildArm(look, -side, true, head.skin, top); root.add(wave.root, hold.root);
  return { root, chest, neck, head, wave, hold };
}

/** Dyumna and Madhav, sharing the front seat and the handlebar. */
export function buildRiders() {
  const root = new THREE.Group();
  const pair = LOOKS.map((look, i) => { const side: 1 | -1 = i ? -1 : 1, r = buildRider(look, side, 11 + i * 40); r.root.scale.setScalar(SIZE); root.add(r.root); return { ...r, side, beat: i * 1.9 }; });
  // Madhav waves a pouch about
  const snack = buildPouch('lychee'); snack.scale.setScalar(0.085); snack.position.set(0.045, 0.09, 0); snack.rotation.y = Math.PI / 2; pair[1].wave.hand.add(snack);

  const from = new V(), to = new V(), pole = new V(), rest = new V(), up = new V();
  let joy = 0, sway = 0, last = 0;
  return {
    root,
    /** fun: 0 chatting, 1 full speed. lean: how far the auto tips into a turn. heading: which way she faces, so they can look at you. */
    tick(t: number, fun: number, lean: number, heading: number) {
      const dt = Math.min(0.05, Math.max(0, t - last)); last = t;
      joy += (fun - joy) * (1 - Math.exp(-dt * (fun > joy ? 7 : 1.6))); // quick to cheer, slow to settle
      sway += (lean - sway) * (1 - Math.exp(-dt * 5));
      const you = Math.atan2(-Math.cos(heading), -Math.sin(heading)), near = clamp(Math.cos(heading) * 2, -1, 1);
      for (const { root: seat, chest, neck, head, wave, hold, side, beat } of pair) {
        const groove = Math.sin(t * 3.2 + beat), out = mix(-0.55, 1, (side * near + 1) / 2), hop = Math.abs(Math.sin(t * 5.5 + beat)) * joy;
        // whoever is further from you scoots forward and leans in, so both faces stay clear
        seat.position.set(0.03 - side * near * 0.12, SEAT + hop * 0.03, side * 0.37);
        chest.rotation.set(-sway * 2.2 + side * (0.05 + joy * 0.11) * out + groove * 0.03, 0, -0.1 - joy * 0.03 + groove * 0.02);
        const chat = side * (0.3 + Math.sin(t * 0.8 + beat) * 0.2), glance = 0.5 + 0.5 * Math.sin(t * 0.55 + beat * 0.6);
        const yaw = clamp(mix(you * 0.8, you * 0.45 + chat * 0.6, glance * (1 - joy * 0.6)), -1.05, 1.05);
        neck.rotation.set(-side * 0.05 + groove * 0.06, yaw, groove * 0.03 + joy * 0.07);
        head.mop.rotation.z = Math.sin(t * 11 + beat) * 0.02 * joy;
        const talk = Math.max(0, Math.sin(t * 7 + beat) * Math.sin(t * 0.8 + beat)) * 0.4;
        head.pose(mix(0.45 + talk, 1, joy), mix(0.45, 1, joy), Math.sin(t * 1.3 + beat * 2) > 0.985 ? 1 : 0, clamp(you - yaw, -0.35, 0.35));
        // inner hand on the shared handlebar
        const shoulder = (s: number) => from.set(0, 0.385, s * 0.175).applyQuaternion(chest.quaternion);
        hold.reach(shoulder(-side), to.set(0.53, 1.46, side * 0.15).sub(seat.position).divideScalar(SIZE), pole.set(0, -1, -side * 0.3), side * 0.3);
        // outer hand: relaxed on the knee, a wave now and then, up in the air at speed
        const hi = Math.max(joy, THREE.MathUtils.smoothstep(Math.sin(t * 0.7 + beat * 1.4), 0.55, 0.85)), flap = Math.sin(t * 8.5 + beat);
        rest.set(0.3, 0.14, side * 0.17); up.set(-0.05 + flap * 0.03, 0.6 + hop * 0.03, side * (0.53 + flap * 0.05));
        wave.reach(shoulder(side), to.copy(rest).lerp(up, hi), pole.set(-0.25, -0.75, side * 0.7), mix(0, you, hi));
      }
    },
  };
}
