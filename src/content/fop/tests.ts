import { bug, careful, code, fill, int, key, list, match, note, one, order, out, pick, row, sort, steps, table, value, type Maker, type Task, type Test } from '../types.ts';

/* --------------------------------------------- questions that are made fresh */

/** Up to three wrong answers that differ from the right one and from each other. */
const apart = (right: string, ...wrong: string[]): string[] => [...new Set(wrong)].filter((w) => w !== right).slice(0, 3);

const divide: Maker = (r) => {
  const b = int(r, 3, 9);
  const q = int(r, 2, 9);
  const rest = int(r, 1, b - 1);
  const a = b * q + rest;
  return out(`a = ${a}\nb = ${b}\nprint a / b\nprint a % b`, [`${q}\n${rest === 1 ? 2 : rest - 1}`, `${q + 1}\n${rest}`, `${rest}\n${q}`], `${b} fits ${q} times into ${a}. That makes ${b * q}, and ${rest} is left over.`);
};
const first: Maker = (r) => {
  const [a, b, c] = [int(r, 2, 9), int(r, 2, 6), int(r, 2, 5)];
  return out(`x = ${a} + ${b} * ${c}\nprint x`, [String((a + b) * c), String(a * b + c), String(a + b + c)], `Times comes before plus: ${b} × ${c} is ${b * c}, plus ${a} is ${a + b * c}.`);
};
const copy: Maker = (r) => {
  const [a, k] = [int(r, 5, 40), int(r, 2, 9)];
  return out(`x = ${a}\ny = x\nx += ${k}\nprint y`, [String(a + k), String(k), 'x'], `\`y\` got a copy of ${a}. Changing \`x\` later does not touch it.`);
};
const change: Maker = (r) => {
  const [a, b, c] = [int(r, 5, 20), int(r, 2, 6), int(r, 2, 4)];
  return out(`n = ${a}\nn -= ${b}\nn *= ${c}\nprint n`, [String(a - b * c), String((a + b) * c), String(a * c)], `${a} - ${b} is ${a - b}, times ${c} is ${(a - b) * c}.`);
};
const limit: Maker = (r) => {
  const l = one(r, [60, 75, 80, 90]);
  const s = one(r, [l, l, l - 1, l + 1]);
  const op = one(r, ['>=', '>', '<', '<=']);
  const yes = op === '>=' ? s >= l : op === '>' ? s > l : op === '<' ? s < l : s <= l;
  return out(`score = ${s}\nif score ${op} ${l}\n    print "yes"\nelse\n    print "no"`, [yes ? 'no' : 'yes', 'yes\nno', String(s)], s === l ? `${s} is exactly the limit. \`${op}\` ${op.length > 1 ? 'includes' : 'does not include'} it.` : `Is ${s} ${op} ${l}? ${yes ? 'Yes' : 'No'}.`);
};
const chain: Maker = (r) => {
  const s = int(r, 50, 100);
  const all = ['Gold', 'Silver', 'Bronze', 'Thank you'];
  const i = s >= 95 ? 0 : s >= 85 ? 1 : s >= 75 ? 2 : 3;
  return out(`score = ${s}\nif score >= 95\n    print "Gold"\nelse if score >= 85\n    print "Silver"\nelse if score >= 75\n    print "Bronze"\nelse\n    print "Thank you"`, all.filter((_, k) => k !== i), `From top to bottom, the first true question wins. For ${s} that is “${all[i]}”.`);
};
const grow: Maker = (r) => {
  const [a, by, end] = [int(r, 1, 3), int(r, 2, 3), int(r, 20, 60)];
  let n = a;
  while (n < end) n *= by;
  return out(`n = ${a}\nwhile n < ${end}\n    n *= ${by}\nprint n`, [String(n / by), String(end), String(n * by)], `It goes on while \`n\` is below ${end}. ${n / by} still is, so there is one more round: ${n}.`);
};
const total: Maker = (r) => {
  const [a, b] = [int(r, 1, 3), int(r, 5, 9)];
  let s = 0;
  for (let i = a; i <= b; i++) s += i;
  return out(`sum = 0\nfor i in ${a}..=${b}\n    sum += i\nprint sum`, [String(s - b), String(b), String(s + b + 1)], `${Array.from({ length: b - a + 1 }, (_, i) => a + i).join(' + ')} is ${s}.`);
};
const rounds: Maker = (r) => {
  const n = int(r, 5, 30);
  const incl = r() < 0.5;
  return value(`How many times does this print?`, incl ? n + 1 : n, incl ? `From 0 up to and including ${n}: that is one more than ${n}.` : `From 0 up to ${n - 1}. That is ${n} rounds.`, { b: 'code', src: `for i in 0..${incl ? '=' : ''}${n}\n    print "Inu"`, out: false });
};
const nested: Maker = (r) => {
  const [a, b] = [int(r, 3, 9), int(r, 3, 9)];
  return value('How often does the inside run?', a * b, `${a} rounds outside, and each time ${b} inside: ${a} × ${b}.`, { b: 'code', src: `count = 0\nfor i in 0..${a}\n    for j in 0..${b}\n        count += 1\nprint count`, out: false });
};
const numbers = (r: () => number, n: number, from = 1, to = 9): number[] => {
  const all: number[] = [];
  while (all.length < n) {
    const x = int(r, from, to);
    if (!all.includes(x)) all.push(x);
  }
  return all;
};
const place: Maker = (r) => {
  const a = numbers(r, 5, 10, 99);
  const i = int(r, 1, 3);
  return value(`What is \`a[${i}]\`?`, a[i]!, `Counting starts at 0, so number ${i} is the ${['first', 'second', 'third', 'fourth'][i]} one: ${a[i]}.`, row('a', a.map(String)));
};
const above: Maker = (r) => {
  const a = numbers(r, 5);
  const l = 5;
  const big = a.filter((x) => x > l);
  const sum = big.reduce((x, y) => x + y, 0);
  return out(`a: arr<int> = [${a.join(', ')}]\nn = 0\nfor x in a\n    if x > ${l}\n        n += x\nprint n`, [String(big.length), String(a.reduce((x, y) => x + y, 0)), String(sum + l)], `More than ${l}: ${big.join(', ') || 'none'}. They are **added**, so ${sum}.`);
};
const biggest: Maker = (r) => {
  const a = numbers(r, 5, 10, 99);
  const at = a.indexOf(Math.max(...a));
  return out(`a: arr<int> = [${a.join(', ')}]\nbest = 0\nfor i in 1..a.len\n    if a[i] > a[best]\n        best = i\nprint best`, [String(a[at]), String(at + 1), String(a.indexOf(Math.min(...a)) === at ? 9 : a.indexOf(Math.min(...a)))], `\`best\` holds the **index** of the biggest value, not the value. ${a[at]} stands at number ${at}.`);
};
const machine: Maker = (r) => {
  const [a, b, x] = [int(r, 2, 4), int(r, 1, 5), int(r, 2, 5)];
  const f = (n: number) => n * a + b;
  return out(`fn f(n: int) -> int\n    return n * ${a} + ${b}\n\nprint f(f(${x}))`, [String(f(x)), String(f(x) * 2), String(f(x) + f(x) + b)], `Inside first: \`f(${x})\` is ${f(x)}. Then \`f(${f(x)})\` is ${f(f(x))}.`);
};
const letter: Maker = (r) => {
  const w = one(r, ['MANILA', 'BAGUIO', 'DAVAO', 'QUEZON', 'BULACAN', 'LAGUNA', 'PAMPANGA', 'ILOCOS']);
  const i = int(r, 1, w.length - 1);
  return value(`\`word\` is "${w}". Which letter has the index ${i}?`, w[i]!, `${w[0]} is 0, ${w[1]} is 1, and so on. Number ${i} is ${w[i]}.`);
};
const logic: Maker = (r) => {
  const [a, b, c] = [r() < 0.5, r() < 0.5, r() < 0.5];
  const and = r() < 0.5;
  const yes = and ? (a || b) && !c : (a && b) || !c;
  const w = (x: boolean) => (x ? '`{true}`' : '`{false}`');
  return pick(`\`a\` is ${w(a)}, \`b\` is ${w(b)}, \`c\` is ${w(c)}. What is \`(a ${and ? '{or}' : '{and}'} b) ${and ? '{and}' : '{or}'} {not} c\`?`, [w(yes), w(!yes)], `The brackets first: ${w(and ? a || b : a && b)}. Then \`{not} c\`: ${w(!c)}. Joined with “${and ? 'and' : 'or'}”: ${w(yes)}.`);
};
const clock: Maker = (r) => {
  const [h, m] = [int(r, 1, 4), int(r, 5, 55)];
  return out(`total = ${h * 60 + m}\nprint "{total / 60} h {total % 60} min"`, [`${m} h ${h} min`, `${h + 1} h ${m} min`, `${h * 60 + m} h ${m} min`], `${h} full ${h === 1 ? 'hour is' : 'hours are'} ${h * 60} minutes, and ${m} are left over.`);
};
const evens: Maker = (r) => {
  const n = int(r, 6, 9);
  const [e, o, all] = [[] as number[], [] as number[], [] as number[]];
  for (let i = 1; i <= n; i++) (all.push(i), (i % 2 ? o : e).push(i));
  const t = (x: number[]) => `${x.join(' ')} `;
  return out(`for i in 1..=${n}\n    if i % 2 == 1\n        continue\n    put "{i} "\nprint ""`, [t(o), t(all), '1 '], `Odd numbers have 1 left over and are skipped with \`continue\`. The even ones are printed.`);
};
const until: Maker = (r) => {
  const [d, a] = [int(r, 3, 8), int(r, 10, 40)];
  let i = a;
  while (i % d) i++;
  return out(`for i in ${a}..=100\n    if i % ${d} == 0\n        print i\n        break`, [String(a), String(i + d), i === a ? String(a + 1) : String(i - 1)], `It looks for the first number from ${a} on that can be divided by ${d}. Then \`break\` ends the loop.`);
};
const recur: Maker = (r) => {
  const n = int(r, 3, 5);
  const mul = r() < 0.5;
  let x = 1;
  for (let i = 2; i <= n; i++) x = mul ? x * i : x + i;
  return out(`fn f(n: int) -> int\n    if n == 1\n        return 1\n    return n ${mul ? '*' : '+'} f(n - 1)\n\nprint f(${n})`, [String(mul ? (n * (n + 1)) / 2 : x * 2), String(n), String(x + (mul ? 10 : 1))].map((w) => (w === String(x) ? String(x + 7) : w)), `${Array.from({ length: n }, (_, i) => n - i).join(mul ? ' × ' : ' + ')} is ${x}.`);
};
const swap: Maker = (r) => {
  const [a, b] = numbers(r, 2, 2, 20) as [number, number];
  return out(`a = ${a}\nb = ${b}\nt = a\na = b\nb = t\nprint "{a} {b}"`, [`${a} ${b}`, `${b} ${b}`, `${a} ${a}`], '`t` keeps the old `a`. So both values trade places without one getting lost.');
};
const digits: Maker = (r) => {
  const [a, b, c] = [int(r, 1, 9), int(r, 0, 9), int(r, 1, 9)];
  const n = a * 100 + b * 10 + c;
  return out(`n = ${n}\nprint n % 10\nprint n / 100`, apart(`${c}\n${a}`, `${a}\n${c}`, `${b}\n${a}`, `${c}\n${a * 10 + b}`, `${n}\n${a}`), `Modulo 10 gives the last digit, ${c}. Dividing by 100 cuts off the last two and leaves ${a}.`);
};
const glue: Maker = (r) => {
  const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
  return out(`a = "${a}"\nb = "${b}"\nprint a + b`, [String(a + b), `${a} ${b}`, `${a}+${b}`], 'In quotes they are texts. Adding texts puts them next to each other.');
};

/* ------------------------------------------------------- questions by hand */

const start: Task[] = [
  pick('What does a computer do with a step that is not exact?', ['It fails, or does something you did not mean', 'It asks you what you meant', 'It takes the most common meaning', 'It skips it and tells you'], 'It has no idea what you want. It only has what you wrote.'),
  pick('A program divides by a number that the user types. The user types 0, and it stops with a message. What is this?', ['A runtime error', 'A syntax error', 'A logic error', 'A comment'], 'The grammar was fine, it started, and then something impossible happened while it was running.'),
  pick('What is pseudocode?', ['An algorithm in plain words', 'Code that does not work', 'Secret code', 'Code for beginners'], 'It is for people. No compiler will ever read it, so the grammar does not matter, only the steps.'),
  order('The change at a store. Bring the steps in order.', ['Get the price', 'Get what was paid', 'If it is not enough, say so and stop', 'Subtract the price from what was paid', 'Show the change'], 'Check before you calculate. Otherwise you hand out negative change.'),
  sort('What kind of mistake is it?', { 'Syntax error': ['A closing quote is missing', 'A bracket too many'], 'Logic error': ['The average is divided by the wrong number', 'It adds instead of subtracting'] }, 'Syntax errors are found by the machine, logic errors only by you.'),
];
const values: Task[] = [
  pick('Which line changes the value of `x`?', ['`x = x + 1`', '`x + 1`', '`x == 1`', '`x * 2`'], 'Only a single `=` with a name on the left puts something into a variable.'),
  sort('Whole number, decimal, text, or yes or no?', { 'Whole number': ['Number of siblings'], Decimal: ['Body temperature'], Text: ['Student number'], 'Yes or no': ['Is the canteen open?'] }, 'A student number is never added up, so it is a text, even without letters.'),
  fill('Kaye buys 3 siomai for 15 pesos each and pays with 100. It should print 55.', 'price = 15\nqty = [[3|15|100]]\npaid = 100\nprint paid [[-|+|*]] price * qty', 'Times comes first, so no brackets are needed: 100 - 45.'),
  bug('The total of 3 items for 45 each should be 135. It says 48.', 'price = 45\nqty = 3\ntotal = price [[*|+|-]] qty\nprint total', 'Three times the price, not the price plus three.'),
  pick('Why should the passing mark get a name instead of writing 75 everywhere?', ['It can be changed in one place, and everybody knows what it means', 'It makes the program faster', 'Numbers are not allowed in code', 'It saves memory'], 'In a year nobody remembers what the 75 in line 212 was for.'),
  fill('Turn 500 minutes into hours and minutes: 8 h 20 min.', 'total = 500\nprint "{total [[/|%]] 60} h {total [[%|/]] 60} min"', 'Dividing for the full hours, modulo for the rest.'),
  pick('Two whole numbers, 7 and 2. You want exactly 3.5. What helps in every language?', ['Turning one of them into a decimal first', 'Multiplying by 0.5 and hoping', 'Using modulo', 'Rounding the result'], 'As soon as one side is a decimal, the division keeps its fraction.'),
];
const texts: Task[] = [
  pick('A text has 8 characters. Which index has the last one?', ['7', '8', '0', '9'], 'Counting starts at 0, so the last one is at the length minus 1.'),
  pick('What do you get when somebody types 25 and presses Enter?', ['A text with two characters', 'The number 25', 'A decimal', 'A yes or no'], 'Keyboards only know characters. Making a number out of them is your job.'),
  fill('It should print “Dela Cruz, Juan”.', 'first = "Juan"\nlast = "Dela Cruz"\nprint "{[[last|first]]}, {[[first|last]]}"', 'The last name goes first here. The comma and the blank are part of the text.'),
];
const choices: Task[] = [
  bug('Exactly 60 should ride for free.', 'age = 60\nif age [[>=|>|<|!=]] 60\n    print "Free"\nelse\n    print "15 pesos"', '“From 60 on” includes the 60, so the sign has to be `>=`.'),
  match('Which question belongs to which sentence?', { 'From 1 to 5': '`x >= 1 {and} x <= 5`', 'Below 1 or above 5': '`x < 1 {or} x > 5`', 'Anything but 5': '`x != 5`' }, 'Inside a range takes “and”. Outside of it takes “or”.'),
  fill('A user name must not be empty, and must be shorter than 12.', 'fn fits(name: str) -> bool\n    return name.len > [[0|12]] [[and|or]] name.len [[<|>]] 12\n\nprint fits("inu")\nprint fits("constantinople")\nprint fits("")', 'Both conditions have to be true. The first one keeps out the empty name, the second one the long one.'),
  pick('In `a {and} b`, when is `b` not even looked at?', ['When `a` is `{false}`', 'When `a` is `{true}`', 'Never', 'Always'], 'One no is enough for a no. That is called short circuit.'),
  pick('Shipping is free from 1000 pesos, or for members. Who has to pay?', ['Somebody who is no member and spends less than 1000', 'Everybody who is no member', 'Everybody who spends less than 1000', 'Members with small orders'], 'De Morgan: not (a or b) is (not a) and (not b).'),
  bug('For 95 it should say Excellent.', 'score = 95\nif score >= [[90|96|100]]\n    print "Excellent"\nelse if score >= 75\n    print "Passed"', '95 is less than 96, so it went on to the next question. Excellent begins at 90.'),
];
const circles: Task[] = [
  bug('This one never ends.', 'i = 1\nwhile i <= 3\n    print i\n    [[i += 1|i -= 1|i *= 1]]', '`i` gets smaller, so it stays below 3 forever.'),
  fill('How many years until 1000 pesos have doubled, with 10% a year?', 'money = 1000\nyears = 0\nwhile money [[<|>]] 2000\n    money += money * [[10|100]] / 100\n    years [[+=|=]] 1\nprint years', 'It takes 8 years. Interest on interest is faster than you think, also with debts.'),
  fill('Print 10, 8, 6, 4, 2.', 'n = 10\nwhile n [[>|<]] 0\n    print n\n    n -= [[2|1]]', 'Two less in every round, for as long as something is left.'),
  pick('When do you take a `while` loop?', ['When you do not know how often it has to run', 'When you count from 1 to 10', 'When it has to be fast', 'Always, `for` is old'], 'Until the user gets it right, until the money is enough, until the file ends.'),
];
const counting: Task[] = [
  fill('A staircase with three steps: 1, 12, 123.', 'for row in 1..=[[3|2]]\n    for n in 1..=[[row|3]]\n        put "{n}"\n    print ""', 'The inner loop goes as far as the number of the row.'),
  bug('It should add 1 to 10 and get 55. It gets 45.', 'sum = 0\nfor i in 1..[[=10|10|=11]]\n    sum += i\nprint sum', 'The 10 is missing in the sum, because the loop stopped before it. Off by one.'),
  pick('What is the difference between `break` and `continue`?', ['`break` ends the loop, `continue` only this round', '`continue` ends the loop, `break` only this round', 'There is none', 'Both end the program'], 'Break breaks it off. Continue carries on with the next one.'),
];
const pieces: Task[] = [
  fill('A {fn} that says whether somebody is a teenager.', 'fn isTeen(age: int) -> bool\n    return age >= [[13|18]] [[and|or]] age <= 19\n\nprint isTeen(15)\nprint isTeen(20)', 'Both limits have to be true. With “or”, everybody in the world would be a teenager.'),
  pick('A {fn} works out the total and prints it, but gives nothing back. What is the problem?', ['Nobody else can calculate with the total', 'It is too slow', 'Printing is not allowed in a {fn}', 'There is none'], 'What is only printed is lost for the program. Return it, and let the caller print it.'),
  fill('Celsius to Fahrenheit: times 9, divided by 5, plus 32. 30 degrees are 86.', 'fn toFahrenheit(c: int) -> int\n    return c * [[9|5]] / [[5|9]] + 32\n\nprint toFahrenheit([[30|86]])', 'The parameter gets the 30. What comes back is 86.'),
  pick('What does every recursion need?', ['A case that ends it, and a step towards it', 'A loop', 'Two parameters', 'A global variable'], 'Without the ending case, the pile of open calls grows until the memory is full.'),
];
const rows: Task[] = [
  fill('Print the last score.', 'scores: arr<int> = [90, 85, 77]\nprint scores[scores.len - [[1|0]]]', 'Three values, and the last index is 2. The length itself would be one step too far.'),
  bug('It should find the lowest price. It finds the highest.', 'prices: arr<int> = [45, 20, 60]\nlow = prices[0]\nfor p in prices\n    if p [[<|>|!=]] low\n        low = p\nprint low', 'Take over the new one when it is **smaller** than the best so far.'),
  fill('Print the scores backwards.', 'a: arr<int> = [1, 2, 3]\ni = a.len - [[1|0]]\nwhile i [[>=|>]] 0\n    print a[i]\n    i -= 1', 'It starts at the last index and has to include the 0, or the first value is missing.'),
  pick('What does binary search need?', ['A sorted list', 'An even number of values', 'Only whole numbers', 'A list with exactly 100 values'], 'Only in a sorted list does “too big” tell you that everything to the right is too big as well.'),
  pick('A list has 1 000 000 sorted names. About how many looks does binary search need?', ['20', '1 000', '500 000', '1 000 000'], 'Every look halves the rest. A million can be halved about 20 times.'),
];
const craft: Task[] = [
  pick('What do you do first with a new task?', ['Work out one example by hand', 'Open the editor', 'Search for finished code', 'Choose the colors'], 'Without knowing the right answer, you cannot tell if your program is right.'),
  pick('Which list of tests is the best for “a score from 0 to 100, passing is 75”?', ['-1, 0, 74, 75, 100, 101', '80, 85, 90', '75', '10, 20, 30, 40'], 'Every limit, and one step beyond it. That is where mistakes live.'),
  pick('A 60-line {fn} reads the input, calculates, prints and saves. What now?', ['Split it into four {fns}', 'Add more comments', 'Make the font smaller', 'Leave it, it works'], 'If you need the word “and” to describe it, it is more than one.'),
];

const A: (Task | Maker)[] = [...start, ...values, divide, first, copy, change, clock, digits, divide, first];
const B: (Task | Maker)[] = [...texts, ...choices, ...circles, limit, chain, grow, letter, logic, glue, logic, chain];
const C: (Task | Maker)[] = [...counting, ...pieces, ...rows, total, rounds, nested, place, above, biggest, machine, evens, until, recur, swap];
const MID: (Task | Maker)[] = [...start, ...values, ...texts, ...choices, divide, first, copy, change, limit, chain, letter, logic, clock, digits, glue];

export const TESTS: Test[] = [
  {
    id: 'fop-lab1',
    title: 'Lab 1: The receipt',
    about: 'Variables, math and printing, for the canteen.',
    paper: 'lab',
    pages: [
      note('Manang needs a receipt', 'The canteen still writes receipts by hand, and the sums are sometimes creative. You are going to do it properly, one piece at a time.', 'Fill in what is missing, press **Run**, and look at what comes out. Nothing can break here.'),
      fill('The first line: what was bought, and what one piece costs.', 'item = "Siomai rice"\nprice = 55\nprint "{[[item|price]]}: {[[price|item]]} pesos"', 'The names in the brackets are replaced by what is in the variables.'),
      fill('Three of them. The total should be 165.', 'price = 55\nqty = [[3|55|165]]\ntotal = price [[*|+|-]] qty\nprint "Total: {total}"', 'Price times how many.'),
      fill('A tumbler gives 10 pesos off, once, not for every piece.', 'price = 55\nqty = 3\ntumbler = 10\ntotal = [[price * qty - tumbler|(price - tumbler) * qty|price * (qty - tumbler)]]\nprint "Total: {total}"', '3 × 55 is 165, minus 10 is 155. With the brackets around `price - tumbler`, all three pieces would get cheaper.'),
      note('Giving change', 'Paid with 500, the change is 345. Which bills and coins? Take as many hundreds as fit, then go on with the rest. This way of taking the biggest piece first is called **greedy**, and yes, that is the official name.', table(['Step', 'Fits', 'Rest'], ['345 in hundreds', '3', '45'], ['45 in twenties', '2', '5'], ['5 in fives', '1', '0'])),
      fill('Now in code. It should say 3, 2 and 1.', 'change = 345\nhundreds = change [[/|%]] 100\nrest = change [[%|/]] 100\ntwenties = rest / [[20|100]]\nrest = rest % 20\nfives = rest / 5\nprint "{hundreds} x 100"\nprint "{twenties} x 20"\nprint "{fives} x 5"', 'Dividing says how many fit. Modulo says what is left for the next one.'),
      fill('The price already includes 12% VAT. How much of 112 pesos is tax?', 'total = 112.0\nnet = total [[/|*|-]] 1.12\ntax = total [[-|+]] net\nprint "Net {net:2}, VAT {tax:2}"', 'Careful: 12% of 112 would be 13.44, and that is wrong. The 12% were added to the net price. So divide by 1.12 to get back to it.'),
      bug('The last check: 5 pieces for 55 pesos, paid with 300. The change should be 25. It says 1225.', 'price = 55\nqty = 5\npaid = 300\nchange = [[paid - price * qty|(paid - price) * qty|paid * qty - price]]\nprint change', 'The brackets took the price off once and then multiplied everything. Without them, times comes first by itself.'),
      note('Take it home', 'If you have a laptop, build it there from scratch:', steps('Ask for the item, the price, how many, and what was paid', 'Print a receipt with columns', 'Print the change in bills and coins', 'Try it with exact money, and with too little money. What happens? What should happen?')),
    ],
  },
  {
    id: 'fop-lab2',
    title: 'Lab 2: The fare',
    about: 'Decisions that somebody has to live with.',
    paper: 'lab',
    pages: [
      note('The rules', 'A jeepney has these prices. They are made up, so do not argue with a real driver.', list('15 pesos for the first 4 kilometers', '2 pesos for every kilometer after that', 'Students, seniors and people with disabilities pay 80%', 'Children under 3 on a lap ride for free'), 'By hand, for 7 km: 15 + 3 × 2 = **21**. For a student: 80% of 21 is 16.8, and without decimals **16**.'),
      fill('First the distance. For 7 km it should say 21.', 'km = 7\nfare = 15\nif km [[>|<]] 4\n    fare += (km - [[4|7|15]]) * 2\nprint fare', 'Only what is above 4 kilometers costs extra: 7 - 4 is 3, times 2 is 6.'),
      value('What should it say for exactly 4 km?', 15, 'The first 4 are included. And the sign `>` gets it right: 4 is not more than 4.'),
      fill('Now the discount. A passenger with a PWD card pays 16 for 7 km.', 'fare = 21\nstudent = false\nsenior = false\npwd = true\nif student or senior [[or|and]] pwd\n    fare = fare * [[80|20]] / 100\nprint fare', 'One of the three is enough, so it is “or”. And 20% off means that 80% are left.'),
      bug('A child of 2 on a lap should ride for free, but has to pay 15.', 'age = 2\nonLap = true\nfare = 15\nif age [[<|>|==]] 3 and onLap\n    fare = 0\nprint fare', 'Under 3 is `< 3`.'),
      note('In which order?', 'Free first, then the distance, then the discount. If you give the discount first and add the kilometers later, the student pays full price for the extra ones.', key('When rules depend on each other, write down the order before you write the code.')),
      order('Bring the rules in order.', ['Is it a child on a lap? Then 0, and done', 'Start with 15 pesos', 'Add 2 pesos for every extra kilometer', 'Take off the discount', 'Show the fare'], 'The special case at the door, then from big to small.'),
      fill('All of it, as one {fn}. It should print 21, 16 and 0.', 'fn fare(km: int, discount: bool, age: int) -> int\n    if age < 3\n        return [[0|15]]\n    total = 15\n    if km > 4\n        total += (km - 4) * 2\n    if discount\n        total = total * 80 / 100\n    return [[total|km|age]]\n\nprint fare(7, false, 30)\nprint fare(7, [[true|false]], 20)\nprint fare(3, false, 2)', 'The `return` in the first `if` ends everything. After that, the program can be sure that nobody is under 3.'),
      note('Take it home', steps('Ask for the distance, the age, and if there is a discount', 'What if somebody types -5 kilometers?', 'What if there are 6 people in the group? Let the program ask for each one and add it up')),
    ],
  },
  {
    id: 'fop-lab3',
    title: 'Lab 3: Ipon challenge',
    about: 'Loops, savings, and a chart made of stars.',
    paper: 'lab',
    pages: [
      note('One peso more every day', 'You put 1 peso into a jar on the first day, 2 on the second, 3 on the third. It sounds like nothing. Let the computer count.'),
      fill('How much is it after 30 days? It should be 465.', 'jar = 0\nfor day in 1..=[[30|465]]\n    jar [[+=|=]] day\nprint "After 30 days: {jar}"', 'Every day the number of the day goes into the jar.'),
      fill('On which day are there at least 1000 pesos?', 'jar = 0\nday = 0\nwhile jar [[<|>]] 1000\n    day += 1\n    jar += [[day|1]]\nprint "Day {day}: {jar} pesos"', 'You do not know how many days, so it is a `while`. Day 45, with 1035 pesos.'),
      fill('No saving on Sundays, that is every 7th day. How much after 14 days? 84.', 'jar = 0\nfor day in 1..=14\n    if day % [[7|14]] == 0\n        [[continue|break]]\n    jar += day\nprint jar', '1 to 14 is 105, without 7 and 14 it is 84. With `break`, everything would end on the first Sunday.'),
      note('A chart without a library', 'Five weeks, five amounts. One star stands for 10 pesos. A loop for the weeks, and inside it a loop for the stars.', row('weeks', ['30', '50', '20', '70', '40'])),
      fill('Draw it.', 'weeks: arr<int> = [30, 50, 20, 70, 40]\nfor w in weeks\n    for star in 0..w / [[10|30]]\n        put "[[*|w]]"\n    print " {w}"', '`w / 10` is the number of stars. After the inner loop, the amount ends the line.'),
      bug('The best week should be 70. It says 40.', 'weeks: arr<int> = [30, 50, 20, 70, 40]\nbest = weeks[0]\nfor w in weeks\n    if w [[> best|> weeks[0]|< best]]\n        best = w\nprint best', 'It has to be compared with the best **so far**. Compared with the first one, every later value above 30 wins, and the last of them stays: 40.'),
      note('Take it home', steps('Ask how much somebody wants to save, and how much they start with', 'Show a table: day, amount, total', 'Print a star chart for every week', 'Which start value reaches 10 000 within 100 days? Let the program try them all')),
    ],
  },
  {
    id: 'fop-lab4',
    title: 'Lab 4: Class record',
    about: '{fns} and {arr}s, and the lowest quiz gets dropped.',
    paper: 'lab',
    pages: [
      note('Mercy, with rules', 'Prof. Colonia drops the lowest quiz of every student and takes the average of the rest. For 70, 90, 50 and 80 that means: without the 50, 240 divided by 3 is **80**.'),
      fill('First, the lowest one.', 'fn lowest(list: arr<int>) -> int\n    low = list[0]\n    for x in list\n        if x [[<|>]] low\n            low = [[x|low]]\n    return low\n\nquizzes: arr<int> = [70, 90, 50, 80]\nprint lowest(quizzes)', 'Start with the first value, and take over every one that is smaller.'),
      fill('Then the sum of all of them.', 'fn sumOf(list: arr<int>) -> int\n    sum = [[0|1]]\n    for x in list\n        sum += [[x|1]]\n    return sum\n\nquizzes: arr<int> = [70, 90, 50, 80]\nprint sumOf(quizzes)', 'It starts at 0, because nothing has been added yet.'),
      fill('And together. It should print 80.', 'fn lowest(list: arr<int>) -> int\n    low = list[0]\n    for x in list\n        if x < low\n            low = x\n    return low\n\nfn sumOf(list: arr<int>) -> int\n    sum = 0\n    for x in list\n        sum += x\n    return sum\n\nfn kindAverage(list: arr<int>) -> int\n    return (sumOf(list) [[-|+]] lowest(list)) / (list.len - [[1|0]])\n\nquizzes: arr<int> = [70, 90, 50, 80]\nprint kindAverage(quizzes)', 'One quiz less in the sum, and one less to divide by. Two small {fns} that are done make the third one easy.'),
      pick('What happens to `kindAverage` with only one quiz?', ['It divides by 0', 'It gives back that quiz', 'It gives back 0', 'Nothing special'], '1 minus 1 is 0, and the sum minus the lowest is 0 as well. 0 / 0 is the kind of thing that happens in the first week, when there is only one quiz.'),
      fill('So stand guard at the door.', 'fn safeAverage(sum: int, low: int, count: int) -> int\n    if count [[<=|>]] 1\n        return [[sum|0]]\n    return (sum - low) / (count - 1)\n\nprint safeAverage(85, 85, 1)\nprint safeAverage(290, 50, 4)', 'With one quiz there is nothing to drop. Its score is the average.'),
      note('Who is where', 'Two lists that belong together: number 0 in the one belongs to number 0 in the other.', code('names: arr<str> = ["Kaye", "Jomar", "Bea"]\nscores: arr<int> = [92, 61, 85]\nfor i in 0..names.len\n    print "{names[i]}: {scores[i]}"'), careful('Sort one of the lists and forget the other, and Jomar suddenly has a 92. In Object-Oriented Programming you will learn to keep together what belongs together.')),
      fill('Who has the best score?', 'names: arr<str> = ["Kaye", "Jomar", "Bea"]\nscores: arr<int> = [92, 61, 95]\nbest = 0\nfor i in 1..scores.len\n    if scores[i] > scores[best]\n        best = [[i|0]]\nprint "Top of the class: {[[names|scores]][best]}"', 'Remember the **place**, not the score. With the place you can look into both lists.'),
      note('Take it home', steps('Read names and quizzes for as many students as there are', 'Print a table with the kind average and the remark', 'Print it again, sorted from best to worst. Mind the two lists', 'Test it with one student, with one quiz, and with two students who are equally good')),
    ],
  },
  { id: 'fop-q1', title: 'Quiz 1', about: 'Classes 1 to 4. Ten questions.', paper: 'quarter', pool: { from: A, n: 10 } },
  { id: 'fop-q2', title: 'Quiz 2', about: 'Classes 5 to 8. Ten questions.', paper: 'quarter', pool: { from: B, n: 10 } },
  { id: 'fop-q3', title: 'Quiz 3', about: 'Classes 9 to 11. Ten questions.', paper: 'quarter', pool: { from: C, n: 10 } },
  { id: 'fop-mid', title: 'Midterm exam', about: 'Classes 1 to 7. Twenty questions.', paper: 'pad', pool: { from: MID, n: 20 } },
  { id: 'fop-fin', title: 'Final exam', about: 'Everything. Thirty questions.', paper: 'pad', pool: { from: [...A, ...B, ...C, ...craft], n: 30 } },
  {
    id: 'fop-proj',
    title: 'Project: Sari-sari store',
    about: 'One program, from the first idea to the last test.',
    paper: 'lab',
    pages: [
      note('The client', 'Manang wants a program for her store at home. She says: “I want to know what I sold, what is running out, and who owes me money.”', 'That is how clients talk. Turning it into something exact is the first part of the job.'),
      sort('What is input, what is output?', { Input: ['What is on the shelf, and how much', 'What a customer buys'], Output: ['The total for the customer', 'A list of things to order again'] }, 'Everything else is process, and that is yours.'),
      note('The data', 'Three lists that belong together. Number 0 is always the sardines.', row('names', ['Sardines', 'Noodles', 'Soap']), row('prices', ['25', '15', '32']), row('stock', ['10', '3', '6'])),
      fill('Part 1: Show the shelf.', 'names: arr<str> = ["Sardines", "Noodles", "Soap"]\nprices: arr<int> = [25, 15, 32]\nstock: arr<int> = [10, 3, 6]\nfor i in 0..[[names.len|names.len - 1]]\n    print "{i [[+|-]] 1}. {names[i]}, {prices[i]} pesos, {stock[i]} left"', 'All of them, and with numbers for people, who start at 1.'),
      fill('Part 2: Sell something. But only if there is enough.', 'fn canSell(left: int, want: int) -> bool\n    return want [[>|<]] 0 and want [[<=|<|>]] left\n\nprint canSell(3, 3)\nprint canSell(3, 4)\nprint canSell(3, 0)', 'The last three can be sold, so it is `<=`. Zero pieces is no sale, and minus two pieces is a thief.'),
      fill('Part 3: After the sale, the shelf has less and the cash box has more.', 'prices: arr<int> = [25, 15, 32]\nstock: arr<int> = [10, 3, 6]\ncash = 0\nitem = 1\nqty = 2\nstock[item] [[-=|+=]] qty\ncash [[+=|-=]] prices[item] * qty\nprint "Left: {stock[item]}, cash: {cash}"', 'Two noodles for 15 each. Both numbers have to change together. If the program stops in between, the store loses money. Databases have a whole chapter about this.'),
      fill('Part 4: What is running out? Everything below 5.', 'names: arr<str> = ["Sardines", "Noodles", "Soap"]\nstock: arr<int> = [10, 1, 4]\ncount = 0\nfor i in 0..names.len\n    if stock[i] [[<|>]] 5\n        print "Order: {names[i]}"\n        count += [[1|i]]\nprint "{count} things to order"', 'The limit is below 5, so 5 itself is still fine. Better ask Manang about that.'),
      fill('Part 5: The utang. Aling Nena owes 120, 45 and 80, and pays 200.', 'debts: arr<int> = [120, 45, 80]\npaid = 200\nowed = 0\nfor d in debts\n    owed += [[d|1]]\nleft = [[owed - paid|paid - owed]]\nif left > 0\n    print "Still owes {left}"\nelse\n    print "All paid"', '245 minus 200 is 45. With the subtraction turned around it would be negative, and the program would forgive her.'),
      bug('Part 6: The report for the day. 3 sales should make 135 pesos. It says 72.', 'sales: arr<int> = [50, 13, 72]\ntotal = 0\nfor s in sales\n    total [[+=|=|-=]] s\nprint "{sales.len} sales, {total} pesos"', 'A single `=` throws away what was there before. Only the last sale was left.'),
      pick('Before Manang gets it: which test is the most important?', ['Selling more than there is', 'Selling one can of sardines', 'Showing the shelf twice', 'Printing in color'], 'The normal case works, you have seen it. A shelf with minus two noodles is what happens in real life.'),
      note('Now build it for real', 'This is your first project for other people to look at. On a laptop, in your language, from an empty file.', steps('A menu: show the shelf, sell, order, utang, report, quit', 'A loop that comes back to the menu until somebody quits', 'One {fn} for every point of the menu', 'Nothing crashes, whatever somebody types', 'Put it on GitHub, with a README that says how to start it'), key('Show it to somebody who has a store. Watch what they press, and say nothing. You will learn more than in the whole term.')),
    ],
  },
];

/** Two questions for each of the first classes. Whoever knows them may skip the class. */
export const ENTRANCE: { cls: string; tasks: (Task | Maker)[] }[] = [
  { cls: 'fop1', tasks: [start[1]!, start[4]!] },
  { cls: 'fop2', tasks: [out('print "One"\n// print this later\nprint "Two"', ['One\nprint this later\nTwo', 'One', 'One Two'], 'A comment is skipped.'), pick('Which one is a text?', ['`"42"`', '`42`', '`4.2`', '`{true}`'], 'Quotes make it a text.')] },
  { cls: 'fop3', tasks: [copy, pick('Which type fits a phone number?', ['Text', 'Whole number', 'Decimal', 'Yes or no'], 'You never calculate with it, and a number would lose the 0 in front.')] },
  { cls: 'fop4', tasks: [divide, first] },
  { cls: 'fop5', tasks: [letter, glue] },
  { cls: 'fop6', tasks: [limit, choices[0]!] },
  { cls: 'fop7', tasks: [logic, chain] },
  { cls: 'fop8', tasks: [grow, circles[2]!] },
];
export const MAKERS: Maker[] = [divide, first, copy, change, limit, chain, grow, total, rounds, nested, place, above, biggest, machine, letter, logic, clock, evens, until, recur, swap, digits, glue];
