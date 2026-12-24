'use client';
import { useState } from 'react';
import { honk } from '@/lib/honk';
import Gulaabo3D from './art/Gulaabo3D';

const SHOUTS = ['Pom pom!', 'Hato bhai!', 'Side please!'];

export default function Hero({ disco, buyer, scrollRef }: { disco: boolean; buyer: string; scrollRef: { current: ((p: number) => void) | null } }) {
  const [honks, setHonks] = useState(0);
  return (
    <section className={`hero ${disco ? 'disco' : ''}`}>
      <div className="hero-pin">
        <h1 lang="hi" aria-label="Gulaabo chali"><span className="w1"><b>गुलाबो</b></span> <span className="w2"><b>चली!</b></span></h1>
        <Gulaabo3D mode="hero" disco={disco} name={buyer} honks={honks} scrollRef={scrollRef} />
        <div className="hero-ui">
        <div className="hero-copy">
          <p>The NoKlu Bharat Yatra. Jammu to Kanyakumari with a roof full of jelly.</p>
          <a className="btn" href="#jelly">Pre-order the jelly</a>
        </div>
        <button className="honk" onClick={() => { honk(); setHonks(n => n + 1); }} aria-label="Honk Gulaabo's horn"><span key={honks}>{honks ? SHOUTS[(honks - 1) % SHOUTS.length] : 'Tap to honk'}</span></button>
        </div>
      </div>
    </section>
  );
}
