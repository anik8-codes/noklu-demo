'use client';
import { useEffect, useRef, useState } from 'react';
import type { Flavour } from '@/lib/data';
import { prefersCalm } from '@/lib/honk';

/** Glossy pouch you can drag to spin. Falls back to a rendered still. */
export default function Pouch3D({ f, spin = 0 }: { f: Flavour; spin?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null), api = useRef<{ spin: () => void; remove: () => void } | null>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    let gone = false;
    import('@/lib/three/pouchStage').then(m => m.getPouchStage()).then(s => { if (!gone) api.current = s.add(canvas.current!, f.id, prefersCalm(), () => setLive(true)); }).catch(() => {});
    return () => { gone = true; api.current?.remove(); };
  }, [f.id]);
  useEffect(() => { if (spin) api.current?.spin(); }, [spin]);
  return <div className={`p3d ${live ? 'live' : ''}`}><img src={`/render/${f.id}.webp`} alt={`${f.name} pouch, ${f.flavour}`} loading="lazy" draggable={false} /><canvas ref={canvas} aria-hidden="true" /></div>;
}
