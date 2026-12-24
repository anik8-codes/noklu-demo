import * as THREE from 'three';
import type { FlavourId } from '../data';
import { fontsReady, makeRenderer, studio } from './kit';
import { buildPouch } from './pouch';

type View = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; id: FlavourId; angle: number; vel: number; target: number; visible: boolean; drag: number | null; hover: boolean; offset: number };

/** One WebGL renderer shared by every pouch on the page; each view gets its frame copied in. */
class PouchStage {
  private r = makeRenderer();
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(22, 0.62, 0.1, 40);
  private packs = new Map<FlavourId, THREE.Group>();
  private views = new Set<View>();
  private raf = 0;
  private last = 0;
  constructor() {
    studio(this.r, this.scene, 0.85);
    this.cam.position.set(0, 0.3, 11.6); this.cam.lookAt(0, 0.24, 0);
    const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(3, 5, 6);
    const rim = new THREE.DirectionalLight('#ffffff', 2.4); rim.position.set(-5, 2, -3);
    this.scene.add(key, rim);
  }
  private pack(id: FlavourId) { let p = this.packs.get(id); if (!p) { p = buildPouch(id); this.packs.set(id, p); this.scene.add(p); } return p; }
  add(canvas: HTMLCanvasElement, id: FlavourId, calm: boolean, onReady: () => void) {
    const v: View = { canvas, ctx: canvas.getContext('2d')!, id, angle: calm ? -0.3 : -3.6, vel: 0, target: -0.3, visible: false, drag: null, hover: false, offset: Math.random() * 6 };
    let ready = false;
    const io = new IntersectionObserver(([e]) => { v.visible = e.isIntersecting; if (v.visible) { this.wake(); if (!ready) { ready = true; onReady(); } } }, { threshold: 0.05 });
    io.observe(canvas); this.views.add(v);
    const ac = new AbortController(), on = <K extends keyof HTMLElementEventMap>(k: K, f: (e: HTMLElementEventMap[K]) => void) => canvas.addEventListener(k, f, { signal: ac.signal });
    on('pointerdown', e => { v.drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
    on('pointermove', e => { if (v.drag !== null) { v.vel = (e.clientX - v.drag) * 0.012; v.angle += v.vel; v.drag = e.clientX; } });
    const drop = () => { if (v.drag === null) return; v.drag = null; v.target = -0.3 + Math.round((v.angle + v.vel * 14 + 0.3) / (Math.PI * 2)) * Math.PI * 2; };
    on('pointerup', drop); on('pointercancel', drop); on('pointerenter', () => { v.hover = true; }); on('pointerleave', () => { v.hover = false; });
    return { spin: () => { v.target += Math.PI * 2; this.wake(); }, remove: () => { ac.abort(); io.disconnect(); this.views.delete(v); } };
  }
  private wake() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  private frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000)); this.last = now;
    let any = false;
    for (const v of this.views) {
      if (!v.visible) continue;
      any = true;
      if (v.drag === null) v.angle += (v.target + (v.hover ? 0.55 : 0) - v.angle) * Math.min(1, dt * 3.6);
      const dpr = Math.min(devicePixelRatio, 2), w = Math.round(v.canvas.clientWidth * dpr), h = Math.round(v.canvas.clientHeight * dpr);
      if (!w || !h) continue;
      if (v.canvas.width !== w || v.canvas.height !== h) { v.canvas.width = w; v.canvas.height = h; }
      const s = this.r.getSize(new THREE.Vector2()); if (s.x !== w || s.y !== h) this.r.setSize(w, h, false);
      this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
      const p = this.pack(v.id), t = now / 1000 + v.offset;
      this.packs.forEach(x => { x.visible = x === p; });
      p.rotation.set(Math.sin(t * 0.8) * 0.05, v.angle + Math.sin(t * 0.6) * 0.12, Math.sin(t * 0.7) * 0.035); p.position.y = Math.sin(t * 1.1) * 0.07;
      this.r.render(this.scene, this.cam);
      v.ctx.clearRect(0, 0, w, h); v.ctx.drawImage(this.r.domElement, 0, 0);
    }
    if (any) this.raf = requestAnimationFrame(this.frame);
  };
}
let stage: Promise<PouchStage> | undefined;
export const getPouchStage = () => (stage ??= fontsReady().then(() => new PouchStage()));
