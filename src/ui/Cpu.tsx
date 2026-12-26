/** A processor to watch: one step at a time, forward and back, with every register and the cells that matter. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { assemble, boot, REGS, step, TOP, type Machine } from '../lang/cpu.ts';
import { plainLines } from '../lang/variants.ts';
import { Icon } from './bits.tsx';
import { Lines, Out } from './Code.tsx';
import { play } from './sound.ts';

const Cell = ({ name, n, hit }: { name: string; n: number; hit: boolean }) => (
  <div className={hit ? 'hit' : ''}>
    <small>{name}</small>
    <b key={`${n}${hit}`}>{n}</b>
  </div>
);

export function Cpu({ code, mem, cells, stack }: { code: string; mem?: Record<number, number>; cells?: [number, number]; stack?: boolean }) {
  const prog = useMemo(() => assemble(code), [code]);
  const lines = useMemo(() => plainLines(code, 'asm'), [code]);
  const [past, setPast] = useState<Machine[]>(() => [boot(mem)]);
  const [running, setRunning] = useState(false);
  const m = past.at(-1)!;
  const now = m.done ? -1 : (prog.ops[m.pc]?.line ?? -1);
  const next = useRef(() => {});
  next.current = () => {
    if (m.done) return setRunning(false);
    play('tap');
    // Long programs would fill the memory of the phone. A few hundred steps back are enough.
    setPast([...past.slice(-400), step(m, prog)]);
  };
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => next.current(), 380);
    return () => clearInterval(t);
  }, [running]);
  const show = cells ? Array.from({ length: cells[1] - cells[0] + 1 }, (_, i) => cells[0] + i) : [];
  const pile = Array.from({ length: TOP - m.sp }, (_, i) => m.sp + i);
  return (
    <figure className="cpu">
      <div className="code" data-lang="asm">
        <Lines lines={lines} cls={(n) => (n === now ? 'now' : '')} />
      </div>
      <div className="cells regs">
        {REGS.map((r) => (
          <Cell key={r} name={r} n={m.reg[r]} hit={m.hit.includes(r)} />
        ))}
      </div>
      {show.length > 0 && (
        <div className="cells">
          {show.map((at) => (
            <Cell key={at} name={String(at)} n={m.mem[at] ?? 0} hit={m.hit.includes(String(at))} />
          ))}
        </div>
      )}
      {stack && (
        <div className="cells pile">
          <span>Stack</span>
          {pile.length ? pile.map((at, i) => <Cell key={at} name={i ? '' : 'top'} n={m.mem[at] ?? 0} hit={m.hit.includes(String(at))} />) : <em>empty</em>}
        </div>
      )}
      <p aria-live="polite">{m.said || 'The marked line comes next. Press Step.'}</p>
      {m.out.length > 0 && <Out t={m.out.join('\n')} />}
      <div className="keys">
        <button type="button" className="main" disabled={m.done || running} onClick={() => next.current()}>
          Step
        </button>
        <button type="button" disabled={m.done} onClick={() => setRunning(!running)}>
          {running ? 'Stop' : 'Run'}
        </button>
        <button type="button" disabled={past.length < 2 || running} onClick={() => (play('tap'), setPast(past.slice(0, -1)))}>
          Back
        </button>
        <button type="button" aria-label="Start over" disabled={past.length < 2} onClick={() => (play('tap'), setRunning(false), setPast([boot(mem)]))}>
          <Icon n="turn" s={18} />
        </button>
      </div>
    </figure>
  );
}
