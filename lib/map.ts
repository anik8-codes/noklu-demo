import { CITIES, LAST } from './data';

export type Cam = { k: number; x: number; y: number };
export type Point = [number, number];
export const VIEW = { w: 390, h: 412 };
export const FULL: Cam = { k: 1, x: 195, y: 206 };

export const proj = (lon: number, lat: number): Point => [(lon - 67) * 11.9 + 6, (38 - lat) * 12.9 + 8];
export const cityPoint = (i: number): Point => proj(CITIES[i].lon, CITIES[i].lat);

/** Camera that frames city i and the one after it. */
export function followCam(i: number): Cam {
  const a = cityPoint(i), b = cityPoint(Math.min(i + 1, LAST));
  const span = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), 18);
  return { k: Math.min(3.6, Math.max(2, 130 / span)), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
}

/** Each road is one quadratic curve, so the auto can follow it with plain maths. */
function control(i: number): Point {
  const [x1, y1] = cityPoint(i), [x2, y2] = cityPoint(i + 1);
  const bend = (i % 2 ? 1 : -1) * 0.14;
  return [(x1 + x2) / 2 - (y2 - y1) * bend, (y1 + y2) / 2 + (x2 - x1) * bend];
}
const r = (n: number) => +n.toFixed(1);
export function roadPath(i: number) {
  const a = cityPoint(i), c = control(i), b = cityPoint(i + 1);
  return `M${r(a[0])} ${r(a[1])}Q${r(c[0])} ${r(c[1])} ${r(b[0])} ${r(b[1])}`;
}
export function pointOnRoad(i: number, t: number): Point {
  const a = cityPoint(i), c = control(i), b = cityPoint(i + 1), u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// Hand-plotted, simplified outline (stylised illustration, full J&K and Ladakh included)
const OUTLINE: Point[] = [[68.2,23.7],[68.8,24.3],[70,24.2],[71,24.4],[70.6,25.6],[70.1,25.9],[70.2,26.6],[69.5,26.8],[69.6,27.2],[70.4,28],[71.9,27.9],[72.4,28.7],[73.4,29.9],[73.9,30.2],[74.6,31],[74.5,31.8],[75.3,32.3],[74.6,32.7],[74,33.1],[73.6,33.2],[73.5,34],[73.4,34.6],[73.8,35],[73.1,35.7],[72.6,36.2],[72.7,36.8],[73.7,36.9],[74.6,37],[75.4,36.9],[76,36.5],[77,36.1],[77.9,35.5],[78.5,35.8],[79.6,35.9],[80.3,35.5],[80.2,34.6],[79.5,34],[78.8,33.5],[79.1,32.9],[79.4,32.5],[78.6,32],[78.8,31.3],[79.6,30.9],[81,30.2],[80.3,29.6],[80.1,28.9],[81.5,28.2],[83.3,27.4],[84.7,27.2],[85.8,26.6],[88,26.4],[88.1,27.8],[88.8,28],[88.9,27.3],[89.8,26.7],[92,26.9],[91.7,27.7],[93,28.4],[94.6,29.2],[96.1,29.4],[97.3,28.3],[97,27.7],[96,27.2],[95.2,26.6],[94.6,25.3],[94.2,24],[93.4,23.9],[93.1,22.2],[92.6,22],[92.3,23.6],[91.5,23.1],[91.2,24.1],[92.2,24.5],[92.4,25.1],[89.9,25.3],[89.8,26],[88.6,26.4],[88.2,25.8],[88.9,25.2],[88.1,24.5],[88.7,23.3],[89,22.1],[88.2,21.6],[87,21.4],[86.9,20.7],[86.3,20],[85.1,19.4],[84.1,18.3],[82.3,16.8],[81.2,15.9],[80.2,15.6],[80.1,14.5],[80.3,13.3],[79.85,12],[79.8,10.3],[79.1,9.7],[78.9,9.3],[78.1,8.6],[77.55,8],[76.9,8.4],[76.25,9.9],[75.7,11.4],[74.8,12.9],[74.4,14.4],[73.8,15.7],[73.2,17.2],[72.8,19],[72.7,20.6],[72.9,21.5],[72.5,22.2],[72.1,21.2],[70.9,20.7],[69.4,21.8],[69,22.3],[70.3,22.9],[69.2,22.8],[68.5,23.3]];

export const INDIA_PATH = (() => {
  const p = OUTLINE.map(([lon, lat]) => proj(lon, lat)), n = p.length;
  const mid = (a: Point, b: Point): Point => [r((a[0] + b[0]) / 2), r((a[1] + b[1]) / 2)];
  let d = `M${mid(p[n - 1], p[0])}`;
  p.forEach((q, i) => { d += `Q${r(q[0])} ${r(q[1])} ${mid(q, p[(i + 1) % n])}`; });
  return d + 'Z';
})();
