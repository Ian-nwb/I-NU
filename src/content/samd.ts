/** Systems Administration and Maintenance, last part: many servers at once, the cloud, and the night on which it breaks. */
import { AD, fleet, fromLaptop, keysOn, machine, NGINX, on, SHOP, SHOP_FILES, SHOP_RUNS, SHOP_SITE, SHOP_UNIT, SITE_YML, winOn } from './luna.ts';
import { bill, halves } from './toys/sam.ts';
import { cli, fillraw, int, key, lab, lesson, linux, list, match, note, one, order, pick, raw, shell, sort, steps, table, value, windows, type Maker } from './types.ts';

const PAGE = '<h1>Panaderya Luna</h1>\n';
/** What nginx should say, with two gaps for variables. */
const HOURS = `server {
    listen 80;
    server_name {{ inventory_hostname }};
    root /var/www/html;

    location = /hours {
        return 200 "Until {{ closes }}\\n";
    }
}
`;
/** The playbook that brings it there, and lets nginx read it. */
const HOURS_YML = `- name: Web servers
  hosts: web
  become: true
  tasks:
    - name: nginx is installed
      apt:
        name: nginx
        state: present

    - name: The settings are there
      template:
        src: luna.conf.j2
        dest: /etc/nginx/conf.d/luna.conf
      notify: reload nginx

  handlers:
    - name: reload nginx
      service:
        name: nginx
        state: reloaded
`;
const hours = (more: Record<string, string> = {}) => ({ '~/site.yml': HOURS_YML, '~/luna.conf.j2': HOURS, '~/group_vars/web.yml': 'closes: "20:00"\n', ...more });
/** The shop gets its password from a file that only root may read. */
const SECRET_YML = `- name: The shop
  hosts: web
  become: true
  tasks:
    - name: The settings of the shop
      template:
        src: shop.env.j2
        dest: /etc/shop.env
        mode: "0600"
`;

/* ------------------------------------------------ questions with other numbers each time */

const recap: Maker = (r) => {
  const n = int(r, 6, 14);
  const c = int(r, 1, 3);
  const host = one(r, ['web1', 'web2', 'db1']);
  const [line, right, why] = one(r, [
    [`${host} : ok=${n} changed=0\n  unreachable=0 failed=0`, 'Everything was already right', 'Nothing had to be done. That is how a second run should look.'],
    [`${host} : ok=${n} changed=${c}\n  unreachable=0 failed=0`, `${c === 1 ? 'One thing was' : `${c} things were`} not as written, and ${c === 1 ? 'is' : 'are'} right now`, 'changed means: it was different, and Ansible has repaired it. If you did not expect that, somebody has worked by hand.'],
    [`${host} : ok=${n} changed=${c}\n  unreachable=0 failed=1`, 'One task did not work, and the ones after it were left out', 'After a mistake, this server gets no more tasks. The others go on.'],
    [`${host} : ok=0 changed=0\n  unreachable=1 failed=0`, 'Ansible could not even sign in', 'Switched off, wrong name, or your key does not lie there. First try it with ssh.'],
  ] as const);
  const all = ['Everything was already right', 'One task did not work, and the ones after it were left out', 'Ansible could not even sign in', 'Two things were not as written, and are right now'];
  return pick('What does this line say?', [right, ...all.filter((x) => x !== right && !(x.startsWith('Two') && /not as written/.test(right))).slice(0, 3)], why, raw('txt', line));
};
const whichModule: Maker = (r) => {
  const all = [
    ['A package is installed.', 'apt', 'On Fedora it would be dnf. `package` takes the right one by itself.'],
    ['A picture from your laptop lies on the server.', 'copy', 'Always the same file, without variables: copy.'],
    ['A file with other values on every server is there.', 'template', 'The curly brackets are filled in, and then it is copied.'],
    ['A program is running, and starts with the machine.', 'service', 'With `state: started` and `enabled: true`.'],
    ['A folder is there, and belongs to `shop`.', 'file', '`state: directory`, and owner and mode with it.'],
    ['One single line stands in an existing file.', 'lineinfile', 'The rest of the file stays as it is.'],
    ['Joy has an account.', 'user', 'With her groups. And with `state: absent` it is gone again.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what} Which module is that?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3)], why);
};
const reloads: Maker = (r) => {
  const all = int(r, 5, 9);
  const some = int(r, 1, all - 2);
  const tasks = int(r, 2, 4);
  return value(`${tasks} tasks have the line \`notify: reload nginx\`. You run the playbook on ${all} servers. On ${some} of them, all ${tasks} files were different, on the others none. How often is nginx reloaded, on all servers together?`, some, `Once per server, at the end, however many tasks have called. And only where something has changed: on ${some}.`);
};

/* -- the cloud */
const monthly: Maker = (r) => {
  const p = one(r, [3, 4, 6, 8, 12]);
  const n = int(r, 2, 5);
  const [days, h] = one(r, [[22, 8], [22, 10], [20, 10]] as const);
  return r() < 0.5
    ? value(`${n} machines at ₱${p} an hour run day and night. How many pesos is that in a month of 730 hours?`, p * n * 730, `${p} × ${n} × 730. Take 730, and you never have to count the days.`)
    : value(`${n} test machines at ₱${p} an hour only run on ${days} working days, ${h} hours each. How many pesos is that in a month?`, p * n * days * h, `${days} × ${h} = ${days * h} hours, instead of 730. Times ${p}, times ${n}.`);
};
const whose: Maker = (r) => {
  const db = r() < 0.5;
  const [what, machine, base, why] = one(r, [
    ['A disk in the data center dies.', 'provider', 'provider', 'House, power and hardware: that is what you pay them for.'],
    ['Linux needs an update.', 'you', 'provider', 'On a rented machine, the system is yours. Behind a rented database, you do not even see it.'],
    ['PostgreSQL needs an update.', 'you', 'provider', 'You installed it on the machine, so you look after it. The rented one is updated by them, in a time slot that you choose.'],
    ['Somebody who has left the company still has access.', 'you', 'you', 'Who may get in is always your business, whatever you rent.'],
    ['Port 5432 is open for the whole internet.', 'you', 'you', 'Settings are always yours. Most leaks in the cloud were exactly that: a setting.'],
    ['An order was deleted by mistake, and has to come back.', 'you', 'you', 'They may make the copies, but only you know that something is missing, and what.'],
  ] as const);
  const who = db ? base : machine;
  return pick(`You have rented a ${db ? '**database**' : '**machine** with Linux'}. ${what} Whose job is that?`, who === 'you' ? ['Yours', 'The provider’s', 'Nobody’s, it goes by itself'] : ['The provider’s', 'Yours', 'Nobody’s, it goes by itself'], why);
};
const planSign: Maker = (r) => {
  const thing = one(r, ['database "orders"', 'disk "pictures"', 'server "web1"']);
  const [sign, right, why] = one(r, [
    ['  +', 'It is new', 'A plus: it is created. Nothing that exists is touched.'],
    ['  ~', 'It stays, and gets another setting', 'The wave: changed in place. Everything in it stays.'],
    ['  -', 'It is deleted', 'A minus: gone, with everything in it.'],
    ['-/+', 'It is deleted, and an empty new one is made', 'First minus, then plus. The new one has the same name, and nothing in it.'],
  ] as const);
  return pick('This line stands in the plan. What will happen?', [right, ...['It is new', 'It stays, and gets another setting', 'It is deleted', 'It is deleted, and an empty new one is made'].filter((x) => x !== right)], why, raw('txt', `${sign} ${thing}`));
};
/* -- the night */
const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const howLong: Maker = (r) => {
  const a = int(r, 60, 260);
  const b = a + int(r, 4, 25);
  const c = b + int(r, 12, 40);
  const d = c + int(r, 60, 400);
  const notice = r() < 0.4;
  return value(`A night in the log. ${notice ? 'After how many minutes did somebody notice it?' : 'For how many minutes could the customers not order?'}`, notice ? b - a : c - a, notice ? `From the first failed order to the alarm: ${clock(a)} to ${clock(b)}. The alarm should be faster than the first angry customer.` : `From the first failed order until it works again for them: ${clock(a)} to ${clock(c)}. When the real reason was found does not matter to them.`, raw('txt', `${clock(a)}  first order fails\n${clock(b)}  alarm, Ana takes it\n${clock(c)}  old version back, orders work\n${clock(d)}  the mistake is found`));
};
const whichHat: Maker = (r) => {
  const [what, right, why] = one(r, [
    ['“We take version 1.4 back now. Any reasons against it?”', 'The one who leads', 'Deciding, and asking whether somebody sees a problem. Without typing.'],
    ['“The shop runs into timeouts to db1. I look at the firewall.”', 'The one who repairs', 'He says what he sees, and what he does next. Then nobody has to ask.'],
    ['“Ordering does not work since 2:35. Next news at 3:15.”', 'The one who tells', 'What does not work, since when, and when there is news. No guess about the reason.'],
    ['“It is 3:15. Where are we? What do you need?”', 'The one who leads', 'Every fifteen minutes, somebody asks this. Otherwise everybody digs a hole of his own.'],
  ] as const);
  return pick(`${what} Which hat is that?`, [right, ...['The one who leads', 'The one who repairs', 'The one who tells'].filter((x) => x !== right)], why);
};
const realReason: Maker = (r) => {
  const [what, right, wrong, why] = one(r, [
    ['A script has deleted the wrong folder.', 'The script does not check whether the name is empty', ['Ben was tired', 'Bad luck', 'Scripts are dangerous'], 'Everybody is tired at some time. But a script can check, each time.'],
    ['The certificate has run out.', 'Nobody is told when the renewal fails', ['Joy has forgotten it', 'Certificates are too short', 'It was a Sunday'], 'People forget. So a machine has to remind them.'],
    ['The new version has lost orders.', 'It went to all servers at once, without a test with real orders', ['The programmer is careless', 'The customers ordered too much', 'The old version was better'], 'The question is not who has made the mistake, but why it could get so far.'],
    ['The disk was full.', 'The alarm only rings at 99 %, and then it is too late', ['Ana did not look', 'The disk is too small', 'It was the logs again'], 'A bigger disk is full two months later. An alarm that looks ahead helps for ever.'],
  ] as const);
  return pick(`${what} Which sentence belongs in the postmortem as a reason?`, [right, ...wrong], why);
};

export const SAMD = [
  /* ----------------------------------------------------------- 13 */
  lesson(
    'The same a hundred times',
    'Write down once how a server should look, and make it so on all of them.',
    [
      note(
        'Snowflakes',
        'web1 was set up by hand, three years ago. web2 followed, after the notes for web1. When web3 came, Ben was alone, and in a hurry. All three should be the same. Today they look like this:',
        table(['', 'web1', 'web2', 'web3'], ['nginx', '1.24', '1.24', '1.18'], ['clock', 'Manila', 'Manila', 'UTC'], ['password', 'no', 'no', '**yes**']),
        'Every one is unique, so people call them **snowflakes**. Nobody dares to touch web3. And if it dies, nobody can build it again, because nobody knows what Ben did that evening. Not even Ben.',
        'The way out: you do not set up servers any more. You write down **how they should look**, and a program makes it so. On three, or on three hundred.',
      ),
      note(
        'A list, and a question',
        'The program is called **Ansible**. It runs on your laptop, and needs nothing on the servers except ssh and Python. Both are already there. First, it wants a list, in groups:',
        raw('conf', '[web]\nweb1\nweb2\nweb3\n\n[db]\ndb1', { file: 'hosts.ini' }),
        'Then you can ask all of them at once:',
        shell('ansible web1 -m ping\nansible web -a "uptime -p"', fleet()),
        '`-m` names the **module**: the thing to do. This `ping` is not the one from the network. It signs in, starts Python over there, and says pong. With only `-a`, it is simply a command. And with `-b` you become root there.',
      ),
      cli('The list `hosts.ini` is old. Put **web3** into the group web, and **db1** into a new group db. Then ask **all** of them with `df -h /` how full their disks are. Write the name of the fullest one into `full.txt`.', linux({
        ...fleet({ '~/hosts.ini': '[web]\nweb1\nweb2\n' }, { web2: { disk: [40, 37] } }),
        machines: { web1: machine(11), web2: machine(12, { disk: [40, 37] }), web3: machine(13), db1: machine(20, { disk: [80, 41] }) },
        start: keysOn('web1', 'web2', 'web3', 'db1'),
        goals: [['web3 belongs to web', 'ansible web --list-hosts', 'web3'], ['db1 has a group of its own', 'ansible db --list-hosts', '\\(1\\):\\s+db1'], ['You know who is nearly full', 'cat ~/full.txt', '^web2\\s*$']],
        way: `cat hosts.ini
printf 'web3\\n\\n[db]\\ndb1\\n' >> hosts.ini
ansible all -m ping
ansible all -a "df -h /"
echo web2 > full.txt`,
      }), 'Four machines, one question. With forty, it would have been the same line. The file ansible.cfg in this folder says where the list lies, so you do not have to.'),
      note(
        'A recipe',
        'What all web servers should have stands in a **playbook**:',
        raw('yaml', SITE_YML, { file: 'site.yml' }),
        list('`hosts` says for whom, `become` says: as root', 'Every **task** has a name for people, and a module for the machine', 'YAML counts the blanks at the beginning. Two more, and it means something else'),
        'Read the names aloud. Not “install nginx”, but “nginx **is** installed”. You do not describe the way, but the goal. Ansible looks first, and then only does what is missing.',
      ),
      note(
        'Twice',
        shell('ansible-playbook site.yml --limit web1\nansible-playbook site.yml --limit web1 | tail -2', fleet({ '~/site.yml': SITE_YML, '~/index.html': PAGE })),
        table(['It says', 'It means'], ['ok', 'was already right'], ['changed', 'was different, is right now'], ['failed', 'did not work. No more tasks for this server'], ['unreachable', 'could not even sign in']),
        'The second time: `changed=0`. That is the mark of a good playbook. You may run it as often as you like, also at noon, also by mistake. The word for that is **idempotent**: twice is the same as once.',
      ),
      sort('You run it a second time. What happens?', { 'Nothing, all good': ['`apt: name=nginx state=present`', '`file: path=/srv/shop state=directory`', '`lineinfile: path=/etc/hosts line="10.0.5.20 db1"`'], 'It goes wrong': ['`command: mkdir /srv/shop`', '`shell: echo "10.0.5.20 db1" >> /etc/hosts`'] }, 'command and shell simply do it again. mkdir then complains, and echo writes the line a second time. So look for a real module first. There are thousands of them.'),
      cli('The intern has written this playbook, and it has two mistakes. Run it, read what Ansible says, and repair it with `sed`. In the end, all three web servers show the page of the bakery.', linux({
        oops: true,
        ...fleet({ '~/site.yml': SITE_YML.replace('        name: nginx\n        state: present', '       name: nginx\n        state: present').replace('  become: true\n', ''), '~/index.html': PAGE }),
        goals: [['web1 shows the page', 'curl -s web1', 'Panaderya Luna'], ['web3, too', 'curl -s web3', 'Panaderya Luna'], ['A second run changes nothing', 'ansible-playbook site.yml | grep -c "changed=0.*failed=0"', '^3$']],
        way: `ansible-playbook site.yml
sed -i 's/^       name: nginx/        name: nginx/' site.yml
ansible-playbook site.yml
sed -i 's/hosts: web/hosts: web\\n  become: true/' site.yml
ansible-playbook site.yml
curl web1 web2 web3`,
      }), 'The first mistake was one blank. Ansible names the line, and often it is the line before. The second one was `Permission denied`: without `become: true`, you are only ana over there, and ana may not install anything.'),
      note(
        'Look before you roll',
        'Before anything really happens, you can let Ansible pretend:',
        shell("echo '<h1>Luna, now with ube</h1>' > index.html\nansible-playbook site.yml --check --diff --limit web1 | sed -n '/page/,/changed/p'", fleet({ '~/site.yml': SITE_YML, '~/index.html': PAGE }, {}, { start: `${keysOn('web1', 'web2', 'web3')}; ansible-playbook site.yml` })),
        table(['Word', 'What it does'], ['`--check`', 'only pretends'], ['`--diff`', 'shows each line that would be different'], ['`--limit web1`', 'only on this one']),
      ),
      order('A new version for forty servers, on a Tuesday. In which order?', ['`--syntax-check`', '`--check --diff`, and read it', '`--limit web1`, for real', 'Look at web1 in the browser', 'All the others', 'Once more: is it changed=0 everywhere?'], 'Each step costs a minute, and catches a different kind of mistake. The syntax check does not know that the page looks terrible.'),
      note(
        'Nearly the same',
        'Files that are only nearly the same everywhere are written as a **template**. What is different stands in curly brackets:',
        raw('conf', `location = /hours {
    return 200 "Until {{ closes }}\\n";
}`, { file: 'luna.conf.j2' }),
        raw('yaml', 'closes: "20:00"', { file: 'group_vars/web.yml' }),
        'The values lie beside the list of servers: in `group_vars/web.yml` for a whole group, in `host_vars/web2.yml` for one machine. The one for the machine wins.',
        'Now nginx has to read the new file. But only if there **is** a new one:',
        raw('yaml', `  tasks:
    - name: The settings are there
      template:
        src: luna.conf.j2
        dest: /etc/nginx/conf.d/luna.conf
      notify: reload nginx

  handlers:
    - name: reload nginx
      service:
        name: nginx
        state: reloaded`),
        'A **handler** waits until somebody calls it with `notify`. It runs at the end, only once, and only if something has changed.',
      ),
      fillraw('The clock of all servers should follow `chrony.conf`. The file has a gap for the name of the time server. chrony only restarts if the file is new.', 'yaml', `  tasks:
    - name: The settings of the clock
      [[template|copy|command]]:
        src: chrony.conf.j2
        dest: /etc/chrony/chrony.conf
      [[notify|register|when]]: restart chrony

  [[handlers|tasks|vars]]:
    - name: restart chrony
      service:
        name: chrony
        state: [[restarted|started|present]]`, 'copy would bring the curly brackets along as they are. And `started` would do nothing at all, because chrony is already running.', { file: 'clock.yml' }),
      cli('Before Christmas, all branches are open until **21:30**. The value stands in `group_vars/web.yml`. Look with `--check --diff` first: on one of the servers, somebody has changed the file by hand. Then bring it to all three, and ask `web2/hours`.', linux({
        ...fleet(hours(), {}, { start: `${keysOn('web1', 'web2', 'web3')}; ansible-playbook site.yml; ssh web2 'sudo sed -i s/20:00/17:00/ /etc/nginx/conf.d/luna.conf; sudo systemctl reload nginx'` }),
        goals: [['web1 says 21:30', 'curl -s web1/hours', '^Until 21:30$'], ['web2, too', 'curl -s web2/hours', '^Until 21:30$'], ['And web3', 'curl -s web3/hours', '^Until 21:30$'], ['The value stands in the right place', 'cat group_vars/web.yml', '21:30']],
        way: `cat group_vars/web.yml
sed -i 's/20:00/21:30/' group_vars/web.yml
ansible-playbook site.yml --check --diff
ansible-playbook site.yml
curl web1/hours web2/hours web3/hours`,
      }), 'web2 said 17:00, and nobody knew it. Whoever changes something by hand on a server loses it at the next run. That sounds hard, but it is the whole point: the truth lies in **your folder**, not on the servers.'),
      note(
        'One after the other',
        'Normally, Ansible does each task on all servers, and then the next one. A mistake then hits all of them at the same time. With one more line it goes server by server:',
        raw('yaml', `- name: Web servers
  hosts: web
  become: true
  serial: 1`),
        shell(`sed -i 's/;$//' luna.conf.j2
ansible-playbook site.yml | tail -2
curl web2/hours`, fleet(hours({ '~/site.yml': HOURS_YML.replace('become: true\n', 'become: true\n  serial: 1\n') }), {}, { start: `${keysOn('web1', 'web2', 'web3')}; ansible-playbook site.yml`, oops: true })),
        'Somebody has lost all the semicolons. web1 fails, and web2 and web3 do not even appear in the list. The customers have not noticed anything. `serial: "25%"` is a quarter at a time.',
      ),
      cli('Ben has added a line about the holidays to `luna.conf.j2`, and has already gone home. Add `serial: 1` to `site.yml`, and roll out. When it stops, repair the template, and roll out again.', linux({
        oops: true,
        ...fleet(hours({ '~/luna.conf.j2': HOURS.replace('\n    location = /hours', '\n    location = /holiday {\n        return 200 "Closed on December 25\\n"\n    }\n    location = /hours') }), {}, { start: `${keysOn('web1', 'web2', 'web3')}; cp luna.conf.j2 /tmp/new.j2; sed -i '/holiday/,/}/d' luna.conf.j2; ansible-playbook site.yml; cp /tmp/new.j2 luna.conf.j2` }),
        goals: [['One after the other', 'grep serial site.yml', '^  serial: 1$'], ['web1 knows the holiday', 'curl -s web1/holiday', '^Closed on December 25$'], ['web3, too', 'curl -s web3/holiday', '^Closed on December 25$']],
        way: `sed -i 's/become: true/become: true\\n  serial: 1/' site.yml
ansible-playbook site.yml
cat -n luna.conf.j2
sed -i 's/25\\\\n"$/25\\\\n";/' luna.conf.j2
ansible-playbook site.yml
curl web1/holiday web3/holiday`,
      }), 'A forgotten semicolon, and it only hit web1. And even web1 kept working: nginx refuses the new rules, and goes on with the old ones. You remember that from the doorman.'),
      note(
        'Passwords in the folder?',
        'The program needs the password of the database. It has to stand somewhere, but this folder goes into Git, and there everybody can read it. So the file is locked:',
        shell(`ansible-vault encrypt group_vars/web.yml
head -c 100 group_vars/web.yml; echo
ansible-playbook site.yml
ansible-playbook site.yml --ask-vault-pass --limit web1 --diff`, fleet({ '~/site.yml': SECRET_YML, '~/shop.env.j2': 'DB_PASSWORD={{ db_password }}\n', '~/group_vars/web.yml': 'db_password: ube-for-everyone\n' }, {}, { oops: true })),
        'Without the word it does not go on. With it, the real password arrives on the server, but on your screen there only stands `$REDACTED$`. The word itself lies in the password manager of the team, not in the folder.',
      ),
      cli('In `group_vars/web.yml`, the password stands there for everybody to read, and this evening the folder goes into Git. Lock the file, roll out, and look on web1 whether `/etc/shop.env` has the real password.', linux({
        ...fleet({ '~/site.yml': SECRET_YML, '~/shop.env.j2': 'DB_USER=shop\nDB_PASSWORD={{ db_password }}\n', '~/group_vars/web.yml': 'db_password: halo-halo-4-ever\n' }),
        goals: [['The file is locked', 'head -1 group_vars/web.yml', '^\\$ANSIBLE_VAULT'], ['The shop on web1 knows the password', 'ssh web1 sudo cat /etc/shop.env', '^DB_PASSWORD=halo-halo-4-ever$'], ['web3, too', 'ssh web3 sudo cat /etc/shop.env', '^DB_PASSWORD=halo-halo-4-ever$'], ['Only root may read it', "ssh web1 sudo stat -c '%a' /etc/shop.env", '^600$']],
        way: `ansible-vault encrypt group_vars/web.yml
cat group_vars/web.yml
ansible-playbook site.yml --ask-vault-pass
ssh web1 sudo cat /etc/shop.env`,
      }), 'And if the password has already been in Git once? Then locking does not help any more: Git forgets nothing. Then you need a new password.'),
      note(
        'Everything in one folder',
        'When it grows, you cut the playbook into **roles**, one for each task that a server can have:',
        raw('txt', `luna-servers/
├─ hosts.ini      who is there
├─ site.yml       who gets what
├─ group_vars/
└─ roles/
   ├─ base/       people, clock
   ├─ nginx/
   └─ backup/`),
        'The folder lies in Git. So you know who has changed what, and why, and somebody reads it before it is rolled out. And a new server is one line in `hosts.ini` and one command. It takes four minutes, and it is not a snowflake.',
        'There are others that do the same: Puppet, Chef, Salt. In most of them, a small program on each server asks for news by itself. The idea is the same everywhere.',
        key('The truth about your servers does not lie on your servers. It lies in a folder, in Git, and one command makes it true.'),
      ),
    ],
    ['Do not set up servers. Describe how they should look.', 'ok: was right. changed: is right now. The second run says changed=0.', '`command` and `shell` do it again each time. Take a real module.', '--syntax-check, --check --diff, one server, all servers.', 'A handler runs once, at the end, and only if something is new.', '`serial: 1` lets a mistake stop at the first server.', 'Secrets are locked with ansible-vault. What was open in Git needs a new password.'],
    [recap, whichModule, reloads, pick('You repair something by hand on web2, at night. What is the most important thing to do in the morning?', ['Write it into the playbook', 'Do the same by hand on web1 and web3', 'Switch Ansible off for web2', 'Nothing, it works'], 'Otherwise the next run takes your repair away again, and the problem comes back on a day when nobody remembers it.')],
  ),
  /* ----------------------------------------------------------- 14 */
  lesson(
    'Servers that belong to somebody else',
    'Rent servers without a surprise: who does what, what it costs, who may get in, and how you get out again.',
    [
      note(
        'The house belongs to them',
        'The bakery gets another server. This time not for the cupboard, but rented by the hour, from a **cloud provider**. It is a machine like web1, with the same Linux. Only that you will never see it.',
        'You give away a part of the work. How much depends on what you rent:',
        table(['Who does it?', 'Rented machine', 'Rented database'], ['house, power, disks', 'they', 'they'], ['updates', '**you**', 'they'], ['backups', '**you**', 'they make them, **you** test them'], ['who may get in', '**you**', '**you**'], ['your data', '**you**', '**you**']),
        'This is called **shared responsibility**. Look at the last two lines. They never go away, however much you pay.',
      ),
      sort('The bakery has rented a **machine** with Linux. Whose job is it?', { 'The provider': ['A disk in the data center has died', 'The power is out in the whole street'], You: ['openssl has a hole, and there is an update', 'Somebody who has left still has a key', 'The database can be reached from everywhere'] }, 'Everything below Linux is theirs, everything from Linux on is yours. The rented machine does not update itself.'),
      note(
        'A note for the newborn',
        'A new machine is there in two minutes, and it is as empty as all new machines. You can give it a note that it reads at its very first start. That is called **cloud-init**:',
        raw('yaml', `#cloud-config
hostname: web4
timezone: Asia/Manila

users:
  - name: ana
    groups: sudo
    shell: /bin/bash
    ssh_authorized_keys:
      - ssh-ed25519 AAAAC3Nz… ana@laptop

packages:
  - nginx

runcmd:
  - systemctl enable --now nginx`, { file: 'web4.yml' }),
        'The first line has to look exactly like that. The note is read **only once**: whoever changes it later changes nothing. If something is missing, look into `/var/log/cloud-init-output.log`. And from here on, Ansible takes over.',
      ),
      fillraw('A note for the new test machine: Ben can sign in with his key, PostgreSQL is installed, and its service is running.', 'yaml', `[[#cloud-config|#!/bin/bash|# test1]]
hostname: test1

users:
  - name: ben
    groups: sudo
    shell: /bin/bash
    [[ssh_authorized_keys|password|known_hosts]]:
      - ssh-ed25519 AAAAC3Nz… ben@laptop

[[packages|users|files]]:
  - postgresql

[[runcmd|hostname|cron]]:
  - systemctl enable --now postgresql`, 'packages come before runcmd, whatever the order in the file. Without the first line, the rest is not read at all, and the only complaint stands in a log.', { file: 'test1.yml' }),
      note('The meter is running', 'You pay by the hour, like for a taxi that waits in front of the door. A month has about **730 hours**. So take the price for one hour, times 730, times the number of machines.', bill),
      value('The test machine costs ₱6 an hour. It is only needed on 22 working days, for 10 hours. How many pesos do you **save** in a month of 730 hours, if it is off the rest of the time?', 3060, 'Always on: 6 × 730 = 4,380. Only when needed: 6 × 220 = 1,320. The difference is ₱3,060, for one line in a timer. The disk goes on costing a little, also when the machine is off.'),
      note(
        'What nobody switches off',
        'After a year, a third of the bill is for things that nobody needs any more:',
        list('the machine for a test in March', 'the disk of a machine that is long gone', 'two years of snapshots', 'public addresses: each one costs, too', 'data that goes **out**. Coming in is free, going out is not'),
        'Nobody dares to delete them, because nobody knows whose they are. So everything gets a label when it is made, a **tag**:',
        raw('txt', `Name    test-prices
owner   ben
for     the new prices
until   2026-07-31`),
        'Without an owner and an end, nothing is made. And on the first day, you set an alarm for the bill, at half of what you expect.',
      ),
      cli('The bill has doubled. `machines.csv` has all machines: name, owner, end, and price per hour. Write the names of those **without an owner** into `nobody.txt`. And into `cost.txt`, what these cost together in a month of 730 hours.', linux({
        files: { '~/machines.csv': 'name,owner,until,per_hour\nweb1,ana,,6\nweb2,ana,,6\ndb1,ben,,14\ntest-prices,ben,2026-03-31,6\ngpu-try,,,92\nold-shop,,,14\n' },
        goals: [['Both names are found', 'sort nobody.txt | paste -sd, -', '^gpu-try,old-shop$'], ['You know what they cost', 'cat cost.txt', '^77380(\\.0+)?$']],
        way: `column -s, -t machines.csv
awk -F, '$2 == ""' machines.csv
awk -F, '$2 == "" { print $1 }' machines.csv > nobody.txt
awk -F, '$2 == "" { sum += $4 * 730 } END { print sum }' machines.csv > cost.txt
cat nobody.txt cost.txt`,
      }), '₱77,380 a month for two machines that nobody knows. Switch them off first, and wait for two weeks. If nobody calls, take a snapshot, and delete them. And test-prices should have been gone since March.'),
      note(
        'The right size, the right price',
        'Everybody rents too big, just to be safe. After two weeks you look: the processor is at 4 %, the memory at 20 %. Then you take half of it. In your cupboard that would be a new server. Here it is a restart.',
        table(['You pay', 'Good for'], ['by the hour', 'everything new, and tests'], ['for 1 or 3 years', 'what always runs. At least a quarter cheaper'], ['**spot**: what is left over', 'work that may be interrupted. Very cheap, but they may take the machine back, two minutes after telling you, or even less']),
        'Instead of bigger, it can also be **more**: two small machines behind a load balancer, at noon four, at night one. That is called **autoscaling**. It only works if nothing important lies on a single machine.',
      ),
      match('How do you pay for it?', { 'The database, day and night, for years': 'for 3 years in advance', 'Making 4,000 cake pictures smaller, tonight or tomorrow': 'spot', 'Trying out a new version until Friday': 'by the hour' }, 'If the spot machine goes away after half of the pictures, another one does the rest. A database would not like that at all.'),
      note(
        'Where does it stand?',
        'A **region** is a city, for example Singapore. In it there are several **zones**: houses with a power supply of their own, some kilometers apart. The more you want to survive, the more it costs:',
        table(['If this dies', 'you need'], ['a machine', 'a second one'], ['a zone', 'the second one in another zone'], ['a region', 'a copy in another city'], ['your whole account', 'a copy at somebody else’s']),
        'Ask the owner how long the bakery may stand still, and only then decide. By the way: the data of the customers may lie in Singapore. The one who is responsible for it is still the bakery. That is what the Data Privacy Act says, RA 10173.',
      ),
      pick('Both web servers are in zone a, behind a load balancer. The power fails in this zone. What do the customers see?', ['Nothing works any more', 'Everything works, only slower', 'The orders go to web2', 'The load balancer starts a third one'], 'Two machines in the same house are one machine. You have paid for two, and only bought peace of mind.'),
      note(
        'Written, not clicked',
        'You know this from Networking 2: what you rent stands in a file. The program for it is called Terraform, or **OpenTofu**, its open twin. Before it does anything, it shows a plan. A little shortened:',
        raw('txt', `$ tofu plan

  ~ server "web1"
    size: "medium" -> "small"

-/+ database "orders"
    zone: "a" -> "b"
    # forces replacement

Plan: 1 to add, 1 to change,
      1 to destroy.`),
        table(['Sign', 'It means'], ['`+`', 'is made'], ['`~`', 'is changed, and stays'], ['`-`', 'is **deleted**'], ['`-/+`', 'is **deleted**, and an empty one is made']),
        'Read it once more. Somebody only wanted to move the database into another zone. This plan throws it away, with all orders.',
      ),
      pick('You only wanted to **add** one server. The plan says: `Plan: 1 to add, 0 to change, 1 to destroy`. What do you do?', ['Say no, and look for what is to be destroyed', 'Say yes, one in and one out is fine', 'Say yes, and restore it afterwards', 'Run it again, until it says 0'], 'Reading takes a minute. For the most important things there is a switch, `prevent_destroy`. Then the program refuses to delete them at all.'),
      note(
        'Who may do what?',
        'Whoever gets into your cloud account has everything: all machines, all backups, and the credit card. So:',
        list('The first account, **root**: a long password, a second factor, into the safe. For every day, nobody uses it', 'People have accounts of their own, and only the rights that they need', 'Programs get a **role**, not a key. A key in a file gets lost sooner or later', 'The backups lie in a second account, and the first one may not delete them'),
        'If a key lands in an open Git folder, robots find it within minutes. The next morning, 200 machines are digging for coins somewhere, on your bill.',
      ),
      sort('A good idea?', { 'Good': ['The shop has a role that may only write into the folder `pictures`', 'Joy signs in with her own account, and her phone'], 'Bad': ['Everybody uses root, the password hangs in the kitchen', 'The key of the cloud stands in `config.js`', 'The folder with the invoices is public, so that the accountant gets in'] }, 'For the accountant there is a link that ends after a day. Most leaks in the cloud were no attack at all, but an open folder.'),
      note(
        'Do it yourself, or rent it?',
        'You could run the database on a machine of your own, or rent a finished one:',
        table(['Your own', 'Rented'], ['about half the price', 'updates and copies are made for you'], ['you may change everything', 'you may change what they allow'], ['at 3 AM, **your** phone rings', 'at 3 AM, theirs']),
        'So the question is not only what it costs, but what your nights are worth.',
        'And before you move in, ask how you get **out** again. What is the same everywhere, you can take with you: Linux, PostgreSQL, containers. What only exists at this provider, you will have to write again.',
        key('The cloud takes the screwdriver away from you, but not the responsibility. And the meter is running, also when nobody is looking.'),
      ),
    ],
    ['Everything from Linux on is yours: updates, rights, data.', 'cloud-init is read once, at the first start.', 'Price per hour × 730 × number of machines.', 'No machine without an owner and an end. And an alarm for the bill.', 'Two machines in one zone are one machine.', '`-/+` in a plan means: gone, and an empty new one.', 'Root into the safe, roles instead of keys, backups in another account.'],
    [monthly, whose, planSign, pick('You change the cloud-init note of a machine that has been running for a week, and restart it. What happens?', ['Nothing, it is only read at the first start', 'All changes are made', 'The machine is set up anew', 'It does not start any more'], 'For everything after the birth, there is Ansible.')],
  ),
  /* ----------------------------------------------------------- 15 */
  lesson(
    'When it breaks at night',
    'Stay calm, first help the customers, then repair, and learn from it without looking for somebody to blame.',
    [
      note(
        'The first minute',
        '2:41. The phone rings: “Orders fail!” Your heart beats, and your fingers want to type something. Not yet:',
        steps('**Say that you have it.** Press the button, or write it to the team. Otherwise two people repair against each other', '**Is it true?** Look at the page yourself, on your phone, without the network of the office', '**How bad is it?** Everybody, or one branch? Ordering, or only the pictures?', '**What has changed?** An update, a new version, a setting?'),
        'The last question is the best one. At Google they once counted: about 70 % of all breakdowns came from a change. What nobody touches rarely breaks at 2:41.',
      ),
      order('2:41, orders fail. The first ten minutes, in which order?', ['Say that you have it', 'Look for yourself whether it is true', 'Find out whom it hits, and how many', 'Look for what has changed in the last hours', 'Take this change back', 'Write to the branches that it works again'], 'You do not even know the reason yet. But if the new version came at 2:30 and the trouble at 2:35, you know enough.'),
      note(
        'Soften, then repair',
        'When a house is on fire, nobody looks for the match first. It is the same here. First, the customers must be able to order again. **Why** it happened, you find out in daylight.',
        table(['Soften, now', 'Repair, tomorrow'], ['back to the old version', 'find the mistake in the new one'], ['switch off the pictures', 'make the pictures faster'], ['send everybody to web2', 'repair web1'], ['restart the program', 'find out why it eats the memory']),
        'Only one thing before you restart: keep what you will need tomorrow. Copy the log, the list of processes, the state of the disk. A restart wipes away all traces.',
      ),
      sort('3 AM. What do you do now, and what in the morning?', { Now: ['Take yesterday’s version back', 'Put up a page: “Please call your branch”', 'Copy the log to your laptop'], 'In the morning': ['Find out why the new version loses orders', 'Write a test that would have found it', 'Change the plan for new versions'] }, 'At 3 AM you are about as clever as after some beers. So do only what is well practiced, and nothing new.'),
      note('Search in halves', 'Whoever searches from left to right has to test everything. Whoever begins in the **middle** gets rid of half of it with every question. That still works when you are too tired to think:', halves),
      cli('3:05. `web1/health` says ok, but `web1/api/orders` shows an error. Yesterday evening, somebody worked on the firewall of **db1**. Find the place where it stops, and repair it: web1 has to get to the database, port 5432, and nobody else.', linux({
        ...fromLaptop({
          web1: machine(11, { users: { shop: [] }, services: { nginx: NGINX }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT, '/etc/nginx/conf.d/shop.conf': SHOP_SITE.replace('server_name luna.example', 'server_name luna.example web1') }, programs: { [SHOP]: { ...SHOP_RUNS, calls: { '/api/orders': 'db1:5432' }, web: { ...SHOP_RUNS.web, '/api/orders': '[{"no":812,"what":"ube cake"}]\n' } } } }),
          db1: machine(20, { services: { postgresql: { about: 'PostgreSQL RDBMS', port: 5432, at: '10.0.5.20' } } }),
        }),
        start: `${keysOn('web1', 'db1')}; ssh web1 'sudo systemctl enable --now shop'; ssh db1 'sudo ufw allow ssh; sudo ufw --force enable'`,
        goals: [['The orders are there again', 'curl -s web1/api/orders', 'ube cake'], ['Your laptop does not get to the database', 'nc -zv -w 2 db1 5432', 'timed out'], ['The firewall is still on', 'ssh db1 sudo ufw status', '^Status: active']],
        way: `curl web1/health
curl web1/api/orders
ssh web1 'journalctl -u shop -n 3 --no-pager'
ssh web1 'nc -zv -w 3 db1 5432'
ssh db1 'sudo ufw status numbered'
ssh db1 'sudo ufw allow from 10.0.5.11 to any port 5432 proto tcp'
curl web1/api/orders`,
      }), '`nc -zv` knocks at a port. **refused** means: the machine is there, but nobody at this door. **timed out** means: a wall in between. That is why you looked at the firewall, and not at PostgreSQL.'),
      note(
        'Three hats',
        'As soon as there are two of you, everybody gets a hat:',
        table(['Hat', 'Does', 'Does not'], ['**lead**', 'has the whole picture, decides, asks every 15 minutes', 'touch the keyboard'], ['**repair**', 'looks, types, says what he is doing', 'answer the phone'], ['**tell**', 'writes to the team, the branches, the customers', 'guess']),
        'Without hats, five people look into the same log, and nobody has told the owner anything. If you are alone, you wear all three, one after the other: twenty minutes of repairing, two minutes of telling.',
      ),
      match('Who says what?', { '“We take version 1.4 back. Any reasons against it?”': 'the one who leads', '“The log is full of timeouts to db1.”': 'the one who repairs', '“Ordering does not work since 2:35. Next news at 3:15.”': 'the one who tells' }, 'The question “any reasons against it?” is a good one. Asked like this, somebody dares to say: yes, the old version does not know the new prices.'),
      note(
        'What the customers want to know',
        'They do not want to know what a connection pool is. They want three things: what does not work, what they can do instead, and when they hear from you again.',
        raw('txt', `Ordering on our page does not work
at the moment. Please call your
branch, we take your order by phone.
Our next news: 3:15.`),
        'Write it early, even if you do not know the reason yet. And write again at 3:15, also when there is nothing new. Whoever is silent has lost, whoever guesses, too: “in five minutes” is nearly always wrong.',
      ),
      pick('2:50. You do not know the reason yet. Which message goes to the branches?', ['Online orders have been failing since 2:35. Please take them by phone. Next news at 3:15', 'We have some technical problems and ask for your patience', 'It is probably the database. It should work in five minutes', 'Ben has broken something, we are working on it'], 'What, since when, what to do, when more. The second one says nothing, the third one guesses, and the fourth one costs you a colleague.'),
      note(
        'Write it down while it happens',
        'A line with the time for everything that you see or do. In the morning, nobody remembers the order any more:',
        raw('txt', `02:35  first order fails
02:41  alarm. Ana takes it
02:46  /health ok, /api/orders 500
02:52  shop: ETIMEDOUT to db1
02:58  db1: firewall on since 18:10
03:01  rule for web1. Orders work
03:20  50 orders fine. Over`, { file: 'night.txt' }),
        'Look at 02:58: the firewall had been on for eight hours. Why did it only hurt at 2:35? Because a firewall lets old connections live. At 2:30 the shop is restarted every night, and then it needed **new** ones.',
      ),
      value('For how many minutes could the customers not order that night?', 26, 'From 02:35 to 03:01. For the first 6 minutes nobody knew it. These two numbers belong into the report: how long until somebody noticed, and how long until it worked again.'),
      note(
        'The morning after',
        'The next day you write a page together, the **postmortem**: what happened, how long, whom it hit, why, and what we change. It has one rule: **nobody is to blame**. “Ben forgot the rule” is no reason. People forget things every day. Why could one forgotten rule stop the whole shop?',
        'Ask **why** until you arrive at something that you can change:',
        steps('Why could nobody order? The shop did not reach the database', 'Why? The firewall had no rule for it', 'Why? It was switched on by hand', 'Why by hand? The firewall does not stand in the playbook', 'And why did nobody notice for eight hours? Nobody tested a new connection'),
        'If you punish the one who tells you about his mistake, you will never hear about the next one.',
      ),
      sort('Which of these really helps the next time?', { 'Helps': ['The rules of the firewall come into the playbook', 'Every minute, a robot places a test order', 'After each change at db1, the shop is restarted in daylight'], 'Does not help': ['Ben has to be more careful', 'A mail to everybody: “Please test everything!”'] }, 'What only lives in the heads is gone in three weeks. What helps is what works by itself. And each point gets a name and a date, otherwise it stays a wish.'),
      note(
        'A page for each alarm',
        'Every alarm has a page that is called the **runbook**. It is written for somebody at 3 AM, with one eye open:',
        raw('txt', `# Orders fail

What it means: more than 5 % of the
orders of the last 5 minutes failed.

1. Is it true?  luna.example/order
2. New version today?  Take it back:
   /srv/shop/back.sh
3. db1 there?  nc -zv -w 3 db1 5432
4. After 30 minutes: call Ben`, { file: 'orders-fail.md' }),
        'If a step can be typed, it can also be a script. And try it out **in daylight**: once every three months, switch something off on purpose, on a Tuesday at ten, with everybody there. This is called a **game day**. The first one is always embarrassing.',
      ),
      note(
        'Sleep is a part of the system',
        list('One week each, and a second person behind you, in case you do not hear it', 'Whoever was up at night comes later the next day', 'More than two alarms a week at night? Then the alarms are wrong, not the people', 'On Monday you hand over: what happened, what is still open, what looks strange'),
        'A tired administrator is the most dangerous thing in the server room. He has all the rights, and types very fast.',
        key('Say that you have it. First help the customers, then repair. And in the morning, ask what was wrong with the system, not with the people.'),
      ),
    ],
    ['Say that you have it, before you do anything else.', 'What has changed? That is the best question.', 'Soften now, repair in daylight. Save the log before you restart.', 'Search in halves. refused: nobody there. timed out: a wall.', 'Lead, repair, tell: three hats.', 'Message: what, since when, what to do instead, when more.', 'Postmortem: why, five times, and nobody is to blame.'],
    [howLong, whichHat, realReason, pick('`nc -zv db1 5432` says **Connection refused**. What do you know now?', ['db1 is there, but nobody listens at this port', 'A firewall is in between', 'db1 is switched off', 'The password is wrong'], 'Somebody has answered, and has said no. A wall would not say anything at all, and you would wait until the time is up.')],
  ),
  /* ----------------------------------------------------- the last lab */
  lab(
    'Monday, 8 a.m.',
    'You come back from the weekend. The coffee is still hot, and five notes lie on your table.',
    note(
      'Five notes',
      raw('txt', `1  Cubao: receipts do not print
2  NOBODY can order online!!
3  Joy is back today, cannot
   sign in
4  bak1: the disk is 99 % full
5  Ben: second screen for me?`),
      'They lie there in the order in which they came. You do not work in that order. You ask for each one: **whom** does it stop, and does it get **worse** while it waits?',
    ),
    order('In which order do you work?', ['Nobody can order online', 'The disk of bak1 is nearly full', 'In Cubao, no receipts', 'Joy cannot sign in', 'A second screen for Ben'], 'Orders are money, every minute. The full disk hurts nobody yet, but tonight there would be no backup. Cubao can write receipts by hand, and Joy can have a coffee. And to all five you say right away when it is their turn.'),
    cli('Note 2. On Friday evening, Ben brought a new version to web1. Since then, the order page shows 502. Find the reason, and get the shop running again. Its settings contain a password, so not everybody may read them.', linux({
      ...on('web1', {
        users: { shop: [] },
        services: { nginx: NGINX },
        files: { ...SHOP_FILES, '/srv/shop/config.json': '{ "db": "db1", "password": "halo-halo-4-ever" }\n', '/etc/systemd/system/shop.service': SHOP_UNIT, '/etc/nginx/conf.d/shop.conf': SHOP_SITE.replace('server_name luna.example', 'server_name luna.example web1') },
        programs: { [SHOP]: { ...SHOP_RUNS, needs: { '/srv/shop/config.json': "Error: EACCES: permission denied, open '/srv/shop/config.json'" } } },
        start: 'sudo chmod 600 /srv/shop/config.json; sudo systemctl enable --now shop',
      }),
      goals: [['The order page is back', 'curl -s web1', 'Panaderya Luna'], ['The shop runs as a service', 'systemctl is-active shop', '^active$'], ['Others may not read the password', "stat -c '%a' /srv/shop/config.json", '^[4-7][0-7]0$']],
      way: `curl web1
systemctl status shop
journalctl -u shop -n 4 --no-pager
ls -l /srv/shop
sudo chown shop: /srv/shop/config.json
sudo systemctl restart shop
curl web1`,
    }), 'Ben has copied the file as root, with 600. So only root can read it, and the shop runs as `shop`. The rights were strict enough, only the owner was wrong. `chmod 644` would have helped, too, and would have shown the password to everybody on the machine.'),
    pick('8:20, the shop is running. What do you write to the branches?', ['Ordering online works again since 8:17. It was broken since Friday evening. Please call customers who complained. We make sure that we notice it earlier', 'It works again. Sorry', 'It was only the rights of a file, chown shop: did it', 'Everything is fine, there was never a problem'], 'What works again, since when it was broken, what they should do, and what you change. By the way: a whole weekend. That is the real problem here, not the owner of a file.'),
    cli('Note 4. bak1 has 40 GB, and you had calculated that it would be enough until 2028. Look at what lies in `/srv/backup`, and find out why. Repair the job, so that it runs **once** a night, at 2:00. Of today, only the first copy stays, the one from 02-00.', linux({
      ...on('bak1', {
        user: 'vault',
        disk: [40, 38],
        files: { '/usr/local/bin/backup.sh': '#!/usr/bin/env bash\nset -euo pipefail\ntar -czf "/srv/backup/shop-$(date +%F-%H-%M).tar.gz" -C /srv/shop .\n' },
        big: Object.fromEntries(['2026-05-30-02-00', '2026-05-31-02-00', ...Array.from({ length: 60 }, (_, i) => `2026-06-01-02-${String(i).padStart(2, '0')}`)].map((t) => [`/srv/backup/shop-${t}.tar.gz`, '350M'])),
        start: "sudo chown -R vault: /srv/backup; echo '* 2 * * * /usr/local/bin/backup.sh' | crontab -",
      }),
      goals: [['Once a night, at 2:00', 'crontab -l', '^0 2 \\* \\* \\* /usr/local/bin/backup\\.sh$'], ['The copies of the other nights are still there', 'ls /srv/backup', '05-30-02-00[\\s\\S]*05-31-02-00'], ['Of today, only the first one', 'ls /srv/backup | grep -c 2026-06-01', '^1$'], ['The disk has room again', "df --output=pcent / | tail -1 | tr -dc '0-9'", '^[1-6][0-9]$']],
      way: `df -h /
ls /srv/backup | wc -l
ls /srv/backup | head -6
crontab -l
crontab -l | sed 's/^\\* 2/0 2/' | crontab -
rm /srv/backup/shop-2026-06-01-02-{01..59}.tar.gz
crontab -l
df -h /`,
    }), 'A star in the first field: every minute from 2:00 to 2:59, so 60 copies each night. Somebody has changed the line on Sunday. In the playbook, with the module `cron`, that could not have happened: the next run would have put it right.'),
    cli('Note 1. The receipts of all branches go through the print service of **FS1**. Look at what is wrong with it, and repair it, so that it also survives the next restart.', windows({
      oops: true,
      ...winOn('FS1', { services: { Spooler: { title: 'Print Spooler', start: 'Disabled', on: false }, LunaSync: { title: 'Luna Price Sync', start: 'Automatic' } } }),
      goals: [['It is running', '(Get-Service Spooler).Status', '^Running$'], ['It starts with the machine', '(Get-Service Spooler).StartType', '^Automatic$']],
      way: `Get-Service | Where-Object Status -eq Stopped
Start-Service Spooler
Get-Service Spooler | Select-Object Name, Status, StartType
Set-Service Spooler -StartupType Automatic
Start-Service Spooler
Get-Service Spooler`,
    }), 'Remember: on servers that do not print, one switches this service off. Somebody did that on Friday, on **all** servers, also on the one that prints. A good idea, one machine too many.'),
    cli('Note 3. Joy is back from parental leave. Her account is switched off, and the personnel office has confirmed that she is really back. She no longer works in Sales, but in the **Office**: move her there, take her out of `G-Sales`, and switch her on.', windows({
      ...winOn('DC1', { ad: { ...AD, users: { ...AD.users, joy: { name: 'Joy Dizon', ou: 'Staff/Sales', dept: 'Sales', title: 'Cashier', off: true, last: '2026-02-27 17:31' } } } }),
      goals: [['Joy is switched on', '(Get-ADUser joy).Enabled', '^True$'], ['She lies in the OU Office', '(Get-ADUser joy).DistinguishedName', 'OU=Office'], ['She does not belong to Sales any more', '(Get-ADGroupMember G-Sales | Where-Object SamAccountName -eq joy).Count', '^0?$']],
      way: `Get-ADUser joy -Properties Department, LastLogonDate | Select-Object Name, Enabled, LastLogonDate
Get-ADPrincipalGroupMembership joy | Select-Object Name
Get-ADUser joy | Move-ADObject -TargetPath 'OU=Office,OU=Staff,DC=luna,DC=example'
Set-ADUser joy -Department Office -ChangePasswordAtLogon $true
Remove-ADGroupMember G-Sales -Members joy -Confirm:$false
Enable-ADAccount joy
Get-ADUser joy`,
    }), 'Who changes the department keeps the old rights surprisingly often. After ten years in five departments, somebody may do everything, and nobody has ever decided that. So with every move: what does she need, and what does she **not** need any more?'),
    note(
      'What the morning has in common',
      'It is 10:15. All four things work. Now comes the part that most people leave out: you look at the four together.',
      table(['What was broken', 'What was done on Friday'], ['order page', 'a new version, by hand, in the evening'], ['backups', 'a line in the crontab, by hand'], ['receipts', 'a service switched off, on all servers'], ['Joy', 'nothing. That was simply her first day']),
      'Three of four came from a change by hand, on a Friday, without anybody looking at it afterwards. The computers were not the problem.',
    ),
    sort('What do you suggest in the meeting at eleven?', { 'Yes, this helps': ['New versions go through the playbook, with one server first', 'No changes on Friday afternoon', 'Every five minutes, a robot opens the order page, and rings if it is broken'], 'No': ['Ben may not touch any server any more', 'Everybody promises to be careful'] }, 'If only one person may change things, everything stands still when he is on holiday. The three others cost half a day together, and work also in ten years.'),
    note(
      'And note 5?',
      'Ben gets his second screen. He has found out this morning, all by himself, that a file copied by root belongs to root. And whoever sees two logs next to each other finds the mistake faster.',
      key('First what hurts the most, then what gets worse. And when everything works again, ask what the four things have in common.'),
    ),
  ),
];
