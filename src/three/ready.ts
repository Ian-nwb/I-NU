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

/** Waits until the chip has done everything that it was told so far. False when somebody has left in the meantime. */
export function settled(gl: WebGLRenderer, signal?: AbortSignal, most = 15000): Promise<boolean> {
  const c = gl.getContext() as WebGL2RenderingContext;
  const mark = c.fenceSync(c.SYNC_GPU_COMMANDS_COMPLETE, 0);
  c.flush();
  const start = performance.now();
  return new Promise((ok) => {
    const look = () => {
      if (signal?.aborted) return ok(false);
      const done = !mark || c.isContextLost() || c.getSyncParameter(mark, c.SYNC_STATUS) === c.SIGNALED;
      if (!done && performance.now() - start < most) return void setTimeout(look, 16);
      c.deleteSync(mark);
      ok(true);
    };
    // The answer never changes before the page has had its turn.
    setTimeout(look, 0);
  });
}

/** True as soon as everything can be drawn without waiting. */
export async function ready(gl: WebGLRenderer, scene: Scene, camera: Camera, signal?: AbortSignal): Promise<boolean> {
  // Asking for mistakes means waiting for the chip. There are none to be found on a phone.
  gl.debug.checkShaderErrors = import.meta.env.DEV;
  gl.compile(scene, camera);
  if (!(await settled(gl, signal))) return false;
  // Some chips build with several hands, and are not done when they say so.
  const programs = () => (gl.info.programs ?? []) as unknown as { isReady: () => boolean }[];
  for (let i = 0; i < 400 && !signal?.aborted && !programs().every((p) => p.isReady()); i++) await new Promise((ok) => setTimeout(ok, 24));
  return !signal?.aborted;
}
