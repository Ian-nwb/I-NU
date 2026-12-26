/** Database Systems, first half: everything that one can ask in a single sentence. */
import { venn } from './draw.ts';
import { careful, fillsql, graph, int, key, lab, lesson, match, note, one, order, pick, raw, sort, sql, steps, table, trysql, value, type Maker } from './types.ts';

const left: Maker = (r) => {
  const [people, lonely, rows] = [int(r, 4, 9), int(r, 1, 3), int(r, 6, 14)];
  const kind = one(r, ['JOIN', 'LEFT JOIN'] as const);
  return value(
    `There are ${people} customers. ${lonely} of them ${lonely === 1 ? 'has' : 'have'} never ordered anything. The others have ${rows} orders together. How many rows does \`customers ${kind} orders\` give?`,
    kind === 'JOIN' ? rows : rows + lonely,
    kind === 'JOIN' ? `One row for each order that has a customer: ${rows}. The lonely ones fall out.` : `${rows} rows with orders, plus one row with NULL for each lonely customer: ${rows + lonely}.`,
  );
};
const ranks: Maker = (r) => {
  const top = int(r, 80, 95);
  const list = [top, top - 5, top - 5, top - 9];
  const f = one(r, ['RANK()', 'DENSE_RANK()', 'ROW_NUMBER()'] as const);
  const n = { 'RANK()': 4, 'DENSE_RANK()': 3, 'ROW_NUMBER()': 4 }[f];
  return value(`Points: ${list.join(', ')}. What does \`${f} OVER (ORDER BY points DESC)\` give for ${list[3]}?`, n, { 'RANK()': 'Two share place 2, so place 3 is left out: 1, 2, 2, 4.', 'DENSE_RANK()': 'Without a gap: 1, 2, 2, 3.', 'ROW_NUMBER()': 'Simply numbered, equal or not: 1, 2, 3, 4.' }[f]);
};
const running: Maker = (r) => {
  const d = Array.from({ length: 4 }, () => int(r, 1, 9) * 10);
  const at = int(r, 2, 3);
  return value(`Sales per day: ${d.join(', ')}. What stands in the row of day ${at + 1} with \`SUM(sales) OVER (ORDER BY day)\`?`, d.slice(0, at + 1).reduce((a, b) => a + b), `Everything up to there: ${d.slice(0, at + 1).join(' + ')} = ${d.slice(0, at + 1).reduce((a, b) => a + b)}.`);
};

export const DBS1 = [
  lesson(
    'The lonely ones',
    'choose the right join, also for things that have no partner',
    [
      note(
        'A coffee shop',
        'For this subject there is a new database: a coffee shop with three branches. One of them has not opened yet. One employee has no branch yet. And one order came over the internet, without an employee.',
        sql('cafe', 'SELECT id, name, city FROM branches;'),
        sql('cafe', 'SELECT name, job, branch_id AS branch\nFROM staff;'),
        'Such holes are normal. In every real database there are some. And they are exactly where the simple JOIN lets you down.',
      ),
      note(
        'Who is missing?',
        '“How much did each branch sell?” You know how that goes:',
        sql('cafe', 'SELECT b.name, SUM(o.total) AS sold\nFROM branches b\nJOIN orders o ON o.branch_id = b.id\nGROUP BY b.id, b.name;'),
        'And Lahug? It has no orders, so it has no partner, so it is **not there**. The boss asks: “Why is Cebu missing?” For that there is the LEFT JOIN: **everything** from the left table, and if there is nothing on the right, NULL.',
        sql('cafe', 'SELECT b.name, SUM(o.total) AS sold\nFROM branches b\nLEFT JOIN orders o ON o.branch_id = b.id\nGROUP BY b.id, b.name;'),
        venn(['branches', 'orders'], ['a', 'ab'], {}, 'LEFT JOIN: all from the left, and what fits from the right'),
      ),
      fillsql('Instead of NULL there should be 0.', 'cafe', 'SELECT b.name, [[COALESCE(SUM(o.total), 0)|SUM(o.total)]] AS sold\nFROM branches b\n[[LEFT JOIN|JOIN]] orders o ON o.branch_id = b.id\nGROUP BY b.id, b.name;', 'COALESCE takes the first value that is not NULL.'),
      note(
        'Looking for what is not there',
        '“Which employees have never taken an order?” You take the LEFT JOIN, and then keep **only** the rows in which nothing was found:',
        sql('cafe', 'SELECT s.name, s.job\nFROM staff s\nLEFT JOIN orders o ON o.staff_id = s.id\nWHERE o.id IS NULL;'),
        venn(['staff', 'orders'], ['a'], {}, 'LEFT JOIN … WHERE o.id IS NULL'),
        'This pattern is called **anti-join**. Customers who have not come back, students without a grade, products that nobody buys: all the same question.',
      ),
      fillsql('Which branches have no employees?', 'cafe', 'SELECT b.name\nFROM branches b\n[[LEFT JOIN|JOIN]] staff s ON s.branch_id = b.id\nWHERE s.id [[IS NULL|IS NOT NULL]];', 'All branches, and then only those for which nobody was found.'),
      note(
        'The whole family',
        table(['Join', 'Keeps'], ['`JOIN`, `INNER JOIN`', 'only pairs'], ['`LEFT JOIN`', 'all from the left'], ['`RIGHT JOIN`', 'all from the right. Nobody uses it, one simply swaps the tables'], ['`FULL JOIN`', 'all from both sides'], ['`CROSS JOIN`', 'each with each, on purpose']),
        '**FULL** is good for comparing two lists: who is only in the old one, who only in the new one? **CROSS** you need for example for a calendar: each branch with each day, so that days without sales are visible, too.',
        sql('cafe', "SELECT COUNT(*) AS cells\nFROM branches\nCROSS JOIN (SELECT DISTINCT day FROM orders);"),
      ),
      match('Which join?', { 'All customers, also those without orders': 'LEFT JOIN', 'Only orders that have a customer': 'JOIN', 'Compare the old and the new price list': 'FULL JOIN', 'Every room with every hour, for the timetable': 'CROSS JOIN' }, 'First say in one sentence who must **not** be missing. Then you know which one.'),
      note(
        'A table with itself',
        'Each employee has a boss. The boss is an employee, too. So the foreign key points into **the same table**. You join it with itself, and give it two names:',
        sql('cafe', 'SELECT s.name, b.name AS boss\nFROM staff s\nLEFT JOIN staff b ON b.id = s.boss_id\nORDER BY s.id;'),
        'Think of two printed copies of the list. In one you look for the person, in the other for the boss.',
      ),
      fillsql('Who earns less than 60% of what the boss gets?', 'cafe', 'SELECT s.name, s.pay, b.pay AS boss\nFROM staff s\nJOIN staff b ON b.id = [[s.boss_id|s.id]]\nWHERE s.pay * 100 [[<|>]] b.pay * 60;', 'With the wrong ON, everybody would be compared with themselves.'),
      note(
        'Two traps',
        '**Trap 1.** A condition about the right table in WHERE throws the lonely ones out again, because NULL is never equal to anything. It belongs into ON:',
        raw('sql', `-- Lahug is gone again:
LEFT JOIN orders o ON o.branch_id = b.id
WHERE o.day = '06-01'

-- right:
LEFT JOIN orders o ON o.branch_id = b.id
                  AND o.day = '06-01'`),
        '**Trap 2.** You join branches with staff **and** orders in one go, and add up. Suddenly the numbers are four times too big. Why? Each order appears once **for each employee** of the branch.',
        sql('cafe', "SELECT b.name, SUM(o.total) AS wrong\nFROM branches b\nJOIN staff s ON s.branch_id = b.id\nJOIN orders o ON o.branch_id = b.id\nGROUP BY b.id, b.name;"),
        key('Before you add up, look at the rows without GROUP BY. Does an order appear twice? Then the sum is wrong.'),
      ),
      value('A branch has 4 employees and orders for 1,865 pesos. You join both to the branch and add up the orders. What comes out?', 7460, '4 × 1,865. Each order counts once for each employee. The cure: add up first, in a query of its own, and then join.'),
    ],
    ['JOIN only keeps pairs, LEFT JOIN everything from the left.', 'LEFT JOIN with IS NULL finds what is missing.', 'A table can be joined with itself, with two names.', 'Conditions about the right table belong into ON.', 'Two “many” joins at once multiply the rows. Add up first.'],
    [left, left, fillsql('All employees with the name of their branch, also those without one.', 'cafe', 'SELECT s.name, b.name AS branch\nFROM staff s\n[[LEFT JOIN|JOIN]] branches b ON b.id = s.[[branch_id|id]]\nWHERE s.id > 5;', 'Gigi has no branch yet. With JOIN she would be missing.'), pick('What does a LEFT JOIN write if nothing fits on the right?', ['NULL', '0', 'Nothing, the row is missing', 'An error'], 'In all columns of the right table.')],
  ),

  lesson(
    'Questions inside of questions',
    'put one query into another, and make long ones readable with WITH',
    [
      note(
        'In two steps',
        '“Which orders were above average?” First you need the average. Then the orders. In SQL you write one into the other:',
        sql('cafe', 'SELECT id, total\nFROM orders\nWHERE total > (SELECT AVG(total) FROM orders);'),
        'The inner one is called a **subquery**. It runs first and gives one number, 243.9. The outer one then sees only this number.',
        'You cannot write `WHERE total > AVG(total)`: when WHERE is working, nothing has been added up yet.',
      ),
      fillsql('Who earns the most?', 'cafe', 'SELECT name, pay\nFROM staff\nWHERE pay = (SELECT [[MAX(pay)|MIN(pay)]] FROM staff);', 'If two earn the same, you get both. With LIMIT 1 you would lose one of them.'),
      note(
        'A whole list',
        'If the inner query gives several rows, you ask with IN:',
        sql('cafe', "SELECT name FROM staff\nWHERE branch_id IN (\n  SELECT id FROM branches WHERE city = 'Manila'\n);"),
        'And now a trap that everybody falls into once. “Who has **not** taken an order?”',
        sql('cafe', 'SELECT name FROM staff\nWHERE id NOT IN (SELECT staff_id FROM orders);'),
        'Nobody? But we have just found four! The reason: one order has **NULL** as the employee. “Is 1 different from everything in this list?” The list contains an unknown. So the answer is: unknown. For everybody.',
        careful('NOT IN with a list in which there is one single NULL gives back nothing. Always. Take NOT EXISTS.'),
      ),
      note(
        'EXISTS: is there one?',
        sql('cafe', 'SELECT s.name FROM staff s\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.staff_id = s.id\n);'),
        'The inner query looks at the outer one: `s.id`. So it is asked **again for each employee**. It is called **correlated**. EXISTS only wants to know if there is anything at all, so it stops at the first hit. What stands behind SELECT does not matter, people write 1.',
      ),
      pick('What is the difference between `IN (…)` and `EXISTS (…)`?', ['IN compares with a list, EXISTS only asks if there is a row', 'IN is for numbers only', 'EXISTS counts', 'There is none'], 'And with NOT, EXISTS has no problem with NULL.'),
      note(
        'WITH: names for the steps',
        'Three subqueries inside of each other, and nobody can read it anymore. With **WITH** you write the steps **below** each other, and give each one a name. It is called a CTE, common table expression.',
        sql('cafe', `WITH per_branch AS (
  SELECT branch_id, SUM(total) AS sold
  FROM orders
  GROUP BY branch_id
)
SELECT b.name, p.sold
FROM branches b
JOIN per_branch p ON p.branch_id = b.id
ORDER BY p.sold DESC;`),
        'Now it reads like a recipe: first calculate the sum per branch, then add the names. And by the way, that is the cure for trap 2 from the last class: **add up first, then join.**',
      ),
      fillsql('Sales and number of employees per branch, without the wrong sums.', 'cafe', `WITH sales AS (
  SELECT branch_id, SUM(total) AS sold
  FROM orders GROUP BY branch_id
), people AS (
  SELECT branch_id, [[COUNT(*)|SUM(pay)]] AS n
  FROM staff GROUP BY branch_id
)
SELECT b.name, s.sold, p.n
FROM branches b
[[LEFT JOIN|JOIN]] sales s ON s.branch_id = b.id
LEFT JOIN people p ON p.branch_id = b.id;`, 'Two small tables with one row per branch each. When you join them, nothing can multiply anymore.'),
      order('How do you build a long query?', ['Say the question in simple steps', 'Write the first step, and look at its result', 'Pack it into WITH and give it a name', 'Write the next step on top of it', 'At the end choose columns and sort'], 'Whoever writes 60 lines in one go searches for the mistake in 60 lines.'),
      note(
        'A query that calls itself',
        'Who is all **below** Ana? Not only directly, but on all levels? For trees there is **WITH RECURSIVE**. It has two parts: where does it begin, and how does it go on?',
        sql('cafe', `WITH RECURSIVE team AS (
  SELECT id, name, 0 AS level
  FROM staff WHERE boss_id IS NULL
  UNION ALL
  SELECT s.id, s.name, t.level + 1
  FROM staff s
  JOIN team t ON s.boss_id = t.id
)
SELECT name, level FROM team;`),
        steps('Beginning: the boss at the top, level 0', 'Everybody whose boss is in the list already: level 1', 'Again, with the new ones: level 2', 'Until nobody new comes'),
        'Folders in folders, comments on comments, parts of parts: wherever a table points to itself, you need this.',
      ),
      fillsql('Everybody who works below Ana (id 2).', 'cafe', `WITH RECURSIVE team AS (
  SELECT id, name FROM staff WHERE [[boss_id = 2|id = 2]]
  UNION ALL
  SELECT s.id, s.name FROM staff s
  JOIN team t ON [[s.boss_id = t.id|s.id = t.id]]
)
SELECT name FROM team LIMIT 5;`, 'Begin with those directly below her. Then: whose boss is already in the list?'),
      note('Your turn', trysql('cafe', 'Which employees earn more than the average of all? First only the average, then build it in.', 'SELECT AVG(pay) FROM staff;')),
    ],
    ['A subquery runs first, and hands over a value or a list.', 'NOT IN and a NULL in the list: nothing comes back. Take NOT EXISTS.', 'WITH gives names to the steps.', 'Add up first, then join.', 'WITH RECURSIVE for trees: beginning, and next step.'],
    [
      fillsql('Orders that are smaller than **every** order of branch 1.', 'cafe', 'SELECT id, total FROM orders\nWHERE total [[<|>]] (\n  SELECT [[MIN(total)|MAX(total)]] FROM orders WHERE branch_id = 1\n);', 'Smaller than all of them means: smaller than the smallest one. Only order 5 with 90 pesos.'),
      pick('What is a correlated subquery?', ['One that looks at the current row of the outer query', 'One with two tables', 'One that never ends', 'A subquery with ORDER BY'], 'It is asked for each row anew. Strong, and sometimes slow.'),
      pick('What is WITH good for?', ['It gives a name to a step, so that long queries can be read', 'It makes the database bigger', 'It connects two databases', 'It deletes duplicates'], 'From the top to the bottom, like a recipe.'),
    ],
  ),

  lesson(
    'Looking over the neighbor’s shoulder',
    'compare rows with each other, with window functions',
    [
      note(
        'GROUP BY squeezes everything together',
        '“Show each order, **and next to it** the share of the day.” With GROUP BY the single orders are gone. You want both: the row **and** the sum. That is a **window function**: it calculates over several rows, but leaves them all standing.',
        sql('cafe', "SELECT id, day, total,\n  SUM(total) OVER (PARTITION BY day) AS of_day\nFROM orders\nWHERE day < '06-03';"),
        table(['Word', 'Means'], ['`OVER`', 'now comes a window'], ['`PARTITION BY day`', 'only look at rows with the same day'], ['`ORDER BY …`', 'in which order inside of the window']),
        key('GROUP BY: many rows become one. OVER: all rows stay, and each one gets a look at the others.'),
      ),
      pick('There are 14 orders on 5 days. How many rows does a query with `SUM(total) OVER (PARTITION BY day)` have?', ['14', '5', '1', '70'], 'No row disappears. That is the whole point.'),
      note(
        'Places',
        sql('cafe', 'SELECT name, pay,\n  RANK() OVER (ORDER BY pay DESC) AS place\nFROM staff\nLIMIT 6;'),
        'Carla and Ella earn the same: both place 4, and then 5 is missing. Like at the Olympics, when there are two silver medals.',
        table(['Function', '100, 90, 90, 80'], ['`ROW_NUMBER()`', '1, 2, 3, 4'], ['`RANK()`', '1, 2, 2, 4'], ['`DENSE_RANK()`', '1, 2, 2, 3']),
      ),
      fillsql('The place **within each branch**.', 'cafe', 'SELECT branch_id AS b, name,\n  RANK() OVER (\n    [[PARTITION BY branch_id|PARTITION BY name]]\n    ORDER BY pay [[DESC|ASC]]\n  ) AS place\nFROM staff\nWHERE branch_id IS NOT NULL;', 'PARTITION BY begins to count anew for each branch.'),
      note(
        'The best one of each group',
        'Probably the most frequent question in job interviews: “The biggest order of **each** branch, complete with everything.” With GROUP BY it is a torture. With a window it is two steps:',
        sql('cafe', `WITH numbered AS (
  SELECT branch_id, id, total,
    ROW_NUMBER() OVER (
      PARTITION BY branch_id
      ORDER BY total DESC
    ) AS n
  FROM orders
)
SELECT branch_id, id, total
FROM numbered WHERE n = 1;`),
        'Number them within each group, then keep number 1. If you want the best three: `n <= 3`. You need the WITH, because WHERE is done before the window.',
      ),
      order('The newest message of each chat. How do you do it?', ['PARTITION BY chat', 'ORDER BY time DESC within it', 'ROW_NUMBER numbers them', 'Pack it into WITH', 'WHERE n = 1'], 'Every chat app shows exactly this on its first screen.'),
      note(
        'Running totals',
        'If there is an ORDER BY in the window, it goes from the beginning **up to the current row**:',
        sql('cafe', `WITH d AS (
  SELECT day, SUM(total) AS sold
  FROM orders GROUP BY day
)
SELECT day, sold,
  SUM(sold) OVER (ORDER BY day) AS so_far
FROM d;`),
        'The balance of an account, the money saved so far, the number of users until today: all of them running totals.',
      ),
      note(
        'Yesterday',
        '`LAG` fetches the value of the row before, `LEAD` that of the next one.',
        sql('cafe', `WITH d AS (
  SELECT day, SUM(total) AS sold
  FROM orders GROUP BY day
)
SELECT day, sold,
  sold - LAG(sold) OVER (ORDER BY day) AS diff
FROM d;`),
        'On the first day there is no yesterday, so NULL. You also get the average of the last three days like this: `AVG(sold) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`. It makes a wild curve calm.',
      ),
      fillsql('The change compared with the day before, only for branch 1.', 'cafe', `WITH d AS (
  SELECT day, SUM(total) AS sold FROM orders
  WHERE branch_id = 1 GROUP BY day
)
SELECT day, sold, [[LAG|LEAD]](sold) OVER ([[ORDER BY day|ORDER BY sold]]) AS before
FROM d;`, 'LAG looks back, LEAD looks ahead. And “before” only has a meaning if you say in which order.'),
      match('Which function?', { 'Balance after each payment': 'SUM(…) OVER (ORDER BY …)', 'Difference to last month': 'LAG', 'The three best-selling products of each branch': 'ROW_NUMBER with PARTITION BY', 'Share of the total': 'total / SUM(total) OVER ()' }, 'With empty brackets, the window is the whole table.'),
      sort('GROUP BY or window?', { 'GROUP BY': ['One row per branch, with its sum', 'How many customers per city?'], 'A window': ['Each order, with the sum of its day next to it', 'The place of each student in the class'] }, 'Do you want to still see the single rows? Then a window.'),
      note('Your turn', trysql('cafe', 'Show for each order the average of its branch next to it. Then only the orders that are above it.', 'SELECT id, branch_id, total,\n  AVG(total) OVER () AS average\nFROM orders;'), 'For the second part you need WITH, because WHERE cannot see the window.'),
    ],
    ['OVER: all rows stay, each one sees its neighbors.', 'PARTITION BY divides, ORDER BY sorts within it.', 'ROW_NUMBER, RANK, DENSE_RANK differ if two are equal.', 'Best of each group: number them, then n = 1.', 'SUM with ORDER BY: running total. LAG: the row before.'],
    [ranks, ranks, running, running, pick('What is the difference between GROUP BY and PARTITION BY?', ['With PARTITION BY no rows disappear', 'PARTITION BY is faster', 'GROUP BY needs an index', 'There is none'], 'One squeezes together, the other only looks.')],
  ),

  lesson(
    'Views: a query with a name',
    'save a query like a table, and use it to hide things',
    [
      note(
        'Always the same ten lines',
        'You have written it for the fifth time: orders with the names of branch and employee. Give the query a name, and from now on use it like a table:',
        sql('cafe', `CREATE VIEW order_list AS
SELECT o.id, o.day, b.name AS branch, o.total
FROM orders o
JOIN branches b ON b.id = o.branch_id;

SELECT * FROM order_list WHERE total > 300;`),
        'A **view** has no data of its own. It is only a stored question. Every time you use it, it is asked again, so it is always up to date.',
        key('A table stores data. A view stores a question.'),
      ),
      pick('You change an order in the table orders. What does the view show?', ['The new value at once', 'The old one, until it is updated', 'An error', 'Both'], 'It has nothing of its own. It only passes on what is there.'),
      fillsql('A view with all baristas, without their pay.', 'cafe', "CREATE VIEW baristas AS\nSELECT [[id, name|id, name, pay]] FROM staff\nWHERE job = [['barista'|'cashier']];\n\nSELECT * FROM baristas;", 'What is not in the SELECT of the view cannot be seen through it. That is the second big use of views.'),
      note(
        'A window with a curtain',
        'The intern is supposed to see the employees, but not the salaries. You do not give her the right to the table, only to the **view**. She cannot get past it, no matter how clever her queries are.',
        graph([['i', 'Intern', 0, 0, 'round'], ['b', 'Boss', 1, 0, 'round'], ['v', 'View---id, name, job', 0, 1, 'gold'], ['t', 'Table staff---id, name, job, **pay**', 0.5, 2, 'db']], [['i', 'v'], ['v', 't'], ['b', 't']]),
        'In the same way you keep old programs alive: you change the tables, but build a view that looks like the old table. The old program does not notice anything.',
      ),
      sort('What is a view good for?', { 'Good for': ['Hiding columns', 'Not writing the same join again and again', 'Keeping an old name when the tables change'], 'Not for that': ['Making a slow query faster', 'Backing up data'] }, 'A normal view does not make anything faster. The query behind it runs each time.'),
      note(
        'When it has to be fast: the photo',
        'If the query takes 40 seconds and the numbers only change at night, you do not want to ask anew each time. Then there is the **materialized view**: the answer is stored, like a photo.',
        raw('sql', `CREATE MATERIALIZED VIEW sales_per_day AS
SELECT day, branch_id, SUM(total) AS sold
FROM orders GROUP BY day, branch_id;

REFRESH MATERIALIZED VIEW sales_per_day;  -- every night`),
        'PostgreSQL and Oracle can do that. In others you build a table, and fill it with a job. The question is always: **how old may the photo be?**',
      ),
      pick('A report for the boss, every Monday, over three years of data. It takes a minute. What fits?', ['A materialized view, refreshed on Sunday night', 'A normal view', 'A faster computer', 'Asking less'], 'On Monday it is there at once, and nobody minds that it is from the night.'),
      note(
        'Can you write into a view?',
        'Sometimes. If it is simple (one table, no sums), the database knows where to put it. With a join or a GROUP BY it does not: which order should become bigger if you change a daily total?',
        'And do not stack them: a view on a view on a view. After the fourth floor nobody knows what is really being asked. It looks tidy, and takes 30 seconds.',
      ),
      order('You want to rename the column `pay` to `salary`, but three old programs use `pay`.', ['Rename the column in the table', 'Create a view with the old name of the column', 'Point the old programs to the view', 'Change them one after the other', 'Remove the view'], 'So everything keeps running, and you do not have to change three programs in one night.'),
    ],
    ['A view is a stored question, without data of its own.', 'It hides columns and shortens long joins.', 'It does not make anything faster.', 'A materialized view is a photo. How old may it be?', 'Do not stack views.'],
    [
      pick('Where are the data of a normal view?', ['In the tables below it', 'In the view', 'In the memory', 'In a file'], 'The view only stores the question.'),
      pick('What do you have to do with a materialized view?', ['Refresh it', 'Nothing', 'Sort it', 'Delete it every day'], 'Otherwise it shows the state from back then.'),
      fillsql('A view with the total per branch.', 'cafe', 'CREATE VIEW v AS\nSELECT branch_id, [[SUM(total)|COUNT(*)]] AS sold\nFROM orders\nGROUP BY [[branch_id|day]];\n\nSELECT * FROM v;', 'One row per branch.'),
    ],
  ),

  lab(
    'The boss wants a report',
    'Caring owns the coffee shop, and has ten minutes. So do you',
    note('Monday, 8:50', 'At nine she talks to the bank. She needs numbers, and she needs them right. You have the database cafe and everything from the last four classes.', sql('cafe', 'SELECT day, COUNT(*) AS orders,\n  SUM(total) AS sold\nFROM orders GROUP BY day;')),
    fillsql('“How did each branch do? And do not forget Cebu, the bank will ask.”', 'cafe', 'SELECT b.city, COUNT([[o.id|*]]) AS orders\nFROM branches b\n[[LEFT JOIN|JOIN]] orders o ON o.branch_id = b.id\nGROUP BY b.id, b.city;', 'COUNT(*) counts rows, and Cebu has one, full of NULL. COUNT(o.id) counts only real orders: 0.'),
    fillsql('“Which day was the best one?”', 'cafe', 'SELECT day, SUM(total) AS sold\nFROM orders\nGROUP BY day\nORDER BY sold [[DESC|ASC]]\nLIMIT 1;', 'June 5, with 825 pesos.'),
    fillsql('“What share does each branch have, in percent?”', 'cafe', `WITH s AS (
  SELECT branch_id, SUM(total) AS sold
  FROM orders GROUP BY branch_id
)
SELECT branch_id, sold,
  ROUND(100.0 * sold / SUM(sold) [[OVER ()|OVER (PARTITION BY branch_id)]]) AS percent
FROM s;`, 'Empty brackets: the window is everything. With PARTITION BY each branch would have 100% of itself.'),
    pick('Why does it say 100.0 and not 100?', ['Otherwise whole numbers are divided, and everything behind the point is gone', 'It looks better', 'It is faster', 'By mistake'], 'In many databases 1865 / 3415 is simply 0.'),
    fillsql('“Who is my best employee? By sales, with the name.”', 'cafe', `SELECT s.name, SUM(o.total) AS sold
FROM staff s
JOIN orders o ON o.staff_id = [[s.id|s.boss_id]]
GROUP BY s.id, s.name
ORDER BY sold DESC
LIMIT 3;`, 'Ella with 1,120 pesos. But be careful with “best”: she has the busiest hour. Tell the boss that as well.'),
    fillsql('“And the best day of **each** branch?”', 'cafe', `WITH d AS (
  SELECT branch_id, day, SUM(total) AS sold,
    ROW_NUMBER() OVER (
      PARTITION BY [[branch_id|day]]
      ORDER BY SUM(total) [[DESC|ASC]]
    ) AS n
  FROM orders GROUP BY branch_id, day
)
SELECT branch_id, day, sold FROM d WHERE n = 1;`, 'Number them within the branch, the biggest first, and keep number one.'),
    fillsql('“Is it going up or down?”', 'cafe', `WITH d AS (
  SELECT day, SUM(total) AS sold
  FROM orders GROUP BY day
)
SELECT day, sold,
  sold - [[LAG|LEAD]](sold) OVER (ORDER BY day) AS change
FROM d;`, 'Down, up, down, up. After five days nobody can say anything about that, and you should tell her so.'),
    value('The numbers of the days are 740, 650, 740, 460, 825. What is the running total after the third day?', 2130, '740 + 650 + 740.'),
    pick('8:58. One order has no employee. Does it change the sales per branch?', ['No, it has a branch. It is only missing in the sales per employee', 'Yes, everything is wrong', 'It has to be deleted', 'It counts twice'], 'But the sales of the employees do not add up to the total. Write that below the table, before the bank asks.'),
    order('What do you hand her at 8:59?', ['One sentence with the answer', 'One small table', 'One line: what is not included, and why'], 'Not the query. She does not want to know how the engine works, she wants to know if it runs.'),
  ),
];
