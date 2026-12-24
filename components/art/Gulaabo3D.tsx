'use client';
import { useEffect, useRef, useState } from 'react';
import { prefersCalm } from '@/lib/honk';
import type { AutoScene } from '@/lib/three/autoScene';

/** Gulaabo turning on the spot, for the milestone celebration. */
export default function Gulaabo3D({ name = '' }: { name?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'wait' | 'live' | 'still'>('wait');
  useEffect(() => {
    let gone = false, raf = 0, scene: AutoScene | null = null;
    const calm = prefersCalm();
    import('@/lib/three/autoScene').then(m => (gone ? null : m.createAutoScene(canvas.current!, { disco: true, name, calm }))).then(s => {
      if (!s) return;
      if (gone) return s.dispose();
      scene = s;
      const t0 = performance.now();
      raf = requestAnimationFrame(function step(now) {
        const t = (now - t0) / 1000;
        s.draw(now, { heading: -0.6 + (calm ? 0 : Math.sin(t * 0.8) * 0.5), dist: t * 2, lean: 0, tilt: 0.05, speed: 1 });
        setState('live');
        if (!calm) raf = requestAnimationFrame(step);
      });
    }).catch(() => { if (!gone) setState('still'); });
    return () => { gone = true; cancelAnimationFrame(raf); scene?.dispose(); };
  }, [name]);
  return <div className={`g3d ${state}`}>{state === 'still' && <img src="/render/auto-disco.webp" alt="" />}<canvas ref={canvas} role="img" aria-label="Gulaabo with a disco ball on her roof" /></div>;
}
