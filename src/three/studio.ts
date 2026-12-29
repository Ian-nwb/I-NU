/** The photo studio: turns a character on a stand, and takes its picture. */
import { AmbientLight, DirectionalLight, HemisphereLight, MeshLambertMaterial, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer, CircleGeometry, Mesh, MeshBasicMaterial } from 'three';
import { cat } from './campus.ts';
import { Kit } from './kit.ts';
import { Character, type FaceId, type Look } from './person.ts';

const material = () => new MeshLambertMaterial({ vertexColors: true });

function lights(scene: Scene): void {
  scene.add(new HemisphereLight('#ffffff', '#b9c4dd', 1.9), new AmbientLight('#ffffff', 0.35));
  const sun = new DirectionalLight('#fff4e0', 1.7);
  sun.position.set(2.2, 3.4, 4);
  scene.add(sun);
}

let gl: WebGLRenderer | null | undefined;
let closing: ReturnType<typeof setTimeout> | undefined;
/** The studio closes when nobody wants a picture. A phone that comes back from another app may have forgotten everything that was still open. */
function close(): void {
  clearTimeout(closing);
  if (!gl) return;
  gl.dispose();
  gl.forceContextLoss();
  gl = undefined;
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => document.hidden && close());
/** One hidden renderer for all pictures. Null on phones that cannot draw in 3D. */
function hidden(): WebGLRenderer | null {
  clearTimeout(closing);
  closing = setTimeout(close, 2500);
  if (gl !== undefined) return gl;
  try {
    gl = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    gl.outputColorSpace = SRGBColorSpace;
  } catch {
    gl = null;
  }
  return gl;
}
const cache = new Map<string, string>();

/** A picture of somebody, from the chest up. */
export function portrait(look: Look, { w = 240, h = 300, face, turn = 0.12, close = 1, y = 0 }: { w?: number; h?: number; face?: FaceId; turn?: number; close?: number; /** Higher or lower. */ y?: number } = {}): string {
  const key = JSON.stringify([look, w, h, face, turn, close, y]);
  const old = cache.get(key);
  if (old) return old;
  const r = hidden();
  if (!r) return '';
  const scene = new Scene();
  lights(scene);
  const who = new Character('photo', material(), true, face === undefined ? look : { ...look, face });
  who.group.rotation.y = turn;
  scene.add(who.group);
  const tall = look.wear === 'toga' ? 0.1 : 0;
  const camera = new PerspectiveCamera(24, w / h, 0.1, 20);
  camera.position.set(0, 1.3 + tall + y, 3.25 / close);
  camera.lookAt(0, 1.18 + tall + y, 0);
  r.setPixelRatio(1);
  r.setSize(w, h, false);
  r.setClearColor(0, 0);
  r.render(scene, camera);
  const url = r.domElement.toDataURL('image/png');
  who.dispose();
  cache.set(key, url);
  return url;
}

/** The cat holds still for exactly one picture. */
export function kitty(): string {
  const old = cache.get('kitty');
  if (old) return old;
  const r = hidden();
  if (!r) return '';
  const scene = new Scene();
  lights(scene);
  const k = new Kit();
  cat(k);
  const m = k.bake(material(), false);
  m.rotation.y = 0.25;
  scene.add(m);
  const camera = new PerspectiveCamera(24, 1, 0.1, 20);
  camera.position.set(0, 0.42, 1.5);
  camera.lookAt(0, 0.36, 0);
  r.setPixelRatio(1);
  r.setSize(160, 160, false);
  r.setClearColor(0, 0);
  r.render(scene, camera);
  const url = r.domElement.toDataURL('image/png');
  m.geometry.dispose();
  cache.set('kitty', url);
  return url;
}

/** The character maker: drag to turn. */
export class Turntable {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(26, 1, 0.1, 30);
  private readonly mat = material();
  private who: Character | null = null;
  private turn = 0.35;
  private spin = 0;
  private held = false;
  private raf = 0;
  private readonly stop = new AbortController();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    lights(this.scene);
    const floor = new Mesh(new CircleGeometry(0.62, 40), new MeshBasicMaterial({ color: '#0d1430', transparent: true, opacity: 0.13 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.002;
    this.scene.add(floor);
    const on = { signal: this.stop.signal };
    let x = 0;
    canvas.addEventListener('pointerdown', (e) => ((this.held = true), (x = e.clientX), canvas.setPointerCapture(e.pointerId)), on);
    canvas.addEventListener('pointermove', (e) => this.held && ((this.spin = (e.clientX - x) * 0.011), (this.turn += this.spin), (x = e.clientX)), on);
    for (const end of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(end, () => (this.held = false), on);
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      // The whole person has to fit, on wide and on narrow stages.
      const far = Math.max(4.7, 2.6 / Math.min(1, w / h));
      this.camera.position.set(0, 1.25, far);
      this.camera.lookAt(0, 0.86, 0);
      this.camera.updateProjectionMatrix();
    };
    new ResizeObserver(fit).observe(canvas);
    fit();
    const loop = (ms: number) => {
      this.raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      if (!this.held) (this.spin *= 0.93), (this.turn += this.spin);
      if (this.who) {
        this.who.group.rotation.y = this.turn;
        this.who.update(ms / 1000, performance.now() / 1000);
      }
      this.renderer.render(this.scene, this.camera);
    };
    this.raf = requestAnimationFrame(loop);
  }
  show(look: Look, hop = true): void {
    this.who?.dispose();
    this.who = new Character('you', this.mat, true, look);
    this.scene.add(this.who.group);
    if (hop) this.who.hop();
  }
  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.stop.abort();
    this.who?.dispose();
    this.renderer.dispose();
  }
}
