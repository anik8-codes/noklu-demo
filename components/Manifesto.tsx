const LINE = 'One pink auto. Sixteen cities. Twenty-seven days. She only keeps moving if you keep ordering.';

/** Words fill with colour as you scroll through them. */
export default function Manifesto() {
  return <section className="mani"><p>{LINE.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p></section>;
}
