/** Furniture and other things that stand around in more than one place. */
import { BufferGeometry, Color, InstancedMesh, MeshBasicMaterial, Object3D, Vector3 } from 'three';
import type { Kit } from '../kit.ts';
import type { Rect, Workshop } from '../place.ts';

export const WHITE = '#f5f6fa';
export const WOOD = '#b98350';
export const WOOD_2 = '#8f5f38';
export const STEEL = '#aeb6c8';
export const DARK = '#2b3150';

/** The same numbers every time, so a street looks the same when one comes back. */
export const luck = (n: number): number => Math.abs(Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1;
export const oneOf = <T,>(list: readonly T[], n: number): T => list[Math.floor(luck(n) * list.length)]!;
export const around = (x: number, z: number, w: number, d: number): Rect => [x - w / 2, z - d / 2, x + w / 2, z + d / 2];

export function tiles(k: Kit, [x0, z0, x1, z1]: Rect, size: number, colors: [string, string], y = -0.05): void {
  const nx = Math.round((x1 - x0) / size);
  const nz = Math.round((z1 - z0) / size);
  const [w, d] = [(x1 - x0) / nx, (z1 - z0) / nz];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.box(w, 0.1, d, x0 + (i + 0.5) * w, y, z0 + (j + 0.5) * d, colors[(i + j) % 2]!, { r: 0 });
}
/** Three walls. The fourth one would stand in the way of the camera. The lower half has another color, like in every public building. */
export function walls(k: Kit, [x0, z0, x1, z1]: Rect, high: number, upper: string, lower: string, line: string, band = 1.05): void {
  const [cx, cz, w, d] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0];
  k.box(w + 0.4, high - band, 0.2, cx, band + (high - band) / 2, z0 - 0.1, upper, { r: 0 }).box(w + 0.4, band, 0.2, cx, band / 2, z0 - 0.1, lower, { r: 0 }).box(w, 0.05, 0.03, cx, band, z0 + 0.01, line, { r: 0 });
  for (const s of [-1, 1]) {
    const x = s < 0 ? x0 - 0.1 : x1 + 0.1;
    k.box(0.2, high - band, d, x, band + (high - band) / 2, cz, upper, { r: 0 }).box(0.2, band, d, x, band / 2, cz, lower, { r: 0 }).box(0.03, 0.05, d, x - s * 0.11, band, cz, line, { r: 0 });
  }
  k.box(w + 0.44, 0.06, 0.24, cx, high + 0.03, z0 - 0.1, line, { r: 0 });
  for (const s of [-1, 1]) k.box(0.24, 0.06, d, s < 0 ? x0 - 0.1 : x1 + 0.1, high + 0.03, cz, line, { r: 0 });
}
export function table(k: Kit, x: number, z: number, w: number, d: number, top: string, { high = 0.7, leg = STEEL, cloth }: { high?: number; leg?: string; cloth?: [string, string] } = {}): void {
  k.box(w, 0.05, d, x, high, z, top, { r: 0.02 });
  if (cloth) {
    // Red and white, and a little sticky.
    const n = Math.round(w / 0.16);
    const m = Math.round(d / 0.16);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) k.box(w / n, 0.012, d / m, x - w / 2 + ((i + 0.5) * w) / n, high + 0.03, z - d / 2 + ((j + 0.5) * d) / m, cloth[(i + j) % 2]!, { r: 0 });
    k.box(w + 0.02, 0.1, 0.012, x, high - 0.02, z + d / 2 + 0.004, cloth[0], { r: 0 });
  }
  for (const i of [-1, 1]) for (const j of [-1, 1]) k.cyl(0.025, 0.02, high, x + i * (w / 2 - 0.09), high / 2, z + j * (d / 2 - 0.09), leg, { seg: 6 });
}
/** The plastic stool that every canteen and every wake in the country owns. */
export function stool(k: Kit, x: number, z: number, c: string): void {
  k.box(0.32, 0.05, 0.32, x, 0.36, z, c, { r: 0.02 });
  for (const i of [-1, 1]) for (const j of [-1, 1]) k.box(0.05, 0.36, 0.05, x + i * 0.14, 0.18, z + j * 0.14, c, { r: 0, rx: j * -0.08, rz: i * 0.08 });
}
export function bench(k: Kit, x: number, z: number, w: number, c: string, turn = 0): void {
  const old = [k.origin.clone(), k.turn] as const;
  k.at(x, 0, z, turn);
  k.box(w, 0.06, 0.36, 0, 0.36, 0, c, { r: 0.02 });
  for (const s of [-1, 1]) k.box(0.07, 0.34, 0.32, s * (w / 2 - 0.16), 0.17, 0, WOOD_2, { r: 0 });
  k.at(old[0].x, old[0].y, old[0].z, old[1]);
}
export function plant(k: Kit, x: number, z: number, size = 1, pot = '#c96f3b'): void {
  k.cyl(0.19 * size, 0.14 * size, 0.3 * size, x, 0.15 * size, z, pot, { seg: 12 }).cyl(0.17 * size, 0.17 * size, 0.02, x, 0.3 * size, z, '#4a3524', { seg: 12 });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const t = 0.35 + luck(i + x * 7) * 0.4;
    k.pill(0.05 * size, 0.42 * size, x + Math.cos(a) * 0.13 * size, (0.52 + luck(i) * 0.16) * size, z + Math.sin(a) * 0.13 * size, ['#3f9a63', '#2f8455', '#57b076'][i % 3]!, { rx: Math.sin(a) * t, rz: -Math.cos(a) * t });
  }
}
export function tree(k: Kit, x: number, z: number, size = 1, seed = 1): void {
  k.cyl(0.13 * size, 0.24 * size, 2.1 * size, x, 1.05 * size, z, '#7a5a42', { seg: 9 });
  for (const s of [-1, 1]) k.cyl(0.06 * size, 0.1 * size, 1.1 * size, x + s * 0.36 * size, 2.2 * size, z, '#7a5a42', { seg: 7, rz: -s * 0.75 });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + seed;
    const r = (i ? 0.95 : 0) * size;
    k.ball((0.85 + luck(i + seed) * 0.4) * size, x + Math.cos(a) * r * 1.25, (2.95 + luck(i * 3 + seed) * 0.6) * size, z + Math.sin(a) * r, ['#4f9f5f', '#3f8c52', '#66b56d'][i % 3]!, 1.1, 0.72, 1.1);
  }
}
/** Food on a plate: rice, and something brown next to it. */
export function plate(k: Kit, x: number, y: number, z: number, food = '#a8623a'): void {
  k.cyl(0.16, 0.12, 0.025, x, y, z, WHITE, { seg: 16 }).ball(0.08, x - 0.05, y + 0.02, z, '#ffffff', 1, 0.75, 1);
  for (let i = 0; i < 4; i++) k.ball(0.03, x + 0.05 + (i % 2) * 0.05, y + 0.03, z - 0.04 + Math.floor(i / 2) * 0.06, food);
}
export function laptop(k: Kit, x: number, y: number, z: number, turn = 0, c = '#c8cfdf'): void {
  const [s, co] = [Math.sin(turn), Math.cos(turn)];
  k.box(0.4, 0.02, 0.28, x, y + 0.01, z, c, { r: 0, ry: turn }).box(0.4, 0.28, 0.02, x + s * 0.15, y + 0.15, z + co * 0.15, c, { r: 0, ry: turn, rx: 0.22 * co, rz: -0.22 * s });
}
/** Colored paper on a string: something is always being celebrated. */
export function banderitas(w: Workshop, lines: [from: [number, number, number], to: [number, number, number], sag: number, many: number][]): (t: number) => void {
  const tri = new BufferGeometry().setFromPoints([new Vector3(-0.1, 0, 0), new Vector3(0.1, 0, 0), new Vector3(0, -0.25, 0)]);
  tri.computeVertexNormals();
  const at: { x: number; y: number; z: number; turn: number; p: number }[] = [];
  for (const [a, b, sag, n] of lines)
    for (let i = 1; i < n; i++) {
      const s = i / n;
      at.push({ x: a[0] + (b[0] - a[0]) * s, y: a[1] + (b[1] - a[1]) * s - Math.sin(s * Math.PI) * sag, z: a[2] + (b[2] - a[2]) * s, turn: -Math.atan2(b[2] - a[2], b[0] - a[0]), p: s * 9 + sag });
    }
  const m = new InstancedMesh(tri, new MeshBasicMaterial({ side: 2, color: w.night ? '#c4cbe4' : '#ffffff' }), at.length);
  at.forEach((_, i) => m.setColorAt(i, new Color(['#f2b71f', '#e2434f', '#2f6fe0', '#2fa866', '#ff8fb0', '#ffffff'][i % 6])));
  m.frustumCulled = false;
  w.scene.add(m);
  const o = new Object3D();
  const move = (t: number) => {
    at.forEach((h, i) => {
      o.position.set(h.x, h.y, h.z);
      o.rotation.set(Math.sin(t * 2.1 + h.p) * 0.35, h.turn, Math.sin(t * 1.3 + h.p) * 0.05);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  move(0);
  return move;
}
