/** Discrete Structures 1, second half: proofs, induction, sets, relations, remainders, counting, chance, graphs, trees. */
import { bars, venn } from './draw.ts';
import { careful, fillraw, flow, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, row, sort, steps, table, value, type Maker } from './types.ts';

const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1));
const pickOf = (n: number, k: number) => fact(n) / (fact(k) * fact(n - k));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/* ------------------------------------------------------------ questions with other numbers every time */
const gauss: Maker = (r) => {
  const n = one(r, [10, 20, 50, 100, 200]);
  return value(`1 + 2 + 3 + … + ${n} = ?`, (n * (n + 1)) / 2, `n(n + 1) / 2 = ${n} × ${n + 1} / 2 = ${(n * (n + 1)) / 2}.`);
};
const twoSets: Maker = (r) => {
  const [ab, a, b] = [int(r, 3, 9), int(r, 4, 14), int(r, 4, 14)];
  return value(`${a + ab} students play basketball, ${b + ab} play volleyball, ${ab} of them play both. How many play at least one of the two?`, a + b + ab, `${a + ab} + ${b + ab} = ${a + b + 2 * ab}, but the ${ab} were counted twice. Minus ${ab} is ${a + b + ab}.`);
};
const setOps: Maker = (r) => {
  const all = [1, 2, 3, 4, 5, 6, 7, 8];
  const A = all.filter(() => r() < 0.5);
  const B = all.filter(() => r() < 0.5);
  if (A.length < 2 || B.length < 2) return setOps(r);
  const [name, f, why] = one(r, [
    ['A ∩ B', (x: number) => A.includes(x) && B.includes(x), 'Only what is in both.'],
    ['A ∪ B', (x: number) => A.includes(x) || B.includes(x), 'Everything that is in at least one of them, each only once.'],
    ['A \\ B', (x: number) => A.includes(x) && !B.includes(x), 'What is in A, without what is also in B.'],
  ] as [string, (x: number) => boolean, string][]);
  return value(`A = {${A.join(', ')}}, B = {${B.join(', ')}}. How many elements does ${name} have?`, all.filter(f).length, `${why} That is {${all.filter(f).join(', ')}}.`);
};
const modulo: Maker = (r) => {
  const [m, a] = [int(r, 3, 12), int(r, 20, 99)];
  return value(`${a} mod ${m} = ?`, a % m, `${m} fits ${Math.floor(a / m)} times into ${a}, that is ${Math.floor(a / m) * m}. ${a % m} ${a % m === 1 ? 'is' : 'are'} left.`);
};
const commonDivisor: Maker = (r) => {
  const g = one(r, [2, 3, 4, 6, 7, 9, 12]);
  const [x, y] = one(r, [[2, 3], [3, 5], [4, 7], [5, 8], [3, 8]] as [number, number][]);
  const [a, b] = [g * y, g * x];
  return value(`What is the greatest common divisor of ${a} and ${b}?`, gcd(a, b), `Euclid: ${a} mod ${b} = ${a % b}, and so on until 0. What is left is ${gcd(a, b)}.`);
};
const count: Maker = (r) => {
  const k = int(r, 0, 3);
  if (k === 0) {
    const [a, b, c] = [int(r, 2, 5), int(r, 2, 5), int(r, 2, 4)];
    return value(`${a} shirts, ${b} pants, ${c} pairs of shoes. How many different outfits?`, a * b * c, `One decision after the other: ${a} × ${b} × ${c} = ${a * b * c}.`);
  }
  if (k === 1) {
    const n = int(r, 3, 6);
    return value(`In how many orders can ${n} people stand in a line?`, fact(n), `${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${fact(n)}.`);
  }
  if (k === 2) {
    const n = int(r, 5, 9);
    return value(`${n} teams, every team plays every other one once. How many games?`, pickOf(n, 2), `Choose 2 out of ${n}, the order does not matter: ${n} × ${n - 1} / 2 = ${pickOf(n, 2)}.`);
  }
  const n = int(r, 5, 9);
  return value(`${n} people. First, second and third prize. How many ways are there?`, n * (n - 1) * (n - 2), `The order matters: ${n} × ${n - 1} × ${n - 2} = ${n * (n - 1) * (n - 2)}.`);
};
const chance: Maker = (r) => {
  const [red, blue] = [int(r, 2, 6), int(r, 2, 6)];
  const n = red + blue;
  const g = gcd(red, n);
  return pick(`A bag with ${red} red and ${blue} blue balls. You take one without looking. How likely is red?`, [...new Set([`${red / g}/${n / g}`, `${red}/${blue}`, `1/${n}`, `${blue}/${n}`])].slice(0, 4), `Good cases over all cases: ${red} of ${n}.`);
};
const degree: Maker = (r) => {
  const n = int(r, 4, 9);
  return value(`${n} computers, each one is connected with each other one directly. How many cables?`, (n * (n - 1)) / 2, `Every one of the ${n} has ${n - 1} neighbors, and each cable was counted at both ends: ${n} × ${n - 1} / 2.`);
};

export const PROOFS = [
  lesson(
    'Proofs',
    'show that something is always true, and notice when somebody only pretends to',
    [
      note(
        'Sure, once and for all',
        'A test says: it worked with these ten numbers. A **proof** says: it works with every number, today, tomorrow, and on Mars. That is why software for planes and for money is partly proven, not only tested.',
        'A proof is not magic. It starts with things that are known, and goes on in steps that nobody can object to.',
        list('**Direct**: from what you know, straight to the goal', '**Contrapositive**: prove ¬q → ¬p instead of p → q', '**Contradiction**: assume the opposite, and show that it leads to nonsense', '**Counterexample**: the short way to show that something is **false**'),
      ),
      note(
        'A direct proof',
        '“The sum of two even numbers is even.” You believe that. But why?',
        steps('Take two even numbers, any two. Even means: 2 times some whole number', 'So the first one is 2a, the second one is 2b', 'Their sum is 2a + 2b = 2(a + b)', 'That is 2 times a whole number. So it is even'),
        'The trick is in the first line: **any two**. We did not take 4 and 6. We took letters, and letters stand for all numbers at once.',
        careful('“4 + 6 = 10, 8 + 2 = 10, so it is true.” That is a proof by “I have seen it”. It proves nothing.'),
      ),
      order('Prove: the sum of two odd numbers is even.', ['The numbers are 2a + 1 and 2b + 1', 'Together: 2a + 2b + 2', 'That is 2(a + b + 1)', 'So it is 2 times a whole number, and even'], 'Odd means: 2 times something, and one more. Two “one more” make another 2.'),
      pick('Somebody claims: “n² is always bigger than n.” How do you answer?', ['Not for n = 1', 'That is true', 'Not for n = 5', 'Only for even n'], '1² = 1. One counterexample is enough. For 0 it is wrong, too.'),
      note(
        'Turned around',
        '“If n² is even, then n is even.” Directly this is hard: what do you do with a root? Take the contrapositive: “If n is **odd**, then n² is **odd**.”',
        steps('n is odd, so n = 2a + 1', 'n² = 4a² + 4a + 1', 'That is 2(2a² + 2a) + 1, so it is odd', 'Done. And with that, the original is proven as well'),
        'Remember: the original and the contrapositive are the same sentence.',
      ),
      note(
        'Assume the opposite',
        '“There is no biggest prime number.” Euclid proved that 2,300 years ago, and it still works:',
        steps('Assume there were only finitely many primes, up to a biggest one', 'Multiply all of them, and add 1', 'This new number leaves the rest 1 when you divide it by any of them. So none of them divides it', 'So there must be another prime that is not in the list. But we said that all of them are. Nonsense', 'So the assumption was wrong'),
        'You do the same when you search for a mistake: “Suppose the database is fine. Then the log would show … It does not. So it is the database.”',
      ),
      match('What kind of proof is it?', { '“Penguins cannot fly.”': 'counterexample', '“Suppose it were true. Then 1 = 2.”': 'contradiction', '“If n is odd, n² is odd, so …”': 'contrapositive', '“2a + 2b = 2(a + b)”': 'direct' }, 'Four tools. With them you get through most of it.'),
      note(
        'Wrong proofs',
        'People who sell something use these a lot:',
        table(['Trick', 'Example'], ['Examples instead of reasons', '“My uncle smoked and lived to 95.”'], ['Going backwards', '“Successful people read. So read, and you will be successful.”'], ['Going in a circle', '“This app is safe, because it says in the app that it is safe.”'], ['Nobody has disproved it', '“Prove that it does not work!”'], ['A famous name', '“A doctor on TikTok said so.”']),
      ),
      sort('Is that a proof?', { 'Yes': ['It holds for 2a, whatever a is', 'Here is an exception, so the “always” is wrong'], 'No': ['It worked with 1, 2, 3 and 1,000', 'Everybody says so', 'Nobody has found a mistake yet'] }, 'A single exception is worth more than a thousand good examples.'),
      pick('“This function never returns a negative number. I tested it with 500 random values.” What do you have?', ['Good evidence, but no proof', 'A proof', 'Nothing', 'A counterexample'], 'Evidence is worth a lot. But maybe it only breaks at the smallest whole number, and that was not among the 500.'),
    ],
    ['A proof holds for all cases, a test only for the ones that you tried.', 'Take letters, not examples.', 'Contradiction: assume the opposite, arrive at nonsense.', 'One counterexample is enough to destroy an “always”.'],
    [
      pick('How do you show that “All odd numbers are prime” is false?', ['9 is odd and 9 = 3 × 3', '3, 5 and 7 are prime', '2 is prime and even', 'You cannot'], '9 is a counterexample. That 2 is prime says nothing about odd numbers.'),
      pick('n is odd. Which form does it have?', ['2a + 1', '2a', 'a + 1', 'a²'], 'Two times something, and one left over.'),
      order('Prove: an even number times any number is even.', ['The even one is 2a, the other one is b', 'The product is 2ab', 'That is 2 times the whole number ab', 'So it is even'], 'Definition, calculate, definition.'),
    ],
  ),

  lesson(
    'Induction',
    'prove something for infinitely many numbers in two steps',
    [
      note(
        'Dominoes',
        'You want to know if all dominoes in an endless line will fall. You cannot watch all of them. But two things are enough:',
        steps('The **first** one falls', '**If** one falls, then the next one falls as well'),
        row('One pushes the next', ['1', '2', '3', '4', '5', '…'], [0]),
        'Then all of them fall. That is **mathematical induction**. The first step is called the base case, the second one the induction step.',
        key('Show it for the start. Then show that it is handed on from n to n + 1.'),
      ),
      note(
        'The boy who did not want to add',
        'The story goes that a teacher gave the class a long task: add up all numbers from 1 to 100. Little Gauss was finished after a minute. He saw pairs: 1 + 100, 2 + 99, 3 + 98. Fifty pairs, each 101. So 5,050.',
        'As a formula: 1 + 2 + … + n = **n(n + 1) / 2**. Is that right for **every** n?',
      ),
      value('Try it: 1 + 2 + … + 10. What does the formula give?', 55, '10 × 11 / 2 = 55. Check it by hand, if you do not believe it.'),
      note(
        'The proof',
        steps('**Start**, n = 1: the sum is 1. The formula says 1 × 2 / 2 = 1. Right', '**Assume** it is right for n: the sum up to n is n(n + 1) / 2', '**Step**: add the next number, n + 1. That gives n(n + 1) / 2 + (n + 1)', 'Put (n + 1) outside: (n + 1)(n + 2) / 2', 'And that is exactly the formula with n + 1 instead of n. It was handed on'),
        'So it holds for 1, therefore for 2, therefore for 3, and so on, for all of them.',
      ),
      order('What are the parts of a proof by induction?', ['Show it for the first number', 'Assume that it holds for n', 'Show that it then holds for n + 1', 'So it holds for all'], 'If you forget the start, you have dominoes that nobody pushes.'),
      note(
        'Isn’t that cheating?',
        '“You assume what you want to prove!” No. We do not assume that it is true. We say: **if** it were true for n, **then** it would be true for n + 1. Only together with the start does it become a proof.',
        'And the start is really needed. “All numbers n satisfy n = n + 1.” Step: if n = n + 1, then add 1 on both sides: n + 1 = n + 2. The step works perfectly! Only it is false for n = 1. No domino is pushed.',
      ),
      pick('Somebody has shown the step from n to n + 1, but forgot to check n = 1. What has he proven?', ['Nothing yet', 'Everything', 'It for all n from 2 on', 'It for even n'], 'The dominoes stand close enough. But nobody has touched the first one.'),
      note(
        'You know this already',
        'Recursion is induction that runs. The base case is the start, and the call with n − 1 is the step.',
        raw('js', `function sum(n) {
  if (n === 1) return 1;      // the start
  return sum(n - 1) + n;      // if it is right for n - 1, it is right for n
}
console.log(sum(100), (100 * 101) / 2);`, { out: '5050 5050' }),
        'How do you know that a recursive function is right? You do not follow all calls in your head. You check the start, and that one step is right **if** the call before it was right. That is a proof by induction, and you have been doing it for a year.',
      ),
      fillraw('Complete it: 2 to the power of n.', 'js', 'function power(n) {\n  if (n === 0) return [[1|0|2]];\n  return [[2 * power(n - 1)|power(n - 1) + 2]];\n}\nconsole.log(power(10));', '2⁰ is 1. And 2ⁿ is two times 2ⁿ⁻¹.', { out: '1024' }),
      note(
        'A loop has one, too',
        'In front of every round of a loop something is always true. It is called the **invariant**. In a loop that looks for the largest number, it says: “`~best` is the largest of the numbers that I have seen so far.”',
        list('True before the first round: only one seen, so it is the largest', 'If it was true before a round, it is true after it', 'After the last round we have seen all. So `~best` is the largest of all'),
        'If you do not understand your own loop, write down this sentence. Mostly you find the mistake while you are writing.',
      ),
      pick('A loop adds up a list. What is always true before each round?', ['`~sum` is the sum of the things seen so far', '`~sum` is the sum of the whole list', '`~sum` is 0', '`~sum` is the last thing'], 'After the last round, “seen so far” is “all of them”.'),
    ],
    ['Induction: the first domino falls, and each one pushes the next.', '1 + 2 + … + n = n(n + 1) / 2', 'Without the start, the step proves nothing.', 'Recursion is induction that runs.', 'The invariant of a loop is what is true before every round.'],
    [gauss, gauss, pick('What is the induction step?', ['If it holds for n, it holds for n + 1', 'It holds for 1', 'It holds for the last number', 'It holds for the first ten numbers'], 'One domino pushes the next one.')],
  ),

  lesson(
    'Sets',
    'put things together, compare groups, and count without counting anybody twice',
    [
      note(
        'A bag of things',
        'A **set** is a collection where only one question matters: is it in there or not? There is no order, and nothing is in it twice.',
        table(['Sign', 'Means'], ['A = {1, 2, 3}', 'A has these three elements'], ['2 ∈ A', '2 is in A'], ['5 ∉ A', '5 is not in A'], ['∅ or { }', 'the empty set'], ['|A| = 3', 'A has three elements'], ['{x | x is even}', 'all x that are even']),
        '{1, 2, 3} and {3, 1, 2, 2} are the same set. You know that from programming: a set forgets duplicates.',
      ),
      value('How many elements does {a, b, a, c, b} have?', 3, 'a, b, c. Everything counts only once.'),
      note(
        'Two sets',
        venn(['A', 'B'], ['ab'], {}, 'A ∩ B, the intersection: in both'),
        venn(['A', 'B'], ['a', 'ab', 'b'], {}, 'A ∪ B, the union: in at least one'),
        venn(['A', 'B'], ['a'], {}, 'A \\ B, the difference: in A, but not in B'),
        'Compare the signs with logic: ∩ looks like ∧, and ∪ looks like ∨. That is no accident. Intersection is “and”, union is “or”.',
      ),
      pick('A = students in the coding club, B = students in the dance club. Who is in A \\ B?', ['Those who code, but do not dance', 'Those who dance, but do not code', 'Those who do both', 'Everybody'], 'From A, take away everybody who is also in B.'),
      note(
        'Do not count anybody twice',
        '18 students play basketball, 15 play volleyball, 6 play both. How many are there? Not 33. The 6 were counted twice.',
        venn(['Basketball', 'Volleyball'], ['a', 'ab', 'b'], { a: 12, ab: 6, b: 9 }, '12 + 6 + 9 = 27'),
        key('|A ∪ B| = |A| + |B| − |A ∩ B|'),
        'Newspapers get this wrong regularly. “60% use Facebook and 55% use TikTok, that is 115%.” No, many use both.',
      ),
      value('40 students. 25 passed programming, 20 passed math, 12 passed both. How many passed **neither**?', 7, 'At least one: 25 + 20 − 12 = 33. The others: 40 − 33 = 7.'),
      note(
        'Subsets',
        'A is a **subset** of B, A ⊆ B, if everything in A is also in B. All jeepneys are vehicles: jeepneys ⊆ vehicles. The empty set is a subset of every set, because there is nothing in it that could be missing.',
        'How many subsets does {a, b, c} have? For each element there are two possibilities, in or out. So 2 × 2 × 2 = 8:',
        raw('txt', '{ }    {a}    {b}    {c}\n{a,b}  {a,c}  {b,c}  {a,b,c}'),
        'All of them together are called the **power set**. With n elements it has 2ⁿ.',
      ),
      value('A pizza shop has 6 toppings, and you can combine them as you like, also none at all. How many different pizzas?', 64, '2⁶ = 64. Each topping is on it or not. Pineapple included, whether you like it or not.'),
      note(
        'Pairs',
        'A × B are all **pairs** with the first one from A and the second one from B. With 3 sizes and 4 colors there are 12 pairs. It is called the Cartesian product, and a database does exactly that if you forget the condition of a JOIN.',
        raw('js', `const sizes = ["S", "M"], colors = ["red", "blue", "black"];
const all = sizes.flatMap((s) => colors.map((c) => s + "-" + c));
console.log(all.length, all.join(" "));`, { out: '6 S-red S-blue S-black M-red M-blue M-black' }),
        'With 10,000 customers and 50,000 orders, the forgotten condition gives 500 million pairs. That is the day on which the database administrator learns your name.',
      ),
      match('Sets and code', { 'A ∩ B': 'a in both', 'A ∪ B': 'a in at least one', 'A \\ B': 'a in the first, not in the second', 'A × B': 'every pair' }, 'In SQL they are called INTERSECT, UNION, EXCEPT and CROSS JOIN.'),
      pick('For a mailing you have two lists: customers, and people who do not want mail anymore. Who gets it?', ['customers \\ unsubscribed', 'customers ∪ unsubscribed', 'customers ∩ unsubscribed', 'unsubscribed \\ customers'], 'The difference. If you take the union, the National Privacy Commission will write to you.'),
    ],
    ['A set has no order and no duplicates.', '∩ is “and”, ∪ is “or”, \\ is “but not”.', '|A ∪ B| = |A| + |B| − |A ∩ B|', 'A set with n elements has 2ⁿ subsets.', 'A × B are all pairs.'],
    [twoSets, setOps, setOps, (r) => ((n) => value(`How many subsets does a set with ${n} elements have?`, 2 ** n, `Each element is in or out: 2^${n} = ${2 ** n}.`))(int(r, 3, 8))],
  ),

  lesson(
    'Relations and functions',
    'describe how things belong together, and recognize a function',
    [
      note(
        'Who with whom',
        'A **relation** is a set of pairs. Nothing more. “Ana is enrolled in Programming” is the pair (Ana, Programming). All these pairs together are the relation “is enrolled in”.',
        table(['Student', 'Subject'], ['Ana', 'Programming'], ['Ana', 'Databases'], ['Ben', 'Programming']),
        'That is a table in a database. They are called **relational** databases for exactly this reason, and not because the tables like each other.',
      ),
      note(
        'What a relation can be like',
        'Take a relation between things of the same kind, such as “is a sibling of”.',
        table(['Property', 'Means', 'Example'], ['Reflexive', 'everybody with himself', '“is as tall as”'], ['Symmetric', 'if a with b, then b with a', '“is a classmate of”'], ['Transitive', 'if a with b and b with c, then a with c', '“is older than”']),
        '“Is friends with” is symmetric on Facebook, but not on TikTok: there you follow somebody who has never heard of you. That is a decision about data, and it changes the whole table.',
      ),
      sort('Is it symmetric?', { Symmetric: ['is married to', 'sits next to', 'has the same birthday as'], 'Not symmetric': ['is the mother of', 'follows on Instagram', 'is greater than'] }, 'Swap the two names. Does it still have to be true?'),
      note(
        'Sorting into drawers',
        'If a relation is reflexive, symmetric **and** transitive, it is an **equivalence relation**. Then it cuts everything into drawers: everybody is in exactly one. “Is in the same section as”, “has the same last digit as”.',
        'The database does that with GROUP BY.',
        'If it is transitive but goes only in one direction, you get an **order**: “is smaller than”, “has to be passed before”. Not everything has to be comparable: Networking and Multimedia do not wait for each other. That is called a **partial order**, and later you will meet it again as a project plan.',
      ),
      pick('“Lives in the same barangay as” is reflexive, symmetric and transitive. What follows?', ['Everybody belongs to exactly one group', 'Everybody lives alone', 'There is an order', 'Some people are in two groups'], 'An equivalence relation cuts the world into drawers without overlap.'),
      note(
        'A function is a strict relation',
        'A **function** is a relation where every input has **exactly one** output. Not none, not two.',
        graph([['a', 'Ana', 0, 0], ['b', 'Ben', 0, 1], ['c', 'Carla', 0, 2], ['m', 'Manila', 2, 0, 'gold'], ['p', 'Pasay', 2, 1, 'gold'], ['d', 'Davao', 2, 2, 'gold']], [['a', 'm'], ['b', 'm'], ['c', 'p']], '“Was born in”: a function. Nobody was born in two cities'),
        'Two arrows may end at the same place: Ana and Ben were both born in Manila. But two arrows may not **start** at the same place. “Speaks the language” is no function, because Ana speaks three.',
      ),
      sort('Is it a function?', { 'A function': ['Person → date of birth', 'Student number → name', 'Number → its square'], 'Not a function': ['Person → phone number, some have two', 'Name → student number'] }, 'There are three students called Juan Dela Cruz. That is why nobody uses names as keys.'),
      note(
        'One to one, and back again',
        table(['Name', 'Means', 'Example'], ['**Injective**', 'no two inputs share an output', 'person → passport number'], ['**Surjective**', 'every possible output is hit', 'seat → person, if the bus is full'], ['**Bijective**', 'both. A perfect pairing', 'letter → Morse code']),
        'Only a bijective function can be turned around. Encryption has to be bijective, otherwise nobody could decrypt it. A **hash** is not: many inputs, one output. That is why you cannot get the password back out of it. On purpose.',
      ),
      pick('A hash function maps every file to one of 1,000 numbers. You have 1,001 files. What is certain?', ['At least two files have the same number', 'All numbers are used', 'No two files are the same', 'Nothing'], 'Pigeonholes: 1,001 pigeons, 1,000 holes. Somebody has to share.'),
      note(
        'One after the other',
        'g ∘ f means: first f, then g. The output of the first is the input of the second. You do this in every line of code that has two pairs of brackets.',
        raw('js', `const f = (x) => x + 3;
const g = (x) => x * 2;
console.log(g(f(5)), f(g(5)));`, { out: '16 13' }),
        'The order matters. First socks, then shoes.',
      ),
      value('f(x) = 2x + 1 and g(x) = x². What is g(f(3))?', 49, 'f(3) = 7, and 7² = 49.'),
    ],
    ['A relation is a set of pairs, like a table.', 'Reflexive, symmetric, transitive: then it makes drawers.', 'Function: every input has exactly one output.', 'Injective: no sharing. Surjective: nobody left out. Bijective: can be turned around.', 'g ∘ f: first f, then g.'],
    [
      (r) => {
        const [a, b, c, x] = [int(r, 2, 4), int(r, 1, 6), int(r, 1, 6), int(r, 1, 6)];
        return value(`f(x) = ${a}x and g(x) = x + ${b}. What is f(g(${x + c}))?`, a * (x + c + b), `First g: ${x + c} + ${b} = ${x + c + b}. Then f: ${a} × ${x + c + b} = ${a * (x + c + b)}.`);
      },
      pick('Which one is a function?', ['Each student has exactly one student number', 'Each student has some hobbies', 'Each number has a square root and its negative', 'Each name has several people'], 'Exactly one output for each input.'),
      pick('“Is taller than” is …', ['transitive, but not symmetric', 'symmetric, but not transitive', 'reflexive', 'an equivalence relation'], 'If Ana is taller than Ben and Ben taller than Carla, then Ana is taller than Carla. But not the other way round.'),
    ],
  ),

  lesson(
    'Remainders',
    'calculate on a circle, find common divisors, and check numbers for typing mistakes',
    [
      note(
        'The clock',
        'It is 10 o’clock. In 5 hours it is 3, not 15. You have calculated **modulo 12**: when you reach 12, you start again. a mod n is what is left when you divide a by n.',
        table(['Calculation', 'Result', 'Because'], ['15 mod 12', '3', '12 fits once, 3 are left'], ['30 mod 7', '2', '4 weeks and 2 days'], ['17 mod 2', '1', 'so 17 is odd'], ['20 mod 5', '0', 'it can be divided without a rest']),
        'Two numbers with the same rest are called **congruent**: 15 ≡ 3 (mod 12). On the clock they are at the same place.',
      ),
      value('Today is Friday. Which weekday is it in 100 days? How many days after Friday is that, from 0 to 6?', 2, '100 mod 7 = 2, because 14 × 7 = 98. Friday plus 2 is Sunday.'),
      note(
        'Where you need it',
        list('**Even or odd**: `~n % 2 === 0`', '**Every third row** in gray: `~i % 3 === 0`', 'After the last picture comes the first: `~(i + 1) % n`', 'In which drawer of a **hash table** does it lie? `~hash % size`', '**Encryption**: RSA calculates modulo a number with 600 digits'),
        raw('js', `const names = ["Ana", "Ben", "Carla"];
let i = 0;
for (let n = 0; n < 5; n++) {
  console.log(names[i]);
  i = (i + 1) % names.length;
}`, { out: 'Ana\nBen\nCarla\nAna\nBen' }),
        careful('In most languages −1 % 7 is **−1**, not 6. For “one back” write `~(i - 1 + n) % n`.'),
      ),
      fillraw('One picture back. From the first one you should land on the last one.', 'js', 'const n = 5;\nconst back = (i) => (i - 1 + [[n|1|0]]) [[%|/]] n;\nconsole.log(back(3), back(0));', 'Without the + n you would get −1, and there is no picture at that place.', { out: '2 4' }),
      note(
        'The oldest algorithm that is still in use',
        'The **greatest common divisor** of 48 and 36? You could try all numbers. Euclid had a better idea, 2,300 years ago: replace the pair by (smaller, rest), until the rest is 0.',
        table(['a', 'b', 'a mod b'], ['48', '36', '12'], ['36', '12', '0'], ['**12**', '0', 'done']),
        raw('js', `const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
console.log(gcd(48, 36), gcd(1071, 462));`, { out: '12 21' }),
        'It is so fast that it needs about 1,000 steps for numbers with 600 digits. Your browser does it every time it opens a page with https.',
      ),
      order('Euclid with 84 and 30. Bring the pairs in order.', ['(84, 30)', '(30, 24)', '(24, 6)', '(6, 0)'], '84 mod 30 = 24, 30 mod 24 = 6, 24 mod 6 = 0. So the answer is 6.'),
      note(
        'Prime numbers',
        'A **prime** can only be divided by 1 and by itself: 2, 3, 5, 7, 11, 13 … Every whole number is a product of primes, in exactly one way: 60 = 2 × 2 × 3 × 5. They are the atoms of numbers.',
        'To check if n is prime, it is enough to try divisors **up to the root of n**. If 97 = a × b, then one of them has to be smaller than 10.',
        'Multiplying two big primes takes a moment. Taking the product apart again takes longer than the universe is old. On this difference rests a large part of the safety of the internet.',
      ),
      pick('Up to which number do you have to try divisors to know if 101 is prime?', ['10', '50', '100', '101'], '10 × 10 = 100, 11 × 11 = 121 is too big. 2, 3, 5 and 7 are enough.'),
      note(
        'Numbers that check themselves',
        'The last digit of a barcode, of an ISBN and of a credit card is not information. It is calculated from the others, so that a machine notices when you mistyped. For a barcode (EAN-13):',
        steps('Take the first 12 digits. Multiply them by 1, 3, 1, 3 … in turn', 'Add everything up', 'The check digit is what is missing to the next multiple of 10'),
        raw('js', `const check = (d) => {
  const sum = [...d].reduce((s, x, i) => s + Number(x) * (i % 2 === 0 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10;
};
console.log(check("480001611234"));`, { out: '8' }),
        'Philippine products start with 480. If one digit is wrong, or if two neighbors are swapped, the sum nearly always does not fit anymore. It beeps differently, and the cashier types it in again.',
      ),
      value('A small check: add the digits and take mod 9. What is the check digit of 7342?', 7, '7 + 3 + 4 + 2 = 16, and 16 mod 9 = 7.'),
      pick('Why is “sum of digits” a bad check for people who type?', ['It does not notice swapped digits', 'It is too slow', 'It only works for primes', 'It is too long'], '7342 and 7432 have the same sum. Swapping is the most common typing mistake. That is why the barcode multiplies by 1 and 3.'),
    ],
    ['a mod n is the rest. Calculating like on a clock.', '`~(i + 1) % n`: after the last comes the first.', 'Euclid: (a, b) becomes (b, a mod b), until 0.', 'For primes, try up to the root.', 'Check digits find typing mistakes.'],
    [modulo, modulo, commonDivisor, pick('What is −1 % 7 in JavaScript, Java and C?', ['−1', '6', '1', '0'], 'Python says 6. This difference has cost many people an evening.')],
  ),

  lesson(
    'Counting',
    'find out how many possibilities there are without writing them down',
    [
      note(
        'One decision after the other',
        '3 shirts, 4 pants. How many outfits? For each shirt there are 4 pants: 3 × 4 = 12. That is the **product rule**: decisions that come one after the other are multiplied.',
        'If you have to choose **either** this **or** that, you add: 5 dishes with rice or 3 with noodles are 8 lunches.',
        table(['Question', 'Calculation'], ['Number plate: 3 letters, 4 digits', '26³ × 10⁴ = 175,760,000'], ['PIN with 4 digits', '10⁴ = 10,000'], ['Password, 8 small letters', '26⁸ ≈ 209 billion'], ['Password, 12 small letters', '26¹² ≈ 95 quadrillion']),
        'Look at the last two lines. Four letters more, and there are 457,000 times as many. **Longer beats more complicated.**',
      ),
      value('A menu: 3 soups, 5 main dishes, 4 desserts. How many different meals with one of each?', 60, '3 × 5 × 4 = 60.'),
      note(
        'In a line',
        'In how many orders can 4 people stand? For the first place there are 4, for the second only 3 are left, then 2, then 1: 4 × 3 × 2 × 1 = 24. We write **4!**, four factorial.',
        bars([['3!', 6], ['4!', 24], ['5!', 120], ['6!', 720]], { cap: 'Each step is multiplied by one more' }),
        '10! is 3.6 million. 20! is more than 2 quintillion. A delivery rider with 20 stops cannot try all routes, and no computer can either. Remember this one, it is a whole field of research.',
      ),
      note(
        'Does the order matter?',
        'This is the question that decides everything. From 10 people:',
        table(['', 'Order matters', 'Order does not matter'], ['Example', '1st, 2nd, 3rd prize', 'a team of three'], ['Name', '**permutation**', '**combination**'], ['Calculation', '10 × 9 × 8 = 720', '720 / 3! = 120']),
        'For the team, Ana-Ben-Carla and Carla-Ana-Ben are the same. Each team was counted 3! = 6 times, so divide by 6.',
        'In general: n choose k = n! / (k! · (n − k)!)',
      ),
      sort('Does the order matter?', { 'Yes': ['A PIN', 'Who finishes 1st, 2nd and 3rd', 'Playlist'], 'No': ['5 numbers in the lottery', 'Choosing 3 toppings', 'A group for the capstone'] }, 'A “combination lock” is really a permutation lock. The world is not always careful with words.'),
      value('How many groups of 2 can you make out of 6 people?', 15, '6 × 5 / 2 = 15.'),
      note(
        'The lottery',
        '6 numbers out of 58. How many possibilities?',
        raw('js', `let n = 1;
for (let i = 0; i < 6; i++) n = (n * (58 - i)) / (i + 1);
console.log(n.toLocaleString("en"));`, { out: '40,475,358' }),
        'If you play one ticket every day, you can expect to win once in about 110,000 years. Even at 20 pesos a ticket, you have paid 800 million by then. The lottery is a tax for people who skipped this class.',
      ),
      note(
        'Pigeons',
        'If 11 pigeons sit in 10 holes, at least one hole has two. That sounds too simple to be useful. It is not:',
        list('Among 13 people, two were born in the same month', 'In every town with more than a few hundred thousand people there are two with exactly the same number of hairs on their head', 'No program can make **every** file smaller. There are fewer short files than long ones, so two would have to become the same'),
        'The last one is the reason why zipping a ZIP file does nothing.',
      ),
      pick('A company says: “Our program compresses any file to half its size, without losing anything.” What do you say?', ['Impossible, there are not enough short files', 'Great, I will buy it', 'Only for pictures', 'Only on fast computers'], 'Otherwise you could compress the result again, and again, until one bit is left for all films in the world.'),
      match('Which calculation?', { 'Order of 5 songs': '5!', '2 out of 5 songs, order does not matter': '5 × 4 / 2', 'Each of 5 songs: like or not': '2⁵', '5 songs and 3 covers, one of each': '5 × 3' }, 'Order, choose, yes or no, one after the other. These four cover nearly everything.'),
    ],
    ['One decision after the other: multiply. Either or: add.', 'n people in a line: n! orders.', 'Order matters: permutation. It does not: divide by the number of orders.', 'Longer passwords beat complicated ones.', 'Pigeonhole: more things than places means somebody shares.'],
    [count, count, count, (r) => ((n) => value(`A PIN has ${n} digits. How many PINs are there?`, 10 ** n, `10 possibilities for each place: 10^${n}.`))(int(r, 2, 6))],
  ),

  lesson(
    'Chance',
    'calculate how likely something is, and why your gut is so often wrong',
    [
      note(
        'Good cases, all cases',
        'If all cases are equally likely, then probability = good cases / all cases. A die shows a 6 in 1 of 6 cases: 1/6. An even number in 3 of 6: 1/2.',
        list('0 means never, 1 means always. There is nothing above and nothing below', 'If something has the chance p, then the opposite has 1 − p', '“At least one” is easier the other way round: 1 minus “none at all”'),
        key('Before you calculate: what are the equally likely cases?'),
      ),
      pick('Two coins. How likely are one head and one tail?', ['1/2', '1/3', '1/4', '2/3'], 'There are four cases: HH, HT, TH, TT. Two of them are good. “Two heads, two tails, mixed: one of three” is wrong, because the three are not equally likely.'),
      note(
        'And, or',
        table(['', 'Rule', 'Example with two dice'], ['Both, and they do not influence each other', 'multiply', 'two sixes: 1/6 × 1/6 = 1/36'], ['One or the other, never both', 'add', 'a 5 or a 6: 1/6 + 1/6 = 1/3'], ['At least once', '1 − none', 'at least one six: 1 − 5/6 × 5/6 = 11/36']),
        'A server works 99% of the time. Your system needs five of them, all at once. 0.99⁵ is about 0.95. So your system is down for 18 days a year, although every part is “99% reliable”.',
      ),
      value('A backup fails with a chance of 1 in 10. You have two that do not depend on each other. How likely is it, in percent, that both fail?', 1, '1/10 × 1/10 = 1/100. That is why one copy is not enough, and two are not twice as good, but ten times.'),
      note(
        'The coin has no memory',
        'Five times heads in a row. Now it has to be tails? No. The coin does not know what it did. It is 1/2, as always. This mistake is called the **gambler’s fallacy**, and casinos were built with it.',
        'It only works if the tries really do not influence each other. If you take cards out of a deck and do not put them back, the next chance changes.',
      ),
      pick('The number 7 has not come up in the lottery for 60 draws. How likely is it next time?', ['As likely as every other number', 'More likely, it is due', 'Less likely, it is unlucky', 'Certain'], 'The balls have no calendar.'),
      note(
        'If you know something already',
        '**Conditional probability**: how likely is A, if I know that B happened? P(A | B). You only look at the cases in which B is true.',
        'A test for a rare disease. 1 in 1,000 people has it. The test finds every sick person, but it also raises a false alarm for 5% of the healthy ones. Your test is positive. How worried should you be?',
        table(['Out of 1,000 people', 'Positive test'], ['1 is sick', '1'], ['999 are healthy', 'about 50 (5%)']),
        'Of 51 people with a positive test, **one** is sick. Your chance is about 2%. Most people say 95%, and in studies many doctors did, too.',
      ),
      pick('A program marks “suspicious” transactions. 1 in 10,000 is really fraud, the program finds all of them and is wrong in 1% of the others. An alarm rings. What is it most likely?', ['A false alarm', 'Fraud', 'Half and half', 'A bug'], 'Of 10,000 transactions, 1 is fraud and about 100 are false alarms. This is why security people are so tired.'),
      note(
        'What you can expect',
        'The **expected value** is the average if you did it very often: each result times its chance, added up.',
        'A raffle: 200 tickets for 50 pesos each, one prize of 5,000. Per ticket: 1/200 × 5,000 = 25 pesos. You pay 50, on average you get 25 back. You support the basketball team. That is a good reason, but do not call it an investment.',
      ),
      value('A game costs 20 pesos. With a die you win 60 for a six, otherwise nothing. What do you get back on average, per game?', 10, '1/6 × 60 = 10. You lose 10 pesos per game on average.'),
      note(
        'The birthday problem',
        'How many people do you need until two of them probably have the same birthday? Most say 183. It is **23**. Not somebody with **your** birthday, but any two. Among 23 people there are 253 pairs.',
        raw('js', `let none = 1;
for (let n = 1; n <= 23; n++) none *= (366 - n) / 365;
console.log(Math.round((1 - none) * 100) + "%");`, { out: '51%' }),
        'For programmers this matters: if you give out random numbers as IDs, two will be the same much earlier than you think. With 32 bits already after about 77,000. That is why UUIDs have 122 random bits.',
      ),
    ],
    ['Good cases over all cases, if all are equally likely.', 'And: multiply. At least one: 1 minus none.', 'Coins have no memory.', 'With rare things, most alarms are false.', '23 people are enough for a shared birthday. Random IDs collide early.'],
    [chance, chance, pick('A die shows a 6 three times in a row. How likely is a 6 now?', ['1/6', '1/1296', 'Almost 0', '1/2'], 'The die does not remember anything.')],
  ),

  lesson(
    'Graphs',
    'draw things and their connections, and answer questions about routes',
    [
      note(
        'Dots and lines',
        'A **graph** consists of dots (**vertices**) and lines between them (**edges**). It is not a chart. It is a drawing of who is connected with whom.',
        graph([['a', 'A', 0, 0, 'round'], ['b', 'B', 1, 0, 'round'], ['c', 'C', 2, 0, 'round'], ['d', 'D', 0, 1, 'round'], ['e', 'E', 1, 1, 'round']], [['a', 'b', '', 'none'], ['b', 'c', '', 'none'], ['a', 'd', '', 'none'], ['b', 'e', '', 'none'], ['d', 'e', '', 'none']], '5 vertices, 5 edges'),
        table(['World', 'Vertices', 'Edges'], ['Map', 'corners', 'streets'], ['Facebook', 'people', 'friendships'], ['Web', 'pages', 'links'], ['Curriculum', 'subjects', '“has to be passed before”']),
      ),
      value('In the drawing: with how many others is B connected?', 3, 'A, C and E. This number is called the **degree** of B.'),
      note(
        'Kinds of graphs',
        list('**Directed**: the lines are arrows. One-way streets, followers, links', '**Weighted**: every line has a number. Kilometers, minutes, pesos', '**Connected**: from everywhere you get to everywhere', '**Cycle**: a way that comes back to its start without using a line twice'),
        'A graph that is directed and has no cycle is called a **DAG**. Subjects and their requirements are one. If Programming 2 needs Programming 1 and Programming 1 needs Programming 2, nobody ever graduates.',
      ),
      sort('With direction or without?', { 'With arrows': ['Links between web pages', 'Who follows whom', 'Which subject has to be passed first'], 'Without': ['Friendship on Facebook', 'Cables between computers'] }, 'Ask: if A to B, then always B to A?'),
      note(
        'The bridges of Königsberg',
        'In 1736 the people of a town with seven bridges asked: can you take a walk that crosses every bridge exactly once? Leonhard Euler threw away everything that did not matter, the houses, the river, the distances, and kept only dots and lines. That was the first graph.',
        'His answer: whoever arrives somewhere has to leave again. So every place needs an **even** number of bridges, except for the start and the end.',
        key('You can draw a graph in one go if at most two vertices have an odd degree.'),
        'In Königsberg, all four places had an odd number. So it was impossible, and nobody had to try anymore.',
      ),
      pick('A graph has vertices with the degrees 3, 3, 2, 2, 4. Can you draw it without lifting the pen?', ['Yes, start at one with degree 3', 'No', 'Only in two parts', 'Only if you go over a line twice'], 'Exactly two are odd. You start at one of them and end at the other.'),
      note(
        'How a computer sees it',
        'Two ways to write down the same graph:',
        raw('txt', `Matrix            List
  A B C D E
A 0 1 0 1 0       A: B, D
B 1 0 1 0 1       B: A, C, E
C 0 1 0 0 0       C: B
D 1 0 0 0 1       D: A, E
E 0 1 0 1 0       E: B, D`),
        table(['', 'Matrix', 'List'], ['Is A connected with B?', 'one look', 'go through the list'], ['Memory for a million people', 'a trillion places', 'only real friendships']),
        'Facebook does not use a matrix.',
      ),
      value('100 cities, each connected with about 4 others. How many entries does the matrix have?', 10000, '100 × 100, and nearly all of them are 0.'),
      note(
        'Finding a way',
        'To get from A to C with as few stops as possible, go in waves: first everybody you reach in one step, then in two, and so on. That is **breadth-first search**.',
        flow(['start', 'Start at A'], ['do', 'Mark all neighbors: 1 step'], ['do', 'Mark their unmarked neighbors: 2 steps'], ['ask', 'Is the goal among them?'], ['start', 'Done. This is the shortest way']),
        'If the lines have different lengths, that is not enough. Then you need Dijkstra’s algorithm. Both come in Data Structures and Algorithms, in code.',
      ),
      pick('How many colors does a map need so that no two neighbors have the same one?', ['Never more than 4', 'Always as many as countries', 'Never more than 2', '7'], 'The four color theorem. It was proven in 1976, with a computer, and some people are still offended. It is also used to give radio stations different frequencies.'),
    ],
    ['Vertices are the things, edges are the connections.', 'Directed, weighted, connected, with or without cycles.', 'Euler: in one go only with at most two odd degrees.', 'Matrix: fast to ask, much memory. List: only what is there.', 'Breadth-first search finds the way with the fewest steps.'],
    [degree, pick('What is a DAG?', ['A directed graph without cycles', 'A graph with all lines', 'A graph with numbers', 'A dog'], 'Directed acyclic graph. Git history, build steps and curricula are DAGs.'), pick('Every handshake is a line between two people. You add up how many hands everybody shook. What is the result always?', ['Even', 'Odd', 'Prime', 'The number of people'], 'Every handshake is counted twice, once at each end.')],
  ),

  lesson(
    'Trees',
    'recognize the graph that is hidden in folders, families and searches',
    [
      note(
        'A graph without circles',
        'A **tree** is a connected graph without a cycle. One vertex is the **root**, and it hangs upside down, because computer scientists rarely go outside.',
        graph([['r', '/', 1, 0, 'blue'], ['h', 'home', 0, 1], ['e', 'etc', 1, 1], ['v', 'var', 2, 1], ['a', 'ana', 0, 2, 'gold'], ['l', 'log', 2, 2, 'gold']], [['r', 'h', '', 'none'], ['r', 'e', '', 'none'], ['r', 'v', '', 'none'], ['h', 'a', '', 'none'], ['v', 'l', '', 'none']], 'The folders of a Linux computer'),
        table(['Word', 'In the picture'], ['Root', '/'], ['Parent of ana', 'home'], ['Children of /', 'home, etc, var'], ['Leaf: no children', 'ana, etc, log'], ['Height', '2, the longest way down']),
      ),
      value('A tree has 50 vertices. How many edges does it have?', 49, 'Everybody except the root has exactly one line up to the parent. So always one less.'),
      note(
        'Why there is only one way',
        'In a tree there is **exactly one** path between any two vertices. If there were two, they would form a circle. And if you remove any line, the tree falls into two parts.',
        'That is why every file has one clear address: /home/ana. And that is why networks are **not** built as trees: one cut cable, and half of the company is offline.',
      ),
      pick('A network should survive the loss of any one cable. May it be a tree?', ['No, it needs at least one more connection', 'Yes, trees are safe', 'Yes, if it is short', 'Only with Wi-Fi'], 'In a tree every line is the only way.'),
      note(
        'Binary trees',
        'If every vertex has at most **two** children, it is a **binary tree**. With each level the number doubles:',
        table(['Level', 'Vertices there', 'Together'], ['0', '1', '1'], ['1', '2', '3'], ['2', '4', '7'], ['3', '8', '15'], ['20', '1,048,576', '2,097,151']),
        key('With 20 questions of the kind “left or right” you find one out of a million.'),
        'That is the whole secret behind fast searching. Not a fast computer. A tree.',
      ),
      value('In a tournament, 32 teams play, and whoever loses is out. How many rounds until there is a winner?', 5, '32, 16, 8, 4, 2, 1. Halved five times, because 2⁵ = 32.'),
      note(
        'Three ways to walk through',
        'You want to visit every vertex. When do you write down the one you are standing at?',
        graph([['a', 'A', 1, 0, 'round'], ['b', 'B', 0, 1, 'round'], ['c', 'C', 2, 1, 'round']], [['a', 'b', '', 'none'], ['a', 'c', '', 'none']]),
        table(['Name', 'Order', 'Result'], ['Preorder', 'me, left, right', 'A B C'], ['Inorder', 'left, me, right', 'B A C'], ['Postorder', 'left, right, me', 'B C A']),
        'Postorder is the way to delete a folder: first everything inside, then the folder itself.',
      ),
      order('Calculate the size of a folder with subfolders. In which order?', ['The size of the first subfolder', 'The size of the second subfolder', 'Add the files that lie in the folder itself', 'Now the size of the folder is known'], 'Children first, then the parent: postorder.'),
      note(
        'The cheapest net',
        'Seven barangays need a water pipe. Every connection has a price. Which pipes do you build so that everybody is connected, as cheaply as possible? The answer is always a tree, because in a circle you could leave out the most expensive part.',
        steps('Sort all possible connections by price', 'Take the cheapest one', 'Take the next one, **unless** it closes a circle', 'Stop when everybody is connected'),
        'It is called **Kruskal’s algorithm**, and the result a **minimum spanning tree**. It looks too simple to be the best possible solution. It is, and that can be proven.',
      ),
      pick('Connections: A–B 3, B–C 4, A–C 5, C–D 2. Which ones do you build?', ['C–D, A–B, B–C', 'A–B, B–C, A–C', 'All four', 'A–C, C–D'], '2, then 3, then 4. The 5 would close the circle A–B–C. Together 9.'),
      match('Which tree is it?', { 'Folders on a disk': 'any number of children', 'Is the animal bigger than a dog? yes, no': 'binary', 'Cheapest cables for all houses': 'minimum spanning tree', 'HTML of a web page': 'tags inside of tags' }, 'Once you have seen it, you see it everywhere.'),
    ],
    ['A tree is connected and has no cycle.', 'n vertices, n − 1 edges, exactly one way between any two.', 'Each level of a binary tree doubles the number.', '20 levels are enough for a million.', 'Preorder: me first. Postorder: children first.'],
    [
      (r) => ((n) => value(`A tree has ${n} vertices. How many edges?`, n - 1, 'Always one less.'))(int(r, 6, 90)),
      (r) => ((k) => value(`How many yes-or-no questions do you need to find one out of ${2 ** k}?`, k, `Each question halves them: 2^${k} = ${2 ** k}.`))(int(r, 3, 10)),
      pick('Which one is a leaf?', ['A vertex without children', 'The root', 'A vertex with two children', 'Every vertex'], 'At the bottom, because the tree hangs upside down.'),
    ],
  ),
];

export const LAB2 = lab(
  'The jeepney network',
  'Six stops, eight roads, and a lot of questions',
  note(
    'The map',
    'These are the stops of a small town. The number is how many minutes a jeepney needs.',
    graph(
      [['p', 'Plaza', 1, 0, 'gold'], ['m', 'Market', 0, 1], ['s', 'School', 2, 1], ['h', 'Hospital', 1, 2], ['t', 'Terminal', 0, 3, 'blue'], ['b', 'Beach', 2, 3]],
      [['p', 'm', '4', 'none'], ['p', 's', '6', 'none'], ['m', 'h', '5', 'none'], ['s', 'h', '3', 'none'], ['m', 't', '9', 'none'], ['h', 't', '2', 'none'], ['s', 'b', '10', 'none'], ['h', 'b', '6', 'none']],
      'Six stops, eight roads',
    ),
  ),
  value('How many edges does the graph have?', 8, 'Count the numbers: 4, 6, 5, 3, 9, 2, 10, 6.'),
  value('What is the degree of the hospital?', 4, 'Market, school, terminal, beach.'),
  value('From the plaza to the hospital: how many minutes does the fastest way take?', 9, 'Plaza, market, hospital: 4 + 5 = 9. Over the school it is 6 + 3 = 9 as well.'),
  value('And from the plaza to the terminal?', 11, 'Plaza, market, hospital, terminal: 4 + 5 + 2 = 11. The direct road from the market takes 9, that would be 13.'),
  pick('What do you learn from that?', ['Fewer stops is not always faster', 'The direct way is always the best', 'Jeepneys are slow', 'The map is wrong'], 'Two roads with 13 minutes, three roads with 11. That is why navigation needs weights, not only lines.'),
  note('The street inspector', 'An inspector has to drive along **every road exactly once**. Remember Euler: count the odd degrees.', table(['Stop', 'Degree'], ['Plaza', '2'], ['Market', '3'], ['School', '3'], ['Hospital', '4'], ['Terminal', '2'], ['Beach', '2'])),
  pick('Is that possible?', ['Yes, if he starts at the market or at the school', 'Yes, from everywhere', 'No, never', 'Only at night'], 'Exactly two are odd: market and school. He starts at one and ends at the other.'),
  note('No money', 'The mayor can only repair some of the roads, but every stop must stay reachable. The minutes are also the price in millions. Which ones? Cheapest first, no circles.'),
  order('In which order do you take the roads?', ['Hospital – Terminal, 2', 'School – Hospital, 3', 'Plaza – Market, 4', 'Market – Hospital, 5', 'Hospital – Beach, 6'], 'Plaza–School also costs 6, but it would close a circle: plaza, market, hospital, school.'),
  value('How many millions does that cost?', 20, '2 + 3 + 4 + 5 + 6 = 20. Five roads for six stops: always one less.'),
  value('The roads get names: each one is a letter and a digit, like B7. How many names are possible?', 260, '26 × 10.'),
  pick('The town wants a schedule. “If the 7 o’clock jeepney is full, a second one goes.” Today a second one went. Was the 7 o’clock one full?', ['You cannot know', 'Yes, certainly', 'No'], 'From q you may not conclude p. Maybe the driver only wanted to go home early. And with this, the subject ends as it began.'),
);
