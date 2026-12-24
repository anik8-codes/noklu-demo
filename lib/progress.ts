import { MILESTONES } from './data';

export const fmt = (n: number) => n.toLocaleString('en-IN');
export const nextMilestone = (count: number) => MILESTONES.find(m => m.n > count);

/** Milestones are evenly spaced, so 100 and 5,000 are equally easy to read. */
export function progressPct(count: number) {
  let prev = 0;
  for (let i = 0; i < MILESTONES.length; i++) {
    const { n } = MILESTONES[i];
    if (count < n) return ((i + (count - prev) / (n - prev)) / MILESTONES.length) * 100;
    prev = n;
  }
  return 100;
}

const digits = (p: string) => p.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
export const cleanPhone = (p: string) => (/^[6-9]\d{9}$/.test(digits(p)) ? digits(p) : null);
