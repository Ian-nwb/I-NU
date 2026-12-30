/** Quantitative Methods: deciding with numbers, and simulating what is too expensive to try. */
import { person } from '../three/looks.ts';
import { bars, dot, draw, line, plot, rect, txt } from './draw.ts';
import { QUA2 } from './qua2.ts';
import { careful, int, key, lesson, list, match, note, one, order, pick, raw, sort, steps, subject, table, tryit, value, type Maker } from './types.ts';
import more from './more/qua.ts';

const round = (n: number, d = 2) => Math.round(n * 10 ** d + 1e-9) / 10 ** d;
const some = (r: () => number, n: number, lo: number, hi: number) => Array.from({ length: n }, () => int(r, lo, hi));
const mean: Maker = (r) => {
  const list = some(r, 5, 2, 20);
  const fix = (5 - (list.reduce((a, b) => a + b) % 5)) % 5;
  list[4]! += fix;
  const sum = list.reduce((a, b) => a + b);
  return value(`What is the mean of ${list.join(', ')}?`, sum / 5, `The sum is ${sum}, divided by 5: ${sum / 5}.`);
};
const median: Maker = (r) => {
  const n = one(r, [5, 5, 6]);
  const list = some(r, n, 1, 40);
  const s = [...list].sort((a, b) => a - b);
  const m = n % 2 ? s[(n - 1) / 2]! : (s[n / 2 - 1]! + s[n / 2]!) / 2;
  return value(`What is the median of ${list.join(', ')}?`, m, `Sorted: ${s.join(', ')}. ${n % 2 ? `In the middle stands ${m}.` : `Two are in the middle, ${s[n / 2 - 1]} and ${s[n / 2]}. Their mean is ${m}.`}`);
};
const deviation: Maker = (r) => {
  const [list, sd] = one(r, [[[2, 4, 4, 4, 5, 5, 7, 9], 2], [[1, 3, 5, 7, 9, 5], Math.sqrt(40 / 6)], [[6, 10], 2], [[3, 3, 9, 9], 3], [[10, 20, 30, 20], Math.sqrt(50)], [[1, 1, 7, 7], 3], [[4, 8, 4, 8], 2]] as [number[], number][]);
  const m = list.reduce((a, b) => a + b) / list.length;
  const v = list.reduce((a, b) => a + (b - m) ** 2, 0) / list.length;
  return value(`The mean of ${list.join(', ')} is ${m}. What is the **variance**? (Mean of the squared distances, 2 places behind the point.)`, round(v), `Distances: ${list.map((x) => x - m).join(', ')}. Squared: ${list.map((x) => (x - m) ** 2).join(', ')}. Their mean is ${round(v)}. The standard deviation is the root of it: ${round(sd)}.`);
};
const zscore: Maker = (r) => {
  const [m, s, z] = [int(r, 12, 18) * 5, one(r, [4, 5, 8, 10]), one(r, [-2, -1.5, -1, 0.5, 1, 1.5, 2])];
  return value(`Mean ${m}, standard deviation ${s}. How many standard deviations is ${m + z * s} away from the mean? (Below it: with a minus.)`, z, `(${m + z * s} − ${m}) / ${s} = ${z}. That is the z-score.`);
};
const bayes: Maker = (r) => {
  const [sick, hit, false_] = one(r, [[10, 90, 50], [10, 100, 90], [20, 90, 98], [10, 80, 99], [50, 90, 95]] as const);
  const tp = (sick * hit) / 100;
  const v = round((tp / (tp + false_)) * 100, 0);
  return value(`Of 1,000 people, ${sick} have an illness. A test finds ${tp} of them. It also reports ${false_} healthy people by mistake. Your test is positive. How many percent is the chance that you are really ill? Round to whole numbers.`, v, `Positive are ${tp} + ${false_} = ${tp + false_} people. Really ill are ${tp} of them: ${tp} / ${tp + false_} = ${v}%.`);
};
const tries: Maker = (r) => {
  const [p, n] = one(r, [[50, 2], [50, 3], [10, 2], [20, 2], [90, 2], [80, 2], [50, 4]] as const);
  const v = round((1 - (1 - p / 100) ** n) * 100, 2);
  return value(`Each try works with ${p}%, independent of the others. How many percent is the chance that **at least one** of ${n} works?`, v, `Take the opposite: none works. ${(100 - p) / 100}${` × ${(100 - p) / 100}`.repeat(n - 1)} = ${round((1 - p / 100) ** n, 4)}. So 100 − ${round((1 - p / 100) ** n * 100, 2)} = ${v}.`);
};
/** The bell curve, with a colored middle. */
function bell(k: number, cap: string) {
  const f = (x: number) => Math.exp((-x * x) / 2);
  return plot([-3.4, 3.4], [0, 1.08], [{ of: f }], {
    h: 96,
    xs: [[-3, '−3'], [-2, '−2'], [-1, '−1'], [0, 'mean'], [1, '1'], [2, '2'], [3, '3']],
    cap,
    extra: (X, Y) => {
      const pts = Array.from({ length: 41 }, (_, i) => -k + (2 * k * i) / 40).map((x) => `${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`);
      return `<path d="M${X(-k).toFixed(1)} ${Y(0).toFixed(1)}L${pts.join('L')}L${X(k).toFixed(1)} ${Y(0).toFixed(1)}Z" class="g" opacity="0.75"/>`;
    },
  });
}
/** Dots on a line, for a list of numbers. */
function dots(rows: [name: string, xs: number[], cls: 'a' | 'r' | 'g'][], from: number, to: number, cap?: string) {
  const X = (n: number) => 52 + ((n - from) / (to - from)) * 212;
  const s = rows.map(([name, xs, cls], i) => {
    const y = i * 40 + 26;
    const m = xs.reduce((a, b) => a + b) / xs.length;
    const seen = new Map<number, number>();
    return txt(0, y + 4, name, 'b', 'start') + line(46, y, 270, y, 'grid') + xs.map((x) => (seen.set(x, (seen.get(x) ?? -1) + 1), dot(X(x), y - seen.get(x)! * 9, 4.4, cls))).join('') + rect(X(m) - 1, y - 14, 2.4, 22, 'k') + txt(X(m), y + 20, `mean ${round(m, 1)}`);
  });
  return draw(276, rows.length * 40 + 12, s.join(''), cap);
}

export default subject(
  'qua',
  {
    look: person('#d59d76', '#1c1720', 'braids', 'dress', '#c98f0c', ['glasses', 'earrings'], 2),
    name: 'Ma’am Probabel Siguro',
    about: 'Answers every question with a percentage. Has been on time 94% of the days, plus or minus three.',
    hello: 'You decide all day long without knowing for sure. That is normal. In here you learn to do it a bit less wrong than others. This is what all of science and half of business lives on.',
  },
  [
    lesson(
      'What is normal?',
      'describe a list of numbers with one number, and choose the right one for it',
      [
        note(
          'The average salary',
          'In a small company, five people earn 20,000 pesos, and the boss 260,000. The advertisement says: “Our average salary is 60,000!” Is that a lie? No. Is it honest? Neither.',
          raw('txt', `20 + 20 + 20 + 20 + 20 + 260 = 360
360 / 6 = 60`),
          'Nobody in this company earns 60,000. One big number has pulled the average up. So there are three ways to say what is “normal”:',
          table(['Name', 'How', 'Here'], ['**Mean**', 'add up, divide by the number', '60,000'], ['**Median**', 'sort, take the one in the middle', '20,000'], ['**Mode**', 'the most frequent one', '20,000']),
        ),
        value('What is the mean of 4, 8, 6, 2?', 5, '20 / 4.'),
        value('What is the median of 7, 1, 100, 3, 5?', 5, 'Sorted: 1, 3, **5**, 7, 100. The 100 does not matter at all.'),
        note(
          'If there are two in the middle',
          'With an even number of values, you take the mean of the two in the middle. 2, 4, 6, 100: (4 + 6) / 2 = 5.',
          key('Outliers pull the mean. The median does not care about them.'),
          'So with salaries, house prices and loading times one takes the median. With grades and temperatures, where nobody is a thousand times bigger than the others, the mean is fine.',
        ),
        sort('Mean or median?', { Median: ['Prices of houses in a city', 'Income in a country', 'Loading time of a web page'], Mean: ['Your grades in a subject', 'Temperature at noon in June'] }, 'Question: could one single value be a hundred times bigger than the rest?'),
        note(
          'Mode',
          'If you cannot calculate with something, only the mode is left. Which shoe size should the shop order the most of? Not the average 39.7, but the most frequent: 40. Favorite color, mobile provider, browser: always the mode.',
          bars([['38', 4], ['39', 9], ['40', 14], ['41', 11], ['42', 6], ['43', 2]], { cap: 'Shoes sold per size. The mode is 40', mark: [2], h: 90 }),
        ),
        match('Which number answers it?', { 'What does a typical employee earn?': 'median', 'Which size do we order most of?': 'mode', 'How much rice per day, for the whole month?': 'mean' }, 'If you want to calculate a total from it, only the mean helps: mean × days = total.'),
        pick('Bill Gates walks into a karinderya with 20 guests. What happens to the wealth of the guests?', ['The mean explodes, the median hardly changes', 'Both explode', 'Both stay', 'Only the mode changes'], 'On average, everybody in there is a billionaire. They still have to pay for the pancit.'),
        note(
          'Percentiles',
          'The median is the value below which **50%** lie. You can ask the same for others. The **95th percentile** of the loading time: 95 out of 100 people wait less, 5 wait longer.',
          'In computer science one always looks at p95 and p99. A mean of 200 ms sounds great. If p99 is 8 seconds, then with a million requests a day, 10,000 are torture.',
          tryit('js', 'Loading times in milliseconds. Add a 9000 at the end. Which number changes, which one does not?', `const times = [120, 140, 135, 150, 160, 145, 130, 155];

const sorted = [...times].sort((a, b) => a - b);
const mean = times.reduce((a, b) => a + b) / times.length;
const at = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
console.log("mean  ", Math.round(mean));
console.log("median", at(0.5));
console.log("p95   ", at(0.95));`),
        ),
        order('Somebody shows you an average. What do you ask?', ['Mean or median?', 'Of how many values?', 'Who is in it, and who is missing?', 'How far do they lie apart?'], 'The last question is the topic of the next class.'),
      ],
      ['Mean: sum divided by number. Median: the middle. Mode: the most frequent.', 'Outliers pull the mean, not the median.', 'An even number of values: mean of the two in the middle.', 'p95: 95 out of 100 are below it.'],
      [mean, mean, median, median, pick('Which number is not disturbed by one huge value?', ['The median', 'The mean', 'The sum', 'The maximum'], 'That is why it is taken for incomes.')],
    ),

    lesson(
      'How far apart?',
      'calculate variance and standard deviation, and say what they mean',
      [
        note(
          'Two buses',
          'Bus A comes on average after 10 minutes. Bus B, too. Which one do you take?',
          dots([['Bus A', [9, 10, 10, 11, 10], 'a'], ['Bus B', [1, 2, 10, 17, 20], 'r']], 0, 21, 'Both have a mean of 10 minutes'),
          'With A you know what to expect. With B you get gray hair. The mean says nothing about that. You need a second number: the **spread**.',
          'The simplest one is the **range**: biggest minus smallest. A: 2, B: 19. But it only looks at two values, and one single outlier ruins it.',
        ),
        note(
          'Standard deviation',
          'Better: how far is each value from the mean, **on average**? Take 2, 4, 6, 8. The mean is 5.',
          steps('Distances from the mean: −3, −1, 1, 3', 'If you add them up, you get 0. Always. So **square** them: 9, 1, 1, 9', 'Mean of it: 20 / 4 = **5**. That is the **variance**', 'Take the root, so that it is minutes again and not square minutes: √5 = **2.24**. That is the **standard deviation**, σ'),
          key('Standard deviation: the typical distance from the mean, in the same unit as the values.'),
        ),
        value('Values 1, 5. Mean 3. What is the variance?', 4, 'Distances −2 and 2, squared 4 and 4, mean 4. Standard deviation 2.'),
        value('All five students have exactly 80 points. What is the standard deviation?', 0, 'Nobody is away from the mean.'),
        note(
          'n or n − 1?',
          'If you have measured **everybody**, you divide by n. If you only have a **sample** and want to conclude from it to all, you divide by **n − 1**. Because the mean of the sample always lies a bit too close to its own values, so the spread would come out too small.',
          'In a spreadsheet there are two functions for it: `STDEV.P` (population, everybody) and `STDEV.S` (sample). With 1,000 values nobody notices the difference, with 5 you do.',
        ),
        pick('You ask 40 of 8,000 students how long they travel, and want to know the spread of **all**. Divide by?', ['39', '40', '8,000', '7,999'], 'A sample, so n − 1.'),
        note(
          'Comparing apples with pears',
          'Ana has 85 points in math, 78 in English. In which one was she better? That depends on the others.',
          table(['', 'Mean', 'σ', 'Ana', 'z'], ['Math', '80', '10', '85', '0.5'], ['English', '70', '4', '78', '**2.0**']),
          'The **z-score** says how many standard deviations somebody is away from the mean: (value − mean) / σ. In English she is far ahead, in math only slightly above the average.',
        ),
        value('Mean 60, standard deviation 8. What z-score does 76 have?', 2, '(76 − 60) / 8.'),
        note(
          'The box with whiskers',
          'If the values are crooked, one takes **quartiles** instead: sort, cut into four equal parts. Q1, median, Q3. The middle half lies between Q1 and Q3. This distance is called **IQR**.',
          draw(276, 70, line(20, 30, 80, 30) + line(170, 30, 250, 30) + line(20, 20, 20, 40) + line(250, 20, 250, 40) + rect(80, 12, 90, 36, 's') + line(115, 12, 115, 48, 'cr') + txt(20, 62, 'min') + txt(80, 62, 'Q1') + txt(115, 62, 'median') + txt(170, 62, 'Q3') + txt(250, 62, 'max'), 'A box plot: half of all values lie in the box'),
          'What lies further away than 1.5 × IQR from the box counts as an outlier. That is no reason to delete it. It is a reason to **look**: typing mistake, or the most interesting value of all?',
        ),
        match('What is it?', { 'Biggest minus smallest': 'range', 'Mean of the squared distances': 'variance', 'Root of the variance': 'standard deviation', 'Q3 minus Q1': 'IQR' }, 'Four ways to say “how far apart”. The third one is the one you will see most often.'),
        sort('Big or small spread, what do you want?', { 'As small as possible': ['Weight of the pills in a package', 'Response time of a server'], 'Big can be good': ['Ideas in a brainstorm', 'Ages in a choir'] }, 'In industry, a small spread is worth more than a good mean. The mean you can adjust with a screw.'),
      ],
      ['The mean alone says nothing about the spread.', 'Variance: mean of the squared distances. Standard deviation: its root.', 'With a sample divide by n − 1.', 'z = (value − mean) / σ.', 'IQR: the width of the middle half.'],
      [deviation, deviation, zscore, zscore, pick('Why do you square the distances?', ['Otherwise plus and minus cancel each other out', 'So that it is bigger', 'Because of the root', 'It is a tradition'], 'The sum of the distances from the mean is always 0.')],
    ),

    lesson(
      'What are the chances?',
      'calculate with probabilities, and not be fooled by a positive test',
      [
        note(
          'Favorable by possible',
          'A die has six sides, one of them is a 5. So the chance is 1/6. As long as all cases are equally likely:',
          raw('txt', 'P = favorable cases / possible cases'),
          'It always lies between 0 (never) and 1 (certain). You know most of it from Discrete Structures. Here are the two rules that you need every day:',
          table(['Rule', 'When', 'Example'], ['**times**', 'this **and** that, independent', 'two sixes: 1/6 × 1/6 = 1/36'], ['**plus**', 'this **or** that, never both', 'a 5 or a 6: 1/6 + 1/6 = 1/3']),
        ),
        value('A server fails on 10% of the days, the other one too, independently. On how many percent of the days do **both** fail?', 1, '0.1 × 0.1 = 0.01. That is why one takes two.'),
        note(
          'At least one: go backward',
          'You send a job application 10 times, each has a chance of 20%. How likely is **at least one** yes? Counting all the cases would be torture. So take the opposite: **no** yes at all.',
          raw('txt', `none:          0.8 ^ 10 = 0.107
at least one:  1 - 0.107 = 0.893`),
          '89%. Single tries are weak, many are strong. That is why one should not give up after three.',
          key('At least one = 1 − none.'),
        ),
        value('A coin is tossed 3 times. How many percent is the chance of at least one head?', 87.5, 'No head: 0.5 × 0.5 × 0.5 = 0.125. So 1 − 0.125.'),
        note(
          'If you already know something',
          'How likely is rain? 30%. How likely is rain **if the sky is black**? 90%. New information changes the chance. One writes P(rain | black), “given that”.',
          'And now attention: **P(A | B) is not P(B | A)**. Nearly all professional basketball players are tall. But hardly any tall person is a professional basketball player.',
        ),
        note(
          'The positive test',
          'An illness has 1 in 100. A test finds 90% of the ill. It also gives a false alarm for 9% of the healthy. Your test is positive. How ill are you? Most people say 90%. Most **doctors** did, too, when they were asked.',
          'Do not calculate with percent, but with **1,000 people**:',
          table(['', 'Ill: 10', 'Healthy: 990'], ['Test positive', '9', '**89**'], ['Test negative', '1', '901']),
          '98 people have a positive test, and only **9** of them are really ill. That is 9%. The false alarms come from a huge group, so there are more of them.',
          'It is called **Bayes’ theorem**, and it decides about medicine, spam filters, and people in court.',
        ),
        value('Out of 1,000 mails, 200 are spam. The filter catches 180 of them. It also catches 20 good ones. A mail lies in the spam folder. How many percent is the chance that it is really spam?', 90, '180 / (180 + 20).'),
        pick('An alarm system for exam cheating is “99% accurate”, and is run on 5,000 honest students and 5 cheaters. It reports Ben. What do you know?', ['It is probably a false alarm: about 50 honest ones are reported, and 5 cheaters', 'He cheated, with 99%', 'He cheated, with 50%', 'Nothing can be said'], 'If something is rare, most alarms are false. Remember this when somebody wants to search for terrorists with cameras.'),
        note(
          'What is it worth?',
          'A lottery ticket costs 20 pesos. With a chance of 1 in 10 million you win 50 million. **Expected value**: what comes out on average, if you did it very often?',
          raw('txt', `50,000,000 / 10,000,000 = 5 pesos
5 - 20 = -15 pesos per ticket`),
          'You pay 15 pesos for a dream. That can be all right. But call it a dream, and not an investment.',
        ),
        value('A game costs 10 pesos. You roll a die, and with a 6 you get 48 pesos. What is your gain or loss per game on average, in pesos?', -2, '48 / 6 = 8, minus 10. The house always wins, otherwise there would be no house.'),
        match('What helps?', { 'Both together': 'multiply', 'At least one': '1 − none', 'Test is positive': 'count with 1,000 people', 'Is the bet worth it?': 'expected value' }, 'Four tools. The third one could one day save you a sleepless week.'),
        sort('Independent, or not?', { Independent: ['Two tosses of a coin', 'Your birthday and that of your seatmate'], 'Not independent': ['Rain in Manila and rain in Pasay', 'Two servers in the same room, during a brownout'] }, 'The last one is why the calculation with 10% × 10% was too good to be true. Put the second server somewhere else.'),
      ],
      ['And: times. Or: plus. If independent, or never both.', 'At least one = 1 − none.', 'P(A | B) is not P(B | A).', 'Rare things: most alarms are false. Count with 1,000 people.', 'Expected value: what comes out on average.'],
      [tries, tries, bayes, bayes, pick('How do you calculate “at least one”?', ['1 minus the chance of none', 'Add all chances', 'Multiply all chances', 'Divide by the number'], 'With 5 tries of 30% each, adding would give 150%. Nonsense.')],
    ),

    lesson(
      'The shape of chance',
      'recognize the normal, binomial and Poisson distribution, and use the 68-95-99.7 rule',
      [
        note(
          'The bell',
          'Measure the height of 1,000 people. Most are in the middle, few very short, few very tall. Draw it, and a **bell** appears. It is called the **normal distribution**, and it comes up whenever **many small things add up**: genes, food, chance.',
          bell(1, '68% lie within one standard deviation'),
          table(['Distance from the mean', 'Share'], ['1 σ', '**68%**'], ['2 σ', '**95%**'], ['3 σ', '**99.7%**']),
          'Three numbers that you have to know by heart. With them you can judge nearly everything in your head.',
        ),
        note(
          'An example',
          'Women in the Philippines are on average 150 cm tall, with a standard deviation of about 6. So:',
          list('68% are between 144 and 156', '95% between 138 and 162', 'taller than 162? 5% are outside, half of them above: **2.5%**'),
          bell(2, '95% lie within two standard deviations'),
        ),
        value('The mean is 100, σ is 15. Between 70 and … lie 95%. What is the upper number?', 130, '100 + 2 × 15. That is how IQ tests are made.'),
        value('A machine fills bags with 1,000 g, σ = 5 g. How many percent of the bags have **more than 1,010 g**?', 2.5, '1,010 is 2σ above. 5% are outside of 2σ, half of them above.'),
        note(
          'Yes or no, several times: binomial',
          'You toss a coin 10 times. How often does head come up? Mostly 5, sometimes 4 or 6, hardly ever 0. n tries, each with the same chance p: that is the **binomial distribution**.',
          bars([['0', 0.1], ['1', 1], ['2', 4.4], ['3', 11.7], ['4', 20.5], ['5', 24.6], ['6', 20.5], ['7', 11.7], ['8', 4.4], ['9', 1], ['10', 0.1]], { cap: 'Heads in ten tosses, in percent', h: 86 }),
          'On average it is **n × p**. 200 visitors, 3% buy: on average 6 sales. And look: it already looks like a bell.',
        ),
        value('A mail goes to 5,000 people, 2% click. How many clicks do you expect?', 100, 'n × p = 5,000 × 0.02.'),
        note(
          'How many per hour: Poisson',
          'Customers per hour, bugs per 1,000 lines, calls per minute: things that happen at **some** time, independent of each other, with a known average. That is the **Poisson distribution**.',
          bars([['0', 5], ['1', 14.9], ['2', 22.4], ['3', 22.4], ['4', 16.8], ['5', 10.1], ['6', 5], ['7', 2.2], ['8', 0.8]], { cap: 'On average 3 calls per hour. Chance for 0 to 8, in percent', h: 86 }),
          'So even with an average of 3 there are hours without a single one, and hours with 7. **Without any reason.** Whoever does not know that searches for the cause of a coincidence.',
        ),
        match('Which distribution?', { 'Height of 500 students': 'normal', 'Correct answers in 20 questions, all guessed': 'binomial', 'Customers between 9 and 10 a.m.': 'Poisson', 'One roll of a die': 'uniform: all equally likely' }, 'Ask: does something add up, is it yes or no several times, or do I count events in a time?'),
        note(
          'Not everything is a bell',
          'Incomes, followers, sizes of cities, bugs per file: a few are gigantic, most are tiny. That is a **long tail**. Mean and standard deviation say nonsense there.',
          'Whoever calculates with a bell there says: “This can only happen once in 10,000 years.” And then it happens next Tuesday. The banks experienced that in 2008.',
        ),
        sort('A bell, or a long tail?', { Bell: ['Blood pressure', 'Weight of eggs', 'Measuring errors'], 'Long tail': ['Views of videos', 'Money on bank accounts', 'Size of files on a disk'] }, 'Nobody is ten times as tall as the average. But some have ten thousand times as many followers.'),
        note(
          'The most beautiful sentence of statistics',
          'Take whatever you like, also something crooked. Draw 30 values, calculate the mean. Do that a thousand times. The **means** form a bell. Always. It is called the **central limit theorem**, and it is the reason why one can calculate with samples at all.',
          tryit('js', 'Dice are not a bell, all six are equally likely. But the mean of many is. Change how many to 1, 2, and 30.', `const howMany = 5;
const count = {};
for (let i = 0; i < 20000; i++) {
  let sum = 0;
  for (let k = 0; k < howMany; k++) sum += 1 + Math.floor(Math.random() * 6);
  const mean = (Math.round((sum / howMany) * 2) / 2).toFixed(1);
  count[mean] = (count[mean] ?? 0) + 1;
}
for (const m of Object.keys(count).sort()) console.log(m, "#".repeat(count[m] / 250));`),
        ),
      ],
      ['Many small things added up: a bell.', '68, 95, 99.7 percent within 1, 2, 3 σ.', 'Binomial: yes or no, n times. On average n × p.', 'Poisson: events per time. Hours with none are normal.', 'Long tails: do not calculate with a bell there.'],
      [
        (r) => {
          const [m, s, k] = [int(r, 5, 20) * 10, int(r, 2, 8), int(r, 1, 3)];
          return value(`Normal distribution, mean ${m}, σ = ${s}. How many percent lie between ${m - k * s} and ${m + k * s}?`, [68, 95, 99.7][k - 1]!, `That is ${k}σ to both sides: ${[68, 95, 99.7][k - 1]}%.`);
        },
        (r) => {
          const [n, p] = [int(r, 2, 20) * 100, one(r, [1, 2, 5, 10, 20])];
          return value(`${n.toLocaleString('en-US')} visitors, each one buys with a chance of ${p}%. How many sales do you expect?`, (n * p) / 100, `n × p = ${n.toLocaleString('en-US')} × ${p / 100} = ${(n * p) / 100}.`);
        },
        pick('How many percent lie within 2σ of a normal distribution?', ['95', '68', '99.7', '50'], '68, 95, 99.7.'),
      ],
    ),

    lesson(
      'Is that a coincidence?',
      'test a claim, and read a p-value without falling for it',
      [
        note(
          'The green button',
          'You change the button from blue to green. Before 100 of 1,000 visitors bought something, now 112 of 1,000. Hooray, 12% more! Really? Or was it chance?',
          'Toss a coin 1,000 times, and again 1,000 times. You will hardly ever get the same. A difference **always** exists. The question is whether it is bigger than chance can make it.',
        ),
        note(
          'Like in court',
          'One assumes that the accused is **innocent**, and looks if the evidence is strong enough to give that up.',
          table(['Court', 'Statistics'], ['innocent', '**null hypothesis** H₀: there is no difference'], ['guilty', 'alternative H₁: there is one'], ['evidence', 'the data'], ['“beyond reasonable doubt”', 'p smaller than 0.05']),
          'The **p-value** answers: “If there were **no** difference, how often would chance alone make one at least this big?” Small p: chance is a bad explanation.',
          key('p < 0.05: significant. Chance alone would do this in less than 1 of 20 cases.'),
        ),
        order('A test, step by step.', ['Set up H₀: there is no difference', 'Decide beforehand: which limit, how many data?', 'Collect data', 'Calculate p', 'p < 0.05? Then give up H₀, otherwise not'], '“Beforehand” is the most important word on this page.'),
        note(
          'Without a formula: shuffle',
          'For the button you do not need any formula. Suppose the color does not matter. Then you may as well distribute the 212 buyers **at random** among both groups. Do that 5,000 times, and look how often a difference of 12 or more comes out:',
          tryit('js', 'Really run it. Then change 112 to 135.', `const a = 100, b = 112, n = 1000;
const all = Array.from({ length: 2 * n }, (_, i) => (i < a + b ? 1 : 0));
let hits = 0;
const rounds = 2000;
for (let r = 0; r < rounds; r++) {
  let left = 0;
  for (let i = 0; i < n; i++) {
    const k = i + Math.floor(Math.random() * (2 * n - i));
    [all[i], all[k]] = [all[k], all[i]];
    left += all[i];
  }
  if (Math.abs(a + b - 2 * left) >= b - a) hits++;
}
console.log("p is about", (hits / rounds).toFixed(3));`),
          'It comes out at about 0.4. So with a button that changes **nothing**, you would see such a difference in 4 of 10 cases. No reason to celebrate yet.',
        ),
        pick('The test says p = 0.42. What do you tell the boss?', ['“We cannot tell yet. The difference can easily be chance”', '“Green is 12% better”', '“Green is worse”', '“It is proven that color does not matter”'], 'The last one is wrong as well. “Not proven” is not “proven that not”. The court says “not guilty”, not “innocent”.'),
        note(
          'Two ways to be wrong',
          table(['', 'In truth no effect', 'In truth an effect'], ['You say “effect!”', '**type I**: false alarm', 'right'], ['You say “nothing”', 'right', '**type II**: overlooked']),
          'With the limit of 0.05 you accept a false alarm in 1 of 20 cases. If you want less, you overlook more. There is no free lunch here either. What is worse depends on the thing: sending an innocent person to prison, or letting a guilty one go?',
        ),
        sort('Which error is it?', { 'Type I, false alarm': ['The fire alarm goes off because of toast', 'A useless medicine is approved'], 'Type II, overlooked': ['The test says healthy, the patient is ill', 'A good idea is dropped, because only 30 people tried it'] }, 'I: you see something that is not there. II: you do not see something that is there.'),
        note(
          'How to lie with p',
          list('**Test 20 things**, and only report the one that “works”. By chance alone, one of 20 has p < 0.05', '**Peek** every day, and stop as soon as it is significant', 'Say “significant” and leave out **how big**. With a million visitors, a difference of 0.01% is significant, too. And does not matter', 'Test with 14 friends'),
          'In a famous comic, somebody tests jelly beans of 20 colors against acne. Green ones: p < 0.05! The next day it is in the newspaper.',
          careful('Significant means: probably no chance. It does **not** mean: important.'),
        ),
        pick('Somebody has tested 40 ideas, and two of them are significant with p < 0.05. What do you think?', ['Two is exactly what chance alone would give', 'Two great ideas', 'All 40 are good', 'The test was broken'], '40 × 0.05 = 2. Test the two again, with new data. If it was chance, it disappears.'),
        note(
          'Better: an interval',
          'Instead of only yes or no, say a **range**: “Green brings between −1.5 and +3.9 more sales per 100, with 95% certainty.” It is called a **confidence interval**. You see at once: 0 is in it, so it could also be nothing. And you see how much it could be at best.',
          'In polls that is the small “±3 points”. If candidate A has 48% and B 46%, nobody knows who is in front.',
        ),
        value('A rule of thumb for polls: the error is about 1 / √n. How many percent is that with 1,600 people?', 2.5, '√1,600 = 40. 1 / 40 = 0.025. For half of the error you need four times as many people.'),
      ],
      ['A difference always exists. Is it bigger than chance?', 'H₀: no difference. p: how often would chance alone do this?', 'p < 0.05: significant. That does not mean important.', 'Type I: false alarm. Type II: overlooked.', 'Decide beforehand, do not peek, and say how big.'],
      [
        pick('What does p = 0.03 mean?', ['If there were no effect, chance would give such a result in 3 of 100 cases', 'The effect is 3%', 'With 97% it is true', 'The test was 3% wrong'], 'The most frequent misunderstanding is the third one.'),
        pick('What is the null hypothesis?', ['There is no difference', 'There is a big difference', 'The test is broken', 'The number is zero'], 'Innocent until proven guilty.'),
        (r) => {
          const n = one(r, [100, 400, 625, 1600, 2500, 10000]);
          return value(`Rule of thumb for polls: error = 1 / √n. How many percent is it with ${n.toLocaleString('en-US')} people?`, 100 / Math.sqrt(n), `√${n.toLocaleString('en-US')} = ${Math.sqrt(n)}, and 1 / ${Math.sqrt(n)} = ${100 / Math.sqrt(n)}%.`);
        },
      ],
    ),

    ...QUA2,
  ], { more },
);
