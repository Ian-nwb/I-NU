/**
 * A place to walk around in: a canteen, a field, a train. You tap the floor and walk there, or you tap somebody and talk.
 * What it looks like, and who is there, is written down in sets/.
 */
import {
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  RingGeometry,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import gsap from 'gsap';
import { Kit, roomMaterial, type Glow } from './kit.ts';
import { Character, type FaceId, type Look } from './person.ts';
import { occupy, ready } from './ready.ts';

export type Trick = 'hop' | 'shake' | 'spin' | 'wave' | 'cheer' | 'left' | 'right' | 'rest';
export type Rect = [x0: number, z0: number, x1: number, z1: number];
/** Somebody or something to talk to. */
export interface Actor {
  id: string;
  /** Without a look it is not a person, but something that the set has built. */
  look?: Look;
  thing?: Object3D;
  at: [x: number, z: number, turn: number];
  y?: number;
  sits?: boolean;
  size?: number;
  /** Where one stands to talk. Otherwise it is one step in front. */
  stand?: [x: number, z: number];
  /** How high the name hangs. */
  tall?: number;
  /** Walks from one to the next while nobody wants anything. */
  route?: [x: number, z: number][];
  pace?: number;
  /** Does not look up when somebody comes. */
  still?: boolean;
  ghost?: boolean;
  /** Works, dances, or eats while nobody wants anything. */
  busy?: 'dance' | 'eat' | 'stir';
  /** Where the camera goes, seen from this person: to the side, up, and away. */
  cam?: [side: number, up: number, away: number];
}
export interface Setting {
  floor: Rect;
  blocks: Rect[];
  start: [x: number, z: number, turn: number];
  /** How the camera sees it: angle, how many meters fit into the width of a phone, from how far up, and how far one may turn. */
  eye: { fov: number; wide: number; up: number; yaw?: number; swing: number; /** How far one may look up and down. */ nod?: [down: number, up: number]; low?: number; /** In a narrow place the camera stays closer when somebody talks. */ talk?: number };
  actors: Actor[];
  /** Follows the camera into the depth, but not further than this. */
  keep?: { x: [number, number]; z: [number, number] };
  tick?: (t: number, dt: number) => void;
  /** Something that one can play here. It says how it ended. */
  act?: (what: string) => Promise<string>;
  /** Where the camera stands while that happens. */
  view?: () => { at: [number, number, number]; look: [number, number, number] } | null;
}
/** What a set gets to build itself. */
export interface Workshop {
  scene: Scene;
  mat: MeshLambertMaterial;
  /** Lamps, screens, and everything else that shines by itself. */
  lamp: (color: string) => MeshLambertMaterial;
  night: boolean;
  /** Bakes the shapes and puts them there. */
  put: (k: Kit, at?: [x: number, y: number, z: number], turn?: number, shadows?: boolean) => Mesh;
  /** Words on a board. */
  sign: (text: string, at: [x: number, y: number, z: number], width: number, height: number, look?: { back?: string; ink?: string; size?: number; turn?: number; font?: string; clear?: boolean; bend?: number }) => Mesh;
  me: { x: number; z: number; busy: boolean };
  /** People who are only here today: the professors of this term. */
  cast: { id: string; look: Look; sign: string }[];
  who: (id: string) => Character | undefined;
  /** Something that was said before, as luz.gone. */
  told: (what: string) => boolean;
  /** Puts the student somewhere else. */
  stand: (x: number, z: number, turn: number) => void;
  /** An announcement for everybody. */
  news: (text: string) => void;
  noise: (what: string, speed?: number) => void;
  shout: (text: string, at: Vector3) => void;
}
export type MakeSet = (w: Workshop) => Setting;

const CELL = 0.25;
const ROOM = 0.27;
const SPEED = 2.5;

/** Where one can stand, and how one gets there. */
export class Ground {
  private readonly nx: number;
  private readonly nz: number;
  private readonly full: Uint8Array;
  constructor(
    private readonly floor: Rect,
    blocks: Rect[],
  ) {
    const [x0, z0, x1, z1] = floor;
    this.nx = Math.max(1, Math.floor((x1 - x0) / CELL) + 1);
    this.nz = Math.max(1, Math.floor((z1 - z0) / CELL) + 1);
    this.full = new Uint8Array(this.nx * this.nz);
    for (const [a, b, c, d] of blocks)
      for (let j = 0; j < this.nz; j++)
        for (let i = 0; i < this.nx; i++) {
          const x = x0 + i * CELL;
          const z = z0 + j * CELL;
          if (x > Math.min(a, c) - ROOM && x < Math.max(a, c) + ROOM && z > Math.min(b, d) - ROOM && z < Math.max(b, d) + ROOM) this.full[j * this.nx + i] = 1;
        }
  }
  private cell(x: number, z: number): [number, number] {
    const [x0, z0] = this.floor;
    return [Math.max(0, Math.min(this.nx - 1, Math.round((x - x0) / CELL))), Math.max(0, Math.min(this.nz - 1, Math.round((z - z0) / CELL)))];
  }
  private spot(i: number): [number, number] {
    return [this.floor[0] + (i % this.nx) * CELL, this.floor[1] + Math.floor(i / this.nx) * CELL];
  }
  free(x: number, z: number): boolean {
    const [x0, z0, x1, z1] = this.floor;
    if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) return false;
    const [i, j] = this.cell(x, z);
    return !this.full[j * this.nx + i];
  }
  /** The closest place where nothing stands. */
  nearest(x: number, z: number): [number, number] {
    const [i, j] = this.cell(x, z);
    if (!this.full[j * this.nx + i]) return this.spot(j * this.nx + i);
    let best = -1;
    let far = Infinity;
    for (let n = 0; n < this.full.length; n++) {
      if (this.full[n]) continue;
      const d = ((n % this.nx) - i) ** 2 + (Math.floor(n / this.nx) - j) ** 2;
      if (d < far) (far = d), (best = n);
    }
    return best < 0 ? [x, z] : this.spot(best);
  }
  private clear(a: [number, number], b: [number, number]): boolean {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = 0; s <= d; s += CELL / 2) if (!this.free(a[0] + ((b[0] - a[0]) * s) / (d || 1), a[1] + ((b[1] - a[1]) * s) / (d || 1))) return false;
    return true;
  }
  /** The way from here to there, as few corners as possible. Null if there is none. */
  way(from: [number, number], to: [number, number]): [number, number][] | null {
    const goal = this.nearest(...to);
    const start = this.nearest(...from);
    if (this.clear(start, goal)) return [goal];
    const [gi, gj] = this.cell(...goal);
    const [si, sj] = this.cell(...start);
    const end = gj * this.nx + gi;
    const first = sj * this.nx + si;
    const cost = new Float32Array(this.full.length).fill(Infinity);
    const back = new Int32Array(this.full.length).fill(-1);
    const heap: [number, number][] = [[0, first]];
    cost[first] = 0;
    while (heap.length) {
      const [, n] = heap.shift()!;
      if (n === end) break;
      const i = n % this.nx;
      const j = (n - i) / this.nx;
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          const [a, b] = [i + di, j + dj];
          if ((!di && !dj) || a < 0 || b < 0 || a >= this.nx || b >= this.nz || this.full[b * this.nx + a]) continue;
          // Nobody walks through the corner of a table.
          if (di && dj && (this.full[j * this.nx + a] || this.full[b * this.nx + i])) continue;
          const m = b * this.nx + a;
          const c = cost[n]! + (di && dj ? 1.414 : 1);
          if (c >= cost[m]!) continue;
          cost[m] = c;
          back[m] = n;
          const rank = c + Math.hypot(a - gi, b - gj);
          let at = heap.length;
          while (at && heap[at - 1]![0] > rank) at--;
          heap.splice(at, 0, [rank, m]);
        }
    }
    if (back[end] === -1) return null;
    const all: [number, number][] = [];
    for (let n = end; n !== -1; n = back[n]!) all.unshift(this.spot(n));
    // Straight on, as long as one can see where one is going.
    const short: [number, number][] = [];
    let here = start;
    for (let i = 0; i < all.length; ) {
      let k = all.length - 1;
      while (k > i && !this.clear(here, all[k]!)) k--;
      short.push((here = all[k]!));
      i = k + 1;
    }
    return short;
  }
}

/** Where somebody is right now. Things that do not move are where the plan says. */
const where = ({ spec, body }: Walker): Vector3 => (spec.look || spec.thing ? body.position : new Vector3(spec.at[0], spec.y ?? 0, spec.at[1]));

interface Walker {
  spec: Actor;
  who: Character | null;
  body: Object3D;
  tall: number;
  /** How high the feet are. */
  base: number;
  /** Where the way goes on. */
  leg: number;
  wait: number;
  turn: number;
}
interface Ears {
  /** A finger landed on somebody. */
  tap: (id: string) => void;
  /** We stand in front of somebody. */
  arrive: (id: string) => void;
  walk?: () => void;
  news?: (text: string) => void;
  noise?: (what: string, speed?: number) => void;
  shout?: (text: string, x: number, y: number) => void;
  /** Everything can be drawn now. */
  open?: () => void;
}

/** The smaller way around. */
const angle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const soft = (rate: number, dt: number): number => 1 - Math.exp(-rate * dt);

export function words(text: string, w: number, h: number, { back = '#ffffff', ink = '#161d33', size = 48, font = 'Besley Variable', clear = false }: { back?: string; ink?: string; size?: number; font?: string; clear?: boolean } = {}): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  const paint = () => {
    const c = canvas.getContext('2d')!;
    c.clearRect(0, 0, w, h);
    if (!clear) {
      const [a, b] = back.split(' ');
      c.fillStyle = a!;
      c.fillRect(0, 0, w, h);
      if (b) (c.fillStyle = b), c.fillRect(w / 2, 0, w / 2, h);
    }
    c.font = `800 ${size}px "${font}", sans-serif`;
    c.fillStyle = ink;
    c.textBaseline = 'middle';
    const lines = text.split('\n');
    lines.forEach((line, i) => {
      const y = h / 2 + (i - (lines.length - 1) / 2) * size * 1.28 + size * 0.05;
      const [left, right] = line.split('\t');
      c.textAlign = right === undefined ? 'center' : 'left';
      c.fillText(left!, right === undefined ? w / 2 : size * 0.7, y, w - size * 0.6);
      if (right !== undefined) (c.textAlign = 'right'), c.fillText(right, w - size * 0.7, y);
    });
    t.needsUpdate = true;
  };
  paint();
  // The first picture may be painted before the font is there.
  void document.fonts.load(`800 ${size}px "${font}"`).then(paint, () => undefined);
  return t;
}

export class PlaceWorld {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly set: Setting;
  private readonly ground: Ground;
  private readonly people = new Map<string, Walker>();
  private readonly spots: Mesh[] = [];
  private readonly tags = new Map<string, { el: HTMLElement; half: number }>();
  private readonly me: Character;
  private readonly sun: DirectionalLight;
  private readonly here: { x: number; z: number; busy: boolean };
  private readonly mark: Mesh;
  private readonly stop = new AbortController();
  private readonly keys = new Set<string>();
  private readonly old: { dispose: () => void }[] = [];
  private path: [number, number][] = [];
  private then: string | null = null;
  private with: string | null = null;
  private yaw = 0;
  private lift = 0;
  private held = false;
  private raf = 0;
  private last = 0;
  private paused = false;
  private size: [w: number, h: number] = [1, 1];
  private room: [top: number, bottom: number] = [0, 0];
  private cover = 0;
  private readonly eye = new Vector3();
  private readonly look = new Vector3();
  private fresh = true;
  private slow = 0;
  private count = 0;
  private marked = -9;

  constructor(
    canvas: HTMLCanvasElement,
    make: MakeSet,
    { look, night, on, cast = [], told = () => false, still = false }: { look: Look; night: boolean; on: Ears; cast?: Workshop['cast']; told?: Workshop['told']; /** For pictures: nobody moves, and it keeps what it has drawn. */ still?: boolean },
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: still });
    this.free = occupy();
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    const mat = new MeshLambertMaterial({ vertexColors: true });
    this.old.push(mat);
    this.here = { x: 0, z: 0, busy: false };

    this.sun = new DirectionalLight();
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);

    const shop: Workshop = {
      scene: this.scene,
      mat,
      night,
      me: this.here,
      cast,
      told,
      stand: (x, z, turn) => {
        this.me.group.position.set(x, 0, z);
        this.me.group.rotation.y = turn;
        this.path = [];
      },
      lamp: (color) => {
        const glow: Glow = { value: new Color(color) };
        const m = roomMaterial(glow);
        this.old.push(m);
        return m;
      },
      put: (k, [x, y, z] = [0, 0, 0], turn = 0, shadows = true) => {
        const m = k.bake(mat, shadows);
        m.position.set(x, y, z);
        m.rotation.y = turn;
        this.scene.add(m);
        return m;
      },
      sign: (text, [x, y, z], width, height, { back, ink, size, turn = 0, font, clear, bend = 0 } = {}) => {
        const dots = Math.min(320, 640 / width);
        const map = words(text, Math.round(width * dots), Math.round(height * dots), { back, ink, size: (size ?? height * 0.62) * dots, font, clear });
        const material = new MeshBasicMaterial({ map, transparent: !!clear, color: night ? '#d5d9ea' : '#ffffff' });
        const m = new Mesh(new PlaneGeometry(width, height), material);
        this.old.push(map, material);
        m.position.set(x, y, z);
        m.rotation.set(bend, turn, 0, 'YXZ');
        this.scene.add(m);
        return m;
      },
      who: (id) => this.people.get(id)?.who ?? undefined,
      news: (text) => on.news?.(text),
      noise: (what, speed) => on.noise?.(what, speed),
      shout: (text, at) => {
        const [x, y] = this.onScreen(at);
        on.shout?.(text, x, y);
      },
    };
    this.set = make(shop);
    this.set.eye.talk ??= 1.4;
    this.camera = new PerspectiveCamera(this.set.eye.fov, 1, 0.1, 140);
    this.ground = new Ground(this.set.floor, [...this.set.blocks, ...this.set.actors.filter((a) => !a.route && !a.thing).map(({ at: [x, z] }): Rect => [x - 0.16, z - 0.16, x + 0.16, z + 0.16])]);

    for (const spec of this.set.actors) {
      let who: Character | null = null;
      let body: Object3D;
      if (spec.look) {
        const skin = spec.ghost ? new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.72, emissive: '#3b4668' }) : mat;
        who = new Character(spec.id, skin, !spec.sits, spec.look, !spec.sits);
        body = who.group;
        body.scale.setScalar(spec.size ?? 1);
        this.scene.add(body);
        body.position.set(spec.at[0], spec.y ?? 0, spec.at[1]);
        body.rotation.y = spec.at[2];
      } else body = spec.thing ?? new Group();
      const tall = spec.tall ?? 1.92 * (spec.size ?? 1);
      this.people.set(spec.id, { spec, who, body, tall, base: spec.thing ? spec.thing.position.y : (spec.y ?? 0), leg: 0, wait: 1 + Math.random() * 3, turn: spec.at[2] });
      const hit = new Mesh(new BoxGeometry(0.9, tall, 0.9), new MeshBasicMaterial({ visible: false }));
      hit.userData.id = spec.id;
      this.scene.add(hit);
      this.spots.push(hit);
    }

    this.me = new Character('me', mat, true, { ...look, face: look.face === 6 ? 3 : look.face, extra: [...look.extra.filter((x) => x !== 'lace'), 'lace'] }, true);
    const [x, z, turn] = this.set.start;
    this.me.group.position.set(x, 0, z);
    this.me.group.rotation.y = turn;
    this.scene.add(this.me.group);

    const ring = new RingGeometry(0.2, 0.28, 28).rotateX(-Math.PI / 2);
    this.mark = new Mesh(ring, new MeshBasicMaterial({ color: '#f2b71f', transparent: true, depthWrite: false }));
    this.mark.position.y = 0.03;
    this.mark.visible = false;
    this.scene.add(this.mark);

    this.hands(canvas, on);
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      this.renderer.setSize(w, h, false);
      this.size = [w, h];
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.fresh = true;
    };
    new ResizeObserver(fit).observe(canvas);
    fit();
    this.arrived = on.arrive;
    this.walked = on.walk;
    void ready(this.renderer, this.scene, this.camera, this.stop.signal).then((yes) => {
      this.free();
      if (!yes) return;
      on.open?.();
      this.raf = requestAnimationFrame(this.loop);
    });
  }
  private readonly free: () => void;
  private readonly arrived: (id: string) => void;
  private readonly walked?: () => void;

  /** Everything a finger or a keyboard can do. */
  private hands(canvas: HTMLCanvasElement, on: Ears): void {
    const opts = { signal: this.stop.signal };
    let [x, y, moved] = [0, 0, 0];
    canvas.addEventListener('pointerdown', (e) => ((this.held = true), (x = e.clientX), (y = e.clientY), (moved = 0)), opts);
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (!this.held || this.with) return;
        const { swing, nod = [-0.16, 0.34] } = this.set.eye;
        this.yaw = Math.max(-swing, Math.min(swing, this.yaw + (x - e.clientX) * 0.006));
        this.lift = Math.max(nod[0], Math.min(nod[1], this.lift + (e.clientY - y) * 0.003));
        moved += Math.abs(e.clientX - x) + Math.abs(e.clientY - y);
        [x, y] = [e.clientX, e.clientY];
      },
      opts,
    );
    const ray = new Raycaster();
    const floor = new Plane(new Vector3(0, 1, 0), 0);
    addEventListener(
      'pointerup',
      (e) => {
        const was = this.held;
        this.held = false;
        if (!was || moved > 10 || e.target !== canvas || this.with) return;
        const r = canvas.getBoundingClientRect();
        ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.camera);
        const id = ray.intersectObjects(this.spots)[0]?.object.userData.id as string | undefined;
        if (id) return on.tap(id);
        const p = ray.ray.intersectPlane(floor, new Vector3());
        if (p) this.walk(p.x, p.z);
      },
      opts,
    );
    addEventListener('pointercancel', () => (this.held = false), opts);
    const steer = /^(Arrow(Up|Down|Left|Right)|Key[WASD])$/;
    addEventListener('keydown', (e) => steer.test(e.code) && !this.with && !this.paused && (this.keys.add(e.code), e.preventDefault()), opts);
    addEventListener('keyup', (e) => this.keys.delete(e.code), opts);
    addEventListener('blur', () => this.keys.clear(), opts);
  }

  /** A name that hangs over somebody. The page makes it, this moves it. */
  tag(id: string, el: HTMLElement | null): void {
    if (el) this.tags.set(id, { el, half: el.offsetWidth / 2 });
    else this.tags.delete(id);
  }
  /** How much of the picture is covered, at the top and at the bottom. */
  leave(top: number, bottom: number): void {
    this.room = [top, bottom];
  }
  pause(yes: boolean): void {
    this.paused = yes;
    this.keys.clear();
  }
  private walk(x: number, z: number): void {
    const way = this.ground.way([this.me.group.position.x, this.me.group.position.z], [x, z]);
    if (!way) return;
    this.path = way;
    this.then = null;
    const [a, b] = way.at(-1)!;
    this.mark.position.set(a, this.mark.position.y, b);
    this.marked = performance.now() / 1000;
    this.walked?.();
  }
  /** Where one stands to talk to somebody. */
  private front(p: Walker): [number, number] {
    const { x, z } = where(p);
    if (p.spec.stand) return p.spec.stand;
    if (p.spec.route || p.spec.thing) {
      // Whoever walks around stops where they are. One stands on the side one comes from.
      const me = this.me.group.position;
      const d = Math.hypot(me.x - x, me.z - z) || 1;
      return [x + ((me.x - x) / d) * 1.05, z + ((me.z - z) / d) * 1.05];
    }
    return [x + Math.sin(p.turn) * 1.05, z + Math.cos(p.turn) * 1.05];
  }
  /** Go there, and call when we are there. */
  go(id: string): void {
    const p = this.people.get(id);
    if (!p) return;
    this.with = null;
    p.wait = 1e9;
    const to = this.front(p);
    const me = this.me.group.position;
    const way = this.ground.way([me.x, me.z], to);
    this.then = id;
    this.path = way ?? [];
    this.marked = -9;
    if (!way || (way.length === 1 && Math.hypot(way[0]![0] - me.x, way[0]![1] - me.z) < 0.3)) this.reach();
  }
  private reach(): void {
    this.path = [];
    const id = this.then;
    this.then = null;
    if (!id) return;
    this.with = id;
    this.here.busy = true;
    this.arrived(id);
  }
  /** Plays something, if there is something to play here. */
  act(what: string): Promise<string> {
    return this.set.act?.(what) ?? Promise.resolve('');
  }
  /** Further away, so that one sees all of somebody. */
  back(yes: boolean): void {
    this.wide = yes ? 1 : 0;
  }
  private wide = 0;
  private own = false;
  /** The talk is over. */
  leaveTalk(): void {
    const p = this.with && this.people.get(this.with);
    this.wide = 0;
    if (p) {
      // Whoever danced goes back to the mark.
      if (p.who && !p.spec.route) gsap.to(p.body.position, { x: p.spec.at[0], z: p.spec.at[1], duration: 0.4 });
      if (p.who) p.who.arms2 = 0;
      p.wait = 1.6;
      p.who?.hush();
      if (p.spec.look) p.who?.setFace(p.spec.look.face);
    }
    this.with = null;
    this.here.busy = false;
  }
  setFace(id: string, face: FaceId): void {
    this.people.get(id)?.who?.setFace(face);
  }
  say(id: string, seconds: number): void {
    this.people.get(id)?.who?.talk(seconds);
  }
  hush(id: string): void {
    this.people.get(id)?.who?.hush();
  }
  /** Something that somebody does while they talk. */
  do(id: string, trick: Trick): void {
    const who = id === 'me' ? this.me : this.people.get(id)?.who;
    const body = who?.group ?? this.people.get(id)?.body;
    if (!body) return;
    if (trick === 'hop') who ? who.hop() : gsap.timeline().to(body.position, { y: '+=0.3', duration: 0.18, ease: 'power2.out' }).to(body.position, { y: '-=0.3', duration: 0.2, ease: 'power2.in' });
    if (trick === 'shake') who?.shake();
    if (trick === 'spin') gsap.to(body.rotation, { y: `+=${Math.PI * 2}`, duration: 0.7, ease: 'power2.inOut' });
    if (trick === 'left' || trick === 'right') gsap.to(body.position, { x: `${trick === 'left' ? '-' : '+'}=0.45`, duration: 0.28, ease: 'back.out(1.6)' });
    if (who) who.arms2 = trick === 'wave' ? 1 : trick === 'cheer' ? 2 : 0;
  }
  /** Turns the head towards somebody, as far as a neck goes. */
  private glance(w: Character, x: number, z: number, dt: number): void {
    const g = w.group;
    const a = angle(Math.atan2(x - g.position.x, z - g.position.z) - g.rotation.y);
    const to = Math.abs(a) > 2.1 ? 0 : Math.max(-1, Math.min(1, a));
    w.gaze += (to - w.gaze) * soft(9, dt);
  }
  private onScreen(at: Vector3): [number, number, number] {
    const v = at.clone().project(this.camera);
    return [((v.x + 1) / 2) * this.size[0], ((1 - v.y) / 2) * this.size[1], v.z];
  }

  private view(dt: number): void {
    const { eye } = this.set;
    const [w, h] = this.size;
    const m = this.me.group.position;
    const at = new Vector3();
    const look = new Vector3();
    const p = this.with ? this.people.get(this.with) : undefined;
    let fov = eye.fov;
    const own = this.set.view?.();
    // From one picture to the other with a cut. A flight would go right through somebody's head.
    if (!!own !== this.own) (this.own = !!own), (this.fresh = true);
    if (own) {
      at.set(...own.at);
      look.set(...own.look);
      fov = 44;
    } else if (p) {
      const q = where(p);
      const [side, up, away] = (p.spec.cam ?? [1.4, 0.36, 1]).map((x, i) => (i === 1 ? x : x * this.set.eye.talk!)) as [number, number, number];
      const dx = m.x - q.x;
      const dz = m.z - q.z;
      const d = Math.hypot(dx, dz) || 1;
      const head = p.base + p.tall - 0.6;
      // Over the shoulder: one sees who is talking, and a little of who is listening.
      const far = this.wide;
      at.set(m.x + (dx / d) * (away + far * 2.3) + (dz / d) * (side + far * 2.6), head + up + far * 0.25, m.z + (dz / d) * (away + far * 2.3) - (dx / d) * (side + far * 2.6));
      look.set(q.x + dx * 0.1, head - 0.02 - far * 0.32, q.z + dz * 0.1);
      fov = 43;
    } else {
      const half = Math.tan((eye.fov * Math.PI) / 360);
      const far = Math.max(eye.low ?? 0, Math.min(eye.wide / 2 / (half * this.camera.aspect), eye.wide * 2.6));
      const yaw = (eye.yaw ?? 0) + this.yaw;
      const up = eye.up + this.lift;
      const k = this.set.keep;
      const x = k ? Math.max(k.x[0], Math.min(k.x[1], m.x)) : m.x;
      const z = k ? Math.max(k.z[0], Math.min(k.z[1], m.z)) : m.z;
      look.set(x, 1.02, z);
      at.set(x + Math.sin(yaw) * Math.cos(up) * far, 1.02 + Math.sin(up) * far, z + Math.cos(yaw) * Math.cos(up) * far);
    }
    const s = this.fresh ? 1 : soft(p || this.here.busy ? 5 : 6.5, dt);
    this.eye.lerp(at, s);
    this.look.lerp(look, s);
    this.camera.fov += (fov - this.camera.fov) * s;
    this.cover += ((this.room[1] - this.room[0]) / 2 - this.cover) * s;
    this.fresh = false;
    this.camera.position.copy(this.eye);
    this.camera.lookAt(this.look);
    this.camera.setViewOffset(w, h, 0, this.cover, w, h);
    this.camera.updateMatrixWorld();
  }

  private steer(dt: number): boolean {
    if (!this.keys.size) return false;
    const on = (a: string, b: string) => (this.keys.has(a) || this.keys.has(b) ? 1 : 0);
    const side = on('ArrowRight', 'KeyD') - on('ArrowLeft', 'KeyA');
    const ahead = on('ArrowUp', 'KeyW') - on('ArrowDown', 'KeyS');
    if (!side && !ahead) return false;
    this.path = [];
    this.then = null;
    const yaw = (this.set.eye.yaw ?? 0) + this.yaw;
    // Up on the keyboard is away from the camera.
    this.step(side * Math.cos(yaw) - ahead * Math.sin(yaw), -ahead * Math.cos(yaw) - side * Math.sin(yaw), dt);
    this.walked?.();
    return true;
  }
  /** One step in this direction, around whatever stands there. */
  private step(dx: number, dz: number, dt: number): void {
    const p = this.me.group.position;
    const d = Math.hypot(dx, dz) || 1;
    const [sx, sz] = [(dx / d) * SPEED * dt, (dz / d) * SPEED * dt];
    if (this.ground.free(p.x + sx, p.z)) p.x += sx;
    if (this.ground.free(p.x, p.z + sz)) p.z += sz;
    this.turn(this.me, Math.atan2(dx, dz), dt);
  }
  private turn(w: Character, to: number, dt: number, rate = 11): void {
    w.group.rotation.y += angle(to - w.group.rotation.y) * soft(rate, dt);
  }

  private readonly loop = (ms: number) => {
    this.raf = requestAnimationFrame(this.loop);
    if (this.paused || document.hidden || ms - this.last < 15) return;
    const gap = ms - this.last;
    // Also on a slow phone, people walk as fast as people.
    const dt = Math.min(0.25, gap / 1000);
    this.last = ms;
    this.pace(gap);
    this.tick(ms / 1000, dt);
  };
  /** Slow phones get fewer dots and no shadows, instead of a slide show. */
  private pace(gap: number): void {
    if (gap > 400 || this.slow > 1) return;
    this.count++;
    if (this.count < 20) return;
    this.lag += gap;
    if (this.count < 65) return;
    const mean = this.lag / 45;
    this.count = 0;
    this.lag = 0;
    if (mean < 40) return;
    this.slow++;
    if (this.slow === 1) this.renderer.setPixelRatio(1);
    else (this.renderer.shadowMap.enabled = false), (this.sun.castShadow = false);
    const [w, h] = this.size;
    this.renderer.setSize(w, h, false);
  }
  private lag = 0;

  /** One moment. Also used for pictures, where the time does not go on by itself. */
  tick(t: number, dt: number): void {
    const now = performance.now() / 1000;
    const me = this.me.group.position;
    let walking = this.steer(dt);
    if (this.path.length) {
      const [x, z] = this.path[0]!;
      const [dx, dz] = [x - me.x, z - me.z];
      const d = Math.hypot(dx, dz);
      const s = SPEED * dt;
      if (d <= s) {
        me.x = x;
        me.z = z;
        this.path.shift();
        if (!this.path.length) this.reach();
      } else {
        me.x += (dx / d) * s;
        me.z += (dz / d) * s;
        this.turn(this.me, Math.atan2(dx, dz), dt);
        walking = true;
      }
    }
    this.me.stride += ((walking ? 1 : 0) - this.me.stride) * soft(10, dt);
    if (walking) this.me.step += dt * SPEED * 3.9;
    this.here.x = me.x;
    this.here.z = me.z;
    const partner = this.with ? this.people.get(this.with) : undefined;
    if (partner) {
      const q = where(partner);
      this.turn(this.me, Math.atan2(q.x - me.x, q.z - me.z), dt, 8);
      this.me.gaze *= 0.8;
    }
    this.me.update(t, now);

    for (const p of this.people.values()) {
      const { who, spec } = p;
      if (!who) continue;
      const g = who.group;
      const d = Math.hypot(me.x - g.position.x, me.z - g.position.z);
      const talking = partner === p;
      let moving = false;
      if (spec.route && !talking) {
        p.wait -= dt;
        // Nobody runs into the student who wants to say something.
        if (p.wait <= 0 && this.then !== spec.id) {
          const [x, z] = spec.route[p.leg % spec.route.length]!;
          const [dx, dz] = [x - g.position.x, z - g.position.z];
          const far = Math.hypot(dx, dz);
          const s = (spec.pace ?? 0.9) * dt;
          if (far <= s) (p.leg++, (p.wait = 1.5 + Math.random() * 4));
          else if (d > 0.75 || dx * (me.x - g.position.x) + dz * (me.z - g.position.z) < 0) {
            g.position.x += (dx / far) * s;
            g.position.z += (dz / far) * s;
            this.turn(who, Math.atan2(dx, dz), dt, 6);
            p.turn = g.rotation.y;
            moving = true;
            who.step += dt * (spec.pace ?? 0.9) * 4.6;
          }
        }
      }
      who.stride += ((moving ? 1 : 0) - who.stride) * soft(9, dt);
      if (!spec.still) {
        if (talking && !spec.sits) this.turn(who, Math.atan2(me.x - g.position.x, me.z - g.position.z), dt, 7);
        else if (!spec.sits && !moving && !spec.busy) this.turn(who, p.turn, dt, 4);
        if (talking || (d < 2.6 && !moving)) this.glance(who, me.x, me.z, dt);
        else who.gaze *= 0.94;
      }
      if (spec.busy && !talking) this.work(p, t);
      else if (who.arms2 === 3) who.arms2 = 0;
      if (spec.ghost) g.position.y = (spec.y ?? 0) + 0.12 + Math.sin(t * 1.1) * 0.07;
      who.update(t, now);
    }
    // A ball that flies in big steps flies through the net.
    this.set.tick?.(t, Math.min(0.08, dt));
    for (const hit of this.spots) {
      const p = this.people.get(hit.userData.id as string)!;
      hit.position.copy(where(p));
      hit.position.y += p.tall / 2;
    }

    const age = now - this.marked;
    this.mark.visible = age < 0.9;
    if (this.mark.visible) {
      this.mark.scale.setScalar(0.7 + age * 0.9);
      (this.mark.material as MeshBasicMaterial).opacity = 1 - age / 0.9;
    }
    this.view(dt);
    this.renderer.render(this.scene, this.camera);
    this.names();
  }
  private work(p: Walker, t: number): void {
    const who = p.who!;
    if (p.spec.busy === 'dance') {
      // Five, six, seven, eight.
      const beat = t * 2.2;
      who.group.position.y = Math.abs(Math.sin(beat * Math.PI)) * 0.07;
      who.group.position.x = p.spec.at[0] + Math.sin((beat * Math.PI) / 2) * 0.22;
      who.group.rotation.y = p.turn + Math.sin((beat * Math.PI) / 4) * 0.5;
      who.arms2 = Math.floor(beat / 4) % 2 ? 2 : 3;
    }
  }
  /** Puts every name over its head. */
  private names(): void {
    const v = new Vector3();
    const all: { el: HTMLElement; half: number; x: number; y: number; z: number }[] = [];
    for (const [id, { el, half }] of this.tags) {
      const p = this.people.get(id);
      if (!p) continue;
      v.copy(where(p));
      v.y += p.tall;
      const [px, y, z] = this.onScreen(v);
      // A name is always there as a whole, or not at all.
      const x = Math.max(half + 5, Math.min(this.size[0] - half - 5, px));
      const show = !this.with && z < 1 && Math.abs(px - x) < half && y > this.room[0] - 10 && y < this.size[1] - this.room[1] + 24;
      if (show) all.push({ el, half, x, y, z });
      else el.style.visibility = 'hidden';
    }
    // Whoever is closer covers the name of whoever is behind. Two names on top of each other are no name at all.
    all.sort((a, b) => a.z - b.z);
    all.forEach(({ el, half, x, y }, i) => {
      const free = all.slice(0, i).every((o) => o.el.style.visibility === 'hidden' || Math.abs(o.x - x) > o.half + half + 3 || Math.abs(o.y - y) > 27);
      el.style.visibility = free ? 'visible' : 'hidden';
      if (free) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    });
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.stop.abort();
    this.free();
    this.me.dispose();
    this.people.forEach((p) => p.who?.dispose());
    this.scene.traverse((o) => o instanceof Mesh && (o.geometry as { dispose: () => void }).dispose());
    this.old.forEach((x) => x.dispose());
    this.renderer.dispose();
    // A browser keeps sixteen of these at most, and the oldest one is the campus. So this one is given back at once.
    this.renderer.forceContextLoss();
  }

  /** Light and air. The sets call this, because a room at night is brighter than a field at night. */
  static light(w: Workshop, { indoors = false, flood = false, reach = 9, from = [-5, 10, 7] as [number, number, number], fog, below }: { indoors?: boolean; /** Outside, but somebody has left the big lamps on. */ flood?: boolean; reach?: number; from?: [number, number, number]; fog?: [color: string, near: number, far: number]; /** What the light looks like that comes back from the floor. */ below?: string }): void {
    const { scene, night } = w;
    const dark = night && !indoors;
    scene.add(new HemisphereLight(dark ? '#8f9ce0' : night ? '#fff0d8' : '#ffffff', below ?? (dark ? '#1a1d38' : indoors ? '#c9b49a' : '#a9bfa0'), dark ? (flood ? 1.45 : 1.05) : night ? 1.25 : 1.55));
    scene.add(new AmbientLight('#ffffff', dark ? 0.22 : 0.35));
    const sun = scene.children.find((x) => x instanceof DirectionalLight) as DirectionalLight;
    sun.color.set(dark ? '#b4c1ff' : night ? '#ffe3b5' : '#fff1d6');
    sun.intensity = dark ? (flood ? 1.5 : 0.9) : night ? 1.35 : 2;
    sun.position.set(...from);
    const c = sun.shadow.camera;
    [c.left, c.right, c.top, c.bottom, c.near, c.far] = [-reach, reach, reach, -reach, 1, 40];
    c.updateProjectionMatrix();
    if (fog) scene.fog = new Fog(...fog);
  }
}
