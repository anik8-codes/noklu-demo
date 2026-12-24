import * as THREE from 'three';
import { ball, paintMat, rod } from './kit';
import { buildPouch } from './pouch';

type Look = { skin: string; top: string; legs: string; shoes: string; hair: 'short' | 'curly'; glasses?: boolean; hood?: boolean };

/** Who is on the back seat. Clothes, hair and skin are all set here. */
const LOOKS: [Look, Look] = [
  { skin: '#d79c74', top: '#1f5b49', legs: '#3b4a78', shoes: '#fff0df', hair: 'short', glasses: true, hood: true },
  { skin: '#b97a50', top: '#f5ee3d', legs: '#2036dc', shoes: '#ff8a14', hair: 'curly' },
];
const mix = THREE.MathUtils.lerp;

/** One friend, sitting. The origin is the hip, x is forward. side: which side of the auto they lean out of. */
function buildRider(look: Look, side: 1 | -1) {
  const root = new THREE.Group(), chest = new THREE.Group();
  root.add(chest);
  const cloth = (c: string) => paintMat(c, { clearcoat: 0.1, roughness: 0.75 });
  const skin = paintMat(look.skin, { clearcoat: 0.2, roughness: 0.6 }), top = cloth(look.top), legs = cloth(look.legs), shoes = cloth(look.shoes);
  const hair = paintMat('#1a0d0c', { roughness: 0.55, clearcoat: 0.3 }), white = paintMat('#ffffff', { roughness: 0.4 });

  for (const z of [-0.09, 0.09]) root.add(rod([0, 0.08, z], [0.36, 0.09, z], 0.078, legs), rod([0.36, 0.09, z], [0.4, -0.42, z], 0.062, legs), rod([0.38, -0.52, z], [0.5, -0.53, z], 0.06, shoes));

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.2, 8, 22), top); torso.position.y = 0.24; torso.scale.set(0.88, 1, 1.08); torso.castShadow = true;
  chest.add(torso, rod([0, 0.4, 0], [0.01, 0.47, 0], 0.055, skin));
  if (look.hood) {
    const hood = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.05, 12, 28), top); hood.position.set(-0.03, 0.42, 0); hood.rotation.set(Math.PI / 2, -0.3, 0); hood.castShadow = true;
    chest.add(hood);
    for (const z of [-0.04, 0.04]) chest.add(rod([0.128, 0.38, z], [0.152, 0.27, z], 0.009, white));
  }

  // head, turning from the neck
  const head = new THREE.Group(); head.position.set(0.01, 0.47, 0); chest.add(head);
  const face = new THREE.Group(); face.position.y = 0.15; head.add(face);
  face.add(ball(0, 0, 0, 0.165, skin), ball(0.166, -0.01, 0, 0.022, skin));
  for (const z of [-1, 1]) face.add(ball(-0.005, -0.005, z * 0.163, 0.034, skin));
  const eyes = [-1, 1].map(z => { const e = ball(0.146, 0.03, z * 0.062, 0.021, hair); face.add(e); return e; });
  const brows = [-1, 1].map(z => { const b = rod([0.147, 0.085, z * 0.035], [0.136, 0.088, z * 0.09], 0.009, hair); face.add(b); return b; });
  const mouth = new THREE.Group(); mouth.position.set(0.139, -0.062, 0); mouth.rotation.z = -0.4; face.add(mouth);
  const lips = ball(0, 0, 0, 0.056, paintMat('#6e0f22', { roughness: 0.7, clearcoat: 0.1 })); lips.scale.set(0.35, 0.6, 1);
  const teeth = ball(0.006, 0.018, 0, 0.045, white); teeth.scale.set(0.4, 0.28, 1);
  mouth.add(lips, teeth);
  if (look.glasses) {
    const wire = paintMat('#20161a', { roughness: 0.3 });
    for (const z of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.009, 10, 28), wire); rim.position.set(0.168, 0.03, z * 0.064); rim.rotation.y = Math.PI / 2 - z * 0.16;
      face.add(rim, rod([0.158, 0.035, z * 0.112], [0.01, 0.03, z * 0.17], 0.007, wire));
    }
    face.add(rod([0.174, 0.036, -0.016], [0.174, 0.036, 0.016], 0.007, wire));
  }

  // hair sits in its own group so it can bounce a beat behind the head
  const mop = new THREE.Group(); face.add(mop);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.178, 28, 18, 0, 7, 0, 1.5), hair); cap.rotation.z = 0.5; cap.castShadow = true; mop.add(cap);
  if (look.hair === 'short') {
    for (const [x, y, z, r] of [[0.12, 0.125, -0.07, 0.05], [0.135, 0.125, -0.01, 0.052], [0.125, 0.13, 0.055, 0.05], [0.07, 0.165, 0.02, 0.062], [-0.02, 0.165, 0.05, 0.065], [0, 0.165, -0.06, 0.065]]) mop.add(ball(x, y, z, r, hair));
  } else {
    // a loose spiral of curls over the crown, leaving the face clear
    for (let i = 0; i < 46; i++) {
      const y = 1 - (i / 45) * 1.25, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * q;
      if (x > 0.3 && y < 0.62) continue;
      mop.add(ball(x * 0.176, y * 0.172 + 0.012, Math.sin(a) * q * 0.18, 0.043 + (i % 3) * 0.006, hair));
    }
  }

  // arms: shoulder, then elbow. Built pointing straight out sideways, posed in tick.
  const arm = (s: number) => {
    const shoulder = new THREE.Group(), elbow = new THREE.Group();
    shoulder.position.set(0.01, 0.35, s * 0.15); elbow.position.z = s * 0.2;
    shoulder.add(rod([0, 0, 0], [0, 0, s * 0.2], 0.056, top), elbow);
    elbow.add(rod([0, 0, 0], [0, 0, s * 0.17], look.hood ? 0.05 : 0.04, look.hood ? top : skin), ball(0, 0, s * 0.215, 0.052, skin));
    chest.add(shoulder);
    return { shoulder, elbow };
  };
  return { root, chest, head, mop, eyes, brows, lips, outer: arm(side), inner: arm(-side) };
}

/** Two friends sharing the back seat, one at each open side. */
export function buildRiders() {
  const root = new THREE.Group();
  const pair = LOOKS.map((look, i) => {
    const side = i ? -1 : 1, r = buildRider(look, side);
    r.root.position.set(-0.84, 1.22, side * 0.37); r.root.scale.setScalar(0.93);
    root.add(r.root);
    return { ...r, side, beat: i * 1.9 };
  });
  // the first friend holds a pouch out of the side
  const snack = buildPouch('lychee'); snack.scale.setScalar(0.1); snack.position.set(0.05, 0, 0.32); snack.rotation.set(Math.PI / 2, 0, 0);
  pair[0].outer.elbow.add(snack);

  let joy = 0, sway = 0, last = 0;
  return {
    root,
    /** fun: 0 chatting, 1 full speed. lean: how far the auto is tipping into a turn. */
    tick(t: number, fun: number, lean: number) {
      const dt = Math.min(0.05, Math.max(0, t - last)); last = t;
      joy += (fun - joy) * (1 - Math.exp(-dt * (fun > joy ? 7 : 1.6))); // quick to cheer, slow to settle
      sway += (lean - sway) * (1 - Math.exp(-dt * 5));
      for (const { root: seat, chest, head, mop, eyes, brows, lips, outer, inner, side, beat } of pair) {
        const wave = Math.sin(t * 8.5 + beat), groove = Math.sin(t * 3.2 + beat);
        seat.position.y = 1.22 + Math.abs(Math.sin(t * 5.5 + beat)) * 0.028 * joy;
        // thrown the opposite way to the turn, and leaning out for the breeze at speed
        chest.rotation.set(-sway * 2.2 + side * (0.05 + joy * 0.27) + groove * 0.035, 0, -0.03 + joy * 0.05 + Math.sin(t * 5.5 + beat) * 0.03 * joy);
        // parked: turned to each other, chatting. Moving: eyes on the road.
        head.rotation.set(-side * 0.08 * joy + groove * 0.06, mix(side * (0.28 + Math.sin(t * 0.8 + beat) * 0.25), Math.sin(t * 1.1) * 0.3 - side * 0.2, joy), Math.sin(t * 3.2 + beat) * 0.05 + joy * 0.1);
        mop.rotation.z = Math.sin(t * 11 + beat) * 0.05 * joy + joy * 0.06;
        const blink = Math.sin(t * 1.3 + beat * 2) > 0.985 ? 0.15 : 1;
        eyes.forEach(e => { e.scale.y = blink * mix(1, 0.75, joy); });
        brows.forEach(b => { b.position.y = 0.0865 + joy * 0.022; });
        const talk = Math.max(0, Math.sin(t * 7 + beat) * Math.sin(t * 0.8 + beat)) * 0.3;
        lips.scale.y = mix(0.55 + talk, 1.15, joy); lips.position.y = mix(-talk * 0.02, -0.014, joy);
        // outer arm: resting on the side, then up and waving at the world
        outer.shoulder.rotation.set(side * mix(0.95, -0.35, joy), side * mix(0.1, -0.5, joy), 0);
        outer.elbow.rotation.set(-side * mix(1.7, 0.85 + wave * 0.35, joy), side * mix(0.2, -0.2, joy), 0);
        // inner arm: in the lap, then pumping forward
        inner.shoulder.rotation.set(-side * mix(0.95, 0.15 + wave * 0.12, joy), -side * mix(0.7, 1.1, joy), 0);
        inner.elbow.rotation.set(side * mix(0.5, 1.05 + wave * 0.25, joy), -side * mix(0.6, 0.2, joy), 0);
      }
    },
  };
}
