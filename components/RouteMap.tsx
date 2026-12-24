'use client';
import { useEffect, useRef, useState } from 'react';
import { CITIES, LAST } from '@/lib/data';
import { cityPoint, ease, followCam, FULL, INDIA_PATH, pointOnRoad, roadPath, VIEW, type Cam, type Point } from '@/lib/map';
import { prefersCalm } from '@/lib/honk';

export type Trip = { to: number; id: number };
type Props = { at: number; mode: 'follow' | 'full'; sel?: number | null; trip?: Trip | null; onArrive?: (to: number) => void; between?: number };

/** `at` is the only position the backend has to send. Changing city plays the drive along the road. */
export default function RouteMap({ at, mode, sel = null, trip = null, onArrive, between }: Props) {
  const goal = mode === 'full' ? FULL : followCam(sel ?? at);
  const [cam, setCam] = useState<Cam>(goal);
  const camNow = useRef(cam);
  const [ride, setRide] = useState<{ id: number; p: Point; flip: boolean } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [fit, setFit] = useState(1); // keeps pins and labels a readable size on wide maps

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setFit(Math.max(0.55, Math.min(1, VIEW.w / e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { k: gk, x: gx, y: gy } = goal;
  useEffect(() => {
    const from = camNow.current, t0 = performance.now(), ms = prefersCalm() ? 1 : 700;
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.max(0, Math.min(1, (now - t0) / ms)), e = ease(t);
      const c = { k: from.k + (gk - from.k) * e, x: from.x + (gx - from.x) * e, y: from.y + (gy - from.y) * e };
      camNow.current = c;
      setCam(c);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [gk, gx, gy]);

  useEffect(() => {
    if (!trip) return;
    let frame = 0;
    const calm = prefersCalm();
    const timer = setTimeout(() => {
      if (calm) return onArrive?.(trip.to);
      const t0 = performance.now();
      frame = requestAnimationFrame(function step(now) {
        const t = Math.max(0, Math.min(1, (now - t0) / 2200)), p = pointOnRoad(trip.to - 1, ease(t)), q = pointOnRoad(trip.to - 1, Math.min(1, ease(t) + 0.02));
        setRide({ id: trip.id, p, flip: t < 1 && q[0] < p[0] - 0.02 });
        if (t < 1) frame = requestAnimationFrame(step);
        else onArrive?.(trip.to);
      });
    }, calm ? 0 : 750);
    return () => { clearTimeout(timer); cancelAnimationFrame(frame); };
  }, [trip, onArrive]);

  const riding = trip && ride?.id === trip.id ? ride : null;
  const pos = between !== undefined ? pointOnRoad(at, between) : riding ? riding.p : cityPoint(at);
  const s = fit / cam.k;

  return (
    <svg ref={svg} className={`map ${cam.k / fit > 1.45 ? 'zoomed' : ''}`} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={`Route map of India. Gulaabo is in ${CITIES[at].name}.`}>
      <defs><pattern id="dots" width="4.4" height="4.4" patternUnits="userSpaceOnUse"><circle cx="2.2" cy="2.2" r="1.25" /></pattern></defs>
      <g transform={`translate(195 206) scale(${cam.k}) translate(${-cam.x} ${-cam.y})`}>
        <path className="land" d={INDIA_PATH} /><path className="land-dots" d={INDIA_PATH} fill="url(#dots)" />
        <g className="isles"><circle cx="312" cy="342" r="2.6" /><circle cx="314" cy="351" r="2.4" /><circle cx="315" cy="361" r="2" /><circle cx="76" cy="361" r="1.8" /><circle cx="80" cy="371" r="1.6" /></g>
        {CITIES.slice(0, LAST).map((c, i) => <g key={c.name}><path className="seg-bg" d={roadPath(i)} /><path className={`seg ${i < at ? 'done' : 'todo'}`} d={roadPath(i)} /></g>)}
        {CITIES.map((c, i) => {
          const [x, y] = cityPoint(i);
          const state = i < at ? 'visited' : i === at ? 'current' : i === at + 1 ? 'upcoming next' : 'upcoming';
          const key = i === 0 || i === LAST || i === at || i === at + 1 || i === sel;
          return <g key={c.name} className={`pin ${state} ${key ? 'major' : ''}`} transform={`translate(${x} ${y}) scale(${s})`}>
            {i === at && <circle r="17" className="halo" />}
            <circle r={i < at ? 7.5 : i === at ? 9 : i === at + 1 ? 8 : 5} className="dot" />
            {i < at && <path d="M-3.4 .2L-.8 2.9L3.8 -2.8" className="dot-tick" />}
            {i === at + 1 && <circle r="2.6" fill="#2b0415" />}
            <text x={c.side === 'l' ? -13 : 13} y="5" textAnchor={c.side === 'l' ? 'end' : 'start'}>{c.name}</text>
          </g>;
        })}
        <g transform={`translate(${pos[0]} ${pos[1]}) scale(${riding?.flip ? -s : s} ${s})`}><image href="/render/auto-side.webp" x="-33" y="-54" width="66" height="56" /></g>
      </g>
    </svg>
  );
}
