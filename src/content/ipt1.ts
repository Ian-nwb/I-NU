/** Integrative Programming, first half: the parts of JavaScript that nobody explains. */
import { careful, fillraw, graph, key, lab, lesson, list, match, note, one, order, pick, prints, raw, sort, steps, table, tryit, value, type Maker } from './types.ts';

const truth: Maker = (r) => {
  const [x, is, why] = one(r, [
    ['0', false, 'Zero is falsy. A common trap with counters.'],
    ['""', false, 'The empty text is falsy.'],
    ['"0"', true, 'A text with one character. Every text that is not empty is truthy.'],
    ['[]', true, 'An empty array is an object, and all objects are truthy. Ask for .length.'],
    ['{}', true, 'All objects are truthy, also empty ones.'],
    ['null', false, 'Nothing, on purpose.'],
    ['undefined', false, 'Nothing was ever put in.'],
    ['NaN', false, 'Not a number, and falsy.'],
    ['"false"', true, 'A text with five letters. It does not matter what they mean.'],
    ['-1', true, 'Only 0 is falsy among the numbers, and NaN.'],
  ] as const);
  return pick(`Is \`${x}\` truthy or falsy?`, is ? ['truthy', 'falsy'] : ['falsy', 'truthy'], why);
};
const kind: Maker = (r) => {
  const [x, is, why] = one(r, [
    ['typeof 3.5', 'number', 'Whole numbers and decimals are the same type.'],
    ['typeof "3"', 'string', 'The quotation marks decide.'],
    ['typeof null', 'object', 'A bug from 1995. It was never repaired, because half of the web depends on it.'],
    ['typeof []', 'object', 'Arrays are objects. Take Array.isArray to be sure.'],
    ['typeof undefined', 'undefined', 'It has a type of its own.'],
    ['typeof (() => 1)', 'function', 'Functions are objects, too, but typeof makes an exception for them.'],
    ['typeof NaN', 'number', 'Not a number is of the type number. Yes.'],
  ] as const);
  return value(`What is \`${x}\`? One word.`, is, why);
};
const method: Maker = (r) => {
  const [need, right, wrong] = one(r, [
    ['the names of all students, as a new list', 'map', ['filter', 'find', 'reduce']],
    ['only the students who have passed', 'filter', ['map', 'find', 'some']],
    ['the first student with the name Ana', 'find', ['filter', 'every', 'map']],
    ['whether at least one has failed', 'some', ['every', 'find', 'map']],
    ['whether all have paid', 'every', ['some', 'filter', 'find']],
    ['the sum of all amounts', 'reduce', ['map', 'filter', 'every']],
  ] as const);
  return pick(`You need ${need}. Which method?`, [right, ...wrong], { map: 'map: one new thing for each old one.', filter: 'filter: a list that is shorter or equal.', find: 'find: one single thing, or undefined.', some: 'some: true as soon as one fits.', every: 'every: true only if all fit.', reduce: 'reduce: many become one.' }[right]);
};

export const IPT1 = [
  lesson(
    'Values, and what they turn into',
    'say what a value is, compare safely, and know when a copy is not a copy',
    [
      note(
        'You can already do it. Now you understand it',
        'In Web Systems you have used JavaScript to make pages move. Here you learn the language itself, with all its strange corners. They are old: it was written in **ten days** in 1995, and nothing may ever be removed, or old pages would break.',
        table(['Type', 'For example'], ['number', '`3`, `3.5`, `NaN`'], ['string', '`"Ana"`'], ['boolean', '`true`'], ['undefined', 'nothing was put in'], ['null', 'nothing, on purpose'], ['bigint, symbol', 'rare'], ['**object**', 'everything else: `{}`, `[]`, functions, dates']),
        'A variable has no type, only the value in it. `const` means: this name will never point to something else. `let`: it may. `var`: you will see why nobody uses it anymore.',
      ),
      prints('js', `console.log(typeof null, typeof [], typeof 0.1);`, 'object object number', ['null array number', 'null object float', 'undefined array number'], 'null is a mistake from 1995, and arrays are objects. So ask `x === null` and `Array.isArray(x)`.'),
      note(
        'Equal, or just similar?',
        '`==` tries to help, and turns one side into the type of the other. `===` compares what is there.',
        raw('js', `console.log(0 == "");
console.log(0 == "0");
console.log("" == "0");
console.log(0 === "0");`, { out: 'true\ntrue\nfalse\nfalse' }),
        'The first is equal to the second, the second to the third, but the first not to the third. No human can remember that. So: always `===`.',
        'Two objects are equal only if they are **the same one**, not if they look alike. And `NaN` is not even equal to itself: ask `Number.isNaN(x)`.',
      ),
      prints('js', `const a = { name: "Ana" };
const b = { name: "Ana" };
const c = a;
console.log(a === b, a === c, NaN === NaN);`, 'false true false', ['true true true', 'false false false', 'true true false'], 'a and c are two names for one object. b is a twin, but another person.'),
      note(
        'Truthy and falsy',
        'In an `if`, every value counts as true or false. There are only a few that are **falsy**:',
        raw('js', `for (const x of [false, 0, "", null, undefined, NaN]) {
  if (!x) console.log(String(x) || "(empty text)");
}
if ([] && {} && "0" && "false") console.log("all of these are truthy");`, { out: 'false\n0\n(empty text)\nnull\nundefined\nNaN\nall of these are truthy' }),
        'The trap: `if (price)` is false for a price of **0**. Do you mean “was something entered”? Then ask exactly that: `price !== undefined`.',
      ),
      note(
        'What if nothing is there?',
        raw('js', `const order = { price: 0, customer: null };

console.log(order.price || 50);        // 0 counts as nothing
console.log(order.price ?? 50);        // only null and undefined
console.log(order.customer?.city);     // stops, instead of crashing
console.log(order.customer?.city ?? "unknown");`, { out: '50\n0\nundefined\nunknown' }),
        table(['Sign', 'Says'], ['`a || b`', 'b, if a is **falsy**. Also with 0 and ""'], ['`a ?? b`', 'b, if a is null or undefined'], ['`a?.b`', 'if a is missing: undefined, and no crash']),
        careful('Do not write `?.` everywhere. It hides mistakes: if a customer must be there, it should crash when he is not.'),
      ),
      fillraw('The discount may be 0. Only if none was set, take 10.', 'js', `const show = (item) => item.discount [[??||‖‖|&&]] 10;
console.log(show({ discount: 0 }), show({}), show({ discount: 25 }));`, 'With || the zero would become 10, and the customer gets a discount that nobody wanted.', { out: '0 10 25' }),
      note(
        'A copy that is none',
        'Numbers and texts are copied. Objects are not: the variable only holds an **arrow** to it.',
        raw('js', `const original = { name: "Ana", grades: [90, 85] };
const same = original;
const flat = { ...original };
const deep = structuredClone(original);

same.name = "Ben";
flat.grades.push(60);
console.log(original.name, original.grades);
console.log(deep.name, deep.grades);`, { out: "Ben [ 90, 85, 60 ]\nAna [ 90, 85 ]" }),
        'The three dots copy only the **first** level. The list inside is still the same one. `structuredClone` copies everything.',
      ),
      prints('js', `const team = ["Ana", "Ben"];
const next = [...team];
next.push("Carla");
const boss = { team };
boss.team.push("Dan");
console.log(team.length, next.length);`, '3 3', ['2 3', '3 4', '4 4'], 'next is a real copy, with Carla. boss.team is the same list as team, so Dan is in there.'),
      note(
        'Texts and numbers',
        raw('js', `console.log("5" + 3, "5" - 3, "5" * "3");
console.log(Number("12px"), parseInt("12px"), Number(""));
console.log(0.1 + 0.2, (0.1 + 0.2).toFixed(2));`, { out: '53 2 15\nNaN 12 0\n0.30000000000000004 0.30' }),
        'With `+`, text wins. With all others, numbers win. So turn everything into a number **once**, at the border, where it comes from a form or a file. Inside of your program there are only real numbers.',
      ),
    ],
    ['A variable has no type, its value has one.', 'Always ===. Objects are equal only if they are the same one.', 'Falsy: false, 0, "", null, undefined, NaN. All else is truthy.', '?? only looks at null and undefined, || at everything falsy.', 'Objects are not copied. Three dots copy one level, structuredClone all.'],
    [truth, truth, kind],
  ),

  lesson(
    'Functions, scope and hoisting',
    'write functions in three ways, and say which variable is meant',
    [
      note(
        'Three ways',
        raw('js', `function add(a, b) {            // declaration
  return a + b;
}
const sub = function (a, b) {   // expression
  return a - b;
};
const mul = (a, b) => a * b;    // arrow

console.log(add(2, 3), sub(2, 3), mul(2, 3));`, { out: '5 -1 6' }),
        table(['', 'Good to know'], ['Declaration', 'can be called **above** the place where it stands'], ['Arrow', 'short, and has no `this` of its own. More on that soon'], ['Arrow without `{}`', 'returns by itself. With `{}` you need return']),
        'To return an object from a short arrow, put it into round brackets: `() => ({ ok: true })`. Otherwise the brace counts as the beginning of a block.',
      ),
      prints('js', `const a = (x) => x * 2;
const b = (x) => { x * 2; };
const c = (x) => ({ x });
console.log(a(4), b(4), c(4));`, '8 undefined { x: 4 }', ['8 8 { x: 4 }', '8 undefined undefined', '8 4 4'], 'In b, the braces make a block, and nobody writes return. A function without return gives undefined.'),
      note(
        'Parameters with extras',
        raw('js', `const greet = (name = "friend", ...others) =>
  "Hi " + name + (others.length ? " and " + others.length + " more" : "");

console.log(greet());
console.log(greet("Ana", "Ben", "Carla"));

const fare = ({ km, student = false }) => (student ? 0.8 : 1) * (13 + km * 1.8);
console.log(fare({ km: 5, student: true }));`, { out: 'Hi friend\nHi Ana and 2 more\n17.6' }),
        list('`= "friend"`: a default, if nothing was given', '`...others`: the rest, as a real array', '`{ km, student }`: take an object apart. Then the order does not matter, and the call reads like a sentence'),
        key('More than two parameters? Take one object.'),
      ),
      fillraw('One function for a poster, with an object as parameter.', 'js', `const poster = ([[{ title, size = "A3" }|title, size|...title]]) => title + " in " + size;
console.log(poster({ title: "Film Night" }), poster({ size: "A5", title: "Quiz" }));`, 'The order in the call does not matter anymore, and size has a default.', { out: 'Film Night in A3 Quiz in A5' }),
      note(
        'Where is a variable valid?',
        'In the block in which it was made, and in all blocks **inside** of it. From the inside you see out, from the outside you do not see in. That is **scope**.',
        raw('js', `const school = "campus";
function room() {
  const teacher = "Ma'am Tag";
  if (true) {
    const teacher = "Sir Hintay";     // another one, only in here
    console.log(teacher, school);
  }
  console.log(teacher);
}
room();
console.log(typeof teacher);`, { out: "Sir Hintay campus\nMa'am Tag\nundefined" }),
        'JavaScript looks from the inside to the outside, and takes the first one that it finds. If a name inside covers one outside, it is called **shadowing**. Allowed, but give them different names.',
      ),
      note(
        'Hoisting, and why var is dead',
        'Before a block runs, JavaScript looks through it once for names.',
        table(['Written with', 'Above its line it is'], ['`function f() {}`', 'ready to use'], ['`var x = 5`', '`undefined`, without any warning'], ['`let`, `const`', 'locked. Touching it is an error']),
        raw('js', `console.log(ready());
console.log(old);
function ready() { return "works"; }
var old = 5;

try {
  console.log(fresh);
  let fresh = 1;
} catch (e) {
  console.log(e.name);
}`, { out: 'works\nundefined\nReferenceError' }),
        'And `var` does not care about blocks, only about functions. It leaks out of every `if` and every `for`. That has cost people years of their lives. Take `const`, and `let` if you have to.',
      ),
      prints('js', `if (true) {
  var a = 1;
  let b = 2;
}
console.log(typeof a, typeof b);`, 'number undefined', ['number number', 'undefined undefined', 'undefined number'], 'var climbs out of the block. let stays where it belongs.'),
      note(
        'Functions are values',
        'You can put them into variables, into lists, hand them over, and return them. That is the key to everything that comes next.',
        raw('js', `const twice = (f) => (x) => f(f(x));
const plus3 = (x) => x + 3;

console.log(twice(plus3)(10));
console.log([1, 2, 3].map(plus3));`, { out: '16\n[ 4, 5, 6 ]' }),
        'Look at the difference: `plus3` is the function itself. `plus3(1)` calls it. If you write `onclick = save()`, you save **now**, and not at the click.',
      ),
      pick('What is wrong with `button.addEventListener("click", send())`?', ['It sends at once, and at the click nothing happens', 'Nothing', 'A button cannot send', 'click must be onclick'], 'Hand over the function, not its result: without the brackets.'),
      note(
        'Pure functions',
        'A function is **pure** if it only looks at its parameters, and only gives back a result. It does not change anything outside, and with the same input the answer is always the same.',
        table(['Pure', 'Not pure'], ['`fare(km)`', 'reads the time, or a global variable'], ['returns a new list', 'changes the list that you gave it'], ['can be tested in one line', 'needs a database']),
        'You cannot write a program only out of them: somebody has to save something. But put as much as possible into pure functions, and keep the rest small.',
      ),
      sort('Pure or not?', { Pure: ['`(a, b) => a + b`', '`(list) => [...list, 1]`'], 'Not pure': ['`(list) => list.push(1)`', '`() => Math.random()`', '`() => new Date()`'] }, 'push changes the list of the caller. The other two answer differently each time.'),
    ],
    ['Declarations can be called above their line, arrows are short.', 'Arrow with braces: write return.', 'From the inside you see out, never the other way around.', 'const, else let, never var.', 'f is the function, f() is its result.'],
    [prints('js', `let x = 1;
function f() { x = 2; let y = 3; return y; }
f();
console.log(x, typeof y);`, '2 undefined', ['1 number', '1 undefined', '2 number'], 'f changes the x outside. Its own y is gone when it ends.'), pick('What does an arrow function with braces, but without return, give back?', ['undefined', 'The last line', 'null', 'An error'], 'Only the short form without braces returns by itself.')],
  ),

  lesson(
    'Closures: functions with a memory',
    'use a closure to hide something, and explain the most famous interview question',
    [
      note(
        'A backpack',
        'If a function is made **inside** another one, it takes the variables around it along, like in a backpack. Also when the outer function is long gone.',
        raw('js', `function counter() {
  let n = 0;
  return () => ++n;
}
const a = counter();
const b = counter();
console.log(a(), a(), a(), b());`, { out: '1 2 3 1' }),
        '`counter` has ended. Its `n` should be gone. But the small function still needs it, so it stays alive, in its backpack. This is a **closure**. And a and b have a backpack **each**.',
      ),
      prints('js', `function make(word) {
  return (name) => word + ", " + name;
}
const hi = make("Hi");
const bye = make("Bye");
hi("Ana");
console.log(bye("Ben"));`, 'Bye, Ben', ['Hi, Ben', 'Bye, Ana', 'undefined, Ben'], 'hi carries “Hi”, bye carries “Bye”. They know nothing about each other.'),
      note(
        'Private, without a class',
        'Nobody can reach into the backpack from outside. So you can hide things:',
        raw('js', `function wallet(start) {
  let money = start;
  return {
    pay(x) {
      if (x > money) return "not enough";
      money -= x;
      return "ok";
    },
    left: () => money,
  };
}
const w = wallet(100);
console.log(w.pay(30), w.pay(500), w.left(), w.money);`, { out: 'ok not enough 70 undefined' }),
        'There is no way to simply write `w.money = 1000000`. The only doors are `pay` and `left`.',
      ),
      fillraw('A function that works only once, for example for the button “Pay”.', 'js', `function once(f) {
  let done = [[false|true|f]];
  return (...args) => {
    if (done) return "already done";
    done = [[true|false|null]];
    return [[f(...args)|f|args]];
  };
}
const pay = once((x) => "paid " + x);
console.log(pay(50), "/", pay(50));`, 'The little flag lives in the closure. Each call of once() makes a new one.', { out: 'paid 50 / already done' }),
      note(
        'The question from the job interview',
        raw('js', `const old = [];
for (var i = 0; i < 3; i++) old.push(() => i);
console.log(old.map((f) => f()));

const good = [];
for (let i = 0; i < 3; i++) good.push(() => i);
console.log(good.map((f) => f()));`, { out: '[ 3, 3, 3 ]\n[ 0, 1, 2 ]' }),
        'A closure holds the **variable**, not its value. With `var` there is only one `i` for the whole loop, and at the end it is 3. With `let`, each round gets a fresh `i` of its own.',
      ),
      prints('js', `let price = 10;
const show = () => price;
price = 99;
console.log(show());`, '99', ['10', 'undefined', '109'], 'The variable is in the backpack, not a photo of it. When it changes, show sees it.'),
      note(
        'Remembering expensive answers',
        raw('js', `function remember(f) {
  const known = new Map();
  return (x) => {
    if (!known.has(x)) known.set(x, f(x));
    return known.get(x);
  };
}
let work = 0;
const square = remember((x) => { work++; return x * x; });
console.log(square(12), square(12), square(12), "calculated:", work);`, { out: '144 144 144 calculated: 1' }),
        'It is called **memoization**. It only works with pure functions. With one that asks the time, you would get the time of this morning all day long.',
      ),
      note(
        'Wait until he has finished typing',
        'A search field asks the server at each letter: s, si, sio, siom … **Debounce** waits until nobody has typed for a moment. The timer lives in a closure.',
        raw('js', `function debounce(f, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => f(...args), ms);
  };
}
const search = debounce((word) => console.log("asking for", word), 30);
search("s");
search("sio");
search("siomai");`, { out: 'asking for siomai' }),
        'Three calls, one question to the server. You will write this function in every company, or take it from a library.',
      ),
      note(
        'Now you',
        tryit('js', 'Write a function `countdown(from)`. Each call of the result gives the next smaller number, and after 0 it says “lift off”.', `function countdown(from) {
  // your code

}
const next = countdown(2);
console.log(next(), next(), next(), next());
// should print: 2 1 0 lift off`),
        careful('A closure keeps things alive. If a function that hangs on a button holds a list with a million entries, this list stays in the memory as long as the button. Take listeners away when you no longer need them.'),
      ),
      match('What is it good for?', { 'A counter that nobody can cheat': 'Hidden variable', 'Do not calculate the same thing twice': 'Memoization', 'Ask only when the typing has stopped': 'Debounce', 'The button “Pay” works a single time': 'Once' }, 'Four famous helpers, and all of them are a function that returns a function.'),
    ],
    ['A function takes along the variables around the place where it was written.', 'Each call of the outer function makes a new backpack.', 'It holds the variable, not a copy of the value.', 'So you can hide things, count, remember and wait.', 'With let, each round of a loop has a variable of its own.'],
    [prints('js', `const f = [];
for (let i = 0; i < 2; i++) f.push(() => i * 10);
console.log(f[0](), f[1]());`, '0 10', ['20 20', '10 10', '0 0'], 'let: each round has its own i.'), pick('What is a closure?', ['A function together with the variables around it', 'The end of a program', 'A locked file', 'A class without methods'], 'It sees them, also when the outer function has already ended.')],
  ),

  lesson(
    'Objects, and the famous this',
    'take objects apart and put them together, and say what this is in every call',
    [
      note(
        'Short ways',
        raw('js', `const name = "Ana", key = "year";
const s = { name, [key]: 3, greet() { return "Hi"; } };
console.log(s);

const { name: who, year, city = "unknown", ...rest } = s;
console.log(who, year, city, Object.keys(rest));

const moved = { ...s, year: 4 };
console.log(moved.year, s.year);`, { out: "{ name: 'Ana', year: 3, greet: [Function: greet] }\nAna 3 unknown [ 'greet' ]\n4 3" }),
        table(['Written', 'Means'], ['`{ name }`', '`name: name`'], ['`[key]: 3`', 'the name of the field comes from a variable'], ['`{ name: who }` on the left', 'take name, and call it who'], ['`{ ...s, year: 4 }`', 'a copy with one change. The last one wins']),
      ),
      prints('js', `const base = { a: 1, b: 2 };
console.log({ ...base, b: 9 }.b, { b: 9, ...base }.b);`, '9 2', ['9 9', '2 9', '2 2'], 'From left to right, the later one covers the earlier one.'),
      note(
        'Walking through',
        raw('js', `const prices = { siomai: 35, gulaman: 15, rice: 12 };

for (const [name, p] of Object.entries(prices)) console.log(name, p);
console.log(Object.values(prices).reduce((a, b) => a + b));

const doubled = Object.fromEntries(
  Object.entries(prices).map(([n, p]) => [n, p * 2]),
);
console.log(doubled.siomai);`, { out: 'siomai 35\ngulaman 15\nrice 12\n62\n70' }),
        'Object → list of pairs → change → object again. This trick replaces twenty lines of loops.',
        'Are the keys unknown, or are there many of them, or do they change all the time? Then take a **Map**: it knows its size, keeps the order, and any value can be a key.',
      ),
      note(
        'this is decided at the call',
        '`this` is not “the object in which the function stands”. It is decided anew at **each call**. Look at what stands **left of the dot**:',
        raw('js', `const ana = { name: "Ana", hi() { return "I am " + this?.name; } };
const ben = { name: "Ben", hi: ana.hi };

console.log(ana.hi());
console.log(ben.hi());

const lost = ana.hi;
console.log(lost());`, { out: 'I am Ana\nI am Ben\nI am undefined' }),
        'Three times the same function. Left of the dot stands ana, then ben, then nobody. So `this` gets lost.',
      ),
      order('The four rules for this. Which one is asked first?', ['Arrow function? Then it is the this of the place where it was written', 'Called with new? Then it is the new object', 'With call, apply or bind? Then it is what you give it', 'With a dot? Then it is what stands left of it', 'None of it: undefined'], 'In 95% of all cases it is the first or the fourth one.'),
      note(
        'Where it gets lost',
        'As soon as you hand over a method: to a timer, to a button, to `map`.',
        raw('js', `class Shop {
  name = "Sari-sari";
  hi() { return this?.name; }
  safe = () => this.name;
}
const s = new Shop();
const later = (f) => f();              // like a button or a timer

console.log(later(s.hi));
console.log(later(() => s.hi()));
console.log(later(s.hi.bind(s)));
console.log(later(s.safe));`, { out: 'undefined\nSari-sari\nSari-sari\nSari-sari' }),
        table(['Repair', 'How'], ['wrap it', '`() => s.hi()`. Easy to read'], ['`bind`', 'makes a new function that is tied to s'], ['arrow in the class', 'it has no this of its own, so it takes the one of the object']),
      ),
      prints('js', `const team = {
  name: "Dev",
  people: ["Ana", "Ben"],
  list() {
    return this.people.map((p) => p + "@" + this.name);
  },
};
console.log(team.list());`, "[ 'Ana@Dev', 'Ben@Dev' ]", ["[ 'Ana@undefined', 'Ben@undefined' ]", "[ 'Ana', 'Ben' ]", '[ undefined, undefined ]'], 'The arrow inside has no this of its own. It takes the one of list(), and there it is team. With `function (p) { … }` it would be lost.'),
      fillraw('The button shall call `save` of this form. Do not lose this.', 'js', `const form = {
  data: "Ana Reyes",
  save() { return "saved: " + this?.data; },
};
const click = (f) => f();
console.log(click([[() => form.save()|form.save|form.save()?.x]]));`, 'With `form.save` alone, nobody stands left of the dot anymore when it is called.', { out: 'saved: Ana Reyes' }),
      note(
        'Getters, and freezing',
        raw('js', `const cart = {
  items: [35, 15],
  get total() { return this.items.reduce((a, b) => a + b, 0); },
};
cart.items.push(12);
console.log(cart.total);

const fixed = Object.freeze({ vat: 12, list: [1] });
fixed.list.push(2);
console.log(Object.isFrozen(fixed), fixed.list);`, { out: '62\ntrue [ 1, 2 ]' }),
        'A **getter** looks like a field, but calculates freshly each time. So total can never be out of date.',
        '`freeze` protects only the first level, like the three dots. And `const` protects only the name, not what is inside.',
      ),
      pick('`const user = { name: "Ana" }; user.name = "Ben";` What happens?', ['It works, const only protects the name user', 'An error, because of const', 'Nothing, silently', 'user becomes undefined'], '`user = something else` would be the error. If you want to protect what is inside: Object.freeze.'),
    ],
    ['{ ...a, x: 1 } is a copy with one change.', 'Object.entries and fromEntries turn objects into lists and back.', 'this is what stands left of the dot, at the call.', 'Arrows have no this of their own.', 'Hand over a method? Wrap it, or it loses its this.'],
    [prints('js', `const a = { n: 1, get() { return this.n; } };
const b = { n: 2 };
b.get = a.get;
console.log(a.get(), b.get());`, '1 2', ['1 1', '2 2', '1 undefined'], 'Left of the dot stands b, so this is b.'), pick('Which kind of function has no this of its own?', ['Arrow functions', 'Methods', 'Functions with a name', 'Functions in classes'], 'That makes them perfect inside of methods, and useless as methods.')],
  ),

  lesson(
    'Prototypes and classes',
    'build classes, and know what is really going on below them',
    [
      note(
        'Where does push come from?',
        '`[1, 2].push(3)`. But the array has no field `push`. Where is it, then? Each object has a secret arrow to another one, its **prototype**. If something is not found, JavaScript looks there. And then at the prototype of the prototype.',
        graph([['a', '[1, 2]', 0, 0, 'gold'], ['p', 'Array.prototype---push, map, …', 0, 1, 'blue'], ['o', 'Object.prototype---toString, …', 0, 2, 'blue'], ['n', 'null', 0, 3, 'plain']], [['a', 'p', 'not here? ask there'], ['p', 'o'], ['o', 'n', 'the end: undefined']]),
        'So a million arrays share **one** push. This is the only kind of inheritance that JavaScript has.',
      ),
      prints('js', `const animal = { legs: 4, sound: "?" };
const dog = Object.create(animal);
dog.sound = "aw";
console.log(dog.sound, dog.legs, Object.keys(dog));`, "aw 4 [ 'sound' ]", ["aw undefined [ 'sound' ]", "? 4 [ 'legs', 'sound' ]", "aw 4 [ 'legs', 'sound' ]"], 'sound is found in dog itself. legs is not, so it comes from the prototype. Object.keys only shows what is its own.'),
      note(
        'class: the friendly face',
        raw('js', `class Student {
  #grades = [];                       // private, really
  static count = 0;
  constructor(name) {
    this.name = name;
    Student.count++;
  }
  add(g) { this.#grades.push(g); return this; }
  get average() {
    return this.#grades.reduce((a, b) => a + b, 0) / this.#grades.length;
  }
}
const ana = new Student("Ana").add(90).add(80);
console.log(ana.average, ana.grades, Student.count);`, { out: '85 undefined 1' }),
        table(['Piece', 'Is'], ['`#grades`', 'private. Outside, it is not even readable'], ['`static`', 'belongs to the class, not to each student'], ['`return this`', 'so you can chain calls'], ['`get average()`', 'used without brackets: `ana.average`']),
        'The methods stand once in `Student.prototype`. `class` is only a nicer way to write what was always there.',
      ),
      fillraw('A bank account. Nobody shall change the balance from outside.', 'js', `class Account {
  [[#balance|balance|static balance]] = 0;
  deposit(x) {
    if (x <= 0) throw new Error("Only more than 0");
    this.#balance += x;
    return [[this|x|true]];
  }
  [[get balance|balance|static balance]]() { return this.#balance; }
}
const a = new Account();
console.log(a.deposit(100).deposit(50).balance);`, 'Private field, chain with this, getter without brackets.', { out: '150' }),
      note(
        'Inheritance',
        raw('js', `class Person {
  constructor(name) { this.name = name; }
  hello() { return "I am " + this.name; }
}
class Teacher extends Person {
  constructor(name, subject) {
    super(name);
    this.subject = subject;
  }
  hello() { return super.hello() + ", and I teach " + this.subject; }
}
const t = new Teacher("Sir Hintay", "waiting");
console.log(t.hello());
console.log(t instanceof Teacher, t instanceof Person);`, { out: 'I am Sir Hintay, and I teach waiting\ntrue true' }),
        list('`super(...)` calls the constructor above. It has to stand **before** the first `this`', '`super.hello()` calls the method above', 'If you write no constructor, the one above is taken'),
      ),
      prints('js', `class A { who() { return "A"; } hi() { return "I am " + this.who(); } }
class B extends A { who() { return "B"; } }
console.log(new B().hi());`, 'I am B', ['I am A', 'I am undefined', 'I am AB'], 'hi stands in A, but this is the B. So the who of B is taken. You know this as polymorphism.'),
      note(
        'You do not always need a class',
        'In Java, everything stands in a class. In JavaScript you may take what fits:',
        table(['You have', 'Take'], ['only data', 'an object: `{ name, year }`'], ['only a calculation', 'a function'], ['data **and** rules that belong together, many of them', 'a class'], ['one single thing', 'a module with functions']),
        'And instead of a deep tree of classes, put things **together** out of small parts:',
        raw('js', `const canSwim = { swim() { return this.name + " swims"; } };
const canFly = { fly() { return this.name + " flies"; } };
const duck = Object.assign({ name: "Duck" }, canSwim, canFly);
console.log(duck.swim(), "/", duck.fly());`, { out: 'Duck swims / Duck flies' }),
      ),
      sort('Class, function or simple object?', { Class: ['A game character with health and attacks', 'A connection to a database that is opened and closed'], Function: ['Work out the fare'], Object: ['The settings of the program'] }, 'If a class has only one method and a constructor, it wants to be a function.'),
      pick('Why is it a bad idea to add your own method to `Array.prototype`?', ['All arrays in the whole program get it, and one day the language brings one with the same name', 'It is not possible', 'It makes arrays slower', 'It is only allowed in classes'], 'That has really happened. Because old websites had their own `flatten`, the official one had to be called `flat`. There was a suggestion to call it `smoosh`.'),
    ],
    ['If something is missing, JavaScript looks into the prototype.', 'class is a nicer way to write prototypes.', '#field is private, static belongs to the class.', 'super first, then this.', 'Not everything needs a class.'],
    [pick('Where do the methods of a class live?', ['Once, in its prototype', 'In every object, as a copy', 'In the constructor', 'In a file of their own'], 'So a million students share one add().'), pick('What does `#` in front of a field mean?', ['It is private', 'It is a number', 'It is a comment', 'It is static'], 'Outside of the class it does not exist, not even for reading.')],
  ),

  lesson(
    'Modules: one thing per file',
    'cut a program into files that know only what they need',
    [
      note(
        'Before modules',
        'In the old days, all scripts of a page shared one big room. If two of them had a variable `name`, the second one won. Today every file is a **module**: a room of its own. Only what you **export** can be seen from outside.',
        raw('js', `const RATE = 1.8;                          // stays in here
export const fare = (km) => 13 + km * RATE;
export const discount = (f) => f * 0.8;`, { file: 'fare.js' }),
        raw('js', `import { fare, discount } from "./fare.js";

console.log(discount(fare(5)));`, { file: 'main.js' }),
        '`RATE` cannot be reached from `main.js`. So you can rename it tomorrow without asking anybody.',
      ),
      pick('main.js wants to use `RATE`. What happens?', ['An error: it was not exported', 'It works, both are in the same folder', 'It is undefined, without an error', 'The browser asks for a password'], 'And that is good. What is not exported is nobody’s business.'),
      note(
        'With a name, or the main thing',
        table(['', 'Named', 'Default'], ['In the file', '`export const fare = …`', '`export default class Shop {}`'], ['Fetch it', '`import { fare } from …`', '`import Shop from …`'], ['How many', 'as many as you like', 'one per file'], ['Rename', '`{ fare as price }`', 'any name you like']),
        'Prefer **named** ones: the editor finds them by itself, and everybody calls the same thing by the same name. Default is common for components in React.',
        raw('js', `import Shop, { VAT, round } from "./shop.js";
import * as fares from "./fare.js";
import "./setup.js";                        // only run it`),
      ),
      match('What does the line fetch?', { 'import { fare } from "./fare.js"': 'One named thing', 'import Shop from "./shop.js"': 'The default of the file', 'import * as f from "./fare.js"': 'Everything, in one object', 'import "./setup.js"': 'Nothing, it only runs the file' }, 'The braces make the difference. If you forget them, you ask for the default, and get undefined.'),
      note(
        'The path decides',
        table(['Begins with', 'Is searched'], ['`./` or `../`', 'in your own folders'], ['nothing: `"express"`', 'in `node_modules`, installed with npm'], ['`node:fs`', 'built into Node']),
        'In the browser and in Node, the ending `.js` has to stand there. Tools like Vite allow you to leave it out.',
        'In the page: `<script type="module" src="main.js">`. In Node: `"type": "module"` in the package.json.',
      ),
      sort('Where does it come from?', { 'Your own file': ['"./users.js"', '"../db/connect.js"'], 'Installed with npm': ['"express"', '"zod"'], 'Built into Node': ['"node:fs/promises"', '"node:path"'] }, 'If the two dots pile up like `../../../../`, the file stands in the wrong place.'),
      note(
        'The older brother: require',
        'Node is older than the modules of the language. So it had its own ones, and you still meet them everywhere:',
        table(['CommonJS, old', 'ES modules, today'], ['`const fs = require("fs")`', '`import fs from "node:fs"`'], ['`module.exports = { fare }`', '`export { fare }`'], ['loads at this line, also in an `if`', 'loaded before everything else']),
        'For new projects take the right side. If you see `Cannot use import statement outside a module`, the line `"type": "module"` is missing in the package.json.',
        'If you want to load something only when it is needed, there is a function for it: `const { draw } = await import("./chart.js")`. Websites get faster by this: the big chart is only fetched when somebody opens it.',
      ),
      pick('What does `SyntaxError: Cannot use import statement outside a module` want?', ['`"type": "module"` in the package.json', 'A new version of the browser', 'All imports at the end of the file', 'The file must be deleted'], 'Node thinks that this is an old CommonJS file. You can also call it `.mjs`.'),
      note(
        'What belongs together?',
        'Cut by **subject**, not by kind. If you change something in enrollment, you want to open one folder, not five.',
        raw('txt', `by kind          by subject

controllers/     students/
  student.js       routes.js
  payment.js       service.js
services/          data.js
  student.js     payments/
  payment.js       routes.js
data/              service.js`),
        list('One file, one topic. If you need “and” to describe it, cut it', 'Few exports. Each one is a promise', 'No circles: a.js fetches b.js, and b.js fetches a.js. Then one of them gets undefined. Move the common part into a third file'),
      ),
      pick('a.js imports b.js, and b.js imports a.js. Sometimes a function is undefined. What is the clean solution?', ['Move what both need into c.js', 'Import both twice', 'Put everything into one file', 'A setTimeout before the import'], 'A circle nearly always says: here is a third thing that has no name yet.'),
      fillraw('A module, loaded out of a text so that it can run here.', 'js', `const file = \`
  const secret = 42;
  [[export|return|public]] const half = () => secret / 2;
\`;
const m = await [[import|require|export]]("data:text/javascript," + encodeURIComponent(file));
console.log(m.half(), m.[[secret|half|half()]]);`, 'half was exported, secret was not. It is not an error to ask for it here, it is simply undefined.', { out: '21 undefined' }),
    ],
    ['Every file is a room of its own. Only exports can be seen.', 'Named with braces, default without.', './ is your file, a bare name comes from npm, node: is built in.', 'ES modules need "type": "module" in Node.', 'Cut by subject, and avoid circles.'],
    [pick('`import { x } from "./a.js"` gives undefined, although a.js has `export default x`. Why?', ['The braces ask for a named export', 'a.js is too big', 'x is a private word', 'The path is wrong'], 'Without braces: `import x from "./a.js"`.'), pick('How do you load a big file only when it is needed?', ['`await import("./big.js")`', '`import "./big.js" later`', '`require.later("./big.js")`', 'That is not possible'], 'The function import() gives a promise.')],
  ),

  lab(
    'Seven broken things',
    'An app from last semester. Each page has one mistake, and all of them really happen.',
    note(
      'How to look for a mistake',
      steps('Read the **whole** message, also the line number', 'Print what is really there, not what you believe', 'Make it smaller, until only the broken part is left', 'Change **one** thing, and look'),
      'Most mistakes in JavaScript have one of three reasons: something is `undefined`, somebody forgot to wait, or `this` got lost.',
    ),
    fillraw('The total shows “03515” instead of 50.', 'js', `const typed = ["35", "15"];        // from a form
let total = 0;
for (const t of typed) total += [[Number(t)|t|String(t)]];
console.log(total);`, 'What comes out of a form is always text. Turn it into a number at the border.', { out: '50' }),
    fillraw('A free item shows “no price”.', 'js', `const label = (p) => ([[p === undefined|!p|p === 0]] ? "no price" : "₱" + p);
console.log(label(0), label(35), label());`, 'Zero is falsy. So ask for what you really mean.', { out: '₱0 ₱35 no price' }),
    fillraw('If you change the copy, the original changes, too.', 'js', `const template = { title: "", tags: ["new"] };
const post = [[structuredClone(template)|{ ...template }|template]];
post.tags.push("sale");
console.log(template.tags, post.tags);`, 'The three dots copy only the first level. tags was the same list.', { out: "[ 'new' ] [ 'new', 'sale' ]" }),
    fillraw('The timer says “undefined is ringing”.', 'js', `const clock = {
  name: "Alarm",
  ring() { console.log(this?.name + " is ringing"); },
};
setTimeout([[() => clock.ring()|clock.ring|this.ring]], 5);`, 'Handed over alone, the method forgets its owner.', { out: 'Alarm is ringing' }),
    fillraw('All three buttons delete the last row.', 'js', `const clicks = [];
for ([[let|var]] i = 0; i < 3; i++) clicks.push(() => "delete row " + i);
console.log(clicks[0](), clicks[2]());`, 'With var, all three share one i, and that is 3 at the end.', { out: 'delete row 0 delete row 2' }),
    fillraw('The list is not sorted correctly: 100, 25, 9.', 'js', `const prices = [9, 100, 25];
console.log(prices.toSorted([[(a, b) => a - b|(a, b) => b - a|(a, b) => a > b]]));`, 'Without a function, sort compares **texts**, and "100" comes before "25". The function has to give a number, not true or false.', { out: '[ 9, 25, 100 ]' }),
    fillraw('It crashes for customers without an address.', 'js', `const city = (c) => c.address[[?.city ?? "unknown"|.city ‖‖ "unknown"|.city?.name]];
console.log(city({ address: { city: "Naga" } }), city({}));`, 'Here it is allowed that the address is missing. So ?. is the right tool.', { out: 'Naga unknown' }),
    pick('Seven repairs later: how do you prevent the same mistakes next time?', ['A test for each one, before it is repaired', 'A bigger monitor', 'Never touch the file again', 'More comments'], 'First write a test that fails because of the bug. Then repair. The mistake can never come back unnoticed.'),
  ),

  lesson(
    'Arrays, iterators and generators',
    'replace loops by sentences, and walk through things that have no end',
    [
      note(
        'What, not how',
        raw('js', `const orders = [
  { who: "Ana", total: 120, paid: true },
  { who: "Ben", total: 80, paid: false },
  { who: "Carla", total: 200, paid: true },
];
const names = orders
  .filter((o) => o.paid)
  .map((o) => o.who);
const sum = orders.reduce((s, o) => s + o.total, 0);
console.log(names, sum);`, { out: "[ 'Ana', 'Carla' ] 400" }),
        'You can read it aloud: of the orders, take the paid ones, and of these the names. The original stays as it was.',
        table(['Method', 'Gives'], ['`map`', 'a new list, just as long'], ['`filter`', 'a new list, shorter or equal'], ['`find`', '**one** thing, or undefined'], ['`some`, `every`', 'true or false'], ['`reduce`', 'one single value out of all']),
      ),
      fillraw('The names of all who still have to pay more than 50, separated by a comma.', 'js', `const orders = [["Ana", 120, true], ["Ben", 80, false], ["Dan", 20, false], ["Eva", 60, false]];
console.log(
  orders
    .[[filter|map|find]](([, total, paid]) => !paid && total > 50)
    .[[map|filter|forEach]](([who]) => who)
    .[[join|split|concat]](", "),
);`, 'Choose, change, put together. Most evaluations look like this.', { out: 'Ben, Eva' }),
      note(
        'Who changes the original?',
        table(['Changes it', 'Makes a new one'], ['`push`, `pop`', '`[...a, x]`, `a.slice(0, -1)`'], ['`sort`', '`toSorted`'], ['`reverse`', '`toReversed`'], ['`splice`', '`toSpliced`, `filter`'], ['`a[2] = x`', '`a.with(2, x)`']),
        raw('js', `const a = [3, 1, 2];
const b = a.sort();
console.log(a, a === b);
const c = [3, 1, 2];
console.log(c.toSorted(), c);`, { out: '[ 1, 2, 3 ] true\n[ 1, 2, 3 ] [ 3, 1, 2 ]' }),
        'In React, this is the difference between “the page is drawn anew” and “nothing happens, and you search for an hour”.',
      ),
      prints('js', `const list = [10, 9, 1];
console.log(list.toSorted(), list.toSorted((a, b) => a - b));`, '[ 1, 10, 9 ] [ 1, 9, 10 ]', ['[ 1, 9, 10 ] [ 1, 9, 10 ]', '[ 10, 9, 1 ] [ 1, 9, 10 ]', '[ 1, 10, 9 ] [ 10, 9, 1 ]'], 'Without a function, numbers are compared like words in a dictionary, and "10" comes before "9".'),
      note(
        'Groups, sets and maps',
        raw('js', `const people = [["Ana", "BSIT"], ["Ben", "BSCS"], ["Eva", "BSIT"]];

const by = Object.groupBy(people, ([, course]) => course);
console.log(Object.entries(by).map(([c, p]) => c + ": " + p.length));

console.log([...new Set(["a", "b", "a"])]);

const count = new Map();
for (const letter of "banana") count.set(letter, (count.get(letter) ?? 0) + 1);
console.log(count);`, { out: "[ 'BSIT: 2', 'BSCS: 1' ]\n[ 'a', 'b' ]\nMap(3) { 'b' => 1, 'a' => 3, 'n' => 2 }" }),
        '`[...new Set(list)]` is the shortest way to throw out doubles. And with a Set, “is it in there?” takes no time, also with a million entries.',
      ),
      note(
        'reduce, without fear',
        'reduce has two parts: what we have so far, and the next one. What you return is “so far” in the next round.',
        raw('js', `const nums = [4, 7, 2];
const max = nums.reduce((best, n) => (n > best ? n : best));
const log = nums.reduce((sofar, n) => {
  console.log(sofar, "+", n);
  return sofar + n;
}, 0);
console.log(max, log);`, { out: '0 + 4\n4 + 7\n11 + 2\n7 13' }),
        'If a reduce gets longer than two lines, write a normal `for`. Nobody gives you a prize for a riddle.',
      ),
      value('`[1, 2, 3, 4].reduce((a, b) => a * b, 1)`: what comes out?', 24, '1 × 1 × 2 × 3 × 4. The 1 at the end is the beginning. For products take 1, for sums 0.'),
      note(
        'What can be walked through',
        '`for … of` works with arrays, texts, Maps, Sets, and with everything that can hand out one thing after the other: it is **iterable**. You can write such things yourself, most easily with a **generator**, a function that can pause:',
        raw('js', `function* tickets() {
  let n = 1;
  while (true) yield "No. " + n++;     // endless, and no problem
}
const line = tickets();
console.log(line.next().value, line.next().value);

for (const t of tickets()) {
  if (t === "No. 4") break;
  console.log(t);
}`, { out: 'No. 1 No. 2\nNo. 1\nNo. 2\nNo. 3' }),
        '`yield` gives something out and falls asleep, until somebody asks for the next one. So only what is needed is calculated. For a file with ten million lines, this is the difference between “runs” and “memory full”.',
      ),
      prints('js', `function* g() {
  console.log("start");
  yield 1;
  console.log("on");
  yield 2;
}
const it = g();
console.log("ready");
it.next();
it.next();`, 'ready\nstart\non', ['start\nready\non', 'start\non\nready', 'ready\nstart'], 'Calling g() runs nothing at all. Only the first next() wakes it up.'),
      note(
        'Now you',
        tryit('js', 'Here are 6 grades. Print the average of those that passed (75 or more), rounded to one decimal. Without a for loop.', `const grades = [88, 62, 75, 91, 70, 84];

// your code: filter, then reduce

`),
        'Did you get 84.5? If 78.3 came out, the filter is missing. If you got NaN, look at what you divide by.',
      ),
    ],
    ['map changes, filter chooses, find takes one, reduce makes one out of many.', 'sort, reverse, push and splice change the original.', 'Sorting numbers needs (a, b) => a - b.', 'Set against doubles, Map for counting, groupBy for groups.', 'A generator gives out one thing at a time, and pauses.'],
    [method, method, prints('js', `console.log([1, 2, 3].map((x) => x > 1).filter(Boolean).length);`, '2', ['3', '1', 'true'], 'map gives false, true, true. filter(Boolean) keeps the two true ones.')],
  ),
];
