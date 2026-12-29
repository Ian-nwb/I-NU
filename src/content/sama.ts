/** Systems Administration and Maintenance, first part: a strange server, keys, people, services, and scripts that one can trust. */
import { sequence } from './draw.ts';
import { fromLaptop, keysOn, machine, NGINX, on, SHOP, SHOP_FILES, SHOP_RUNS, SHOP_UNIT } from './luna.ts';
import { nines } from './toys/sam.ts';
import { asks, careful, cli, fillraw, graph, int, key, lesson, linux, list, match, note, one, order, pick, raw, said, shell, sort, steps, table, value, type Maker } from './types.ts';

/* ------------------------------------------------ questions with other numbers each time */

const loadOf: Maker = (r) => {
  const cores = one(r, [2, 4, 8]);
  const busy = r() < 0.5;
  const now = busy ? cores * int(r, 2, 4) + 0.3 : (cores * int(r, 2, 7)) / 10;
  const worse = r() < 0.5;
  const [a, b, c] = worse ? [now, now * 0.6, now * 0.3] : [now, now * 1.4, now * 1.9];
  const right = busy ? (worse ? 'Too much work, and it is getting worse' : 'Too much work, but it is calming down') : worse ? 'Enough room, but the work is growing' : 'Enough room, and it is getting quieter';
  const all = ['Too much work, and it is getting worse', 'Too much work, but it is calming down', 'Enough room, but the work is growing', 'Enough room, and it is getting quieter'];
  return pick(
    `\`nproc\` says ${cores}. The load average is **${a.toFixed(1)}, ${b.toFixed(1)}, ${c.toFixed(1)}**. What do you see?`,
    [right, ...all.filter((x) => x !== right)],
    `The first number is the last minute, and there are ${cores} cores for it. The last number is the average of 15 minutes: a ${worse ? 'smaller' : 'bigger'} one means that it was ${worse ? 'quieter' : 'worse'} before.`,
  );
};
const promise: Maker = (r) => {
  const [p, text] = one(r, [[99, '99 %'], [99.5, '99.5 %'], [99.9, '99.9 %'], [99.8, '99.8 %']] as const);
  const min = Math.round((100 - p) * 432);
  return value(`You promise ${text}. How many minutes may it be broken in a month of 30 days? Round to whole minutes.`, min, `A month of 30 days has 43,200 minutes. ${(100 - p).toFixed(1)} % of that is ${min.toLocaleString('en-US')}.`);
};
const ticket: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['No branch can take orders. It is Saturday, 6 AM', 'P1: now', 'Everybody is hit, and every minute costs money.'],
    ['The printer in Iloilo prints everything twice', 'P3: this week', 'One branch, and the receipts do come out. It costs paper.'],
    ['The new cashier in Cebu cannot sign in. The other two can', 'P2: today', 'One person cannot work at all. But the shop goes on.'],
    ['The owner would like the background of the login page in pink', 'P4: when it fits', 'A wish. Nothing is broken, apart from the taste.'],
    ['Payments by phone fail in all branches. Cash works', 'P1: now', 'There is a detour, but most customers do not carry cash any more, and it hits everybody.'],
  ] as const);
  return pick(`${text}. Which priority?`, [right, ...['P1: now', 'P2: today', 'P3: this week', 'P4: when it fits'].filter((x) => x !== right)], why);
};
const keyRights: Maker = (r) => {
  const [what, right, why] = one(r, [
    ['the private key `~/.ssh/id_ed25519`', '600', 'Only you may read it, and only you may change it. With more, ssh refuses to use it.'],
    ['the folder `~/.ssh`', '700', 'A folder needs the x, otherwise you cannot go in. For you alone.'],
    ['the list `~/.ssh/authorized_keys` on the server', '600', 'Whoever could write into it could let himself in. So sshd does not trust it with more rights.'],
  ] as const);
  return pick(`Which rights does ${what} get?`, [right, ...['600', '700', '644', '777'].filter((x) => x !== right)], why);
};
const whichHalf: Maker = (r) => {
  const [what, good, why] = one(r, [
    ['`id_ed25519.pub`, by mail to the admin', true, 'The public half may be read by everybody. That is why it is called public.'],
    ['`id_ed25519`, by mail to the admin', false, 'The private half never leaves the machine on which it was born. If you sent it, make a new pair.'],
    ['`id_ed25519`, into a shared folder, as a backup', false, 'There it can be copied by everybody who gets into the folder. A new key costs one minute.'],
    ['`id_ed25519.pub`, into a public Git repository', true, 'GitHub even shows the public keys of all users. Nobody can do anything with them.'],
  ] as const);
  return pick(`${what}: may you do that?`, good ? ['Yes, it is the public half', 'No, it is the private half', 'Only with a password'] : ['No, it is the private half', 'Yes, it is the public half', 'Only with a password'], why);
};

const whoIsThat: Maker = (r) => {
  const n = int(r, 1001, 1019);
  const p = int(r, 990, 998);
  const [line, right, why] = one(r, [
    [`ana:x:${n}:${n}:Ana:/home/ana:/bin/bash`, 'A person who may sign in', `${n} is above 1000, and there is a real shell at the end.`],
    [`stats:x:${p}:${p}::/srv/stats:/usr/sbin/nologin`, 'A program that nobody can sign in with', `${p} is below 1000, and nologin shows everybody the door.`],
    [`toor:x:0:0::/root:/bin/bash`, 'root, under another name', 'The number is 0. Linux only looks at the number, so this account may do everything.'],
  ] as const);
  return pick(`\`${line}\`. Who is that?`, [right, ...['A person who may sign in', 'A program that nobody can sign in with', 'root, under another name'].filter((x) => x !== right)], why);
};
const whoseFile: Maker = (r) => {
  const who = one(r, ['ben', 'joy', 'lia']);
  const group = one(r, ['bakers', 'drivers', 'sales']);
  const two = r() < 0.5;
  return pick(`A folder belongs to the group \`${group}\` and has the rights \`${two ? '2770' : '770'}\`. ${who[0]!.toUpperCase()}${who.slice(1)} makes a new file in it. To which group does the file belong?`, two ? [group, who, 'root', 'nobody'] : [who, group, 'root', 'nobody'], two ? 'The 2 in front: everything that is made in here belongs to the group of the folder.' : 'Without the 2 in front, a new file belongs to the group of the one who has made it.');
};
const statusNumber: Maker = (r) => {
  const all = [['217/USER', 'The user in the unit does not exist'], ['200/CHDIR', 'The folder in the unit does not exist'], ['203/EXEC', 'The program does not exist, or may not be started'], ['1/FAILURE', 'The program was started, and gave up by itself']] as const;
  const [code, right] = one(r, all);
  return pick(`\`systemctl status\` says \`status=${code}\`. What is wrong?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right)], code === '1/FAILURE' ? 'Small numbers come from the program. Its own lines in the journal say why.' : 'From 200 on, the number comes from systemd. Your program has not even been started.');
};
const restartOr: Maker = (r) => {
  const [rule, what, up, why] = one(r, [
    ['on-failure', 'ends in order, with the number 0', false, 'on-failure only helps after a mistake. 0 is none.'],
    ['on-failure', 'is shot by the kernel, because there is no memory left', true, 'Being shot is a failure.'],
    ['always', 'ends in order, with the number 0', true, 'always means always.'],
    ['always', 'is stopped with `systemctl stop`', false, 'If you stop it yourself, systemd respects that. Always.'],
    ['no', 'crashes with the number 1', false, 'no is also what counts if you write nothing at all.'],
  ] as const);
  return pick(`\`Restart=${rule}\`. The program ${what}. Does systemd start it again?`, up ? ['Yes', 'No'] : ['No', 'Yes'], why);
};
const whichSwitch: Maker = (r) => {
  const all = [['-e', 'a command fails, for example `cp`'], ['-u', 'the name of a variable has a typing mistake'], ['-o pipefail', '`cat missing.csv | sort` fails at its first part']] as const;
  const [right, when] = one(r, all);
  return pick(`Which part of \`set -euo pipefail\` stops the script when ${when}?`, [`\`${right}\``, ...all.map((x) => `\`${x[0]}\``).filter((x) => x !== `\`${right}\``)], 'e is for errors, u for unset names, and pipefail looks at every part of a pipe.');
};

export const SAMA = [
  /* ------------------------------------------------------------------------------------------ 1 */
  lesson(
    'The job that nobody sees',
    'take a first look at a strange server without breaking anything, and know what to do first',
    [
      note(
        'Nobody says thank you for light',
        'When the light is on, nobody calls the electric company. When it is off, everybody does. That is your new job.',
        'A **system administrator** makes sure that computers do what other people need them for. If you do it well, it looks as if you did nothing at all. If you do it badly, the whole company knows your name before lunch.',
        list('People: who may sign in, and what may they do?', 'Services: what has to run, day and night?', 'Updates, backups, certificates: everything that has a date', 'Watching, and repairing, also at hours at which others sleep'),
        'You need this as a developer, too. One day your program leaves your laptop, and then it lives with somebody like you.',
      ),
      note(
        'Panaderya Luna',
        'Our customer for this subject. A bakery with a main branch in Quezon City, and others in Cebu, Iloilo and Davao. Since last year, you can order your pan de sal by phone, ready at 6 AM.',
        'Kuya Boy built all of it, alone. Last Friday he flew to Dubai. He left three servers, a napkin with passwords, and one sentence: “It runs. Just do not touch it.”',
        graph([['p', 'Phones of the customers', 0.5, 0, 'gold'], ['w', 'web1\n---\nthe order page', 0.5, 1.4, 'blue'], ['d', 'db1\n---\nthe orders', 0, 2.8], ['b', 'bak1\n---\nthe backups', 1, 2.8]], [['p', 'w'], ['w', 'd'], ['d', 'b'], ['w', 'b']]),
        'You are the new Kuya Boy. It is Monday, 9 AM.',
      ),
      note(
        'The first five minutes',
        'You sign in on a machine that you have never seen. Do not repair anything. **Look.** These commands only read. They cannot break anything.',
        shell(`hostname
uptime
df -h /
free -h
systemctl --failed
ss -tln`, on('web1', { disk: [40, 30], services: { nginx: NGINX, shop: { about: 'Order page', port: 3000, at: '127.0.0.1' }, printer: { about: 'Prints the orders', conf: '/etc/printer.conf', bad: '^to = nowhere' } }, files: { '/etc/printer.conf': 'to = nowhere\n' } })),
        table(['Command', 'What it answers'], ['`uptime`', 'since when is it running, and how busy is it?'], ['`df -h`', 'how full is the disk?'], ['`free -h`', 'is there memory left? Look at **available**, not at free'], ['`systemctl --failed`', 'which service should run, and does not?'], ['`ss -tln`', 'who is waiting for visitors, and on which port?'], ['`last`', 'who was here lately?']),
        'The column “free” scares every beginner. Linux uses memory that nobody needs for copies of files, and gives it back at once when somebody asks. That is why only “available” counts.',
      ),
      cli('Kuya Boy says: “It runs.” Look for yourself. Write three lines into `~/web1.txt`: the name of the service that has failed, how full the disk is (like `50%`), and the port that is neither 22 nor 80.', linux({
        ...on('web1', { disk: [40, 35], users: { boy: ['sudo'] }, services: { nginx: NGINX, stats: { about: 'Statistics from last year', port: 9000 }, mailer: { about: 'Sends the receipts', conf: '/etc/mailer.conf', bad: '^port = [a-z]' } }, files: { '/etc/mailer.conf': 'port = smtp\n' } }),
        goals: [['The broken service stands there', 'cat ~/web1.txt', 'mailer'], ['How full the disk is', 'cat ~/web1.txt', '92 ?%'], ['The strange port', 'cat ~/web1.txt', '\\b9000\\b']],
        way: `systemctl --failed
df -h /
ss -tln
printf 'mailer\\n92%%\\n9000\\n' > web1.txt
cat web1.txt`,
      }), 'No receipts since who knows when, a disk that is almost full, and a program from last year that talks to the whole world. “It runs” only meant: nobody has called yet.'),
      note(
        'How busy is it?',
        '`load average: 0.15, 0.10, 0.08`. Three numbers: the average of the last minute, the last 5, and the last 15 minutes. They count how many processes were computing or **waiting for their turn**, and on Linux also those that wait for the disk.',
        'What is much? That depends on how many cores there are. `nproc` tells you.',
        table(['Load, with 4 cores', 'It means'], ['1.0', 'one is working, three are bored'], ['4.0', 'everybody works, nobody waits'], ['12.0', 'for each one who works, two stand in line']),
        'And compare the numbers with each other. If the first one is bigger than the last one, it is getting worse right now. If it is smaller, the storm is over, and you came too late.',
      ),
      pick('`nproc` says 2. `uptime` says: load average **9.4, 5.1, 1.2**. What do you think?', ['Far too much work, and it began a few minutes ago', 'All good, 9.4 % is not much', 'It was bad, but it is over', 'The computer is 9.4 years old'], '9.4 on 2 cores: seven have to wait. And 1.2 in the last 15 minutes shows that it was quiet before. So: what began five minutes ago?'),
      note(
        'What is different from yesterday?',
        'A machine that has been running for 61 days does not simply break on a Tuesday. Nearly always, something has **changed**: an update, a setting, a certificate that has run out, a disk that has been full since tonight.',
        'So the first question is not “What is broken?”. It is: “**What is different from yesterday?**” The machine remembers:',
        shell(`last -2
tail -5 /var/log/apt/history.log
ls -lt /etc/shop
journalctl -p err -n 2`, on('web1', {
          services: { nginx: NGINX, shop: { about: 'Order page', port: 3000, at: '127.0.0.1' }, mailer: { about: 'Sends the receipts', conf: '/etc/mailer.conf', bad: '^port = [a-z]' } },
          last: 'boy      pts/0    10.0.5.7     Fri May 29 17:41 - 17:58  (00:17)\nboy      pts/0    10.0.5.7     Thu May 28 21:12 - 21:20  (00:08)',
          files: { '/etc/mailer.conf': 'port = smtp\n', '/etc/shop/shop.conf': 'a\n', '/etc/shop/prices.conf': 'b\n', '/etc/shop/receipt.conf': 'c\n', '/var/log/apt/history.log': '\nStart-Date: 2026-05-28  21:14:02\nCommandline: apt install imagemagick\nRequested-By: boy (1001)\nInstall: imagemagick:amd64 (8:6.9.12)\nEnd-Date: 2026-05-28  21:14:31\n' },
          start: 'sudo touch -d "2026-03-02 10:11" /etc/shop/shop.conf; sudo touch -d "2026-04-20 08:30" /etc/shop/prices.conf; sudo touch -d "2026-05-29 17:52" /etc/shop/receipt.conf',
        })),
        'Who was here, what was installed, which file is the newest, who has been complaining. `ls -lt` sorts by time, the newest on top. On his last Friday, at 17:52, Kuya Boy still changed something about the receipts.',
      ),
      cli('Since this weekend, the receipts say **dollars**. The settings are in /etc/shop, and Kuya Boy sometimes left a copy next to a file. Find out what changed, and bring the pesos back. Keep the copy.', linux({
        ...on('web1', {
          files: { '/etc/shop/shop.conf': 'name = Panaderya Luna\nopen = 05:30\n', '/etc/shop/prices.conf': 'pan de sal = 4\nensaymada = 35\n', '/etc/shop/receipt.conf': 'currency = USD\nlines = 32\nthanks = Salamat po!\n', '/etc/shop/receipt.conf.2026-05-29': 'currency = PHP\nlines = 32\nthanks = Salamat po!\n' },
          start: 'sudo touch -d "2026-03-02 10:11" /etc/shop/shop.conf; sudo touch -d "2026-04-20 08:30" /etc/shop/prices.conf; sudo touch -d "2026-05-29 17:40" /etc/shop/receipt.conf.2026-05-29; sudo touch -d "2026-05-29 17:52" /etc/shop/receipt.conf',
        }),
        goals: [['The receipts are in pesos', 'cat /etc/shop/receipt.conf', '^currency = PHP$'], ['Nothing else has changed', 'cat /etc/shop/receipt.conf', '^lines = 32\\nthanks = Salamat po!$'], ['The copy is still there', 'cat /etc/shop/receipt.conf.2026-05-29', 'PHP']],
        way: `ls -lt /etc/shop
diff /etc/shop/receipt.conf.2026-05-29 /etc/shop/receipt.conf
sudo cp /etc/shop/receipt.conf.2026-05-29 /etc/shop/receipt.conf
cat /etc/shop/receipt.conf`,
      }), 'The newest file, then `diff` with the copy. Two commands, and you did not have to guess. He probably wanted to try something for his new employer.'),
      note(
        'One thing at a time, and always a way back',
        'The day will come on which you change something yourself. Then it goes like this, every time:',
        steps('**Does it work right now?** Otherwise you will later look for your mistake in something that was broken before', '**Make a copy**: `sudo cp -a shop.conf shop.conf.2026-06-01`', 'Change **one** thing', '**Check it**, before it counts. Many programs can do that: `nginx -t`, `sshd -t`, `visudo -c`', 'Let it count: `systemctl reload`', '**Look** whether it still works. From outside, like a customer', 'Write down what you did'),
        'Five changes at once, and then nothing works: which of the five was it? With one change, there is nothing to think about.',
        'Better than copies with a date is Git. The little tool **etckeeper** puts the whole folder /etc into a repository, and makes a commit each time when apt installs something.',
      ),
      order('You change a setting of the web server.', ['See whether the page works now', 'Copy the file', 'Change one line', 'Let the program check the file', 'Reload the service', 'Open the page like a customer', 'Write it down'], 'First look, then copy, then change. And the check comes before the reload, not afterwards.'),
      note(
        'A page for each server',
        'Kuya Boy had everything in his head. The head is in Dubai now. So for each server there is one page, and everybody can find it:',
        raw('txt', `# web1, the order page
What for:  orders by phone
If it dies: no new orders. The
           branches sell as usual
Where:     10.0.5.11, Ubuntu 24.04
Runs:      nginx, shop (Node)
Restart:   systemctl restart shop
Logs:      journalctl -u shop
Backup:    2 AM, to bak1
Who:       Ana, 0917 000 0001

## Changes
2026-06-01  old statistics off (Ana)`),
        'How many people have to fall in front of a jeepney until nobody knows any more how something works? This number has a name: the **bus factor**. At Panaderya Luna it was 1.',
        said('Write for somebody who is woken up at 3 AM and has never seen this server. That is you, in half a year.'),
      ),
      note(
        'Everybody says that it is urgent',
        'Four people call at the same time. All of them say “urgent”. You ask two questions: **How many people does it hit? And does it get worse while it waits?**',
        table(['Priority', 'When'], ['**P1** nobody can work, money is lost', 'now, also at night'], ['**P2** a part is down, or somebody cannot work at all', 'today'], ['**P3** it is annoying, but there is a detour', 'this week'], ['**P4** a wish', 'when it fits']),
        'Everything gets a **ticket**, also what somebody tells you at the rice cooker. What has no ticket is forgotten, and in December nobody believes how much you have done. And when you close one, write one sentence about what it was. The next time you will search for exactly this sentence.',
      ),
      sort('Monday, 9:15 AM. In which order?', { 'P1, now': ['All branches: “The order page does not open!”', 'The disk of the database has 2 % left, and it was 9 % yesterday'], 'P2, today': ['The new cashier in Davao has no account', 'Only one of the two cash registers in Iloilo prints'], 'Later': ['“Could the login page be pink?”', 'The names of the servers should be nicer'] }, 'The disk is the mean one. Nobody has called because of it. But it will be a P1 by this evening, and with a head start it costs you ten minutes.'),
      note(
        'Promises with nines',
        '“It always works” is a promise that nobody can keep. So you promise a number.',
        table(['Promise', 'Broken in a month'], ['99 %', '7 hours, 12 minutes'], ['99.9 %', '43 minutes'], ['99.99 %', '4 minutes, 19 seconds']),
        'What you want to reach yourself is called **SLO**. What stands in the contract, and costs money if you miss it, is called **SLA**. The first one should be stricter, so that you notice in time.',
        'Each further nine costs much more than the one before: a second server, a second line, people who are awake at night. A bakery that opens at 5:30 does not need what an airport needs. Ask what an hour of silence costs, and then decide.',
      ),
      note('Every part has a say', nines),
      value('You promise 99.5 %. For how many minutes may it be broken in a month of 30 days?', 216, '30 × 24 × 60 = 43,200 minutes. Half a percent of that is 216, a bit more than three and a half hours.'),
      note(
        'You can see everything. You do not look.',
        'As root, you can read every mail, every salary, every photo that somebody left in his home. Nobody would notice. That is exactly why your job is a question of character.',
        list('You open a file because a **task** needs it. Never because you are curious', 'What you see on the way, you forget', '“Can you quickly look what Joy wrote to the competitor?” No. Not quickly, not for the boss, not as a favor'),
        'If there is a real suspicion, there is a way for it: in writing, with the management and whoever is responsible for data protection, and with two people. The Data Privacy Act, RA 10173, also counts inside a company.',
        key('Look first, change later. One thing at a time, with a way back. And write it down.'),
      ),
      pick('The branch manager of Cebu asks you by chat to send him the private photos from the work laptop of an employee, “as proof”. What do you do?', ['Say no, and send him to the management and the data protection officer', 'Send them, he is the manager', 'Send them, but only the bad ones', 'Look at them first, and then decide'], 'You are not the police of the manager. And looking “first” would already be the mistake.'),
    ],
    ['First look, then touch: uptime, df, free, systemctl --failed, ss, last.', 'The first question in any trouble: what is different from yesterday?', 'One change at a time, with a copy, a check before it counts, and a look afterwards.', 'One page for each server. A bus factor of 1 is a bomb with a passport.', 'Priority: how many does it hit, and does it get worse while it waits?', '99.9 % are 43 minutes in a month. You can see everything, and you do not look.'],
    [loadOf, promise, ticket, pick('Which number of `free -h` tells you whether there is memory left?', ['available', 'free', 'total', 'Swap'], 'Free memory is unused memory. Linux fills it with copies of files, and gives it back when it is needed.')],
  ),

  /* ------------------------------------------------------------------------------------------ 2 */
  lesson(
    'Keys instead of passwords',
    'sign in to a server without a password, and lock the door without locking yourself out',
    [
      note(
        'A shell, somewhere else',
        'web1 has no screen and no keyboard. It stands in a data center in another city, or it does not even stand anywhere. You reach it with **SSH**, the secure shell: you type here, it happens there, and everything in between is encrypted.',
        shell(`hostname
ssh web1
hostname
exit
ssh web1 uptime`, fromLaptop({ web1: machine(11) }, { start: keysOn('web1') })),
        'Look at the prompt. `ana@web1` means: careful, this is not your laptop. More than one admin has typed `reboot` into the wrong window. With a command at the end, ssh does only this one thing, and comes back.',
      ),
      note(
        'Do I know this face?',
        'The first time, ssh asks you something that nearly everybody answers without reading:',
        shell('ssh web1 hostname', fromLaptop({ web1: machine(11) })),
        'The machine shows its **fingerprint**, and ssh asks: is that really the one you mean? Somebody in between could pretend to be web1. After your yes, the face stands in `~/.ssh/known_hosts`, and ssh compares it each time.',
        'Where do you get the right fingerprint? From somebody who is already on the machine:',
        shell('sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub', on('web1')),
      ),
      pick('You have signed in to web1 every day for a year. Today ssh says: **REMOTE HOST IDENTIFICATION HAS CHANGED!** What do you do first?', ['Ask whether somebody has set up the machine again', 'Delete the old line, so that it works again', 'Say yes, as always', 'Restart the laptop'], 'Either web1 was installed again, and then it has a new face. Or somebody is standing in between. One phone call tells you which. Then, and only then: `ssh-keygen -R web1`.'),
      note(
        'A lock that everybody may see',
        'A password travels to the server, and the same one is often used elsewhere. A key pair is better. It has two halves that belong together:',
        table(['File', 'What it is'], ['`id_ed25519`', 'the **private** key. Never leaves this laptop. Not by mail, not into a backup, not to me'], ['`id_ed25519.pub`', 'the **public** key. Think of it as a lock. You may hand it out to everybody'], ['`authorized_keys`', 'on the server: the locks on the door. One line for each key that may come in']),
        sequence(['Laptop', 'web1'], [[0, 1, 'I am ana, I have this key'], [1, 0, 'Then sign this text', 'dash'], [0, 1, 'Here, signed'], [1, 0, 'Fits the lock. Come in!', 'dash']]),
        'The private key itself never travels. Whoever listens hears one signature that is worthless tomorrow.',
      ),
      note(
        'Two commands, and never a password again',
        shell(`ssh-keygen -t ed25519
ssh-copy-id web1
ssh web1 hostname`, fromLaptop({ web1: machine(11) }, { start: 'ssh web1 true' })),
        '**ed25519** is the kind of key that you want today: short, fast, strong. `ssh-copy-id` signs in with your password for the last time, and writes your public half into the list on the server.',
        'ssh-keygen asks for a **passphrase**. Take one. It locks the file itself: whoever steals the laptop has a file, but not yet a key. And so that you do not have to type it forty times a day, the `ssh-agent` remembers it until you sign out.',
      ),
      cli('Now you. Make a pair of keys on the laptop, bring the public half to web1, and sign in once without a password.', linux({
        ...fromLaptop({ web1: machine(11) }),
        goals: [['You have a pair of keys', 'ls ~/.ssh', 'id_ed25519\\.pub'], ['web1 knows the public half', 'web1: cat /home/ana/.ssh/authorized_keys', 'ssh-ed25519 AAAA'], ['It lets you in without a password', 'ssh -o BatchMode=yes web1 hostname', '^web1$']],
        way: `ssh-keygen -t ed25519
ssh-copy-id web1
ssh web1 hostname`,
      }), 'BatchMode is for scripts: it never asks for a password. If it works like that, the key is good.'),
      note(
        'Too open is refused',
        'ssh is suspicious, on both sides. If others could read your private key, it does not use it. And if others could write into the list on the server, sshd does not believe the list.',
        shell(`chmod 644 .ssh/id_ed25519
ssh -o BatchMode=yes web1 hostname
chmod 600 .ssh/id_ed25519
ssh -o BatchMode=yes web1 hostname`, fromLaptop({ web1: machine(11) }, { start: keysOn('web1') })),
        table(['What', 'Rights'], ['`~/.ssh`', '700, only you go in'], ['private key', '600, only you read it'], ['`authorized_keys`', '600'], ['your home on the server', 'nobody else may write in it']),
        'On your side, you get a big warning. On the other side it is quiet: you are simply asked for the password, and wonder. The reason stands in the log of the **server**: `Authentication refused: bad ownership or modes`.',
      ),
      cli('Yesterday it worked. Then somebody “fixed the rights”. Repair both sides, laptop and web1, until the key works again.', linux({
        ...fromLaptop({ web1: machine(11) }, { start: `${keysOn('web1')}; ssh web1 'chmod 777 ~/.ssh; chmod 666 ~/.ssh/authorized_keys'; chmod 664 ~/.ssh/id_ed25519` }),
        goals: [['The private key is only yours', "stat -c '%a' ~/.ssh/id_ed25519", '^[46]00$'], ['The folder on web1 is only yours', "web1: stat -c '%a' /home/ana/.ssh", '^700$'], ['The key opens the door', 'ssh -o BatchMode=yes web1 hostname', '^web1$']],
        way: `ssh web1 hostname
chmod 600 ~/.ssh/id_ed25519
ssh web1
ls -ld .ssh; ls -l .ssh
chmod 700 .ssh
chmod 600 .ssh/authorized_keys
exit
ssh -o BatchMode=yes web1 hostname`,
      }), '777 is not “repaired”. 777 is “everybody may do everything”, and ssh is one of the few programs that say so.'),
      note(
        'Short names',
        'Three servers, different users, different ports: nobody wants to type that. In `~/.ssh/config` on your laptop, each one gets a name:',
        raw('conf', `Host web1
    HostName 10.0.5.11
    User ana

Host db1
    HostName 10.0.5.20
    User ana
    ProxyJump web1

Host *
    ServerAliveInterval 60`),
        'From now on, `ssh db1` is enough. And scp, rsync and Git know the names, too.',
        '**ProxyJump** is the elegant part: db1 is not reachable from outside at all. ssh first goes to web1, and from there to db1, without you noticing. A server that nobody can knock at does not get broken into from the street.',
      ),
      fillraw('The server bak1 has the address 10.0.5.30, there you are called `backup`, and you only get there through web1.', 'conf', `Host bak1
    [[HostName|Host|Address]] 10.0.5.30
    [[User|Name|Login]] backup
    [[ProxyJump|Through|Gateway]] web1`, 'Host is the short name that you type. HostName is where it really is.', { file: '~/.ssh/config', style: true }),
      note(
        'Lock the door, but not behind you',
        'As long as passwords are allowed, the whole world may guess. Look into the log of any server with port 22 open: they try it all day, with root, admin, test. So:',
        raw('conf', `# /etc/ssh/sshd_config.d/10-luna.conf
PasswordAuthentication no
PermitRootLogin no`),
        'Ubuntu reads **all** files in `sshd_config.d`, in the order of their names, and **the first word counts**. Cloud companies often put a file `50-cloud-init.conf` there, with `PasswordAuthentication yes`. Whoever writes his no further down has changed nothing, and does not notice. So ask the server what counts in the end:',
        shell(`cat /etc/ssh/sshd_config.d/50-cloud-init.conf
sudo sshd -T | grep passwordauth`, on('web1', { files: { '/etc/ssh/sshd_config.d/50-cloud-init.conf': 'PasswordAuthentication yes\n' } })),
        careful('Before you reload: keep a **second window** open in which you are signed in. A reload does not throw anybody out. If the new settings are wrong, the old window is your way back. Without it, your way back is a flight to the data center.'),
      ),
      order('You switch off passwords on a server far away.', ['Sign in with the key, to see that it works', 'Leave this window open', 'Write the new settings', 'Check them with `sshd -t`', 'Reload ssh', 'Sign in from a second window', 'Only now close the first one'], 'The first window is your life insurance. It costs nothing, and has saved many weekends.'),
      cli('Your key works on web1. Now switch off passwords, and make sure that it really counts: there is a file of the cloud company. Do not lock yourself out.', linux({
        ...fromLaptop({ web1: machine(11, { files: { '/etc/ssh/sshd_config.d/50-cloud-init.conf': 'PasswordAuthentication yes\n' } }) }, { start: keysOn('web1') }),
        goals: [['No passwords any more', 'web1: sudo sshd -T | grep passwordauthentication', '^passwordauthentication no$'], ['It already counts: strangers are not even asked', 'ssh -o BatchMode=yes stranger@web1 2>&1', 'Permission denied \\(publickey\\)'], ['Your key still opens', 'ssh -o BatchMode=yes web1 hostname', '^web1$']],
        way: `ssh web1
echo 'PasswordAuthentication no' | sudo tee /etc/ssh/sshd_config.d/10-luna.conf
sudo sshd -t
sudo sshd -T | grep passwordauth
sudo systemctl reload ssh
exit
ssh web1 hostname`,
      }), '10 comes before 50, and the first word counts. And without the reload, everything would only stand on paper.'),
      asks(`ls /etc/ssh/sshd_config.d
cat /etc/ssh/sshd_config.d/*
sudo sshd -T | grep passwordauth`, 'passwordauthentication yes', ['passwordauthentication no', 'passwordauthentication yes\npasswordauthentication no'], 'The file with 50 is read before the one with 99, and the first word counts. The no comes too late.', on('web1', { files: { '/etc/ssh/sshd_config.d/50-cloud-init.conf': 'PasswordAuthentication yes\n', '/etc/ssh/sshd_config.d/99-luna.conf': 'PasswordAuthentication no\n' } })),
      note(
        'Files, there and back',
        '`scp` copies over the same tunnel. The colon is the important part: without it, you have a file called web1 on your laptop.',
        shell(`scp menu.html web1:/tmp/
scp web1:/etc/hostname .
cat hostname`, fromLaptop({ web1: machine(11) }, { start: keysOn('web1'), files: { '~/menu.html': '<h1>Menu</h1>\n' } })),
        'For whole folders, take `rsync`. It only sends what is different. You will meet it again with the backups.',
      ),
      note(
        'A private corridor',
        'On web1, there is a page with the statistics of the shop. It only listens on 127.0.0.1, so nobody outside can see it. Not even you. Should you open a port for it? No. Dig a **tunnel**:',
        shell(`curl http://web1:9000/
ssh -f -N -L 8080:localhost:9000 web1
curl http://localhost:8080/`, fromLaptop({ web1: machine(11, { services: { stats: { about: 'Statistics', port: 9000, at: '127.0.0.1', web: { '/': '<h1>214 orders today</h1>\n' } } } }) }, { start: keysOn('web1') })),
        'Read `-L 8080:localhost:9000 web1` like this: my port 8080 is, seen from web1, localhost:9000. Now you open http://localhost:8080 in your browser, and you are inside. Databases are visited in the same way.',
        '`-N`: no shell, only the tunnel. `-f`: in the background. When you do not need it any more, stop it. A forgotten tunnel is an open window.',
      ),
      match('What do you type?', { 'A shell on web1': 'ssh web1', 'Only one question to web1': 'ssh web1 uptime', 'To db1, which only web1 can reach': 'ssh -J web1 db1', 'Look at port 9000 of web1 in your own browser': 'ssh -L 8080:localhost:9000 web1', 'Forget the old face of web1': 'ssh-keygen -R web1' }, '-J jumps, -L digs a tunnel, -R removes a face from the list of known ones.'),
      note(
        'The laptop is gone',
        'Ben calls. He left his laptop in the bus. His passphrase gives you some time, but not forever. Now it pays that each **device** has its own key, and that each line in the list says whose it is:',
        raw('txt', `ssh-ed25519 AAAAC3Nza…k1 ben@thinkpad
ssh-ed25519 AAAAC3Nza…k2 ben@desktop`),
        'You delete one line, on every server. Ben keeps working from his desktop, and nobody needs a new password. With one shared key for the whole team, you would now have to change everything, everywhere, tonight.',
        key('One key for each person and each device. Never share a key, never copy the private half.'),
      ),
      cli('Take the key of the stolen `ben@thinkpad` off all three servers: web1, db1 and bak1. His desktop has to keep working. Your own key is already everywhere.', linux({
        ...fromLaptop(Object.fromEntries((['web1', 'db1', 'bak1'] as const).map((n, i) => [n, machine([11, 20, 30][i]!, { users: { ben: ['sudo'] }, files: { '/home/ben/.ssh/authorized_keys': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIThink4 ben@thinkpad\nssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDesk77 ben@desktop\n' } })])), { start: keysOn('web1', 'db1', 'bak1') }),
        goals: [...['web1', 'db1', 'bak1'].map((n): [string, string, string] => [`${n}: the thinkpad is out`, `${n}: sudo grep -c thinkpad /home/ben/.ssh/authorized_keys`, '^0$']), ['The desktop may still come in, everywhere', 'for s in web1 db1 bak1; do ssh $s sudo grep -c desktop /home/ben/.ssh/authorized_keys; done', '^1\\n1\\n1$']],
        way: `ssh web1 sudo cat /home/ben/.ssh/authorized_keys
for s in web1 db1 bak1; do ssh $s "sudo sed -i '/ben@thinkpad/d' /home/ben/.ssh/authorized_keys"; done
for s in web1 db1 bak1; do ssh $s sudo cat /home/ben/.ssh/authorized_keys; done`,
      }), 'Three servers, one loop. With thirty servers you would want something better than a loop. That comes in a later class.'),
    ],
    ['The private half of a key never leaves its laptop. The public half may go everywhere.', 'ssh-keygen, ssh-copy-id, done. 700 for the folder, 600 for the files.', 'A changed face is a question, not something to click away.', 'In sshd_config the first word counts. `sshd -T` shows what is left in the end.', 'Before you change the door, keep a second window open.', 'One key for each person and device. Then a lost laptop costs one line.'],
    [keyRights, whichHalf, pick('What does `ProxyJump web1` do?', ['ssh goes through web1 to the real target', 'ssh restarts web1 first', 'ssh copies the key to web1', 'ssh skips web1'], 'So the target does not have to be reachable from outside.'), pick('You are asked for a password, although your key is on the server. Where do you find the reason?', ['In the log of the ssh server, over there', 'In your own history', 'In /etc/passwd', 'Nowhere'], 'journalctl -u ssh on the server. It says, for example: bad ownership or modes.')],
  ),
  /* ------------------------------------------------------------------------------------------ 3 */
  lesson(
    'People come and go',
    'give everybody exactly what he needs, and take it back on the last day',
    [
      note(
        'Everybody is a number',
        'Linux does not know Ana. It knows number 1000. The names are only a list, so that people can read it:',
        shell(`grep -E "ana|www-data" /etc/passwd
id`, on('web1')),
        'Seven fields, with colons in between. For example:',
        raw('txt', 'ben:x:1001:1001:Ben:/home/ben:/bin/bash'),
        table(['Field', 'Here'], ['1. the name', 'ben'], ['2. the password', 'x: it is in /etc/shadow, and only root may read that'], ['3. his number', '1001'], ['4. the number of his group', '1001'], ['5. who that is', 'Ben'], ['6. his home', '/home/ben'], ['7. what runs when he signs in', '/bin/bash']),
        'From 1000 on, they are people. Below that, they are programs. And **0 is root**, whatever name stands in front of it. If you ever find a second account with the number 0, somebody has built himself a back door.',
      ),
      pick('`shop:x:997:997::/srv/shop:/usr/sbin/nologin`. Who is that?', ['A program. Nobody can sign in with it', 'A person who has not signed in yet', 'The boss of the shop', 'root under another name'], 'A number below 1000, and instead of a shell there is a program that only says: this account is currently not available.'),
      note(
        'Ben starts on Monday',
        'He gets no password at all. He sends you the **public** half of his key, and you put it into his list.',
        shell(`sudo useradd -m -s /bin/bash -c "Ben Cruz" ben
sudo install -d -m 700 -o ben -g ben /home/ben/.ssh
sudo install -m 600 -o ben -g ben ben.pub /home/ben/.ssh/authorized_keys
sudo ls -l /home/ben/.ssh
id ben`, on('web1', { files: { '~/ben.pub': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDesk77 ben@desktop\n' } })),
        table(['Part', 'What for'], ['`-m`', 'make a home. Forget it, and Ben has no place to sit'], ['`-s /bin/bash`', 'otherwise he gets the bare `sh`'], ['`install`', 'copies, and sets owner and rights in the same moment. With `-d`, it makes a folder']),
        'On Ubuntu there is also `adduser`, which asks you one question after the other. Good for one person. For a script, `useradd` is better, because it does not ask.',
      ),
      cli('Lia Reyes starts in Cebu today. Give her an account with a home and bash, put her into the group `bakers`, and let her in with the key in `~/lia.pub`. No sudo.', linux({
        ...on('web1', { users: { joy: ['bakers'] }, files: { '~/lia.pub': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICebu12 lia@cebu\n' } }),
        goals: [['She has a home and bash', 'getent passwd lia', ':/home/lia:/bin/bash$'], ['She is in the group bakers, and not in sudo', 'id -nG lia', '^lia bakers$'], ['Her folder .ssh belongs to her alone', "sudo stat -c '%U %a' /home/lia/.ssh", '^lia 700$'], ['So does her list of keys', "sudo stat -c '%U %a' /home/lia/.ssh/authorized_keys", '^lia [46]00$'], ['Her key is in it', 'sudo cat /home/lia/.ssh/authorized_keys', 'lia@cebu']],
        way: `sudo useradd -m -s /bin/bash -c "Lia Reyes" -G bakers lia
sudo install -d -m 700 -o lia -g lia /home/lia/.ssh
sudo install -m 600 -o lia -g lia lia.pub /home/lia/.ssh/authorized_keys
id lia`,
      }), 'The most common mistake: the files belong to root, because you made them with sudo. Then Lia is asked for a password that she does not have.'),
      note(
        'One missing letter',
        'Ben is supposed to join the bakers. `usermod -G` sets the list of his groups. The whole list. Everything that is not in it is gone. What you want is `-aG`, with **a** for append.',
        table(['Command', 'Afterwards, Ben is in'], ['`usermod -aG bakers ben`', 'everything as before, and bakers'], ['`usermod -G bakers ben`', 'bakers. And nothing else']),
        'If the missing group was `sudo`, and Ben was the only one in it, then nobody can repair it any more. This letter has cost many admins an evening.',
        'New groups only count from the next time he signs in. “It does not work!” often means: he has not signed out since.',
      ),
      asks(`id -nG ben
sudo usermod -G bakers ben
id -nG ben`, 'ben bakers', ['ben sudo bakers', 'ben sudo'], 'Without the a, the new list replaces the old one. sudo is gone.', on('web1', { users: { ben: ['sudo'], joy: ['bakers'] } }), 'What does the last line print?'),
      note(
        'One folder for all of them',
        'The recipes belong to everybody in the group bakers. So you make a folder for the group. Ben writes a file, and Joy wants to add something:',
        shell(`sudo mkdir /srv/recipes
sudo chgrp bakers /srv/recipes
sudo chmod 770 /srv/recipes
sudo su - ben
echo "ube halaya" > /srv/recipes/ube.txt
ls -l /srv/recipes
exit`, on('web1', { users: { ben: ['bakers'], joy: ['bakers'] } })),
        'The file belongs to the group **ben**. Joy is not in there. She may read it, but not change it. By next week, you would be typing chgrp every day.',
        'The answer is one digit in front: `chmod 2770`. The **2** on a folder means: everything that is made in here belongs to the group of the folder.',
        shell(`sudo chmod 2770 /srv/recipes
ls -ld /srv/recipes
sudo su - ben
echo "leche flan" > /srv/recipes/flan.txt
ls -l /srv/recipes
exit`, on('web1', { users: { ben: ['bakers'], joy: ['bakers'] }, start: 'sudo mkdir /srv/recipes; sudo chgrp bakers /srv/recipes; sudo chmod 770 /srv/recipes' })),
        'You can see it as an **s** in the place of the x of the group. And that the group may write into new files comes from the `umask`. On Ubuntu it is 002 for people, on some other systems 022. Then the group could only read.',
      ),
      cli('Make a folder /srv/orders for Ben and Joy. Only the group `bakers` may go in and write, and new files should belong to the group by themselves. The group does not exist yet.', linux({
        ...on('web1', { users: { ben: ['sudo'], joy: [] } }),
        goals: [['The folder belongs to bakers, with the right number', "stat -c '%a %G' /srv/orders", '^2770 bakers$'], ['Ben is a baker, and still in sudo', 'id -nG ben', '^(?=.*sudo)(?=.*bakers)'], ['Joy is a baker', 'id -nG joy', 'bakers']],
        way: `sudo groupadd bakers
sudo usermod -aG bakers ben
sudo usermod -aG bakers joy
sudo mkdir /srv/orders
sudo chgrp bakers /srv/orders
sudo chmod 2770 /srv/orders
ls -ld /srv/orders`,
      }), 'Rights belong to groups, and people belong to groups. When Lia comes, you change one line, and not four hundred files.'),
      note(
        'A piece of root',
        'Joy sits in the shop at 5 AM. When the order page hangs, she should be able to restart it. For that she does not need to be root. She needs exactly **one command** as root:',
        raw('conf', `# /etc/sudoers.d/joy
joy ALL=(root) /usr/bin/systemctl restart shop`),
        table(['Part', 'It says'], ['`joy`', 'who. For a group, `%bakers`'], ['`ALL=`', 'on which machine. Here: on this one, and wherever the file lies'], ['`(root)`', 'as whom'], ['the rest', 'the command, with its full path, and exactly like that']),
        'You never write such a file with a normal editor. One wrong character, and sudo works for **nobody**, not even for you. `sudo visudo -f /etc/sudoers.d/joy` checks it before it saves. And `sudo visudo -c` checks all of them.',
        '`NOPASSWD:` in front of the command means that it does not ask for a password. Programs need that. For people, think about it twice.',
      ),
      fillraw('The account `deploy` brings new versions of the shop. It is a program, so it cannot type a password. It may restart the shop, and nothing else.', 'conf', `[[deploy|root|ALL]] ALL=([[root|deploy|shop]]) [[NOPASSWD:|PASSWORD:|FREE:]] [[/usr/bin/systemctl restart shop|ALL|systemctl *]]`, 'Who, on which machine, as whom, without a password, and exactly one command. ALL at the end would be the whole house.', { file: '/etc/sudoers.d/deploy', style: true }),
      cli('Give Joy her piece of root: she may run `systemctl restart shop`, and nothing else. Check that the rules are right.', linux({
        ...on('web1', { users: { joy: [], shop: [] }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT }, programs: { [SHOP]: SHOP_RUNS }, start: 'sudo systemctl enable --now shop' }),
        goals: [['Joy may restart the shop', 'sudo -l -U joy', '\\(root\\) (NOPASSWD: )?/usr/bin/systemctl restart shop$'], ['And nothing else', "sudo -l -U joy | grep -c '(.*)'", '^1$'], ['All rules can be read', 'sudo visudo -c >/dev/null 2>&1 && echo good', '^good$']],
        way: `echo 'joy ALL=(root) /usr/bin/systemctl restart shop' | sudo tee /etc/sudoers.d/joy
sudo chmod 440 /etc/sudoers.d/joy
sudo visudo -c
sudo -l -U joy`,
      }), 'With `sudo -l -U joy` you see what she may do, without asking her to try. Joy herself sees it with `sudo -l`.'),
      sort('Somebody asks for these commands as root. Harmless, or a back door to everything?', { 'Harmless': ['/usr/bin/systemctl reload nginx', '/usr/bin/systemctl restart shop', '/usr/sbin/nginx -t'], 'A back door': ['/usr/bin/vim /etc/shop.conf', '/usr/bin/less /var/log/shop.log', '/home/joy/restart.sh', '/usr/bin/systemctl'] }, 'Editors and less can open a shell, and then it is the shell of root. A script in her own home can be changed by her. And systemctl without anything behind it means: every service, every command.'),
      note(
        'Accounts without a face',
        'Every service gets an account of its own. Nobody can sign in with it:',
        shell(`sudo useradd --system --shell /usr/sbin/nologin shop
id shop
sudo su - shop`, on('web1')),
        'Why so much effort? Because every program has mistakes. If somebody breaks into the shop, then he is **shop**: he can read the files of the shop, and that is bad enough. If the shop ran as root, he would be root, and the server would be his. And if all services shared one account, he would have all of them.',
      ),
      note(
        'The last day',
        'Kuya Boy sits in Dubai. Last night, you locked his password. This is what he sees on **his** laptop:',
        shell(`ssh web1 'sudo passwd -S boy'`, { name: 'laptop', user: 'boy', ip: '10.0.5.7', machines: { web1: machine(11, { user: 'boy' }) }, start: `ssh-keygen -t ed25519; ssh-copy-id web1; ssh web1 'sudo passwd -l boy'` }),
        'The **L** says: locked. And he is in anyway. Because a lock on the password only locks the password. His **key** still fits. So the last day has a list:',
        steps('End the account: `sudo chage -E 0 boy`. That also stops the key', 'Take him out of sudo', 'Stop what is running in his name: `sudo pkill -KILL -u boy`', 'Look into his crontab, and take over what is still needed', 'Change every password that he knew. The one of the database, the one of the Wi-Fi, the one on the napkin', 'Keep his files, and look at them after three months'),
        'This has nothing to do with mistrust. It protects him, too: whatever happens on Monday, it was not him.',
      ),
      cli('Kuya Boy’s last day on web1. End his account, take him out of sudo, stop his programs, and remove his crontab. His files stay.', linux({
        ...on('web1', { users: { boy: ['sudo'], ben: ['sudo'] }, files: { '/home/boy/.ssh/authorized_keys': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBoy001 boy@laptop\n', '/home/boy/coins.py': '# very important\n', '/var/spool/cron/crontabs/boy': '@reboot /home/boy/coins.py\n0 3 * * * /home/boy/report.sh\n' }, start: 'sudo -u boy python3 /home/boy/coins.py &' }),
        goals: [['The account has ended', "sudo chage -l boy | grep 'Account expires'", ': (?!never)'], ['He is not in sudo, Ben still is', 'getent group sudo', '^sudo:x:27:(?!.*boy).*ben'], ['Nothing is running in his name', 'pgrep -u boy | wc -l', '^0$'], ['No crontab any more', 'sudo crontab -u boy -l 2>&1', 'no crontab for boy'], ['His files are still there', 'sudo ls /home/boy', 'coins\\.py']],
        way: `sudo pgrep -u boy -a
sudo crontab -u boy -l
sudo chage -E 0 boy
sudo gpasswd -d boy sudo
sudo pkill -KILL -u boy
sudo crontab -u boy -r
sudo chage -l boy`,
      }), 'coins.py. So that is why the server was always so warm. First end the account, then stop the programs: otherwise he, or his cron, starts them again.'),
      note(
        'The number lives on',
        'Why not simply delete the account? Because the files only know the number.',
        shell(`ls -l /srv/recipes
sudo userdel boy
ls -l /srv/recipes
sudo useradd -m max
ls -l /srv/recipes`, on('web1', { users: { boy: [] }, start: 'sudo mkdir /srv/recipes; echo secret | sudo tee /srv/recipes/secret.txt; sudo chown boy:boy /srv/recipes/secret.txt; sudo chmod 640 /srv/recipes/secret.txt' })),
        'Max starts today, gets the next free number, and it is the old one. The secret recipe is his now. Nobody has given it to him.',
        'So: first end the account, much later delete it. Before that, give his files to somebody. And look for orphans: `sudo find / -nouser`.',
      ),
      order('The last day of an employee.', ['End the account, so that password and key stop working', 'Stop everything that is running in his name', 'Give his files to somebody', 'Months later: delete the account'], 'First the door, then what is still inside, then the furniture. The number goes last.'),
      note(
        'Fourteen people, three servers',
        'That makes 42 accounts, and 42 things to forget on the last day. For larger houses, there is **one** list for all machines: LDAP, or Active Directory, which you will meet in a later class. Until then, look through everything once in a quarter:',
        raw('sh', `# who is a person here?
awk -F: '$3 >= 1000 {print $1, $7}' /etc/passwd
# who may do everything?
getent group sudo`),
        key('Rights go to groups, people go into groups. Everybody gets as little as possible. And whoever leaves loses everything on the same day.'),
      ),
    ],
    ['Linux knows numbers. Names are for people, and 0 is always root.', '`usermod -aG`, never without the a.', '2770: a folder in which everything belongs to the group.', 'sudo can give away one single command. Editors and less give away everything.', 'Every service has its own account, without a shell.', 'A locked password does not stop a key. `chage -E 0` does. Delete the number last.'],
    [whoIsThat, whoseFile, pick('A key is in his list, and you run `passwd -l ben`. Can Ben still sign in with ssh?', ['Yes, with his key', 'No, the account is locked', 'Only as root', 'Only from inside the network'], 'Only the password is locked. The account has to end: `chage -E 0 ben`.'), pick('Why do you use `visudo` instead of an editor?', ['It checks the file before it saves', 'It is faster', 'It encrypts the rules', 'It restarts the server'], 'A mistake in these files, and sudo works for nobody any more.')],
  ),

  /* ------------------------------------------------------------------------------------------ 4 */
  lesson(
    'A program that gets up by itself',
    'turn a program into a service that starts with the machine, and gets up again after a fall',
    [
      note(
        'The window that had to stay open',
        'This is how Kuya Boy ran the shop: he signed in, typed `node server.js`, and left the window open. On his laptop. For fourteen months.',
        'On Friday he folded the laptop and went to the airport. At 5:40 PM, no bakery could take orders any more.',
        'A program that you start in a shell belongs to this shell. If the shell goes, the program goes. So it needs somebody who never signs out. On nearly every Linux of today, that is **systemd**. The kernel starts it first, so it has the number 1. It starts everything else, and looks after it until the light goes out.',
        shell('ps -p 1 -o pid,comm', on('web1')),
      ),
      note(
        'A birth certificate',
        'You tell systemd once what your program needs. In a **unit file**, in the folder `/etc/systemd/system`:',
        raw('conf', SHOP_UNIT, { file: 'shop.service' }),
        table(['Line', 'What it says'], ['`After=`', 'when: not before the network'], ['`User=`', 'as whom. Without it: as root'], ['`WorkingDirectory=`', 'in which folder it stands'], ['`ExecStart=`', 'the command, with its full path'], ['`Restart=`', 'should it get up again when it falls?'], ['`WantedBy=`', 'who takes it along at the start of the machine']),
      ),
      note(
        'Four commands',
        shell(`sudo systemctl daemon-reload
sudo systemctl enable --now shop
systemctl status shop
curl -s localhost:3000/health`, on('web1', { users: { shop: [] }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT }, programs: { [SHOP]: SHOP_RUNS } })),
        table(['Command', 'What it does'], ['`daemon-reload`', 'read the unit files again. After every change'], ['`start`', 'now'], ['`enable`', 'at every start of the machine, from now on'], ['`enable --now`', 'both'], ['`status`', 'is it alive, and what did it say last?'], ['`journalctl -u shop`', 'everything that it has ever said']),
        'The difference between start and enable is the classic among the surprises. You start something, it works, everybody is happy. Eleven weeks later the server restarts at night, and it is not there. It was started, but never **enabled**.',
      ),
      match('Who does what?', { 'Run it now': 'systemctl start', 'Run it after every restart of the machine': 'systemctl enable', 'You have changed the unit file': 'systemctl daemon-reload', 'See its last words': 'journalctl -u', 'It should never start again, not even by accident': 'systemctl mask' }, 'mask is the hard one: the unit then points to /dev/null, and nobody can start it, also not another service.'),
      cli('In your home there is a unit that Kuya Boy began. It has two bad ideas: the shop would run as **root**, and it would **not** get up again. Repair both, bring the file to its place, and start the shop so that it also survives a restart.', linux({
        ...on('web1', { users: { shop: [] }, files: { ...SHOP_FILES, '~/shop.service': SHOP_UNIT.replace('User=shop', 'User=root').replace('Restart=on-failure', 'Restart=no') }, programs: { [SHOP]: SHOP_RUNS } }),
        goals: [['The shop is running', 'systemctl is-active shop', '^active$'], ['It starts with the machine', 'systemctl is-enabled shop', '^enabled$'], ['It runs as the user shop', 'systemctl show shop -p User --value', '^shop$'], ['It gets up again', 'systemctl show shop -p Restart --value', '^(on-failure|always)$']],
        way: `cat shop.service
sed -i 's/User=root/User=shop/; s/Restart=no/Restart=on-failure/' shop.service
sudo cp shop.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now shop
systemctl status shop`,
      }), 'You can also open it with `nano shop.service`. And after every change: daemon-reload, then restart.'),
      note(
        'It falls, and gets up',
        'The shop has a mistake: when somebody orders minus three ensaymada, it dies. Until the developer has found it, somebody has to pick it up.',
        shell(`sudo systemctl kill -s KILL shop; systemctl is-active shop
sleep 6; systemctl is-active shop
journalctl -u shop -n 4`, on('web1', { users: { shop: [] }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT.replace('on-failure\n', 'on-failure\nRestartSec=5\n') }, programs: { [SHOP]: SHOP_RUNS }, start: 'sudo systemctl enable --now shop; sleep 3000' })),
        table(['`Restart=`', 'It gets up again'], ['`no`', 'never. This is what counts if you write nothing'], ['`on-failure`', 'after a mistake, but not if it ended in order'], ['`always`', 'always. Only `systemctl stop` keeps it down']),
        'With `RestartSec=5` it waits a moment, instead of running against the wall a hundred times a second. And whoever falls five times within ten seconds stays down: `Start request repeated too quickly`. Then a human has to look.',
        'Getting up again is a crutch. It is not a repair. `systemctl show shop -p NRestarts` tells you how often it had to. If this number grows, something is wrong, even if no customer has noticed.',
      ),
      note(
        'What the numbers say',
        'When a unit does not want to start, `systemctl status` shows a number. From 200 on it comes from systemd itself, and your program has not even been started:',
        table(['Status', 'It means'], ['`217/USER`', 'this user does not exist'], ['`200/CHDIR`', 'this folder does not exist'], ['`203/EXEC`', 'this program does not exist, or it may not be started'], ['`1/FAILURE`', 'the program was there, and gave up. Read its own lines'], ['`signal=KILL`', 'somebody shot it. Often the kernel, because there was no memory left']),
        shell(`sudo systemctl start shop
systemctl status shop`, on('web1', { files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT }, programs: { [SHOP]: SHOP_RUNS } })),
        'The number, and the lines at the bottom. Nearly always the answer stands there. Do not search the internet for “systemd does not work”. Read.',
      ),
      cli('Somebody has written a unit in a hurry. It has three mistakes, and systemd only shows you one at a time. Read, repair, `daemon-reload`, `restart`, read again. Until the shop runs.', linux({
        ...on('web1', { users: { shop: [] }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT.replace('User=shop', 'User=shopp').replace('=/srv/shop\n', '=/srv/schop\n').replace('/usr/bin/node ', '/usr/bin/nodejs ') }, programs: { [SHOP]: SHOP_RUNS } }),
        goals: [['The shop is running', 'systemctl is-active shop', '^active$'], ['It answers', 'curl -s localhost:3000/health', '^ok$'], ['It does not run as root', 'systemctl show shop -p User --value', '^shop$']],
        way: `sudo systemctl start shop; systemctl status shop
sudo sed -i 's/shopp/shop/' /etc/systemd/system/shop.service
sudo systemctl daemon-reload; sudo systemctl restart shop; systemctl status shop
sudo sed -i 's/schop/shop/' /etc/systemd/system/shop.service
sudo systemctl daemon-reload; sudo systemctl restart shop; systemctl status shop
ls /usr/bin/node*
sudo sed -i 's/nodejs/node/' /etc/systemd/system/shop.service
sudo systemctl daemon-reload; sudo systemctl restart shop; systemctl status shop`,
      }), '217, 200, 203. After the third time you know the numbers by heart, and that is worth more than any table.'),
      note(
        'Never write into the files of others',
        'The unit of nginx lies in `/usr/lib/systemd/system`. It belongs to the package. If you change it there, the next update throws your change away, and tells nobody.',
        'Instead, you put a small piece of paper next to it. `sudo systemctl edit nginx` opens an empty file, a **drop-in**. In it stands only what should be different:',
        shell(`sudo systemctl edit shop
systemctl cat shop | tail -4`, on('web1', { users: { shop: [] }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT, '/etc/systemd/system/shop.service.d/override.conf': '[Service]\nRestartSec=5\nMemoryMax=300M\n' }, programs: { [SHOP]: SHOP_RUNS } })),
        '`systemctl cat` shows you everything that counts, with all the papers. One trap: a new `ExecStart=` does not replace the old one, it would be a second one. First empty it, then write it:',
        raw('conf', `[Service]
ExecStart=
ExecStart=/usr/bin/node /srv/shop/new.js`),
      ),
      note(
        'Where do the passwords go?',
        'The shop needs the password of the database. Not into the code: that is in Git. Not into the unit: `systemctl cat shop` shows it to **everybody** on the machine. It goes into a file of its own, that only root may read:',
        shell(`sudo cat /etc/shop/env
ls -l /etc/shop/env
systemctl cat shop | grep Env`, on('web1', { users: { shop: [] }, files: { ...SHOP_FILES, '/etc/shop/env': 'PORT=3000\nDB_PASSWORD=pan-de-coco-88\n', '/etc/systemd/system/shop.service': SHOP_UNIT.replace('ExecStart', 'EnvironmentFile=/etc/shop/env\nExecStart') }, programs: { [SHOP]: SHOP_RUNS }, start: 'sudo chmod 600 /etc/shop/env' })),
        'Only root may read it, and the shop still gets it? Yes. systemd reads the file while it is still root. Then it becomes the user shop, and starts the program with these variables.',
      ),
      cli('A new version of the shop wants a password: `DB_PASSWORD=ensaymada`. Put it into /etc/shop/env, so that only root can read it, tell the unit about it, and get the shop running again.', linux({
        ...on('web1', { users: { shop: [] }, files: { ...SHOP_FILES, '/etc/shop/': '', '/etc/systemd/system/shop.service': SHOP_UNIT }, programs: { [SHOP]: { ...SHOP_RUNS, needs: { DB_PASSWORD: 'Error: DB_PASSWORD is not set' } } }, start: 'sudo systemctl enable --now shop' }),
        goals: [['The shop is running', 'systemctl is-active shop', '^active$'], ['Only root can read the password', "stat -c '%U %a' /etc/shop/env", '^root [46]00$'], ['It does not stand in the unit', 'systemctl cat shop | grep -c ensaymada', '^0$']],
        way: `journalctl -u shop -n 3
echo 'DB_PASSWORD=ensaymada' | sudo tee /etc/shop/env
sudo chmod 600 /etc/shop/env
sudo mkdir -p /etc/systemd/system/shop.service.d
sudo tee /etc/systemd/system/shop.service.d/env.conf <<'END'
[Service]
EnvironmentFile=/etc/shop/env
END
sudo systemctl daemon-reload
sudo systemctl restart shop
systemctl is-active shop`,
      }), 'The program itself said what was missing. You only had to ask the journal. Instead of the folder by hand, `systemctl edit shop` does the same.'),
      note(
        'A small cell',
        'The shop runs as shop. That is good. But it can still see the homes of all people, talk to every device, and look into /tmp. Does a bakery need that? systemd can build walls around a service:',
        table(['Line', 'What it takes away'], ['`NoNewPrivileges=yes`', 'nobody in there can become more than he is'], ['`ProtectSystem=strict`', 'the whole disk can only be read'], ['`StateDirectory=shop`', 'except /var/lib/shop. That is made for it'], ['`ProtectHome=yes`', 'the homes are empty'], ['`PrivateTmp=yes`', 'a /tmp of its own'], ['`CapabilityBoundingSet=`', 'empty: no piece of the power of root']),
        'And how good is the cell? systemd gives it a mark. 10 is an open barn door, 0 a bank:',
        shell('systemd-analyze security shop | tail -1', on('web1', { users: { shop: [] }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT }, programs: { [SHOP]: SHOP_RUNS } })),
        'This number does not say that somebody will break in. It says how much he could do **afterwards**.',
      ),
      cli('Build the cell for the shop. Get the mark **below 6.0**. The shop writes its orders into /var/lib/shop, and it has to keep running. Use a drop-in.', linux({
        ...on('web1', { users: { shop: [] }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT }, programs: { [SHOP]: { ...SHOP_RUNS, writes: ['/var/lib/shop'] } }, start: 'sudo mkdir -p /var/lib/shop; sudo chown shop /var/lib/shop; sudo systemctl enable --now shop' }),
        goals: [['The mark is below 6.0', 'systemd-analyze security shop | tail -1', ': [0-5]\\.\\d '], ['The shop is running', 'systemctl is-active shop', '^active$'], ['It really runs with the new rules', 'systemctl status shop 2>&1 | grep -c "changed on disk"', '^0$']],
        way: `sudo mkdir -p /etc/systemd/system/shop.service.d
sudo tee /etc/systemd/system/shop.service.d/cell.conf <<'END'
[Service]
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
CapabilityBoundingSet=
StateDirectory=shop
END
sudo systemctl daemon-reload
sudo systemctl restart shop
systemctl is-active shop
systemd-analyze security shop | tail -1`,
      }), 'If it said EROFS: read-only file system, then the wall was good, and the door was missing. StateDirectory is this door. Always build walls one at a time, and look each time whether the shop still bakes.'),
      note(
        'Who goes first?',
        'The shop needs the database. Two words are often mixed up here:',
        table(['Line', 'It says'], ['`After=postgresql.service`', '**when**: if both start, then the shop second'], ['`Wants=postgresql.service`', '**that**: start this one, too. If it fails, I come anyway'], ['`Requires=postgresql.service`', 'without it, I do not come at all']),
        'Usually you want `After` and `Wants` together. But both only help on the same machine. At Panaderya Luna, the database lives on db1, and systemd on web1 knows nothing about it. So a good program can do something itself: try again after a few seconds, instead of dying of insult.',
        'And some units do not run all day. `Type=oneshot` does one thing and is done: a backup, for example. You will need this in the next class but one.',
        key('Everything that has to run is a unit. With its own user, with Restart, and enabled.'),
      ),
      pick('The server was restarted during the night. This morning, the shop is not running. `systemctl status shop` says: `inactive (dead)`, `disabled`. What happened?', ['Nobody ever ran enable', 'The shop has a mistake', 'The disk is full', 'systemd has forgotten it'], 'inactive, not failed: it has not even tried. And disabled is the reason.'),
    ],
    ['start is now, enable is after every restart. Usually you want both.', 'After every change of a unit: daemon-reload.', '217 user, 200 folder, 203 program, 1 the program itself. Then read its lines.', 'Never change files in /usr/lib. A drop-in in /etc survives the update.', 'Secrets go into an EnvironmentFile that only root can read.', 'Restart is a crutch. Watch how often it is needed.'],
    [statusNumber, restartOr, pick('You have changed the unit file and restarted the service. The change does not count. What did you forget?', ['daemon-reload', 'enable', 'sudo', 'A restart of the server'], 'systemd keeps the old file in its memory until you ask it to read again.'), pick('What does `After=postgresql.service` alone do?', ['It only sets the order', 'It starts PostgreSQL', 'It waits until PostgreSQL has finished', 'It restarts the shop when PostgreSQL restarts'], 'After says when. Wants or Requires say that.')],
  ),

  /* ------------------------------------------------------------------------------------------ 5 */
  lesson(
    'Scripts that one can trust',
    'write a script that stops at the first mistake, cleans up behind itself, and may run twice',
    [
      note(
        'The thorough script',
        'Kuya Boy had a script for the backup. Read it, and look for the moment in which it becomes dangerous:',
        shell(`cat backup.sh
ls old
bash backup.sh /srv/shop
ls old`, on('web1', { files: { '~/backup.sh': '#!/usr/bin/env bash\ncd /srv/backup\nrm -rf old/*\ncp -r $1/* .\necho "Backup done"\n', '~/old/photos.tgz': 'x\n', '~/old/thesis.docx': 'y\n', '/srv/shop/prices.txt': 'pan de sal 4\n' } })),
        'The folder /srv/backup did not exist. So `cd` failed, and the script stayed where it was: in the home of Kuya Boy. There it emptied **his** folder old, with the photos and the thesis. Then it said: “Backup done”.',
        'The shell is polite. When something goes wrong, it says so, and **goes on with the next line**. For you at the keyboard that is right, because you are reading along. For a script at 3 AM it is a disaster.',
      ),
      note(
        'One line against it',
        'It stands at the top of every serious script:',
        raw('sh', `#!/usr/bin/env bash
set -euo pipefail`),
        table(['Part', 'It stops when'], ['`-e`', 'a command fails'], ['`-u`', 'you use a variable that does not exist'], ['`-o pipefail`', 'something fails in the middle of a pipe, and not only at its end']),
        shell(`cat typo.sh
bash typo.sh
echo "code $?"`, on('web1', { files: { '~/typo.sh': '#!/usr/bin/env bash\nset -u\ntarget=/srv/backup\nrm -rf "$taget/"*\n' } })),
        'One letter is missing. Without `-u`, `$taget` is empty, and the line says: `rm -rf /*`. That is the whole server. With `-u`, it is one red line and a coffee.',
      ),
      asks(`cat > copy.sh <<'END'
set -e
cp prices.txt /tmp/new.txt
echo "Copied!"
END
bash copy.sh; echo "code $?"`, `cp: cannot stat 'prices.txt': No such file or directory
code 1`, [`cp: cannot stat 'prices.txt': No such file or directory
Copied!
code 0`, `Copied!
code 0`], 'With set -e, the first mistake is the last line. And the code is not 0, so whoever has called the script notices it, too.', on('web1'), 'What does the last line print?'),
      note(
        'The quiet pipe',
        'The number of a pipe is the number of its **last** part. What breaks before that, nobody sees:',
        shell(`cat sort.sh
bash sort.sh
echo "code $?"`, on('web1', { files: { '~/sort.sh': '#!/usr/bin/env bash\nset -e\ncat orders.csv | sort > sorted.csv\necho "$(wc -l < sorted.csv) orders"\n' } })),
        'The file did not exist, `sort` has sorted nothing at all, and is very content with it. The report says: 0 orders. With `-o pipefail`, the script stops at the first line.',
      ),
      note(
        'What -e does not see',
        '`set -e` is a helper, not a guardian angel. It looks away in these places:',
        table(['Place', 'Why'], ['`if`, `while`', 'you are asking, so no is an answer'], ['before `&&` and `||`', 'you have thought about it yourself'], ['`local x=$(…)`', '`local` worked, and only that counts']),
        shell(`cat size.sh
bash size.sh
echo "code $?"`, on('web1', { files: { '~/size.sh': '#!/usr/bin/env bash\nset -e\nsize() {\n  local n=$(cat nope.txt)\n  echo "size: $n"\n}\nsize\n' } })),
        'The last one is mean. Write it in two lines: first `local n`, then `n=$(cat nope.txt)`. Then `-e` sees it.',
      ),
      note(
        'The file with the blank',
        'For the shell, a blank ends a word. `ube cake.jpg` are two files, unless you put quotes around it. The rule is simple: **quotes around every variable**, always. Then you never have to think about it.',
        shell(`cat list.sh
bash list.sh "ube cake.jpg" menu.txt`, on('web1', { files: { '~/list.sh': '#!/usr/bin/env bash\necho "without quotes:"\nfor f in $@; do echo "<$f>"; done\necho "with quotes:"\nfor f in "$@"; do echo "<$f>"; done\n' } })),
        '`"$@"` is everything that somebody has given to the script, each piece in one piece.',
      ),
      asks(`file="ube cake.jpg"
touch "$file"
rm $file; ls`, `rm: cannot remove 'ube': No such file or directory
rm: cannot remove 'cake.jpg': No such file or directory
'ube cake.jpg'`, ['(nothing)', "'ube cake.jpg'", `rm: cannot remove 'ube cake.jpg': No such file or directory
'ube cake.jpg'`], 'Without quotes, rm looks for two files. You were lucky: there was no file called ube.', {}, 'What does the last line print?'),
      note(
        'First ask, then act',
        'A good script checks everything **before** it changes anything. Half a backup is worse than none, because you believe in it.',
        raw('sh', `usage() {
  echo "usage: $0 FOLDER" >&2
  exit 2
}
die() {
  echo "error: $*" >&2
  exit 1
}

[[ $# -eq 1 ]] || usage
[[ -d $1 ]] || die "$1 is not a folder"
command -v rsync >/dev/null \\
  || die "rsync is missing"`),
        'Messages about mistakes go to `>&2`, the second exit. Then they do not end up in the file into which somebody sends the output. And the number at the end is for the next program: 0 is good, 1 is a mistake, 2 usually means that you have called it in the wrong way.',
      ),
      fillraw('The beginning of a script that brings orders to the bakery. Fill in what makes it careful.', 'sh', `#!/usr/bin/env bash
set [[-euo pipefail|-x|+e]]

file=\${1:-}
[ [[-f|-d|-x]] "$file" ] || {
  echo "no such file: $file" [[>&2|> /dev/null|2>&1]]
  exit [[1|0|true]]
}
lp [["$file"|$file|'$file']]`, 'Stop at mistakes, check that it is a file, complain at the second exit, end with a number that is not 0, and quotes around the name. In single quotes, it would try to print a file that is really called $file.', { file: 'print.sh', style: true }),
      note(
        'Clean up behind you',
        'Scripts need a place for half-finished things. `mktemp -d` makes a folder with a name that nobody else has. And `trap … EXIT` says: whatever happens, do this at the end. Also if something breaks, also if somebody presses Ctrl+C.',
        shell(`cat pack.sh
bash pack.sh
ls /tmp`, on('web1', { files: { '~/pack.sh': '#!/usr/bin/env bash\nset -euo pipefail\nwork=$(mktemp -d)\ntrap \'rm -rf "$work"; echo cleaned up\' EXIT\n\ncp /srv/orders.csv "$work/"\necho "never reached"\n' } })),
        'And one more trick: build the file with another name, and only at the very end `mv` it to its place. `mv` on the same disk happens in one moment. So there is never half a backup with the right name.',
      ),
      note(
        'Twice is as good as once',
        'The script broke off in the middle. May you simply start it again? With good scripts, yes. The word for it is **idempotent**: after the second time, everything looks as after the first time.',
        table(['Breaks at the second time', 'Does not'], ['`mkdir /srv/a`', '`mkdir -p /srv/a`'], ['`ln -s new current`', '`ln -sfn new current`'], ['`rm old.txt`', '`rm -f old.txt`'], ['`useradd ben`', '`id ben || useradd ben`'], ['`echo "$x" >> list`', '`grep -qxF "$x" list || echo "$x" >> list`']),
        'Do not say what should be **done**. Say how it should **look** in the end. A whole tool has been built out of this idea, and you will meet it in a later class: Ansible.',
      ),
      sort('The script runs, and then once more by mistake. Is everything still as it should be?', { 'Yes': ['mkdir -p /srv/backup', 'cp prices.txt /srv/shop/', 'ln -sfn v2 current', 'chmod 600 env'], 'No': ['echo "10.0.5.20 db1" >> /etc/hosts', 'useradd ben', 'mv new.txt old.txt'] }, 'The line in hosts is there twice, useradd complains, and mv finds nothing any more.'),
      note(
        'Only pretend',
        'Everything that deletes or overwrites deserves a switch `-n`: say what you **would** do, and do nothing. rsync has it, and yours can have it, too, with four lines:',
        shell(`cat clean.sh
bash clean.sh -n
ls`, on('web1', { files: { '~/clean.sh': '#!/usr/bin/env bash\nset -euo pipefail\ndry=\nif [[ ${1:-} == -n ]]; then dry=yes; fi\nrun() {\n  if [[ $dry ]]; then echo "+ $*"; else "$@"; fi\n}\nfor f in *.log; do\n  run rm "$f"\ndone\n', '~/a.log': '1\n', '~/b.log': '2\n' } })),
      ),
      note(
        'Somebody who reads along',
        'Before you trust a script, three others may look at it:',
        table(['Command', 'What it does'], ['`bash -n x.sh`', 'only reads. Are all brackets closed?'], ['`bash -x x.sh`', 'shows every line before it runs it, with the values'], ['`shellcheck x.sh`', 'knows the mistakes that everybody makes']),
        shell('shellcheck backup.sh', on('web1', { files: { '~/backup.sh': '#!/usr/bin/env bash\ncd /srv/backup\nrm -rf old/*\ncp -r $1/* .\necho "Backup done"\n' } })),
        'It has found both: the `cd` that may fail, and the missing quotes. **shellcheck** would have saved the thesis. Every remark has a number, and for each number there is a page that explains it.',
      ),
      cli('This script has three weak points. Let shellcheck find them, and repair them until it has nothing more to say. The script should still do the same.', linux({
        ...on('web1', { files: { '~/report.sh': '#!/usr/bin/env bash\nfolder=$1\ncd $folder\nday=`date +%F`\ncount=$(ls | wc -l)\necho "$day: $count files" > /tmp/report.txt\n', '/srv/shop/a.txt': '1\n', '/srv/shop/b.txt': '2\n' } }),
        goals: [['shellcheck is silent', 'shellcheck report.sh | wc -l', '^0$'], ['It still counts', 'bash report.sh /srv/shop; cat /tmp/report.txt', ': 2 files$'], ['It stops if the folder does not exist', 'bash report.sh /srv/nope 2>/dev/null || echo stopped', '^stopped$']],
        way: `shellcheck report.sh
sed -i 's/^cd .*/cd "$folder" || exit 1/' report.sh
sed -i 's/=.date +%F.$/=$(date +%F)/' report.sh
cat report.sh
shellcheck report.sh
bash report.sh /srv/shop; cat /tmp/report.txt`,
      }), 'Quotes, a plan for the case that cd fails, and $( ) instead of the old backticks. With set -e at the top, shellcheck would not even complain about the cd.'),
      cli('Write the backup of Kuya Boy again, in `~/backup.sh`. It gets a folder, and packs it into `/srv/backup/shop.tar.gz`. Without a folder, or with a wrong one, it stops with a number that is not 0, and makes nothing. shellcheck must be content.', linux({
        ...on('web1', { files: { '/srv/shop/prices.txt': 'pan de sal 4\n', '/srv/shop/ube cake.jpg': 'yum\n', '/srv/backup/': '', '~/backup.sh': '#!/usr/bin/env bash\n\necho "nothing here yet"\n' }, start: 'sudo chown ana /srv/backup' }),
        goals: [['Without a folder it stops', 'bash ~/backup.sh >/dev/null 2>&1 || echo stopped', '^stopped$'], ['With a folder that does not exist, too', 'bash ~/backup.sh /srv/nope >/dev/null 2>&1 || echo stopped', '^stopped$'], ['It packs a real folder', 'bash ~/backup.sh /srv/shop >/dev/null 2>&1; tar -tzf /srv/backup/shop.tar.gz', 'ube cake\\.jpg'], ['shellcheck is content', 'shellcheck ~/backup.sh | wc -l', '^0$']],
        way: `cat > backup.sh <<'END'
#!/usr/bin/env bash
set -euo pipefail
from=\${1:-}
to=/srv/backup/shop.tar.gz
[[ -d $from ]] || { echo "usage: $0 FOLDER" >&2; exit 2; }
tar -czf "$to.new" -C "$from" .
mv "$to.new" "$to"
echo "packed: $to"
END
shellcheck backup.sh
bash backup.sh /srv/shop
tar -tzf /srv/backup/shop.tar.gz`,
      }), 'With `nano backup.sh` you can write it in peace. Under another name first, then mv: so the old backup stays until the new one is finished.'),
      note(
        'And when not?',
        'The shell is glue. It puts programs together, and there is nothing better for that. But it is a bad language for thinking. Take another one, for example Python, when',
        list('it gets longer than about 100 lines', 'you need lists of things that have properties', 'you have to read JSON, and `jq` is no longer enough', 'you have to calculate more than plus one'),
        'A hundred lines is also where Google draws the line for its own shell scripts.',
        key('set -euo pipefail, quotes around everything, check first, clean up at the end. And let shellcheck read it.'),
      ),
    ],
    ['By default, the shell goes on after a mistake. `set -euo pipefail` stops that.', 'Quotes around every variable. `"$@"` for everything that was passed.', 'First check everything, then change something.', '`trap … EXIT` cleans up, whatever happens.', 'A good script may run twice.', 'bash -n, bash -x, shellcheck. From about 100 lines on, another language.'],
    [whichSwitch, pick('What does `trap \'rm -rf "$work"\' EXIT` do?', ['It deletes the folder when the script ends, for whatever reason', 'It deletes the folder now', 'It keeps the script from ending', 'It catches viruses'], 'EXIT also counts when a mistake ends the script. That is the point.'), pick('Why do messages about mistakes go to `>&2`?', ['So that they are not mixed with the real output', 'So that nobody sees them', 'Because they are twice as important', 'So that the script stops'], 'If somebody writes the output into a file, he still sees the complaint on the screen.'), pick('Which script may run twice without damage?', ['`mkdir -p /srv/a && cp x /srv/a/`', '`mkdir /srv/a && cp x /srv/a/`', '`echo x >> /srv/list`', '`mv x y`'], '-p does not complain if the folder is there already, and cp writes the same thing again.')],
  ),
];
