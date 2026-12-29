/** Advanced Information Assurance and Security, first part: permission, a lab, threat models, what the world knows, and doors. */
import { sequence } from './draw.ts';
import { ME } from './git1.ts';
import { doors, stride } from './toys/sec2.ts';
import { asks, careful, cli, fillraw, graph, int, key, lesson, linux, list, match, note, one, order, pick, raw, said, shell, sort, steps, table, value, type Maker } from './types.ts';

const inScope: Maker = (r) => {
  const net = int(r, 2, 9);
  const good = r() < 0.5;
  const ip = good ? `10.0.${net}.${int(r, 2, 250)}` : one(r, [`10.0.${net + 1}.${int(r, 2, 250)}`, `10.1.${net}.${int(r, 2, 250)}`]);
  return pick(
    `Your letter says: “10.0.${net}.0/24, and shop.kape.example”. May you test \`${ip}\`?`,
    [good ? 'Yes, it is in the network' : 'No, it is not in the network', good ? 'No, it is not in the network' : 'Yes, it is in the network', 'Only at night'],
    `/24 means: the first three numbers are fixed. So everything from 10.0.${net}.0 to 10.0.${net}.255.`,
  );
};
const doorState: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['The computer answers at once: “Nobody is listening here”', 'closed', 'Something is there, but no program is behind this door.'],
    ['There is no answer at all, and the scan takes long', 'filtered', 'A firewall throws the question away. The scan has to wait each time.'],
    ['A program answers and says hello', 'open', 'Behind this door somebody is waiting for visitors.'],
  ] as const);
  return pick(`${text}. What does Nmap call this port?`, [right, ...['open', 'closed', 'filtered'].filter((x) => x !== right), 'broken'], why);
};
const PORTS = [['22', 'SSH, the remote shell'], ['80', 'the web, without encryption'], ['443', 'the web, encrypted'], ['3306', 'MySQL'], ['5432', 'PostgreSQL'], ['6379', 'Redis'], ['3389', 'the Windows desktop from afar'], ['53', 'DNS, names to addresses']] as const;
const whichPort: Maker = (r) => {
  const [p, what] = one(r, PORTS);
  return pick(`In your own scan, port ${p} is open. What is usually behind it?`, [what, ...PORTS.map((x) => x[1]).filter((x) => x !== what).sort(() => r() - 0.5).slice(0, 3)], `${p}: ${what}. Usually. Anybody can put any program behind any port.`);
};
const tree: Maker = (r) => {
  const [a, b, c, d] = [int(r, 2, 9) * 1000, int(r, 1, 5) * 1000, int(r, 1, 5) * 1000, int(r, 3, 12) * 1000];
  const best = Math.min(a, b + c, d);
  return value(
    `Three ways lead to the grades. Way 1 costs a thief ${a.toLocaleString('en-US')} pesos. For way 2 he needs two things, ${b.toLocaleString('en-US')} **and** ${c.toLocaleString('en-US')}. Way 3 costs ${d.toLocaleString('en-US')}. What does the cheapest way cost him?`,
    best,
    `${a.toLocaleString('en-US')}, ${(b + c).toLocaleString('en-US')} or ${d.toLocaleString('en-US')}. He takes the cheapest. So that is the one that you close first.`,
  );
};

export const IA2A = [
  lesson(
    'First the paper, then the keyboard',
    'say what you may test and what not, and write it down before you touch anything',
    [
      note(
        'The same movement of the hand',
        'A surgeon cuts you open with a knife. So does a robber. The movement is the same. The difference is a paper with your signature on it.',
        'In this subject you look for holes in systems. Without permission, that is a crime. Also if you mean well. Also if you break nothing. Also if the door was wide open.',
        key('No letter, no test. This is the most important sentence of the whole subject, and the only one that you have to know at three in the morning.'),
      ),
      note(
        'What the law says',
        'The Cybercrime Prevention Act, **RA 10175**, knows several offenses. These four are the ones that a curious student stumbles into:',
        table(['Offense', 'In plain words'], ['Illegal access', 'going into a system, or a part of it, without the right to do so'], ['Data interference', 'changing or deleting data, also by accident with a tool that you do not understand'], ['System interference', 'making something slow or making it stop'], ['Misuse of devices', 'passing on tools or passwords that are meant for that']),
        'For that there are 6 to 12 years in prison, or a fine of at least 200,000 pesos, or both. “I only wanted to help” is not in the list of exceptions.',
        careful('I am a teacher, not a lawyer. For a real job, let one read the contract. It costs less than one hour in court.'),
      ),
      sort('Without asking anybody?', { 'Go ahead': ['Scan your own laptop', 'Take your own app apart, in your own lab', 'Look at a public website like any other visitor'], 'Ask first': ['Try whether the school portal accepts admin / admin', 'Scan the Wi-Fi of the coffee shop, only to look', 'Open a folder that somebody forgot to lock'] }, 'Looking at a page is what it was made for. Trying doors is not, also if they are open.'),
      note(
        'What stands in the letter',
        table(['Question', 'For example'], ['**Who** allows it?', 'the owner, with name and signature. Not the nephew who built the website'], ['**What** may be tested?', 'addresses and names, one by one: the **scope**'], ['What **not**?', 'the payment provider, the server of the neighbor'], ['**When**?', 'January 11 to 15, 10 PM to 4 AM'], ['**How**?', 'no overloading, no tricks on employees'], ['**Whom** to call?', 'a phone number that somebody answers at 2 AM'], ['What happens with **data**?', 'do not copy, black out, delete at the end']),
        'One thing is often forgotten: if the server stands at a cloud company, it belongs to them. Read what they allow to be tested, and what has to be announced.',
      ),
      note(
        'It can look like this',
        raw('txt', `PERMISSION TO TEST
Kape ni Kuya, represented by
Rodrigo Kuya, owner

Tester:   Ana Santos
Scope:    shop.kape.example
          10.0.5.0/24
Not:      pay.partner.example
          everything else
Time:     Jan 11-15, 22:00-04:00
Allowed:  scans, tests by hand
Not:      overload, phishing,
          copying of customer data
Contact:  R. Kuya, 0917 000 0000
Stop word by phone: "SAPAT NA"

Signature, date`),
        'One page. It protects both sides: him from surprises, and you from a visit by the police.',
      ),
      pick('The IT student who takes care of the website says in the chat: “Sure, go ahead, test it!” Is that enough?', ['No. The owner has to allow it, in writing', 'Yes, he has the password', 'Yes, it is in writing, in the chat', 'Only if he watches'], 'You can only give away what belongs to you. The website belongs to the owner, and perhaps the server to somebody else again.'),
      match('The scope is `shop.kape.example` and `10.0.5.0/24`. What do you do?', { '10.0.5.77': 'Test it', 'api.kape.example': 'Not listed: ask first', 'pay.partner.example': 'Leave it alone', '10.0.6.4': 'Another network: hands off' }, 'What is not in the letter does not exist for you. Also if it obviously belongs to the same shop.'),
      value('The scope is `10.0.5.32/28`. How many addresses are that?', 16, '32 − 28 = 4 bits are free, and 2 to the power of 4 is 16. You know that from networking. Here, a wrong /27 costs you your permission.'),
      note(
        'You have found something by accident',
        'You order a bag of coffee, and suddenly you see the address of somebody else. You did not look for it. What now?',
        steps('**Stop.** Do not look whether there is more', 'Write down what you did, and when', 'Tell the owner, privately. Many have a file for that: `/.well-known/security.txt`', 'Give them time. 90 days are usual', 'Keep no data of other people'),
        'For systems of the government there has been a way since 2026: the DICT has rules for a **safe harbor** and a bug bounty program. Whoever registers there and keeps to the rules may look for holes, is protected, and can even get a reward. Read the rules **before** you begin, not afterwards.',
      ),
      note(
        'The mail',
        said('**Subject: Other customers’ addresses visible in your shop**\n\nGood day,\nyesterday at 9:14 PM I opened my order in your shop. When I reloaded the page, I saw the name and address of another customer.\nI closed the page and did not try anything else. I have saved nothing.\nCould you forward this to whoever takes care of the website? I am happy to describe the steps by phone.\n\nAna Santos, 0917 000 0001'),
        'What, when, what I did **not** do, how to reach me. No reproach, no threat, no bill.',
      ),
      pick('Which sentence must never be in such a mail?', ['“For 50,000 pesos I will tell you more.”', '“I can describe the steps by phone.”', '“I have saved nothing.”', '“It happened yesterday at 9:14 PM.”'], 'With this sentence, a helpful person turns into a blackmailer, also legally.'),
      order('Something is wrong during a real test: your scan has paralyzed the cash register.', ['Stop the scan', 'Call the number in the letter', 'Say honestly what you did, and when', 'Help until it runs again', 'Write it into the report'], 'Everybody breaks something one day. The ones who keep quiet do not get a second job.'),
      note(
        'Four kinds of jobs',
        table(['Name', 'The question'], ['**Scan** for weak points', 'Which known holes are there? A tool, every week'], ['**Penetration test**', 'How far would somebody get? A person, some days, a clear scope'], ['**Red team**', 'Would anybody notice? Weeks, and hardly anybody knows'], ['**Bug bounty**', 'Many people look, and each hole has its price']),
        'And: **black box** means that you know nothing about the system, **white box** that you get the code and the plans. For the customer, white box is the better deal. You find more in the same time, instead of guessing for three days what he could have told you.',
      ),
    ],
    ['No letter, no test. Good intentions do not count.', 'The owner allows it, in writing: who, what, what not, when, how, whom to call.', 'What is not in the scope does not exist for you.', 'Found by accident: stop, write down, tell them privately, wait.', 'Never ask for money for your silence.'],
    [inScope, inScope, pick('What is a scope?', ['The list of what may be tested', 'A tool for testing', 'The price', 'The result'], 'Everything that is not on it is taboo.'), pick('You break something during a permitted test. What is the first thing that you do?', ['Stop, and call the contact', 'Repair it quietly', 'Finish the test quickly', 'Delete the traces'], 'That is why there is a phone number in the letter.')],
  ),

  lesson(
    'A lab behind glass',
    'build a place in which you may break everything, and from which nothing gets out',
    [
      note(
        'Why you need one',
        'Chemists do not mix things on the kitchen table. They have a cabinet with a glass front and an exhaust. You need the same: a few computers that belong only to you, that are allowed to be insecure, and that **cannot reach anybody**.',
        'They do not cost anything. They live in your laptop, as **virtual machines**.',
        graph([['l', 'Your laptop', 0.5, 0, 'blue'], ['n', 'lab network\n---\n192.168.56.0/24', 0.5, 1.3, 'gold'], ['k', 'Kali\n---\nfor looking', 0, 2.7], ['t', 'Practice target\n---\nfull of holes', 1, 2.7], ['o', 'Your own app', 0, 4], ['g', 'Log computer', 1, 4]], [['l', 'n'], ['n', 'k'], ['n', 't'], ['n', 'o'], ['n', 'g']]),
      ),
      note(
        'Who lives there',
        table(['Machine', 'What for'], ['**Kali Linux**', 'a Debian with hundreds of tools for testers'], ['**Practice targets**', 'made insecure on purpose, for learning: OWASP Juice Shop, DVWA'], ['**Your own app**', 'the one from your last subject. You will be surprised'], ['**A log computer**', 'collects what the others write. So you also see the other side']),
        'About Kali: installing it does not make you a tester, as buying a knife does not make you a cook. And it is not a system for everyday life. It has a new version every three months, and it is meant for exactly this lab.',
      ),
      note(
        'Is it the real one?',
        'You are about to download a system full of security tools from somewhere. A good moment for the question whether somebody has added something to it. Next to every serious download there is a **fingerprint**. You calculate your own, and compare.',
        shell(`sha256sum kali.iso
cat SHA256SUMS
sha256sum -c SHA256SUMS`, { files: { '~/kali.iso': 'kali installer, the real one\n' }, start: 'sha256sum kali.iso > SHA256SUMS' }),
        '**OK** means: not a single bit is different. FAILED means: delete it. Do not try whether it works anyway.',
      ),
      cli('Two copies of the same image, from two websites. One of them has been changed. Find out which, and delete it.', linux({
        files: { '~/lab/mirror-1/target.iso': 'practice target 4\nport 80\nport 3306\n', '~/lab/mirror-2/target.iso': 'practice target 4\nport 80\nport 3306\nand a small surprise\n', '~/lab/fingerprint.txt': 'The maker says, SHA-256 of target.iso:\n' },
        start: 'sha256sum lab/mirror-1/target.iso | cut -d" " -f1 >> lab/fingerprint.txt',
        goals: [['The changed copy is gone', 'ls lab/mirror-2/target.iso 2>&1', 'No such file'], ['The right one is still there', 'ls lab/mirror-1', 'target\\.iso']],
        way: `cat lab/fingerprint.txt
sha256sum lab/*/target.iso
rm lab/mirror-2/target.iso`,
      }), 'The name is the same, the size nearly, and both start. Only the fingerprint gives it away.'),
      note(
        'Three ways to connect a virtual machine',
        table(['Setting', 'Whom it can reach', 'For'], ['**NAT**', 'the internet, through your laptop', 'updates'], ['**Bridged**', 'everybody in the house, like a real computer', 'servers for the family'], ['**Host-only**', 'only your laptop and the other machines there', '**the lab**']),
        careful('A practice target is **never** bridged. Otherwise a computer full of holes stands in the Wi-Fi of your dormitory, and somebody else practices on it.'),
      ),
      match('Which setting?', { 'Kali has to load updates once': 'NAT, only for these ten minutes', 'The target with 30 holes': 'Host-only', 'A media server for everybody in the house': 'Bridged', 'Your app, tested from your laptop': 'Host-only, too' }, 'Give each machine exactly as much world as it needs right now.'),
      note(
        'Is the glass whole?',
        'Do not believe the setting. Try it out, from inside the target:',
        shell(`ping -c 1 192.168.56.10
ping -c 1 1.1.1.1`, { name: 'target', lab: { '192.168.56.10': [] } }),
        'The neighbor in the lab answers. The internet does not. That is exactly how it has to be. Also switch off shared folders and the shared clipboard: both are tunnels through your glass.',
      ),
      pick('From the practice target, `ping 1.1.1.1` gets an answer. What do you do?', ['Switch it off, and correct the network setting', 'Be happy: the internet works', 'Go on, it is only a ping', 'Install a virus scanner on it'], 'If it can reach the world, the world can perhaps reach it, too.'),
      fillraw('You start the practice shop in Docker. It should only be reachable from your own laptop.', 'yaml', `services:
  shop:
    image: bkimminich/juice-shop
    ports:
      - "[[127.0.0.1:3000:3000|3000:3000|0.0.0.0:3000:3000]]"`, 'Without the address in front, Docker opens the port for everybody in the same Wi-Fi, also past many firewalls. That surprises even experienced people.', { file: 'compose.yaml', style: true }),
      note(
        'The time machine',
        'Before every experiment, take a **snapshot**: a photo of the whole machine. Afterwards, one click, and it is again as it was before. So you can try the same thing ten times under the same conditions.',
        'A snapshot is not a backup, by the way. It lies on the same disk as the machine. If the disk dies, both are gone.',
      ),
      order('An evening in the lab.', ['Check that the lab network has no way out', 'Take a snapshot', 'Start the notes: date, target, what you want to find out', 'Test', 'Write down what you have seen', 'Go back to the snapshot'], 'The notes are not at the end. After two hours you no longer know what you typed at the beginning.'),
      note(
        'Write along',
        'A finding that you cannot repeat is a rumor. So your notes say for each step: **when**, **what you typed**, **what came back**.',
        raw('txt', `lab/
  2027-01-11-shop/
    letter.pdf      permission
    notes.md
    scan/
    pictures/
    SHA256SUMS`),
        raw('txt', `## 22:14  Is the order page open?
GET /orders/7 without signing in
-> 200, shows Ana's address
Picture: pictures/01.png
Repeated 22:16: the same`),
      ),
      pick('Which note is still worth something in three weeks?', ['“22:14, GET /orders/7 without a session: 200, address visible. Picture 01”', '“Order page is broken!!!”', '“Found something, look at it tomorrow”', '“Nmap: many ports”'], 'Time, input, answer. Everybody can repeat that, also you.'),
    ],
    ['A lab consists of virtual machines in a network without a way out.', 'Compare the fingerprint before you start something from the internet.', 'Practice targets: host-only, never bridged.', 'Test the glass with ping before you begin.', 'Snapshot before, notes during, back afterwards.'],
    [pick('Why does a practice target not belong into the Wi-Fi of the house?', ['Others can get into it, and from there further', 'It would be too slow', 'The Wi-Fi cannot do that', 'It needs a cable'], 'It is full of holes. That was the point of it.'), pick('`sha256sum -c` says FAILED. What do you do?', ['Delete the file and load it from the maker', 'Try it out in the lab', 'Rename it', 'Calculate again until it fits'], 'Something is different, and you do not know what.'), pick('What is a snapshot good for?', ['To go back to the state before the experiment', 'As the only backup', 'To make the machine faster', 'To save photos'], 'One click, and the mess is gone.')],
  ),

  lesson(
    'Worrying on paper',
    'draw a system, and find out what could go wrong before somebody else does',
    [
      note(
        'Four questions',
        'You do not need a tool for this, only a sheet of paper and half an hour with the people who build the thing:',
        steps('What are we building?', 'What can go wrong?', 'What do we do about it?', 'Was that good enough?'),
        'That is called **threat modeling**. It costs nothing, and it finds holes that no scanner in the world can find, because they are not in the code but in the **plan**.',
      ),
      note(
        'First the drawing',
        'Four things are enough: **people** and systems outside, **programs** of yours, **stores** for data, and **arrows** for what travels. And one dashed line: on this side you trust, on the other side you do not.',
        stride,
        key('Look at every arrow that crosses the dashed line. That is where the trouble comes in.'),
      ),
      note(
        'Six letters',
        'So that you do not forget anything, go through six questions at every box and every arrow. They spell **STRIDE**:',
        table(['Letter', 'Question', 'It hurts'], ['**S**poofing', 'Can somebody pretend to be another person?', 'who it is'], ['**T**ampering', 'Can somebody change something?', 'integrity'], ['**R**epudiation', 'Can somebody say: it was not me?', 'the proof'], ['**I**nformation disclosure', 'Can somebody read what is not for him?', 'confidentiality'], ['**D**enial of service', 'Can somebody make it stop?', 'availability'], ['**E**levation of privilege', 'Can somebody get more rights than he should?', 'permission']),
      ),
      match('Which letter?', { 'A student changes the 7 in the address into an 8, and sees the grades of another one': 'Information disclosure', 'A cashier deletes his own mistakes, and nobody can tell who it was': 'Repudiation', 'A customer sets his role to admin in his own profile': 'Elevation of privilege', 'Somebody orders with a stolen session': 'Spoofing', 'A robot fills the enrollment with 50,000 requests': 'Denial of service' }, 'It does not matter much whether you find the perfect letter. It matters that you have asked all six questions.'),
      value('Your drawing has 1 customer, 2 programs, 1 database and 4 arrows. You ask six questions at every element. How many questions are that?', 48, '8 elements times 6. In half an hour that is possible, because most of them are answered with “no” or “already solved”.'),
      note(
        'A tree of bad ideas',
        'Now turn it around. Write the **goal** of a thief at the top. Below it, all the ways that lead there. Where he needs only one of them, he takes the cheapest.',
        graph([['g', 'Change a grade', 1, 0, 'gold'], ['a', 'Password of a\nprofessor', 0, 1.4], ['b', 'Into the\ndatabase', 1, 1.4], ['c', 'Bribe\nsomebody', 2, 1.4], ['d', 'Sticky note on\nthe screen', 0, 2.8, 'red'], ['e', 'Old backup\nserver', 1, 2.8]], [['g', 'a'], ['g', 'b'], ['g', 'c'], ['a', 'd'], ['b', 'e']]),
        'You wanted to buy a better firewall for the database. The tree says: the sticky note costs him nothing. Remove that one first.',
      ),
      value('The thief can get a password with a phishing mail (cost 500). Or he goes over the backup server: for that he needs the VPN (3,000) **and** the password of the backup (1,000). What does the cheapest way cost?', 500, 'Either 500, or 3,000 + 1,000. With “and” the costs add up, with “or” he takes the smaller one.'),
      note(
        'It does not happen in one second',
        'Real attacks last days or weeks, and nearly always have the same stations. Defenders have given them names, so that they can talk about them:',
        table(['Station', 'What it looks like', 'What stops it'], ['Getting in', 'a mail, a stolen password, an old server', 'second factor, updates'], ['Settling in', 'a new account that nobody knows', 'an alarm for new admins'], ['Getting more rights', 'a normal user is suddenly root', 'few rights, updates'], ['Moving on', 'the PC of the office talks to the database', 'walls in the network'], ['Taking or locking', '40 GB leave the house at night', 'an alarm for amounts, backups']),
        'The good news: the thief has to succeed at **every** station. You only have to notice him at **one**. A large public collection of such stations and tricks, made for defenders, is called **MITRE ATT&CK**.',
      ),
      order('A company is blackmailed. What happened before?', ['An employee clicks on a mail', 'Somebody signs in with his password from abroad', 'A new administrator appears', 'The PC of the employee talks to all servers', 'At night, a lot of data leaves the house', 'In the morning, all files are locked'], 'Five chances to notice something. In most reports, the first four were in the log. Nobody had looked.'),
      note(
        'And now?',
        'For each worry there are four answers. You know them from the first security subject: **reduce** it, **avoid** it, **pass it on**, or **accept** it, with a signature. Write each one down like a normal task:',
        raw('txt', `#214 Forgot password tells whether
     an email exists
Worry:   I (disclosure)
Answer:  reduce. Always the same
         sentence, always the same time
Who:     Ben        Until: Jan 20
Proof:   test auth/forgot.test.js`),
        'A worry without a name and a date is a wish.',
      ),
      pick('“Forgot your password?” The page says: “There is no account with this email.” Friendly. What is the problem?', ['Everybody can find out who has an account here', 'The sentence is too short', 'Emails are not secret', 'There is none'], 'Imagine that it is the website of a clinic. Better: “If there is an account, we have sent a mail.”'),
      pick('When is the best moment for a threat model?', ['When the feature is still a drawing', 'After the first break-in', 'One day before the release', 'When there is money left'], 'On paper, moving a wall costs one minute.'),
    ],
    ['Four questions: What do we build? What can go wrong? What do we do? Was it enough?', 'Draw people, programs, stores, arrows, and the line where trust ends.', 'STRIDE: spoofing, tampering, repudiation, information, denial, elevation.', 'In an attack tree he takes the cheapest way. “And” adds up.', 'He has to succeed at every station. You have to notice him at one.'],
    [tree, tree, pick('Where do you look first in the drawing?', ['At arrows that cross the line of trust', 'At the largest box', 'At the names', 'At the database only'], 'That is where data come in that somebody else has made.'), pick('What does the T in STRIDE mean?', ['Tampering: changing something', 'Tracking', 'Time', 'Trust'], 'It hurts the integrity.')],
  ),

  lesson(
    'What the world already knows about you',
    'look at your own organization from outside, and make it smaller',
    [
      note(
        'Nobody needs to break in for that',
        'Before a burglar comes, he walks through the street. Before somebody attacks a company, he reads. Everything of this is public:',
        table(['Source', 'What it gives away'], ['DNS', 'which servers exist, who handles the mail'], ['Lists of certificates', 'names like `test-old.kape.example`'], ['Job offers', '“We are looking for somebody with Oracle 11”'], ['Git', 'code, comments, sometimes passwords'], ['Photos and documents', 'names, programs, places'], ['Social media', 'who is on vacation right now, and who replaces her']),
        'So you do the same walk, around **your own** house, twice a year. And you take away what does not need to lie there.',
        careful('Only around your own house, or with a letter. And collect no private things about people: not about colleagues, not about anybody. RA 10173 protects them, also from curious IT students.'),
      ),
      note(
        'Names',
        'DNS is the phone book. Everybody may look something up in it. You as well, about yourself. (`@` stands for `kape.example`.)',
        raw('txt', `@      A      203.0.113.10
www    CNAME  kape.example.
shop   A      203.0.113.10
old    A      203.0.113.77
@      MX     10 mail.kape.example.
@      TXT    "v=spf1 mx -all"
sale   CNAME  kape-promo.host.example.`),
        'Now you ask at every line: What is that? Do we still need it? Who takes care of it? What is `old`? And does `kape-promo` at the other company still exist?',
      ),
      pick('The advertising campaign is over, and the page at `kape-promo.host.example` was canceled. The DNS entry `sale` still points there. What can happen?', ['Somebody else takes the free name, and speaks under your name', 'Nothing, it points into the void', 'The shop gets slower', 'The certificate becomes invalid'], 'This is called a dangling entry. So always the other way around: first delete the DNS entry, then the service.'),
      note(
        'There are no secret names',
        'For every certificate in the web, an entry is made in **public lists**, so that nobody can secretly get one for your name. That is good. But it also means: if you order a certificate for `new-admin.kape.example`, the whole world can read this name a few minutes later. Robots do, and they are there before your coffee is ready.',
        key('A secret address is no protection. What must not be seen by everybody needs a login or a VPN.'),
      ),
      sort('You find these names of your own company in the list of certificates. Which do you look at first?', { 'Today': ['`old-admin.kape.example`', '`test-db.kape.example`', '`backup2.kape.example`'], 'All in order': ['`www.kape.example`', '`shop.kape.example`', '`mail.kape.example`'] }, 'Old, test, backup: these are the machines that nobody has updated for years, because “nobody uses them any more”.'),
      note(
        'Git does not forget',
        'A key was in the code for ten minutes. Then you deleted it and pushed again. All good? No:',
        shell(`cat config.js
git log --oneline
git log -p -S"sk_live" --oneline -- config.js | grep sk_live`, { start: `${ME}
git init -q shop; cd shop; echo 'const key = "sk_live_8f3a";' > config.js; git add .; git commit -qm "First version"; echo 'const key = process.env.KEY;' > config.js; git add .; git commit -qm "Take the key out"` }),
        'It is still there, in the first commit. `-S` searches the whole history for a text. Robots search through everything that is public on GitHub, and find such a key within minutes.',
      ),
      cli('Is there a password in the history of your own project? Search for the word `password`, and write it into the file leak.txt, so that it can be changed. Only the password itself.', linux({
        start: `${ME}
git init -q app; cd app; printf 'host=db\\npassword=Lumpia!88\\n' > db.conf; git add .; git commit -qm "Settings for the database"; printf 'host=db\\n' > db.conf; echo db.local > .gitignore; git add .; git commit -qm "Settings do not belong here"; echo "# App" > README.md; git add .; git commit -qm "Add a readme"`,
        goals: [['leak.txt contains the password', 'cat app/leak.txt', '^Lumpia!88$']],
        way: `git log --oneline
git log -p | grep password
echo 'Lumpia!88' > leak.txt`,
      }), 'git log -p shows every change, also the ones that were taken back. Now change this password at the database. That is the only cure.'),
      order('A key was public on GitHub.', ['Make the old key invalid', 'Create a new one, and put it into the environment', 'Look into the log: did somebody use it?', 'Take it out of the history', 'Install a check that looks for keys before every push'], 'First invalid, then tidy up. Whoever polishes the history first gives the robots another hour.'),
      note(
        'Pictures and documents talk',
        'A photo from a phone can contain the place where it was taken, exactly to a few meters. A PDF contains who wrote it, and with which program. An Excel file contains the hidden sheet “Salaries”.',
        list('Photos for the website: save them anew, without **metadata**', 'Documents for outside: as a PDF, and then look into its properties', 'Black bars over a text: only if the text below is really gone. Copy it out once to see', 'Photos of the office: what stands on the whiteboard behind you?'),
      ),
      pick('You black out a name in a PDF with a black rectangle. The customer copies the page into a text editor, and the name is there again. Why?', ['The rectangle only lies on top. The text is still in the file', 'He has a better program', 'PDF is encrypted', 'The rectangle was not black enough'], 'It has happened to courts, ministries and very large companies. Really remove it, or make a picture out of the page.'),
      note(
        'Make yourself small',
        'What does not exist cannot be attacked. So the best tool of this class is a boring table:',
        table(['Name', 'What for', 'Who', 'Until'], ['shop', 'orders', 'Ana', 'always'], ['old', '?', '?', '**switch off**'], ['test-db', 'project 2024', 'left', '**delete**'], ['sale', 'Christmas', 'Marketing', 'Jan 31']),
        'If nobody knows what a server is good for, switch it off and wait two weeks. Either somebody calls, or you have just saved money.',
      ),
      value('You have 24 names on the internet. For 5 of them nobody knows what they are for, 3 are from projects that are over, and 1 is there twice. How many are left after tidying up, if all of these go?', 15, '24 − 5 − 3 − 1. A third fewer doors, without buying anything.'),
    ],
    ['Look at your own house from outside, twice a year.', 'DNS, certificates, job offers, Git: all of that is public.', 'A secret address is no protection.', 'A key that was public once is burned. First make it invalid.', 'Whatever nobody needs gets switched off.'],
    [
      pick('Why does deleting a password from the current file not help?', ['It is still in the history', 'Git encrypts it', 'It helps completely', 'The file is protected'], 'And whoever has cloned it has it as well.'),
      pick('How do strangers learn the name `new-admin.kape.example`?', ['From the public lists of certificates', 'They cannot', 'Only from an employee', 'From the browser of the boss'], 'So a name is not a lock.'),
      pick('What comes first when you give up a service at a cloud company?', ['Delete the DNS entry', 'Cancel the service', 'Tell the press', 'Wait a year'], 'Otherwise your name points at something that anybody can rent.'),
      pick('What may you collect about colleagues in such a check?', ['Nothing private. It is about systems, not about people', 'Everything that is public', 'Phone numbers and birthdays', 'Photos of their homes'], 'Public does not mean: free for collecting.'),
    ],
  ),

  lesson(
    'Doors, and who is standing behind them',
    'read a scan of your own lab, and close what nobody needs',
    [
      note(
        'Three answers',
        'A computer has 65,535 doors for TCP, the **ports**. If you knock at one, there are three possibilities:',
        sequence(['You', 'Server'], [[0, 1, 'SYN to 443'], [1, 0, 'SYN, ACK: come in'], [0, 1, 'SYN to 8080'], [1, 0, 'RST: nobody here'], [0, 1, 'SYN to 5432'], [0, 0, 'no answer']]),
        table(['State', 'Means'], ['**open**', 'a program is waiting behind it'], ['**closed**', 'the computer is there, but nobody is behind this door'], ['**filtered**', 'no answer. A firewall throws the question away']),
      ),
      note('Try it on your own server', doors),
      note(
        'Nmap in the lab',
        'The tool that asks many doors at once is called **Nmap**. It has existed since 1997, and every administrator uses it, to check the own network.',
        shell(`nmap 192.168.56.10
nmap -sV 192.168.56.10`, { lab: { '192.168.56.10': [['22/tcp', 'open', 'ssh', 'OpenSSH 10.2'], ['80/tcp', 'open', 'http', 'Apache 2.4.49'], ['3306/tcp', 'open', 'mysql', 'MySQL 5.7.21']] } }),
        '`-sV` also asks which program answers, and in which version. That is what makes the list valuable: you see at once what is old.',
        careful('Only in your lab, or with a letter. A scan is loud: the other side sees every single knock in the log, together with your address. Many providers block customers who scan strangers.'),
      ),
      asks('nmap -sV 192.168.56.20 | grep open | wc -l', '3', ['1000', '4', '1'], 'grep keeps the lines with “open”, wc counts them. The filtered one is not among them.', { lab: { '192.168.56.20': [['22/tcp', 'open', 'ssh', 'OpenSSH 10.2'], ['443/tcp', 'open', 'https', 'nginx 1.30'], ['5432/tcp', 'filtered', 'postgresql'], ['8080/tcp', 'open', 'http', 'Jetty 9.4']] } }, 'On this computer in the lab, 22, 443 and 8080 are open, 5432 is filtered. What does it print?'),
      note(
        'Read it like a doctor',
        table(['You see', 'You ask'], ['22 open', 'Only with keys? Also from outside, or only over the VPN?'], ['80 open', 'Does it send everybody on to 443?'], ['3306 open', 'Why does the database talk to strangers?'], ['MySQL 5.7', 'No more updates since 2023. Who updates it?'], ['Apache 2.4.49', 'Is something known about this version? (Yes. It is famous.)'], ['a port that you do not know', 'Who has started that, and when?']),
        'The scan does not say “dangerous”. It only says what is there. The rest is your job.',
      ),
      match('Which program is usually behind it?', { '22': 'SSH', '53': 'DNS', '443': 'the web, encrypted', '3306': 'MySQL', '5432': 'PostgreSQL', '6379': 'Redis' }, 'These six come up every week. Usually, not always: a port number is a habit, not a law.'),
      sort('Should the whole internet be able to reach it?', { 'Yes': ['443 of the shop', '80, which only sends people on to 443', '25 of the mail server'], 'Never': ['3306, the database', '6379, Redis', '3389, the desktop of the Windows server', '445, shared folders'] }, 'If somebody really has to reach the lower ones from home, then over a VPN.'),
      note(
        'Now from inside',
        'From outside you see doors. From inside you see who stands behind them:',
        shell('sudo ss -tlnp', { services: { nginx: { about: 'Web server', port: 443 }, redis: { about: 'Redis', port: 6379, user: 'redis' }, postgresql: { about: 'Database', port: 5432, user: 'postgres' } } }),
        table(['Address', 'Who may knock'], ['`0.0.0.0:6379`', 'everybody who can reach this computer'], ['`127.0.0.1:5432`', 'only programs on this computer itself']),
        'PostgreSQL does it right. It only listens to its own machine. Redis does that as well, when it is new. Here somebody has told it to listen to the world.',
      ),
      cli('Redis is only used by the shop on the same machine. In /etc/redis.conf stands where it listens. Make it 127.0.0.1, restart it, and check.', linux({
        name: 'server',
        services: { redis: { about: 'Redis', port: 6379, user: 'redis', conf: '/etc/redis.conf', bind: '^bind (\\S+)' }, nginx: { about: 'Web server', port: 443 } },
        files: { '/etc/redis.conf': '# where to listen\nbind 0.0.0.0\nport 6379\n' },
        goals: [['The settings say 127.0.0.1', 'grep ^bind /etc/redis.conf', '^bind 127\\.0\\.0\\.1$'], ['Redis really listens only there', 'ss -tln', '127\\.0\\.0\\.1:6379'], ['The shop is still open', 'ss -tln', '0\\.0\\.0\\.0:443']],
        way: `ss -tln
cat /etc/redis.conf
sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/redis.conf
sudo systemctl restart redis
ss -tln`,
      }), 'The settings are only read at the start. If you forget the restart, the file is right, and the door is still open. So always check with ss.'),
      note(
        'And a wall in front of it',
        'Closing the program is the first lock. The firewall is the second one. The rule is always the same: **everything closed, and then open single doors**.',
        raw('sh', `sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 443/tcp
sudo ufw enable`),
        careful('First allow 22, then enable. Every administrator has locked himself out once in his life. The way back leads through the server room, at night, in the rain.'),
        'And think of **IPv6**. More than once somebody has carefully closed everything for IPv4, and for IPv6 all doors stood open.',
      ),
      cli('On this server, an old test page runs that nobody needs, and the firewall is off. Switch the service off for good, and let only 22 and 443 through.', linux({
        name: 'server',
        services: { nginx: { about: 'Web server', port: 443 }, 'test-page': { about: 'Test page from 2023', port: 8080 } },
        goals: [['The test page is stopped', 'systemctl is-active test-page', '^inactive$'], ['It does not come back at the next start', 'systemctl is-enabled test-page', '^disabled$'], ['The firewall is on', 'sudo ufw status', '^Status: active'], ['22 may come in', 'sudo ufw status', '^22(/tcp)? +ALLOW'], ['443 may come in', 'sudo ufw status', '^443(/tcp)? +ALLOW']],
        way: `ss -tln
sudo systemctl disable --now test-page
sudo ufw allow 22/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status`,
      }), 'Stopped, and it does not come back. A service that does not exist needs no updates and has no holes.'),
      note(
        'Keep a photo of it',
        'One scan is a snapshot. It gets interesting when you compare it with the one from last week:',
        shell(`cat monday.txt
diff monday.txt friday.txt`, { files: { '~/monday.txt': '22 ssh\n443 https\n', '~/friday.txt': '22 ssh\n443 https\n4444 unknown\n' } }),
        'Since Friday there has been a new door, and nobody has told you. Perhaps a colleague is testing something. Perhaps not. **This** line is worth more than all the others together.',
      ),
      value('A firewall gives no answer, and the scan waits 2 seconds at each port. How many minutes do 1,500 ports take, if it only asks one after the other?', 50, '1,500 × 2 = 3,000 seconds, and that is 50 minutes. That is why Nmap asks many at once, and why “filtered” is annoying for those who look around.'),
    ],
    ['open: somebody answers. closed: nobody is home. filtered: a firewall is silent.', 'Nmap shows doors, -sV also programs and versions. Only in your lab or with a letter.', 'From inside: `ss -tlnp`. 0.0.0.0 is the world, 127.0.0.1 only the machine itself.', 'First close the program, then the firewall: all closed, single doors open.', 'Compare with last week. The new line is the interesting one.'],
    [doorState, doorState, whichPort, whichPort],
  ),
];
