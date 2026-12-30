/** Information Management: where data lives, and how to ask for it. */
import { person } from '../three/looks.ts';
import { careful, fillsql, graph, int, key, lab, lesson, list, match, note, one, order, pick, project, raw, said, sort, sql, steps, subject, table, trysql, value, type Maker } from './types.ts';
import more from './more/ifm.ts';

const counts: Maker = (r) => {
  const grades = Array.from({ length: 6 }, () => (r() < 0.25 ? null : one(r, [1, 2, 3, 4])));
  const real = grades.filter((g): g is 1 | 2 | 3 | 4 => g !== null);
  if (real.length < 3 || real.length === 6) return counts(r);
  return value(`A column has the values ${grades.map((g) => g ?? 'NULL').join(', ')}. What does \`COUNT(grade)\` give?`, real.length, `COUNT(column) skips NULL. COUNT(*) would give 6.`);
};
const joined: Maker = (r) => {
  const [a, b] = [int(r, 2, 6), int(r, 2, 6)];
  return value(`Table A has ${a} rows, table B has ${b}. You join them and forget the ON. How many rows come out?`, a * b, `Each with each: ${a} × ${b} = ${a * b}.`);
};

export default subject(
  'ifm',
  {
    look: person('#c58a63', '#3a2a26', 'bun', 'terno', '#1f78b4', ['earrings'], 0),
    name: 'Ma’am Selina Talaan',
    about: 'Has a table for everything. Even her grocery list has a primary key.',
    hello: 'Everybody has data. In notebooks, in heads, in seventeen Excel files called final. After this subject you will know where it belongs, and how to get it out again in one sentence.',
  },
  [
    lesson(
      'Why not a spreadsheet?',
      'explain what a database can do that a file cannot',
      [
        note(
          'It starts with a spreadsheet',
          'A small store writes down its sales in a spreadsheet. That works beautifully, for three months.',
          table(['Day', 'Customer', 'Phone', 'Bought'], ['June 1', 'Aling Nena', '0917…21', 'rice'], ['June 2', 'Aling Nena', '0917…21', 'eggs'], ['June 3', 'aling nena', '0917…12', 'rice']),
          list('Her phone number stands there three times, and once it is wrong. Which one is right?', 'Is “aling nena” the same person?', 'Two people have the file open at the same time. Whoever saves last wins', 'Everybody who may see the sales also sees all phone numbers'),
        ),
        note(
          'Data and information',
          '**Data** is what you have: 38, 39, 40. **Information** is what it says to somebody: the fever is rising. In between there is a question. This whole subject is about storing data in such a way that you can ask **any** question later, also one that nobody has thought of yet.',
          key('A good database does not answer one question. It answers the ones that come next year.'),
        ),
        pick('The owner asks: “Who bought rice in June but not in July?” What does she want?', ['Information', 'Data', 'A bigger file', 'A backup'], 'The data has been there all the time. The question turns it into information.'),
        note(
          'The butler',
          'A **database** is an ordered collection of data. The program that takes care of it is the **DBMS**, the database management system. Nobody touches the files directly, everybody asks the butler.',
          graph([['a', 'Cash register', 0, 0], ['b', 'Web shop', 1, 0], ['c', 'Report', 2, 0], ['d', 'DBMS', 1, 1, 'blue'], ['e', 'Data', 1, 2, 'db']], [['a', 'd', '', 'both'], ['b', 'd', '', 'both'], ['c', 'd', '', 'both'], ['d', 'e', '', 'both']]),
          table(['The butler takes care that', ''], ['two do not write over each other', 'transactions'], ['nonsense does not get in', 'rules: no price below 0'], ['only the right ones see it', 'rights'], ['nothing is lost', 'log and backup'], ['it is found quickly', 'indexes']),
          'Known butlers: PostgreSQL, MySQL, SQL Server, Oracle, SQLite. The last one is so small that it sits inside of this app. In the next classes you will ask it real questions.',
        ),
        match('Which problem does it solve?', { 'Two cashiers sell the last item': 'transactions', 'Somebody types “twelve” as a price': 'rules', 'The intern should not see salaries': 'rights', 'Power failure while saving': 'log and backup' }, 'Try to build all four with a text file. Then you know what a DBMS is worth.'),
        sort('Spreadsheet or database?', { 'A spreadsheet is fine': ['Your budget for this month', 'Guest list for a birthday', 'Try out a calculation quickly'], 'A database': ['Enrollment of a school', 'Orders of an online shop', 'Ten people who write at the same time'] }, 'As soon as several people write, things belong together, or mistakes are expensive: a database.'),
        note(
          'Relational',
          'Most databases store everything in **tables** that point at each other. The idea comes from Edgar Codd, 1970. It is older than most of your professors’ cars, and still the best one we have.',
          'The language for it is called **SQL**, Structured Query Language. You say **what** you want, not **how** to find it. The database works out the how. That is new for you: no loops, no variables. Only a wish.',
        ),
        pick('What is different about SQL compared with Java or Python?', ['You describe the result, not the steps', 'It only works on Windows', 'It has more brackets', 'It is only for administrators'], '“Give me all customers from San Roque.” Not: “Take the first row, check, take the next …”'),
      ],
      ['A DBMS takes care of data for many users at once.', 'Data becomes information through a question.', 'Transactions, rules, rights, backup, indexes: that is what a file cannot do.', 'In SQL you say what you want, not how to find it.'],
      [
        pick('What does DBMS stand for?', ['Database management system', 'Data backup made simple', 'Digital book of many sheets', 'Database made in SQL'], 'The program, not the data.'),
        pick('What is a danger when several people work with one spreadsheet file?', ['The last one who saves overwrites the others', 'It becomes too colorful', 'It gets faster', 'The computer locks up'], 'And nobody notices.'),
      ],
    ),

    lesson(
      'Things and how they belong together',
      'find entities, attributes and relationships in what a customer tells you',
      [
        note(
          'First understand, then build',
          'Before you make tables, you have to understand the world that they are supposed to describe. For that there are three words:',
          table(['Word', 'Means', 'Example'], ['**Entity**', 'a thing that you want to know something about', 'Customer, Product'], ['**Attribute**', 'what you want to know', 'name, price'], ['**Relationship**', 'how two things belong together', 'a customer **buys** products']),
          'You have done the same in OOP: nouns and verbs. Entities are like classes, only without methods.',
        ),
        sort('A library. What is it?', { Entity: ['Book', 'Member', 'Loan'], Attribute: ['Title', 'Date of birth', 'Due date'] }, 'Is “Loan” a thing? Yes. It has a date of its own and a due date. Whatever has attributes of its own is an entity.'),
        note(
          'How many of each?',
          'The most important question about every relationship:',
          table(['Kind', 'Example'], ['**1 to 1**', 'a country has one capital, a city is the capital of one country'], ['**1 to many**', 'a barangay has many households, a household lies in one barangay'], ['**many to many**', 'a student takes many subjects, a subject has many students']),
          'Always ask in **both directions**, with whole sentences: “Can one customer have several orders? Can one order have several customers?”',
          key('One question from the left, one from the right. Only then do you know what kind it is.'),
        ),
        match('What kind of relationship is it?', { 'Author and book, also books by two authors': 'many to many', 'Mother and child': '1 to many', 'Person and passport number': '1 to 1', 'Song and playlist': 'also many to many' }, 'One song is in many playlists, one playlist has many songs.'),
        note(
          'Many to many needs somebody in between',
          'A table cell holds **one** value. So where do you write down that Ana takes three subjects? And where is her grade? It belongs neither to Ana nor to the subject. It belongs to **both together**.',
          graph([['s', 'Student', 0, 0, 'blue'], ['e', 'Enrollment---grade\nsemester', 0, 1, 'gold'], ['c', 'Subject', 0, 2, 'blue']], [['s', 'e', '1 to many', 'none'], ['e', 'c', 'many to 1', 'none']], 'One many-to-many becomes two one-to-many'),
          'The thing in between often has a good name of its own: enrollment, order line, membership, booking. If you find the name, you have understood it.',
        ),
        pick('Doctors treat patients. A patient can go to several doctors. Where do you write down the date of a visit?', ['In an entity of its own: Visit', 'At the patient', 'At the doctor', 'In the name'], 'A visit belongs to exactly one doctor and one patient, and has a date and a diagnosis.'),
        note(
          'Listen well',
          'This is how a customer talks:',
          said('“We rent out rooms. Every room has a number and a price. A tenant signs a contract for a room, sometimes two tenants share one. They pay every month, some of them in two parts. And I need to know who still owes me something.”'),
          steps('Mark the nouns: room, tenant, contract, payment', 'Mark what belongs to them: number, price, date, amount', 'Mark the verbs: signs, shares, pays', 'Write down your **questions**: Can a tenant move to another room? What happens with old contracts?'),
          'The questions are worth more than the drawing.',
        ),
        order('How do you go about it?', ['Listen, and write down sentences', 'Find the entities', 'Add the attributes', 'Clarify the relationships in both directions', 'Go back with questions'], 'If you begin with tables, you build what you know already, not what they need.'),
        pick('“Who still owes me something?” Do you store the debt as an attribute?', ['No, it can be calculated from the contract and the payments', 'Yes, at the tenant', 'Yes, at the room', 'Yes, in a notebook'], 'What can be calculated is not stored. Otherwise one day the calculated and the stored value say different things, and nobody knows which one is right.'),
        value('A school: 5 students, each takes 4 subjects. How many rows does the table Enrollment have?', 20, 'One row for each pair: 5 × 4.'),
      ],
      ['Entity: the thing. Attribute: what you know about it. Relationship: how they belong together.', 'Ask about the number in both directions.', 'Many to many becomes a thing of its own in between.', 'What can be calculated is not stored.'],
      [
        pick('What kind of relationship is “customer places orders”?', ['1 to many', 'Many to many', '1 to 1', 'None'], 'One customer, many orders. One order, one customer.'),
        pick('How do you solve many to many?', ['With an additional entity in between', 'With a longer cell', 'With two databases', 'Not at all'], 'Each row in it is one pair.'),
      ],
    ),

    lesson(
      'Drawing it',
      'read and draw an ER diagram with crow’s feet',
      [
        note(
          'The picture that everybody understands',
          'An **ER diagram** shows entities as boxes and relationships as lines. At the end of each line there is a sign for “how many”. The most common one looks like a bird’s foot, so it is called **crow’s foot**.',
          raw('txt', `--|--     exactly one
--o|--    none or one
--|<--    one or many
--o<--    none, one or many`),
          graph([['c', 'CUSTOMER---id 🔑\nname\nbarangay', 0, 0, 'blue'], ['s', 'SALE---id 🔑\nday\ncustomer_id', 0, 1]], [['c', 's', 'one  –  none or many', 'none']], 'A customer can have any number of sales. A sale has one customer'),
        ),
        note(
          'Reading it aloud',
          'You read from one box to the other, and look at the sign at the **far** end.',
          table(['Read', 'Sentence'], ['from left to right', '“One customer has **none, one or many** sales.”'], ['from right to left', '“One sale has **exactly one** customer.”']),
          'If you can say both sentences to the owner, and she nods both times, the line is right.',
        ),
        pick('Between SUBJECT and TEACHER: at TEACHER there is “exactly one”, at SUBJECT “one or many”. What does it say?', ['A subject has exactly one teacher, a teacher has at least one subject', 'A subject has many teachers', 'A teacher has exactly one subject', 'Teachers do not need subjects'], 'You always look at the far end.'),
        note(
          'The store, complete',
          graph(
            [['c', 'CUSTOMER---id 🔑, name', 0, 0, 'blue'], ['s', 'SALE---id 🔑, day', 0, 1, 'blue'], ['l', 'LINE---qty', 0, 2, 'gold'], ['p', 'PRODUCT---id 🔑, name, price', 0, 3, 'blue']],
            [['c', 's', '1 : n', 'none'], ['s', 'l', '1 : n', 'none'], ['l', 'p', 'n : 1', 'none']],
            'You will work with exactly this database',
          ),
          'A sale has several products, a product is in many sales: many to many. So there is LINE in between, with the quantity. This little pattern, order and order lines, is in every shop system of the world.',
        ),
        match('Which sentence belongs to it?', { 'CUSTOMER 1 : n SALE': 'One customer can come often', 'SALE 1 : n LINE': 'A receipt has several lines', 'PRODUCT 1 : n LINE': 'One product is on many receipts' }, 'Three lines, three sentences. If a sentence sounds wrong, the line is wrong.'),
        note(
          'What must be there, what may be missing?',
          'Can there be a sale without a customer? In a sari-sari store yes: somebody buys a candy and leaves. So: none or one customer. In an online shop no: where should it be sent?',
          'The little circle in the drawing decides if the program will later say “Please log in first”. It is a decision of the business, not of the programmer.',
          careful('Never decide such things alone at your desk. Ask. “Can it happen that …?” is the best sentence of the whole job.'),
        ),
        sort('Must, or may?', { 'Must be there': ['A line without a product makes no sense', 'A payment without a contract makes no sense'], 'May be missing': ['The middle name of a person', 'The customer at a cash register', 'The date of return of a book that is still on loan'] }, 'In the table this becomes NOT NULL, or not.'),
        order('Draw an ER diagram for a clinic.', ['Boxes for patient, doctor and visit', 'Attributes into the boxes', 'Lines between them', 'Signs at the ends of the lines', 'Read all sentences aloud to the doctor'], 'The last step finds more mistakes than all the others together.'),
        pick('What is the difference between an ER diagram and a class diagram?', ['ER shows only data, class diagrams also methods', 'ER is only for Windows', 'Class diagrams have no lines', 'There is none'], 'Data has no behavior. In the database it lies there quietly, and waits for questions.'),
      ],
      ['Boxes are entities, lines are relationships, signs say how many.', 'Read each line in both directions, and look at the far end.', 'Order and order lines: this pattern is everywhere.', 'Whether something may be missing is decided by the business. Ask.'],
      [
        pick('What does a crow’s foot at the end of a line mean?', ['Many', 'Exactly one', 'None', 'Deleted'], 'Several toes, several things.'),
        pick('A line between PATIENT and VISIT: at VISIT “none or many”. What does it say?', ['A patient can also have no visit yet', 'A visit has many patients', 'Every patient has at least one visit', 'Visits can be deleted'], 'The circle stands for zero.'),
      ],
    ),

    lesson(
      'Tables, keys, rules',
      'turn a drawing into tables that do not let any nonsense in',
      [
        note(
          'From the box to the table',
          'Every entity becomes a **table**, every attribute a **column**, every thing a **row**. And every column has a type.',
          raw('sql', `CREATE TABLE products (
  id     INTEGER PRIMARY KEY,
  name   TEXT NOT NULL,
  price  REAL NOT NULL CHECK (price >= 0),
  stock  INTEGER DEFAULT 0
);`),
          table(['Type', 'For'], ['INTEGER', 'whole numbers'], ['DECIMAL(10,2)', '**money**. Never FLOAT, you know why: 0.1 + 0.2'], ['VARCHAR(100), TEXT', 'texts'], ['DATE, TIMESTAMP', 'a day, a moment'], ['BOOLEAN', 'yes or no']),
          'SQLite, which you use here, is relaxed with types. The others are strict.',
        ),
        note(
          'The primary key',
          'Every row needs something that makes it unmistakable: the **primary key**. Two people can have the same name and the same birthday. But not the same number.',
          list('It is **unique** and never empty', 'It never changes', 'It says nothing about the thing. A phone number is a bad key: people change it'),
          'Mostly you take an artificial number, 1, 2, 3, and let the database give it out.',
        ),
        pick('Which one is a good primary key for students?', ['The student number', 'The last name', 'The email address', 'The phone number'], 'Unique, always there, and does not change. Email addresses change with every new boyfriend.'),
        note(
          'The foreign key',
          'How does a sale know its customer? It writes down his **number**. A column that points to the primary key of another table is called a **foreign key**.',
          sql('store', 'SELECT * FROM sales;'),
          raw('sql', `CREATE TABLE sales (
  id           INTEGER PRIMARY KEY,
  customer_id  INTEGER REFERENCES customers(id),
  day          DATE NOT NULL
);`),
          'Sale 1 and sale 3 belong to customer 1. His name stands only **once** in the whole database, in his own row. If he changes it, it is changed everywhere.',
          key('In a 1-to-many relationship, the foreign key stands on the “many” side.'),
        ),
        pick('One author, many books. Where does the foreign key go?', ['Into books: author_id', 'Into authors: book_id', 'Into both', 'Into a third table'], 'An author has many books, that does not fit into one cell. But each book has exactly one author.'),
        note(
          'The butler says no',
          'What happens if you write down a sale for customer 99, who does not exist?',
          sql('store', "INSERT INTO sales VALUES (6, 99, '2026-06-04'); -- error"),
          'The database refuses. That is called **referential integrity**: no arrow into nothing. The same if you delete a customer who still has sales.',
          table(['Rule', 'Prevents'], ['`NOT NULL`', 'missing values'], ['`UNIQUE`', 'the same email twice'], ['`CHECK (price >= 0)`', 'nonsense'], ['`REFERENCES`', 'arrows into nothing'], ['`DEFAULT 0`', 'having to say what is obvious']),
        ),
        match('Which rule?', { 'Nobody may register twice with the same email': 'UNIQUE', 'Every student needs a name': 'NOT NULL', 'A grade lies between 1.0 and 4.0': 'CHECK', 'A grade belongs to a student who exists': 'REFER\u00adENCES' }, 'Your program checks these things as well. But programs come and go, and one day somebody writes directly into the database.'),
        note(
          'Two columns as a key',
          'In the table in between, the **pair** is the key: each product stands only once on each receipt.',
          raw('sql', `CREATE TABLE lines (
  sale_id     INTEGER REFERENCES sales(id),
  product_id  INTEGER REFERENCES products(id),
  qty         INTEGER NOT NULL,
  PRIMARY KEY (sale_id, product_id)
);`),
          'Sale 1 may have many products, product 1 may be in many sales. But (1, 1) exists only once. If somebody buys more of it, the quantity goes up.',
        ),
        order('In which order do you create the tables of the store?', ['customers and products', 'sales', 'lines'], 'First the ones that others point to. When deleting it is the other way round.'),
      ],
      ['Entity becomes table, attribute becomes column, thing becomes row.', 'Primary key: unique, never empty, never changes.', 'Foreign key: on the “many” side, points to the primary key of the other table.', 'NOT NULL, UNIQUE, CHECK, REFERENCES: the database watches, too.', 'Money is DECIMAL.'],
      [
        pick('What does a foreign key do?', ['It points to the primary key of another table', 'It encrypts the data', 'It is the key of a foreign country', 'It sorts the table'], 'And it takes care that the other end exists.'),
        pick('“Customer” and “Order”, 1 to many. Which column do you add?', ['customer_id in orders', 'order_id in customers', 'customer_name in orders', 'None'], 'On the many side.'),
        pick('Which type do you take for a price?', ['DECIMAL(10,2)', 'FLOAT', 'TEXT', 'BOOLEAN'], 'Exact to the centavo.'),
      ],
    ),

    lesson(
      'Asking',
      'get columns and rows out of a table with SELECT, sorted and without duplicates',
      [
        note(
          'The first question',
          'A question to a database is called a **query**. It nearly always begins with SELECT.',
          sql('store', 'SELECT name, price FROM products;'),
          'Read it like a sentence: **give me** name and price **from** the table products. The star means: all columns.',
          trysql('store', 'Your turn. Show the name and the stock of all products. Then try the star.', 'SELECT name, stock FROM products;'),
        ),
        fillsql('Show the name and the barangay of all customers.', 'store', 'SELECT name, [[barangay|id]] FROM [[customers|products]];', 'First the columns, then the table.'),
        note(
          'In order',
          'A table has no order. The database gives you the rows as it likes. If you want an order, you have to say so:',
          sql('store', 'SELECT name, price FROM products\nORDER BY price DESC\nLIMIT 3;'),
          table(['Word', 'Means'], ['`ORDER BY price`', 'from small to big'], ['`DESC`', 'descending: from big to small'], ['`LIMIT 3`', 'only the first three'], ['`ORDER BY kind, name`', 'first by kind, within it by name']),
          careful('LIMIT without ORDER BY gives you **any** three. Today these, tomorrow others.'),
        ),
        fillsql('The two products with the least stock.', 'store', 'SELECT name, stock FROM products\nORDER BY stock [[ASC|DESC]]\nLIMIT [[2|3]];', 'ASC is ascending. You can leave it out, it is the normal case.'),
        order('In which order do you write the parts?', ['SELECT', 'FROM', 'WHERE', 'ORDER BY', 'LIMIT'], 'WHERE comes in the next class. The order is fixed, the database is a stickler for grammar.'),
        note(
          'Calculating and naming',
          'You can calculate with columns, and give the result a name with AS.',
          sql('store', 'SELECT name, price * stock AS worth\nFROM products\nORDER BY worth DESC\nLIMIT 4;'),
          'The table has not changed. There is still no column called worth. It was only calculated for this answer.',
        ),
        fillsql('What would each product cost with 10% more?', 'store', 'SELECT name, price [[*|+]] 1.1 AS new_price\nFROM products LIMIT 3;', 'Times 1.1 is 10% more. + 1.1 would be one peso and ten centavos for everything.'),
        note(
          'Only once each',
          'Which kinds of products are there? Without DISTINCT, Food and Drinks come twice.',
          sql('store', 'SELECT DISTINCT kind FROM products\nORDER BY kind;'),
          'DISTINCT removes equal **rows** of the answer. If you need it all the time, you have probably forgotten a condition somewhere.',
        ),
        value('The students come from Manila, Pasay, Manila, Cebu, Davao, and one has no city. How many rows does `SELECT DISTINCT city` give?', 5, 'Manila, Pasay, Cebu, Davao, and NULL counts as one of its own.'),
        note('Play with it', 'Nothing can break. Every time you press the button, it begins with a fresh copy.', trysql('school', 'Show name, course and year of all students, the highest year first. Then only the first three.', 'SELECT name FROM students;')),
      ],
      ['SELECT columns FROM table.', 'Without ORDER BY there is no order.', 'DESC: from big to small. LIMIT: only the first ones.', 'AS gives a name, DISTINCT removes equal rows.', 'Asking never changes the table.'],
      [
        pick('What does the star in `SELECT *` mean?', ['All columns', 'All tables', 'Multiply', 'Very important'], 'Nice for looking around. In programs, name the columns that you need.'),
        fillsql('All cities, each one only once.', 'school', 'SELECT [[DISTINCT city|city]] FROM students\nORDER BY city;', 'Without DISTINCT, Manila comes twice.'),
        fillsql('The oldest years first, and within a year by name.', 'school', 'SELECT name, year FROM students\nORDER BY year [[DESC|ASC]], [[name|city]];', 'The second column only counts if the first one is equal.'),
      ],
    ),

    lesson(
      'Only the ones I want',
      'filter with WHERE, and handle NULL correctly',
      [
        note(
          'The condition',
          'WHERE keeps only the rows for which the condition is true.',
          sql('store', "SELECT name, price FROM products\nWHERE price < 20;"),
          table(['Sign', 'Means'], ['`=`', 'equal. Only **one** sign'], ['`<>` or `!=`', 'not equal'], ['`<  >  <=  >=`', 'as always'], ['`AND  OR  NOT`', 'as in logic, AND binds stronger']),
          "Texts stand in **single** quotes: `'Food'`. Double ones are for names of columns.",
        ),
        fillsql('All drinks for less than 20 pesos.', 'store', "SELECT name, price FROM products\nWHERE kind = [['Drinks'|'Food']]\n  [[AND|OR]] price < 20;", 'With OR, everything under 20 pesos would come as well, shampoo included.'),
        note(
          'Shorter ways to say it',
          table(['Long', 'Short'], ["kind = 'Food' OR kind = 'Drinks'", "kind IN ('Food', 'Drinks')"], ['price >= 10 AND price <= 30', 'price BETWEEN 10 AND 30'], ['begins with C', "name LIKE 'C%'"], ['has “can” in it', "name LIKE '%can%'"]),
          sql('store', "SELECT name, kind FROM products\nWHERE name LIKE '%c%'\n  AND kind IN ('Food', 'Drinks');"),
          'The % stands for anything, also for nothing. The _ stands for exactly one sign.',
        ),
        match('Which pattern?', { "LIKE 'A%'": 'begins with A', "LIKE '%son'": 'ends with son', "LIKE '%e%'": 'has an e somewhere', "LIKE '____'": 'exactly four letters' }, 'Patterns that begin with % are slow, because no index helps. Like a phone book in which you search for last letters.'),
        fillsql('All students whose last name begins with R. The name is written like “Ana Reyes”.', 'school', "SELECT name FROM students\nWHERE name LIKE [['% R%'|'R%']];", 'A blank, then R. With R% you would look for first names.'),
        note(
          'Nothing is not zero',
          'Franz has no city. In the table it says **NULL**: unknown. That is not 0, not an empty text, not “no”. It is a big question mark. And with a question mark you cannot compare.',
          sql('school', 'SELECT name FROM students\nWHERE city = NULL;'),
          'Nobody! Is “unknown” equal to “unknown”? Unknown. So it is not true, and the row is left out. For NULL there are special words:',
          sql('school', 'SELECT name FROM students\nWHERE city IS NULL;'),
          key('Compare NULL only with IS NULL and IS NOT NULL.'),
        ),
        pick('6 students, 2 are from Manila, 1 has no city. How many does `WHERE city <> \'Manila\'` find?', ['3', '4', '2', '6'], 'Franz is missing! Is his unknown city different from Manila? Unknown. If you want him as well: OR city IS NULL.'),
        note(
          'Brackets',
          'You know it from Discrete Structures: AND is done before OR.',
          sql('store', "SELECT name, price FROM products\nWHERE (kind = 'Food' OR kind = 'Care')\n  AND price < 20;"),
          'Without the brackets it would mean: all food, no matter how expensive, and care products under 20. The sardines for 26 would be in it.',
        ),
        fillsql('Products that are sold out, or nearly (less than 40), but no load cards.', 'store', "SELECT name, stock FROM products\nWHERE stock [[<|>]] 40\n  AND kind [[<>|=]] 'Load';", 'Small stock, and not of the kind Load.'),
        note('Your turn', trysql('store', 'All products between 10 and 30 pesos. Then only those that have an “s” somewhere in the name.', 'SELECT name, price FROM products\nWHERE price < 30;'), 'If you get stuck: BETWEEN for the first one, AND with LIKE for the second one.'),
      ],
      ['WHERE keeps rows for which the condition is true.', 'IN for a list, BETWEEN for a range, LIKE for patterns with %.', 'NULL means unknown. Only IS NULL and IS NOT NULL.', '`<>` also leaves out the unknown ones.', 'Brackets, if AND and OR come together.'],
      [
        fillsql('All students of the first or second year who study BSIT.', 'school', "SELECT name, year FROM students\nWHERE year [[IN (1, 2)|= 2]]\n  AND course = 'BSIT';", 'IN takes a list.'),
        pick('How do you find rows without a grade?', ['WHERE grade IS NULL', 'WHERE grade = NULL', 'WHERE grade = 0', "WHERE grade = ''"], 'With = NULL the answer is always empty.'),
        pick("What does LIKE 'Ma%' find?", ['Manila, Mandaluyong, Ma', 'Only Ma', 'Cama', 'manila only'], 'Begins with Ma, and then anything, also nothing.'),
      ],
    ),

    lesson(
      'Counting and calculating',
      'answer questions like “how many”, “how much” and “on average”',
      [
        note(
          'Many rows, one number',
          'Until now each row gave a row. **Aggregate functions** take many and make one out of them.',
          sql('store', 'SELECT COUNT(*) AS products,\n       MAX(price) AS dearest,\n       SUM(stock) AS pieces\nFROM products;'),
          table(['Function', 'Gives'], ['`COUNT(*)`', 'how many rows'], ['`COUNT(city)`', 'how many rows **with** a city'], ['`SUM(x)`', 'the sum'], ['`AVG(x)`', 'the average'], ['`MIN(x)`, `MAX(x)`', 'the smallest, the biggest']),
        ),
        fillsql('What is the cheapest price, and what is the average price?', 'store', 'SELECT [[MIN|MAX]](price) AS cheapest,\n       [[AVG|SUM]](price) AS average\nFROM products;', 'MIN for the smallest, AVG for the average.'),
        note(
          'NULL again',
          'All of them skip NULL. Look at Dodong, who has no grade yet in IT103:',
          sql('school', 'SELECT COUNT(*) AS n,\n       COUNT(grade) AS graded,\n       ROUND(AVG(grade), 2) AS average\nFROM grades;'),
          'Eight rows, seven grades. The average is calculated out of **seven**. That is mostly right: no grade is not a zero. But you have to know it. If a NULL should count as 0, say so: `AVG(COALESCE(grade, 0))`. COALESCE takes the first value that is not NULL.',
        ),
        value('Three students have 4, 2 and NULL. What does AVG give?', 3, '(4 + 2) / 2 = 3. The third one does not count.'),
        note(
          'Functions for every single row',
          'Others work on each row, one at a time:',
          table(['For', 'Functions'], ['Text', '`UPPER`, `LOWER`, `LENGTH`, `TRIM`, `||` puts together'], ['Numbers', '`ROUND(x, 2)`, `ABS`'], ['Date, in SQLite', "`date('now')`, `strftime('%Y', day)`"], ['Decide', '`CASE WHEN … THEN … ELSE … END`']),
          sql('store', "SELECT UPPER(name) AS label,\n  CASE WHEN stock = 0 THEN 'sold out'\n       WHEN stock < 50 THEN 'order soon'\n       ELSE 'ok' END AS state\nFROM products LIMIT 5;"),
          careful('Date functions have different names in every database. Look them up. Everybody looks them up.'),
        ),
        fillsql('Here you need at least 2.5 to pass. Who passed IT101?', 'school', "SELECT student_id, grade,\n  CASE WHEN grade [[>=|<]] 2.5 THEN 'passed'\n       ELSE 'failed' END AS result\nFROM grades WHERE code = 'IT101';", '4.0 is the best grade, so at least 2.5 is the good side. Ben with his 2.0 has to come back.'),
        pick('You want to know who the most expensive product is. Is this right? `SELECT name, MAX(price) FROM products`', ['Not reliably: many databases refuse it, because name is not one value', 'Yes, always', 'No, MAX is only for texts', 'No, a WHERE is missing'], 'MAX makes one number out of seven rows. Which of the seven names should stand next to it? Better: ORDER BY price DESC LIMIT 1.'),
        match('Which function?', { 'How many customers do we have?': 'COUNT(*)', 'How much money came in?': 'SUM(amount)', 'How many gave a phone number?': 'COUNT(phone)', 'What does somebody spend on average?': 'AVG(amount)' }, 'COUNT with a column counts only those that are filled in.'),
        order('What does the database do first, what last?', ['FROM: take the table', 'WHERE: throw out rows', 'COUNT, SUM: calculate', 'ORDER BY: sort', 'LIMIT: cut off'], 'You write SELECT first, but it is done late. That is why in WHERE you cannot use a name that you only give in SELECT.'),
        note('Your turn', trysql('school', 'How many students come from Manila? And how many different cities are there?', 'SELECT COUNT(*) FROM students;'), 'For the second one: DISTINCT may also stand inside of the brackets, `COUNT(DISTINCT city)`.'),
      ],
      ['COUNT, SUM, AVG, MIN, MAX make one value out of many rows.', 'They all skip NULL, only COUNT(*) counts every row.', 'COALESCE gives NULL a substitute.', 'CASE decides for each row.', 'First FROM and WHERE, then calculate, then sort.'],
      [counts, counts, fillsql('How many students have a city?', 'school', 'SELECT COUNT([[city|*]]) FROM students;', 'COUNT(*) would also count Franz.'), pick('What does AVG do with NULL?', ['It leaves it out', 'It counts it as 0', 'It gives an error', 'It counts it as 1'], 'Three grades and one NULL: the average of three.')],
    ),

    lesson(
      'Per customer, per day, per kind',
      'form groups with GROUP BY, and filter them with HAVING',
      [
        note(
          'Drawers',
          '“How many products are there **per kind**?” Whenever somebody says per, each or every, it is GROUP BY. The database makes a drawer for each kind, sorts the rows into them, and then calculates **per drawer**.',
          sql('store', 'SELECT kind, COUNT(*) AS n,\n       SUM(stock) AS pieces\nFROM products\nGROUP BY kind;'),
          'Five kinds, five rows in the answer. You know the drawers from Discrete Structures: an equivalence relation.',
        ),
        fillsql('How many students are there per course?', 'school', 'SELECT [[course|city]], COUNT(*) AS n\nFROM students\nGROUP BY [[course|year]];', 'What stands behind GROUP BY also stands in SELECT, otherwise you do not know which number belongs to whom.'),
        note(
          'The one rule',
          key('In SELECT may stand: what you group by, and aggregate functions. Nothing else.'),
          'Why? In the drawer “Drinks” there are two products. Which **name** should stand in the one row for Drinks? There is no answer. PostgreSQL refuses, SQLite picks any. The second one is worse, because you do not notice.',
          raw('sql', `SELECT kind, name, COUNT(*)   -- which name?
FROM products
GROUP BY kind;`),
        ),
        pick('`SELECT day, customer_id, COUNT(*) FROM sales GROUP BY day`. What is wrong?', ['customer_id is neither grouped nor aggregated', 'COUNT is wrong', 'day must not stand in SELECT', 'Nothing'], 'On June 1 there were two customers. Which one should it write?'),
        note(
          'Two levels',
          'You can group by several columns. Then there is a drawer for every **combination**.',
          sql('school', 'SELECT course, year, COUNT(*) AS n\nFROM students\nGROUP BY course, year\nORDER BY course, year;'),
        ),
        note(
          'Throwing out whole drawers',
          'WHERE throws out **rows**, before they are sorted into drawers. HAVING throws out **drawers**, afterwards.',
          sql('store', 'SELECT kind, SUM(stock) AS pieces\nFROM products\nWHERE price < 50\nGROUP BY kind\nHAVING SUM(stock) > 100;'),
          table(['Question', 'Where'], ['only products under 50 pesos', 'WHERE, it concerns single rows'], ['only kinds with more than 100 pieces', 'HAVING, it concerns the drawer']),
        ),
        fillsql('Which products were sold at least 4 times altogether?', 'store', 'SELECT product_id, SUM(qty) AS n\nFROM lines\nGROUP BY product_id\n[[HAVING|WHERE]] SUM(qty) [[>=|<]] 4;', 'The sum only exists after grouping. So HAVING.'),
        sort('WHERE or HAVING?', { WHERE: ['Only sales from June', 'Only products of the kind Food'], HAVING: ['Only customers with more than 3 sales', 'Only days with over 1,000 pesos'] }, 'Is there COUNT, SUM or AVG in the condition? Then HAVING.'),
        order('In which order does the database work?', ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY'], 'With this list in your head you understand every error message about groups.'),
        note(
          'From question to query',
          '“On which days did we sell more than once?”',
          steps('**Per** what? Per day: GROUP BY day', '**What** do I calculate? The number: COUNT(*)', 'Which drawers do I want? More than one: HAVING', 'In which order?'),
          sql('store', 'SELECT day, COUNT(*) AS sales\nFROM sales\nGROUP BY day\nHAVING COUNT(*) > 1\nORDER BY day;'),
          trysql('store', 'Try: which customers (customer_id) have bought more than once?', 'SELECT customer_id, COUNT(*) AS n\nFROM sales\nGROUP BY customer_id;'),
        ),
        value('5 kinds, and in 2 of them there is less than 100 in stock. How many rows does the query have with `HAVING SUM(stock) >= 100`?', 3, 'One row per drawer, and two drawers were thrown out.'),
      ],
      ['“Per” means GROUP BY.', 'In SELECT: only the grouped columns and aggregate functions.', 'WHERE throws out rows, before. HAVING throws out groups, after.', 'FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.'],
      [
        fillsql('The average grade per subject, only subjects with at least 3 rows.', 'school', 'SELECT code, AVG(grade) AS average\nFROM grades\nGROUP BY [[code|student_id]]\nHAVING COUNT(*) [[>=|<]] 3;', 'Per subject, and a condition about the whole group.'),
        pick('What is the difference between WHERE and HAVING?', ['WHERE filters rows before grouping, HAVING groups after it', 'There is none', 'HAVING is faster', 'WHERE is only for numbers'], 'HAVING may use COUNT and SUM.'),
      ],
    ),

    lab(
      'Questions of the owner',
      'Aling Nena wants to know everything about her store. You have one table at a time',
      note('Monday', 'Aling Nena has heard that you can “talk to the computer”. She stands behind you with a cup of coffee and asks. The database is the one that you know.', sql('store', 'SELECT name, price, stock\nFROM products LIMIT 3;')),
      fillsql('“What do I have that is sold out?”', 'store', 'SELECT name FROM products\nWHERE stock [[= 0|> 0]];', 'The candles. In the middle of the rainy season.'),
      fillsql('“What are my three most expensive things?”', 'store', 'SELECT name, price FROM products\nORDER BY price [[DESC|ASC]]\n[[LIMIT 3|LIMIT 1]];', 'Sort from big to small, then cut off.'),
      fillsql('“How much is everything on my shelves worth?”', 'store', 'SELECT SUM(price [[* stock|+ stock]]) AS worth\nFROM products;', 'Price times number, for each product, then add it all up.'),
      fillsql('“And per kind?”', 'store', 'SELECT kind, SUM(price * stock) AS worth\nFROM products\n[[GROUP BY kind|ORDER BY kind]];', 'She said per.'),
      fillsql('“How many pieces of each product did we sell?” In the table lines.', 'store', 'SELECT product_id, [[SUM(qty)|COUNT(*)]] AS sold\nFROM lines\nGROUP BY product_id\nORDER BY sold DESC;', 'COUNT would only count on how many receipts it stands. Coffee is on one receipt, but 10 times.'),
      pick('She looks at the result: “6? Who is 6? Why do you not write coffee?” What is missing?', ['The name stands in another table. You have to join them', 'The database has forgotten it', 'You need a bigger screen', 'ORDER BY'], 'That is the next class. Tell her to come back after her coffee.'),
      fillsql('“On how many different days did we sell something?”', 'store', 'SELECT COUNT([[DISTINCT day|day]]) FROM sales;', '5 sales, but only 3 days.'),
      fillsql('“How many sales were without a name?”', 'store', 'SELECT COUNT(*) FROM sales\nWHERE customer_id [[IS NULL|= NULL]];', 'With = NULL the answer would be 0, and you would tell her something wrong with great confidence.'),
      note('Your own question', 'Think of something that she could ask next.', trysql('store', 'For example: the average price per kind, the most expensive kind first.', 'SELECT kind, AVG(price) AS average\nFROM products\nGROUP BY kind;')),
      pick('She asks: “Can you also tell me what I will sell next week?” What do you say?', ['Not with this. The database knows what was, not what will be', 'Yes, with ORDER BY', 'Yes, with a longer query', 'Only on weekdays'], 'For that there is statistics, in Quantitative Methods. But without the clean data from here, it does not work either.'),
    ),

    lesson(
      'Putting tables together',
      'join two and three tables, and get names instead of numbers',
      [
        note(
          'Following the arrow',
          'In sales there is only a number. The name is in customers. A **JOIN** puts the rows next to each other that belong together.',
          sql('store', 'SELECT sales.id, sales.day, customers.name\nFROM sales\nJOIN customers ON customers.id = sales.customer_id;'),
          'Read: take sales, and put to each one the customer **whose id is equal to the customer_id**. What stands behind ON is nearly always: foreign key = primary key.',
        ),
        pick('There are 5 sales. Why are there only 4 rows in the answer?', ['One sale has no customer, so nothing fits', 'The database is tired', 'LIMIT 4', 'Two were joined'], 'Sale 5 has NULL. A normal JOIN shows only what has a partner on both sides. Where the lonely ones go comes in Database Systems.'),
        note(
          'Nicknames',
          'Writing the whole name every time is tiring. Give the tables short names:',
          sql('store', 'SELECT p.name, l.qty\nFROM lines l\nJOIN products p ON p.id = l.product_id\nWHERE l.sale_id = 1;'),
          'If a column with the same name exists in both tables, you have to say which one you mean. Otherwise: “ambiguous column name”.',
        ),
        fillsql('Which subject and which grade? The title is in subjects.', 'school', 'SELECT s.title, g.grade\nFROM grades g\nJOIN subjects s ON s.[[code|title]] = g.code\nWHERE g.student_id = [[1|2]];', 'The code connects both tables. Student 1 is Ana.'),
        note(
          'Three tables',
          'Aling Nena wants to see on a receipt: who, what, how much. The customer hangs on the sale, the line hangs on the sale, the product hangs on the line. You go along the arrows, one JOIN per arrow.',
          sql('store', 'SELECT c.name AS who, p.name AS what, l.qty\nFROM sales s\nJOIN customers c ON c.id = s.customer_id\nJOIN lines l ON l.sale_id = s.id\nJOIN products p ON p.id = l.product_id\nWHERE s.id = 4;'),
          'Four tables, three arrows, three JOINs. It looks long, but each line is simple.',
        ),
        order('How do you build a long join?', ['Which tables do I need?', 'How are they connected? Look at the drawing', 'Begin with one and add one JOIN after the other', 'Then WHERE, GROUP BY and so on', 'Choose the columns'], 'After each JOIN, let it run once. Then you know in which line the mistake is.'),
        note(
          'Join, then group',
          'Now her question from the lab: how much of what, with names?',
          sql('store', 'SELECT p.name, SUM(l.qty) AS sold,\n       SUM(l.qty * p.price) AS money\nFROM lines l\nJOIN products p ON p.id = l.product_id\nGROUP BY p.id, p.name\nORDER BY money DESC\nLIMIT 4;'),
          'That is the most typical query of all: join, group, add up, sort. If you can write it in your sleep, you will get a job.',
        ),
        fillsql('How much did each customer spend?', 'store', 'SELECT c.name, SUM(l.qty * p.price) AS spent\nFROM customers c\nJOIN sales s ON s.customer_id = [[c.id|s.id]]\nJOIN lines l ON l.sale_id = [[s.id|c.id]]\nJOIN products p ON p.id = l.product_id\nGROUP BY c.id, c.name\nORDER BY spent DESC;', 'Along the arrows: customer, sale, line, product.'),
        note(
          'If you forget the ON',
          'Then the database puts **each with each**: 4 customers × 5 sales = 20 rows, 15 of them nonsense. You know that from Discrete Structures: the Cartesian product.',
          sql('store', 'SELECT COUNT(*) AS nonsense\nFROM customers, sales;'),
          'With real tables that is billions of rows, and a call from the administrator.',
        ),
        value('The table lines has 8 rows, products has 7. How many rows does `FROM lines, products` give?', 56, '8 × 7. With the right ON it is 8.'),
        note('Try it yourself', 'One JOIN after the other. Let it run after each one.', trysql('school', 'Show the name of the student, the title of the subject and the grade, in one table.', 'SELECT g.student_id, g.code, g.grade\nFROM grades g;')),
        match('What does it do?', { 'JOIN': 'puts rows of two tables next to each other', 'ON': 'says which ones belong together', 'p, l, c': 'nicknames for tables', 'GROUP BY p.id': 'one row for each product' }, 'And ON is nearly always: foreign key = primary key.'),
      ],
      ['JOIN … ON foreign key = primary key.', 'One JOIN for each arrow in the drawing.', 'A normal JOIN shows only what has a partner.', 'Join, group, add up, sort: that is the bread and butter.', 'Without ON: each with each.'],
      [joined, fillsql('Names of the students who have a grade in IT101.', 'school', "SELECT s.name, g.grade\nFROM students s\nJOIN grades g ON g.student_id = [[s.id|s.year]]\nWHERE g.code = 'IT101';", 'The foreign key student_id points to the id of the student.'), pick('What stands behind ON, most of the time?', ['foreign key = primary key', 'name = name', 'The column that you want to see', 'A number'], 'You follow the arrow from the drawing.')],
    ),

    lesson(
      'Writing, changing, deleting',
      'change data without destroying the whole table',
      [
        note(
          'Something new',
          sql('store', "INSERT INTO customers (id, name, barangay)\nVALUES (5, 'Ate Luz', 'Poblacion');\n\nSELECT * FROM customers;"),
          'Always write down the **columns**. If somebody adds a column in the middle tomorrow, your command still works. In real tables you leave out the id, the database gives it out itself.',
        ),
        note(
          'Changing',
          sql('store', "UPDATE products\nSET price = 20, stock = stock - 1\nWHERE id = 1;\n\nSELECT name, price, stock FROM products\nWHERE id = 1;"),
          'On the right side of SET you may use the old value: `stock = stock - 1`.',
          careful('Forget the WHERE, and **all** products cost 20 pesos. No question, no undo. This happens to everybody once. Try to have it happen at home.'),
        ),
        pick('`UPDATE employees SET salary = 50000;` What happens?', ['Everybody earns 50,000 now', 'Nothing, a WHERE is missing', 'An error message', 'Only the first one is changed'], 'The best day of the company, and your last one.'),
        note(
          'The habit that saves you',
          steps('First write a **SELECT** with the same WHERE', 'Look: are these the rows? How many?', 'Then turn SELECT * into UPDATE or DELETE', 'Even better: in a transaction, so that you can take it back'),
          raw('sql', `BEGIN;
DELETE FROM sales WHERE day < '2020-01-01';
-- 14 rows. Looks right.
COMMIT;      -- or ROLLBACK, if it was 14,000`),
        ),
        order('You want to delete old test customers.', ['SELECT with the condition', 'Check the number of rows', 'BEGIN', 'DELETE with the same condition', 'COMMIT'], 'Ten seconds more, and ten years of peace.'),
        note(
          'Deleting',
          sql('store', 'DELETE FROM products WHERE stock = 0;\n\nSELECT COUNT(*) AS left_over FROM products;'),
          'And if somebody points to it? Try to delete Aling Nena, who has two sales:',
          sql('store', 'DELETE FROM customers WHERE id = 1; -- error'),
          table(['Rule at the foreign key', 'When the parent is deleted'], ['nothing, or RESTRICT', 'refused'], ['ON DELETE CASCADE', 'the children are deleted, too'], ['ON DELETE SET NULL', 'the children stay, without a parent']),
        ),
        match('Which rule fits?', { 'Delete a receipt with its lines': 'CASCADE', 'A customer with invoices must stay': 'RESTRICT', 'A teacher leaves, the subject stays': 'SET NULL' }, 'Think about each arrow. CASCADE at the wrong place deletes half of the company.'),
        note(
          'Mostly you do not delete at all',
          'An employee quits. Do you delete her? Then all her orders from the last five years point into nothing. Better a column: `active = false`, or `deleted_at` with a date. That is called **soft delete**.',
          'But: if a person demands that their data be erased, you have to be able to really do that. The Data Privacy Act does not know “soft”.',
        ),
        fillsql('All prices of drinks go up by 2 pesos.', 'store', "UPDATE products\nSET price = price [[+ 2|* 2]]\nWHERE kind = [['Drinks'|'Food']];\n\nSELECT name, price FROM products\nWHERE price < 30 ORDER BY id;", 'The old price plus 2, and only the drinks.'),
        note(
          'Never build SQL out of texts',
          'Your program puts a name into a query. Somebody types a name that is really a piece of SQL. Then the database does what **he** wants. That is called SQL injection, and it has emptied more databases than all fires together.',
          raw('js', `// never:
db.query("SELECT * FROM users WHERE name = '" + name + "'");
// always, with a placeholder:
db.query("SELECT * FROM users WHERE name = ?", [name]);`),
          'With the question mark the value stays a value, no matter what is in it. Do it like that from the first day, and you never have to think about it again.',
        ),
        pick('Why is the version with the question mark safe?', ['The input is never read as a command', 'It is encrypted', 'It is shorter', 'It checks the spelling'], 'The database gets the command and the value separately.'),
      ],
      ['INSERT with the names of the columns.', 'UPDATE and DELETE never without WHERE.', 'First SELECT, look, then change.', 'Mostly a mark is better than deleting.', 'Values go into a query only through placeholders.'],
      [
        pick('What is missing? `DELETE FROM orders;`', ['A WHERE. Like this, everything is deleted', 'The star', 'Nothing', 'A semicolon'], 'The table is still there. It is only empty.'),
        fillsql('Franz has moved to Baguio.', 'school', "UPDATE students SET city = 'Baguio'\nWHERE [[id = 6|city = 'Manila']];\n\nSELECT name, city FROM students WHERE year = 1;", 'Always change by the primary key. Names can appear twice.'),
        pick('What does ON DELETE CASCADE do?', ['Deletes everything that points to it as well', 'Refuses to delete', 'Makes a backup', 'Asks first'], 'Practical for order lines, terrible for customers.'),
      ],
    ),

    lesson(
      'Cleaning up: the first step',
      'see what goes wrong in a bad table, and bring it into first normal form',
      [
        note(
          'One table for everything',
          'Somebody has put it all into one table:',
          table(['Order', 'Customer', 'Phone', 'Products'], ['1', 'Nena', '0917…21', 'rice, egg'], ['2', 'Jose', '0920…55', 'rice'], ['3', 'Nena', '0917…21', 'load, egg, rice']),
          'It looks tidy. But try to do something with it:',
          list('**Insert**: a new customer who has not bought anything yet? No place for him', '**Change**: Nena has a new number. Change it in two rows, or in 200, and do not forget one', '**Delete**: remove order 2, and Jose is gone from this world, together with his number', '**Ask**: how many eggs were sold? Good luck'),
          'These are called **anomalies**. They all come from the same reason: things are in one row that do not belong together.',
        ),
        match('Which anomaly is it?', { 'A subject without students cannot be stored': 'insert anomaly', 'The address is changed in one row, but not in the others': 'update anomaly', 'With the last student, the subject also disappears': 'delete anomaly' }, 'Three names for “one table too few”.'),
        note(
          'First normal form',
          key('1NF: in every cell there is exactly one value. No lists. And every row has a key.'),
          '“rice, egg” in a cell is a list. You cannot search for it, not count it, not connect it. And if you make columns product1, product2, product3? Then somebody buys a fourth thing.',
          table(['Order', 'Product', 'Qty', 'Who', 'Phone'], ['1', 'rice', '2', 'Nena', '…21'], ['1', 'egg', '12', 'Nena', '…21'], ['2', 'rice', '1', 'Jose', '…55']),
          'One row for each product. The key is now the **pair** (order, product). There is even more repetition than before. That is all right. We are not finished.',
        ),
        sort('Is it in first normal form?', { Yes: ['One row for each phone number of a person', 'First name and last name in two columns'], No: ['A column “hobbies” with “chess, dance, sleep”', 'Columns grade1, grade2, grade3, grade4'] }, 'Numbered columns are a list in disguise.'),
        pick('A person can have several phone numbers. What do you do?', ['A table of its own: person_id, number', 'Columns phone1, phone2, phone3', 'All of them in one cell, with commas', 'Only store the first one'], 'Then somebody can have none or eleven.'),
        note(
          'What is “one value”?',
          'Is “Ana Reyes” one value or two? It depends on what you want to do with it. If you ever need to sort by last name: two. An address: do you deliver by city? Then the city is a column of its own.',
          'A date is one value, although it has three parts, because the database knows how to handle it. **One value is what you always use as a whole.**',
        ),
        value('An order with 3 products, one with 1, one with 4. How many rows does the table have in 1NF?', 8, 'One row per order and product: 3 + 1 + 4.'),
        order('From the messy table to 1NF.', ['Find cells with several values', 'Make one row for each value', 'Find a key for the new rows', 'Check: can I count eggs now?'], 'The last question is the best test. If a simple question is hard to ask, something is wrong with the table.'),
      ],
      ['Anomalies: insert, update, delete. They come from putting too much into one table.', '1NF: one value in each cell, no lists, no numbered columns.', 'After 1NF there may still be repetition.', 'If a simple question is hard to ask, the table is wrong.'],
      [
        pick('What does 1NF demand?', ['One value per cell', 'One table per database', 'One user', 'One column'], 'No lists, no product1, product2.'),
        pick('You change a teacher’s room in one row, but it stands in 30 rows. What is that?', ['Update anomaly', 'Insert anomaly', 'Delete anomaly', 'A join'], 'Now the database contradicts itself.'),
      ],
    ),

    lesson(
      'Cleaning up: everything in its place',
      'bring tables into third normal form, and know when to stop',
      [
        note(
          'Who decides about whom?',
          'The most important question now: if I know A, do I know B as well? Then we say B **depends on** A, and write A → B.',
          table(['If I know', 'I also know'], ['customer number', 'name, phone'], ['product number', 'product name, price'], ['order number', 'date, customer'], ['order **and** product', 'quantity']),
          'A column belongs into the table of the thing that it depends on. That is all. The normal forms only say this in a more complicated way.',
        ),
        match('What does it depend on?', { 'Price of a product': 'product number', 'Quantity on a receipt': 'order and product', 'Birthday': 'student number', 'Grade': 'student and subject' }, 'Say it aloud: “If I know … then I know …”'),
        note(
          'Second normal form',
          'The key of our table was the pair (order, product). Look at the other columns:',
          list('**qty** needs both. Good', '**customer** only needs the order. The product does not matter', '**product name** only needs the product'),
          key('2NF: nothing may depend on only a part of the key.'),
          'So customer moves out, into a table of orders. Product name and price move out, into a table of products. If the key is only **one** column, you have 2NF for free.',
        ),
        pick('Table grades with the key (student, subject), and the columns grade, student_name. What breaks 2NF?', ['student_name only depends on the student', 'grade', 'The key is too long', 'Nothing'], 'The name belongs into the table students.'),
        note(
          'Third normal form',
          'Now the table orders: order → customer, phone. The key is only one column, so 2NF is fine. But the phone does not really depend on the order. It depends on the **customer**, and the customer on the order. A detour.',
          key('3NF: nothing may depend on something that is not the key.'),
          raw('txt', `orders(id, day, customer_id)
customers(id, name, phone)
products(id, name, price)
lines(order_id, product_id, qty)`),
          'And there it is: our store. The four tables that you have been using all the time. An old sentence sums it up: every column depends on **the key, the whole key, and nothing but the key**.',
        ),
        pick('Table employees: id, name, department, department_phone. What breaks 3NF?', ['department_phone depends on the department, not on the employee', 'name', 'There are too few columns', 'Nothing'], 'If the phone changes, you would have to change it for all 40 employees of the department.'),
        order('Bring the normal forms in order.', ['One value in each cell', 'Nothing depends on a part of the key', 'Nothing depends on something that is not the key'], '1NF, 2NF, 3NF. The key, the whole key, nothing but the key.'),
        note(
          'Wait. The price!',
          'The price stands in products. In March the rice costs 55, in June 60. If somebody looks at the receipt of March in July, what does it say? 60! That is wrong, legally as well.',
          'So `lines` gets a column of its own: **price at the time of the sale**. Isn’t that repetition? No. “What rice costs **now**” and “what it cost **on this receipt**” are two different facts, that happened to be equal for a while.',
          'This is the moment in which you no longer apply rules but think.',
        ),
        pick('An invoice from last year shows the new address of the customer, because it is read from customers. Is that a mistake?', ['Yes, the invoice must keep the address it had then', 'No, normal forms demand it', 'No, new is always better', 'Only if he complains'], 'Documents of the past keep the facts of the past. Copy them on purpose.'),
        note(
          'When you stop, and when you go back',
          'After 3NF most people stop. There are 4NF and 5NF, for rare cases.',
          'And sometimes you go **back** on purpose: a report over 50 million rows with six joins is too slow. So you store the daily total as well. That is called **denormalizing**. Allowed, if you know why, and if you have a plan for keeping both in step.',
          key('First normalize, until it hurts. Then denormalize, until it works.'),
        ),
        sort('Fine, or a mistake?', { Fine: ['The price of that day in the order line', 'A nightly table with totals for the report'], 'A mistake': ['The name of the customer in every order line', 'The age next to the date of birth'] }, 'The age is wrong again after at most one year.'),
        value('A bad table repeats the 20-letter address in 5,000 orders of 100 customers. How many copies of an address are too many, compared with a table of customers?', 4900, '5,000 instead of 100. And 4,900 chances that one of them is wrong.'),
      ],
      ['A column belongs into the table of the thing that it depends on.', '2NF: nothing depends on only a part of the key.', '3NF: nothing depends on something that is not the key.', 'The key, the whole key, and nothing but the key.', 'The price on a receipt is a fact of its own.'],
      [
        pick('orders(id, customer_id, customer_name). Which normal form is broken?', ['3NF: the name depends on the customer, not on the order', '1NF', 'None', 'All'], 'A detour over customer_id.'),
        pick('lines(order_id, product_id, qty, product_name). Which normal form is broken?', ['2NF: product_name depends only on a part of the key', '1NF', '3NF only', 'None'], 'Half of the key is enough for it.'),
        pick('What does “denormalize” mean?', ['Storing something twice on purpose, for speed', 'Deleting tables', 'Making mistakes', 'Encrypting'], 'With a reason, and with a plan.'),
      ],
    ),

    lab(
      'The clinic',
      'From a conversation to tables. Nobody gives you the solution',
      note('Dr. Santos talks', said('“We are three doctors. Patients come, mostly without an appointment. For every visit I write down what they have and what I prescribe, often several medicines, each with a dose. Some patients see all three of us. I need to know who is allergic to what. And the health center wants to know every month how many cases of dengue we had.”')),
      sort('What becomes a table?', { 'A table': ['Patient', 'Doctor', 'Visit', 'Medicine'], 'Only a column': ['Date of the visit', 'Dose', 'Name of the doctor'] }, 'The dose is interesting. Where does it belong? Not to the medicine, and not to the visit alone.'),
      pick('Where does the dose go?', ['Into prescriptions: visit, medicine, dose', 'Into medicines', 'Into patients', 'Into visits'], 'The same medicine, another dose for each visit. So it belongs to the pair.'),
      pick('Patient and doctor: what kind of relationship?', ['Many to many, and the visit stands in between', '1 to many', '1 to 1', 'None'], '“Some patients see all three of us.” And the visit has a date, so it is a thing of its own.'),
      pick('A patient can have several allergies. What do you do?', ['A table allergies: patient_id, substance', 'A column with commas', 'allergy1, allergy2, allergy3', 'Write it into the name'], 'First normal form. And here it is about lives: “WHERE substance = penicillin” has to work.'),
      order('In which order do you create the tables?', ['patients, doctors and medicines', 'visits', 'prescriptions'], 'First the ones that others point to.'),
      pick('The health center wants to know the number of dengue cases. How do you store the diagnosis?', ['From a fixed list, with a code', 'As free text', 'As a picture', 'Not at all'], 'In free text there would be dengue, Dengue, DHF, dengue fever, denge. Nobody can count that. There is an international list for it, the ICD.'),
      pick('Dr. Santos wants to store the age of the patients. What do you suggest?', ['The date of birth, the age is calculated', 'The age', 'Both', 'Only children'], 'Otherwise all patients stay young forever.'),
      match('Which rule at the foreign key?', { 'Delete a visit: what about its prescriptions?': 'CASCADE', 'Delete a patient who has visits': 'RESTRICT', 'A doctor leaves: what about her visits?': 'better mark her as inactive' }, 'Medical records have to be kept for years by law. Deleting is rarely the right idea.'),
      pick('Who may see what is in this database?', ['Doctors the diagnoses, the reception only names and appointments', 'Everybody everything', 'Nobody anything', 'Only the programmer'], 'Health data is sensitive personal information. That belongs into the design from the first day, not at the end.'),
      pick('Before you build it, what do you do?', ['Read the drawing aloud to Dr. Santos, sentence by sentence', 'Program the login', 'Choose the colors', 'Buy a server'], '“A visit has exactly one doctor.” — “No, sometimes there are two of us.” Now it costs you one minute.'),
    ),

    project(
      'The boarding house',
      'Listen, draw, build, ask. Everything from this subject',
      note('Aling Rosa talks', said('“I have 12 rooms. Each has a number, a price, and a number of beds. Students move in with a contract, from a date, until they leave. They pay every month, sometimes in two parts. I want to know: which beds are free? Who still owes me something? And how much did I earn in May?”'), 'You are alone with this order. Think first, then click.'),
      sort('What are the entities?', { 'Entity': ['Room', 'Tenant', 'Contract', 'Payment'], 'Not one': ['The number of free beds', 'Who owes something'] }, 'The last two are **questions**. They are calculated.'),
      match('How many?', { 'Room and contract': '1 to many, over the years and per bed', 'Tenant and contract': '1 to many, she can move', 'Contract and payment': '1 to many, every month' }, 'So the contract stands in the middle, and everything hangs on it.'),
      pick('Where does the monthly price go?', ['Into the contract as well, because the price of the room can change later', 'Only into the room', 'Into the tenant', 'Into the payment'], 'What was agreed stays agreed. The same as with the receipt.'),
      pick(
        'The contracts table. Which columns does it need?',
        ['id, tenant_id, room_id, starts, ends, price', 'id, tenant_name, room_number', 'tenant, room, payment1, payment2', 'id, starts'],
        'Two foreign keys, two dates, the agreed price. Names and numbers stay in their own tables.',
      ),
      note(
        'The table in the middle',
        raw('sql', `CREATE TABLE contracts (
  id         INTEGER PRIMARY KEY,
  tenant_id  INTEGER NOT NULL REFERENCES tenants(id),
  room_id    INTEGER NOT NULL REFERENCES rooms(id),
  starts     DATE NOT NULL,
  ends       DATE,        -- may be NULL
  price      DECIMAL(10,2) NOT NULL
);`),
        'Five columns must be filled in, one may stay empty. Think about why before you turn the page.',
      ),
      pick('How do you see that somebody has moved out?', ['ends is filled in. NULL means: still lives here', 'Delete the contract', 'A column “gone” with yes and no', 'Set the price to 0'], 'And you even know since when. NULL has a real meaning here: not known yet.'),
      pick('Which query finds everybody who lives there right now?', ['WHERE ends IS NULL', 'WHERE ends = NULL', "WHERE ends = ''", 'WHERE ends <> 0'], 'You know it. In the exam, half of the class writes = NULL.'),
      order('“How many beds are free per room?” Build the query.', ['FROM rooms', 'JOIN with contracts that have no end', 'GROUP BY room', 'beds minus the number of contracts'], 'And the empty rooms? They have no contract, so they fall out of a normal JOIN! For that you need LEFT JOIN, the first topic in Database Systems.'),
      value('Room 3 costs 2,500 per bed. Ben has lived there for 4 months and has paid 2,500, 2,500, 1,000 and 1,500. How much does he still owe?', 2500, '4 × 2,500 = 10,000. Paid 7,500.'),
      pick('Where do you store Ben’s debt?', ['Nowhere. It is months × price minus the sum of the payments', 'In tenants', 'In contracts', 'On a slip at the fridge'], 'A stored number would have to be corrected with every payment. One mistake, and Aling Rosa argues with the wrong student.'),
      pick('“How much did I earn in May?” Which table do you need?', ['payments', 'rooms', 'contracts', 'tenants'], "SELECT SUM(amount) FROM payments WHERE day BETWEEN '2026-05-01' AND '2026-05-31'. One table is enough. A good design makes questions short."),
      pick('A tenant asks you to delete her data after she has moved out. What do you do?', ['Find out which data has to be kept, for example for tax, and delete the rest', 'Refuse', 'Delete everything at once, payments included', 'Ignore it'], 'Two laws, two duties. Together with Aling Rosa you decide what has to stay and for how long, and you write it down.'),
      pick('The program is finished. What do you check at the end?', ['Whether all three of her questions can be answered', 'Whether it is pretty', 'Whether it has enough tables', 'Whether it uses AI'], 'Which beds are free? Who owes what? How much in May? If that works, she will recommend you to her sister. And her sister has three boarding houses.'),
    ),
  ], { more },
);
