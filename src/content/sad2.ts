/** Systems Analysis and Design, second half: draw it, test it, launch it, and keep it alive. */
import { bars, sequence } from './draw.ts';
import { across, bar, box, btn, field, item, phone, phones, sketch, tx, wait } from './phone.ts';
import { states } from './toys/sad.ts';
import { careful, graph, key, lab, lesson, list, match, note, one, order, pick, project, said, sort, steps, table, value, type Maker } from './types.ts';

const borders: Maker = (r) => {
  const [what, lo, hi] = one(r, [['The quantity', 1, 20], ['The age', 18, 60], ['The number of units', 3, 24], ['The number of tickets', 1, 6]] as const);
  const up = r() < 0.5;
  return up
    ? value(`${what} must be from ${lo} to ${hi}. You test the borders. What is the smallest number **above** the range that must be refused?`, hi + 1, `${hi} is still allowed, ${hi + 1} is not. Test both: then you find a < that should have been a <=.`)
    : value(`${what} must be from ${lo} to ${hi}. You test the borders. What is the biggest number **below** the range that must be refused?`, lo - 1, `${lo} is allowed, ${lo - 1} is not. Exactly here live the mistakes.`);
};
const impact: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['A new law: the receipt must show the tax separately', 'Adaptive', 'The world outside has changed, and the system has to follow.'],
    ['The total is wrong if there are more than 99 items', 'Corrective', 'Something is broken, and gets repaired.'],
    ['The cashiers want to search by phone number, too', 'Perfective', 'It works, and it gets better.'],
    ['The old library gets no updates anymore, we replace it before something happens', 'Preventive', 'Nothing is broken yet.'],
    ['The new version of Android asks for another permission', 'Adaptive', 'The environment has changed.'],
    ['Nobody dares to touch the file with 4,000 lines, so we cut it into pieces', 'Preventive', 'So that later changes get cheaper.'],
  ] as const);
  return pick(`“${text}.” Which kind of maintenance is it?`, [right, ...['Corrective', 'Adaptive', 'Perfective', 'Preventive'].filter((x) => x !== right)], why);
};
const relation: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['An order and its lines. Without the order, the lines make no sense', 'Composition: a part that dies with the whole', 'The filled diamond stands at the order.'],
    ['A teacher and a student know each other in a class', 'Association: a normal line', 'They know each other, and both live on without the other.'],
    ['A cashier is an employee, with everything that an employee has', 'Inheritance: the hollow arrow', '“Is a” is inheritance. The arrow points to the more general one.'],
    ['A house and its rooms', 'Composition: a part that dies with the whole', 'Tear down the house, and the rooms are gone.'],
  ] as const);
  const all = ['Composition: a part that dies with the whole', 'Association: a normal line', 'Inheritance: the hollow arrow'];
  return pick(`${text}. What do you draw?`, [right, ...all.filter((x) => x !== right)], why);
};

export const SAD2 = [
  lesson(
    'What happens after what',
    'draw a process with an activity diagram, and a conversation with a sequence diagram',
    [
      note(
        'The activity diagram',
        'It shows the **order** of things: one after the other, with decisions, and also things that happen at the same time.',
        graph([['s', '', 0.5, 0, 'start'], ['a', 'Scan the card', 0.5, 1, 'round'], ['q', 'valid?', 0.5, 2, 'ask'], ['b', 'Scan the book', 0, 3, 'round'], ['n', 'Send to the office', 1, 3, 'round'], ['e', '', 0, 4, 'end'], ['f', '', 1, 4, 'end']], [['s', 'a'], ['a', 'q'], ['q', 'b', 'yes'], ['q', 'n', 'no'], ['b', 'e'], ['n', 'f']]),
        table(['Sign', 'Is'], ['Filled circle', 'start'], ['Circle in a circle', 'end'], ['Rounded box', 'something is done'], ['Diamond', 'a decision. Each way out has a condition'], ['Thick bar', 'from here on **at the same time**, and later: wait for all']),
      ),
      pick('In an activity diagram, a diamond has two ways out: “paid” and “more than 500 pesos”. What is wrong?', ['They do not exclude each other: what if both are true, or none?', 'It needs three ways', 'Diamonds have no text', 'Nothing'], 'All ways out together must cover every case, and only one may fit. Like the columns of a decision table.'),
      note(
        'At the same time',
        graph([['a', 'Payment is there', 0.5, 0, 'round'], ['f', '', 0.5, 1, 'bar'], ['b', 'Print receipt', 0, 2, 'round'], ['c', 'Tell the library', 1, 2, 'round'], ['j', '', 0.5, 3, 'bar'], ['e', 'Enroll', 0.5, 4, 'round']], [['a', 'f'], ['f', 'b'], ['f', 'c'], ['b', 'j'], ['c', 'j'], ['j', 'e']]),
        'After the first bar both begin, in any order. At the second bar, everybody waits until **both** are finished. If one of them hangs, everything hangs. So ask: do we really have to wait for the library?',
        'If several people take part, draw **swimlanes**: one lane for each role. Then you see at one glance how often the paper wanders from one desk to the other. Mostly this is what costs the time.',
      ),
      value('A process takes 5 minutes of work, but the paper lies on 4 desks, for 2 days each. How many days does the student wait?', 8, '4 × 2 = 8 days, for 5 minutes of work. A faster program for the 5 minutes changes nothing at all.'),
      note(
        'The sequence diagram',
        'It shows a **conversation**: who says what to whom, from top to bottom. One diagram for **one** case, for example: the main way of “Reserve a book”.',
        sequence(['Student', 'Page', 'Server', 'Books'], [[0, 1, 'reserve'], [1, 2, 'reserve(41)'], [2, 3, 'copies free?'], [3, 2, 'none', 'dash'], [2, 2, 'put on the list'], [2, 1, 'place 2', 'dash'], [1, 0, '“You are number 2”', 'dash']]),
        table(['Line', 'Is'], ['full', 'a call, a question'], ['dashed', 'the answer'], ['the line downwards', 'time. What stands lower happens later']),
        'If you draw it, you notice what is missing. Who tells the student when the book is back? Aha, one more message, and it begins at “Books”.',
      ),
      match('Which diagram helps?', { 'In which order does the office work on a request?': 'Activity diagram', 'Which parts talk to each other when somebody pays?': 'Sequence diagram', 'Who can do what with the system?': 'Use case diagram', 'Where do the data go?': 'Data flow diagram' }, 'You do not need all of them. Draw the one that answers the question that you have right now.'),
      order('A sequence diagram for “Sign in”. In which order do the messages come?', ['Browser → server: name and password', 'Server → database: find the user', 'Database → server: user with the hash', 'Server compares the hash', 'Server → browser: a token'], 'The password never goes to the database. If somebody draws it like that, you find the mistake on paper, and not in the newspaper.'),
      pick('How do you draw “if the password is wrong” in a sequence diagram?', ['With a frame around it, called alt, or in a second diagram', 'With a diamond', 'Not at all', 'With a red arrow'], 'Frames have a word in the corner: alt for either-or, opt for perhaps, loop for again and again. More than two frames, and nobody can read it.'),
    ],
    ['Activity: order, decisions, things at the same time.', 'The ways out of a diamond exclude each other, and cover everything.', 'Mostly the waiting costs time, not the work.', 'Sequence: one case, one conversation, from top to bottom.', 'Draw what answers a question, not everything that exists.'],
    [pick('What does the second thick bar say?', ['Wait until all of them are finished', 'Here it ends', 'A decision', 'An error'], 'The first one splits, the second one brings together.'), pick('What does a dashed arrow mean in a sequence diagram?', ['An answer', 'A mistake', 'A slow call', 'A secret'], 'The question is a full line, the answer a dashed one.')],
  ),

  lesson(
    'Classes and states',
    'turn an analysis into a class diagram, and find forgotten cases with a state machine',
    [
      note(
        'From nouns to classes',
        'The entities from the analysis become classes. In addition they get what they can **do**: verbs from the use cases.',
        graph([['m', 'Member---name\ncardUntil---mayBorrow()', 0, 0, 'blue'], ['l', 'Loan---dueOn---extend()\nfine(today)', 0, 1, 'gold'], ['c', 'Copy---number\nstate', 1, 1, 'blue'], ['b', 'Book---title\nisbn', 1, 0, 'blue']], [['m', 'l', '1 to *', 'none'], ['c', 'l', '', 'none'], ['b', 'c', '', 'own']], 'Three parts: name, data, what it can do'),
        'Where does `fine()` belong? To the one who **has** what is needed for it: the loan knows its due date. If you put it into Member, the member has to ask the loan for everything. This rule has a name: **information expert**.',
      ),
      note(
        'The lines',
        table(['Line', 'Read', 'Example'], ['normal', 'knows', 'Teacher – Subject'], ['filled diamond', 'consists of, and they die together', 'Order ◆– OrderLine'], ['hollow arrow', 'is a', 'Cashier → Employee'], ['dashed arrow', 'needs for a moment', 'Report ⇢ Printer']),
        graph([['e', 'Employee', 0.5, 0, 'blue'], ['c', 'Cashier', 0, 1], ['t', 'Teacher', 1, 1]], [['c', 'e', '', 'is'], ['t', 'e', '', 'is']]),
        careful('Inheritance is used too early. “A student can also be an employee” breaks the most beautiful tree. Then it is better: a **person has roles**.'),
      ),
      pick('A student works in the library as an assistant. With the classes Student and Employee under Person: what is the problem?', ['One person would have to be two objects. Better: a person has several roles', 'Students may not work', 'Employee must be under Student', 'There is none'], 'Roles come and go. Classes stay.'),
      sort('Who should know it?', { Loan: ['Is it overdue?', 'How much is the fine today?'], Member: ['Is the card still valid?', 'How many open loans do I have?'], Book: ['How many copies are free?'] }, 'Always the one who has the data. Then everything else only has to ask.'),
      note(
        'Things that live',
        'An order is new, then paid, then sent. What is allowed depends on its **state**. For such things, draw a **state machine**:',
        states,
        'Did you notice the two holes? A sent package cannot be canceled, and nobody has thought of a **return**. This is what the diagram is for: to go through every state, and to ask for each event “and what if now?”',
      ),
      note(
        'As a drawing, and as a table',
        graph([['s', '', 0.5, 0, 'start'], ['n', 'New', 0.5, 1, 'round'], ['p', 'Paid', 0.5, 2, 'round'], ['t', 'Sent', 0, 3, 'round'], ['x', 'Off', 1, 3, 'round'], ['d', 'Done', 0, 4, 'round']], [['s', 'n'], ['n', 'p', 'pay'], ['p', 't', 'ship'], ['p', 'x', 'refund'], ['t', 'd', 'deliver']]),
        table(['', 'pay', 'ship', 'deliver', 'refund'], ['**New**', 'Paid', '–', '–', '–'], ['**Paid**', '–', 'Sent', '–', 'Off'], ['**Sent**', '–', '–', 'Done', '**?**']),
        'The table is not as pretty, but no field can be forgotten. Each “–” is a decision, too: this is not allowed, and the program must refuse it.',
      ),
      value('A thing has 5 states, and there are 4 events. How many fields do you have to think about in the table?', 20, '5 × 4 = 20. In most projects, 6 of them are drawn, and the other 14 are found by the users.'),
      match('Event or state?', { Paid: 'State: it lasts for a while', 'Payment arrives': 'Event: it happens in one moment', Overdue: 'State, begun by the calendar', 'Midnight': 'Event of the clock' }, 'States are adjectives, events are moments.'),
      pick('In the database, an order has the fields `isPaid`, `isSent`, `isCanceled` and `isDelivered`, each one yes or no. What is the danger?', ['16 combinations are possible, also “canceled and delivered”. One field “state” allows only the five real ones', 'Four fields are too few', 'yes and no are slow', 'There is none'], '2 × 2 × 2 × 2 = 16, and eleven of them are nonsense. Sooner or later, one of these is in your table.'),
    ],
    ['Class: name, data, what it can do.', 'Who has the data also does the calculating.', 'Diamond: consists of. Hollow arrow: is a. Inheritance rarely.', 'State machine: for each state and each event, ask what happens.', 'One field for the state, not four switches.'],
    [relation, relation, pick('What do you draw for something that is allowed or not, depending on what has happened before?', ['A state machine', 'A use case diagram', 'A data flow diagram', 'A pie chart'], 'Orders, applications, rooms, tickets: nearly everything interesting has states.')],
  ),

  lesson(
    'Drawing before coding: wireframes',
    'sketch screens, let real people try them on paper, and throw away the first idea',
    [
      note(
        'Boxes, not colors',
        'A **wireframe** is a sketch of a screen: what is there, how important, what comes next. No colors, no logo. On purpose! If it looks finished, people talk about the blue. If it looks like a sketch, they talk about the content.',
        phones(sketch('“Where do I see the date?”', bar('My loans'), box('Due today', 's', 40), item('Book 1', 'until Friday', '⟳'), item('Book 2', 'until Monday', '⟳'), btn('Search', 'wide')), ['“Could the blue be darker?”', bar('My loans'), box('Due today', 'g', 40), item('Book 1', 'until Friday', '⟳'), item('Book 2', 'until Monday', '⟳'), btn('Search', 'wide')]),
        table(['Kind', 'Takes', 'Good for'], ['Paper and pen', '5 min', 'ten ideas'], ['Wireframe', '1 hour', 'talking about the order'], ['Clickable prototype', '1 day', 'letting people try'], ['Code', 'weeks', 'what has survived all that']),
      ),
      pick('Why do you show the client a gray sketch, and not a beautiful picture?', ['So that you talk about what is on it, and he dares to change something', 'Because you cannot draw', 'Gray is modern', 'Colors are expensive'], 'Nobody wants to criticize something that looks like a lot of work.'),
      note(
        'First the question, then the screen',
        'For each screen, write three lines before you draw:',
        said('**Who** is standing here? A student with one hand on the handrail of a jeepney.\n**What** does she want? To know whether she has to bring back a book today.\n**What next?** Extend it, and put the phone away.'),
        'From this follows what is big, and what is small. “Due today” is at the top. The authors are not needed here at all.',
      ),
      order('How important are these things on the screen “My loans”?', ['Due today', 'The list, with dates', 'Extend', 'Search for new books'], 'Order means: position, size, contrast. If all are equally big, the user has to do your work.'),
      note(
        'The way through',
        'One screen is easy. The connections are hard. Draw all of them as small boxes, with arrows:',
        graph([['f', 'Pay a fine', 0, 0], ['h', 'My loans', 0, 1, 'blue'], ['s', 'Search', 1, 0], ['b', 'Book', 1, 1], ['r', 'Reserved!', 1, 2, 'gold']], [['h', 'f'], ['h', 's'], ['s', 'b'], ['b', 'r'], ['r', 'h']]),
        list('Is there a way **back** from everywhere?', 'How many taps to the thing that is needed most often?', 'Where does somebody end up who comes from a message?', 'What is after the last screen? A good end says what happens now'),
      ),
      note(
        'The four forgotten screens',
        'Everybody draws the screen with five beautiful entries. But most people see it first like this:',
        phones(['Empty', bar('Loans'), tx('No books yet', 'mid'), tx('Find one, and it will be here.', 'gray'), btn('Search', 'wide')], ['Loading', bar('Loans'), wait(), tx('Loading …', 'gray')]),
        phones(['Error', bar('Loans'), tx('No connection', 'mid red'), tx('This is from yesterday, 6 p.m.', 'gray'), item('Clean Code', 'until Monday'), btn('Try again', 'line wide')], ['Too much', bar('Loans'), field('Filter', 'nol'), item('Noli Me Tangere', '3 of 214'), item('Nolisoli', '')]),
        'Empty, loading, error, too much. Draw all four, for each list. Otherwise the programmer invents them at 2 a.m.',
      ),
      match('Which screen was forgotten?', { 'A new user sees a white page': 'Empty', 'People tap five times, because nothing moves': 'Loading', 'In the elevator, the app shows “null”': 'Error', '2,000 entries, and no way to search': 'Too much' }, 'Four questions, for every screen that shows data.'),
      note(
        'Five people are enough',
        'Give somebody your paper, or a clickable prototype, and a **task**: “You want to keep this book for longer.” Then be silent. You are the computer: if she taps with her finger, you put down the next sheet.',
        list('Not: “Do you like it?” But: “What do you think will happen if you tap here?”', 'If she hesitates, do not help. Write it down', 'After five people you have seen most of the big problems. Repair them, then ask five new ones', 'Choose people who will really use it, not your friends from IT'),
        careful('If three of five do not find the button, the three are not stupid. The button is in the wrong place.'),
      ),
      pick('In the test, somebody asks: “What do I have to do now?” What do you answer?', ['“What would you do if I were not here?”', '“Tap on the top right.”', '“That is obvious.”', '“Read the manual.”'], 'As soon as you help, you do not learn anything anymore.'),
      match('What did you learn from the test?', { 'Four of five tap on the picture of the book': 'The picture must open it, too', 'She reads the line twice, and shakes her head': 'The text is not clear', 'He goes back three times': 'He expected it somewhere else', 'She says “nice”, and does not find the button': 'Her fingers tell more than her words' }, 'Write down what they **do**, with the time. What they say comes after that.'),
    ],
    ['Gray sketches: so that you talk about the content.', 'Who, what, what next: three lines before you draw.', 'Draw the way through all screens, also back.', 'Empty, loading, error, too much.', 'Five people, one task, and be silent.'],
    [pick('What do you test with a paper prototype?', ['Whether people find their way', 'The speed', 'The colors', 'The database'], 'With paper, scissors, and five people. It costs one afternoon.'), pick('Which state is forgotten the most?', ['Empty: the first day of a new user', 'Five entries', 'The logo', 'The menu'], 'And it is exactly the first impression.')],
  ),

  lesson(
    'From analysis to design',
    'cut a system into parts that do not get in each other’s way',
    [
      note(
        'What becomes how',
        'The analysis is approved. Now you decide how it is built. You go from big to small:',
        table(['Decide', 'For example'], ['Shape', 'web app, one server, one database'], ['Parts', 'loans, members, payments, messages'], ['Borders between them', 'which part may call which, and with what?'], ['Data', 'tables, keys, indexes'], ['Screens', 'from the wireframes'], ['The dangerous places', 'sign-in, rights, backup']),
        'You learned about the big shapes in Systems Integration. Here it is about the **cut** through the middle.',
      ),
      note(
        'Tight inside, loose outside',
        table(['Word', 'Asks', 'You want'], ['**Cohesion**', 'does everything in here belong together?', 'much'], ['**Coupling**', 'how much must the parts know about each other?', 'little']),
        'A good part can be described in **one** sentence without “and”: “knows who has borrowed what”. And if you change it inside, nobody outside notices.',
        'The test: “The fine for teachers changes.” How many files do you have to open? One: well cut. Seven: badly cut.',
      ),
      sort('High or low cohesion?', { 'High, good': ['A part that works out fines', 'A part that sends messages, no matter which way'], 'Low, bad': ['`Utils`, with 90 functions about everything', '`Manager`, that loads, checks, prints and mails'] }, 'Names like Utils, Helper, Manager and Common are a sign that nobody knew what the part is for.'),
      note(
        'A door with a sign on it',
        'Each part has an **interface**: the few things that others may use. Everything else is private.',
        graph([['l', 'Loans---lend(), giveBack()', 0, 0, 'blue'], ['m', 'Messages---tell(member, text)', 0, 1, 'gold'], ['s', 'SMS', 0, 2], ['e', 'E-mail', 1, 2]], [['l', 'm', 'uses'], ['s', 'm', '', 'is'], ['e', 'm', '', 'is']]),
        '“Loans” only says: tell her! Whether it becomes a text message, a mail or a letter is not its business. If the SMS company goes bankrupt, you change **one** place.',
      ),
      pick('The part “Loans” reads directly from the table of “Payments”, to see whether a fine is open. What is the problem?', ['If Payments changes its table, Loans breaks. It should ask Payments', 'Reading is slow', 'None, it is the same database', 'Payments gets jealous'], 'Ask through the door: `payments.openFines(member)`. Then both can change what is behind it.'),
      note(
        'Build, buy, or take?',
        table(['', 'Good if', 'Costs'], ['**Build**', 'it is what makes you special', 'time, and maintenance forever'], ['**Buy**', 'everybody needs the same: salaries, mail', 'money every month'], ['**Open source**', 'there is a good one with a living community', 'time to learn, and to update']),
        'Never build your own: sign-in, encryption, payment, a calendar with holidays and time zones. Others have already made all the mistakes there.',
      ),
      match('Build, buy, or take?', { 'The rules for loans of this library': 'Build', 'Accept card payments': 'Buy a service', 'A PDF out of a page': 'Take a library', 'Sign in with a second factor': 'Take something proven' }, 'Ask: would a client come to us because of this part? If not, do not build it yourself.'),
      note(
        'Security is no paint',
        'It cannot be put on at the end. So ask during the design, for each arrow in your diagram:',
        table(['Question', 'Example'], ['Can somebody pretend to be another one?', 'who may call `giveBack()`?'], ['Can somebody change data on the way?', 'the amount in the form!'], ['Can somebody deny it?', 'is there a log of who canceled the fine?'], ['Can somebody read too much?', 'does the search show phone numbers?'], ['Can somebody stop it all?', '10,000 reservations per second']),
        'This list is a short form of **STRIDE**, a method for thinking like an attacker, on paper, before there is anything to attack.',
      ),
      order('From the approved analysis to the first line of code.', ['Choose the shape of the system', 'Cut it into parts, and write one sentence about each', 'Decide what they may ask each other', 'Design tables and screens', 'Go through one use case with your finger: does every step have a home?'], 'The last step is called a walkthrough. Something is always homeless.'),
      pick('Going through “Lend a book” with your finger, you find no part that checks whether the card is valid. What does this tell you?', ['The design has a hole: it belongs into Members', 'It is not important', 'The programmer will think of it', 'The use case is wrong'], 'This is why you do it on paper: a new box takes ten seconds.'),
    ],
    ['Tight inside (cohesion), loose outside (coupling).', 'One sentence per part, without “and”.', 'Others only come in through the door.', 'Build only what makes you special.', 'Ask for each arrow: how could somebody abuse it?'],
    [pick('What do you want between two parts?', ['Little coupling', 'Much coupling', 'No interface', 'A common table'], 'The less they know about each other, the easier each one can change.'), pick('Which part has the best cohesion?', ['FineCalculator', 'CommonUtils', 'MainManager', 'Stuff'], 'The name already says the one thing that it does.')],
  ),

  lesson(
    'Testing: from the sentence to the proof',
    'make test cases out of requirements, and find mistakes at the borders',
    [
      note(
        'Four levels',
        table(['Level', 'Tests', 'Done by'], ['**Unit**', 'one function', 'who wrote it'], ['**Integration**', 'parts together', 'the team'], ['**System**', 'the whole thing, against the requirements', 'testers'], ['**Acceptance** (UAT)', 'does it help in real life?', 'the **client**']),
        'Verification asks: did we build it **right**? Validation asks: did we build the **right thing**? You can pass the first one with 100%, and fail the second one completely.',
      ),
      match('Which level?', { 'The function fine() gives 15 for three days': 'Unit', 'After a payment, the library knows about it': 'Integration', 'With 200 users, the search still takes less than 2 seconds': 'System', 'Ma’am Letty works a whole morning with it': 'Acceptance' }, 'Each level finds other mistakes. None of them replaces another one.'),
      note(
        'A test case',
        said('**T-14.2** for requirement **R-14**\n**Before:** Ana has 3 reservations.\n**Do:** Ana reserves a 4th book.\n**Expected:** Message “at most 3”, with the list, and no new reservation.\n**Result:** ✗ She gets a 4th one.\n**Date, who:** March 3, Carla'),
        'So exact that somebody else gets the same result. “Test the reservation” is no test case.',
        'And each requirement needs at least one. Make a table: requirements on the left, tests on top. An empty line is a requirement that nobody has ever checked. This is called **traceability**.',
      ),
      note(
        'Not all, but the right ones',
        'From 1 to 20 pieces may be ordered. Do you test 1, 2, 3, … 20? No. **Group** the values: within a group, the program does the same thing.',
        table(['Group', 'Take one'], ['less than 1', '0'], ['1 to 20', '7'], ['more than 20', '21'], ['no number', '“abc”, empty']),
        'And then look at the **borders**, because there the mistakes live: 0, 1, 20, 21. Somebody always writes `<` instead of `<=`.',
      ),
      value('A field takes 5 to 60 units. You test the borders: 4, 5, 60, and which other number?', 61, 'Just outside and just inside, at both ends: 4 and 5, 60 and 61. Four tests that find more than forty random ones.'),
      sort('A loan lasts 7 days. Which tests are worth it?', { 'Yes': ['Returned on day 7', 'Returned on day 8', 'Returned on the same day', 'Returned over New Year'], 'Brings nothing new': ['Returned on day 3, if day 4 is tested', 'The same test with another name of a student'] }, 'Borders, and strange days: the end of the year, February 29, the change of a month.'),
      note(
        'A good bug report',
        table(['Part', 'Example'], ['Title', 'Fine is 0 if the book is returned on a Monday'], ['Steps', '1. Loan due Friday 2. Return on Monday'], ['Expected', '₱10 (Saturday and Monday)'], ['Seen', '₱0'], ['Where', 'version 1.4, Chrome, phone'], ['How bad', 'money is missing, every week']),
        'Two different things: **severity** says how bad it is, **priority** says how soon it is repaired. A wrong name on the home page is not severe, but urgent. A crash that happens once in ten years is severe, but not urgent.',
      ),
      pick('The app crashes if a student is 130 years old. How do you judge it?', ['Severe, but low priority', 'Not severe, but urgent', 'Severe and urgent', 'Not a bug'], 'It crashes, so it is severe. But who is 130? Repair it when you are there anyway.'),
      note(
        'Repaired, and something else is broken',
        'Every change can break something that worked yesterday. So after each repair, run the **old** tests again: this is a **regression test**. By hand nobody does it for long. That is why tests are automated.',
        bars([['Good way', 20], ['Borders', 30], ['Errors', 35], ['Strange', 15]], { unit: '%', cap: 'Where good testers spend their time. Beginners spend 90% on the good way' }),
      ),
      order('The client tests before going live (UAT). In which order?', ['Choose real tasks: a normal Monday, and a terrible one', 'Use real, but anonymous data', 'The staff does it alone, you watch in silence', 'Collect everything, and decide what must be repaired before the start', 'Sign'], 'And not the boss tests, but the people who will work with it every day.'),
      pick('Two days before the start: 214 tests, 209 green, 5 red. Do you go live?', ['It depends on which five. One wrong fine is enough for a no, five typos are a yes', 'Yes, 98% is an A', 'No, never with a single red one', 'Ask the horoscope'], 'So decide **beforehand** what must be green. Then nobody has to be a hero on Friday.'),
    ],
    ['Unit, integration, system, acceptance.', 'Built right, and the right thing: two questions.', 'Each requirement has a test. An empty line is a hole.', 'One value from each group, and all the borders.', 'After every repair: the old tests again.'],
    [borders, borders, pick('What does UAT stand for?', ['User acceptance test', 'Ultra automatic testing', 'Unit and system test', 'Under all temperatures'], 'The client checks whether it helps in real life, and signs.')],
  ),

  lesson(
    'Going live',
    'move from the old to the new without closing the shop',
    [
      note(
        'Four ways to switch',
        table(['Way', 'Good', 'Bad'], ['**Direct**: old off, new on', 'cheap, clear', 'no net below'], ['**Parallel**: both for some weeks', 'safe, one can compare', 'double work'], ['**Pilot**: first one branch', 'mistakes stay small', 'takes longer'], ['**In phases**: one function after the other', 'nobody has to learn all at once', 'old and new must fit together']),
      ),
      match('Which way fits?', { 'Salaries of 3,000 people': 'Parallel: both calculate, for two months', 'A supermarket with 40 branches': 'Pilot: one branch first', 'A new calculator on the website': 'Direct: nothing bad can happen', 'Enrollment, payment, library, one after the other': 'In phases' }, 'The question is always: what happens if it does not work on Monday morning?'),
      note(
        'The data have to come along',
        'Moving data is often half of the work, and appears in no plan. Old data are dirty:',
        table(['Found', 'Decide'], ['three students called “test”', 'throw away, after asking'], ['birthday 01/01/1900, 400 times', 'empty, and ask at the next visit'], ['the same person twice, with ñ and with n', 'put together, by hand'], ['fines from 2003', 'the client decides, not you']),
        'Write a program for it, run it on a **copy**, count, compare, repair, again. After the third time it works without surprises. Then do it for real.',
      ),
      value('The old system has 12,480 members. 230 are doubles, 50 are tests. How many must be in the new one?', 12200, '12,480 − 230 − 50 = 12,200. Know the number **before** you move. Then you can check it afterwards.'),
      note(
        'The checklist for the day',
        said('**Before**\n☐ Backup made, and **restored once** as a test\n☐ Everybody knows the date, and the phone number\n☐ Way back is written down, takes 20 minutes\n**During**\n☐ Old system: only reading\n☐ Move the data, compare the numbers\n☐ Go through 5 real cases\n☐ 2 p.m.: go or no go, Ma’am Reyes decides\n**After**\n☐ Somebody of us sits in the library, all week'),
        'Pilots have flown for 30 years, and still read the list aloud. Not because they do not know it, but because they are human.',
      ),
      pick('What is the most important line on the list?', ['The way back is written down and tried', 'The new logo is there', 'The party is ordered', 'All windows are closed'], 'With a way back, everybody is calm. Without one, everybody hopes.'),
      note(
        'People learn by doing',
        list('**Shortly before**, not two months before: after two weeks, everything is forgotten', 'With **their** data and **their** tasks: “A student brings back a book with a torn page”', 'In small groups, everybody types himself', 'First train two people very well. On Monday everybody asks **them**, not the hotline', 'One page with pictures next to the monitor. The manual with 80 pages is for you'),
      ),
      sort('Which one belongs into the short guide for the staff?', { Yes: ['Lend a book: three pictures', 'What do I do if the scanner does not work?', 'The phone number for help'], No: ['The ER diagram', 'The history of the project', 'How the password is hashed'] }, 'For the person at the counter, with somebody waiting in front of her.'),
      note(
        'The first week',
        'It will be slower than before. That is normal, and you have to say it **beforehand**: “For two weeks it takes longer. After that, it is faster than today.” Otherwise everybody believes on Tuesday that it has failed.',
        steps('Every evening, 15 minutes: what went wrong today?', 'Repair small things at once, everybody sees it, and trust grows', 'Collect the big things, do not repair them in a panic', 'After two weeks: switch off the old one, but keep it readable'),
      ),
      pick('On the third day, a colleague secretly writes everything in the old book again. What do you do?', ['Ask her what the book can do that the system cannot', 'Take the book away from her', 'Tell the boss', 'Ignore it'], 'Perhaps the system has no place for “knows him personally, brings it tomorrow”. This is a requirement.'),
    ],
    ['Direct, parallel, pilot, in phases: what if it does not work on Monday?', 'Moving data: on a copy, count, compare, three times.', 'A checklist, with a tried way back.', 'Train shortly before, with real tasks.', 'Say beforehand that it will be slower for two weeks.'],
    [pick('Which way is the safest for salaries?', ['Parallel', 'Direct', 'On New Year’s Eve', 'Without a backup'], 'Both calculate, and you compare every peso.'), pick('When do you train the staff?', ['A few days before the start', 'Half a year before', 'After the first complaints', 'Never, it is intuitive'], 'And with their own tasks.')],
  ),

  lesson(
    'The next ten years',
    'keep a system alive: changes, their consequences, and the day when it may end',
    [
      note(
        'The longest phase',
        'The system is live, the team is proud, and everybody thinks it is finished. In truth, more than half of all the money is still to be spent. Because the world does not stand still.',
        table(['Kind', 'Why', 'Example'], ['**Corrective**', 'something is broken', 'the fine is wrong on Mondays'], ['**Adaptive**', 'the world has changed', 'new law, new Android'], ['**Perfective**', 'it could be better', 'search by phone number'], ['**Preventive**', 'so that it does not break', 'replace an old library']),
        'Everybody pays for the first three. You have to fight for the fourth one, and it is the one that saves money.',
      ),
      sort('Which kind of maintenance?', { Corrective: ['The receipt shows the wrong date', 'The app closes when you turn the phone'], Adaptive: ['The tax goes from 12 to another percentage', 'The bank changes its interface'], Perfective: ['The list can be sorted by name, too'], Preventive: ['A new disk, before the old one dies'] }, 'Broken, changed around you, better, or before something happens.'),
      note(
        'A wish has a price',
        '“Teachers shall be able to borrow for two terms.” One sentence. Before you say yes, follow the threads:',
        graph([['w', 'Two terms---for teachers', 0.5, 0, 'gold'], ['r', 'R-7, R-9', 0, 1], ['c', 'Loan.dueOn()', 1, 1, 'blue'], ['t', '6 tests', 0, 2], ['s', 'Screen, receipt, reminder', 1, 2]], [['w', 'r'], ['w', 'c'], ['r', 't'], ['c', 's']]),
        'This is an **impact analysis**. Now the numbers of the requirements pay off: R-7 is in the test table, in the use case, in the class. Without them, you search for two days, and still miss the reminder.',
      ),
      order('From the wish to the change.', ['Write it down: who, what, why', 'Impact analysis: what does it touch, what does it cost?', 'The client decides', 'Change it, with a new test', 'Run all the old tests', 'Release it, and tell the people'], 'For small things this takes ten minutes. But do not leave out any step.'),
      pick('A change of “one line” goes live directly, on Friday at 5 p.m., without a test. What has been saved?', ['Ten minutes. The price may be a weekend', 'Nothing can happen with one line', 'Much time', 'The client is happy'], 'In 2012, a stock trading company lost over 400 million dollars in 45 minutes, because one of eight servers did not get the new version.'),
      note(
        'Debts',
        '“We do it quickly now, and properly later.” This is called **technical debt**. Like with money: sometimes it is sensible to borrow. But there is **interest**: every later change takes longer, because of the quick thing from back then.',
        table(['Healthy', 'Sick'], ['done on purpose, written down', 'nobody knows about it'], ['with a date for paying it back', '“someday”'], ['one hour of 8 goes into repairs', 'only new things, for years']),
        key('Leave every file a bit cleaner than you found it. Like a campsite.'),
      ),
      sort('Is it technical debt?', { Yes: ['The price is calculated in three places', 'No tests, because the demo was on Monday', 'The version of the framework is six years old'], No: ['The client wants a new report', 'It rains into the server room'] }, 'Debt is what makes **every** later change more expensive.'),
      note(
        'Versions',
        'Tell people what has changed, in **their** language. Three numbers, as you know from npm: big, new, repaired.',
        said('**Version 2.3, March 14**\n**New:** You can extend a loan by phone.\n**Repaired:** No more fines on holidays.\n**Changed:** Teachers may borrow for two terms.\n**Please note:** Everybody has to sign in once more.'),
        'And in the background, every change has its number, its ticket and its name. Then you can answer the question that comes for sure: “Since when is it like this, and why?”',
      ),
      note(
        'The end',
        'One day, repairing costs more than a new one. Signs for it:',
        list('Nobody wants to touch it anymore', 'Every small wish takes weeks', 'The parts are no longer made: no updates, no people who know it', 'It is in the way: the others would like to talk to it, and it cannot'),
        'Then a new project begins, with the first question: “What is really the problem?” And the best source for it is the old system, with all its special cases, and the person who has loved it for ten years.',
      ),
      pick('The system is 12 years old, every change takes weeks, and the only person who knows it retires in a year. What do you suggest?', ['Begin now: let her write down and explain, and plan the way out step by step', 'Wait until it breaks', 'Rewrite everything next weekend', 'Forbid her to retire'], 'The most valuable thing is in her head, and it leaves in a year. With cake, if possible.'),
    ],
    ['Most of the money is spent after going live.', 'Corrective, adaptive, perfective, preventive.', 'Impact analysis: follow the threads, with the numbers of the requirements.', 'Technical debt costs interest. Pay it back a bit every week.', 'The end of one system is the first interview of the next.'],
    [impact, impact, pick('What is an impact analysis?', ['Finding out everything that a change touches', 'Measuring how loud a server is', 'A survey among users', 'A backup'], 'Requirements, code, tests, screens, papers, people.')],
  ),

  lab(
    'Find the mistake in the drawing',
    'Nine drawings from real homework. Each one has a hole.',
    pick('What is wrong in this use case diagram?', ['The database is a part of the system, not somebody who wants something from it', 'Students may not search', 'An ellipse must be blue', 'Nothing'], 'Actors stand outside. The database is inside, and nobody at the counter knows about it.', graph([['s', 'Student', 0, 0, 'actor'], ['u', 'Search for a book', 1, 0, 'oval'], ['d', 'Database', 2, 0, 'actor']], [['s', 'u', '', 'none'], ['d', 'u', '', 'none']])),
    pick('And in this data flow diagram?', ['Data go into “Print report”, but nothing comes out: a black hole', 'A store must be round', 'The student is missing', 'Two arrows are too few'], 'Where does the report go? To whom?', graph([['s', 'Loans', 0, 0, 'store'], ['p', '4\nPrint report', 1, 0, 'round'], ['m', 'Members', 2, 0, 'store']], [['s', 'p'], ['m', 'p']])),
    pick('Read this diagram aloud. What does it say?', ['A loan belongs to any number of students. It is the wrong way around', 'Every student has exactly one loan, all is right', 'Loans have no students', 'A student can never borrow'], 'The numbers are swapped: one student has many loans, one loan has one student. Always read both directions aloud.', graph([['s', 'Student', 0, 0, 'blue'], ['l', 'Loan', 0, 1, 'gold']], [['s', 'l', '* to 1', 'none']])),
    pick('Which question must you ask about this decision?', ['What happens at exactly 500 pesos?', 'Why is it yellow?', 'Who draws the diamond?', 'Is 500 a nice number?'], 'More than 500, less than 500, and the most common price is … 500.', graph([['a', 'Price?', 0.5, 0, 'ask'], ['b', 'Ask the boss', 0, 1, 'round'], ['c', 'Just buy it', 1, 1, 'round']], [['a', 'b', 'over 500'], ['a', 'c', 'under 500']])),
    pick('A state machine for a room. What is missing?', ['A way out of “Repair”: the room would be locked forever', 'A third color', 'A start for each state', 'Nothing'], 'Go through each state and ask: how do I get out of here? Only real ends may have no way out.', graph([['f', 'Free', 0, 0, 'round'], ['b', 'Booked', 1, 0, 'round'], ['r', 'Repair', 0, 1, 'round']], [['f', 'b', '', 'both'], ['f', 'r', 'broken']])),
    pick('This conversation has a problem with security. Which one?', ['The server sends back the hash of the password', 'The server answers too quickly', 'There is no loop', 'The page must not talk to the server'], 'The page needs “yes” or “no”, and a token. Nothing that belongs into the database leaves the server.', sequence(['Page', 'Server'], [[0, 1, 'name, password'], [1, 0, 'name, hash, role', 'dash'], [0, 0, 'compare the hash']])),
    pick('A class diagram from an analysis. What do you notice?', ['Member knows everything and does everything. The fine belongs to the loan', 'There are too few classes', 'Names must be in Spanish', 'Classes have no functions'], 'A god class. Everything ends up there, and after a year nobody dares to touch it.', graph([['m', 'Member---name---lend(), giveBack()\nworkOutFine(), printCard()\nsendMail(), makeBackup()', 0, 0, 'red']], [])),
    pick('A wireframe for paying a fine. What is missing for the user?', ['How much, and what for', 'A logo', 'A third button', 'The name of the database'], 'She stands there with her thumb over “Pay”, and does not know whether it is 5 or 500 pesos.', phone(bar('Fine'), tx('You have an open fine.', 'mid'), across('between', btn('Later', 'line'), btn('Pay')))),
    pick('A test case: “Enter wrong data. It should work.” What do you change first?', ['Which data exactly, and which message do I expect?', 'The font', 'The name of the tester', 'Nothing'], 'For example: quantity 0, expected “at least 1”. Then two people get the same result.'),
  ),

  project(
    'The clinic',
    'From a noisy waiting room to a specification that a team can begin with.',
    note(
      'The visit',
      said('Dr. Cruz has a small clinic, with two doctors and one secretary, Ma’am Tess. “Patients come at 6 in the morning, and write their names on a list on the door. Then they sit here until noon. Some go home, and then we call them, and nobody is there. I want an app!”\nMa’am Tess, quietly: “The old ones have no smartphone. And doctor takes emergencies in between, then everything is wrong.”'),
      'Two people, two views. And one of them has said the more important things, quietly.',
    ),
    pick('What is the problem, in one sentence?', ['Patients wait for hours, because nobody knows when it is their turn', 'The clinic has no app', 'The list on the door is made of paper', 'The secretary is too slow'], 'Without any technology in it. An app is one possible answer. A sign with a number could be another one.'),
    match('Whom do you ask what?', { 'Ma’am Tess': 'What happens when an emergency comes in?', 'Dr. Cruz': 'How long does a patient take, at least and at most?', 'Older patients': 'How did you come here today, and since when are you waiting?', 'The papers': 'How many names stood on the lists of the last two weeks?' }, 'And sit in the waiting room yourself for one morning. It costs nothing, and you will never forget it.'),
    value('The lists of ten days: 32, 41, 28, 35, 44, 30, 38, 29, 36 and 37 patients. How many per day is that on average?', 35, 'Together 350, divided by 10. And on the worst day 44: the system has to survive that one.'),
    sort('Out of your notes: functional or not?', { Functional: ['Ma’am Tess can put in an emergency', 'A patient sees how many are before her'], 'Non-functional': ['It works without a smartphone', 'Health data are only seen by the two doctors', 'It still works during a brownout, for 4 hours'] }, 'The right side decides here whether anybody can use it. And diagnoses are sensitive personal information: the strictest kind in the Data Privacy Act.'),
    note(
      'The use cases',
      graph([['b', 'See the line', 1, 0, 'oval'], ['p', 'Patient', 0, 1, 'actor'], ['a', 'Get a number', 1, 1, 'oval'], ['c', 'Call the next one', 1, 2, 'oval'], ['t', 'Secretary', 2, 2, 'actor'], ['e', 'Put in an emergency', 1, 3, 'oval']], [['p', 'a', '', 'none'], ['p', 'b', '', 'none'], ['t', 'c', '', 'none'], ['t', 'e', '', 'none'], ['t', 'a', '', 'none']]),
      'Why is there also a line from the secretary to “Get a number”? Because of those without a phone: she does it for them. One line, and Ma’am Tess’s quiet sentence is in the design.',
    ),
    order('The main way of “Call the next one”.', ['The doctor is free, Ma’am Tess taps on “Next”', 'The system takes the first one in the line', 'The number appears on the screen, and as a message', 'The patient goes in', 'The system estimates the waiting times anew'], 'And now the detours.'),
    pick('Number 17 is called, but not there. What do you write as a detour?', ['After 3 minutes, 18 is called. 17 is placed 3 places further back, once', 'Number 17 is deleted', 'Everybody waits', 'The doctor looks for her'], 'Whether 3 minutes, and how often: Dr. Cruz and Ma’am Tess decide that, not you.'),
    note(
      'States of a patient',
      graph([['s', '', 0, 0, 'start'], ['w', 'Waiting', 0, 1, 'round'], ['c', 'Called', 0, 2, 'round'], ['m', 'Missed', 1, 1, 'round'], ['i', 'Inside', 0, 3, 'round'], ['d', 'Done', 0, 4, 'round']], [['s', 'w'], ['w', 'c', 'next'], ['c', 'i', 'comes in'], ['c', 'm', '3 minutes'], ['m', 'w'], ['i', 'd', 'leaves']], 'From Missed back to Waiting: only once'),
      'Go through the states with your finger. What if somebody goes home while **waiting**? There is no way for it yet.',
    ),
    pick('What do you add?', ['From Waiting to Gone: the patient, or Ma’am Tess, takes back the number', 'Nothing, he will notice', 'A penalty of 100 pesos', 'A state “Angry”'], 'Otherwise you call empty numbers, just as it is with the paper today.'),
    match('Which table gets which field?', { Patient: 'name, phone (may be empty)', Visit: 'number, day, state, called at', Doctor: 'name, room' }, 'No diagnosis! It is not needed for the line, so it is not stored. What you do not have cannot be stolen.'),
    note(
      'The screen for the waiting room',
      phones(['On the wall', bar('Clinic Cruz'), tx('Now', 'gray'), tx('17', 'big'), tx('Next: 18, 19, 20', 'mid')], ['On the phone', bar('Your number'), tx('23', 'big'), tx('6 before you', 'mid'), tx('About 10:40. You can go out until 10:15.', 'gray'), btn('I cannot come', 'line wide')]),
      'The best line is “You can go out until 10:15”. It gives people back their morning. No interview mentioned it, but it is what everybody wants.',
    ),
    value('A visit takes 11 minutes on average, two doctors work at the same time, and 6 patients are before you. In about how many minutes is it your turn?', 33, '6 × 11 / 2 = 33. Better say “30 to 45 minutes” on the screen: an exact number that is wrong makes people angrier than a range.'),
    sort('Which tests do you write down now?', { Yes: ['An emergency comes in: everybody moves back by one', 'The last number of the day', 'Two people take a number in the same second', 'The power is gone for an hour'], 'Later, or never': ['The exact blue of the button', 'A clinic with 400 doctors'] }, 'The second in the same second: you know from Database Systems what happens there without a transaction.'),
    pick('How do you go live?', ['Two weeks parallel: the paper list still hangs on the door, and Ma’am Tess compares', 'Tomorrow, everything at once', 'First in all clinics of the city', 'Without telling the patients'], 'She is the pilot. If she says after two weeks: “Take down the paper”, you have won.'),
    note(
      'What the team gets from you',
      steps('The problem, one paragraph', '12 requirements with numbers, 5 of them non-functional', '4 use cases with their detours', 'States, tables, a data dictionary', 'Sketches, also: empty, no connection, 44 patients', 'Tests for each requirement'),
      'That is about ten pages. With it, a team can begin on Monday, without calling you three times a day.',
      key('Find a real place: a clinic, a carinderia, the barangay hall. Sit there for one morning. Then write these ten pages. This is your best preparation for the capstone.'),
    ),
  ),
];
