/** Inside of the train. It really goes somewhere: it starts, brakes, stops, and opens its doors at stations that do not exist. */
import { Group, type Mesh, type MeshBasicMaterial, MeshLambertMaterial } from 'three';
import { CAST } from '../cast.ts';
import { Kit } from '../kit.ts';
import { randomLook } from '../looks.ts';
import { Character } from '../person.ts';
import { PlaceWorld, words, type MakeSet } from '../place.ts';
import { luck, oneOf, DARK, STEEL, WHITE } from './props.ts';

/** Where it stops, and what the voice has to say about it. */
export const STATIONS: [name: string, arriving: string, open: string][] = [
  ['Puyat', 'Next station: Puyat. Puyat station. Transfer here to coffee.', 'Puyat station. Please let the people with no sleep get off first.'],
  ['Petsa de Peligro', 'Next station: Petsa de Peligro. It comes every month, five days before the salary.', 'Petsa de Peligro. Mind the gap between the bills and the wallet.'],
  ['Thesis Avenue', 'Next station: Thesis Avenue. Please prepare your hard copy, in three sets.', 'Thesis Avenue. The exit is closed for revision.'],
  ['Malapit Na', 'Next station: Malapit Na.', 'Malapit Na. If somebody waits for you here: they are still at home.'],
  ['Sana All', 'Next station: Sana All. Passengers with a partner, please get off quietly.', 'Sana All station. The next train is also full.'],
  ['Uwian', 'Next station: Uwian. This is not the last station, but it is the best one.', 'Uwian station. Have you eaten? Take care on the way.'],
];
const [START, CRUISE, BRAKE, HALT] = [4, 17, 4.5, 9];
const LAP = START + CRUISE + BRAKE + HALT;
const FAST = 13;
const WAY = FAST * (START / 2 + CRUISE + BRAKE / 2);
/** How far it has come since the last station, and how fast it is. */
export function ride(u: number): [way: number, speed: number] {
  if (u < START) return [(FAST * u * u) / START / 2, (FAST * u) / START];
  if (u < START + CRUISE) return [FAST * (START / 2 + u - START), FAST];
  if (u < START + CRUISE + BRAKE) {
    const left = START + CRUISE + BRAKE - u;
    return [WAY - (FAST * left * left) / BRAKE / 2, (FAST * left) / BRAKE];
  }
  return [WAY, 0];
}

const W = 1.48;
const TOP = 2.42;
const DOORS = [-6.6, -2.2, 2.2, 6.6];
const DOOR = 0.68;

export const train: MakeSet = (w) => {
  const { night } = w;
  PlaceWorld.light(w, { indoors: true, reach: 8, from: [-3, 11, 4], below: '#e9eef8', fog: night ? ['#1b2145', 24, 95] : ['#d3e5f8', 24, 95] });

  /** What throws a shadow, and the shell around it, which would throw one on everything. */
  const k = new Kit();
  const shell = new Kit();
  k.box(W * 2 + 0.2, 0.1, 19, 0, -0.05, 0, '#b4bed3', { r: 0 });
  for (let i = 0; i < 38; i++) k.box(W * 2, 0.012, 0.02, 0, 0.004, -9.3 + i * 0.5, '#9fabc4', { r: 0 });
  for (const z of DOORS) for (const s of [-1, 1]) k.box(0.34, 0.014, 1.3, s * (W - 0.17), 0.006, z, '#f2b71f', { r: 0 });
  // The walls, with a hole for every window and every door.
  const panel = WHITE;
  for (const s of [-1, 1]) {
    const x = s * (W + 0.05);
    const rooms: [number, number][] = [[-9.5, DOORS[0]! - DOOR], ...DOORS.slice(0, -1).map((z, i): [number, number] => [z + DOOR, DOORS[i + 1]! - DOOR]), [DOORS[3]! + DOOR, 9.5]];
    for (const [a, b] of rooms) {
      const [c, l] = [(a + b) / 2, b - a];
      shell.box(0.1, 0.98, l, x, 0.49, c, panel, { r: 0 }).box(0.1, TOP - 1.86, l, x, (TOP + 1.86) / 2, c, panel, { r: 0 });
      for (const e of [a + 0.09, c, b - 0.09]) shell.box(0.1, 0.9, e === c ? 0.1 : 0.18, x, 1.42, e, panel, { r: 0 });
      k.box(0.03, 0.05, l, s * (W - 0.02), 0.96, c, STEEL, { r: 0 }).box(0.03, 0.05, l, s * (W - 0.02), 1.88, c, STEEL, { r: 0 });
      // The bench. It was designed by somebody who stands.
      const seat = s < 0 ? '#23408f' : '#7a1526';
      k.box(0.44, 0.07, l - 0.12, s * (W - 0.24), 0.36, c, seat, { r: 0.02 }).box(0.06, 0.5, l - 0.12, s * (W - 0.05), 0.66, c, seat, { r: 0.02 }).box(0.3, 0.3, l - 0.3, s * (W - 0.18), 0.17, c, '#c8cfdf', { r: 0 });
      for (let i = 1; i < 5; i++) k.box(0.45, 0.074, 0.012, s * (W - 0.24), 0.362, a + 0.06 + (i * (l - 0.12)) / 5, '#ffffff', { r: 0 });
      for (const e of [a + 0.03, b - 0.03]) k.cyl(0.022, 0.022, TOP - 0.36, s * (W - 0.44), (TOP + 0.36) / 2, e, STEEL, { seg: 8 }).cyl(0.016, 0.016, 0.42, s * (W - 0.23), 1.05, e, STEEL, { rz: Math.PI / 2, seg: 6 });
    }
    for (const z of DOORS) shell.box(0.1, TOP - 2, DOOR * 2, x, (TOP + 2) / 2, z, panel, { r: 0 }).box(0.05, 0.1, DOOR * 2 + 0.1, s * (W + 0.01), 2.02, z, STEEL, { r: 0 });
    k.cyl(0.02, 0.02, 19, s * 0.56, 2.12, 0, STEEL, { rx: Math.PI / 2, seg: 8 });
  }
  shell.box(W * 2 + 0.2, 0.08, 19, 0, TOP + 0.04, 0, '#f3f6fb', { r: 0 });
  for (const s of [-1, 1]) shell.box(0.16, 0.16, 19, s * (W - 0.05), TOP - 0.06, 0, '#dfe4ee', { r: 0, rz: Math.PI / 4 });
  // The end of the wagon. Behind the door there is another wagon, exactly as full.
  shell.box(W * 2 + 0.2, TOP, 0.12, 0, TOP / 2, -9.5, '#e6eaf3', { r: 0 }).box(0.9, 1.95, 0.06, 0, 0.98, -9.42, '#c8cfdf', { r: 0 }).box(0.5, 0.7, 0.03, 0, 1.42, -9.38, night ? '#ffe7a6' : '#6f86b8', { r: 0 }).cyl(0.03, 0.03, 0.3, 0.34, 1, -9.36, DARK, { seg: 6 });
  k.cyl(0.07, 0.07, 0.36, -1.1, 0.42, -9.36, '#d9455e', { seg: 12 }).cyl(0.03, 0.03, 0.08, -1.1, 0.64, -9.36, DARK, { seg: 8 });
  w.put(k);
  w.put(shell, [0, 0, 0], 0, false);

  const shine = new Kit();
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) shine.box(0.16, 0.03, 2.4, s * 0.62, TOP - 0.015, -7.8 + i * 3.1, '#fffdf2', { r: 0 });
  w.scene.add(shine.bake(w.lamp('#fff6de'), false));

  // Advertising, so that nobody has to look at anybody.
  const ads: [string, string, string][] = [
    ['Tuition: 0 pesos.\nIan-nwb University', '#23408f #7a1526', '#ffffff'],
    ['Lost: one USB stick.\nFound: seven viruses.', '#fff2a3', '#1d2440'],
    ['Have you saved?\nThe file, I mean.', '#1f3d33', '#ffe27a'],
    ['Condo for students.\nFrom only 8 million.', '#f2b71f', '#2e2000'],
    ['Backup today.\nCry less tomorrow.', '#7fb7ff', '#10204a'],
    ['Reviewer for sale.\nUsed once. Failed once.', '#ffffff', '#7a1526'],
  ];
  DOORS.slice(0, -1).forEach((z, i) => {
    for (const s of [-1, 1]) {
      const [text, back, ink] = ads[(i * 2 + (s > 0 ? 1 : 0)) % ads.length]!;
      w.sign(text, [s * (W - 0.004), 2.12, z + 2.2], 1.7, 0.4, { back, ink, size: 0.13, turn: (-s * Math.PI) / 2, font: 'Atkinson' });
    }
  });
  for (const s of [-1, 1]) w.sign('PRIORITY SEAT\nfor the elderly, the pregnant, and thesis defenses', [s * (W - 0.004), 2.12, -8.35], 1.7, 0.36, { back: '#f2b71f', ink: '#2e2000', size: 0.1, turn: (-s * Math.PI) / 2, font: 'Atkinson' });
  const line = STATIONS.map(([n]) => n).join('  •  ');
  for (const z of DOORS) for (const s of [-1, 1]) w.sign(line, [s * (W - 0.012), 2.24, z], 1.3, 0.11, { back: '#ffffff', ink: '#23408f', size: 0.052, turn: (-s * Math.PI) / 2, font: 'Atkinson' });

  // Doors. The left ones never open. The right ones think about it first.
  const leaves: [Mesh, number, number][] = [];
  for (const s of [-1, 1])
    for (const z of DOORS)
      for (const half of [-1, 1]) {
        const d = new Kit();
        d.box(0.05, 0.98, DOOR - 0.01, 0, 0.49, 0, '#dfe4ee', { r: 0 }).box(0.05, 0.2, DOOR - 0.01, 0, 1.9, 0, '#dfe4ee', { r: 0 });
        for (const e of [-1, 1]) d.box(0.05, 0.86, 0.12, 0, 1.4, e * (DOOR / 2 - 0.065), '#dfe4ee', { r: 0 });
        d.box(0.06, 0.6, 0.02, 0, 0.9, -half * (DOOR / 2 - 0.02), DARK, { r: 0 });
        const m = w.put(d, [s * (W + 0.03), 0, z + (half * DOOR) / 2]);
        if (s > 0) leaves.push([m, z + (half * DOOR) / 2, half]);
      }
  const pane = new Kit();
  for (const s of [-1, 1]) pane.box(0.01, 0.9, 19, s * (W + 0.09), 1.42, 0, '#cfe8ff', { r: 0 });
  const glass = pane.bake(new MeshLambertMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.16, depthWrite: false }), false);
  w.scene.add(glass);

  // Handles, for people who are tall enough.
  const straps: Group[] = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 15; i++) {
      const g = new Group();
      const h = new Kit();
      h.box(0.03, 0.2, 0.012, 0, -0.1, 0, '#4d5674', { r: 0 }).ring(0.065, 0.012, 0, -0.26, 0, '#f2b71f');
      g.add(h.bake(w.mat, false));
      g.position.set(s * 0.56, 2.11, -8.6 + i * 1.02);
      g.rotation.y = Math.PI / 2;
      w.scene.add(g);
      straps.push(g);
    }

  // The city, in pieces of twelve meters. What disappears behind us comes back in front.
  const SPAN = 12;
  const PIECES = 12;
  const city: [Group, number][] = [];
  const walls = night ? ['#4a5488', '#5a5f93', '#6a5f86', '#3f4a7d'] : ['#f1d9b8', '#cfe0ef', '#f3c7b2', '#e7e9ef', '#cfe5cf', '#f6e3a4'];
  const roofs = night ? ['#4d3b52', '#33486b', '#3b5560'] : ['#b5533c', '#4a7fb5', '#5d9a72', '#8b93a8'];
  for (let i = 0; i < PIECES; i++) {
    const g = new Group();
    const c = new Kit();
    const lit = new Kit();
    // The edge of the track, and the cable that everything hangs on.
    for (const s of [-1, 1]) c.box(0.16, 0.7, SPAN - 0.06, s * 2.35, -0.05, 0, '#c3c9d6', { r: 0 }).box(0.05, 0.05, SPAN, s * 2.35, 0.55, 0, '#8b93a8', { r: 0 });
    if (i % 2) for (const s of [-1, 1]) c.cyl(0.07, 0.09, 5, s * 2.75, 2, 0, '#8b93a8', { seg: 7 });
    for (const s of [-1, 1]) {
      const n = i * 7 + (s > 0 ? 31 : 0);
      // Roofs, right below. Every one has a tank, and a dog.
      for (let j = 0; j < 3; j++) {
        const z = -4 + j * 4;
        const h = 3.2 + luck(n + j) * 2.6;
        c.box(3.4, h, 3.5, s * 6.4, -7.5 + h / 2, z, oneOf(walls, n + j * 3), { r: 0 }).box(3.8, 0.14, 3.8, s * 6.4, -7.5 + h + 0.07, z, oneOf(roofs, n + j * 5), { r: 0 });
        if (luck(n + j * 11) > 0.5) c.cyl(0.42, 0.42, 0.8, s * 6, -7.5 + h + 0.55, z + 0.8, '#7fb7ff', { seg: 10 });
        else for (let q = 0; q < 4; q++) c.box(0.02, 0.5, 0.4, s * 5.6, -7.5 + h + 0.7, z - 0.9 + q * 0.55, oneOf(['#ffffff', '#e2738f', '#f2b71f', '#7fb7ff'], n + q), { r: 0 });
      }
      // Houses that look into the train, and the other way round.
      const h = 7 + luck(n + 2) * 9;
      const wide = 5 + luck(n + 4) * 4;
      const x = s * (12.5 + luck(n + 6) * 3);
      c.box(5, h, wide, x, -7.5 + h / 2, 0, oneOf(walls, n + 8), { r: 0 }).box(5.2, 0.3, wide + 0.2, x, -7.5 + h, 0, '#c8cfdf', { r: 0 });
      for (let a = 0; a < Math.floor(h / 1.5); a++)
        for (let b = 0; b < 4; b++) {
          const on = night && luck(n + a * 5 + b * 13) > 0.45;
          (on ? lit : c).box(0.06, 0.7, 0.75, x - s * 2.52, -7 + a * 1.5 + 0.7, -wide / 2 + ((b + 0.5) * wide) / 4, on ? '#ffd98a' : night ? '#20294f' : '#6f93c4', { r: 0 });
        }
      const far = 14 + luck(n + 12) * 20;
      c.box(6, far, 6, s * (30 + luck(n) * 16), -7.5 + far / 2, luck(n + 1) * 6, night ? '#3a4478' : oneOf(['#a9c0de', '#b7cbe4', '#c4d4e8'], n), { r: 0 });
    }
    c.box(110, 0.1, SPAN, 0, -7.6, 0, night ? '#20264a' : '#b9c4bf', { r: 0 });
    g.add(c.bake(w.mat, false));
    if (night) g.add(lit.bake(w.lamp('#e0a84a'), false));
    w.scene.add(g);
    city.push([g, i * SPAN]);
  }

  // The station: a platform, a roof, and three people who will not get in either.
  const stop = new Group();
  const p = new Kit();
  p.box(4.2, 0.5, 26, W + 2.35, -0.28, 0, '#d5dae4', { r: 0 }).box(0.35, 0.02, 26, W + 0.5, -0.02, 0, '#f2b71f', { r: 0 }).box(4.4, 0.16, 26, W + 2.35, 3.1, 0, '#5585d6', { r: 0 }).box(0.2, 3.2, 26, W + 4.4, 1.5, 0, '#f1ead8', { r: 0 }).box(0.22, 0.5, 26, W + 4.38, 0.3, 0, '#3f9a78', { r: 0 });
  for (let i = 0; i < 5; i++) p.cyl(0.13, 0.13, 3.1, W + 2.6, 1.5, -10 + i * 5, WHITE, { seg: 10 });
  stop.add(p.bake(w.mat, false));
  const plates = STATIONS.map(([name]) => words(name, 640, 110, { back: '#23408f', ink: '#ffffff', size: 62 }));
  const boards = [-7.5, -2.5, 2.5, 7.5].map((z) => {
    const m = w.sign('', [0, 0, 0], 3, 0.52, {});
    m.position.set(W + 4.26, 1.95, z);
    m.rotation.y = -Math.PI / 2;
    stop.add(m);
    return m;
  });
  const waiting = [-6.1, -1.5, 2.9].map((z, i) => {
    const c = new Character(`stop${i}`, w.mat, true, { ...randomLook(), extra: i ? ['backpack'] : [] });
    c.group.position.set(W + 1.5 + (i % 2) * 0.5, -0.02, z);
    c.group.rotation.y = -Math.PI / 2;
    stop.add(c.group);
    return c;
  });
  w.scene.add(stop);

  let clock = -1;
  let [said, open, shake, was] = [0, 0, 0, 0];
  const seat = W - 0.26;
  return {
    floor: [-W + 0.1, -9, W - 0.1, 6.4],
    blocks: [
      ...[-1, 1].flatMap((s) => [[-9.5, -7.28], [-5.92, -2.88], [-1.52, 1.52], [2.88, 5.92]].map(([a, b]): [number, number, number, number] => [s * (W - 0.42), a!, s * W, b!])),
      [-0.6, -9.5, 0.6, -9.1],
    ],
    start: [0.1, 3.6, Math.PI],
    eye: { fov: 60, wide: 2.8, up: 0.27, swing: 0.3, nod: [-0.12, 0.04], low: 3.7, talk: 1.34 },
    keep: { x: [-0.12, 0.12], z: [-5, 4.4] },
    actors: [
      { id: 'lola', look: CAST.lola, at: [-seat, 0.55, Math.PI / 2], sits: true, cam: [1.25, 0.3, 0.75] },
      { id: 'aya', look: CAST.aya, at: [seat, -0.75, -Math.PI / 2], sits: true, cam: [-1.25, 0.3, 0.75] },
      { id: 'rico', look: CAST.rico, at: [0.72, -2.35, -0.5], cam: [1.1, 0.3, 0.9] },
      { id: 'tulog', look: CAST.tulog, at: [-seat, -3.7, Math.PI / 2], sits: true, still: true, cam: [1.25, 0.3, 0.75] },
      { id: 'tito', look: CAST.tito, at: [seat, -5.1, -Math.PI / 2], sits: true, cam: [-1.25, 0.3, 0.75] },
      { id: 'trainguard', look: CAST.trainguard, at: [-0.62, -7.5, 0.45], cam: [-1.02, 0.3, 0.7] },
      { id: 'dj', look: CAST.dj, at: [seat, 3.6, -Math.PI / 2], sits: true, cam: [-1.25, 0.3, 0.75] },
    ],
    tick: (t, dt) => {
      if (clock < 0) clock = START + CRUISE * 0.35;
      clock += dt;
      const u = clock % LAP;
      const n = Math.floor(clock / LAP);
      const [way, speed] = ride(u);
      const total = n * WAY + way;
      for (const [g, at] of city) g.position.z = ((((at + total) % (SPAN * PIECES)) + SPAN * PIECES) % (SPAN * PIECES)) - (SPAN * PIECES) / 2 - 20;
      const next = way > 70;
      const at = STATIONS[(next ? n : n + STATIONS.length - 1) % STATIONS.length]!;
      stop.position.z = next ? way - WAY : way;
      stop.visible = Math.abs(stop.position.z) < 85;
      boards.forEach((m) => {
        const map = plates[STATIONS.indexOf(at)]!;
        const mat = m.material as MeshBasicMaterial;
        if (mat.map !== map) (mat.map = map), (mat.needsUpdate = true);
      });
      if (stop.visible) waiting.forEach((c) => c.update(t, performance.now() / 1000));

      // One voice for everything: where we are, and what to think about it.
      const halt = START + CRUISE + BRAKE;
      const step = u > halt + HALT - 1.8 ? 3 : u > halt + 0.4 ? 2 : u > halt - 7.5 ? 1 : 0;
      if (step !== said) {
        said = step;
        if (step === 1) w.noise('chime'), w.news(at[1]);
        if (step === 2) w.noise('gate', 1.5), w.news(at[2]);
        if (step === 3) w.noise('chime', 1.12), w.news('Doors are closing. Please keep your bag, your umbrella and your hopes inside.');
      }
      const want = step === 2 ? 1 : 0;
      open += (want - open) * Math.min(1, dt * 3.2);
      for (const [m, z, half] of leaves) m.position.z = z + half * open * (DOOR - 0.08);

      // Whoever stands has to hold on.
      const pull = (speed - was) / (dt || 1);
      was = speed;
      shake += ((dt ? pull : 0) * 0.05 - shake) * Math.min(1, dt * 3);
      const rock = Math.sin(t * 5.1) * Math.sin(t * 1.7) * (speed / FAST);
      straps.forEach((g, i) => {
        g.rotation.x = rock * 0.12 + Math.sin(t * 4.3 + i * 0.7) * 0.05 * (speed / FAST);
        g.rotation.z = shake * 1.6 + Math.sin(t * 3.1 + i) * 0.04 * (speed / FAST);
      });
      for (const id of ['lola', 'aya', 'rico', 'tulog', 'tito', 'trainguard', 'dj']) {
        const c = w.who(id);
        if (c) c.group.rotation.z = rock * (id === 'rico' || id === 'trainguard' ? 0.025 : 0.014);
      }
      const z = w.who('tulog');
      if (z) z.droop = 0.34 + Math.sin(t * 0.8) * 0.07;
      w.noise('speed', speed / FAST);
    },
  };
};
