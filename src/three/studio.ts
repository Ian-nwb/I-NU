/** The photo studio: turns a character on a stand, and takes its picture. */
import { AmbientLight, DirectionalLight, HemisphereLight, MeshLambertMaterial, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer, CircleGeometry, Mesh, MeshBasicMaterial } from 'three';
import { cat } from './campus.ts';
import { Kit } from './kit.ts';
import { Character, type FaceId, type Look } from './person.ts';
import { occupy, quiet, ready, settled } from './ready.ts';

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
  closing = setTimeout(close, 30000);
  if (gl !== undefined) return gl;
  try {
    gl = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    gl.outputColorSpace = SRGBColorSpace;
  } catch {
    gl = null;
  }
  return gl;
}

export interface Shot {
  w?: number;
  h?: number;
  face?: FaceId;
  turn?: number;
  close?: number;
  /** Higher or lower. */
  y?: number;
}
/** Everybody has a look. Only the cat is a cat. */
export type Model = Look | 'cat';
const nameOf = (who: Model, shot: Shot) => JSON.stringify([who, shot]);
const cache = new Map<string, string>();
/** The picture, if it was taken before. Empty when this phone cannot take any. */
export const taken = (who: Model, shot: Shot): string | undefined => cache.get(nameOf(who, shot));

/** Somebody, from the chest up. The cat holds still for exactly one picture. */
async function take(who: Model, { w = 240, h = 300, face, turn = 0.12, close: near = 1, y = 0 }: Shot, tries = 3): Promise<string> {
  await quiet();
  const r = hidden();
  if (!r || !tries) return '';
  const scene = new Scene();
  lights(scene);
  const camera = new PerspectiveCamera(24, w / h, 0.1, 20);
  let gone: () => void;
  if (who === 'cat') {
    const k = new Kit();
    cat(k);
    const m = k.bake(material(), false);
    m.rotation.y = 0.25;
    scene.add(m);
    camera.position.set(0, 0.42, 1.5);
    camera.lookAt(0, 0.36, 0);
    gone = () => m.geometry.dispose();
  } else {
    const model = new Character('photo', material(), true, face === undefined ? who : { ...who, face });
    model.group.rotation.y = turn;
    scene.add(model.group);
    const tall = who.wear === 'toga' ? 0.1 : 0;
    camera.position.set(0, 1.3 + tall + y, 3.25 / near);
    camera.lookAt(0, 1.18 + tall + y, 0);
    gone = () => model.dispose();
  }
  r.setPixelRatio(1);
  r.setSize(w, h, false);
  r.setClearColor(0, 0);
  await ready(r, scene, camera);
  if (gl === r) r.render(scene, camera);
  await settled(r);
  gone();
  // Somebody has closed the studio in the meantime, or the phone has forgotten it.
  if (gl !== r || r.getContext().isContextLost()) {
    if (gl === r) close();
    return take(who, { w, h, face, turn, close: near, y }, tries - 1);
  }
  return r.domElement.toDataURL('image/png');
}

interface Order {
  wanted: number;
  picture: Promise<string>;
}
const orders = new Map<string, Order>();
let line: Promise<unknown> = Promise.resolve();
const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
/** Orders a picture. They are taken one after the other. Whoever does not need it any more calls the second one, and then it is not taken. */
export function photo(who: Model, shot: Shot = {}): [picture: Promise<string>, never: () => void] {
  const name = nameOf(who, shot);
  const old = cache.get(name);
  if (old !== undefined) return [Promise.resolve(old), () => undefined];
  let order = orders.get(name);
  if (!order) {
    // The first one lets the campus go ahead. After that, the page gets its turn between two pictures.
    const rest = orders.size ? 0 : 120;
    const mine: Order = {
      wanted: 0,
      picture: line.then(async () => {
        await pause(rest);
        const url = mine.wanted ? await take(who, shot).catch(() => '') : '';
        orders.delete(name);
        // Without 3D there never will be a picture. Anything else may work the next time.
        if (url || gl === null) cache.set(name, url);
        return url;
      }),
    };
    order = mine;
    line = mine.picture;
    orders.set(name, mine);
  }
  order.wanted++;
  return [order.picture, () => void order.wanted--];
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
    this.free = occupy();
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
  }
  private readonly loop = (ms: number) => {
    this.raf = requestAnimationFrame(this.loop);
    if (document.hidden) return;
    if (!this.held) (this.spin *= 0.93), (this.turn += this.spin);
    if (this.who) {
      this.who.group.rotation.y = this.turn;
      this.who.update(ms / 1000, performance.now() / 1000);
    }
    this.renderer.render(this.scene, this.camera);
  };
  private readonly free: () => void;
  show(look: Look, hop = true): void {
    const first = !this.who;
    this.who?.dispose();
    this.who = new Character('you', this.mat, true, look);
    this.scene.add(this.who.group);
    if (hop) this.who.hop();
    if (first)
      void ready(this.renderer, this.scene, this.camera, this.stop.signal).then((yes) => {
        this.free();
        if (yes) this.raf = requestAnimationFrame(this.loop);
      });
  }
  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.stop.abort();
    this.free();
    this.who?.dispose();
    this.renderer.dispose();
  }
}
