/** Discrete Structures 1, first half: logic and proofs. */
import { careful, fillraw, int, key, lab, lesson, list, match, note, one, order, pick, raw, sort, steps, table, value, type Maker, type Rnd } from './types.ts';

const T = (b: boolean) => (b ? 'true' : 'false');
const both = (r: Rnd) => [int(r, 0, 1) === 1, int(r, 0, 1) === 1] as const;
/** p and q have values. What is the whole thing? */
const truth: Maker = (r) => {
  const [p, q] = both(r);
  const [text, v, why] = one(r, [
    ['p ∧ q', p && q, '“and” is only true if both are true.'],
    ['p ∨ q', p || q, '“or” is true if at least one is true.'],
    ['¬p ∧ q', !p && q, 'Turn p around first, then “and”.'],
    ['¬(p ∨ q)', !(p || q), 'First what is in the brackets, then turn it around.'],
    ['p ∨ ¬q', p || !q, 'Turn q around first, then “or”.'],
  ] as [string, boolean, string][]);
  return pick(`p is ${T(p)}, q is ${T(q)}. What is ${text}?`, [T(v), T(!v)], why);
};
const implies: Maker = (r) => {
  const [p, q] = both(r);
  const v = !p || q;
  return pick(`p is ${T(p)}, q is ${T(q)}. What is p → q?`, [T(v), T(!v)], v ? (p ? 'Promised and kept.' : 'p did not happen. Nothing was promised for that case, so the promise is not broken.') : 'The only case in which it is false: p happened, q did not.');
};
const rowsOf: Maker = (r) => {
  const n = int(r, 2, 7);
  return value(`How many rows does a truth table with ${n} different letters have?`, 2 ** n, `Each letter doubles the number of rows: 2^${n} = ${2 ** n}.`);
};

export const LOGIC = [
  lesson(
    'True or false',
    'tell a statement from everything else, and work with and, or, not',
    [
      note(
        'What this subject is about',
        'Discrete means: in single steps, not flowing. Whole numbers, yes and no, lists, networks. That is exactly the world in which a computer lives, and this is its mathematics.',
        'You will need it more often than you think: for every `if`, for every database query, for every password rule, for every route on a map. And you do not need to calculate much. You need to **think cleanly**.',
        key('You will not calculate faster after this subject. You will notice faster when somebody talks nonsense.'),
      ),
      note(
        'Statements',
        'A **statement**, or proposition, is a sentence that is either true or false. Not both, and not something in between. Whether you know the answer does not matter.',
        table(['Sentence', 'Statement?'], ['Cebu is an island.', 'yes, and true'], ['7 is an even number.', 'yes, and false'], ['It rained in Baguio on March 3, 1911.', 'yes. Nobody here knows it, but it is one or the other'], ['Close the door!', 'no, an order'], ['How old are you?', 'no, a question'], ['x is greater than 5.', 'not yet. It depends on x'], ['This sentence is false.', 'no. If it is true, it is false, and the other way round']),
      ),
      sort('Is it a statement?', { 'A statement': ['The moon is made of cheese.', '2 + 2 = 5', 'There are more than 7,000 islands in the Philippines.'], 'Not a statement': ['Please be quiet.', 'Is it Friday yet?', 'What a beautiful day!'] }, 'False statements are statements, too. Only orders, questions and sighs are not.'),
      note(
        'And, or, not',
        'We give statements short names, mostly p and q, and connect them. There is a sign for each word.',
        table(['p', 'q', 'p ∧ q', 'p ∨ q'], ['true', 'true', 'true', 'true'], ['true', 'false', 'false', 'true'], ['false', 'true', 'false', 'true'], ['false', 'false', 'false', 'false']),
        list('**∧ and**: true only if both are true', '**∨ or**: true if at least one is true. Also if both are', '**¬ not**: turns it around'),
        'Such a table with all possible cases is called a **truth table**. In code the signs are `&&`, `||` and `!`.',
      ),
      pick('Let p be “It is raining”, and q “I have an umbrella”. It rains, and you have none. Which one is true?', ['p ∨ q', 'p ∧ q', 'q', '¬p'], 'One of the two is enough for “or”.'),
      note(
        'The two kinds of “or”',
        'In daily life “or” often means **one of them, not both**: “coffee or tea with your breakfast?” In logic and in code, “or” includes both. If you mean the strict one, it has a name of its own: **exclusive or**, XOR, written ⊕.',
        table(['p', 'q', 'p ∨ q', 'p ⊕ q'], ['true', 'true', 'true', '**false**'], ['true', 'false', 'true', 'true'], ['false', 'true', 'true', 'true'], ['false', 'false', 'false', 'false']),
        'ID card **or** birth certificate: you may bring both, the clerk does not mind. That is ∨. Heads or tails: that is ⊕.',
      ),
      sort('Which “or” is meant?', { 'At least one, ∨': ['Discount for seniors or PWDs', 'Alarm if a door or a window is open'], 'Exactly one, ⊕': ['The seat is free or taken', 'You pay in cash or by card, for one bill'] }, 'Somebody who is a senior **and** a PWD does not lose the discount.'),
      note(
        'How to make a truth table',
        'Take ¬p ∨ q. Work from the inside to the outside, one column for each step.',
        table(['p', 'q', '¬p', '¬p ∨ q'], ['true', 'true', 'false', 'true'], ['true', 'false', 'false', 'false'], ['false', 'true', 'true', 'true'], ['false', 'false', 'true', 'true']),
        'So that you do not forget a case, count in binary: the last letter changes in every row, the one before it in every second, the next in every fourth.',
        'With 2 letters there are 4 rows, with 3 there are 8, with n there are **2ⁿ**. With 20 switches it is more than a million. That is why nobody tests all the settings of a program.',
      ),
      value('A form has 5 checkboxes. In how many different ways can it be filled out?', 32, '2 × 2 × 2 × 2 × 2 = 32. A truth table with 5 letters.'),
      pick('What is the value of ¬(p ∧ q) if p is true and q is false?', ['true', 'false'], 'In the brackets: true and false is false. Turned around: true.'),
      note(
        'Always, never, sometimes',
        list('**Tautology**: true in every row. p ∨ ¬p: “It rains or it does not.” Always right, and says nothing', '**Contradiction**: false in every row. p ∧ ¬p: “It rains and it does not.”', '**Contingency**: sometimes this, sometimes that. All the interesting ones'),
        'In code, a tautology is a mistake. This one lets everybody in:',
        raw('js', `const role = "guest";
if (role !== "admin" || role !== "teacher") {
  console.log("no access");
}`, { out: 'no access' }),
        'Read it slowly. Whoever is admin is not teacher. So at least one of the two is always true, and **nobody** ever gets access. Meant was `&&`.',
      ),
      match('What is it?', { 'p ∨ ¬p': 'always true', 'p ∧ ¬p': 'always false', 'p ∧ q': 'depends' }, 'The first two do not depend on p at all.'),
      pick('Which condition lets in admins and teachers, and nobody else?', ['`role === "admin" || role === "teacher"`', '`role === "admin" && role === "teacher"`', '`role !== "admin" || role !== "teacher"`', '`role === "admin" || "teacher"`'], 'With && somebody would have to be both at once. And the last one is always true in JavaScript, because a text that is not empty counts as true.'),
    ],
    ['A statement is true or false. Orders and questions are neither.', '∧ needs both, ∨ needs at least one, ⊕ exactly one, ¬ turns around.', 'A truth table with n letters has 2ⁿ rows.', 'Tautology: always true. Contradiction: always false.'],
    [truth, truth, rowsOf, pick('Which one is a statement?', ['11 is divisible by 3.', 'Hand me the salt.', 'x + 1 = 7', 'Really?'], 'It is false, but it is a statement. x + 1 = 7 depends on x.')],
  ),

  lesson(
    'If, and only if',
    'take apart sentences with “if”, and not fall for the most common wrong conclusion in the world',
    [
      note(
        'A promise',
        '“If you pass, **then** I will buy you halo-halo.” We write p → q and say: p implies q. When has Tita broken her promise?',
        table(['You pass', 'Halo-halo', 'Promise kept?'], ['yes', 'yes', 'yes'], ['yes', 'no', '**no**'], ['no', 'yes', 'yes'], ['no', 'no', 'yes']),
        'Only one line is false: you passed, and there is no halo-halo. If you did not pass, she may still buy you one, because you look so sad. She never promised anything for that case.',
        key('p → q is only false if p is true and q is false.'),
      ),
      pick('You did not pass, and there is halo-halo anyway. Did Tita break her promise?', ['No', 'Yes'], 'She only said what happens if you pass.'),
      note(
        'Three relatives',
        'Take “If it is a dog, then it is an animal.” You can turn this around in three ways, and only one of them says the same.',
        table(['Name', 'Form', 'Example'], ['**Original**', 'p → q', 'dog → animal. True'], ['**Converse**', 'q → p', 'animal → dog. False, there are cats'], ['**Inverse**', '¬p → ¬q', 'no dog → no animal. False, cats again'], ['**Contra\u00adpositive**', '¬q → ¬p', 'no animal → no dog. True']),
        'The original and the contrapositive are always equally true. They are the same sentence, seen from two sides. The converse is a **new claim** and has to be proven on its own.',
      ),
      pick('“If the server is down, the page does not load.” What follows for sure?', ['If the page loads, the server is not down', 'If the page does not load, the server is down', 'If the server is up, the page loads', 'The server is down'], 'That is the contrapositive. The page can fail to load for many reasons: your Wi-Fi, the cable, the bill that you did not pay.'),
      note(
        'The most common mistake in the world',
        'From p → q and q, people conclude p. It sounds right and it is wrong.',
        list('“If I have a fever, I feel weak. I feel weak. So I have a fever.” No, you did not sleep', '“Rich people wake up at five. I wake up at five.” Congratulations, you are tired', '“When the disk is broken, the computer is slow. It is slow. So the disk is broken.” That is how people buy new disks'),
        'What you may conclude:',
        table(['You know', 'You may say', 'Name'], ['p → q, and p', 'q', 'modus ponens'], ['p → q, and **not** q', 'not p', 'modus tollens'], ['p → q, and q', '**nothing**', ''], ['p → q, and not p', '**nothing**', '']),
      ),
      sort('Given p → q: “If it rains, the street is wet.” What may you conclude?', { 'You may': ['It rains, so the street is wet', 'The street is dry, so it does not rain'], 'You may not': ['The street is wet, so it rains', 'It does not rain, so the street is dry'] }, 'Somebody could have washed a jeepney.'),
      note(
        'Exactly then',
        'Sometimes both directions are true. Then you say “**if and only if**”, short: iff, and write p ↔ q. It is true if both have the same value.',
        '“A number is even if and only if its last digit is even.” That gives you something to work with: you can use it in both directions.',
        'Definitions are always meant like that. And in the fine print the difference costs money: “You get a refund **if** the item is broken” is different from “**only if** the item is broken”.',
        table(['Words', 'Form'], ['if p, then q', 'p → q'], ['q, if p', 'p → q'], ['p **only if** q', 'p → q'], ['q is necessary for p', 'p → q'], ['p is enough for q', 'p → q'], ['p if and only if q', 'p ↔ q']),
      ),
      pick('“You may enter **only if** you have an ID.” You have an ID. Are you surely allowed to enter?', ['No. The ID is necessary, but maybe not enough', 'Yes'], 'Enter → ID. Without an ID you do not get in. With one, you may still be wearing slippers.'),
      note(
        'Necessary and sufficient',
        'Two words that are often mixed up, also in meetings:',
        list('**Necessary**: without it, no way. Electricity is necessary for the computer to run', '**Sufficient**: it is enough, nothing else is needed. A dead power supply is sufficient for it not to run'),
        'Being 18 is necessary for voting, but not sufficient, you also have to be registered. Scoring 100 in everything is sufficient for passing, but, luckily, not necessary.',
      ),
      sort('For passing with 60%: what is each one?', { Necessary: ['Reaching at least 60%', 'Being enrolled'], 'Sufficient, but not necessary': ['Having 95% in everything'], Neither: ['Bringing the professor siomai'] }, 'The siomai is appreciated, but does not appear in the formula.'),
      match('What is it called?', { 'p → q, p, so q': 'modus ponens', 'p → q, not q, so not p': 'modus tollens', '¬q → ¬p': 'contrapositive', 'q → p': 'converse' }, 'You do not need the Latin. But you need to know which of them are allowed.'),
      pick('A colleague writes: “If all tests are green, the release goes out. The release went out. So all tests were green.” What do you say?', ['That does not follow. Somebody could have released it anyway', 'Correct', 'Only on Fridays', 'The tests are too slow'], 'From q you may not conclude p. Look at the log.'),
    ],
    ['p → q is false only if p is true and q is false.', 'The contrapositive ¬q → ¬p says the same. The converse q → p does not.', 'From “q” you may conclude nothing about p.', '↔ means both directions.', 'Necessary: not without it. Sufficient: enough by itself.'],
    [
      implies,
      implies,
      (r) => {
        const [p, q] = one(r, [['it is a square', 'it has four corners'], ['the battery is empty', 'the phone is off'], ['the password is wrong', 'you cannot log in'], ['n can be divided by 6', 'n is even']] as [string, string][]);
        const no = (s: string) => ({ 'it is a square': 'it is no square', 'it has four corners': 'it does not have four corners', 'the battery is empty': 'the battery is not empty', 'the phone is off': 'the phone is on', 'the password is wrong': 'the password is right', 'you cannot log in': 'you can log in', 'n can be divided by 6': 'n cannot be divided by 6', 'n is even': 'n is odd' })[s]!;
        return pick(`“If ${p}, then ${q}.” Which sentence says the same?`, [`If ${no(q)}, then ${no(p)}.`, `If ${q}, then ${p}.`, `If ${no(p)}, then ${no(q)}.`], 'The contrapositive: turn both around, and swap them.');
      },
    ],
  ),

  lesson(
    'The laws of logic',
    'make a condition shorter without changing what it means',
    [
      note(
        'Equal in every row',
        'Two expressions are **equivalent** if they have the same value in every row of the truth table. We write ≡. Then you may replace one by the other, anywhere, at any time.',
        table(['p', 'q', '¬(p ∧ q)', '¬p ∨ ¬q'], ['true', 'true', 'false', 'false'], ['true', 'false', 'true', 'true'], ['false', 'true', 'true', 'true'], ['false', 'false', 'true', 'true']),
        'The last two columns are the same. So ¬(p ∧ q) ≡ ¬p ∨ ¬q. This one is so useful that it has a name.',
      ),
      note(
        'De Morgan',
        'If you pull a “not” into the brackets, **and becomes or, or becomes and**.',
        table(['Before', 'After'], ['¬(p ∧ q)', '¬p ∨ ¬q'], ['¬(p ∨ q)', '¬p ∧ ¬q']),
        '“I do not eat fish and meat” is a sentence that people argue about. “It is not true that I eat fish or meat” is clear: neither fish nor meat.',
        raw('js', `for (const [a, b] of [[true, true], [true, false], [false, true], [false, false]]) {
  console.log(!(a && b) === (!a || !b), !(a || b) === (!a && !b));
}`, { out: 'true true\ntrue true\ntrue true\ntrue true' }),
      ),
      pick('What is the same as “not (tall and rich)”?', ['Not tall, or not rich', 'Not tall and not rich', 'Small and poor', 'Tall or rich'], 'It is enough if one of the two is missing. There is hope for tall people.'),
      fillraw('Pull the “not” into the brackets. The result has to stay the same.', 'js', `let same = true;
for (const age of [17, 18, 19])
  for (const member of [true, false]) {
    const before = !(age < 18 || member);
    const after = age [[>=|>|<]] 18 [[&&|‖‖]] !member;
    if (before !== after) same = false;
  }
console.log(same);`, 'or becomes and. And the opposite of “less than” is “greater **or equal**”. The two loops try out every case.', { out: 'true' }),
      note(
        'The opposite of a comparison',
        'This is where most mistakes happen when somebody turns a condition around:',
        table(['Condition', 'Opposite'], ['x < 18', 'x **≥** 18'], ['x > 5', 'x **≤** 5'], ['x = 3', 'x ≠ 3'], ['1 ≤ x ≤ 10', 'x < 1 **or** x > 10']),
        'The opposite of “less” is not “greater”. In between there is “equal”, and equal has to go somewhere.',
      ),
      pick('What is the opposite of “the price is at least 100 **and** at most 500”?', ['Less than 100 or more than 500', 'Less than 100 and more than 500', 'More than 100 or less than 500', 'Exactly 100 or 500'], 'No price can be under 100 and over 500 at the same time. A search with that “and” finds nothing, ever.'),
      note(
        'The other laws',
        'Most of them you know from numbers, some are new:',
        table(['Law', 'Looks like'], ['Double negation', '¬¬p ≡ p'], ['Order does not matter', 'p ∧ q ≡ q ∧ p'], ['Distribute', 'p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)'], ['Twice is once', 'p ∧ p ≡ p'], ['With true and false', 'p ∧ true ≡ p, p ∨ true ≡ true'], ['Absorb', 'p ∨ (p ∧ q) ≡ p'], ['Implication', 'p → q ≡ ¬p ∨ q']),
        'Absorb is the most surprising one. “Free entrance for students, or for students with a guitar.” The guitar does not matter.',
      ),
      match('Make it shorter.', { '¬¬p': 'p', 'p ∧ ¬p': 'false', 'p ∨ ¬p': 'true', 'p ∨ (q ∧ ¬q)': 'p or false, so p' }, 'q ∧ ¬q is always false, and “or false” changes nothing.'),
      note(
        'Cleaning up a condition',
        'This was found in a real program, only the names were changed:',
        raw('js', `if (!(user === null) && !(user.blocked === true) && !(cart.length === 0))`),
        steps('`!(a === b)` is `a !== b`', 'Comparing with true is unnecessary: `!user.blocked`', 'Give it a name that says what it means'),
        raw('js', `const canOrder = user !== null && !user.blocked && cart.length > 0;
if (canOrder) checkout();`),
        'Nothing was calculated differently. But now you can read it aloud, and you hear at once when something is missing.',
      ),
      order('Simplify ¬(¬p ∧ q). What are the steps?', ['¬(¬p ∧ q)', 'De Morgan: ¬¬p ∨ ¬q', 'Double negation: p ∨ ¬q'], 'Only two laws, and three signs fewer.'),
      fillraw('A shop is closed on Sundays and on holidays. Complete the condition for “open”.', 'js', 'function open(day, holiday) {\n  return day [[!==|===]] "Sunday" [[&&|‖‖]] !holiday;\n}\nconsole.log(open("Monday", false), open("Sunday", false), open("Monday", true));', 'Closed: Sunday **or** holiday. Open is the opposite: not Sunday **and** no holiday.', { out: 'true false false' }),
      note(
        'One difference between logic and code',
        'In logic p ∧ q and q ∧ p are the same. In code they have the same value, too, but not always the same **effect**. A computer is lazy: if the left side of && is false, it does not even look at the right side.',
        raw('js', `function adult(user) {
  return user !== null && user.age >= 18;
}
console.log(adult(null), adult({ age: 20 }));`, { out: 'false true' }),
        careful('Swap the two sides, and the program crashes for guests, because null has no age. First ask if something is there, then ask what it is like.'),
      ),
    ],
    ['Equivalent: the same value in every row.', 'De Morgan: pull the “not” in, and becomes or, or becomes and.', 'The opposite of < is ≥, not >.', 'Absorb: p ∨ (p ∧ q) is just p.', 'Give long conditions a name.'],
    [
      (r) => {
        const [a, b] = one(r, [['x < 10', 'x ≥ 10'], ['x > 0', 'x ≤ 0'], ['x ≤ 5', 'x > 5'], ['x ≥ 60', 'x < 60']]);
        const wrong: Record<string, string> = { 'x < 10': 'x > 10', 'x > 0': 'x < 0', 'x ≤ 5': 'x ≥ 5', 'x ≥ 60': 'x ≤ 60' };
        return pick(`What is the opposite of ${a}?`, [b!, wrong[a!]!, a!], 'Do not forget the case that both are equal.');
      },
      pick('¬(p ∨ q) is the same as …', ['¬p ∧ ¬q', '¬p ∨ ¬q', 'p ∧ q', '¬p ∨ q'], 'De Morgan. Neither the one nor the other.'),
      pick('How do you prove that two expressions are equivalent?', ['Same column in the truth table', 'Try one example', 'Ask a friend', 'Count the letters'], 'All rows, not one. With n letters that is 2ⁿ rows. Or step by step with the laws.'),
    ],
  ),

  lesson(
    'For all, there is',
    'read and turn around sentences about many things at once',
    [
      note(
        'With a gap',
        '“x is greater than 5” is not a statement, because nobody says what x is. It is a sentence with a gap, a **predicate**, and we write P(x). Put in 7, and P(7) is true. Put in 2, and P(2) is false.',
        'A predicate is nothing else than a function that gives back true or false. You have written dozens of them.',
        raw('js', `const P = (x) => x > 5;
console.log(P(7), P(2));`, { out: 'true false' }),
        'Always say **which** x are allowed. All whole numbers? All students? That is called the **domain**.',
      ),
      note(
        'Two words that fill the gap',
        table(['Sign', 'Read', 'True if'], ['∀x P(x)', 'for **all** x', 'there is not a single exception'], ['∃x P(x)', 'there **is** an x', 'you find at least one']),
        'In code you know both:',
        raw('js', `const grades = [88, 72, 95, 61];
console.log(grades.every((g) => g >= 60));
console.log(grades.some((g) => g >= 90));
console.log([].every((g) => g > 1000));`, { out: 'true\ntrue\ntrue' }),
        'Look at the last line. In an empty list, “all are greater than 1000” is **true**: nobody is there who would be an exception. That is not a joke, it is a source of bugs. “All tests passed” is also true if no test ran.',
      ),
      pick('A program checks “every signature is valid” and lets the document through. The document has no signatures at all. What happens?', ['It is let through', 'It is refused', 'It crashes', 'It asks'], '“For all” is true in an empty list. Check first that there is at least one.'),
      note(
        'One is enough',
        list('To show that **∃** is true, one example is enough: “There is a student with 100.” Here she is', 'To show that **∀** is true, you have to look at everybody, or find a reason that holds for everybody', 'To show that **∀** is **false**, one exception is enough. It is called a **counterexample**'),
        '“All birds can fly.” Penguin. Done.',
      ),
      pick('“All numbers of the form n² + n + 41 are prime.” It is true for n = 0, 1, 2, … up to 39. What does that prove?', ['Nothing. For n = 40 it is wrong', 'That it is true for all n', 'That it is probably true, that is enough', 'That 41 is prime'], '40² + 40 + 41 = 1681 = 41 × 41. Forty examples in a row, and still wrong. In mathematics and in testing, “it worked so far” is not a proof.'),
      note(
        'The opposite',
        'What is the opposite of “Everybody has paid”? Not “Nobody has paid”. It is enough if **one** has not.',
        table(['Sentence', 'Opposite'], ['∀x P(x)', '∃x ¬P(x)'], ['∃x P(x)', '∀x ¬P(x)'], ['Everybody has paid.', 'Somebody has not paid.'], ['There is a mistake.', 'Everything is right.']),
        key('Turn “all” into “there is one that does not”, and the other way round. It is De Morgan, only for many.'),
      ),
      pick('What is the opposite of “All servers are running”?', ['At least one server is not running', 'No server is running', 'All servers are off', 'Most servers are running'], 'For an alarm that makes a big difference.'),
      pick('What is the opposite of “There is a seat free”?', ['Every seat is taken', 'One seat is taken', 'Some seats are taken', 'Most seats are free'], 'Not a single free one.'),
      note(
        'The order matters',
        'Two of these words in one sentence, and it depends on which comes first:',
        table(['', 'Means'], ['∀x ∃y: y is the mother of x', 'Everybody has a mother. True'], ['∃y ∀x: y is the mother of x', 'There is one woman who is the mother of everybody. Wrong, hopefully']),
        'The same with databases: “Every customer has an account” and “There is an account that every customer has” are very different systems. The second one is a security problem.',
      ),
      match('Translate.', { 'Every student has a favorite subject': '∀s ∃f', 'There is a subject that every student likes': '∃f ∀s', 'No student likes every subject': '¬∃s ∀f' }, 'In the first one, everybody may like a different one.'),
      note(
        'In SQL and in your head',
        'A database knows “there is”, with EXISTS. It does **not** know “for all”. So people turn it around twice: “Students who passed **all** subjects” are students for whom there is **no** subject that they did **not** pass.',
        raw('sql', `SELECT name FROM students s
WHERE NOT EXISTS (
  SELECT 1 FROM grades g
  WHERE g.student_id = s.id AND g.grade < 1.0
);`),
        'You will meet this trick again in Database Systems. There, half of the class will not understand it. You will.',
      ),
      sort('How many do you have to look at to be sure?', { 'One can be enough': ['Show that there is a bug', 'Show that not all links work'], 'All of them, or a reason': ['Show that all links work', 'Show that there is no bug'] }, 'That is why finding a bug is easier than proving that there is none.'),
    ],
    ['A predicate is a sentence with a gap. The domain says what may go in.', '∀ needs everybody, ∃ needs one.', 'One counterexample destroys a “for all”.', 'Opposite of “all do” is “one does not”.', 'For an empty list, “all” is always true.'],
    [
      pick('What is the opposite of “Every password is long enough”?', ['There is a password that is too short', 'No password is long enough', 'All passwords are too short', 'Passwords are unnecessary'], 'One is enough.'),
      (r) => {
        const xs = Array.from({ length: 5 }, () => int(r, 1, 20));
        const lim = int(r, 3, 15);
        const all = int(r, 0, 1) === 1;
        const v = all ? xs.every((x) => x > lim) : xs.some((x) => x > lim);
        return pick(`The numbers are ${xs.join(', ')}. Is this true: ${all ? '∀x' : '∃x'} (x > ${lim})?`, [v ? 'Yes' : 'No', v ? 'No' : 'Yes'], all ? (v ? 'There is no exception.' : `${xs.find((x) => x <= lim)} is a counterexample.`) : v ? `${xs.find((x) => x > lim)} is one.` : 'None of them is.');
      },
      pick('∀x ∃y (y > x), for whole numbers. True?', ['Yes, take y = x + 1', 'No, there is a biggest number'], 'For every x there is one that is bigger. But there is no single y that is bigger than all.'),
    ],
  ),
];

export const LAB1 = lab(
  'Conditions from real life',
  'Seven conditions that somebody got wrong. Find out what they really say',
  note('The job', 'You read code of a colleague who has left the company. There is no documentation. All of it runs, and most of it is wrong. For each piece: what does it do, and what was meant?'),
  pick('“Discount for students under 25 or seniors.” In the code it says `student && age < 25 || senior`. A 30-year-old senior high school teacher, not a student. Discount?', ['No', 'Yes'], '&& is done before ||: (student and under 25) or senior. She is neither.'),
  pick('“Only people from Manila or Pasay who are over 18.” Code: `city === "Manila" || city === "Pasay" && age > 18`. A 12-year-old from Manila. Gets in?', ['Yes, and that is the bug', 'No'], '&& binds stronger. It means: from Manila (any age), or from Pasay and over 18.'),
  fillraw('Repair it.', 'js', 'const ok = (city, age) => [[(city === "Manila" ‖‖ city === "Pasay")|city === "Manila" ‖‖ city === "Pasay"]] && age > 18;\nconsole.log(ok("Manila", 12), ok("Manila", 30), ok("Pasay", 30), ok("Cebu", 30));', 'Brackets around the “or”. If you mix && and ||, always write brackets, even if you know the rule. The next one may not.', { out: 'false true true false' }),
  note('A rule of the house', table(['Rule', 'Symbols'], ['Whoever has a card may use the gym', 'card → gym'], ['Nobody under 16 may use the gym', 'under 16 → ¬gym']), 'Paolo is 15 and has a card.'),
  pick('What does logic say about Paolo?', ['The two rules contradict each other', 'He may use the gym', 'He may not', 'He is too small'], 'From the first follows gym, from the second not gym. Rules that contradict each other are found by people like you, or by a lawyer, later, for more money.'),
  order('Simplify step by step: ¬(p → q)', ['¬(p → q)', '¬(¬p ∨ q)', '¬¬p ∧ ¬q', 'p ∧ ¬q'], 'The promise is broken if p happened and q did not. You knew that already, now you have calculated it.'),
  pick('An alarm should ring “if a door is open and nobody is at home”. Code: `if (!(doorClosed || someoneHome)) alarm();` Is that right?', ['Yes, De Morgan: not closed and nobody home', 'No, it rings all the time', 'No, it never rings', 'Only at night'], '¬(closed ∨ home) ≡ ¬closed ∧ ¬home. Correct, only hard to read.'),
  value('A settings page has 8 independent switches. How many combinations would you have to test to try everything?', 256, '2⁸ = 256. With 20 switches, more than a million. That is why every new switch is a cost, not a gift.'),
  pick('“All users have confirmed their email.” The table has 40,000 users. How do you check it with **one** short query?', ['Look for one who has not', 'Print all 40,000 and read them', 'Look at the first 100', 'Ask the users'], 'The opposite of “all have” is “there is one who has not”. If the search finds nobody, everybody has.'),
);
