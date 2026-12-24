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
export const paintMat = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.14, ...o });

export function rod(a: THREE.Vector3Tuple, b: THREE.Vector3Tuple, r: number, mat: THREE.Material) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 6, 14), mat);
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  m.castShadow = true;
  return m;
}
export const ball = (x: number, y: number, z: number, r: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat); m.position.set(x, y, z); m.castShadow = true; return m; };
/** Free every geometry, material and texture under a scene. */
export function disposeAll(root: THREE.Object3D) {
  root.traverse(o => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const mat of [m.material].flat()) if (mat) { (mat as THREE.MeshStandardMaterial).map?.dispose(); mat.dispose(); }
  });
}
