import { PRICE } from '@/lib/data';

const SHOUTS = ['Pom pom!', 'Hato bhai!', 'Side please!'];

export default function Hero({ disco, honks, onHonk }: { disco: boolean; honks: number; onHonk: () => void }) {
  return (
    <section className={`hero ${disco ? 'disco' : ''}`} data-road="#fff6f0">
      <h1 lang="hi" aria-label="Gulaabo chali"><span className="w1"><b>गुलाबो</b></span> <span className="w2"><b>चली!</b></span></h1>
      <i data-way="1" className="way w-hero" />
      <div className="hero-copy">
        <p>One pink auto is driving jelly across India. Your order keeps her moving.</p>
        <div><a className="btn" href="#jelly">Pre-order for &#8377;{PRICE}</a><a className="link" href="#how">How it works</a></div>
      </div>
      <button className="honk" onClick={onHonk} aria-label="Honk Gulaabo's horn"><span key={honks}>{honks ? SHOUTS[(honks - 1) % SHOUTS.length] : 'Tap to honk'}</span></button>
    </section>
  );
}
