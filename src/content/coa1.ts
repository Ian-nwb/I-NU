/** Computer Organization, first half: numbers, circuits, memory cells, and the first programs for a bare processor. */
import { draw, line, rect, txt } from './draw.ts';
import { cpu, fillraw, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, sort, steps, table, value, type Block, type Maker } from './types.ts';

const bin = (n: number, w = 8) => (((n % 2 ** w) + 2 ** w) % 2 ** w).toString(2).padStart(w, '0');
const negative: Maker = (r) => {
  const n = int(r, 3, 100);
  return value(`Write −${n} with 8 bits, in two’s complement.`, bin(-n), `${n} is ${bin(n)}. Turn every bit around: ${bin(~n)}. Plus one: ${bin(-n)}.`);
};
const decode: Maker = (r) => {
  const n = -int(r, 2, 60);
  return value(`8 bits, two’s complement: \`${bin(n)}\`. Which number is that?`, n, `The first bit is 1, so it is negative. The first place counts −128, the others count as always: ${n}. Or: turn it around, ${bin(~n)}, plus one: ${-n}. So ${n}.`);
};
const encode: Maker = (r) => {
  const [op, k] = one(r, [['mov', 1], ['add', 2], ['sub', 3]] as const);
  const reg = int(r, 0, 3);
  const n = int(r, 1, 15);
  return value(`The format: 4 bits for the operation (mov 0001, add 0010, sub 0011), 2 bits for the register (A 00, B 01, C 10, D 11), 10 bits for the number. What are the first **six** bits of \`${op} ${'ABCD'[reg]}, ${n}\`?`, bin(k, 4) + bin(reg, 2), `${op} is ${bin(k, 4)}, ${'ABCD'[reg]} is ${bin(reg, 2)}.`);
};
/** A Karnaugh map. The groups are frames: row, column, height, width, color. */
const GRAY = ['00', '01', '11', '10'];
function kmap(left: string, top: string, cells: string[], groups: [r: number, c: number, h: number, w: number, cls: 'ca' | 'cr' | 'cg'][], cap?: string): Block {
  const [X, Y, W, H] = [44, 34, 57, 34];
  const names = cells.length === 2 ? ['0', '1'] : GRAY;
  const s = [txt(4, 26, left, 'b', 'start'), txt(X + 2 * W, 12, top, 'b')];
  GRAY.forEach((g, c) => s.push(txt(X + (c + 0.5) * W, 28, g)));
  cells.forEach((l, r) => {
    s.push(txt(X - 10, Y + (r + 0.5) * H + 4, names[r]!, 't', 'end'));
    [...l].forEach((v, c) => s.push(rect(X + c * W + 1, Y + r * H + 1, W - 2, H - 2, v === '1' ? 's' : 'p', 2), txt(X + (c + 0.5) * W, Y + (r + 0.5) * H + 5, v, v === '1' ? 'b' : 't')));
  });
  for (const [r, c, h, w, cls] of groups) s.push(`<rect x="${X + c * W + 5}" y="${Y + r * H + 4}" width="${w * W - 10}" height="${h * H - 8}" rx="9" class="${cls} n"/>`);
  return draw(276, Y + cells.length * H + 4, s.join(''), cap);
}
/** Signals over time: 0 is low, 1 is high. */
function waves(rows: [name: string, bits: string, cls?: 'ca' | 'cr' | 'cg'][], cap?: string): Block {
  const L = 44;
  const w = (270 - L) / rows[0]![1].length;
  const s = rows.map(([name, bits, cls = 'ca'], i) => {
    const y = (b: string) => i * 40 + (b === '1' ? 10 : 32);
    const d = [...bits].map((b, k) => `${k ? 'L' : 'M'}${(L + k * w).toFixed(1)} ${y(b)}L${(L + (k + 1) * w).toFixed(1)} ${y(b)}`).join('');
    return txt(0, i * 40 + 26, name, 'b', 'start') + line(L, i * 40 + 32, 270, i * 40 + 32, 'grid') + `<path d="${d}" class="${cls} n"/>`;
  });
  return draw(276, rows.length * 40, s.join(''), cap);
}

export const COA1 = [
  lesson(
    'Below zero',
    'write negative numbers with bits, and see an overflow coming',
    [
      note(
        'There is no minus sign in there',
        'With 8 bits you can write 256 different patterns. If you count from 0, that is 0 to 255. And −5? A wire is on or off. There is no wire for “minus”.',
        'First idea: the first bit is the sign. 0 is plus, 1 is minus. Sounds good, has two problems: there would be a +0 and a −0, and the adder from first year would calculate nonsense.',
        raw('txt', `  0000 0101     5
+ 1000 0101    -5  (first bit: sign)
-----------
  1000 1010   -10  ???`),
        'So people looked for a way of writing in which the **same** adder works for everything. They found one that is so clever that all computers of the world use it.',
      ),
      note(
        'Two’s complement',
        'Think of the odometer of an old car. It shows 0000. You drive one kilometer **backward**. What does it show? 9999. So 9999 is a good way to write −1! And 9998 is −2. The same with bits:',
        table(['Bits', 'Number'], ['0000 0010', '2'], ['0000 0001', '1'], ['0000 0000', '0'], ['1111 1111', '**−1**'], ['1111 1110', '**−2**'], ['1000 0000', '**−128**']),
        'How do you get from 5 to −5?',
        steps('Write 5: `0000 0101`', 'Turn every bit around: `1111 1010`', 'Plus one: `1111 1011`. That is −5'),
        'And back? With exactly the same three steps.',
        key('Turn around, plus one. In both directions.'),
      ),
      value('Write −6 with 8 bits.', '11111010', '6 is 0000 0110. Turned around 1111 1001. Plus one: 1111 1010.'),
      note(
        'Why this is so beautiful',
        raw('txt', `  0000 0101     5
+ 1111 1011    -5
-----------
1 0000 0000     0   (the 1 falls off)`),
        'It is right, and the adder did not know that one number was negative. So **subtracting is adding**: 7 − 5 is 7 + (−5). The processor needs only one circuit for both.',
        'You can also read it directly: the first place counts **−128**, all the others as always. `1111 1011` = −128 + 64 + 32 + 16 + 8 + 2 + 1 = −5.',
      ),
      value('8 bits, two’s complement: `1000 0001`. Which number is it?', -127, '−128 + 1. A 1 at the front means negative, always.'),
      note(
        'How far does it reach?',
        table(['Bits', 'From', 'To'], ['8', '−128', '127'], ['16', '−32,768', '32,767'], ['32', 'about −2.1 billion', 'about 2.1 billion'], ['64', 'about −9 quintillion', 'about 9 quintillion']),
        'There is one more negative number than positive ones, because 0 sits on the positive side.',
        'And if you go one further than the end? Then the odometer turns over:',
        cpu(`mov A, 32767   ; the biggest one
out A
add A, 1
out A
halt`),
        'This is called **overflow**. No alarm, no error. Simply a wrong number.',
      ),
      pick('A game stores gold with 16 bits and sign. You have 32,767 and find one more coin. What do you have?', ['−32,768 gold', '32,768 gold', '0 gold', 'The game crashes'], 'Richest player of the server, and suddenly the poorest. This really happened in old games.'),
      note(
        'It happened outside of games, too',
        list('1996, the rocket **Ariane 5**: a speed was put into 16 bits. It did not fit. 37 seconds after the start the rocket destroyed itself. 370 million dollars', '2014: a music video was watched more than 2,147,483,647 times. The counter had 32 bits. It was changed to 64 in time', '**January 19, 2038**: many old systems count the seconds since 1970 with 32 bits. On this day they are full. The next second is in December 1901'),
        'You will still be working in 2038. Somebody will have to repair that. It is well paid.',
      ),
      match('How many values fit?', { '8 bits': '256', '10 bits': '1,024', '16 bits': '65,536', '1 bit': '2' }, '2 to the power of the number of bits. With a sign it is still as many, only half of them are negative.'),
      sort('Does it fit into 8 bits with a sign (−128 to 127)?', { Fits: ['127', '−128', '−1', '100'], 'Does not fit': ['128', '−129', '255'] }, '128 looks harmless, and is exactly one too many.'),
      note(
        'Making it wider',
        'You have −5 in 8 bits, and need it in 16. If you put zeros in front, it becomes 251. You have to repeat the **first bit**:',
        raw('txt', ` 5            0000 0101
 -> 0000 0000 0000 0101

-5            1111 1011
 -> 1111 1111 1111 1011`),
        'It is called **sign extension**, and the processor does it for you, if you use the right type. If you use the wrong one, −5 degrees becomes 251 degrees.',
      ),
      value('100 + 50 with 8 bits and sign. What does the computer say?', -106, '150 does not fit. 150 − 256 = −106.'),
    ],
    ['Two’s complement: turn around, plus one.', 'The first place counts negative: −128 with 8 bits.', 'Subtracting is adding the negative number.', '8 bits: −128 to 127. 16 bits: −32,768 to 32,767.', 'Overflow makes no noise.'],
    [negative, negative, decode, decode, pick('What does the first bit tell you in two’s complement?', ['Whether the number is negative', 'Whether it is even', 'Whether it is big', 'Nothing'], '1 is negative, 0 is zero or positive.')],
  ),

  lesson(
    'Numbers with a point',
    'explain how a floating-point number is stored, and why 0.1 + 0.2 is not 0.3',
    [
      note(
        'The trick of physicists',
        'A physicist does not write 300,000,000. She writes 3 × 10⁸. One part says **which digits**, the other **where the point is**. The point can float. So with few digits you can write huge and tiny numbers.',
        'The computer does the same, only with 2 instead of 10. A `float` has 32 bits:',
        draw(276, 62, rect(0, 10, 12, 26, 'r') + rect(14, 10, 72, 26, 'g') + rect(88, 10, 188, 26, 'a') + txt(6, 52, '1') + txt(50, 52, '8: exponent') + txt(182, 52, '23: the digits') + txt(6, 28, '±', 'w') + txt(50, 28, '10000001', 'd') + txt(182, 28, '10100000000000000000000', 'w'), 'This is the number 6.5'),
        'A `double` has 64: 1 + 11 + 52. That is what Java, JavaScript and Python take, if you say nothing else.',
      ),
      note(
        '6.5, step by step',
        steps('In binary: 6 is `110`, and .5 is one half: `110.1`', 'Move the point until only one 1 stands in front of it: `1.101 × 2²`', '**Sign**: positive, so 0', '**Exponent**: 2. One adds 127, so that there are also negative ones: 129 = `10000001`', '**Digits**: what stands behind the point: `101`, then zeros. The 1 in front is always there, so it is not even stored'),
        'Behind the point the places count: one half, one quarter, one eighth, one sixteenth.',
        table(['Place', 'Worth'], ['1st behind the point', '0.5'], ['2nd', '0.25'], ['3rd', '0.125'], ['4th', '0.0625']),
      ),
      value('Which number is `101.01` in binary?', 5.25, '4 + 1 + 0.25.'),
      value('6.5 has the exponent 2, and 129 is stored. What is stored for the number 1.0 = 1.0 × 2⁰?', 127, '0 + 127. The shift by 127 is called bias.'),
      note(
        'The problem with one tenth',
        'Write 1/3 in decimal: 0.33333… It never ends. In binary the same happens with **1/10**:',
        raw('txt', '0.1 = 0.00011001100110011001100110011...'),
        'After 52 places it is cut off. So 0.1 is in truth a tiny bit more than 0.1. You do not see it, because the output is rounded. But errors add up:',
        raw('js', `console.log(0.1 + 0.2);
console.log(0.1 + 0.2 === 0.3);
console.log(0.5 + 0.25 === 0.75);`, { out: '0.30000000000000004\nfalse\ntrue' }),
        '0.5 and 0.25 are exact, because they are halves and quarters.',
      ),
      sort('Exact in binary?', { Exact: ['0.5', '0.75', '3.125', '1000'], 'Only nearly': ['0.1', '0.3', '1.15'] }, 'Exact is only what can be put together from halves, quarters, eighths and so on.'),
      note(
        'Three rules for life',
        list('**Never compare with ==.** Ask if the difference is tiny: `Math.abs(a - b) < 0.000001`', '**Never use them for money.** Count centavos, as whole numbers', '**Never add something tiny to something huge.** With a `float`, 100,000,000 + 1 is still 100,000,000. There are only about 7 digits'),
        table(['Type', 'Exact digits', 'For'], ['float, 32 bits', 'about 7', 'graphics, sound, sensors'], ['double, 64 bits', 'about 15 to 16', 'everything else'], ['16 bits', 'about 3', 'AI: millions of numbers, none of them has to be exact']),
      ),
      pick('A program adds 0.1 ten times, and then asks `if (sum == 1.0)`. What happens?', ['The condition is false, the sum is a tiny bit off', 'It is true', 'It crashes', 'It never stops'], 'The sum is 0.9999999999999999. If the loop has no other end, it runs forever.'),
      note(
        'Special guests',
        table(['Value', 'Comes from'], ['**Infinity**', '1.0 / 0.0'], ['**NaN**, not a number', '0.0 / 0.0, or the root of −1'], ['**−0**', 'yes, that exists here']),
        'NaN is odd: it is not even equal to itself. `NaN == NaN` is false. And it is contagious: whatever is calculated with it becomes NaN. If you see NaN on a screen, there was a division by zero or an empty field somewhere at the beginning.',
      ),
      match('What is behind it?', { 'NaN in the total': 'an empty field was calculated with', '₱1,200.0000000002': 'money stored as a double', 'Two equal-looking numbers are not equal': 'compared with ==', 'Infinity %': 'divided by zero' }, 'Four errors that you see on real websites every week.'),
      note(
        'A bug for 475 million dollars',
        'In 1994 a professor noticed that his new computer divided wrongly, at the ninth digit. In the table of the processor that is needed for dividing, five of 1,066 entries were missing. The company first said that nobody would notice it. Then they exchanged the chips. 475 million dollars.',
        'Since then, circuits like these are proven mathematically before they are built. You learned the tools for that in Discrete Structures.',
      ),
    ],
    ['Sign, exponent, digits. Like 3 × 10⁸, but with 2.', '0.1 has no end in binary, so it is never exact.', 'Do not compare with ==, do not use it for money.', 'float: about 7 digits, double: about 15.', 'NaN is not equal to anything, not even to itself.'],
    [
      (r) => {
        const [a, b, c, d] = [int(r, 1, 7), int(r, 0, 1), int(r, 0, 1), int(r, 0, 1)];
        const n = a + b / 2 + c / 4 + d / 8;
        return value(`Which number is \`${a.toString(2)}.${b}${c}${d}\` in binary?`, n, `${a} in front, and behind the point ${b} × 0.5 + ${c} × 0.25 + ${d} × 0.125 = ${b / 2 + c / 4 + d / 8}. Together ${n}.`);
      },
      pick('Why is 0.1 + 0.2 not exactly 0.3?', ['One tenth has endlessly many digits in binary', 'The processor is broken', 'JavaScript is bad', 'The numbers are too small'], 'The same in every language that follows the standard IEEE 754.'),
      pick('How do you store 99.95 pesos?', ['As 9995 centavos, in a whole number', 'As a float', 'As a double', 'As NaN'], 'Or in a type made for it, like DECIMAL.'),
    ],
  ),

  lesson(
    'Fewer gates, please',
    'turn a table into a circuit, and make it smaller with a Karnaugh map',
    [
      note(
        'From a wish to a circuit',
        'An alarm for a small bank. Three sensors: **D** door open, **W** window open, **N** night switch on. It should ring if at night something is open. You write down the table, and look at the rows with a 1:',
        table(['D', 'W', 'N', 'Alarm'], ['0', '0', '0', '0'], ['0', '0', '1', '0'], ['0', '1', '0', '0'], ['0', '1', '1', '**1**'], ['1', '0', '0', '0'], ['1', '0', '1', '**1**'], ['1', '1', '0', '0'], ['1', '1', '1', '**1**']),
        'Every row with a 1 becomes an AND, and all of them are put together with OR. A line above a letter, or here an apostrophe, means NOT:',
        raw('txt', 'Alarm = D\'WN + DW\'N + DWN'),
        'That is called a **sum of products**. It always works. Here: three ANDs with three inputs, one OR, two NOTs.',
      ),
      pick('A row says A = 1, B = 0, C = 1, output 1. Which product belongs to it?', ["AB'C", 'ABC', "A'BC'", "A + B' + C"], 'What is 0 gets a NOT. So the product is 1 exactly in this row.'),
      note(
        'The laws, in a new dress',
        'You know them from Discrete Structures. Here + is OR, and × is AND, or nothing at all.',
        table(['Law', 'For example'], ['Neutral', "A + 0 = A,  A · 1 = A"], ['Opposite', "A + A' = 1,  A · A' = 0"], ['Twice', 'A + A = A'], ['Swallow', 'A + AB = A'], ['Factor out', 'AB + AC = A(B + C)'], ['De Morgan', "(A + B)' = A'B'"]),
        raw('txt', `D'WN + DW'N + DWN
= D'WN + DWN + DW'N + DWN   (DWN twice)
= WN(D' + D) + DN(W' + W)
= WN + DN
= N(W + D)`),
        'One OR, one AND. Before it was four big gates. And it says exactly what you would say aloud: “at night, and door or window”.',
      ),
      value('A = 1, B = 0. What is A + AB?', 1, 'A + AB = A. B does not matter.'),
      note(
        'The Karnaugh map: simplifying with your eyes',
        'Not everybody sees such tricks. So Maurice Karnaugh drew the table differently in 1953. The trick: from one cell to the next, only **one** letter changes. That is why it goes 00, 01, **11, 10**.',
        kmap('D', 'WN', ['0010', '0110'], [[0, 2, 2, 1, 'ca'], [1, 1, 1, 2, 'cr']], 'The alarm. Blue: WN. Red: DN'),
        steps('Enter the ones', 'Circle ones that lie next to each other: in groups of 1, 2, 4, 8', 'As **big** as possible, as **few** as possible. They may overlap', 'For each group: which letters stay the same? They remain, the others fall out'),
        'Blue group: W and N are always 1, D changes. So WN. Red: D and N stay, W changes. So DN.',
      ),
      pick('In a group of four in a map with 4 letters, how many letters remain?', ['2', '4', '1', '0'], 'Doubling the group throws out one letter: 1 cell has 4, 2 cells 3, 4 cells 2, 8 cells 1.'),
      note(
        'Four letters',
        kmap('AB', 'CD', ['1001', '0110', '0110', '1001'], [[1, 1, 2, 2, 'ca']], 'And what about the four corners?'),
        'Blue: B is always 1, D is always 1. So **BD**. And the corners? The map has **no edge**. The left side touches the right side, the top touches the bottom, like a world map. So the four corners are one group! There B is always 0, and D is always 0: **B\'D\'**.',
        raw('txt', "F = BD + B'D'"),
        'Without a map it would have been eight ANDs with four inputs each.',
      ),
      value('A map with 4 letters has 16 cells. All 8 cells of the two middle columns (CD = 01 and 11) are 1. Which single letter is the whole function?', ['D', 'd'], 'In both columns D is 1, everything else changes. A group of 8 leaves one letter.'),
      order('How do you build a circuit?', ['Describe in words what it should do', 'Write down the truth table', 'Enter the ones in a map', 'Circle groups that are as big as possible', 'Write down the formula, and build it'], 'Today programs do this for millions of gates. But they do nothing else.'),
      note(
        'I do not care',
        'A display for digits gets 4 bits. The patterns 1010 to 1111 never come, because there is no digit 10. Then you write an **X** for “don’t care”. You may count it as a 1, if that makes a group bigger, and otherwise as a 0.',
        'The same trick exists in software: if a case can **never** happen, you do not need to handle it. Only make sure that it really never happens.',
      ),
      match('What is it?', { "D'WN": 'a product: one row of the table', 'Sum of products': 'rows with a 1, put together with OR', 'Gray code': 'only one bit changes each time', X: 'does not matter' }, 'Gray code is also on the dials of machines: if the sensor reads in between two positions, it is wrong by one at most.'),
    ],
    ['Every row with a 1 is an AND, all together an OR.', "A + AB = A, A + A' = 1, De Morgan.", 'Karnaugh: 00, 01, 11, 10. Only one letter changes.', 'Groups of 1, 2, 4, 8, as big as possible, also over the edge.', 'What changes inside of a group falls out.'],
    [
      (r) => {
        const [text, f, why] = one(r, [
          ["A + A'B", (a: number, b: number) => a | (1 - a & b), "A + A'B = A + B."],
          ['A(A + B)', (a: number, b: number) => a & (a | b), 'A swallows it: A(A + B) = A.'],
          ["(AB)'", (a: number, b: number) => 1 - (a & b), "De Morgan: (AB)' = A' + B'."],
        ] as const);
        const [a, b] = [int(r, 0, 1), int(r, 0, 1)];
        return value(`A = ${a}, B = ${b}. What is ${text}?`, f(a, b), `${why} With these values: ${f(a, b)}.`);
      },
      pick('Why does a Karnaugh map go 00, 01, 11, 10?', ['So that only one letter changes from cell to cell', 'By mistake', 'Because 11 is bigger', 'To save paper'], 'Only then do neighbors belong together.'),
      pick("What is AB + AB'?", ['A', 'B', '1', '0'], "A(B + B') = A · 1 = A."),
    ],
  ),

  lesson(
    'The part that calculates',
    'build an adder that can also subtract, and say what an ALU is',
    [
      note(
        'One column of the calculation',
        'In first year you built a half adder: XOR for the digit, AND for the carry. In the middle of a number you need more, because there is also a carry **coming in**. That is the **full adder**, with three inputs.',
        table(['A', 'B', 'In', 'Digit', 'Out'], ['0', '0', '1', '1', '0'], ['0', '1', '1', '0', '1'], ['1', '0', '1', '0', '1'], ['1', '1', '0', '0', '1'], ['1', '1', '1', '1', '1']),
        raw('txt', `digit = A xor B xor in
out   = AB + in(A xor B)`),
        'The digit is 1 if an **odd** number of the three is 1. The carry is 1 if at least **two** of them are.',
      ),
      value('Full adder: A = 1, B = 1, carry in = 1. Which digit comes out?', 1, '1 + 1 + 1 = 3 = binary 11. Digit 1, carry 1.'),
      note(
        'A chain of them',
        graph([['a', 'Bit 3', 0, 0, 'blue'], ['b', 'Bit 2', 0, 1, 'blue'], ['c', 'Bit 1', 0, 2, 'blue'], ['d', 'Bit 0', 0, 3, 'blue'], ['o', 'Overflow?', 1, 0], ['i', '0', 1, 3]], [['d', 'c', 'carry'], ['c', 'b', 'carry'], ['b', 'a', 'carry'], ['a', 'o'], ['i', 'd']], 'Four full adders add four bits'),
        'The carry has to run through all of them, from the bottom to the top, like a rumor through a row of chairs. That is why it is called **ripple carry**. With 64 bits this takes too long. Real processors calculate the carries in advance, with more gates. It is always the same trade: more space for less time.',
      ),
      pick('Why is a ripple-carry adder with 64 bits slow?', ['The last digit has to wait for the carry of all the others', '64 is an odd number', 'It gets too hot', 'It needs a program'], 'In the worst case the carry runs through all 64.'),
      note(
        'Subtracting for free',
        'A − B is A + (−B), and −B is: turn all bits around, plus one. Now look at XOR: with 0 it lets a bit through, with 1 it turns it around. So:',
        table(['', 'sub = 0', 'sub = 1'], ['B xor sub', 'B', 'B, turned around'], ['carry in', '0', '1: the “plus one”'], ['result', '**A + B**', '**A − B**']),
        'One single wire makes a subtractor out of an adder. This is one of the most beautiful things in this whole subject. Look at it again tomorrow.',
      ),
      pick('What does the wire `sub` do if it is 1?', ['It turns all bits of B around, and adds one', 'It turns off the adder', 'It deletes A', 'It doubles the result'], 'Two’s complement, with eight XORs.'),
      note(
        'Choosing: the multiplexer',
        'A **multiplexer** is a switch for tracks. Several inputs, one output, and a number that says which input gets through. In a program it would be an `if`.',
        graph([['a', 'sum', 0, 0], ['b', 'A and B', 0, 1], ['c', 'A or B', 0, 2], ['d', 'A xor B', 0, 3], ['m', 'MUX', 1, 1.5, 'gold'], ['o', 'result', 2, 1.5, 'blue'], ['s', 'which? 00–11', 1, 3, 'round']], [['a', 'm'], ['b', 'm'], ['c', 'm'], ['d', 'm'], ['m', 'o'], ['s', 'm']]),
        'And there it is, the **ALU**, the arithmetic logic unit: it always calculates **everything** at the same time, sum, and, or, xor. The multiplexer only lets through what was wanted. That sounds wasteful, but it is faster than deciding first.',
      ),
      value('A multiplexer has 8 inputs. How many wires does it need to choose one of them?', 3, '2³ = 8.'),
      note(
        'Four small flags',
        'Besides the result, the ALU says something about it, with one bit each:',
        table(['Flag', 'Is 1 if'], ['**Z**, zero', 'the result is 0'], ['**N**, negative', 'the first bit is 1'], ['**C**, carry', 'something fell out at the top'], ['**V**, overflow', 'it did not fit, with sign']),
        'So comparing is nothing but subtracting and looking: is 7 equal to 7? 7 − 7 = 0, so Z is 1. Is 3 smaller than 5? 3 − 5 is negative, so N is 1. Every `if` in every program ends in these four bits.',
      ),
      match('Which flag shows it?', { 'Are A and B equal?': 'Z', 'Is A smaller than B, small numbers?': 'N', '127 + 1 with 8 bits': 'V', '255 + 1 without a sign': 'C' }, 'After every calculation they are set anew. So look at them at once.'),
      sort('Adder or multiplexer?', { Adder: ['Calculate the next address', 'A − B'], Multiplexer: ['Take the result from memory or from the ALU?', 'Which of four registers is read?'] }, 'A processor consists mainly of these two, plus something that remembers. That comes next.'),
    ],
    ['Full adder: three bits in, digit and carry out.', 'One wire and a few XORs turn adding into subtracting.', 'A multiplexer lets one of several inputs through.', 'The ALU calculates everything, and the MUX chooses.', 'Comparing is subtracting and looking at the flags.'],
    [
      (r) => {
        const [a, b, c] = [int(r, 0, 1), int(r, 0, 1), int(r, 0, 1)];
        const carry = r() < 0.5;
        return value(`Full adder: A = ${a}, B = ${b}, carry in = ${c}. What is the ${carry ? 'carry out' : 'digit'}?`, carry ? Number(a + b + c > 1) : (a + b + c) % 2, `${a} + ${b} + ${c} = ${a + b + c}, in binary ${(a + b + c).toString(2).padStart(2, '0')}. The digit is ${(a + b + c) % 2}, the carry ${Number(a + b + c > 1)}.`);
      },
      pick('How does a processor find out if two numbers are equal?', ['It subtracts them and looks if the result is zero', 'It compares the texts', 'It asks the memory', 'It counts both'], 'The zero flag.'),
    ],
  ),

  lesson(
    'Circuits that remember',
    'explain how a bit is stored, and what the clock is for',
    [
      note(
        'A snake that bites its own tail',
        'All circuits so far forget: if the input is gone, the output is gone. To remember, a circuit has to feed **its own output back** to its input. Two NOR gates, crossed:',
        graph([['s', 'Set', 0, 0, 'round'], ['r', 'Reset', 0, 1, 'round'], ['a', 'NOR', 1, 0, 'blue'], ['b', 'NOR', 1, 1, 'blue'], ['q', 'Q', 2, 1, 'gold'], ['p', 'not Q', 2, 0]], [['s', 'a'], ['r', 'b'], ['a', 'b', '', 'both'], ['a', 'p'], ['b', 'q']]),
        table(['Set', 'Reset', 'Q becomes'], ['1', '0', '1'], ['0', '1', '0'], ['0', '0', '**what it was before**']),
        'The last line is the magic. No input, and still the circuit knows what happened. It is called an **SR latch**, and with it, history begins: the machine has a **yesterday**.',
      ),
      pick('Set was 1 for a moment, now both inputs are 0. What is Q?', ['1, it remembers', '0', 'Unknown', 'It flickers'], 'As long as there is power. Pull the plug, and it is forgotten.'),
      note(
        'Only at the beat',
        'If every circuit changed whenever it felt like it, there would be chaos: one part would read while the other is still calculating. So there is a **clock**: a wire that goes on and off, billions of times a second.',
        'A **D flip-flop** takes over its input only at one moment: when the clock goes **up**. The rest of the time it does not care about anything.',
        waves([['Clock', '00110011001100110011'], ['D', '01110111100010000111', 'cg'], ['Q', '00111111110000000011', 'cr']], 'Q takes over what D has at the moment when the clock goes up'),
        'It is like a photo. D wriggles twice in between, and Q does not even notice. What counts is the moment of the click.',
        key('Between two beats there is calculating. At the beat everybody writes down.'),
      ),
      order('What happens in one beat?', ['The registers show their old values', 'The signals run through the gates', 'All results are calm', 'The clock goes up', 'The registers take over the new values'], 'If the clock ticks before everything is calm, the machine calculates nonsense. That is what happens when you overclock too much.'),
      value('The longest way through the gates takes 0.25 nanoseconds. How many GHz can the clock have at most?', 4, '1 / 0.25 ns = 4 billion times a second. The slowest way decides for all.'),
      note(
        'Register, counter, memory',
        list('8 flip-flops next to each other with the same clock: a **register** for one byte', 'A register whose output runs through “plus one” back to its input: a **counter**. Exactly this is the program counter', 'Thousands of them, and a decoder that chooses a row: **memory**'),
        graph([['r', 'Register', 0, 0, 'gold'], ['p', '+ 1', 0, 1, 'blue']], [['r', 'p', 'now 7', 'both']], 'A counter: at each beat, the old value plus one is written back'),
      ),
      note(
        'Two kinds of memory',
        table(['', 'SRAM', 'DRAM'], ['One bit is', '6 transistors, a latch', '1 transistor and a tiny bucket for charge'], ['Speed', 'very fast', 'slower'], ['Size, price', 'big, expensive', 'small, cheap'], ['Forgets?', 'only without power', '**the bucket leaks**: it has to be refilled about every 64 ms'], ['Used for', 'cache, registers', 'the RAM in your laptop']),
        'The D in DRAM stands for dynamic. Your 16 GB of RAM are about 137 billion leaking buckets, and somebody runs along them day and night with a watering can.',
      ),
      sort('SRAM or DRAM?', { SRAM: ['The cache in the processor', 'Needs six transistors for a bit'], DRAM: ['The memory sticks in a PC', 'Has to be refreshed all the time', 'Much memory for little money'] }, 'If SRAM were as cheap as DRAM, nobody would need a cache.'),
      match('What is it made of?', { 'Remember one bit': 'two gates that feed each other', 'Register for 16 bits': '16 flip-flops with one clock', 'Program counter': 'a register and “plus one”', 'RAM': 'billions of buckets for charge' }, 'And with that you have everything that you need for a processor: calculate, choose, remember. In the next class we put it together.'),
      pick('Why is a flip-flop not just a wire?', ['It keeps its value until the next beat, even if the input changes', 'It is longer', 'It is made of gold', 'It only lets 0 through'], 'Hold still, until the photo is taken.'),
    ],
    ['Feedback makes a circuit remember.', 'A D flip-flop takes over its input when the clock goes up.', 'Register: several flip-flops with one clock.', 'The slowest way through the gates decides how fast the clock may be.', 'SRAM: fast, big, expensive. DRAM: small, cheap, leaky.'],
    [
      pick('What does a D flip-flop do?', ['It stores its input at the beat, and holds it', 'It adds two bits', 'It chooses one of two inputs', 'It turns a bit around'], 'D for data.'),
      pick('Why does DRAM have to be refreshed?', ['The charge in its cells leaks away', 'It gets dirty', 'The clock is too fast', 'It is shared'], 'About every 64 milliseconds.'),
      (r) => {
        const ns = one(r, [0.2, 0.25, 0.4, 0.5, 1, 2]);
        return value(`The slowest way through a circuit takes ${ns} ns. How many GHz are possible at most?`, 1 / ns, `1 / ${ns} = ${1 / ns}.`);
      },
    ],
  ),

  lesson(
    'One instruction, very slowly',
    'follow an instruction from the memory through the processor and back',
    [
      note(
        'The floor plan',
        'Now all the parts together. Fetch, decode, execute you know. Today you look at **which wire** carries what.',
        graph(
          [['pc', 'PC---where am I?', 0, 0, 'gold'], ['mem', 'Memory---program and data', 1, 0, 'db'], ['ir', 'IR---the instruction', 1, 1, 'gold'], ['cu', 'Control unit---switches all tracks', 1, 2, 'red'], ['reg', 'Registers---A B C D', 0, 2, 'gold'], ['alu', 'ALU', 0, 3, 'blue']],
          [['pc', 'mem', ''], ['mem', 'ir', 'fetch'], ['ir', 'cu', 'decode'], ['cu', 'reg'], ['reg', 'alu', 'execute', 'both'], ['cu', 'alu']],
        ),
        table(['Name', 'What it holds'], ['**PC**, program counter', 'the address of the next instruction'], ['**IR**, instruction register', 'the instruction that is being done now'], ['**Registers**', 'the numbers you work with'], ['**Flags**', 'equal? less? overflow?']),
      ),
      match('Who is it?', { 'Knows where to go on': 'program counter', 'Holds the current instruction': 'instruction register', Calculates: 'ALU', 'Tells everybody what to do': 'control unit' }, 'In the exam, somebody always confuses PC and IR. PC: **where**. IR: **what**.'),
      note(
        'Watch it',
        'Here is a real, small processor. It has four registers, 16 bits each, and 256 cells of memory. Press **Step**, and look what changes. You can also go **back**. No real processor can do that.',
        cpu(`mov A, 7      ; A gets the number 7
mov B, A      ; B gets what is in A
add A, 5      ; A = A + 5
mov [20], A   ; into cell 20 of the memory
mov C, [20]   ; and back again, into C
out C         ; print it
halt          ; stop`, { cells: [20, 22] }),
        'The square brackets mean: not the number 20, but what lies **in cell** 20. This is the most important sign in the whole language.',
      ),
      pick('What is the difference between `mov A, 20` and `mov A, [20]`?', ['The first one takes the number 20, the second one what is in cell 20', 'There is none', 'The second one is faster', 'The first one deletes A'], 'Like “house number 20” and “the people who live in number 20”.'),
      note(
        'What does an instruction look like, really?',
        'In the memory there is no `add`. There are only bits. Our processor could do it like this, with 16 bits per instruction:',
        draw(276, 62, rect(0, 10, 68, 26, 'r') + rect(70, 10, 36, 26, 'g') + rect(108, 10, 168, 26, 'a') + txt(34, 28, '0010', 'w') + txt(88, 28, '00', 'd') + txt(192, 28, '0000000101', 'w') + txt(34, 52, 'operation') + txt(88, 52, 'register') + txt(192, 52, 'number'), 'add A, 5'),
        table(['Operation', 'Bits'], ['mov', '0001'], ['add', '0010'], ['sub', '0011']),
        'So `add A, 5` is `0010 0000 0000 0101`, or `0x2005`. The first four bits go directly to the control unit, the next two choose the register with a multiplexer, and the rest goes to the ALU. **Decoding is just wires.**',
      ),
      value('Same format, B is 01. What is `mov B, 3` in hexadecimal? Write it like 0x2005.', ['0x1403', '1403'], '0001 01 0000000011 = 0001 0100 0000 0011 = 1 4 0 3.'),
      value('The number has 10 bits, without a sign. What is the biggest one that fits into the instruction?', 1023, '2¹⁰ − 1. For bigger ones you need two instructions, or longer ones. Every designer of a processor has to divide up these few bits.'),
      note(
        'The five phases of one instruction',
        'Take `add A, [20]`: add what lies in cell 20.',
        steps('**Fetch**: the PC goes over the address wires to the memory, the instruction comes back into the IR. PC plus 1', '**Decode**: the control unit sees 0010, and switches the tracks', '**Memory**: the address 20 goes out, the content of cell 20 comes in', '**Execute**: the ALU gets A and this number, and adds', '**Write back**: at the next beat, A takes over the result, and the flags are set'),
        'If the number has to come from the memory, that takes much longer than the calculation itself. Remember that. The whole second half of this subject is about it.',
      ),
      order('Bring the phases in order.', ['Fetch the instruction', 'Decode it', 'Get the data from the memory', 'Calculate', 'Write the result back'], 'Not every instruction needs all of them. `mov A, 7` needs no memory.'),
      note(
        'Program and data in one memory',
        'In our machine, both lie in the same memory. That was the idea of **von Neumann**, 1945, and it is brilliant: a program can load another program like data. Without it there would be no app store.',
        'It has a price. Both have to go through the same door, one after the other. That is called the **von Neumann bottleneck**. And if somebody manages to make the machine take data for a program, you have a security hole.',
        'Small chips in washing machines often have two separate memories. That is called **Harvard** architecture. Your processor has both: one big memory outside, and two separate caches inside.',
      ),
      pick('What is the idea of von Neumann?', ['Program and data are in the same memory', 'Every computer has a mouse', 'Two processors are faster than one', 'Memory should be free'], 'So a program is also only a number. A very long one.'),
    ],
    ['PC: where. IR: what. ALU: calculates. Control unit: switches.', 'Square brackets: what is in this cell.', 'An instruction is a number: operation, register, value.', 'Fetch, decode, memory, execute, write back.', 'Von Neumann: program and data in one memory.'],
    [encode, encode, pick('What does the program counter hold?', ['The address of the next instruction', 'The number of programs', 'The result', 'The time'], 'After every fetch it goes one further, unless there is a jump.'), pick('What does `mov [30], B` do?', ['It writes B into cell 30', 'It writes 30 into B', 'It writes cell 30 into B', 'It adds B to 30'], 'The target is always on the left.')],
  ),

  lesson(
    'Assembly: decisions',
    'write small programs for the bare processor, with comparing and jumping',
    [
      note(
        'The language under all languages',
        'Whatever you write, Java, Python, Rust, in the end it becomes this. **Assembly** is a readable name for each machine instruction. One line, one instruction, one tiny step.',
        table(['Instruction', 'Does'], ['`mov A, B`', 'A gets the value of B'], ['`add A, 3`', 'A = A + 3'], ['`sub`, `mul`, `div`', 'the same with − × /'], ['`inc A`, `dec A`', 'one more, one less'], ['`out A`', 'print A'], ['`halt`', 'stop']),
        'The target is on the left, like in `x = …`. Real processors have a few more, but these are the ones that are needed 90% of the time.',
      ),
      fillraw('Calculate (3 + 4) × 5 and print it.', 'asm', `mov A, 3
[[add|sub|mov]] A, 4
[[mul|add]] A, 5
out [[A|5]]
halt`, 'There are no brackets and no priorities here. One step after the other.', { out: '35' }),
      pick('What does this print?', ['12', '7', '5', '35'], 'A = 5, B = 7, A = A + B = 12.', raw('asm', `mov A, 5
mov B, 7
add A, B
out A
halt`)),
      note(
        'There is no if',
        'There is only: **compare**, and **jump if**. `cmp A, B` subtracts, throws the result away, and keeps the flags. The next instruction looks at them.',
        table(['Jump', 'If it was'], ['`je`, `jne`', 'equal, not equal'], ['`jg`, `jl`', 'greater, less'], ['`jge`, `jle`', 'greater or equal, less or equal'], ['`jmp`', 'always']),
        'Where to? To a **label**: a name with a colon. Watch this one, and look at the marked line:',
        cpu(`mov A, 17
mov B, 12
cmp A, B
jg bigger     ; A is bigger? then skip
mov A, B      ; otherwise take B
bigger:
out A
halt`),
        'That was `if (b >= a) a = b`, so: the larger of the two. Change nothing, only watch where it jumps.',
      ),
      pick('In a language like Java, `if (a > b) { … }` runs the block if it is true. In assembly you often jump if it is **false**. Why?', ['Because the block comes directly below, and is skipped if the condition is not met', 'By mistake', 'Because true is slower', 'Because there is no jg'], 'So the condition looks turned around in assembly: “if it is less or equal, jump over it”.'),
      fillraw('Print 1 if A is at least 18, otherwise 0.', 'asm', `mov A, 17
mov B, 1
cmp A, 18
[[jge|jl|jmp]] adult
mov B, [[0|1]]
adult:
out B
halt`, 'First assume yes. If it is not, correct it to no. This pattern saves you a second jump.', { out: '0' }),
      note(
        'If and else',
        raw('asm', `  cmp A, 0
  jl  negative
  mov B, 1        ; the "else"
  jmp done        ; important!
negative:
  mov B, 2        ; the "if"
done:
  out B
  halt`),
        'Without `jmp done`, the processor would simply walk on, right into the other branch. It does not know what a block is. It only knows: next line.',
        'So here is what `break`, `else`, `return` and all loops really are: jumps. The languages above only hide them, so that you cannot land in the middle of nowhere.',
      ),
      fillraw('What is missing, so that it only prints one number?', 'asm', `mov A, 5
cmp A, 0
jl negative
out 1
[[jmp done|out 3|inc A]]
negative:
out 2
done:
halt`, 'Otherwise it prints 1 and 2. The processor does not stop at a label. A label is only a name for a place.', { out: '1' }),
      sort('What becomes a jump?', { 'A jump': ['else', 'break', 'while', 'return'], 'No jump': ['x = 3', 'a + b'] }, 'Everything that is not “the next line” is a jump.'),
      note(
        'Few registers, much discipline',
        'You have four. If you need a fifth value, one of them has to go into the memory: `mov [20], A`. Before you write, make a small list, otherwise you lose track after ten lines:',
        raw('asm', `; A  the sum
; B  where am I in the list
; C  how many are left
; D  free`),
        'Writing such comments is not a weakness. In assembly it is the only thing that separates you from madness.',
      ),
      order('You translate `if (a == 0) print(1)` by hand.', ['cmp A, 0', 'jne after', 'out 1', 'after:'], 'Compare, skip if not, the block, the label behind it.'),
    ],
    ['One line, one tiny step. The target is on the left.', 'cmp sets the flags, the next jump looks at them.', 'Often you jump over the block if the condition is false.', 'After the if-branch you have to jump over the else-branch.', 'A label is only a name for a place.'],
    [
      (r) => {
        const [a, b] = [int(r, 1, 30), int(r, 1, 30)];
        const [j, f] = one(r, [['jg', a > b], ['jl', a < b], ['je', a === b], ['jne', a !== b]] as const);
        return value('What does it print?', f ? 1 : 2, `${a} compared with ${b}: ${j} ${f ? 'jumps' : 'does not jump'}. So ${f ? 1 : 2}.`, raw('asm', `mov A, ${a}\ncmp A, ${b}\n${j} yes\nout 2\nhalt\nyes:\nout 1\nhalt`));
      },
      pick('What does `cmp A, B` change?', ['Only the flags', 'A', 'B', 'The program counter'], 'It subtracts, and throws the result away.'),
      fillraw('Print the smaller one of the two.', 'asm', `mov A, 9
mov B, 4
cmp A, B
[[jl|jg]] small
mov A, B
small:
out A
halt`, 'If A is already the smaller one, skip the exchange.', { out: '4' }),
    ],
  ),

  lesson(
    'Assembly: loops, lists, functions',
    'walk through a list with an address, and call functions with the stack',
    [
      note(
        'A loop is a jump backward',
        cpu(`mov A, 0      ; the sum
mov C, 5      ; counts down
again:
  add A, C
  dec C
  jne again   ; as long as C is not 0
out A
halt`),
        '`dec` also sets the flags, like nearly every calculation. So you do not need a `cmp` here. Counting **down to zero** saves one instruction in each round. That is why you see it so often in old code.',
      ),
      value('How often is `add` done in this loop, if C begins with 100?', 100, 'With C = 100, 99, …, 1.'),
      note(
        'An address in a register',
        'Four numbers lie in the cells 20 to 23. You put the **address** into a register, and read what is at that place: `[B]`. Then you increase B, and it points to the next one.',
        cpu(`mov B, 20     ; where does it begin?
mov C, 4      ; how many?
mov A, 0
next:
  add A, [B]  ; what lies there
  inc B       ; one further
  dec C
  jne next
out A
halt`, { mem: { 20: [4, 9, 2, 7] }, cells: [20, 23] }),
        'So this is what `list[i]` really is: address of the beginning plus i. And a **pointer** or a **reference** is nothing but a number in a register that says where something lies. No magic. A house number.',
        key('`list[i]` is the cell at: beginning + i × size of one element.'),
      ),
      value('A list begins at address 1000. Each number takes 4 bytes. Where is `list[5]`?', 1020, '1000 + 5 × 4. That is why counting begins at 0: the first one is at the beginning plus nothing.'),
      fillraw('Find the largest number. The list is written into the memory at the beginning.', 'asm', `mov [20], 4
mov [21], 9
mov [22], 2
mov B, 20
mov A, [[[B]|B]]
mov C, 2
next:
  inc B
  cmp A, [B]
  [[jge|jl]] skip
  mov A, [B]
skip:
  dec C
  jne next
out A
halt`, 'Begin with the first one, and only take over what is bigger. If A is already greater or equal, skip.', { out: '9' }),
      note(
        'Calling a function',
        '`call` jumps to a label. But how does the processor find its way **back**? It writes down the place where it has to go on, on the **stack**. `ret` takes it from there.',
        cpu(`mov A, 3
call square
out A
mov A, 5
call square
out A
halt

square:
  mul A, A
  ret`, { stack: true }),
        'The stack is a part of the memory that fills from the top. `push` puts something on it, `pop` takes the last one off. You know that from Data Structures. Here it is made of real cells.',
      ),
      order('What does `call square` do, and what comes then?', ['Put the address of the next line on the stack', 'Jump to square', 'Do the work of the function', 'ret takes the address from the stack', 'Go on behind the call'], 'If a function forgets to clean up its stack, ret takes a wrong number for an address, and jumps anywhere. That is exactly what attackers try to cause.'),
      note(
        'Who is allowed to touch which register?',
        'Your function uses C. But the caller had something important in C! So: save it, and put it back.',
        raw('asm', `work:
  push C       ; I need C
  push D       ; and D
  ...
  pop D        ; back, in reverse order
  pop C
  ret`),
        'Last in, first out: whoever is put down first is taken back last. On every real system there is an agreement about it, the **calling convention**. Otherwise code from two compilers could not work together.',
      ),
      pick('`push A`, `push B`, then `pop A`, `pop B`. What has happened?', ['A and B have been swapped', 'Nothing', 'Both are 0', 'B is lost'], 'B lay on top, so A gets it. A classic trick, and a classic bug.'),
      note(
        'A function that calls itself',
        'Now recursion, without any veil. Each call puts a number and an address on the stack. Watch how it grows, and how it is taken down again:',
        cpu(`mov A, 4
call fact
out B
halt

fact:           ; B = A!
  cmp A, 1
  jle end
  push A        ; remember A
  dec A
  call fact
  pop A         ; there it is again
  mul B, A
  ret
end:
  mov B, 1
  ret`, { stack: true }),
        'If the condition for the end is missing, the stack grows until it runs into the rest of the memory. Then you get what gave a famous website its name: a **stack overflow**.',
      ),
      value('In the program above: how many numbers lie on the stack when it reaches `end`?', 7, 'Four calls (from the main program, with 4, 3 and 2) put four addresses there, plus the saved numbers 4, 3 and 2.'),
      match('What is it, down here?', { 'list[i]': 'beginning plus i', 'a loop': 'a jump backward', 'a function call': 'push the way back, then jump', 'a reference': 'an address in a register' }, 'Now you know how the trick works. You will read your Java or Python with different eyes.'),
    ],
    ['A loop is a jump backward. Down to zero is the cheapest.', '[B]: what lies at the address in B.', 'list[i] lies at: beginning + i × size.', 'call pushes the way back on the stack, ret takes it.', 'push and pop in reverse order.'],
    [
      (r) => {
        const [start, size, i] = [int(r, 2, 20) * 100, one(r, [2, 4, 8]), int(r, 2, 12)];
        return value(`A list begins at address ${start}, each element has ${size} bytes. At which address is the element with index ${i}?`, start + size * i, `${start} + ${i} × ${size} = ${start + size * i}.`);
      },
      (r) => {
        const [n, k] = [int(r, 2, 6), int(r, 2, 5)];
        return value('What does it print?', n * k, `${k} rounds, each adds ${n}: ${n * k}. A multiplication without mul.`, raw('asm', `mov A, 0\nmov C, ${k}\nagain:\n  add A, ${n}\n  dec C\n  jne again\nout A\nhalt`));
      },
      pick('Where does `ret` know from where to go?', ['From the top of the stack', 'From register A', 'It always goes to the first line', 'From the label'], 'call has put it there.'),
    ],
  ),

  lab(
    'Trace it by hand',
    'No computer. A program, a pencil, a table with the registers',
    note(
      'How it works',
      'You are the processor. Write down four columns, A B C D, and one line for each step. In the exam, at least one question is exactly like this. Do not guess, write.',
      raw('txt', `line          A   B   C   D
mov A, 6      6
mov B, 4      6   4
sub A, B      2   4`),
    ),
    value('What does it print?', 14, 'A = 6 + 4 = 10. C gets 10, minus 6 is 4. Then A = 10 + 4 = 14.', raw('asm', `mov A, 6
mov B, 4
add A, B
mov C, A
sub C, 6
add A, C
out A
halt`)),
    value('And this one?', 8, 'A: 1, 2, 4, 8 after three rounds. It doubles.', raw('asm', `mov A, 1
mov C, 3
again:
add A, A
dec C
jne again
out A
halt`)),
    note('Somebody has forgotten the comments', raw('asm', `mov A, 48
mov B, 18
top:
cmp B, 0
je end
div A, B
mov A, B
mov B, D
jmp top
end:
out A
halt`), 'Remember: `div` puts the rest into D.'),
    value('Trace it. What is printed?', 6, '48 / 18 leaves 12. 18 / 12 leaves 6. 12 / 6 leaves 0. So 6.'),
    pick('What does this program calculate?', ['The greatest common divisor', 'The average', 'A prime number', 'The larger one'], 'Euclid, 300 years before Christ. In Discrete Structures you did it with mod. In six lines of assembly it still runs.'),
    note('The same, to watch', cpu(`mov A, 48
mov B, 18
top:
  cmp B, 0
  je end
  div A, B    ; the rest goes into D
  mov A, B
  mov B, D
  jmp top
end:
out A
halt`)),
    note('A list with a mistake', 'This program is supposed to count how many of the four numbers are bigger than 10. It prints 3. Right would be 2.', raw('asm', `; cells 20 to 23: 12, 10, 30, 7
mov B, 20
mov C, 4
mov A, 0
next:
cmp [B], 10
jl skip
inc A
skip:
inc B
dec C
jne next
out A
halt`)),
    pick('Where is the mistake?', ['`jl` has to be `jle`, because 10 itself is not bigger than 10', 'C has to begin with 3', '`inc B` is in the wrong place', 'A has to begin with 1'], 'Skip if it is less **or equal**. The most common mistake of all time, down here as well: off by one at the border.'),
    fillraw('Now you: how many of the numbers are even? A number is even if its last bit is 0.', 'asm', `mov [20], 12
mov [21], 7
mov [22], 30
mov B, 20
mov C, 3
mov A, 0
next:
  mov D, [B]
  and D, [[1|2]]
  [[jne|je]] odd
  inc A
odd:
  inc B
  dec C
  jne next
out A
halt`, '`and D, 1` leaves only the last bit. If it is not 0, the number is odd, so skip.', { out: '2' }),
    value('How many instructions does the processor do for `mov C, 3`, and then a loop out of `dec C` and `jne`, in total?', 7, '1 + 3 × 2. The body is empty, but the loop itself costs, too.'),
    pick('A colleague: “Nobody writes assembly anymore.” What is right?', ['Hardly anybody writes it, but reading it helps with speed, security and small chips', 'He is right, it does not exist anymore', 'Everybody should write everything in it', 'It is only for museums'], 'Whoever hunts for viruses, squeezes a game or programs a pacemaker reads it every day.'),
  ),
];
