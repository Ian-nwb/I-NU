/** A train as one sees it from outside. */
import type { Kit } from '../kit.ts';

export function wagon(k: Kit, night: boolean): void {
  const glass = night ? '#ffe7a6' : '#2c3c63';
  k.box(5.1, 1.5, 1.5, 0, 0.95, 0, '#f5f6fa', { r: 0.12 }).box(5.12, 0.22, 1.53, 0, 0.5, 0, '#23408f', { r: 0 }).box(5.12, 0.08, 1.54, 0, 0.36, 0, '#f2b71f', { r: 0 }).box(4.7, 0.12, 1.2, 0, 1.74, 0, '#c8cfdf', { r: 0 });
  for (let i = 0; i < 6; i++) k.box(0.56, 0.46, 1.55, -2.05 + i * 0.82, 1.12, 0, glass, { r: 0 });
  for (const x of [-1.24, 1.22]) k.box(0.03, 1.15, 1.56, x, 0.85, 0, '#aeb6c8', { r: 0 });
}
