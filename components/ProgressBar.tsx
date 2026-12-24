'use client';
import { useEffect, useState } from 'react';
import { MILESTONES, type Milestone } from '@/lib/data';
import { fmt, nextMilestone, progressPct } from '@/lib/progress';
import { CartIcon, ChevronIcon, TickIcon } from './art/Icons';

type Props = { count: number; hit?: Milestone | null; cart?: number; open?: boolean; from?: number; onToggle?: () => void; onCart?: () => void };

/** A tube that fills with jelly as pre-orders come in. */
export default function ProgressBar({ count, hit = null, cart = 0, open = false, from, onToggle, onCart }: Props) {
  const next = nextMilestone(count);
  const target = progressPct(count);
  const [pct, setPct] = useState(from === undefined ? target : progressPct(from));
  useEffect(() => { const id = setTimeout(() => setPct(target), 60); return () => clearTimeout(id); }, [target]);
  const message = hit ? <><b>{fmt(hit.n)} hit!</b> {hit.reward}</>
    : !next ? <><b>All 6 unlocked!</b> India, you did this</>
    : <><b>{fmt(next.n - count)} more</b> {next.n - count === 1 ? 'order' : 'orders'} for: {next.reward}</>;
  return (
    <div className={`bar ${hit ? 'is-hit' : ''} ${next ? '' : 'is-all'} ${open ? 'is-open' : ''}`}>
      <a className="logo" href="#top" aria-label="NoKlu, back to top">noklu</a>
      <div className="prog">
        <button className="msg" onClick={onToggle} aria-expanded={open} aria-label="Show all milestones and rewards"><span>{message}</span><ChevronIcon /></button>
        <div className="tube-wrap">
          <div className="tube" role="progressbar" aria-label="Pre-orders" aria-valuemin={0} aria-valuemax={5000} aria-valuenow={Math.min(count, 5000)}><div className="jelly" style={{ width: `${pct}%` }}><i /><i /><i /><i /></div></div>
          <img className="rider" src="/render/auto-side.webp" alt="" style={{ left: `max(3%, ${pct}%)` }} />
          <ol className="nodes">
            {MILESTONES.map((m, i) => {
              const state = hit === m ? 'hit' : count >= m.n ? 'done' : m === next && !hit ? 'next' : 'todo';
              return <li key={m.n} className={state} style={{ left: `${((i + 1) / MILESTONES.length) * 100}%` }}><i>{(state === 'done' || state === 'hit') && <TickIcon />}</i><span>{fmt(m.n)}</span></li>;
            })}
          </ol>
        </div>
      </div>
      <p className="count"><b>{fmt(count)}</b><span>pre-orders</span></p>
      <button className="cart-btn" onClick={onCart} aria-label={`Cart, ${cart} ${cart === 1 ? 'box' : 'boxes'}`}><CartIcon />{cart > 0 && <i>{cart}</i>}</button>
      <div className="drop" inert={!open}><ol>
        {MILESTONES.map(m => {
          const state = count >= m.n ? 'done' : m === next ? 'next' : 'todo';
          return <li key={m.n} className={state}><b>{fmt(m.n)}</b><span>{m.reward}</span><em>{state === 'done' ? 'Unlocked' : state === 'next' ? `${fmt(m.n - count)} to go` : 'Ahead'}</em></li>;
        })}
      </ol></div>
    </div>
  );
}
