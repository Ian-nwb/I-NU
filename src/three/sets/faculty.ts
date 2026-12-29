/** The faculty room: four desks, four professors of this term, and one kettle that keeps the school running. */
import { Kit } from '../kit.ts';
import { PlaceWorld, type MakeSet } from '../place.ts';
import { around, laptop, luck, plant, stool, tiles, walls, DARK, STEEL, WHITE, WOOD, WOOD_2 } from './props.ts';

const DESKS: [number, number][] = [
  [1.75, 0.95],
  [-1.75, 0.95],
  [1.75, -2.35],
  [-1.75, -2.35],
];

export const faculty: MakeSet = (w) => {
  PlaceWorld.light(w, { indoors: true, reach: 8, from: [-4, 10, 7] });
  const floor = [-3.7, -4.6, 3.7, 8.2] as [number, number, number, number];
  const k = new Kit();
  tiles(k, floor, 0.92, ['#c7d2e6', '#bcc8df']);
  walls(k, floor, 3, '#fbfaf5', '#7a1526', '#f2b71f');
  // Windows, with blinds that have been stuck since the last renovation.
  for (const s of [-1, 1]) {
    k.box(1.5, 1.05, 0.05, s * 2.3, 1.95, -4.56, w.night ? '#20294f' : '#a9d2f0', { r: 0 }).box(1.62, 0.08, 0.09, s * 2.3, 2.5, -4.54, WHITE, { r: 0 }).box(1.62, 0.08, 0.12, s * 2.3, 1.4, -4.54, WHITE, { r: 0 });
    for (let i = 0; i < (s < 0 ? 4 : 9); i++) k.box(1.46, 0.02, 0.06, s * 2.3, 2.42 - i * 0.1, -4.5, '#f2e9d2', { r: 0, rx: 0.5 });
  }
  DESKS.forEach(([x, z], i) => {
    const front = z + 0.72;
    k.box(1.9, 0.05, 0.8, x, 0.72, front, WOOD, { r: 0.02 }).box(1.8, 0.6, 0.04, x, 0.38, front + 0.34, WOOD_2, { r: 0 });
    for (const s of [-1, 1]) k.box(0.06, 0.7, 0.72, x + s * 0.88, 0.35, front, WOOD_2, { r: 0 });
    stool(k, x, z - 0.02, DARK);
    // Papers. They are not sorted, they are in a system.
    const high = 5 + Math.floor(luck(i + 2) * 9);
    for (let j = 0; j < high; j++) k.box(0.3, 0.026, 0.24, x + 0.68, 0.76 + j * 0.027, front - 0.02, j % 4 ? '#ffffff' : ['#fff2a3', '#d5f0e2', '#fbdde0', '#d7e2f7'][j % 4]!, { r: 0, ry: (luck(i * 9 + j) - 0.5) * 0.5 });
    laptop(k, x - 0.36, 0.745, front + 0.02, 0);
    k.cyl(0.05, 0.045, 0.11, x + 0.32, 0.8, front + 0.16, ['#23408f', '#d9455e', '#3f9a78', '#f2b71f'][i]!, { seg: 10 }).box(0.44, 0.12, 0.03, x, 0.81, front + 0.33, WOOD_2, { r: 0 });
    for (let j = 0; j < 4; j++) k.pill(0.008, 0.12, x - 0.8 + j * 0.022, 0.86, front + 0.2, ['#d9455e', '#23408f', '#161d33', '#2fa866'][j]!, { rz: (j - 1.5) * 0.12 });
    k.cyl(0.05, 0.045, 0.11, x - 0.77, 0.8, front + 0.2, '#c8cfdf', { seg: 10 });
  });
  // The corner with the kettle. Thirty years, no holiday.
  k.box(1.5, 0.75, 0.6, -2.85, 0.38, 3.85, WHITE, { r: 0.02 }).box(1.56, 0.05, 0.66, -2.85, 0.77, 3.85, WOOD, { r: 0.01 }).cyl(0.13, 0.16, 0.28, -3.1, 0.94, 3.85, STEEL, { seg: 14 }).ball(0.03, -3.1, 1.1, 3.85, DARK).ring(0.09, 0.018, -2.93, 0.96, 3.85, DARK).cyl(0.08, 0.08, 0.2, -2.6, 0.9, 3.75, '#6b3f1d', { seg: 10 }).cyl(0.085, 0.085, 0.03, -2.6, 1.01, 3.75, '#d9455e', { seg: 10 });
  for (let i = 0; i < 4; i++) k.cyl(0.05, 0.045, 0.1, -2.38 + (i % 2) * 0.13, 0.85, 3.7 + Math.floor(i / 2) * 0.16, ['#f5f6fa', '#7fb7ff', '#f2b71f', '#ff8fb0'][i]!, { seg: 10 });
  // A printer that can smell a deadline.
  k.box(0.85, 0.65, 0.65, 3.15, 0.33, 3.75, STEEL, { r: 0.02 }).box(0.8, 0.36, 0.55, 3.15, 0.84, 3.75, '#e6eaf3', { r: 0.04 }).box(0.5, 0.02, 0.3, 3.15, 1.03, 3.72, '#ffffff', { r: 0, rx: 0.2 }).box(0.06, 0.04, 0.02, 2.87, 0.9, 4.03, '#d9455e', { r: 0 });
  plant(k, -3.35, -4.1, 1.25);
  // Medals of the bowling team. There are three, and one is for attendance.
  k.box(1.3, 0.05, 0.22, 0, 1.6, -4.48, WOOD_2, { r: 0 });
  for (const x of [-0.4, 0, 0.4]) k.cyl(0.09, 0.05, 0.16, x, 1.77, -4.48, '#f2b71f', { seg: 10 }).cyl(0.07, 0.08, 0.05, x, 1.65, -4.48, WOOD, { seg: 10 });
  w.put(k);
  DESKS.forEach(([x, z], i) => w.cast[i] && w.sign(w.cast[i]!.sign, [x, 0.812, z + 0.72 + 0.347], 0.42, 0.1, { back: '#23408f', ink: '#ffffff', size: 0.05, font: 'Atkinson' }));
  w.sign('GRADES ARE DUE\nyesterday', [0, 2.38, -4.58], 2.1, 0.72, { back: '#1f3d33', ink: '#fdf6de', size: 0.24, font: 'Kalam' });
  w.sign('Consultation hours:\nwhen the door is open', [3.68, 1.9, 0.9], 1.9, 0.55, { back: '#fff2a3', ink: '#1d2440', size: 0.17, turn: -Math.PI / 2 });

  const steam = new Kit();
  steam.ball(0.05, 0, 0, 0, '#ffffff').ball(0.035, 0.04, 0.08, 0, '#ffffff').ball(0.025, -0.02, 0.14, 0, '#ffffff');
  const puff = w.put(steam, [-2.93, 1.15, 3.85], 0, false);
  return {
    floor: [-3.4, -4.3, 3.4, 4.5],
    blocks: [...DESKS.map(([x, z]) => around(x, z + 0.72, 1.9, 0.8)), ...DESKS.map(([x, z]) => around(x, z, 0.6, 0.6)), around(-2.85, 3.85, 1.5, 0.7), around(3.15, 3.75, 0.9, 0.7), around(-3.35, -4.1, 0.5, 0.5)],
    start: [0, 3.9, Math.PI],
    eye: { fov: 38, wide: 5.7, up: 0.44, swing: 0.6 },
    keep: { x: [-1.2, 1.2], z: [-1.4, 2] },
    actors: [
      ...w.cast.slice(0, 4).map(({ id, look }, i) => ({ id, look, at: [DESKS[i]![0], DESKS[i]![1], 0] as [number, number, number], sits: true, stand: [DESKS[i]![0], DESKS[i]![1] + 1.62] as [number, number], cam: [(i % 2 ? 1 : -1) * 0.9, 0.5, 0.9] as [number, number, number] })),
      { id: 'kettle', at: [-2.95, 3.85, 0], y: 0.5, tall: 0.95, stand: [-2.7, 3.1], cam: [0.6, 0.4, 0.7] },
      { id: 'printer', at: [3.15, 3.75, 0], y: 0.4, tall: 1.05, stand: [2.4, 3.2], cam: [-0.7, 0.4, 0.8] },
    ],
    tick: (t) => {
      const s = (t * 0.5) % 1;
      puff.position.y = 1.12 + s * 0.35;
      puff.scale.setScalar(0.6 + s * 0.9 * (1 - s) * 2);
    },
  };
};
