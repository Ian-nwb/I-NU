/**
 * Talking to people. Everything that can be said is written down in talks/, in a little language of its own:
 *
 *   @manang Manang | Cooks since four in the morning. | 215       who it is, what one sees at once, and how high the voice is
 *   # hello !met                                                  a part, and when it can come up
 *   4 Kain tayo!                                                  what is said, and the face that goes with it
 *   . She points at the stool.                                    what happens
 *   ~ hop                                                         something that is done with the last line: a trick, id to show the ID, or fx and a sound
 *   + met                                                         something that is remembered
 *   > [lent] About the 20 pesos … -> debt                         an answer, when it is offered, and where it leads
 *   = menu                                                        where it goes on when there is nothing to answer
 *
 * The part with the most conditions wins, the time of day does not count. If two are equal, the one that was not heard for longer.
 * A part called news:something is told once, before anything else.
 */
import type { FaceId } from '../three/person.ts';

export interface Line {
  /** Null: nobody says this, it just happens. */
  face: FaceId | null;
  text: string;
  tricks: string[];
}
export interface Reply {
  say: string;
  to: string;
  need: string[];
}
export interface Part {
  key: string;
  need: string[];
  lines: Line[];
  replies: Reply[];
  gives: string[];
  next: string | null;
}
export interface Talk {
  id: string;
  name: string;
  about: string;
  pitch: number;
  parts: Part[];
}

/** What people know about the student. */
export interface Facts {
  name: string;
  lang: string;
  langName: string;
  year: number;
  /** Classes that were attended, and how many are left. */
  classes: number;
  left: number;
  subject: string;
  prof: string;
  night: boolean;
  hour: number;
  day: string;
  /** Everything handed in and passed. */
  done: boolean;
  /** The diploma hangs on the wall. */
  grad: boolean;
  /** What was said before, as manang.met. */
  told: Record<string, number>;
}

const words = (s: string): string[] => s.split(/\s+/).filter(Boolean);
export function parse(text: string): Talk[] {
  const all: Talk[] = [];
  let part: Part | undefined;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('//')) continue;
    const kind = line[0]!;
    const rest = line.slice(1).trim();
    if (kind === '@') {
      const [who, about = '', pitch = '180'] = rest.split('|').map((x) => x.trim());
      const [id, ...name] = words(who!);
      all.push({ id: id!, name: name.join(' '), about, pitch: Number(pitch), parts: [] });
      part = undefined;
    } else if (kind === '#') {
      const [key, ...need] = words(rest);
      part = { key: key!, need, lines: [], replies: [], gives: [], next: null };
      all.at(-1)!.parts.push(part);
    } else if (!part) throw new Error(`Nobody says this: ${line}`);
    else if (/^[0-7] /.test(line)) part.lines.push({ face: Number(kind) as FaceId, text: rest, tricks: [] });
    else if (kind === '.') part.lines.push({ face: null, text: rest, tricks: [] });
    else if (kind === '~') part.lines.at(-1)!.tricks.push(rest);
    else if (kind === '+') part.gives.push(...words(rest));
    else if (kind === '=') part.next = rest;
    else if (kind === '>') {
      const m = /^(?:\[([^\]]+)\]\s*)?(.+?)\s*->\s*(\S+)$/.exec(rest);
      if (!m) throw new Error(`No way out of here: ${line}`);
      part.replies.push({ say: m[2]!, to: m[3]!, need: words(m[1] ?? '') });
    } else throw new Error(`What is this: ${line}`);
  }
  return all;
}

/** What only says when, and not who. It makes a part possible, but not more important. */
const WHEN = /^!?(night|early|noon|late|weekend)$/;
const weight = (p: { need: string[] }): number => p.need.filter((n) => !WHEN.test(n)).length;

/** Is this true right now? Things that are remembered belong to whoever is talking, or to somebody else, as in dodong.lent. */
export function holds(need: string, f: Facts, id: string): boolean {
  if (need.startsWith('!')) return !holds(need.slice(1), f, id);
  const n = /^([yn])(\d+)$/.exec(need);
  if (n) return (n[1] === 'y' ? f.year : f.classes) >= Number(n[2]);
  if (need === 'night') return f.night;
  // Whoever likes the dark colors has night all day. Then it is never early, and never noon.
  if (need === 'early') return !f.night && f.hour >= 4 && f.hour < 10;
  if (need === 'noon') return !f.night && f.hour >= 11 && f.hour < 14;
  if (need === 'late') return f.night && (f.hour >= 21 || f.hour < 4);
  if (need === 'weekend') return f.day === 'Saturday' || f.day === 'Sunday';
  if (need === 'done') return f.done;
  if (need === 'grad') return f.grad;
  if (need.startsWith('lang:')) return need.slice(5).split(',').includes(f.lang);
  return !!f.told[need.includes('.') ? need : `${id}.${need}`];
}
export function fill(text: string, f: Facts): string {
  const greet = f.night || f.hour < 4 ? 'Good evening' : f.hour < 12 ? 'Good morning' : f.hour < 18 ? 'Good afternoon' : 'Good evening';
  const all: Record<string, string> = { name: f.name, lang: f.langName, subject: f.subject, prof: f.prof, n: String(f.classes), left: String(f.left), greet, day: f.day, year: ['first', 'second', 'third', 'fourth'][f.year - 1] ?? 'first' };
  return text.replace(/\{(\w+)\}/g, (x, k: string) => all[k] ?? x);
}

const strange = (t: Talk, f: Facts): boolean => !f.told[`${t.id}.met`] && t.parts.some((p) => p.key === 'hello' && p.need.includes('!met'));
const fresh = (p: Part, f: Facts, id: string): boolean => p.key.startsWith('news:') && !holds(p.key.slice(5), f, id) && p.need.every((n) => holds(n, f, id));

/** How often every part was heard since the app was opened. Nobody likes to hear the same joke twice in a row. */
const heard = new Map<Part, number>();
let clock = 0;

export class Chat {
  part: Part | null = null;
  private at = 0;
  /** Something that the page has to do, like a quiz, and where the talk goes on after it. */
  special: { what: string; then: string } | null = null;
  constructor(
    readonly talk: Talk,
    private readonly facts: () => Facts,
    private readonly remember: (keys: string[]) => void,
    private readonly forget: (key: string) => void = () => undefined,
  ) {
    const news = strange(talk, facts()) ? undefined : talk.parts.find((p) => fresh(p, facts(), talk.id));
    this.enter(this.find(news?.key ?? 'hello'));
  }
  /** Back from a quiz or a game. How it went only counts for the next answer. */
  answer(flag: string | null, then: string): void {
    const key = `${this.talk.id}.${flag}`;
    if (flag) this.remember([key]);
    this.go(then);
    if (flag) this.forget(key);
  }
  private fits(p: { need: string[] }): boolean {
    return p.need.every((n) => holds(n, this.facts(), this.talk.id));
  }
  private find(key: string): Part | null {
    const all = this.talk.parts.filter((p) => p.key === key && this.fits(p));
    const best = Math.max(...all.map(weight));
    return all.filter((p) => weight(p) === best).sort((a, b) => (heard.get(a) ?? 0) - (heard.get(b) ?? 0))[0] ?? null;
  }
  private enter(p: Part | null): void {
    this.part = p;
    this.at = 0;
    this.special = null;
    if (!p) return;
    heard.set(p, ++clock);
    this.been.set(p.key, (this.been.get(p.key) ?? 0) + 1);
    const keys = [...p.gives, ...(p.key.startsWith('news:') ? [p.key.slice(5)] : [])].map((k) => (k.includes('.') ? k : `${this.talk.id}.${k}`));
    if (keys.length) this.remember(keys);
    if (!p.lines.length) this.go(p.next ?? 'bye');
  }
  /** What is being said right now. */
  get line(): Line | null {
    return this.part?.lines[this.at] ?? null;
  }
  get last(): boolean {
    return this.at >= (this.part?.lines.length ?? 0) - 1;
  }
  /** What one can answer. Empty as long as somebody is still talking. */
  get replies(): Reply[] {
    if (!this.last || !this.part) return [];
    const all = this.part.replies.filter((r) => this.fits(r));
    // What was asked already does not have to be asked again, unless there is still another answer to it.
    return this.part.key === 'menu' ? all.filter((r) => r.to === 'bye' || this.left(r.to)) : all;
  }
  /** How often one came to every part in this talk. */
  private readonly been = new Map<string, number>();
  private left(key: string): boolean {
    const all = this.talk.parts.filter((p) => p.key === key && this.fits(p));
    // A quiz, a dance or a penalty is never over.
    return all.some((p) => p.replies.some((r) => r.to.startsWith('@'))) || (this.been.get(key) ?? 0) < all.length;
  }
  get over(): boolean {
    return !this.part;
  }
  /** Goes on, if there is nothing to answer. */
  more(): void {
    if (!this.part) return;
    if (!this.last) this.at++;
    else if (!this.replies.length) this.go(this.part.next ?? 'end');
  }
  go(to: string): void {
    if (to === 'end') return this.enter(null);
    if (to.startsWith('@')) {
      const [what, then = 'menu'] = to.slice(1).split('>');
      this.special = { what: what!, then };
      return;
    }
    const p = this.find(to);
    if (!p && to !== 'bye') throw new Error(`${this.talk.id} has nothing to say about ${to}`);
    this.enter(p);
  }
}
/** Somebody has something to say that was not said yet. Whoever does not know you yet says hello first. */
export const hasNews = (t: Talk, f: Facts): boolean => !strange(t, f) && t.parts.some((p) => fresh(p, f, t.id));
