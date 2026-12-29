/** Systems Administration and Maintenance: keeping the servers of a bakery alive, and then one for a clinic. */
import { person } from '../three/looks.ts';
import { fromLaptop, keysOn, NGINX } from './luna.ts';
import { SAMA } from './sama.ts';
import { SAMB } from './samb.ts';
import { SAMC } from './samc.ts';
import { SAMD } from './samd.ts';
import { cli, fillraw, key, linux, list, note, order, pick, project, raw, said, sort, steps, subject, type LinuxSession } from './types.ts';

type World = Partial<LinuxSession>;
const PROGRAM = '/srv/schedule/server.js';
const RUNS = { port: 4000, at: '127.0.0.1', says: ['open on 4000'], writes: ['/var/lib/schedule'], web: { '/': '<h1>Klinika Kalma</h1>\n', '/health': 'ok\n' } };
const FRIDAY = '09:00,Reyes\n09:20,Cruz\n09:40,Santos\n';
/** The server of the clinic, the computer at the reception, and one of a guest in the waiting room. */
const clinic = (more: World = {}): World => ({
  name: 'clinic1',
  ip: '10.0.7.10',
  up: 2.1,
  disk: [40, 9],
  services: { nginx: NGINX },
  machines: { desk: { ip: '10.0.7.21' }, guest: { ip: '10.0.9.4' } },
  programs: { [PROGRAM]: RUNS },
  ...more,
  files: { '/usr/bin/node': '', [PROGRAM]: '// the appointments\n', ...more.files },
});
const HOME = 'sudo useradd --system --shell /usr/sbin/nologin schedule; sudo install -d -o schedule -g schedule -m 750 /var/lib/schedule; sudo chown -R schedule: /var/lib/schedule';
const UNIT = `[Unit]
Description=Appointments of the clinic
After=network.target

[Service]
User=schedule
ExecStart=/usr/bin/node /srv/schedule/server.js
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
`;
const BACKUP = `#!/usr/bin/env bash
set -euo pipefail
tar -czf "/srv/backup/schedule-$(date +%F).tar.gz" -C /var/lib/schedule .
find /srv/backup -name 'schedule-*.tar.gz' -mtime +30 -delete
`;
/** Everything up to the backup is there. */
const full = (more: World = {}): World => clinic({
  start: `${HOME}; sudo systemctl enable --now schedule; sudo install -d -m 700 /srv/backup; sudo chmod +x /usr/local/bin/backup.sh; sudo /usr/local/bin/backup.sh`,
  ...more,
  files: { '/etc/systemd/system/schedule.service': UNIT, '/usr/local/bin/backup.sh': BACKUP, '/var/lib/schedule/thursday.csv': '09:00,Dizon\n09:20,Lim\n', '/var/lib/schedule/friday.csv': FRIDAY, ...more.files },
});
const BOOK = `- name: The server of a clinic
  hosts: clinics
  become: true
  tasks:
    - name: The program has an account
      user:
        name: schedule
        system: true
        shell: /usr/sbin/nologin

    - name: Its data have a folder
      file:
        path: /var/lib/schedule
        state: directory
        owner: schedule
        group: schedule
        mode: "0750"

    - name: The unit is there
      copy:
        src: schedule.service
        dest: /etc/systemd/system/schedule.service
      notify: restart schedule

    - name: It is running
      systemd:
        name: schedule
        state: started
        enabled: true
        daemon_reload: true

  handlers:
    - name: restart schedule
      service:
        name: schedule
        state: restarted
`;
const branch = { ip: '10.0.7.10', files: { '/usr/bin/node': '', [PROGRAM]: '// the appointments\n' }, programs: { [PROGRAM]: RUNS } };

export default subject(
  'sam',
  {
    look: person('#b9794a', '#17131a', 'mullet', 'apron', '#23703a', [], 2),
    name: 'Sir Uptimo Gising',
    about: 'Has not switched off his phone since 2009. His servers run for years, his plants for three weeks. Sleeps well anyway, because he has tested his backups.',
    hello: 'Everybody wants to build something new. I want that the old things still work on Monday. You will learn to look before you touch, to write things down, and to sleep at night. The last one is the hardest.',
  },
  [
    ...SAMA,
    ...SAMB,
    ...SAMC,
    ...SAMD,
    project(
      'A server for the clinic',
      'Klinika Kalma has three doctors, one reception, and a program for the appointments on an old laptop. You give it a home in which it can stay for years.',
      note(
        'The order',
        said('My nephew has written us a program for the appointments. It runs on the old laptop at the reception. When somebody closes the lid, we have no appointments. We have 60 patients a day, from 7 to 7. Nobody from outside may see who is ill with us. And please, nothing that we have to look after ourselves.'),
        'Read it twice. In every sentence there is something that your server has to be able to do.',
        list('**closes the lid**: it starts by itself, also after a power cut', '**60 patients a day**: a copy of the data, every night', '**nobody from outside**: a door that only opens for the clinic', '**nothing to look after**: it calls you, before they call you'),
      ),
      sort('What do you plan, and what is too much for three doctors?', { 'Plan it': ['The program comes back by itself after a crash', 'A copy every night, also in another house', 'A page about how to restore it'], 'Too much': ['Two data centers in two countries', 'Somebody on duty at 3 AM'] }, 'They are open from 7 to 7. If something breaks at 3 AM, 6 AM is early enough. That has to stand in the contract, and saves everybody money and sleep.'),
      cli('Step 1. A home. The program lies in `/srv/schedule`. Make a system account `schedule` that nobody can sign in with. And a folder `/var/lib/schedule` for the data: it belongs to `schedule`, and others may not even look into it.', linux({
        ...clinic(),
        goals: [['The account exists, without a shell', 'getent passwd schedule', '/usr/sbin/nologin$'], ['The folder belongs to it', "stat -c '%U' /var/lib/schedule", '^schedule$'], ['Others see nothing', "stat -c '%a' /var/lib/schedule", '^7[0-7]0$'], ['The program itself still belongs to root', "stat -c '%U' /srv/schedule/server.js", '^root$']],
        way: `sudo useradd --system --shell /usr/sbin/nologin schedule
sudo install -d -o schedule -g schedule -m 750 /var/lib/schedule
ls -ld /srv/schedule /var/lib/schedule`,
      }), 'The code belongs to root, the data belong to the program. If somebody breaks into the program, he cannot change it, so that it does more than it should.'),
      cli('Step 2. A life of its own. Write `/etc/systemd/system/schedule.service`: `/usr/bin/node /srv/schedule/server.js`, as the user `schedule`. It comes back after a crash, and it starts with the machine.', linux({
        ...clinic({ start: HOME }),
        goals: [['It answers', 'curl -s localhost:4000/health', '^ok$'], ['It runs as schedule', 'ps -o user= -C node', '^schedule'], ['It starts with the machine', 'systemctl is-enabled schedule', '^enabled$'], ['After a crash, it comes back', 'sudo pkill -9 node; sleep 30; systemctl is-active schedule', '^active$']],
        way: `sudo tee /etc/systemd/system/schedule.service > /dev/null <<'END'
${UNIT}END
sudo systemctl daemon-reload
sudo systemctl enable --now schedule
systemctl status schedule
curl localhost:4000/health`,
      }), 'Now test it as the clinic will: pull the plug. In a virtual machine, that is one click. Whoever only looks at `enabled` has believed it, but not seen it.'),
      cli('Step 3. The door. nginx listens on port 80, and passes everything on to `http://127.0.0.1:4000`. Only the network of the clinic, `10.0.7.0/24`, may see the page. The firewall is on, and lets in ssh, and port 80 from this network.', linux({
        ...clinic({ start: `${HOME}; sudo systemctl enable --now schedule`, files: { '/etc/systemd/system/schedule.service': UNIT } }),
        goals: [['The reception sees the page', 'desk: curl -s -m 3 clinic1', 'Klinika Kalma'], ['A guest does not', 'guest: curl -s -m 3 clinic1 || echo nothing', '^nothing$'], ['The firewall is on, and ssh still works', 'sudo ufw status', 'active[\\s\\S]*22'], ['Nobody gets to port 4000 directly', 'desk: curl -s -m 3 clinic1:4000 || echo nothing', '^nothing$']],
        way: `sudo tee /etc/nginx/conf.d/schedule.conf > /dev/null <<'END'
server {
    listen 80;
    server_name clinic1;

    allow 10.0.7.0/24;
    deny all;

    location / {
        proxy_pass http://127.0.0.1:4000;
    }
}
END
sudo nginx -t && sudo systemctl reload nginx
sudo ufw allow ssh
sudo ufw allow from 10.0.7.0/24 to any port 80 proto tcp
sudo ufw enable
sudo ufw status`,
      }), 'Two locks at the same door: the firewall and nginx. If somebody opens one of them by mistake, the other one still holds. And ssh was allowed **before** the firewall went on. You have not forgotten the bakery.'),
      pick('The data say who comes when, and to which doctor. What does that mean for your copies?', ['They need the same protection as the server itself', 'Nothing, a backup is not public', 'They may only be kept for a day', 'They belong on a USB stick at the reception'], 'Data about health are sensitive personal information in the Data Privacy Act, RA 10173. A copy that everybody can read is a leak that you have built yourself.'),
      cli('Step 4. The copy. The folder `/srv/backup` belongs to root, and nobody else can look inside. The script `/usr/local/bin/backup.sh` packs `/var/lib/schedule` into `/srv/backup/schedule-2026-06-01.tar.gz`, always with the date of the day. It stops at the first mistake. Run it once.', linux({
        ...clinic({ start: `${HOME}; sudo systemctl enable --now schedule`, files: { '/etc/systemd/system/schedule.service': UNIT, '/var/lib/schedule/thursday.csv': '09:00,Dizon\n', '/var/lib/schedule/friday.csv': FRIDAY } }),
        goals: [['Today’s copy is there', 'sudo ls /srv/backup', '^schedule-2026-06-01\\.tar\\.gz$'], ['Friday is in it', 'sudo tar -tzf /srv/backup/schedule-2026-06-01.tar.gz', 'friday\\.csv'], ['The date is not simply typed in', 'grep date /usr/local/bin/backup.sh', '%'], ['Nobody else can look inside', "stat -c '%a %U' /srv/backup", '^700 root$'], ['It stops at the first mistake', 'cat /usr/local/bin/backup.sh', '^set -\\w*e']],
        way: `sudo install -d -m 700 /srv/backup
sudo tee /usr/local/bin/backup.sh > /dev/null <<'END'
${BACKUP}END
sudo chmod +x /usr/local/bin/backup.sh
sudo /usr/local/bin/backup.sh
sudo ls -l /srv/backup
sudo tar -tzf /srv/backup/schedule-2026-06-01.tar.gz`,
      }), 'The last line of the script throws away what is older than 30 days. For health data that is not only about the disk: what you no longer need, you may not keep.'),
      cli('Step 5. Every night at 1:30, also if the machine was off at that time: then as soon as it is back. Write `backup.service` and `backup.timer`, and switch the timer on.', linux({
        ...full(),
        goals: [['Every night at 1:30', 'systemctl cat backup.timer', '^OnCalendar=.*\\b0?1:30'], ['It catches up', 'systemctl cat backup.timer', '^Persistent=(true|yes)'], ['The timer is on', 'systemctl is-active backup.timer', '^active$'], ['It starts the script', 'systemctl cat backup.service', '^ExecStart=/usr/local/bin/backup\\.sh']],
        way: `sudo tee /etc/systemd/system/backup.service > /dev/null <<'END'
[Unit]
Description=Copy of the appointments

[Service]
Type=oneshot
ExecStart=/usr/local/bin/backup.sh
END
sudo tee /etc/systemd/system/backup.timer > /dev/null <<'END'
[Timer]
OnCalendar=*-*-* 01:30
Persistent=true

[Install]
WantedBy=timers.target
END
sudo systemctl daemon-reload
sudo systemctl enable --now backup.timer
systemctl list-timers`,
      }), 'You enable the **timer**, not the service. And this copy still lies in the same house. In real life, a machine in another house fetches it every morning, with a key that can only read.'),
      cli('Step 6. Monday, 9:40. The reception calls: all appointments for Friday are gone! Last night’s copy has them. Unpack it into `/tmp/look`, compare, and bring back **only** what is missing. In the end, the file belongs to `schedule` again.', linux({
        ...full({ start: `${full().start}; sudo truncate -s 0 /var/lib/schedule/friday.csv; echo '10:00,Uy' | sudo tee -a /var/lib/schedule/thursday.csv` }),
        goals: [['Friday is back', 'sudo cat /var/lib/schedule/friday.csv', '09:20,Cruz\\n09:40,Santos'], ['The new appointment on Thursday is still there', 'sudo cat /var/lib/schedule/thursday.csv', '10:00,Uy'], ['The program may write into it', "sudo stat -c '%U' /var/lib/schedule/friday.csv", '^schedule$']],
        way: `mkdir /tmp/look
sudo tar -xzf /srv/backup/schedule-2026-06-01.tar.gz -C /tmp/look
sudo diff -r /tmp/look /var/lib/schedule
sudo install -o schedule -g schedule -m 640 /tmp/look/friday.csv /var/lib/schedule/friday.csv
sudo diff -r /tmp/look /var/lib/schedule
sudo rm -r /tmp/look`,
      }), 'If you had unpacked everything into the old place, the 10 o’clock appointment of Mr. Uy would be gone, which somebody had entered this morning. So always unpack **next to it**, compare, and then take what you need. And clean up `/tmp`: there, everybody could read it.'),
      cli('Step 7. It calls you. Write `/usr/local/bin/check.sh`. It says **nothing** when all is well. When the program does not answer, or there is no copy younger than 26 hours, it writes a line and ends with a number that is not 0.', linux({
        ...full(),
        goals: [['Quiet when all is well', 'sudo /usr/local/bin/check.sh | wc -l', '^0$'], ['And it ends with 0', 'sudo /usr/local/bin/check.sh; echo "code $?"', '^code 0$'], ['It notices that the program is gone', 'sudo systemctl stop schedule; sudo /usr/local/bin/check.sh > /tmp/said; echo "code $? lines $(wc -l < /tmp/said)"; sudo systemctl start schedule', '^code [1-9]\\d* lines [1-9]'], ['It notices that there is no copy', 'sudo mv /srv/backup /srv/away; sudo /usr/local/bin/check.sh > /tmp/said 2>/dev/null; echo "code $? lines $(wc -l < /tmp/said)"; sudo mv /srv/away /srv/backup', '^code [1-9]\\d* lines [1-9]']],
        way: `sudo tee /usr/local/bin/check.sh > /dev/null <<'END'
#!/usr/bin/env bash
bad=0
curl -sf -m 5 localhost:4000/health > /dev/null || { echo "schedule does not answer"; bad=1; }
find /srv/backup -name '*.tar.gz' -mmin -1560 | grep -q . || { echo "no copy since yesterday"; bad=1; }
exit $bad
END
sudo chmod +x /usr/local/bin/check.sh
sudo /usr/local/bin/check.sh; echo "code $?"
sudo systemctl stop schedule
sudo /usr/local/bin/check.sh; echo "code $?"
sudo systemctl start schedule`,
      }), 'A timer starts it every five minutes, and a line of `curl` sends the text to your phone. And you have broken it once on purpose, to see whether it rings. Keep that habit.'),
      fillraw('Step 8. The clinic opens a second house in Antipolo, and wants the same server again. This time you write it down. Fill the gaps.', 'yaml', `- name: The server of a clinic
  hosts: clinics
  become: [[true|false]]
  tasks:
    - name: The program has an account
      [[user|group|service]]:
        name: schedule
        system: true
        shell: /usr/sbin/nologin

    - name: Its data have a folder
      file:
        path: /var/lib/schedule
        state: [[directory|present|started]]
        owner: schedule
        group: schedule
        mode: [["0750"|"0755"|"0777"]]

    - name: The unit is there
      copy:
        src: schedule.service
        dest: /etc/systemd/system/schedule.service
      [[notify|when|register]]: restart schedule

  handlers:
    - name: restart schedule
      service:
        name: schedule
        state: restarted`, 'Everything that you have typed in the last hours, on one page. And you can read it aloud: the program **has** an account, its data **have** a folder.', { file: 'site.yml' }),
      cli('Step 9. Antipolo. The playbook `site.yml` is finished. Add **clinic2** to the group in `hosts.ini`, and pretend first with `--check`. It will stop at the last task: the unit was only pretended, so there is nothing to start. That is fine. Then do it for real. In the end, ask the program over there how it is: `curl localhost:4000/health`, through ssh.', linux({
        oops: true,
        ...fromLaptop({ clinic1: { ...branch, users: { schedule: [] } }, clinic2: { ...branch, ip: '10.0.8.10' } }),
        start: `${keysOn('clinic1', 'clinic2')}; ansible-playbook site.yml`,
        files: { '~/ansible.cfg': '[defaults]\ninventory = hosts.ini\n', '~/hosts.ini': '[clinics]\nclinic1\n', '~/site.yml': BOOK, '~/schedule.service': UNIT },
        goals: [['clinic2 stands in the list', 'ansible clinics --list-hosts', 'clinic2'], ['The program is running in Antipolo', 'ssh clinic2 curl -s localhost:4000/health', '^ok$'], ['As a service, also after a restart', 'ssh clinic2 systemctl is-enabled schedule', '^enabled$'], ['Another run changes nothing', 'ansible-playbook site.yml | grep -c "changed=0.*failed=0"', '^2$']],
        way: `echo clinic2 >> hosts.ini
ansible all -m ping
ansible-playbook site.yml --check --limit clinic2
ansible-playbook site.yml
ssh clinic2 curl -s localhost:4000/health
ansible-playbook site.yml | tail -4`,
      }), 'The first server has cost you a day, the second one four minutes. And they are really the same: nobody was in a hurry on a Friday evening.'),
      order('The last day of the project: the handover. In which order?', ['Pull the plug of the server, in front of everybody, and wait', 'Delete an appointment, and bring it back from the copy', 'Let the doctor do the same, with your page in her hand', 'Hand over the passwords, in a sealed envelope and in the password manager', 'Agree on when you come next, and what it costs', 'Send the invoice'], 'If the doctor can do it with your page, the page is good. If she cannot, the page is wrong, not the doctor.'),
      note(
        'The page at the end',
        'One page, next to the server and in the folder of the clinic:',
        raw('txt', `# clinic1, the appointments

What    schedule, port 4000
        behind nginx, port 80
Data    /var/lib/schedule
Copies  /srv/backup, every night
        at 1:30, kept for 30 days

It does not work?
1. Is the light on?
2. systemctl status schedule
3. journalctl -u schedule -n 20
4. Call Ana: 0917 000 0001

Restore: see the other side`),
        steps('Now do it for real: a virtual machine, an old laptop, or the cheapest server you can rent', 'Take a small program of your own, in any language. It only has to answer on a port', 'Do every step, and pull the plug at the end', 'Put the playbook on GitHub, with the page. Show it when somebody asks what you can do'),
        key('Nobody will ever praise you for a server that runs. But 60 patients a day will find their doctor, and they do not even know your name. That is the job.'),
      ),
    ),
  ],
);
