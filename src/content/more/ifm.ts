import { careful, further, key, list, match, note, order, pick, raw, sort, sql, table, value, type More } from '../types.ts';

export default {
  1: further([
    note(
      'What goes wrong in a spreadsheet',
      table(['Customer', 'Barangay', 'Item'], ['Nena', 'San Roque', 'rice'], ['Nena', 'S. Roque', 'soap'], ['nena', 'San Roque', 'oil']),
      'Is that one Nena or three? The sheet accepts anything. A database can **refuse** wrong data: a column must be a number, a customer must exist, a number must not repeat.',
      list('many people writing at once', 'facts stored once and used everywhere', 'questions over millions of rows', 'rules that nobody can forget'),
    ),
    pick('Why is the same barangay spelled two ways a problem?', ['Searching and counting miss some rows', 'It uses more colors', 'The file cannot be saved', 'It is not a problem'], 'A computer sees two different places.'),
    note(
      'Words of a relational database',
      table(['Word', 'In a sheet'], ['table', 'one sheet with one topic'], ['row (record)', 'one thing'], ['column (field)', 'one fact about it'], ['key', 'the column that identifies a row']),
      'The system that keeps the data is the **DBMS**: MySQL, PostgreSQL, SQLite. Your program sends it questions in **SQL** and it answers. The same questions work, with small differences, in all of them.',
      key('One table, one kind of thing.'),
    ),
    match('Word and meaning', { 'table': 'all things of one kind', 'row': 'one of them', 'column': 'one fact about each' }, 'The three basic words.'),
  ], pick('Which of these is a DBMS?', ['PostgreSQL', 'HTML', 'PNG', 'Bluetooth'], 'It stores and answers queries.')),

  2: further([
    note(
      'Finding the things',
      'Listen to the description and underline the **nouns** (candidate entities) and the **verbs** (candidate relationships).',
      '“A **student** borrows **books**. Each book has one or more **authors**.”',
      table(['Found', 'It is'], ['student', 'an entity'], ['book', 'an entity'], ['author', 'an entity'], ['borrows', 'a relationship'], ['name of a student', 'an attribute, not an entity']),
      'A noun that has no facts of its own is usually an attribute. A “color” of a shirt is a column, unless you need to store things about each color.',
    ),
    sort('Entity or attribute?', { 'entity': ['Doctor', 'Appointment'], 'attribute': ['birth date', 'phone number'] }, 'Things with their own facts are entities.'),
    note(
      'Ask in both directions',
      'For each relationship ask two questions.',
      table(['Question', 'Answer'], ['How many sections can one student join?', 'many'], ['How many students can one section have?', 'many'], ['So it is', 'many to many']),
      'A many to many becomes a table of its own, here **Enrollment**, and it often has facts of its own: the date, the grade. Those belong to neither side alone.',
      key('A grade belongs to the pair of student and subject.'),
    ),
    pick('Where is the grade stored?', ['In the enrollment table', 'In the student table', 'In the subject table', 'Nowhere'], 'It depends on both.'),
  ]),

  3: further([
    note(
      'Weak entities and attributes with parts',
      list('a **weak entity** cannot be identified alone: line 1 of an order means nothing without the order', 'a **composite** attribute has parts: name = first + last', 'a **derived** attribute is calculated: age from birth date', 'a **multivalued** attribute has several values: phone numbers'),
      'Do not store what you can calculate. An age that is stored is wrong within a year; a birth date stays true.',
      careful('A multivalued attribute becomes a table of its own, not one column with commas.'),
    ),
    pick('Which should not be stored?', ['Age, when the birth date is stored', 'Birth date', 'Last name', 'Student number'], 'It can be calculated and it changes.'),
    note(
      'Checking your drawing',
      list('does every entity have a key?', 'does every relationship have a number at both ends?', 'can you read each line as a true sentence, both ways?', 'can the diagram answer the questions the owner asked?'),
      'Try the last one for real: take a question such as “Who bought on Monday?” and walk along the lines with your finger. If you cannot get from the start to the answer, something is missing.',
      key('A diagram is finished when the owner agrees with its sentences.'),
    ),
    order('Bring the design steps in order.', ['Collect the requirements', 'Name entities and relationships', 'Draw the diagram', 'Turn it into tables'], 'Understand before building.'),
  ], match('Kind of attribute', { 'age': 'derived', 'full address': 'composite', 'several emails': 'multivalued' }, 'Each is handled differently.')),

  4: further([
    note(
      'Writing the rules in SQL',
      raw('sql', "CREATE TABLE students (\n  id     INTEGER PRIMARY KEY,\n  email  TEXT NOT NULL UNIQUE,\n  year   INTEGER CHECK (year BETWEEN 1 AND 4),\n  city   TEXT DEFAULT 'Manila'\n);"),
      table(['Rule', 'Refuses'], ['NOT NULL', 'a missing value'], ['UNIQUE', 'a second equal value'], ['CHECK', 'a value outside the condition'], ['DEFAULT', 'nothing: it fills the gap']),
      'A rule in the database holds for every program that writes, today and next year. A rule only in your screen can be walked around.',
    ),
    match('Rule and effect', { 'NOT NULL': 'must be given', 'UNIQUE': 'no two alike', 'CHECK': 'must meet a condition' }, 'Constraints guard the data.'),
    note(
      'What happens to the children?',
      'A sale points to a customer. What if the customer is deleted?',
      table(['ON DELETE', 'Effect'], ['RESTRICT', 'the delete is refused'], ['CASCADE', 'the sales are deleted too'], ['SET NULL', 'the sales stay, with no customer']),
      careful('CASCADE is convenient and dangerous: one delete can remove years of records.'),
      key('Choose it on purpose, per relationship.'),
    ),
    pick('The shop must keep its sales even if a customer is removed. Which?', ['SET NULL', 'CASCADE', 'No foreign key at all', 'Delete sales first'], 'The history stays, the link is emptied.'),
  ]),

  5: further([
    note(
      'Run these',
      'This question runs for real on the store database.',
      sql('store', 'SELECT name, price FROM products ORDER BY price DESC LIMIT 3;'),
      '`ORDER BY … DESC` puts the biggest first, and `LIMIT 3` keeps three. Without an ORDER BY, the database may return rows in any order it likes, so “the first three” would mean nothing.',
      key('No ORDER BY, no promised order.'),
    ),
    pick('Which gives the cheapest product?', ['SELECT name FROM products ORDER BY price LIMIT 1;', 'SELECT name FROM products LIMIT 1;', 'SELECT MIN FROM products;', 'SELECT name FROM products ORDER BY name LIMIT 1;'], 'Sort by price upward and keep one.'),
    note(
      'Calculations and names',
      sql('store', 'SELECT name, price, stock, price * stock AS worth FROM products ORDER BY worth DESC;'),
      '`AS` names the new column. The calculation exists only in the answer; nothing in the table changes.',
      list('`+ - * /` work on numbers', '`||` joins texts in standard SQL', '`ROUND(x, 2)` keeps two decimals'),
    ),
    value('Shampoo sachet costs 8 with 200 in stock. What is its worth?', 1600, '8 × 200.'),
  ], pick('Which word removes repeated rows from an answer?', ['DISTINCT', 'ONLY', 'SINGLE', 'UNIQUE ALL'], 'SELECT DISTINCT.')),

  6: further([
    note(
      'AND before OR',
      sql('store', "SELECT name, kind, stock FROM products WHERE (kind = 'Food' OR kind = 'Drinks') AND stock < 100;"),
      'Without the brackets it would mean: all Food, **or** Drinks with little stock. AND binds more tightly than OR, just as × before +.',
      table(['Written', 'Read as'], ['A OR B AND C', 'A OR (B AND C)'], ['(A OR B) AND C', 'what you probably meant']),
      careful('Use brackets whenever AND and OR meet.'),
    ),
    pick('`a OR b AND c` means…', ['a OR (b AND c)', '(a OR b) AND c', '(a AND b) OR c', 'an error'], 'AND first.'),
    note(
      'Patterns, lists and ranges',
      sql('store', "SELECT name FROM products WHERE name LIKE 'S%' OR price BETWEEN 9 AND 12;"),
      table(['Test', 'Means'], ["LIKE 'S%'", 'starts with S'], ["LIKE '%o'", 'ends with o'], ['IN (1, 3)', 'one of these'], ['BETWEEN 9 AND 12', '9, 12 and between'], ['IS NULL', 'no value']),
      '`= NULL` is never true, not even for an empty value. NULL means **unknown**, and an unknown is not equal to anything.',
    ),
    pick('How do you find customers without a barangay?', ['WHERE barangay IS NULL', 'WHERE barangay = NULL', "WHERE barangay = 'none'", 'WHERE NOT barangay'], 'Only IS NULL tests for a missing value.'),
  ]),

  7: further([
    note(
      'Count what?',
      sql('school', 'SELECT COUNT(*) AS all_rows, COUNT(grade) AS with_grade, AVG(grade) AS average FROM grades;'),
      '`COUNT(*)` counts rows. `COUNT(grade)` counts only rows where a grade **exists**. `AVG` also ignores NULL, which may or may not be what you want: a missing grade is not a zero.',
      table(['Function', 'Gives'], ['COUNT', 'how many'], ['SUM', 'the total'], ['AVG', 'the mean'], ['MIN, MAX', 'smallest, largest']),
    ),
    value('A column holds 2, 4, NULL and 6. What is COUNT of that column?', 3, 'NULL is not counted.'),
    note(
      'Text and date tools',
      sql('school', "SELECT UPPER(name) AS big, LENGTH(name) AS letters, COALESCE(city, 'unknown') AS city FROM students;"),
      '`COALESCE` returns the first value that is not NULL, handy for showing something readable instead of an empty cell.',
      key('A function in SELECT works row by row; an aggregate squeezes many rows into one.'),
      careful('You cannot mix a plain column and an aggregate without saying how to group.'),
    ),
    pick('What does COALESCE(NULL, 5) give?', ['5', 'NULL', '0', 'an error'], 'The first value that is not NULL.'),
  ]),

  8: further([
    note(
      'Watch the grouping',
      sql('store', 'SELECT kind, COUNT(*) AS items, SUM(stock) AS pieces FROM products GROUP BY kind ORDER BY pieces DESC;'),
      'The database first sorts the rows into one drawer per `kind`, then calculates for each drawer. Every column in SELECT must be either the grouping column or an aggregate, or the answer would not know which value to show.',
    ),
    pick('With GROUP BY kind, which may be selected plainly?', ['kind', 'name', 'price', 'id'], 'Only the grouped column has one value per drawer.'),
    note(
      'WHERE, then HAVING',
      sql('store', "SELECT kind, AVG(price) AS typical FROM products WHERE stock > 0 GROUP BY kind HAVING COUNT(*) >= 2;"),
      table(['Step', 'Clause'], ['1', 'FROM: take the table'], ['2', 'WHERE: drop rows'], ['3', 'GROUP BY: make drawers'], ['4', 'HAVING: drop drawers'], ['5', 'SELECT, ORDER BY']),
      key('WHERE filters rows before grouping; HAVING filters groups after.'),
    ),
    order('Bring the clauses in the order the database works.', ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY'], 'Rows first, then groups, then the order.'),
  ]),

  9: further([
    note(
      'JOIN or LEFT JOIN',
      sql('store', 'SELECT sales.id, customers.name FROM sales LEFT JOIN customers ON customers.id = sales.customer_id;'),
      'One sale has no customer. A plain `JOIN` would drop it, because nothing matches. `LEFT JOIN` keeps every row of the left table and writes NULL where there is no partner.',
      table(['Join', 'Keeps'], ['JOIN', 'only matching pairs'], ['LEFT JOIN', 'all of the left, matched or not']),
    ),
    pick('You need every customer, also those who never bought. What do you write?', ['customers LEFT JOIN sales', 'customers JOIN sales', 'sales JOIN customers', 'only sales'], 'The left side keeps everyone.'),
    note(
      'Finding what is missing',
      sql('store', 'SELECT customers.name FROM customers LEFT JOIN sales ON sales.customer_id = customers.id WHERE sales.id IS NULL;'),
      'Keep everybody, then show only those for whom no partner was found. This pattern answers “who has not paid”, “which product was never sold”, “which student has no grade”.',
      key('LEFT JOIN plus IS NULL finds the ones without.'),
    ),
    pick('What does the query above show?', ['Customers who never bought', 'All sales', 'Customers with most sales', 'Sales without money'], 'Their sales side is empty.'),
  ]),

  10: further([
    note(
      'Look first, then change',
      raw('sql', "SELECT * FROM products WHERE kind = 'Drinks';\n\nBEGIN;\nUPDATE products SET price = price + 2 WHERE kind = 'Drinks';\nSELECT * FROM products WHERE kind = 'Drinks';\nCOMMIT;  -- or ROLLBACK;"),
      'First run the condition as a SELECT and read which rows it hits. Then change inside a **transaction**: nothing is final until COMMIT, and ROLLBACK undoes it all.',
      careful('UPDATE or DELETE without WHERE hits every row. The database will not ask “are you sure?”'),
    ),
    order('Change prices safely.', ['SELECT with the condition', 'BEGIN', 'UPDATE', 'Check the result', 'COMMIT'], 'Look, change, verify, keep.'),
    note(
      'Never paste user text into SQL',
      raw('js', "// dangerous\ndb.query(\"SELECT * FROM users WHERE name = '\" + name + \"'\");\n// safe\ndb.query('SELECT * FROM users WHERE name = ?', [name]);"),
      "If someone types `' OR '1'='1` into the first version, the condition becomes true for every user. This is **SQL injection**. With a placeholder the text is only ever treated as a value.",
      key('Values go in as parameters, never by gluing strings.'),
    ),
    pick('Which protects against SQL injection?', ['Placeholders with parameters', 'Longer table names', 'Capital letters in SQL', 'Hiding the form'], 'The data cannot become code.'),
  ]),

  11: further([
    note(
      'Three troubles of one big table',
      table(['Anomaly', 'Example'], ['insert', 'cannot add a new product until someone buys it'], ['update', 'change a phone in 40 rows, miss one'], ['delete', 'remove the last order and the customer is gone']),
      'All three come from the same cause: **one fact stored in many places**, or two kinds of things living in one row. Splitting the table gives every fact one home.',
    ),
    match('Which anomaly?', { 'a new course cannot be saved without a student': 'insert', 'two addresses for one person': 'update', 'deleting a sale loses the product': 'delete' }, 'Each is a different damage.'),
    note(
      'Making 1NF',
      table(['id', 'name', 'phones'], ['1', 'Ana', '0917, 0918']),
      'One cell holds two values. Searching for a number now needs text tricks. Make a second table with one row per phone:',
      table(['student_id', 'phone'], ['1', '0917'], ['1', '0918']),
      key('First normal form: one value per cell, no repeating groups, rows identified by a key.'),
      careful('Columns phone1, phone2, phone3 are a repeating group in disguise.'),
    ),
    pick('Which breaks first normal form?', ['A cell with “red, blue”', 'A cell with 42', 'A column named city', 'A primary key'], 'Two values in one cell.'),
  ]),

  12: further([
    note(
      'Normalize one step at a time',
      'Table: **orders(order_no, product, qty, product_price, customer, customer_city)** with key (order_no, product).',
      table(['Step', 'Problem', 'Move out'], ['2NF', 'customer depends on order_no only', 'orders(order_no, customer, city)'], ['2NF', 'price depends on product only', 'products(product, price)'], ['3NF', 'city depends on customer', 'customers(customer, city)']),
      'What stays: lines(order_no, product, qty). Quantity is the only fact that needs both parts of the key.',
    ),
    pick('Which fact depends on the whole key (order_no, product)?', ['qty', 'customer', 'customer_city', 'product_price'], 'How many of this product in this order.'),
    note(
      'Sometimes a copy is right',
      'An invoice must show the price **at the time of the sale**. So `unit_price` is stored in the order line, although the product table also has a price. These are two different facts: “price then” and “price now”.',
      'Reports over millions of rows may also keep ready totals for speed. That is **denormalization**: a choice made after measuring, with a plan for keeping the copy correct.',
      key('Normalize first. Break a rule only for a reason you can say aloud.'),
    ),
    pick('Why store the price in the order line?', ['It records the price at the time of sale', 'Joins are forbidden', 'It saves space', 'Products have no price'], 'Old invoices must not change.'),
  ]),
} satisfies More;
