import gsap from 'gsap';
import {
  CanvasTexture,
  Group,
  LinearFilter,
  type Mesh,
  MeshBasicMaterial,
  Mesh as ThreeMesh,
  type MeshLambertMaterial,
  SRGBColorSpace,
  SphereGeometry,
  type Texture,
  Vector3,
} from 'three';
import { Kit } from './kit.ts';

const INK = '#1b1e3c';
const RED = '#b3223a';
const GOLD = '#f2b71f';

export type Hair =
  | 'short' | 'side' | 'spiky' | 'curly' | 'bald' | 'cap' | 'bob' | 'long' | 'bun' | 'tail' | 'hijab'
  | 'buzz' | 'curtain' | 'under' | 'mohawk' | 'afro' | 'mullet' | 'emo' | 'bowl' | 'pixie' | 'manbun' | 'dreads' | 'tito'
  | 'bangs' | 'wavy' | 'pigtails' | 'braids' | 'space' | 'halfup' | 'sidebraid'
  | 'beanie' | 'bucket' | 'backcap' | 'salakot';
export type Wear =
  | 'polo' | 'shirt' | 'hoodie' | 'toga'
  | 'blouse' | 'pe' | 'jersey' | 'stripes' | 'flannel' | 'varsity' | 'denim' | 'blazer' | 'sweater' | 'sando' | 'overalls' | 'dress' | 'barong' | 'terno' | 'lab' | 'apron' | 'raincoat';
export type Bottom = 'long' | 'shorts' | 'skirt' | 'maxi';
export type Shoes = 'black' | 'sneakers' | 'tsinelas' | 'clogs' | 'boots';
export type Extra = 'glasses' | 'beard' | 'headset' | 'scarf' | 'tie' | 'pearls' | 'lace' | 'shades' | 'mustache' | 'mask' | 'backpack' | 'earrings' | 'flower' | 'bow' | 'crown' | 'catears' | 'sash' | 'band';
export interface Look {
  skin: string;
  hair: string;
  style: Hair;
  wear: Wear;
  top: string;
  legs: string;
  /** Old saves do not have these two yet. */
  bottom?: Bottom;
  shoes?: Shoes;
  extra: Extra[];
  face: FaceId;
}
/** 0 furious, 1 annoyed, 2 neutral, 3 pleased, 4 delighted, 5 worried, 6 blink, 7 shocked */
export type FaceId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/* ------------------------------------------------------------------ faces */

const CELL = 192;
const COLUMNS = 8;

function drawFace(ctx: CanvasRenderingContext2D, column: number, talking: boolean) {
  const x = column * CELL;
  const y = talking ? CELL : 0;
  ctx.save();
  ctx.translate(x + CELL / 2, y + CELL / 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;

  const eye = (sx: number, kind: 'dot' | 'closed' | 'smile' | 'narrow' | 'wide') => {
    const ex = sx * 34;
    ctx.lineWidth = 9;
    ctx.beginPath();
    if (kind === 'dot' || kind === 'narrow') {
      ctx.ellipse(ex, -6, 9.5, kind === 'dot' ? 14 : 8, 0, 0, Math.PI * 2);
      ctx.fill();
      if (kind === 'dot') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + 3, -12, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
      }
    } else if (kind === 'wide') {
      ctx.fillStyle = '#ffffff';
      ctx.arc(ex, -8, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex, -8, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'closed') {
      ctx.moveTo(ex - 12, -4);
      ctx.quadraticCurveTo(ex, 5, ex + 12, -4);
      ctx.stroke();
    } else {
      ctx.moveTo(ex - 13, 0);
      ctx.quadraticCurveTo(ex, -18, ex + 13, 0);
      ctx.stroke();
    }
  };
  const brow = (sx: number, inner: number, outer: number) => {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(sx * 21, inner);
    ctx.lineTo(sx * 48, outer);
    ctx.stroke();
  };
  const cheeks = (color: string, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(sx * 56, 18, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = INK;
  };
  const curve = (w: number, h: number, my = 30) => {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-w, my);
    ctx.quadraticCurveTo(0, my + h, w, my);
    ctx.stroke();
  };
  const open = (w: number, h: number, my = 34, fill = '#a8324a') => {
    ctx.beginPath();
    ctx.ellipse(0, my, w, h, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = INK;
  };

  switch (column) {
    case 0:
      cheeks(RED, 0.75);
      eye(-1, 'narrow');
      eye(1, 'narrow');
      brow(-1, -18, -36);
      brow(1, -18, -36);
      if (talking) open(17, 15, 38);
      else curve(17, -16, 44);
      break;
    case 1:
      cheeks('#ff8fa3', 0.6);
      eye(-1, 'narrow');
      eye(1, 'narrow');
      brow(-1, -26, -30);
      brow(1, -26, -30);
      if (talking) open(12, 9, 36);
      else curve(14, -7, 38);
      break;
    case 2:
      cheeks('#ff8fa3', 0.5);
      eye(-1, 'dot');
      eye(1, 'dot');
      if (talking) open(11, 10, 32);
      else curve(9, 5, 31);
      break;
    case 3:
      cheeks('#ff8fa3', 0.65);
      eye(-1, 'dot');
      eye(1, 'dot');
      if (talking) open(14, 12, 33);
      else curve(16, 15, 26);
      break;
    case 4:
      cheeks('#ff7f98', 0.8);
      eye(-1, 'smile');
      eye(1, 'smile');
      open(talking ? 17 : 19, talking ? 15 : 12, 31);
      break;
    case 5:
      cheeks('#9fc3ff', 0.55);
      eye(-1, 'dot');
      eye(1, 'dot');
      brow(-1, -40, -30);
      brow(1, -40, -30);
      if (talking) open(10, 12, 36);
      else curve(11, -8, 37);
      break;
    case 6:
      cheeks('#ff8fa3', 0.5);
      eye(-1, 'closed');
      eye(1, 'closed');
      curve(9, 4, 31);
      break;
    case 7:
      eye(-1, 'wide');
      eye(1, 'wide');
      brow(-1, -44, -42);
      brow(1, -44, -42);
      open(12, talking ? 20 : 16, 40);
      break;
  }
  ctx.restore();
}

let atlas: CanvasTexture | null = null;
function faceAtlas(): CanvasTexture {
  if (atlas) return atlas;
  const canvas = document.createElement('canvas');
  canvas.width = CELL * COLUMNS;
  canvas.height = CELL * 2;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < COLUMNS; i++) {
    drawFace(ctx, i, false);
    drawFace(ctx, i, true);
  }
  atlas = new CanvasTexture(canvas);
  atlas.colorSpace = SRGBColorSpace;
  atlas.minFilter = LinearFilter;
  atlas.generateMipmaps = false;
  return atlas;
}

const HEAD = 0.36;
const HEAD_Y = 1.3;
const patch = () => new SphereGeometry(HEAD + 0.006, 18, 12, Math.PI / 2 - 0.98, 1.96, 0.85, 1.42);

/* ----------------------------------------------------------------- bodies */

function buildHead(look: Look): Kit {
  const k = new Kit();
  k.ball(HEAD, 0, 0, 0, look.skin, 1, 0.96, 0.96);
  k.ball(0.055, -HEAD * 0.98, -0.02, 0, look.skin).ball(0.055, HEAD * 0.98, -0.02, 0, look.skin);
  const shell = (r: number, theta: number, tilt: number, color = look.hair) =>
    k.add(new SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, theta), color, 0, 0.012, -0.012, { rx: tilt });

  switch (look.style) {
    case 'short':
      shell(HEAD + 0.03, 1.42, -0.5);
      break;
    case 'side':
      shell(HEAD + 0.03, 1.45, -0.55);
      k.ball(0.15, 0.12, 0.3, 0.17, look.hair, 1.5, 0.6, 0.9);
      break;
    case 'bob':
      shell(HEAD + 0.045, 1.6, -0.42);
      for (const s of [-1, 1]) k.pill(0.1, 0.2, s * 0.33, -0.1, -0.02, look.hair);
      k.ball(0.33, 0, -0.08, -0.13, look.hair, 1.08, 1, 0.8);
      break;
    case 'long':
      shell(HEAD + 0.045, 1.6, -0.45);
      for (const s of [-1, 1]) k.pill(0.1, 0.42, s * 0.32, -0.22, -0.05, look.hair);
      k.pill(0.26, 0.4, 0, -0.24, -0.18, look.hair);
      break;
    case 'bun':
      shell(HEAD + 0.035, 1.5, -0.5);
      k.ball(0.16, 0, 0.42, -0.08, look.hair);
      break;
    case 'tail':
      shell(HEAD + 0.035, 1.5, -0.48);
      k.ball(0.12, 0.05, 0.34, -0.24, look.hair).pill(0.1, 0.34, 0.08, 0.1, -0.42, look.hair, { rx: 0.5 });
      break;
    case 'curly':
      for (const [x, y, z, r] of [
        [0, 0.33, 0, 0.17],
        [-0.2, 0.26, 0.05, 0.15],
        [0.2, 0.26, 0.05, 0.15],
        [-0.31, 0.1, -0.05, 0.14],
        [0.31, 0.1, -0.05, 0.14],
        [-0.14, 0.26, -0.2, 0.17],
        [0.14, 0.26, -0.2, 0.17],
        [-0.26, 0.02, -0.2, 0.15],
        [0.26, 0.02, -0.2, 0.15],
        [0, 0.08, -0.3, 0.19],
        [-0.1, 0.33, 0.15, 0.12],
        [0.1, 0.33, 0.15, 0.12],
      ] as const)
        k.ball(r, x, y, z, look.hair);
      break;
    case 'spiky':
      shell(HEAD + 0.025, 1.35, -0.45);
      for (let i = 0; i < 6; i++) {
        const a = (i / 5 - 0.5) * 1.9;
        k.cyl(0, 0.1, 0.24, Math.sin(a) * 0.3, 0.3 + Math.cos(a) * 0.09, 0.06, look.hair, { rz: -a * 0.8, rx: 0.25, seg: 8 });
      }
      break;
    case 'cap':
      shell(HEAD + 0.045, 1.42, -0.32);
      k.cyl(0.27, 0.27, 0.035, 0, 0.14, 0.27, look.hair, { rx: 0.12, seg: 18 });
      break;
    case 'bald':
      break;
    case 'buzz':
      shell(HEAD + 0.012, 1.44, -0.5);
      break;
    case 'curtain':
      // Parted in the middle, like in every series from Korea.
      shell(HEAD + 0.035, 1.5, -0.58);
      for (const s of [-1, 1]) k.ball(0.17, s * 0.15, 0.24, 0.2, look.hair, 1.05, 0.75, 0.75).pill(0.055, 0.12, s * 0.29, 0.1, 0.2, look.hair, { rz: s * 0.35 });
      break;
    case 'under':
      shell(HEAD + 0.012, 1.5, -0.55, shade(look.hair, 0.72));
      k.ball(0.27, 0, 0.27, -0.02, look.hair, 1, 0.62, 1.1).ball(0.17, 0.08, 0.33, 0.17, look.hair, 1.3, 0.7, 0.9);
      break;
    case 'mohawk':
      shell(HEAD + 0.008, 1.45, -0.5, shade(look.hair, 0.6));
      for (let i = 0; i < 8; i++) {
        const a = -0.75 + i * 0.32;
        k.cyl(0.02, 0.1, 0.26, 0, Math.cos(a) * 0.42, -Math.sin(a) * 0.4, look.hair, { rx: -a, seg: 8 });
      }
      break;
    case 'afro':
      k.ball(0.45, 0, 0.19, -0.2, look.hair, 1.08, 0.98, 0.86);
      for (let i = 0; i < 12; i++) k.ball(0.155, Math.cos((i / 11) * Math.PI) * 0.42, 0.17 + Math.sin((i / 11) * Math.PI) * 0.36, -0.08, look.hair);
      break;
    case 'mullet':
      // Business in the front, party in the back.
      shell(HEAD + 0.03, 1.45, -0.5);
      k.ball(0.14, -0.08, 0.3, 0.16, look.hair, 1.5, 0.6, 0.9);
      for (const x of [-0.2, -0.07, 0.07, 0.2]) k.pill(0.075, 0.26, x, -0.26, -0.24, look.hair, { rx: 0.2 });
      break;
    case 'emo':
      shell(HEAD + 0.04, 1.55, -0.45);
      k.ball(0.24, -0.13, 0.17, 0.2, look.hair, 1.1, 0.95, 0.7).pill(0.075, 0.16, -0.27, -0.02, 0.2, look.hair, { rz: 0.25 }).pill(0.07, 0.14, 0.31, -0.02, 0.06, look.hair);
      break;
    case 'bowl':
      k.add(new SphereGeometry(HEAD + 0.05, 20, 10, 0, Math.PI * 2, 0, 1.38), look.hair, 0, 0.02, 0, { rx: -0.06 }, new Vector3(1, 1.02, 1));
      k.ball(0.33, 0, 0.0, -0.1, look.hair, 1.06, 0.9, 0.85);
      break;
    case 'pixie':
      shell(HEAD + 0.035, 1.5, -0.5);
      for (const [x, r] of [[-0.2, 0.3], [-0.08, 0.15], [0.05, -0.1], [0.17, -0.35]] as const) k.pill(0.055, 0.12, x, 0.23, 0.24, look.hair, { rz: r + 0.5, rx: 0.4 });
      for (const s of [-1, 1]) k.pill(0.045, 0.1, s * 0.35, 0.0, 0.08, look.hair);
      break;
    case 'manbun':
      shell(HEAD + 0.022, 1.46, -0.52);
      k.ball(0.13, 0, 0.34, -0.22, look.hair).cyl(0.075, 0.085, 0.05, 0, 0.28, -0.18, INK, { rx: -0.6 });
      break;
    case 'dreads':
      shell(HEAD + 0.03, 1.5, -0.48);
      for (let i = 0; i < 13; i++) {
        const a = -0.35 + (i / 12) * (Math.PI + 0.7);
        k.pill(0.048, 0.3 + (i % 3) * 0.06, Math.cos(a) * 0.35, -0.16 - (i % 2) * 0.04, -Math.sin(a) * 0.3 - 0.04, look.hair);
      }
      break;
    case 'tito':
      // It has moved from the top to the sides.
      for (const s of [-1, 1]) k.ball(0.13, s * 0.31, 0.02, -0.06, look.hair, 0.55, 1.05, 1.3);
      k.ball(0.25, 0, -0.02, -0.21, look.hair, 1.15, 0.7, 0.62);
      for (let i = -2; i <= 2; i++) k.pill(0.008, 0.26, i * 0.035, 0.345, 0.02, look.hair, { rx: Math.PI / 2, rz: 0.12 });
      break;
    case 'bangs':
      shell(HEAD + 0.045, 1.6, -0.36);
      for (let i = -3; i <= 3; i++) k.pill(0.054, 0.07, i * 0.08, 0.205 - Math.abs(i) * 0.014, 0.292 - Math.abs(i) * 0.03, look.hair, { rx: -0.42 });
      for (const s of [-1, 1]) k.pill(0.1, 0.42, s * 0.32, -0.22, -0.05, look.hair);
      k.pill(0.26, 0.4, 0, -0.24, -0.18, look.hair);
      break;
    case 'wavy':
      shell(HEAD + 0.045, 1.6, -0.46);
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.ball(0.115 - i * 0.006, s * (0.32 + (i % 2) * 0.055), 0.04 - i * 0.13, -0.05 - (i % 2) * 0.03, look.hair);
      for (let i = 0; i < 4; i++) k.ball(0.26, (i % 2 ? -1 : 1) * 0.05, -0.02 - i * 0.14, -0.2, look.hair, 1.1, 0.7, 0.7);
      k.ball(0.15, 0.13, 0.28, 0.18, look.hair, 1.5, 0.65, 0.8);
      break;
    case 'pigtails':
      shell(HEAD + 0.035, 1.52, -0.47);
      for (const s of [-1, 1]) k.ball(0.055, s * 0.38, 0.13, -0.06, RED).pill(0.1, 0.3, s * 0.5, -0.06, -0.06, look.hair, { rz: s * 0.4 });
      break;
    case 'braids':
      shell(HEAD + 0.035, 1.55, -0.45);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 6; i++) k.ball(0.078 - i * 0.004, s * (0.34 - i * 0.012), -0.1 - i * 0.1, 0.07 + i * 0.012, look.hair, 1, 0.85, 1);
        k.ball(0.05, s * 0.27, -0.69, 0.14, GOLD);
      }
      break;
    case 'space':
      shell(HEAD + 0.035, 1.5, -0.48);
      for (const s of [-1, 1]) k.ball(0.145, s * 0.24, 0.36, -0.05, look.hair).cyl(0.09, 0.1, 0.04, s * 0.19, 0.28, -0.04, shade(look.hair, 0.7), { rz: s * -0.6 });
      break;
    case 'halfup':
      shell(HEAD + 0.04, 1.6, -0.46);
      k.ball(0.12, 0, 0.37, -0.16, look.hair);
      for (const s of [-1, 1]) k.pill(0.09, 0.38, s * 0.32, -0.2, -0.08, look.hair);
      k.pill(0.25, 0.36, 0, -0.22, -0.19, look.hair);
      break;
    case 'sidebraid':
      shell(HEAD + 0.04, 1.55, -0.46);
      k.ball(0.15, -0.13, 0.29, 0.17, look.hair, 1.5, 0.6, 0.85);
      for (let i = 0; i < 6; i++) k.ball(0.095 - i * 0.006, 0.31 - i * 0.03, -0.1 - i * 0.1, 0.02 + i * 0.038, look.hair, 1, 0.82, 1);
      k.ball(0.045, 0.14, -0.69, 0.23, RED);
      break;
    case 'beanie':
      shell(HEAD + 0.055, 1.35, -0.34);
      k.ring(HEAD + 0.03, 0.05, 0, 0.1, -0.03, shade(look.hair, 0.82), { rx: Math.PI / 2 - 0.34 }).ball(0.08, 0, 0.44, -0.14, PAPERISH);
      break;
    case 'bucket':
      k.cyl(0.29, 0.38, 0.27, 0, 0.27, -0.02, look.hair, { seg: 20 }).cyl(0.37, 0.52, 0.12, 0, 0.12, -0.02, shade(look.hair, 0.88), { seg: 20 });
      break;
    case 'backcap':
      shell(HEAD + 0.045, 1.42, -0.3);
      k.cyl(0.26, 0.26, 0.035, 0, 0.02, -0.33, look.hair, { rx: 0.3, seg: 18 }).ball(0.15, 0, 0.22, 0.26, '#2b1f1c', 1.5, 0.5, 0.6);
      break;
    case 'salakot':
      k.cyl(0.02, 0.62, 0.34, 0, 0.36, -0.01, '#d6a75c', { seg: 24 }).cyl(0.62, 0.6, 0.03, 0, 0.18, -0.01, '#a9713c', { seg: 24 }).cyl(0.02, 0.05, 0.12, 0, 0.57, -0.01, '#8a5a3a');
      shell(HEAD + 0.02, 1.4, -0.45);
      break;
    case 'hijab':
      // A cloth around the head that leaves the face free and falls over the shoulders.
      shell(HEAD + 0.05, 1.72, -0.62);
      k.ball(0.37, 0, -0.03, -0.09, look.hair, 1.06, 1.04, 0.9);
      for (const s of [-1, 1]) k.pill(0.12, 0.2, s * 0.3, -0.12, 0.03, look.hair, { rz: s * -0.12 });
      k.add(new SphereGeometry(0.36, 18, 8, 0, Math.PI * 2, 0, 1.45), look.hair, 0, -0.5, 0.02, {}, new Vector3(1, 0.72, 0.86));
      break;
  }

  for (const extra of look.extra) {
    if (extra === 'headset') {
      for (const s of [-1, 1]) k.cyl(0.1, 0.1, 0.08, s * (HEAD + 0.02), 0, 0, INK, { rz: Math.PI / 2 });
      k.ring(HEAD + 0.065, 0.028, 0, 0, 0, INK, { arc: Math.PI });
      k.pill(0.018, 0.2, -0.3, -0.13, 0.2, INK, { rx: Math.PI / 2, ry: 0.5 }).ball(0.04, -0.2, -0.15, 0.32, RED);
    }
    if (extra === 'mustache') for (const s of [-1, 1]) k.pill(0.028, 0.085, s * 0.062, -0.095, 0.335, look.style === 'cap' || look.style === 'bald' ? '#2b1f1c' : look.hair, { rz: s * 1.25, ry: s * 0.2 });
    if (extra === 'mask') {
      k.ball(0.25, 0, -0.14, 0.165, '#cfe6f7', 1.02, 0.68, 0.82);
      for (const s of [-1, 1]) k.pill(0.007, 0.2, s * 0.31, -0.06, 0.1, PAPERISH, { rx: Math.PI / 2 - 0.2, rz: s * 0.3 });
    }
    if (extra === 'earrings') for (const s of [-1, 1]) k.ring(0.042, 0.011, s * 0.372, -0.115, 0.01, GOLD, { ry: Math.PI / 2 });
    if (extra === 'flower') {
      for (let i = 0; i < 5; i++) k.ball(0.055, -0.27 + Math.cos(i * 1.257) * 0.055, 0.21 + Math.sin(i * 1.257) * 0.055, 0.22, '#fff4f7', 1, 1, 0.5);
      k.ball(0.035, -0.28, 0.21, 0.25, GOLD);
    }
    if (extra === 'bow') {
      for (const s of [-1, 1]) k.cyl(0.03, 0.1, 0.16, -0.18 + s * 0.09, 0.35, 0.1, '#e2434f', { rz: s * (Math.PI / 2), seg: 8 });
      k.ball(0.042, -0.18, 0.35, 0.11, '#b3223a');
    }
    if (extra === 'crown') {
      k.cyl(0.24, 0.22, 0.1, 0, 0.37, -0.02, GOLD, { seg: 20 });
      for (let i = 0; i < 8; i++) k.cyl(0, 0.05, 0.12, Math.cos((i / 8) * 6.283) * 0.225, 0.47, -0.02 + Math.sin((i / 8) * 6.283) * 0.225, GOLD, { seg: 6 }).ball(0.022, Math.cos((i / 8) * 6.283) * 0.24, 0.37, -0.02 + Math.sin((i / 8) * 6.283) * 0.24, i % 2 ? '#e2434f' : '#4f8df0');
    }
    if (extra === 'catears') {
      k.ring(HEAD + 0.05, 0.016, 0, 0, -0.02, INK, { arc: Math.PI });
      for (const s of [-1, 1]) k.cyl(0, 0.1, 0.19, s * 0.2, 0.42, -0.02, INK, { seg: 4, rz: s * -0.35, ry: 0.4 }).cyl(0, 0.06, 0.12, s * 0.2, 0.41, 0.035, '#ff9fb6', { seg: 4, rz: s * -0.35, ry: 0.4 });
    }
    if (extra === 'band') k.ring(HEAD + 0.035, 0.032, 0, 0.12, 0.0, '#e2434f', { rx: Math.PI / 2 - 0.1 });
    if (extra === 'beard') k.ball(0.25, 0, -0.17, 0.1, look.style === 'cap' ? '#3a2c2c' : look.hair, 1.08, 0.72, 0.86);
  }
  return k;
}

/** Sleeves: none, short, long, or big ones made of stiff cloth. */
const SLEEVE: Partial<Record<Wear, 'none' | 'short' | 'butterfly'>> = { jersey: 'none', sando: 'none', shirt: 'short', polo: 'short', blouse: 'short', pe: 'short', stripes: 'short', dress: 'short', overalls: 'short', apron: 'short', terno: 'butterfly' };
/** What is worn below an open jacket. */
const INSIDE = '#f4f5fa';

function shoes(k: Kit, kind: Shoes, x: number, y: number, z: number, skin: string): void {
  if (kind === 'black') k.box(0.17, 0.1, 0.27, x, y, z, INK);
  if (kind === 'sneakers') k.box(0.17, 0.08, 0.27, x, y + 0.015, z, '#f5f6fa').box(0.18, 0.035, 0.285, x, y - 0.035, z, '#e2434f', { r: 0.01 }).box(0.1, 0.03, 0.1, x, y + 0.06, z + 0.03, '#4f8df0', { r: 0.01 });
  if (kind === 'tsinelas') k.box(0.17, 0.035, 0.29, x, y - 0.035, z, '#2f6fe0', { r: 0.015 }).ball(0.07, x, y + 0.01, z + 0.02, skin, 1, 0.55, 1.6).box(0.15, 0.022, 0.05, x, y + 0.045, z + 0.05, '#f5f6fa', { r: 0.01 });
  if (kind === 'clogs') {
    k.box(0.19, 0.1, 0.29, x, y, z, '#57c08a', { r: 0.045 });
    for (const [a, b] of [[-0.035, 0.08], [0.035, 0.08], [0, 0.04], [-0.035, 0.0], [0.035, 0.0]] as const) k.ball(0.013, x + a, y + 0.052, z + b, '#2c7d55');
  }
  if (kind === 'boots') k.box(0.18, 0.11, 0.28, x, y, z, '#7a4a28').cyl(0.105, 0.1, 0.2, x, y + 0.13, z - 0.05, '#7a4a28').box(0.19, 0.03, 0.29, x, y - 0.045, z, '#3a2416', { r: 0.01 });
}

/** One leg and one shoe. */
function leg(k: Kit, look: Look, s: number): void {
  const long = look.wear === 'dress' || look.wear === 'terno';
  const bottom: Bottom = long ? 'maxi' : (look.bottom ?? 'long');
  const foot = look.shoes ?? 'black';
  const x = s * 0.12;
  if (bottom === 'long') k.pill(0.1, 0.34, x, 0.27, 0, look.legs);
  else k.pill(0.072, 0.36, x, 0.26, 0, look.skin);
  if (bottom === 'shorts') k.cyl(0.115, 0.135, 0.22, x, 0.42, 0, look.legs, { seg: 14 });
  if (look.wear === 'pe' && bottom === 'long') k.box(0.02, 0.42, 0.05, s * 0.222, 0.27, 0, PAPERISH, { r: 0 });
  if (foot === 'black' && bottom !== 'long') k.cyl(0.078, 0.078, 0.1, x, 0.13, 0, PAPERISH);
  shoes(k, foot, x, 0.05, 0.05, look.skin);
}

function buildBody(look: Look, standing: boolean, withLegs = true): Kit {
  const k = new Kit();
  const { legs, wear, top } = look;
  const long = wear === 'dress' || wear === 'terno';
  const bottom: Bottom = long ? 'maxi' : (look.bottom ?? 'long');
  if (standing) {
    if (withLegs) for (const s of [-1, 1]) leg(k, look, s);
    if (bottom === 'skirt') {
      k.cyl(0.2, 0.33, 0.3, 0, 0.43, 0, legs, { seg: 20 });
      for (let i = 0; i < 12; i++) k.box(0.012, 0.29, 0.012, Math.cos((i / 12) * 6.283) * 0.27, 0.43, Math.sin((i / 12) * 6.283) * 0.27, shade(legs, 0.75), { r: 0, ry: -(i / 12) * 6.283, rz: 0 });
    }
    if (bottom === 'maxi') k.cyl(0.21, 0.4, 0.62, 0, 0.36, 0, long ? top : legs, { seg: 22 }).cyl(0.405, 0.41, 0.03, 0, 0.065, 0, shade(long ? top : legs, 0.8), { seg: 22 });
  } else {
    for (const s of [-1, 1]) k.pill(0.1, 0.3, s * 0.13, 0.46, 0.18, legs, { rx: Math.PI / 2 }).pill(0.09, 0.26, s * 0.13, 0.24, 0.38, legs);
  }
  const jacket = wear === 'varsity' || wear === 'denim' || wear === 'blazer' || wear === 'flannel' || wear === 'lab';
  k.pill(0.255, 0.26, 0, 0.72, 0, top);
  if (standing && !long) k.ball(0.255, 0, 0.46, 0, legs, 0.97, 0.6, 0.97);
  // A belt hides where the shirt ends.
  if (standing && !long) k.cyl(0.259, 0.255, 0.05, 0, 0.545, 0, shade(legs, 0.7), { seg: 26 });
  // Worn over the pants, not tucked in.
  if (standing && ['shirt', 'stripes', 'hoodie', 'jersey', 'sando', 'sweater', 'flannel', 'denim', 'varsity', 'pe', 'apron', 'blazer'].includes(wear)) k.cyl(0.257, 0.272, 0.13, 0, 0.525, 0, top, { seg: 24 });
  k.cyl(0.1, 0.12, 0.1, 0, 1.0, 0, look.skin);
  /** Something flat on the chest. */
  const front = (w: number, h: number, x: number, y: number, c: string, z = 0.246) => k.box(w, h, 0.022, x, y, z - Math.abs(x) * 0.28, c, { r: 0.006, ry: x * 1.5, rx: -0.05 });
  /** All the way around. */
  const hoop = (y: number, h: number, c: string, r = 0.26) => k.cyl(r, r, h, 0, y, 0, c, { seg: 24 });
  const collar = (c: string) => {
    for (const s of [-1, 1]) k.box(0.15, 0.045, 0.1, s * 0.075, 0.975, 0.12, c, { rz: s * -0.42, rx: 0.35 });
  };
  const buttons = (c: string, n = 3) => {
    for (let i = 0; i < n; i++) k.ball(0.016, 0, 0.88 - i * 0.1, 0.25 + i * 0.006, c);
  };
  if (jacket) {
    // An open jacket shows what is below it.
    k.box(0.17, 0.42, 0.03, 0, 0.73, 0.238, INSIDE, { r: 0.012, rx: -0.03 }).cyl(0.15, 0.17, 0.05, 0, 0.965, 0.02, INSIDE);
    for (const s of [-1, 1]) k.box(0.025, 0.44, 0.04, s * 0.095, 0.72, 0.24, shade(top, 0.72), { r: 0.008, rx: -0.03 });
  }
  switch (wear) {
    case 'polo':
      // Collar, buttons and a pocket: the uniform nobody asked for.
      collar(PAPERISH);
      buttons(PAPERISH);
      k.box(0.1, 0.1, 0.02, 0.12, 0.79, 0.228, shade(top, 0.9), { rx: -0.08, ry: 0.42 });
      break;
    case 'blouse':
      collar(shade(top, 0.92));
      k.box(0.2, 0.05, 0.03, 0, 0.92, 0.215, '#23408f', { r: 0.02 }).ball(0.03, 0, 0.92, 0.235, '#7a1526');
      for (const s of [-1, 1]) k.box(0.045, 0.13, 0.02, s * 0.03, 0.85, 0.245, s < 0 ? '#23408f' : '#7a1526', { rz: s * 0.25, r: 0.005 });
      break;
    case 'hoodie':
      k.ring(0.17, 0.065, 0, 0.96, -0.02, shade(top, 0.88), { rx: Math.PI / 2 - 0.25 });
      k.ball(0.17, 0, 0.93, -0.2, shade(top, 0.88), 1.1, 0.8, 0.6);
      for (const s of [-1, 1]) k.pill(0.012, 0.14, s * 0.06, 0.84, 0.25, PAPERISH);
      k.box(0.27, 0.12, 0.05, 0, 0.6, 0.235, shade(top, 0.88));
      break;
    case 'pe':
      k.cyl(0.13, 0.16, 0.05, 0, 0.97, 0.01, '#23408f');
      for (const s of [-1, 1]) k.box(0.03, 0.4, 0.2, s * 0.252, 0.72, 0, s < 0 ? '#23408f' : '#7a1526', { r: 0.01 });
      front(0.13, 0.055, 0, 0.8, GOLD);
      break;
    case 'jersey':
      k.cyl(0.12, 0.15, 0.04, 0, 0.965, 0.01, PAPERISH);
      hoop(0.485, 0.035, PAPERISH, 0.274);
      // Number 11. Everybody wants to be number 11.
      for (const x of [-0.045, 0.045]) front(0.035, 0.17, x, 0.75, PAPERISH);
      for (const s of [-1, 1]) k.box(0.03, 0.36, 0.08, s * 0.25, 0.7, 0, PAPERISH, { r: 0.01 });
      break;
    case 'stripes':
      for (let i = 0; i < 4; i++) hoop(0.5 + i * 0.115, 0.045, i % 2 ? PAPERISH : shade(top, 0.62), i ? 0.259 : 0.274);
      k.cyl(0.13, 0.16, 0.04, 0, 0.97, 0.01, shade(top, 0.62));
      break;
    case 'flannel':
      for (let i = 0; i < 4; i++) hoop(0.56 + i * 0.11, 0.02, shade(top, 0.55), 0.258);
      for (const x of [-0.21, -0.15, 0.15, 0.21]) k.box(0.016, 0.42, 0.02, x, 0.72, Math.sqrt(0.0665 - x * x), GOLD, { r: 0, ry: x * 3.6 });
      collar(top);
      break;
    case 'varsity':
      hoop(0.485, 0.06, PAPERISH, 0.274);
      hoop(0.485, 0.02, GOLD, 0.277);
      k.ring(0.15, 0.03, 0, 0.97, 0, PAPERISH, { rx: Math.PI / 2 - 0.2 });
      front(0.075, 0.08, 0.15, 0.82, GOLD, 0.262);
      break;
    case 'denim':
      collar('#3d5f94');
      for (const s of [-1, 1]) front(0.09, 0.08, s * 0.155, 0.83, '#6f93c9', 0.262);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.ball(0.012, s * 0.115, 0.88 - i * 0.13, 0.245, '#d9a441');
      break;
    case 'blazer':
      for (const s of [-1, 1]) k.box(0.075, 0.26, 0.03, s * 0.095, 0.86, 0.232, shade(top, 0.8), { r: 0.012, rz: s * 0.24, rx: -0.08 });
      front(0.055, 0.03, 0.16, 0.84, PAPERISH, 0.262);
      buttons(GOLD, 0);
      k.ball(0.018, 0.1, 0.66, 0.262, GOLD).ball(0.018, 0.1, 0.57, 0.262, GOLD);
      break;
    case 'sweater':
      k.ring(0.15, 0.045, 0, 0.965, 0, shade(top, 0.85), { rx: Math.PI / 2 - 0.12 });
      hoop(0.485, 0.05, shade(top, 0.85), 0.274);
      // Knitted by somebody's lola, in a country without winter.
      for (let i = 0; i < 9; i++) k.cyl(0, 0.032, 0.05, Math.sin((i / 8 - 0.5) * 2.4) * 0.258, 0.78 + (i % 2) * 0.03, Math.cos((i / 8 - 0.5) * 2.4) * 0.258, i % 2 ? PAPERISH : GOLD, { seg: 4 });
      hoop(0.71, 0.018, PAPERISH, 0.2585);
      break;
    case 'sando':
      k.ball(0.17, 0, 0.99, 0.09, look.skin, 1, 0.42, 0.85);
      for (const s of [-1, 1]) k.ball(0.1, s * 0.235, 0.92, 0, look.skin, 0.75, 1, 1);
      break;
    case 'overalls':
      front(0.26, 0.2, 0, 0.72, legs, 0.255);
      hoop(0.555, 0.13, legs, 0.262);
      for (const s of [-1, 1]) k.box(0.04, 0.24, 0.03, s * 0.12, 0.89, 0.2, legs, { r: 0.01, rx: -0.35 }).ball(0.02, s * 0.115, 0.8, 0.262, GOLD);
      front(0.11, 0.07, 0, 0.71, shade(legs, 0.82), 0.27);
      break;
    case 'dress':
      hoop(0.6, 0.05, shade(top, 0.7), 0.258);
      for (let i = 0; i < 14; i++) k.ball(0.022, Math.sin(i * 2.4) * 0.3, 0.12 + (i / 14) * 0.38, Math.cos(i * 2.4) * (0.4 - (i / 14) * 0.13), PAPERISH);
      k.cyl(0.13, 0.16, 0.04, 0, 0.97, 0.01, PAPERISH);
      break;
    case 'barong':
      // Thin cloth, long sleeves, and embroidery down the middle.
      collar('#fbf5e2');
      k.cyl(0.265, 0.285, 0.18, 0, 0.52, 0, top, { seg: 22 });
      for (let i = 0; i < 6; i++) k.ball(0.02, 0, 0.9 - i * 0.065, 0.25, '#b98f3f', 1, 1, 0.5);
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.ball(0.021, s * (0.055 + (i % 2) * 0.02), 0.9 - i * 0.065, 0.246, '#d9bf86', 1, 0.7, 0.4);
      break;
    case 'terno':
      for (let i = 0; i < 9; i++) k.ball(0.024, Math.sin((i / 8 - 0.5) * 2) * 0.24, 0.9 - Math.cos((i / 8 - 0.5) * 2) * 0.07, Math.cos((i / 8 - 0.5) * 2) * 0.235, GOLD, 1, 1, 0.5);
      hoop(0.6, 0.035, GOLD, 0.258);
      for (let i = 0; i < 12; i++) k.ball(0.028, Math.cos((i / 12) * 6.283) * 0.385, 0.13, Math.sin((i / 12) * 6.283) * 0.385, GOLD, 1, 1.4, 1);
      break;
    case 'lab':
      k.cyl(0.27, 0.31, 0.34, 0, 0.44, 0, top, { seg: 22 });
      k.box(0.13, 0.36, 0.04, 0, 0.44, 0.285, standing ? legs : top, { r: 0.01 });
      collar(top);
      front(0.09, 0.09, 0.155, 0.8, shade(top, 0.9), 0.262);
      for (const [x, c] of [[0.135, '#2f6fe0'], [0.165, '#e2434f']] as const) k.pill(0.008, 0.07, x, 0.85, 0.232, c);
      break;
    case 'apron':
      front(0.3, 0.36, 0, 0.66, '#7a1526', 0.258);
      for (const s of [-1, 1]) k.box(0.022, 0.22, 0.02, s * 0.1, 0.91, 0.19, '#7a1526', { r: 0.005, rz: s * 0.25, rx: -0.4 });
      front(0.16, 0.08, 0, 0.6, '#f2b71f', 0.274);
      break;
    case 'raincoat':
      k.cyl(0.25, 0.36, 0.42, 0, 0.5, 0, top, { seg: 22 });
      k.ring(0.17, 0.07, 0, 0.96, -0.02, shade(top, 0.92), { rx: Math.PI / 2 - 0.25 }).ball(0.18, 0, 0.94, -0.2, shade(top, 0.92), 1.1, 0.85, 0.6);
      for (let i = 0; i < 4; i++) k.box(0.05, 0.02, 0.02, 0, 0.86 - i * 0.13, 0.262 + i * 0.012, INK, { r: 0 });
      break;
    case 'toga':
      k.cyl(0.24, 0.42, 0.72, 0, 0.55, 0, top, { seg: 18 });
      for (const s of [-1, 1]) k.box(0.09, 0.62, 0.03, s * 0.11, 0.62, 0.29, GOLD, { rx: -0.2, rz: s * 0.06 });
      break;
    case 'shirt':
      k.cyl(0.13, 0.16, 0.04, 0, 0.965, 0.01, shade(top, 0.86));
      break;
  }
  for (const extra of look.extra) {
    if (extra === 'tie') k.box(0.08, 0.3, 0.03, 0, 0.74, 0.25, RED, { rx: -0.1 }).box(0.24, 0.05, 0.06, 0, 0.95, 0.2, PAPERISH);
    if (extra === 'lace') k.box(0.03, 0.3, 0.02, -0.07, 0.84, 0.262, '#23408f', { rz: 0.22 }).box(0.03, 0.3, 0.02, 0.07, 0.84, 0.262, '#7a1526', { rz: -0.22 }).box(0.15, 0.2, 0.02, 0, 0.62, 0.285, PAPERISH).box(0.07, 0.08, 0.022, -0.025, 0.64, 0.288, '#9db8e8');
    if (extra === 'pearls') for (let i = -3; i <= 3; i++) k.ball(0.03, i * 0.052, 0.975 - (9 - i * i) * 0.008, 0.235 - i * i * 0.007, '#f6d5df');
    if (extra === 'scarf') k.ring(0.175, 0.066, 0, 0.99, 0.01, RED, { rx: Math.PI / 2 - 0.12 }).box(0.1, 0.26, 0.04, 0.1, 0.83, 0.235, RED, { rz: 0.12 });
    if (extra === 'backpack') {
      k.box(0.36, 0.42, 0.2, 0, 0.74, -0.33, '#23408f', { r: 0.08 }).box(0.26, 0.18, 0.07, 0, 0.65, -0.45, '#7a1526', { r: 0.03 });
      for (const s of [-1, 1]) k.box(0.05, 0.36, 0.03, s * 0.17, 0.79, 0.19, '#1b3376', { r: 0.01, rx: -0.15 });
    }
    if (extra === 'sash') k.box(0.1, 0.62, 0.02, 0, 0.72, 0.262, '#f2b71f', { rz: 0.72, r: 0.005 }).box(0.03, 0.5, 0.024, 0, 0.72, 0.264, '#7a1526', { rz: 0.72, r: 0 });
  }
  return k;
}

const PAPERISH = '#fbfbff';

/** The same color, a little darker. */
function shade(hex: string, by: number): string {
  const n = parseInt(hex.slice(1), 16);
  const part = (x: number) => Math.round(((n >> x) & 255) * by).toString(16).padStart(2, '0');
  return `#${part(16)}${part(8)}${part(0)}`;
}

function buildArms(look: Look, standing: boolean, sides: readonly number[] = [-1, 1]): Kit {
  const k = new Kit();
  const sleeve = SLEEVE[look.wear];
  const cloth = look.wear === 'varsity' ? PAPERISH : look.top;
  for (const s of sides) {
    if (standing) {
      const bare = sleeve === 'none' || sleeve === 'short' || sleeve === 'butterfly';
      k.pill(bare ? 0.066 : 0.075, 0.32, s * 0.31, 0.68, 0.02, bare ? look.skin : cloth, { rz: s * 0.16 }).ball(0.08, s * 0.36, 0.45, 0.04, look.skin);
      if (sleeve === 'short') k.cyl(0.082, 0.098, 0.18, s * 0.288, 0.81, 0.015, look.top, { rz: s * 0.16, seg: 14 }).ball(0.083, s * 0.272, 0.9, 0.012, look.top);
      if (sleeve === 'none') k.ball(0.075, s * 0.265, 0.9, 0.012, look.skin);
      // Stiff, high and wide: the sleeves of a terno.
      if (sleeve === 'butterfly') k.cyl(0.21, 0.21, 0.09, s * 0.3, 0.95, 0, look.top, { rz: Math.PI / 2 + s * 0.35, seg: 20 }).cyl(0.215, 0.215, 0.02, s * 0.352, 0.968, 0, GOLD, { rz: Math.PI / 2 + s * 0.35, seg: 20 });
      if (look.wear === 'varsity') k.cyl(0.08, 0.08, 0.04, s * 0.348, 0.52, 0.035, look.top, { rz: s * 0.16 });
    } else {
      k.pill(0.075, 0.2, s * 0.29, 0.8, 0.08, cloth, { rx: 0.5, rz: s * 0.2 });
      k.pill(0.07, 0.24, s * 0.24, 0.76, 0.32, cloth, { rx: Math.PI / 2 - 0.05, rz: s * -0.3 }).ball(0.08, s * 0.17, 0.78, 0.5, look.skin);
    }
  }
  return k;
}

/** Dark ones, for inside. */
function buildShades(): Kit {
  const k = new Kit();
  for (const s of [-1, 1]) k.ball(0.095, s * 0.128, 0.015, 0.315, '#141726', 1.05, 0.82, 0.42).pill(0.012, 0.26, s * 0.33, 0.04, 0.18, '#141726', { rx: Math.PI / 2 });
  k.box(0.08, 0.022, 0.02, 0, 0.045, 0.368, '#141726');
  return k;
}
function buildGlasses(): Kit {
  const k = new Kit();
  for (const s of [-1, 1]) k.ring(0.088, 0.0125, s * 0.128, 0.02, 0.345, INK, { ry: s * 0.34 });
  k.box(0.07, 0.018, 0.018, 0, 0.04, 0.368, INK);
  return k;
}

/** The hat that everybody is here for. */
function buildCap(): Kit {
  const k = new Kit();
  k.cyl(0.27, 0.3, 0.14, 0, 0.3, -0.03, '#1c2030', { seg: 18 }).box(0.74, 0.035, 0.74, 0, 0.385, -0.03, '#1c2030', { ry: Math.PI / 4 });
  k.ball(0.03, 0, 0.41, -0.03, GOLD).pill(0.012, 0.2, 0.36, 0.31, 0.2, GOLD).ball(0.035, 0.36, 0.18, 0.2, GOLD, 1, 1.6, 1);
  return k;
}

export class Character {
  readonly group = new Group();
  private readonly headGroup = new Group();
  private readonly body: Mesh;
  private readonly arms: Mesh;
  private readonly map: Texture;
  private face: FaceId = 2;
  private talkUntil = 0;
  private blinkAt: number;
  private readonly phase: number;
  /** Paused characters freeze mid-blink on the "not responding" title screen. */
  frozen = false;
  busy = true;
  calling = false;
  /** Where the head turns to, in radians. */
  gaze = 0;
  /** How far it hangs down. For people who sleep in trains. */
  droop = 0;
  /** 0: stands. 1: walks. Only for people who were built with limbs. */
  stride = 0;
  /** How far the legs have come. */
  step = 0;
  /** What the arms do: 0 nothing, 1 wave, 2 up in the air, 3 on the hips. */
  arms2: 0 | 1 | 2 | 3 = 0;
  private readonly limbs: { legs: Group[]; hands: Group[] } | null = null;
  private lift = 0;
  private high = 0;

  constructor(
    readonly id: string,
    material: MeshLambertMaterial,
    readonly standing = false,
    look: Look,
    /** Legs and arms that can move, for people who walk around. */
    limbs = false,
  ) {
    this.phase = [...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) * 0.37;
    this.blinkAt = 1 + (this.phase % 4);
    this.body = buildBody(look, standing, !limbs).bake(material);
    this.arms = limbs ? new ThreeMesh() : buildArms(look, standing).bake(material);
    if (limbs) {
      /** A part that turns around a joint. */
      const joint = (k: Kit, x: number, y: number): Group => {
        const g = new Group();
        const m = k.bake(material);
        m.position.set(-x, -y, 0);
        g.position.set(x, y, 0);
        g.add(m);
        this.group.add(g);
        return g;
      };
      const legOf = (s: number) => {
        const k = new Kit();
        leg(k, look, s);
        return joint(k, s * 0.12, 0.5);
      };
      this.limbs = { legs: [legOf(-1), legOf(1)], hands: [-1, 1].map((s) => joint(buildArms(look, true, [s]), s * 0.27, 0.9)) };
    }
    const head = buildHead(look).bake(material);
    this.map = faceAtlas().clone();
    this.map.repeat.set(1 / COLUMNS, 1 / 2);
    const face = new ThreeMesh(patch(), new MeshBasicMaterial({ map: this.map, transparent: true, depthWrite: false, toneMapped: false }));
    face.renderOrder = 2;
    this.headGroup.add(head, face);
    if (look.extra.includes('glasses')) this.headGroup.add(buildGlasses().bake(material, false));
    if (look.extra.includes('shades')) this.headGroup.add(buildShades().bake(material, false));
    this.headGroup.position.y = HEAD_Y;
    this.group.add(this.body, this.arms, this.headGroup);
    if (look.wear === 'toga') this.headGroup.add(buildCap().bake(material));
    this.face = look.face;
    this.show(look.face, false);
  }

  /** For guests who leave: gives the memory of the phone back. */
  dispose() {
    this.group.traverse((o) => {
      if (o instanceof ThreeMesh) o.geometry.dispose();
    });
    this.map.dispose();
    this.group.removeFromParent();
  }

  get headHeight() {
    return HEAD_Y * this.group.scale.y;
  }

  setFace(face: FaceId) {
    this.face = face;
  }

  talk(seconds: number) {
    this.talkUntil = performance.now() / 1000 + seconds;
  }

  hush() {
    this.talkUntil = 0;
  }

  private show(face: FaceId, talking: boolean) {
    this.map.offset.set(face / COLUMNS, talking ? 0 : 0.5);
  }

  hop() {
    gsap
      .timeline()
      .to(this.group.scale, { y: 0.86, x: 1.08, z: 1.08, duration: 0.1 })
      .to(this.group.position, { y: '+=0.34', duration: 0.2, ease: 'power2.out' }, '<0.06')
      .to(this.group.scale, { y: 1.08, x: 0.95, z: 0.95, duration: 0.16 }, '<')
      .to(this.group.position, { y: '-=0.34', duration: 0.22, ease: 'power2.in' })
      .to(this.group.scale, { y: 1, x: 1, z: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
  }

  shake() {
    gsap.fromTo(this.group.rotation, { z: -0.07 }, { z: 0.07, duration: 0.055, repeat: 7, yoyo: true, onComplete: () => void (this.group.rotation.z = 0) });
  }

  update(t: number, now: number) {
    if (this.frozen) return;
    const p = t + this.phase;
    const talking = now < this.talkUntil;
    if (t > this.blinkAt + 0.13) this.blinkAt = t + 2 + (Math.sin(p * 12.7) + 1) * 2;
    const blinking = t > this.blinkAt && this.face !== 4 && this.face !== 7 && !talking;
    this.show(blinking ? 6 : this.face, talking && Math.sin(now * 21) > -0.15);

    this.headGroup.rotation.z = Math.sin(p * 0.8) * 0.05 + (talking ? Math.sin(now * 9) * 0.035 : 0);
    this.headGroup.rotation.x = talking ? Math.sin(now * 7) * 0.04 : Math.sin(p * 0.5) * 0.02;
    if (this.droop) (this.headGroup.rotation.x += this.droop), (this.headGroup.rotation.z += this.droop * 0.5);
    this.headGroup.position.y = HEAD_Y + Math.sin(p * 1.7) * 0.008;
    this.headGroup.rotation.y += (this.gaze - this.headGroup.rotation.y) * 0.12;
    if (this.limbs) {
      const swing = Math.sin(this.step) * this.stride;
      const [left, right] = this.limbs.legs as [Group, Group];
      left.rotation.x = swing * 0.62;
      right.rotation.x = -swing * 0.62;
      const [l, r] = this.limbs.hands as [Group, Group];
      // Whoever talks needs at least one hand for it.
      this.lift += ((talking ? 1 : 0) - this.lift) * 0.1;
      l.rotation.x = -swing * 0.55;
      r.rotation.x = swing * 0.55 - this.lift * (0.75 + Math.sin(now * 5.3) * 0.22);
      // Up in the air, or only one of them, to say hello.
      this.high += ((this.arms2 === 2 || this.arms2 === 1 ? 1 : 0) - this.high) * 0.16;
      const wave = this.arms2 === 1 ? Math.sin(now * 11) * 0.3 : Math.sin(now * 7) * 0.14;
      l.rotation.z = this.arms2 === 1 ? 0 : -this.high * (2.5 + wave);
      r.rotation.z = this.lift * Math.sin(now * 3.1) * 0.12 + this.high * (2.5 + wave);
      const bob = Math.abs(Math.cos(this.step)) * 0.035 * this.stride;
      this.body.position.y = bob;
      this.headGroup.position.y += bob;
    }
    if (this.calling) {
      this.arms.position.y = 0.03 + Math.abs(Math.sin(now * 7)) * 0.09;
      this.arms.rotation.x = -0.12 - Math.abs(Math.sin(now * 7)) * 0.18;
    } else {
      this.arms.position.y = this.busy && !this.standing ? Math.max(0, Math.sin(now * 13 + this.phase) * Math.sin(p * 0.9)) * 0.03 : 0;
      this.arms.rotation.x = 0;
    }
  }
}
