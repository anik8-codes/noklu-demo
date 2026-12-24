'use client';
import { useEffect, useRef } from 'react';
import { CITIES, LAST } from '@/lib/data';
import { prefersCalm } from '@/lib/honk';

export function NextStop({ at }: { at: number }) {
  const next = CITIES[at + 1];
  const name = next?.name ?? 'Kanyakumari!';
  return (
    <article className="next">
      <p className="next-k">{next ? 'Next stop' : 'Yatra complete'}{next && <time>{next.date}</time>}</p>
      <h3 className={name.length > 13 ? 'xl' : name.length > 9 ? 'l' : ''}><span>{name.replace('nanthapuram', 'nantha\u00adpuram')}</span></h3>
      <p>{next?.line ?? '16 cities, 27 days, one very tired auto.'}</p>
    </article>
  );
}

export function Stops({ at, sel = null, onPick }: { at: number; sel?: number | null; onPick?: (i: number) => void }) {
  const list = useRef<HTMLUListElement>(null);
  const focus = sel ?? at;
  useEffect(() => {
    // on narrow screens page scroll moves this row (see useRails), so it must not move itself
    if (window.matchMedia('(max-width: 999px)').matches && !prefersCalm()) return;
    const ul = list.current, li = ul?.children[focus] as HTMLElement | undefined;
    if (ul && li) ul.scrollTo({ left: li.offsetLeft - ul.offsetLeft - (ul.clientWidth - li.clientWidth) / 2, behavior: prefersCalm() ? 'auto' : 'smooth' });
  }, [focus]);
  return (
    <ul className="stops" ref={list} aria-label={`All ${LAST + 1} stops`}>
      {CITIES.map((c, i) => {
        const state = i < at ? 'visited' : i === at ? 'current' : i === at + 1 ? 'upcoming nxt' : 'upcoming';
        return <li key={c.name} className={state}><button aria-pressed={sel === i} onClick={() => onPick?.(i)}><i /><time>{c.date}</time><b>{c.name}</b><em>{i < at ? 'Been there' : i === at ? 'Here now' : i === at + 1 ? 'Next' : 'Coming up'}</em></button></li>;
      })}
    </ul>
  );
}
