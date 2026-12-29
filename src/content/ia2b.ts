/** Advanced Information Assurance and Security, second part: known holes, your own app, passwords, Wi-Fi, and rights. */
import { sequence } from './draw.ts';
import { bucket, cvss, matrix, router } from './toys/sec2.ts';
import { bar, btn, field, phones, tx } from './phone.ts';
import { asks, careful, cli, fillraw, int, key, lab, lesson, linux, list, match, note, one, order, pick, prints, raw, shell, sort, steps, table, value, type Maker } from './types.ts';

/** The formula of CVSS 3.1. [name, value] in the order AV AC PR UI S C I A. */
const W = { AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 }, AC: { L: 0.77, H: 0.44 }, PR: { N: 0.85, L: 0.62, H: 0.27 }, UI: { N: 0.85, R: 0.62 }, X: { N: 0, L: 0.22, H: 0.56 } } as const;
export function base(v: string): number {
  const m = Object.fromEntries(v.split('/').map((p) => p.split(':'))) as Record<'AV' | 'AC' | 'PR' | 'UI' | 'S' | 'C' | 'I' | 'A', string>;
  const get = (t: Record<string, number>, k: string) => t[k]!;
  const wide = m.S === 'C';
  const pr = wide ? get({ N: 0.85, L: 0.68, H: 0.5 }, m.PR) : get(W.PR, m.PR);
  const iss = 1 - (1 - get(W.X, m.C)) * (1 - get(W.X, m.I)) * (1 - get(W.X, m.A));
  const impact = wide ? 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 : 6.42 * iss;
  const way = 8.22 * get(W.AV, m.AV) * get(W.AC, m.AC) * pr * get(W.UI, m.UI);
  if (impact <= 0) return 0;
  const n = Math.round(Math.min(wide ? 1.08 * (impact + way) : impact + way, 10) * 1e5);
  return n % 1e4 === 0 ? n / 1e5 : (Math.floor(n / 1e4) + 1) / 10;
}
const severity = (s: number) => (s === 0 ? 'none' : s < 4 ? 'low' : s < 7 ? 'medium' : s < 9 ? 'high' : 'critical');
const graded: Maker = (r) => {
  const s = one(r, [2.6, 3.1, 4.3, 5.3, 6.5, 7.2, 7.5, 8.8, 9.1, 9.8]);
  const right = severity(s);
  return pick(`A hole has the score ${s.toFixed(1)}. What is it called?`, [right, ...['low', 'medium', 'high', 'critical'].filter((x) => x !== right)], 'Below 4 low, below 7 medium, below 9 high, from 9 on critical.');
};
const first: Maker = (r) => {
  const quiet = one(r, ['9.8, on a machine without a network cable', '9.1, in a program that you have not installed', '8.8, only from a network that nobody can reach']);
  const loud = one(r, ['7.5, on the web server, and it is being used in attacks right now', '6.5, on the sign-in page, and it is being used in attacks right now']);
  const small = one(r, ['3.1, an error message that says too much', '2.6, only with the help of an administrator']);
  return pick('Three holes. Which one do you close first?', [loud, quiet, small], 'What is used in attacks **and** can be reached comes first. A number alone does not decide that.');
};
const stuffed: Maker = (r) => {
  const n = int(r, 2, 9) * 500000;
  const p = one(r, [0.1, 0.2, 0.5]);
  return value(`Robots try ${n.toLocaleString('en-US')} pairs of name and password from other break-ins on your site. ${p}% of them fit. How many accounts are open?`, (n * p) / 100, `${n.toLocaleString('en-US')} × ${p / 100}. Without guessing a single password.`);
};
const wifi: Maker = (r) => {
  const [q, right, why] = one(r, [
    ['An old scanner in the warehouse only knows WEP', 'Replace it, or give it a network of its own', 'WEP has been broken since 2001. Not “weak”: broken.'],
    ['Visitors want to go online', 'A guest network, without a way to the others', 'They need the internet, not your cash register.'],
    ['An employee has left. He knows the Wi-Fi password', 'Change it, or give everybody a key of their own', 'One password for everybody means: whoever leaves takes it along.'],
    ['The router offers WPA2 and WPA3', 'Both together, with AES, until the old phones are gone', 'New devices take WPA3, old ones can still get in.'],
  ] as const);
  const all = ['Replace it, or give it a network of its own', 'A guest network, without a way to the others', 'Change it, or give everybody a key of their own', 'Both together, with AES, until the old phones are gone', 'Hide the name of the network'];
  return pick(`${q}. What do you do?`, [right, ...all.filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3)], why);
};

export const IA2B = [
  lesson(
    'Known holes, and which one comes first',
    'read a CVE, calculate how bad it is, and decide what to repair today',
    [
      note(
        'Every hole gets a number',
        'Imagine that everybody gave their own names to typhoons. So for holes in software there is one worldwide list: **CVE**. A number consists of the year and a running number:',
        raw('txt', `CVE-2021-41773
Apache HTTP Server 2.4.49
A changed path can lead to files
outside of the web folder.
Fixed in: 2.4.51`),
        table(['Short', 'What it is'], ['**CVE**', 'the number of **one** hole in **one** product'], ['**CWE**', 'the kind of mistake, for example “path leads outside”'], ['**CVSS**', 'how bad: 0 to 10'], ['**KEV**', 'a list of holes that are **being used in attacks**']),
        'You remember the scan from the last class? Apache 2.4.49. Now you know why it is famous.',
      ),
      note(
        'How bad is it?',
        cvss,
        table(['Score', 'Name'], ['0.1 to 3.9', 'low'], ['4.0 to 6.9', 'medium'], ['7.0 to 8.9', 'high'], ['9.0 to 10', 'critical']),
        'Try this one: from the internet, always works, no rights, no click, reaches other systems, and everything is lost. You get a **10.0**. That was **Log4Shell**, in December 2021. Many administrators spent Christmas with it.',
      ),
      value('Set the calculator: from the internet, always works, no rights, no click, does not reach other systems, all secrets, nothing changed, nothing stops. Which score comes out?', '7.5', 'That is the score of Heartbleed, and of the Apache hole above. “Only” reading. But reading can mean: all passwords.'),
      value('The same hole, but now somebody has to be signed in as a normal user. Everything else stays. Which score?', String(base('AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N')), 'One small condition more, and one point less. Now it is medium.'),
      note(
        'The number does not know your house',
        'A 9.8 on a computer in the basement without a network is less urgent than a 6.5 on your sign-in page. So ask three things, in this order:',
        steps('Is it **being used** right now? Look into the KEV list', 'Can it be **reached** at my place, from outside?', 'How high is the score?'),
        'There is also **EPSS**: a daily estimate of how likely it is that a hole will be used in the next 30 days. 0.94 means: do not go home yet.',
        careful('For a long time, one office in the United States looked at every CVE and gave it a score. Since April 2026 it only does that for the important ones. There are simply too many, tens of thousands per year. So “no score” does not mean “harmless”. Read what the maker writes.'),
      ),
      order('Four holes, one evening. In which order do you close them?', ['7.5 on the web shop, and it stands in the KEV list', '9.8 on the web shop, not used in attacks so far', '9.8 on a server inside, only for administrators', '3.1 in the program for the menu of the canteen'], 'First what is really being used, then what can be reached, then the number.'),
      note(
        'What do I have at all?',
        'You cannot repair what you do not know. A web app with 20 packages in truth has 900, because each one brings its friends. The tools of the languages know them all:',
        raw('txt', `$ npm audit
lodash  <4.17.21
Severity: high
Command Injection in lodash
fix available via npm audit fix

3 vulnerabilities (1 low, 2 high)`),
        'The complete list of ingredients of a program is called **SBOM**. Like on a pack of instant noodles. When the next Log4Shell comes, you search in your lists for one minute, and not in 200 servers for three weeks.',
      ),
      fillraw('This check runs with every push. It should stop everything that has a high or critical hole.', 'yaml', `on: push
jobs:
  holes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: npm ci
      - run: npm [[audit|test|start]] --audit-level=[[high|low|none]]`, 'With low, the light would be red every day, and after a week nobody would look any more.', { file: '.github/workflows/holes.yml', style: true }),
      note(
        'The race',
        'On the day when a maker publishes a repair, everybody can compare the old and the new version, and **sees where the hole was**. So from this moment on, there is a race. For important holes, the first attacks come within days, sometimes hours.',
        table(['How bad', 'Closed within'], ['used in attacks, and reachable', '**48 hours**'], ['critical or high, reachable', '7 days'], ['the rest', '30 days, with the normal updates']),
        'These times belong on paper, with a signature of the boss. Then you do not have to discuss on Friday evening whether the shop may be offline for ten minutes.',
      ),
      value('You have 150 computers. 92% have the update. How many are still open?', 12, '150 × 0.08. The report says “92% done”, and that sounds good. The thief needs one of the twelve.'),
      note(
        'If you cannot update today',
        'The maker has nothing yet, or the update breaks the cash register. Then close the **way** to the hole:',
        list('Switch off the function that has the hole', 'Let only your own network through to it', 'A rule in the firewall for web apps that knows this trick', 'Look more closely at the logs of this machine'),
        'That is a plaster, not a cure. Write down the date on which the real update comes.',
      ),
      order('An update for the server of the shop, without heart attacks.', ['Read what changes', 'Make a backup, and know how to get back', 'Try it on the test server', 'Say when it happens', 'Install it on the real one', 'Check whether orders still arrive', 'Watch the logs for an hour'], 'The way back comes before the way forward.'),
      pick('“We never update. It is running, and updates break things.” What is the best answer?', ['Small updates every week break little. A jump over five years breaks everything', 'Right, never change a running system', 'Updates never break anything', 'Then we need no backup either'], 'Whoever updates often does it calmly, on a Tuesday at 10. Whoever never does it does it once, at night, after the break-in.'),
    ],
    ['CVE is the number of a hole, CWE its kind, CVSS its weight.', 'Low, medium, high, critical: from 4, 7 and 9.', 'First: is it used in attacks? Then: can it be reached? Then the score.', 'You need a list of what you have, with all the packages in it.', 'After an update is published, the race begins.'],
    [graded, first, first, value('A hole: from the same network only, always works, no rights, no click, does not reach others, everything lost (C, I, A high). The calculator says?', String(base('AV:A/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H')), 'From the internet it would be 9.8. The way there makes the difference.')],
  ),

  lesson(
    'Your own app under the magnifying glass',
    'write tests for the question “who may do what?”, and repair the five most frequent gaps',
    [
      note(
        'What no scanner can know',
        'A scanner finds old versions and missing headers. Good. But it does not know that order 7 belongs to **Ana**. For the scanner, a page that opens is a page that works.',
        'This kind of hole, **broken access control**, has been at the top of the OWASP list since 2021. You already know the cure from the first security subject. Now you prove that it is there everywhere.',
        matrix,
      ),
      note(
        'Write it down as a test',
        raw('js', `const orders = [{ id: 7, owner: 'ana' }];

function getOrder(user, id) {
  if (!user) return 401;
  const o = orders.find((x) => x.id === id);
  if (!o) return 404;
  if (o.owner !== user.name && user.role !== 'admin') return 404;
  return 200;
}

const people = {
  nobody: undefined,
  ben: { name: 'ben', role: 'customer' },
  ana: { name: 'ana', role: 'customer' },
  boss: { name: 'boss', role: 'admin' },
};
const want = { nobody: 401, ben: 404, ana: 200, boss: 200 };

for (const [who, user] of Object.entries(people)) {
  const got = getOrder(user, 7);
  console.log(got === want[who] ? 'ok ' : 'BAD', who, got);
}`, { out: 'ok  nobody 401\nok  ben 404\nok  ana 200\nok  boss 200' }),
        'The interesting line is **ben**. Everybody tests whether Ana sees her order. Hardly anybody tests whether Ben does **not** see it.',
        key('For every address in your app: one test with the right person, and one with the wrong one.'),
      ),
      fillraw('The invoice of somebody else must not open. An admin may see all of them.', 'js', `const bills = [{ id: 3, owner: 'ana', sum: 850 }];

function bill(user, id) {
  if ([[!user|user|!id]]) return 401;
  const b = bills.find((x) => x.id === id);
  if (!b || (b.owner !== user.name [[&&|\u2016\u2016]] user.role !== 'admin')) return 404;
  return b.sum;
}

console.log(bill(undefined, 3));
console.log(bill({ name: 'ben', role: 'customer' }, 3));
console.log(bill({ name: 'ana', role: 'customer' }, 3));
console.log(bill({ name: 'boss', role: 'admin' }, 3));`, 'With || the boss would be thrown out, because he is not the owner, and Ana as well, because she is not an admin.', { out: '401\n404\n850\n850' }),
      pick('Ben asks for Ana’s order. Why do we answer 404 (not found) and not 403 (forbidden)?', ['403 tells him that order 7 exists', '404 is faster', 'Browsers do not know 403', 'It makes no difference'], 'With 403 he could count how many orders you have, simply by trying all the numbers.'),
      note(
        'Look over your own shoulder',
        'With **ZAP** or **Burp** you put a program between your own browser and your own app. You see every request, can stop it, and can change it before it goes on.',
        sequence(['Browser', 'ZAP', 'Your app'], [[0, 1, 'price=60'], [1, 1, 'you change it'], [1, 2, 'price=1'], [2, 1, '200 OK?'], [1, 0, '200 OK?']]),
        'You only need to do that for ten minutes with your own shop, and you will never again believe a hidden field. **Everything** that comes from the browser can be different from what your page has sent.',
      ),
      pick('This is what your own shop sends when somebody pays. Which two things must the server never believe?', ['`price` and `role`', '`item` and `count`', '`Host` and `item`', '`session` and `count`'], 'What it costs stands in your database. And who he is, you look up with the session, on the server.', raw('txt', `POST /checkout HTTP/1.1
Host: shop.kape.example
Cookie: session=8f3a1c; role=customer

item=adobo&count=2&price=60`)),
      sort('Who decides?', { 'The browser may say it': ['Which product', 'How many (then you check: 1 to 99)', 'The delivery address'], 'Only the server knows it': ['What it costs', 'Whether somebody is an admin', 'Whether the coupon is still valid'] }, 'Rule: the browser may have wishes. Facts come from your own database.'),
      note(
        'Too friendly',
        'A user changes his profile. The server takes everything that he sends. Convenient, isn’t it?',
        raw('js', `function updateProfile(user, body) {
  return { ...user, ...body };
}

const ben = { name: 'Ben', role: 'customer' };
console.log(updateProfile(ben, { name: 'Benny', role: 'admin' }));`, { out: "{ name: 'Benny', role: 'admin' }" }),
        'Your form has no field “role”. He has simply added one. This is called **mass assignment**. The cure is a list of what may be changed:',
      ),
      fillraw('Only name and phone may be changed.', 'js', `const MAY = ['name', 'phone'];

function updateProfile(user, body) {
  const change = Object.fromEntries(
    Object.entries(body).filter(([k]) => [[MAY.includes(k)|k in user|k !== 'id']]),
  );
  return { ...user, ...change };
}

const ben = { name: 'Ben', role: 'customer' };
console.log(updateProfile(ben, { name: 'Benny', role: 'admin' }));`, 'A list of what is allowed, never a list of what is forbidden. Tomorrow somebody adds the field `credit`, and nobody thinks of the forbidden list.', { out: "{ name: 'Benny', role: 'customer' }" }),
      note(
        'The server as a messenger',
        '“Paste a link, and we show a preview.” So your server goes to an address that **a stranger** has chosen. But it stands inside of your network, and reaches machines that he cannot reach: the database, the printer, the settings page of the cloud.',
        raw('js', `const OK = new Set(['cdn.example', 'images.example']);

function mayFetch(text) {
  if (!URL.canParse(text)) return false;
  const u = new URL(text);
  return u.protocol === 'https:' && OK.has(u.hostname);
}

console.log(mayFetch('https://cdn.example/a.png'));
console.log(mayFetch('http://cdn.example/a.png'));
console.log(mayFetch('https://10.0.5.3/'));
console.log(mayFetch('https://cdn.example.thief.example/'));`, { out: 'true\nfalse\nfalse\nfalse' }),
        'The name of this hole is **SSRF**. The cure: a list of allowed hosts, only https, and do not follow redirects.',
      ),
      pick('A colleague writes `if (link.includes(\'cdn.example\'))`. What is wrong?', ['`https://cdn.example.thief.example/` contains it as well', 'includes does not exist', 'It is too slow', 'Nothing'], 'An address is not a text in which you search. Take it apart with URL, and compare the host exactly.'),
      note(
        'Files from strangers',
        table(['Check', 'Because'], ['The size, **before** you read it', 'otherwise the disk is full'], ['The content, not the name', '`cv.pdf` can be anything'], ['Give it a new, random name', '`../../index.html` is also a name'], ['Store it outside of the web folder', 'so that it can never be run'], ['Pictures: save them anew', 'throws away everything hidden, also the GPS'], ['Hand it out as a download', 'then the browser does not run it in your name']),
      ),
      match('What goes wrong if it is missing?', { 'No limit for the size': 'The disk is full on Saturday night', 'The old name is kept': 'A file lands in a folder where it does not belong', 'It lies in the web folder': 'The server could run what somebody has uploaded', 'Only the ending .jpg is checked': 'It says picture, and is something else' }, 'An upload field is an open window. Useful, but you decide what comes in.'),
      note(
        'Twice in the same millisecond',
        'The coupon is valid once. Your code asks: is it still free? Yes. Then it marks it as used. If two requests come at the same moment, **both** get a yes.',
        raw('sql', `UPDATE coupons
SET used = TRUE
WHERE code = 'PASKO' AND used = FALSE;`),
        'Ask and mark in **one** step, and let the database do it. If 1 row was changed, you were the first. If 0, somebody was faster. You know that from Operating Systems and from databases: here it costs real money.',
      ),
      prints('js', `let rows = 0;
let used = false;
const redeem = () => (used ? 0 : ((used = true), 1));
rows += redeem();
rows += redeem();
console.log(rows);`, '1', ['2', '0', 'true'], 'The second one finds it already used, and changes nothing. In the database, this one step cannot be interrupted.'),
      note(
        'What machines can do for you',
        table(['Tool', 'Looks at', 'Finds'], ['**SAST**: Semgrep, CodeQL', 'your code', 'glued SQL, forgotten checks'], ['**SCA**: npm audit', 'your packages', 'known holes'], ['**DAST**: ZAP', 'the running app', 'missing headers, open errors'], ['**You**', 'the meaning', 'that Ben may not see Ana’s order']),
        'Let the first three run with every push. Then you have time for the fourth.',
      ),
    ],
    ['For every address: one test with the right person, one with the wrong one.', 'The browser has wishes. Prices, roles and rights come from the server.', 'List what may be changed, not what is forbidden.', 'Addresses from strangers: compare the host with a list.', 'Check uploads by content, give them new names, keep them outside.', 'Ask and mark in one step.'],
    [
      pick('Your app has `GET /files/12`. Which test is most often missing?', ['That somebody else may **not** open file 12', 'That the owner can open it', 'That file 12 exists', 'That it is fast'], 'The happy case gets tested by itself, every day.'),
      pick('Where does the price of an order come from?', ['From your own database', 'From the form', 'From the cookie', 'From the address'], 'Everything else can be changed by the customer.'),
      pick('What is mass assignment?', ['The server takes over all fields that somebody sends', 'Homework for the whole class', 'Many requests at once', 'A tool'], 'The cure is a list of allowed fields.'),
      pick('Which tool finds that a package has a known hole?', ['npm audit', 'ZAP', 'A test for Ben', 'The compiler'], 'SCA: it looks at the ingredients.'),
    ],
  ),

  lesson(
    'Passwords, seen by the defender',
    'slow robots down without annoying people, and find out which passwords are already burned',
    [
      note(
        'Nobody guesses any more',
        'People think that a thief sits in front of your login and tries “password1”, “password2”. He does not. He has a **list** from another break-in: a million pairs of email and password. He tries each pair **once** on your site.',
        'Most of them do not fit. But people use the same password everywhere. That is called **credential stuffing**, and your site did nothing wrong. It still is your problem.',
        table(['What he has', 'What he does'], ['a list of names and passwords', 'each pair once, on your site'], ['one account', 'the 10,000 most frequent passwords'], ['one password (`Summer2026!`)', 'on all your accounts, one after the other']),
      ),
      value('1,000,000 pairs are tried on your site, and 0.3% of them fit. How many accounts are open?', 3000, 'Without a single guess. The only things that help: a second factor, a brake, and checking for burned passwords.'),
      note(
        'The brake',
        'Every sign-in costs one coin. In the bucket there are ten, and every minute one drops in. People hardly notice it. Robots do.',
        bucket,
      ),
      note(
        'The bucket in code',
        raw('js', `class Bucket {
  constructor(size, perMinute) {
    this.size = size;
    this.rate = perMinute / 60;
    this.left = size;
    this.at = 0;
  }

  take(now) {
    const fresh = (now - this.at) * this.rate;
    this.left = Math.min(this.size, this.left + fresh);
    this.at = now;
    if (this.left < 1) return false;
    this.left -= 1;
    return true;
  }
}

const b = new Bucket(3, 1);
for (const s of [0, 1, 2, 3, 30, 65, 66]) {
  console.log(s, b.take(s));
}`, { out: '0 true\n1 true\n2 true\n3 false\n30 false\n65 true\n66 false' }),
        'No timer, no list of old tries. It only calculates how much has dropped in since the last time. You need one bucket per account **and** one per address.',
      ),
      fillraw('Never more coins in it than fit in. And no coin, no entry.', 'js', `function take(b, now) {
  const fresh = (now - b.at) * b.rate;
  b.left = Math.[[min|max|round]](b.size, b.left + fresh);
  b.at = now;
  if (b.left [[<|>]] 1) return false;
  b.left -= 1;
  return true;
}

const b = { size: 5, rate: 1, left: 0, at: 0 };
console.log(take(b, 0));
console.log(take(b, 100), b.left);`, 'After 100 seconds there would be 100 coins. But only 5 fit in, and one was just taken.', { out: 'false\ntrue 4' }),
      pick('“After 3 wrong passwords, the account is locked until somebody calls us.” What is the problem?', ['Anybody can lock out anybody, also the whole class before the exam', 'Three is too many', 'The phone costs money', 'There is none'], 'So do not lock, slow down. And from the tenth try on, ask for a second factor.'),
      note(
        'Is this password already lying in the street?',
        'There is a public collection of passwords from known break-ins. You should ask it when somebody chooses a new password. But you certainly do not want to **send** the password to a stranger. The trick:',
        raw('js', `import { createHash } from 'node:crypto';

const hash = createHash('sha1').update('password').digest('hex').toUpperCase();
const [head, tail] = [hash.slice(0, 5), hash.slice(5)];
console.log('I ask for', head);

// An answer of this kind, shortened. The numbers are an example.
const answer = \`003D68EB55068C33ACE09247EE4C639306B:3
1E4C9B93F3F0682250B6CF8331B7EE68FD8:52000000
1E2AAA439972480CEC7F16C795BBB429372:1\`;

const hit = answer.split('\\n').find((l) => l.startsWith(tail));
console.log(hit ? 'burned, seen ' + hit.split(':')[1] + ' times' : 'not on the list');`, { out: 'I ask for 5BAA6\nburned, seen 52000000 times' }),
        'You only send the first **5 of 40** letters of the fingerprint. The service gives back all that begin like that, many hundreds. You compare at home. It never learns which one you were looking for.',
      ),
      pick('Why is it fine to use SHA-1 here, although it is outdated?', ['It is only used for searching in a list, not for storing', 'It is not fine', 'SHA-1 is still safe for passwords', 'Because it is shorter'], 'For **storing**, you still take Argon2id. Here, nothing is stored at all.'),
      note(
        'Rules that people survive',
        table(['Old rule', 'What people did', 'Today'], ['new one every 90 days', '`Summer2026!`, `Autumn2026!`', 'only change it if it is burned'], ['a capital letter, a digit, a sign', '`Password1!`', 'length counts: 15, or 8 with a second factor'], ['pasting is forbidden', 'short passwords', 'allow it, for password managers'], ['question: name of your pet?', 'it stands on Facebook', 'gone']),
        'The right column is in the current rules of the American NIST, SP 800-63B, from 2025. If your boss does not believe you, show him that.',
      ),
      sort('Good for the login of your app?', { 'Yes': ['Check new passwords against the list of burned ones', 'Slow down, per account and per address', 'Send a mail after a sign-in from a new device', 'Offer passkeys'], 'No': ['Force everybody to change it every month', 'At most 12 characters', 'Say “This user does not exist”'] }, 'At most 12 characters? That sounds as if somebody stores them somewhere where there is no space. With a hash, the length does not matter.'),
      note(
        'Old hashes move house',
        'Your table still has hashes of the old, fast kind. You cannot calculate them back, that is the point. But at **one** moment you do have the password: when somebody signs in.',
        raw('js', `// Stand-ins, so that this runs. In truth: argon2.hash and argon2.verify
const old = (p) => 'old:' + p.length;
const slow = (p) => 'argon2:' + p.length;

function signIn(user, password) {
  const make = user.hash.startsWith('old:') ? old : slow;
  if (user.hash !== make(password)) return false;
  if (make === old) user.hash = slow(password);
  return true;
}

const ana = { hash: 'old:8' };
console.log(signIn(ana, 'kalamansi'), ana.hash);
console.log(signIn(ana, 'kalabasa'), ana.hash);`, { out: 'false old:8\ntrue argon2:8' }),
        'After three months, most of them have moved. For the rest, ask for a new password at the next visit, and delete the old hashes.',
      ),
      note(
        'And who has no face?',
        'Not only people have passwords. The shop signs in to the database, the backup to the storage, the robot to GitHub. These accounts have no phone for a second factor, nobody ever changes them, and often they may do everything.',
        list('One account for each program, never the one of a colleague', 'As few rights as possible: the backup only needs to read', 'The secret lies in a safe for secrets, not in the code and not in the chat', 'Best of all: keys that expire by themselves after an hour'),
      ),
      match('What do you do?', { 'Five programs share the account `admin`': 'One account for each', 'The key of the backup is from 2019': 'Change it, and write down when the next time is', 'The password of the database stands in the chat of the team': 'It is burned: change it, and take a safe for secrets', 'The robot may delete everything, but only needs to read': 'Take away rights' }, 'In many break-ins, it was not the boss’s account that opened the door but one of these.'),
    ],
    ['Stuffing: stolen pairs, each tried once.', 'Slow down per account and per address. Do not lock out.', 'Ask whether a password is burned with 5 letters of its fingerprint.', 'Length instead of rules. No change without a reason.', 'Old hashes are renewed when somebody signs in.', 'Programs need accounts of their own, with few rights.'],
    [stuffed, stuffed, pick('What helps best against stolen pairs of name and password?', ['A second factor, or passkeys', 'More special characters', 'A change every month', 'A longer user name'], 'The password is right. So something else has to be missing.'), pick('How many letters of the fingerprint do you send to the service?', ['5', '40', 'All of them', 'None, you send the password'], 'Hundreds of other passwords begin with the same five.')],
  ),

  lesson(
    'Wi-Fi: a cable that everybody can touch',
    'set up a wireless network so that neither guests nor neighbors see your cash register',
    [
      note(
        'The air belongs to everybody',
        'A cable ends at your wall. Wi-Fi ends at the neighbor, in the parking lot, and in the bus that is just passing by. Everybody who stands there **receives** everything. That cannot be prevented. So it has to be unreadable.',
        table(['Name', 'From', 'Today'], ['open', '1997', 'everybody reads along'], ['WEP', '1997', 'broken since 2001'], ['WPA with TKIP', '2003', 'a stopgap, outdated'], ['**WPA2** with AES', '2004', 'fine, with a long password'], ['**WPA3**', '2018', 'the one to take']),
      ),
      note(
        'What WPA3 does better',
        'With WPA2, somebody only has to record **one** sign-in of a phone. Then he goes home and tries out passwords there, as fast as his graphics card allows. Nobody notices.',
        'With WPA3 he learns nothing from the recording. For every guess he has to come back and ask the router, one at a time. And if he does find out the password one day, he cannot read the old recordings with it.',
        key('With WPA2, everything depends on the password. Four random words, not `kape1234`.'),
      ),
      pick('Your café has WPA2, and some guests have old phones. What do you take?', ['WPA2 and WPA3 together, with AES, and a long password', 'Only WPA3. The others should buy a new phone', 'WPA2 with TKIP', 'Open, so that everybody can get in'], 'The mode is called “WPA2/WPA3 transition” or “mixed”. In a few years, switch WPA2 off.'),
      note('The settings of a real café', router),
      note(
        'The twin',
        'Your phone remembers networks by their **name**. It does not check who is speaking. If somebody at the airport opens a network with the name `KapeNiKuya_Free`, all phones that know this name connect by themselves. Now he sits in the middle.',
        phones(['The real one', bar('Wi-Fi'), tx('KapeNiKuya_Free'), btn('Connect', 'line')], ['The twin', bar('Wi-Fi'), tx('KapeNiKuya_Free'), tx('Sign in with your email to go online', 'small'), field('Password of your email', '')]),
        list('He cannot read what goes over **HTTPS**. That is why it matters everywhere', 'Never type a password of another service into such a page', 'Delete free networks from your phone after using them', 'If a page suddenly warns about the certificate: no “go on anyway”'),
      ),
      pick('In a hotel, you connect to `Hotel_Guest`. A page appears: “Please sign in with your Facebook password.” What now?', ['Close it, and ask at the reception', 'Type it in, it is a good hotel', 'Type in an old password', 'Restart the phone'], 'Whoever runs this network needs a room number at most. Never the password of something else.'),
      note(
        'One key for all?',
        'In the café that is fine. In a company with 80 people, the password hangs at the refrigerator, and three of them have quit. So everybody gets a key of their own: name and password, or better a **certificate** on the laptop. That is called **802.1X**, in your settings “WPA3-Enterprise”.',
        sequence(['Laptop', 'Access point', 'RADIUS'], [[0, 1, 'I am Ana'], [1, 2, 'Is she allowed in?'], [2, 1, 'Yes, into network 20'], [1, 0, 'Welcome']]),
        'The access point decides nothing. It asks a server that knows all accounts, the **RADIUS** server. If somebody leaves, you block **one** account, and nobody else notices.',
      ),
      sort('Café or company?', { 'One password is enough': ['The internet for guests', 'Your apartment'], 'Everybody needs a key of their own': ['A clinic with 60 employees', 'An office where interns come and go', 'The laptops of the bank'] }, 'Ask: what does it cost if one person leaves in anger?'),
      note(
        'Rooms in the air',
        'One access point can offer several networks at the same time, and lead each into a **VLAN** of its own:',
        table(['Network', 'For', 'Reaches'], ['`Kape-Guests`', 'guests', 'only the internet, not each other'], ['`Kape-Staff`', 'the laptops', 'office, printer'], ['`Kape-Things`', 'cameras, the TV, the scale', 'only their own server'], ['(a cable)', '**the cash register**', 'only the bank']),
        'What stands still and is important gets a cable. That is no step back. That is experience.',
      ),
      match('Into which room?', { 'The phone of a customer': 'Guests', 'The camera above the door': 'Things', 'The laptop of the accountant': 'Staff', 'The cash register': 'A cable, and a network of its own' }, 'The camera is a small computer from a company that you do not know, with software from 2019. It does not need to see the accountant.'),
      note(
        'What does not help',
        table(['Tip from the internet', 'The truth'], ['Hide the name of the network', 'your phones then shout it out loud, wherever they go'], ['Only allow known devices (MAC filter)', 'this address can be read in the air, and copied in a second'], ['Make the range smaller', 'a good antenna solves that']),
        'All of them cost you time every day, and him two minutes, once.',
      ),
      order('Your own check, once a year. Walk through the building.', ['Write down which networks there should be', 'Walk around with a laptop, and write down which there are', 'Compare: who has put up the one in the storage room?', 'Take away what does not belong there', 'Look at the settings and updates of the rest', 'Write the date on it'], 'Somebody had bad reception, and brought a router from home. Well meant, and a door past your firewall.'),
      pick('In the storage room you find a small router. An employee has plugged it in, “because of the bad reception”. What is the danger?', ['Everybody who knows its password is in your inner network, past all rules', 'It uses electricity', 'It is not ours', 'It disturbs the microwave'], 'Do not scold him. He has shown you a place without reception. Put up a proper access point there.'),
    ],
    ['Everybody can receive it. So it has to be unreadable: WPA3, or WPA2 with AES and a long password.', 'The name of a network proves nothing. HTTPS protects you also with the twin.', 'In companies: a key for every person, 802.1X.', 'Guests, staff and things in rooms of their own.', 'Hidden names and MAC filters do not help.'],
    [wifi, wifi, pick('What does somebody learn with WPA3 from a recording of your sign-in?', ['Nothing that helps him guess at home', 'The password', 'Half of the password', 'The name of the router’s owner'], 'He has to ask the router for every single guess.')],
  ),

  lesson(
    'Rights, and too many of them',
    'find the hidden stairs to root on your own server, and take them away',
    [
      note(
        'Behind the door are stairs',
        'Suppose that somebody has got in after all. Through the web shop, with the small account `shop`. That account can do nearly nothing. So he looks for **stairs** up to root. Your job: go and look for them before he does. There are always the same six:',
        table(['Stairs', 'Where you look'], ['sudo that allows too much', '`sudo -l`'], ['a script of root that everybody may change', 'rights of the files that cron starts'], ['a password in a readable file', 'settings, history, backups'], ['programs with a special bit', 'SUID files'], ['a service that runs as root for no reason', '`ps`, the unit file'], ['an old kernel', 'updates']),
        'On your own server, that is a tour of inspection. Take a flashlight.',
      ),
      note(
        'Who may do what as root?',
        shell(`getent group sudo
sudo cat /etc/sudoers.d/team`, { name: 'server', users: { ben: ['sudo'], intern: ['sudo'], deploy: [] }, files: { '/etc/sudoers.d/team': 'ben    ALL=(ALL) NOPASSWD: ALL\ndeploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart shop\n' } }),
        'Ben may do everything, without a password. If somebody gets hold of his account, he has the server. The account `deploy` shows how to do it: **exactly one** command, and nothing else.',
        careful('An editor in sudo is a master key: in many editors you can start a shell. The same goes for `less`, `find` and `tar`. So never allow “only quickly nano”.'),
      ),
      cli('The intern left in March, but is still in the group sudo. Take him out of the group, and lock his account.', linux({
        name: 'server',
        users: { ben: ['sudo'], intern: ['sudo'] },
        goals: [['intern is no longer in the group sudo', 'getent group sudo', '^sudo:x:27:(?!.*intern)'], ['His account is locked', 'sudo passwd -S intern', '^intern L'], ['Ben still has his rights', 'getent group sudo', 'ben']],
        way: `getent group sudo
sudo gpasswd -d intern sudo
sudo usermod -L intern
sudo passwd -S intern`,
      }), 'Locked, not deleted: his files may still be needed. And in the list for people who leave, there is now a line “sudo” as well.'),
      fillraw('The account `deploy` may restart the shop, and nothing else.', 'conf', `deploy ALL=(root) NOPASSWD: [[/usr/bin/systemctl restart shop|ALL|/usr/bin/nano]]`, 'The full path, the full command. With ALL, whoever has the key of the robot also has the server.', { file: '/etc/sudoers.d/deploy', style: true }),
      note(
        'The script of root',
        'Every night, root starts a script. The script belongs to everybody. Do you see the stairs? Whoever writes a line into it has it run by **root**, at half past two.',
        shell(`sudo crontab -l
ls -l /opt/backup.sh`, { name: 'server', files: { '/opt/backup.sh': '#!/bin/bash\ntar czf /srv/backup.tgz /home\n', '/var/spool/cron/crontabs/root': '30 2 * * * /opt/backup.sh\n' }, start: 'sudo chmod 777 /opt/backup.sh' }),
        '`rwxrwxrwx`. Somebody was in a hurry, and `chmod 777` “solved the problem”. It always does. For everybody.',
      ),
      cli('Find all files that everybody may change, below /opt and /etc. Two of them are dangerous. Let only the owner write to them.', linux({
        name: 'server',
        files: { '/opt/backup.sh': '#!/bin/bash\ntar czf /srv/backup.tgz /home\n', '/opt/shop/start.sh': '#!/bin/bash\nnode /opt/shop/app.js\n', '/etc/shop/shop.conf': 'port=3000\n' },
        start: 'sudo chmod 777 /opt/backup.sh; sudo chmod 666 /etc/shop/shop.conf; sudo chmod 755 /opt/shop/start.sh',
        goals: [['Nobody else can write to anything there', 'sudo find /opt /etc -type f -perm -o=w | wc -l', '^0$'], ['backup.sh can still be started', 'ls -l /opt/backup.sh', '^-rwx']],
        way: `sudo find /opt /etc -type f -perm -o=w
sudo chmod 755 /opt/backup.sh
sudo chmod 644 /etc/shop/shop.conf
sudo find /opt /etc -type f -perm -o=w`,
      }), '`-perm -o=w` finds everything where “others” have the right to write. On a healthy server this list is empty.'),
      note(
        'Passwords that lie around',
        shell(`ls -l /etc/shop.conf
sudo grep -rn password /etc /opt`, { name: 'server', users: { shop: [] }, files: { '/etc/shop.conf': 'port=3000\ndb_password=Lumpia!88\n', '/opt/old/notes.txt': 'password of the printer: 1234\n' } }),
        'The first file has to contain a password. But everybody on the machine may read it. Only root and the program should. The second one is somebody’s memory aid, and should not exist at all.',
      ),
      cli('Only root may change /etc/shop.conf, only the group shop may read it, and everybody else may do nothing.', linux({
        name: 'server',
        users: { shop: [], ben: [] },
        files: { '/etc/shop.conf': 'port=3000\ndb_password=Lumpia!88\n' },
        goals: [['It belongs to root and the group shop', "stat -c '%U:%G' /etc/shop.conf", '^root:shop$'], ['The rights are 640', "stat -c '%a' /etc/shop.conf", '^640$']],
        way: `ls -l /etc/shop.conf
sudo chown root:shop /etc/shop.conf
sudo chmod 640 /etc/shop.conf
ls -l /etc/shop.conf`,
      }), 'The program can read its password, but not change its own settings. So a thief in the program cannot either.'),
      note(
        'The special bit',
        'Some programs run with the rights of their **owner**, no matter who starts them. `passwd` needs that: you may not write into `/etc/shadow`, but passwd does it for you. In the list this is an **s** instead of an x:',
        shell(`ls -l /usr/bin/passwd
find /usr/bin /opt -perm -4000`, { name: 'server', files: { '/opt/tools/report': 'x\n' }, start: 'sudo chmod 4755 /opt/tools/report' }),
        'Four of these belong there. `/opt/tools/report` does not. Somebody once set it, so that everybody can print a report. If this program has a mistake, the mistake has the rights of root.',
      ),
      asks('ls -l /opt/tools/report | cut -c1-10', '-rwxr-xr-x', ['-rwsr-xr-x', '-rw-r--r--', '-rwxrwxrwx'], 'The s has become an x again. The program still runs, but only with the rights of whoever starts it.', { name: 'server', files: { '/opt/tools/report': 'x\n' }, start: 'sudo chmod 4755 /opt/tools/report; sudo chmod u-s /opt/tools/report' }, 'After `sudo chmod u-s /opt/tools/report`: what does it print?'),
      note(
        'A room for every service',
        'A service should have an account of its own, and only see what it needs. systemd can build walls around it, with a few lines:',
        raw('conf', `[Service]
User=shop
ExecStart=/usr/bin/node /opt/shop/app.js
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ReadWritePaths=/var/lib/shop`, { file: '/etc/systemd/system/shop.service' }),
        table(['Line', 'Does'], ['`NoNewPrivileges`', 'can never get more rights, also not with the s bit'], ['`ProtectSystem=strict`', 'the whole system is read-only for it'], ['`ProtectHome`', 'the homes do not exist for it'], ['`ReadWritePaths`', 'the only place where it may write']),
        'Now somebody breaks into the shop. He is in a room without windows.',
      ),
      fillraw('Give this service an account of its own, and a system that it cannot change.', 'conf', `[Service]
[[User=shop|User=root|User=admin]]
ExecStart=/usr/bin/node /opt/shop/app.js
ProtectSystem=[[strict|no|off]]
ReadWritePaths=[[/var/lib/shop|/|/etc]]`, 'If `/` stood there, the wall would have a hole of the size of the wall.', { style: true }),
      fillraw('The same idea for a container. It should not run as root.', 'docker', `FROM node:24-slim
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
[[USER node|USER root|RUN sudo]]
CMD ["node", "app.js"]`, 'Without this line, everything in a container runs as root. The image of Node brings an account `node` for exactly that.', { file: 'Dockerfile', style: true }),
      note(
        'SSH: only with keys',
        raw('conf', `PermitRootLogin no
PasswordAuthentication no
AllowUsers ana ben`, { file: '/etc/ssh/sshd_config.d/10-team.conf' }),
        'After that, a million robots can try passwords at your door all night. There is no longer a question that they could answer.',
        careful('First put your key onto the server, and try it out **in a second window**. Only then switch passwords off. And keep the first window open until you are sure.'),
      ),
      order('A fresh server on the internet. The first half hour.', ['Install all updates', 'Create your own account, with sudo', 'Put your SSH key onto it, and try it out', 'Switch off root and passwords for SSH', 'Firewall: only 22 and 443', 'Turn on automatic updates', 'Look at what is running, and switch off what nobody needs'], 'On average it takes only minutes until the first robot knocks. So do it at once, not on Monday.'),
    ],
    ['Look for the stairs yourself: sudo, scripts of root, readable passwords, the s bit, services as root.', 'sudo: single commands with the full path. No editors.', '`chmod 777` is never the solution.', 'Files with passwords: 640, root and the group of the program.', 'Every service: its own account, a read-only system.', 'SSH only with keys. Try it in a second window.'],
    [
      pick('Why is `find / -perm -o=w` a good command for administrators?', ['It shows what everybody may change', 'It repairs rights', 'It deletes old files', 'It finds viruses'], 'Everything that root starts must not be in this list.'),
      pick('What does an `s` in `-rwsr-xr-x` mean?', ['It runs with the rights of its owner', 'It is safe', 'It is a script', 'It is secret'], 'SUID. Necessary with passwd, dangerous with everything home-made.'),
      pick('A service only has to read files and write to one folder. Which user?', ['One of its own, without a login', 'root, to be on the safe side', 'Yours', 'nobody needs a user'], 'Then a hole in it is a hole in one room, not in the house.'),
      pick('Which rights do you give a file with a password?', ['640, root and the group of the program', '777', '644', '666'], '644 means: everybody may read it.'),
    ],
  ),

  lab(
    'The server in the corner',
    'A print shop has a server that “simply runs”. Nobody has looked at it for four years. You have a letter, and one afternoon.',
    note(
      'What you get',
      'The owner, Mang Boy, has signed your letter. Scope: this one server. He says: “My nephew set it up. He works in Dubai now. It has never been broken!”',
      'You sign in, and look around first. Every page is one finding. In the end you write them down.',
      list('Services: a web page (443), SSH (22), and something from the past', 'Users: boy, joy, nephew', 'Every night a backup'),
    ),
    cli('**Who may do everything?** Only you and boy should be in the group sudo. The nephew no longer works here: take him out, and lock his account.', linux({
      name: 'print',
      users: { boy: ['sudo'], joy: [], nephew: ['sudo'] },
      goals: [['The nephew is not in the group sudo', 'getent group sudo', '^sudo:x:27:(?!.*nephew)'], ['boy still is', 'getent group sudo', 'boy'], ['The account of the nephew is locked', 'sudo passwd -S nephew', '^nephew L']],
      way: `getent group sudo
sudo gpasswd -d nephew sudo
sudo usermod -L nephew`,
    }), 'Finding 1: an account of somebody who left four years ago, with all rights. Probably the easiest way into this house.'),
    cli('**What is listening?** Only 22 and 443 are needed. Find out what else is there, and switch it off for good.', linux({
      name: 'print',
      services: { nginx: { about: 'Web server', port: 443 }, vsftpd: { about: 'FTP server', port: 21 }, telnetd: { about: 'Telnet server', port: 23 } },
      goals: [['Nothing listens on 21 any more', "ss -tln | grep -c ':21$'", '^0$'], ['Nothing listens on 23 any more', "ss -tln | grep -c ':23$'", '^0$'], ['FTP does not come back', 'systemctl is-enabled vsftpd', '^disabled'], ['Telnet does not come back', 'systemctl is-enabled telnetd', '^disabled'], ['The web page still runs', 'systemctl is-active nginx', '^active']],
      way: `sudo ss -tlnp
sudo systemctl disable --now vsftpd
sudo systemctl disable --now telnetd
ss -tln`,
    }), 'Finding 2: FTP and Telnet send names and passwords through the network without encryption. They have been replaced by SFTP and SSH for more than twenty years.'),
    cli('**What does root run at night?** Look at the crontab of root, and at the rights of the script. Only root may change it.', linux({
      name: 'print',
      users: { boy: ['sudo'], joy: [] },
      files: { '/var/spool/cron/crontabs/root': '0 3 * * * /opt/night.sh\n', '/opt/night.sh': '#!/bin/bash\ntar czf /srv/night.tgz /home\n' },
      start: 'sudo chown joy:joy /opt/night.sh; sudo chmod 777 /opt/night.sh',
      goals: [['It belongs to root', "stat -c '%U' /opt/night.sh", '^root$'], ['Only the owner may write', "stat -c '%a' /opt/night.sh", '^7[05][05]$']],
      way: `sudo crontab -l
ls -l /opt/night.sh
sudo chown root:root /opt/night.sh
sudo chmod 755 /opt/night.sh`,
    }), 'Finding 3: everybody with an account could give root an order for three in the morning. Rights **and** owner: if it still belonged to joy, she could simply set the rights back.'),
    cli('**How does one get in?** In /etc/ssh/sshd_config, root may sign in, and with a password. Switch both off, and restart ssh.', linux({
      name: 'print',
      services: { ssh: { about: 'OpenBSD Secure Shell server', port: 22, conf: '/etc/ssh/sshd_config', bad: '^(PermitRootLogin|PasswordAuthentication) (?!yes$|no$)' } },
      files: { '/etc/ssh/sshd_config': 'Port 22\nPermitRootLogin yes\nPasswordAuthentication yes\n' },
      goals: [['root cannot sign in', 'cat /etc/ssh/sshd_config', '^PermitRootLogin no$'], ['Passwords are off', 'cat /etc/ssh/sshd_config', '^PasswordAuthentication no$'], ['ssh is running', 'systemctl is-active ssh', '^active$']],
      way: `cat /etc/ssh/sshd_config
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo sed -i 's/PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl restart ssh
systemctl is-active ssh`,
    }), 'Finding 4. In real life: first your key, then a second window, then this.'),
    cli('**The wall.** Everything closed, only 22 and 443 open. Mind the order.', linux({
      name: 'print',
      services: { nginx: { about: 'Web server', port: 443 } },
      goals: [['The firewall is on', 'sudo ufw status', '^Status: active'], ['22 is open', 'sudo ufw status', '^22(/tcp)? +ALLOW'], ['443 is open', 'sudo ufw status', '^443(/tcp)? +ALLOW']],
      way: `sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status`,
    }), 'Finding 5: there was no firewall at all. Now there are two locks: the services are off, and the wall stands in front.'),
    fillraw('**So that it lasts.** Security updates should install themselves.', 'conf', `APT::Periodic::Update-Package-Lists "[[1|0|never]]";
APT::Periodic::Unattended-Upgrade "[[1|0|never]]";`, 'Every day. 0 would mean: never. On Debian and Ubuntu, the package is called unattended-upgrades.', { file: '/etc/apt/apt.conf.d/20auto-upgrades', style: true }),
    sort('You have five findings. Which had to be closed on the same day?', { 'The same day': ['The account of the nephew, with sudo', 'Telnet, open to the world', 'The script of root that everybody may change'], 'This week, with a date': ['Automatic updates', 'A list of who takes care of the server'] }, 'First what somebody could use tonight. Then what makes sure that it stays good.'),
    pick('Mang Boy says: “So it was never broken, and now I pay you for it?” What do you answer?', ['“Four strangers could have come in at any time. Now one afternoon has been enough. After a break-in it would have been a month.”', '“Your nephew was an idiot.”', '“Now it is one hundred percent secure.”', '“Yes.”'], 'No blame, no fear, no promise. And never say one hundred percent.'),
  ),
];
