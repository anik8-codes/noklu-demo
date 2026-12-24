import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, type RefObject } from 'react';

/** All scroll-linked motion lives here. With "reduce motion" on, none of it runs and nothing is hidden. */
export function useMotion(root: RefObject<HTMLElement | null>, hero: { current: ((p: number) => void) | null }) {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(0); // slow frames skip ahead instead of leaving text half-faded
    const mm = gsap.matchMedia(root.current!);
    mm.add({ ok: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 1000px)' }, ({ conditions }) => {
      const { ok, wide } = conditions as { ok: boolean; wide: boolean };
      if (!ok) return;
      gsap.from('.hero h1 b', { yPercent: 110, rotate: 5, duration: 1.1, ease: 'expo.out', stagger: 0.12, delay: 0.1 });
      gsap.from('.hero-copy > *, .honk', { y: 30, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 1 });
      gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.4, onUpdate: s => hero.current?.(s.progress) } })
        .fromTo('.hero .w1', { xPercent: 0 }, { xPercent: -45, ease: 'power1.in' }, 0).fromTo('.hero .w2', { xPercent: 0 }, { xPercent: 45, ease: 'power1.in' }, 0)
        .fromTo('.hero-ui', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -50, duration: 0.22, ease: 'none' }, 0.02);
      gsap.fromTo('.mani span', { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.mani', start: 'top 62%', end: 'bottom 72%', scrub: 0.4 } });
      gsap.utils.toArray<HTMLElement>('.rise').forEach(h => gsap.from(h.querySelectorAll('span'), { yPercent: 60, rotate: 4, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: h, start: 'top 88%' } }));
      gsap.from('.land-dots, .land', { opacity: 0, duration: 1.4, scrollTrigger: { trigger: '.map-box', start: 'top 80%' } });
      if (wide) gsap.from('.card', { yPercent: 28, duration: 1.1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.cards', start: 'top 92%' } });
      gsap.from('.truck', { y: 120, rotate: wide ? 5 : 2, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.dare-col', start: 'top 92%' } });
      gsap.from('.wall li', { x: 220, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.wall', start: 'top 92%' } });
      gsap.from('.foot-logo span', { yPercent: 100, duration: 1.1, ease: 'elastic.out(1, 0.6)', stagger: 0.07, scrollTrigger: { trigger: '.foot', start: 'top 70%' } });
    });
    return () => mm.revert();
  }, [root, hero]);
}
