/** The gate, seen from inside: a guard, a street, fish balls, and a jeepney that leaves when it is full. */
import { Group } from 'three';
import { cart, cat, cloud, jeepney } from '../campus.ts';
import { CAST } from '../cast.ts';
import { Kit } from '../kit.ts';
import { PlaceWorld, type MakeSet } from '../place.ts';
import { around, banderitas, luck, oneOf, plant, tiles, tree, DARK, STEEL, WHITE, WOOD, WOOD_2 } from './props.ts';

/** Three wheels, one motorcycle, and room for as many people as there are. */
function tricycle(k: Kit): void {
  k.box(1.3, 0.9, 0.9, 0, 0.75, 0.42, '#3f9a78', { r: 0.1 }).box(1.4, 0.08, 1, 0, 1.45, 0.42, '#f2b71f', { r: 0.03 }).box(0.5, 0.42, 0.92, 0.1, 1.05, 0.44, '#26314f', { r: 0 });
  for (const x of [-0.55, 0.6]) k.cyl(0.02, 0.02, 0.6, x, 1.18, 0.85, STEEL, { seg: 5 }).cyl(0.02, 0.02, 0.6, x, 1.18, 0, STEEL, { seg: 5 });
  k.pill(0.1, 0.7, 0, 0.55, -0.35, '#d9455e', { rz: Math.PI / 2 }).box(0.5, 0.1, 0.24, -0.15, 0.72, -0.35, '#1c2030', { r: 0.02 }).box(0.06, 0.4, 0.5, 0.52, 0.85, -0.35, '#1c2030', { r: 0 });
  for (const [x, z] of [[-0.6, -0.35], [0.62, -0.35], [0, 0.95]] as const) k.cyl(0.26, 0.26, 0.09, x, 0.26, z, '#1f2433', { rx: Math.PI / 2, seg: 14 }).cyl(0.1, 0.1, 0.1, x, 0.26, z, '#d9dee8', { rx: Math.PI / 2, seg: 8 });
}

export const gate: MakeSet = (w) => {
  const { night } = w;
  PlaceWorld.light(w, { flood: true, reach: 11, from: [-6, 11, 8], fog: night ? ['#1b2145', 24, 60] : ['#cfe3f8', 24, 60] });
  const k = new Kit();
  tiles(k, [-6.6, -1.4, 6.6, 11.8], 1.1, ['#e4dccb', '#d8cfbc']);
  k.box(70, 0.12, 16, 0, -0.1, 6, '#86c27c', { r: 0 });
  tiles(k, [-24, -3.4, 24, -1.4], 1, ['#c9cfdb', '#bfc6d4'], -0.045);
  k.box(60, 0.1, 5.2, 0, -0.16, -6, '#565d73', { r: 0 }).box(60, 0.12, 0.14, 0, -0.04, -3.42, '#f2f4f9', { r: 0 });
  for (let i = 0; i < 18; i++) k.box(1.5, 0.012, 0.12, -22 + i * 2.6, -0.1, -6, '#f2e2a0', { r: 0 });
  tiles(k, [-24, -10, 24, -8.6], 1.4, ['#c9cfdb', '#bfc6d4'], -0.045);

  // The gate. Outside it says “welcome”. On the way home it says something else.
  for (const s of [-1, 1]) {
    k.box(0.5, 2.7, 0.5, s * 1.95, 1.35, -1.4, s < 0 ? '#23408f' : '#7a1526', { r: 0.03 }).box(0.62, 0.14, 0.62, s * 1.95, 2.75, -1.4, '#f2b71f', { r: 0.02 }).ball(0.17, s * 1.95, 2.98, -1.4, '#fff6d8');
    k.box(5.2, 0.5, 0.24, s * 4.8, 0.25, -1.4, '#f1ead8', { r: 0 });
    for (let i = 0; i < 19; i++) k.cyl(0.018, 0.018, 1.25, s * (2.35 + i * 0.27), 1.1, -1.4, '#3a4468', { seg: 5 }).cyl(0, 0.035, 0.09, s * (2.35 + i * 0.27), 1.77, -1.4, '#f2b71f', { seg: 5 });
    k.box(5.1, 0.04, 0.05, s * 4.75, 1.62, -1.4, '#3a4468', { r: 0 }).box(5.1, 0.04, 0.05, s * 4.75, 0.72, -1.4, '#3a4468', { r: 0 });
    // The gate itself stands open. It has not been closed since the hinge gave up.
    for (let i = 0; i < 6; i++) k.cyl(0.018, 0.018, 1.7, s * 1.62, 0.95, -1.25 + i * 0.24, '#3a4468', { seg: 5 });
    k.box(0.05, 0.05, 1.3, s * 1.62, 1.8, -0.65, '#3a4468', { r: 0 }).box(0.05, 0.05, 1.3, s * 1.62, 0.14, -0.65, '#3a4468', { r: 0 });
  }
  k.box(4.2, 0.6, 0.16, 0, 3.15, -1.4, WHITE, { r: 0.03 }).box(4.3, 0.06, 0.2, 0, 3.47, -1.4, '#f2b71f', { r: 0 });

  // Where Kuya Guard lives, if you ask his wife.
  k.box(1.7, 1, 1.5, 3.7, 0.5, 0.35, '#f1ead8', { r: 0.02 }).box(1.7, 0.5, 1.5, 3.7, 2.05, 0.35, '#f1ead8', { r: 0.02 }).box(1.72, 0.12, 1.52, 3.7, 0.9, 0.35, '#23408f', { r: 0 }).box(2.1, 0.12, 1.9, 3.7, 2.38, 0.35, '#7a1526', { r: 0.02 });
  for (const [x, z] of [[2.9, -0.35], [4.5, -0.35], [2.9, 1.05], [4.5, 1.05]] as const) k.box(0.1, 0.9, 0.1, x, 1.4, z, '#f1ead8', { r: 0 });
  k.box(1.5, 0.75, 0.03, 3.7, 1.38, -0.35, '#a9d2f0', { r: 0 }).box(0.03, 0.75, 1.3, 4.5, 1.38, 0.35, '#a9d2f0', { r: 0 });
  k.cyl(0.09, 0.11, 0.24, 3.3, 1.08, 0.7, '#d9455e').box(0.3, 0.2, 0.12, 4, 1.06, 0.7, '#2b3150', { r: 0 }).cyl(0.01, 0.01, 0.3, 4.1, 1.28, 0.7, STEEL, { seg: 4 });
  k.box(0.72, 0.05, 0.5, 2.2, 0.72, 0.55, WOOD, { r: 0.01 });
  for (const i of [-1, 1]) for (const j of [-1, 1]) k.box(0.05, 0.7, 0.05, 2.2 + i * 0.3, 0.36, 0.55 + j * 0.2, WOOD_2, { r: 0 });
  k.box(0.36, 0.03, 0.26, 2.14, 0.76, 0.58, '#ffffff', { r: 0, ry: 0.15 }).box(0.37, 0.02, 0.27, 2.14, 0.745, 0.58, '#23408f', { r: 0, ry: 0.15 }).pill(0.012, 0.13, 2.42, 0.76, 0.56, '#d9455e', { rz: Math.PI / 2, ry: 0.5 });
  plant(k, -2.6, -0.8, 1.2);
  plant(k, 2.65, -0.85, 1);
  tree(k, -4.7, 1.9, 1.05, 2);
  for (const s of [-1, 1]) k.box(1.6, 0.14, 0.5, s * 4.6, 0.42, 3.6, '#f2b71f', { r: 0.02 }).box(0.2, 0.36, 0.4, s * 4.6 - 0.5, 0.18, 3.6, STEEL, { r: 0 }).box(0.2, 0.36, 0.4, s * 4.6 + 0.5, 0.18, 3.6, STEEL, { r: 0 });

  // The other side of the street. You can get everything here except a quiet afternoon.
  const shops: [string, string, string, string][] = [
    ['XEROX\n1 PESO', '#f2b71f', '#2e2000', '#fbe7b2'],
    ['Milk tea\n(again)', '#ff8fb0', '#4a1230', '#ffe3ea'],
    ['PISONET', '#23408f', '#ffffff', '#d7e2f7'],
    ['Sari-sari\nstore', '#3f9a78', '#ffffff', '#dff2e8'],
    ['Thesis\nbinding 24 h', '#7a1526', '#ffffff', '#f6dfe2'],
    ['Load here', '#8a6cd8', '#ffffff', '#ebe4fb'],
  ];
  const lit = new Kit();
  shops.forEach(([name, back, ink, wall], i) => {
    const x = -8.75 + i * 3.5;
    const high = 5.6 + luck(i + 2) * 2.6;
    k.box(3.44, high, 3, x, high / 2, -11.6, wall, { r: 0 }).box(3.5, 0.14, 3.1, x, high + 0.05, -11.6, '#aab3c6', { r: 0 });
    (night ? lit : k).box(2.7, 1.7, 0.06, x, 0.98, -10.08, night ? '#ffe2a0' : '#4a5a80', { r: 0 });
    for (let j = 0; j < 5; j++) k.box(0.5, 0.05, 0.34, x - 1.05 + j * 0.53, 0.72 + (j % 2) * 0.42, -9.98, WOOD, { r: 0 }).box(0.13, 0.2, 0.12, x - 1.12 + j * 0.53, 0.85 + (j % 2) * 0.42, -9.95, oneOf(['#d9455e', '#f2b71f', '#2fa866', '#2f6fe0'], i * 5 + j), { r: 0 });
    for (let j = 0; j < 7; j++) k.box(0.5, 0.05, 0.9, x - 1.5 + j * 0.5, 2.25, -9.7, j % 2 ? '#ffffff' : back, { r: 0, rx: 0.42 });
    k.box(3.2, 0.95, 0.12, x, 2.98, -10.02, back, { r: 0.02 });
    w.sign(name, [x, 2.98, -9.95], 3.05, 0.86, { back, ink, size: 0.33 });
    // Somebody lives up there, with laundry and an opinion about the noise.
    for (const s of [-1, 1]) (night && luck(i * 3 + s) > 0.4 ? lit : k).box(0.85, 0.95, 0.05, x + s * 0.8, 4.4, -10.08, night && luck(i * 3 + s) > 0.4 ? '#ffd98a' : '#7d9dcb', { r: 0 });
    if (i % 2) for (let j = 0; j < 5; j++) k.box(0.34, 0.42, 0.02, x - 0.95 + j * 0.46, 3.92, -9.72, oneOf(['#ffffff', '#e2738f', '#7fb7ff', '#f2b71f', '#9bd15a'], i + j * 3), { r: 0 });
    else k.box(0.6, 0.42, 0.4, x + 0.75, 3.72, -9.9, '#dfe4ee', { r: 0.02 });
  });
  if (night) w.scene.add(lit.bake(w.lamp('#d9a441'), false));
  const back = night ? ['#39447a', '#424e88', '#4a5692', '#343f72'] : ['#a9c0de', '#b7cbe4', '#c4d4e8', '#9fb6d6'];
  for (let i = 0; i < 18; i++) {
    const h = 9 + luck(i + 30) * 12;
    k.box(3 + luck(i) * 2, h, 2, -34 + i * 4, h / 2, -26 - luck(i + 7) * 10, oneOf(back, i + 2), { r: 0 });
  }
  // The post. Whoever understands which wire is which, please call.
  const POSTS = [-10.4, -0.86, 9.2];
  for (const x of POSTS) k.cyl(0.09, 0.13, 6.4, x, 3.2, -3.1, '#6b5444', { seg: 8 }).box(0.08, 0.08, 1.5, x, 5.9, -3.1, '#6b5444', { r: 0 }).cyl(0.18, 0.18, 0.55, x + 0.26, 5, -3.1, '#8b93a8', { seg: 10 });
  for (const [n, from] of POSTS.slice(0, -1).entries()) {
    const far = POSTS[n + 1]! - from;
    for (let q = 0; q < 6; q++)
      for (let i = 0; i < 10; i++) {
        const y = (s: number) => 5.9 - q * 0.12 - Math.sin(s * Math.PI) * (0.4 + ((q * 3 + n) % 6) * 0.15);
        const [a, b] = [i / 10, (i + 1) / 10];
        k.box(far / 10 + 0.02, 0.018, 0.018, from + ((a + b) / 2) * far, (y(a) + y(b)) / 2, -3.1 + (q - 2) * 0.16, DARK, { r: 0, rz: Math.atan2(y(b) - y(a), far / 10) });
      }
  }
  w.put(k);
  w.sign('Ingat pauwi!', [0, 3.15, -1.31], 4, 0.5, { back: WHITE, ink: '#23408f', size: 0.36 });
  w.sign('No ID, no entry.\nNo exceptions.\nGood morning.', [3.7, 1.95, 1.115], 1.5, 0.42, { back: '#23408f', ink: '#ffffff', size: 0.105, font: 'Atkinson' });

  const parked = new Group();
  const j = new Kit();
  jeepney(j);
  parked.add(j.bake(w.mat));
  parked.position.set(2.7, -0.1, -4.35);
  w.scene.add(parked);
  w.sign('CUBAO  -  BUHAY  -  UWIAN', [2.55, 1.66, -3.83], 2.3, 0.15, { back: '#f2b71f', ink: '#7a1526', size: 0.1, font: 'Atkinson' });

  const food = new Kit();
  cart(food);
  w.put(food, [-2.45, 0, -2.45]);

  const kitty = new Kit();
  cat(kitty);
  const miming = new Group();
  miming.add(kitty.bake(w.mat));
  const tail = new Kit();
  tail.pill(0.03, 0.3, 0, 0.15, 0, '#e8a04c', { rz: 0.2 });
  const wag = tail.bake(w.mat, false);
  wag.position.set(0, 0.08, -0.14);
  miming.add(wag);
  miming.position.set(4.35, 0.49, 3.6);
  miming.rotation.y = -0.6;
  miming.scale.setScalar(1.15);
  w.scene.add(miming);

  // Traffic: everybody is late, and everybody has a horn.
  const cars: { g: Group; v: number; at: number; z: number }[] = [];
  for (const [i, kind] of ['jeep', 'trike', 'car', 'trike', 'jeep'].entries()) {
    const c = new Kit();
    if (kind === 'jeep') jeepney(c);
    else if (kind === 'trike') tricycle(c);
    else {
      c.box(2.7, 0.5, 1.1, 0, 0.5, 0, '#d9455e', { r: 0.12 }).box(1.5, 0.46, 1, -0.1, 0.92, 0, '#26314f', { r: 0.12 }).box(1.4, 0.06, 0.96, -0.1, 1.16, 0, '#d9455e', { r: 0.02 });
      for (const x of [-0.8, 0.85]) for (const s of [-1, 1]) c.cyl(0.24, 0.24, 0.16, x, 0.26, s * 0.5, '#1f2433', { rx: Math.PI / 2, seg: 14 });
    }
    const g = new Group();
    g.add(c.bake(w.mat, false));
    const right = i % 2 === 0;
    g.rotation.y = right ? 0 : Math.PI;
    w.scene.add(g);
    cars.push({ g, v: (right ? 1 : -1) * (4.2 + luck(i + 3) * 2.4), at: i * 14, z: right ? -7.7 : -6.35 });
  }
  const clouds = [0, 1, 2].map((i) => {
    const c = new Kit();
    cloud(c, night ? '#4a5690' : '#ffffff');
    const m = w.put(c, [-14 + i * 14, 15 + i * 1.5, -34], 0, false);
    m.scale.setScalar(1.6);
    return m;
  });
  const party = banderitas(w, [
    [[-1.95, 2.9, -1.35], [-4.7, 3.1, 1.9], 0.4, 11],
    [[1.95, 2.9, -1.35], [3.7, 2.5, 1.2], 0.35, 9],
    [[1.95, 2.9, -1.5], [9, 5.2, -3], 0.9, 20],
    [[-1.95, 2.9, -1.5], [-0.86, 5.2, -3], 0.4, 8],
  ]);

  let honk = 9;
  return {
    floor: [-4.2, -3.15, 4.3, 4.8],
    blocks: [[-4.4, -1.65, -1.62, -1.15], [1.62, -1.65, 4.6, -1.15], around(-1.62, -0.65, 0.05, 1.3), around(1.62, -0.65, 0.05, 1.3), around(3.7, 0.35, 1.8, 1.6), around(2.2, 0.55, 0.75, 0.5), around(-2.45, -2.45, 1.2, 0.7), around(-4.7, 1.9, 0.5, 0.5), around(-2.6, -0.8, 0.45, 0.45), around(4.6, 3.6, 1.7, 0.6), around(-4.6, 3.6, 1.7, 0.6)],
    start: [0, 3, Math.PI],
    eye: { fov: 40, wide: 6, up: 0.31, swing: 0.62 },
    keep: { x: [-2, 2], z: [-2, 2.6] },
    actors: [
      { id: 'guard', look: CAST.guard, at: [1.25, 0.65, -0.3], cam: [1.3, 0.35, 1] },
      { id: 'tusok', look: CAST.tusok, at: [-2.55, -3.12, 0], stand: [-2.45, -1.86], cam: [1.36, 0.42, 0.5] },
      { id: 'driver', look: CAST.driver, at: [0.72, -2.85, 0.25], cam: [-1.35, 0.35, 1] },
      { id: 'miming', thing: miming, at: [4.35, 3.6, 0], tall: 0.95, stand: [3.45, 2.95], cam: [1.25, 0.55, 0.3] },
      { id: 'noise', at: [-0.86, -3.1, 0], y: 1.5, tall: 1.3, stand: [-0.6, -2.0], cam: [1.2, -0.95, 1.5] },
    ],
    tick: (t, dt) => {
      party(t);
      wag.rotation.z = Math.sin(t * 1.8) * 0.5;
      parked.position.y = -0.1 + Math.abs(Math.sin(t * 21)) * 0.008;
      for (const c of cars) {
        const x = (((t * Math.abs(c.v) + c.at * 5) % 70) - 35) * Math.sign(c.v);
        c.g.position.set(x, -0.1 + Math.abs(Math.sin(t * 13 + c.at)) * 0.02, c.z);
      }
      clouds.forEach((c, i) => (c.position.x = ((t * 0.25 + i * 16) % 60) - 30));
      if ((honk -= dt) < 0) {
        honk = 11 + luck(t) * 16;
        w.noise('horn', 0.85 + luck(t + 1) * 0.4);
      }
    },
  };
};
