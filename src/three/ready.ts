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

interface Program {
  isReady: () => boolean;
  getUniforms: () => unknown;
  getAttributes: () => unknown;
}
/** True as soon as everything can be drawn without waiting. */
export async function ready(gl: WebGLRenderer, scene: Scene, camera: Camera, signal?: AbortSignal): Promise<boolean> {
  if (signal?.aborted) return false;
  // Asking for mistakes means waiting for the chip. There are none to be found on a phone.
  gl.debug.checkShaderErrors = import.meta.env.DEV;
  gl.compile(scene, camera);
  if (!(await settled(gl, signal))) return false;
  const programs = (gl.info.programs ?? []) as unknown as Program[];
  // Some chips build with several hands, and are not done when they say so.
  for (let i = 0; i < 400 && !signal?.aborted && !programs.every((p) => p.isReady()); i++) await new Promise((ok) => setTimeout(ok, 24));
  if (signal?.aborted) return false;
  // What is what in a program? Now this is a short question. In the middle of the first picture, it would be a long one.
  for (const p of programs) (p.getUniforms(), p.getAttributes());
  return true;
}

/** The first night of a large place: it gets ready, it begins, and when the first picture is on the screen, it makes room for the studio. */
export async function premiere(gl: WebGLRenderer, scene: Scene, camera: Camera, signal: AbortSignal, begin: () => void, free: () => void): Promise<void> {
  try {
    if (!(await ready(gl, scene, camera, signal))) return;
    begin();
    await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0)));
    if (!signal.aborted) await settled(gl, signal);
  } finally {
    free();
  }
}
