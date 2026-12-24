export type Way = { x: number; y: number; s: number };
export type Spot = Way & { angle: number };

/** Smooth road through the waypoints. y only ever increases, so one scroll position means one place on the road. */
export function makeRoute(ways: Way[]) {
  const w = [...ways].sort((a, b) => a.y - b.y);
  const at = (y: number): Spot => {
    if (y <= w[0].y) return { ...w[0], angle: -0.62 };
    let i = 0;
    while (i < w.length - 2 && y > w[i + 1].y) i++;
    const a = w[i], b = w[i + 1], h = Math.max(1, b.y - a.y), t = Math.min(1, (y - a.y) / h);
    const e = t * t * (3 - 2 * t), slope = ((b.x - a.x) * 6 * t * (1 - t)) / h;
    return { x: a.x + (b.x - a.x) * e, y: a.y + h * t, s: a.s + (b.s - a.s) * e, angle: -Math.atan2(1, slope * 1.5) };
  };
  let d = `M${w[0].x} ${w[0].y}`;
  for (let i = 1; i < w.length; i++) { const a = w[i - 1], b = w[i], k = (b.y - a.y) / 3; d += `C${a.x} ${a.y + k} ${b.x} ${b.y - k} ${b.x} ${b.y}`; }
  return { at, d, first: w[0].y, last: w[w.length - 1].y };
}
