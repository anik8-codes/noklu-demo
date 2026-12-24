import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const font = (name: 'modak' | 'yatra' | 'outfit') => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim() || 'sans-serif';
export const fontsReady = () => Promise.all([
  document.fonts.load(`80px ${font('modak')}`, 'noklu'), document.fonts.load(`80px ${font('yatra')}`, 'Gulaabo'), document.fonts.load(`800 40px ${font('outfit')}`, 'JELLY'),
]).catch(() => []);

export function makeRenderer(canvas?: HTMLCanvasElement) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  return r;
}
export function studio(r: THREE.WebGLRenderer, scene: THREE.Scene, intensity = 0.7) {
  const pm = new THREE.PMREMGenerator(r);
  const env = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  pm.dispose();
  scene.environment = env;
  scene.environmentIntensity = intensity;
  return env;
}
export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas');
  el.width = w; el.height = h;
  draw(el.getContext('2d')!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Free every geometry, material and texture under a scene. */
export function disposeAll(root: THREE.Object3D) {
  root.traverse(o => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const mat of [m.material].flat()) if (mat) { (mat as THREE.MeshStandardMaterial).map?.dispose(); mat.dispose(); }
  });
}
