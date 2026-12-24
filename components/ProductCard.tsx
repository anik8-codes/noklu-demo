import { PRICE, type Flavour } from '@/lib/data';
import Pouch3D from './art/Pouch3D';
import { TickIcon } from './art/Icons';

export function Qty({ qty, onQty }: { qty: number; onQty?: (q: number) => void }) {
  return <div className="qty"><button type="button" onClick={() => onQty?.(qty - 1)} aria-label="Remove one box">&minus;</button><b>{qty}</b><button type="button" onClick={() => onQty?.(qty + 1)} aria-label="Add one box">+</button></div>;
}
const Meter = ({ label, value }: { label: string; value: number }) => <div className="meter"><span>{label}</span><i role="img" aria-label={value > 5 ? 'Off the scale' : `${value} out of 5`}><u style={{ width: `${Math.min(value, 5.6) * 20}%` }} /></i></div>;

type Props = { f: Flavour; open?: boolean; qty?: number; soldOut?: boolean; onFlip?: () => void; onAdd?: (el: HTMLElement) => void; onQty?: (q: number) => void; onCart?: () => void };

export default function ProductCard({ f, open = false, qty = 0, soldOut = false, onFlip, onAdd, onQty, onCart }: Props) {
  return (
    <article className={`card ${f.id} ${open ? 'open' : ''} ${soldOut ? 'sold' : ''}`}>
      <header><p>{f.flavour}</p><h3>{f.name.split(' ').map(w => <span key={w}>{w} </span>)}</h3></header>
      <div className="pack"><Pouch3D f={f} spin={open ? 1 : 0} /></div>
      {soldOut && <p className="sold-tag">Sold out</p>}
      <div className="info" inert={!open}>
        <p className="taste">{f.taste}</p>
        <div className="meters"><Meter label="Sweet" value={f.sweet} /><Meter label="Tangy" value={f.tangy} /><Meter label="Masti" value={6} /></div>
        <dl><dt>Made with</dt><dd>{f.ing}</dd><dt>In the box</dt><dd>6 pouches of 150 ml, two of each flavour</dd></dl>
      </div>
      <footer>
        <button className="more" onClick={onFlip} aria-expanded={open}>{open ? 'Close' : "What's inside"}<i /></button>
        {qty && !soldOut
          ? <div className="buy in"><p><TickIcon />In your cart</p><Qty qty={qty} onQty={onQty} /><button className="btn dark" onClick={onCart}>Finish pre-order</button></div>
          : <div className="buy"><p className="price"><b>&#8377;{PRICE}</b><span>{soldOut ? 'every box is taken' : 'box of 6, all flavours'}</span></p><button className="btn" disabled={soldOut} onClick={e => onAdd?.(e.currentTarget.closest('article')!)}>{soldOut ? 'Sold out' : 'Pre-order'}</button></div>}
      </footer>
    </article>
  );
}
