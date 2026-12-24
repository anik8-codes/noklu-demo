const line = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
export const CartIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.5H6.2zM8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" {...line} strokeWidth="2.4" /></svg>;
export const LockIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" {...line} strokeWidth="2.6" /><rect x="4.5" y="10.5" width="15" height="11" rx="2.5" fill="currentColor" /></svg>;
export const TickIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.5 5.5L20.5 6" {...line} strokeWidth="4" /></svg>;
export const ChevronIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" {...line} strokeWidth="3.4" /></svg>;
export const FlipIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18.5 2.5v4.6H14M5.5 21.5v-4.6H10" {...line} strokeWidth="2.4" /></svg>;
