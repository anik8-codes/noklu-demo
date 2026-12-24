'use client';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { DARE_IDEAS, DEMO_ORDER, MAX_DARE } from '@/lib/data';
import { cleanPhone } from '@/lib/progress';
import { LockIcon } from './art/Icons';

export type DareState = 'locked' | 'verify' | 'write' | 'sent' | 'picked';
export type Creds = { no: string; phone: string };
type Errors = Partial<Record<'no' | 'phone', string>>;

const Truck = ({ children, cls }: { children: ReactNode; cls: string }) => (
  <div className={`truck ${cls}`}><p className="truck-top" aria-hidden="true"><span>Horn</span><b>OK</b><span>Please</span></p><div className="truck-in">{children}</div></div>
);

export function VerifyForm({ initial, initialErrors = {}, onVerify, onDone }: { initial?: Creds; initialErrors?: Errors; onVerify?: (c: Creds) => boolean; onDone?: () => void }) {
  const [no, setNo] = useState(initial?.no ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [err, setErr] = useState<Errors>(initialErrors);
  const form = useRef<HTMLFormElement>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const order = no.trim().toUpperCase(), clean = cleanPhone(phone), bad: Errors = {};
    if (!/^GLB-\d{4,}$/.test(order)) bad.no = 'It looks like GLB-1000. Check your receipt.';
    if (!clean) bad.phone = 'Enter the 10-digit number you ordered with.';
    if (!bad.no && clean && !onVerify?.({ no: order, phone: clean })) bad.no = "That order and phone number don't match. Check both.";
    setErr(bad);
    if (bad.no || bad.phone) form.current?.querySelector<HTMLInputElement>(bad.no ? '[name=order]' : '[name=phone]')?.focus();
    else onDone?.();
  };
  return (
    <form ref={form} onSubmit={submit} noValidate>
      <h3>Show us your ticket</h3><p>Use the order number from your receipt.</p>
      <label>Order number<input name="order" autoComplete="off" autoCapitalize="characters" placeholder="GLB-1000" value={no} onChange={e => setNo(e.target.value)} aria-invalid={!!err.no || undefined} aria-describedby={err.no ? 'err-order' : undefined} /></label>
      {err.no && <p className="err" id="err-order">{err.no}</p>}
      <label>Phone number<input name="phone" type="tel" inputMode="numeric" maxLength={14} autoComplete="tel-national" placeholder="98765 43210" value={phone} onChange={e => setPhone(e.target.value)} aria-invalid={!!err.phone || undefined} aria-describedby={err.phone ? 'err-phone' : undefined} /></label>
      {err.phone && <p className="err" id="err-phone">{err.phone}</p>}
      <button className="btn">Let me dare them</button>
      <button type="button" className="link" onClick={() => { setNo(DEMO_ORDER.no); setPhone(DEMO_ORDER.phone); setErr({}); }}>No order yet? Use the demo one</button>
    </form>
  );
}

function WriteForm({ initial = '', onSend, focus }: { initial?: string; onSend?: (t: string) => void; focus?: boolean }) {
  const [text, setText] = useState(initial);
  const [idea, setIdea] = useState(0);
  const [err, setErr] = useState('');
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (focus) area.current?.focus({ preventScroll: true }); }, [focus]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean.length < 8) { setErr('Give the crew a bit more to work with.'); area.current?.focus(); } else onSend?.(clean);
  };
  const change = (t: string) => { setText(t.replace(/\n/g, ' ')); setErr(''); };
  return (
    <form onSubmit={submit} noValidate>
      <h3>I dare you to</h3>
      <div className="paint-area">
        <textarea ref={area} name="dare" maxLength={MAX_DARE} rows={3} aria-label={`Your dare, up to ${MAX_DARE} characters`} placeholder="type something stupid" value={text} onChange={e => change(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
        <output className={MAX_DARE - text.length <= 10 ? 'low' : ''}>{text.length}/{MAX_DARE}</output>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="row"><button type="button" className="btn ghost" onClick={() => { change(DARE_IDEAS[idea % DARE_IDEAS.length]); setIdea(idea + 1); }}>Give me an idea</button><button className="btn">Send dare</button></div>
      <p className="fine">One line. Legal, kind and doable from an auto.</p>
    </form>
  );
}

type Props = {
  state: DareState; text?: string; creds?: Creds; errors?: Errors; event?: { city: string; date: string }; focus?: boolean;
  onState?: (s: DareState) => void; onVerify?: (c: Creds) => boolean; onSend?: (t: string) => void; onSeeCity?: () => void;
};
export default function DareBox({ state, text = '', creds, errors, event, focus, onState, onVerify, onSend, onSeeCity }: Props) {
  if (state === 'locked') return <Truck cls="t-locked"><div className="lock-card"><span className="lock-ic"><LockIcon /></span><h3>Pehle jelly, phir dare</h3><p>Pre-order a box and you get to dare the crew. The best ones really happen on the road.</p><a className="btn" href="#jelly">Pre-order to unlock</a><button className="link" onClick={() => onState?.('verify')}>I&apos;ve already ordered</button></div></Truck>;
  if (state === 'verify') return <Truck cls="t-verify"><VerifyForm key={creds?.no} initial={creds} initialErrors={errors} onVerify={onVerify} onDone={() => onState?.('write')} /></Truck>;
  if (state === 'write') return <Truck cls="t-write"><WriteForm initial={text} onSend={onSend} focus={focus} /></Truck>;
  if (state === 'sent') return <Truck cls="t-sent"><p className="painted">{text}</p><span className="rubber">Under review</span><h3>The crew is reading it</h3><p>If they pick yours, we&apos;ll text the number on your order.</p><a className="link" href="#wall">See dares that made it</a></Truck>;
  return <Truck cls="t-picked"><p className="painted">{text}</p><span className="rubber ok">Dare accepted</span><h3>They&apos;re actually doing it</h3><p>Now an event in <b>{event?.city}</b> on {event?.date}. Come and watch.</p><div className="row"><button className="btn" onClick={onSeeCity}>See it on the map</button><a className="btn ghost" href="#wall">See the wall</a></div></Truck>;
}
