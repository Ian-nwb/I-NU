/** Systems Integration and Architecture, first half: shapes of systems, HTTP, APIs, who may call, and calls the other way around. */
import { sequence } from './draw.ts';
import { api, belt } from './toys/sys.ts';
import { careful, fillraw, graph, int, key, lesson, list, match, note, one, order, pick, raw, said, sort, steps, table, tryit, value, type Maker } from './types.ts';

const wires: Maker = (r) => {
  const n = int(r, 4, 14);
  return r() < 0.5
    ? value(`${n} systems, and each one talks to each other one directly. How many connections are that?`, (n * (n - 1)) / 2, `${n} × ${n - 1} / 2 = ${(n * (n - 1)) / 2}. And each one breaks on its own day.`)
    : value(`${n} systems, and all of them talk only to one hub in the middle. How many connections are that?`, n, `One for each: ${n}. Directly it would be ${(n * (n - 1)) / 2}.`);
};
const STATUS = [
  ['The order was made', 201, [200, 204, 302]],
  ['It is deleted, and there is nothing to say', 204, [201, 404, 410]],
  ['The body is not even valid JSON', 400, [422, 500, 401]],
  ['No token was sent', 401, [403, 400, 404]],
  ['The token is fine, but this student may not see the salaries', 403, [401, 404, 500]],
  ['There is no order 77', 404, [204, 400, 500]],
  ['The seat was just taken by somebody else', 409, [404, 403, 500]],
  ['The JSON is fine, but the year is −3', 422, [400, 500, 409]],
  ['This client asks 500 times per second', 429, [503, 403, 400]],
  ['A bug in the server: something was null', 500, [400, 404, 422]],
  ['The server is overloaded, and says so', 503, [429, 404, 500]],
] as const;
const status: Maker = (r) => {
  const [text, right, wrong] = one(r, STATUS);
  return pick(`${text}. Which status fits?`, [right, ...wrong].map(String), `${right}. ${right < 300 ? 'Everything with 2 is good news.' : right < 500 ? 'Everything with 4 means: you, the caller, have to change something.' : 'Everything with 5 means: the server has a problem, you may try again later.'}`);
};
const pages: Maker = (r) => {
  const [per, all] = [one(r, [20, 25, 50]), int(r, 12, 40) * 10 + int(r, 1, 9)];
  return value(`An API gives ${per} entries per page, and there are ${all}. How many calls do you need for all of them?`, Math.ceil(all / per), `${all} / ${per} = ${(all / per).toFixed(2)}, rounded up: ${Math.ceil(all / per)}. The last page is not full.`);
};
const money: Maker = (r) => {
  const p = int(r, 20, 900) * 5 + one(r, [0.25, 0.5, 0.75]);
  return value(`The API wants amounts in centavos, as a whole number. What do you send for ₱${p.toLocaleString('en', { minimumFractionDigits: 2 })}?`, Math.round(p * 100), `× 100: ${Math.round(p * 100)}. No point, no comma, no rounding errors. If you forget the 100, the customer pays one hundredth.`);
};
const waiting: Maker = (r) => {
  const [inn, w, per] = [int(r, 5, 9) * 10, int(r, 2, 4), 10];
  const min = one(r, [10, 15, 20]);
  const left = (inn - w * per) * min;
  return left > 0 ? value(`${inn} orders arrive per minute, and ${w} workers do ${per} each. How many orders are waiting after ${min} minutes?`, left, `Every minute ${inn} − ${w * per} = ${inn - w * per} are left over. Times ${min}: ${left}.`) : value(`${w} workers do ${per} orders per minute each. How many per minute is that together?`, w * per, `${w} × ${per} = ${w * per}.`);
};

export const SIA1 = [
  lesson(
    'Systems that were never meant to meet',
    'say what integration costs, and choose one of the four ways to connect two systems',
    [
      note(
        'Five islands',
        'A school has a program for enrollment, one for payments, one for the library, one for grades, and one for salaries. Each one was bought in another year, from another company. Each one works. And Ma’am Letty types the name of every new student five times.',
        graph([['e', 'Enrollment', 0, 0, 'blue'], ['p', 'Payments', 1, 0, 'gold'], ['l', 'Library', 2, 0, 'blue'], ['g', 'Grades', 0, 1, 'blue'], ['s', 'Salaries', 1, 1, 'gold'], ['h', 'Ma’am Letty', 2, 1, 'round']], []),
        'In March, “Dela Cruz” is spelled in three different ways. Somebody has paid, but the library still blocks him. **Integration** means: the systems tell each other, and Ma’am Letty can do something that needs a human.',
        key('Most systems in the world are not built new. They are connected. This is what companies pay for.'),
      ),
      note(
        'How many wires?',
        'If every system talks directly to every other one, it gets out of hand very fast:',
        raw('txt', `systems   connections = n x (n - 1) / 2

   3                3
   5               10
  10               45
  20              190`),
        'And if one of them changes, all its neighbors break. With something in the **middle**, each system needs only one connection. But then the middle must never fail. You see: there is no free lunch, only trades.',
      ),
      value('Eight systems, each one connected with each other one. How many connections?', 28, '8 × 7 / 2 = 28. With a hub it would be 8.'),
      note(
        'Four ways to connect two systems',
        table(['Way', 'Like', 'Good', 'Bad'], ['**File**', 'a letter, every night', 'simple, works with everything', 'one day old'], ['**Shared database**', 'one fridge for all', 'always fresh', 'whoever moves a shelf breaks it for all'], ['**Call** (API)', 'a phone call', 'an answer right now', 'the other one must be awake'], ['**Message**', 'a note on the board', 'nobody has to wait', 'the answer comes later, somehow']),
        'None of them is the best. The question is: how **fresh** must it be, and what happens if the other side is **down**?',
      ),
      match('Which way fits?', { 'Salaries go to the bank, once a month': 'File', 'Is this card good for 500 pesos, now?': 'Call', 'Somebody has enrolled, and four systems want to know': 'Message', 'Two old programs of the same office, and no money': 'Shared database' }, 'The last one is what everybody does first, and regrets later.'),
      pick('Two systems write into the same table. After an update of the first one, the second one crashes. Why?', ['The table was a secret promise: nobody knew that somebody else depends on it', 'Databases do not like two programs', 'The update was too big', 'The second one has a virus'], 'With an API you can change everything behind it, as long as the answers stay the same. A shared table has no “behind”.'),
      note(
        'What is architecture?',
        'Everything that is **expensive to change later**. The color of a button is not architecture. Which system owns the names of the students is.',
        'You never get everything at once. So write down what matters most **here**:',
        table(['Quality', 'Question'], ['Speed', 'how long may a click take?'], ['Availability', 'what happens at 3 a.m.?'], ['Security', 'what must never leak?'], ['Easy to change', 'how long until a new rule is live?'], ['Cost', 'who pays for the servers in July?']),
        'More of one mostly means less of another. A system in three countries never sleeps, and costs three times as much.',
      ),
      note(
        'Write down why',
        'In two years somebody asks: “Who has built it like this?” And it was you, and you do not remember. So for each big decision write one page, an **ADR**, architecture decision record:',
        said('**7. Payments are sent as messages, not as calls**\n**Situation:** The payment company is down about twice a month. Then nobody could enroll.\n**Decision:** Enrollment puts a message into a queue, and goes on.\n**Consequences:** Nobody waits anymore. But “paid” may appear some seconds later, and the screen has to say so.\n**Not taken:** calling directly, because then we are only as good as the weakest one.'),
        'The most valuable line is the last one: what you did **not** do, and why.',
      ),
      sort('Is it architecture?', { Yes: ['Which system is the master for the addresses', 'Everything runs in one database', 'Services talk over messages'], No: ['The button is blue', 'A variable is called `x`'] }, 'Ask: what does it cost to change it in two years? One hour, or one year?'),
    ],
    ['Integration: systems tell each other, so people do not have to type it again.', 'Directly: n × (n − 1) / 2 connections. With a hub: n.', 'File, shared database, call, message.', 'Architecture is what is expensive to change later.', 'Write down the decision, the reason, and what you did not choose.'],
    [wires, wires, pick('What does an ADR hold?', ['A decision, its reason, and its consequences', 'The addresses of all routers', 'All bugs of a program', 'The source code'], 'Architecture decision record. One page, kept forever.')],
  ),

  lesson(
    'Shapes of systems',
    'draw the common shapes, and pick the simplest one that is enough',
    [
      note(
        'Layers',
        'The oldest shape, and still the most common one. Each layer only knows the one **below** it.',
        graph([['u', 'Screens---what people see', 0, 0, 'blue'], ['l', 'Rules---what is allowed', 0, 1, 'gold'], ['d', 'Data---how it is stored', 0, 2, 'blue'], ['b', 'Database', 0, 3, 'db']], [['u', 'l'], ['l', 'd'], ['d', 'b']]),
        'The rule “no enrollment without payment” stands in the **middle**, only once. Whether it is asked by a website, an app or a nightly program makes no difference. If you find SQL in a button, somebody has skipped the layers.',
      ),
      pick('The rule “at most 24 units” is checked in the website. Now there is an app, too. What happens?', ['The app allows 30 units, unless somebody builds the rule a second time', 'Nothing, rules are inherited', 'The website gets slower', 'The app checks the website'], 'Rules belong into the layer that everybody has to go through. The screen may **also** check, but only to be friendly.'),
      note(
        'The monolith is not a swear word',
        'One program, one database, one thing to start. That is a **monolith**. It has a bad name, and is mostly the right choice.',
        table(['Monolith', ''], ['one command starts everything', 'good'], ['a change over three areas is one commit', 'good'], ['a transaction covers everything', 'very good'], ['one bug can bring all of it down', 'bad'], ['with 100 programmers, everybody steps on everybody', 'bad']),
        'The modern form is the **modular monolith**: inside there are clean rooms with doors. The module “payments” may only be entered through its door, and nobody reaches into its tables. If one day it really has to move out, it can.',
      ),
      note(
        'Many small ones, and events',
        table(['Shape', 'Idea'], ['**Microservices**', 'many small programs, each with its own database and its own team'], ['**Event driven**', '“somebody has enrolled” is called into the room, and whoever cares reacts'], ['**Serverless**', 'only functions. The cloud starts them when needed, and you pay per call'], ['**Plug-ins**', 'a small core, and others add to it. Like VS Code']),
        'They are often mixed. A modular monolith that sends events, and calls a serverless function for the pictures, is a very normal company.',
      ),
      match('Which shape is it?', { 'One program, one database, clean doors inside': 'Modular monolith', '40 teams, 200 programs, each with its own database': 'Micro\u00adservices', '“Order paid” is announced, five others react': 'Event driven', 'A function that makes small pictures, 300 times per day': 'Serverless' }, 'Never begin with the second one. How you get there, and whether you should, comes later.'),
      note(
        'Conway’s law',
        'In 1968 Melvin Conway noticed: a system always looks like the **organization** that builds it. If three teams build a compiler, it gets three phases.',
        'So if the team for the app and the team for the server do not talk to each other, the API between them will be terrible. And if you want a different architecture, you often have to move people, not code.',
      ),
      pick('A start-up with three programmers asks: 25 microservices, like the big ones?', ['No: one program, with clean modules', 'Yes, then they are ready when they get big', 'Yes, eight services per person is normal', 'No, better no server at all'], 'The big ones have thousands of programmers. Three people with 25 services only maintain the connections between them.'),
      note(
        'Draw it so that others understand',
        'Many diagrams are only understood by the one who drew them. Draw **several**, from far to near, and never everything in one:',
        steps('**Context**: our system as one box, around it the people and the other systems', '**Containers**: the box opened: website, app, server, database, queue', '**Components**: one of them opened: the modules inside', 'Code: nobody draws this, the editor shows it'),
        'This is called the **C4 model**. On each arrow you write **what** flows: “enrollment, JSON over HTTPS”. An arrow without words means nothing.',
        graph([['s', 'Student', 0, 0, 'round'], ['e', 'Enrollment---our system', 0, 1, 'gold'], ['p', 'Payment company', 1, 1], ['m', 'E-mail service', 1, 2]], [['s', 'e', 'enrolls'], ['e', 'p'], ['e', 'm']], 'A context diagram. The boss understands it, too'),
      ),
      order('From far to near: how do you explain a system to a new colleague?', ['Who uses it, and with which other systems does it talk?', 'Which programs and databases is it made of?', 'Which modules are in the server?', 'What does this class do?'], 'Whoever begins with the class has lost everybody after two minutes.'),
    ],
    ['Layers: each one only knows the one below.', 'Rules stand in the middle, only once.', 'A monolith with clean modules is mostly right.', 'A system looks like the organization that builds it.', 'Draw from far to near, and write on every arrow what flows.'],
    [pick('What is a modular monolith?', ['One program with clean borders inside', 'Many programs with one database', 'A program without modules', 'A very old system'], 'One thing to start, but nobody reaches into the drawers of the neighbor.'), pick('What does Conway’s law say?', ['Systems look like the organization that builds them', 'Computers double their speed every two years', 'Every system gets slower', 'Nine women cannot have a baby in one month'], 'So the org chart is a part of the architecture.')],
  ),

  lesson(
    'HTTP and REST: the common language',
    'read and write calls between systems, and choose the right method and status',
    [
      note(
        'Things, not actions',
        'You know HTTP from Web Systems. Between programs it is the same, only that the answer is **JSON** instead of a page. **REST** is a style for it: addresses are **things**, and the method says what you want to do with them.',
        table(['Instead of', 'Better'], ['`/getStudent?id=7`', '`GET /students/7`'], ['`/createStudent`', '`POST /students`'], ['`/student_delete/7`', '`DELETE /students/7`']),
        'So whoever knows one part of the API can guess the rest.',
        api,
      ),
      match('Which call is it?', { 'All students of the third year': 'GET /students?year=3', 'Enroll a new student': 'POST /students', 'Correct only the name of student 7': 'PATCH /students/7', 'Student 7 has left': 'DELETE /students/7' }, 'The address says who or what. The method says what happens.'),
      note(
        'Safe, and safe to repeat',
        'The network is cut. Did your call arrive? You do not know. May you send it **again**?',
        table(['Method', 'Changes something?', 'Twice is like once?'], ['GET', 'no', 'yes'], ['PUT (replace)', 'yes', 'yes'], ['DELETE', 'yes', 'yes'], ['PATCH', 'yes', 'depends'], ['**POST**', 'yes', '**no!**']),
        'The second column is called **safe**, the third one **idempotent**. “Set the light to on” is idempotent, “press the switch” is not.',
        careful('POST /payments sent twice is paid twice. How to prevent this comes in the class about failures.'),
      ),
      pick('Which one is idempotent?', ['Set the balance to 500', 'Add 500 to the balance', 'Send an e-mail', 'Create a new order'], 'Whether you do it once or five times, it is 500 afterwards.'),
      note(
        'The answer in three digits',
        table(['Range', 'Says'], ['**2xx**', 'worked. 200 here it is, 201 made, 202 accepted, I do it later, 204 done, nothing to say'], ['**3xx**', 'look somewhere else'], ['**4xx**', '**you** have to change something: 400, 401, 403, 404, 409, 422, 429'], ['**5xx**', '**I** have a problem: 500, 502, 503, 504']),
        'For a program this is the most important part of the answer. After 5xx it may try again. After 4xx it should not: the same wrong call stays wrong.',
        careful('The worst APIs answer `200 OK` with `{ "error": "not found" }` in it. Every program believes that everything is fine.'),
      ),
      sort('Try again later, or change something first?', { 'Try again later': ['503 Service Unavailable', '504 Gateway Timeout', '429 Too Many Requests'], 'Change something first': ['400 Bad Request', '401 Unauthorized', '422 Unprocessable Content'] }, '429 is the exception among the fours: the call is fine, it was only too fast. The header `Retry-After` says how long to wait.'),
      note(
        'The headers',
        raw('txt', `POST /enrollments HTTP/1.1
Host: api.school.example
Authorization: Bearer eyJhbGci...
Content-Type: application/json
Accept: application/json

{ "student": 7, "subject": "SIA" }`),
        table(['Header', 'Says'], ['`Authorization`', 'who I am'], ['`Content-Type`', 'what I am **sending**'], ['`Accept`', 'what I would like to **get**'], ['`Cache-Control`', 'how long the answer may be kept']),
        '**Stateless** means: every call brings along everything that is needed. The server does not remember the one before. So ten equal servers can stand next to each other, and it does not matter which one answers.',
      ),
      note(
        'The same in JavaScript',
        raw('js', `// a small stand-in for the network
const fetch = async (url, o) => ({
  ok: true, status: 201,
  json: async () => ({ id: 41, ...JSON.parse(o.body) }),
});

const res = await fetch("/enrollments", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ student: 7, subject: "SIA" }),
});
if (!res.ok) throw new Error("Failed: " + res.status);
const made = await res.json();
console.log(res.status, made.id, made.subject);`, { out: '201 41 SIA' }),
        '`fetch` only fails by itself if the network is gone. For a 404 or a 500 you have to look at `res.ok`. This is forgotten in every second program.',
      ),
      fillraw('Complete the call, and do not forget the check.', 'js', `const fetch = async (url, o) => {      // a stand-in for the network
  const fine = o.method === "POST" && o.headers["Content-Type"] === "application/json";
  const status = !fine ? 400 : JSON.parse(o.body).student === 7 ? 201 : 409;
  return { ok: status < 400, status, json: async () => ({ id: 41 }) };
};

async function enroll(student, subject) {
  const res = await fetch("/enrollments", {
    method: "[[POST|GET|DELETE]]",
    headers: { "Content-Type": "[[application/json|text/html|image/png]]" },
    body: [[JSON.stringify|JSON.parse|String]]({ student, subject }),
  });
  if (![[res.ok|res.json|res.body]]) return "Not enrolled: " + res.status;
  return (await res.json()).id;
}
console.log(await enroll(7, "SIA"));
console.log(await enroll(8, "SIA"));`, '409 means conflict: perhaps the last seat was just taken. For a person you translate that into a sentence.', { out: '41\nNot enrolled: 409' }),
    ],
    ['Addresses are things, methods are actions.', 'GET is safe. GET, PUT and DELETE may be repeated, POST may not.', '4xx: change something. 5xx: try again later.', 'Stateless: every call brings along everything.', 'fetch does not fail at 404. Check res.ok.'],
    [status, status, status],
  ),

  lesson(
    'Designing an API that people like',
    'write an API that others can use without calling you',
    [
      note(
        'An API is a promise',
        'As soon as somebody uses it, you cannot simply change it anymore. So think first, and write it down **before** you program.',
        table(['Rule', 'Example'], ['Plural nouns', '`/students`, `/payments`'], ['Small letters, hyphens', '`/exam-results`'], ['What belongs to something', '`/students/7/grades`'], ['Not deeper than two levels', 'not `/schools/1/years/3/students/7/grades/2`'], ['Filter with a question mark', '`/students?year=3&sort=name`']),
        'And above all: always the **same**. If it is called `created_at` once and `dateCreated` another time, everyone curses you.',
      ),
      fillraw('The address for the grades of student 7, in the second term, sorted by subject.', 'txt', 'GET /[[students|getStudents|student_list]]/7/[[grades|showGrades|grade.php]]?term=2&[[sort|WHERE|delete]]=subject', 'Things as nouns, filters behind the question mark.'),
      note(
        'What goes over the wire',
        raw('json', `{
  "id": "enr_41",
  "student": { "id": 7, "name": "Ana Reyes" },
  "status": "paid",
  "amount": 1250050,
  "currency": "PHP",
  "created_at": "2027-06-03T08:15:00+08:00"
}`),
        table(['Thing', 'How', 'Why'], ['Money', 'whole number, in centavos', '0.1 + 0.2 is not 0.3'], ['Time', 'ISO 8601, with time zone', '03/06/2027: June or March?'], ['Lists of choices', 'words: `"paid"`', 'nobody knows what 3 means'], ['Phone, ZIP code', 'text', 'a leading 0 would be gone']),
      ),
      value('The API wants amounts in centavos, as a whole number. What do you send for ₱349.50?', 34950, '349.50 × 100 = 34950. If you forget the 100, the customer pays ₱3.50, and tells all his friends.'),
      note(
        'Not everything at once',
        'Forty thousand students in one answer? Give them out in **pages**.',
        raw('json', `GET /students?limit=50&after=stu_050

{
  "data": [ ... 50 students ... ],
  "next": "/students?limit=50&after=stu_100"
}`),
        table(['Way', 'Good', 'Bad'], ['`page=3`', 'simple, you can jump', 'if somebody is added in the meantime, one appears twice or never'], ['`after=stu_100`', 'always correct, always fast', 'only forward']),
        'The second one is called **cursor**. For an export it is the only right one.',
      ),
      pick('You fetch all orders with `page=1`, `page=2` … Meanwhile, new orders come in at the top. What happens?', ['Some orders appear twice, because everything moves down by one', 'Nothing, pages are fixed', 'The server crashes', 'New orders are not saved'], 'The last one of page 1 is now the first one of page 2. With a cursor that cannot happen.'),
      note(
        'Mistakes that help',
        'An error message is for the programmer at 11 p.m. Tell him **what**, **where**, and how to repair it.',
        raw('json', `422 Unprocessable Content

{
  "type": "https://api.school.example/errors/invalid",
  "title": "The enrollment is not valid",
  "errors": [
    { "field": "units", "message": "at most 24, got 30" },
    { "field": "term", "message": "is missing" }
  ],
  "trace": "a81f3c"
}`),
        list('All mistakes at once, not one after the other', 'The same form for every error of the API. There is even a standard for it: problem details, RFC 9457', 'A number for the log, here `trace`, so that you find the case', 'Never the text of the database error. It tells attackers how your tables are called'),
      ),
      note(
        'Changing without breaking',
        table(['Change', 'Breaks others?'], ['a new field in the answer', 'no'], ['a new address', 'no'], ['a new field in the question, **optional**', 'no'], ['renaming or removing a field', '**yes**'], ['a number becomes a text', '**yes**'], ['a new field that is **required**', '**yes**']),
        'If you really have to break something: a new version, `/v2/students`, and the old one lives on for a while. Say **until when**, and look in the log who still uses it.',
        'For those who **read** an API: ignore fields that you do not know. Then the first three changes never hurt you.',
      ),
      sort('Does it break the programs of the others?', { Breaks: ['`name` is now called `full_name`', '`amount` is now a text', '`email` is required now'], 'Does not break': ['There is a new field `nickname` in the answer', 'There is a new address `/v1/rooms`'] }, 'Adding is easy, taking away is hard. So be careful with what you promise.'),
      note(
        'The description that programs can read',
        '**OpenAPI** is a file that describes the whole API. Out of it come: a website to try it out, code for the callers, and tests.',
        raw('yaml', `paths:
  /students/{id}:
    get:
      summary: One student
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: integer }
      responses:
        "200": { description: The student }
        "404": { description: No such student }`, { file: 'openapi.yaml' }),
        'The best order: first this file, then both sides read it and nod, and **then** both begin to program, at the same time.',
      ),
    ],
    ['Plural nouns, always the same names, not too deep.', 'Money in centavos, time with a time zone, choices as words.', 'Pages with a cursor.', 'Errors: what, where, how to repair it, and all at once.', 'Adding does not break, renaming does.'],
    [money, pages, pages, pick('How do you send a date in an API?', ['2027-06-03T08:15:00+08:00', '06/03/27', 'June 3rd', '3.6.2027, in the morning'], 'ISO 8601 with the time zone. Everybody in the world reads it in the same way, also a sort function.')],
  ),

  lesson(
    'Who may call? Keys, tokens, OAuth',
    'protect an API, and let an app act for somebody without ever seeing the password',
    [
      note(
        'Two different questions',
        table(['Question', 'Called', 'If not'], ['**Who** are you?', 'authentication', '401'], ['What **may** you do?', 'authorization', '403']),
        'The guard at the gate looks at your ID: that is the first one. Whether you may enter the server room is the second one.',
        'The simplest way for programs is an **API key**: a long random text that is sent along. It says which **program** is calling, not which person.',
        raw('txt', `GET /payments HTTP/1.1
Authorization: Bearer sk_live_9f3kq...`),
        careful('A key is money. It never goes into the code, not into Git, and not into a mobile app: everybody can unpack an app. It belongs into an environment variable on the **server**.'),
      ),
      pick('You have pushed a live key to a public repository, and deleted it with the next commit after one minute. Is that enough?', ['No. Make a new key at once, and lock the old one', 'Yes, it is gone', 'Yes, if nobody has starred the repository', 'Only if the repository is small'], 'Git remembers everything, and robots read every public commit within seconds.'),
      note(
        'The problem with the password',
        'An app wants to put your exam dates into your Google calendar. Does it need your Google **password**, then? It could read all your mails with it. And you could never take it back without changing the password.',
        '**OAuth 2** solves this like a hotel: at the reception you show your ID, and get a **card**. The card opens only your room, only until noon, and the room never sees your ID.',
        table(['At the hotel', 'In OAuth'], ['the ID', 'your password, only shown to Google'], ['the reception', 'authorization server'], ['the card', '**access token**, works for an hour or so'], ['“only room 305”', '**scope**: `calendar.events`'], ['extending at the reception', '**refresh token**']),
      ),
      note(
        'The dance, step by step',
        sequence(['You', 'App', 'Google'], [[0, 1, 'connect my calendar'], [1, 0, 'go to Google, please', 'dash'], [0, 2, 'password, and: yes, only the calendar'], [2, 0, 'here is a code', 'dash'], [0, 1, 'the code'], [1, 2, 'code + my own secret'], [2, 1, 'access token', 'dash'], [1, 2, 'new event, with token']]),
        'Why the detour with the **code**? It travels through the address bar, where others may look over your shoulder. Alone it is worth nothing: only the app, with its own secret, can exchange it for a token.',
        'Apps on a phone cannot keep a secret. They make up a new one for each sign-in. That is **PKCE** (say “pixy”), and today everybody should use it.',
      ),
      order('An app gets access to your calendar. In which order?', ['The app sends you to Google', 'You sign in there, and say yes', 'Google sends you back with a code', 'The app exchanges the code for a token', 'The app calls the calendar with the token'], 'In none of these steps did the app see your password.'),
      match('What is what?', { Scope: 'What the token may be used for', 'Access token': 'The card, valid for a short time', 'Refresh token': 'With it the app gets a new card', 'Client secret': 'With it the app proves that it is itself' }, 'If the access token is stolen, the thief has one hour. If the refresh token is stolen, he has much longer. So it is kept on the server.'),
      note(
        'What is inside a token?',
        'Often it is a **JWT**: three parts, separated by dots. The middle one is only packed as Base64, **not** encrypted. Everybody can read it.',
        raw('js', `const part = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
const token = part({ alg: "HS256" }) + "." +
  part({ sub: "7", role: "student", exp: 1812345600 }) + ".signature";

const middle = token.split(".")[1];
console.log(JSON.parse(Buffer.from(middle, "base64url").toString()));`, { out: "{ sub: '7', role: 'student', exp: 1812345600 }" }),
        'The third part is the **signature**. If somebody changes `student` into `admin`, it does not fit anymore. So: read yes, change no.',
        list('Check the signature **every time**, and the time of expiry', 'Nothing secret into the middle part', 'A signed token cannot be taken back easily. That is why it lives only for minutes'),
      ),
      pick('In a JWT you change `"role": "student"` into `"admin"` and send it. What does a properly built server do?', ['The signature does not fit: 401', 'You are admin now', 'It asks for your password', 'It does not notice until tomorrow'], 'Famous mistakes: servers that did not check the signature, or accepted `alg: none`. That was a master key for everything.'),
      note(
        'Program to program, and not too fast',
        'If no human is there, for example at the nightly transfer, there is the short form, **client credentials**: the program shows its ID and secret, and gets a token.',
        'And every API needs a **limit**, also for friends. Otherwise the wrong loop of a trainee brings down everything:',
        raw('txt', `HTTP/1.1 429 Too Many Requests
Retry-After: 30
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0`),
        'Whoever calls must obey it: wait 30 seconds, and not knock again at once.',
      ),
      sort('Where may it be stored?', { 'On the server, in the environment': ['The secret key of the payment company', 'The client secret'], 'In the app, no problem': ['The address of the API', 'The public key of the payment company'] }, 'Public keys are made to be seen: with them one can only start something, not take money out.'),
    ],
    ['401: who are you? 403: you may not.', 'Secrets live on the server, in the environment, never in Git or in an app.', 'OAuth gives an app a card for one room, for a short time.', 'A JWT can be read by all, but not changed: check the signature.', '429: wait as long as Retry-After says.'],
    [pick('What does an app with the scope `calendar.read` get to do?', ['Read the calendar, nothing else', 'Read mails', 'Change the password', 'Delete events'], 'Ask only for the scopes that you need. People read the list, and run away if it is long.'), pick('Which status: the token is valid, but only for another role?', ['403', '401', '404', '500'], 'We know who you are. You just may not.')],
  ),

  lesson(
    'Webhooks: do not call us, we call you',
    'receive a message from another system, and be sure that it is real',
    [
      note(
        'Are we there yet?',
        'You wait for a payment. You could ask the payment company every five seconds: “Is it there? And now? And now?” That is **polling**. With 1,000 open orders this is 200 useless calls per second.',
        'Better: you give them an address of **yours**, and they call when something has happened. That is a **webhook**.',
        sequence(['Shop', 'Pay company'], [[0, 1, 'make a payment for order 88'], [1, 0, 'ok, waiting for the customer', 'dash'], [1, 1, 'customer pays, minutes later'], [1, 0, 'POST /webhooks/pay  "paid"'], [0, 1, '200', 'dash']]),
      ),
      value('1,000 open orders, and for each one you ask every 5 seconds. How many calls per second are that?', 200, '1000 / 5 = 200. With a webhook it would be 1,000 calls altogether, when they are paid.'),
      note(
        'Anybody could call there',
        'Your address stands on the internet. A clever student sends: `{ "order": 88, "status": "paid" }`. Do you hand out the diploma now?',
        'So each webhook is **signed**. Both sides know a secret. The sender mixes the message with it into a fingerprint, an **HMAC**, and sends that along. You calculate it yourself, and compare.',
        raw('js', `import { createHmac, timingSafeEqual } from "node:crypto";

const secret = "whsec_only_we_two_know";
const sign = (body) => createHmac("sha256", secret).update(body).digest("hex");
const real = (body, signature) => {
  const [a, b] = [Buffer.from(sign(body)), Buffer.from(signature)];
  return a.length === b.length && timingSafeEqual(a, b);
};

const body = '{"order":88,"status":"paid"}';
const signature = sign(body);          // from the header
console.log(real(body, signature));
console.log(real(body.replace("88", "99"), signature));`, { out: 'true\nfalse' }),
        careful('Calculate it from the **raw** text, before you turn it into an object. One different space, and the fingerprint is another one.'),
      ),
      pick('A webhook comes in, and the signature does not fit. What do you do?', ['Answer 401, do nothing, and write it into the log', 'Believe it if the order exists', 'Answer 200, to be polite', 'Ask the customer'], 'And in case of money, a second safety: ask the API of the company whether order 88 is really paid.'),
      note(
        'Fast, and prepared for doubles',
        'The sender waits only a few seconds for your 200. If nothing comes, he sends it **again**, for hours. So two rules:',
        steps('**First say 200, then work.** Check the signature, put the message into a queue, answer. The e-mail and the invoice come afterwards', '**Expect it twice.** Each event has an ID. Remember which ones you have already done'),
        raw('js', `const done = new Set();
const shipped = [];
function handle(event) {
  if (done.has(event.id)) return "seen before, ignored";
  done.add(event.id);
  if (event.type === "payment.paid") shipped.push(event.order);
  return "ok";
}
console.log(handle({ id: "ev_1", type: "payment.paid", order: 88 }));
console.log(handle({ id: "ev_1", type: "payment.paid", order: 88 }));
console.log(shipped);`, { out: 'ok\nseen before, ignored\n[ 88 ]' }),
        'In real life the set is a table with a unique key. A restart must not make you forget.',
      ),
      order('A webhook arrives. In which order do you work?', ['Read the raw text', 'Check the signature', 'Look whether this event ID was already there', 'Put it into the queue, and answer 200', 'Later: send the e-mail, update the grades'], 'Between question and answer there should be less than a second.'),
      note(
        'They may come in the wrong order',
        '“Paid” can arrive **before** “created”, and “refunded” before “paid”. Messages overtake each other, like jeepneys.',
        list('Do not build on the order. Look at the **time** in the event, not at the time of arrival', 'If in doubt, ask the API for the current state: the webhook is only the doorbell', 'New kinds of events will come. Do not crash because of one that you do not know: answer 200, and ignore it'),
        'And what if your server was down for a day? Good senders have a list of the events that could not be delivered. And you run a comparison every night: which payments do they have that I do not?',
      ),
      pick('How do you test a webhook on your own laptop? The payment company cannot reach `localhost`.', ['With a tunnel, a program that gives your laptop a public address for a while', 'It is not possible', 'By sending them the laptop', 'By opening all ports of the router'], 'For example ngrok, Cloudflare Tunnel, or the tool of the payment company itself, which also sends test events.'),
      fillraw('The handler for a webhook. Complete it.', 'js', `const seen = new Set(["ev_1"]);
let mails = 0;
function receive(event, genuine) {
  if (![[genuine|seen|event]]) return [[401|200|500]];
  if (seen.has(event.[[id|type|time]])) return [[200|500|404]];
  seen.add(event.id);
  mails++;
  return 200;
}
const a = receive({ id: "ev_2" }, false);   // false signature
const b = receive({ id: "ev_1" }, true);    // seen before
const c = receive({ id: "ev_2" }, true);
console.log(a, b, c, "mails:", mails);`, 'A double gets a friendly 200, too. If you answered with an error, it would come again and again.', { out: '401 200 200 mails: 1' }),
    ],
    ['A webhook is a call in the other direction: they call when something happens.', 'Check the signature from the raw text.', 'Answer within a second, work afterwards.', 'Every event can come twice, and in the wrong order.', 'Compare both sides once a day.'],
    [pick('Why must a webhook handler expect the same event twice?', ['If the answer was lost, the sender sends it again', 'Because of the time zone', 'The network copies everything', 'It never happens'], 'He cannot know whether you got it. So he rather sends it once more.'), pick('What is an HMAC?', ['A fingerprint of a message, made with a shared secret', 'An encrypted message', 'A kind of database', 'A header for the language'], 'It proves who has sent it, and that nothing was changed. It does not hide anything.')],
  ),

  lesson(
    'Queues and events',
    'let systems work at their own speed, without losing anything',
    [
      note(
        'The line at the carinderia',
        'At noon, 80 people come at once. The cook does not get faster because of that. But nobody is sent away: there is a **line**. The slips with the orders hang on a wire, and are done one after the other.',
        'In software this is a **message queue**. One side puts something in, and goes on at once. The other side takes it out when it has time.',
        belt,
        table(['Without a queue', 'With one'], ['both have to be awake', 'one may sleep'], ['rush hour: errors', 'rush hour: waiting'], ['answer at once', 'answer later']),
      ),
      sort('Does the user have to wait for it?', { 'Right now': ['Is the password correct?', 'Is there still a seat?'], 'Into the queue': ['Send the confirmation e-mail', 'Make the certificate as a PDF', 'Tell the library'] }, 'Ask: does the next screen depend on it? If not, into the queue.'),
      note(
        'What can go wrong',
        table(['Problem', 'Solution'], ['The worker dies in the middle of it', 'he only says “done” **afterwards**. If he does not, another one gets the message'], ['So it can be done **twice**', 'make it idempotent: remember the ID'], ['A message crashes every worker', 'after five tries it goes into the **dead letter queue**, and a human looks at it'], ['It gets longer and longer', 'an alarm on the length, and on the **age** of the oldest one']),
        'Nearly all queues promise **at least once**. “Exactly once” only exists in advertisements. So build it in a way that twice does no harm.',
      ),
      pick('A message says “add 100 points to student 7”. It is delivered twice. How do you protect yourself?', ['Store the ID of the message together with the points, in one transaction', 'Hope', 'Take another queue', 'Add only 50 each time'], 'If the ID is already there, nothing happens. Or you send “the points are now 340”: that may come as often as it wants.'),
      note(
        'One hears it, or all hear it',
        table(['', 'Queue', 'Topic (publish, subscribe)'], ['Who gets a message', '**one** of the workers', '**every** subscriber'], ['Like', 'order slips in the kitchen', 'announcement over the loudspeaker'], ['Example', 'make this PDF', 'student 7 has enrolled']),
        graph([['e', 'Enrollment', 0, 0, 'blue'], ['t', 'topic---student.enrolled', 0, 1, 'gold'], ['l', 'Library', 0, 2], ['p', 'Payments', 1, 2], ['m', 'E-mail', 1, 1]], [['e', 't', 'announces'], ['t', 'l'], ['t', 'p'], ['t', 'm']]),
        'The best part: enrollment does not know who is listening. If the canteen wants to know next year, it subscribes. Nobody has to change the enrollment.',
      ),
      match('Command or event?', { 'Send this e-mail!': 'Command, to exactly one', 'Student 7 has enrolled': 'Event, to all who care', 'Which grade has student 7?': 'Question, better as a call' }, 'Events are written in the past. They have happened, and nobody can refuse them.'),
      note(
        'The gap between two worlds',
        'You save the enrollment in the database, and then you put a message into the queue. Between the two lines the power goes out. Saved, but nobody was told.',
        'The solution is called **outbox**: write the message into a **table of the same database**, in the same transaction. A small program carries it over into the queue afterwards.',
        raw('sql', `BEGIN;
INSERT INTO enrollments (student, subject) VALUES (7, 'SIA');
INSERT INTO outbox (event, data) VALUES ('student.enrolled', '{"student":7}');
COMMIT;`),
        'Either both are there, or none. You know this from Database Systems.',
      ),
      pick('Why not simply first the queue, then the database?', ['If the database fails then, you have announced something that never happened', 'The queue is slower', 'Databases do not like that', 'That would be the best solution'], 'In both orders there is a gap. Only one common transaction closes it.'),
      note(
        'Which one?',
        table(['Product', 'Good for'], ['**RabbitMQ**', 'tasks for workers, clever routing'], ['**Kafka**', 'a log that is kept. Millions of events, and everyone reads at his own pace, also yesterday’s'], ['**SQS**, Pub/Sub', 'the queue of the cloud, nothing to maintain'], ['**A table** in your database', 'enough for the beginning, honestly']),
        'Begin with the last one, if you have 100 messages per hour. One more server is one more thing that can wake you up at night.',
      ),
      note(
        'A queue in twenty lines',
        'A tiny one, with a worker, three tries, and a box for the dead letters.',
        tryit('js', 'Take away the two slashes, so that the worker crashes at Ben. He gets another chance. What happens after the third try?', `const queue = ["Ana", "Ben", "Carla"].map((name) => ({ name, tries: 0 }));
const dead = [];

function work(m) {
  // if (m.name === "Ben") throw new Error("crash");
  console.log("PDF for", m.name);
}

while (queue.length) {
  const m = queue.shift();
  try {
    work(m);
  } catch (e) {
    m.tries++;
    console.log(m.name, "failed, try", m.tries);
    (m.tries < 3 ? queue : dead).push(m);
  }
}
console.log("dead letters:", dead.map((m) => m.name));`),
        'Carla does not have to wait for the broken one. That is the difference between a queue and a traffic jam.',
      ),
    ],
    ['A queue separates two systems: one may be slow, one may sleep.', 'Say done only afterwards. So everything can come twice.', 'Queue: one gets it. Topic: all get it.', 'Events tell what has happened, in the past.', 'Outbox: message and data in one transaction.'],
    [waiting, waiting, pick('What is a dead letter queue?', ['The place for messages that failed again and again', 'A queue that is empty', 'Deleted messages', 'A very slow queue'], 'Somebody has to look at it. A dead letter queue that nobody reads is a trash can.')],
  ),
];
