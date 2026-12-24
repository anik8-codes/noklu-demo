'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import DareBox from '@/components/DareBox';
import DareWall from '@/components/DareWall';
import { Cart, MilestoneHit, Receipt } from '@/components/Overlays';
import ProductCard from '@/components/ProductCard';
import ProgressBar from '@/components/ProgressBar';
import { NextStop, Stops } from '@/components/Route';
import RouteMap from '@/components/RouteMap';
import { DARES, FLAVOURS, MILESTONES } from '@/lib/data';
import './states.css';

const T = 'Get an entire wedding baraat to try the jelly';
const Fig = ({ t, d, c = '', children }: { t: string; d: string; c?: string; children: ReactNode }) => <figure><figcaption><b>{t}</b>{d}</figcaption><div className={`fr ${c}`}>{children}</div></figure>;
const Group = ({ t, d, children }: { t: string; d: string; children: ReactNode }) => <section className="grp"><h2>{t}</h2><p>{d}</p><div className="board">{children}</div></section>;

export default function States() {
  return (
    <div className="states">
      <header><h1>Every state, side by side</h1><p>For the developer. Each frame is 390 px wide and uses the same React components as the site, so the two always match. <Link href="/">Open the site</Link></p></header>

      <Group t="1. Pre-order progress bar" d="Sticks to the top on every scroll position. The tube fills with jelly. Milestones are evenly spaced so the early ones stay readable. Tap the message to open all rewards.">
        <Fig t="Start" d="Zero orders. The first target is already highlighted."><ProgressBar count={0} /></Fig>
        <Fig t="Partway" d="Three milestones hit, 1,000 is active."><ProgressBar count={742} /></Fig>
        <Fig t="One order away" d="The message always says what the next order unlocks."><ProgressBar count={999} cart={1} /></Fig>
        <Fig t="Milestone hit" d="The marker bursts and the message lights up."><ProgressBar count={1000} hit={MILESTONES[3]} /></Fig>
        <Fig t="All done" d="The message turns green. Ordering stays open."><ProgressBar count={5000} /></Fig>
        <Fig t="Opened" d="Every milestone with its number and reward." c="tall"><ProgressBar count={742} open /></Fig>
        <Fig t="Milestone hit, full screen" d="Shown once, to the person whose order crossed the target."><MilestoneHit m={MILESTONES[3]} name="Asha" still /></Fig>
      </Group>

      <Group t="2. Live route map" d="Pink with a tick is visited, Gulaabo marks the current city, yellow is next, outlined is upcoming. Her position is one number: the current city.">
        <Fig t="Following Gulaabo" d="Default on mobile: current and next city." c="dk"><RouteMap at={7} mode="follow" /></Fig>
        <Fig t="All India" d="Default on desktop. Small maps label key cities only." c="dk"><RouteMap at={7} mode="full" /></Fig>
        <Fig t="Between cities" d="When the city updates, she drives the route line." c="dk"><RouteMap at={7} mode="follow" between={0.5} /></Fig>
        <Fig t="Next-city callout" d="City, date and one line." c="pad dk"><NextStop at={7} /></Fig>
        <Fig t="City timeline" d="Visited, current, next and upcoming." c="dk"><Stops at={1} /></Fig>
        <Fig t="Finish line" d="After Kanyakumari." c="pad dk"><NextStop at={15} /></Fig>
      </Group>

      <Group t="3. Product cards" d="One card per flavour. All three add the same assorted box, so cart and sold out apply to all of them together.">
        {FLAVOURS.map(f => <Fig key={f.id} t={`Default: ${f.name}`} d="Drag the pouch to spin it." c=""><ProductCard f={f} /></Fig>)}
        <Fig t="Opened" d="Taste, ingredients and pack size." c=""><ProductCard f={FLAVOURS[0]} open /></Fig>
        <Fig t="Added to cart" d="Quantity and the way to finish." c=""><ProductCard f={FLAVOURS[1]} qty={1} /></Fig>
        <Fig t="Sold out" d="Colour drains out. Can still be opened." c=""><ProductCard f={FLAVOURS[2]} soldOut /></Fig>
      </Group>

      <Group t="4. Dare box" d="One dare per order.">
        <Fig t="Locked" d="With a reason to pre-order." c="pad blue"><DareBox state="locked" /></Fig>
        <Fig t="Verify" d="Order number and phone number." c="pad blue"><DareBox state="verify" creds={{ no: 'GLB-1000', phone: '98765 43210' }} /></Fig>
        <Fig t="Verify, with errors" d="Says what is wrong, next to the field." c="pad blue"><DareBox state="verify" creds={{ no: '1000', phone: '98765' }} errors={{ no: 'It looks like GLB-1000. Check your receipt.', phone: 'Enter the 10-digit number you ordered with.' }} /></Fig>
        <Fig t="Write" d="Your words are the design. Limit is 80." c="pad blue"><DareBox state="write" text={T} /></Fig>
        <Fig t="Sent" d="Waiting for the crew to review." c="pad blue"><DareBox state="sent" text={T} /></Fig>
        <Fig t="Picked" d="Accepted, with the city and date." c="pad blue"><DareBox state="picked" text={T} event={{ city: 'Pune', date: '17 Jan' }} /></Fig>
        <Fig t="Dare wall" d="Accepted dares, tagged as event or milestone." c="pad blue"><DareWall dares={DARES} /></Fig>
      </Group>

      <Group t="Extra: cart and receipt" d="Not in the brief, but it connects the four parts.">
        <Fig t="Cart" d="Simulated checkout."><div className="sheet"><Cart qty={1} /></div></Fig>
        <Fig t="Receipt" d="Gives the order number the dare box asks for."><div className="sheet"><Receipt order={{ no: 'GLB-1000', name: 'Asha', phone: '', qty: 1, rank: 1000 }} /></div></Fig>
      </Group>
    </div>
  );
}
