/** Advanced Information Assurance and Security, third part: walls, logs, traces, and the report. */
import { alarm, chain, segments } from './toys/sec2.ts';
import { asks, careful, cli, fillraw, graph, int, key, lab, lesson, linux, list, match, note, one, order, pick, raw, said, shell, sort, table, value, type Maker } from './types.ts';

const RULES = [['any', 'web', '443', 'allow'], ['web', 'database', '5432', 'allow'], ['admin', 'any', '22', 'allow'], ['any', 'any', 'any', 'deny']] as const;
const ruled: Maker = (r) => {
  const [from, to, port] = one(r, [['guest', 'web', '443'], ['office', 'database', '5432'], ['web', 'database', '5432'], ['admin', 'database', '22'], ['web', 'admin', '22'], ['guest', 'web', '22'], ['admin', 'web', '443']] as const);
  const i = RULES.findIndex(([f, t, p]) => (f === 'any' || f === from) && (t === 'any' || t === to) && (p === 'any' || p === port));
  return pick(
    `\`${from}\` wants to talk to \`${to}\` on port ${port}. Which rule decides?`,
    [`Rule ${i + 1}: ${RULES[i]![3]}`, ...RULES.map((x, k) => `Rule ${k + 1}: ${x[3]}`).filter((_, k) => k !== i)],
    'From top to bottom. The first rule that fits decides, and then nobody reads on.',
    raw('txt', `   from   to        port  \n${RULES.map(([f, t, p, a], k) => `${k + 1}  ${f.padEnd(6)} ${t.padEnd(9)} ${p.padEnd(5)} ${a}`).join('\n')}`),
  );
};
const falseAlarm: Maker = (r) => {
  const n = int(r, 2, 9) * 100000;
  const p = one(r, [0.1, 0.2, 0.5, 1]);
  return value(`${n.toLocaleString('en-US')} harmless events per day. Your alarm is wrong with only ${p}% of them. How many false alarms ring per day?`, (n * p) / 100, `${n.toLocaleString('en-US')} × ${p / 100}. “Only ${p}%” sounds good, until somebody has to pick up the phone each time.`);
};
const zone: Maker = (r) => {
  const h = int(r, 0, 23);
  const m = int(r, 0, 59);
  const t = (x: number) => `${String(x % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  return value(`The log of the cloud says ${t(h)} UTC. What time was it in Manila? (Like 07:05)`, [t(h + 8), t(h + 8).replace(/^0/, '')], `Manila is 8 hours ahead${h + 8 > 23 ? ', so it was already the next day' : ''}.`);
};
const fact: Maker = (r) => {
  const [q, right] = one(r, [
    ['“At 02:17, the account ben signed in from 203.0.113.9.”', 'A fact'],
    ['“Ben has hacked the school.”', 'A guess'],
    ['“The file has the fingerprint 9f86d081…”', 'A fact'],
    ['“The attacker comes from abroad.” (The address is registered there)', 'A guess'],
    ['“Between 02:14 and 02:17 there were 212 failed tries.”', 'A fact'],
    ['“He probably wanted to help his brother.”', 'A guess'],
  ] as const);
  return pick(`${q} What is this sentence?`, [right, right === 'A fact' ? 'A guess' : 'A fact'], right === 'A fact' ? 'It stands in the log, and everybody can check it.' : 'An account is not a person, an address is not a country, and a motive never stands in a log.');
};

const AUTH = `02:14:01 Failed password for root from 203.0.113.9 port 40112
02:14:02 Failed password for admin from 203.0.113.9 port 40113
02:14:03 Failed password for ana from 203.0.113.9 port 40114
02:14:04 Failed password for ben from 203.0.113.9 port 40115
02:14:05 Accepted password for ben from 203.0.113.9 port 40116
07:58:30 Failed password for ana from 192.168.1.20 port 51800
07:58:41 Accepted password for ana from 192.168.1.20 port 51801
08:03:12 Accepted password for carla from 192.168.1.31 port 52010
08:15:55 Failed password for root from 198.51.100.7 port 33010
`;

export const IA2C = [
  lesson(
    'Walls inside the house',
    'divide a network into rooms, so that one hole does not sink the whole ship',
    [
      note(
        'A ship with one single room',
        'Every ship has walls inside. If there is a hole, one room fills up, and the ship goes on. In many companies, the network is one big room: the camera at the entrance, the cash register, the salaries.',
        segments,
        key('Do not ask only: how do I keep him out? Also ask: how far does he get when he is in?'),
      ),
      note(
        'The rooms',
        graph([['i', 'Internet', 0.5, 0, 'plain'], ['w', 'Front room (DMZ)\n---\nweb server', 0.5, 1.2, 'gold'], ['a', 'Workshop\n---\napps', 0.5, 2.6], ['d', 'Safe\n---\ndatabases, backup', 0.5, 4, 'blue'], ['o', 'Office\n---\nlaptops', 1.6, 2.6], ['g', 'Guests,\nthings', 1.6, 1.2]], [['i', 'w', '443'], ['w', 'a'], ['a', 'd'], ['g', 'i'], ['o', 'w']]),
        'The **DMZ** is the room that strangers may enter. Whoever takes over the web server there stands in the front room. The next door is closed again.',
        'Mostly it matters **who begins** to talk. The web server asks the app. The app never calls the web server. The backup fetches the data by itself. Nobody may write to it, also not the administrator by mistake.',
      ),
      match('Into which room?', { 'The web page of the shop': 'The front room (DMZ)', 'The table with the salaries': 'The safe', 'The phone of a visitor': 'Guests', 'The smart TV in the meeting room': 'Things', 'The laptop of the accountant': 'The office' }, 'When in doubt, ask what would happen if somebody took it over tonight.'),
      note(
        'Rules are read from top to bottom',
        raw('txt', `   from   to        port
1  any    web       443   allow
2  web    database  5432  allow
3  admin  any       22    allow
4  any    any       any   deny`),
        'The firewall takes the first rule that fits, and does not read on. The last rule catches everything that nobody has thought of. That is why it says **deny**.',
      ),
      pick('`office` wants to talk to `database` on 5432. What happens?', ['Rule 4: deny', 'Rule 2: allow', 'Rule 1: allow', 'Rule 3: allow'], 'Rule 2 is only for the web server. So nothing fits except for the last one.', raw('txt', `1  any    web       443   allow
2  web    database  5432  allow
3  admin  any       22    allow
4  any    any       any   deny`)),
      pick('Somebody needed access quickly, and wrote a new rule at the very top: `any any any allow`. What are the rules below it good for now?', ['For nothing. Nobody reads that far', 'They still protect the database', 'They only work at night', 'They become faster'], '“Only for testing, for five minutes.” That was in 2022. So look at the first line of your rules once a month.'),
      note(
        'Also the way out',
        'Nearly everybody guards who comes in. Hardly anybody guards who **goes out**. But when a stranger is on your server, the first thing that he does is phone home: he fetches tools, and carries data away.',
        'A web server does not surf. It needs exactly three things from outside: names, updates, and the payment provider.',
        raw('sh', `sudo ufw default deny outgoing
sudo ufw allow out 53
sudo ufw allow out to 203.0.113.50 port 443 proto tcp`),
        'If it now wants to talk to somebody else, that does not only fail. It is also the best alarm that you can have.',
      ),
      pick('Your database server suddenly wants to open a connection to an address abroad, at 3 AM. What does that tell you?', ['A database calls nobody. Look at it at once', 'It is looking for updates', 'The clock is wrong', 'That is normal at night'], 'Know what is normal. Then what is not normal jumps out at you.'),
      note(
        'Who looks into the parcel?',
        table(['Who', 'Looks at', 'Can'], ['**Firewall**', 'sender, address, port', 'let through or not'], ['**WAF**', 'the content of web requests', 'stop known tricks against web apps'], ['**IDS**', 'copies of everything', 'raise the alarm'], ['**IPS**', 'everything, directly in the way', 'raise the alarm **and** stop it']),
        'An IPS that makes a mistake stops real customers. So first let it only watch for some weeks. Then switch on “stop”, rule by rule.',
      ),
      note(
        'Such a rule can be read',
        raw('conf', `alert tcp !$WEB any -> $DATABASE 5432 (
  msg:"Not the web server, but talks to the database";
  sid:1000001; rev:1;
)`, { file: 'local.rules, for Suricata' }),
        'Raise the alarm (`alert`) if somebody who is **not** the web server (`!$WEB`) talks to the database on port 5432. The message is for you, at 3 AM. So write it in a way that you understand it then.',
      ),
      fillraw('The alarm should ring when anybody except for the administrators comes to port 22 of a server.', 'conf', `[[alert|allow|ignore]] tcp [[!$ADMIN|$ADMIN|any]] any -> $SERVER [[22|443|any]] (
  msg:"SSH from a place where no administrator sits";
  sid:1000002; rev:1;
)`, 'The exclamation mark means “not”. Without it, you would get an alarm for each of your own colleagues.', { style: true }),
      note(
        'The tripwire',
        'Put a file on the server that nobody needs: `Salaries 2027.xlsx`. In it stands nothing. But if anybody opens it, you get a message. Nobody has a reason to. So there are **no false alarms**.',
        list('a file that nobody needs', 'an account `backup-admin` that nobody uses', 'a password in the notes that opens nothing, except for your eyes', 'a computer that does nothing but listen: a **honeypot**'),
        'Cheap, quiet, and unfair. Just right.',
      ),
      note(
        'And without a house?',
        'The office is at home today, and the server in the cloud. Where is “inside” then? With a **VPN**, you are in after one login, and then the whole house is open to you. The other idea is called **zero trust**: there is no inside.',
        table(['', 'VPN', 'Zero trust'], ['The question', 'Are you in?', 'Who are you, with which device, and may you do **this**?'], ['Asked', 'once in the morning', 'with every app'], ['A stolen laptop', 'opens everything', 'opens nothing without its owner']),
        'You do not buy that in a box, even if salespeople say so. You begin with one app.',
      ),
      order('You want to put walls into a network in which 80 people are working right now.', ['Watch for two weeks who talks to whom', 'Draw the rooms', 'Write the rules, but only let them take notes', 'Look at what they would have stopped by mistake', 'Switch them on, one room at a time'], 'If you switch on everything at once on Monday morning, nobody will ever let you near the network again.'),
    ],
    ['Rooms: one hole does not flood everything.', 'It matters who begins to talk.', 'Rules from top to bottom, the last one is deny.', 'Also guard the way out. A server does not surf.', 'IDS raises the alarm, IPS also stops.', 'A tripwire has no false alarms.'],
    [ruled, ruled, ruled, pick('Why does the backup fetch the data by itself, instead of the servers sending it?', ['Then nobody on the servers needs a key to the backup', 'It is faster', 'It saves electricity', 'The servers cannot send'], 'Whoever takes over a server cannot delete the backups from there.')],
  ),

  lesson(
    'Somebody is knocking: logs and alarms',
    'find a break-in in a log, and build an alarm that people still listen to after a month',
    [
      note(
        'What belongs into a log',
        'A log answers five questions: **who, what, when, from where, and did it work?**',
        raw('txt', `2027-01-12T02:14:05+08:00
 who=ben action=login ok=true
 from=203.0.113.9 device=new`),
        careful('Never in it: passwords, tokens, complete card numbers, medical data. Logs are copied, sent around, and read by many people. Also a mistyped password in the field “name” lands there, by the way. So do not log failed names one to one.'),
      ),
      sort('Into the log of the shop?', { 'Yes': ['Sign-in failed, account ana, from 203.0.113.9', 'Role of ben changed from customer to admin, by carla', 'Export of 4,000 customers, by ben'], 'No': ['Ana’s password was wrong: `Lumpia!89`', 'The session number `8f3a1c…`', 'The complete number of the card'] }, 'Who reads the log must not be able to sign in as somebody else.'),
      note(
        'Ask the log',
        'You have learned the tools for that in Operating Systems. Now you see what they are good for:',
        shell(`grep -c Failed auth.log
grep Failed auth.log | awk '{print $(NF-2)}' | sort | uniq -c | sort -rn`, { name: 'server', files: { '~/auth.log': AUTH } }),
        '`$(NF-2)` is the third column from the right: the address. Then count, and the loudest one to the top. One line, and you see who is knocking.',
      ),
      asks(`grep Failed auth.log | awk '{print $5}' | sort | uniq -c | sort -rn | head -1`, '      2 root', ['      5 root', '      4 ana', '      1 root'], 'Column 5 is the name. root was tried twice, by two different addresses. ana as well, but in the sorting, root comes first, because `-r` also turns the names around.', { name: 'server', files: { '~/auth.log': AUTH } }, 'The same log. What does this line print?'),
      cli('Which address has the most failed tries in auth.log? Block it with the firewall.', linux({
        name: 'server',
        files: { '~/auth.log': AUTH },
        start: 'sudo ufw allow 22/tcp; sudo ufw enable',
        goals: [['The loudest address is blocked', 'sudo ufw status', 'DENY +203\\.0\\.113\\.9'], ['Nobody else is', 'sudo ufw status | grep DENY | grep -vc 203.0.113.9', '^0$']],
        way: `grep Failed auth.log | awk '{print $(NF-2)}' | sort | uniq -c | sort -rn
sudo ufw deny from 203.0.113.9
sudo ufw status`,
      }), 'That helps for tonight. Tomorrow he comes with another address. And the real question is on the next page.'),
      cli('Blocking is good. But was he **in**? Search for sign-ins that worked, from this address. Write the name of the account into the file opened.txt.', linux({
        name: 'server',
        files: { '~/auth.log': AUTH },
        goals: [['opened.txt contains the account', 'cat opened.txt', '^ben$']],
        way: `grep Accepted auth.log
grep Accepted auth.log | grep 203.0.113.9 | awk '{print $5}' > opened.txt
cat opened.txt`,
      }), 'Four failures, and then a success. **That** is the line for which you get up at night. Now block the account ben, and look at what it has done since 02:14.'),
      note(
        'From when on does it ring?',
        alarm,
      ),
      value('The alarm rings 200 times a day. 2 of them are real. What percentage of the alarms is real?', 1, '2 of 200. After a week, everybody clicks it away. Also the two.'),
      note(
        'Better than counting',
        'A patient robot stays below every limit. So look for **patterns** that never appear with normal people:',
        table(['Pattern', 'Means'], ['many failures, then a success', 'somebody has found it'], ['one password, 200 accounts', 'he goes around the counter'], ['Manila at 8:00, São Paulo at 8:20', 'two people, one account'], ['the backup account signs in at noon', 'it only works at 3 AM'], ['a new administrator on Sunday night', 'who was that?'], ['somebody exports all customers', 'for the first time in two years']),
      ),
      fillraw('Can one person have been in both places? No airplane is faster than 1,000 km/h.', 'js', `const rad = (d) => (d * Math.PI) / 180;

function km(a, b) {
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function possible(a, b) {
  const hours = Math.abs(b.at - a.at) / 60;
  return km(a, b) [[/|*]] hours [[<|>]] 1000;
}

const manila = { lat: 14.6, lon: 121.0, at: 480 };
const cebu = { lat: 10.3, lon: 123.9, at: 600 };
const saoPaulo = { lat: -23.5, lon: -46.6, at: 500 };

console.log(Math.round(km(manila, cebu)));
console.log(possible(manila, cebu));
console.log(possible(manila, saoPaulo));`, 'Distance divided by time is the speed. Cebu in two hours is possible. Brazil in twenty minutes is not.', { out: '572\ntrue\nfalse' }),
      pick('This alarm rings: “Ana: Manila 8:00, Singapore 8:05”. Ana sits next to you and is drinking coffee. What is the most likely reason?', ['Her phone uses a VPN, or the mobile company sends her over Singapore', 'She has a twin', 'She has been hacked', 'The clock is wrong'], 'Every alarm is a question, not a verdict. First ask Ana. Then write down this exception.'),
      note(
        'A rule in words',
        'So that not every program needs its own language, there is a common form for such rules, **Sigma**:',
        raw('yaml', `title: New administrator
logsource:
  product: linux
  service: auth
detection:
  added:
    message|contains: 'to group sudo'
  condition: added
level: high`),
        'You write it once, and translate it for your log system. And you find thousands of ready-made ones, from people who had the break-in already.',
      ),
      note(
        'An alarm needs an instruction',
        'At 3 AM nobody thinks clearly. So with every alarm there is a small sheet:',
        table(['Question', 'For “new administrator”'], ['What does it mean?', 'somebody has got all rights'], ['Harmless if …', 'there is a ticket for it from today'], ['The first step', 'take away the right again, lock the account'], ['Then', 'who gave it, from where?'], ['Whom do I wake up?', 'Ana, then Ben. Numbers below']),
        key('An alarm for which nobody knows what to do is not an alarm. It is a noise.'),
      ),
      note(
        'All in one place',
        'The first thing that a thief does is tidy up: he deletes the log of the machine on which he is sitting. So every machine sends its log away **at once**, to a computer that he cannot reach. A big system for that, which also searches and rings, is called **SIEM**.',
        list('All clocks must be right (NTP). Otherwise you never get the order together', 'Write times with their zone, or everything in UTC', 'Keep them long enough. Often somebody only notices after months', 'But not forever: there are names in them, and RA 10173 also holds for logs'),
      ),
      note('A log that gives liars away', chain),
      pick('Why does the last fingerprint lie on another computer?', ['Otherwise somebody could change the line and calculate everything anew', 'To save space', 'It is calculated faster there', 'Because of the law'], 'A chain helps only if its end hangs somewhere where he cannot get to.'),
    ],
    ['Who, what, when, from where, did it work. Never passwords or tokens.', 'grep, awk, sort, uniq -c, sort -rn: the loudest at the top.', 'The most important line: a success after many failures.', 'Few alarms that are right are better than many.', 'Every alarm needs an instruction.', 'Logs leave the machine at once.'],
    [falseAlarm, falseAlarm, pick('200 failed tries, and then “Accepted”, from the same address. What do you do first?', ['Lock the account, and look at what it has done', 'Block the address, done', 'Wait for the next time', 'Delete the log'], 'He is in. The address is no longer the problem.'), pick('Why do logs go to another computer?', ['Whoever takes over a machine can delete its own logs', 'They are too long', 'It is prettier', 'So that everybody can read them'], 'And there, nobody may delete, only add.')],
  ),

  lesson(
    'Traces',
    'secure evidence so that somebody else believes it, and put a night together again',
    [
      note(
        'Do not tidy up',
        'Something has happened. Your first wish: delete it, restart, everything new. That is as if you mopped the floor before the police come. Afterwards nobody knows how he got in. And he will come again, through the same door.',
        'Two goals pull in different directions: **run again quickly**, and **find out what happened**. So decide, before you touch anything: could this be a case for the police, or for the labor court? If yes, secure first.',
      ),
      order('What disappears first? Secure it in this order.', ['What is in the memory, and which connections are open', 'Which programs are running', 'The disk', 'The logs on another computer', 'The backup from last week'], 'If you pull the plug, the first two are gone. The backup will still be there next week.'),
      note(
        'Work with the copy',
        'You never look around on the original. Opening a file already changes something. So: make a copy, bit by bit, and prove with a fingerprint that it is the same. Then put the original into a drawer, and lock it.',
        shell(`cp evidence/disk.img work/disk.img
sha256sum evidence/disk.img work/disk.img | cut -c1-16
chmod 400 evidence/disk.img`, { start: 'mkdir evidence work; echo "everything that was on the disk" > evidence/disk.img', name: 'lab' }),
        'With a real disk, a small box hangs between the disk and your computer: the **write blocker**. It lets you read, but never write.',
      ),
      cli('In the folder evidence are three files, and SUMS.txt with their fingerprints from the evening of the seizure. Check whether all are unchanged. Write the name of the one that is not into the file changed.txt.', linux({
        name: 'lab',
        files: { '~/evidence/auth.log': 'line one\n', '~/evidence/web.log': 'GET /\n', '~/evidence/notes.txt': 'call Ben\n' },
        start: 'cd evidence; sha256sum auth.log web.log notes.txt > SUMS.txt; echo "GET /admin" >> web.log; cd ..',
        goals: [['changed.txt names the right file', 'cat ~/changed.txt ~/evidence/changed.txt 2>/dev/null', '^web\\.log$']],
        way: `cd evidence
sha256sum -c SUMS.txt
echo web.log > ~/changed.txt`,
      }), 'This file is no longer worth anything in court. Perhaps somebody only opened and saved it. But nobody can prove that any more.'),
      note(
        'Who had it in his hands?',
        'Evidence has a companion sheet. Every time it changes hands, there is a new line. That is called the **chain of custody**:',
        table(['When', 'From', 'To', 'Why'], ['Jan 12, 09:10', 'server room', 'Ana', 'seized'], ['Jan 12, 09:40', 'Ana', 'safe 2', 'stored'], ['Jan 14, 13:00', 'safe 2', 'Ben', 'copy made'], ['Jan 14, 15:20', 'Ben', 'safe 2', 'returned']),
        'With date, signature, and the fingerprint. One missing line, and the other lawyer asks: “And where was the disk on Wednesday?”',
      ),
      pick('Safe → Ben, Tuesday 10:00. Ben → safe, Thursday 9:00. What will somebody ask?', ['Where was it for two days, and who could get to it?', 'Why Ben?', 'What does the safe cost?', 'Nothing, both lines are there'], 'The chain is only as strong as this gap. Take it out, make a copy, bring it back. In one hour.'),
      note(
        'One night, three clocks',
        'You have three logs. Each has its own idea of time:',
        raw('txt', `Server   2027-01-11T18:14:05Z
Door     12.01.2027 02:16
Camera   01/12 02:21 (7 min fast)`),
        'The first one is in **UTC**, the `Z` says so. In Manila it was 02:14 on the next day. The camera is seven minutes fast, so it was 02:14 as well. Now everything fits together: he signed in while standing in front of the camera.',
        'So for each source write down: which zone, and how wrong is its clock? You check that **now**, by comparing it with your phone.',
      ),
      value('The log of the cloud says: 2027-01-11, 17:42 UTC. What time was it in Manila? (Like 07:05)', ['01:42', '1:42'], '8 hours ahead. And it was already January 12. More than one innocent person has been suspected because of this mistake.'),
      cli('Three logs of one night, in the folder night. Put all lines into one file, timeline.txt, in the right order.', linux({
        name: 'lab',
        files: {
          '~/night/web.log': '2027-01-12T02:19:44 web ben exports the table students\n2027-01-12T02:25:10 web ben signs out\n',
          '~/night/auth.log': '2027-01-12T02:14:01 auth ben fails\n2027-01-12T02:17:33 auth ben signs in\n',
          '~/night/net.log': '2027-01-12T02:20:02 net 48 MB go to 203.0.113.9\n',
        },
        goals: [['All five lines are in it', 'cat ~/timeline.txt ~/night/timeline.txt 2>/dev/null | grep -c 2027', '^5$'], ['It begins with the failed try', 'cat ~/timeline.txt ~/night/timeline.txt 2>/dev/null | head -1', '02:14:01'], ['The 48 MB come after the export', 'cat ~/timeline.txt ~/night/timeline.txt 2>/dev/null | sed -n 4p', '02:20:02']],
        way: `cat night/*.log | sort > timeline.txt
cat timeline.txt`,
      }), 'That is why the time stands at the beginning, with the year first: then the normal sorting of texts is also the order in time.'),
      note(
        'What files remember',
        shell(`stat -c '%n  %y' report.txt
touch -d '2020-01-01 10:00' report.txt
stat -c '%n  %y' report.txt`, { name: 'lab', files: { '~/report.txt': 'x\n' } }),
        'A file knows when it was changed. But look: anybody can set this time with one command. So never believe **one** trace. If the file, the log on the other computer and the door all say the same, then it was so.',
      ),
      note(
        'What you may look at',
        table(['', 'Allowed?'], ['the server of the company, with a letter', 'yes'], ['the work laptop of an employee', 'if the rules of the company say so, and only for this reason'], ['his private phone', 'no'], ['his private mails, which are open on the work laptop', 'no, stop at once'], ['“I only look quickly whether his Facebook …”', 'no, and now you are the case']),
        'If it becomes a matter for the police: the anti-cybercrime units of the PNP and the NBI need a **warrant from a court** for a search of computers. Give them your secured copies with the companion sheet. And if personal data are gone, the National Privacy Commission has to know within **72 hours**.',
      ),
      sort('After a break-in.', { 'Good': ['Make a photo of the screen', 'Write down who did what, and when', 'Work on a copy', 'Ask the lawyer before you ask the suspect'], 'Bad': ['Restart the server to see whether it goes away', 'Search the desk of the colleague', 'Log in with the thief’s account to look around'] }, 'The last one is illegal access, too. Also if he began.'),
      match('What does the judge want to know?', { 'Where does it come from?': 'The protocol of the seizure', 'Is it unchanged?': 'The fingerprint', 'Who could get to it?': 'The chain of custody', 'What does it mean?': 'Your report, in plain words' }, 'Electronic documents are valid as evidence in the Philippines. But somebody has to prove that they are genuine.'),
    ],
    ['First secure, then repair.', 'What disappears first is secured first: memory, programs, disk, logs, backups.', 'Never on the original. Copy, fingerprint, lock away.', 'Every change of hands is a line on the sheet.', 'For each clock: which zone, and how wrong?', 'One trace proves nothing. Three that fit together do.'],
    [zone, zone, fact, fact],
  ),

  lab(
    'Who was it?',
    'In a training center, a grade was changed at night. The account says: Ben. Ben says: “I was asleep.” You have three logs.',
    note(
      'The case',
      'On Monday, Ma’am Liza notices: Nico Reyes has a 1.25 in Networking. On Friday it was a 3.0. In the app it says that **ben** changed it, on Sunday night. Ben is a teacher. He is pale, and swears that he did not do it.',
      'The logs lie in the folder `case`. Find out what happened. And be careful with the word “Ben”.',
    ),
    cli('First the copy. Make a folder work, copy the logs from case into it, and check with SUMS.txt that they are unchanged.', linux({
      name: 'lab',
      files: caseFiles(),
      start: 'cd case; sha256sum *.log > SUMS.txt; chmod 444 *; cd ..',
      goals: [['The logs are in work', 'ls work', 'app\\.log'], ['The copies are the same', 'cd work && sha256sum -c ../case/SUMS.txt', '^web\\.log: OK$']],
      way: `mkdir work
cp case/*.log case/SUMS.txt work/
cd work
sha256sum -c SUMS.txt`,
    }), 'From now on, only work with the copy. The originals go into the drawer.'),
    cli('When was the grade of Nico changed? Look into app.log. Write only the time (like 23:59:59) into the file when.txt.', linux({
      name: 'lab',
      files: caseFiles(),
      goals: [['when.txt has the right time', 'cat ~/when.txt ~/case/when.txt 2>/dev/null', '^23:47:12$']],
      way: `grep nico case/app.log
echo 23:47:12 > when.txt`,
    }), 'Sunday, 13 minutes before midnight. An account named ben did it. More we do not know yet.'),
    cli('From which address was the account ben signed in at that time? Look into auth.log. Write the address into from.txt.', linux({
      name: 'lab',
      files: caseFiles(),
      goals: [['from.txt has the right address', 'cat ~/from.txt ~/case/from.txt 2>/dev/null', '^198\\.51\\.100\\.23$']],
      way: `grep ben case/auth.log
grep "ok ben" case/auth.log
echo 198.51.100.23 > from.txt`,
    }), 'On all other days, Ben comes from 192.168.1.40, his computer in the office. On Sunday night, somebody came from outside.'),
    cli('How did he get in? Count how many failed tries (fail) there were from the address 198.51.100.23, over all accounts. Write the number into tries.txt.', linux({
      name: 'lab',
      files: caseFiles(),
      goals: [['The number is right', 'cat ~/tries.txt ~/case/tries.txt 2>/dev/null', '^ *9$']],
      way: `grep 198.51.100.23 case/auth.log
grep fail case/auth.log | grep -c 198.51.100.23 > tries.txt
cat tries.txt`,
    }), 'Nine names, each tried exactly **once**, and the tenth fit. Nobody guessed Ben’s password. Somebody had it already.'),
    pick('Nine different accounts, one try each, then ben with success. What was that?', ['Stolen pairs of name and password from somewhere else', 'Ben had forgotten his password', 'Somebody guessed 10,000 passwords', 'A mistake in the app'], 'Credential stuffing. Ben used the same password in an online shop that was robbed last year.'),
    cli('What else did the visitor do? Look into web.log for the address 198.51.100.23. Write the addresses of the pages (the 4th column) into pages.txt, each one only once.', linux({
      name: 'lab',
      files: caseFiles(),
      goals: [['The grades are in it', 'cat ~/pages.txt ~/case/pages.txt 2>/dev/null', '^/grades/nico$'], ['The export, too', 'cat ~/pages.txt ~/case/pages.txt 2>/dev/null', '^/export/students$'], ['Nothing twice', 'cat ~/pages.txt ~/case/pages.txt 2>/dev/null | sort | uniq -d | wc -l', '^0$']],
      way: `grep 198.51.100.23 case/web.log
grep 198.51.100.23 case/web.log | awk '{print $4}' | sort -u > pages.txt
cat pages.txt`,
    }), '`/export/students`! The grade was only a side show. The visitor has taken the list of **all** students along. Now it is a case for the National Privacy Commission.'),
    order('Put the night together.', ['A list of stolen passwords lies on the internet', 'Nine accounts are tried once each', 'The account ben opens', 'The page with Nico’s grades is opened', 'The grade is changed', 'The list of all students is downloaded', 'The account signs out'], 'Seven stations, and nobody was awake. An alarm for “many accounts from one address” would have rung at the second one.'),
    sort('Your report. What are facts, and what are guesses?', { 'Fact': ['At 23:47:12, the account ben changed a grade', 'The sign-in came from 198.51.100.23', 'Nine other accounts were tried before'], 'Guess': ['It was a friend of Nico', 'Nico knew about it', 'Ben gave his password away'] }, 'Whoever writes a guess as a fact can destroy the life of a student. Nico may be the one who knows the least about it.'),
    match('What do you suggest?', { 'One stolen password was enough': 'A second factor for teachers', 'Nobody noticed the nine tries': 'An alarm for many accounts from one address', 'One teacher can export all students': 'Take away this right', 'A grade can be changed at midnight by one person': 'Every change needs a second pair of eyes' }, 'Four small things. Each one alone would have been enough that night.'),
    note(
      'The end of the case',
      'Ben gets a new password, a second factor, and an apology from two colleagues. The grade is a 3.0 again. The 412 students get a letter: what is gone, and what they can do. It was sent after 31 hours. 72 are allowed.',
      'And Nico? He really did not know anything. He was asleep, too.',
    ),
  ),

  lesson(
    'The report',
    'write down what you have found so that somebody repairs it',
    [
      note(
        'What remains',
        'Two weeks of work, and in the end there is a paper. If nobody understands it, you have found nothing. Two very different people read it:',
        table(['Reader', 'Has', 'Wants to know'], ['the boss', 'five minutes', 'How bad is it? What does it cost? What first?'], ['the developer', 'a whole day', 'Where exactly? How do I see it? How do I repair it?']),
        'So the report has two halves: **one page** without a single technical term, and then the findings with everything.',
      ),
      order('The parts of a report.', ['What was tested, when, and with whose permission', 'The summary for the boss, one page', 'The table with all findings, the worst at the top', 'Each finding, with proof and cure', 'What was not tested', 'Tools, times, raw data'], '“What was not tested” is honest, and protects you: nobody can say later that you overlooked it.'),
      note(
        'Two summaries',
        said('**No:** During the engagement, multiple IDOR vulnerabilities (CWE-639) were identified in the REST layer, leading to horizontal privilege escalation.'),
        said('**Yes:** Every customer of the shop could see the orders and addresses of all other customers. To do so, it was enough to change one number in the address bar. We found it on the first day. It can be repaired in half a day, and it should be done this week.'),
        'Both say the same. After the second one, somebody picks up the phone.',
      ),
      pick('Which sentence belongs into the summary for the boss?', ['“Whoever finds an old backup could read the addresses of 4,000 customers.”', '“S3 bucket ACL misconfigured, public-read.”', '“Several critical issues.”', '“The developer has worked badly.”'], 'What can happen, to whom, how many. No short forms, no blame.'),
      note(
        'One finding',
        raw('txt', `F-03  Orders of others visible
Severity  medium, CVSS 6.5
Where     GET /orders/{id}
What      The server checks whether
          somebody is signed in, but
          not whether the order is his.
Steps     1. Sign in as test-ben
          2. Open /orders/7 (test-ana)
          3. The address is visible
Proof     picture 03, Jan 12, 22:14
Effect    all 4,120 orders readable
Cure      compare owner and user,
          answer with 404
Check     test: ben, order 7 -> 404`),
        'With **Steps**, the developer sees it with his own eyes. With **Check**, he knows when he is done.',
      ),
      match('Into which line?', { '“Compare the owner with the signed-in user”': 'Cure', '“Sign in as test-ben, open /orders/7”': 'Steps', '“All 4,120 orders can be read”': 'Effect', '“Picture 03, January 12, 22:14”': 'Proof', '“GET /orders/{id}”': 'Where' }, 'Where, how, how bad, how to repair. If one of them is missing, somebody has to call you.'),
      note(
        'The tone',
        table(['Not like this', 'But like this'], ['“catastrophic, unbelievable”', '“can be used without signing in”'], ['“The developer forgot …”', '“The check is missing in …”'], ['“100% secure now”', '“These holes are closed. Tested on January 20.”'], ['“probably”, “might”, “could perhaps”', 'try it out, or write that you have not']),
        'The number on the finding also has to be fair. If everything is “critical”, nothing is. And do not make it smaller because the customer is nice.',
      ),
      sort('Does it belong into the report?', { 'Yes': ['What was good: the backups work', 'That the server of the partner was not tested', 'The exact time of every test'], 'No': ['The real address of a customer as proof', 'Who in the team is to blame', 'A password that works'] }, 'Black out what is real. For proof, half a line is enough, or your own test account.'),
      note(
        'The report itself is dangerous',
        'It is a map with all the open doors. If it lands in the wrong inbox, you have written the instructions for the next break-in.',
        list('Send it encrypted, and the password over another way', 'Only to the people who stand in the letter', 'No link that everybody can open', 'After the end, delete your data, and confirm that in writing'),
      ),
      pick('The customer writes: “Just send it to the group chat, all 40 of us are in it.” What do you do?', ['Send it encrypted to the owner. He decides who gets what', 'Send it, he is the customer', 'Send only the pictures', 'Print it out and hang it up'], 'Among the 40 is also the one who left in December, and is still in the chat.'),
      note(
        'The meeting',
        'Before anybody reads the paper, you sit down together. Some rules from people who have done it a hundred times:',
        list('Begin with what was good. There is always something', 'Show **one** finding live. One is enough', 'Talk about the system, not about the person who is sitting there and turning red', 'Ask: “What would help you to repair it?”', 'Critical things you do not save for the meeting. For those you call at once, on the same day'),
      ),
      pick('On the second of ten days you find that anybody can delete the whole customer database. When does the customer hear about it?', ['Right away, by phone', 'In the report, in two weeks', 'In the meeting', 'When he asks'], 'This finding does not wait for page 14.'),
      note(
        'And then once more',
        'Four weeks later you test again, but only the findings: closed, half closed, or open. That is the **retest**. Very often, one thing was repaired in one place and is still there in another.',
        table(['Finding', 'January', 'Retest'], ['F-01 Password of the nephew', 'critical', 'closed'], ['F-02 Database reachable', 'high', 'closed'], ['F-03 Orders of others', 'medium', '**half**: PUT is still open'], ['F-04 Old library', 'medium', 'closed'], ['F-05 Missing header', 'low', 'accepted']),
        'At the end there is no seal “secure”. There is a sentence: “On February 15, we could not find these holes any more.” Tomorrow there will be new software, and new holes.',
      ),
      value('14 findings. In the retest, 9 are closed, 2 are half closed, and 1 was accepted by the boss with a signature. How many are still completely open?', 2, '14 − 9 − 2 − 1. The half-closed ones also count as work.'),
      note(
        'Where do you go from here?',
        'You want to practice more, without needing a letter? There are places that were built for it, legally:',
        list('**OWASP Juice Shop**: in your own lab, with 100 tasks', '**picoCTF**, **OverTheWire**: riddles, from very easy to very hard', '**TryHackMe**, **Hack The Box**: whole computers for practice', 'Bug bounty programs: real systems, with rules. Read them to the end'),
        key('Everybody can learn to find holes. What people pay for is that they can trust you with what you have found.'),
      ),
    ],
    ['One page for the boss, the rest for the developers.', 'What can happen, to whom, how many. No blame.', 'A finding: where, what, steps, proof, effect, cure, check.', 'Critical things: call at once.', 'The report is a map of open doors. Send it encrypted.', 'Test again after four weeks. Nobody is ever “100% secure”.'],
    [
      fact,
      pick('What is a retest?', ['You check whether the findings are really closed', 'The whole test again from the beginning', 'A test for the tester', 'A second opinion'], 'Only the findings, and only yes, half or no.'),
      pick('How do you prove that you could see the data of others?', ['With your own test accounts, or blacked out', 'With a list of all customers', 'With the address of the mayor', 'Not at all'], 'One is enough. And it does not have to be a real person.'),
      pick('Which part protects you if something happens later?', ['“What was not tested”', 'The colorful cover', 'The list of tools', 'The greeting'], 'Clear borders at the beginning and at the end.'),
    ],
  ),
];

function caseFiles(): Record<string, string> {
  return {
    '~/case/auth.log': `Fri 17:58:03 out ben 192.168.1.40
Sun 23:31:07 fail liza 198.51.100.23
Sun 23:31:08 fail mario 198.51.100.23
Sun 23:31:09 fail carla 198.51.100.23
Sun 23:31:10 fail joy 198.51.100.23
Sun 23:31:11 fail edgar 198.51.100.23
Sun 23:31:12 fail tess 198.51.100.23
Sun 23:31:13 fail rolly 198.51.100.23
Sun 23:31:14 fail dina 198.51.100.23
Sun 23:31:15 fail pepe 198.51.100.23
Sun 23:31:16 ok ben 198.51.100.23
Sun 23:58:40 out ben 198.51.100.23
Mon 07:55:21 fail ben 192.168.1.40
Mon 07:55:30 ok ben 192.168.1.40
`,
    '~/case/app.log': `Fri 16:20:44 ben sets networking of nico to 3.0
Fri 16:21:10 ben sets networking of paula to 1.75
Sun 23:47:12 ben sets networking of nico to 1.25
Mon 08:10:02 liza prints the list of networking
`,
    '~/case/web.log': `Fri 16:20:40 192.168.1.40 /grades/nico
Sun 23:31:16 198.51.100.23 /home
Sun 23:33:02 198.51.100.23 /grades/nico
Sun 23:47:11 198.51.100.23 /grades/nico
Sun 23:52:30 198.51.100.23 /export/students
Sun 23:58:40 198.51.100.23 /logout
Mon 07:55:31 192.168.1.40 /home
`,
  };
}
