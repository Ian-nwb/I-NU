/** The canteen: a counter, three tables, one electric fan for everybody. */
import { Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, BoxGeometry, PlaneGeometry } from 'three';
import { CAST } from '../cast.ts';
import { Inu } from '../inu.ts';
import { Kit } from '../kit.ts';
import { PlaceWorld, type MakeSet } from '../place.ts';
import { around, banderitas, laptop, plant, plate, stool, table, tiles, walls, DARK, STEEL, WHITE, WOOD, WOOD_2 } from './props.ts';

export const canteen: MakeSet = (w) => {
  PlaceWorld.light(w, { indoors: true, reach: 8, from: [-4, 9, 7] });
  const floor = [-3.6, -4.6, 3.6, 8.2] as [number, number, number, number];
  const k = new Kit();
  tiles(k, floor, 0.8, ['#f1e6d0', '#e3cfae']);
  walls(k, floor, 3, '#fbf3df', '#3f9a78', '#f2b71f');

  // The counter, with everything that was cooked at four in the morning.
  k.box(4.9, 0.92, 0.7, -1.05, 0.46, -2.95, '#f5f6fa', { r: 0.03 }).box(5, 0.07, 0.8, -1.05, 0.95, -2.95, WOOD, { r: 0.02 }).box(4.92, 0.3, 0.02, -1.05, 0.48, -2.59, '#7a1526', { r: 0 }).box(4.92, 0.05, 0.03, -1.05, 0.66, -2.59, '#f2b71f', { r: 0 });
  const food = ['#a8623a', '#d9822b', '#4f8f3a', '#b3392b', '#e8c27a', '#6b3f1d'];
  for (let i = 0; i < 6; i++) {
    const x = -3 + i * 0.52;
    k.box(0.46, 0.09, 0.4, x, 1.03, -3, '#c8cfdf', { r: 0 }).box(0.4, 0.05, 0.34, x, 1.07, -3, food[i]!, { r: 0 });
    for (let j = 0; j < 5; j++) k.ball(0.05, x - 0.13 + (j % 3) * 0.12, 1.1, -3.08 + Math.floor(j / 3) * 0.13, food[i]!, 1, 0.7, 1);
  }
  // The rice cooker has never been cold.
  k.cyl(0.24, 0.2, 0.3, 0.55, 1.13, -3, WHITE, { seg: 18 }).cyl(0.25, 0.25, 0.04, 0.55, 1.29, -3, STEEL, { seg: 18 }).ball(0.04, 0.55, 1.33, -3, DARK).box(0.1, 0.06, 0.02, 0.55, 1.06, -2.78, '#d9455e', { r: 0 });
  for (const [x, c] of [[0.95, '#b3223a'], [1.07, '#6b3f1d'], [1.19, '#e8c27a']] as const) k.cyl(0.045, 0.05, 0.2, x, 1.08, -2.95, c).cyl(0.02, 0.03, 0.06, x, 1.21, -2.95, WHITE);

  // Shelves, pots, and the calendar of a hardware store.
  k.box(2.6, 0.05, 0.3, -2.1, 1.62, -4.42, WOOD_2, { r: 0 }).box(2.6, 0.05, 0.3, -2.1, 2.16, -4.42, WOOD_2, { r: 0 });
  for (let i = 0; i < 9; i++) k.cyl(0.1, 0.1, 0.22, -3.2 + i * 0.27, i % 3 ? 1.76 : 2.3, -4.4, ['#d9455e', '#f2b71f', '#2f6fe0', '#2fa866'][i % 4]!, { seg: 10 });
  k.cyl(0.24, 0.24, 0.3, -1.05, 2.33, -4.4, STEEL, { seg: 16 }).cyl(0.26, 0.26, 0.03, -1.05, 2.49, -4.4, '#8b93a8', { seg: 16 });
  // The fridge. What is inside is counted every evening.
  k.box(0.95, 2.05, 0.7, 3, 1.03, -4.15, '#d9455e', { r: 0.04 }).box(0.8, 1.5, 0.03, 3, 1.05, -3.79, '#20304f', { r: 0 });
  for (let s = 0; s < 4; s++) {
    k.box(0.78, 0.02, 0.05, 3, 0.42 + s * 0.36, -3.77, STEEL, { r: 0 });
    for (let i = 0; i < 6; i++) k.cyl(0.045, 0.05, 0.2, 2.7 + i * 0.12, 0.54 + s * 0.36, -3.76, ['#6b2d1a', '#e8792b', '#3fa34d', '#2f6fe0'][(i + s) % 4]!, { seg: 8 });
  }
  // Water is free. It says so.
  k.box(0.5, 0.75, 0.5, -3.28, 0.38, -1.35, WOOD, { r: 0.02 }).cyl(0.2, 0.18, 0.42, -3.28, 0.97, -1.35, '#e8792b', { seg: 16 }).cyl(0.21, 0.21, 0.05, -3.28, 1.2, -1.35, WHITE, { seg: 16 }).box(0.05, 0.05, 0.1, -3.05, 0.84, -1.35, WHITE, { r: 0 });
  for (let i = 0; i < 4; i++) k.cyl(0.045, 0.035, 0.1, -3.4 + i * 0.09, 0.81, -1.12, ['#7fb7ff', '#ff8fb0', '#9bd15a', '#f2b71f'][i]!, { seg: 8 });

  const cloth: [string, string] = ['#d9455e', '#fff6f0'];
  table(k, -1.75, 0.15, 1.7, 0.85, WHITE, { cloth });
  table(k, 1.75, 1.35, 1.7, 0.85, WHITE, { cloth });
  table(k, -1.75, 3.1, 1.7, 0.85, WHITE, { cloth });
  for (const [x, z, c] of [[-1.75, -0.62, '#2f6fe0'], [-1.2, 0.98, '#d9455e'], [1.75, 0.55, '#d9455e'], [1.2, 2.2, '#2f6fe0'], [2.35, 2.15, '#3f9a78'], [-2.2, 2.35, '#3f9a78'], [-1.3, 2.35, '#d9455e'], [-1.8, 3.9, '#2f6fe0']] as const) stool(k, x, z, c);
  plate(k, -1.82, 0.75, 0.05);
  k.cyl(0.05, 0.04, 0.13, -1.45, 0.8, 0.02, '#6b3f1d', { seg: 10 }).cyl(0.04, 0.045, 0.16, -2.35, 0.81, 0.2, '#b3223a').cyl(0.04, 0.045, 0.16, -2.24, 0.81, 0.24, '#e8c27a');
  laptop(k, 1.72, 0.73, 1.2, 0);
  k.cyl(0.055, 0.045, 0.12, 2.15, 0.79, 1.15, '#f5f6fa', { seg: 10 }).box(0.24, 0.05, 0.32, 1.3, 0.76, 1.4, '#23408f', { r: 0, ry: 0.2 }).box(0.24, 0.05, 0.32, 1.31, 0.81, 1.41, '#f2b71f', { r: 0, ry: 0.05 }).box(0.24, 0.05, 0.32, 1.3, 0.86, 1.4, '#7a1526', { r: 0, ry: -0.12 });
  plant(k, 3.15, 4.3, 1.25);
  k.cyl(0.24, 0.2, 0.6, 3.2, 0.3, -2.4, '#3f9a78', { seg: 14 }).cyl(0.25, 0.25, 0.05, 3.2, 0.62, -2.4, '#2f7a5c', { seg: 14 });
  // The door to the hallway.
  k.box(0.05, 2.2, 1.1, 3.58, 1.1, 0.1, WOOD_2, { r: 0 }).box(0.06, 0.7, 0.8, 3.56, 1.6, 0.1, '#a9d2f0', { r: 0 });
  w.put(k);

  w.sign('Siomai rice\t55\nwith egg\t70\nAdobo\t65\nExtra rice\t12\nGulaman\t15', [0.75, 2.12, -4.48], 1.9, 1.25, { back: '#1f3d33', ink: '#fdf6de', size: 0.17, font: 'Kalam' });
  w.sign('Tubig: libre', [-3.48, 1.55, -1.35], 0.95, 0.28, { back: '#23408f', ink: '#ffffff', turn: Math.PI / 2 });
  w.sign('No credit today.\nAsk again tomorrow.', [-3.48, 1.8, 1.1], 1.5, 0.62, { back: '#fff2a3', ink: '#7a1526', size: 0.19, turn: Math.PI / 2 });

  // Glass in front of the food, against flies and against Dodong.
  const glass = new Mesh(new BoxGeometry(3.3, 0.42, 0.02), new MeshLambertMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.32 }));
  glass.position.set(-1.7, 1.2, -2.7);
  glass.rotation.x = -0.22;
  w.scene.add(glass);

  // The afternoon drama. Nobody watches it, everybody knows what happens.
  const box = new Kit();
  box.box(1, 0.66, 0.1, 0, 0, 0, '#1c2030', { r: 0.03 }).box(0.08, 0.3, 0.3, 0, 0.3, -0.16, STEEL, { r: 0 });
  w.put(box, [-3.15, 2.35, -3.75], 0.75);
  const screen = new Mesh(new PlaneGeometry(0.9, 0.55), new MeshBasicMaterial({ color: '#7fb7ff' }));
  screen.position.set(-3.15 + Math.sin(0.75) * 0.056, 2.35, -3.75 + Math.cos(0.75) * 0.056);
  screen.rotation.y = 0.75;
  w.scene.add(screen);

  // One fan. It looks at everybody, one after the other, and longest at nobody.
  const pole = new Kit();
  pole.cyl(0.22, 0.24, 0.05, 0, 0.03, 0, DARK, { seg: 16 }).cyl(0.025, 0.025, 1.25, 0, 0.65, 0, STEEL);
  w.put(pole, [3.05, 0, 2.95]);
  const head = new Group();
  head.position.set(3.05, 1.35, 2.95);
  const cage = new Kit();
  cage.ring(0.3, 0.014, 0, 0, 0.09, WHITE).ring(0.2, 0.008, 0, 0, 0.12, WHITE).ring(0.1, 0.008, 0, 0, 0.13, WHITE).cyl(0.08, 0.1, 0.18, 0, 0, -0.08, '#2f6fe0', { rx: Math.PI / 2 });
  for (let i = 0; i < 8; i++) cage.box(0.3, 0.006, 0.006, Math.cos(i * 0.785) * 0.15, Math.sin(i * 0.785) * 0.15, 0.115, WHITE, { r: 0, rz: i * 0.785 });
  head.add(cage.bake(w.mat));
  const wings = new Kit();
  for (let i = 0; i < 3; i++) wings.ball(0.13, Math.cos(i * 2.094) * 0.14, Math.sin(i * 2.094) * 0.14, 0, '#7fb7ff', 1, 1, 0.16);
  const blades = wings.bake(w.mat, false);
  head.add(blades);
  w.scene.add(head);

  const dog = new Inu(w.mat);
  dog.group.position.set(1.95, 0, -2.1);
  dog.group.rotation.y = -2.5;
  dog.group.scale.setScalar(0.92);
  w.scene.add(dog.group);

  const party = banderitas(w, [
    [[-3.55, 2.98, -4.5], [0, 2.98, -4.5], 0.2, 12],
    [[0, 2.98, -4.5], [3.55, 2.98, -4.5], 0.2, 12],
    [[-3.55, 2.98, -4.4], [-3.55, 2.98, 4.6], 0.3, 26],
    [[3.55, 2.98, -4.4], [3.55, 2.98, 4.6], 0.3, 26],
  ]);

  return {
    floor: [-3.3, -4.3, 3.3, 4.7],
    blocks: [[-3.6, -4.6, 1.45, -2.55], around(3, -4.15, 1, 0.9), around(-3.28, -1.35, 0.6, 0.6), around(-1.75, 0.15, 1.7, 0.85), around(1.75, 1.35, 1.7, 0.85), around(-1.75, 3.1, 1.7, 0.85), around(-1.75, -0.62, 0.35, 0.35), around(1.75, 0.55, 0.35, 0.35), around(3.05, 2.95, 0.4, 0.4), around(3.15, 4.3, 0.5, 0.5), around(3.2, -2.4, 0.5, 0.5), around(1.95, -2.1, 0.5, 0.5)],
    start: [0.55, 3.5, Math.PI],
    eye: { fov: 38, wide: 5.7, up: 0.44, swing: 0.62 },
    keep: { x: [-1.1, 1.1], z: [-1.4, 2] },
    actors: [
      { id: 'manang', look: CAST.manang, at: [-0.35, -3.72, 0], stand: [-0.35, -2.1], cam: [0.95, 0.5, 1.2] },
      { id: 'dodong', look: CAST.dodong, at: [-1.75, -0.62, 0], sits: true, stand: [-1.75, 1.15], cam: [0.9, 0.5, 0.95] },
      { id: 'kaye', look: CAST.kaye, at: [1.75, 0.5, 0], sits: true, stand: [1.75, 2.35], cam: [-0.9, 0.55, 0.9] },
      { id: 'inu', thing: dog.group, at: [1.95, -2.1, 0], stand: [1.2, -1.5], tall: 1.5, cam: [1.3, 0.5, 0.5] },
      { id: 'tv', at: [-3.15, -3.75, 0], y: 1.9, tall: 0.95, stand: [-2.2, -1.9], cam: [0.5, -0.2, 0.7] },
      { id: 'fan', at: [3.05, 2.95, 0], tall: 1.85, stand: [2.3, 3.6], cam: [-0.7, 0.3, 0.8] },
    ],
    tick: (t, dt) => {
      party(t * 0.6);
      dog.update(t);
      // Siomai first. Unless somebody wants something from him.
      const g = dog.group;
      const to = w.me.busy && Math.hypot(w.me.x - g.position.x, w.me.z - g.position.z) < 1.3 ? Math.atan2(w.me.x - g.position.x, w.me.z - g.position.z) : -2.5;
      g.rotation.y += Math.atan2(Math.sin(to - g.rotation.y), Math.cos(to - g.rotation.y)) * Math.min(1, dt * 6);
      blades.rotation.z = t * 19;
      head.rotation.y = -1.9 + Math.sin(t * 0.55) * 0.75;
      // Somebody is always crying, and then it is a commercial.
      const scene = Math.floor(t * 0.55);
      (screen.material as MeshBasicMaterial).color.setHSL((scene * 0.37) % 1, 0.45, 0.62 + Math.sin(t * 9) * 0.03);
    },
  };
};
