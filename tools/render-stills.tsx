'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { fontsReady, makeRenderer, studio } from '@/lib/three/kit';
import { buildAuto } from '@/lib/three/auto';
import { buildPouch } from '@/lib/three/pouch';

/** Working page: renders the 3D models to transparent images. Not part of the site. */
export default function Lab() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { void (async () => {
    await fontsReady();
    const r = makeRenderer(ref.current!); 
    const shot = (what: string, w: number, h: number, opt: { ry?: number; disco?: boolean; name?: string; fov?: number; d?: number; y?: number; cy?: number; fun?: number; lean?: number; t?: number; x?: number }) => {
      r.setSize(w, h, false);
      const scene = new THREE.Scene(); studio(r, scene);
      const cam = new THREE.PerspectiveCamera(opt.fov ?? 24, w / h, 0.1, 60); cam.position.set(opt.x ?? 0, opt.cy ?? 2, opt.d ?? 11); cam.lookAt(opt.x ?? 0, opt.y ?? 1.75, 0);
      const key = new THREE.DirectionalLight('#fff4e6', 2.4); key.position.set(3, 7, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); scene.add(key);
      const rim = new THREE.DirectionalLight('#ff9ec4', 1.6); rim.position.set(-6, 3, -4); scene.add(rim);
      let o: THREE.Object3D;
      if (what === 'auto') { const a = buildAuto(); a.setName(opt.name ?? ''); a.setDisco(!!opt.disco); a.root.rotation.y = opt.ry ?? 0; for (let i = 0; i < 60; i++) a.tick((opt.t ?? 1) + i * 0.05, 0, 0, opt.fun ?? 0, opt.lean ?? 0); o = a.root; } else o = buildPouch(what as 'pulp');
      o.rotation.y = opt.ry ?? 0; scene.add(o); r.render(scene, cam);
      return new Promise<Blob>(res => ref.current!.toBlob(b => res(b!), 'image/webp', 0.92));
    };
    Object.assign(window, { shot });
    await shot('auto', 1400, 1000, { ry: -0.6 });
  })(); }, []);
  return <canvas ref={ref} style={{ width: 'min(100vw,140vh)', background: '#ff8db6', display: 'block' }} />;
}
