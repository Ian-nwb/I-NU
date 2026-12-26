/** Quantitative Methods, second half: models. What belongs together, what is best, what comes next, and how long one has to wait. */
import { dot, draw, plot, rect, timeline, txt } from './draw.ts';
import { careful, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, sort, steps, table, tryit, value, type Maker } from './types.ts';

const round = (n: number, d = 2) => Math.round(n * 10 ** d + 1e-9) / 10 ** d;
const queue: Maker = (r) => {
  const [l, m] = one(r, [[6, 10], [8, 10], [9, 10], [15, 20], [18, 20], [10, 20], [20, 30], [24, 30], [4, 6], [5, 6]] as const);
  const kind = int(r, 0, 2);
  if (kind === 0) return value(`${l} people an hour arrive, one counter manages ${m} an hour. How busy is it, in percent? Round to whole numbers.`, round((l / m) * 100, 0), `ρ = λ / μ = ${l} / ${m} = ${round((l / m) * 100, 0)}%.`);
  if (kind === 1) return value(`${l} people an hour arrive, one counter manages ${m} an hour. How many people are in the system on average (waiting and being served)? Two places behind the point.`, round(l / (m - l)), `λ / (μ − λ) = ${l} / ${m - l} = ${round(l / (m - l))}.`);
  return value(`${l} people an hour arrive, one counter manages ${m} an hour. How many **minutes** is one in the system on average, from arriving to leaving?`, round(60 / (m - l)), `1 / (μ − λ) = 1 / ${m - l} hour = ${round(60 / (m - l))} minutes.`);
};
const little: Maker = (r) => {
  const [l, w] = [int(r, 2, 12) * 10, one(r, [3, 6, 12, 15, 30])];
  return value(`${l} people an hour come into a store, and each one stays for ${w} minutes on average. How many are in there at the same time, on average?`, (l * w) / 60, `Little’s law: L = λ × W = ${l} × ${w}/60 = ${(l * w) / 60}.`);
};
const moving: Maker = (r) => {
  const d = Array.from({ length: 5 }, () => int(r, 4, 20) * 3);
  const last = d.slice(-3);
  return value(`Sales of the last days: ${d.join(', ')}. What does the moving average over **3** days say for tomorrow?`, last.reduce((a, b) => a + b) / 3, `(${last.join(' + ')}) / 3 = ${last.reduce((a, b) => a + b) / 3}.`);
};
const smooth: Maker = (r) => {
  const [f, x, a] = [int(r, 4, 16) * 10, int(r, 4, 16) * 10, one(r, [0.1, 0.2, 0.5])];
  return value(`Exponential smoothing with α = ${a}. Forecast for today was ${f}, in truth it was ${x}. What is the forecast for tomorrow?`, round(f + a * (x - f), 1), `New = old + α × error = ${f} + ${a} × (${x} − ${f}) = ${round(f + a * (x - f), 1)}.`);
};
const expected: Maker = (r) => {
  const [p, win, lose] = [one(r, [20, 25, 40, 50, 60, 75, 80]), int(r, 2, 10) * 100, int(r, 1, 8) * 50];
  const v = (p * win - (100 - p) * lose) / 100;
  return value(`With ${p}% you win ${win} pesos, otherwise you lose ${lose}. What is the expected value?`, v, `${p / 100} × ${win} − ${(100 - p) / 100} × ${lose} = ${v}.`);
};

/** The kitchen of the canteen: lugaw and pancit, two limits, and the area that is left. */
const kitchen = (point?: [number, number], cap?: string) =>
  plot([0, 100], [0, 72], [{ of: [[0, 60], [40, 40], [60, 20], [60, 0]], as: 'a' }], {
    h: 140,
    xName: 'lugaw',
    yName: 'pancit',
    xs: [[20, '20'], [40, '40'], [60, '60'], [80, '80']],
    ys: [[20, '20'], [40, '40'], [60, '60']],
    cap,
    extra: (X, Y) => `<path d="M${X(0)} ${Y(0)}L${X(0)} ${Y(60)}L${X(40)} ${Y(40)}L${X(60)} ${Y(20)}L${X(60)} ${Y(0)}Z" class="g" opacity="0.6"/>${[[0, 0], [0, 60], [40, 40], [60, 20], [60, 0]].map(([a, b]) => dot(X(a!), Y(b!), point && point[0] === a && point[1] === b ? 6.5 : 3.6, point && point[0] === a && point[1] === b ? 'r' : 'k')).join('')}`,
  });

export const QUA2 = [
  lesson(
    'Ice cream and drowning',
    'measure how two things are related, and not confuse that with a cause',
    [
      note(
        'They go up together',
        'On days when a lot of ice cream is sold, more people drown. That is true, and measured. So does ice cream make people drown? Of course not. **Heat** makes both: people buy ice cream, and people go swimming.',
        graph([['h', 'Heat', 0.5, 0, 'red'], ['i', 'Ice cream', 0, 1, 'blue'], ['d', 'Drowning', 1, 1, 'blue']], [['h', 'i', ''], ['h', 'd', ''], ['i', 'd', '', 'dash']], 'The dashed line is only a correlation'),
        'With ice cream everybody notices it. With “people who eat breakfast have better grades”, hardly anybody does.',
        key('Correlation: they move together. Causation: one makes the other. The first does not prove the second.'),
      ),
      note(
        'One number for it',
        'The **correlation coefficient** r lies between −1 and 1:',
        draw(276, 104, [[0, 0.95, 'r = 0.95'], [1, 0, 'r = 0'], [2, -0.8, 'r = −0.8']].map(([i, k, t]) => {
          const x0 = Number(i) * 94;
          const pts = [[0.08, 0.1], [0.17, -0.35], [0.26, 0.3], [0.35, -0.12], [0.44, 0.38], [0.53, -0.3], [0.62, 0.05], [0.71, 0.33], [0.8, -0.28], [0.9, 0.12]];
          const c = Number(k);
          return rect(x0, 2, 86, 78, 's') + pts.map(([x, e]) => dot(x0 + 8 + x! * 72, 41 - (c * (x! - 0.5) * 62 + e! * 62 * (1 - Math.abs(c)) * 1.5), 3, 'a')).join('') + txt(x0 + 43, 97, String(t), 'b');
        }).join('')),
        table(['r', 'Means'], ['near 1', 'when one goes up, the other one does, too'], ['near 0', 'no **straight** relation'], ['near −1', 'when one goes up, the other one goes down']),
        'It only sees straight lines. A perfect U has r = 0. So: **always draw it first.** There are four famous data sets with exactly the same r, that look completely different.',
      ),
      match('Which r fits best?', { 'Height in cm and height in inches': '1', 'Shoe size and grade in math, among adults': '0', 'Hours of practice and mistakes while typing': '−0.8', 'Height and weight': '0.6' }, 'Height and weight belong together, but there are thin tall people as well.'),
      note(
        'Where does it come from?',
        'If A and B move together, there are five possibilities:',
        steps('A makes B', 'B makes A: the more firefighters, the bigger the damage? No, big fires need more firefighters', 'A third thing makes both: heat', 'Pure chance: with thousands of data series you always find some that fit', 'You have only looked at a part: only successful founders were asked'),
      ),
      sort('What is behind it?', { 'A third thing': ['Children with bigger feet read better (age!)', 'Ice cream and drowning'], 'The other way round': ['More police stand where more crimes happen', 'People in hospitals are ill more often'], 'Only the survivors asked': ['All successful founders dropped out of college'] }, 'With the last one, ask those who dropped out and were **not** successful. There are a few more of them.'),
      note(
        'How do you find out what is a cause?',
        'By **chance**. You take 1,000 people, and toss a coin for each one: group A gets the new version, group B the old one. Because the coin decided, both groups are equal in everything else: age, phone, mood. If there is a difference now, it can only come from the version.',
        'In medicine this is called a randomized trial, on the web an **A/B test**. It is the best tool that mankind has invented against its own imagination.',
      ),
      pick('“Students who use our app have better grades!” What do you ask first?', ['Were they better before, because the diligent ones download it?', 'How much does it cost?', 'How many stars does it have?', 'Does it also exist for iPhone?'], 'They have chosen themselves. Only a coin could show whether it is the app.'),
      note(
        'The line through the cloud',
        '**Linear regression** puts the line through the dots that lies closest to all of them. Then you can predict: y = a + b × x.',
        plot([0, 10], [0, 100], [{ of: [[1, 42], [2, 50], [3, 48], [4, 61], [5, 60], [6, 72], [7, 70], [8, 83], [9, 85]], dots: true }, { of: (x) => 37 + 5.4 * x, as: 'r' }], { h: 110, xName: 'hours of studying', yName: 'points', xs: [[2, '2'], [5, '5'], [8, '8']], ys: [[50, '50'], [100, '100']], cap: 'points = 37 + 5.4 × hours' }),
        'So each hour goes with 5.4 more points. **R²** says how much of the differences the line explains: 0.9 is great, 0.1 is nearly nothing.',
        careful('Do not go further than your data. With 20 hours, the line says 145 of 100 points.'),
      ),
      value('The line says: points = 37 + 5.4 × hours. How many points does the line predict for 5 hours?', 64, '37 + 27.'),
      order('You see two curves that run beautifully in parallel. What do you do?', ['Draw the dots, not only calculate r', 'Look for a third thing', 'Turn it around: could B make A?', 'If it is important: an experiment with chance'], 'And only then write a headline.'),
    ],
    ['Correlation is not causation.', 'r between −1 and 1, and only for straight lines.', 'Third thing, turned around, chance, only survivors.', 'Only an experiment with chance shows a cause.', 'Do not use the line beyond your data.'],
    [
      (r) => {
        const [a, b, x] = [int(r, 2, 40), int(r, 2, 9), int(r, 2, 10)];
        return value(`The line is y = ${a} + ${b} × x. What does it predict for x = ${x}?`, a + b * x, `${a} + ${b * x} = ${a + b * x}.`);
      },
      pick('r = 0. What do you know for sure?', ['There is no straight-line relation', 'The two have nothing to do with each other', 'One is the cause of the other', 'The data is wrong'], 'A circle or a U also has r = 0.'),
      pick('What makes an A/B test so strong?', ['Chance decides who gets what', 'It is fast', 'It needs no data', 'It has two letters'], 'So the groups are equal in everything else.'),
    ],
  ),

  lesson(
    'The best plan',
    'write a problem with limits as formulas, and find the best solution',
    [
      note(
        'What do we cook?',
        'The canteen makes two dishes. Lugaw brings 20 pesos of profit, pancit 30. If there were no limits, one would cook endless pancit. But:',
        table(['', 'Lugaw', 'Pancit', 'There is'], ['Rice cooker, minutes', '1', '1', '80'], ['Stove, minutes', '1', '2', '120'], ['Bowls', '1', '0', '60']),
        'How much of what brings the most? You could try. There are a few thousand possibilities. Or you do it like thousands of companies every night: **linear programming**.',
      ),
      note(
        'In three steps',
        steps('**What can I choose?** x = number of lugaw, y = number of pancit', '**What do I want?** The biggest profit: 20x + 30y', '**What holds me back?** The limits'),
        raw('txt', `maximize   20x + 30y
under      x +  y <= 80     (cooker)
           x + 2y <= 120    (stove)
           x      <= 60     (bowls)
           x, y   >= 0`),
        'Linear means: only times a number, and added up. No x², no x × y. Surprisingly much of the world can be written like that: routes, timetables, mixtures, shifts.',
      ),
      match('Which part is it?', { 'Number of trucks to Cebu': 'decision variable', 'Lowest cost': 'objective', 'At most 8 hours per driver': 'constraint', 'No negative trucks': 'constraint that everybody forgets' }, 'If you forget the last one, the computer suggests sending −4 trucks, because that saves fuel.'),
      note(
        'Draw it',
        'Each limit is a line, and cuts something off. What remains is the area of **possible** plans. Each point in it is a plan.',
        kitchen(undefined, 'Yellow: everything that is possible'),
        'And now the magic: the best plan always lies in a **corner**. Why? Imagine the profit as a ruler that you push outward. The last thing it touches is a corner.',
        key('The best solution lies in a corner. So instead of thousands of plans you only check five.'),
      ),
      note(
        'Check the corners',
        table(['Lugaw', 'Pancit', 'Profit'], ['0', '0', '0'], ['0', '60', '1,800'], ['**40**', '**40**', '**2,000**'], ['60', '20', '1,800'], ['60', '0', '1,200']),
        kitchen([40, 40], 'The best corner: 40 lugaw and 40 pancit'),
        'The corner (40, 40) is where cooker and stove are both at their limit: x + y = 80 and x + 2y = 120. Subtract: y = 40, so x = 40.',
      ),
      value('A corner lies where x + y = 50 and x + 3y = 90. What is y?', 20, 'Subtract: 2y = 40. So y = 20, and x = 30.'),
      value('Profit 5x + 4y. Corners: (0, 10), (6, 6), (9, 0). What is the best profit?', 54, '40, 54, 45. So (6, 6).'),
      note(
        'What is one more minute worth?',
        'In the best plan, 20 bowls are left over. A 61st bowl brings nothing. But cooker and stove are full. If the stove had 122 minutes, the best plan would be 38 lugaw and 42 pancit: 2,020 pesos. Two more minutes bring 20 pesos, so **one** is worth 10. This is called the **shadow price**.',
        'With it you can answer: is a second stove for 400 pesos a day worth it? That is the kind of question for which one gets a raise.',
      ),
      pick('A limit is not reached in the best plan, 20 bowls are left. What is another bowl worth?', ['Nothing', '20 pesos', 'As much as a pancit', 'It makes it worse'], 'Only what is scarce has a price. Such limits are called slack.'),
      note(
        'With 40,000 variables',
        'Nobody can draw that. The **simplex** method, from 1947, walks from corner to corner, always uphill, until it does not get any better. Every spreadsheet has it built in: **Solver**.',
        'If only whole numbers make sense, half a bus for example, it becomes harder: **integer programming**. Simply rounding is sometimes wrong, and sometimes not even allowed.',
        tryit('js', 'The canteen, simply by trying everything. Change the profit of lugaw to 28, and see which corner wins now.', `const lugaw = 20, pancit = 30;
let best = { profit: -1 };
for (let x = 0; x <= 60; x++)
  for (let y = 0; y <= 80; y++) {
    if (x + y > 80 || x + 2 * y > 120) continue;
    const profit = lugaw * x + pancit * y;
    if (profit > best.profit) best = { x, y, profit };
  }
console.log(best);`),
      ),
      sort('Can it be done with linear programming?', { Yes: ['Cheapest mixture of feed with enough protein', 'Which truck drives where?', 'Shifts, so that everybody has two days off'], No: ['Which song will be a hit?', 'Is this picture beautiful?'] }, 'It needs clear quantities, a clear goal and clear limits.'),
    ],
    ['Variables, objective, constraints.', 'The best solution lies in a corner of the possible area.', 'Find corners: set two limits equal.', 'What is left over has no price. What is scarce has one.', 'Simplex walks from corner to corner.'],
    [
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 2, 9)];
        const pts = [[0, int(r, 6, 10)], [int(r, 4, 6), int(r, 4, 6)], [int(r, 7, 10), 0]] as [number, number][];
        const v = pts.map(([x, y]) => a * x + b * y);
        return value(`Maximize ${a}x + ${b}y. The corners are ${pts.map(([x, y]) => `(${x}, ${y})`).join(', ')}. What is the biggest value?`, Math.max(...v), `The corners give ${v.join(', ')}. The best is ${Math.max(...v)}.`);
      },
      pick('Where does the best solution of a linear program lie?', ['In a corner of the possible area', 'In the middle', 'At zero', 'Outside of it'], 'That is why one only has to check the corners.'),
      pick('What is a constraint?', ['A limit that has to be kept', 'The goal', 'The result', 'A mistake'], 'Minutes, money, bowls.'),
    ],
  ),

  lab(
    'What do we cook on Friday?',
    'The canteen again, with a real order. You set it up, you find the corner',
    note('The order', 'For the school festival, the canteen makes **adobo rice** (profit 40) and **vegetable rice** (profit 30). There are 100 portions of rice; each dish needs one. The cook has 160 minutes: adobo needs 2, vegetables 1. And the student council wants **at least 20** vegetable dishes.'),
    match('What is what?', { 'Number of adobo': 'x', 'Number of vegetable dishes': 'y', '40x + 30y': 'objective', 'y ≥ 20': 'constraint with “at least”' }, 'Always write down first what x and y are. Half of all mistakes come from forgetting it.'),
    pick('Which limit describes the time of the cook?', ['2x + y ≤ 160', 'x + 2y ≤ 160', '2x + y ≥ 160', '160x ≤ y'], 'Adobo x needs 2 minutes, vegetables y one.'),
    value('If he cooked as much adobo as possible with y = 20: how large may x be? (Look at both limits.)', 70, 'Rice: x ≤ 80. Time: 2x ≤ 140, so x ≤ 70. The stricter one counts.'),
    value('Now the corner where rice and time are both at their limit: x + y = 100, 2x + y = 160. What is x?', 60, 'Subtract the first from the second: x = 60. So y = 40.'),
    value('What profit does (60, 40) bring?', 3600, '40 × 60 + 30 × 40 = 2,400 + 1,200.'),
    value('And (70, 20)?', 3400, '2,800 + 600.'),
    value('And (0, 100)?', 3000, 'Only vegetables: 30 × 100.'),
    pick('So what do you recommend?', ['60 adobo and 40 vegetables', '70 adobo and 20 vegetables', 'Only vegetables', '50 of each, that is fair'], '3,600 is the most. And the wish of the student council is even more than fulfilled, so it costs nothing.'),
    pick('A helper offers 20 more minutes for 150 pesos. Worth it?', ['Yes: x + y = 100, 2x + y = 180 gives (80, 20), 3,800 pesos. 200 more for 150', 'No, never', 'Yes, always', 'One cannot calculate that'], '50 pesos of gain. Small, but positive. With 40 more minutes it would already be over: then the 20 vegetable dishes hold you back.'),
    order('Friday morning, the cook says: “Beautiful. But the pot only holds 50 adobo.” What do you do?', ['Add a new limit: x ≤ 50', 'Look for the new corners', 'Calculate the profit: (50, 50) brings 3,500', 'Tell him the new plan'], 'A model is only as good as the limits that you know. That is why one shows it to those who do the work.'),
  ),

  lesson(
    'What comes tomorrow?',
    'predict the next value, and measure how wrong you are',
    [
      note(
        'Tomorrow is mostly like today',
        'How many pan de sal should the bakery bake tomorrow? The simplest forecast: as many as were sold today. It sounds stupid, and is hard to beat. Every cleverer method has to be better than this one, otherwise you do not need it.',
        'A series of numbers over time has up to four parts:',
        table(['Part', 'For example'], ['**Trend**', 'slowly more every year'], ['**Season**', 'more every weekend, every December'], ['**Special things**', 'typhoon, holiday, viral video'], ['**Noise**', 'chance. Nobody can predict that']),
      ),
      match('Which part is it?', { 'Umbrellas sell better from June to October': 'season', 'More people have a phone every year': 'trend', 'Sold out, because of a video': 'special thing', 'Yesterday 41, today 43, without a reason': 'noise' }, 'First take out trend and season. What is left tells you if there is anything else.'),
      note(
        'The moving average',
        'Take the mean of the last few days. It smooths the noise.',
        plot([1, 14], [20, 70], [{ of: [[1, 40], [2, 46], [3, 37], [4, 50], [5, 42], [6, 55], [7, 44], [8, 52], [9, 48], [10, 60], [11, 49], [12, 58], [13, 53], [14, 63]], as: 'k' }, { of: [[4, 43.25], [5, 43.75], [6, 46], [7, 47.75], [8, 48.25], [9, 49.75], [10, 51], [11, 52.25], [12, 53.75], [13, 55], [14, 55.75]], as: 'r', name: 'average of 4 days' }], { h: 110, xs: [[2, 'day 2'], [8, '8'], [13, '13']], cap: 'Gray jumps, red shows where it is going' }),
        'Many days: smooth, but slow to notice a change. Few days: nervous. There is no perfect number, only one that fits your data.',
      ),
      value('Sales: 30, 36, 42. What does the moving average over 3 days say?', 36, '108 / 3.'),
      note(
        'Exponential smoothing',
        'Should the day before yesterday count as much as yesterday? Better: the newer, the more. With one number α between 0 and 1:',
        raw('txt', `new = old + α × (truth - old)

forecast 50, truth 60, α = 0.3:
new = 50 + 0.3 × 10 = 53`),
        'So you correct yourself by a part of your **error**. Small α: calm. Large α: excited. You only have to remember one number, no list. That is why it is in every small device, from the battery display to the estimate “12 minutes left”.',
      ),
      value('Forecast 100, truth 80, α = 0.5. New forecast?', 90, '100 + 0.5 × (−20).'),
      note(
        'How wrong am I?',
        'Every forecast is wrong. The question is by how much.',
        table(['Name', 'How'], ['**MAE**', 'mean of the distances, without the sign'], ['**MAPE**', 'the same in percent'], ['**RMSE**', 'root of the mean of the squares: punishes big mistakes']),
        raw('txt', `truth      50  60  40
forecast   45  62  46
distance    5   2   6     MAE = 13/3 = 4.3`),
        key('Test a forecast only with data that it has never seen.'),
        'So keep the last month back, pretend that you do not know it, predict it, and compare. Whoever tests with the data that he has learned from has only shown that he can learn by heart.',
      ),
      value('Truth: 10, 20, 30. Forecast: 12, 20, 26. What is the MAE?', 2, '(2 + 0 + 4) / 3.'),
      pick('A colleague has a model that hits **every** old value exactly. For new ones it is terrible. What is that called?', ['Overfitting: it has learned the noise by heart', 'Genius', 'Bad data', 'Underfitting'], 'Like somebody who learns the old exams by heart, and then sits in front of the new one.'),
      note(
        'What does a mistake cost?',
        'The bakery expects 400 rolls. If it bakes one too many, it loses 2 pesos. If one is missing, it loses 5 pesos of profit, and possibly a customer. So it should bake **more** than the forecast says. How many? In such a way that they are enough in 5 / (5 + 2) = 71% of the days.',
        'So a good forecast is never only a number, but “400, plus or minus 40”. Without the second part, nobody can decide anything.',
      ),
      sort('Too much, or too little: what is worse?', { 'Too little is worse': ['Oxygen in the hospital', 'Rice for the evacuation center'], 'Too much is worse': ['Fresh flowers on February 15', 'Christmas lanterns in January'] }, 'So in one case you round up generously, in the other one you do not.'),
      order('A forecast for the next month.', ['Draw the data', 'Take out trend and season', 'Try the simplest method as a benchmark', 'Try something better, and test it with the last month', 'Give a number **and** a range'], 'If the clever method does not beat the simple one, take the simple one. Nobody will be ashamed.'),
    ],
    ['Trend, season, special things, noise.', 'Moving average: many days calm, few days nervous.', 'Exponential smoothing: new = old + α × error.', 'MAE, MAPE, RMSE. Test only with new data.', 'A forecast without a range is only half of one.'],
    [moving, moving, smooth, smooth, pick('What is overfitting?', ['The model has learned the noise as well', 'The model is too small', 'Too much data', 'A forecast that is too high'], 'Great on old data, bad on new data.')],
  ),

  lesson(
    'The line at the registrar',
    'calculate how long one waits, and see why 95% busy is a catastrophe',
    [
      note(
        'Everybody knows this',
        'One counter. On average 9 students come per hour, and the lady at the counter manages 10. So she is fast enough! Why does everybody still wait for an hour?',
        'Because they do not come every 6.7 minutes. They come **when they come**: nobody for 20 minutes, then five at once. And lost time, in which the counter was empty, never comes back.',
        table(['Sign', 'Name', 'Here'], ['**λ** (lambda)', 'arrivals per hour', '9'], ['**μ** (mu)', 'how many the counter manages per hour', '10'], ['**ρ** (rho)', 'how busy: λ / μ', '90%']),
      ),
      note(
        'The formulas',
        'For one counter with random arrivals, there are three simple ones (M/M/1 is what this model is called):',
        raw('txt', `people in the system:  λ / (μ - λ)
time in the system:    1 / (μ - λ)
time only waiting:     ρ / (μ - λ)`),
        'With 9 and 10: 9 / 1 = **9 people**, and 1 / 1 = **one hour**, although the actual talk only takes 6 minutes.',
      ),
      value('With λ = 8 and μ = 10: how many people are in the system on average?', 4, '8 / (10 − 8).'),
      value('And how many minutes does one of them stay?', 30, '1 / 2 hour. At 9 it was 60. One person less per hour, and the time is cut in half.'),
      note(
        'The cliff',
        plot([0, 1], [0, 20], [{ of: (x) => (x < 0.955 ? x / (1 - x) : 999), as: 'r' }], { h: 130, xs: [[0.2, '20%'], [0.5, '50%'], [0.8, '80%'], [0.95, '95%']], ys: [[5, '5'], [10, '10'], [15, '15'], [20, '20']], yName: 'people', cap: 'How busy the counter is, and how many people are standing there' }),
        table(['Busy', 'People'], ['50%', '1'], ['80%', '4'], ['90%', '9'], ['95%', '19'], ['99%', '99']),
        key('The closer to 100%, the longer the line, and it does not grow slowly, it explodes.'),
        'Managers love “100% busy”. It is the worst state for everybody who waits. For servers, for emergency rooms, for EDSA.',
      ),
      pick('A server is 50% busy, and answers in 20 ms. You make it 95% busy, because that saves money. What happens to the answers?', ['About ten times slower', 'About twice as slow', 'The same', 'Faster'], '1 / (1 − 0.5) = 2, 1 / (1 − 0.95) = 20. That is why one switches on a second server at 70%.'),
      note(
        'Little’s law',
        'There is one formula that is **always** right, no matter how people come or who serves them:',
        raw('txt', 'L = λ × W\npeople inside = arrivals × time inside'),
        'A café has 30 guests per hour, each one stays for half an hour. So 15 are sitting there on average. Do you need 20 chairs? 15 would be too few, because half of the time there are more.',
        'You can use it for everything: requests in a server, tickets in a project, unread mails.',
      ),
      value('A server gets 200 requests per second, each takes 0.05 seconds. How many are in there at the same time, on average?', 10, '200 × 0.05. So it needs at least ten workers, and better twenty.'),
      note(
        'One line or three?',
        'Three counters. Either each one has its **own** line, or there is **one** for all, like in the bank.',
        timeline([['1', [[0, 6, 'long case', 'r']]], ['2', [[0, 2, '', 'a'], [2, 4, '', 'g'], [4, 5, '', 'a']]], ['3', [[0, 3, '', 'g'], [3, 4, '', 'a'], [4, 6, '', 'g']]]], 6, { step: 6, left: 20, cap: 'With one common line, the long case holds up nobody except for himself' }),
        'One line is better: nobody stands behind the man with 14 documents while the next counter is empty. The mean gets better, the spread gets **much** better, and it feels fair.',
        'In the computer it is the same: one queue, several workers.',
      ),
      sort('What makes the line shorter?', { Helps: ['A second counter at noon', 'Appointments: they come evenly', 'Everything ready beforehand: each one takes shorter'], 'Does not help': ['Nicer chairs', 'A sign “Please be patient”'] }, 'The chairs do help, but in another way: the time **feels** shorter. Mirrors next to elevators are there for this reason.'),
      match('Which formula?', { 'How busy is the counter?': 'λ / μ', 'How many are there? (one counter)': 'λ / (μ − λ)', 'How long does one stay? (one counter)': '1 / (μ − λ)', 'How many are inside, always valid': 'λ × W' }, 'And if λ is bigger than μ? Then there is no average. The line grows until the office closes.'),
    ],
    ['λ comes, μ is served, ρ = λ / μ is how busy.', 'In the system: λ / (μ − λ). Time: 1 / (μ − λ).', 'From 80% on it goes up steeply, close to 100% it explodes.', 'Little: L = λ × W, always.', 'One line for several counters.'],
    [queue, queue, queue, little, little, pick('What happens if more people arrive than can be served?', ['The line grows without end', 'It stays the same', 'It gets shorter at some time', 'Everybody waits an hour'], 'ρ greater than 1: there is no balance.')],
  ),

  lab(
    'Enrollment day',
    'Last year people waited for three hours. This year they ask you',
    note('What you have measured', 'You sat there for a morning with a notebook. On average **24 students per hour** come. One counter needs **5 minutes** for each. Last year there were two counters, each with a line of its own, and half of the students in each.'),
    value('How many students does one counter manage per hour? (μ)', 12, '60 / 5.'),
    value('How many come to each of the two counters per hour? (λ)', 12, '24 / 2.'),
    pick('So λ = 12 and μ = 12. What does that mean?', ['100% busy: the line grows and grows', 'Exactly right', 'The counters are bored', 'Everybody waits 5 minutes'], 'That is how the three hours came about. Nobody did anything wrong. It was simply one counter too few.'),
    note('Suggestion A', 'A third counter, again each with a line of its own. So 8 students an hour for each one.'),
    value('With λ = 8 and μ = 12: how many minutes does one stay there on average?', 15, '1 / 4 hour.'),
    value('How busy is each counter, in percent? Whole number.', 67, '8 / 12.'),
    note('Suggestion B', 'Half of the 5 minutes, the students look for documents that they have forgotten. If a helper checks the folders **in the line**, each one needs only **4 minutes** at the counter. Two counters stay.'),
    value('What is μ now?', 15, '60 / 4.'),
    value('With λ = 12 and μ = 15: how many minutes in the system?', 20, '1 / 3 hour.'),
    pick('A: 15 minutes, with one more person at a counter. B: 20 minutes, with a helper from the student council. What do you say?', ['Both work. B costs less, A is safer if more come. Show them both numbers', 'Only A, it is faster', 'Only B, it is cheaper', 'Neither'], 'You calculate, they decide. And maybe both together at 10 a.m., when the most come.'),
    note('Check it with a simulation', 'The formulas assume chance in its purest form. Let 1,000 students come:', tryit('js', 'Change counters and minutes. What happens with 2 counters and 5 minutes?', `const perHour = 24, minutes = 4, counters = 2;
const random = (mean) => -Math.log(1 - Math.random()) * mean;
const free = Array(counters).fill(0);
let now = 0, waited = 0, longest = 0;
const n = 1000;
for (let i = 0; i < n; i++) {
  now += random(60 / perHour);
  const k = free.indexOf(Math.min(...free));
  const start = Math.max(now, free[k]);
  waited += start - now;
  longest = Math.max(longest, start - now);
  free[k] = start + random(minutes);
}
console.log("waiting, on average:", (waited / n).toFixed(1), "min");
console.log("the longest:", longest.toFixed(1), "min");`)),
    pick('In the simulation there is **one** common line, and the waiting time is much shorter than calculated. Why?', ['Nobody stands behind a long case while the other counter is free', 'The computer calculates faster', 'Chance was kind', 'The formula is wrong'], 'So suggestion C costs nothing at all: a rope, and one line for all.'),
    order('What do you suggest to the registrar?', ['One line for all counters, from today', 'A helper who checks the folders', 'Appointments for the next enrollment', 'A third counter only between 10 and 12'], 'Beginning with what costs nothing. After each step: measure again.'),
  ),

  lesson(
    'Playing dice for the truth',
    'solve something with random numbers that you cannot calculate',
    [
      note(
        'Named after a casino',
        'In 1946 a mathematician was lying ill in bed, and playing solitaire. How likely is it that it works out? He tried to calculate it. Too complicated. Then he had the idea: play it 100 times, and **count**. This became the **Monte Carlo method**, and it was first used for something much worse than cards.',
        'Today it is used for weather, stock prices, films, and the question of whether your project will be finished in time.',
        steps('Build a small model of the thing', 'Put in random numbers where nobody knows for sure', 'Let it run 10,000 times', 'Look at what came out: mean, spread, the worst'),
      ),
      note(
        'Finding π with raindrops',
        'Draw a square, and a quarter circle in it. Let it rain on it. The share of drops in the circle is π / 4.',
        draw(276, 150, rect(66, 4, 142, 142, 's', 0) + '<path d="M66 4A142 142 0 0 1 208 146" class="ca n"/>' + Array.from({ length: 90 }, (_, i) => {
          const [x, y] = [(i * 0.754877666) % 1, (i * 0.569840291) % 1];
          return dot(66 + x * 142, 146 - y * 142, 2.4, x * x + y * y < 1 ? 'a' : 'r');
        }).join(''), 'Blue: in the circle. Red: outside'),
        tryit('js', 'Change n to 100, 10,000 and 1,000,000. How much better does it get?', `const n = 10000;
let inside = 0;
for (let i = 0; i < n; i++) {
  const x = Math.random(), y = Math.random();
  if (x * x + y * y < 1) inside++;
}
console.log("pi is about", (4 * inside) / n);`),
        'Nobody calculates π like that, there are better ways. But it shows the idea, and the price: for **one more** digit behind the point you need **100 times** as many drops.',
      ),
      value('With 10,000 rounds, your result is off by about 0.02. How many rounds do you need for 0.01?', 40000, 'Half of the error, four times the work. The error goes with 1 / √n.'),
      note(
        'When will we be finished?',
        'A project has five tasks, one after the other. For each one you ask: best case, normally, worst case?',
        table(['Task', 'Days'], ['Design', '3, 5, 10'], ['Database', '2, 3, 6'], ['Program', '8, 12, 25'], ['Test', '3, 5, 12'], ['Go live', '1, 2, 5']),
        'The boss adds up the middle ones: **27 days**. You let it be played 10,000 times:',
        tryit('js', 'How likely are 27 days? And which number would you promise?', `const tasks = [[3, 5, 10], [2, 3, 6], [8, 12, 25], [3, 5, 12], [1, 2, 5]];
// a random number between low and high, most often near mid
const draw = ([low, mid, high]) => {
  const u = Math.random(), c = (mid - low) / (high - low);
  return u < c ? low + Math.sqrt(u * (high - low) * (mid - low))
               : high - Math.sqrt((1 - u) * (high - low) * (high - mid));
};
const n = 10000;
const days = Array.from({ length: n }, () => tasks.reduce((s, t) => s + draw(t), 0)).sort((a, b) => a - b);
console.log("27 days or less:", Math.round((days.filter((d) => d <= 27).length / n) * 100) + "%");
for (const p of [50, 80, 95]) console.log(p + "% sure:", Math.ceil(days[(n * p) / 100 - 1]), "days");`),
        'About 5%! Half of the time it takes 34 days or more. Because things rarely get **much faster**, but often much slower. The worst cases pull everything to the right.',
        key('Do not promise the sum of the normal cases. Promise what works in 80% of the cases.'),
      ),
      pick('Why is the sum of the “normal” times too small?', ['Delays are bigger than time savings, so the mean lies above the middle', 'Because people are lazy', 'Because of the weekends', 'It is exactly right'], 'With the program, the best case saves four days, the worst one costs thirteen.'),
      note(
        'Random, but repeatable',
        'A computer has no real chance. It calculates numbers that **look** random, out of a starting value, the **seed**. Same seed, same numbers.',
        'That sounds like a defect, and is a blessing: if your simulation shows something strange, you can have exactly the same run again and look for the mistake.',
        careful('For games and simulations that is fine. For passwords, keys and raffles for money it is **not**: whoever knows the seed knows everything. For that there are functions of their own, like `crypto.getRandomValues`.'),
      ),
      sort('Which kind of chance?', { 'Normal random numbers': ['A simulation of a queue', 'Which tree stands where in a game'], 'Cryptographic ones': ['A code for signing in', 'Drawing a winner of a car'] }, 'The quizzes in this app use the first kind, by the way. With a seed, so that you can look at your exam again.'),
      match('What do you simulate?', { 'Will the food be enough for the party?': 'number and hunger of the guests', 'When is the project finished?': 'duration of each task', 'How much rice do we store?': 'demand, and delays of the delivery', 'Is the dam high enough?': 'rain over 10,000 invented years' }, 'With the last one, nobody can try it out in reality. That is what simulations are for.'),
      order('A simulation that one can believe.', ['Build the model, as simple as possible', 'Test it with a case whose result you know', 'Let it run often enough', 'Report a range, not only the mean', 'Say what you have left out'], 'Garbage in, garbage out. 10,000 rounds with a wrong model are 10,000 times wrong.'),
    ],
    ['Build a model, play it often, count.', 'Half of the error costs four times the rounds.', 'Promise what works in 80%, not the sum of the normal cases.', 'Same seed, same numbers. Not for secrets.', 'Test the model with a known case first.'],
    [
      (r) => {
        const [n, k] = [one(r, [100, 1000, 10000]), one(r, [2, 3, 5, 10])];
        return value(`With ${n.toLocaleString('en-US')} rounds you have a certain error. How many rounds do you need, so that it becomes ${k} times smaller?`, n * k * k, `The error goes with 1 / √n. So ${k}² = ${k * k} times as many: ${(n * k * k).toLocaleString('en-US')}.`);
      },
      pick('What is a seed?', ['The starting value of a random number generator', 'The first result', 'A kind of simulation', 'The number of rounds'], 'Same seed, same sequence.'),
      pick('When do you take a simulation instead of a formula?', ['If it is too complicated or too dangerous to calculate or to try', 'Always', 'If there is no computer', 'If the result should be exact'], 'It is never exact, but often good enough.'),
    ],
  ),

  lesson(
    'Deciding with a tree',
    'draw a decision with uncertain outcomes, and calculate which way is worth it',
    [
      note(
        'Umbrella?',
        'It rains with 30%. Carrying an umbrella is annoying: costs 10 points of mood. Getting wet costs 80. What do you do?',
        graph(
          [['d', 'Umbrella?', 0, 1, 'gold'], ['y', 'With: −10', 1, 0], ['n', 'Without', 1, 2, 'round'], ['r', 'Rain 30%: −80', 2, 1.4, 'red'], ['s', 'Dry 70%: 0', 2, 2.6, 'blue']],
          [['d', 'y'], ['d', 'n'], ['n', 'r'], ['n', 's']],
        ),
        'A **box** is a decision: you choose. A **circle** is chance: nobody asks you. At the end of each branch stands a value. You calculate **from right to left**:',
        raw('txt', 'without: 0.3 × (-80) + 0.7 × 0 = -24\nwith:    -10'),
        'So take the umbrella. Although it will not rain in 7 of 10 cases!',
        key('At a circle: mean, weighted by the chances. At a box: take the best branch.'),
      ),
      value('A branch: 40% bring 500, 60% bring −100. What is the expected value?', 140, '200 − 60.'),
      note(
        'A real one',
        'Your org wants to hold an event. **Outside**: with good weather 50,000 of profit, with rain −20,000. **Hall**: 18,000 for sure. Rain: 40%.',
        table(['Way', 'Expected value'], ['outside', '0.6 × 50,000 − 0.4 × 20,000 = **22,000**'], ['hall', '**18,000**']),
        'On average, outside is better. But: can you **afford** −20,000? If your org only has 10,000 in its account, you are bankrupt with a chance of 40%. Then the average helps you nothing.',
        careful('The expected value counts if you play **often**. For a decision that you only make once, and that can ruin you, look at the worst case as well.'),
      ),
      pick('Why do people buy insurance, although on average they lose with it?', ['They swap a rare disaster for a small, certain cost', 'They cannot calculate', 'It is the law', 'They win on average'], 'And the insurance company plays often, so for them the average counts. Both do the right thing.'),
      note(
        'What is information worth?',
        'A weather service could tell you **for sure** if it rains. How much may it cost at most?',
        raw('txt', `with certain knowledge:
 dry  (60%): outside, 50,000
 rain (40%): hall,    18,000
 0.6 × 50,000 + 0.4 × 18,000 = 37,200
without:                       22,000
worth at most:                 15,200`),
        'That is the **value of perfect information**. A survey, a prototype, a test with ten users: before you pay for it, ask what it could change. If you would do the same afterwards in **any** case, it is worth nothing.',
      ),
      value('Without information 100, with perfect information 160. How much may the survey cost at most?', 60, 'And a real survey is never perfect. So clearly less.'),
      sort('Is the information worth something?', { 'It is worth it': ['A test that decides whether you build A or B'], 'It is worth nothing': ['A study after which you do the same anyway', 'A survey after everything has been signed'] }, 'In big companies, a great deal of the second kind is bought. It is called “cover”.'),
      note(
        'Many criteria',
        'Which laptop? Price, weight, battery, speed: not everything is pesos. Then a simple table helps: weights for what is important to **you**, points from 1 to 5, multiply, add up.',
        table(['', 'Weight', 'A', 'B'], ['Price', '5', '4', '2'], ['Battery', '3', '2', '5'], ['Weight', '2', '3', '4'], ['**Sum**', '', '**32**', '**33**']),
        'Nearly the same! Then the table tells you: both are fine, stop thinking about it. And if you are disappointed by the result, you have learned something as well: what you really wanted.',
      ),
      value('Weights: price 4, battery 2. Laptop C gets 3 for the price and 5 for the battery. How many points in total?', 22, '4 × 3 + 2 × 5.'),
      note(
        'How our head cheats',
        table(['Trap', 'For example'], ['**Sunk cost**', '“We have already put 200,000 into it, so we have to go on.” What is gone is gone. Only what comes counts'], ['**Anchor**', 'the first number sticks: “Was 5,000, now 1,999!”'], ['**Only yes-sayers**', 'you look for what proves you right'], ['**Loss hurts more**', 'losing 100 hurts twice as much as winning 100 is nice']),
        'Trees and tables do not make you cleverer. But they force you to write down what you assume. Then others can say where they see it differently.',
      ),
      match('Which trap?', { '“The film is terrible, but I have paid for it”': 'sunk cost', '“The first offer was 90,000, so 70,000 is cheap”': 'anchor', '“I have read five articles that agree with me”': 'only yes-sayers' }, 'Leave the cinema. The money is gone in any case, the evening is not yet.'),
      order('A difficult decision.', ['What are the possible ways? Also: do nothing', 'What can happen on each one, and how likely?', 'What is it worth?', 'Calculate from right to left', 'Look at the worst case: can we survive it?', 'What would have to be different, so that we would decide differently?'], 'The last question shows you which of your numbers is important. Look at that one again. The others do not matter.'),
      note(
        'The end of the numbers',
        'You will forget the formulas. Keep this:',
        list('One average is never enough: ask for the spread', 'A difference can be chance', 'Together does not mean because of', 'Close to 100% busy, everything explodes', 'A number without “plus or minus” is an opinion'),
      ),
    ],
    ['Box: you decide. Circle: chance decides.', 'Calculate from right to left.', 'The average counts if you play often. Otherwise look at the worst case.', 'Information is only worth something if it could change your decision.', 'What is gone is gone.'],
    [expected, expected, expected, pick('What do you do at a circle in a decision tree?', ['Calculate the mean, weighted by the chances', 'Take the best branch', 'Take the worst branch', 'Toss a coin'], 'The best branch you only take at a box, where you may choose.'), pick('“We have already invested so much.” What is that?', ['Sunk cost: no reason to go on', 'A good argument', 'An expected value', 'An anchor'], 'Would you begin with it today? If not, stop.')],
  ),
];
