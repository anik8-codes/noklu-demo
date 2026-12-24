import { useEffect, type RefObject } from 'react';
import { prefersCalm } from './honk';

/**
 * Below 1000px, each .rail stays on screen while vertical scrolling slides its row sideways.
 * The page moves on once the last item has been shown. Swiping the row still works.
 */
export function useRails(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (prefersCalm()) return;
    const narrow = window.matchMedia('(max-width: 999px)');
    const stops = [...root.current!.querySelectorAll<HTMLElement>('.rail')].map(rail => {
      const hold = rail.firstElementChild as HTMLElement, row = hold.querySelector<HTMLElement>('.cards, .wall, .stops')!;
      let top = 0, run = 0, set = 0;
      const start = () => rail.getBoundingClientRect().top + window.scrollY - top;
      const follow = () => {
        if (!run) return;
        row.scrollLeft = Math.max(0, Math.min(run, window.scrollY - start()));
        set = row.scrollLeft;
      };
      // a swipe or a keyboard focus moved the row: bring the page to the matching point
      const swiped = () => {
        if (!run || Math.abs(row.scrollLeft - set) < 2) return;
        set = row.scrollLeft;
        window.scrollTo({ top: start() + set, behavior: 'instant' });
      };
      const measure = () => {
        const bar = document.querySelector('.bar')!.getBoundingClientRect().bottom;
        rail.style.setProperty('--bar', `${bar}px`);
        rail.classList.toggle('on', narrow.matches);
        const h = hold.offsetHeight, vh = window.innerHeight;
        run = narrow.matches ? Math.max(0, row.scrollWidth - row.clientWidth) : 0;
        top = Math.min(vh - h, Math.max(bar, (vh - h) / 2));
        hold.style.top = run ? `${top}px` : '';
        rail.style.height = run ? `${h + run}px` : '';
        follow();
      };
      const size = new ResizeObserver(measure); size.observe(hold);
      const items = new MutationObserver(measure); items.observe(row, { childList: true });
      window.addEventListener('scroll', follow, { passive: true });
      window.addEventListener('resize', measure);
      row.addEventListener('scroll', swiped, { passive: true });
      measure();
      return () => {
        size.disconnect(); items.disconnect();
        window.removeEventListener('scroll', follow); window.removeEventListener('resize', measure); row.removeEventListener('scroll', swiped);
        rail.classList.remove('on'); rail.style.height = hold.style.top = '';
      };
    });
    return () => stops.forEach(stop => stop());
  }, [root]);
}
