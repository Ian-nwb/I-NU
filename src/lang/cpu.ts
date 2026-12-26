/**
 * A small processor that you can watch. Four registers with 16 bits, 256 cells of memory, a stack.
 * Its language looks like that of a real x86, without the thousands of instructions that nobody remembers.
 */
export const REGS = ['A', 'B', 'C', 'D'] as const;
export type Reg = (typeof REGS)[number];
type Arg = { k: 'reg'; r: Reg } | { k: 'num'; n: number } | { k: 'mem'; at: number } | { k: 'ptr'; r: Reg; plus: number } | { k: 'to'; name: string };
interface Op {
  op: string;
  args: Arg[];
  /** Where it stands in the text, starting at 0. */
  line: number;
}
export interface Code {
  ops: Op[];
  /** Name of a place, and the number of the instruction that follows it. */
  places: Record<string, number>;
}
export interface Machine {
  reg: Record<Reg, number>;
  /** The number of the next instruction. */
  pc: number;
  /** Where the top of the stack is. It grows downward from the end of the memory. */
  sp: number;
  /** What the last comparison or calculation said. */
  flag: 'less' | 'equal' | 'more' | '';
  mem: Record<number, number>;
  out: number[];
  done: boolean;
  steps: number;
  /** What just happened, in words. */
  said: string;
  /** Registers and cells that were just written: A, 12, … */
  hit: string[];
}
export const TOP = 256;
const LIMIT = 20_000;
const COUNT: Record<string, number> = { mov: 2, add: 2, sub: 2, mul: 2, div: 2, and: 2, or: 2, xor: 2, shl: 2, shr: 2, cmp: 2, inc: 1, dec: 1, not: 1, push: 1, pop: 1, out: 1, call: 1, jmp: 1, je: 1, jne: 1, jg: 1, jl: 1, jge: 1, jle: 1, ret: 0, halt: 0, nop: 0 };
const JUMPS = new Set(['jmp', 'je', 'jne', 'jg', 'jl', 'jge', 'jle', 'call']);

export function assemble(text: string): Code {
  const ops: Op[] = [];
  const places: Record<string, number> = {};
  text.split('\n').forEach((full, line) => {
    let l = full.replace(/;.*/, '').trim();
    const place = /^(\w+):\s*/.exec(l);
    if (place) {
      if (places[place[1]!] !== undefined) throw new Error(`Line ${line + 1}: the place ${place[1]} exists twice`);
      places[place[1]!] = ops.length;
      l = l.slice(place[0].length);
    }
    if (!l) return;
    const [, op, rest] = /^(\w+)\s*(.*)$/.exec(l) ?? [];
    if (!op || COUNT[op] === undefined) throw new Error(`Line ${line + 1}: the processor does not know “${op ?? l}”`);
    const args = rest ? rest.split(',').map((x) => arg(x.trim(), line, JUMPS.has(op))) : [];
    if (args.length !== COUNT[op]) throw new Error(`Line ${line + 1}: ${op} wants ${COUNT[op]} ${COUNT[op] === 1 ? 'thing' : 'things'}, there ${args.length === 1 ? 'is' : 'are'} ${args.length}`);
    if (args[0]?.k === 'num' && !['push', 'out', 'cmp'].includes(op)) throw new Error(`Line ${line + 1}: a number cannot be a target`);
    if (args.length === 2 && args.every((a) => a.k === 'mem' || a.k === 'ptr')) throw new Error(`Line ${line + 1}: not from memory to memory, one of them has to be a register`);
    ops.push({ op, args, line });
  });
  for (const o of ops) for (const a of o.args) if (a.k === 'to' && places[a.name] === undefined) throw new Error(`Line ${o.line + 1}: there is no place called ${a.name}`);
  return { ops, places };
}
function arg(t: string, line: number, jump: boolean): Arg {
  if (jump) return { k: 'to', name: t };
  if ((REGS as readonly string[]).includes(t)) return { k: 'reg', r: t as Reg };
  if (/^-?\d+$/.test(t)) return { k: 'num', n: Number(t) };
  if (/^0x[\da-f]+$/i.test(t)) return { k: 'num', n: Number(t) };
  const m = /^\[\s*(?:([ABCD])\s*(?:([+-])\s*(\d+))?|(\d+))\s*\]$/.exec(t);
  if (!m) throw new Error(`Line ${line + 1}: “${t}” is no register, no number and no cell`);
  return m[4] ? { k: 'mem', at: Number(m[4]) } : { k: 'ptr', r: m[1] as Reg, plus: m[3] ? Number(`${m[2]}${m[3]}`) : 0 };
}

export const boot = (mem: Record<number, number> = {}): Machine => ({ reg: { A: 0, B: 0, C: 0, D: 0 }, pc: 0, sp: TOP, flag: '', mem: { ...mem }, out: [], done: false, steps: 0, said: '', hit: [] });
/** 16 bits: what does not fit begins again at the other end. */
export const wrap = (n: number, bits = 16): number => {
  const all = 2 ** bits;
  return ((((n + all / 2) % all) + all) % all) - all / 2;
};

/** One instruction. The machine from before stays as it was, so one can also go back. */
export function step(old: Machine, code: Code): Machine {
  if (old.done) return old;
  const m: Machine = { ...old, reg: { ...old.reg }, mem: { ...old.mem }, out: [...old.out], hit: [], steps: old.steps + 1 };
  const o = code.ops[m.pc];
  if (!o) return { ...m, done: true, said: 'There is no instruction anymore. Forgot halt?' };
  const cell = (a: Arg) => (a.k === 'mem' ? a.at : a.k === 'ptr' ? m.reg[a.r] + a.plus : -1);
  const get = (a: Arg): number => (a.k === 'reg' ? m.reg[a.r] : a.k === 'num' ? a.n : (m.mem[cell(a)] ?? 0));
  const name = (a: Arg): string => (a.k === 'reg' ? a.r : a.k === 'num' ? String(a.n) : `cell ${cell(a)}`);
  const put = (a: Arg, n: number): string => {
    const w = wrap(n);
    const where = a.k === 'reg' ? a.r : String(cell(a));
    if (a.k === 'reg') m.reg[a.r] = w;
    else {
      if (cell(a) < 0 || cell(a) >= TOP) throw new Error(`There is no cell ${cell(a)}`);
      m.mem[cell(a)] = w;
    }
    m.hit.push(where);
    return w === n ? '' : ` That does not fit into 16 bits, so it becomes ${w}.`;
  };
  const sign = (n: number) => (n < 0 ? 'less' : n > 0 ? 'more' : 'equal');
  const push = (n: number) => {
    m.sp--;
    m.mem[m.sp] = n;
    m.hit.push(String(m.sp));
  };
  m.pc++;
  const [x, y] = o.args as [Arg, Arg];
  const calc = (word: string, n: number, more = '') => {
    const before = get(x);
    const extra = put(x, n);
    m.flag = sign(wrap(n));
    m.said = `${name(x)} = ${before} ${word} ${get0} = ${n}${more}.${extra}`;
  };
  const get0 = y ? get(y) : 0;
  switch (o.op) {
    case 'mov': {
      const n = get0;
      const extra = put(x, n);
      m.said = y.k === 'num' ? `${name(x)[0]!.toUpperCase()}${name(x).slice(1)} gets the number ${n}.${extra}` : `${name(x)[0]!.toUpperCase()}${name(x).slice(1)} gets what is in ${name(y)}: ${n}.`;
      break;
    }
    case 'add':
      calc('+', get(x) + get0);
      break;
    case 'sub':
      calc('−', get(x) - get0);
      break;
    case 'mul':
      calc('×', get(x) * get0);
      break;
    case 'div': {
      if (!get0) throw new Error('Division by zero');
      const rest = get(x) % get0;
      calc('/', Math.trunc(get(x) / get0), `, and the rest ${rest} goes into D`);
      m.reg.D = rest;
      m.hit.push('D');
      break;
    }
    case 'and':
      calc('and', get(x) & get0);
      break;
    case 'or':
      calc('or', get(x) | get0);
      break;
    case 'xor':
      calc('xor', get(x) ^ get0);
      break;
    case 'shl':
      m.said = `Push the bits of ${name(x)} to the left ${get0 === 1 ? 'once' : `${get0} times`}: ${get(x)} becomes ${get(x) << get0}.${put(x, get(x) << get0)}`;
      break;
    case 'shr':
      m.said = `Push the bits of ${name(x)} to the right ${get0 === 1 ? 'once' : `${get0} times`}: ${get(x)} becomes ${get(x) >> get0}.${put(x, get(x) >> get0)}`;
      break;
    case 'inc':
    case 'dec': {
      const n = get(x) + (o.op === 'inc' ? 1 : -1);
      m.said = `One ${o.op === 'inc' ? 'more' : 'less'}: ${name(x)} is now ${n}.${put(x, n)}`;
      m.flag = sign(wrap(n));
      break;
    }
    case 'not':
      m.said = `Turn around every bit of ${name(x)}: ${get(x)} becomes ${~get(x)}.${put(x, ~get(x))}`;
      break;
    case 'cmp': {
      const [a, b] = [get(x), get0];
      m.flag = sign(a - b);
      m.said = `Compare ${a} with ${b}: ${m.flag === 'equal' ? 'equal' : `${a} is ${m.flag === 'less' ? 'less' : 'more'}`}. Nothing else happens.`;
      break;
    }
    case 'push':
      m.said = `Put ${get(x)} on top of the stack.`;
      push(get(x));
      break;
    case 'pop': {
      if (m.sp >= TOP) throw new Error('The stack is empty');
      const n = m.mem[m.sp] ?? 0;
      delete m.mem[m.sp];
      m.sp++;
      put(x, n);
      m.said = `Take ${n} from the top of the stack, into ${name(x)}.`;
      break;
    }
    case 'call': {
      const to = (x as { name: string }).name;
      push(m.pc);
      m.said = `Remember on the stack where to go on, and jump to ${to}.`;
      m.pc = code.places[to]!;
      break;
    }
    case 'ret': {
      if (m.sp >= TOP) throw new Error('The stack is empty, nobody knows where to go back to');
      m.pc = m.mem[m.sp] ?? 0;
      delete m.mem[m.sp];
      m.sp++;
      m.said = 'Take the place from the stack, and go on there.';
      break;
    }
    case 'out':
      m.out.push(get(x));
      m.said = `Print ${get(x)}.`;
      break;
    case 'halt':
      m.done = true;
      m.said = `Finished, after ${m.steps} steps.`;
      break;
    case 'nop':
      m.said = 'Do nothing, for one beat.';
      break;
    default: {
      const to = (x as { name: string }).name;
      const yes = { jmp: true, je: m.flag === 'equal', jne: m.flag !== 'equal', jg: m.flag === 'more', jl: m.flag === 'less', jge: m.flag !== 'less', jle: m.flag !== 'more' }[o.op];
      const word = { je: 'equal', jne: 'not equal', jg: 'more', jl: 'less', jge: 'more or equal', jle: 'less or equal' }[o.op];
      m.said = o.op === 'jmp' ? `Jump to ${to}.` : yes ? `It was ${word}, so jump to ${to}.` : `It was not ${word}, so go on with the next line.`;
      if (yes) m.pc = code.places[to]!;
    }
  }
  return m;
}
/** Runs until halt. For the tests, and for the answers. */
export function runAsm(text: string, mem: Record<number, number> = {}): Machine {
  const code = assemble(text);
  let m = boot(mem);
  while (!m.done && m.steps < LIMIT) m = step(m, code);
  if (!m.done) throw new Error('It never stops');
  return m;
}
