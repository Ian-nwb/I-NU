/** Information Assurance and Security, second half: injection, scripts, the ten holes, settings, people, and the bad day. */
import { sequence } from './draw.ts';
import { inject, mail } from './toys/sec.ts';
import { by, careful, fillraw, fillsql, graph, key, lab, lesson, list, match, note, one, order, pick, prints, project, raw, said, sort, sql, steps, table, tryit, value, type Maker } from './types.ts';

const HOLES = [
  ['Ana changes the number in the address, and sees Ben’s bill', 'Broken access control', 'Nobody asked whether it belongs to her.'],
  ['The admin page still has the password admin', 'Security misconfiguration', 'The code is fine. The settings are not.'],
  ['A package that you installed sends your keys to a stranger', 'Supply chain failure', 'Their code runs with your rights.'],
  ['The backup with all medical records is not encrypted', 'Cryptographic failure', 'Missing, old or wrongly used encryption.'],
  ['What the user types becomes a part of the SQL', 'Injection', 'Data have turned into a command.'],
  ['Everybody can reserve all 400 seats of the cinema for free', 'Insecure design', 'The code does exactly what was planned. The plan was wrong.'],
  ['A robot may try a million passwords', 'Authentication failure', 'Nobody counts.'],
  ['The app loads its update from anywhere, and never checks the signature', 'Integrity failure', 'Whoever stands in between can send his own.'],
  ['The thief was in the system for eight months, and nobody noticed', 'Logging and alerting failure', 'It stood in the log. But nobody was told.'],
  ['The rights service does not answer, so everybody may do everything', 'Mishandled error', 'In an emergency, the door must close, not open.'],
] as const;
const hole: Maker = (r) => {
  const [text, right, why] = one(r, HOLES);
  const rest = HOLES.map((h) => h[1]).filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3);
  return pick(`${text}. Which of the ten is it?`, [right, ...rest], why);
};
const lure: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['“Your package is waiting, pay 15 pesos here”, as a text message', 'Smishing', 'SMS and phishing.'],
    ['A call: “This is the bank, please read me the code”', 'Vishing', 'Voice and phishing.'],
    ['A mail that knows your name, your boss and your project', 'Spear phishing', 'Aimed at exactly you. The hardest to spot.'],
    ['A USB stick in the parking lot, with the label “Salaries”', 'Baiting', 'Curiosity does the work.'],
    ['A sticker with a QR code over the real one at the parking meter', 'Quishing', 'QR and phishing. Look at the address before you go on.'],
    ['Somebody with his hands full asks you to hold the door', 'Tailgating', 'The oldest trick, and friendly people always fall for it.'],
  ] as const);
  const all = ['Smishing', 'Vishing', 'Spear phishing', 'Baiting', 'Quishing', 'Tailgating'];
  return pick(`${text}. What is it called?`, [right, ...all.filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3)], why);
};
const phase: Maker = (r) => {
  const [text, right] = one(r, [
    ['Pull the network cable of the infected PC', 'Contain'],
    ['A list with phone numbers hangs on the wall, long before anything happens', 'Prepare'],
    ['The alarm says: 400 failed sign-ins in a minute', 'Detect'],
    ['Delete the malware, close the hole, change all keys', 'Remove'],
    ['Bring back the data from the backup, step by step', 'Recover'],
    ['Sit together one week later: what do we change?', 'Learn'],
  ] as const);
  const all = ['Prepare', 'Detect', 'Contain', 'Remove', 'Recover', 'Learn'];
  return pick(`${text}. Which phase is it?`, [right, ...all.filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3)], 'Prepare, detect, contain, remove, recover, learn.');
};

export const IA1B = [
  lesson(
    'SQL injection, and the cure',
    'explain why text can become a command, and never build a query by gluing again',
    [
      note(
        'Poor Rhea',
        'Rhea D’Angelo cannot enroll. The program shows an error, only for her. Why?',
        inject,
        'Her name has an apostrophe. For the database, this is where the text ends. The rest, `Angelo`, stands there like a command. She is not an attacker, she has a name. But if a **name** can break the question, then somebody can also **rebuild** it.',
      ),
      note(
        'What the database gets',
        'The program glued the text into the question. The database cannot see any more what came from you and what came from the user. It only sees this:',
        sql('school', `SELECT name, course FROM students
WHERE name = 'x' OR 'a' = 'a'`),
        '`’a’ = ’a’` is always true. So every row fits. In a sign-in, this would mean: signed in, as the first person in the table. Mostly that is the admin.',
      ),
      pick('What is the real cause of SQL injection?', ['Data and command are mixed in one text', 'Apostrophes should be forbidden', 'SQL is old', 'The database has no password'], 'The same cause has many children: in the command line, in HTML, in paths of files, and even in texts for an AI.'),
      note(
        'The cure: keep them apart',
        'Send the question with a **placeholder**, and the value separately. The database first understands the question, completely. Then it puts in the value, only as a value. It can never become a command any more.',
        raw('js', `import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE users (name TEXT, role TEXT)");
db.exec("INSERT INTO users VALUES ('ana', 'admin'), ('ben', 'student')");

const glued = (n) => db.prepare(\`SELECT * FROM users WHERE name = '\${n}'\`).all();
const clean = (n) => db.prepare("SELECT * FROM users WHERE name = ?").all(n);

const typed = "x' OR 'a' = 'a";
console.log("glued:", glued(typed).length, "rows");
console.log("clean:", clean(typed).length, "rows");
console.log("clean:", clean("ana").length, "row");`, { out: `glued: 2 rows
clean: 0 rows
clean: 1 row` }),
        'Not shorter, not harder, and even a bit faster. There is no reason to do it differently.',
      ),
      note(
        'In your language',
        by({
          java: [raw('java', `var q = db.prepareStatement(
    "SELECT * FROM users WHERE name = ?");
q.setString(1, name);
var rows = q.executeQuery();`)],
          py: [raw('py', `rows = db.execute(
    "SELECT * FROM users WHERE name = ?",
    (name,),
).fetchall()`)],
          ts: [raw('ts', `const rows = await db.query(
  "SELECT * FROM users WHERE name = $1",
  [name],
);`)],
          cs: [raw('cs', `var q = new SqlCommand(
    "SELECT * FROM users WHERE name = @name", db);
q.Parameters.AddWithValue("@name", name);
var rows = q.ExecuteReader();`)],
          go: [raw('go', `rows, err := db.Query(
	"SELECT * FROM users WHERE name = ?",
	name,
)`)],
          php: [raw('php', `$q = $db->prepare(
    "SELECT * FROM users WHERE name = ?");
$q->execute([$name]);
$rows = $q->fetchAll();`)],
          rust: [raw('rust', `let rows = sqlx::query(
    "SELECT * FROM users WHERE name = ?")
    .bind(&name)
    .fetch_all(&db).await?;`)],
        }),
        'Everywhere the same idea: the question in one place, the values in another one. Libraries like Prisma or Hibernate do it for you, as long as you do not use their “raw” functions with glue.',
      ),
      fillraw('Repair the search.', 'js', `import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE menu (name TEXT); INSERT INTO menu VALUES ('Lugaw'), ('D''Best Adobo')");

const find = (text) =>
  db.prepare("SELECT name FROM menu WHERE name = [[?|'text'|text]]").all([[text|"?"|db]]);

console.log(find("D'Best Adobo").length);
console.log(find("x' OR 'a' = 'a").length);`, 'The apostrophe in the name no longer matters. No quotation marks around the question mark: it is not a text, but a place.', { out: `1
0` }),
      note(
        'Where no placeholder can go',
        'Names of tables and columns, and the words ASC and DESC. If the user may choose how to sort, then **compare** with a list of your own:',
        raw('js', `const columns = { name: "name", year: "year" };

const sorted = (typed) => {
  const by = columns[typed] ?? "name";
  return "SELECT * FROM students ORDER BY " + by;
};

console.log(sorted("year"));
console.log(sorted("year; something bad"));`, { out: `SELECT * FROM students ORDER BY year
SELECT * FROM students ORDER BY name` }),
        'What the user typed is never glued in, only what stands in **your** list. This is called an **allowlist**: say what is allowed, not what is forbidden. A list of forbidden things is never complete.',
      ),
      sort('Which cure helps, which one only looks like it?', { Helps: ['Placeholders', 'An allowlist for the names of columns', 'The account of the app may not delete tables'], 'Only looks like it': ['Delete all apostrophes', 'Check it with JavaScript in the browser', 'Forbid the word SELECT'] }, 'Rhea’s name is right, and a lecture on the word “select” is allowed, too. And everything in the browser can be skipped.'),
      match('Where does the user’s text go, and what helps?', { 'WHERE name = …': 'A placeholder', 'ORDER BY …': 'A list of allowed columns', 'LIMIT …': 'Turn it into a number first', 'The name of a table': 'Not from the user at all' }, 'Three questions for each piece of text: is it a value? Then a placeholder. A choice? Then a list. And otherwise: why does it come from outside?'),
      note(
        'The same thing with documents',
        'MongoDB has no SQL, so no injection? In a sign-in, the server expects a text. But JSON can also carry an object:',
        raw('js', `const typed = JSON.parse('{ "name": "ana", "password": { "$ne": null } }');

console.log(typeof typed.name, typeof typed.password);

const ok = [typed.name, typed.password].every((x) => typeof x === "string");
console.log(ok ? "go on" : "400 Bad Request");`, { out: `string object
400 Bad Request` }),
        '`$ne: null` means: anything that is not empty. So check the **type** of everything that comes in, right at the door. Libraries like Zod do that in one line.',
      ),
    ],
    ['Injection: data become a part of the command.', 'Placeholders keep both apart. Always, without exception.', 'For names of columns: your own list.', 'Say what is allowed, not what is forbidden.', 'Check the type of everything that comes in.'],
    [
      pick('What is the cure for SQL injection?', ['Placeholders: question and values separately', 'Forbid apostrophes', 'A longer password for the database', 'https'], 'Then the value can never become a command.'),
      fillsql('What does the database get if somebody types `x’ OR ’a’=’a` into a glued search? Complete it.', 'school', `SELECT count(*) AS found
FROM students
WHERE name = 'x' [[OR|AND|XOR]] 'a' = 'a'`, 'With OR one side is enough, and the right one is always true.'),
      pick('The user chooses the column to sort by. What do you do?', ['Compare it with a list of my own', 'Put a ? there', 'Glue it in, it is only a name', 'Forbid sorting'], 'Placeholders only work for values.'),
    ],
  ),

  lesson(
    'Foreign scripts: XSS and CSRF',
    'make sure that nobody runs code on your page, and that nobody uses your cookies from outside',
    [
      note(
        'A comment that takes over the page',
        'Somebody writes a comment. Your page shows it. What if it is not text, but HTML?',
        tryit('html', 'The same comment twice. Change it: write another tag into it.', `<p id="a"></p>
<p id="b"></p>
<script>
  const comment = "<b style='font-size:30px'>I am big</b>";

  a.innerHTML = comment;
  b.textContent = comment;
</script>`),
        'On top, the browser has **built** it, below it has **shown** it. Now think of a comment that is not big, but contains a script. It would run in the browser of everybody who reads it, with their session. This is **XSS**, cross-site scripting.',
      ),
      note(
        'Three ways in',
        table(['Kind', 'Where does the foreign text come from?'], ['**Stored**', 'out of the database: a comment, a name, a review. Hits everybody'], ['**Reflected**', 'out of the address: “You searched for …”. Hits whoever clicks on the link'], ['**DOM**', 'only in the browser: your own script puts it in, the server never sees it']),
        'What could such a script do? Everything that the reader can do: read his messages, change his address, order something, or show him a faked sign-in. That is why it stands so high on every list.',
      ),
      pick('Which line is dangerous, if `name` comes from a user?', ['`box.innerHTML = name`', '`box.textContent = name`', '`box.title = name`', '`input.value = name`'], 'innerHTML is the only one that builds HTML out of it.'),
      note(
        'The cure: translate it',
        'Before it goes into HTML, the special signs are replaced by words that the browser shows, but does not obey. This is called **escaping**.',
        raw('js', `const signs = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = (text) => text.replace(/[&<>"']/g, (c) => signs[c]);

console.log(escape("<b>hi</b>"));
console.log(escape("Tom & Jerry"));`, { out: `&lt;b&gt;hi&lt;/b&gt;
Tom &amp; Jerry` }),
        'You rarely write it yourself. React, Vue, Blade, Razor, Thymeleaf all do it **by themselves**. And all of them have a back door for “trust me, this is HTML”. In React it is called `dangerouslySetInnerHTML`, and the name is a warning.',
      ),
      fillraw('A search page shows what was searched for.', 'js', `const signs = { "<": "&lt;", ">": "&gt;" };
const escape = (t) => t.replace(/[<>]/g, (c) => signs[c]);

const page = (typed) => "You searched for: " + [[escape(typed)|typed|signs]];

console.log(page("<i>rice</i>"));`, 'Escape at the moment when it goes **into the HTML**, not when it is stored. In the database it should stand as it was typed: for an SMS or a PDF, other rules are needed.', { out: 'You searched for: &lt;i&gt;rice&lt;/i&gt;' }),
      note(
        'The second wall: CSP',
        'A **Content Security Policy** is a header in which your server says: scripts only from my own address, and none that stand in the middle of the page.',
        raw('txt', `Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  img-src 'self' data:;
  frame-ancestors 'none'`),
        'If you have forgotten to escape something somewhere, the foreign script is on the page, but the browser refuses to run it. The last line says: nobody may put my page into a frame, and lay invisible buttons on top of it (clickjacking).',
      ),
      match('What does it do?', { "`script-src 'self'`": 'Only scripts from our own address', "`frame-ancestors 'none'`": 'Nobody may put this page into a frame', '`HttpOnly` at the cookie': 'Scripts cannot read the session', '`textContent`': 'Shows it as text, whatever it is' }, 'Four walls, one behind the other. You remember: layers.'),
      note(
        'CSRF: somebody uses your hand',
        'You are signed in at your bank. In another tab, you open a page with cat pictures. This page secretly sends a form to the bank. And your browser politely sends **your** cookie along.',
        sequence(['You', 'Cat page', 'Bank'], [[0, 2, 'sign in'], [2, 0, 'cookie', 'dash'], [0, 1, 'cats!'], [1, 0, 'cats + hidden form', 'dash'], [0, 2, 'transfer, with cookie!']], 'The bank sees a normal request of a signed-in user'),
        'The page cannot see the answer. But the money is gone.',
      ),
      note(
        'And three locks against it',
        table(['Lock', 'How'], ['`SameSite=Lax` at the cookie', 'the browser does not send it along with a foreign POST. Today mostly the default'], ['A **token** in the form', 'a random number that only your own page knows'], ['Check the `Origin`', 'where does the request come from?']),
        raw('js', `const ours = "https://bank.example";

const allowed = (request) =>
  request.method === "GET" || request.origin === ours;

console.log(allowed({ method: "GET", origin: "https://cats.example" }));
console.log(allowed({ method: "POST", origin: ours }));
console.log(allowed({ method: "POST", origin: "https://cats.example" }));`, { out: `true
true
false` }),
        careful('This only works if GET really changes **nothing**. A link like `/delete?id=5` is an invitation: one picture with this address is enough.'),
      ),
      sort('XSS or CSRF?', { XSS: ['A foreign script runs on your page', 'Escaping helps against it', 'A comment contains a tag'], CSRF: ['A foreign page sends a request with your cookie', 'SameSite helps against it', 'A link that deletes something with GET'] }, 'XSS: foreign code in **your** house. CSRF: somebody outside uses **your** key.'),
      prints('js', `const signs = { "<": "&lt;", ">": "&gt;" };
const escape = (t) => t.replace(/[<>]/g, (c) => signs[c]);

console.log(escape("2 < 3 is <b>true</b>"));`, '2 &lt; 3 is &lt;b&gt;true&lt;/b&gt;', ['2 < 3 is <b>true</b>', '2 &lt; 3 is <b>true</b>', '2 3 is true'], 'All of them, not only those that look like a tag. In the browser you then read exactly what was typed.'),
    ],
    ['XSS: foreign code runs on your page, with the rights of the reader.', 'Escape when you **output** it. Frameworks do it, if you let them.', 'CSP: the second wall.', 'CSRF: a foreign page uses your cookie. SameSite, a token, check the Origin.', 'GET never changes anything.'],
    [pick('What protects the best against XSS?', ['Escape everything that goes into HTML, and a CSP behind it', 'https', 'A strong password', 'Forbid comments'], 'Two layers.'), pick('Why is a link like `/delete?id=5` a bad idea?', ['Any page can open it with your cookie, even as a picture', 'It is too short', 'Links may have no numbers', 'It is not'], 'Everything that changes something is a POST, PUT or DELETE.')],
  ),

  lesson(
    'The ten most common holes',
    'name the OWASP Top 10, and recognize them in real stories',
    [
      note(
        'A list made of real break-ins',
        '**OWASP** is an open community for the security of web apps. Every few years it collects data from hundreds of thousands of apps, and makes a list of what really goes wrong. The newest one is from 2025.',
        table(['', 'Name', 'In one sentence'], ['1', '**Broken access control**', 'nobody asks: may he do that?'], ['2', '**Misconfiguration**', 'the code is right, the settings are not'], ['3', '**Supply chain**', 'foreign code that you have installed'], ['4', '**Cryptography**', 'none, old, or wrongly used'], ['5', '**Injection**', 'data become a command: SQL, XSS']),
        'Number 1 has been number 1 since 2021. You know the cure: ask at **every** request whether it belongs to him.',
      ),
      note(
        'And the other five',
        table(['', 'Name', 'In one sentence'], ['6', '**Insecure design**', 'the plan itself has the hole'], ['7', '**Authentication**', 'weak sign-in, endless tries'], ['8', '**Integrity**', 'updates and data without a check'], ['9', '**Logging, alerting**', 'nobody notices anything'], ['10', '**Mishandled errors**', 'when something fails, the door opens']),
        'New in 2025: number 3 has become bigger, and number 10 is completely new. SSRF, which had its own place before, now belongs to number 1.',
      ),
      match('Which one is it?', { 'The rights are only checked by hiding the button': 'Broken access control', 'The error page shows the whole code to everybody': 'Misconfiguration', 'The bank card numbers are stored as plain text': 'Crypto\u00adgraphy', 'The coupon can be used a hundred times': 'Insecure design' }, 'For number 6, no better code helps. Somebody has to ask during the planning: and what if one person does it a hundred times?'),
      note(
        'Number 3: other people’s code',
        'Your app has 40 lines of your own, and 1,100 packages. All of them run with **your** rights. In September 2025, one single maintainer fell for a faked e-mail. For about two hours, packages that are downloaded two billion times a week contained foreign code.',
        list('`npm ci` instead of `npm install` on the server: exactly the versions from the lock file', '`npm audit` shows known holes. Run it in every build', 'Wait some days before taking a brand-new version, except for security updates', 'Look twice at the name: `expres` is not `express`', 'Fewer packages. For three lines of code you do not need one'),
      ),
      pick('The build suddenly takes a newer version of a package than yesterday, although nobody has changed anything. What was forgotten?', ['To commit the lock file, and to use npm ci', 'npm audit', 'To restart the PC', 'The internet was faster'], 'Without the lock file, every build is a lottery ticket.'),
      note(
        'Number 9: it was in the log',
        'On average it takes **months** until somebody notices a break-in. Nearly always it stood in the log, and nobody looked.',
        table(['Write it down', 'Never write it down'], ['who signed in, from where, and failed attempts', 'passwords, tokens, codes'], ['who changed rights', 'whole card numbers'], ['who read sensitive data', 'more personal data than necessary']),
        'And a log is not an alarm. Decide on five things for which a phone rings at 3 a.m., and test it. If it rings for everything, soon nobody will listen.',
      ),
      sort('Should the phone ring at night?', { 'Wake somebody up': ['A new admin was created at 3 a.m.', '50,000 records downloaded in a minute', 'The log has been deleted'], 'Tomorrow is enough': ['One wrong password', 'A visitor got a 404'] }, 'Few alarms, but real ones. Otherwise people switch them off.'),
      note(
        'Number 10: when it goes wrong',
        raw('js', `const guests = ["ana"];
const list = { has(name) { if (name === "?") throw new Error("offline"); return guests.includes(name); } };

function open(name) {
  try {
    return list.has(name) ? "come in" : "sorry";
  } catch (e) {
    console.log("log:", e.message);
    return "sorry, try later";
  }
}

console.log(open("ana"));
console.log(open("?"));`, { out: `come in
log: offline
sorry, try later` }),
        'Three rules: when in doubt, **closed**. Write it down **inside**. And tell the user only what he needs: not the text of the error, not the path, not the version.',
      ),
      pick('A stranger’s screenshot shows: “Error in /var/www/app/db.php line 12: Access denied for user root@10.0.0.4”. What has he learned?', ['Paths, language, address of the database, and that you work as root', 'Nothing useful', 'The password', 'That there was an error, that is all'], 'To the outside: “Something went wrong, number 8812.” To the inside: everything, under number 8812.'),
      order('The first five of the list. In which order?', ['Broken access control', 'Security misconfiguration', 'Supply chain failures', 'Cryptographic failures', 'Injection'], 'A, M, S, C, I. “All my shoes cause injuries.”'),
    ],
    ['OWASP Top 10: from real data, the newest from 2025.', 'Number 1: missing checks whether somebody may do it.', 'You are responsible for your packages, too.', 'A log without an alarm is a diary.', 'If something fails: closed, written down, and few words to the outside.'],
    [hole, hole, hole],
  ),

  lesson(
    'Checking your own app with ZAP',
    'let a tool look for holes in your own app, read its report, and repair what it finds',
    [
      note(
        'First the law, then the tool',
        'A scanner sends thousands of strange requests. If you point it at a foreign page, this is an **attack**, also if you “only wanted to look”. The Cybercrime Prevention Act, RA 10175, punishes access without right, and there is no exception for students or for good intentions.',
        table(['Allowed', 'Not allowed'], ['your own app on your own PC', 'the website of your school'], ['a test server of your team', 'a shop, “to help them”'], ['with a **written** permission: what, when, how far', '“the admin said it is okay, I think”']),
        key('Only what belongs to you, or what somebody has allowed you in writing.'),
      ),
      pick('You find by accident that a shop shows foreign orders if you change a number. What do you do?', ['Stop at once, change nothing, tell the shop how you noticed it', 'Look at 200 more, as a proof', 'Post it in a group', 'Keep it for later'], 'And ask for the person in charge of data protection. One look was an accident, two hundred are not.'),
      note(
        'What ZAP does',
        '**ZAP** is free and open. It puts itself between browser and app, and looks at everything that goes past.',
        graph([['b', 'Browser', 0, 0], ['z', 'ZAP', 1, 0, 'gold'], ['a', 'Your app', 2, 0, 'blue'], ['r', 'Report', 1, 1, 'round']], [['b', 'z', '', 'both'], ['z', 'a', '', 'both'], ['z', 'r']]),
        table(['Mode', 'Does', 'Danger'], ['**Passive**', 'only looks at what comes by', 'none'], ['**Active**', 'tries things out: odd texts in every field', 'may fill your database with garbage, or delete something']),
        'So: active only on a copy with invented data. Never on the real system, also not your own.',
      ),
      note(
        'The small check',
        'For the beginning, the **baseline scan** is enough: it goes through your pages for a minute, only passively.',
        raw('sh', `# your app runs on port 3000
docker run -t ghcr.io/zaproxy/zaproxy:stable \\
  zap-baseline.py -t http://host.docker.internal:3000`),
        raw('txt', `PASS: Cookie No HttpOnly Flag [10010]
PASS: Private IP Disclosure [2]
WARN-NEW: CSP Header Not Set [10038] x 4
WARN-NEW: X-Content-Type-Options Header
  Missing [10021] x 6
WARN-NEW: Absence of Anti-CSRF
  Tokens [10202] x 1
FAIL-NEW: 0  WARN-NEW: 3  PASS: 62`),
        'Three warnings. Behind each one stands a number. In the documentation of ZAP you find under this number: what is it, why is it bad, how do I repair it.',
      ),
      value('In this report: how many different warnings are there?', 3, 'WARN-NEW: 3. The numbers after the x say on how many pages.'),
      note(
        'Reading a report',
        table(['Field', 'Asks'], ['**Risk**: high, medium, low, info', 'how bad would it be?'], ['**Confidence**', 'how sure is the tool?'], ['**URL**, parameter', 'where exactly?'], ['**Evidence**', 'which text gave it away?'], ['**Solution**', 'what can I do?']),
        'A tool also makes mistakes. A **false positive**: it cries, and there is nothing. Look at it yourself, write down why it is harmless, and mark it. And the other way around, which is worse: it finds **nothing**, although there is something.',
      ),
      sort('Will a scanner find it?', { 'Very likely': ['A missing header', 'A cookie without HttpOnly', 'An old version of a library'], 'Hardly ever': ['Ana can see Ben’s grades', 'A coupon works twice', 'Everybody may cancel foreign bookings'] }, 'The right side needs somebody who understands what the app is **for**. A scanner does not know who Ben is. So holes number 1 and 6 are yours to find.'),
      order('From the report to a safer app.', ['Scan the test version', 'Sort: high risk first', 'Look at each one yourself: is it real?', 'Repair it, and write a test for it', 'Scan again, and compare'], 'If the second scan shows the same number, you have repaired something, but not this.'),
      note(
        'Every week, not once',
        raw('yaml', `on:
  schedule: [{ cron: "0 3 * * 1" }]
jobs:
  zap:
    runs-on: ubuntu-latest
    steps:
      - uses: zaproxy/action-baseline@v0.14.0
        with:
          target: https://test.example`, { file: 'zap.yml in .github/workflows' }),
        'Every Monday at 3 a.m., on the **test** server. Together with `npm audit` and a tool that looks for keys in the code, this is a good first net, and it costs nothing.',
      ),
      pick('The scan shows: high risk 0, medium 0, low 2. The boss says: “So we are secure.” What do you answer?', ['The tool has found nothing big. Whether Ana sees Ben’s data, we must check ourselves', 'Yes, 100 percent', 'No, tools always lie', 'Then we can delete the backups'], 'Finding nothing is not the same as there being nothing.'),
    ],
    ['Only scan what is yours, or with a written permission. RA 10175.', 'Passive looks, active touches. Active only on a copy.', 'Risk, confidence, where, evidence, solution.', 'A scanner finds missing headers, not missing sense.', 'Repair, scan again, and let it run every week.'],
    [pick('Which scan may delete data by accident?', ['The active one', 'The passive one', 'Both', 'None'], 'It fills in every field, and presses every button.'), pick('What is a false positive?', ['An alarm, but there is nothing', 'A hole that nobody has noticed', 'A good result', 'A wrong password'], 'The opposite, a real hole without an alarm, is called a false negative.')],
  ),

  lesson(
    'Settings, headers, backups',
    'harden an app with a handful of settings, and survive when everything is gone',
    [
      note(
        'Open doors by default',
        'Number 2 of the list has nothing to do with programming. Somebody installed something, and never looked at it again.',
        table(['Look for', 'Because'], ['default passwords: admin, admin', 'they are in every manual'], ['debug mode on the real server', 'shows code and secrets in every error'], ['`.env` or `.git` can be downloaded', 'all keys at once'], ['the database listens to the whole internet', 'robots try it within minutes'], ['a storage folder is “public”', 'the most common leak in the cloud'], ['test pages, old versions', 'nobody updates them any more']),
      ),
      sort('Which one is safe to leave on the real server?', { 'Leave it': ['Port 443, https', 'A page for errors with a number'], 'Away with it': ['Port 5432 open to everybody', '/phpinfo.php', 'DEBUG=true', 'The user test with the password test'] }, 'What does not run cannot be attacked. Every service that you switch off is a hole less.'),
      note(
        'Five headers',
        'A few lines in the answer of your server, and the browser helps you:',
        table(['Header', 'Says'], ['`Strict-Transport-Security`', 'for a year, only come by https'], ['`Content-Security-Policy`', 'scripts only from here'], ['`X-Content-Type-Options: nosniff`', 'do not guess what kind of file it is'], ['`Referrer-Policy`', 'do not tell others where you come from'], ['`Permissions-Policy`', 'no camera, no microphone here']),
        raw('js', `const headers = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
};
const needed = ["Strict-Transport-Security", "Content-Security-Policy", "X-Content-Type-Options"];

console.log(needed.filter((h) => !headers[h]));`, { out: `[ 'Content-Security-Policy' ]` }),
        'In Express, `app.use(helmet())` sets them all, and you only adjust them.',
      ),
      value('`max-age=31536000` is given in seconds. How many days are that?', 365, '31,536,000 / 86,400 = 365. During this year, the browser does not even try http.'),
      note(
        'Secrets',
        'Keys do not belong into the code, not into the repository, not into a chat, and never into an app on the phone: everybody can unpack it.',
        raw('conf', 'DB_PASSWORD=only-here', { file: '.env, only on this machine' }),
        raw('conf', '.env', { file: '.gitignore' }),
        raw('js', `process.env.DB_PASSWORD = "only-here"; // normally comes from outside

const need = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(name + " is missing");
  return value;
};

console.log(need("DB_PASSWORD").length);
try { need("MAIL_KEY"); } catch (e) { console.log(e.message); }`, { out: `9
MAIL_KEY is missing` }),
        'Stop at the **start** if one is missing, not at 3 a.m. with the first customer. And if a key was in Git once, even for a minute: it is burned. Make a new one.',
      ),
      fillraw('Which files belong into Git?', 'js', `const files = ["app.js", ".env", ".env.example", "id_rsa", "package-lock.json"];
const secret = [[[".env", "id_rsa"]|[".env.example"]|["package-lock.json"]]];

console.log(files.[[filter|map|find]]((f) => !secret.includes(f)).join(" "));`, 'The example file has the names, without values. So the next person knows what she needs.', { out: 'app.js .env.example package-lock.json' }),
      note(
        'Updates: a race',
        'When a hole becomes known, the update is there the same day. And the robots are, too. They take the update apart, see what was repaired, and search for everybody who has not installed it yet. Often this takes less than a day.',
        list('Phones, PCs, browsers: **automatically**', 'Servers: security updates within a day or two, the rest once a month', 'Keep a list of what runs where. What you do not know, you do not update', 'What gets no updates any more goes off the network'),
      ),
      note(
        'The day when everything is gone',
        'Locked by criminals, burned, under water, or deleted by the new colleague. For all four there is one answer: a backup. The rule is called **3-2-1**.',
        table(['', 'Means'], ['**3** copies', 'the original and two more'], ['**2** kinds', 'not two disks of the same kind'], ['**1** elsewhere', 'other building, or cloud'], ['and **1** without a cable', 'what is not connected cannot be locked']),
        careful('A backup that nobody has ever restored is only a hope. Take one hour every three months, and bring back the whole system on another PC. With a stopwatch.'),
      ),
      pick('The backup disk is always connected to the server. Then a program locks all files. What about the backup?', ['It is locked, too', 'It is safe, it is a backup', 'Only half of it is gone', 'The program does not find it'], 'That is why one copy must be out of reach: offline, or in a storage where nobody can delete for 30 days.'),
      match('Which word is it?', { 'How much data may we lose? At most one hour': 'RPO: how old the backup may be', 'How long may we be down? At most four hours': 'RTO: how quickly we must be back', 'Does it really work?': 'Restore test' }, 'Ask the people whom it concerns, not the technicians. The answer decides what it costs.'),
    ],
    ['Switch off everything that is not needed. Change every default password.', 'Five headers, or one helmet.', 'Keys never into the code. A key that was in Git is burned.', 'Updates are a race against robots.', '3-2-1, one of them offline, and restored as a test.'],
    [pick('A key was in a public repository for ten minutes. What now?', ['Make a new one, and block the old one', 'Delete the commit, then it is fine', 'Nothing, ten minutes are short', 'Rename the repository'], 'Robots read along with every public push, within seconds.'), value('3-2-1: how many copies are there altogether, with the original?', 3, 'Three copies, two kinds, one elsewhere.')],
  ),

  lesson(
    'People',
    'see through tricks that aim at people, and write rules that people can keep',
    [
      note('A mail from the bank', mail, 'You found them all, sitting calmly, in a lesson about it. Now imagine it is Friday, 5 p.m., you are in the jeepney, and you really have an account there.'),
      note(
        'It is not about being clever',
        'These tricks do not aim at your head, but at your feelings:',
        table(['Button', 'Sounds like'], ['**Authority**', '“This is the director.”'], ['**Hurry**', '“In 2 hours it is too late!”'], ['**Fear**', '“There is a case against you.”'], ['**Greed**', '“You have won.”'], ['**Helpfulness**', '“I am new here, could you …?”'], ['**Trust**', 'it comes from the account of your cousin']),
        key('If a message makes your heart beat faster, that is the sign. Put the phone away, breathe, and ask back in **another** way.'),
        '“In another way” means: call the number on your card, not the one in the message. Go to the bank yourself, not through the link.',
      ),
      match('Which button is pressed?', { '“Only the first 50 people get it!”': 'Hurry', '“I am from the police, do not tell anybody.”': 'Authority and fear', '“Mama, my phone is broken, this is my new number.”': 'Trust', '“Earn 3,000 a day, no experience.”': 'Greed' }, 'The third one catches the most people, because it comes from love. Call the **old** number first.'),
      note(
        'New since AI',
        'Bad English was a good sign for decades. That is over: today every fraud writes perfectly, in every language, thousands of personal messages per hour. And from a few seconds of your voice, a machine can make you say anything.',
        list('Agree on a **word** in the family that only you know. Whoever calls and needs money must say it', 'At work: no payment and no new account number only because of a call or a mail. Always a second way, a second person', 'In a video call, ask for something unexpected: “Turn your head, and hold your hand in front of your face”'),
      ),
      pick('The boss calls, his voice, very upset: “Transfer 480,000 at once, I am in a meeting, do not ask!” What do you do?', ['Hang up, and call him on his known number. This is what our rule says', 'Transfer it, it is his voice', 'Ask for his birthday', 'Transfer half of it'], 'A good boss is glad about it. And the rule helps you: you do not have to say “I do not believe you”, only “that is our rule”.'),
      note(
        'The law helps you',
        table(['What', 'Law'], ['Tricking people out of codes and accounts', 'AFASA, RA 12010, since 2024'], ['Lending or selling your account or e-wallet', 'also AFASA: **you** are a money mule, and that is a crime'], ['Access without right, computer fraud', 'RA 10175'], ['Fraud with a SIM', 'RA 11934: every SIM is registered']),
        'If it happened to you: call the **bank** at once. It can hold the disputed money for a while, up to 30 days. Then **1326**, the hotline against scams. Take screenshots before you delete anything.',
        careful('“Let me use your e-wallet for a week, you get 2,000.” This is how students become criminals. The money comes from people who were robbed.'),
      ),
      order('You have typed your code into a faked page, and notice it a minute later.', ['Call the bank, block the account', 'Change the password, and end all sessions', 'Take screenshots and write down the times', 'Report it: 1326, and the bank in writing', 'Tell your friends, so that they are warned'], 'Minutes count for the first one. And there is no reason to be ashamed: it happens to security experts, too.'),
      note(
        'Rules that people can keep',
        'A **policy** says what is allowed. Most have 60 pages, and nobody has read them. A good one fits on one page:',
        said('**With our data**\n1. Lock the screen when you get up.\n2. Every account has its own password, out of the password manager.\n3. No data of customers in private apps, private mail or an AI chat.\n4. New account numbers are always confirmed by phone.\n5. Something strange? Call 204, day and night. **You will not get in trouble for it.**'),
        'The last sentence is the most important one. If people are afraid of punishment, they hide it for three days. And these three days are the expensive ones.',
      ),
      sort('Does this help people to be safe?', { 'Helps': ['A button “report this mail”, and a thank you', 'A password manager for everybody', 'A short example every month'], 'Harms': ['A list on the wall of those who clicked', 'Passwords must change every month', 'A film of three hours once a year'] }, 'Measure how many **report** it, not how many click. One single report within five minutes protects all the others.'),
      pick('A colleague comes to you, pale: “I think I have clicked on something.” What do you say first?', ['“Good that you come at once. What did you see?”', '“How could you!”', '“Write a report until Monday.”', '“Turn off the PC and go home.”'], 'The next one who clicks will hear how you treated this one.'),
    ],
    ['Tricks aim at feelings: authority, hurry, fear, greed, helpfulness, trust.', 'Ask back in another way, on a number that you already have.', 'Never give a code to anybody. Never lend an account to anybody.', 'Scammed? Bank first, then 1326, with screenshots.', 'Rules on one page, and nobody is punished for reporting.'],
    [lure, lure, pick('Somebody pays you 2,000 pesos so that he can use your e-wallet for a week. What are you then?', ['A money mule, and you are breaking the law', 'A good friend', 'A bank', 'Clever'], 'AFASA punishes that, also if you “knew nothing”.')],
  ),

  lesson(
    'The bad day',
    'act calmly in the first hour of an incident, and report it on time',
    [
      note(
        'Six phases',
        steps('**Prepare**: a plan, phone numbers on **paper**, backups, somebody who decides', '**Detect**: is it real? What exactly do we see?', '**Contain**: stop it from spreading', '**Remove**: throw them out, close the hole', '**Recover**: back to normal, step by step, with open eyes', '**Learn**: what do we change?'),
        'The first one happens years before. Whoever begins to look for the phone number at 3 a.m. has already lost an hour.',
      ),
      order('A PC in the office shows: “Your files are locked.” What do you do?', ['Pull out the network cable, Wi-Fi off, but leave the PC on', 'Call the person who decides', 'Write down: time, name of the PC, a photo of the screen', 'Look for other PCs with the same problem', 'Bring back the data from the backup, on a clean machine'], 'Leave it **on**, because in the memory there may be traces, sometimes even the key.'),
      sort('In the first hour: do it, or leave it?', { 'Do it': ['Disconnect from the network', 'Write down every step with the time', 'Save the logs somewhere else'], 'Leave it': ['Quickly reinstall everything', 'Delete the strange files', 'Write to the attackers from your private mail'] }, 'If you clean up at once, you never learn how they came in. And they come back through the same door.'),
      note(
        'Reading the log',
        raw('js', `const log = \`02:11 fail ana 203.0.113.7
02:11 fail ben 203.0.113.7
02:12 fail carla 203.0.113.7
02:12 ok   dodong 203.0.113.7
02:13 read students 4812 dodong
02:15 fail ana 198.51.100.4\`;

const lines = log.split("\\n").map((l) => l.split(/ +/));
const fails = {};
for (const [, what, , from] of lines) if (what === "fail") fails[from] = (fails[from] ?? 0) + 1;

console.log(fails);
console.log(lines.find((l) => l[1] === "ok"));`, { out: `{ '203.0.113.7': 3, '198.51.100.4': 1 }
[ '02:12', 'ok', 'dodong', '203.0.113.7' ]` }),
        'One address, one password, many names. With Dodong it worked. A minute later, 4,812 records of students were read. Now you know **when**, **who**, **from where**, and **what**. This is what everybody will ask you.',
      ),
      value('In this log: how many failed sign-ins came from 203.0.113.7?', 3, 'Ana, Ben, Carla. The fourth one succeeded. One try per name, so that no account gets locked.'),
      note(
        'The clock is ticking: 72 hours',
        'If personal data got into foreign hands, and this can harm people, the Data Privacy Act gives you **72 hours** from the moment you know it, or have good reason to believe it. Then these two must know:',
        table(['Who', 'What'], ['The **NPC**, over its online system', 'what happened, which data, how many people, what you have done'], ['The **people** concerned', 'the same in simple words, and what they can do now']),
        'You do not have to know everything yet. Report what you know, and the **full report** follows within 5 days after that. In December 2026, the NPC asked eleven government agencies to explain why theirs was late.',
        careful('Whoever hides it makes it worse: hiding a breach of sensitive data is a crime of its own, with prison.'),
      ),
      pick('Friday, 4 p.m.: you find out that 800 records with diagnoses have been copied. Until when must the first notice be out?', ['Monday, 4 p.m.', 'In 72 working days', 'When everything is cleared up', 'Friday next week'], '72 hours are 72 hours, also over the weekend.'),
      note(
        'The letter',
        table(['Bad', 'Good'], ['“An incident of a technical nature”', '“On March 3, somebody copied your data from our system.”'], ['“Some data may be affected”', '“Your name, birthday and phone number. **Not** your password.”'], ['“We take security very seriously”', '“Watch out for calls that know your birthday. We will never ask for a code.”'], ['no signature', '“Questions? Maria Reyes, 0917 …, until 10 p.m.”']),
        'People forgive that something happened. They do not forgive that they had to hear it from somebody else.',
      ),
      pick('The attackers want 2 million pesos for the key. What speaks against paying?', ['Nobody knows whether they give the key, and you finance the next attack', 'Nothing, it is the fastest way', 'It is too cheap', 'They only take cash'], 'Many who paid did not get everything back, and were attacked again. The real answer was made months ago: the offline backup.'),
      note(
        'One week later',
        'Everybody sits together, with coffee. Not: who is to blame? But: **what** made it possible?',
        said('**Timeline:** 02:11 to 07:40, more than five hours until somebody noticed.\n**What helped:** the backup from midnight.\n**What was missing:** limits for tries, an alarm, a second factor for Dodong.\n**What we change:** second factor for everybody, until Friday, Carla. Alarm at 20 failed sign-ins, until Monday, Ben.'),
        'With name and date, as in every good minutes. Otherwise you will sit there again in a year, with the same coffee.',
      ),
      match('Which measure would have stopped it?', { 'One password for many names': 'Limit the tries per address', 'The password was enough': 'A second factor', 'One account can read 4,812 records': 'Least privilege, and a limit', 'Five hours unnoticed': 'An alarm' }, 'Four layers, and each one alone would have been enough. The attacker needs all doors open. You only need one that is closed.'),
    ],
    ['Prepare, detect, contain, remove, recover, learn.', 'Off the network, but leave it on. Write down everything.', '72 hours for the NPC and for the people, the full report within 5 days.', 'Honest, concrete, with a name and a phone number.', 'Afterwards: what made it possible, not who.'],
    [phase, phase, value('Within how many hours must a breach that can harm people be reported to the NPC?', 72, 'From knowing it, or from having good reason to believe it.')],
  ),

  lab(
    '2 a.m., your phone rings',
    'You are on duty this week. Eight decisions, and no coffee.',
    note('The message', said('**ALARM 02:14** · 612 failed sign-ins in 3 minutes, from 1 address\n**ALARM 02:16** · user `registrar2` signed in from a new country\n**ALARM 02:17** · export of the table students started')),
    order('What do you do first?', ['Lock the account registrar2, and end its sessions', 'Stop the export', 'Call Ma’am Reyes, she decides from here on', 'Save the logs', 'Write down the times so far'], 'First stop the bleeding. The first two take one minute together.'),
    pick('How did they probably get in?', ['They tried one common password with many names, and it fitted once', 'They were lucky and guessed the first time', 'The server was too slow', 'Through the printer'], '612 tries, then a success. This is called password spraying, and a second factor would have ended it.'),
    prints('js', `const log = ["fail a", "fail b", "ok registrar2", "read 1200", "read 1200", "stop 640"];

const copied = log
  .filter((l) => /^(read|stop)/.test(l))
  .reduce((sum, l) => sum + Number(l.split(" ")[1]), 0);

console.log(copied);`, '3040', ['2400', '1200', '4', 'NaN'], '1,200 + 1,200 + 640. So 3,040 records are out. You need this number for the report.', 'How many records were copied before you stopped it?'),
    pick('Which data are in the table: name, birthday, address, and the religion for the canteen. What does the religion change?', ['It is sensitive personal information. This must be reported for sure', 'Nothing', 'It makes it less bad', 'Only the canteen must be told'], 'And a second question for the review: does the canteen really need the religion, or only “no pork”?'),
    value('You noticed it on Tuesday at 2:14 a.m. Until which day must the notice be out? One word.', ['Friday'], '72 hours are three days: Friday, 2:14 a.m. So better on Thursday.'),
    pick('A journalist calls at 8 a.m.: “Is it true that all grades are on the internet?” What do you say?', ['“Please talk to Ma’am Reyes, she speaks for us.” And tell her at once', '“Yes, it is terrible.”', '“No comment, there was nothing.”', '“Only a few.”'], 'One person speaks, with facts that are certain. Lies come out, and guesses become headlines.'),
    sort('What goes into the letter to the students?', { Yes: ['Which data of yours were copied', 'What you can do now', 'Whom you can ask'], No: ['The name of the colleague whose password it was', 'The version of our server', 'That we are certified'] }, 'Nobody is put on the wall. And no hints for the next attacker.'),
    match('For the review: who changes what?', { 'One password was enough': 'Second factor, for all staff first', '612 tries were possible': '10 per minute and address, then wait', 'One account could export everything': 'Exports need a second person', 'The password was Summer2026': 'Compare with the list of stolen ones' }, 'With a name and a date behind each one. Good night.'),
  ),

  project(
    'Aling Nena goes online',
    'Her shop has a website now, built by a cousin over a weekend. You make it safe, hole by hole.',
    note(
      'What you find',
      said('“It works, so please do not break anything”, says Aling Nena. The cousin has shown her everything, and is now in Dubai.'),
      'You make a list first, and only then you begin. What is the worst?',
    ),
    order('Sort the list: which one do you repair first?', ['The search glues text into the SQL, and the site is online', 'Every signed-in customer can open every order', 'Passwords are hashed with MD5', 'A header is missing'], 'How likely times how bad. The first one gives a stranger everything, today. The last one only helps if something else fails, too.'),
    fillraw('Hole 1: the search.', 'js', `import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE products (name TEXT, cost INT); INSERT INTO products VALUES ('Soap', 20), ('Rice', 48)");

const search = (text) =>
  db.prepare("SELECT name FROM products WHERE name [[LIKE ?|LIKE '%text%'|= text]]").all("%" + text + "%");

console.log(search("oa").map((p) => p.name));
console.log(search("' OR 1=1 --").length);`, 'The percent signs belong to the **value**, not to the question. Then LIKE works with a placeholder, too.', { out: `[ 'Soap' ]
0` }),
    fillraw('Hole 2: everybody can open every order.', 'js', `const orders = [
  { id: 1, owner: "ben", total: 120 },
  { id: 2, owner: "ana", total: 890 },
];

const open = (user, id) =>
  orders.find((o) => o.id === id [[&&|‖‖]] o.[[owner|id|total]] === user) ?? "404";

console.log(open("ben", 1).total);
console.log(open("ben", 2));`, 'Put the check into the **question** itself. Then nobody can forget it afterwards.', { out: `120
404` }),
    fillraw('Hole 3: the price comes from the browser.', 'js', `const shelf = { soap: 20, rice: 48 };

function total(cart) {
  let sum = 0;
  for (const { item, qty, price } of cart) {
    if (!Number.isInteger(qty) || qty [[<|>|===]] 1) throw new Error("bad quantity");
    sum += [[shelf[item]|price|1]] * qty;
  }
  return sum;
}

console.log(total([{ item: "rice", qty: 2, price: 1 }]));
try { total([{ item: "soap", qty: -3, price: 20 }]); } catch (e) { console.log(e.message); }`, 'Believe the browser which product and how many, and check even that. With −3 pieces of soap, the shop would have owed him 60 pesos.', { out: `96
bad quantity` }),
    pick('Hole 4: the passwords. 340 customers, all with MD5. You do not know the passwords. How do you get to a slow hash?', ['When somebody signs in the next time, check the old hash, and store a new slow one. After half a year, the rest gets a reset', 'Calculate the passwords back', 'Delete all customers', 'Hash the word MD5'], 'Even better: wrap the old ones right now, slow(md5(password)), so that no fast one remains in the table, and unwrap them at the next sign-in.'),
    fillraw('Hole 5: comments under the products.', 'js', `const signs = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
const escape = (t) => t.replace(/[&<>]/g, (c) => signs[c]);

const comment = "<img src=x> Good rice & cheap";

console.log("<li>" + [[escape(comment)|comment|signs]] + "</li>");`, 'The cousin had a list of forbidden words instead. There were 200 of them, and it was still not complete.', { out: '<li>&lt;img src=x&gt; Good rice &amp; cheap</li>' }),
    match('Hole 6: the settings on the server.', { 'DEBUG=true': 'Turn it off, show an error with a number', 'Password of the database: nena': 'A long random one, out of the environment', 'Port 3306 open to the world': 'Only from the own server', '/backup.zip in the web folder': 'Move it away, and count it as stolen' }, 'The last one has been online for a month. Look into the log: did somebody download it? If yes, the 72 hours begin now.'),
    value('The backup had 340 customers with name, phone and address. The log says: 2 downloads, on Sunday at 10 p.m., from abroad. You find this out on Monday at 9 a.m. How many hours do you have for the notice?', 72, 'From when you **know** it: until Thursday, 9 a.m.'),
    sort('Aling Nena asks: “What do I have to do myself?”', { 'Every day, or every week': ['Take the second factor when signing in', 'Never read a code to anybody', 'Take the backup disk home on Friday'], 'Somebody else does it': ['Install updates on the server', 'Scan the test page with ZAP', 'Read the log'] }, 'Three things she can remember. If you give her twenty, she does none.'),
    note(
      'What you leave behind',
      steps('A page with the six holes, before and after', 'A test for each one, so that they do not come back', 'Automatic updates, a backup every night, one disk at home', 'One page next to the cash register: three rules, and your phone number', 'A date in three months: restore the backup, scan again'),
      key('Now take one of your own old projects, on your own PC, and look for these six holes. You will find at least two. Everybody does.'),
    ),
  ),
];
