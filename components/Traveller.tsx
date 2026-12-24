'use client';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { prefersCalm } from '@/lib/honk';
import { makeRoute } from '@/lib/route';
import type { AutoScene } from '@/lib/three/autoScene';

type Props = { root: RefObject<HTMLElement | null>; disco: boolean; name: string; honks: number };

/**
 * Gulaabo drives the length of the page as you scroll, along a dotted route.
 * The route runs through every [data-way] marker; its value is her size there (1 = hero size).
 * She sits above section backgrounds and below their content (see "layers" in globals.css).
 */
export default function Traveller({ root, disco, name, honks }: Props) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<AutoScene | null>(null);
  const look = useRef({ disco, name }), dirty = useRef(true);
  const [state, setState] = useState<'wait' | 'live' | 'still'>('wait');
  const [road, setRoad] = useState<{ d: string; h: number; stops: [number, string][] }>({ d: '', h: 1, stops: [] });
  useEffect(() => { look.current = { disco, name }; scene.current?.setDisco(disco); scene.current?.setName(name); dirty.current = true; }, [disco, name]);
  useEffect(() => { if (honks) scene.current?.hop(); }, [honks]);

  useEffect(() => {
    const site = root.current!, calm = prefersCalm();
    let gone = false, raf = 0, route = makeRoute([{ x: 0, y: 0, s: 1 }, { x: 0, y: 1, s: 1 }]), size = 0, line = 0.6, docH = 1, key = '';

    const measure = () => {
      const w = document.documentElement.clientWidth, vh = window.innerHeight, top = window.scrollY;
      docH = site.offsetHeight;
      const ways = [...site.querySelectorAll<HTMLElement>('[data-way]')].map(m => { const r = m.getBoundingClientRect(); return { x: r.left, y: r.top + top, s: +m.dataset.way! * (w < 1000 && m.dataset.waySm ? +m.dataset.waySm / +m.dataset.way! : 1) }; });
      size = canvas.current!.clientWidth;
      line = Math.min(0.75, ways[0].y / vh); // height on screen where she rides
      ways[ways.length - 1].y = docH - vh * (1 - line); // the last stop is reached exactly at the page end
      route = makeRoute(ways);
      const next = `${route.d}|${docH}`;
      if (next !== key) {
        key = next;
        const stops = [...site.querySelectorAll<HTMLElement>('[data-road]')].flatMap(e => { const r = e.getBoundingClientRect(); return [[(r.top + top) / docH, e.dataset.road!], [(r.bottom + top) / docH, e.dataset.road!]] as [number, string][]; });
        setRoad({ d: calm ? '' : route.d, h: docH, stops });
      }
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(site);
    window.addEventListener('resize', measure);

    let y = window.scrollY + window.innerHeight * line, heading = -0.62, dist = 0, lean = 0, lastX = 0, last = performance.now();
    const born = last;
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
      const top = window.scrollY, vh = window.innerHeight, goal = calm ? route.first : Math.min(route.last, top + vh * line);
      const before = y;
      y += (goal - y) * (1 - Math.exp(-dt * 6.5));
      y = Math.max(goal - vh * 0.42, Math.min(goal + vh * 0.42, y)); // never lose her on a fast scroll
      if (calm) y = goal;
      const p = route.at(y), moved = Math.hypot(y - before, p.x - lastX) * Math.sign(y - before || 1); lastX = p.x;
      // park at a friendly three-quarter angle at both ends of the trip
      const ends = Math.max(0, 1 - (y - route.first) / (vh * 0.3), 1 - (route.last - y) / (vh * 0.25));
      const want = p.angle + (-0.62 - p.angle) * Math.min(1, ends);
      const turn = (want - heading) * (1 - Math.exp(-dt * 7)); heading += turn;
      lean += (Math.max(-0.12, Math.min(0.12, turn * 1.6)) - lean) * 0.12;
      const speed = Math.min(1.5, Math.abs(moved) / dt / 700);
      dist += (moved / (size * p.s)) * 6.6 + (calm ? 0 : dt * 0.9);
      const intro = calm ? 1 : 1 - Math.pow(1 - Math.min(1, (now - born) / 1700), 4);
      const sx = p.x - (1 - intro) * window.innerWidth * 1.1, sy = y - top, half = (size * p.s) / 2;
      box.current!.style.transform = `translate3d(${sx - size / 2}px,${sy - size / 2}px,0) scale(${p.s})`;
      const seen = sy > -half && sy < vh + half;
      if (seen && (!calm || dirty.current) && scene.current) { scene.current.draw(now, { heading, dist, lean, tilt: Math.min(1, Math.max(0, (1 - p.s) * 1.7)), speed }); dirty.current = false; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    import('@/lib/three/autoScene').then(m => (gone ? null : m.createAutoScene(canvas.current!, { ...look.current, calm }))).then(s => {
      if (!s) return;
      if (gone) return s.dispose();
      scene.current = s; s.setDisco(look.current.disco); s.setName(look.current.name); dirty.current = true;
      requestAnimationFrame(() => setState('live'));
    }).catch(() => { if (!gone) setState('still'); });
    return () => { gone = true; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('resize', measure); scene.current?.dispose(); scene.current = null; };
  }, [root]);

  return <>
    <svg className="road-line" width="100%" height={road.h} aria-hidden="true">
      <defs><linearGradient id="road" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={road.h}>{road.stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient></defs>
      <path d={road.d} stroke="url(#road)" />
    </svg>
    <div className="traveller"><div ref={box} className={`g3d ${state}`}>
      {state === 'still' && <img src={disco ? '/render/auto-disco.webp' : '/render/auto.webp'} alt="" />}
      <canvas ref={canvas} role="img" aria-label="Gulaabo, the pink NoKlu auto, with two friends on the back seat and three jelly pouches on her roof" />
    </div></div>
  </>;
}
