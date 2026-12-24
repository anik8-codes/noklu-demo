'use client';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { FLAVOURS, PRICE, type Milestone, type Order } from '@/lib/data';
import { cleanPhone, fmt } from '@/lib/progress';
import Gulaabo3D from './art/Gulaabo3D';
import { Qty } from './ProductCard';

export function Dialog({ open, onClose, label, className = '', children }: { open: boolean; onClose: () => void; label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return <dialog ref={ref} className={className} aria-label={label} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === ref.current) onClose(); }}>{open && children}</dialog>;
}

export type Buyer = { name: string; phone: string };
export function Cart({ qty, onQty, onOrder, onBrowse }: { qty: number; onQty?: (q: number) => void; onOrder?: (b: Buyer) => void; onBrowse?: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState<Partial<Buyer>>({});
  const form = useRef<HTMLFormElement>(null);
  if (!qty) return <><h2>Your cart is empty</h2><p>Gulaabo has room for one more box.</p><button className="btn wide" onClick={onBrowse}>See the flavours</button></>;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean = cleanPhone(phone), bad: Partial<Buyer> = {};
    if (!name.trim()) bad.name = 'Tell us who to thank.';
    if (!clean) bad.phone = 'Enter a 10-digit Indian mobile number.';
    setErr(bad);
    if (bad.name || !clean) form.current?.querySelector<HTMLInputElement>(bad.name ? '[name=name]' : '[name=phone]')?.focus();
    else onOrder?.({ name: name.trim(), phone: clean });
  };
  return <>
    <h2>Your pre-order</h2>
    <div className="line"><div className="trio" aria-hidden="true">{FLAVOURS.map(f => <img key={f.id} src={`/render/${f.id}.webp`} alt="" />)}</div><div><b>Assorted box of 6</b><span>2 of each flavour</span></div><Qty qty={qty} onQty={onQty} /></div>
    <form ref={form} onSubmit={submit} noValidate>
      <label>First name<input name="name" maxLength={14} autoComplete="given-name" value={name} onChange={e => setName(e.target.value)} aria-invalid={!!err.name || undefined} aria-describedby={err.name ? 'err-name' : undefined} /></label>{err.name && <p className="err" id="err-name">{err.name}</p>}
      <label>Phone number<input name="phone" type="tel" inputMode="numeric" maxLength={14} autoComplete="tel-national" placeholder="98765 43210" value={phone} onChange={e => setPhone(e.target.value)} aria-invalid={!!err.phone || undefined} aria-describedby={err.phone ? 'err-tel' : undefined} /></label>{err.phone && <p className="err" id="err-tel">{err.phone}</p>}
      <button className="btn wide">Pre-order for &#8377;{fmt(qty * PRICE)}</button>
      <p className="fine">Demo checkout. Nothing is charged, saved or sent.</p>
    </form>
  </>;
}

export function Receipt({ order, onDare }: { order: Order; onDare?: () => void }) {
  return <>
    <div className="receipt">
      <p className="r-logo">noklu</p><p className="r-sub">Bharat Yatra pre-order</p>
      <dl><div><dt>Order</dt><dd>{order.no}</dd></div><div><dt>Name</dt><dd>{order.name}</dd></div><div><dt>Assorted box of 6</dt><dd>&times;{order.qty}</dd></div><div className="tot"><dt>Total</dt><dd>&#8377;{fmt(order.qty * PRICE)}</dd></div></dl>
      <p className="r-buyer">You&apos;re pre-order number <b>{fmt(order.rank)}</b></p><div className="barcode" aria-hidden="true" />
    </div>
    <button className="btn wide" onClick={onDare}>Now dare the crew</button><p className="fine">Demo order. Nothing was charged.</p>
  </>;
}

type Bit = { left: number; dx: number; dur: number; delay: number };
function Confetti() {
  const [bits, setBits] = useState<Bit[]>([]);
  useEffect(() => {
    const id = requestAnimationFrame(() => setBits(Array.from({ length: 60 }, () => ({ left: Math.random() * 100, dx: Math.random() * 140 - 70, dur: 2 + Math.random() * 2.4, delay: Math.random() }))));
    return () => cancelAnimationFrame(id);
  }, []);
  const colours = ['#f5ee3d', '#8fd2ff', '#ff8a14', '#fff0df', '#ff3f86'];
  return <div className="confetti" aria-hidden="true">{bits.map((b, i) => <i key={i} style={{ left: `${b.left}%`, background: colours[i % 5], animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, ['--dx' as string]: `${b.dx}px` }} />)}</div>;
}
export function MilestoneHit({ m, name, onClose, still = false }: { m: Milestone; name?: string; onClose?: () => void; still?: boolean }) {
  const mine = name && m.n === 1000;
  return (
    <div className="hitp">{!still && <Confetti />}
      <p className="hit-k">Milestone hit</p><p className="hit-n">{fmt(m.n)}</p>
      {still ? <img className="hit-img" src="/render/auto-disco.webp" alt="" /> : <Gulaabo3D mode="party" disco name={mine ? name : ''} />}
      <h2>{m.reward}!</h2>
      <p className="hit-t">{mine ? `You're buyer number 1,000, ${name}. So the auto has your name on it now.` : 'Everyone who pre-ordered made this happen.'}</p>
      <button className="btn" onClick={onClose}>{name ? 'Show my receipt' : 'Keep rolling'}</button>
    </div>
  );
}
