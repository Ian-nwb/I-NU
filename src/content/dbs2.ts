/** Database Systems, second half: fast, safe, and with a thousand people at once. */
import { timeline } from './draw.ts';
import { careful, fillraw, fillsql, flow, graph, int, key, lesson, list, match, note, one, order, pick, project, raw, sort, sql, steps, table, value, type Maker } from './types.ts';

const height: Maker = (r) => {
  const [fan, levels] = one(r, [[100, 2], [100, 3], [100, 4], [10, 3], [10, 4], [10, 5]] as const);
  return value(`In a B-tree each page points to ${fan} others. How many levels do you need for ${(fan ** levels).toLocaleString('en-US')} entries?`, levels, `${Array(levels).fill(fan).join(' × ')} = ${(fan ** levels).toLocaleString('en-US')}. So ${levels} steps instead of ${(fan ** levels).toLocaleString('en-US')}.`);
};
const loss: Maker = (r) => {
  const [every, back] = [one(r, [1, 4, 6, 12, 24]), int(r, 1, 5)];
  const rpo = r() < 0.5;
  return value(
    `A backup every ${every === 1 ? 'hour' : `${every} hours`}, and restoring takes ${back === 1 ? 'one hour' : `${back} hours`}. How many hours ${rpo ? 'of **data** can you lose at most' : 'is the shop **closed**, if the disk dies'}?`,
    rpo ? every : back,
    rpo ? `Everything since the last backup, so up to ${every}. That is the RPO.` : `As long as restoring takes: ${back}. That is the RTO.`,
  );
};

export const DBS2 = [
  lesson(
    'The index',
    'make a query a thousand times faster with one line, and know what it costs',
    [
      note(
        'Without a table of contents',
        'You are looking for a word in a book with 1,000 pages. Without an index: turn all the pages. With one: look up, go there. A table has the same problem. `WHERE email = …` over ten million rows means: read ten million rows.',
        sql('cafe', "EXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE day = '06-03';"),
        '**EXPLAIN QUERY PLAN** does not run the query. It tells you how the database **would** do it. SCAN means: from the first to the last row. Now with an index:',
        sql('cafe', "CREATE INDEX by_day ON orders(day);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE day = '06-03';"),
        'SEARCH: go directly there. With 14 rows you feel nothing. With 14 million, it is the difference between 8 seconds and 2 milliseconds.',
      ),
      note(
        'How it looks inside',
        'An index is a **B-tree**, a very flat and very wide search tree. At the top there are signs, at the bottom the values, sorted, each with a pointer to its row.',
        graph([['r', 'up to 06-02 | up to 06-04 | later', 1, 0, 'gold'], ['a', '06-01\n06-01\n06-02', 0, 1, 'blue'], ['b', '06-03\n06-03\n06-04', 1, 1, 'blue'], ['c', '06-05\n06-05\n06-05', 2, 1, 'blue'], ['t', 'the table, unsorted', 1, 2, 'db']], [['r', 'a'], ['r', 'b'], ['r', 'c'], ['a', 't'], ['b', 't'], ['c', 't']]),
        'Each page points to a hundred or more others. So **three** steps are enough for a million rows, four for a hundred million. You know it from Data Structures: O(log n), with a very big base.',
        'And because the leaves are **sorted**, an index also helps with `BETWEEN`, `<`, `>`, and with ORDER BY.',
      ),
      value('Each page points to 200 others. How many entries can you reach with 3 levels, in millions?', 8, '200 × 200 × 200 = 8,000,000.'),
      note(
        'An index over several columns',
        'Think of a phone book: sorted by last name, and **within** it by first name. With it you find “Reyes, Ana” and all “Reyes”. But “everybody called Ana”? You have to read the whole book.',
        sql('cafe', "CREATE INDEX both ON orders(branch_id, day);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM orders\nWHERE branch_id = 1 AND day > '06-03';"),
        sql('cafe', "CREATE INDEX both ON orders(branch_id, day);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE day > '06-03';"),
        key('An index on (a, b) helps for a, and for a and b. Not for b alone.'),
        'Rule of thumb for the order: first the columns with **=**, then the one with < or >.',
      ),
      fillsql('Which index helps this question?', 'cafe', "CREATE INDEX i ON orders([[staff_id, day|day, total]]);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM orders\nWHERE staff_id = 4 AND day > '06-02';", 'First the column with the equal sign, then the one with greater than.'),
      note(
        'When the index does not help',
        sql('cafe', "CREATE INDEX by_day ON orders(day);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM orders\nWHERE substr(day, 1, 2) = '06';"),
        table(['Written like this', 'Problem'], ["`WHERE LOWER(name) = 'ana'`", 'the index has name, not LOWER(name)'], ["`WHERE name LIKE '%son'`", 'you do not know the beginning'], ['`WHERE price * 2 > 100`', 'calculate on the other side: price > 50'], ['`WHERE gender = …`', 'half of the table fits. Then reading everything is faster']),
        'So: leave the column **alone** on its side. And if you need LOWER all the time, most databases can build an index exactly on that.',
      ),
      sort('Does an index on `name` help?', { Helps: ["name = 'Ana'", "name LIKE 'An%'", 'ORDER BY name'], 'Does not help': ["name LIKE '%na'", "UPPER(name) = 'ANA'"] }, 'As long as you know the beginning, you can look it up in a phone book.'),
      note(
        'What it costs',
        'If indexes are so good, why not on every column?',
        list('Each one needs **space**, often as much as the table itself', 'With every INSERT, UPDATE and DELETE **all** of them have to be corrected', 'Ten indexes on one table: reading is great, writing is a pain'),
        'Primary keys and UNIQUE get theirs automatically. **Foreign keys mostly do not!** And you join over them all the time. That is the first thing to look at if something is slow.',
      ),
      order('A page is slow. How do you proceed?', ['Find out which query it is', 'Look at its plan with EXPLAIN', 'Is there a SCAN over a big table?', 'Create the fitting index', 'Look at the plan again, and measure'], 'Not: create ten indexes and hope.'),
      pick('Which columns deserve an index first?', ['Foreign keys, and what is often in WHERE', 'All of them', 'The longest texts', 'Those with only two different values'], 'Measure what is really asked for. After half a year, throw out those that nobody uses.'),
    ],
    ['SCAN reads everything, SEARCH uses an index.', 'A B-tree is flat: three to four steps for millions.', '(a, b) helps for a, and for a with b. Not for b alone.', 'Leave the column alone: no function, no % at the beginning.', 'Every index makes writing slower.'],
    [height, height, pick('An index on (last_name, first_name). Which question does it help?', ["WHERE last_name = 'Cruz'", "WHERE first_name = 'Ana'", "WHERE last_name LIKE '%uz'", 'WHERE LENGTH(last_name) = 4'], 'Like a phone book.'), pick('Why does an index make INSERT slower?', ['It has to be updated, too', 'It locks the database', 'It sorts the whole table each time', 'It does not'], 'Each index is a second, sorted list.')],
  ),

  lesson(
    'Reading the plan',
    'find out why a query is slow, without guessing',
    [
      note(
        'You say what, it decides how',
        'For one question there are often a hundred ways. Which table first? With which index? Sort first or filter first? A part of the database called the **optimizer** estimates what each way costs, and takes the cheapest.',
        'It estimates with **statistics**: how many rows are there, how many different values? If they are old, it estimates wrong, and suddenly a query is slow that was fast yesterday. In PostgreSQL then `ANALYZE` helps.',
        flow(['io', 'Your SQL'], ['do', 'Parser: is it correct?'], ['do', 'Optimizer: which way is the cheapest?'], ['do', 'Execution'], ['io', 'Rows']),
      ),
      note(
        'Words in a plan',
        sql('cafe', 'EXPLAIN QUERY PLAN\nSELECT b.name, SUM(o.total) AS sold\nFROM branches b\nJOIN orders o ON o.branch_id = b.id\nGROUP BY b.name\nORDER BY sold DESC;'),
        table(['It says', 'Means'], ['SCAN', 'read everything'], ['SEARCH … USING INDEX', 'go directly there'], ['USING INTEGER PRIMARY KEY', 'over the id, the fastest way'], ['COVERING INDEX', 'everything needed is already in the index'], ['TEMP B-TREE FOR …', 'has to sort by itself, because no index has the order']),
        'Read it like this: it goes through all orders (that is all right, we need all), and looks up the branch for each one over the id. Then it groups, then it sorts.',
      ),
      match('Good or bad news?', { 'SCAN of a table with 5 rows': 'does not matter', 'SCAN of 20 million rows for one customer': 'an index is missing', 'SEARCH USING INDEX': 'good', 'TEMP B-TREE FOR ORDER BY, 10 million rows': 'sorting costs the time' }, 'SCAN is not bad in itself. It is bad if you throw nearly everything away afterwards.'),
      note(
        'Three ways to join',
        table(['Way', 'How', 'Good if'], ['**Nested loop**', 'for each row on the left, look on the right', 'few rows, index on the right'], ['**Hash join**', 'put the small table into a hash table, run once through the big one', 'big tables, no index'], ['**Merge join**', 'both sorted, zipped together', 'both are sorted already']),
        'You know all three from Data Structures: two loops, hash map, merging. The optimizer chooses. But only what you make possible for it: without an index there is no fast nested loop.',
      ),
      pick('100 customers, 10 million orders, no index on `customer_id`. What does the database probably do?', ['A hash join: one time through all orders', 'A nested loop: 100 times through all orders', 'A merge join, without sorting', 'It refuses'], '100 × 10 million would be a billion steps. Once is enough with a hash table.'),
      note(
        'The mistake that is not in the SQL',
        'A page shows 50 orders with the name of the customer. The log of the server:',
        raw('sql', `SELECT * FROM orders LIMIT 50;
SELECT name FROM customers WHERE id = 17;
SELECT name FROM customers WHERE id = 4;
SELECT name FROM customers WHERE id = 23;
-- ... 47 more`),
        '**51 questions** instead of one. Each one is fast, 1 ms. But with the way through the network it is 51 times back and forth. This is called the **N+1 problem**, and it is the most common reason for slow web apps. Mostly a library does it behind your back, because you write `order.customer.name` in a loop.',
        'The cure is what you have been able to do for a long time: **one JOIN**.',
      ),
      value('A page loads 80 products, and then for each one its category, each question 3 ms. How many milliseconds is that in total?', 243, '1 + 80 = 81 questions, 81 × 3. With one JOIN it would be about 4 ms.'),
      note(
        'Page 5,000',
        'Search results in pages of 20: `LIMIT 20 OFFSET 100000`. Looks harmless. But the database has to **count off** 100,000 rows, and throw them away.',
        raw('sql', `-- slow at the back:
SELECT * FROM orders ORDER BY id
LIMIT 20 OFFSET 100000;

-- fast everywhere:
SELECT * FROM orders WHERE id > 100000
ORDER BY id LIMIT 20;`),
        'The second one remembers where it stopped, and searches from there over the index. It is called **keyset pagination**. That is how endless scrolling works in every big app.',
      ),
      fillsql('The next three orders after number 6.', 'cafe', 'SELECT id, total FROM orders\nWHERE id [[> 6|= 6]]\nORDER BY id\nLIMIT [[3|6]];', 'You only have to remember the last id.'),
      note(
        'Five questions before you buy a bigger server',
        steps('Do I fetch columns and rows that nobody looks at? `SELECT *` is convenient, and expensive', 'Is an index missing? Look at the plan', 'Do I ask 51 times instead of once?', 'Does it have to be calculated **now**, or is the number from last night enough?', 'Is the table simply too big, and could old data go somewhere else?'),
        'PostgreSQL shows with `EXPLAIN ANALYZE` not only the plan but also how long each step **really** took. There you see at once: 11 ms, 9 ms, **4,200 ms**, 3 ms.',
      ),
      sort('What helps?', { 'An index': ['A SCAN over millions of rows to find one'], 'A JOIN': ['80 small queries for one page'], 'A stored result': ['Every visitor calculates the total of the last ten years'] }, 'Three different diseases, three different medicines.'),
    ],
    ['The optimizer chooses the way, with statistics.', 'EXPLAIN shows the plan. SCAN, SEARCH, TEMP B-TREE.', 'Nested loop, hash join, merge join.', 'N+1: a query for each row. Take one JOIN.', 'Remember the last id instead of using a big OFFSET.'],
    [
      pick('What is the N+1 problem?', ['One query for the list, and one more for each row', 'One index too many', 'A counting mistake', 'A table with N+1 columns'], 'Many small questions instead of one big one.'),
      pick('Which part of the database chooses the way?', ['The optimizer', 'The parser', 'The index', 'The user'], 'You only say what you want.'),
      (r) => {
        const [n, ms] = [int(r, 2, 9) * 10, one(r, [2, 3, 5])];
        return value(`A page shows ${n} posts, and asks for the author of each one separately. Each question takes ${ms} ms. How many ms does it take together with the question for the posts?`, (n + 1) * ms, `${n} + 1 = ${n + 1} questions × ${ms} ms = ${(n + 1) * ms} ms.`);
      },
    ],
  ),

  lesson(
    'All or nothing',
    'pack several changes into a transaction, and say what ACID means',
    [
      note(
        'In between, the power goes out',
        'Ana sends Ben 500 pesos. That is **two** changes:',
        raw('sql', `UPDATE accounts SET balance = balance - 500 WHERE id = 1;
-- brownout
UPDATE accounts SET balance = balance + 500 WHERE id = 2;`),
        'If something happens in between, 500 pesos have disappeared. Not with Ana, not with Ben. A bank cannot say “that happens rarely”.',
        'A **transaction** ties them together. Either both, or none:',
        raw('sql', `BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;`),
        key('COMMIT: now it counts. ROLLBACK: it never happened.'),
      ),
      note(
        'See for yourself',
        'Inside of the transaction everything looks as if it had happened. After the ROLLBACK, nothing did.',
        sql('cafe', "BEGIN;\nDELETE FROM orders;\nROLLBACK;\n\nSELECT COUNT(*) AS still_there FROM orders;"),
        'That is also your safety net when you correct something by hand: BEGIN, change, look, and only then COMMIT.',
      ),
      fillsql('Undo it: the raise was a mistake.', 'cafe', "BEGIN;\nUPDATE staff SET pay = pay * 10;\n[[ROLLBACK|COMMIT]];\n\nSELECT name, pay FROM staff LIMIT 2;", 'With COMMIT Caring would have to pay 600,000 a month. To herself.'),
      note(
        'Four letters that you have to know',
        table(['Letter', 'Name', 'Promise'], ['**A**', 'Atomic', 'all or nothing'], ['**C**', 'Consistent', 'the rules hold before and after: no negative stock, no arrow into nothing'], ['**I**', 'Isolated', 'nobody sees half-finished things of others'], ['**D**', 'Durable', 'after COMMIT it is there, even if somebody pulls the plug right then']),
        'If somebody says “ACID database”, this is what is meant. PostgreSQL, MySQL, SQLite, SQL Server and Oracle are.',
      ),
      match('Which letter was broken?', { 'Money left Ana, but did not arrive at Ben': 'A', 'After the crash the last confirmed order is gone': 'D', 'A report counts an order that was taken back a second later': 'I', 'The stock is −3 although a rule forbids it': 'C' }, 'In the oral exam they like to give you a story and ask for the letter.'),
      note(
        'How does it survive a power failure?',
        'If you had to write to twenty places on the disk at the same time, a brownout would leave chaos. So the database first writes into a **log**, at one place, one after the other: “I am going to change 500 to 0.” It is called **write-ahead log**, WAL.',
        flow(['do', 'Write the change into the log, and wait until it is really on the disk'], ['do', 'Report: COMMIT successful'], ['do', 'Change the real tables some time later, in peace'], ['ask', 'Power failure in between?'], ['do', 'At the start: read the log. Finished ones are repeated, half ones are undone']),
        'You write your diary first, and clean up your room later. If you faint in between, it says in the diary how far you were.',
      ),
      order('What happens at COMMIT?', ['The change stands in the log', 'The log is forced onto the disk', 'The program is told that it worked', 'Later the tables themselves are written'], 'If the second and the third were swapped, the program would say “saved”, and it might be a lie.'),
      note(
        'In your program',
        'The library helps you, so that ROLLBACK is not forgotten:',
        raw('js', `await db.transaction(async (tx) => {
  const [item] = await tx.query(
    "UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0 RETURNING id", [id]);
  if (!item) throw new Error("sold out");   // -> ROLLBACK
  await tx.query("INSERT INTO orders (product_id, user_id) VALUES (?, ?)", [id, user]);
});                                          // -> COMMIT`),
        list('Keep it **short**. As long as it is open, others have to wait', 'No sending of mails or asking other servers inside of it. A mail cannot be rolled back', 'If something is thrown, everything is undone'),
      ),
      pick('In a transaction you store an order and send a mail “Thank you for your order”. Then the last INSERT fails. What has happened?', ['The order is gone, but the mail is out', 'Both are gone', 'Both are there', 'The mail comes back'], 'ROLLBACK only reaches as far as the database. So send mails **after** the COMMIT.'),
      sort('Inside of the transaction, or outside?', { Inside: ['Reduce the stock and store the order', 'Take from one account, put into the other'], Outside: ['Send the confirmation mail', 'Ask the parcel service for a price', 'Resize a picture'] }, 'Inside only what has to be true **together**.'),
    ],
    ['BEGIN, COMMIT, ROLLBACK: all or nothing.', 'Atomic, consistent, isolated, durable.', 'First the log, then the tables.', 'Keep transactions short.', 'No mails and no other servers inside.'],
    [
      pick('What does the D in ACID stand for?', ['Durable: after COMMIT it stays', 'Double', 'Distributed', 'Data'], 'Even if somebody pulls the plug one second later.'),
      pick('What does ROLLBACK do?', ['It undoes everything since BEGIN', 'It deletes the table', 'It loads a backup', 'It saves'], 'As if nothing had happened.'),
      pick('What is a write-ahead log for?', ['After a crash the database can finish or undo changes', 'To count visitors', 'To make queries readable', 'To store passwords'], 'First the diary, then the room.'),
    ],
  ),

  lesson(
    'Two at the same time',
    'recognize what goes wrong when many write at once, and choose the right protection',
    [
      note(
        'The last ticket',
        'One ticket is left. Ana and Ben press “buy” in the same second.',
        table(['Time', 'Ana', 'Ben'], ['1', 'reads: 1 left', ''], ['2', '', 'reads: 1 left'], ['3', 'writes 0, gets a ticket', ''], ['4', '', 'writes 0, gets a ticket']),
        'Two tickets for one seat. Both programs were correct, each on its own. In Platform Technologies it was called a race condition, here it is called a **lost update**.',
        'The simplest cure is to not read first at all, but to let the database do it in **one** step:',
        raw('sql', `UPDATE events SET free = free - 1
WHERE id = 7 AND free > 0;
-- 1 row changed: you have it. 0 rows: sold out.`),
        key('Do not read, think and write back. Say in one sentence what should happen.'),
      ),
      pick('Which version is safe with 1,000 buyers at once?', ['UPDATE … SET free = free − 1 WHERE free > 0, then look at the number of changed rows', 'SELECT free, then an if in the program, then UPDATE', 'SELECT twice to be sure', 'A pause of one second'], 'Between SELECT and UPDATE there is always room for somebody else.'),
      note(
        'What can go wrong',
        table(['Name', 'What happens'], ['**Dirty read**', 'you read something that is taken back afterwards'], ['**Non-repeatable read**', 'you read the same row twice, and it is different'], ['**Phantom**', 'you ask the same question twice, and there are suddenly more rows'], ['**Lost update**', 'one writes over the change of the other']),
        'The complete protection would be to do one after the other. But then everybody would be standing in one single line. So you can choose how strict it should be, the **isolation level**:',
        table(['Level', 'Prevents'], ['Read uncommitted', 'nothing'], ['**Read committed**', 'dirty reads. The default of PostgreSQL'], ['Repeatable read', 'also different values when reading again. The default of MySQL'], ['**Serializable**', 'everything: as if it were one after the other']),
      ),
      match('Which anomaly is it?', { 'The report counts 200 members, then lists 201 names': 'phantom', 'A price was 50 at the beginning and 60 at the end of the same transaction': 'non-repeatable read', 'You saw an order that was then rolled back': 'dirty read', 'My correction of the address is gone, because a colleague saved after me': 'lost update' }, 'The last one happens in every office, with every shared spreadsheet.'),
      note(
        'Locks',
        'If you change a row, it is **locked** until COMMIT. Others who want to change it have to wait. If you read and already know that you will change it, you say so at once:',
        raw('sql', `BEGIN;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;
-- nobody else can change this row now
UPDATE accounts SET balance = 700 WHERE id = 1;
COMMIT;`),
        'It is called **pessimistic**: I expect trouble, so I lock the door first.',
        '**Optimistic** is the opposite: no lock, but look at the end if somebody was faster. For that, each row gets a version number:',
        raw('sql', `UPDATE articles
SET text = '...', version = 8
WHERE id = 5 AND version = 7;
-- 0 rows changed? Somebody was faster: load again, ask the person`),
      ),
      fillsql('Optimistic: only save if nobody has changed it in the meantime. You have read 22000.', 'cafe', 'UPDATE staff SET pay = 23000\nWHERE id = 4 AND pay = [[22000|21000]];\n\nSELECT name, pay FROM staff WHERE id = 4;', 'If the condition does not fit anymore, no row is changed, and you notice it by the number 0.'),
      sort('Pessimistic or optimistic?', { Pessimistic: ['The last seats of a concert, thousands at once', 'Moving money between two accounts'], Optimistic: ['Editing an article for half an hour', 'Two people rarely change the same address'] }, 'Nobody may lock a row while a person is thinking. He goes for coffee, and everybody waits.'),
      note(
        'The deadlock',
        'Ana sends Ben money, and at the same time Ben sends Ana money. One has locked account 1 and waits for 2. The other has locked 2 and waits for 1. Forever.',
        'Databases notice that after about a second, and throw one of the two out: “deadlock detected”. Your program then has to **try it again**.',
        'Better: always lock in the **same order**, for example the smaller id first. Then nobody can hold what the other one needs. You know this trick from Platform Technologies.',
      ),
      note(
        'Why reading does not have to wait',
        'Does everybody have to wait who only wants to **read** while somebody writes? In the past yes. Today the databases keep several **versions** of each row, MVCC. Whoever began to read earlier sees the old one, calmly until the end. Whoever comes later sees the new one.',
        timeline([['Report', [[0, 8, 'sees the old values', 's']]], ['Ana', [[2, 5, 'changes', 'r']]], ['Ben', [[6, 9, 'sees the new', 'a']]]], 9, { step: 9, left: 52, cap: 'Readers do not block writers, and the other way round' }),
        'The price: the old versions have to be cleaned up at some time. In PostgreSQL this is called VACUUM.',
      ),
      order('A program gets “deadlock detected”. What should it do?', ['Roll back', 'Wait a short, random time', 'Try the whole transaction again', 'After three times: report an error'], 'Random, so that the two do not run into each other again in exactly the same way.'),
    ],
    ['Change it in one step, instead of read, think, write.', 'Dirty read, non-repeatable read, phantom, lost update.', 'Pessimistic locks first, optimistic compares at the end.', 'Always lock in the same order, and repeat after a deadlock.', 'MVCC: readers see their version, and do not wait.'],
    [
      pick('What is a lost update?', ['One change overwrites another one that was made at the same time', 'A deleted table', 'A forgotten COMMIT', 'An update without internet'], 'Both read the old value, both write.'),
      pick('What is the strictest isolation level?', ['Serializable', 'Read committed', 'Repeatable read', 'Read uncommitted'], 'As if everybody came one after the other.'),
      pick('How do you avoid deadlocks?', ['Always lock in the same order', 'Lock more', 'Longer transactions', 'Never use COMMIT'], 'And be prepared to try again.'),
    ],
  ),

  lesson(
    'Programs inside of the database',
    'write a trigger, and judge what belongs in there and what does not',
    [
      note(
        'If this, then that',
        'Whenever somebody’s pay is changed, it should be written down: who, from what to what. You could do that in the program. But there are three programs, and Kuya Admin sometimes does it by hand. The database sees **everything**. A **trigger** is a rule that starts by itself:',
        sql('cafe', `CREATE TABLE pay_log (staff_id, old, new);

CREATE TRIGGER watch_pay
AFTER UPDATE OF pay ON staff
BEGIN
  INSERT INTO pay_log
  VALUES (OLD.id, OLD.pay, NEW.pay);
END;

UPDATE staff SET pay = 23000 WHERE id = 4;
UPDATE staff SET pay = 24000 WHERE id = 4;

SELECT * FROM pay_log;`),
        '`OLD` is the row from before, `NEW` the row after. Nobody has to think of it, and nobody can forget it.',
      ),
      fillsql('Whoever is deleted should be kept in a second table.', 'cafe', `CREATE TABLE gone (id, name);

CREATE TRIGGER keep
[[BEFORE DELETE|BEFORE UPDATE]] ON staff
BEGIN
  INSERT INTO gone VALUES (OLD.id, OLD.name);
END;

DELETE FROM staff WHERE id = 8;
SELECT * FROM gone;`, 'With DELETE there is only OLD, with INSERT only NEW, with UPDATE both.'),
      match('When does it fire?', { 'BEFORE INSERT': 'before a new row is stored', 'AFTER UPDATE': 'after something was changed', 'BEFORE DELETE': 'before something disappears', 'OLD and NEW': 'the row from before, and the one after' }, 'BEFORE is good for refusing or correcting, AFTER for writing things down.'),
      note(
        'Functions and procedures',
        'In the bigger databases you can store whole programs. In PostgreSQL:',
        raw('sql', `CREATE FUNCTION send(from_id INT, to_id INT, amount INT)
RETURNS VOID AS $$
BEGIN
  UPDATE accounts SET balance = balance - amount
  WHERE id = from_id AND balance >= amount;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'not enough money';
  END IF;
  UPDATE accounts SET balance = balance + amount
  WHERE id = to_id;
END;
$$ LANGUAGE plpgsql;

SELECT send(1, 2, 500);`),
        'One call over the network instead of three, everything in one transaction, and the rule “not below zero” is always checked.',
        'Each database has its own dialect for it. PL/pgSQL, T-SQL, PL/SQL. That is the price: moving to another one means writing it anew.',
      ),
      pick('What does `RAISE EXCEPTION` do in there?', ['The whole transaction is undone', 'It prints a message and goes on', 'It deletes the account', 'It calls the bank'], 'So the money is not taken away if it is not enough.'),
      note(
        'How much of it?',
        'About this, programmers have been arguing for 40 years.',
        table(['Speaks for it', 'Speaks against it'], ['close to the data, fast', 'hard to test'], ['nobody gets past the rule', 'often not in Git, so nobody knows who changed it'], ['one place for several programs', 'works in secret: “Why does this number change by itself?”']),
        key('Rules that must **always** be true belong into the database. How the business works belongs into the program.'),
        'And first ask if a simple `CHECK`, `UNIQUE` or foreign key is enough. It mostly is.',
      ),
      sort('Where does it go?', { 'Into the database': ['A stock can never be negative', 'Every change of a salary is logged', 'An email address exists only once'], 'Into the program': ['A discount of 10% on Tuesdays', 'Which mail is sent after an order', 'The layout of the invoice'] }, 'Tuesday is changed next month. “Not below zero” never is.'),
      note(
        'The ghost',
        'The most frequent story with triggers: a new colleague changes a price. Suddenly 4,000 rows in another table change, a mail goes out, and the stock is wrong. She searches the code for two days. There is nothing. It was a trigger from 2017, which started another trigger.',
        careful('No triggers that start other triggers. No mails out of triggers. And write down in the README that there are any.'),
      ),
      order('You are to add a trigger. What do you check first?', ['Is a CHECK or a foreign key enough?', 'Could the program do it, without anybody getting past it?', 'Write it, as short as possible', 'Test it, also with 10,000 rows at once', 'Put it into Git, and mention it in the README'], 'A trigger runs for **each row**. 10,000 changed rows are 10,000 starts.'),
      pick('A trigger adds one INSERT to each UPDATE. Somebody updates 50,000 rows. What happens?', ['50,000 INSERTs come on top, and it takes much longer', 'One INSERT', 'Nothing', 'The trigger is skipped'], 'What costs nothing with one row can make a night job fail.'),
    ],
    ['A trigger starts by itself at INSERT, UPDATE or DELETE.', 'OLD is before, NEW is after.', 'Procedures: several steps, one call, one transaction.', 'What must always be true belongs into the database, the business into the program.', 'First CHECK, UNIQUE, foreign key. A trigger only if they are not enough.'],
    [
      pick('What is OLD in a trigger for UPDATE?', ['The row before the change', 'The oldest row of the table', 'The last user', 'The row after the change'], 'NEW is the one after it.'),
      pick('What is a good use for a trigger?', ['Logging every change of a salary', 'Sending birthday mails', 'Calculating a discount', 'Drawing a page'], 'Something that nobody may forget or get around.'),
    ],
  ),

  lesson(
    'Who may do what',
    'give rights sparingly, and close the most famous hole of the web',
    [
      note(
        'Not everybody is the boss',
        'Your web app logs in to the database. With which user? In tutorials: with the administrator, who may do everything. If somebody finds a hole in your app, he can now also do everything.',
        raw('sql', `CREATE ROLE shop_app LOGIN PASSWORD '...';

GRANT SELECT, INSERT ON orders TO shop_app;
GRANT SELECT ON products TO shop_app;
-- no DELETE, no DROP, no salaries

CREATE ROLE report LOGIN PASSWORD '...';
GRANT SELECT ON ALL TABLES IN SCHEMA public TO report;

REVOKE INSERT ON orders FROM shop_app;   -- taken back`),
        key('Everybody gets exactly the rights that he needs for his work. Not one more. Principle of least privilege.'),
      ),
      sort('Which rights does it need?', { 'Only SELECT': ['The dashboard of the boss', 'A colleague who makes statistics'], 'SELECT, INSERT, UPDATE': ['The web shop'], 'Nearly everything': ['The script that changes the tables at a release'] }, 'And the last one does not run all day, but only for five minutes at the release.'),
      note(
        'The famous hole',
        'Your program builds the question out of pieces of text:',
        raw('js', `const q = "SELECT * FROM users WHERE name = '" + name + "'";`),
        'As long as somebody types `Ana`, all is well. But whoever types a quote mark **ends the text**, and what comes behind it is read as a **command**. So the visitor writes a part of your program. That is **SQL injection**. It has been known since 1998, and is still on the list of the ten most dangerous holes.',
        'Not all quote marks are attacks, by the way. A customer called **O’Brien** already breaks this program.',
        'The cure is simple and complete:',
        raw('js', `const rows = await db.query(
  "SELECT * FROM users WHERE name = ?", [name]);`),
        'The command and the value travel **separately**. The database first understands the command. Whatever is in the value afterwards can only be a value.',
      ),
      fillraw('Make this safe.', 'js', `app.get("/products", async (req, res) => {
  const rows = await db.query(
    [["SELECT * FROM products WHERE kind = ?"|"SELECT * FROM products WHERE kind = '" + req.query.kind + "'"]],
    [[[req.query.kind]|req.query.kind]]
  );
  res.json(rows);
});`, 'A placeholder in the text, the value in a list next to it.'),
      pick('What about cleaning the input instead, for example removing all quote marks?', ['Not enough: there are other tricks, and O’Brien loses his name', 'Even better', 'Just as good', 'Faster'], 'Filters have holes. Separating command and value has none.'),
      note(
        'What about names of tables and columns?',
        'A placeholder only works for **values**. If the user may choose by what to sort, take a list of your own:',
        raw('js', `const allowed = { price: "price", name: "name" };
const column = allowed[req.query.sort] ?? "id";
const rows = await db.query(
  \`SELECT * FROM products ORDER BY \${column}\`);`),
        'What the user sends is never put in. It only chooses from what **you** have written.',
      ),
      note(
        'Rows, not only tables',
        'A clinic app for 40 clinics in **one** database. In each query you have to think of `WHERE clinic_id = …`. Forget it once, and clinic A sees the patients of clinic B.',
        'PostgreSQL can enforce it itself: **row-level security**.',
        raw('sql', `ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

CREATE POLICY own_clinic ON patients
USING (clinic_id = current_setting('app.clinic')::int);`),
        'Now even `SELECT * FROM patients` only gives the own ones. Services like Supabase build on exactly this. There it is often the **only** thing between the internet and your data.',
      ),
      pick('Your app talks to the database directly from the browser, over such a service. You forget to switch on row-level security for a table. What happens?', ['Everybody on the internet can read it', 'Nobody can read it', 'Only you can read it', 'The service switches it on'], 'This is how the private data of whole start-ups has become public. Test it: log out, and try to read.'),
      note(
        'And the rest of the house',
        list('The database is **not** reachable from the internet, only from your server', 'Passwords of the users are **hashed**, never readable. How, comes in Information Assurance', 'The password of the database does not stand in the code, but in an environment variable', 'Backups contain everything, too: encrypt them, and lock them away', 'Log who reads sensitive data'),
      ),
      order('A new colleague begins on Monday.', ['A user of her own, not the shared one', 'Only the rights that she needs', 'More only when there is a reason', 'On her last day: lock the user'], 'With a shared user called “admin” you never find out who deleted the table.'),
    ],
    ['Least privilege: only what is needed.', 'SQL injection: input is read as a command.', 'The cure: placeholders. Always, without an exception.', 'Column names only from a list of your own.', 'Row-level security: each one only sees their own rows.'],
    [
      pick('How do you protect against SQL injection?', ['With placeholders: command and value separately', 'With a long password', 'By removing spaces', 'With an index'], 'Simple, complete, in every language.'),
      pick('What does GRANT SELECT ON products TO report do?', ['The user report may read products', 'It copies products', 'It creates a report', 'It deletes a right'], 'REVOKE takes it back.'),
      pick('Which user should a web app use for the database?', ['One of its own, with few rights', 'The administrator', 'The one of the boss', 'None'], 'Then a hole in the app is not the end of the world.'),
    ],
  ),

  lesson(
    'If the disk dies',
    'plan backups that can be restored, and tell a copy from a backup',
    [
      note(
        'It will happen',
        'Not maybe. Disks die, somebody forgets a WHERE, a cellar is flooded, a virus encrypts everything. The only question is what you have on the next day.',
        table(['Question', 'Name', 'Example'], ['How much **data** may be lost?', '**RPO**', '1 hour: so a backup at least every hour'], ['How long may it be **down**?', '**RTO**', '4 hours: so restoring must be faster than that']),
        'Ask the **owner** both questions, not yourself. A bakery can live with yesterday. An online shop on December 24 cannot. The smaller the numbers, the more expensive.',
      ),
      value('Every night at 2 there is a backup. At 5 p.m. the disk dies. How many hours of work are lost?', 15, 'From 2 to 17. All orders of the day.'),
      note(
        'Kinds of backups',
        table(['Kind', 'What', 'Good to know'], ['**Logical**', 'a file full of SQL: CREATE and INSERT', 'readable, works with other versions, slow for big ones'], ['**Physical**', 'the files of the database itself', 'fast, only for the same version'], ['**Incremental**', 'only what has changed', 'small, but you need all pieces'], ['**The log**', 'every change since the last backup', 'back to **any second**']),
        raw('sh', `pg_dump shop > shop-2026-06-12.sql     # save
psql shop_new < shop-2026-06-12.sql    # restore`),
        'The last kind is the magic one: at 14:03 somebody has deleted all customers. You restore the state of **14:02**. That is called point-in-time recovery, and the log from the class about transactions makes it possible.',
      ),
      note(
        '3-2-1',
        '**Three** copies, on **two** different kinds of storage, **one** of them in another place.',
        'The copy on the same server burns together with it. The copy in the same cloud account is deleted together with it if somebody steals the password.',
        key('A backup that nobody has ever restored is not a backup. It is a hope.'),
      ),
      order('Every backup needs these steps.', ['Make it automatically', 'Copy it to another place', 'Check that it was made', 'Restore it as a test, regularly', 'Write down how long that takes'], 'The fourth one is what separates a backup from hope. Many a company has found out on the worst day of the year that its backups were empty.'),
      pick('For eight months the job has reported “backup successful”. What do you know?', ['Only that a file was written. Whether it can be restored, nobody knows yet', 'That everything is safe', 'That the disk is new', 'That there were no errors in the data'], 'Restore it once a month into an empty database, and count the rows.'),
      note(
        'Copies that live: replication',
        'A second server gets every change immediately. The first one is the **primary**, it is written to. The others are **replicas**, they can be read from.',
        graph([['a', 'App', 0.5, 0, 'round'], ['p', 'Primary---writing', 0, 1, 'gold'], ['r', 'Replica---reading', 1, 1, 'blue']], [['a', 'p', 'write'], ['a', 'r', 'read'], ['p', 'r', '']]),
        list('If the primary dies, a replica takes over: **failover**', 'If a lot is read, several share the work', '**Synchronous**: waits until the copy has it. Safe, slower. **Asynchronous**: does not wait. Fast, but the last second can be lost'),
        careful('A replica is **no backup**. If somebody deletes all customers, they are deleted on the replica 20 milliseconds later. Very reliably.'),
      ),
      sort('Which protects against what?', { 'A replica helps': ['The server is on fire', 'Too many readers'], 'Only a backup helps': ['Somebody has forgotten the WHERE', 'A bug has been writing wrong numbers since yesterday', 'A virus has encrypted everything'] }, 'You need both. They protect against completely different things.'),
      pick('You save your new address, load the page again, and see the old one. A second later the new one is there. What was that?', ['You read from a replica that did not have the change yet', 'A virus', 'The browser is broken', 'The change was lost for a moment'], 'It is called replication lag. After writing, one lets people read from the primary for a few seconds.'),
      note(
        'When one machine is not enough',
        table(['Way', 'Idea'], ['**Bigger server**', 'boring, expensive, and enough for astonishingly long'], ['**Replicas**', 'if mainly reading is the problem'], ['**Partitions**', 'one table, inside divided by month. Old ones can be thrown away in one go'], ['**Sharding**', 'customers A to M here, N to Z there. Joins across both become torture']),
        'Most apps in the world never need the last line. Yours neither. Stack Overflow answered the questions of all programmers of the world for years with one database server and a spare.',
      ),
      match('What is it?', { RPO: 'how much data may be lost', RTO: 'how long it may be down', Failover: 'the replica takes over', Sharding: 'the data is divided among several servers' }, 'With these words you can talk to every administrator.'),
    ],
    ['RPO: how much may be lost. RTO: how long may it take.', 'Three copies, two kinds of storage, one elsewhere.', 'A backup that was never restored is only hope.', 'A replica copies mistakes, too. It is no backup.', 'With the log you get back to any second.'],
    [loss, loss, pick('Why is a replica no backup?', ['Mistakes are copied at once', 'It is too slow', 'It is too small', 'It cannot be read'], 'Also the DELETE without WHERE.'), pick('What is the most important step with backups?', ['Restoring them as a test', 'Giving them nice names', 'Making them by hand', 'Keeping them on the same disk'], 'Otherwise you do not know if you have one.')],
  ),

  lesson(
    'Not only tables',
    'say what kinds of NoSQL there are, and when you do not need them',
    [
      note(
        'Around 2009, a rebellion',
        'Google, Amazon and Facebook had so much data that a normal database could no longer hold it. So they built others, and gave something up for it: joins, fixed columns, sometimes strict transactions. All of them together were called **NoSQL**. Today it is read as “not **only** SQL”.',
        table(['Kind', 'Like', 'Good for'], ['**Document**: MongoDB, Firestore', 'a folder full of JSON', 'things with changing fields'], ['**Key-value**: Redis, Valkey', 'a huge hash map', 'cache, sessions'], ['**Wide column**: Cassandra', 'tables over 1,000 servers', 'endless streams of measurements'], ['**Graph**: Neo4j', 'circles and arrows', 'friends of friends']),
      ),
      match('Which kind fits?', { 'Sessions of logged-in users, gone after 30 minutes': 'key-value', 'Billions of sensor values per day': 'wide column', 'Who knows somebody who knows somebody?': 'graph', 'Articles that all have different fields': 'document' }, 'And invoices, orders, enrollments, grades? Tables. Still.'),
      note(
        'The same order, twice',
        'In tables it is divided into four. As a document it lies there in one piece:',
        raw('json', `{
  "_id": 1,
  "day": "2026-06-01",
  "customer": { "id": 1, "name": "Aling Nena" },
  "lines": [
    { "product": "Pancit canton", "price": 18, "qty": 3 },
    { "product": "Softdrink", "price": 22, "qty": 2 }
  ],
  "total": 98
}`),
        list('**Good**: reading an order is one access, no join. And it is exactly how it was back then', '**Bad**: Aling Nena changes her name. In how many documents does it stand?', '**Bad**: “How much pancit canton did we sell altogether?” You have to look into every order'),
        key('Tables: build it for every question. Documents: build it for the one question that you ask all the time.'),
      ),
      sort('Put it in, or refer to it?', { 'Put it into the document': ['The lines of an order', 'The address at the time of the order'], 'Only refer with an id': ['The 40,000 followers of a person', 'The current price of a product'] }, 'What belongs together and does not grow endlessly: put it in. What is shared or grows: refer to it.'),
      note(
        'If the line is cut: CAP',
        'Your data lies on servers in Manila and Singapore. The cable breaks. A customer in Manila wants to buy. What now?',
        table(['Choice', 'What happens', 'For example'], ['**Consistent**', '“Sorry, not possible right now”', 'bank'], ['**Available**', 'it is accepted, and sorted out later', 'likes, shopping cart']),
        'You cannot have both, as long as the cable is cut. That is the **CAP theorem**. If somebody says that their database can do everything, ask what happens then.',
        'The second one is called **eventual consistency**: at some point all have the same. In the meantime the like counter shows 41 for you and 42 for her. Nobody dies of it.',
      ),
      pick('Which number may be a few seconds old?', ['Number of views of a video', 'Balance at the cash machine', 'Free seats on a plane', 'Stock of a medicine in the operating room'], 'Ask: what does it cost if it is wrong for three seconds?'),
      note(
        'The cache in front of it: Redis',
        'A key-value store keeps everything in RAM, and answers in less than a millisecond. The usual pattern:',
        flow(['do', 'Is “top 10 products” in the cache?'], ['ask', 'Yes?'], ['do', 'Give it back: 0.5 ms'], ['do', 'No: ask the database, 300 ms'], ['do', 'Put it into the cache, for 60 seconds']),
        'So the database is asked once a minute instead of 1,000 times. The difficulty is the last line: **when is it too old?** There is an old joke about it: there are only two hard things in computer science, naming things and throwing things out of the cache. And counting.',
      ),
      value('A question takes 300 ms and is asked 1,000 times a minute. With a cache of 60 seconds, how often is the database still asked per minute?', 1, 'The first one pays, 999 are for free.'),
      note(
        'So, what do you take?',
        steps('Begin with **PostgreSQL**. It can also do JSON, full-text search and maps', 'Is something slow? First index, plan, N+1', 'Something is asked all the time? A cache in front of it', 'Only if you can say **exactly** what it cannot do: something else as well'),
        'Many projects have taken MongoDB because “schemaless” sounded so free. After a year, the schema was there anyway, only scattered over 40 files of code, and different in each one.',
        'Is the document wrong then? No. For a chat, a catalog with wild fields, an app that also works offline, it is a pleasure. Choose because of the **questions**, not because of the fashion.',
      ),
      pick('A classmate: “For our enrollment system we take NoSQL, that is modern.” What do you ask?', ['Students, subjects, grades, all connected: what can it do better here than tables?', 'Which color does it have?', 'Is it free?', 'Nothing, he is right'], 'Everything is connected, money is involved, and new questions come every semester. That is the home of the relational database.'),
      order('From the question to the choice.', ['Write down the ten most important questions to the data', 'How much is it, how fast does it grow?', 'What happens if a number is a few seconds old?', 'Take the simplest thing that can do it'], 'Boring technology lets you sleep at night.'),
    ],
    ['Document, key-value, wide column, graph.', 'Documents are built for one question, tables for all.', 'Put in what belongs together, refer to what is shared or grows.', 'CAP: if the line is cut, consistent or available.', 'Begin with PostgreSQL, and have a reason for anything else.'],
    [
      pick('Which kind of database is Redis?', ['Key-value, in memory', 'Document', 'Graph', 'Relational'], 'Fast, simple, ideal as a cache.'),
      pick('What does eventual consistency mean?', ['At some time all copies have the same value', 'The data is always right', 'Maybe it is saved', 'It is consistent on events'], 'In the meantime they can differ.'),
      pick('What is a disadvantage of putting everything into one document?', ['The same thing stands in many documents and has to be changed everywhere', 'It cannot be read', 'It is always slower', 'It needs joins'], 'The update anomaly from Information Management. There it is again.'),
    ],
  ),

  project(
    'The slow store',
    'Your first job: a web shop that takes nine seconds. Find out why, and make it fast',
    note('Tuesday, 9 a.m.', 'The shop has been growing for three years. Now the start page takes **nine seconds**, and at the end of the month everything stands still. The last developer said that one needed “a bigger server, for 90,000 a month”. You have three days.', table(['Table', 'Rows'], ['customers', '80,000'], ['orders', '2,000,000'], ['lines', '7,000,000'], ['products', '12,000'])),
    order('What do you do first?', ['Measure: which page, which query?', 'Look at the plan of the slowest one', 'Change **one** thing', 'Measure again'], 'If you change five things at once, you will never know which one helped.'),
    note('The first suspect', 'The page “My orders” takes four seconds.', sql('cafe', 'EXPLAIN QUERY PLAN\nSELECT id, day, total FROM orders\nWHERE staff_id = 4\nORDER BY id DESC LIMIT 10;'), '(Here with the small database. In the shop it is customer_id, with two million rows.)'),
    pick('What does the plan tell you?', ['It reads all orders to find those of one customer', 'It uses an index', 'It sorts wrongly', 'It is perfect'], 'SCAN. Two million rows for ten hits. Nobody has put an index on the foreign key.'),
    fillsql('The cure, in one line.', 'cafe', 'CREATE INDEX i ON orders([[staff_id|total]]);\n\nEXPLAIN QUERY PLAN\nSELECT id, day, total FROM orders\nWHERE staff_id = 4 ORDER BY id DESC LIMIT 10;', 'From SCAN to SEARCH. From four seconds to three milliseconds.'),
    note('The second suspect', 'The start page shows 60 products with the name of their category. In the log of the database, 61 queries appear for each visitor.'),
    pick('What is this, and what helps?', ['N+1, one JOIN helps', 'A missing index, CREATE INDEX helps', 'A deadlock, trying again helps', 'An attack, a firewall helps'], 'A loop in the program that asks for each product separately.'),
    fillsql('One question instead of 61. Here: each order with the name of its branch.', 'cafe', 'SELECT o.id, b.name, o.total\nFROM orders o\nJOIN branches b ON b.id = [[o.branch_id|o.id]]\nLIMIT 4;', 'All in one go. The program gets finished rows.'),
    note('The third suspect', 'On the start page it says “Already 1,948,221 satisfied orders!” The number is counted anew for **each** visitor: `SELECT COUNT(*) FROM orders`. 800 ms each time.'),
    pick('What do you suggest?', ['Count once an hour, and store the number', 'A better index', 'A bigger server', 'Count only on weekends'], 'Nobody minds if it is an hour old. Ask such a question of every number on every page.'),
    note('The end of the month', 'On the 30th, the bookkeeper runs a report over all orders. As long as it runs, the shop is slow for everybody.'),
    pick('What helps?', ['The report reads from a replica', 'Forbid the report', 'Run it faster by pressing twice', 'More indexes on the shop’s tables'], 'She gets her own copy to calculate on. And while you are at it: a materialized view, refreshed at night.'),
    note('Something is wrong with the stock', 'Sometimes one product more is sold than there was. You find this in the code:', raw('js', `const p = await db.query("SELECT stock FROM products WHERE id = ?", [id]);
if (p.stock > 0) {
  await db.query("UPDATE products SET stock = ? WHERE id = ?", [p.stock - 1, id]);
  await db.query("INSERT INTO orders ...");
}`)),
    pick('What goes wrong?', ['Two buyers read the same stock at the same time: lost update', 'The index is missing', 'It is SQL injection', 'The stock is a text'], 'On a normal day it never happens. At the sale on 11.11. it happened 40 times.'),
    fillraw('Safe, also on 11.11.', 'js', `await db.transaction(async (tx) => {
  const done = await tx.query(
    "UPDATE products SET stock = [[stock - 1|?]] WHERE id = ? AND [[stock > 0|id > 0]]", [id]);
  if (done.changes === [[0|1]]) throw new Error("sold out");
  await tx.query("INSERT INTO orders ...");
});`, 'Everything in one step, and the number of changed rows says if you got one. In a transaction, so that stock and order always fit together.'),
    pick('While searching you find: the app logs in as administrator, and the search field builds its SQL out of texts. What now?', ['Tell the owner today, placeholders at once, then a user with fewer rights', 'Not my job', 'Write it on the list for next year', 'Try out what one can delete with it'], 'You were called because of the speed. But if the house is on fire while you repair the window, you say so.'),
    value('Before: 9,000 ms. After: 120 ms. How many times faster?', 75, '9,000 / 120. With three indexes, one JOIN and one stored number.'),
    pick('Friday. The boss asks: “And the server for 90,000 a month?” What do you say?', ['“We do not need it. But here are three things that we should watch.”', '“Order it anyway.”', '“You are right, I was only lucky.”', '“Ask the last developer.”'], '90,000 × 12 = more than a million a year. Whoever can read a plan is worth a lot.'),
    match('What was the disease?', { 'SCAN over two million rows': 'missing index', '61 queries for one page': 'N+1', 'Counting anew for each visitor': 'missing cache', 'One sold too many': 'race condition' }, 'With these four you will solve most of the problems of your first five years.'),
  ),
];
