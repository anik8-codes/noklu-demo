import * as THREE from 'three';
import { buildAuto } from './auto';
import { disposeAll, fontsReady, makeRenderer, studio } from './kit';

/** heading: 0 faces right, -PI/2 faces the viewer, -PI faces left. tilt: 0 eye level, 1 seen from above. */
export type Pose = { heading: number; dist: number; lean: number; tilt: number; speed: number };
export type AutoScene = { draw: (now: number, p: Pose) => void; setDisco: (on: boolean) => void; setName: (n: string) => void; hop: () => void; dispose: () => void };

/** Gulaabo in her own small scene. The caller decides when to draw and which way she faces. */
export async function createAutoScene(canvas: HTMLCanvasElement, o: { disco: boolean; name: string; calm: boolean }): Promise<AutoScene> {
  await fontsReady();
  const r = makeRenderer(canvas), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 80), auto = buildAuto();
  const env = studio(r, scene);
  scene.add(auto.root);
  auto.setName(o.name); auto.setDisco(o.disco);
  const key = new THREE.DirectionalLight('#fff4e6', 2.4); key.position.set(3, 8, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4 });
  const rim = new THREE.DirectionalLight('#ff9ec4', 1.6); rim.position.set(-6, 3, -4);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.1, 48), new THREE.ShadowMaterial({ color: '#3d0018', opacity: 0.32 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(key, rim, floor);
  const puffs = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff3f7', transparent: true, roughness: 1 })); m.userData.o = i / 7; auto.root.add(m); return m; });

  const ro = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  });
  ro.observe(canvas);
  const born = performance.now();
  let last = born, hop = 0;
  return {
    draw(now, p) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)), t = o.calm ? 1 : (now - born) / 1000; last = now;
      hop = Math.max(0, hop - dt * 2.4);
      auto.root.rotation.y = p.heading;
      auto.tick(t, p.dist, o.calm ? 0 : 0.35 + Math.min(1, p.speed), o.calm ? 0 : Math.max(Math.min(1, p.speed * 1.6), hop > 0 ? 1 : 0), p.lean);
      auto.body.position.y += Math.sin(hop * Math.PI) * 0.4;
      auto.body.rotation.x += p.lean;
      const pitch = 0.06 + p.tilt * 0.2, // low enough to see the friends under the roof
        d = 15.5 / Math.min(1, cam.aspect);
      cam.position.set(0, 1.85 + Math.sin(pitch) * d, Math.cos(pitch) * d); cam.lookAt(0, 1.85 - p.tilt * 0.15, 0);
      puffs.forEach(m => { const a = (t * 0.8 + m.userData.o) % 1; m.position.set(-2 - a * 0.9, 0.45 + a * 0.55, 0.45 + Math.sin(m.userData.o * 20) * 0.15); m.scale.setScalar(0.35 + a * 1.2); (m.material as THREE.MeshStandardMaterial).opacity = o.calm ? 0 : (1 - a) * 0.75; });
      r.render(scene, cam);
    },
    setDisco: on => auto.setDisco(on), setName: n => auto.setName(n), hop: () => { hop = 1; },
    dispose: () => { ro.disconnect(); disposeAll(scene); env.dispose(); r.dispose(); r.forceContextLoss(); },
  };
}
