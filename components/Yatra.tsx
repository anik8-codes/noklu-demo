'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CITIES, DARE_IDEAS, DARES, DEMO_ORDER, FLAVOURS, LAST, MILESTONES, PRICE, type Flavour, type FlavourId, type Milestone, type Order } from '@/lib/data';
import { honk, prefersCalm } from '@/lib/honk';
import { useMotion } from '@/lib/useMotion';
import { useRails } from '@/lib/useRails';
import DareBox, { type Creds, type DareState } from './DareBox';
import DareWall from './DareWall';
import Hero from './Hero';
import HowItWorks from './HowItWorks';
import { Cart, Dialog, MilestoneHit, Receipt, type Buyer } from './Overlays';
import ProductCard from './ProductCard';
import ProgressBar from './ProgressBar';
import { NextStop, Stops } from './Route';
import RouteMap, { type Trip } from './RouteMap';
import Traveller from './Traveller';

// Waits a beat, so a closing dialog has handed focus back before the page moves.
const go = (id: string) => setTimeout(() => document.getElementById(id)?.scrollIntoView(), 60);
const DEMOS: [string, [string, string][]][] = [
  ['Progress bar', [['Start (0)', 'c0'], ['Partway (742)', 'c742'], ['Milestone hit', 'hit'], ['All done', 'c5000']]],
  ['Map', [['Drive to next city', 'drive'], ['Start in Jammu', 'at0'], ['Finish line', 'at15']]],
  ['Product cards', [['Default', 'pdef'], ['Opened', 'popen'], ['Added', 'padd'], ['Sold out', 'psold']]],
  ['Dare box', [['Locked', 'dlocked'], ['Verify', 'dverify'], ['Write', 'dwrite'], ['Sent', 'dsent'], ['Picked', 'dpicked']]],
];

/** Pouch that arcs from a card into the cart. */
function Flyer({ f, from, onDone }: { f: Flavour; from: DOMRect; onDone: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = document.querySelector('.cart-btn')!.getBoundingClientRect();
    const x = from.left + from.width / 2 - 45, y = from.top + from.height * 0.35, X = b.left - 14, Y = b.top - 26;
    const a = el.current!.animate([
      { transform: `translate(${x}px,${y}px) scale(2)` },
      { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - 10}px) rotate(200deg) scale(1.3)`, offset: 0.55 },
      { transform: `translate(${X}px,${Y}px) rotate(360deg) scale(.25)` },
    ], { duration: 750, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = onDone;
    return () => a.cancel();
  }, [from, onDone]);
  return <div ref={el} className="flyer"><img src={`/render/${f.id}.webp`} alt="" /></div>;
}

/** Page state. Memory only: a refresh resets the demo. The count starts at 999 so one order crosses 1,000. */
export default function Yatra() {
  const [count, setCount] = useState(999);
  const [hit, setHit] = useState<Milestone | null>(null);
  const [party, setParty] = useState<{ m: Milestone; name?: string } | null>(null);
  const [barOpen, setBarOpen] = useState(false);
  const [buyer, setBuyer] = useState('');

  const [at, setAt] = useState(7);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [arrived, setArrived] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [mode, setMode] = useState<'follow' | 'full'>('follow');
  const mapBox = useRef<HTMLDivElement>(null);
  const tripId = useRef(0);

  const [qty, setQtyRaw] = useState(0);
  const [soldOut, setSoldOut] = useState(false);
  const [opened, setOpened] = useState<FlavourId[]>([]);
  const [flyer, setFlyer] = useState<{ f: Flavour; from: DOMRect } | null>(null);
  const [sheet, setSheet] = useState<'cart' | 'receipt' | 'demo' | null>(null);
  const [order, setOrder] = useState<Order | null>(null);

  const [dare, setDare] = useState<DareState>('locked');
  const [creds, setCreds] = useState<Creds>();
  const [text, setText] = useState('');
  const [event, setEvent] = useState<{ city: string; date: string }>();
  const [wall, setWall] = useState(DARES);

  const root = useRef<HTMLDivElement>(null);
  const [honks, setHonks] = useState(0);
  useMotion(root);
  useRails(root);

  const disco = count >= 1000;
  const setQty = (q: number) => setQtyRaw(Math.max(0, Math.min(9, q)));
  const clearFlyer = useCallback(() => setFlyer(null), []);

  /* map */
  const drive = useCallback((to: number) => {
    if (to < 1 || to > LAST) return;
    setSel(null); setAt(to - 1); setTrip({ to, id: ++tripId.current });
  }, []);
  const arrive = useCallback((to: number) => { setAt(to); setTrip(null); setArrived(n => n + 1); }, []);
  const jump = (i: number) => { tripId.current++; setTrip(null); setSel(null); setAt(i); };
  const pickCity = (i: number) => { if (trip) arrive(trip.to); setSel(s => (s === i ? null : i)); setMode('follow'); };
  useEffect(() => {
    const el = mapBox.current!;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setMode('full');
      if (tripId.current === 0) drive(7); // replays the last leg the first time the map is seen
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [drive]);

  /* orders */
  const celebrate = (m: Milestone, name?: string) => {
    setHit(m);
    setTimeout(() => { setParty({ m, name }); honk(); }, prefersCalm() ? 0 : 1100);
  };
  const placeOrder = ({ name, phone }: Buyer) => {
    const rank = count + 1, no = `GLB-${String(rank).padStart(4, '0')}`;
    setOrder({ no, name, phone, qty, rank });
    setCreds({ no, phone }); setDare('verify');
    setQty(0); setCount(rank);
    if (rank === 1000) setBuyer(name);
    const m = MILESTONES.find(x => x.n === rank);
    if (m) { setSheet(null); celebrate(m, name); } else setSheet('receipt');
  };
  const endParty = () => { if (party?.name) setSheet('receipt'); setParty(null); setHit(null); };

  /* dares */
  const verify = (c: Creds) => [order, DEMO_ORDER].some(o => o?.no === c.no && o.phone === c.phone);
  const pickDare = () => {
    const t = text || DARE_IDEAS[1], c = CITIES[Math.min(at + 2, LAST)];
    setText(t); setEvent({ city: c.name, date: c.date }); setDare('picked');
    setWall([{ text: t, by: order?.name ?? 'You', city: c.name, tag: 'event', note: `${c.name}, ${c.date}`, mine: true }, ...DARES]);
  };
  const seeCity = () => { const i = CITIES.findIndex(c => c.name === event?.city); if (i >= 0) { setSel(i); setMode('follow'); go('map-box'); } };

  /* reviewer panel */
  const demo = (k: string) => {
    setSheet(null);
    if (/^c\d/.test(k)) { const n = +k.slice(1); setHit(null); setCount(n); if (n < 1000) setBuyer(''); go('top'); }
    else if (k === 'hit') { setCount(1000); celebrate(MILESTONES[3]); go('top'); }
    else if (k === 'drive') { go('map-box'); drive(at + 1); }
    else if (k.startsWith('at')) { jump(+k.slice(2)); go('map-box'); }
    else if (k[0] === 'p') { setSoldOut(k === 'psold'); setQty(k === 'padd' ? 1 : 0); setOpened(k === 'popen' ? ['pulp'] : []); go('jelly'); }
    else if (k === 'dpicked') { pickDare(); go('dare'); }
    else { if (k === 'dsent') setText(t => t || DARE_IDEAS[1]); if (k === 'dwrite') setText(''); setDare(k.slice(1) as DareState); go('dare'); }
  };

  const city = sel === null ? null : CITIES[sel];
  return (
    <div className="site" id="top" ref={root}>
      <div className="bar-stick"><ProgressBar count={count} hit={hit} cart={qty} open={barOpen} from={0} onToggle={() => setBarOpen(o => !o)} onCart={() => setSheet('cart')} /></div>
      <Traveller root={root} disco={disco} name={buyer} honks={honks} />
      <main>
        <Hero disco={disco} honks={honks} onHonk={() => { honk(); setHonks(n => n + 1); }} />

        <section className="s-cards" id="jelly" aria-labelledby="h-jelly" data-road="#ee1860">
          <i data-way=".34" data-way-sm=".3" className="way w-j1" /><i data-way=".4" className="way w-j2" /><i data-way=".4" className="way w-j3" />
          <div className="head"><h2 id="h-jelly" className="rise"><span>Get the</span> <span>jelly</span></h2><p><b>One box, &#8377;{PRICE}.</b> Six pouches of jelly you drink, two of each flavour. Order from any card.</p></div>
          <div className="rail"><div>
            <div className="cards">
              {FLAVOURS.map(f => <ProductCard key={f.id} f={f} open={opened.includes(f.id)} qty={qty} soldOut={soldOut}
                onFlip={() => setOpened(o => (o.includes(f.id) ? [] : [f.id]))}
                onAdd={el => { if (!prefersCalm()) setFlyer({ f, from: el.getBoundingClientRect() }); setQty(1); }} onQty={setQty} onCart={() => setSheet('cart')} />)}
            </div>
          </div></div>
        </section>

        <section className="s-map" id="map" aria-labelledby="h-map" data-road="#2b0415">
          <i data-way=".3" className="way w-m1" /><i data-way=".3" className="way w-m2" /><i data-way=".3" className="way w-m3" />
          <div className="map-grid">
            <div className="head"><h2 id="h-map" className="rise"><span>Where&apos;s</span> <span>Gulaabo?</span></h2><p>{at === LAST ? 'She made it to Kanyakumari!' : <>Parked in <b>{CITIES[at].name}</b>, stop {at + 1} of {CITIES.length}</>}</p></div>
            <div className="map-box" id="map-box" ref={mapBox}><RouteMap at={at} mode={mode} sel={sel} trip={trip} onArrive={arrive} /></div>
            <div className="map-side">
              <div aria-live="polite"><NextStop key={`${at}-${arrived}`} at={at} /></div>
              <div className="map-tools">
                <div className="seg-ctl"><button aria-pressed={mode === 'follow'} onClick={() => { setSel(null); setMode('follow'); }}>Follow her</button><button aria-pressed={mode === 'full'} onClick={() => { setSel(null); setMode('full'); }}>All India</button></div>
                <button className="link" onClick={() => { go('map-box'); drive(trip?.to ?? Math.max(1, at)); }}>Replay drive</button>
              </div>
            </div>
          </div>
          <div className="rail"><div>
            <p className="city-line" aria-live="polite">{city ? <><b>{city.name}, {city.date}.</b> {city.line}</> : 'Pick a city to see what happens there.'}</p>
            <Stops at={at} sel={sel} onPick={pickCity} />
          </div></div>
        </section>

        <HowItWorks count={count} order={order} dare={dare} onRewards={() => setBarOpen(true)} onDare={() => { if (dare === 'locked') setDare('verify'); go('dare'); }} />

        <section className="s-dare" id="dare" aria-labelledby="h-dare" data-road="#a9dcff">
          <i data-way=".28" data-way-sm=".36" className="way w-d0" /><i data-way=".5" data-way-sm=".4" className="way w-d1" /><i data-way=".4" className="way w-d2" /><i data-way=".4" className="way w-d3" />
          <div className="dare-grid">
            <div className="head"><h2 id="h-dare" className="rise"><span>Dare</span> <span>the crew</span></h2><p>Order a box, enter your order number, and set them one dare. The best ones really happen.</p></div>
            <div className="dare-col" aria-live="polite"><DareBox state={dare} text={text} creds={creds} event={event} focus onState={s => { if (s === 'write') setText(''); setDare(s); }} onVerify={verify} onSend={t => { setText(t); setDare('sent'); }} onSeeCity={seeCity} /></div>
          </div>
          <div className="wall-col" id="wall"><h2 className="wall-head rise"><span>Dares they said yes to</span></h2><DareWall dares={wall} /></div>
        </section>
      </main>
      <footer className="foot" data-road="#ff8db6"><i data-way=".6" data-way-sm=".62" className="way w-f" />
        <p className="foot-logo" aria-label="noklu">{[...'noklu'].map((l, i) => <span key={i} aria-hidden="true">{l}</span>)}</p>
        <div><p>A design concept with placeholder content, not NoKlu&apos;s official store.</p><Link href="/states">See every state side by side</Link></div>
      </footer>

      <button className="demo-btn" onClick={() => setSheet('demo')}>States</button>
      {flyer && <Flyer {...flyer} onDone={clearFlyer} />}
      <Dialog open={sheet !== null} onClose={() => setSheet(null)} label={sheet === 'receipt' ? 'Receipt' : sheet === 'demo' ? 'Preview states' : 'Cart'}>
        <div className="sheet"><button className="x" onClick={() => setSheet(null)} aria-label="Close">&times;</button>
          {sheet === 'cart' && <Cart qty={qty} onQty={setQty} onOrder={placeOrder} onBrowse={() => { setSheet(null); go('jelly'); }} />}
          {sheet === 'receipt' && order && <Receipt order={order} onDare={() => { setSheet(null); go('dare'); }} />}
          {sheet === 'demo' && <><h2>Preview states</h2><p>For the NoKlu team: jump to any state in the brief.</p>
            {DEMOS.map(([title, items]) => <div className="demo-g" key={title}><h3>{title}</h3><div>{items.map(([label, k]) => <button key={k} onClick={() => demo(k)}>{label}</button>)}</div></div>)}
            <p><Link className="link" href="/states">See every state side by side</Link></p></>}
        </div>
      </Dialog>
      <Dialog open={party !== null} onClose={endParty} label="Milestone hit" className="takeover">{party && <MilestoneHit m={party.m} name={party.name} onClose={endParty} />}</Dialog>
    </div>
  );
}
