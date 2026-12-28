/** The colors of a terminal: what is wrong, what has been added, what is only a hint. */
export type Bit = [color: '' | 'bad' | 'ok' | 'dim' | 'gold' | 'info' | 'strong', text: string];

const WRONG = /^(fatal|error|E|ERROR|bash|sudo): |^(CONFLICT|Aborting|Automatic merge failed)|: (No such file or directory|Permission denied|command not found|Is a directory|Not a directory|Directory not empty|File exists|Operation not permitted|invalid .*)$|^\S+ is not in the sudoers file/;
export function tint(out: string): Bit[][] {
  let part: Bit[0] = '';
  let diff = false;
  return out.split('\n').map((l): Bit[] => {
    if (l === '') return [];
    const g = /^((?:[*|\\/_ ]*[|\\/*])? ?)(.*)$/.exec(l)!;
    const [front, rest] = /^[*|]/.test(l) && !/^\* \S+$/.test(l) ? [g[1]!, g[2]!] : ['', l];
    const lead: Bit[] = front ? [['dim', front]] : [];
    if (/^diff --(git|cc) /.test(rest)) diff = true;
    else if (/^commit [0-9a-f]{40}/.test(rest)) diff = false;
    if (diff) {
      if (/^(diff|index|---|\+\+\+|new file|deleted file|old mode|new mode|similarity|rename)/.test(rest)) return [...lead, ['strong', rest]];
      if (rest.startsWith('@@')) return [...lead, ['info', rest]];
      if (/^ ?\+/.test(rest)) return [...lead, ['ok', rest]];
      if (/^ ?-/.test(rest)) return [...lead, ['bad', rest]];
      return [...lead, ['', rest]];
    }
    if (/^Changes to be committed/.test(l)) part = 'ok';
    else if (/^(Changes not staged|Untracked files|Unmerged paths)/.test(l)) part = 'bad';
    else if (/^\S/.test(l)) part = '';
    if (part && l.startsWith('\t')) return [[part, l]];
    if (WRONG.test(l)) return [['bad', l]];
    if (/^(hint|warning|Warning|remote):|^ {2}\(use "/.test(l)) return [['dim', l]];
    const c = /^(commit [0-9a-f]{40}|[0-9a-f]{7,8}(?= ))( \([^)]*\))?(.*)$/.exec(rest);
    if (c) return [...lead, ['gold', c[1]!], ...(c[2] ? [['info', c[2]] as Bit] : []), ['', c[3]!]];
    const s = /^( .*\| +\d+ )(\+*)(-*)$/.exec(rest);
    if (s) return [...lead, ['', s[1]!], ['ok', s[2]!], ['bad', s[3]!]];
    if (/^\* \S+$/.test(l)) return [['ok', l]];
    const a = /^( +Active: )(active \(running\)|failed .*?|inactive \(dead\))( since.*)$/.exec(l);
    if (a) return [['', a[1]!], [a[2]!.startsWith('active') ? 'ok' : a[2]!.startsWith('failed') ? 'bad' : 'dim', a[2]!], ['', a[3]!]];
    const d = /^(d[rwxst-]{9} .*? )(\S+)$/.exec(l);
    if (d) return [['', d[1]!], ['info', d[2]!]];
    return [...lead, ['', rest]];
  });
}
