import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from 'remotion';
import { CapWipe, PRE } from './kit';
import { ClassesScene, EnrollScene, Hook, LanguagesScene, NumbersScene, OutroScene, TambayScene, Title } from './scenes';

export const LENGTH = 1260; // 42.0 seconds @ 30fps

type Scene = { name: string; from: number; wipe?: [number, number]; draw: () => React.ReactNode };

export const SCENES: Scene[] = [
  { name: 'hook', from: 0, draw: () => <Hook /> },
  { name: 'title', from: 150, wipe: [960, 540], draw: () => <Title /> },
  { name: 'enroll', from: 290, wipe: [520, 540], draw: () => <EnrollScene /> },
  { name: 'classes', from: 470, wipe: [1420, 540], draw: () => <ClassesScene /> },
  { name: 'languages', from: 640, wipe: [960, 540], draw: () => <LanguagesScene /> },
  { name: 'tambay', from: 790, wipe: [960, 540], draw: () => <TambayScene /> },
  { name: 'numbers', from: 980, draw: () => <NumbersScene /> },
  { name: 'outro', from: 1110, wipe: [960, 540], draw: () => <OutroScene /> },
];

const at = (name: string) => SCENES.find((s) => s.name === name)!.from;

// App's own real sound effects + wipe whooshes layered on top of the composed graduation remix!
const FX: [string, number, number][] = [
  ['pop.ogg', at('title') + 2, 0.7],
  ['stamp.ogg', at('enroll') + 74, 0.95],
  ['cash.ogg', at('enroll') + 82, 0.75],
  ['page.ogg', at('classes') + 8, 0.8],
  ...[0, 1, 2, 3, 4, 5, 6].map((i): [string, number, number] => ['tap.ogg', at('languages') + Math.round(i * 20), 0.55]),
  ['bark.ogg', at('tambay') + 45, 0.75],
  ['pop.ogg', at('numbers') + 0, 0.65],
  ['pop.ogg', at('numbers') + 18, 0.65],
  ['pop.ogg', at('numbers') + 36, 0.65],
  ['good.ogg', at('numbers') + 54, 0.85],
  ['cheer.ogg', at('outro') + 10, 0.85],
  ...SCENES.filter((s) => s.wipe).map((s): [string, number, number] => ['whoosh.wav', s.from - 8, 0.55]),
];

export function Sound() {
  return (
    <>
      <Sequence from={0} durationInFrames={LENGTH}>
        <Audio
          src={staticFile('sound/graduation-remix.wav')}
          volume={(f) => 0.92 * interpolate(f, [0, 6, LENGTH - 18, LENGTH], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
        />
      </Sequence>
      {FX.map(([name, from, loud], i) => (
        <Sequence key={i} from={Math.max(0, from)} durationInFrames={90}>
          <Audio src={staticFile(`sound/${name}`)} volume={loud} />
        </Sequence>
      ))}
    </>
  );
}

export function Trailer({ silent }: { silent?: boolean }) {
  return (
    <AbsoluteFill style={{ background: '#0d1328' }}>
      {SCENES.map((s, i) => {
        const next = SCENES[i + 1];
        const end = next ? next.from + (next.wipe ? PRE : 0) : LENGTH;
        return s.wipe ? (
          <Sequence key={s.name} name={s.name} from={s.from - PRE} durationInFrames={end - s.from + PRE}>
            <CapWipe at={s.wipe}>{s.draw()}</CapWipe>
          </Sequence>
        ) : (
          <Sequence key={s.name} name={s.name} from={s.from} durationInFrames={end - s.from}>
            <Sequence from={-PRE}>{s.draw()}</Sequence>
          </Sequence>
        );
      })}
      {silent ? null : <Sound />}
    </AbsoluteFill>
  );
}
