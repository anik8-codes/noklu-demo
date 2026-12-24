'use client';
import { useEffect, useRef, useState } from 'react';
import { prefersCalm } from '@/lib/honk';
import type { AutoScene } from '@/lib/three/autoScene';

type Props = { mode: 'hero' | 'party'; disco?: boolean; name?: string; honks?: number; scrollRef?: { current: ((p: number) => void) | null } };

/** Live 3D auto. A rendered still shows first, and stays if WebGL is unavailable. */
export default function Gulaabo3D({ mode, disco = false, name = '', honks = 0, scrollRef }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<AutoScene | null>(null), now = useRef({ disco, name });
  const [state, setState] = useState<'wait' | 'live' | 'still'>('wait');
  useEffect(() => { now.current = { disco, name }; scene.current?.setDisco(disco); scene.current?.setName(name); }, [disco, name]);
  useEffect(() => { if (honks) scene.current?.hop(); }, [honks]);
  useEffect(() => {
    let gone = false;
    import('@/lib/three/autoScene').then(m => gone ? null : m.createAutoScene(canvas.current!, { mode, ...now.current, calm: prefersCalm(), onReady: () => setState('live') })).then(s => {
      if (!s) return;
      if (gone) return s.dispose();
      scene.current = s; s.setDisco(now.current.disco); s.setName(now.current.name);
      if (scrollRef) scrollRef.current = s.setScroll;
    }).catch(() => { if (!gone) setState('still'); });
    return () => { gone = true; scene.current?.dispose(); scene.current = null; if (scrollRef) scrollRef.current = null; };
  }, [mode, scrollRef]);
  return <div className={`g3d g3d-${mode} ${state}`}>
    {state === 'still' && <img src={disco ? '/render/auto-disco.webp' : '/render/auto.webp'} alt="" />}
    <canvas ref={canvas} key={mode} role="img" aria-label="Gulaabo, the pink NoKlu auto, with three jelly pouches on her roof" />
  </div>;
}
