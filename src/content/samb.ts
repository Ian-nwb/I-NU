/** Systems Administration and Maintenance, second part: the night shift, the web server, backups, watching, and updates. */
import { bars, plot, timeline } from './draw.ts';
import { fromLaptop, keysOn, machine, NGINX, on, SHOP, SHOP_FILES, SHOP_RUNS, SHOP_SITE, SHOP_UNIT } from './luna.ts';
import { cron, full, rollout, tapes } from './toys/sam.ts';
import { asks, cli, fillraw, graph, int, key, lab, lesson, linux, list, match, note, one, order, pick, raw, said, shell, sort, steps, table, value, type Maker } from './types.ts';

/** A website that is only files. */
const MENU_SITE = `server {
    listen 80;
    server_name menu.luna.example;
    root /srv/menu;

    location / {
        try_files $uri $uri/ =404;
    }
}
`;
/** The shop with a certificate, as certbot leaves it. */
const TLS_SITE = `server {
    listen 80;
    server_name luna.example;
    return 301 https://$host$request_uri;
}
server {
    listen 443 ssl;
    server_name luna.example;
    ssl_certificate /etc/letsencrypt/live/luna.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/luna.example/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
    }
}
`;
/** One is about security, one breaks the receipts, and one is a new kernel. */
const UPDATES: Record<string, [string, string, boolean?, string?]> = {
  openssl: ['3.0.13-0ubuntu3.4', '3.0.13-0ubuntu3.6', true],
  mailer: ['2.4.1', '3.0.0', false, 'Error: unknown option "smtp" in mailer.conf. Since 3.0 it is called "relay"'],
  'linux-image-6.8.0-60-generic': ['6.8.0-52.53', '6.8.0-60.63', true],
};
const ACCESS = [
  ['203.0.113.9', '08:58:02', 'GET /', 200],
  ['203.0.113.9', '08:58:03', 'GET /menu', 200],
  ['198.51.100.4', '08:58:40', 'GET /menu', 200],
  ['198.51.100.4', '08:59:11', 'POST /order', 500],
  ['203.0.113.9', '08:59:15', 'POST /order', 500],
  ['192.0.2.77', '08:59:20', 'GET /wp-login.php', 404],
  ['198.51.100.4', '08:59:31', 'POST /order', 500],
  ['203.0.113.9', '08:59:58', 'GET /pay', 502],
].map(([ip, at, what, n]) => `${ip} - - [01/Jun/2026:${at} +0800] "${what} HTTP/1.1" ${n} 512 "-" "Firefox"\n`).join('');

/* ------------------------------------------------ questions with other numbers each time */

const two = (n: number) => String(n).padStart(2, '0');
const cronRead: Maker = (r) => {
  const h = int(r, 1, 11);
  const m = one(r, [0, 15, 30, 45]);
  const d = int(r, 2, 28);
  const [line, right, wrong] = one(r, [
    [`${m} ${h} * * *`, `Every day at ${h}:${two(m)} AM`, [`Every ${h} hours, ${m} minutes past`, `Every day at ${m % 12 || 12}:${two(h)} AM`, `Once, at ${h}:${two(m)} AM`]],
    [`${m} ${h} * * 1`, `Every Monday at ${h}:${two(m)} AM`, [`On the first of the month at ${h}:${two(m)} AM`, `Every day at ${h}:${two(m)} AM`, `Every January at ${h}:${two(m)} AM`]],
    [`${m} ${h} ${d} * *`, `On day ${d} of each month at ${h}:${two(m)} AM`, [`Every ${d} days at ${h}:${two(m)} AM`, `Every day at ${h}:${two(m)} AM`, `In week ${d} at ${h}:${two(m)} AM`]],
    [`*/${m || 10} * * * *`, `Every ${m || 10} minutes`, [`Every day at 0:${two(m || 10)}`, `Every ${m || 10} hours`, `Once an hour, at minute ${m || 10}`]],
    [`${m} 9-17 * * 1-5`, `Every hour from 9 to 17, on working days`, [`At 9 and at 17, on working days`, `Every hour from 9 to 17, every day`, `Every minute from 9 to 17, on working days`]],
  ] as const);
  return pick(`When does \`${line}\` run?`, [right, ...wrong], 'Minute, hour, day, month, weekday. A star means: all of them.');
};
const toUtc: Maker = (r) => {
  const h = int(r, 0, 23);
  const u = (h + 16) % 24;
  return value(`Your server in the cloud runs on UTC. The job has to run at ${two(h)}:00 in Manila. Which hour do you write into the second field of the crontab?`, u, `Manila is 8 hours ahead of UTC. ${h} − 8 ${h < 8 ? 'is below zero, so it is still the evening before' : 'is'}: ${u}.`);
};

const webNumber: Maker = (r) => {
  const all = [
    ['502', 'Nobody answers behind nginx', 'The program is not running, or listens somewhere else.'],
    ['504', 'Somebody answers behind nginx, but much too slowly', 'nginx has waited for a minute, and then given up.'],
    ['403', 'nginx may not read the file, or the folder has no index page', 'Look at the rights with ls -l, and into error.log.'],
    ['500', 'The program itself has a mistake', 'nginx only passes this number on. The reason is in the log of the program.'],
    ['413', 'The customer sends more than is allowed', 'The limit is called client_max_body_size.'],
  ] as const;
  const [n, right, why] = one(r, all);
  return pick(`The browser shows **${n}**. What has happened?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3)], why);
};
const whichPlace: Maker = (r) => {
  const strict = r() < 0.4;
  const file = one(r, ['ube.jpg', 'flan.jpg', 'menu.pdf', 'price.pdf']);
  const jpg = file.endsWith('jpg');
  const right = strict || !jpg ? 'the second one' : 'the third one';
  return pick(
    `A site has three blocks: \`location /\`, \`location ${strict ? '^~ ' : ''}/img/\` and \`location ~ \\.jpg$\`. Somebody asks for \`/img/${file}\`. Which block answers?`,
    [right, ...['the first one', 'the second one', 'the third one'].filter((x) => x !== right)],
    strict ? 'With ^~, the beginning keeps it for itself. No pattern is asked.' : jpg ? 'The pattern fits, and a pattern beats a normal beginning.' : 'The pattern does not fit. So the longest beginning counts, and /img/ is longer than /.',
  );
};
const lostHours: Maker = (r) => {
  const every = one(r, [4, 6, 8, 12]);
  const last = every * int(r, 1, Math.floor(20 / every));
  const died = last + int(r, 1, every - 1);
  return value(`A backup runs every ${every} hours, starting at midnight. The disk dies at ${two(died)}:00. How many hours of work are gone?`, died - last, `The last backup was at ${two(last)}:00. ${died} − ${last} = ${died - last}. In the worst case, it would be nearly ${every}.`);
};
const howManyTapes: Maker = (r) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const d = int(r, 1, 5);
  const inc = r() < 0.6;
  return value(
    `Every evening something is saved: on Sunday everything, on the other days ${inc ? 'only what is new since the evening before' : 'everything that is new since Sunday'}. The disk dies on **${days[d]} at noon**. How many backups do you need to get everything back?`,
    inc ? d + 1 : 2,
    inc ? `Sunday, and then every single evening until ${days[d - 1]}: ${d + 1}. If one of them is broken, the chain ends there.` : `Sunday, and the last one from ${days[d - 1]}. Never more than two.`,
  );
};
const mayFail: Maker = (r) => {
  const n = int(r, 2, 30) * 100000;
  const [text, part] = one(r, [['99.9 %', 1000], ['99.5 %', 200], ['99 %', 100]] as const);
  return value(`You promise that ${text} of all requests work. This month there are ${n.toLocaleString('en-US')}. How many may fail?`, n / part, `One of ${part} may fail. ${n.toLocaleString('en-US')} ÷ ${part} = ${(n / part).toLocaleString('en-US')}.`);
};
const howLongLeft: Maker = (r) => {
  const size = one(r, [100, 200, 500]);
  const perDay = one(r, [2, 4, 5, 10]);
  const days = int(r, 3, 12);
  const used = size - perDay * days;
  return value(`A disk has ${size} GB, ${used} GB are in use, and every day there are ${perDay} GB more. In how many days is it full?`, days, `${size - used} GB are left. ${size - used} ÷ ${perDay} = ${days} days. “${Math.round((used / size) * 100)} % full” would not have told you that.`);
};
const endsWhen: Maker = (r) => {
  const all = [['Ubuntu 22.04', '2027'], ['Ubuntu 24.04', '2029'], ['Ubuntu 26.04', '2031']] as const;
  const [name, y] = one(r, all);
  return pick(`**${name}** is an LTS version. Until when does it get its normal security updates?`, [`Until spring ${y}`, ...['2025', '2027', '2029', '2031', '2036'].filter((x) => x !== y).sort(() => r() - 0.5).slice(0, 3).map((x) => `Until spring ${x}`)], 'An LTS version comes every two years, in April, and gets five years. The name says when it was born.');
};
const waveMath: Maker = (r) => {
  const all = one(r, [200, 400, 1000]);
  const first = one(r, [2, 5, 10]);
  const hours = int(r, 2, 20);
  const wait = one(r, [1, 24]);
  const caught = wait >= hours;
  return pick(`An update has a mistake that shows after ${hours} hours. You give it to ${first} machines, wait for ${wait === 1 ? 'one hour' : 'one day'}, and then to all ${all}. How many machines fall over?`, caught ? [String(first), String(all), '0'] : [String(all), String(first), '0'], caught ? 'You have waited longer than the mistake needs. So you see it in time, and stop.' : 'You have not waited long enough. When the first ones fall over, all the others already have it.');
};

export const SAMB = [
  /* ------------------------------------------------------------------------------------------ 6 */
  lesson(
    'At three in the morning, without you',
    'let a server work at night, and notice when it did not',
    [
      note(
        'Somebody who never sleeps',
        'The backup should run at 2 AM, when nobody orders. You could set an alarm clock. Or you tell **cron**. That is a small program that wakes up every minute, looks at a table, and starts whatever is due.',
        raw('sh', `# m  h  dom mon dow  command
  0  2  *   *   *    /opt/backup.sh
 30  6  *   *   1-5  /opt/bake-list.sh
  0  0  1   *   *    /opt/invoices.sh`),
        'Five fields, then the command. Minute, hour, day of the month, month, weekday. 0 is Sunday, and so is 7.',
        table(['Written as', 'It means'], ['`*`', 'every'], ['`1-5`', 'from 1 to 5'], ['`1,15`', '1 and 15'], ['`*/10`', 'every ten, so 0, 10, 20 …'], ['`@reboot`', 'instead of all five: once, when the machine starts']),
        '`crontab -e` opens your own table, `crontab -l` shows it. Every user has one. The one of root is the one with the power.',
      ),
      note('Turn the wheels', cron),
      pick('The new colleague wanted a backup “every night at 2”, and wrote `* 2 * * * /opt/backup.sh`. What happens?', ['The backup starts 60 times each night', 'The backup runs every night at 2', 'It runs every two hours', 'Nothing, that is a mistake in the table'], 'A star in the first field means every minute. From 2:00 to 2:59. Sixty backups at the same time, and in the morning the disk is full.'),
      note(
        'At night, everything is different',
        'You have tested the script, and it works. At night, it does not. The reason: when you sign in, your shell gets ready: it reads your files and knows many folders. cron starts the command in an almost **empty room**. This is all it knows:',
        shell('cat /tmp/env.txt', on('web1', { start: `echo '* * * * * env > /tmp/env.txt' | crontab -; sleep 70` })),
        table(['Trap', 'The way out'], ['`PATH` is short', 'write full paths, or set PATH in the first line of the table'], ['it starts in your home', '`cd` in the script, or full paths'], ['nobody sees what it says', '`>> /var/log/backup.log 2>&1`'], ['a `%` ends the command', 'write `\\%`, or put it into the script'], ['the script must be allowed to run', '`chmod +x`']),
        'Did it start at all? The journal knows: `journalctl -t CRON`. Whether it **worked**, it does not know.',
      ),
      cli('For three nights there has been no backup. The table and the script are there. Find out why, and repair it. Then let a day go by with `sleep 1d`, and look whether there is a file in /srv/backup.', linux({
        ...on('web1', { files: { '~/bin/backup.sh': '#!/usr/bin/env bash\nset -euo pipefail\ntar -czf "/srv/backup/shop-$(date +%F).tar.gz" -C /srv/shop .\necho "saved"\n', '/srv/shop/prices.txt': 'pan de sal 4\n', '/srv/backup/': '' }, start: `sudo chown ana /srv/backup; echo '0 2 * * * backup.sh' | crontab -; sleep 3d` }),
        goals: [['The table has the full path', 'crontab -l', '^0 2 \\* \\* \\* .*/home/ana/bin/backup\\.sh'], ['There is a backup from the night', 'ls /srv/backup', 'shop-2026-06-\\d\\d\\.tar\\.gz']],
        way: `crontab -l
journalctl -t CRON -n 2
ls -l bin/backup.sh
chmod +x bin/backup.sh
echo '0 2 * * * /home/ana/bin/backup.sh >> /home/ana/backup.log 2>&1' | crontab -
sleep 1d
ls /srv/backup
cat backup.log`,
      }), 'Two mistakes at once: cron does not know the folder bin in your home, and the script was not allowed to run. With the log, you would have known it on the first morning. The trick with `sleep 1d` only works at this university.'),
      note(
        'Test it like cron',
        'You do not have to wait until 2 AM to find out whether it works. Lock yourself into the same empty room:',
        shell(`env -i PATH=/usr/bin:/bin HOME=$HOME \\
  sh -c '/home/ana/bin/backup.sh'
env -i PATH=/usr/bin:/bin HOME=$HOME \\
  sh -c 'backup.sh'`, on('web1', { oops: true, files: { '~/bin/backup.sh': '#!/usr/bin/env bash\necho saved\n' }, start: 'chmod +x bin/backup.sh' })),
        '`env -i` throws away everything that your shell has brought along. What works here also works at night.',
      ),
      note(
        'Two at the same time',
        'The backup usually takes ten minutes. Today it takes three hours, because somebody has uploaded a wedding video. What if cron starts the next one in the meantime? Then two of them write into the same file.',
        'A **lock** helps. Whoever holds it is inside. Everybody else has to wait, or goes home with `-n`:',
        shell(`flock -n /run/backup.lock ./backup.sh
echo "code $?"`, on('web1', { locked: ['/run/backup.lock'], files: { '~/backup.sh': 'echo saved\n' }, start: 'chmod +x backup.sh' })),
        'Somebody else was still in there, so nothing was started, and the number is 1. The nice thing: the lock hangs on the program, not on the file. If the program dies, the lock is free again.',
      ),
      note(
        'The younger sibling',
        'systemd has a clock, too: **timers**. You need two small files. One says **what**, the other one **when**:',
        raw('conf', `[Unit]
Description=Backup of the shop

[Service]
Type=oneshot
User=backup
ExecStart=/usr/local/bin/backup.sh`, { file: 'backup.service' }),
        raw('conf', `[Unit]
Description=Every night at 2

[Timer]
OnCalendar=*-*-* 02:00
Persistent=true

[Install]
WantedBy=timers.target`, { file: 'backup.timer' }),
        table(['What a timer can do better', ''], ['The journal keeps everything it says', '`journalctl -u backup`'], ['You see at once whether it failed', '`systemctl --failed`'], ['You can start it by hand, in exactly the same room', '`systemctl start backup`'], ['`Persistent=true`', 'the machine was off at 2? Then it catches up'], ['It never runs twice at the same time', 'a service is running, or it is not']),
      ),
      note(
        'When exactly?',
        'You do not have to guess whether a time is right. Ask:',
        shell(`systemd-analyze calendar "Mon..Fri 06:30"
systemctl list-timers`, on('web1', { files: { '/usr/local/bin/backup.sh': '#!/usr/bin/env bash\necho saved\n', '/etc/systemd/system/backup.service': '[Service]\nType=oneshot\nExecStart=/usr/local/bin/backup.sh\n', '/etc/systemd/system/backup.timer': '[Timer]\nOnCalendar=*-*-* 02:00\nPersistent=true\n[Install]\nWantedBy=timers.target\n' }, start: 'sudo systemctl enable --now backup.timer; sleep 1d' })),
        'You enable the **timer**, not the service. The service has no `[Install]` at all, it is only ever started by its clock.',
      ),
      fillraw('The bake list has to be printed on working days at 5:15 AM. If the machine was off, then as soon as it is back.', 'conf', `[Timer]
[[OnCalendar|OnTime|Cron]]=[[Mon..Fri 05:15|1-5 05:15|15 5 * * 1-5]]
[[Persistent|Repeat|Restart]]=true

[Install]
WantedBy=[[timers.target|multi-user.target|cron.target]]`, 'OnCalendar has its own language, with names for the days. And timers hang on timers.target.', { file: 'bake-list.timer', style: true }),
      cli('The service `backup.service` is ready. Give it a timer: every night at 2, and it should catch up if the machine was off. Turn it on, let a day go by, and look.', linux({
        ...on('web1', { files: { '/usr/local/bin/backup.sh': '#!/usr/bin/env bash\nset -euo pipefail\ntar -czf "/srv/backup/shop-$(date +%F).tar.gz" -C /srv/shop .\necho "saved"\n', '/srv/shop/prices.txt': 'pan de sal 4\n', '/srv/backup/': '', '/etc/systemd/system/backup.service': '[Unit]\nDescription=Backup of the shop\n\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/backup.sh\n' } }),
        goals: [['The timer is running', 'systemctl is-active backup.timer', '^active$'], ['It also comes back after a restart', 'systemctl is-enabled backup.timer', '^enabled$'], ['It rings at 2 AM', 'systemctl list-timers', '02:00.*backup\\.timer'], ['It would catch up', 'systemctl cat backup.timer', '^Persistent=(true|yes)$'], ['A backup from the night', 'ls /srv/backup', 'shop-.*\\.tar\\.gz']],
        way: `sudo tee /etc/systemd/system/backup.timer <<'END'
[Unit]
Description=Every night at 2

[Timer]
OnCalendar=*-*-* 02:00
Persistent=true

[Install]
WantedBy=timers.target
END
sudo systemctl daemon-reload
sudo systemctl enable --now backup.timer
systemctl list-timers
sleep 1d
ls /srv/backup
journalctl -u backup -n 3`,
      }), 'The same name in front of the dot, and they find each other. And now `systemctl start backup` makes one whenever you like.'),
      note(
        'The silence',
        'The most dangerous job is not the one that fails loudly. It is the one that has not run for eight weeks, and nobody knows. A dead man does not call.',
        'So turn it around: the job reports when it was **good**. And somebody else, on another machine, starts to shout when the report is missing. This is called a **dead man’s switch**, from the lever that a train driver has to hold.',
        raw('sh', `# last line of backup.sh
curl -fsS https://watch.example/ok/backup

# on the other machine, every morning:
find /srv/backup -name '*.gz' -mtime -1 \\
  | grep -q . || echo "no backup!"`),
        'The second one asks the only question that counts: is there a file, and is it younger than one day?',
      ),
      note(
        'Whose 2 AM?',
        'Many servers in the cloud run on **UTC**. When it is 2 AM in Manila, it is 6 PM there, on the day before.',
        shell(`date
date -u`, on('web1')),
        'Write next to every time in which zone it is meant. And if a server stands in a country that changes its clocks in summer, one night has 2:30 AM twice, and another one does not have it at all. The Philippines have not done that since 1990. Be glad.',
        key('Full paths, a log, and a test in the empty room. And somebody who shouts when it stays quiet.'),
      ),
      sort('cron or a timer?', { 'cron is enough': ['Empty a folder with old pictures once a week', 'A small reminder on your own laptop'], 'Better a timer': ['The backup, which must not be missed', 'A job on a machine that is switched off at night', 'A job that sometimes takes longer than the pause'] }, 'cron is one line, and it is everywhere, also on machines without systemd. A timer is more to write, and tells you more.'),
    ],
    ['Minute, hour, day, month, weekday. A star in the first field means 60 times.', 'cron starts in an empty room: full paths, `chmod +x`, and a log.', '`flock -n` lets only one in.', 'A timer needs two files with the same name, and you enable the timer.', '`Persistent=true` catches up.', 'The good job reports. Somebody else shouts when the report is missing.'],
    [cronRead, toUtc, pick('A script works when you start it, but not from cron. What is the most likely reason?', ['It uses a program that is not in the short PATH of cron', 'cron is too slow', 'Scripts cannot run at night', 'The time is wrong'], 'Test it with env -i. Then you see the same thing as cron.'), pick('What does `Persistent=true` in a timer do?', ['It catches up if the machine was off', 'It repeats the job until it works', 'It keeps the service running', 'It saves the output'], 'systemd remembers when it rang last. If a time has been missed, it rings right after the start.')],
  ),

  /* -------------------------------------------------------------------------------------- lab 1 */
  lab(
    'The new server',
    'Panaderya Luna gets a machine for the backups: bak1. It is empty, it has a password, and it is open to the world. You have one afternoon.',
    note(
      'What it should become',
      'The provider has sent a mail: “Your server 10.0.5.30 is ready. User ana, password see SMS.” That is all.',
      list('Only with a key, for you and for Ben', 'An account `vault` for the jobs, that nobody can sign in with', 'A folder that only this account and the group `keepers` can open', 'A job that throws away old backups', 'A page about it'),
      'You do it in this order, and there is a reason for the order: first the door, then the rooms, then the furniture.',
    ),
    cli('**The door.** Make a key, bring it to bak1, and then switch off passwords and root there. Check it before you reload.', linux({
      ...fromLaptop({ bak1: machine(30, { up: 0.02, files: { '/etc/ssh/sshd_config.d/50-cloud-init.conf': 'PasswordAuthentication yes\n' } }) }),
      goals: [['You come in with your key', 'ssh -o BatchMode=yes bak1 hostname', '^bak1$'], ['Passwords are off', 'bak1: sudo sshd -T | grep ^passwordauthentication', 'no$'], ['root stays outside', 'bak1: sudo sshd -T | grep permitrootlogin', 'no$'], ['It already counts', 'ssh -o BatchMode=yes stranger@bak1 2>&1', 'denied \\(publickey\\)']],
      way: `ssh-keygen -t ed25519
ssh-copy-id bak1
ssh bak1
sudo tee /etc/ssh/sshd_config.d/10-luna.conf <<'END'
PasswordAuthentication no
PermitRootLogin no
END
sudo sshd -t
sudo sshd -T | grep -E 'passwordauth|permitroot'
sudo systemctl reload ssh
exit
ssh bak1 hostname`,
    }), 'Ten minutes after its birth, the door is closed. In real life the first strangers rattle at it within the same hour.'),
    cli('**The people.** Ben takes care of this server, too: account, bash, a home, sudo, and his key from `~/ben.pub`. And the account `vault` for the job: a system account, without a shell.', linux({
      ...on('bak1', { up: 0.05, files: { '~/ben.pub': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDesk77 ben@desktop\n' } }),
      goals: [['Ben has a home, bash, and sudo', 'getent passwd ben; id -nG ben', '/home/ben:/bin/bash\\n.*sudo'], ['Ben’s key belongs to Ben', "sudo stat -c '%U %a' /home/ben/.ssh/authorized_keys", '^ben [46]00$'], ['vault is a system account', 'id -u vault', '^[1-9]\\d\\d$'], ['Nobody can sign in with vault', 'getent passwd vault', 'nologin$']],
      way: `sudo useradd -m -s /bin/bash -c "Ben Cruz" -G sudo ben
sudo install -d -m 700 -o ben -g ben /home/ben/.ssh
sudo install -m 600 -o ben -g ben ben.pub /home/ben/.ssh/authorized_keys
sudo useradd --system --shell /usr/sbin/nologin vault
id ben; id vault`,
    }), 'One account for each human, and one for each job. If something strange happens in the log, you know who it was.'),
    cli('**The room.** Make the group `keepers` with Ben and you in it, and the folder /srv/backup: it belongs to `vault` and to this group. New files belong to the group, too. Others cannot even look inside.', linux({
      ...on('bak1', { up: 0.05, users: { ben: ['sudo'] }, start: 'sudo useradd --system --shell /usr/sbin/nologin vault' }),
      goals: [['The folder is right', "stat -c '%U %G %a' /srv/backup", '^vault keepers 2770$'], ['Ben is a keeper, and still in sudo', 'id -nG ben', '^(?=.*sudo)(?=.*keepers)'], ['You are, too', 'id -nG ana', '^(?=.*sudo)(?=.*keepers)']],
      way: `sudo groupadd keepers
sudo usermod -aG keepers ben
sudo usermod -aG keepers ana
sudo install -d -m 2770 -o vault -g keepers /srv/backup
ls -ld /srv/backup`,
    }), 'Backups contain everything: names, addresses, orders. Whoever may read the backup may read the whole company.'),
    cli('**The broom.** Write /usr/local/bin/old-backups.sh. It deletes everything called `*.tar.gz` in /srv/backup that is older than 7 days, and nothing else. shellcheck should be content. Then run it.', linux({
      ...on('bak1', { up: 9, files: { '/srv/backup/shop-2026-05-20.tar.gz': 'a\n', '/srv/backup/shop-2026-05-21.tar.gz': 'b\n', '/srv/backup/shop-2026-05-31.tar.gz': 'c\n', '/srv/backup/README': 'Do not delete me\n' }, start: 'sudo touch -d "2026-05-20 02:00" /srv/backup/shop-2026-05-20.tar.gz; sudo touch -d "2026-05-21 02:00" /srv/backup/shop-2026-05-21.tar.gz /srv/backup/README; sudo touch -d "2026-05-31 02:00" /srv/backup/shop-2026-05-31.tar.gz' }),
      goals: [['The script can be started', "stat -c '%a' /usr/local/bin/old-backups.sh", '^7[05][05]$'], ['shellcheck is content', 'shellcheck /usr/local/bin/old-backups.sh | wc -l', '^0$'], ['The old ones are gone', 'ls /srv/backup | grep -c "05-2"', '^0$'], ['The young one and the README are still there', 'ls /srv/backup', 'README\\s+shop-2026-05-31']],
      way: `sudo tee /usr/local/bin/old-backups.sh <<'END'
#!/usr/bin/env bash
set -euo pipefail
find /srv/backup -name '*.tar.gz' -mtime +7 -print -delete
END
sudo chmod 755 /usr/local/bin/old-backups.sh
shellcheck /usr/local/bin/old-backups.sh
find /srv/backup -name '*.tar.gz' -mtime +7
sudo /usr/local/bin/old-backups.sh
ls /srv/backup`,
    }), 'First the same find without `-delete`, and read the list. Then with it. That is the whole secret of people who have never deleted the wrong thing.'),
    cli('**The night shift.** Let the broom run every Sunday at 4 AM, with a timer called `old-backups`. The script is already there.', linux({
      ...on('bak1', { up: 9, files: { '/usr/local/bin/old-backups.sh': "#!/usr/bin/env bash\nset -euo pipefail\nfind /srv/backup -name '*.tar.gz' -mtime +7 -print -delete\n", '/srv/backup/shop-2026-05-20.tar.gz': 'a\n' }, start: 'sudo touch -d "2026-05-20 02:00" /srv/backup/shop-2026-05-20.tar.gz' }),
      goals: [['The timer is on, also after a restart', 'systemctl is-enabled old-backups.timer; systemctl is-active old-backups.timer', '^enabled\\nactive$'], ['It rings on Sunday at 4', 'systemctl list-timers', 'Sun .*04:00.*old-backups\\.timer'], ['The service does one thing and is done', 'systemctl cat old-backups.service', '^Type=oneshot$']],
      way: `sudo tee /etc/systemd/system/old-backups.service <<'END'
[Unit]
Description=Throw away old backups

[Service]
Type=oneshot
ExecStart=/usr/local/bin/old-backups.sh
END
sudo tee /etc/systemd/system/old-backups.timer <<'END'
[Unit]
Description=Every Sunday at 4

[Timer]
OnCalendar=Sun 04:00
Persistent=true

[Install]
WantedBy=timers.target
END
sudo systemctl daemon-reload
sudo systemctl enable --now old-backups.timer
systemctl list-timers`,
    }), 'And if you want to see it work: `sudo systemctl start old-backups`, and then `journalctl -u old-backups`.'),
    order('Why this order? Put it back together.', ['Close the door: keys, no passwords, no root', 'Accounts for people and jobs', 'Folders and their rights', 'Scripts, tested by hand', 'Timers for the scripts', 'The page about the server'], 'Everything needs the thing before it: a folder needs an owner, a timer needs a script. And a door that stays open until the evening is a door that was open.'),
    note(
      'The page',
      raw('txt', `# bak1, the backups
What for:  copies of web1 and db1
If it dies: nobody notices today.
           That is the problem
Where:     10.0.5.30, Ubuntu 24.04
Way in:    ssh, only with a key
           (Ana, Ben)
Accounts:  vault does the work
Folder:    /srv/backup, 2770,
           group keepers
Timers:    old-backups, Sun 04:00
Who:       Ana, 0917 000 0001`),
      'One afternoon. The machine is not finished, no machine ever is. But from today on, somebody other than you could take care of it.',
    ),
  ),

  /* ------------------------------------------------------------------------------------------ 7 */
  lesson(
    'The doorman of the web',
    'put nginx in front of a program, read its complaints, and give it a lock that renews itself',
    [
      note(
        'Why a doorman?',
        'The shop listens on port 3000, and only on its own machine. That is on purpose. In front of it stands **nginx**, you say “engine x”. Only nginx talks to the world.',
        graph([['c', 'Customer', 0.5, 0, 'gold'], ['n', 'nginx\n---\nports 80 and 443', 0.5, 1.3, 'blue'], ['s', 'shop\n---\n127.0.0.1:3000', 0, 2.7], ['f', 'pictures\n---\n/srv/menu', 1, 2.7]], [['c', 'n'], ['n', 's'], ['n', 'f']]),
        list('It does the encryption, so the shop does not have to', 'It hands out pictures and files by itself, and very fast', 'Many websites can live behind one address', 'It takes new rules without hanging up on anybody', 'Whoever attacks meets a program that has been hardened for more than twenty years, and not yours from three weeks ago'),
      ),
      note(
        'Where things are',
        table(['Place', 'What is there'], ['`/etc/nginx/nginx.conf`', 'the beginning. It includes all the others'], ['`sites-available/`', 'one file for each website. Here you write'], ['`sites-enabled/`', 'links to those that are on. Here nginx reads'], ['`access.log`', 'who came, what he wanted, what he got'], ['`error.log`', 'why it did not work']),
        'And three commands, always in this order:',
        raw('sh', `sudo nginx -t
sudo systemctl reload nginx
curl -I http://luna.example`),
        'Check the rules. Take them over. Look from outside whether it is true.',
      ),
      note(
        'A website out of files',
        'The menu of the bakery is only a few files. For that you need no program behind it:',
        raw('conf', `server {
    listen 80;
    server_name menu.luna.example;
    root /srv/menu;

    location / {
        try_files $uri $uri/ =404;
    }
}`, { file: 'sites-available/menu' }),
        table(['Line', 'What it says'], ['`listen`', 'on which port'], ['`server_name`', 'for which name. All names of the server arrive at the same address, and the browser says which one it means'], ['`root`', 'in this folder, the website begins'], ['`try_files`', 'first the file, then the folder, otherwise 404']),
        shell(`curl -s -H 'Host: menu.luna.example' localhost
curl -s localhost`, on('web1', { services: { nginx: NGINX }, files: { '/srv/menu/index.html': '<h1>Menu</h1>\n', '/etc/nginx/sites-available/menu': MENU_SITE }, start: 'sudo ln -s /etc/nginx/sites-available/menu /etc/nginx/sites-enabled/; sudo systemctl reload nginx' })),
        'With `-H \'Host: …\'` you can test a website before its name even points to your server. And if nobody feels responsible for a name, the default site answers.',
      ),
      cli('The menu should go online. The file is in `sites-available`, but it is not switched on, and there is a small mistake in it. Let nginx tell you which one.', linux({
        ...on('web1', { services: { nginx: NGINX }, files: { '/srv/menu/index.html': '<h1>Menu</h1>\n', '/etc/nginx/sites-available/menu': MENU_SITE.replace('root /srv/menu;', 'root /srv/menu') } }),
        goals: [['The menu can be seen', "curl -s -H 'Host: menu.luna.example' localhost", '<h1>Menu</h1>'], ['The rules are without mistakes', 'sudo nginx -t 2>&1', 'test is successful'], ['The other website still works', 'curl -s localhost', 'Welcome to nginx']],
        way: `cat /etc/nginx/sites-available/menu
sudo ln -s /etc/nginx/sites-available/menu /etc/nginx/sites-enabled/
sudo nginx -t
sudo sed -i 's|root /srv/menu$|root /srv/menu;|' /etc/nginx/sites-available/menu
sudo nginx -t
sudo systemctl reload nginx
curl -s -H 'Host: menu.luna.example' localhost`,
      }), 'A missing semicolon. nginx often names the line **after** the mistake, because only there does it become strange. So always look one line up, too.'),
      note(
        'Which rule wins?',
        'A site usually has several `location` blocks. It is not simply the first one that counts. nginx asks in this order:',
        table(['Block', 'When'], ['`location = /img/`', 'exactly this path. Then it is over'], ['`location ^~ /img/`', 'this beginning, and do not ask any patterns'], ['`location ~ \\.jpg$`', 'a pattern. The first one in the file that fits'], ['`location /img/`', 'the **longest** beginning that fits']),
        'So a pattern beats a normal beginning, even if the beginning stands further up. Nearly everybody gets that wrong once.',
      ),
      asks(`sudo tee /etc/nginx/sites-enabled/default <<'END'
server {
  listen 80;
  location /      { return 200 "A\\n"; }
  location /img/  { return 200 "B\\n"; }
  location ~ jpg$ { return 200 "C\\n"; }
}
END
sudo systemctl reload nginx
curl -s localhost/img/ube.jpg`, 'C', ['B', 'A'], '/img/ is the longest beginning that fits. But then the patterns are asked, and jpg$ fits. Patterns win.', on('web1', { services: { nginx: NGINX } })),
      asks(`sudo tee /etc/nginx/sites-enabled/default <<'END'
server {
  listen 80;
  location /         { return 200 "A\\n"; }
  location ~ jpg$    { return 200 "C\\n"; }
  location ^~ /img/  { return 200 "B\\n"; }
}
END
sudo systemctl reload nginx
curl -s localhost/img/ube.jpg`, 'B', ['C', 'A'], 'With ^~ the beginning says: this is mine, do not ask any patterns.', on('web1', { services: { nginx: NGINX } }), 'And now?'),
      note(
        'In front of a program',
        'For the shop, nginx passes the question on, and brings back the answer. That is called a **reverse proxy**:',
        raw('conf', `location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For
                     $remote_addr;
    proxy_set_header X-Forwarded-Proto
                     $scheme;
}`),
        'Without the last three lines, the shop thinks that all customers are called 127.0.0.1, because only nginx ever talks to it. Then nobody can be blocked, and every log is useless.',
        'And mind one single character: the slash at the end of the address.',
        table(['`proxy_pass` in `location /api/`', 'Somebody asks for `/api/bread`. The program gets'], ['`http://…:3000;`', '`/api/bread`'], ['`http://…:3000/;`', '`/bread`']),
      ),
      asks(`sudo tee /etc/nginx/conf.d/api.conf <<'END'
server {
  listen 8080;
  location /api/ {
    proxy_pass http://127.0.0.1:3000/;
  }
}
END
sudo systemctl reload nginx
curl -s localhost:8080/api/health`, 'ok', ['{"error":"not found"}', '<h1>Panaderya Luna</h1>'], 'With the slash at the end, /api/ is cut off. The shop is asked for /health, and it knows that. Without the slash it would be asked for /api/health, and shrug.', on('web1', { users: { shop: [] }, services: { nginx: NGINX }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT }, programs: { [SHOP]: SHOP_RUNS }, start: 'sudo systemctl enable --now shop' }), 'The shop only knows the paths / and /health. What does the last line print?'),
      note(
        'What the numbers say',
        table(['Number', 'What has happened'], ['**403**', 'the file is there, but nginx may not read it. Or the folder has no index.html'], ['**404**', 'nothing with this name'], ['**413**', 'the customer sends too much. Without `client_max_body_size`, 1 MB is the limit'], ['**502**', 'nginx is fine. Behind it, nobody answers'], ['**504**', 'behind it, somebody takes too long'], ['**500**', 'the program behind it has a mistake']),
        'When everybody shouts “nginx is broken!”, it is usually a 502. nginx is only the one who brings the bad news. The reason stands in its diary:',
        shell(`curl -sI -H 'Host: luna.example' localhost | head -1
sudo tail -1 /var/log/nginx/error.log`, on('web1', { users: { shop: [] }, services: { nginx: NGINX }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT, '/etc/nginx/sites-available/shop': SHOP_SITE }, programs: { [SHOP]: SHOP_RUNS }, start: 'sudo ln -s /etc/nginx/sites-available/shop /etc/nginx/sites-enabled/; sudo systemctl reload nginx' })),
        '`Connection refused while connecting to upstream`. Upstream is whoever stands behind it. So: is the shop running?',
      ),
      match('Which number, and where do you look first?', { '502': 'systemctl status shop', '500': 'journalctl -u shop', '403': 'ls -l /srv/menu', '404': 'the line `root` of the site', '413': 'client_max_body_size' }, 'With 502 the program is gone. With 500 it is there, and has a problem that only it can explain.'),
      cli('Two calls at the same time. **luna.example** shows 502, and **menu.luna.example** shows 403. Find both reasons, and repair them. The shop should also be there after the next restart.', linux({
        ...on('web1', { users: { shop: [] }, services: { nginx: NGINX }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT, '/srv/menu/index.html': '<h1>Menu</h1>\n', '/etc/nginx/sites-available/menu': MENU_SITE, '/etc/nginx/sites-available/shop': SHOP_SITE }, programs: { [SHOP]: SHOP_RUNS }, start: 'sudo ln -s /etc/nginx/sites-available/shop /etc/nginx/sites-enabled/; sudo ln -s /etc/nginx/sites-available/menu /etc/nginx/sites-enabled/; sudo systemctl reload nginx; sudo chmod 700 /srv/menu' }),
        goals: [['The shop answers', "curl -s -H 'Host: luna.example' localhost", 'Panaderya Luna'], ['The menu can be read', "curl -s -H 'Host: menu.luna.example' localhost", '<h1>Menu</h1>'], ['The shop starts with the machine', 'systemctl is-enabled shop', '^enabled$'], ['Others still may not write into the menu', "stat -c '%a' /srv/menu", '^7[05]5$']],
        way: `curl -sI -H 'Host: luna.example' localhost
curl -sI -H 'Host: menu.luna.example' localhost
sudo tail -2 /var/log/nginx/error.log
systemctl status shop
sudo systemctl enable --now shop
ls -ld /srv/menu
sudo chmod 755 /srv/menu
curl -s -H 'Host: menu.luna.example' localhost`,
      }), 'Two different numbers, two different places, and one log that names both. And never 777: nginx has to read, and nobody has to write.'),
      note(
        'The lock',
        'Without encryption, everybody in the coffee shop can read along. With a **certificate**, the server proves that it really is luna.example, and the line is encrypted. Let’s Encrypt gives them away for free, and `certbot` does all the work:',
        shell('sudo certbot --nginx -d luna.example', on('web1', { users: { shop: [] }, services: { nginx: NGINX }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT, '/etc/nginx/sites-available/shop': SHOP_SITE }, programs: { [SHOP]: SHOP_RUNS }, start: 'sudo systemctl enable --now shop; sudo ln -s /etc/nginx/sites-available/shop /etc/nginx/sites-enabled/; sudo systemctl reload nginx' })),
        'How do they know that the name belongs to you? They ask for a secret file at `http://luna.example/.well-known/…`. Only somebody who has this server in his hands can put it there. That is why the name has to point here already, and port 80 has to be open.',
        'certbot writes the lines for port 443 into your site, and sends everybody from http to https.',
      ),
      note(
        'Shorter and shorter',
        'A certificate has a date on which it ends. All certificate authorities have agreed to make this time shorter, step by step:',
        bars([['until 2026', 398], ['now', 200], ['2027', 100], ['2029', 47]], { cap: 'Days for which a certificate may be valid at most. The steps are always on March 15', h: 100 }),
        'Let’s Encrypt is even stricter: 90 days today, 64 from February 2027, 45 from February 2028. The idea behind it: a stolen key is worthless sooner, and nobody can do it by hand any more. So nobody can forget it.',
        'certbot brings a timer that looks twice a day, and renews when about a third of the time is left. Your job is only to check whether that works: `sudo certbot renew --dry-run`.',
      ),
      cli('Monday, 6 AM. The browsers warn: the certificate of luna.example has **expired**. Renew it. Then find out why nobody did that by himself, and switch it back on.', linux({
        ...on('web1', {
          users: { shop: [] },
          services: { nginx: NGINX },
          certs: { 'luna.example': -1 },
          files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT, '/etc/nginx/sites-available/shop': TLS_SITE, '/etc/hosts': '127.0.0.1 localhost luna.example\n', '/etc/systemd/system/certbot.service': '[Unit]\nDescription=Certbot\n\n[Service]\nType=oneshot\nExecStart=/usr/bin/certbot -q renew\n', '/etc/systemd/system/certbot.timer': '[Unit]\nDescription=Run certbot twice daily\n\n[Timer]\nOnCalendar=*-*-* 00,12:00:00\nPersistent=true\n\n[Install]\nWantedBy=timers.target\n' },
          programs: { [SHOP]: SHOP_RUNS },
          start: 'sudo systemctl enable --now shop; sudo ln -s /etc/nginx/sites-available/shop /etc/nginx/sites-enabled/; sudo systemctl reload nginx',
        }),
        goals: [['The page opens without a warning', 'curl -s https://luna.example/', 'Panaderya Luna'], ['The timer is running', 'systemctl is-active certbot.timer', '^active$'], ['It also comes back after a restart', 'systemctl is-enabled certbot.timer', '^enabled$']],
        way: `curl https://luna.example/
sudo certbot certificates
sudo certbot renew
curl -s https://luna.example/
systemctl list-timers
systemctl status certbot.timer
sudo systemctl enable --now certbot.timer
systemctl list-timers`,
      }), 'Somebody had switched off the timer. That is the usual story: not the renewal is difficult, but noticing that it stopped. So a second pair of eyes should check the date from outside, and shout two weeks before.'),
      note(
        'Reload, not restart',
        'With a **reload**, nginx reads the new rules, starts new helpers with them, and lets the old ones finish serving their customers. Nobody notices anything. If the rules have a mistake, it simply stays with the old ones.',
        'With a **restart**, everybody is thrown out first. And if the rules have a mistake, then it does not come back.',
        raw('sh', 'sudo nginx -t && sudo systemctl reload nginx'),
        key('One line. Check, and only if it is good, reload. Your fingers will learn it in a week.'),
      ),
      order('You put a new website online.', ['Write the file in sites-available', 'Make the link in sites-enabled', '`nginx -t`', '`systemctl reload nginx`', 'Look at it with curl, with the right name', 'Get the certificate'], 'The certificate comes last: certbot wants to see a site that already answers on port 80.'),
    ],
    ['The program listens only on 127.0.0.1. nginx talks to the world.', '`nginx -t && systemctl reload nginx`. Never restart for new rules.', '= wins, then ^~, then patterns, then the longest beginning.', '502: nobody behind it. 403: may not read. 500: ask the program.', 'The reason always stands in error.log.', 'Certificates live shorter and shorter. A timer renews them, and somebody checks the timer.'],
    [webNumber, whichPlace, pick('What does a reload of nginx do if the new rules have a mistake?', ['It keeps working with the old rules', 'It stops', 'It shows 500 on all pages', 'It repairs the mistake'], 'That is the difference to a restart, after which it would be gone.'), pick('Why does Let’s Encrypt need port 80 on your server?', ['To see whether the name really belongs to you', 'To install the certificate', 'To read your files', 'It does not need it'], 'It looks for a secret file under your name. There are other ways, for example over DNS. But this is the simplest one.')],
  ),

  /* ------------------------------------------------------------------------------------------ 8 */
  lesson(
    'A backup is only what you have restored',
    'make copies that survive a mistake, a fire and a thief, and prove that they work',
    [
      note(
        'Four kinds of bad days',
        table(['What happens', 'What helps'], ['Somebody deletes the wrong folder', 'a copy from yesterday'], ['The disk dies, or the house is under water', 'a copy in another place'], ['Somebody breaks in and encrypts everything', 'a copy that he cannot reach'], ['A mistake that nobody notices for five weeks', 'a copy from six weeks ago']),
        'There is no single copy that helps against all four. That is why a backup is not a file, but a plan.',
      ),
      sort('Is this a backup?', { 'Yes': ['Every night a copy to a machine in Cebu, kept for 30 days', 'A disk that is unplugged after the copy, and lies in another house'], 'No': ['Two disks in the server that mirror each other (RAID)', 'A folder that synchronizes itself with the cloud', 'A copy in the folder next to it'] }, 'RAID helps against a dead disk, but it deletes on both disks at the same moment. So does synchronizing: your mistake is in the cloud before you have noticed it.'),
      note(
        'The rule',
        'It has had a name for a long time: **3-2-1**. By now it has two more digits.',
        table(['Number', 'It stands for'], ['**3**', 'copies in total, with the original'], ['**2**', 'different kinds of storage'], ['**1**', 'in another place'], ['**1**', 'that nobody can change, or that is unplugged'], ['**0**', 'mistakes when you try to restore it']),
        'At Panaderya Luna: the original on web1, a copy on bak1 in Cebu, and one in the storage of a cloud company, where even you cannot delete anything for 30 days.',
      ),
      note(
        'Two questions for the owner',
        'Before you build anything, ask the owner two questions. They cost money, so they are not yours to answer.',
        table(['Question', 'Its name'], ['How much work may be lost?', '**RPO**. With one backup a day: up to a day'], ['How long may it take until everything runs again?', '**RTO**. So: how long does a restore take?']),
        timeline([['Orders', [[0, 13, 'since 2 AM: gone', 'r']]], ['Repair', [[13, 17, '4 h', 'a']]], ['Runs', [[17, 24, 'again', 'g']]]], 24, { step: 6, unit: ' h', left: 58, cap: 'Backup at 2 AM, the disk dies 13 hours later, and the restore takes 4 hours' }),
        'If the answer is “nothing may be lost, and it has to run again at once”, then name the price. Usually the answer then changes.',
      ),
      value('The backup runs every night at 1 AM. The disk dies at 4 PM. How many hours of orders are gone?', 15, 'From 1 AM to 4 PM. If that is too much, the backup has to run more often, or the database has to send its diary along.'),
      note('All, or only what is new?', tapes),
      note(
        'Three plans',
        table(['Plan', 'Every night it saves'], ['**full**', 'everything. Simple, and big'], ['**differential**', 'everything since the last full one. Two pieces to restore'], ['**incremental**', 'only what is new since yesterday. Tiny, but you need the whole chain']),
        'Good programs like restic or Borg hide this from you: they cut everything into small blocks, save each block only once, encrypt it, and every night looks like a full copy. You will need exactly such a program one day. Here you see how the idea works, with tools that are on every Linux.',
      ),
      note(
        'Every day looks complete',
        'In Linux, a file can have two names. That is a **hard link**, and the second name costs nothing. With `--link-dest`, rsync looks at the copy of yesterday. What has not changed only gets a second name. What is new gets copied.',
        shell(`rsync -a --link-dest=../mon web1:/srv/shop/ tue/
ls -i mon/orders.csv tue/orders.csv
ls -i mon/ube.jpg tue/ube.jpg
du -sh mon tue`, { ...on('bak1', { user: 'vault', machines: { web1: machine(11, { user: 'vault', files: { '/srv/shop/orders.csv': '1,pan de sal\n' }, big: { '/srv/shop/ube.jpg': '14M' } }) } }), start: `${keysOn('web1')}; rsync -a web1:/srv/shop/ mon/; ssh web1 'echo 2,ensaymada | sudo tee -a /srv/shop/orders.csv'` }),
        '`ls -i` shows the number of the file on the disk. The picture has the **same** number both times: one file, two names. The list of orders has changed, so it is there twice. All of Tuesday takes up 8 kilobytes. You can open either day and find everything. And you can delete Monday: Tuesday keeps its files.',
      ),
      note(
        'Fetch it, do not bring it',
        'Who should start the copy? If web1 brings its data to bak1, then web1 has a key for bak1. Whoever breaks into web1 finds this key, goes over, and deletes the backups first. That is exactly what they do.',
        'So it is the other way round: **bak1 fetches**. web1 does not even know where the backups are. And the account with which bak1 comes may only read.',
        graph([['w', 'web1\n---\nknows nothing', 0, 0], ['b', 'bak1\n---\nhas the keys', 0.5, 1.5, 'blue'], ['d', 'db1\n---\nknows nothing', 1, 0], ['c', 'cloud storage\n---\n30 days locked', 0.5, 3, 'gold']], [['b', 'w'], ['b', 'd'], ['b', 'c', 'sends']]),
      ),
      cli('You are on bak1. Fetch /srv/shop from web1 into /srv/backup/mon. Then somebody orders something (that happens by itself), and you fetch it again, into /srv/backup/tue, with Monday as the pattern, so that only the new things take up space.', linux({
        ...on('bak1', { user: 'vault', disk: [200, 40], machines: { web1: machine(11, { user: 'vault', files: { '/srv/shop/orders.csv': '1,pan de sal\n', '/srv/shop/menu/ube.txt': 'ube\n', '/srv/shop/menu/flan.txt': 'flan\n', '/etc/cron.d/customer': '*/2 9 1 6 * root echo 2,ensaymada >> /srv/shop/orders.csv\n' } }) } }),
        start: `${keysOn('web1')}; sudo install -d -o vault /srv/backup`,
        goals: [['The first day is complete', 'ls /srv/backup/mon/menu', 'flan\\.txt\\s+ube\\.txt'], ['So is the second one', 'ls /srv/backup/tue/menu', 'flan\\.txt\\s+ube\\.txt'], ['What has not changed is there only once', "stat -c '%h' /srv/backup/tue/menu/ube.txt", '^2$'], ['The new order is only in the second one', 'diff -rq /srv/backup/mon /srv/backup/tue', 'orders\\.csv differ$']],
        way: `rsync -a web1:/srv/shop/ /srv/backup/mon/
sleep 120
rsync -a --link-dest=../mon web1:/srv/shop/ /srv/backup/tue/
ls -li /srv/backup/*/menu/ube.txt
diff -r /srv/backup/mon /srv/backup/tue`,
      }), 'Mind the slash behind /srv/shop/: with it, the content is copied. Without it, you would get a folder shop inside. If the orders are still the same, wait a moment with `sleep 60`.'),
      note(
        'A database is not a file',
        'You cannot simply copy the folder of a database while it is running. One half of the copy would be from before a change, the other half from after it. The database itself has a tool for that. It writes down a clean moment:',
        raw('sh', `# on db1, every night
pg_dump -Fc luna > luna.dump.new
mv luna.dump.new luna.dump

# on another machine, to test it
createdb probe
pg_restore -d probe luna.dump
psql probe -c 'select count(*)
               from orders'`),
        'For MySQL it is `mysqldump --single-transaction`. And who may only lose minutes lets the database send its **diary** along all day. Then you can go back to any moment, for example to 10:41, one minute before somebody forgot the WHERE.',
      ),
      note(
        'The only test that counts',
        'A backup that nobody has ever restored is a hope. You do not know whether the file is empty, whether the password is lost, or whether it takes eleven hours. So once in a quarter, in the calendar:',
        steps('Take a **fresh** machine, not the original', 'Restore everything, only with what stands on the page about the server', 'Start the program, sign in, look at the last order', '**Stop the time**. That is your real RTO', 'Write down what was missing'),
        'The first time, something is always missing. The key for the encryption was only on the dead server. Or the settings in /etc were not in the backup. Better on a Tuesday in March than on the day of the fire.',
      ),
      cli('Joy has deleted the folder /srv/shop/menu, at 9 AM. The backup is from last night, and since then new orders have come in. Bring the menu back, and **do not lose the orders of today**.', linux({
        ...on('web1', { files: { '/srv/shop/orders.csv': '1,pan de sal\n2,ensaymada\n3,ube cake (today!)\n', '/srv/backup/2026-06-01/orders.csv': '1,pan de sal\n2,ensaymada\n', '/srv/backup/2026-06-01/menu/ube.txt': 'ube, 45\n', '/srv/backup/2026-06-01/menu/flan.txt': 'flan, 60\n' }, start: 'sudo chown -R ana /srv/shop' }),
        goals: [['The menu is back', 'cat /srv/shop/menu/ube.txt /srv/shop/menu/flan.txt', 'ube, 45\\nflan, 60'], ['The order of today is still there', 'cat /srv/shop/orders.csv', 'today!'], ['The backup is untouched', 'ls /srv/backup/2026-06-01/menu', 'flan\\.txt\\s+ube\\.txt']],
        way: `ls /srv/shop /srv/backup/2026-06-01
diff -rq /srv/backup/2026-06-01 /srv/shop
cp -a /srv/backup/2026-06-01/menu /srv/shop/
diff -rq /srv/backup/2026-06-01 /srv/shop
cat /srv/shop/orders.csv`,
      }), 'Only what is missing. Whoever restores everything in panic makes the second mistake of the day, and it is worse than the first one. `diff -rq` shows you beforehand what is different.'),
      note(
        'January 31, 2017',
        'At GitLab, late in the evening, a tired administrator wanted to delete the data folder of the **second** database, the copy. He was signed in on the first one. When he noticed, about 300 GB were gone.',
        'No problem, there were five kinds of backups. One after the other turned out to be useless: one had never been set up properly, one had quietly been failing for a while, and the mail with the warning never arrived. What saved them was a copy that somebody had made six hours earlier **by chance**, for a test.',
        'The service was down for about 18 hours, and six hours of data were gone: some 5,000 projects and 700 new accounts. They wrote everything down in public, live, and did not blame anybody. That is why the whole profession has learned from it.',
        list('The name of the machine belongs into the prompt, in color', 'A backup that fails has to scream', 'What has not been restored does not exist', 'At 11 PM, tired, you do not delete anything any more'),
      ),
      pick('Five kinds of backups, and none of them worked. What would have shown that months earlier?', ['Restoring one of them as a test', 'A sixth kind', 'A bigger disk', 'A better password'], 'More of the same would not have helped. Trying it once would have.'),
      note(
        'When somebody locks everything',
        'With **ransomware**, a stranger encrypts all your files and sells you the key. Before that, he often sits in your network for days, and looks for the backups first. That is why one copy has to be out of reach: another password, another account, locked for 30 days, or simply unplugged.',
        'On the day itself:',
        steps('Pull the network cables, everywhere. Do not switch the machines off: they are evidence', 'Call the management. If data about people is affected, the National Privacy Commission has to know within 72 hours', 'Find out **since when** he has been inside', 'Build new machines, and restore a copy from **before** that day', 'New passwords and new keys, all of them'),
        'And paying? Nobody guarantees that the key works, or that he does not come back. Whoever has a good copy does not have to think about this question at all.',
      ),
      note(
        'For how long?',
        'Every day for ever is too much. Only the last week is too little, because some mistakes are found late. The usual plan is called grandfather, father, son:',
        table(['Keep', 'How many'], ['one for each of the last 7 days', '7'], ['one for each of the last 4 weeks', '4'], ['one for each of the last 12 months', '12']),
        '23 instead of 365, and you can still go back a year. But not longer than you need: if a customer wants to be deleted, then he has to disappear from the backups at some point, too.',
        'Encrypt what leaves the house. And keep the key **somewhere else** than next to the backup. In a sealed envelope in the safe of the owner, for example. Paper does not need updates.',
        key('Copies in another place, one of them out of reach. And once in a quarter, you restore one for real.'),
      ),
      order('What is the order of a good plan?', ['Ask the owner: how much may be lost, how long may it take?', 'Choose what is saved, how often, and where to', 'Let it run by itself', 'Let somebody shout if a copy is missing', 'Restore one for real', 'Write down how that goes'], 'Most people stop after the third step. The last three are the ones that count on the day of the fire.'),
    ],
    ['RAID and synchronizing are no backups. They delete with you.', '3 copies, 2 kinds, 1 elsewhere, 1 out of reach, 0 mistakes when restoring.', 'RPO: how much may be lost. RTO: how long may it take.', 'The backup server fetches. The others do not have a key for it.', 'A database needs its own tool: pg_dump.', 'A backup that has never been restored is a hope.'],
    [lostHours, howManyTapes, pick('Why should bak1 fetch the data, and not web1 bring it?', ['Then a burglar on web1 has no key for the backups', 'It is faster', 'web1 has no rsync', 'So that web1 has less space'], 'Whoever encrypts servers looks for the backups first.'), pick('Which of these is a real test of a backup?', ['Restore it on a fresh machine, and open the last order', 'Look at the size of the file', 'See that the job was green', 'Make a copy of the backup'], 'A file can be big, green, and full of nothing.')],
  ),

  /* ------------------------------------------------------------------------------------------ 9 */
  lesson(
    'How are you today?',
    'know that something is wrong before the customers do, and only wake people when it matters',
    [
      note(
        'The worst alarm',
        'The worst alarm in the world is the owner on the phone: “Why does nobody order anything?” Then it has been broken for hours, everybody knows it, and you know nothing.',
        'So a machine has to ask your servers how they are. All the time, without getting bored. For a web page there are four questions that nearly always suffice:',
        table(['Question', 'For example'], ['How **long** does it take?', 'most answers under 200 ms'], ['How **much** is going on?', '40 orders in a minute'], ['How much goes **wrong**?', '1 of 1,000 answers is a 500'], ['How **full** is it?', 'the disk will last for another 12 days']),
        'Engineers at Google made these four famous. They call them the golden signals.',
      ),
      note(
        'What can run out?',
        'A machine has only a few things that can run out. Go through them one by one, instead of guessing:',
        table(['What', 'How you see it'], ['Computing time', '`uptime`, `top`. Compare with `nproc`'], ['Memory', '`free -h`. Look at available, and at Swap'], ['Space', '`df -h`, and also `df -i`'], ['Speed of the disk', '`iostat -x 1`. Look at `%util`'], ['Network', '`ss -s`, and the page of your provider']),
        shell('top | head -9', on('web1', { users: { shop: [] }, procs: [['node', 'shop', 99.7, 38.2, 'stubborn'], ['nginx', 'www-data', 2.1, 0.9]] })),
        'In `top`, the hungriest stands on top. 100 % is one whole core. This machine has two, so this one program keeps half of it busy, all alone.',
      ),
      cli('The shop says: “500, no space left on device”. Get the disk below **70 %** again. The pictures in /srv/shop are needed. The log is not. Do not be surprised if it does not get emptier at first.', linux({
        ...on('web1', { disk: [40, 40], users: { shop: [] }, files: { ...SHOP_FILES, '/etc/systemd/system/shop.service': SHOP_UNIT, '/etc/systemd/system/multi-user.target.wants/shop.service': SHOP_UNIT }, programs: { [SHOP]: SHOP_RUNS }, big: { '/var/log/shop/access.log': '21G', '/var/log/shop/error.log': '200M', '/srv/shop/pictures.tar': '6G' }, holds: { '/var/log/shop/access.log': 'shop' } }),
        goals: [['The disk is below 70 %', 'df -h / | tail -1', ' [1-6]?\\d% /$'], ['The pictures are still there', 'ls /srv/shop', 'pictures\\.tar'], ['The shop is running', 'systemctl is-active shop', '^active$']],
        way: `df -h /
sudo du -xh --max-depth=2 / | sort -h | tail -6
ls -lh /var/log/shop
sudo rm /var/log/shop/access.log
df -h /
sudo lsof +L1
sudo systemctl restart shop
df -h /`,
      }), 'Deleted, and still full. The shop had the file open. As long as it does not let go, the space is not free. `lsof +L1` shows such ghosts.'),
      note(
        'Deleted, and still there',
        '`rm` only takes away the **name** of a file. The file itself disappears when nobody needs it any more. If a program still has it open, it goes on writing into something that has no name.',
        'So for a log that is in use, do not delete it. Empty it:',
        raw('sh', 'sudo truncate -s 0 /var/log/shop/access.log'),
        'And there is a second trick with which a disk makes fun of you. It has room, and still says that it is full:',
        shell(`df -h /
df -i /
touch new.txt`, on('web1', { disk: [40, 18], inodes: [2621440, 2621440] })),
        'It has run out of **inodes**: the numbers for files. Somebody has made two and a half million tiny files, usually a program that never cleans up its sessions. `df -i` shows it.',
      ),
      note(
        'Turn the pages',
        'A log grows for ever, unless somebody turns the page. That is the job of **logrotate**. It comes once a day, and reads the rules in /etc/logrotate.d:',
        raw('conf', `/var/log/shop/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
    copytruncate
}`, { file: '/etc/logrotate.d/shop' }),
        table(['Line', 'What it says'], ['`rotate 7`', 'keep seven old ones, throw away the eighth'], ['`compress`', 'pack them. Logs shrink to a tenth'], ['`delaycompress`', 'but only from the second one on. Somebody may still be writing into the first'], ['`copytruncate`', 'copy it, then empty the original. So the program notices nothing']),
        'nginx does it more elegantly: after turning the page, it gets a signal and opens a new file. For that there is `postrotate`.',
      ),
      cli('Nobody turns the pages of /var/log/shop. Write a rule for all `.log` files in there: every day, keep 7, packed, and the program must not notice. Test it with `-d`, then do it once by force.', linux({
        ...on('web1', { files: { '/var/log/shop/access.log': '10.0.5.9 GET / 200\n10.0.5.9 GET /api/bread 200\n', '/var/log/shop/error.log': 'nothing special\n' } }),
        goals: [['The rule has no mistakes', 'sudo logrotate -d /etc/logrotate.d/shop 2>&1 | grep -c "^error"', '^0$'], ['It keeps seven', 'cat /etc/logrotate.d/shop', '^\\s*rotate 7$'], ['The page has been turned', 'ls /var/log/shop', 'access\\.log\\.1'], ['The program can go on writing', 'ls /var/log/shop', 'access\\.log(\\s|$)']],
        way: `sudo tee /etc/logrotate.d/shop <<'END'
/var/log/shop/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
    copytruncate
}
END
sudo logrotate -d /etc/logrotate.d/shop
sudo logrotate -f /etc/logrotate.d/shop
ls -l /var/log/shop`,
      }), '`-d` only says what it would do. `-f` does it, whether it is time or not. After that, it runs every night by itself.'),
      note(
        'Read a log like a detective',
        'A log of a million lines is not read. It is **counted**. In the log of nginx, the ninth word is the number of the answer:',
        shell(`head -2 access.log
awk '{print $9}' access.log | sort | uniq -c | sort -rn
awk '$9 >= 500 {print $7}' access.log | sort | uniq -c`, on('web1', { files: { '~/access.log': ACCESS } })),
        'Print a column, sort it, count what is the same, sort by the number. This chain of four answers half of all questions: which page breaks most often? Which address comes a thousand times a minute? In which hour did it start?',
      ),
      asks(`cat > log.txt <<'END'
200 /menu
500 /order
200 /menu
500 /order
500 /pay
END
awk '$1 == 500 {print $2}' log.txt | sort | uniq -c | sort -rn | head -1`, '      2 /order', ['      3 /order', '      2 /menu', '      1 /pay'], 'Only the lines with 500, only the second word, counted, the biggest on top, and only the first one.'),
      note(
        'The average lies',
        'Of 100 answers, 95 come after 80 ms, and 5 after 4 seconds. The average is 276 ms. That sounds good, and it describes nobody: not one single customer has waited for 276 ms.',
        bars([['p50', 80], ['average', 276], ['p95', 80], ['p99', 4000]], { cap: 'Milliseconds, for the same 100 answers', h: 100 }),
        'So one asks for **percentiles**. p50: half of them were faster. **p99**: only one of a hundred was slower. If p99 is 4 seconds, then one of a hundred customers looks at a white page and goes to the competition. With 50 clicks in one visit, it hits four of ten visitors.',
      ),
      value('90 answers take 100 ms, 10 answers take 2,100 ms. What is the average, in ms?', 300, '(90 × 100 + 10 × 2,100) ÷ 100 = 300. And nobody has waited for 300 ms.'),
      note(
        'A picture over time',
        'One number says little. The same number every 15 seconds, for a month, says nearly everything. For that there are programs like **Prometheus**, which collects, and **Grafana**, which draws. Your program puts its numbers on a page, and Prometheus comes and reads them:',
        raw('txt', `# GET /metrics
orders_total 21497
http_requests_total{status="200"} 981220
http_requests_total{status="500"} 34
memory_bytes 312475648`),
        plot([0, 72], [0, 1000], [{ of: (x) => 180 + ((x % 24) / 24) * 760, as: 'r' }], { xs: [[0, 'Mon'], [24, 'Tue'], [48, 'Wed'], [70, 'Thu']], ys: [[500, '500'], [1000, '1 GB']], h: 110, cap: 'Memory of the shop. Every day at midnight, somebody restarts it' }),
        'A saw. The program never gives memory back, and a job restarts it every night so that nobody notices. In one single number you would never have seen that.',
      ),
      note(
        'Whom do you wake?',
        'An alarm at 3 AM is allowed to come if all three are true:',
        list('Customers notice it, **or** will notice it within hours', 'Somebody can do something about it **now**', 'It cannot wait until the morning'),
        'Everything else is a ticket. If the phone rings ten times a night for nothing, you turn over at the eleventh time, and that one was the fire. This tiredness has a name: **alarm fatigue**. After each alarm, you ask: was it good that I got up? If not, repair the **alarm**.',
      ),
      sort('3 AM. What may ring?', { 'Wake somebody': ['Half of all orders fail with 500', 'The disk of the database is full in two hours', 'The page cannot be reached from outside'], 'A ticket for the morning': ['The processor of web1 is at 92 %, and all answers are fast', 'The certificate ends in 13 days', 'One of two web servers has restarted by itself'] }, 'A processor at 92 % is simply working. What counts is what the customer feels.'),
      note('Not how full, but how long', full),
      note(
        'A budget for mistakes',
        'You have promised 99.9 %. So 0.1 % **may** go wrong: 43 minutes in a month, or 1,000 of a million orders. This is not a shame. It is a budget, and it is there to be spent.',
        table(['The budget is', 'So'], ['still full', 'you may be braver. Bring the new version today'], ['nearly gone', 'no new things until the end of the month. Only repairs']),
        'It ends an old quarrel. The developers always want something new, the administrators never do. Now both of them look at the same number.',
        key('Measure what the customer feels. Wake people only when they can do something. And count, do not read.'),
      ),
      value('You promise that 99.9 % of all orders work. This month there were 400,000. How many of them may fail?', 400, '0.1 % of 400,000 is 400. If 380 have failed by the 20th, this is not the week for experiments.'),
    ],
    ['Four questions: how long, how much, how many mistakes, how full.', 'Full disk: df, then du, then lsof +L1 for the ghosts. And df -i.', 'logrotate turns the pages. Empty an open log, do not delete it.', 'Count logs: awk, sort, uniq -c, sort -rn.', 'p99 shows what the average hides.', 'Wake somebody only if it hurts customers and he can do something now.'],
    [mayFail, howLongLeft, pick('You have deleted a log of 20 GB, and `df` shows the same as before. Why?', ['A program still has it open', 'df is too slow', 'It is in the trash', 'You were not root'], 'lsof +L1 shows which one. When it lets go, the space is free.'), pick('What does it mean that p99 is 3 seconds?', ['One of a hundred answers takes longer than 3 seconds', '99 % of the answers take 3 seconds', 'The average is 3 seconds', 'The page was down for 3 seconds'], '99 of a hundred were faster than that. The last one is a customer, too.')],
  ),

  /* ----------------------------------------------------------------------------------------- 10 */
  lesson(
    'Updates, and the fear of them',
    'bring updates to servers so that nothing happens, and have a way back if something does',
    [
      note(
        '“Never touch a running system”',
        'This sentence hangs over half of all server rooms. Kuya Boy loved it. web1 has not had an update for fourteen months.',
        'The sentence has a small mistake: the system **does** change, even if you never touch it. It gets more dangerous every day. Each security update tells the whole world where the hole was. Whoever has not installed it yet is on a public list.',
        'And there is a second one: whoever makes ten small steps falls from a stair. Whoever waits for three years and then makes one big step, falls from the roof.',
      ),
      note(
        'What apt really does',
        shell(`sudo apt update
apt list --upgradable`, on('web1', { users: { shop: [] }, services: { nginx: NGINX, mailer: { about: 'Sends the receipts', port: 2525, user: 'shop' } }, updates: UPDATES })),
        table(['Command', 'What it does'], ['`apt update`', 'only reads the list: what is there? It installs nothing'], ['`apt upgrade`', 'installs everything that is newer'], ['`apt install openssl`', 'only this one'], ['`apt-mark hold mailer`', 'leave this one alone, whatever comes'], ['`apt policy mailer`', 'which one is here, and which ones could be?']),
        'And look at the word behind the slash. **noble-security** means: a hole has been closed. **noble-updates** means: something has been improved. The first ones go in today. The second ones have time.',
      ),
      cli('It is Tuesday, 10 AM, and the shop is full of customers. Install **only** the security update of `openssl` now. The new version of `mailer` has to wait: it was changed a lot. Make sure that nobody brings it along by accident.', linux({
        ...on('web1', { users: { shop: [] }, services: { nginx: NGINX, mailer: { about: 'Sends the receipts', port: 2525, user: 'shop' } }, updates: UPDATES }),
        goals: [['The hole in openssl is closed', 'apt policy openssl', 'Installed: 3\\.0\\.13-0ubuntu3\\.6'], ['mailer is still the old one', 'apt policy mailer', 'Installed: 2\\.4\\.1'], ['And it stays like that', 'apt-mark showhold', '^mailer$']],
        way: `sudo apt update
apt list --upgradable
sudo apt-mark hold mailer
sudo apt install openssl
apt policy openssl mailer
apt-mark showhold`,
      }), 'A hold is a note on the fridge, not a grave. Write down why it is there, and until when. Otherwise it is still there in three years.'),
      note(
        'Installed is not running',
        'You have installed the new openssl. But nginx was started two months ago, and it still carries the **old** one in its memory. Only when it starts again does it take the new one. On Ubuntu, a helper called `needrestart` looks for such programs.',
        'With the kernel it is stricter. The new one lies on the disk and waits. It only counts after the machine has started again:',
        shell(`sudo unattended-upgrade
cat /var/run/reboot-required
uname -r
sudo reboot
uname -r`, on('web1', { users: { shop: [] }, services: { nginx: NGINX }, updates: UPDATES })),
        'So 400 days of uptime are not a medal. They say: for 400 days, no new kernel has been in use here.',
      ),
      pick('A server reports: 1 kernel update installed three weeks ago. `uptime` says: up 212 days. Is the hole closed?', ['No, the old kernel is still running', 'Yes, it is installed', 'Only for new customers', 'Only if nginx was restarted'], 'Installed three weeks ago, but not started since. The new kernel is waiting on the disk.'),
      note(
        'By itself',
        'Security updates can install themselves. On Ubuntu, `unattended-upgrades` does that, and on a server it is already switched on. What it does not do by itself is the restart. You can allow it:',
        raw('conf', `Unattended-Upgrade::Automatic-Reboot
  "true";
Unattended-Upgrade::Automatic-Reboot-Time
  "03:30";`, { file: '50unattended-upgrades' }),
        'Is that dangerous? Sometimes such an update breaks something. But an open hole breaks something more often, and more expensively. For a bakery with three servers, the answer is clear. For a bank with four thousand, one goes on to the next page.',
      ),
      note('Everybody at once?', rollout),
      note(
        'In waves',
        'Every update may have a mistake that only shows on real machines. So it does not go to all of them at once:',
        table(['Wave', 'Who', 'Then wait'], ['1', 'a test machine', 'an hour'], ['2', 'one real server, called the **canary**', 'a day'], ['3', 'a tenth of them', 'a day'], ['4', 'all the others', '']),
        'The canary comes from the mines. The miners took a bird along. If it fell over, there was gas in the air, and they still had time to leave. Your canary is a branch with a patient manager.',
        'What counts is the **waiting**. If the mistake only shows after a night, then ten minutes between the waves are useless.',
      ),
      note(
        'July 19, 2024',
        'On a Friday morning, screens turned blue all over the world. Airplanes stayed on the ground, hospitals postponed operations, TV stations went dark. It was not an attack. It was an update.',
        'CrowdStrike makes a program that protects computers. At 04:09 UTC it sent out a small file with new rules, to **everybody at the same time**. The file did not fit the program, and the program sat deep inside Windows. 78 minutes later the file was taken back. By then, 8.5 million machines had fallen over, and could not get up by themselves: somebody had to go to each one of them.',
        'That was less than one percent of all Windows computers. But it was the ones on which airports run. Since then, the company sends its rules out in waves, too, with canaries first.',
      ),
      pick('Which single thing would have turned the disaster into a small story?', ['Send it to a few machines first, and wait', 'A faster internet', 'A stronger password', 'Send it on a Monday'], 'With a thousand machines first, there would have been a thousand blue screens, one angry phone call, and no news.'),
      note(
        'The way back',
        'Before each larger update, you answer one question: **how do I get back?** If you have no answer, you do not begin.',
        table(['What', 'The way back'], ['a virtual machine', 'a **snapshot** before it. Back in two minutes'], ['a package', '`apt install mailer=2.4.1`'], ['your own program', 'keep the old version next to the new one'], ['a database', 'a fresh backup. The structure rarely goes back by itself']),
        'What has changed since yesterday? apt has a diary:',
        shell('tail -5 /var/log/apt/history.log', on('web1', { users: { shop: [] }, services: { mailer: { about: 'Sends the receipts', port: 2525, user: 'shop' } }, updates: UPDATES, start: 'sudo apt update; sudo apt upgrade' })),
      ),
      cli('Ben has “quickly” installed everything last night. Since then, no receipts are sent. Find out which service has fallen and why, look into the diary of apt, and go back to the old version. Then make sure that it does not come back tonight.', linux({
        ...on('web1', { users: { shop: [] }, services: { nginx: NGINX, mailer: { about: 'Sends the receipts', port: 2525, user: 'shop' } }, updates: UPDATES, start: 'sudo apt update; sudo apt upgrade; sleep 36000' }),
        goals: [['The receipts are sent again', 'systemctl is-active mailer', '^active$'], ['It is the old version', 'apt policy mailer', 'Installed: 2\\.4\\.1'], ['It stays like that', 'apt-mark showhold', '^mailer$'], ['openssl has kept its update', 'apt policy openssl', 'Installed: 3\\.0\\.13-0ubuntu3\\.6']],
        way: `systemctl --failed
journalctl -u mailer -n 3
tail -5 /var/log/apt/history.log
apt policy mailer
sudo apt install mailer=2.4.1
systemctl is-active mailer
sudo apt-mark hold mailer`,
      }), 'Only the one that is broken goes back. The security updates stay. And the log even told you what to change so that version 3 works. That is your task for Thursday, on the test machine.'),
      note(
        'Your own program',
        'For the shop itself, there is an old and beautiful trick. Every version gets a folder of its own, and a link called **current** shows which one counts:',
        raw('txt', `/srv/shop/releases/1.4.1/
/srv/shop/releases/1.5.0/
/srv/shop/current -> releases/1.5.0`),
        'The unit starts `/srv/shop/current/server.js`. A new version is a new folder, then turn the link, then restart. And back is the same movement, only in the other direction. Two seconds, without copying anything.',
      ),
      cli('Version 1.5.0 of the shop came out this morning, and it does not start. The old one is still there. Turn the link back to `releases/1.4.1`, and get the shop running.', linux({
        ...on('web1', { users: { shop: [] }, files: { '/usr/bin/node': '', '/srv/shop/releases/1.4.1/server.js': '// 1.4.1\n', '/srv/shop/releases/1.5.0/server.js': '// 1.5.0\n', '/etc/systemd/system/shop.service': SHOP_UNIT.replace('/srv/shop\n', '/srv/shop/current\n').replace('/srv/shop/server.js', '/srv/shop/current/server.js') }, programs: { '/srv/shop/releases/1.4.1/server.js': SHOP_RUNS, '/srv/shop/releases/1.5.0/server.js': { ...SHOP_RUNS, needs: { PAY_KEY: 'Error: PAY_KEY is not set' } } }, start: 'sudo ln -sfn releases/1.5.0 /srv/shop/current; sudo systemctl enable --now shop' }),
        goals: [['The shop is running', 'systemctl is-active shop', '^active$'], ['The link shows the old version', 'readlink /srv/shop/current', '1\\.4\\.1/?$'], ['The new one has not been deleted', 'ls /srv/shop/releases', '1\\.5\\.0']],
        way: `systemctl status shop
ls -l /srv/shop
sudo ln -sfn releases/1.4.1 /srv/shop/current
sudo systemctl restart shop
systemctl is-active shop
curl -s localhost:3000/health`,
      }), 'First back, then search. The customers get their bread, and you find out in peace what is wrong with 1.5.0. The log says it: a key is missing in the settings.'),
      note(
        'The day on which it ends',
        'Every version has a last day. After that, there are no security updates any more, and it stands in the calendar years before:',
        table(['System', 'Security updates until'], ['Ubuntu 22.04', 'spring 2027'], ['Ubuntu 24.04', 'spring 2029'], ['Ubuntu 26.04', 'spring 2031'], ['Windows 10', 'October 2025'], ['Windows Server 2016', 'January 2027'], ['PostgreSQL 14', 'November 2026']),
        'So: a list of all systems, with their last day next to it, and an appointment one year before. It is usually better to build a **new** machine next to the old one, move over in peace, and then switch the old one off, than to operate on the open heart.',
      ),
      note(
        'With an announcement',
        'Large changes get a **maintenance window**. At a bakery, that is 2 PM: the morning is over, and orders for tomorrow come in the evening. Not on a Friday. On Friday evening everybody has gone home, and you have a broken server and a free weekend.',
        said('**Order page: short break on Tuesday, 2:00 to 2:30 PM**\n\nDear branches,\non Tuesday, we will renew the server for the order page. Between 2:00 and 2:30 PM no orders by phone will come in. The cash registers work as usual.\nIf a customer asks: from 2:30 PM on, everything works again, and orders from before are safe.\nWe will write here when it is done. Questions: Ana, 0917 000 0001'),
        'What, when, for how long, what still works, what they can tell a customer, and whom they can call.',
        key('Security today, the rest in waves. Never without a way back, and never on a Friday.'),
      ),
      order('Tuesday, 2 PM. The window is open.', ['Is there a fresh backup, and has it been tested?', 'Make a snapshot', 'Do it on the test machine', 'Do it on one real server', 'Look, and wait', 'Do the others', 'Tell the branches that it is done'], 'If something goes wrong in step 4, only one server is affected, and there is a snapshot from ten minutes ago.'),
    ],
    ['apt update only reads. apt upgrade installs.', 'Security goes in today. The rest has time.', 'Installed is not running: programs need a restart, a kernel needs a reboot.', 'Waves, a canary, and enough time in between.', 'No update without a way back: snapshot, old version, link.', 'Every system has a last day. Put it into the calendar a year before.'],
    [endsWhen, waveMath, pick('What does `apt update` change on the system?', ['Nothing. It only fetches the list', 'It installs all updates', 'It updates only the kernel', 'It restarts the services'], 'The name misleads everybody. `upgrade` is the one that installs.'), pick('What is a canary?', ['The first few real machines that get an update', 'An alarm for a full disk', 'A backup in another place', 'A test program'], 'If it falls over, the others still have time.')],
  ),
];
