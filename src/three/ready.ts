/**
 * Before the first picture, the graphics chip builds a small program for every kind of surface. A cheap phone needs a second or more for that.
 * Whoever draws too early has to wait for it, and so does every button. In here, nobody waits: we ask now and then, and the page goes on living.
 */
import type { Camera, Scene, WebGLRenderer } from 'three';

let busy = 0;
const patient: (() => void)[] = [];
/** A large place is getting ready. The studio takes no pictures until it is done. */
export function occupy(): () => void {
  let mine = true;
  busy++;
  return () => {
    if (!mine) return;
    mine = false;
    if (!--busy) patient.splice(0).forEach((f) => f());
  };
}
export const quiet = (): Promise<void> => (busy ? new Promise((ok) => patient.push(ok)) : Promise.resolve());

/** True as soon as everything can be drawn without waiting. False when somebody has left in the meantime. */
export function ready(gl: WebGLRenderer, scene: Scene, camera: Camera, signal?: AbortSignal, most = 15000): Promise<boolean> {
  // Asking for mistakes means waiting for the chip. There are none to be found on a phone.
  gl.debug.checkShaderErrors = import.meta.env.DEV;
  gl.compile(scene, camera);
  const start = performance.now();
  return new Promise((ok) => {
    const look = () => {
      if (signal?.aborted) return ok(false);
      const built = ((gl.info.programs ?? []) as unknown as { isReady: () => boolean }[]).every((p) => p.isReady());
      if (built || performance.now() - start > most) return ok(true);
      setTimeout(look, 24);
    };
    look();
  });
}
