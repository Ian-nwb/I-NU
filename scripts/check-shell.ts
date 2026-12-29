/**
 * Compares our small Linux with the real one: npm run check:shell [part of a name]
 * Besides the scenes, it takes everything that the subjects say about Linux and Git, and the solutions of the exercises.
 * Every line is typed into a real bash and into ours. Both have to say the same, and Git has to give the same names.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exercises, sessions } from '../src/content/collect.ts';
import { COURSES, load } from '../src/content/courses.ts';
import { linesOf } from '../src/lang/term.ts';
import { Linux } from '../src/lang/unix/index.ts';
import { unfinished } from '../src/lang/unix/parse.ts';
import { SCENES } from './shell-scenes.ts';

const only = process.argv[2];
/** A world with its own files or services cannot be built outside. And a new key is different each time. */
const plain = (x: object, text: string) => !Object.keys(x).some((k) => ['files', 'procs', 'services', 'missing', 'web', 'hosts', 'disk', 'inodes', 'big', 'stick', 'kernel', 'user', 'lab', 'last', 'machines', 'programs', 'updates', 'certs', 'locked', 'win', 'mongo', 'ip'].includes(k)) && !/ssh-keygen|ssh |sudo |nmap|\/proc|strace|\bdate\b|ls -l|ls -i|\b(top|ps|free|df|du|dmesg|pstree|lsblk|mount|nice|renice|kill|pgrep|yes|jobs|sleep|umask|uptime|uname|whoami|id|hostname)\b/.test(text);
await load();
for (const c of COURSES.values()) {
  sessions(c).forEach(({ where, x, lines }, i) => {
    const text = `${x.start ?? ''}\n${lines}`;
    if (plain(x, text)) SCENES[`${where} (${i})`] = text;
  });
  exercises(c).forEach(({ where, x }, i) => {
    const text = `${x.start ?? ''}\n${x.way}\n${x.goals.map(([, look]) => `(cd ~; ${look})`).join('\n')}`;
    if (x.kind === 'linux' && plain(x, text)) SCENES[`${where} (do ${i})`] = text;
  });
}
let wrong = 0;
let all = 0;
for (const [name, text] of Object.entries(SCENES)) {
  if (only && !name.includes(only)) continue;
  const lines: string[] = [];
  let half = '';
  for (const l of linesOf(text)) {
    half = half ? `${half}\n${l}` : l;
    if (!l.startsWith('@') && unfinished(half)) continue;
    lines.push(half);
    half = '';
  }
  if (half) lines.push(half);
  const top = realpathSync(mkdtempSync(join(tmpdir(), 'uni-shell-')));
  const home = join(top, 'home/ana');
  mkdirSync(home, { recursive: true });
  mkdirSync(join(top, 'hub'));
  const m = new Linux({ name: 'laptop', users: { ben: [] } });
  // In the real one, time passes as in ours, so that commits get the same names.
  const script = [
    `export HOME=${home} LC_ALL=C.UTF-8 TZ=Asia/Manila PAGER=cat GIT_PAGER=cat EDITOR=true COLUMNS=42`,
    'cd ~; shopt -s expand_aliases; __s=0',
    `gh() { git init -q --bare "${top}/hub/ana/$3.git"; printf '✓ Created repository ana/%s on GitHub\nhttps://github.com/ana/%s\n' "$3" "$3"; }`,
    'ls() { if [ -p /dev/stdout ]; then command ls "$@"; else command ls -C "$@"; fi; }',
    `git config --global init.defaultBranch main; git config --global log.decorate short; git config --global url."file://${top}/hub/".insteadOf "https://github.com/"; git config --global protocol.file.allow always; git config --global advice.detachedHead true; git config --global core.abbrev 7; git config --global gc.auto 0`,
  ];
  let t = m.time;
  const ours: string[] = [];
  for (const l of lines) {
    t = m.time + 20;
    const who = l.startsWith('@ben ') ? 'ben' : '';
    if (who) m.prepare([l]);
    else ours.push(m.run(l));
    script.push(`export GIT_AUTHOR_DATE='${t} +0800' GIT_COMMITTER_DATE='${t} +0800'`);
    if (who) script.push(`mkdir -p ${top}/home/ben; [ -f ${top}/home/ben/.gitconfig ] || { cp ${home}/.gitconfig ${top}/home/ben/.gitconfig 2>/dev/null; HOME=${top}/home/ben git config --global user.name x; }; [ -f ${top}/ben ] || echo ${top}/home/ben > ${top}/ben; exec 5>/dev/null; { OLD=$PWD; OLDHOME=$HOME; HOME=${top}/home/ben; cd "$(cat ${top}/ben)"; ${l.slice(5)}\npwd > ${top}/ben; HOME=$OLDHOME; cd "$OLD"; } >&5 2>&5`);
    else script.push(`(exit $__s); { ${l}\n} 2>&1; __s=$?; printf '\\x02'`);
  }
  writeFileSync(join(top, 'run.sh'), script.join('\n'));
  let got = '';
  try {
    got = execFileSync('bash', ['--norc', join(top, 'run.sh')], { encoding: 'utf8', cwd: home, env: { PATH: process.env.PATH!, TERM: 'dumb' } });
  } catch (e) {
    got = (e as { stdout?: string }).stdout ?? '';
  }
  const clean = (s: string) =>
    s
      .replaceAll(`file://${top}/hub/`, 'https://github.com/')
      .replaceAll(`${top}/hub/`, 'https://github.com/')
      .replaceAll(home, '/home/ana')
      .replaceAll(top, '')
      .replace(/\(got '.*'\)/, "(got 'ana@laptop.(none)')")
      .replace(/^\S*run\.sh: line \d+: /gm, 'bash: ')
      .replace(/Rebasing \(\d+\/\d+\)|\r( {8,}\r?)?|\x1b\[K/g, '')
      .replace(/^(remote: |Receiving objects|Resolving deltas|Unpacking objects).*\n?/gm, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/\n+$/, '');
  const real = got.split('\x02');
  const mine = lines.filter((l) => !l.startsWith('@'));
  mine.forEach((l, i) => {
    all++;
    let [a, b] = [clean(real[i] ?? '(nothing)'), clean(ours[i] ?? '')];
    // Without -exec and pipes, the order in which find and tar see the files is a matter of chance. And our home has two more files.
    if (/^(find|tar|grep -r|du)\b|; tar/.test(l)) [a, b] = [a, b].map((t) => t.split('\n').filter((x) => !/\.(bashrc|profile|gitconfig)$/.test(x)).sort().join('\n')) as [string, string];
    // `ls` puts tabs between its columns, ours spaces. And outside, big letters come before all small ones.
    if (/(^|; )ls\b(?!.* -\w*l)/.test(l)) [a, b] = [a, b].map((t) => t.split(/\s+/).sort().join('\n')) as [string, string];
    // On a screen, `ls` puts quotes around names with blanks. Into a pipe it does not.
    if (/; ls$/.test(l)) [a, b] = [a, b].map((t) => t.replace(/^'(.* .*)'$/gm, '$1')) as [string, string];
    // After a pull, the message names the address of the server, and outside that is a folder. So the names of these commits differ.
    if (/git pull/.test(text)) [a, b] = [a, b].map((t) => t.replace(/\b[0-9a-f]{7,40}\b/g, '(name)')) as [string, string];
    // How many bytes went over the wire is only about right in ours.
    if (/\brsync\b/.test(l)) [a, b] = [a, b].map((t) => t.replace(/^sent .*bytes\/sec$/gm, 'sent').replace(/speedup is [\d.,]+/g, 'speedup').replace(/^rsync error: .*$|\[\w+=[\d.]+\]|^created directory .*\n|^\.\/\n/gm, '')) as [string, string];
    if (a === b) return;
    wrong++;
    if (wrong <= 40) console.log(`\n── ${name}: ${l}\nreal:\n${a}\nours:\n${b}`);
  });
  rmSync(top, { recursive: true, force: true });
}
console.log(`\n${all - wrong} of ${all} lines the same`);
if (wrong) process.exitCode = 1;
