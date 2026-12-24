# NoKlu Bharat Yatra: concept site

Next.js (App Router), React and TypeScript, with three.js for the 3D models and GSAP for scroll animation.

```bash
npm install
npm run dev
```

- `/` is the site. `/states` shows every state side by side.
- `lib/data.ts` holds all names, dates, rewards and prices.
- `lib/three/` builds Gulaabo and the pouches in code. There are no model files.
- `lib/useMotion.ts` holds all scroll animation. It switches off when a visitor asks for reduced motion.
- `public/render/` holds stills used before 3D loads, or if it can't. `tools/render-stills.tsx` is the page that made them; copy it to `app/lab/page.tsx` to use it.
- `app/globals.css` holds the design. Desktop starts at 1000px, tablet at 640px.

Orders, verification and dares are simulated in memory. A refresh resets them, and nothing is saved or sent.
