/** Small sounds, made on the spot. A pencil, a stamp, a bell. */
import { getSave } from '../state/save.ts';

let ctx: AudioContext | null = null;
function tone(from: number, to: number, ms: number, type: OscillatorType, loud: number, at = 0): void {
  ctx ??= new AudioContext();
  void ctx.resume();
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
  g.gain.setValueAtTime(loud, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + ms / 1000);
}
export function play(what: 'tap' | 'good' | 'bad' | 'done' | 'stamp' | 'click' | 'bark'): void {
  if (!getSave().sound) return;
  try {
    if (what === 'tap') tone(900, 600, 24, 'triangle', 0.04);
    if (what === 'good') (tone(660, 660, 90, 'triangle', 0.08), tone(990, 990, 160, 'triangle', 0.08, 0.08));
    if (what === 'bad') (tone(210, 130, 170, 'triangle', 0.1), navigator.vibrate?.(30));
    if (what === 'done') [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 220, 'triangle', 0.08, i * 0.1));
    if (what === 'stamp') (tone(140, 50, 130, 'square', 0.1), navigator.vibrate?.(45));
    if (what === 'click') tone(2400, 1200, 40, 'square', 0.05);
    if (what === 'bark') (tone(420, 180, 90, 'sawtooth', 0.07), tone(460, 190, 110, 'sawtooth', 0.07, 0.16));
  } catch {
    /* No sound is no reason to stop. */
  }
}
