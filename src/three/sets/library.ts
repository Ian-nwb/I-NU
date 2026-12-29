/** The library: quiet, cold, and at night not completely empty. */
import { Group, PointLight } from 'three';
import { CAST } from '../cast.ts';
import { Kit } from '../kit.ts';
import { PlaceWorld, type MakeSet } from '../place.ts';
import { around, laptop, luck, plant, stool, table, walls, DARK, WHITE, WOOD, WOOD_2 } from './props.ts';

const SPINES = ['#23408f', '#7a1526', '#f2b71f', '#3f9a78', '#8a6cd8', '#e2632f', '#e8e4da', '#4a70ab', '#5b3a2e', '#2f6b4f', '#d9738a'];
/** A shelf full of books. Every one of them was borrowed at least once. */
function shelf(k: Kit, x: number, z: number, wide: number, turn: number, seed: number, high = 2.15): void {
  k.at(x, 0, z, turn);
  k.box(wide, high, 0.05, 0, high / 2, -0.15, WOOD_2, { r: 0 });
  for (const s of [-1, 1]) k.box(0.06, high, 0.36, (s * wide) / 2, high / 2, 0, WOOD, { r: 0 });
  const rows = Math.round(high / 0.43);
  for (let r = 0; r <= rows; r++) k.box(wide, 0.045, 0.36, 0, (r * (high - 0.045)) / rows + 0.022, 0, WOOD, { r: 0 });
  for (let r = 0; r < rows; r++) {
    let at = -wide / 2 + 0.06;
    for (let i = 0; at < wide / 2 - 0.12; i++) {
      const n = seed * 31 + r * 17 + i;
      const w = 0.045 + luck(n) * 0.045;
      const h = 0.24 + luck(n + 3) * 0.11;
      if (luck(n + 9) > 0.09) k.box(w, h, 0.24, at + w / 2, (r * (high - 0.045)) / rows + 0.045 + h / 2, 0.03, SPINES[Math.floor(luck(n + 5) * SPINES.length)]!, { r: 0, rz: luck(n + 7) > 0.93 ? 0.16 : 0 });
      at += w + 0.006;
    }
  }
  k.at(0, 0, 0);
}

export const library: MakeSet = (w) => {
  const { night } = w;
  PlaceWorld.light(w, { indoors: true, reach: 9, from: [-4, 10, 7] });
  const floor = [-3.8, -5.6, 3.8, 8.2] as [number, number, number, number];
  const k = new Kit();
  // Floor boards. The third one from the left tells everybody that you are here.
  for (let i = 0; i < 19; i++) k.box(0.39, 0.1, 13.8, -3.6 + i * 0.4, -0.05, 1.3, ['#c99a66', '#bd8d59', '#d2a573'][i % 3]!, { r: 0 });
  walls(k, floor, 3.1, '#f3ead6', '#2f6b4f', '#f2b71f', 1.05);
  for (let i = 0; i < 4; i++) shelf(k, -2.85 + i * 1.9, -5.38, 1.8, 0, i + 1);
  for (let i = 0; i < 3; i++) shelf(k, 3.58, -3.9 + i * 1.95, 1.85, -Math.PI / 2, i + 8);
  for (let i = 0; i < 2; i++) shelf(k, -3.58, -3.9 + i * 1.95, 1.85, Math.PI / 2, i + 15);
  // The row where nobody ever goes. Nobody alive, that is.
  shelf(k, -1.25, -3.35, 2.6, 0, 21, 1.8);
  // A rug. Donated by the class that broke the window.
  k.box(4.1, 0.015, 4.9, 1.45, 0.008, 1.5, '#7a1526', { r: 0 }).box(3.8, 0.018, 4.6, 1.45, 0.01, 1.5, '#8f2436', { r: 0 }).box(3.5, 0.02, 4.3, 1.45, 0.012, 1.5, '#7a1526', { r: 0 });

  table(k, 1.5, 1.75, 2.3, 1, WOOD, { leg: WOOD_2 });
  table(k, 1.5, -1.05, 2.3, 1, WOOD, { leg: WOOD_2 });
  for (const [x, z] of [[1.5, 0.93], [0.95, 2.6], [2.1, 2.65], [0.9, -1.9], [2.1, -0.25]] as const) stool(k, x, z, '#8f5f38');
  for (const [x, z] of [[0.72, 1.6], [2.35, -1.05]] as const) k.cyl(0.09, 0.1, 0.03, x, 0.74, z, '#c98f0c', { seg: 12 }).cyl(0.015, 0.015, 0.3, x, 0.88, z, '#c98f0c', { seg: 6 });
  // Her things: a tower of books, a reviewer in four colors, a drink that is not allowed.
  for (let i = 0; i < 5; i++) k.box(0.34, 0.055, 0.25, 2.25, 0.755 + i * 0.056, 1.68, SPINES[(i * 3) % 11]!, { r: 0, ry: (luck(i) - 0.5) * 0.5 });
  k.box(0.32, 0.02, 0.24, 1.42, 0.735, 1.72, '#ffffff', { r: 0, ry: -0.1 }).box(0.3, 0.004, 0.05, 1.42, 0.748, 1.7, '#ffe04d', { r: 0, ry: -0.1 }).cyl(0.06, 0.05, 0.17, 1.06, 0.81, 1.95, '#d9a06a', { seg: 12 }).cyl(0.062, 0.062, 0.02, 1.06, 0.9, 1.95, WHITE, { seg: 12 }).cyl(0.01, 0.01, 0.16, 1.07, 0.97, 1.95, '#e2738f', { seg: 5 });
  // An open book, at a place where nobody sits.
  for (const s of [-1, 1]) k.box(0.2, 0.025, 0.27, 1.4 + s * 0.1, 0.745, -1.05, '#fffdf2', { r: 0, rz: s * 0.12 });
  k.box(0.44, 0.012, 0.3, 1.4, 0.732, -1.05, '#7a1526', { r: 0 });

  // The desk of Ma’am Tahimik, with the stamp.
  k.box(0.75, 0.9, 1.9, -2.15, 0.45, 1.55, WOOD, { r: 0.02 }).box(0.85, 0.05, 2, -2.15, 0.92, 1.55, WOOD_2, { r: 0.01 }).box(0.02, 0.5, 1.6, -1.765, 0.46, 1.55, WOOD_2, { r: 0 });
  for (let i = 0; i < 4; i++) k.box(0.3, 0.06, 0.22, -2.1, 0.98 + i * 0.06, 2.2, SPINES[(i * 4 + 1) % 11]!, { r: 0, ry: (luck(i + 4) - 0.5) * 0.4 });
  k.box(0.09, 0.02, 0.14, -1.95, 0.955, 1.35, '#23408f', { r: 0 }).cyl(0.025, 0.035, 0.1, -1.95, 1, 1.15, '#7a1526', { seg: 8 });
  laptop(k, -2.3, 0.945, 1.0, -Math.PI / 2);
  // A globe with two countries that no longer exist.
  k.cyl(0.12, 0.14, 0.04, 3.1, 0.75, -4.4, WOOD_2, { seg: 12 });
  k.box(0.6, 0.7, 0.5, -3.3, 0.35, 0.05, WOOD, { r: 0.02 }).ball(0.24, -3.3, 1.02, 0.05, '#4a90c8').ball(0.1, -3.18, 1.1, 0.2, '#5d9a72', 1, 0.8, 0.6).ball(0.08, -3.42, 0.95, 0.22, '#5d9a72', 1, 1.2, 0.5).ring(0.27, 0.012, -3.3, 1.02, 0.05, '#c98f0c', { ry: 0.5 });
  plant(k, 3.35, 4.3, 1.3, '#23408f');
  plant(k, -3.35, 4.3, 1.15, '#7a1526');
  // The old card index. Ma’am Tahimik does not trust the new system. It has only been there since 2004.
  k.box(0.5, 1.15, 1.2, -3.5, 0.575, 3.1, WOOD_2, { r: 0.02 });
  for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) k.box(0.02, 0.17, 0.25, -3.24, 0.18 + a * 0.21, 2.67 + b * 0.285, WOOD, { r: 0 }).ball(0.017, -3.22, 0.18 + a * 0.21, 2.67 + b * 0.285, '#f2b71f');
  // Tall windows, with the rest of the day behind them.
  if (night && w.told('luz.gone')) {
    // Nobody sits here anymore. The cup is still warm.
    stool(k, 1.6, -4.3, '#8f5f38');
    k.box(0.5, 0.42, 0.4, 2.15, 0.21, -4.3, WOOD, { r: 0.02 }).cyl(0.05, 0.045, 0.11, 2.1, 0.48, -4.25, WHITE, { seg: 10 }).box(0.3, 0.03, 0.3, 1.6, 0.4, -4.3, '#ffffff', { r: 0, ry: 0.3 }).box(0.12, 0.34, 0.02, 1.55, 0.24, -4.13, '#ffffff', { r: 0, rz: 0.08 });
  }
  w.put(k);

  w.sign('SILENCE\nAlso your phone', [0, 2.62, -5.18], 2.6, 0.62, { back: '#23408f', ink: '#ffffff', size: 0.24 });
  w.sign('Overdue: 1 peso a day.\nOne of you owes us a house.', [-3.76, 1.85, 1.65], 2.1, 0.5, { back: '#fff2a3', ink: '#7a1526', size: 0.155, turn: Math.PI / 2 });

  const clock = new Kit();
  clock.cyl(0.26, 0.26, 0.05, 0, 0, 0, '#ffffff', { rx: Math.PI / 2, seg: 24 }).ring(0.26, 0.025, 0, 0, 0.02, '#7a1526');
  for (let i = 0; i < 12; i++) clock.box(0.012, 0.045, 0.01, Math.sin((i / 12) * 6.283) * 0.2, Math.cos((i / 12) * 6.283) * 0.2, 0.03, DARK, { r: 0, rz: -(i / 12) * 6.283 });
  w.put(clock, [2.55, 2.68, -5.56]);
  const hand = (l: number, c: string) => {
    const h = new Kit();
    h.box(0.018, l, 0.012, 0, l / 2, 0, c, { r: 0 });
    const g = new Group();
    g.add(h.bake(w.mat, false));
    g.position.set(2.55, 2.68, -5.52);
    w.scene.add(g);
    return g;
  };
  const [hours, minutes, seconds] = [hand(0.12, DARK), hand(0.18, DARK), hand(0.2, '#d9455e')];

  // Green lamps, because every library in every film has them.
  const shades = new Kit();
  for (const [x, z] of [[0.72, 1.6], [2.35, -1.05]] as const) shades.cyl(0.05, 0.13, 0.1, x, 1.06, z, '#3fbf7f', { seg: 14 });
  w.scene.add(shades.bake(w.lamp(night ? '#7be0a8' : '#1f3d2c'), false));
  if (night)
    for (const [x, z] of [[0.72, 1.6], [2.35, -1.05]] as const) {
      const l = new PointLight('#ffe2a0', 3.2, 3.4, 1.6);
      l.position.set(x, 1.02, z + 0.1);
      w.scene.add(l);
    }
  return {
    floor: [-3.35, -4.95, 3.3, 4.7],
    blocks: [around(-1.25, -3.35, 2.6, 0.4), around(1.5, 1.75, 2.3, 1), around(1.5, -1.05, 2.3, 1), around(1.5, 0.93, 0.35, 0.35), around(-2.15, 1.55, 0.85, 2), around(-3.3, 0.05, 0.6, 0.5), around(-3.5, 3.1, 0.5, 1.2), around(-2.95, 1.55, 0.8, 1.6)],
    start: [-0.35, 3.7, Math.PI],
    eye: { fov: 38, wide: 5.6, up: 0.43, swing: 0.6 },
    keep: { x: [-1.3, 1.3], z: [-2.4, 2] },
    actors: [
      { id: 'tahimik', look: CAST.tahimik, at: [-2.85, 1.55, Math.PI / 2], stand: [-1.35, 1.55], cam: [0.95, 0.42, 1] },
      { id: 'bea', look: CAST.bea, at: [1.5, 0.9, 0], sits: true, stand: [1.5, 2.72], cam: [-0.95, 0.5, 0.9] },
      { id: 'book', at: [1.4, -1.05, 0], y: 0.74, tall: 0.6, stand: [1.4, -0.12], cam: [0.95, 1.05, 0.05] },
      { id: 'cards', at: [-3.5, 3.1, 0], y: 0.35, tall: 1.05, stand: [-2.7, 3.1], cam: [-0.95, 0.5, 0.75] },
      ...(!night ? [] : w.told('luz.gone') ? [{ id: 'luz', at: [1.6, -4.3, 0] as [number, number, number], tall: 1.2, cam: [0.8, 0.3, 0.8] as [number, number, number] }] : [{ id: 'luz', look: CAST.luz, at: [1.2, -4.1, -0.4] as [number, number, number], ghost: true, cam: [1.15, 0.36, 1] as [number, number, number] }]),
    ],
    tick: () => {
      const d = new Date();
      const s = d.getSeconds();
      const m = d.getMinutes() + s / 60;
      seconds.rotation.z = (-s / 60) * Math.PI * 2;
      minutes.rotation.z = (-m / 60) * Math.PI * 2;
      hours.rotation.z = (-((d.getHours() % 12) + m / 60) / 12) * Math.PI * 2;
    },
  };
};
