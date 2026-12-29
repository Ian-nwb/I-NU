/** What things are called in each language. Notes say {print} or {int}, and the student reads the word of their own language. */
import type { Real } from '../state/save.ts';

export interface Words {
  name: string;
  /** The file, and how to start it. */
  file: string;
  run: string;
  print: string;
  int: string;
  dbl: string;
  str: string;
  bool: string;
  char: string;
  /** One character in code: 'A' or "A". */
  letter: string;
  /** function or method, one and many */
  fn: string;
  fns: string;
  arr: string;
  /** class or struct, one and many */
  cls: string;
  clss: string;
  /** interface or trait, one and many */
  face: string;
  faces: string;
  /** The object itself, inside of its methods. */
  self: string;
  null: string;
  true: string;
  false: string;
  and: string;
  or: string;
  not: string;
  note: string;
  /** One line about it, for choosing. */
  say: string;
  hello: string;
}
export const LANG: Record<Real, Words> = {
  java: { name: 'Java', file: 'Main.java', run: 'java Main.java', print: 'System.out.println', int: 'int', dbl: 'double', str: 'String', bool: 'boolean', char: 'char', letter: "'A'", fn: 'method', fns: 'methods', arr: 'array', cls: 'class', clss: 'classes', face: 'interface', faces: 'interfaces', self: 'this', null: 'null', true: 'true', false: 'false', and: '&&', or: '||', not: '!', note: '//', say: 'What the curriculum uses. Strict, wordy, and in every bank.', hello: 'System.out.println("Hi");' },
  py: { name: 'Python', file: 'main.py', run: 'python main.py', print: 'print', int: 'int', dbl: 'float', str: 'str', bool: 'bool', char: 'str', letter: '"A"', fn: 'function', fns: 'functions', arr: 'list', cls: 'class', clss: 'classes', face: 'interface', faces: 'interfaces', self: 'self', null: 'None', true: 'True', false: 'False', and: 'and', or: 'or', not: 'not', note: '#', say: 'The shortest way to a program that runs. Data and AI live here.', hello: 'print("Hi")' },
  ts: { name: 'TypeScript', file: 'main.ts', run: 'node main.ts', print: 'console.log', int: 'number', dbl: 'number', str: 'string', bool: 'boolean', char: 'string', letter: '"A"', fn: 'function', fns: 'functions', arr: 'array', cls: 'class', clss: 'classes', face: 'interface', faces: 'interfaces', self: 'this', null: 'null', true: 'true', false: 'false', and: '&&', or: '||', not: '!', note: '//', say: 'JavaScript with a seat belt. You will need it for the web anyway.', hello: 'console.log("Hi");' },
  cs: { name: 'C#', file: 'Program.cs', run: 'dotnet run Program.cs', print: 'Console.WriteLine', int: 'int', dbl: 'double', str: 'string', bool: 'bool', char: 'char', letter: "'A'", fn: 'method', fns: 'methods', arr: 'array', cls: 'class', clss: 'classes', face: 'interface', faces: 'interfaces', self: 'this', null: 'null', true: 'true', false: 'false', and: '&&', or: '||', not: '!', note: '//', say: 'Close to Java, from Microsoft. Office systems and games.', hello: 'Console.WriteLine("Hi");' },
  go: { name: 'Go', file: 'main.go', run: 'go run main.go', print: 'fmt.Println', int: 'int', dbl: 'float64', str: 'string', bool: 'bool', char: 'byte', letter: "'A'", fn: 'function', fns: 'functions', arr: 'slice', cls: 'struct', clss: 'structs', face: 'interface', faces: 'interfaces', self: 's', null: 'nil', true: 'true', false: 'false', and: '&&', or: '||', not: '!', note: '//', say: 'A small language for servers. Few words, strict about leftovers.', hello: 'fmt.Println("Hi")' },
  php: { name: 'PHP', file: 'main.php', run: 'php main.php', print: 'echo', int: 'int', dbl: 'float', str: 'string', bool: 'bool', char: 'string', letter: '"A"', fn: 'function', fns: 'functions', arr: 'array', cls: 'class', clss: 'classes', face: 'interface', faces: 'interfaces', self: '$this', null: 'null', true: 'true', false: 'false', and: '&&', or: '||', not: '!', note: '//', say: 'Half of the web still runs on it. Freelancers eat from it.', hello: 'echo "Hi\\n";' },
  rust: { name: 'Rust', file: 'main.rs', run: 'cargo run', print: 'println!', int: 'i64', dbl: 'f64', str: 'String', bool: 'bool', char: 'char', letter: "'A'", fn: 'function', fns: 'functions', arr: 'array', cls: 'struct', clss: 'structs', face: 'trait', faces: 'traits', self: 'self', null: 'None', true: 'true', false: 'false', and: '&&', or: '||', not: '!', note: '//', say: 'Hard mode. The compiler argues with you, and it is right.', hello: 'println!("Hi");' },
};
export const ORDER: Real[] = ['java', 'py', 'ts', 'cs', 'go', 'php', 'rust'];

/** Variables that stand in the running text. PHP wants a dollar sign in front of them. A `~` at the beginning of a piece of code says: these are no variables. */
export const VARS = new Set('a b c i n r t w x y age best coins count fare Fare flood hasId passed price rain result row sc seats score score1 score40 student studentCount sum tumbler word'.split(' '));
const dollars = (text: string): string => text.replace(/`([^`$\u2060~][^`$\u2060]*)`/g, (_, code: string) => `\`${code.replace(/(?<![\w"'\\%.])[A-Za-z]\w*(?![\w(.])/g, (name) => (VARS.has(name) ? `$${name}` : name))}\``);

/** Puts the words of a language into a text. Unknown words in curly brackets stay as they are. */
export function say(text: string, lang: Real): string {
  const words = LANG[lang] as unknown as Record<string, string>;
  const t = text
    // An array, but a list and a slice.
    .replace(/\b([Aa])n (\*\*)?\{(arr|face)\}/g, (_, a: string, stars = '', k: string) => `${a}${/^[aeiou]/.test(words[k]!) ? 'n' : ''} ${stars}${words[k]}`)
    .replace(/\{(\w+)\}/g, (all, k: string, at: number, whole: string) => {
      const word = k === 'lang' ? words.name : words[k];
      if (word === undefined) return all;
      // “{fns}” becomes “Methods” at the beginning of a sentence.
      return /^(fns?|arr|clss?|faces?)$/.test(k) && (at === 0 || /[.?!] $/.test(whole.slice(0, at))) ? word[0]!.toUpperCase() + word.slice(1) : word;
    });
  // `~name` means: leave this alone. But `~/.ssh` is a path, and `~` is the home.
  // The number and its percent sign stay on one line.
  return (lang === 'php' ? dollars(t) : t).replace(/`~(?![/`])/g, '`').replaceAll('\u2060', '').replace(/(\d) %(?=[.,;:!?)”]|$| [a-z])/g, '$1\u00a0%');
}
/** For titles: always a capital in front. */
export const head = (text: string, lang: Real): string => say(text, lang).replace(/^./u, (c) => c.toUpperCase());
