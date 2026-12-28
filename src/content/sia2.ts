/** Systems Integration and Architecture, second half: files, signing in once, failures, services, old systems, and seeing through it all. */
import { sequence, timeline } from './draw.ts';
import { storm } from './toys/sys.ts';
import { careful, fillraw, graph, int, key, lab, lesson, list, match, note, one, order, pick, project, raw, said, sort, steps, table, value, type Maker } from './types.ts';

const chain: Maker = (r) => {
  const [n, p] = one(r, [[2, 99], [3, 99], [5, 99], [10, 99], [2, 90], [3, 90]] as const);
  const all = Math.round((p / 100) ** n * 1000) / 10;
  return value(`Your answer needs ${n} services, one after the other, and each one works ${p}% of the time. How often does the whole chain work, in percent? One decimal.`, all, `${p / 100} to the power of ${n} is ${all}%. A chain is weaker than each of its links.`);
};
const backoff: Maker = (r) => {
  const [first, n] = [one(r, [1, 2, 3]), int(r, 3, 6)];
  return value(`Exponential backoff: the first pause is ${first} s, and each one is twice as long as the one before. How long is pause number ${n}?`, first * 2 ** (n - 1), `${Array.from({ length: n }, (_, i) => first * 2 ** i).join(', ')}. In real life you add some chance to it.`);
};
const budget: Maker = (r) => {
  const p = one(r, [99, 99.5, 99.9]);
  const n = one(r, [10_000, 50_000, 200_000]);
  return value(`Goal: ${p}% of all calls work. This month there were ${n.toLocaleString('en')} calls. How many of them may fail?`, Math.round((n * (100 - p)) / 100), `${Math.round((100 - p) * 100) / 100}% of ${n.toLocaleString('en')} is ${Math.round((n * (100 - p)) / 100)}. This is the error budget. If it is used up, no new features, only repairs.`);
};

export const SIA2 = [
  lesson(
    'Files, still',
    'exchange data as files without losing zeros, letters and nerves',
    [
      note(
        'The bank wants a file',
        'It is 2026, and every night millions of files travel between banks, offices and companies. Why? It works with **everything**, also with a program from 1987. And nobody has to be awake at the same time.',
        table(['Good', 'Bad'], ['simple, everybody understands it', 'one day old'], ['a million lines at once are no problem', 'one wrong line, and who notices?'], ['can be kept, and done again', 'personal data lie around in folders']),
        'So you will write imports in your first job. Learn it properly once.',
      ),
      note(
        'CSV is not split at a comma',
        raw('txt', `id,name,note
0071,"Reyes, Ana",paid
0072,Peña,"said ""later"""`),
        'Look at it closely: a comma **inside** a name, a zero in **front**, an ñ, quotation marks inside of quotation marks. This code breaks at the second line:',
        raw('js', `const row = '0071,"Reyes, Ana",paid';
console.log(row.split(","));
console.log(Number("0071"));`, { out: `[ '0071', '"Reyes', ' Ana"', 'paid' ]\n71` }),
        'So take a **library** for CSV, always. And read everything as text first. Whether a number is a number, you decide, not the program.',
      ),
      match('What went wrong?', { 'The student number 0071 has become 71': 'Read as a number', '“PeÃ±a” instead of “Peña”': 'Wrong encoding: it was UTF-8', 'The row suddenly has one column more': 'A comma in the text', 'March 5 has become May 3': 'Date without a clear format' }, 'All four on the first day, in every company. Excel does the first one by itself if you only open the file with it.'),
      note(
        'A file needs a frame',
        'Did the **whole** file arrive, or did the line break after half of it? A half CSV looks exactly like a whole one. So serious files have a head and a tail:',
        raw('txt', `H|PAYROLL|2026-12-26|v2
D|0071|REYES ANA|0002850000
D|0072|PENA JUN|0002610050
T|2|0005460050`),
        table(['Line', 'Holds'], ['**H**, header', 'what it is, from when, which version'], ['**D**, detail', 'one per payment'], ['**T**, trailer', 'how many lines, and the **sum** of all amounts']),
        'If number or sum do not fit: take **nothing** out of it, and shout. Half a payroll is worse than none.',
      ),
      value('A trailer says `T|3|0000450075`. The three amounts in centavos are 200000, 150075 and 90000. Which sum do you calculate? (Is it right?)', 440075, '200000 + 150075 + 90000 = 440,075, but the trailer says 450,075. So 100 pesos are missing: reject the file, and call the sender.'),
      note(
        'Picking up a file without an accident',
        steps('The sender writes `payroll.tmp`, and **renames** it to `payroll.csv` at the end. So nobody ever reads a half file', 'You move it to `working/`, so that no second program takes it', 'You check header, number, sum and each line', 'All good: import in **one** transaction, then move it to `done/`', 'Something wrong: to `failed/`, with a report, and somebody gets a message'),
        'And write down which files you have already done. It **will** come a second time: somebody clicks “send again”, or restores a backup. The name together with a checksum is a good ID.',
        careful('Files travel over **SFTP** or HTTPS, never over FTP or as an e-mail attachment. And delete them when they are no longer needed: a folder full of old salary files is a data leak that is only waiting.'),
      ),
      order('The nightly import. In which order?', ['Is there a new, complete file?', 'Move it to the working folder', 'Check header, number of lines and sum', 'Import everything in one transaction', 'Move it to done, and write a line into the log'], 'If the power goes out between any two of these steps: what happens at the restart? Go through it once.'),
      pick('Row 412 of 9,000 has an invalid date. What do you do with the file?', ['It depends, so ask before: with a payroll reject all, with a list of addresses skip one line and report it', 'Always import the rest, and say nothing', 'Always throw everything away', 'Take today’s date for it'], 'Both can be right. Wrong is only to decide it silently in the code.'),
      sort('Which format?', { CSV: ['A table for Excel and for accounting'], JSON: ['Data with things inside of things, for programs'], XML: ['The tax office demands it, with a schema'], Parquet: ['Two hundred million rows for the analysts'] }, 'And if somebody sends you a PDF with a table in it, talk to a human first.'),
    ],
    ['Files work with everything, but they are always a bit old.', 'Take a CSV library, and read everything as text first.', 'Header and trailer: number of lines, and the sum.', 'Write under another name, then rename.', 'The same file will come twice.'],
    [pick('Why does a sender first write `data.tmp`, and rename it at the end?', ['So that nobody reads a file that is only half written', 'It saves space', 'The name was taken', 'So that it is encrypted'], 'Renaming happens in one instant. Writing takes time.'), pick('What belongs into the trailer of a payment file?', ['Number of lines and the sum', 'The name of the programmer', 'The password', 'The next file'], 'So the receiver sees whether everything has arrived.')],
  ),

  lesson(
    'Signing in once for everything',
    'explain single sign-on, and what happens on the last day of a colleague',
    [
      note(
        'Eleven passwords',
        'One for the mail, one for the grades, one for the library, one for the Wi-Fi … People do what people do: the same one everywhere, and on a yellow note.',
        '**Single sign-on**, SSO: there is **one** place that knows who you are, the **identity provider**. All others ask there.',
        sequence(['You', 'Library', 'Campus login'], [[0, 1, 'I would like to come in'], [1, 0, 'go there first', 'dash'], [0, 2, 'password, second factor'], [2, 0, 'signed paper: this is Ana, student', 'dash'], [0, 1, 'here is the paper'], [1, 0, 'welcome, Ana', 'dash']]),
        'The library never sees the password. It only checks the signature on the paper. If you go to the grades afterwards, the campus login still knows you, and you do not type anything.',
      ),
      note(
        'Two languages',
        table(['', 'SAML', 'OpenID Connect'], ['Since', '2005', '2014'], ['The paper is', 'XML', 'a JWT, the **ID token**'], ['Lives in', 'companies, universities', 'apps, “Sign in with …”'], ['Built on', 'its own', 'OAuth 2']),
        'Careful with the words: **OAuth** gives a card for doing something. **OpenID Connect** adds: and this is **who** it is. If you only need “sign in with Google”, it is the second one.',
      ),
      match('Which one is it?', { 'An app may put events into my calendar': 'OAuth 2', 'I click “Sign in with Google” at a shop': 'OpenID Connect', 'An old library system wants an XML paper from the campus login': 'SAML' }, 'In all three, the password stays at the place where it belongs.'),
      note(
        'The best part is the last day',
        'A colleague leaves the company. Without SSO, somebody has to remember eleven accounts. Mostly somebody forgets two, and years later there is an open door.',
        'With SSO you lock **one** account, and he is out everywhere.',
        table(['Moment', 'What should happen by itself'], ['First day', 'accounts and rights by role: teacher, cashier'], ['New department', 'new rights, **and the old ones are taken away**'], ['Last day', 'everything locked, on the same evening']),
        'The second line is the one that everybody forgets. After ten years, some people have the keys of five departments. There is a standard with which systems tell each other about people: **SCIM**.',
      ),
      pick('Somebody changed from accounting to the library, and can still see the salaries. Which rule was forgotten?', ['When changing, take the old rights away', 'Passwords have to be long', 'Accounting needs its own building', 'Libraries need no computers'], 'Rights pile up like old T-shirts. So go through all lists twice a year: does she still need this?'),
      note(
        'The other side of the coin',
        list('**One key opens everything.** So the campus login needs a second factor, without exceptions', '**If it is down, all are down.** It has to be the most reliable system in the house', '**Signing out** is harder than signing in: the library has its own session. If you leave there, are you still inside everywhere else?', 'An emergency account that does not need the campus login, in a sealed envelope'),
      ),
      sort('An advantage or a risk of single sign-on?', { Advantage: ['One place for the second factor', 'New people can work on the first day', 'Leaving: lock one account'], Risk: ['A stolen password opens eleven systems', 'If the login is down, nobody can work'] }, 'On balance it is much safer than eleven passwords. But protect it like the vault.'),
      note(
        'Which password, then?',
        'The best one is none. **Passkeys** are on the way everywhere: your phone holds a private key and unlocks it with your finger. The website only knows the public key. There is nothing that you could type into a wrong page, and nothing that could be stolen from the server.',
        'If you build a new system: do not write your own login. Take a service or a proven library. The first self-made login of every programmer has the same five holes.',
      ),
      pick('Your team wants to program its own login, “only a table with users and passwords”. What do you say?', ['Take a proven one. Resetting, second factor, locking out, hashing: all of it is harder than it looks', 'Good idea, it takes an afternoon', 'Yes, but without passwords', 'Only if we encrypt with Base64'], 'And with your own one, you are the one who has to report the leak within 72 hours.'),
    ],
    ['One identity provider knows you, all others trust its signed paper.', 'SAML in old houses, OpenID Connect in apps. OAuth alone says nothing about who.', 'Leaving: lock one account.', 'Changing: take the old rights away.', 'One key for everything needs a second factor.'],
    [pick('What does a system behind SSO get to know?', ['Who you are, on a signed paper', 'Your password', 'Your second factor', 'Nothing'], 'It checks the signature of the identity provider, and opens the door.'), pick('What does OpenID Connect add to OAuth 2?', ['Who the person is, as an ID token', 'Encryption', 'Faster servers', 'A database'], 'OAuth alone is only about what may be done.')],
  ),

  lesson(
    'When the other side is down',
    'build calls that survive a bad day: timeout, retry, idempotency key, circuit breaker',
    [
      note(
        'It will be down',
        'Not perhaps. If your page needs five services, and each one works 99% of the time, all five work together only 95% of the time: that is more than a day of trouble per month.',
        raw('txt', `0.99 x 0.99 x 0.99 x 0.99 x 0.99 = 0.951`),
        'And worse than “no” is **no answer**. “No” takes one millisecond. No answer keeps your thread, your connection and your customer waiting.',
      ),
      note(
        '1. The timeout',
        'Never wait without a limit. How long? As long as the slowest **normal** answer, plus a bit. If 99 of 100 answers come within 800 ms, take 2 seconds, not 60.',
        raw('js', `const slow = (ms) => new Promise((ok) => setTimeout(ok, ms, "answer"));
const limit = (promise, ms) => Promise.race([
  promise,
  new Promise((_, no) => setTimeout(no, ms, new Error("too slow"))),
]);

console.log(await limit(slow(10), 200));
try {
  await limit(slow(300), 50);
} catch (e) {
  console.log(e.message);
}`, { out: 'answer\ntoo slow' }),
        'With `fetch` it is one line: `fetch(url, { signal: AbortSignal.timeout(2000) })`.',
      ),
      pick('A call has no timeout. The other service hangs. What happens to **your** service, which is healthy?', ['More and more requests wait, until yours is full and hangs, too', 'Nothing, it is healthy', 'It gets faster', 'It restarts by itself'], 'So one sick service takes down all that call it. This is called a cascade.'),
      note(
        '2. Try again, but politely',
        'Many failures are over after a second. So try again. But **how** decides whether you help or kill:',
        storm,
        'The recipe is called **exponential backoff with jitter**: wait 1, 2, 4, 8 seconds, and add some chance, so that not all come back in the same moment. And only a few times.',
        raw('js', `const pause = (n, chance) => Math.round(1000 * 2 ** n * (0.5 + chance / 2));
for (let n = 0; n < 4; n++) console.log(n + 1, pause(n, 0) + " to " + pause(n, 1) + " ms");`, { out: '1 500 to 1000 ms\n2 1000 to 2000 ms\n3 2000 to 4000 ms\n4 4000 to 8000 ms' }),
      ),
      sort('May you simply try it again?', { Yes: ['GET /students/7 with a timeout', '503 Service Unavailable', 'DELETE /drafts/3 without an answer'], No: ['400 Bad Request', '422, the year is −3', 'POST /payments with a timeout, without anything else'] }, 'The last one is the dangerous one: perhaps the money has already moved.'),
      note(
        '3. The idempotency key',
        'You send `POST /payments`, and get no answer. Paid or not? With a **key** you can ask again without fear. You make up a random ID **before** the first try, and send the same one with each repetition:',
        raw('txt', `POST /payments
Idempotency-Key: 7c1f-41-first-try
{ "order": 88, "amount": 34950 }`),
        raw('js', `const book = new Map();
let balance = 100000;
function pay(key, amount) {
  if (book.has(key)) return book.get(key);   // the old answer again
  balance -= amount;
  const answer = { id: "pay_" + (book.size + 1), amount };
  book.set(key, answer);
  return answer;
}
pay("k-88", 34950);
pay("k-88", 34950);                          // the network was cut
console.log(pay("k-88", 34950).id, balance);`, { out: 'pay_1 65050' }),
        'Called three times, paid once. All serious payment APIs can do this.',
      ),
      pick('When do you make a **new** idempotency key?', ['For each new order, not for each new try', 'For each try', 'Every day at midnight', 'Never, one is enough for all'], 'A new key with each try would be like no key at all.'),
      note(
        '4. The fuse',
        'If the other side has failed ten times in a row, do not call it an eleventh time. A **circuit breaker** works like the fuse at home:',
        table(['State', 'Does'], ['**closed**', 'normal: all calls go through'], ['**open**', 'too many failures: say “no” at once, for 30 seconds'], ['**half open**', 'let one single call through as a test. Works? Closed. Fails? Open again']),
        'That helps both sides: you do not wait, and the sick one gets peace to recover.',
      ),
      order('The life of a fuse.', ['Closed: everything works', 'Many failures in a row', 'Open: nobody calls anymore', 'After 30 seconds: one test call', 'It works, so: closed again'], 'The words are confusing: closed is good. Like electricity, it only flows when the circle is closed.'),
      note(
        '5. And what does the customer see?',
        'Think about this **with** those who run the business, not alone at night.',
        table(['Is down', 'Instead'], ['recommendations', 'the ten best sellers, or simply nothing'], ['exchange rate', 'the one from this morning, with the time next to it'], ['payment', '“We have your order. We will send you a link as soon as it works again.”'], ['the login', 'here there is no instead: say it honestly']),
        'A small part that is missing is better than a white page. This is called **graceful degradation**.',
      ),
      fillraw('A call with three polite tries.', 'js', `let calls = 0;
const flaky = async () => { calls++; if (calls < 3) throw new Error("503"); return "ok"; };
const pauses = [];
const wait = (ms) => { pauses.push(ms); return new Promise((r) => setTimeout(r, ms)); };

async function polite(work, tries = 3) {
  for (let n = 0; n < tries; n++) {
    try {
      [[return|throw|break]] await work();
    } catch (e) {
      if (n === [[tries - 1|0|tries]]) throw e;
      await wait(10 * 2 [[**|-|/]] n);
    }
  }
}
console.log(await polite(flaky), pauses);
const dead = async () => { throw new Error("503"); };
console.log(await polite(dead).catch((e) => "gave up: " + e.message));`, 'At the last try, the error is passed on. Hiding it would be a lie.', { out: 'ok [ 10, 20 ]\ngave up: 503' }),
    ],
    ['Every call needs a timeout.', 'Try again with longer and longer pauses, and with some chance.', 'Idempotency key: one per order, the same one for each try.', 'Fuse: after many failures, do not call for a while.', 'Decide beforehand what the customer sees instead.'],
    [chain, backoff, backoff, pick('Why is chance (jitter) added to the pause?', ['So that not all callers come back at the same moment', 'To confuse hackers', 'Because the clock is not exact', 'To save electricity'], 'Otherwise a thousand callers knock again exactly after one second, all together.')],
  ),

  lab(
    'The night the grades disappeared',
    'Friday, 11 p.m. The payment is there, the enrollment is there, but 214 students are missing in the grading system.',
    note(
      'What you know',
      graph([['e', 'Enrollment', 0, 0, 'blue'], ['q', 'Queue', 1, 0, 'gold'], ['w', 'Worker', 2, 0, 'blue'], ['g', 'Grades', 2, 1, 'db']], [['e', 'q'], ['q', 'w'], ['w', 'g']]),
      raw('txt', `22:01 enroll  trace=a81 student=501 saved
22:01 queue   trace=a81 received
22:02 worker  trace=a81 ERROR: too long
22:02 worker  trace=a81 try 1 of 5
...
22:09 worker  trace=a81 -> dead letters
22:09 worker  trace=b02 student=502 ok`),
    ),
    pick('Where did student 501 get stuck?', ['At the worker: it could not write the name', 'In the enrollment', 'In the queue', 'At the payment'], 'The same trace number runs through all systems. So you read one story, instead of four logs.'),
    pick('214 messages lie in the dead letter queue. Are the students lost?', ['No, the messages are still there. Repair the worker, and play them again', 'Yes, forever', 'Only the last five', 'They have to enroll once more'], 'That is exactly what it is for. Without the queue, 214 people would have seen an error at midnight.'),
    note('The cause', 'You look at the names:', said('Ma. Cristina Isabel de los Reyes-Santos y Bautista\nJuan Miguel Antonio Dimaculangan-Magsaysay III'), 'The enrollment allows 100 characters. The column in the grading system has 40.'),
    pick('What is the right repair?', ['Make the column longer, and agree on one length for all systems', 'Cut the names at 40 characters', 'Ask the students to take shorter names', 'Catch the error, and do nothing'], 'A name on a diploma is not cut. And write the length into the description of the message, so that both sides know it.'),
    order('It is 11:30 p.m. In which order?', ['Make the column longer, in the test system first', 'Try it with one of the messages', 'Do the same in the real system', 'Play all 214 messages again', 'Count: are all of them there, and none twice?'], 'One first, then all. And count at the end, always.'),
    pick('While playing them again, the worker is restarted by accident after 100. You start from the beginning. Why does nobody get in twice?', ['The worker checks whether the student is already there', 'By luck', 'The queue is empty', 'The database forbids everything at night'], 'Idempotent. This is the moment for which you have built it.'),
    pick('Nobody noticed it for a whole hour, until a teacher wrote an e-mail. What was missing?', ['An alarm when something lands in the dead letters', 'A faster server', 'More teachers', 'A bigger queue'], 'Not a hundred alarms. This one.'),
    sort('What goes into the report on Monday?', { Yes: ['When it began, and when it was noticed', 'Which rule the two systems did not agree on', 'By when the alarm will exist, and who builds it'], No: ['Who designed the column in 2014', 'That it was probably the students’ fault'] }, 'Without blame, but with a date and a name behind each repair.'),
  ),

  lesson(
    'Microservices, and when not',
    'say what many small services solve, what they cost, and what to do instead',
    [
      note(
        'Which problem do they solve?',
        'Not speed. Not order. They solve a problem of **people**: when 200 programmers work on one program, everybody waits for everybody, and there is one big release every six weeks, with trembling hands.',
        'If each team has its own service, it can release ten times a day, without asking anyone.',
        table(['You need', 'Then'], ['many teams that are independent', 'services make sense'], ['one part has 100 times the load of the rest', 'move out **this one**'], ['one part needs other security, like card data', 'move out this one'], ['“It is modern”', 'no']),
      ),
      note(
        'The bill',
        'What was one line before is a call over the network now.',
        table(['In one program', 'With services'], ['a function call: 0.0001 ms', '1 to 50 ms, and it can fail'], ['one transaction', 'none over borders'], ['`JOIN`', 'ask two services, and put it together yourself'], ['look into one log', 'look into twelve'], ['start it on the laptop', 'start twelve, or simulate them'], ['find all callers: one click', 'nobody knows']),
        careful('The worst of both worlds is the **distributed monolith**: twelve services that share one database, and have to be released together. All the costs, and none of the advantages.'),
      ),
      sort('A reason for a service of its own?', { 'A good reason': ['The video converter needs 60 processors, the rest needs two', 'Card data has to live in a fenced area', 'Eight teams block each other every week'], 'Not a good reason': ['The class has 900 lines', 'We want to try out Rust', 'All big companies do it'] }, 'A big class is cut into smaller classes. For that you need no network.'),
      note(
        'Where to cut',
        'Not by technology (“the database service”, “the validation service”), but by **subject**: enrollment, payments, library. A good cut has much talk **inside** and little talk across the border.',
        list('Each service has its **own** data. Others ask, and do not look in', 'If two services change together every time, they are one', 'If one request needs seven services, the cut was wrong'),
        'The word **student** means something different everywhere: for payments somebody with a balance, for the library somebody with books. That is allowed. Each area has its own language, called a **bounded context**.',
      ),
      pick('Each new field in enrollment needs changes in three services, on the same day. What does this tell you?', ['The border runs in the wrong place, these three belong together', 'You need a fourth service', 'The programmers are too slow', 'That is normal'], 'Move them together again. This is not a defeat, it is learning.'),
      note(
        'No transaction? Then a saga',
        'Enroll, pay, reserve a seat: three services. The third one fails. There is no `ROLLBACK` over three databases. So each step gets a step **back**:',
        sequence(['Enroll', 'Pay', 'Seats'], [[0, 1, 'take 12,500'], [1, 0, 'done', 'dash'], [0, 2, 'reserve a seat'], [2, 0, 'sorry, full', 'dash'], [0, 1, 'give back 12,500'], [1, 0, 'done', 'dash']]),
        'This is a **saga**. The money was gone for a moment, and it appears twice on the bank statement: out and in. The people in the office have to know that. In one program with one database you would get all of it for free.',
      ),
      order('What is the opposite step, from last to first? The hotel is full, so a trip is undone.', ['Cancel the rented car', 'Cancel the flight', 'Give back the money'], 'Backwards, in the opposite order of how it was built: pay, flight, car, hotel.'),
      note(
        'The way that nearly always works',
        steps('Begin with **one** program, with clean modules', 'Watch where it really hurts: load, teams, security', 'Move out **one** module, the one that hurts', 'Learn from it. Mostly you stop here'),
        'Even famous companies have moved services back together, and saved a lot of money. The question is never “monolith or microservices”, but: “which problem do we have **today**?”',
      ),
      pick('A capstone group of four plans nine microservices with Kubernetes. What do you advise?', ['One program with modules, on one server. And use the saved months for the users', 'Go for eleven, it looks better in the defense', 'Nine is right for four people', 'No server, only Excel'], 'A panel asks: does it work, and does it help somebody? Not: how many containers are there?'),
    ],
    ['Microservices solve a problem of many teams, not of speed.', 'Each call over the network costs time, and can fail.', 'Cut by subject, each service with its own data.', 'Without a common transaction you need a saga with steps back.', 'One program first. Move out what really hurts.'],
    [pick('What is a distributed monolith?', ['Many services that can only be changed together', 'A monolith on several servers', 'A very fast monolith', 'A service with its own database'], 'You recognize it on the day of the release: all twelve at once.'), pick('What does a saga do if step three fails?', ['It runs the opposite steps for one and two', 'ROLLBACK over all databases', 'Nothing', 'It starts step three forever'], 'Compensation: money back, seat free again.')],
  ),

  lesson(
    'Leaving the old system',
    'replace a system that is twenty years old while it is running',
    [
      note(
        'It works. Do not laugh at it',
        'The enrollment system is from 2004. It is ugly, only runs on Internet Explorer, and Mang Tonyo, who knows it, retires in March. Everybody wants a new one.',
        'But in the 80,000 lines there are twenty years of **experience**: “If the student comes from Marawi, and the form has the old number …” Nobody has written it down. You will find these rules, either now, or when the phone rings.',
        list('What does it **really** do? Look at the data, not at the manual', 'Who uses which report? Often half of them is never opened', 'Which other systems secretly depend on it?', 'Record Mang Tonyo. With cake'),
      ),
      note(
        'The big bang',
        'Two years of building in secret, and then everything is switched over on one weekend. It sounds clean. It is the most dangerous plan of all:',
        table(['', 'Big bang', 'Step by step'], ['First use', 'after two years', 'after two months'], ['A mistake hits', 'everybody at once', 'a few'], ['Way back', 'hardly possible', 'one switch'], ['In the meantime', 'the old one stands still', 'both live next to each other, that is the price']),
        'Many big projects have died like this. In 2013 a healthcare website was opened for a whole country at once: on the first day, six people managed to sign up.',
      ),
      note(
        'The strangler fig',
        'The **balete** begins as a small seed in the crown of another tree. It sends roots down, grows around it, and at some point the old tree is gone, and the balete stands by itself. That is exactly how you do it:',
        graph([['u', 'People', 0, 0, 'round'], ['p', 'Router---decides who answers', 0, 1, 'gold'], ['n', 'New system', 0, 2, 'blue'], ['o', 'Old system', 1, 2]], [['u', 'p'], ['p', 'n', 'schedules'], ['p', 'o']]),
        steps('Put something **in front** of the old system that passes everything on', 'Build **one** small part new, for example the schedules', 'Let the router send only this part to the new system', 'Does it work? Next part. Does it not? Turn the switch back', 'One day nobody asks the old one anymore. Switch it off, and drink to Mang Tonyo'),
      ),
      order('Replace the old enrollment, like a balete.', ['Put a router in front of it that passes on everything', 'Build the schedules new', 'Send 5% of the people to the new schedules', 'Send all of them', 'Take the next part'], 'The first step changes nothing, and that is why it is so good: you can test in peace whether the router works.'),
      note(
        'Moving the data',
        'The new building is the easy part. Moving the furniture is the work.',
        table(['Step', 'You find'], ['**Look**', '1,214 students without a birthday, 38 who were born in 1900'], ['**Map**', '“status 4” is now “on leave”. And status 9? Nobody knows'], ['**Clean**', 'and decide together with the office, not alone'], ['**Try**', 'move everything into a test system, count, compare. Three times'], ['**Move**', 'on a quiet weekend'], ['**Compare**', 'number, sums, and fifty people by hand']),
        'Write it as a **program** that you can run again and again. Never by hand in Excel: the third time you will be tired.',
      ),
      sort('What do you compare after the move?', { Yes: ['The number of students', 'The sum of all open balances', 'Fifty random people, field by field'], 'Not enough': ['Whether the program shows an error', 'Whether the first page looks good'] }, 'The sum of the balances finds what the number does not show: a comma in the wrong place.'),
      pick('After the move, both systems have 40,218 students. The sum of the open balances is ₱12,500.00 higher in the new one. What do you do?', ['Look for it before anybody works with it: compare student by student', 'Nothing, that is only 0.01%', 'Change one balance until it fits', 'Tell the students to check for themselves'], 'Somebody owes 12,500 pesos now, or no longer. A program that compares both, line by line, finds it in a minute.'),
      note(
        'Running in parallel, and the way back',
        'For the salaries you let **both** calculate for two months, and compare every line. Only when both say the same three times in a row, you switch. Often the old one is right. Sometimes it was wrong for ten years, and then it gets interesting.',
        'Before each switch: when do we turn back, who decides, and how long does it take? Write it down **before**. At 4 a.m. nobody thinks clearly.',
        raw('txt', `Go / no go, Sunday 14:00

[x] 40,218 students moved, 40,218 expected
[x] sum of balances equal to the centavo
[ ] printing works in all 3 offices
    -> decision: 15:00, by Ma'am Reyes
    -> way back takes 25 minutes`),
      ),
      pick('Sunday, 15:10. Printing works in two of three offices. The way back takes 25 minutes, and on Monday at 7 enrollment begins. Who decides, and how?', ['The person from the list, with the criteria that were written down before', 'The most tired one', 'The programmer who wants to go home', 'Nobody, it will be all right'], 'Perhaps she says: go, and the third office prints next door for one day. But she says it, and she knows the price.'),
      note(
        'A border in front of the old language',
        'In the old system, a student is `STUD_MST`, and the name is in `FLD_07`. Do not let that into your new code. Build **one** place that translates:',
        raw('js', `const fromOld = (row) => ({
  id: row.STUD_NO.trim(),
  name: row.FLD_07.trim(),
  status: { 1: "active", 4: "on leave", 5: "left" }[row.STAT] ?? "unknown",
});
console.log(fromOld({ STUD_NO: "0071  ", FLD_07: "REYES ANA   ", STAT: 4 }));`, { out: "{ id: '0071', name: 'REYES ANA', status: 'on leave' }" }),
        'It is called an **anti-corruption layer**. If the old system is switched off, you delete this one file, and nothing else.',
      ),
    ],
    ['The old system knows rules that nobody has written down.', 'Not everything at once: grow around it, like a balete.', 'Moving data: look, map, clean, try three times, move, compare.', 'Decide beforehand when you turn back, and who says it.', 'One place translates the old language.'],
    [pick('What is the first step of the strangler fig?', ['Something in front of it that passes everything on', 'Switch the old one off', 'Move all data', 'Build everything new'], 'It changes nothing for the people, and gives you a switch.'), pick('Why do both systems calculate the salaries for some months?', ['To compare them line by line', 'To pay double', 'Because the old one is so beautiful', 'It is required by HTTP'], 'Differences show the rules that nobody has told you.')],
  ),

  lesson(
    'Seeing through it: logs, metrics, traces',
    'find a mistake that runs through six systems, and see it coming next time',
    [
      note(
        'Six systems, one question',
        '“Why did my payment take nine seconds yesterday?” The question goes through website, enrollment, queue, payment company, database and e-mail. You need three kinds of eyes:',
        table(['Eye', 'Answers', 'Looks like'], ['**Metrics**', 'is something wrong?', 'numbers over time'], ['**Traces**', '**where** is it?', 'the way of one request'], ['**Logs**', '**what** exactly?', 'lines with text']),
        'In this order. The metric wakes you up, the trace shows the place, the log tells the story.',
      ),
      match('Which eye do you need?', { 'Are there more errors than on other days?': 'Metrics', 'In which of the six systems were the nine seconds lost?': 'Traces', 'What was the text of the error for student 501?': 'Logs' }, 'Together they are called observability.'),
      note(
        'One number through all systems',
        'The first system makes up a random number, the **trace ID**, and gives it along with **every** call, in the header `traceparent`. Every log line contains it.',
        timeline([['Website', [[0, 9, '9.0 s', 's']]], ['Enroll', [[0.3, 8.8, '8.5 s', 'a']]], ['Rules', [[0.5, 1.1, '', 'a']]], ['Pay', [[1.2, 8.3, '7.1 s', 'r']]], ['E-mail', [[8.4, 8.7, '', 'a']]]], 9, { step: 1, unit: ' s', left: 58, cap: 'A trace. One look, and you know whom to call' }),
        'The standard behind it is **OpenTelemetry**. Libraries for all languages do most of it by themselves.',
      ),
      pick('Look at the trace. What do you do first?', ['Ask why the payment call takes 7.1 seconds', 'Make the e-mail faster', 'Buy a bigger server for the website', 'Rewrite the rules'], 'Even if e-mail and rules took no time at all, nobody would notice. The red bar is the whole story.'),
      note(
        'Logs that a machine can read',
        raw('js', `const log = (level, event, data) =>
  console.log(JSON.stringify({ level, event, ...data }));

log("error", "payment.failed", { trace: "a81f3c", order: 88, reason: "timeout", ms: 2000 });`, { out: '{"level":"error","event":"payment.failed","trace":"a81f3c","order":88,"reason":"timeout","ms":2000}' }),
        'Not: `"Oops, something went wrong with 88!!"`. With the first form you can ask: how many timeouts since noon, for which orders?',
        careful('What never belongs into a log: passwords, tokens, card numbers, and whole requests with personal data. Logs are read by many, and kept for long.'),
      ),
      sort('May it go into the log?', { Yes: ['The trace ID', 'The number of the order', 'How long it took'], Never: ['The password, also not a wrong one', 'The token from the header', 'The number of the credit card'] }, 'A wrong password is mostly the right one with a typing mistake, or the right one of another page.'),
      note(
        'Which numbers?',
        'For each service, four are enough. They are called the golden signals:',
        table(['Signal', 'Question'], ['**Latency**', 'how long does it take? Look at the slowest 5%, not at the average'], ['**Traffic**', 'how much is coming in?'], ['**Errors**', 'how many fail?'], ['**Saturation**', 'how full is it: memory, connections, queue?']),
        'And give yourself a **goal**: “99.5% of all enrollments work, in less than 2 seconds.” That is an **SLO**. The missing 0.5% are your budget for mistakes. If it is used up, you repair instead of building new things.',
      ),
      value('In one month there were 20,000 enrollments. The goal is 99.5%. How many may fail?', 100, '0.5% of 20,000 = 100. If only 20 have failed, you may be braver with the next release.'),
      note(
        'Is he well?',
        'Each service gets an address like `/health`. The load balancer asks there every few seconds, and stops sending people if there is no 200.',
        table(['Question', 'Checks'], ['**alive?**', 'does the program still run? If not: restart it'], ['**ready?**', 'can it reach its database? If not: no people, but **no** restart']),
        'If you mix the two up, a slow database restarts all your servers in a circle, and makes a small problem big.',
      ),
      note(
        'Will it still fit tomorrow?',
        'The payment team renames a field. In its own tests, everything is green. In your system, enrollment is dead. Against this there are **contract tests**: you, the caller, write down what you need, and **their** tests check whether they still deliver it.',
        raw('json', `{
  "consumer": "enrollment",
  "needs": {
    "GET /payments/88": {
      "status": "paid | open | failed",
      "amount": "integer"
    }
  }
}`),
        'So they notice it **before** they release. And they see who would be hurt.',
      ),
      order('From the alarm to the cause.', ['The metric shows: 8% errors instead of 0.2%', 'Since when? 14:05, right after a release', 'Take back the release', 'Then look for the cause, with trace and log', 'Write a test that would have found it'], 'First stop the bleeding, then look for the reason. It is hard, because the reason is so interesting.'),
    ],
    ['Metrics: something is wrong. Traces: where. Logs: what.', 'One trace ID runs through all systems.', 'Logs as JSON, without secrets.', 'Four signals: latency, traffic, errors, saturation. And a goal.', 'Alive and ready are two questions.'],
    [budget, budget, pick('Why do you look at the slowest 5% instead of the average?', ['The average hides that some people wait for ten seconds', 'It is easier to calculate', 'The slowest ones pay more', 'The average is always wrong'], '99 answers in 0.1 s and one in 30 s: the average is 0.4 s, and one person has closed the page.')],
  ),

  project(
    'Enrollment meets payment',
    'Two systems, one payment company, and the biggest rush of the year. You are the architect.',
    note(
      'The order',
      said('Our enrollment is a web app with its own database. Payments run in another program, from another company, and it is only awake on workdays. This year the students shall pay online. After paying they must be enrolled **at once**, the library and the grades have to know it, and on June 3rd at 8 a.m. there will be 6,000 people at the same time. Oh, and accounting wants a file every night.'),
      graph([['s', 'Student', 0, 0, 'round'], ['e', 'Enrollment', 0, 1, 'gold'], ['p', 'Pay company', 1, 0], ['a', 'Accounting---old', 1, 1], ['l', 'Library', 0, 2], ['g', 'Grades', 1, 2]], [['s', 'e'], ['s', 'p'], ['e', 'l'], ['e', 'g'], ['e', 'a']]),
    ),
    match('How do you connect them?', { 'Enrollment and pay company: start a payment': 'A call, with a timeout and an idempotency key', 'Pay company tells: it is paid': 'A webhook, signed', 'Library and grades have to know it': 'An event, published once', 'Accounting, every night': 'A file, with number and sum' }, 'All four ways in one small project. This is quite normal.'),
    pick('Who is the master for the status “paid”?', ['The pay company. Enrollment only remembers what it was told', 'The browser of the student', 'The library', 'Accounting'], 'So if both say something different, you know whom to believe. Decide this for each piece of data: who owns it?'),
    pick('After paying, the pay company sends the browser back to `/thanks?status=paid`. May you enroll the student now?', ['No, only the webhook counts. Anybody can type this address', 'Yes, it says paid', 'Yes, if he is polite', 'Only on workdays'], 'The page may say: “We are checking your payment.” Mostly the webhook is there after a second.'),
    order('What happens in the webhook?', ['Check the signature, from the raw text', 'Has this event ID been here before?', 'In one transaction: set the enrollment to paid, and write into the outbox', 'Answer 200', 'Later: the outbox publishes student.enrolled'], 'If the power goes out after step three, nothing is lost. If it goes out before, the webhook comes again.'),
    fillraw('The heart of it.', 'js', `const db = { orders: new Map([[88, "open"]]), seen: new Set(), outbox: [] };

function onWebhook(event, genuine) {
  if (!genuine) return 401;
  if (db.[[seen|orders|outbox]].has(event.id)) return 200;
  db.seen.[[add|delete|has]](event.id);
  if (event.type === "paid") {
    db.orders.set(event.order, "[[paid|open|failed]]");
    db.outbox.push({ event: "student.enrolled", order: event.order });
  }
  return 200;
}
onWebhook({ id: "ev_9", type: "paid", order: 88 }, true);
onWebhook({ id: "ev_9", type: "paid", order: 88 }, true);
console.log(db.orders.get(88), db.outbox.length);`, 'Two webhooks, one message in the outbox. In real life all of it stands in one database transaction.', { out: 'paid 1' }),
    value('June 3rd: 6,000 people click “pay” within 10 minutes. How many calls per second does the pay company get, on average?', 10, '6,000 / 600 seconds = 10. In the first minute it will be perhaps five times as much. Ask them beforehand what their limit is.'),
    pick('At 8:03 the pay company answers with 503. What does the student see?', ['“Your seat is reserved for 24 hours. We will send you the link to pay.”', 'A white page', '“Error 503, java.lang.NullPointerException”', 'The same circle, turning, for ten minutes'], 'You have decided this in April, together with the registrar. That is why it looks so easy.'),
    sort('Which safety against what?', { 'Against paying twice': ['An idempotency key per order', 'The ID of the webhook event is stored'], 'Against hanging': ['A timeout of a few seconds', 'A fuse'], 'Against losing': ['The outbox', 'A nightly comparison with the pay company'] }, 'The nightly comparison finds what all others have missed. In matters of money it is not optional.'),
    pick('Accounting gets its file. In the trailer stand 412 payments, but the pay company says 413. What do you do?', ['Find the one, before the file goes out: probably a webhook that never came', 'Write 413 into the trailer', 'Send it, it is only one', 'Delete one at the pay company'], 'One payment of 12,500 pesos is a student who stands in front of the window tomorrow and cries.'),
    order('How do you go live?', ['One class tests with real, small payments', 'Load test with 6,000 made-up students', 'Online payment for one department', 'For everybody, one week before June 3rd', 'On June 3rd: watch, and change nothing'], 'The last one is the hardest. Nobody touches anything on the day of the rush.'),
    note(
      'The page for the wall',
      table(['Question', 'Answer'], ['Who owns “paid”?', 'the pay company'], ['How do we get to know it?', 'webhook, and a comparison at night'], ['What if it is down?', 'seat reserved, link later'], ['How do we see it?', 'errors, age of the outbox, open payments'], ['Who decides?', 'the registrar, not the night shift']),
      key('Good integration is invisible. The student pays, and is enrolled. She will never know how many things have not gone wrong.'),
    ),
  ),
];
