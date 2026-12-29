/** The real sensor of the student's own phone: how strongly, and in which direction, it is being pushed. */
import { useEffect, useRef, useState } from 'react';
import { play } from './sound.ts';

type Three = [x: number, y: number, z: number];
interface Asks {
  requestPermission?: () => Promise<string>;
}
export function Feel() {
  const [on, setOn] = useState(false);
  /** null: nobody has said anything yet. */
  const [real, setReal] = useState<boolean | null>(null);
  const [a, setA] = useState<Three>([0, 0, 9.8]);
  const [shakes, setShakes] = useState(0);
  const deaf = useRef(0);
  useEffect(() => {
    if (!on) return;
    let last = 0;
    const f = (e: DeviceMotionEvent) => {
      const g = e.accelerationIncludingGravity;
      if (g?.x == null || g.y == null || g.z == null) return;
      setReal(true);
      const now = performance.now();
      const size = Math.hypot(g.x, g.y, g.z);
      if (Math.abs(size - 9.8) > 12 && now > deaf.current) {
        deaf.current = now + 800;
        setShakes((n) => n + 1);
        play('pop');
      }
      // Sixty pictures per second are more than anybody can read.
      if (now - last < 60) return;
      last = now;
      setA([g.x, g.y, g.z]);
    };
    addEventListener('devicemotion', f);
    const late = setTimeout(() => setReal((r) => r ?? false), 1500);
    return () => (removeEventListener('devicemotion', f), clearTimeout(late));
  }, [on]);
  const start = async () => {
    play('tap');
    const ask = (globalThis as { DeviceMotionEvent?: Asks }).DeviceMotionEvent;
    if (!ask) setReal(false);
    else if (ask.requestPermission && (await ask.requestPermission().catch(() => 'denied')) !== 'granted') setReal(false);
    setOn(true);
  };
  const size = Math.hypot(...a);
  const [x, y] = [Math.max(-1, Math.min(1, a[0] / 9.8)), Math.max(-1, Math.min(1, a[1] / 9.8))];
  return (
    <figure className="try feel">
      <figcaption>
        <b>Try it</b>
        <span>This is no picture. It is the sensor in the phone that you are holding. Put it on the table, tilt it, shake it.</span>
      </figcaption>
      {!on ? (
        <button type="button" className="start" onClick={() => void start()}>
          Switch on the sensor
        </button>
      ) : (
        <>
          <div className="level" role="img" aria-label="A level with a bubble">
            <i style={{ transform: `translate(${x * 52}px, ${-y * 52}px)` }} />
          </div>
          {(['x', 'y', 'z'] as const).map((k, i) => (
            <label key={k}>
              <b>{k}</b>
              {real === false ? (
                <input type="range" min={-20} max={20} step={0.1} value={a[i]} onChange={(e) => setA((old) => old.map((v, j) => (j === i ? Number(e.target.value) : v)) as Three)} aria-label={`Acceleration along ${k}`} />
              ) : (
                <span className="gauge">
                  <i style={{ left: `${50 + Math.min(0, a[i]! / 20) * 50}%`, width: `${Math.min(50, Math.abs(a[i]! / 20) * 50)}%` }} />
                </span>
              )}
              <output>{a[i]!.toFixed(1)}</output>
            </label>
          ))}
          <p>
            Together: <b>{size.toFixed(1)} m/s²</b>
            {real !== false && <> · Shaken: <b>{shakes}</b></>}
          </p>
          {real === false && <p className="none">This device does not have such a sensor, or it does not want to tell. So move the sliders.</p>}
        </>
      )}
    </figure>
  );
}
