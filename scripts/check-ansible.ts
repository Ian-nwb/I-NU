/**
 * Compares our small Ansible with the real one: npm run check:ansible [part of a name]
 * Needs ansible-playbook. The machines are this computer itself, and everything happens in a folder below /tmp.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { Linux } from '../src/lang/unix/index.ts';

const TOP = '/tmp/uni-ansible';
interface Case {
  files: Record<string, string>;
  /** What is typed. Twice, if nothing is said: the second time, nothing should change. */
  run?: string[];
  /** What is looked at in the end. */
  look?: string;
}
const play = (tasks: string, more = '') => `- name: Shop\n  hosts: web\n  gather_facts: false\n${more}  tasks:\n${tasks}`;
const CASES: Record<string, Case> = {
  files: {
    files: {
      'site.yml': play(`    - name: Folders\n      file:\n        path: "${TOP}/{{ inventory_hostname }}/{{ item }}"\n        state: directory\n        mode: "0750"\n      loop: [a, b]\n    - name: Text\n      copy:\n        content: "one\\ntwo\\n"\n        dest: ${TOP}/{{ inventory_hostname }}/a/t.txt\n        mode: "0640"\n    - name: File\n      copy:\n        src: page.html\n        dest: ${TOP}/{{ inventory_hostname }}/b/\n    - name: Link\n      file:\n        src: ${TOP}/{{ inventory_hostname }}/a\n        dest: ${TOP}/{{ inventory_hostname }}/now\n        state: link\n    - name: Gone\n      file: path=${TOP}/{{ inventory_hostname }}/nope state=absent\n`),
      'files/page.html': '<h1>Hi</h1>\n',
    },
    run: ['ansible-playbook site.yml', 'ansible-playbook site.yml --diff', `echo x >> ${TOP}/web1/a/t.txt; chmod 600 ${TOP}/web2/a/t.txt; ansible-playbook site.yml --diff`],
    look: `cat ${TOP}/web1/a/t.txt ${TOP}/web2/now/t.txt ${TOP}/web2/b/page.html; stat -c '%a %n' ${TOP}/web1/a ${TOP}/web2/a/t.txt`,
  },
  template: {
    files: {
      'site.yml': play(`    - name: Settings\n      template:\n        src: app.conf.j2\n        dest: ${TOP}/{{ inventory_hostname }}.conf\n      notify: say it\n    - name: Between\n      debug:\n        msg: the handler comes later\n`, '  vars:\n    app: 3000\n    names: [ana, ben]\n    limits: {cpu: 2, ram: 512}\n') + '  handlers:\n    - name: say it\n      debug:\n        msg: "restart on {{ inventory_hostname }}"\n',
      'templates/app.conf.j2': '# {{ inventory_hostname }}\nport = {{ app }}\n{% for n in names %}\nuser{{ loop.index }} = {{ n | upper }}\n{% endfor %}\n{% if app > 1024 %}\nhigh\n{% elif app == 80 %}\nweb\n{% else %}\nlow\n{% endif %}\nram={{ limits.ram }} {{ limits["cpu"] * 2 }} {{ missing | default("none") }} {{ names | join("-") }} {{ names | length }}\nlist: {{ names }}\nyes: {{ true }}\n',
    },
    look: `cat ${TOP}/web1.conf`,
  },
  lines: {
    files: {
      'site.yml': play(`    - name: Port\n      lineinfile:\n        path: ${TOP}/sshd\n        regexp: "^#?Port"\n        line: Port 2222\n    - name: New\n      lineinfile:\n        path: ${TOP}/sshd\n        line: AllowUsers ana\n    - name: After\n      lineinfile:\n        path: ${TOP}/sshd\n        insertafter: "^Port"\n        line: ListenAddress 0.0.0.0\n    - name: Out\n      lineinfile:\n        path: ${TOP}/sshd\n        regexp: "^X11"\n        state: absent\n    - name: Not there\n      lineinfile:\n        path: ${TOP}/nofile\n        line: x\n`).replace('hosts: web', 'hosts: web1'),
      sshd: '# settings\n#Port 22\nX11Forwarding yes\nUsePAM yes\n',
    },
    run: ['ansible-playbook site.yml --diff', 'ansible-playbook site.yml'],
    look: `cat ${TOP}/sshd`,
  },
  conditions: {
    files: {
      'site.yml': play(`    - name: Only web2\n      command: echo hello\n      when: inventory_hostname == "web2"\n      register: answer\n      changed_when: false\n    - name: Say\n      debug:\n        msg: "{{ answer.stdout | default('nothing') }}"\n    - name: Was it skipped?\n      debug:\n        msg: skipped\n      when: answer is skipped\n    - name: Two conditions\n      debug: msg=both\n      when:\n        - "'web' in group_names"\n        - app is defined and app | int > 1000\n    - name: Loop with condition\n      debug:\n        msg: "{{ item.name }} {{ item.age }}"\n      loop:\n        - { name: Ana, age: 20 }\n        - { name: Ben, age: 17 }\n      when: item.age >= 18\n    - name: A fact\n      set_fact:\n        full: "{{ inventory_hostname }}.example"\n    - name: Show\n      debug:\n        var: full\n    - name: Not known\n      debug:\n        var: nobody\n`, '  vars:\n    app: "8080"\n'),
    },
    run: ['ansible-playbook site.yml', 'ansible-playbook site.yml --limit web2 -e app=80'],
  },
  failures: {
    files: {
      'site.yml': play(`    - name: Goes on\n      command: ls /nope\n      ignore_errors: true\n    - name: Its own idea of failing\n      shell: echo "3 errors" | grep -c error\n      register: n\n      failed_when: n.stdout | int > 5\n      changed_when: false\n    - name: Only on web1\n      command: "test {{ inventory_hostname }} = web2"\n      changed_when: false\n    - name: The rest\n      debug:\n        msg: still here\n    - name: Must be\n      assert:\n        that: 1 > 2\n        fail_msg: Never true\n`),
    },
    run: ['ansible-playbook site.yml'],
  },
  'one after the other': {
    files: { 'site.yml': play(`    - name: Say\n      debug:\n        msg: "{{ inventory_hostname }}"\n    - name: Break\n      fail:\n        msg: Stop here\n      when: stop is defined\n`, '  serial: 1\n') },
    run: ['ansible-playbook site.yml', 'ansible-playbook site.yml -e stop=1'],
  },
  'only looking': {
    files: { 'site.yml': play(`    - name: Folder\n      file:\n        path: ${TOP}/new\n        state: directory\n    - name: File\n      copy:\n        content: x\n        dest: ${TOP}/there.txt\n    - name: File in the new folder\n      copy:\n        content: y\n        dest: ${TOP}/new/there.txt\n    - name: Command\n      command: touch ${TOP}/never\n    - name: Line\n      lineinfile:\n        path: ${TOP}/old.txt\n        line: more\n`), 'old.txt': 'one\n' },
    run: ['ansible-playbook site.yml --check --diff'],
    look: `ls ${TOP} | cat; cat ${TOP}/old.txt`,
  },
  roles: {
    files: {
      'site.yml': '- name: All\n  hosts: web\n  gather_facts: false\n  roles:\n    - greet\n    - role: greet\n      who: Ben\n  tasks:\n    - name: At last\n      debug:\n        msg: done\n',
      'roles/greet/tasks/main.yml': `- name: Say hi\n  debug:\n    msg: "Hi {{ who }}"\n- name: Write\n  template:\n    src: hi.j2\n    dest: ${TOP}/{{ inventory_hostname }}-{{ who }}.txt\n  notify: changed\n`,
      'roles/greet/defaults/main.yml': 'who: Ana\n',
      'roles/greet/handlers/main.yml': '- name: changed\n  debug:\n    msg: something is new\n',
      'roles/greet/templates/hi.j2': 'Hi {{ who }}\n',
    },
    look: `cat ${TOP}/web1-Ben.txt`,
  },
  'tags and lists': {
    files: { 'site.yml': play(`    - name: One\n      debug: msg=one\n      tags: [first]\n    - name: Two\n      debug: msg=two\n      tags: second\n    - name: Always\n      debug: msg=always\n      tags: always\n`) },
    run: ['ansible-playbook site.yml --tags first', 'ansible-playbook site.yml --skip-tags second', 'ansible-playbook site.yml --list-hosts', 'ansible-playbook site.yml --list-tasks', 'ansible-playbook site.yml --syntax-check'],
  },
  'try again': {
    files: { 'site.yml': play(`    - name: Until it is there\n      command: cat ${TOP}/ready\n      register: r\n      until: r.rc == 0\n      retries: 2\n      delay: 1\n      changed_when: false\n`).replace('hosts: web', 'hosts: web1') },
    run: ['ansible-playbook site.yml', `echo yes > ${TOP}/ready; ansible-playbook site.yml`],
  },
  locked: {
    files: {
      'site.yml': play(`    - name: Settings\n      template:\n        src: shop.env.j2\n        dest: ${TOP}/{{ inventory_hostname }}.env\n        mode: "0600"\n    - name: Say it\n      command: echo {{ db_password }} is it\n      register: r\n      changed_when: false\n    - name: Show it\n      debug:\n        var: r.stdout\n    - name: Parts\n      debug:\n        msg: "The word is {{ db_password }}, long {{ db_password | length }}"\n`),
      'two.yml': play(`    - name: Show it\n      debug:\n        msg: "{{ hello }}, 5432 {{ word }}"\n`, '  vars_files:\n    - secrets.yml\n'),
      'shop.env.j2': 'PASSWORD={{ db_password }}\n',
      'group_vars/web.yml': 'db_password: ube-for-everyone\n',
      'secrets.yml': 'word: abc\ndb_port: 5432\nhello: Kumusta\n',
      pw: 'mango\n',
      pw2: 'guava\n',
    },
    run: ['ansible-vault encrypt group_vars/web.yml secrets.yml --vault-password-file pw', 'cat group_vars/web.yml', 'ansible-playbook site.yml', 'ansible-playbook site.yml --vault-password-file pw2', 'ansible-playbook site.yml --vault-password-file pw --diff', 'ansible-playbook two.yml', 'ansible-playbook two.yml --vault-password-file pw', "ansible web -m command -a 'echo {{ db_password }}' --vault-password-file pw", 'ansible-vault view secrets.yml --vault-password-file pw', 'ansible-vault view secrets.yml --vault-password-file pw2', 'ansible-vault encrypt secrets.yml --vault-password-file pw', 'ansible-vault decrypt secrets.yml --vault-password-file pw; cat secrets.yml', 'ansible-vault decrypt secrets.yml --vault-password-file pw', 'ansible-vault view nope.yml --vault-password-file pw', 'ansible-playbook two.yml --vault-password-file nope'],
    look: `cat ${TOP}/web1.env; stat -c %a ${TOP}/group_vars/web.yml ${TOP}/web2.env`,
  },
  mistakes: {
    files: {
      'a.yml': play('    - name: x\n      filee:\n        path: /tmp\n'), 'b.yml': play('    - name: x\n      debug:\n        msg: Hello: you\n'), 'c.yml': play('    - name: x\n      debug:\n        msg: {{ app }}\n'), 'd.yml': play('    - name: x\n      debug:\n        msg: hi\n      wen: true\n'), 'e.yml': play('    - name: x\n      file:\n        path: /tmp\n        stat: directory\n').replace('hosts: web', 'hosts: web1'),
      'f.yml': '- name: x\n  host: web\n  tasks: []\n', 'g.yml': play('    - name: x\n      debug:\n        msg: "{{ app }}"\n').replace('hosts: web', 'hosts: web1'), 'h.yml': play('\t- name: x\n'), 'i.yml': play('    - name: x\n      debug: msg=hi\n      notify: nobody\n      changed_when: true\n').replace('hosts: web', 'hosts: web1'), 'j.yml': play('    - name: x\n      template:\n        src: gone.txt\n        dest: /tmp/x\n').replace('hosts: web', 'hosts: web1'), 'k.yml': play('    - name: x\n      debug: msg=hi\n      when: app = 80\n', '  vars:\n    app: 80\n').replace('hosts: web', 'hosts: web1'), 'l.yml': '- name: x\n  hosts: nobody\n  tasks:\n    - debug: msg=hi\n',
    },
    run: 'abcdefghijkl'.split('').map((c) => `ansible-playbook ${c}.yml`),
  },
};
const INI = '[web]\nweb1\nweb2\n\n[db]\ndb1\n\n[all:vars]\nansible_connection=local\nansible_python_interpreter=PYTHON\n';

const only = process.argv[2];
const python = spawnSync('bash', ['-c', 'command -v python3'], { encoding: 'utf8' }).stdout.trim();
/** Banners are 79 wide outside and 42 on a phone. Times, long command results and lists of options differ. */
const clean = (t: string) =>
  t
    .replace(/ \*{3,}/g, ' ***')
    .replace(/\x1b\[[\d;]*m/g, '')
    .replace(/^\[(WARNING|DEPRECATION WARNING)\]: (?!Could not match).*\n(Origin: .*\n(.*\n)*?\n\n?)?/gm, '')
    .replace(/, "(delta|end|start|stdout_lines|stderr_lines)": ("[^"]*"|\[[^\]]*\])/g, '')
    .replace(/"(delta|end|start)": "[^"]*", /g, '')
    .replace(/Supported parameters include: [^"\n]*/g, 'Supported …')
    .replace(/\.\d+\.2026-[\d@:~-]+/g, '.backup')
    .replace(/((?:\t\S+\n)+)\1/g, '$1')
    .replace(/((?:\\t[^\s\\]+\\n)+)\1/g, '$1')
    .replace(/((\t\S+\n)*\t\S+)\n\1( on)/g, '$1$3')
    .replace(/((\\t[^\s\\]+\\n)*\\t[^\s\\]+)\\n\1( on)/g, '$1$3')
    .replace(/^\S+ +: ok=.*$/gm, (l) => l.replace(/ +/g, ' '))
    .replace(/^(En|De)cryption successful\n?/gm, '')
    .replace(/^(\+\+\+ after: ).*\//gm, '$1')
    // The real one lists the hosts of a play in the order of a Python set.
    .replace(/(?:^      [\w.-]+\n)+/gm, (l) => l.trimEnd().split('\n').sort().join('\n') + '\n')
    .replace(/(?:^[0-9a-f]{80}\n)+^[0-9a-f]+$/gm, 'closed')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
let all = 0;
let wrong = 0;
for (const [name, c] of Object.entries(CASES)) {
  if (only && !name.includes(only)) continue;
  rmSync(TOP, { recursive: true, force: true });
  const files: Record<string, string> = { ...c.files, 'hosts.ini': INI.replace('PYTHON', python), 'ansible.cfg': '[defaults]\ninventory = hosts.ini\n' };
  for (const [p, t] of Object.entries(files)) {
    mkdirSync(dirname(`${TOP}/${p}`), { recursive: true });
    writeFileSync(`${TOP}/${p}`, t);
  }
  const m = new Linux({ name: 'laptop', user: 'root', machines: {}, files: Object.fromEntries(Object.entries(files).map(([p, t]) => [`${TOP}/${p}`, t])) });
  m.run(`cd ${TOP}`);
  const lines = [...(c.run ?? ['ansible-playbook site.yml', 'ansible-playbook site.yml']), ...(c.look ? [c.look] : [])];
  for (const l of lines) {
    all++;
    // Outside, mistakes and results come through two pipes. One after the other, in the order in which they were written.
    const r = spawnSync('bash', ['-c', `{ ${l}\n} 2>&1`], { cwd: TOP, encoding: 'utf8', env: { ...process.env, ANSIBLE_FORKS: '1', ANSIBLE_FORCE_COLOR: '0', ANSIBLE_NOCOLOR: '1', LC_ALL: 'C.UTF-8' } });
    const [a, b] = [clean(r.stdout), clean(m.run(l))];
    if (a === b) continue;
    wrong++;
    const [x, y] = [a.split('\n'), b.split('\n')];
    const at = x.findIndex((t, i) => t !== y[i]);
    const i = at < 0 ? x.length : at;
    console.log(`\n--- ${name}: ${l}\n(line ${i + 1})\nreal: ${x.slice(i, i + 4).join('\n      ')}\nours: ${y.slice(i, i + 4).join('\n      ')}`);
  }
}
rmSync(TOP, { recursive: true, force: true });
console.log(`\n${all - wrong} of ${all} answers the same`);
process.exit(wrong ? 1 : 0);
