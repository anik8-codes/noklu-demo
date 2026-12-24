'use client';
import { useState } from 'react';
import type { Dare } from '@/lib/data';

const FILTERS = [['all', 'All'], ['event', 'Events'], ['milestone', 'Milestones']] as const;

export default function DareWall({ dares }: { dares: Dare[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>('all');
  return <>
    <div className="rail"><div>
    <div className="tabs" role="group" aria-label="Filter dares">{FILTERS.map(([k, label]) => <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>)}</div>
    <ul className="wall" tabIndex={0} aria-label="Accepted dares">
      {dares.map((d, i) => (filter === 'all' || d.tag === filter) && <li key={d.text} className={`plate p${i % 4} ${d.tag ?? ''} ${d.mine ? 'mine' : ''}`}>
        <p>{d.text}</p>
        <footer><span>{d.by}, {d.city}</span>{d.tag ? <b>{d.tag === 'event' ? 'Now an event' : 'Now a milestone'}<small>{d.note}</small></b> : <em>Approved</em>}</footer>
      </li>)}
    </ul>
    </div></div>
  </>;
}
