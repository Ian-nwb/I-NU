/** Systems Analysis and Design, first half: listen, ask, and write down what is really needed. */
import { bars } from './draw.ts';
import { rules } from './toys/sad.ts';
import { careful, graph, int, key, lab, lesson, list, match, note, one, order, pick, said, sort, steps, table, value, type Maker } from './types.ts';

const columns: Maker = (r) => {
  const n = int(r, 2, 6);
  return value(`A rule depends on ${n} questions with yes or no. How many columns does a complete decision table have?`, 2 ** n, `${Array.from({ length: n }, () => 2).join(' × ')} = ${2 ** n}. Each question doubles the number.`);
};
const quality: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['The system must be fast.', 'It cannot be tested', 'How fast? “Search answers in less than 2 seconds with 200 users.”'],
    ['The system must print receipts and send e-mails and make backups.', 'It is several requirements in one', 'Three sentences, three numbers, three tests.'],
    ['The system must use a MySQL table called tbl_stud.', 'It describes how, not what', 'That is design. The client needs to find students, the table is your business.'],
    ['Normally, the system should inform the student, if possible.', 'It is not clear whether it must', '“Normally” and “if possible” mean: later everybody will understand it differently.'],
  ] as const);
  const all = ['It cannot be tested', 'It is several requirements in one', 'It describes how, not what', 'It is not clear whether it must'];
  return pick(`“${text}” What is wrong with this requirement?`, [right, ...all.filter((x) => x !== right)], why);
};
const kind: Maker = (r) => {
  const [text, f] = one(r, [
    ['A student can print her form', true],
    ['The cashier can cancel a payment', true],
    ['The system sends a message when a book is ready', true],
    ['A page loads in less than two seconds', false],
    ['Only teachers can see grades of others, and every access is written down', false],
    ['It is available from 6 a.m. to 11 p.m.', false],
    ['It works on a phone that is five years old', false],
  ] as const);
  return pick(`“${text}.” What kind of requirement is it?`, f ? ['Functional', 'Non-functional'] : ['Non-functional', 'Functional'], f ? 'Something that the system **does**.' : '**How well** it does it: speed, security, availability, devices.');
};
const flows: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['A process gets the order, but nothing comes out of it', 'A black hole', 'Data go in, and never come out. What is the process good for?'],
    ['A process prints a list of grades, but nothing goes in', 'A miracle', 'Where do the grades come from? A store is missing.'],
    ['An arrow leads from the store “Books” directly to the store “Loans”', 'Two stores without a process between them', 'Data do not move by themselves. Somebody has to do it.'],
    ['An arrow leads from the student directly into the store “Payments”', 'Somebody outside writes directly into a store', 'Between outside and store there is always a process that checks.'],
  ] as const);
  const all = ['A black hole', 'A miracle', 'Two stores without a process between them', 'Somebody outside writes directly into a store'];
  return pick(`A data flow diagram: ${text}. What is this mistake called?`, [right, ...all.filter((x) => x !== right)], why);
};

export const SAD1 = [
  lesson(
    'The translator',
    'say what an analyst does, and why an hour of asking saves a week of building',
    [
      note(
        'Two worlds',
        'On one side: people with a problem, who know their work, and nothing about computers. On the other side: people who can build anything, and know nothing about this work. In between stands somebody who speaks both languages. That is the **analyst**.',
        table(['Analysis', 'Design'], ['**what** is needed?', '**how** do we build it?'], ['speaks the language of the client', 'speaks the language of the team'], ['problems, rules, words', 'screens, tables, modules']),
        'The hardest part is the line in between. If the client says: “We need a dropdown with all rooms”, he is already designing. Ask back: “What do you want to do there?”',
      ),
      sort('Analysis or design?', { Analysis: ['A book may be borrowed for 7 days', 'Who is allowed to cancel a loan?', 'What happens if a book is lost?'], Design: ['The table loans has five columns', 'The button is on the top right', 'We take a queue for the mails'] }, 'First left, then right. If you mix them, you solve the wrong problem very elegantly.'),
      note(
        'The life of a system',
        table(['Phase', 'In the end there is'], ['**Planning**', 'yes or no: is it worth it?'], ['**Analysis**', 'what it must do'], ['**Design**', 'drawings: screens, data, parts'], ['**Building**', 'code and tests'], ['**Going live**', 'people use it'], ['**Maintenance**', 'years of changes, the longest phase']),
        'This is called the **SDLC**, the systems development life cycle. In waterfall you walk through it once. In agile projects you walk through all of it every two weeks, in small. The questions stay the same.',
      ),
      note(
        'What does a mistake cost?',
        bars([['Analysis', 1], ['Design', 5], ['Building', 10], ['Testing', 20], ['Running', 100]], { h: 130, cap: 'How much it costs to repair the same misunderstanding, by when you notice it. The numbers differ from study to study, the direction does not' }),
        '“A student may have two courses at the same time.” In the analysis, this is one sentence. After going live, it means another database, 40 screens, and 3,000 wrong entries.',
        key('The cheapest line of code is the one that you did not have to write, because you asked before.'),
      ),
      pick('In which phase is a misunderstanding the cheapest to repair?', ['Analysis: you change a sentence', 'Building: you are typing anyway', 'Testing: that is what it is for', 'Running: then you see it best'], 'Paper is patient, and cheap.'),
      note(
        'Is it worth it at all?',
        'Before you begin, a short, honest look. It is called a **feasibility study**.',
        table(['Question', 'For example'], ['**Technical**: can we do it?', 'is there internet in the storage room?'], ['**Economic**: does it pay?', 'costs 200,000, saves 15,000 per month'], ['**Organizational**: will they use it?', 'the staff is afraid for their jobs'], ['**Legal**: may we do it?', 'health data, consent'], ['**Time**: until when?', 'before enrollment in June']),
        'A “no” after one week is a success. It has saved a year.',
      ),
      value('A system costs 180,000 pesos once, and saves 15,000 pesos every month. After how many months has it paid for itself?', 12, '180,000 / 15,000 = 12. This is called the payback period. Do not forget the running costs in a real calculation.'),
      pick('The storage room has no internet, and will not get any. The plan: an online stock system on tablets. What do you say after the study?', ['It works, if the tablets can work offline and send everything later. That costs more: here is how much', 'It is impossible', 'It will work somehow', 'We build it, and tell them later'], 'A feasibility study does not only say yes or no. It says: under which conditions, and at which price.'),
      match('Which phase is it?', { 'Should we do it at all?': 'Planning', 'What happens if a book is lost?': 'Analysis', 'Which screens are there, and what is on them?': 'Design', 'The rules for fines change in January': 'Maintenance' }, 'The longest phase is the last one. A system is built for one year, and lives for ten.'),
    ],
    ['The analyst translates between those who need it and those who build it.', 'Analysis: what. Design: how.', 'The later a mistake is found, the more it costs.', 'Feasible? Technically, economically, for the people, legally, in time.', 'Most of the life of a system is maintenance.'],
    [pick('What belongs to the analysis?', ['A lost book costs its price plus 100 pesos', 'The index on the column book_id', 'The color of the header', 'The name of the server'], 'A rule of the library, no matter how you build it.'), value('Cost 240,000 pesos, saves 20,000 per month. After how many months does it pay off?', 12, '240 / 20 = 12.')],
  ),

  lesson(
    'Finding the real problem',
    'ask in a way that people tell you what they did not know themselves',
    [
      note(
        'The elevator',
        'In an office building, everybody complained that the elevators were too slow. Engineers calculated: new motors, two million. Then somebody asked: what exactly is the problem? The **waiting**. So they hung mirrors next to the doors. The complaints stopped.',
        'Whether it really happened or not: people bring you a **solution** (“faster elevators”), and you have to find the **problem** (“waiting is boring”).',
      ),
      note(
        'Five times why',
        table(['Why?', 'Answer'], ['', 'The list of grades is always late.'], ['Why?', 'Because the teachers hand them in late.'], ['Why?', 'Because they can only type them in at the office.'], ['Why?', 'Because the program only runs on that one PC.'], ['Why?', 'Because it was installed there in 2009.']),
        'First idea: “Send reminders to the teachers.” After four questions: they need a way to type them in from home. A completely different system.',
        'You do not have to ask exactly five times. Stop when you arrive at something that you can **change**.',
      ),
      pick('“The students do not return their books.” What do you do first?', ['Ask why: ask ten students, and look at the times when the library is open', 'Program automatic fines', 'Buy more books', 'Write to the parents'], 'Perhaps it closes at 4 p.m., and the classes end at 5.'),
      note(
        'Four ways to find out',
        table(['Way', 'Good for', 'Careful'], ['**Interview**', 'reasons, exceptions, feelings', 'people say how it **should** be'], ['**Watching**', 'how it really is', 'who is watched behaves well'], ['**Papers**: forms, lists, old reports', 'which data exist', 'half of the fields are never filled in'], ['**Survey**, on paper or online', 'many people, simple questions', 'nobody explains “other”']),
        'Never only one of them. In the interview: “We always check the ID.” Watching: at 5 p.m., with twenty people in line, nobody checks anything.',
      ),
      match('Which way fits?', { 'What do 2,000 students think of the opening hours?': 'Survey', 'Why does the cashier write everything down twice?': 'Watch, then ask', 'Which data do we need on the receipt?': 'Look at 20 old receipts', 'Which rules apply to scholarships?': 'Interview with the one who decides' }, 'Begin with the papers. Then you do not ask questions whose answers hang on the wall.'),
      note(
        'Asking well',
        table(['Rather not', 'Better'], ['“Do you want it to be faster?”', '“Tell me about the last time it was annoying.”'], ['“You surely check the ID, right?”', '“What happens when somebody comes to the window?”'], ['“Would you use an app?”', '“How did you do it last week?”'], ['“Do you need a report?”', '“What do you do with this list?”']),
        list('**Open** questions first: how, what, tell me. Yes-or-no questions only at the end, to check', 'Ask about the **past**, not the future. “Would you …?” always gets a polite yes', 'Be silent for three seconds longer than is comfortable. The best things come then', 'Ask about the exception: “And when does it go differently?”', 'Repeat it in your own words: “So if I have understood it right …”'),
      ),
      sort('Which question brings you further?', { 'Good question': ['How did you enroll last semester? Tell me from the beginning', 'What do you do when the system is down?', 'Can you show me the list that you use?'], 'Better not': ['Don’t you agree that paper is old-fashioned?', 'Would you pay for such an app?', 'Do you like our idea?'] }, 'On the right side stand questions that already contain the answer, or that ask for politeness.'),
      order('An interview of 40 minutes.', ['Who I am, what it is about, may I take notes?', 'Easy: what is your job, what does a normal day look like?', 'The core: show me how you do it, and when does it go wrong?', 'Check: “I have understood it like this …”', '“What have I forgotten to ask?”, and thank you'], 'The last question often brings the most important ten minutes. The pen is already put away, and people talk freely.'),
      note(
        'The problem in one paragraph',
        said('**The problem of** late grades **concerns** 3,000 students and 90 teachers. **It leads to** two weeks of waiting for scholarships, and about 200 calls per term. **A good solution** would let teachers enter grades from anywhere, before the deadline.'),
        'Read it to those whom it concerns. If they nod, you may go on. If they say “well, actually …”, you have just saved half a year.',
        careful('In this paragraph there is no app, no database and no AI. If one of them is in there, you have skipped the problem.'),
      ),
    ],
    ['People bring solutions. Look for the problem behind them.', 'Ask why, until you get to something that you can change.', 'Interview, watch, papers, survey: at least two of them.', 'Open questions about the past. Then be silent.', 'The problem in one paragraph, without any technology in it.'],
    [pick('Which question is the best one?', ['What happened the last time a payment went wrong?', 'Payments never go wrong, do they?', 'Would you like a better system?', 'Is it good?'], 'Open, and about something that really happened.'), pick('In the interview, everybody follows the rules. Watching them, nobody does. What do you write down?', ['Both. And you ask what makes the rule so hard to follow', 'Only the rule', 'Only the names of those who break it', 'Nothing'], 'There is always a reason. Often this reason is your real project.')],
  ),

  lesson(
    'Requirements that hold',
    'write down what a system must do, so that everybody understands the same thing',
    [
      note(
        'What it does, and how well',
        table(['Functional', 'Non-functional'], ['what it **does**', '**how well** it does it'], ['“A student can reserve a book”', '“The search answers in less than 2 seconds”'], ['“The cashier can cancel a payment”', '“It works on a phone from 2021”'], ['', '“Every access to a grade is written down”']),
        'The left side is told to you by everybody. You have to **ask** for the right one, because nobody mentions it, and everybody expects it: speed, security, availability, language, old devices, 5,000 people at the same time.',
      ),
      sort('Functional or not?', { Functional: ['A teacher can enter grades', 'The system warns if a book is overdue'], 'Non-functional': ['Available from 6 a.m. to 11 p.m.', 'Works with a screen reader', '500 people at the same time'] }, 'Not reaching the right side is the reason why systems are hated.'),
      note(
        'Good sentences',
        table(['Rule', 'Bad', 'Good'], ['Can be tested', '“fast”', '“in less than 2 seconds, with 200 users”'], ['One thing', '“prints and mails”', 'two sentences'], ['What, not how', '“in a dropdown”', '“can choose a room”'], ['Clear', '“should normally”', '“must”'], ['With a number', '–', 'R-14']),
        'The number is important. Later you write behind each drawing and each test which requirement it belongs to. If one has no test, you see it at once.',
        said('**R-14** A student can reserve a book that is lent out. The system tells her when it is back.\n**R-15** A reservation ends after 3 days, if the book is not picked up.\n**R-16** A student can have at most 3 reservations.'),
      ),
      pick('“The system must be user-friendly.” Make a requirement out of it.', ['A new student can enroll in under 10 minutes, without help. We test it with 8 people', 'The system must be very user-friendly', 'The system has beautiful colors', 'The system must have a manual'], 'Then there is a test with a result. Perhaps 6 of 8 manage it, and you know where the other two got stuck.'),
      note(
        'Rules with many ifs',
        'In an interview, people say sentences like this one. Did you notice what is missing?',
        rules,
        'This is a **decision table**. On top the questions, below what happens, and each column is one possible case. Three questions make 2 × 2 × 2 = 8 columns. If a column makes you think, you have found a question that nobody has answered.',
      ),
      value('A rule depends on 4 yes-or-no questions. How many columns does the complete table have?', 16, '2 × 2 × 2 × 2 = 16. Often some of them can be put together, because one answer makes the others unimportant.'),
      note(
        'User stories',
        'In agile teams you often write requirements in a shorter way, as a reminder to **talk** about it:',
        said('**As** a student **I want** to see my open fines, **so that** I can pay them before the enrollment.\n\n**It is done, when**\n– all open fines are there, with date and reason\n– “no fines” is shown if there are none\n– a paid fine disappears at once'),
        'The three lines below are the **acceptance criteria**. Without them, a story is only a wish.',
      ),
      order('What do you do with a wish?', ['Understand who needs it, and what for', 'Write it as one testable sentence', 'Ask what happens in the exceptions', 'Give it a priority, together with the client', 'Show it to the one who said it: is it right?'], 'The last step is called validation. People read their own words, and suddenly say: “Oh, but not on Saturdays!”'),
      note(
        'If two want the opposite',
        'The cashier wants to correct payments quickly. The accountant wants that nobody can ever change a payment. Both are right.',
        steps('Write down **both**, with name and reason', 'Look for the need behind it: “correct typing mistakes” and “see every change”', 'Suggest something that fulfills both: a correction is a **second** entry, the first one stays', 'If that is not possible: the one with the A in the RACI decides'),
        'Never decide it silently in the code. It comes back, always.',
      ),
      pick('Which requirement contradicts “The system works without internet”?', ['Every payment is checked with the bank at once', 'The font is big', 'It prints receipts', 'It runs on tablets'], 'So ask: what happens offline? Perhaps: collect the payments, and check them later, up to 500 pesos.'),
    ],
    ['Functional: what it does. Non-functional: how well.', 'Testable, one thing, what and not how, must and not should, with a number.', 'A decision table finds the cases that nobody has thought of.', 'A story needs acceptance criteria.', 'Contradictions are written down and decided, not hidden.'],
    [quality, quality, kind, columns],
  ),

  lesson(
    'Use cases: who does what with it',
    'draw a use case diagram, and tell a use case step by step with all its detours',
    [
      note(
        'The view from outside',
        'A **use case** is something that somebody wants to **achieve** with the system. Not “click on save”, but “borrow a book”. The diagram shows it all at one glance: who, and what.',
        graph([['s', 'Student', 0, 0, 'actor'], ['a', 'Reserve a book', 1, 0, 'oval'], ['b', 'Search for a book', 1, 1, 'oval'], ['c', 'Lend a book', 1, 2, 'oval'], ['l', 'Librarian', 2, 2, 'actor']], [['s', 'a', '', 'none'], ['s', 'b', '', 'none'], ['l', 'c', '', 'none'], ['l', 'b', '', 'none']], 'Library system: both may search, only one may lend'),
        table(['Sign', 'Is'], ['Stick figure', 'an **actor**: a role, not a person. Also another system or the clock'], ['Ellipse', 'a use case: verb and noun'], ['Line', 'takes part. No arrow, it says nothing about the direction']),
      ),
      sort('A use case, or too small?', { 'Use case': ['Borrow a book', 'Pay a fine', 'Extend a loan'], 'Too small, only a step': ['Type in the password', 'Click on OK', 'Open the menu'] }, 'The test: would somebody go home satisfied after it? After “extend a loan”, yes. After “open the menu”, no.'),
      pick('Ma’am Letty works as a librarian, and borrows books for herself. How many actors is she?', ['Two: librarian, and borrower', 'One, she is one person', 'None, she is staff', 'Three'], 'Actors are hats, not heads.'),
      note(
        'include and extend',
        table(['Word', 'Means', 'Arrow'], ['**«include»**', 'is **always** a part of it', 'from the big one to the part'], ['**«extend»**', 'comes **sometimes** in addition', 'from the extra to the big one']),
        graph([['b', 'Lend a book', 0, 0, 'oval'], ['c', 'Check the card', 0, 1, 'oval'], ['f', 'Pay a fine', 1, 0, 'oval']], [['b', 'c', '«include»', 'dash'], ['f', 'b', '', 'dash']], 'Checking the card always belongs to it. The fine, on the right, only sometimes: «extend»'),
        'Use both rarely. Many diagrams die of thirty dashed arrows. If you are not sure, leave them out, and write it into the text.',
      ),
      pick('“Send a text message” only happens when the student has ticked a box. How do you draw it to “Reserve a book”?', ['«extend», it comes only sometimes', '«include», it belongs to it', 'As an actor', 'Not at all, that is forbidden'], 'Always: include. Sometimes: extend.'),
      note(
        'The text is more important than the picture',
        'The ellipse only says **that** it exists. What really happens is in the description:',
        said('**Reserve a book**\n**Who:** student\n**Before:** she is signed in, the book is lent out\n**Main way:**\n1. She chooses the book.\n2. The system shows when it will probably be back.\n3. She confirms.\n4. The system puts her on the list, and tells her the place.\n**Detours:**\n1a. The book is there after all: the system says where it stands.\n3a. She already has 3 reservations: the system shows them, and offers to cancel one.\n**After:** the reservation exists, or nothing has changed.'),
        'The detours are the valuable part. The main way is known to everybody.',
      ),
      order('The main way of “Pay a fine”, at the window.', ['The librarian finds the student', 'The system shows the open fines', 'The librarian chooses one, and types in the amount', 'The system prints a receipt', 'The fine is marked as paid'], 'Always in turns: somebody does something, the system answers. No sentence about buttons and colors.'),
      match('Which detour belongs to which step?', { 'The librarian finds the student': 'There are two with the same name', 'The system shows the open fines': 'There are none', 'Types in the amount': 'It is less than the fine', 'Prints a receipt': 'The printer is out of paper' }, 'Go through each step and ask: what if not? This gives you half of your tests for free.'),
      note(
        'Mistakes that everybody makes at first',
        list('**The system as an actor of itself.** It is the box, not the stick figure', '**CRUD as four ellipses**: create, read, change, delete student. Better one: “manage students”', '**A flow chart out of ellipses**: use cases have no order', '**“User” as the only actor.** Who exactly? They may do different things', '**The login as the most important use case.** Nobody comes to the library to log in'),
      ),
      pick('Every night at 2 a.m., the system sends reminders. Who is the actor?', ['The clock, time', 'The administrator', 'The student who gets it', 'There is none, so it is no use case'], 'Somebody or something has to start it. Here it is the time.'),
    ],
    ['A use case is a goal that somebody reaches.', 'Actors are roles, also other systems and the clock.', 'include: always. extend: sometimes. Both rarely.', 'The description with its detours is the real work.', 'No CRUD zoo, no flow chart, no login as the center.'],
    [pick('Which one is a good use case?', ['Enroll in a subject', 'Database', 'Click on “Next”', 'User-friendly'], 'A verb, a noun, and somebody is happy afterwards.'), pick('“Check the balance” is a part of **every** payment. Which arrow?', ['«include», from Pay to Check the balance', '«extend», from Check the balance to Pay', 'A normal line', 'An arrow to the actor'], 'Always a part: include, from the whole to the part.')],
  ),

  lesson(
    'Data flow diagrams',
    'show which data come from where, what is done with them, and where they rest',
    [
      note(
        'Four signs',
        'A **DFD** does not show when something happens, and not who decides. It only shows how **data** move. It is old, from the seventies, and unbeatable if you want to understand an office with a lot of paper.',
        table(['Sign', 'Is', 'For example'], ['Box', 'somebody **outside**', 'Student'], ['Rounded box', 'a **process**: does something with data', '1 Lend a book'], ['Open box', 'a **store**: data rest here', 'Books'], ['Arrow', 'data that **flow**, with a name', 'card number']),
        graph([['s', 'Student', 0, 0, 'plain'], ['p', '1\nLend a book', 1, 0, 'round'], ['l', 'Loans', 1, 1, 'store']], [['s', 'p'], ['p', 'l', 'loan']]),
      ),
      match('What is it, in a DFD of the library?', { 'The student': 'Outside', 'Extend a loan': 'Process', 'The list of all books': 'Store', 'The number of the card': 'Data flow' }, 'Processes are verbs. Everything else is a noun.'),
      note(
        'First from very far away',
        'The **context diagram** is the first page: the whole system is **one** single process, and around it everybody who sends or gets data. No stores yet.',
        graph([['s', 'Student', 0, 0, 'plain'], ['l', 'Library system', 1, 1, 'round'], ['t', 'Librarian', 2, 0, 'plain'], ['c', 'Cashier', 1, 2, 'plain']], [['s', 'l', '', 'both'], ['t', 'l', '', 'both'], ['l', 'c', 'fines']]),
        'It answers one question: what belongs to us, and what does not? You would be surprised how often two people in the same meeting have two different answers.',
      ),
      note(
        'Then one step closer',
        'In **level 1** you open the circle. Now you see the parts, and the stores.',
        graph([['s', 'Student', 0, 0, 'plain'], ['a', '1\nLend', 1, 0, 'round'], ['b', 'Books', 2, 0, 'store'], ['l', 'Loans', 1, 1, 'store'], ['r', '2\nTake back', 0, 1, 'round'], ['f', '3\nWork out fines', 1, 2, 'round'], ['c', 'Cashier', 0, 2, 'plain']], [['s', 'a'], ['b', 'a'], ['a', 'l', 'loan'], ['s', 'r', 'book'], ['r', 'l'], ['l', 'f', 'overdue'], ['f', 'c']]),
        'Everything that goes into the big circle or comes out of it must also be here, not more and not less. This is called **balancing**. If “fines” go to the cashier in the first picture, they must do so in the second one, too.',
      ),
      value('In the context diagram, 5 arrows cross the border of the system. How many must cross it in level 1?', 5, 'The same five. Between the parts inside, there may be as many new ones as you like.'),
      note(
        'Four things that cannot be',
        table(['Mistake', 'Why not'], ['**Black hole**: only arrows in', 'what is it good for?'], ['**Miracle**: only arrows out', 'where do the data come from?'], ['Store to store', 'data do not walk by themselves'], ['Outside to store', 'nobody writes into your books without a check']),
        'All four can be found without knowing anything about the subject. So go through each process: something in, something out, and can the output be **made** out of the input?',
      ),
      pick('The process “Print diploma” gets only the student number out of the store “Students”. What is suspicious?', ['The grades are missing. You cannot make a diploma out of a number', 'Nothing', 'The student must be a store', 'There are too many arrows'], 'A gray hole: something goes in, but not enough. The most common mistake in practice.'),
      note(
        'DFD or flow chart?',
        table(['', 'DFD', 'Flow chart, activity diagram'], ['Shows', 'where data go', 'what happens after what'], ['Diamonds?', 'no, no decisions', 'yes'], ['Order?', 'none, all can run at the same time', 'from top to bottom'], ['Arrow is', 'data', '“then”']),
        'If you catch yourself writing “if not paid” on an arrow, you are drawing another kind of diagram.',
      ),
      sort('What may stand on an arrow of a DFD?', { Yes: ['order', 'exam result', 'list of absent students'], No: ['if paid', 'then', 'click'] }, 'Only things that you could write on a piece of paper and hand over.'),
      order('How do you draw one for an office that you do not know?', ['Who sends you something, and who gets something from you?', 'Draw the context diagram, and show it', 'What do you do with each paper that comes in?', 'Where do you keep it?', 'Check: no black holes, no miracles, all balanced'], 'Take one real form in your hand and follow it through the building. That is the best interview.'),
    ],
    ['Outside, process, store, flow.', 'Context diagram first: one circle, everybody around it.', 'Level 1 has the same arrows across the border.', 'No black holes, no miracles, no store to store.', 'No ifs, no order: only data.'],
    [flows, flows, pick('Which one is a process?', ['Work out the fine', 'Cashier', 'Loans', 'Card number'], 'Verb. It does something with data.')],
  ),

  lesson(
    'The data behind it',
    'find the things, their properties and their relations, and write a data dictionary',
    [
      note(
        'Nouns',
        'You already know ER diagrams from Information Management. Here is the way **to** them, out of an interview. Underline the nouns:',
        said('“A **student** borrows a **book** for seven days. Of some books we have several **copies**. If she brings it back too late, she pays a **fine**. Every book has at least one **author**, and stands on a **shelf**.”'),
        'Now go through them: is it a **thing** of its own, about which we want to know several things? Then it is an entity. Or only a **property** of another thing? Then it is an attribute.',
        table(['Noun', 'Is'], ['Student, Book, Author', 'entities'], ['Copy', 'an entity, and an important one!'], ['Shelf', 'a property of the copy, if we only need the number'], ['Fine', 'an entity: date, amount, paid?']),
      ),
      pick('Why is “Copy” an entity of its own?', ['The title belongs to the book, but it is a copy that is lent, lost or damaged', 'Because the word sounds nice', 'Because there are many books', 'It is not, it is an attribute'], 'If you overlook it, the library can only own each book once. A mistake that costs weeks, and one question in the interview.'),
      note(
        'How many?',
        'For each line, ask **two** questions, in both directions: at least how many, at most how many?',
        graph([['s', 'Student', 0, 0, 'blue'], ['l', 'Loan', 0, 1, 'gold'], ['c', 'Copy', 1, 1, 'blue'], ['b', 'Book', 1, 0, 'blue']], [['s', 'l', '1 to *', 'none'], ['c', 'l', '', 'none'], ['b', 'c', '1 to 1..*', 'none']]),
        table(['Written', 'Means'], ['`1`', 'exactly one'], ['`0..1`', 'none or one'], ['`*`', 'any number, also none'], ['`1..*`', 'at least one']),
        'A student borrows many copies, and a copy is borrowed by many students, one after the other. So **many to many**, and there you need something in between: the **loan**. It has its own data: from when, until when, returned on.',
      ),
      match('Read it aloud.', { '`1..*` at Author': 'A book has at least one author', '`0..1` at Loan': 'A copy is lent out once at the moment, or not at all', '`*` at Fine': 'A student has any number of fines, also none' }, 'Read every line aloud to the client. “A book has at least one author? Hm, the dictionary has none …”'),
      value('A student may borrow many copies, and a copy may be borrowed by many students over time. How many tables do you need for it in the end?', 3, 'Students, copies, and loans in between.'),
      note(
        'The data dictionary',
        'The diagram shows the things. The **data dictionary** says exactly what each field is. It is boring, and it prevents more quarrels than any other paper.',
        table(['Field', 'Is', 'Rule'], ['student_no', 'text, 9 signs', 'like 2026-0042, never a number'], ['due_on', 'date', 'lent_on + 7 days'], ['status', 'one of: lent, back, lost', 'begins with lent'], ['fine', 'whole number, centavos', '0 or more']),
        '“Number of students”: with those on leave? On which day? If accounting and the registrar count differently, the dictionary says who is right.',
      ),
      sort('Which rule belongs into the data dictionary?', { Yes: ['A phone number is a text with 11 digits', 'Status is one of: lent, back, lost', 'The amount is stored in centavos'], 'Not there': ['The button is blue', 'The server is in Singapore', 'The meeting is on Monday'] }, 'Everything about meaning, form and limits of data.'),
      note(
        'Who creates, who deletes?',
        'A **CRUD matrix** puts use cases and entities together: Create, Read, Update, Delete.',
        table(['', 'Book', 'Copy', 'Loan'], ['Buy a book', 'C', 'C', ''], ['Lend', 'R', 'R', 'C'], ['Take back', '', 'R', 'U'], ['Search', 'R', 'R', 'R']),
        'Look at the **columns**. Is there a C in each one? Otherwise, where do the data come from? Is there a D anywhere? What happens to a book that fell into the flood?',
      ),
      pick('In the column “Student” of the matrix there is only R, everywhere. What does that tell you?', ['Nobody creates students. Either a use case is missing, or they come from another system', 'All is fine', 'Students are read too often', 'The column must be deleted'], 'Ask: where do they come from? Then you find the interface to the registrar that nobody has mentioned.'),
      order('From the interview to the tables.', ['Underline the nouns', 'Decide: thing, or property?', 'Draw the lines, with numbers at both ends', 'Replace many to many by something in between', 'Write the dictionary, and read it to the client'], 'Then normalize, as in Information Management. Mostly there is nothing left to do.'),
    ],
    ['Nouns from the interview: thing or property?', 'Two questions for each line, in both directions.', 'Many to many needs something in between, with its own data.', 'The data dictionary says exactly what each field means.', 'CRUD: every thing needs somebody who creates it.'],
    [pick('A teacher teaches many subjects, a subject is taught by many teachers. What do you need?', ['An entity in between, like Assignment', 'Two tables with lists in them', 'Only one table', 'A foreign key in both'], 'With its own data: term, room, hours.'), pick('What does `0..1` mean?', ['None or one', 'Zero to one million', 'Exactly one', 'At least one'], 'So the field may stay empty.')],
  ),

  lab(
    'The library without a computer',
    'You are sitting with Ma’am Letty between the shelves. She talks, you listen.',
    note(
      'What she says',
      said('“So, a student comes with a book. I look at the card, whether it is still valid. Then I write into the big book: name, title, date. Seven days. Teachers may keep it for a whole term. If somebody still has an open fine, he gets nothing. But of course, if it is for the thesis …\nOn Fridays I go through the list, and write a note to those who are late. Five pesos per day. But not for Sundays. The money goes to the cashier, I only write the slip.\nAnd reference books never go out. Well, over the weekend, sometimes.”'),
    ),
    sort('Who is in the system, and who stands outside?', { 'Outside, sends or gets data': ['Student', 'Cashier', 'Teacher'], 'Inside, a store': ['The big book with the loans', 'The list of fines'] }, 'Ma’am Letty herself will work **with** the system, so she is an actor, too.'),
    pick('“But of course, if it is for the thesis …” What do you do with this half sentence?', ['Ask: who decides that, and how often does it happen?', 'Leave it out, it is not important', 'Build a button “thesis”', 'Tell her that rules are rules'], 'The words “but”, “well”, “sometimes” and “of course” are gold. Behind them live the real rules.'),
    match('Make testable requirements out of it.', { '“I look whether the card is valid”': 'No loan with an expired card', '“Seven days, teachers a term”': 'The due date depends on the role', '“He gets nothing”': 'No loan with an open fine, except with an approval', '“Not for Sundays”': 'Sundays do not count for the fine' }, 'Give each one a number. You will need them for the tests.'),
    value('A book was due on Friday the 5th, and is returned on Tuesday the 9th. Five pesos per day, Sundays do not count. How many pesos?', 15, 'Saturday, (Sunday), Monday, Tuesday: 3 days × 5 = 15. Ask her: does the day of the return count? What about holidays?'),
    pick('How many columns does the decision table have for: card valid? open fine? reference book? teacher?', ['16', '8', '4', '12'], '2 to the power of 4. Many of them can be put together: with an invalid card, nothing else matters.'),
    order('Draw the main way of “Lend a book”.', ['Ma’am Letty scans the card', 'The system checks: valid, no open fines', 'She scans the book', 'The system shows the date until when', 'The loan is stored, the student goes'], 'Each step gets its question: what if not?'),
    pick('In the context diagram: which arrow goes to the cashier?', ['Slip with name and amount', 'The book', 'if late', 'The card'], 'And one comes back: “paid”. Otherwise the fine stays open forever. That is another thing that she has not told you.'),
    pick('You read your list back to her. She says: “Yes, exactly. Only the thing with the reference books is different.” How do you feel?', ['Good: that is what reading back is for', 'Bad: I made a mistake', 'Annoyed: she should have said it earlier', 'Finished: the rest is right for sure'], 'Go through it again on Thursday, with the next librarian. She does it differently.'),
  ),
];
