import * as THREE from 'three';
import { buildAuto } from './auto';
import { disposeAll, fontsReady, makeRenderer, studio } from './kit';

export type AutoScene = { setDisco: (on: boolean) => void; setName: (n: string) => void; setScroll: (p: number) => void; hop: () => void; dispose: () => void };
type Opts = { mode: 'hero' | 'party'; disco: boolean; name: string; calm: boolean; onReady: () => void };

/** The live 3D Gulaabo. "hero" drives in and leaves on scroll, "party" turns on the spot. */
export async function createAutoScene(canvas: HTMLCanvasElement, o: Opts): Promise<AutoScene> {
  await fontsReady();
  const r = makeRenderer(canvas), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 80), auto = buildAuto();
  const env = studio(r, scene);
  const rig = new THREE.Group(); rig.add(auto.root); scene.add(rig);
  auto.setName(o.name); auto.setDisco(o.disco);

  const key = new THREE.DirectionalLight('#fff4e6', 2.4); key.position.set(3, 8, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4 });
  const rim = new THREE.DirectionalLight('#ff9ec4', 1.6); rim.position.set(-6, 3, -4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.ShadowMaterial({ color: '#7a0030', opacity: 0.3 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  rig.add(key, key.target, floor); scene.add(rim);

  // road dashes and exhaust, both driven by distance travelled
  const dashM = new THREE.MeshStandardMaterial({ color: '#fff0df', roughness: 0.8 });
  const dashes = o.mode === 'hero' ? Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.012, 0.11), dashM); m.position.set(i * 2 - 14, 0.006, 1.75); m.receiveShadow = true; rig.add(m); return m; }) : [];
  const puffs = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff3f7', transparent: true, roughness: 1 })); m.userData.o = i / 9; auto.root.add(m); return m; });

  const ro = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    r.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.75 : 2)); r.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  });
  ro.observe(canvas);

  let mx = 0, my = 0, px = 0, py = 0, scroll = 0, eased = 0, visible = true, raf = 0, last = performance.now(), dist = 0, hop = 0;
  const born = last;
  const move = (e: PointerEvent) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; };
  if (!o.calm) window.addEventListener('pointermove', move, { passive: true });
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  io.observe(canvas);

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)), t = (now - born) / 1000; last = now;
    px += (mx - px) * 0.06; py += (my - py) * 0.06; eased += (scroll - eased) * Math.min(1, dt * 9); hop = Math.max(0, hop - dt * 2.4);
    const wide = cam.aspect > 1;
    if (o.mode === 'hero') {
      const k = o.calm ? 1 : Math.min(1, t / 1.7), arrive = 1 - Math.pow(1 - k, 4);
      const leave = eased * eased;
      auto.root.position.set((1 - arrive) * -13 + leave * 15, 0, leave * 1.5);
      auto.root.rotation.y = -0.62 + (1 - arrive) * 0.5 + eased * 0.55 + px * 0.16;
      auto.body.rotation.z = (k < 1 ? -Math.sin(k * Math.PI) * 0.05 : Math.sin(Math.min(1, (t - 1.7) / 0.7) * Math.PI) * -0.035) + leave * 0.05;
      const speed = o.calm ? 0 : 2.2 + eased * 14;
      dist += dt * speed;
      // wide screens: she sits right of centre. Phones: centred and lower.
      const d = wide ? Math.max(14.6, 19 / Math.max(1, cam.aspect / 1.25)) : Math.min(25, 10.6 / cam.aspect + 1.2);
      cam.position.set(px * 0.5, 2.1 - py * 0.35 + eased * 0.8, d); cam.lookAt(0, wide ? 2.75 : 1.9 + d * 0.055, 0);
      rig.position.x = wide ? Math.min(1.5, cam.aspect * 0.8) : 0;
      dashes.forEach((m, i) => { m.position.x = ((((i * 2 - dist) % 28) + 28) % 28) - 14; });
    } else {
      auto.root.rotation.y = -0.6 + (o.calm ? 0 : Math.sin(t * 0.8) * 0.5);
      const far = Math.max(10.4, 11.5 / cam.aspect); cam.position.set(0, 2.3, far); cam.lookAt(0, 1.95, 0); dist += dt * 2;
    }
    auto.tick(t, dist, o.calm ? 0 : 1);
    auto.body.position.y += Math.sin(hop * Math.PI) * 0.45;
    puffs.forEach(m => { const a = (t * 0.75 + m.userData.o) % 1; m.position.set(-2 - a * 1.7, 0.45 + a * 0.7, 0.45 + Math.sin(m.userData.o * 20) * 0.15); m.scale.setScalar(0.35 + a * 1.5); (m.material as THREE.MeshStandardMaterial).opacity = o.calm ? 0 : (1 - a) * 0.75; });
    r.render(scene, cam);
    if (visible && !o.calm) raf = requestAnimationFrame(frame);
  }
  requestAnimationFrame(n => { frame(n); o.onReady(); });
  const redraw = () => { if (o.calm) requestAnimationFrame(frame); };

  return {
    setDisco: on => { auto.setDisco(on); redraw(); }, setName: n => { auto.setName(n); redraw(); }, setScroll: p => { scroll = p; }, hop: () => { hop = 1; },
    dispose: () => { cancelAnimationFrame(raf); visible = false; io.disconnect(); ro.disconnect(); window.removeEventListener('pointermove', move); disposeAll(scene); env.dispose(); r.dispose(); r.forceContextLoss(); },
  };
}
