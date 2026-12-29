/**
 * The campus: one building, one floor for every year, the registrar at the bottom and graduation on the roof.
 * Open corridors, a flagpole, a jeepney and a cat, because it is a school in the Philippines.
 */
import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
  BufferAttribute,
  type Texture,
} from 'three';
import { BLUE, GOLD, MAROON, shieldUri } from '../ui/crest.ts';
import { Inu } from './inu.ts';
import { Kit, roomMaterial, type Glow } from './kit.ts';
import { PEOPLE, randomLook } from './looks.ts';
import { Character, type Look } from './person.ts';
import { occupy, ready } from './ready.ts';

export type Place = 1 | 2 | 3 | 4 | 'registrar' | 'canteen' | 'roof' | 'gate' | 'library' | 'field';
/** Who likes to be touched. */
export type Pet = 'inu' | 'cat' | 'jeep' | 'cart';
const GROUND = 2;
const FLOOR = 1.7;
const TOP = GROUND + 4 * FLOOR;
const WING = 3.9;
const TOWER = 1.7;
const FRONT = 1.35;
const WALL = 0.35;

const WHITE = '#f5f6fa';
const SHADE = '#dfe4ee';

function building(k: Kit): void {
  const wings: [number, string, string][] = [
    [-1, BLUE, '#dbe4f6'],
    [1, MAROON, '#f6e3e2'],
  ];
  const middle = (s: number) => s * (TOWER / 2 + WING / 2);
  for (const [s, deep, light] of wings) {
    const cx = middle(s);
    for (let f = 0; f <= 4; f++) {
      const y = f ? GROUND + (f - 1) * FLOOR : 0;
      const h = f ? FLOOR : GROUND;
      // Every wall is painted twice: dark at the bottom, where the hands and shoes are.
      k.box(WING, 0.62, 0.1, cx, y + 0.31, WALL, deep, { r: 0 }).box(WING, h - 0.62, 0.1, cx, y + 0.62 + (h - 0.62) / 2, WALL, light, { r: 0 });
      k.box(WING + 0.16, 0.13, 1.5, cx, y + h - 0.02, 0.92, WHITE, { r: 0.02 });
      for (const c of [-1, 0, 1]) k.box(0.15, h, 0.15, cx + c * (WING / 2 - 0.08), y + h / 2, FRONT + 0.1, WHITE, { r: 0.02 });
      if (f) {
        k.box(WING - 0.1, 0.5, 0.06, cx, y + 0.3, FRONT + 0.13, WHITE, { r: 0.01 }).box(WING - 0.1, 0.07, 0.08, cx, y + 0.42, FRONT + 0.14, GOLD, { r: 0 });
        for (const room of [-1, 1]) k.box(0.46, 1.2, 0.06, cx + (room * WING) / 4 - 0.56, y + 0.65, WALL + 0.06, '#8a5a3a', { r: 0.02 }).ball(0.03, cx + (room * WING) / 4 - 0.4, y + 0.62, WALL + 0.11, GOLD);
      }
    }
    k.box(0.12, TOP, 1.1, cx + s * (WING / 2), TOP / 2, 0.86, light, { r: 0 });
    k.box(WING + 0.16, 0.5, 0.1, cx, TOP + 0.28, FRONT + 0.16, WHITE, { r: 0.02 }).box(WING + 0.16, 0.5, 0.1, cx, TOP + 0.28, 0.2, WHITE, { r: 0.02 });
    k.box(WING + 0.2, TOP, 0.7, cx, TOP / 2, 0, SHADE, { r: 0 });
  }
  // The stairwell in the middle holds both halves together.
  k.box(TOWER, TOP + 1.5, 1.95, 0, (TOP + 1.5) / 2, 0.62, WHITE, { r: 0.05 });
  for (const s of [-1, 1]) k.box(0.09, TOP + 1.5, 0.05, s * (TOWER / 2 - 0.12), (TOP + 1.5) / 2, 1.61, GOLD, { r: 0 });
  k.box(TOWER + 0.24, 0.14, 2.15, 0, TOP + 1.55, 0.62, WHITE, { r: 0.03 });
  // The way in.
  k.box(1.1, 1.62, 0.06, 0, 0.82, 1.61, '#1f2740', { r: 0.02 }).box(0.05, 1.62, 0.08, 0, 0.82, 1.62, GOLD, { r: 0 });
  k.box(TOWER + 0.7, 0.13, 1, 0, 1.86, 2.05, BLUE, { r: 0.03 }).box(TOWER + 0.7, 0.05, 1.02, 0, 1.94, 2.05, GOLD, { r: 0 });
  for (const s of [-1, 1]) k.cyl(0.05, 0.05, 1.8, s * 1.05, 0.9, 2.42, WHITE);
  for (let i = 0; i < 3; i++) k.box(2 + i * 0.36, 0.09, 0.5, 0, 0.21 - i * 0.075, 1.95 + i * 0.26, '#cfd5e2', { r: 0.01 });
  // Registrar: windows, a counter, and a line that never gets shorter.
  const rx = middle(-1);
  k.box(3.1, 1.06, 0.06, rx, 1.02, WALL + 0.08, '#26314f', { r: 0.02 }).box(3.3, 0.1, 0.46, rx, 0.66, WALL + 0.26, '#c9a877', { r: 0.02 }).box(3.2, 0.62, 0.3, rx, 0.31, WALL + 0.22, WHITE, { r: 0.02 });
  for (let i = -1; i <= 1; i++) k.box(0.05, 1.06, 0.09, rx + i * 1.03, 1.02, WALL + 0.1, WHITE, { r: 0 });
  // Canteen: an awning, a counter, two tables.
  const cx = middle(1);
  k.box(3.1, 0.86, 0.06, cx, 1.14, WALL + 0.08, '#4a2b1c', { r: 0.02 }).box(3.3, 0.72, 0.5, cx, 0.36, WALL + 0.3, '#f4e8cf', { r: 0.02 });
  for (let i = 0; i < 8; i++) k.box(0.44, 0.05, 0.86, cx - 1.54 + i * 0.44, 1.72, FRONT + 0.42, i % 2 ? WHITE : MAROON, { rx: 0.32, r: 0 });
  for (let i = 0; i < 5; i++) k.cyl(0.075, 0.06, 0.17, cx - 1.1 + i * 0.28, 0.81, WALL + 0.34, ['#f2b71f', '#e2738f', '#2fb36b', '#7fb7ff', '#f2b71f'][i]!);
  // The stage on the roof.
  k.box(3, 0.22, 0.95, middle(1), TOP + 0.12, 0.75, '#8a5a3a', { r: 0.02 });
  for (const s of [-1, 1]) k.cyl(0.045, 0.045, 1.25, middle(1) + s * 1.42, TOP + 0.75, 0.4, '#5a6178');
  for (let i = 0; i < 11; i++) k.add(new BoxGeometry(0.17, 0.2, 0.02), [GOLD, BLUE, MAROON][i % 3]!, middle(1) - 1.35 + i * 0.27, TOP + 1.26 - Math.sin((i / 10) * Math.PI) * 0.18, 0.4, { rz: Math.PI / 4 });
}

function ground(k: Kit): void {
  k.cyl(70, 70, 0.3, 0, -0.17, 2.6, '#7fb77c', { seg: 56 });
  k.box(11.4, 0.06, 6.2, 0, 0, 4.4, '#d9dee8', { r: 0.02 }).box(2.2, 0.02, 6.4, 0, 0.04, 4.5, '#c3cad8', { r: 0 });
  k.box(120, 0.06, 2.6, 0, 0.005, 8.6, '#5b6275', { r: 0 }).box(120, 0.1, 0.3, 0, 0.02, 10.05, '#c3cad8', { r: 0 });
  for (let i = -16; i <= 16; i++) k.box(0.9, 0.02, 0.1, i * 2, 0.045, 8.75, '#f2e9c8', { r: 0 });
  const tree = (x: number, z: number, s: number) => {
    k.cyl(0.09 * s, 0.15 * s, 1.5 * s, x, 0.75 * s, z, '#7a5a42');
    k.ball(0.82 * s, x, 1.9 * s, z, '#3f8f58', 1.15, 0.8, 1.1).ball(0.56 * s, x + 0.55 * s, 1.62 * s, z + 0.25 * s, '#4ea468').ball(0.5 * s, x - 0.55 * s, 1.7 * s, z + 0.2 * s, '#357d4c');
  };
  tree(-6.6, 3.4, 1.35);
  tree(6.8, 2.6, 1.55);
  tree(-7.8, -0.4, 1.7);
  tree(7.9, -1.4, 1.5);
  for (const [x, z] of [[-3.9, 4.7], [3.9, 4.7]] as const) {
    k.box(1.6, 0.1, 0.5, x, 0.42, z, '#c9a877', { r: 0.02 });
    for (const s of [-1, 1]) k.box(0.12, 0.38, 0.42, x + s * 0.6, 0.2, z, '#9aa3b8', { r: 0.01 });
  }
  // The flagpole.
  k.cyl(0.24, 0.3, 0.2, -2.75, 0.1, 5.7, WHITE).cyl(0.035, 0.05, 5, -2.75, 2.6, 5.7, '#aeb6c8').ball(0.08, -2.75, 5.14, 5.7, GOLD);
}

/** The jeepney, as decorated as the law allows. */
export function jeepney(k: Kit): void {
  const at = (x: number, y: number, z: number): [number, number, number] => [x, y, z];
  k.box(2.5, 0.72, 1, ...at(0, 0.78, 0), BLUE, { r: 0.08 }).box(2.1, 0.5, 0.94, ...at(-0.2, 1.34, 0), '#26314f', { r: 0.04 }).box(2.56, 0.12, 1.06, ...at(-0.12, 1.64, 0), MAROON, { r: 0.05 });
  k.box(2.52, 0.08, 1.02, ...at(0, 0.84, 0), GOLD, { r: 0.01 }).box(2.52, 0.05, 1.02, ...at(0, 0.6, 0), '#e2738f', { r: 0.01 });
  for (let i = 0; i < 5; i++) k.box(0.07, 0.5, 1, ...at(-1.2 + i * 0.5, 1.34, 0), WHITE, { r: 0.01 });
  k.box(0.72, 0.52, 0.88, ...at(1.5, 0.68, 0), '#c8cfdf', { r: 0.07 }).box(0.05, 0.36, 0.62, ...at(1.88, 0.7, 0), '#8b93a8', { r: 0.02 });
  for (const s of [-1, 1]) k.ball(0.085, ...at(1.9, 0.78, s * 0.36), '#fff3c4').ball(0.05, ...at(1.3, 1.02, s * 0.3), GOLD);
  for (const x of [-0.75, 1.3]) for (const s of [-1, 1]) k.cyl(0.3, 0.3, 0.2, ...at(x, 0.32, s * 0.45), '#1f2433', { rx: Math.PI / 2, seg: 16 }).cyl(0.13, 0.13, 0.22, ...at(x, 0.32, s * 0.45), '#d9dee8', { rx: Math.PI / 2 });
  // A horse on the hood, streamers, and where it goes. Nobody knows what the horse means.
  k.box(0.05, 0.1, 0.05, ...at(1.55, 1, 0), '#d9dee8', { r: 0 }).pill(0.05, 0.12, ...at(1.55, 1.12, 0), '#eef2fa', { rz: Math.PI / 2 }).ball(0.045, ...at(1.66, 1.2, 0), '#eef2fa');
  for (let i = 0; i < 7; i++) k.box(0.2, 0.12, 0.03, ...at(-1.2 + i * 0.36, 1.78, 0.5), ['#f2b71f', '#e2738f', '#2fb36b', '#7fb7ff', '#f5f6fa', '#7a1526', '#f2b71f'][i]!, { r: 0 });
}
/** Fish balls, kikiam, kwek-kwek. The real reason why anybody comes to school. */
export function cart(k: Kit): void {
  k.box(1.1, 0.5, 0.6, 0, 0.62, 0, '#f5f6fa', { r: 0.03 }).box(1.14, 0.08, 0.64, 0, 0.9, 0, '#8a5a3a', { r: 0.01 }).box(1.12, 0.14, 0.02, 0, 0.62, 0.31, '#d1551f', { r: 0 });
  k.cyl(0.2, 0.16, 0.1, -0.22, 0.98, 0, '#3a3f58').cyl(0.17, 0.17, 0.02, -0.22, 1.025, 0, '#d9a441');
  for (let i = 0; i < 6; i++) k.ball(0.04, -0.22 + Math.cos(i) * 0.09, 1.045, Math.sin(i * 1.3) * 0.09, '#f7d9a0');
  for (const x of [0.18, 0.34, 0.46]) k.cyl(0.05, 0.05, 0.2, x, 1.03, 0.08, x === 0.18 ? '#b3223a' : x === 0.34 ? '#6b3f1d' : '#f2b71f');
  k.cyl(0.02, 0.02, 1.5, 0.42, 1.6, -0.2, '#d9dee8');
  for (let i = 0; i < 8; i++) k.add(slice(i), i % 2 ? '#ffffff' : '#d1551f', 0.42, 2.1, -0.2);
  for (const s of [-1, 1]) k.cyl(0.2, 0.2, 0.06, s * 0.4, 0.2, 0.28, '#2b3150', { rx: Math.PI / 2, seg: 16 }).cyl(0.2, 0.2, 0.06, s * 0.4, 0.2, -0.28, '#2b3150', { rx: Math.PI / 2, seg: 16 });
}
/** One eighth of an umbrella. */
const slice = (i: number): BufferGeometry => {
  const a = (i / 8) * Math.PI * 2;
  const b = ((i + 1) / 8) * Math.PI * 2;
  const g = new BufferGeometry().setFromPoints([new Vector3(0, 0.42, 0), new Vector3(Math.cos(b) * 0.85, 0, Math.sin(b) * 0.85), new Vector3(Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85)]);
  g.computeVertexNormals();
  return g;
};
/** Everything far away: hills, condos that nobody lives in, and the wires. */
function city(k: Kit): void {
  const r = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
  for (let i = 0; i < 26; i++) {
    const x = -44 + i * 3.5 + r(i) * 2;
    if (Math.abs(x) < 5) continue;
    const h = 3.5 + r(i + 9) * 9;
    const w = 1.8 + r(i + 3) * 1.8;
    const c = ['#a9c0de', '#b7cbe4', '#c4d4e8', '#9fb6d6'][i % 4]!;
    k.box(w, h, 1.6, x, h / 2, -22 - r(i + 5) * 8, c, { r: 0 });
    if (i % 3 === 0) k.box(w * 0.5, 0.8, 0.8, x, h + 0.4, -22 - r(i + 5) * 8, c, { r: 0 });
  }
  for (const [x, z, a, b] of [[-26, -40, 20, 6], [2, -46, 26, 8], [30, -42, 19, 6.5]] as const) k.ball(1, x, -0.5, z, '#8fbfae', a, b, 6);
  for (const s of [-1, 1]) {
    k.cyl(0.07, 0.1, 6.4, s * 9.4, 3.2, 6.2, '#6b5444').box(1.5, 0.08, 0.08, s * 9.4, 5.9, 6.2, '#6b5444', { r: 0 }).box(1.1, 0.08, 0.08, s * 9.4, 5.4, 6.2, '#6b5444', { r: 0 }).cyl(0.16, 0.16, 0.5, s * 9.12, 5, 6.2, '#8b93a8');
    // Whoever hung these wires did not go to this school.
    for (let w = 0; w < 5; w++)
      for (let i = 0; i < 9; i++) {
        const y = (t: number) => 5.9 - w * 0.13 - Math.sin(t * Math.PI) * (0.7 + w * 0.16);
        const [t0, t1] = [i / 9, (i + 1) / 9];
        const dx = 9 / 9;
        k.box(dx * 1.03, 0.018, 0.018, s * (9.4 + (t0 + 0.055) * 9), (y(t0) + y(t1)) / 2, 6.2 + w * 0.05, '#2b3150', { r: 0, rz: s * Math.atan2(y(t1) - y(t0), dx) });
      }
  }
}
export function cloud(k: Kit, c: string): void {
  k.ball(1, 0, 0, 0, c, 1.5, 0.8, 0.8).ball(0.8, 1.3, -0.12, 0.1, c, 1.3, 0.75, 0.8).ball(0.72, -1.3, -0.16, 0, c, 1.35, 0.7, 0.8).ball(0.62, 0.45, 0.55, 0, c, 1.2, 0.85, 0.8);
}

function windows(k: Kit, floor: number): void {
  const y = GROUND + (floor - 1) * FLOOR;
  for (const s of [-1, 1])
    for (const room of [-1, 1]) {
      const x = s * (TOWER / 2 + WING / 2) + (room * WING) / 4 + 0.26;
      k.box(0.98, 0.66, 0.05, x, y + 1.02, WALL + 0.07, '#8fb4dc', { r: 0 });
      for (let i = 1; i < 5; i++) k.box(0.98, 0.018, 0.07, x, y + 0.69 + i * 0.132, WALL + 0.08, '#f5f6fa', { r: 0 });
    }
  k.box(0.56, 0.7, 0.05, 0, y + 0.92, 1.6, '#8fb4dc', { r: 0 });
}

export function cat(k: Kit): void {
  const c = '#e8a04c';
  k.pill(0.13, 0.16, 0, 0.17, 0, c, { rx: 0.25 }).ball(0.13, 0, 0.42, 0.06, c);
  for (const s of [-1, 1]) k.cyl(0, 0.05, 0.09, s * 0.07, 0.54, 0.05, c, { seg: 6, rz: s * -0.25 }).ball(0.016, s * 0.045, 0.43, 0.18, '#1b1e3c').pill(0.035, 0.08, s * 0.06, 0.06, 0.12, '#fff7ea');
  k.ball(0.055, 0, 0.385, 0.15, '#fff7ea').ball(0.016, 0, 0.4, 0.2, '#d9738a');
}

/** Words on a board, in the font of the crest. */
async function board(text: string, w: number, h: number, back: string, ink: string, size: number): Promise<Texture> {
  await document.fonts.load(`800 ${size}px "Besley Variable"`).catch(() => undefined);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const [a, b] = back.split(' ');
  ctx.fillStyle = a!;
  ctx.fillRect(0, 0, w, h);
  if (b) (ctx.fillStyle = b), ctx.fillRect(w / 2, 0, w / 2, h);
  ctx.font = `800 ${size}px "Besley Variable", serif`;
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + size * 0.04);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const dummy = new Object3D();

export class Campus {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(28, 1, 1, 170);
  private readonly air = new Fog('#cfe3f8', 32, 78);
  private readonly people: { who: Character; walk?: [number, number, number] }[] = [];
  private readonly glows: Glow[] = [];
  private readonly spots: Mesh[] = [];
  private readonly flag: Mesh;
  private readonly tail: Mesh;
  private readonly inu: Inu;
  private readonly stop = new AbortController();
  private readonly jeep = new Group();
  private readonly cat = new Group();
  private readonly clouds: { m: Mesh; v: number }[] = [];
  private readonly birds: Mesh[] = [];
  private readonly bunting: InstancedMesh;
  private readonly hang: { x: number; y: number; z: number; t: number }[] = [];
  private jump: Partial<Record<Pet, number>> = {};
  /** 1: high above the city. 0: in front of the gate. */
  private far = 0;
  private goal: Place | null = null;
  private zoom = 0;
  private room: [top: number, bottom: number] = [0, 0];
  private size: [w: number, h: number] = [1, 1];
  private drive = 0;
  private readonly look = new Vector3(0, 4.6, 1);
  private turn = -0.32;
  private lift = 0;
  private spin = 0;
  private held = false;
  private raf = 0;
  private paused = false;
  private last = 0;

  constructor(canvas: HTMLCanvasElement, { look, year, night, arrive, onPlace, onPet }: { look: Look; year: number; night: boolean; /** Come flying in. */ arrive?: boolean; onPlace: (p: Place) => void; onPet: (p: Pet, x: number, y: number) => void }) {
    this.far = arrive ? 1 : 0;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    this.free = occupy();
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const mat = new MeshLambertMaterial({ vertexColors: true });

    this.scene.add(new HemisphereLight(night ? '#8f9ce0' : '#ffffff', night ? '#1a1d38' : '#a9bfa0', night ? 1 : 1.7), new AmbientLight('#ffffff', night ? 0.2 : 0.35));
    const sun = new DirectionalLight(night ? '#b4c1ff' : '#fff1d6', night ? 0.85 : 2);
    sun.position.set(-6, 9, 11);
    this.scene.add(sun);

    const solid = new Kit();
    building(solid);
    ground(solid);
    city(solid);
    this.scene.add(solid.bake(mat, false));
    // Far away, everything gets the color of the sky.
    this.air.color.set(night ? '#1b2145' : '#cfe3f8');
    this.scene.fog = this.air;

    const wheels = new Kit();
    jeepney(wheels);
    this.jeep.add(wheels.bake(mat, false));
    this.jeep.position.set(4.1, 0, 7.75);
    const food = new Kit();
    cart(food);
    const stall = food.bake(mat, false);
    stall.position.set(-4.35, 0, 6.35);
    stall.rotation.y = 0.35;
    this.scene.add(this.jeep, stall);
    for (let i = 0; i < 5; i++) {
      const k = new Kit();
      cloud(k, night ? '#4a5690' : '#ffffff');
      const m = k.bake(new MeshLambertMaterial({ vertexColors: true, fog: false, transparent: true, opacity: night ? 0.55 : 0.95 }), false);
      m.position.set(-24 + i * 11.5, 13.5 + ((i * 7) % 5) * 1.5, -14 - (i % 3) * 5);
      m.scale.setScalar(1.1 + (i % 3) * 0.5);
      this.scene.add(m);
      this.clouds.push({ m, v: 0.16 + (i % 3) * 0.07 });
    }
    if (night) {
      const dots = new Float32Array(420);
      for (let i = 0; i < 140; i++) dots.set([(Math.random() - 0.5) * 90, 12 + Math.random() * 34, -34 - Math.random() * 8], i * 3);
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(dots, 3));
      this.scene.add(new Points(g, new PointsMaterial({ color: '#fff6d8', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
    } else
      for (let i = 0; i < 4; i++) {
        // Two strokes, like everybody draws a bird.
        const g = new BufferGeometry().setFromPoints([new Vector3(0, 0, 0), new Vector3(-0.5, 0.2, 0), new Vector3(-0.42, 0.12, 0), new Vector3(0, 0, 0), new Vector3(0.42, 0.12, 0), new Vector3(0.5, 0.2, 0)]);
        const m = new Mesh(g, new MeshBasicMaterial({ color: '#3c4a72', side: 2, fog: false }));
        this.scene.add(m);
        this.birds.push(m);
      }

    // Banderitas: whenever something is celebrated, and something always is.
    const tri = new BufferGeometry().setFromPoints([new Vector3(-0.15, 0, 0), new Vector3(0.15, 0, 0), new Vector3(0, -0.36, 0)]);
    tri.computeVertexNormals();
    for (const [a, b, sag, n] of [
      [[-0.85, TOP + 0.55, 1.75], [-9.4, 5.2, 6.2], 1.5, 24],
      [[0.85, TOP + 0.55, 1.75], [9.4, 5.2, 6.2], 1.5, 24],
      [[-9.4, 5.5, 6.2], [-0.85, TOP - 1.6, 1.75], 1, 20],
      [[9.4, 5.5, 6.2], [0.85, TOP - 1.6, 1.75], 1, 20],
    ] as [number[], number[], number, number][])
      for (let i = 1; i < n; i++) {
        const t = i / n;
        this.hang.push({ x: a[0]! + (b[0]! - a[0]!) * t, y: a[1]! + (b[1]! - a[1]!) * t - Math.sin(t * Math.PI) * sag, z: a[2]! + (b[2]! - a[2]!) * t, t: t * 9 + sag });
      }
    this.bunting = new InstancedMesh(tri, new MeshBasicMaterial({ side: 2, color: night ? '#a8b0d0' : '#ffffff' }), this.hang.length);
    this.hang.forEach((_, i) => this.bunting.setColorAt(i, new Color(['#f2b71f', '#e2434f', '#2f6fe0', '#2fa866', '#ff8fb0', '#ffffff'][i % 6])));
    this.scene.add(this.bunting);

    for (let f = 1; f <= 4; f++) {
      const lit = f === year;
      const glow: Glow = { value: new Color(lit ? (night ? '#ffc56b' : '#ffe2a0') : '#000000').multiplyScalar(lit ? (night ? 1.5 : 0.55) : 0) };
      this.glows.push(glow);
      const k = new Kit();
      windows(k, f);
      this.scene.add(k.bake(roomMaterial(glow), false));
    }

    // Where a finger can land.
    const hit = (place: Place, x: number, y: number, w: number, h: number) => {
      const m = new Mesh(new BoxGeometry(w, h, 2.2), new MeshBasicMaterial({ visible: false }));
      m.position.set(x, y, 0.8);
      m.userData.place = place;
      this.scene.add(m);
      this.spots.push(m);
    };
    const wide = TOWER + 2 * WING;
    for (const f of [1, 2, 3, 4] as const) hit(f, 0, GROUND + (f - 0.5) * FLOOR, wide, FLOOR);
    hit('registrar', -(TOWER + WING) / 2, GROUND / 2, WING, GROUND);
    hit('canteen', (TOWER + WING) / 2, GROUND / 2, WING, GROUND);
    hit('roof', 0, TOP + 0.9, wide, 1.7);
    const pet = (to: Object3D, who: Pet, w: number, h: number, d: number) => {
      const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ visible: false }));
      m.position.y = h / 2;
      m.userData.pet = who;
      to.add(m);
      this.spots.push(m);
    };
    pet(this.jeep, 'jeep', 4.2, 2.1, 1.3);
    pet(stall, 'cart', 1.5, 2.4, 1);

    const signs: Promise<void>[] = [];
    const plane = (t: Promise<Texture>, w: number, h: number, x: number, y: number, z: number, clear = false) =>
      void signs.push(
        t.then(
          (map) => {
            const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: clear, color: night ? '#c9cfe6' : '#ffffff' }));
            m.position.set(x, y, z);
            this.scene.add(m);
          },
          () => undefined,
        ),
      );
    const sides = (TOWER + WING) / 2;
    plane(board('Ian-nwb', 700, 96, BLUE, '#ffffff', 74), WING + 0.1, 0.5, -sides, TOP + 0.28, FRONT + 0.225);
    plane(board('University', 700, 96, MAROON, '#ffffff', 74), WING + 0.1, 0.5, sides, TOP + 0.28, FRONT + 0.225);
    plane(board('Registrar', 380, 72, BLUE, '#ffffff', 48), 1.7, 0.32, -sides, 1.78, FRONT + 0.2);
    plane(board('Canteen', 380, 72, GOLD, '#3a1a08', 48), 1.7, 0.32, sides, 2.02, FRONT + 0.62);
    // The floor that you are on has a golden sign.
    for (let f = 1; f <= 4; f++) {
      const here = f === year;
      plane(board(`Year ${f}`, 220, 74, here ? GOLD : `${BLUE} ${MAROON}`, here ? '#2e2000' : '#ffffff', 48), here ? 1.2 : 0.98, here ? 0.4 : 0.32, 0, GROUND + (f - 1) * FLOOR + 0.3, here ? 1.66 : 1.605);
    }
    plane(
      new TextureLoader().loadAsync(shieldUri()).then((t) => ((t.colorSpace = SRGBColorSpace), t)),
      1.62,
      1.94,
      0,
      TOP + 1.05,
      1.66,
      true,
    );

    // The flag: half and half, like the crest.
    const cloth = new PlaneGeometry(1.5, 0.92, 14, 1);
    const colors = new Float32Array(cloth.getAttribute('position').count * 3);
    const c = new Color();
    for (let i = 0; i < colors.length / 3; i++) c.set((cloth.getAttribute('position') as BufferAttribute).getX(i) < 0 ? BLUE : MAROON).toArray(colors, i * 3);
    cloth.setAttribute('color', new BufferAttribute(colors, 3));
    this.flag = new Mesh(cloth, new MeshLambertMaterial({ vertexColors: true, side: 2 }));
    // It flies away from the tower, or it would cover the sign of year 2.
    this.flag.position.set(-3.52, 4.58, 5.7);
    this.scene.add(this.flag);

    const blob = new MeshBasicMaterial({ color: '#0d1430', transparent: true, opacity: night ? 0.35 : 0.17, depthWrite: false });
    const stand = (l: Look, x: number, y: number, z: number, turn: number, scale = 0.8, walk?: [number, number, number]) => {
      const who = new Character(`${x}${z}`, mat, true, l);
      who.group.position.set(x, y, z);
      who.group.rotation.y = turn;
      who.group.scale.setScalar(scale);
      const shadow = new Mesh(new CircleGeometry(0.4, 20), blob);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.03;
      who.group.add(shadow);
      this.scene.add(who.group);
      this.people.push({ who, walk });
      return who;
    };
    stand({ ...look, face: look.face === 6 ? 3 : look.face, extra: [...look.extra, 'lace'] }, 0.35, 0.05, 6.2, -0.1, 1.05);
    /** Whoever stands here can be found somewhere else as well, and there they have time. */
    const meet = (who: Character, place: Place) => {
      const m = new Mesh(new BoxGeometry(0.95, 2, 0.95), new MeshBasicMaterial({ visible: false }));
      m.position.y = 1;
      m.userData.place = place;
      who.group.add(m);
      this.spots.push(m);
    };
    meet(stand(PEOPLE.guard, 1.35, 0.05, 2.9, -0.25), 'gate');
    meet(stand(PEOPLE.jomar, -1.25, 0.05, 5.2, 0.9, 0.9), 'field');
    meet(stand(PEOPLE.bea, -3.7, 0.05, 2.2, Math.PI), 'library');
    meet(stand(PEOPLE.dodong, -4.3, 0.05, 2.6, Math.PI - 0.3), 'canteen');
    stand(PEOPLE.kaye, 2.2, GROUND + (year - 1) * FLOOR + 0.05, 1.05, 0, 0.74, [1.3, 4.2, 0.28]);
    stand(PEOPLE.manang, sides + 0.5, 0.05, 0.62 + WALL, 0, 0.8);
    stand({ ...PEOPLE.guard, wear: 'shirt', top: '#d1551f', style: 'cap', hair: '#f5f6fa', face: 4 }, -4.6, 0.05, 5.75, 0.35, 0.86);
    // Always somebody on the way to somewhere, and always late.
    stand({ ...randomLook(), extra: ['lace'] }, 0, 0.05, 3.35, 0, 0.84, [-5.6, 5.4, 0.13]);
    stand({ ...randomLook(), extra: ['lace'] }, 0, 0.05, 4.15, 0, 0.84, [-4.9, 5.9, -0.17]);
    for (const f of [1, 2, 3, 4]) if (f !== year) stand({ ...randomLook(), extra: ['lace'] }, 0, GROUND + (f - 1) * FLOOR + 0.05, 1.05, 0, 0.74, f % 2 ? [-4.3, -1.3, 0.22 + f * 0.03] : [1.3, 4.3, 0.2 + f * 0.03]);

    const kitty = new Kit();
    cat(kitty);
    const cats = this.cat;
    cats.add(kitty.bake(mat, false));
    const t = new Kit();
    t.pill(0.03, 0.3, 0, 0.15, 0, '#e8a04c', { rz: 0.2 });
    this.tail = t.bake(mat, false);
    this.tail.position.set(0, 0.08, -0.14);
    cats.add(this.tail);
    // The cat keeps an eye on the canteen, from the bench.
    cats.position.set(3.6, 0.47, 4.7);
    cats.rotation.y = -0.4;
    this.scene.add(cats);
    pet(cats, 'cat', 0.9, 0.9, 0.9);

    this.inu = new Inu(mat);
    this.inu.group.position.set(1.65, 0.05, 6.3);
    this.inu.group.rotation.y = -0.28;
    this.inu.group.scale.setScalar(1.12);
    this.scene.add(this.inu.group);
    pet(this.inu.group, 'inu', 1, 1.4, 1);

    const on = { signal: this.stop.signal };
    let [x, y, moved] = [0, 0, 0];
    canvas.addEventListener('pointerdown', (e) => ((this.held = true), (x = e.clientX), (y = e.clientY), (moved = 0)), on);
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (!this.held) return;
        this.spin = (x - e.clientX) * 0.0045;
        this.turn += this.spin;
        this.lift = Math.max(-0.12, Math.min(0.3, this.lift + (e.clientY - y) * 0.002));
        moved += Math.abs(e.clientX - x) + Math.abs(e.clientY - y);
        [x, y] = [e.clientX, e.clientY];
      },
      on,
    );
    addEventListener(
      'pointerup',
      (e) => {
        const was = this.held;
        this.held = false;
        if (!was || moved > 9 || e.target !== canvas) return;
        const r = canvas.getBoundingClientRect();
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.camera);
        const found = ray.intersectObjects(this.spots)[0];
        const { pet: who, place: where } = (found?.object.userData ?? {}) as { pet?: Pet; place?: Place };
        if (who) {
          this.jump[who] = performance.now();
          onPet(who, e.clientX, e.clientY);
        } else if (where !== undefined && this.goal === null) {
          // Two steps closer, and then in.
          this.goal = where;
          setTimeout(() => ((this.goal = null), onPlace(where)), 260);
        }
      },
      on,
    );
    addEventListener('pointercancel', () => (this.held = false), on);

    const fit = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      this.renderer.setSize(w, h, false);
      this.size = [w, h];
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    };
    new ResizeObserver(fit).observe(canvas);
    fit();
    void Promise.all(signs)
      .then(() => !this.stop.signal.aborted && ready(this.renderer, this.scene, this.camera, this.stop.signal))
      .then((yes) => {
        this.free();
        if (yes) this.raf = requestAnimationFrame(this.loop);
      });
  }
  private readonly free: () => void;

  /** How much of the picture is covered by papers, at the top and at the bottom. The building stands in between. */
  leave(top: number, bottom: number): void {
    this.room = [top, bottom];
  }

  pause(yes: boolean): void {
    this.paused = yes;
  }

  private place(): void {
    const half = Math.tan((this.camera.fov * Math.PI) / 360);
    const [w, h] = this.size;
    const [top, bottom] = this.room;
    // Tall phones see the whole house, wide windows too.
    const full = Math.max((6.5 / half) * (h / Math.max(160, h - top - bottom)), 5.9 / (half * this.camera.aspect));
    const way = this.far * this.far * (3 - 2 * this.far);
    const far = full * (1 + way * 0.75 - this.zoom * 0.22);
    // The haze begins behind the house, on every phone. In front of it, the colors stay clear.
    this.air.near = far + 7;
    this.air.far = far + 58;
    this.turn = Math.max(-0.85, Math.min(0.85, this.turn));
    const up = 0.16 + this.lift + way * 0.55;
    this.camera.setViewOffset(w, h, 0, ((bottom - top) / 2) * (1 - way), w, h);
    const turn = this.turn - way * 0.9;
    this.camera.position.set(Math.sin(turn) * far * Math.cos(up), 4.45 + Math.sin(up) * far, 1 + Math.cos(turn) * far * Math.cos(up));
    const to = this.goal;
    const eye = to === null ? [0, 4.6] : typeof to === 'number' ? [0, GROUND + (to - 0.5) * FLOOR] : to === 'roof' ? [0, TOP] : [to === 'canteen' ? 2.8 : to === 'gate' ? 1.3 : to === 'field' ? -1.2 : -2.8, 1];
    this.look.x += (eye[0]! - this.look.x) * 0.16;
    this.look.y += (eye[1]! - this.look.y) * 0.16;
    this.camera.lookAt(this.look.x, this.look.y, 1);
  }

  private readonly loop = (ms: number) => {
    this.raf = requestAnimationFrame(this.loop);
    // Thirty pictures a second are plenty for a building.
    if (this.paused || document.hidden || ms - this.last < 30) return;
    const dt = Math.min(0.1, (ms - this.last) / 1000);
    this.last = ms;
    const t = ms / 1000;
    if (!this.held) {
      this.spin *= 0.9;
      this.turn += this.spin;
    }
    this.far = Math.max(0, this.far - dt / 2);
    this.zoom += ((this.goal === null ? 0 : 1) - this.zoom) * 0.2;
    this.place();
    this.tail.rotation.z = Math.sin(t * 1.8) * 0.5;
    const now = performance.now();
    /** How high somebody is who was just touched. */
    const air = (who: Pet, ms = 520, high = 0.4): number => {
      const k = (now - (this.jump[who] ?? -1e9)) / ms;
      return k < 1 ? Math.abs(Math.sin(k * Math.PI * 2)) * high * (1 - k * 0.6) : 0;
    };
    this.inu.group.position.y = 0.05 + air('inu');
    this.cat.position.y = 0.47 + air('cat', 420, 0.3);
    // The jeepney waits until it is full. It is never full. Sometimes it goes anyway.
    this.drive += dt;
    const lap = this.drive % 26;
    this.jeep.position.x = lap < 15 ? 4.1 : lap < 19 ? 4.1 + ((lap - 15) / 4) ** 2 * 24 : lap < 21 ? -26 : -26 + (1 - ((26 - lap) / 5) ** 2) * 30.1;
    this.jeep.position.y = air('jeep', 460, 0.16) + Math.abs(Math.sin(t * (lap < 15 ? 21 : 13))) * (lap < 15 ? 0.008 : 0.03);
    this.jeep.rotation.z = lap > 15 && lap < 17 ? 0.025 : lap > 25 ? -0.02 : 0;
    for (const { m, v } of this.clouds) if ((m.position.x += v * dt) > 32) m.position.x = -32;
    this.birds.forEach((b, i) => {
      const k = ((t * 0.045 + i * 0.013) % 1) * 70 - 35;
      b.position.set(k + i * 1.1, 14.5 + Math.sin(t * 0.7 + i) * 0.5 + i * 0.35, -9 - i * 0.5);
      b.scale.set(1, 0.5 + Math.sin(t * 9 + i * 1.7) * 0.9, 1);
    });
    this.hang.forEach((h, i) => {
      const sway = Math.sin(t * 2.1 + h.t);
      dummy.position.set(h.x, h.y + sway * 0.05, h.z);
      dummy.rotation.set(sway * 0.55 + Math.sin(t * 5.3 + i) * 0.12, h.x < 0 ? 0.42 : -0.42, sway * 0.06);
      dummy.updateMatrix();
      this.bunting.setMatrixAt(i, dummy.matrix);
    });
    this.bunting.instanceMatrix.needsUpdate = true;
    this.inu.update(t);
    const cloth = this.flag.geometry.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < cloth.count; i++) {
      const x = 0.75 - cloth.getX(i);
      cloth.setZ(i, Math.sin(x * 4 - t * 5) * 0.09 * x);
    }
    cloth.needsUpdate = true;
    for (const { who, walk } of this.people) {
      who.update(t, performance.now() / 1000);
      if (!walk) continue;
      const [a, b, speed] = walk;
      const k = (Math.sin(t * speed) + 1) / 2;
      who.group.position.x = a + (b - a) * k;
      const right = Math.cos(t * speed) * speed > 0;
      // They turn around, they do not flip.
      who.group.rotation.y += ((right ? 1.25 : -1.25) - who.group.rotation.y) * 0.18;
      who.group.rotation.z = Math.sin(t * 7 + a) * 0.055;
      who.group.position.y += Math.abs(Math.sin(t * 7 + a)) * 0.045 - ((who.group.userData.bob as number) ?? 0);
      who.group.userData.bob = Math.abs(Math.sin(t * 7 + a)) * 0.045;
    }
    this.renderer.render(this.scene, this.camera);
  };

  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.stop.abort();
    this.free();
    this.people.forEach((p) => p.who.dispose());
    this.scene.traverse((o) => o instanceof Mesh && o.geometry.dispose());
    this.renderer.dispose();
  }
}
