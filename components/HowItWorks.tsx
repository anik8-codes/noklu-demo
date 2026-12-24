import { PRICE, type Order } from '@/lib/data';
import { fmt, nextMilestone } from '@/lib/progress';
import { TickIcon } from './art/Icons';
import type { DareState } from './DareBox';

type Props = { count: number; order: Order | null; dare: DareState; onRewards: () => void; onDare: () => void };

/** The whole idea in four steps. Each one shows where this visitor is and links to the real thing. */
export default function HowItWorks({ count, order, dare, onRewards, onDare }: Props) {
  const next = nextMilestone(count);
  const sent = dare === 'sent' || dare === 'picked';
  const steps = [
    { title: 'Pre-order a box', done: !!order, now: !order,
      text: order ? `Done. Your order number is ${order.no}.` : `Six pouches for ₹${PRICE}, two of each flavour.`,
      action: order ? null : <a className="btn dark" href="#jelly">Choose your box</a> },
    { title: 'Unlock a reward', done: false, now: false,
      text: next ? `Every order fills the bar at the top. ${fmt(next.n - count)} more ${next.n - count === 1 ? 'unlocks' : 'unlock'}: ${next.reward}.` : 'Every reward is unlocked. India, you did this.',
      action: <button className="link" onClick={onRewards}>See all six rewards</button> },
    { title: 'Dare the crew', done: sent, now: !!order && !sent,
      text: sent ? 'Sent. The crew has your dare.' : 'Your receipt has an order number. It lets you send one dare.',
      action: sent ? null : <button className={order ? 'btn dark' : 'link'} onClick={onDare}>{order ? 'Write your dare' : 'I have an order number'}</button> },
    { title: 'Watch it happen', done: false, now: dare === 'picked',
      text: dare === 'picked' ? 'They picked yours. It is now a stop on the trip.' : 'If they pick your dare, it becomes a real stop on the trip.',
      action: <a className="link" href="#map">See where she is now</a> },
  ];
  return (
    <section className="how" id="how" aria-labelledby="h-how" data-road="#fff6f0">
      <h2 id="h-how" className="rise"><span>How it</span> <span>works</span></h2>
      <ol>
        {steps.map((s, i) => <li key={s.title} className={`${s.done ? 'done' : ''} ${s.now ? 'now' : ''}`}>
          <i data-way=".4" data-way-sm=".42" className="way" />
          <div className="step"><b className="num">{s.done ? <TickIcon /> : i + 1}</b><h3>{s.title}</h3><p>{s.text}</p>{s.action}</div>
        </li>)}
      </ol>
    </section>
  );
}
