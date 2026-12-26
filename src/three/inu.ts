/** Inu, the mascot of Ian-nwb University: a shiba, sitting, with the hat on. */
import { Group, type Mesh, type MeshLambertMaterial, SphereGeometry, TorusGeometry } from 'three';
import { Kit } from './kit.ts';

const FUR = '#e8963a';
const CREAM = '#fff4e2';
const DARK = '#2b1a14';
const GOLD = '#f2b71f';

export class Inu {
  readonly group = new Group();
  private readonly head: Mesh;
  private readonly tail: Mesh;

  constructor(material: MeshLambertMaterial, cap = true) {
    const body = new Kit();
    body.ball(0.3, 0, 0.33, -0.06, FUR, 0.95, 1.12, 1).ball(0.235, 0, 0.33, 0.1, CREAM, 0.86, 1.1, 0.8);
    for (const s of [-1, 1]) {
      body.pill(0.075, 0.26, s * 0.12, 0.17, 0.2, FUR).ball(0.085, s * 0.12, 0.05, 0.25, CREAM, 1, 0.7, 1.25);
      body.ball(0.17, s * 0.21, 0.17, -0.06, FUR, 0.75, 1, 1.15).ball(0.08, s * 0.24, 0.05, 0.1, CREAM, 1, 0.65, 1.5);
    }
    // Half blue, half maroon, like everything here. The tag says what tuition costs.
    body.add(new TorusGeometry(0.175, 0.035, 6, 22, Math.PI), '#23408f', 0, 0.6, 0.03, { rx: Math.PI / 2 + 0.25, rz: Math.PI / 2 });
    body.add(new TorusGeometry(0.175, 0.035, 6, 22, Math.PI), '#7a1526', 0, 0.6, 0.03, { rx: Math.PI / 2 + 0.25, rz: -Math.PI / 2 });
    body.cyl(0.05, 0.05, 0.02, 0, 0.53, 0.24, GOLD, { rx: Math.PI / 2 - 0.2, seg: 14 });
    this.group.add(body.bake(material, false));

    const k = new Kit();
    k.ball(0.3, 0, 0, 0, FUR, 1.08, 0.94, 0.95);
    k.ball(0.2, 0, -0.09, 0.14, CREAM, 1.35, 0.72, 0.95).ball(0.12, 0, -0.07, 0.27, CREAM, 1.05, 0.78, 0.9);
    k.ball(0.042, 0, -0.025, 0.375, DARK, 1.2, 0.8, 0.8);
    for (const s of [-1, 1]) {
      k.cyl(0, 0.115, 0.24, s * 0.2, 0.28, -0.02, FUR, { seg: 4, rz: s * -0.3, ry: 0.4 }).cyl(0, 0.07, 0.16, s * 0.196, 0.265, 0.045, '#c9742a', { seg: 4, rz: s * -0.3, ry: 0.4 });
      k.ball(0.036, s * 0.115, 0.05, 0.262, DARK, 0.85, 1.1, 0.5).ball(0.011, s * 0.115 + 0.008, 0.066, 0.285, '#ffffff');
      k.ball(0.034, s * 0.11, 0.135, 0.238, CREAM, 1.2, 0.75, 0.5);
      k.pill(0.011, 0.05, s * 0.035, -0.115, 0.372, DARK, { rz: s * 1.1 });
    }
    k.ball(0.026, 0, -0.142, 0.355, '#e2647a', 1, 0.9, 0.7);
    if (cap) {
      k.cyl(0.17, 0.19, 0.09, 0, 0.29, -0.01, '#141a2e', { seg: 16 }).box(0.5, 0.028, 0.5, 0, 0.345, -0.01, '#1c2440', { ry: Math.PI / 4 });
      k.ball(0.022, 0, 0.363, -0.01, GOLD).pill(0.009, 0.12, 0.25, 0.29, 0.12, GOLD).ball(0.026, 0.25, 0.21, 0.12, GOLD, 1, 1.5, 1);
    }
    this.head = k.bake(material, false);
    this.head.position.set(0, 0.86, 0.09);
    this.group.add(this.head);

    const t = new Kit();
    // The curl that makes it a shiba.
    t.add(new TorusGeometry(0.105, 0.062, 8, 16, Math.PI * 1.55), FUR, 0, 0.1, 0, { ry: Math.PI / 2, rz: 0 });
    t.add(new SphereGeometry(0.062, 10, 8), CREAM, 0, 0.1, 0.105);
    this.tail = t.bake(material, false);
    this.tail.position.set(0, 0.42, -0.34);
    this.group.add(this.tail);
  }

  update(t: number): void {
    this.head.rotation.z = Math.sin(t * 0.7) * 0.09 + (Math.sin(t * 0.31) > 0.8 ? 0.16 : 0);
    this.head.rotation.y = Math.sin(t * 0.43) * 0.2;
    this.tail.rotation.z = Math.sin(t * 7) * 0.28 * Math.max(0, Math.sin(t * 0.9) + 0.35);
  }
  dispose(): void {
    this.head.geometry.dispose();
    this.tail.geometry.dispose();
    this.group.removeFromParent();
  }
}
