/** Integrative Programming, second half: waiting, errors, Node, patterns, and tests. */
import { loop } from './toys/js.ts';
import { careful, fillraw, graph, key, lab, lesson, list, match, note, one, order, pick, prints, project, raw, sort, steps, table, tryit, value, type Maker } from './types.ts';

const semver: Maker = (r) => {
  const [range, yes, no, why] = one(r, [
    ['^2.4.1', '2.9.0', ['3.0.0', '2.4.0', '1.9.9'], '^ allows everything that does not change the first number, and is not older.'],
    ['~2.4.1', '2.4.9', ['2.5.0', '3.0.0', '2.4.0'], '~ only allows small repairs: the last number may grow.'],
    ['2.4.1', '2.4.1', ['2.4.2', '2.5.0', '3.0.0'], 'Without a sign: exactly this one.'],
    ['^0.3.2', '0.3.9', ['0.4.0', '1.0.0', '0.3.1'], 'Below 1.0, ^ is careful: here the second number counts as the big one.'],
  ] as const);
  return pick(`In the package.json stands \`"${range}"\`. Which version may npm install?`, [yes, ...no], why);
};
const combine: Maker = (r) => {
  const [need, right, why] = one(r, [
    ['all three answers, and if one fails, everything is worthless', 'Promise.all', 'all: gives up at the first failure.'],
    ['to know for each of ten mails whether it was sent or not', 'Promise.allSettled', 'allSettled: waits for all of them, and reports each one.'],
    ['the first server that answers successfully', 'Promise.any', 'any: the first success wins, failures are ignored.'],
    ['to stop waiting after two seconds', 'Promise.race', 'race: the first one that is finished in any way wins, also a clock.'],
  ] as const);
  return pick(`You need ${need}. What do you take?`, [right, ...['Promise.all', 'Promise.allSettled', 'Promise.any', 'Promise.race'].filter((x) => x !== right)], why);
};
const total: Maker = (r) => {
  const ms = [one(r, [100, 200, 300]), one(r, [400, 500]), one(r, [150, 250, 600])];
  const both = r() < 0.5;
  return value(`Three calls take ${ms.join(', ')} ms. You start them ${both ? 'all at once, with `Promise.all`' : 'one after the other, each with `await`'}. How many ms does it take altogether?`, both ? Math.max(...ms) : ms.reduce((a, b) => a + b), both ? `As long as the slowest one: ${Math.max(...ms)}.` : `The sum: ${ms.join(' + ')} = ${ms.reduce((a, b) => a + b)}.`);
};

export const IPT2 = [
  lesson(
    'Promises: an answer that comes later',
    'work with things that take time, and wait for several of them at once',
    [
      note(
        'One cook, many orders',
        'JavaScript has only **one** cook. If he stands in front of the oven for 30 minutes and looks at the bread, nobody else gets anything. So he puts it in, takes the number, and goes on. When the bell rings, he comes back.',
        'Everything that takes long, the network, files, timers, works like that. The number is called a **promise**: “There is no bread yet. But I promise to tell you, one way or the other.”',
        table(['State', 'Means'], ['**pending**', 'still in the oven'], ['**fulfilled**', 'done, here is the value'], ['**rejected**', 'burnt, here is the reason']),
        'It changes only once, and never back.',
      ),
      note(
        'Then, and if not',
        raw('js', `const bake = (what, ok) => new Promise((resolve, reject) => {
  setTimeout(() => (ok ? resolve(what) : reject(new Error(what + " is burnt"))), 10);
});

bake("pandesal", true)
  .then((bread) => bread.toUpperCase())
  .then((text) => console.log("eat", text));

bake("ensaymada", false)
  .then((bread) => console.log("eat", bread))
  .catch((e) => console.log("sorry:", e.message))
  .finally(() => console.log("oven off"));`, { out: 'eat PANDESAL\nsorry: ensaymada is burnt\noven off' }),
        table(['Method', 'Runs'], ['`then`', 'if it worked. What you return goes to the next then'], ['`catch`', 'if anything **above** it failed'], ['`finally`', 'always, without a value']),
      ),
      prints('js', `Promise.resolve(2)
  .then((x) => x * 10)
  .then((x) => { x + 1; })
  .then((x) => console.log(x));`, 'undefined', ['21', '20', '2'], 'The second then has braces and no return. So undefined is passed on. This is the most frequent mistake with then.'),
      note(
        'Errors fall down',
        'If something fails, all `then` are skipped, until a `catch` comes. After the catch it goes on normally: the problem is solved.',
        raw('js', `Promise.resolve("start")
  .then(() => { throw new Error("oops"); })
  .then(() => console.log("never seen"))
  .catch((e) => "plan B, because of " + e.message)
  .then((x) => console.log(x));`, { out: 'plan B, because of oops' }),
        'So one single `catch` at the end is enough for the whole chain. If there is none at all, Node ends the program: “Unhandled promise rejection”.',
      ),
      prints('js', `Promise.resolve()
  .then(() => { console.log("a"); throw new Error(); })
  .then(() => console.log("b"))
  .catch(() => console.log("c"))
  .then(() => console.log("d"));`, 'a\nc\nd', ['a\nc', 'a\nb\nc\nd', 'a\nb'], 'The error skips b. catch prints c, and after that the chain is healthy again: d.'),
      note(
        'Several at once',
        table(['Waits', 'Until', 'For'], ['`all`', 'all have worked, or **one** has failed', 'things that belong together'], ['`allSettled`', 'all are finished, good or bad', 'ten mails, and a report'], ['`any`', 'the **first one** has worked', 'three servers with the same data'], ['`race`', 'the first one is finished, somehow', 'a time limit']),
        raw('js', `const after = (ms, x) => new Promise((ok) => setTimeout(ok, ms, x));

const [a, b] = await Promise.all([after(20, "Ana"), after(10, "Ben")]);
console.log(a, b);

const all = await Promise.allSettled([after(5, "ok"), Promise.reject(new Error("no"))]);
console.log(all.map((x) => x.status));`, { out: "Ana Ben\n[ 'fulfilled', 'rejected' ]" }),
        'The answers come in the order in which you **asked**, not in the order in which they were finished.',
      ),
      fillraw('Prices from three shops. Take those that answered, and forget the others.', 'js', `const shops = [Promise.resolve(120), Promise.reject(new Error("down")), Promise.resolve(95)];
const answers = await Promise.[[allSettled|all|race]](shops);
const prices = answers
  .filter((a) => a.status === "[[fulfilled|rejected|pending]]")
  .map((a) => a.[[value|reason|status]]);
console.log(Math.min(...prices));`, 'With all, one dead shop would have destroyed the whole comparison.', { out: '95' }),
      pick('Three calls take 1, 2 and 3 seconds. With `Promise.all`, how long does it take?', ['3 seconds', '6 seconds', '1 second', '2 seconds'], 'All are in the oven at the same time. The slowest one decides.'),
      note(
        'Old functions with callbacks',
        'Before promises, you handed over a function that was called at the end. With five steps, that looked like this:',
        raw('js', `getUser(7, (err, user) => {
  if (err) return show(err);
  getOrders(user, (err, orders) => {
    if (err) return show(err);
    getItems(orders[0], (err, items) => {
      // and so on, further and further to the right
    });
  });
});`),
        'It was called **callback hell**. If you meet such a function, wrap it once into a promise: `new Promise((resolve, reject) => …)`. For the old functions of Node, `util.promisify` does it.',
      ),
    ],
    ['A promise is pending, then fulfilled or rejected, and that is final.', 'What then returns goes to the next one. Do not forget return.', 'An error falls down to the next catch.', 'all, allSettled, any, race: know the four.', 'At the same time: the slowest one decides. One after the other: the sum.'],
    [combine, combine, total],
  ),

  lesson(
    'async, await, and the event loop',
    'write waiting code that reads like normal code, and explain in which order things run',
    [
      note(
        'The same, but readable',
        raw('js', `const after = (ms, x) => new Promise((ok) => setTimeout(ok, ms, x));

async function breakfast() {
  const eggs = await after(5, "eggs");
  const rice = await after(5, "rice");
  return eggs + " and " + rice;
}
const plate = breakfast();
console.log(plate instanceof Promise);
console.log(await plate);`, { out: 'true\neggs and rice' }),
        table(['Word', 'Says'], ['`async`', 'this function always gives back a promise'], ['`await`', 'stop **here**, in this function, until the promise is done']),
        'Errors work with the normal `try … catch`. That is the best thing about it.',
      ),
      fillraw('Get the student, then his grades, and catch what goes wrong.', 'js', `const api = {
  student: async (id) => { if (id > 5) throw new Error("no student " + id); return { id, name: "Ana" }; },
  grades: async (id) => [90, 85],
};
[[async|await|function*]] function report(id) {
  try {
    const s = [[await|async|return]] api.student(id);
    const g = await api.grades(s.id);
    return s.name + ": " + g.join(", ");
  } [[catch|finally|else]] (e) {
    return "Sorry, " + e.message;
  }
}
console.log(await report(1));
console.log(await report(9));`, 'If the first call fails, the second one is not even tried.', { out: 'Ana: 90, 85\nSorry, no student 9' }),
      note(
        'One after the other, or together?',
        'Two calls of 300 ms each. This code needs 600 ms:',
        raw('js', `const user = await getUser();
const news = await getNews();     // waits, although it does not need user`),
        'If they do not need each other, start both, and **then** wait:',
        raw('js', `const [user, news] = await Promise.all([getUser(), getNews()]);`),
        key('Ask at each await: does the next line need this answer? If not, start them together.'),
      ),
      sort('Must they wait for each other?', { 'One after the other': ['First the user, then the orders **of this user**', 'First pay, then print the receipt'], Together: ['The weather and the exchange rate', 'Ten pictures of a gallery'] }, 'Most slow pages are slow because of three awaits that did not need each other.'),
      note(
        'The event loop',
        'Who decides what comes next? There are two waiting lines, and one of them always has priority:',
        loop,
        steps('Run the normal code to the end. Nobody interrupts it', 'Then **all** promises that are ready', 'Then **one** timer, or one click', 'Again all promises, and so on'),
      ),
      prints('js', `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);`, '1\n4\n3\n2', ['1\n2\n3\n4', '1\n4\n2\n3', '1\n3\n4\n2'], 'First the normal code: 1, 4. Then the promises: 3. Only then the timer: 2.'),
      prints('js', `async function f() {
  console.log("a");
  await null;
  console.log("b");
}
f();
console.log("c");`, 'a\nc\nb', ['a\nb\nc', 'c\na\nb', 'a\nc'], 'Up to the first await, f runs immediately. Then the caller goes on.'),
      note(
        'The frozen page',
        'As long as **your** code runs, nothing else does: no click, no scrolling, no timer. A loop of two seconds is a page that is dead for two seconds.',
        list('Cut big work into pieces, and take a breath in between: `await new Promise((r) => setTimeout(r))`', 'Really heavy work goes to a **worker**, a second cook in a room of his own', '`await` does not make anything faster. It only lets the others go first while you wait'),
      ),
      note(
        'Three mistakes that everybody makes',
        raw('js', `const save = async (x) => { await null; return "saved " + x; };

// 1. await forgotten: you hold the promise, not the value
const a = save(1);
console.log(typeof a, typeof (await a));

// 2. forEach does not wait
const log = [];
[1, 2].forEach(async (x) => { log.push(await save(x)); });
console.log("after forEach:", log.length);

// for … of waits
const right = [];
for (const x of [1, 2]) right.push(await save(x));
console.log("after for:", right.length);`, { out: 'object string\nafter forEach: 0\nafter for: 2' }),
        'The third one: `try { return save(x) } catch` catches nothing. The promise leaves the function before it fails. Write `return await save(x)` there.',
      ),
      fillraw('Load three students at the same time, and keep the order.', 'js', `const load = async (id) => { await null; return "S" + id; };
const ids = [3, 1, 2];
const all = [[await Promise.all|Promise.all|await Promise.race]](ids.[[map|forEach|filter]](load));
console.log(all.join(" "));`, 'map makes three promises, all waits for them. This line is worth learning by heart.', { out: 'S3 S1 S2' }),
      note(
        'Now you',
        tryit('js', 'It takes about 90 ms. Change it so that it takes about 40, without changing `after`.', `const after = (ms, x) => new Promise((ok) => setTimeout(ok, ms, x));

const start = Date.now();
const rice = await after(40, "rice");
const eggs = await after(20, "eggs");
const tea = await after(30, "tea");
console.log(rice, eggs, tea, Date.now() - start, "ms");`),
        'Stuck? `const [rice, eggs, tea] = await Promise.all([ … ]);`, with the three calls inside of it, and no await in front of them.',
      ),
    ],
    ['async gives a promise back, await waits for one, only in this function.', 'Things that do not need each other: Promise.all.', 'Order: normal code, all promises, one timer.', 'Long loops freeze the page.', 'forEach does not wait, for … of does.'],
    [total, total, prints('js', `setTimeout(() => console.log("t"), 0);
await null;
console.log("p");`, 'p\nt', ['t\np', 'p', 't'], 'What comes after the await stands in the line of the promises, and that one goes first.')],
  ),

  lesson(
    'Working with APIs, for grown-ups',
    'write a small client that copes with errors, slow answers and impatient people',
    [
      note(
        'One place for all calls',
        'If `fetch` stands in thirty places, you have thirty places without a check. Write it **once**:',
        raw('js', `// stands in for the network in this lesson
globalThis.fetch = async (url) => url.endsWith("/7")
  ? new Response('{"id":7,"name":"Ana"}', { status: 200 })
  : new Response('{"message":"No such student"}', { status: 404 });

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
async function api(path, options) {
  const res = await fetch("https://api.example" + path, {
    signal: AbortSignal.timeout(5000), ...options,
  });
  const body = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new ApiError(res.status, body.message);
  return body;
}
console.log((await api("/students/7")).name);
await api("/students/8").catch((e) => console.log(e.status, e.message));`, { out: 'Ana\n404 No such student' }),
        'Now everywhere: `await api("/students/7")`. Token, time limit, error messages: all of it in **one** place.',
      ),
      pick('`fetch` gets a 500 from the server. What does it do by itself?', ['Nothing special, the promise is fulfilled. You have to look at res.ok', 'It throws an error', 'It tries again', 'It returns null'], 'For fetch, a 500 is a successful conversation with bad content. It only fails if there was no conversation at all.'),
      note(
        'Building addresses',
        raw('js', `const url = new URL("https://api.example/search");
url.searchParams.set("q", "siomai & rice");
url.searchParams.set("page", 2);
console.log(url.href);`, { out: 'https://api.example/search?q=siomai+%26+rice&page=2' }),
        'Never glue it together by hand with `+`. The & in the text would begin a new parameter, and a clever user could smuggle something in.',
      ),
      note(
        'The race of the answers',
        'Somebody types “si”, then “siomai”. The first question takes long, the second is answered quickly. What does the page show in the end? The answer to “si”, because it came **last**.',
        raw('js', `const slow = { si: 30, siomai: 5 };
const ask = (q, signal) => new Promise((ok, no) => {
  const t = setTimeout(ok, slow[q], "results for " + q);
  signal.addEventListener("abort", () => (clearTimeout(t), no(new Error("stopped"))));
});

let last;
async function search(q) {
  last?.abort();                      // stop the one before
  last = new AbortController();
  try {
    console.log(await ask(q, last.signal));
  } catch (e) {
    console.log(q, e.message);
  }
}
search("si");
await search("siomai");`, { out: 'si stopped\nresults for siomai' }),
        'The **AbortController** stops the old question. `fetch` understands it directly: `fetch(url, { signal })`.',
      ),
      order('Somebody types “siomai”. What does a good search field do?', ['Wait until nobody has typed for 300 ms', 'Stop the question before, and show that something is loading', 'Ask the server', 'Show the results, or a sentence if there are none'], 'You know the first one: debounce, from the class about closures.'),
      note(
        'All pages',
        'The API gives 50 at a time, and an address for the next ones. With a generator, that becomes a simple loop:',
        raw('js', `const pages = {
  start: { data: ["Ana", "Ben"], next: "p2" },
  p2: { data: ["Carla"], next: null },
};
const get = async (p) => pages[p];

async function* students() {
  for (let p = "start"; p; ) {
    const page = await get(p);
    yield* page.data;
    p = page.next;
  }
}
for await (const s of students()) console.log(s);`, { out: 'Ana\nBen\nCarla' }),
        'Whoever uses it does not notice that there are pages. And if he stops after five, only the first page is ever fetched.',
      ),
      note(
        'Do not trust the answer',
        'The type of `await res.json()` is: anything. The API may have changed, or a proxy sends an HTML page. Check at the **border**, then you can rely on it inside.',
        raw('js', `function toStudent(x) {
  if (typeof x?.id !== "number" || typeof x?.name !== "string")
    throw new Error("Not a student: " + JSON.stringify(x));
  return { id: x.id, name: x.name };
}
console.log(toStudent({ id: 7, name: "Ana", extra: 1 }));
try { toStudent({ id: "7" }); } catch (e) { console.log(e.message); }`, { out: "{ id: 7, name: 'Ana' }\nNot a student: {\"id\":\"7\"}" }),
        'For bigger things there are libraries like **Zod**: you describe the shape once, and get the check and the type for TypeScript.',
      ),
      sort('What does the user get to see?', { 'Say it, and offer to try again': ['No internet', '503', 'It took longer than 5 seconds'], 'Say what he can change': ['422: the date is missing', '409: the name is taken'], 'Send him to the sign-in': ['401'] }, 'Never the raw text of the error. “TypeError: Failed to fetch” helps nobody.'),
      fillraw('Remember answers for one minute, so that not every click asks the server.', 'js', `const known = new Map();
let asked = 0;
async function cached(key, get, now) {
  const hit = known.get(key);
  if (hit && now - hit.at < [[60_000|60|1]]) return hit.value;
  asked++;
  const value = await get();
  known.[[set|get|delete]](key, { value, at: now });
  return value;
}
const rate = async () => 58.2;
await cached("usd", rate, 0);
await cached("usd", rate, 30_000);
await cached("usd", rate, 90_000);
console.log(asked);`, 'The time is counted in milliseconds. After 90 seconds it is too old, so it is asked again.', { out: '2' }),
    ],
    ['One function for all calls: address, token, time limit, errors.', 'fetch does not fail at 404 or 500. Check ok.', 'Addresses with URL and searchParams, never glued.', 'Stop old questions with an AbortController.', 'Check foreign data at the border.'],
    [pick('Why do you stop the question before when a new one begins?', ['Otherwise a late old answer can cover the new one', 'To save electricity', 'fetch allows only one', 'It is the law'], 'Answers do not come in the order of the questions.'), pick('How do you build an address with a search text of the user?', ['With URL and searchParams', 'With + and the text', 'With innerHTML', 'With eval'], 'Then &, spaces and ñ are packed correctly by themselves.')],
  ),

  lesson(
    'Errors: throw, catch, or let it fall',
    'treat errors so that users can go on, and you can find the reason',
    [
      note(
        'Two kinds',
        table(['Kind', 'For example', 'What to do'], ['**Expected**', 'no internet, wrong date, seat taken', 'catch it, say it nicely, go on'], ['**Mistake in the program**', '`undefined is not a function`', 'let it fall, write it down, repair the code']),
        'If you catch the second kind quietly, the program goes on with wrong data. That is worse than a crash: a crash is noticed.',
        careful('The worst line in any language: `catch (e) {}`. The error is gone, and with it every hint. If you really want to ignore it, write **why** next to it.'),
      ),
      sort('Catch it, or let it fall?', { 'Catch, and help the user': ['The server does not answer', 'The file that he chose is no picture', 'His card was refused'], 'Let it fall, and repair the code': ['Cannot read properties of undefined', 'A variable that does not exist'] }, 'Ask: can the user do something about it?'),
      note(
        'Your own errors',
        raw('js', `class NotEnough extends Error {
  constructor(missing) {
    super("₱" + missing + " are missing");
    this.name = "NotEnough";
    this.missing = missing;
  }
}
function pay(balance, price) {
  if (price > balance) throw new NotEnough(price - balance);
  return balance - price;
}
try {
  pay(20, 35);
} catch (e) {
  if (!(e instanceof NotEnough)) throw e;      // not mine, pass it on
  console.log(e.name, "-", e.message, "-", e.missing);
}`, { out: 'NotEnough - ₱15 are missing - 15' }),
        'The important line is `throw e`: catch only what you **understand**, and pass on everything else.',
        'And always throw an `Error`, never a bare text. Only an Error knows where it happened: the `stack`.',
      ),
      prints('js', `function f() {
  try {
    throw new Error("x");
  } catch {
    return "caught";
  } finally {
    console.log("cleaned");
  }
}
console.log(f());`, 'cleaned\ncaught', ['caught\ncleaned', 'caught', 'cleaned'], 'finally runs before the function really ends. So it is made for closing files and switching off the loading circle.'),
      note(
        'What was behind it?',
        'An error travels upwards, and on each floor it gets a better sentence. Keep the original one in `cause`:',
        raw('js', `const read = () => { throw new Error("ENOENT: grades.json"); };
function grades() {
  try {
    return read();
  } catch (e) {
    throw new Error("The grades could not be loaded", { cause: e });
  }
}
try {
  grades();
} catch (e) {
  console.log(e.message);
  console.log("because:", e.cause.message);
}`, { out: 'The grades could not be loaded\nbecause: ENOENT: grades.json' }),
        'The user sees the first line. The log gets both.',
      ),
      fillraw('Catch only the error that you know.', 'js', `class OutOfStock extends Error {}
function order(what) {
  if (what === "ube") throw new OutOfStock("no ube today");
  if (!what) throw new TypeError("what do you want?");
  return what + " is coming";
}
function sell(what) {
  try {
    return order(what);
  } catch (e) {
    if (e [[instanceof|===|typeof]] OutOfStock) return "Sorry, " + e.message;
    [[throw e|return e|e]];
  }
}
console.log(sell("mango"), "/", sell("ube"));
try { sell(); } catch (e) { console.log(e.name); }`, 'The TypeError is a mistake of the programmer. Whoever swallows it searches for days.', { out: 'mango is coming / Sorry, no ube today\nTypeError' }),
      note(
        'Errors that come later',
        '`try` only catches what happens **while** it is open. A timer rings long after that:',
        raw('js', `try {
  setTimeout(() => {
    try { throw new Error("later"); }
    catch (e) { console.log("caught inside:", e.message); }
  }, 5);
} catch {
  console.log("never here");
}

const fails = async () => { throw new Error("async"); };
try {
  await fails();
} catch (e) {
  console.log("caught:", e.message);
}`, { out: 'caught: async\ncaught inside: later' }),
        'For promises: without `await`, no catch. So every promise is either awaited, or has a `.catch`.',
        'And one last net for everything that you have forgotten, only for writing it down: `process.on("unhandledRejection", …)` in Node, `window.addEventListener("error", …)` in the browser.',
      ),
      pick('`try { save(); } catch (e) { show(e); }`, and save is async. It fails, and show is never called. Why?', ['await is missing: the try block was long over', 'show has a mistake', 'async functions cannot fail', 'catch needs a second parameter'], 'With `await save()` it works. Editors with a linter warn about it: “floating promise”.'),
      note(
        'Without throwing: a result',
        'For things that go wrong **often and normally**, like checking a form, a returned result is clearer than an exception:',
        raw('js', `function parseAge(text) {
  const n = Number(text);
  if (!Number.isInteger(n)) return { ok: false, error: "Please type a whole number" };
  if (n < 0 || n > 130) return { ok: false, error: "Really?" };
  return { ok: true, value: n };
}
for (const t of ["20", "abc", "300"]) {
  const r = parseAge(t);
  console.log(r.ok ? r.value : r.error);
}`, { out: '20\nPlease type a whole number\nReally?' }),
        'Whoever calls this sees at once that it can fail. With throw, he has to know it.',
      ),
      match('What do you do?', { 'The user typed “abc” as his age': 'Return a result with a message', 'The database is gone': 'Throw, and catch it far above', 'Close the file in any case': 'finally', 'Keep the original reason': 'cause' }, 'Throw for the exception, return for the everyday.'),
    ],
    ['Expected errors: help the user. Mistakes in the code: let them fall.', 'Never an empty catch.', 'Catch what you know, pass on the rest with throw e.', 'cause keeps the original reason.', 'No await, no catch.'],
    [pick('What is wrong with `catch (e) {}`?', ['It hides every error, also those that you do not expect', 'Nothing', 'It is slow', 'e must be called error'], 'Weeks later somebody asks why some orders are missing.'), pick('Why `throw new Error("x")` and not `throw "x"`?', ['Only an Error knows where it happened', 'Texts cannot be thrown', 'It is shorter', 'Otherwise finally does not run'], 'The stack shows file and line. A bare text shows nothing.')],
  ),

  lesson(
    'Node.js and npm',
    'run JavaScript without a browser, work with files, and install packages without regret',
    [
      note(
        'JavaScript without a page',
        '**Node.js** is the engine of a browser, without the browser. No page, no `document`, but files, the network, and the command line. With it, servers and nearly all tools of the web are built.',
        raw('js', `import { writeFile, readFile, rm } from "node:fs/promises";
import { join, extname } from "node:path";

const file = join("notes.txt");
await writeFile(file, "siomai\\ngulaman\\n");
const lines = (await readFile(file, "utf8")).trim().split("\\n");
console.log(lines.length, lines[0], extname(file));
await rm(file);`, { file: 'app.js', out: '2 siomai .txt' }),
        'You start it with `node app.js`. Without `"utf8"` you get raw bytes, a **Buffer**.',
      ),
      sort('Where does it exist?', { 'Only in the browser': ['`document`', '`localStorage` for your page'], 'Only in Node': ['`node:fs`', '`process.argv`'], 'In both': ['`fetch`', '`setTimeout`', '`console.log`'] }, 'So code that only calculates can run on both sides.'),
      note(
        'From outside',
        raw('sh', 'PORT=4000 node app.js add "2 siomai"'),
        table(['In the program', 'Holds'], ['`process.argv.slice(2)`', '`["add", "2 siomai"]`'], ['`process.env.PORT`', '`"4000"`, always a text'], ['`process.exitCode = 1`', 'tells the shell: it went wrong']),
        'Secrets and everything that is different on each computer come through the **environment**. On your laptop they stand in a file `.env`, which is **not** in Git: `node --env-file=.env app.js`.',
      ),
      pick('The key of the payment company stands in the code: `const key = "sk_live_…"`. Where does it belong?', ['Into an environment variable, and .env into the .gitignore', 'Into a comment', 'Into the README', 'Into a file secret.js in Git'], 'And if it was already in Git: make a new one. The old one counts as stolen.'),
      note(
        'package.json: the ID of the project',
        raw('json', `{
  "name": "carinderia",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/main.js",
    "dev": "node --watch src/main.js",
    "test": "node --test"
  },
  "dependencies": { "express": "^5.1.0" },
  "devDependencies": { "prettier": "^3.6.0" }
}`, { file: 'package.json' }),
        table(['Command', 'Does'], ['`npm init -y`', 'makes this file'], ['`npm install express`', 'fetches a package, and writes it in here'], ['`npm install -D prettier`', 'only needed while developing'], ['`npm run dev`', 'runs a line from scripts'], ['`npm ci`', 'installs exactly what the lock file says']),
      ),
      note(
        'Three numbers',
        raw('txt', `  5  .  1  .  3
  |     |     |
  |     |     repairs only
  |     new things, nothing breaks
  something breaks, read the notes`),
        table(['In the file', 'Allows'], ['`"^5.1.0"`', '5.x, from 5.1.0 on'], ['`"~5.1.0"`', 'only 5.1.x'], ['`"5.1.0"`', 'exactly this one']),
        'It is called **semantic versioning**. It is a promise of humans, so it is sometimes broken. That is why there is the **package-lock.json**: it holds the exact version of everything. It **does** belong into Git. The folder `node_modules` does not.',
      ),
      match('What belongs into Git?', { 'package.json': 'Yes: what we want', 'package-lock.json': 'Yes: what we exactly have', node_modules: 'No: npm ci makes it anew', '.env': 'No: there are secrets in it' }, 'A repository with node_modules in it has 40,000 files too many.'),
      note(
        'Before you install something',
        'Each package brings others along, and all of them run with **your** rights on your computer. In 2016, a package with eleven lines was deleted, and thousands of projects could no longer be built. Since then, stolen packages have often stolen passwords.',
        steps('Do I need it? `Object.groupBy`, `fetch` and `structuredClone` are built in today', 'When was the last release, and how many people use it?', 'Is the name spelled correctly? `expres` is not `express`, and somebody is waiting for your typing mistake', '`npm audit` shows known holes', 'Update regularly, in small steps, not once in three years'),
      ),
      pick('You need to put zeros in front of a number, so 7 becomes 007. What do you do?', ['`String(7).padStart(3, "0")`, it is built in', 'npm install left-pad', 'Write 40 lines', 'Ask the server'], 'left-pad was exactly the package with the eleven lines.'),
      note(
        'Big files',
        '`readFile` puts the whole file into the memory. With 5 GB, that is the end. A **stream** takes it bite by bite:',
        raw('js', `import { createReadStream, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

writeFileSync("log.txt", "ok\\nERROR a\\nok\\nERROR b\\n");
let bad = 0;
for await (const line of createInterface({ input: createReadStream("log.txt") }))
  if (line.startsWith("ERROR")) bad++;
console.log(bad);`, { out: '2' }),
        'The same twenty megabytes of memory, whether the file has a thousand lines or a billion.',
      ),
      fillraw('A small program for the command line. Complete it.', 'js', `import { readFile, writeFile } from "node:fs/promises";

const args = ["add", "siomai", "35"];         // process.argv.slice(2)
const load = async () => JSON.parse(await readFile("menu.json", "utf8").[[catch(() => "[]")|then(() => "[]")|finally(() => "[]")]]);

const [command, name, price] = args;
const menu = await load();
if (command === "add") {
  menu.push({ name, price: [[Number(price)|price|price + ""]] });
  await writeFile("menu.json", JSON.[[stringify|parse|text]](menu));
}
console.log(await load());`, 'At the first start the file does not exist yet, so we begin with an empty list.', { out: "[ { name: 'siomai', price: 35 } ]" }),
    ],
    ['Node: JavaScript with files and network, without a page.', 'Settings and secrets come from the environment.', '^ allows new things, ~ only repairs. The lock file knows the truth.', 'node_modules and .env are not in Git, both package files are.', 'Every package is foreign code with your rights.'],
    [semver, semver, pick('What does `npm ci` do?', ['It installs exactly what is in the lock file', 'It installs the newest of everything', 'It deletes the project', 'It starts the tests'], 'On servers always this one: the same input, the same result.')],
  ),

  lab(
    'Three services, one page',
    'The dashboard of the student council loads for six seconds. You make it one.',
    note(
      'What is there',
      'The page asks three services: who am I (1 s), my events (2 s), the weather (3 s). And the weather is down every Tuesday.',
      raw('js', `const me = await getMe();            // 1 s
const events = await getEvents(me.id);  // 2 s, needs me
const weather = await getWeather();  // 3 s, sometimes fails
show(me, events, weather);`),
    ),
    value('How many seconds does it take like this, if all goes well?', 6, '1 + 2 + 3. One after the other.'),
    pick('Which of the three calls needs the answer of another one?', ['Only the events, they need me.id', 'All', 'None', 'Only the weather'], 'So the weather can start right at the beginning.'),
    value('Start me and weather together, and the events as soon as me is there. How many seconds does it take now?', 3, 'me 1 s, then events 2 s: together 3. The weather takes 3 in the same time.'),
    fillraw('Now in code. The weather may fail, without destroying the page.', 'js', `const after = (ms, x) => new Promise((ok) => setTimeout(ok, ms, x));
const getMe = () => after(10, { id: 7, name: "Ana" });
const getEvents = (id) => after(20, id === 7 ? ["Film Night"] : ["nobody"]);
const getWeather = () => after(30).then(() => { throw new Error("Tuesday"); });

const weather = getWeather().[[catch|then|finally]](() => "no weather today");
const me = [[await|void|typeof]] getMe();
const events = await getEvents(me.[[id|name|then]]);
console.log(me.name, events, await weather);`, 'weather is started in the first line, but only awaited in the last one. That is the trick.', { out: "Ana [ 'Film Night' ] no weather today" }),
    pick('Why does the `catch` stand directly behind `getWeather()`, and not around everything?', ['Only the weather is allowed to be missing. Without me, there is no page', 'It is shorter', 'try does not work with await', 'So that it is faster'], 'Decide for each part: must it, or may it?'),
    pick('The weather takes 3 seconds even on good days. What do you do for the eyes?', ['Show the page after 3 parts are ready one by one, with a gray box where the weather will be', 'Show a white page until all is there', 'Remove the events', 'Let the user reload'], 'People wait patiently if they already have something to read.'),
    prints('js', `const after = (ms, x) => new Promise((ok) => setTimeout(ok, ms, x));
const t = Date.now();
await Promise.all([after(40), after(20), after(30)]);
const took = Date.now() - t;
console.log(took < 80 ? "together" : "one after the other");`, 'together', ['one after the other', 'undefined', '90'], 'About 40 ms, as long as the slowest one. One after the other it would be 90.', 'What does it print?'),
    pick('A colleague writes `await Promise.all([await a(), await b()])`. What is wrong with it?', ['The awaits inside run them one after the other, before all even begins', 'Nothing', 'all needs three things', 'It is twice as fast now'], 'Hand over promises, not results: `Promise.all([a(), b()])`.'),
  ),

  lesson(
    'Patterns that you will meet everywhere',
    'recognize six patterns, and use them where they help',
    [
      note(
        'A name for a good idea',
        'A **pattern** is not a library. It is a solution that so many people have found that it got a name. “This is an observer”, and everybody knows what you mean.',
        'You already know three: the **module**, the function that **remembers**, and the function that works **once**.',
        key('Patterns are for problems that you have. Not for those that you could have one day.'),
      ),
      note(
        'Strategy: exchangeable rules',
        'Instead of a long chain of `if`, a table with functions:',
        raw('js', `const discounts = {
  none: (p) => p,
  student: (p) => p * 0.8,
  buy2: (p, n) => (n >= 2 ? p * 0.9 : p),
};
const total = (kind, price, n = 1) => (discounts[kind] ?? discounts.none)(price, n) * n;

console.log(total("student", 100), total("buy2", 100, 2), total("xmas", 100));`, { out: '80 180 100' }),
        'A new discount is **one new line**. Nobody has to touch `total` anymore.',
      ),
      fillraw('A calculator without if.', 'js', `const ops = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": [[(a, b) => a * b|a * b|(a * b) => a]],
};
const calc = (a, op, b) => {
  const f = [[ops[op]|ops.op|op[ops]]];
  if (!f) throw new Error("unknown: " + op);
  return f(a, b);
};
console.log(calc(6, "*", 7), calc(10, "-", 3));`, 'ops.op would search for a field with the name “op”. With square brackets, the value of the variable is taken.', { out: '42 7' }),
      note(
        'Observer: tell me when something happens',
        raw('js', `class Events {
  #list = new Map();
  on(name, f) {
    this.#list.set(name, [...(this.#list.get(name) ?? []), f]);
    return () => this.#list.set(name, this.#list.get(name).filter((x) => x !== f));
  }
  emit(name, data) {
    for (const f of this.#list.get(name) ?? []) f(data);
  }
}
const shop = new Events();
shop.on("sold", (x) => console.log("printer:", x));
const off = shop.on("sold", (x) => console.log("kitchen:", x));
shop.emit("sold", "siomai");
off();
shop.emit("sold", "rice");`, { out: 'printer: siomai\nkitchen: siomai\nprinter: rice' }),
        'The shop does not know who is listening. `addEventListener` works exactly like this, and Node has it built in: `EventEmitter`.',
        'Look at `off`: `on` gives back a function that unsubscribes. Whoever forgets it collects listeners until the page gets slow.',
      ),
      pick('Which of these is an observer?', ['A newsletter: I subscribe, and get it when there is one', 'I look into the mailbox every hour', 'I call my friend', 'A list of prices'], 'Looking every hour is polling.'),
      note(
        'Decorator and pipeline: wrap it',
        'A function that wraps another one, and adds something, without changing it:',
        raw('js', `const withLog = (f) => (...a) => {
  const r = f(...a);
  console.log(f.name + "(" + a + ") = " + r);
  return r;
};
const fare = (km) => 13 + km * 2;
const loud = withLog(fare);
loud(5);

const pipe = (...fs) => (x) => fs.reduce((v, f) => f(v), x);
const slug = pipe((s) => s.trim(), (s) => s.toLowerCase(), (s) => s.replaceAll(" ", "-"));
console.log(slug("  Film Night 2027 "));`, { out: 'fare(5) = 23\nfilm-night-2027' }),
        'The **middleware** of Express is the same idea: each request goes through a row of functions, and each one adds something or stops it.',
      ),
      note(
        'Factory, adapter, singleton',
        table(['Pattern', 'Idea', 'In JavaScript'], ['**Factory**', 'a function that decides which object to build', '`createStorage("file")`'], ['**Adapter**', 'a plug between two forms', 'your code says `send()`, the SMS company wants `postMessageV2()`'], ['**Singleton**', 'there is only one', 'a module: it is only run once, however often you import it']),
        raw('js', `const smsCompany = { postMessageV2: ({ msisdn, txt }) => "sent " + txt + " to " + msisdn };

const sms = {                               // the adapter
  send: (to, text) => smsCompany.postMessageV2({ msisdn: to.replace(/^0/, "63"), txt: text }),
};
console.log(sms.send("09171234567", "Hi"));`, { out: 'sent Hi to 639171234567' }),
        'If you change the company next year, you change this one object.',
      ),
      match('Which pattern?', { 'Every payment method has its own fee, in a table of functions': 'Strategy', 'The kitchen, the printer and the display react to “sold”': 'Observer', 'Our code calls send(), the company calls it dispatchX()': 'Adapter', 'Before each call, write a line into the log': 'Decorator' }, 'If you can name it, you can google it.'),
      note(
        'Dependencies from outside',
        'The most useful pattern of all has the longest name: **dependency injection**. It only means: do not fetch what you need yourself, let it be **handed** to you.',
        raw('js', `// hard to test: who knows what time it is?
const greetNow = () => (new Date().getHours() < 12 ? "Good morning" : "Good day");

// easy to test
const greet = (now) => (now.getHours() < 12 ? "Good morning" : "Good day");
console.log(greet(new Date(2027, 0, 1, 8)), "/", greet(new Date(2027, 0, 1, 15)));`, { out: 'Good morning / Good day' }),
        'Clock, chance, database, network: hand them in from outside, and you can put in something fake for a test.',
      ),
      sort('Does it need a pattern?', { 'Yes, it helps': ['Six kinds of discounts, and two more every month', 'Three places have to know when an order is paid'], 'No, keep it simple': ['Two cases that never change', 'A script that runs once'] }, 'A Factory for a StrategyProvider with one strategy: this is how good people write bad programs.'),
    ],
    ['Strategy: a table of functions instead of many ifs.', 'Observer: subscribe, be told, unsubscribe.', 'Decorator: wrap a function, and add something.', 'Adapter: a plug between your words and theirs.', 'Hand in from outside what you want to exchange in a test.'],
    [pick('What does `addEventListener` use?', ['Observer', 'Singleton', 'Factory', 'Strategy'], 'You subscribe, and are called when it happens.'), pick('You exchange the SMS company. Which pattern keeps the change small?', ['Adapter', 'Observer', 'Singleton', 'Generator'], 'Only the plug is exchanged, all sockets stay.')],
  ),

  lesson(
    'Tests: sleeping better',
    'write tests that find mistakes, and design code so that it can be tested',
    [
      note(
        'The computer checks the computer',
        'You already test: you start it, click around, and look. A **test** does the same in two milliseconds, every time, also on the day when you are tired.',
        raw('js', `import assert from "node:assert/strict";

const fare = (km, student) => Math.max(13, 13 + (km - 4) * 1.8) * (student ? 0.8 : 1);

assert.equal(fare(3), 13);
assert.equal(fare(10), 23.8);
assert.equal(fare(3, true), 10.4);
console.log("all fine");`, { out: 'all fine' }),
        'If one of them does not fit, it stops with an error: what was expected, what came out, and in which line.',
      ),
      note(
        'In a real project',
        'Node has a test runner built in. Files that end with `.test.js` are found by themselves.',
        raw('js', `import { test } from "node:test";
import assert from "node:assert/strict";
import { fare } from "./fare.js";

test("up to 4 km costs the minimum", () => {
  assert.equal(fare(3), 13);
});

test("a student pays 20% less", () => {
  assert.equal(fare(3, true), 10.4);
});`, { file: 'fare.test.js' }),
        raw('sh', `$ node --test
✔ up to 4 km costs the minimum (0.6ms)
✔ a student pays 20% less (0.1ms)
ℹ pass 2
ℹ fail 0`),
        'Other well-known ones are called **Vitest** and **Jest**. They write `expect(fare(3)).toBe(13)`, and mean the same.',
      ),
      order('The three parts of every test.', ['Arrange: prepare what you need', 'Act: do the one thing', 'Assert: compare with what you expect'], 'If there are three acts in it, it wants to be three tests.'),
      note(
        'Look at the edges',
        'Mistakes do not live in the middle. They live at the borders.',
        table(['What', 'Try'], ['numbers', '0, 1, −1, the border, one before, one after'], ['lists', 'empty, one entry, two equal ones'], ['texts', 'empty, spaces, ñ, very long'], ['dates', 'February 29, December 31, midnight'], ['calls', 'fails, is slow, answers nonsense']),
        raw('js', `import assert from "node:assert/strict";
const average = (list) => list.reduce((a, b) => a + b, 0) / list.length;

assert.equal(average([80, 90]), 85);
console.log(average([]));       // what should come out here?`, { out: 'NaN' }),
        'The test has found a **question**: what is the average of nothing? Somebody has to decide it, and it should not be the user at midnight.',
      ),
      sort('The rule: up to 4 km costs 13 pesos. Which tests are worth writing?', { 'Yes, these': ['4 km', '4.1 km', '0 km'], 'Brings nothing new': ['2 km, if 3 km is already tested', '10 km, 11 km, 12 km and 13 km'] }, 'One in the middle of each area, and everything at the border.'),
      fillraw('Tests for a function that makes an address out of a title.', 'js', `import assert from "node:assert/strict";
const slug = (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

assert.equal(slug("Film Night"), "[[film-night|Film-Night|film night]]");
assert.equal(slug("  50% off! "), "[[50-off|50%-off|-50-off-]]");
assert.[[throws|equal|deepEqual]](() => slug(null));
console.log("fine");`, 'The third one checks that it fails if it should fail. For errors you hand over a function, otherwise it would crash right here.', { out: 'fine' }),
      note(
        'A stand-in for the outside world',
        'A test must not send real mails, or depend on the weather. So you hand in something **fake**, that remembers what was asked of it:',
        raw('js', `import assert from "node:assert/strict";

async function register(name, { db, mail }) {
  const id = await db.save({ name });
  await mail.send(name, "Welcome, number " + id);
  return id;
}

const sent = [];
const fake = {
  db: { save: async () => 7 },
  mail: { send: async (to, text) => sent.push(to + ": " + text) },
};
assert.equal(await register("Ana", fake), 7);
assert.deepEqual(sent, ["Ana: Welcome, number 7"]);
console.log("fine, and no mail was sent");`, { out: 'fine, and no mail was sent' }),
        '`equal` compares objects by identity, `deepEqual` compares what is in them.',
        'You see why “handed in from outside” is so useful: without it, you could not test `register` at all.',
      ),
      note(
        'How many, of which kind?',
        table(['Kind', 'Tests', 'How many'], ['**Unit**', 'one function', 'many, they are fast'], ['**Integration**', 'several parts together, with a real database', 'some'], ['**End to end**', 'a robot clicks through the page', 'few: sign in, buy, pay']),
        '**Coverage** says how many lines were run by tests. 80% is fine. 100% proves nothing: a line can be run without anybody looking at the result.',
        careful('A test that sometimes fails and sometimes does not is worse than none. After a week, nobody believes any of them anymore. Repair it, or delete it.'),
      ),
      order('A user reports a bug. The best order:', ['Find out how to make it happen', 'Write a test that fails because of it', 'Repair the code, until the test is green', 'Run all the other tests, too', 'Tidy up, with green tests in your back'], 'If you write the test first, you know that it can really find the bug.'),
      pick('A function has 120 lines, reads the clock, asks the database and sends a mail. Testing it is terrible. What does that tell you?', ['The function does too much. Take the calculating out of it, into a pure one', 'Testing is a waste of time', 'You need a better test program', 'It needs a comment'], 'Code that is hard to test is mostly hard to understand, too.'),
    ],
    ['Arrange, act, assert. One thing per test.', 'Test the borders, the empty list, and the failure.', 'Fake what lies outside, and hand it in.', 'Many small tests, few with the whole program.', 'Bug: first a failing test, then the repair.'],
    [pick('Which test finds the most mistakes for the rule “from 60 years on: discount”?', ['59 and 60', '30 and 31', '80 and 90', '25'], 'The typical mistake is > instead of >=. Only the border shows it.'), prints('js', `import assert from "node:assert/strict";
let r = "";
try { assert.equal({ a: 1 }, { a: 1 }); r += "1"; } catch { r += "0"; }
try { assert.deepEqual({ a: 1 }, { a: 1 }); r += "1"; } catch { r += "0"; }
console.log(r);`, '01', ['11', '00', '10'], 'equal asks whether it is the same object. deepEqual looks inside.')],
  ),

  project(
    'Baon: an expense tracker for the terminal',
    'A real little tool with modules, a file, errors and tests. You can use it afterwards.',
    note(
      'What it shall do',
      raw('sh', `$ node baon.js add 35 siomai
Saved: siomai ₱35
$ node baon.js add 50 load
Saved: load ₱50
$ node baon.js sum
siomai  ₱35
load    ₱50
Total   ₱85`),
      'Three files: `core.js` calculates, `store.js` reads and writes, `baon.js` talks to the human.',
      graph([['m', 'baon.js---reads the command, prints', 0, 0, 'gold'], ['c', 'core.js---only calculates', 0, 1, 'blue'], ['s', 'store.js---the file', 1, 1, 'blue']], [['m', 'c'], ['m', 's']]),
    ),
    pick('Why does `core.js` not read the file itself?', ['Then it can be tested without a file, and used in a website later', 'Files are slow', 'Modules may not read files', 'It would be too long'], 'Pure in the middle, the dirty world at the edge.'),
    fillraw('core.js, the calculating part.', 'js', `const add = (list, amount, what) => {
  const n = Number(amount);
  if (!(n > 0)) throw new [[RangeError|String|Number]]("The amount must be more than 0, not " + amount);
  if (!what) throw new RangeError("What did you buy?");
  return [[[...list, { what, n }]|list.push({ what, n })|list + { what, n }]];
};
const total = (list) => list.[[reduce|map|filter]]((s, x) => s + x.n, 0);

const a = add([], "35", "siomai");
const b = add(a, "50", "load");
console.log(total(b), a.length);
try { add(b, "abc", "x"); } catch (e) { console.log(e.message); }`, 'A new list each time. a still has one entry. And !(n > 0) also catches NaN, n <= 0 would not.', { out: '85 1\nThe amount must be more than 0, not abc' }),
    prints('js', `console.log(NaN <= 0, !(NaN > 0));`, 'false true', ['true true', 'false false', 'true false'], 'Every comparison with NaN is false. So ask for what should be true, and turn it around.'),
    fillraw('store.js. At the first start there is no file yet.', 'js', `import { readFile, writeFile, rename } from "node:fs/promises";
const file = "baon.json";

async function load() {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (e) {
    if (e.code === "[[ENOENT|EMPTY|404]]") return [];
    throw e;
  }
}
async function save(list) {
  await writeFile(file + ".tmp", JSON.stringify(list, null, 2));
  await rename(file + ".tmp", [[file|"/tmp"|list]]);
}
console.log((await load()).length);
await save([{ what: "siomai", n: 35 }]);
console.log((await load()).length);`, 'First into another file, then rename: if the power goes out while writing, the old file is still whole. You know the trick from Systems Integration.', { out: '0\n1' }),
    pick('If baon.json is broken because somebody edited it by hand, `JSON.parse` throws. What should `load` do?', ['Pass the error on. If it gave back an empty list, the next save would delete everything', 'Return an empty list', 'Delete the file', 'Ignore it'], 'Only the missing file is normal. A broken one is an alarm.'),
    fillraw('baon.js. The commands in a table.', 'js', `const db = [{ what: "siomai", n: 35 }, { what: "load", n: 50 }];
const commands = {
  sum: () => [...db, { what: "Total", n: db.reduce((s, x) => s + x.n, 0) }]
    .map((x) => x.what.[[padEnd|padStart|split]](8) + "₱" + x.n).join("\\n"),
  help: () => "add, sum, help",
};
const run = (name) => (commands[name] [[??|&&|===]] commands.help)();
console.log(run("sum"));
console.log(run("dance"));`, 'Strategy, from the class about patterns. And an unknown command shows the help, instead of crashing.', { out: 'siomai  ₱35\nload    ₱50\nTotal   ₱85\nadd, sum, help' }),
    order('In which order do you build it, so that something works every evening?', ['core.js, with its tests', 'store.js', 'baon.js with add and sum', 'Error messages in human language', 'A README: how do I start it?'], 'From the inside to the outside. After the first evening you have nothing to show, but you know that it calculates correctly.'),
    sort('What comes in version 2, and what never?', { 'Version 2': ['`baon.js sum --month 2027-03`', '`baon.js undo`'], 'Not this program': ['A chat', 'Its own user accounts with passwords'] }, 'A tool that does one thing well is worth ten that can do everything a bit.'),
    note(
      'Now for real',
      'This app cannot save a file for you, but your laptop can. Install Node, make a folder, type `npm init -y`, set `"type": "module"`, and write the three files.',
      steps('It runs with add and sum', '`node --test` is green, with at least five tests', 'Three typing mistakes, and it never shows a stack', 'It is on your GitHub, with a README', 'You have used it for one week'),
      key('The last point is the most important one. Whoever uses his own tool finds more mistakes in a week than any professor.'),
    ),
  ),
];
