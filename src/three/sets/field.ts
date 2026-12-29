/** The field: grass, a goal, a tree with shade, and a dog who thinks that the ball is his. */
import { Group, Vector3 } from 'three';
import { CAST } from '../cast.ts';
import { Inu } from '../inu.ts';
import { Kit } from '../kit.ts';
import { PlaceWorld, type MakeSet } from '../place.ts';
import { around, bench, luck, oneOf, tree, DARK, STEEL, WHITE, WOOD } from './props.ts';
import { wagon } from './wagon.ts';

const GOAL = -9.4;
const HALF = 1.9;

export const field: MakeSet = (w) => {
  const { night } = w;
  PlaceWorld.light(w, { flood: true, reach: 13, from: [-7, 12, 8], fog: night ? ['#1b2145', 26, 64] : ['#cfe3f8', 26, 64] });
  const k = new Kit();
  // Mown in stripes, by hand, by a man with an opinion about shoes.
  for (let i = 0; i < 14; i++) k.box(26, 0.1, 2, 0, -0.05, -20 + i * 2.2 + 0.1, i % 2 ? '#6fbf6a' : '#62b05f', { r: 0 }).box(26, 0.1, 0.2, 0, -0.05, -20 + i * 2.2 + 1.2, i % 2 ? '#6fbf6a' : '#62b05f', { r: 0 });
  k.box(90, 0.1, 50, 0, -0.14, -30, '#7fc177', { r: 0 }).box(90, 0.1, 30, 0, -0.14, 5, '#7fc177', { r: 0 });
  // Chalk. A little crooked, because it was before breakfast.
  const line = '#f7fbf4';
  k.box(15, 0.012, 0.09, 0, 0.006, GOAL, line, { r: 0 }).box(0.09, 0.012, 14, -7.5, 0.006, GOAL + 7, line, { r: 0 }).box(0.09, 0.012, 14, 7.5, 0.006, GOAL + 7, line, { r: 0 }).box(15, 0.012, 0.09, 0, 0.006, 1.2, line, { r: 0 });
  k.box(0.09, 0.012, 3, -3.4, 0.006, GOAL + 1.5, line, { r: 0 }).box(0.09, 0.012, 3, 3.4, 0.006, GOAL + 1.5, line, { r: 0 }).box(6.9, 0.012, 0.09, 0, 0.006, GOAL + 3, line, { r: 0 });
  for (let i = 0; i < 40; i++) k.box(0.33, 0.012, 0.09, Math.cos(i * 0.157) * 2, 0.006, 1.2 + Math.sin(i * 0.157) * 2, line, { r: 0, ry: -i * 0.157 + Math.PI / 2 });
  k.cyl(0.09, 0.09, 0.012, 0, 0.007, GOAL + 4.4, line);

  // The goal. The net has a hole where everybody aims.
  for (const s of [-1, 1]) k.cyl(0.055, 0.055, 2.1, s * HALF, 1.05, GOAL, WHITE).cyl(0.03, 0.03, 2.35, s * HALF, 1.05, GOAL - 0.55, STEEL, { rx: 0.5, seg: 6 });
  k.cyl(0.055, 0.055, HALF * 2 + 0.1, 0, 2.1, GOAL, WHITE, { rz: Math.PI / 2 });
  for (let i = 1; i < 13; i++) k.box(0.012, 2.35, 0.012, -HALF + (i * HALF * 2) / 13, 1.05, GOAL - 0.55, '#e6ecf5', { r: 0, rx: 0.5 });
  for (let i = 1; i < 8; i++) k.box(HALF * 2, 0.012, 0.012, 0, 2.1 - i * 0.28, GOAL - i * 0.15, '#e6ecf5', { r: 0 });

  // Bleachers, in the colors of the school. On Mondays there is laundry on them.
  const seats = ['#23408f', '#f2b71f', '#7a1526', '#23408f'];
  for (let i = 0; i < 4; i++) k.box(1, 0.42 * (i + 1), 8.4, 9 + i, 0.21 * (i + 1), -4.4, '#c9cfdb', { r: 0 }).box(0.7, 0.06, 8.3, 8.9 + i, 0.42 * (i + 1) + 0.03, -4.4, seats[i]!, { r: 0 });
  for (let i = 0; i < 5; i++) k.box(0.5, 0.36, 0.02, 9.6, 1.2, -7.6 + i * 0.62, ['#eef2fa', '#e2738f', '#7fb7ff', '#f2b71f', '#eef2fa'][i]!, { r: 0, ry: Math.PI / 2 });
  k.box(0.01, 0.01, 4, 9.6, 1.39, -6.3, DARK, { r: 0 });

  // The tree was here before the school. It has seen every couple.
  tree(k, -6.2, -2.4, 1.35, 3);
  tree(k, -10.5, -9, 1.3, 7);
  tree(k, 12.4, -13, 1.4, 11);
  tree(k, -13, -1.5, 1.2, 5);
  bench(k, -5.1, -1.7, 1.7, WOOD, 0.35);
  for (let i = 0; i < 26; i++) k.cyl(0, 0.03, 0.12 + luck(i) * 0.1, -7 + luck(i + 40) * 14, 0.06, GOAL + 0.6 + luck(i + 80) * 12, '#4f9a55', { seg: 4 });

  // A wall, with the names of people who left a long time ago.
  for (let i = 0; i < 16; i++) k.box(1.96, 1.25, 0.16, -15 + i * 2, 0.62, -14.2, i % 2 ? '#e9edf5' : '#dfe5f0', { r: 0 }).box(2, 0.1, 0.24, -15 + i * 2, 1.28, -14.2, i < 8 ? '#23408f' : '#7a1526', { r: 0 });
  // The covered court, with the acoustics of a bathtub.
  k.box(9, 2.6, 5, -9.5, 1.3, -19.5, '#e6ebf4', { r: 0 });
  for (let i = 0; i < 9; i++) k.box(1.08, 0.12, 5.6, -13.6 + i * 1.02, 3 + Math.sin((i / 8) * Math.PI) * 1, -19.5, i % 2 ? '#3f72c9' : '#5585d6', { r: 0, rz: Math.cos((i / 8) * Math.PI) * 0.45 });
  const back = night ? ['#39447a', '#424e88', '#4a5692', '#343f72'] : ['#a9c0de', '#b7cbe4', '#c4d4e8', '#9fb6d6'];
  for (let i = 0; i < 24; i++) {
    const h = 4 + luck(i + 9) * 9;
    k.box(2 + luck(i + 3) * 1.8, h, 1.8, -42 + i * 3.6, h / 2, -42 - luck(i + 5) * 8, oneOf(back, i), { r: 0 });
  }
  // Whoever is late can see the train that they should have been on.
  for (let i = 0; i < 9; i++) k.cyl(0.35, 0.45, 5, -36 + i * 9, 2.5, -29, '#c3c9d6', { seg: 10 }).box(2, 0.5, 1.5, -36 + i * 9, 5, -29, '#c3c9d6', { r: 0 });
  k.box(90, 0.7, 2.2, 0, 5.5, -29, '#d5dae4', { r: 0 }).box(90, 0.45, 0.15, 0, 6.05, -27.95, '#c3c9d6', { r: 0 });
  // A lamp that somebody forgot to turn off in 2009.
  for (const s of [-1, 1]) k.cyl(0.06, 0.09, 6.4, s * 8.1, 3.2, GOAL - 1.5, STEEL).box(1.3, 0.5, 0.16, s * 8.1, 6.5, GOAL - 1.4, DARK, { r: 0, rx: -0.3 });
  k.cyl(0.05, 0.05, 2.6, 4.3, 1.3, -13.4, STEEL).cyl(0.05, 0.05, 2.6, 7.1, 1.3, -13.4, STEEL);
  w.put(k);
  w.sign('SHIBAS 2\nRAIN 5', [5.7, 2.9, -13.3], 3.3, 1.5, { back: '#1f3d33', ink: '#ffe27a', size: 0.48 });
  w.sign('PLEASE DO NOT PROPOSE ON THE GRASS', [-2.6, 0.72, -14.1], 6.4, 0.5, { clear: true, ink: '#23408f', size: 0.3 });

  if (night) {
    const lamps = new Kit();
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) lamps.box(0.26, 0.36, 0.06, s * 8.1 - 0.48 + i * 0.32, 6.46, GOAL - 1.3, '#fff6d8', { r: 0, rx: -0.3 });
    const m = lamps.bake(w.lamp('#fff2c0'), false);
    w.scene.add(m);
  }

  const train = new Group();
  for (let i = 0; i < 4; i++) {
    const car = new Kit();
    wagon(car, night);
    const m = car.bake(night ? w.lamp('#8a7a4a') : w.mat, false);
    m.position.x = i * 5.3;
    train.add(m);
  }
  train.position.set(-60, 5.9, -29);
  w.scene.add(train);

  const dog = new Inu(w.mat);
  dog.group.position.set(1.3, 0, 1.7);
  w.scene.add(dog.group);

  const leather = new Kit();
  leather.ball(0.17, 0, 0, 0, WHITE);
  for (let i = 0; i < 8; i++) {
    const a = Math.acos(1 - (2 * (i + 0.5)) / 8);
    const b = i * 2.399;
    leather.ball(0.062, Math.sin(a) * Math.cos(b) * 0.125, Math.cos(a) * 0.125, Math.sin(a) * Math.sin(b) * 0.125, '#1f2540');
  }
  const ball = leather.bake(w.mat);
  ball.position.set(0.1, 0.17, 0.4);
  w.scene.add(ball);
  const b2 = ball.position;
  const v = new Vector3();
  let [held, after, goals, far] = [false, 0, 0, 0];
  /** A penalty: where it goes, where the dog goes, and what comes out of it. */
  const SPOT = GOAL + 4.4;
  let shot: { side: number; dog: number; t: number; tell?: (how: string) => void } | null = null;
  const before = { x: 0, z: 0 };

  return {
    floor: [-7.3, GOAL + 0.3, 7.3, 4.6],
    blocks: [around(-6.2, -2.4, 0.7, 0.7), around(-5.1, -1.7, 1.7, 0.9)],
    start: [0, 3.2, Math.PI],
    eye: { fov: 40, wide: 6.6, up: 0.36, swing: 0.7 },
    keep: { x: [-5, 5], z: [-6, 3] },
    actors: [
      { id: 'coach', look: CAST.coach, at: [2.7, -1.2, -0.5] },
      { id: 'jomar', look: CAST.jomar, at: [-5.02, -1.62, 0.35], sits: true, cam: [0.9, 0.4, 1.2] },
      { id: 'trixie', look: CAST.trixie, at: [5.6, -4.6, -0.6], busy: 'dance' },
      {
        id: 'berting',
        look: CAST.berting,
        at: [-3, -6.2, 0],
        route: [
          [-3, -6.2],
          [-5.8, -7.4],
          [-6.2, -5.2],
          [-1.4, -7.6],
        ],
        pace: 0.7,
      },
      { id: 'inu2', thing: dog.group, at: [1.3, 1.7, 0], tall: 1.55, cam: [1.5, 0.5, 0.55] },
    ],
    view: () => (shot ? { at: [1.15, 2.5, SPOT + 4.7], look: [0, 0.62, GOAL + 1.7] } : null),
    act: (what) => {
      if (what === 'over') {
        shot = null;
        b2.set(0.1, 0.17, 0.4);
        v.set(0, 0, 0);
        w.stand(2.2, -0.25, 2.6);
        return Promise.resolve('');
      }
      if (what === 'ready') {
        held = false;
        after = 0;
        shot = { side: 0, dog: 0, t: -1 };
        b2.set(0, 0.17, SPOT);
        v.set(0, 0, 0);
        w.stand(-0.62, SPOT + 0.75, 2.6);
        dog.group.position.set(0, 0, GOAL + 0.35);
        dog.group.rotation.set(0, 0, 0);
        w.noise('whistle');
        return Promise.resolve('');
      }
      return new Promise((tell) => {
        const side = what === 'left' ? -1 : what === 'right' ? 1 : 0;
        // He is good, but he is a dog.
        const others = [-1, 0, 1].filter((x) => x !== side);
        shot = { side, dog: Math.random() < 0.38 ? side : others[Math.floor(Math.random() * 2)]!, t: 0, tell };
        w.noise('kick');
      });
    },
    tick: (t, dt) => {
      const { me } = w;
      train.position.x = -64 + ((t * 9) % 150);
      if (shot) {
        dog.update(t);
        if (shot.t < 0) return;
        const s = (shot.t += dt);
        const k = Math.min(1, s / 0.5);
        const kept = shot.dog === shot.side;
        const stop = kept ? 0.86 : 1.06;
        const far = Math.min(k, stop);
        b2.set(shot.side * 1.35 * far, 0.17 + Math.sin(far * Math.PI * 0.5) * (shot.side ? 0.95 : 1.15), SPOT + (GOAL - 0.35 - SPOT) * far);
        ball.rotation.x -= dt * 14 * (k < 1 ? 1 : 0.1);
        const jump = Math.min(1, Math.max(0, (s - 0.08) / 0.42));
        dog.group.position.set(shot.dog * 1.2 * jump, Math.sin(jump * Math.PI * (s > 0.6 ? 1 : 0.6)) * (shot.dog ? 0.62 : 0.8), GOAL + 0.35);
        dog.group.rotation.z = -shot.dog * jump * 0.9 * (s > 0.75 ? Math.max(0, 1 - (s - 0.75) * 4) : 1);
        if (s > 0.6 && kept) b2.set(dog.group.position.x, 0.75, GOAL + 0.85);
        if (s > 0.6 && !kept) b2.y = Math.max(0.17, b2.y - (s - 0.6) * 2.4);
        if (s > 0.52 && shot.tell) {
          if (kept) w.noise('bark');
          else {
            w.noise('cheer');
            w.shout('GOAL!', new Vector3(0, 2.3, GOAL));
            w.who('trixie')?.hop();
          }
          const { tell } = shot;
          shot.tell = undefined;
          setTimeout(() => tell(kept ? 'held' : 'goal'), 1100);
        }
        return;
      }
      const [mx, mz] = [(me.x - before.x) / (dt || 1), (me.z - before.z) / (dt || 1)];
      before.x = me.x;
      before.z = me.z;
      const b = ball.position;
      if (!held) {
        v.y -= 9.8 * dt;
        b.addScaledVector(v, dt);
        if (b.y < 0.17) {
          b.y = 0.17;
          v.y = Math.abs(v.y) > 1 ? -v.y * 0.52 : 0;
          v.x *= 1 - 0.75 * dt;
          v.z *= 1 - 0.75 * dt;
        }
        for (const [axis, low, high] of [['x', -7.2, 7.2], ['z', GOAL - 0.7, 4.4]] as const)
          if (b[axis] < low || b[axis] > high) {
            b[axis] = Math.max(low, Math.min(high, b[axis]));
            v[axis] *= -0.55;
          }
        // Past the goal is not into the goal.
        if (b.z < GOAL && Math.abs(b.x) > HALF) (b.z = GOAL), (v.z = Math.abs(v.z) * 0.5);
        ball.rotation.x += (v.z * dt) / 0.17;
        ball.rotation.z -= (v.x * dt) / 0.17;
        const [dx, dz] = [b.x - me.x, b.z - me.z];
        const d = Math.hypot(dx, dz);
        if (d < 0.46 && Math.hypot(mx, mz) > 0.6 && b.y < 0.6) {
          // Straight on, and a little to where the foot hit it.
          const a = Math.hypot(mx, mz);
          v.set((mx / a) * 5.4 + (dx / (d || 1)) * 2.2, 2.4, (mz / a) * 5.4 + (dz / (d || 1)) * 2.2);
          w.noise('kick', 0.92 + luck(t) * 0.2);
        }
        if (!after && b.z < GOAL - 0.12 && Math.abs(b.x) < HALF && b.y < 2) {
          after = 2.4;
          goals++;
          w.noise('whistle');
          w.noise('cheer');
          w.shout(goals === 1 ? 'GOAL!' : `GOAL! ${goals} : 0`, new Vector3(0, 2.4, GOAL));
          w.who('trixie')?.hop();
          w.who('coach')?.hop();
        }
        if (after && (after -= dt) <= 0) (after = 0), b.set(0, 0.17, -3), v.set(0, 0, 0);
      }

      // The dog. He brings it back, whether you want it or not.
      const g = dog.group;
      const speed = Math.hypot(v.x, v.z);
      const me2 = Math.hypot(me.x - g.position.x, me.z - g.position.z);
      const ball2 = Math.hypot(b.x - g.position.x, b.z - g.position.z);
      const wants = !me.busy && !after && (held || (speed < 1.6 && Math.hypot(b.x - me.x, b.z - me.z) > 3.2));
      let run = 0;
      if (wants) {
        const [tx, tz] = held ? [me.x, me.z] : [b.x, b.z];
        const d = Math.hypot(tx - g.position.x, tz - g.position.z);
        if (held && me2 < 1.25) {
          held = false;
          b.y = 0.3;
          v.set((me.x - g.position.x) * 0.5, 0.8, (me.z - g.position.z) * 0.5);
          w.noise('bark');
        } else if (!held && ball2 < 0.5) held = true;
        else {
          run = Math.min(3.6, 1.2 + d * 1.4);
          g.position.x += ((tx - g.position.x) / d) * run * dt;
          g.position.z += ((tz - g.position.z) / d) * run * dt;
          far += run * dt;
        }
      }
      const to = wants ? Math.atan2((held ? me.x : b.x) - g.position.x, (held ? me.z : b.z) - g.position.z) : Math.atan2(me.x - g.position.x, me.z - g.position.z);
      const turn = Math.atan2(Math.sin(to - g.rotation.y), Math.cos(to - g.rotation.y));
      g.rotation.y += turn * Math.min(1, dt * 7);
      g.position.y = run ? Math.abs(Math.sin(far * 4.2)) * 0.16 : g.position.y * 0.8;
      if (held) b.set(g.position.x + Math.sin(g.rotation.y) * 0.52, 0.82 + g.position.y, g.position.z + Math.cos(g.rotation.y) * 0.52);
      dog.update(t);
    },
  };
};
