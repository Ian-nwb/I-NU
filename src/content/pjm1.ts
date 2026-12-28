/** Project Management, first half: what a project is, who wants what, and how to guess honestly. */
import { bars, draw, line, rect, txt } from './draw.ts';
import { brooks, crit, guess } from './toys/pm.ts';
import { careful, graph, int, key, lab, lesson, list, match, note, one, order, pick, said, sort, steps, table, value, type Maker } from './types.ts';

const pert: Maker = (r) => {
  const [o, m] = [int(r, 2, 8), int(r, 9, 15)];
  const p = 6 * int(r, 4, 9) - o - 4 * (m % 6) + 24;
  const e = (o + 4 * m + p) / 6;
  return Number.isInteger(e) && p > m
    ? value(`If all goes well: ${o} days. Most likely: ${m}. If all goes wrong: ${p}. How many days do you expect?`, e, `(${o} + 4 × ${m} + ${p}) / 6 = ${e}.`)
    : value('If all goes well: 4 days. Most likely: 6. If all goes wrong: 20. How many days do you expect?', 8, '(4 + 24 + 20) / 6 = 8.');
};
const path: Maker = (r) => {
  const [a, b, c, d, e] = [int(r, 1, 5), int(r, 2, 8), int(r, 2, 8), int(r, 2, 8), int(r, 1, 4)];
  const [x, y] = [a + b + d + e, a + c + e];
  const show = table(['Task', 'Days', 'After'], ['A', String(a), '–'], ['B', String(b), 'A'], ['C', String(c), 'A'], ['D', String(d), 'B'], ['E', String(e), 'C and D']);
  return r() < 0.6 || x === y ? value('After how many days is the project finished?', Math.max(x, y), `A–B–D–E takes ${x}, A–C–E takes ${y}. The longest way decides: ${Math.max(x, y)}.`, show) : value(`How many days may ${x > y ? 'C' : 'B or D'} be late, without moving the end?`, Math.abs(x - y), `The longest way takes ${Math.max(x, y)} days, the other one ${Math.min(x, y)}. The difference of ${Math.abs(x - y)} is the slack.`, show);
};
const links: Maker = (r) => {
  const [n, k] = [int(r, 3, 6), int(r, 2, 5)];
  const l = (x: number) => (x * (x - 1)) / 2;
  return value(`A team of ${n} gets ${k} more people. How many connections between two people are there afterwards?`, l(n + k), `${n + k} × ${n + k - 1} / 2 = ${l(n + k)}. Before, it was ${l(n)}.`);
};
const power: Maker = (r) => {
  const [who, right, why] = one(r, [
    ['the dean, who can stop the project, and is interested in every detail', 'Work closely together', 'Much power, much interest.'],
    ['the head of finance, who signs, but does not care about the details', 'Keep satisfied: short, regular, no surprises', 'Much power, little interest.'],
    ['the student assistants, who will use it every day, but decide nothing', 'Keep informed, and ask them often', 'Little power, much interest. They know where it hurts.'],
    ['a neighbor office that hears of it by chance', 'Just keep an eye on them', 'Little power, little interest. But this can change.'],
  ] as const);
  const all = ['Work closely together', 'Keep satisfied: short, regular, no surprises', 'Keep informed, and ask them often', 'Just keep an eye on them'];
  return pick(`How do you treat ${who}?`, [right, ...all.filter((x) => x !== right)], why);
};

/** A box with corners: the three sides of a project. */
const triangle = draw(
  276,
  176,
  `<path d="M138 18L40 146H236z" class="s edge"/>` + txt(138, 100, 'Quality', 'b') + rect(96, 2, 84, 26, 'a') + txt(138, 19.5, 'What', 'w') + rect(2, 134, 84, 26, 'r') + txt(44, 151.5, 'Time', 'w') + rect(190, 134, 84, 26, 'g') + txt(232, 151.5, 'Money', 'd'),
);

export const PJM1 = [
  lesson(
    'What is a project, and why do so many fail?',
    'tell a project from daily work, and say honestly which corner is allowed to move',
    [
      note(
        'Something new, with an end',
        'Cooking lunch every day is work. The wedding of your cousin is a **project**: it has a beginning and an end, it has never been done like this before, and people come together who do not know each other.',
        table(['Daily work', 'Project'], ['again and again', 'once'], ['no end', 'a date'], ['known steps', 'surprises'], ['the same team', 'a new team']),
        'Because it is new, you do not know everything at the beginning. Managing a project does not mean having a perfect plan. It means noticing **early** when reality goes another way.',
      ),
      sort('Project or daily work?', { Project: ['Moving the library into a new building', 'The capstone', 'Changing to a new payroll system'], 'Daily work': ['Answering the help desk', 'Making a backup every night', 'Paying salaries every month'] }, 'Building the backup system was a project. Running it is daily work.'),
      note(
        'Three corners',
        triangle,
        'You can choose **two**. If the client wants more, it takes longer or costs more. If the date moves forward, something must be left out or somebody must be paid. And if nobody moves a corner, the one in the middle moves by itself: the **quality**, quietly, and nobody says it.',
        key('The most important question at the beginning: “If it gets tight, what may move first: the date, the money, or what it can do?”'),
      ),
      pick('Two weeks before the date, the client wants an additional report. Money and date are fixed. What is the honest answer?', ['“Gladly. Which other part may we leave out for it?”', '“No problem!”', '“Impossible.”', 'Say nothing, and work on weekends'], '“No problem” means: we save it from testing. “Impossible” ends the conversation. With the first answer, the client decides, and that is his job.'),
      note(
        'Why they fail',
        bars([['Unclear', 38], ['Too big', 27], ['People', 20], ['Tech', 9], ['Other', 6]], { unit: '', cap: 'Not measured, but every old project manager would sign it: it is hardly ever the technology' }),
        list('Nobody has written down what “finished” means', 'The client was asked at the beginning, and then again at the end', 'Everything at once, instead of the most important part first', 'Bad news arrived too late, because nobody wanted to be the one who says it', 'Nobody was really in charge'),
        'You see: these are all things between **people**. That is why this subject is not about Excel.',
      ),
      match('What went wrong here?', { '“I thought you meant the other report”': 'Nobody wrote down what is wanted', '“We knew it since March, but did not want to disturb you”': 'Bad news came too late', '“Everybody thought that somebody else was doing it”': 'Nobody was in charge', '“It is all 90% finished”': 'Everything at once' }, 'The last one is the most dangerous. 90% finished means: nothing can be used.'),
      note(
        'The phases, and two ways through them',
        table(['Phase', 'In the end there is'], ['**Start**', 'a page that says why, and who decides'], ['**Plan**', 'who does what until when'], ['**Do**', 'something that works'], ['**Check**', 'all the time, next to the doing'], ['**Close**', 'a handover, and what we learned']),
        'In **waterfall**, you go through them once: first all of the plan, then all of the building. Good for a bridge. **Agile** means: many small rounds, and after each one something works. Good if nobody can know exactly what is needed, so for most software.',
      ),
      pick('A hospital orders an app for the patients. Nobody knows yet what the patients really want. Which way?', ['Small rounds: build a bit, show it, change it', 'Write 200 pages of plan, then build for a year', 'Begin without any plan at all', 'Buy the most expensive tool first'], 'Agile does not mean without a plan. It means planning again and again, with new knowledge.'),
    ],
    ['A project is new, has an end, and brings people together.', 'What, time, money: choose two. Otherwise quality pays.', 'They fail because of people and unclear goals, hardly ever because of technology.', 'Waterfall for what is known, small rounds for what is not.', 'Notice early, say it early.'],
    [pick('Which of these is a project?', ['Building a new website for the clinic', 'Answering e-mails', 'Cleaning the servers every Friday', 'Selling siomai'], 'New, with an end, and with a date.'), pick('What, time and money are all fixed, and it gets tight. What suffers?', ['The quality, without anybody saying it', 'Nothing', 'The competition', 'The name of the project'], 'Tests are left out first. It is noticed three months later.')],
  ),

  lesson(
    'People, and what they want',
    'find everybody who has a say, and talk to each one in the right way',
    [
      note(
        'More people than you think',
        'A **stakeholder** is everybody who can help your project, harm it, or will feel its result. The new enrollment system is ordered by the registrar. But who else?',
        list('Students, who use it at 11 p.m. on a phone', 'The cashier, whose daily work changes completely', 'The guard, who will be asked “where do I have to go?”', 'The one who built the old one, and is a bit hurt', 'The IT office, that has to run it for ten years'),
        'The forgotten ones appear in the last week, and say: “Nobody has asked us.” And mostly they are right.',
      ),
      note(
        'Two questions about each one',
        'How much **power** does this person have over the project? How much **interest**?',
        draw(276, 186, rect(28, 4, 120, 78, 's') + rect(152, 4, 120, 78, 'a') + rect(28, 86, 120, 78, 'p edge') + rect(152, 86, 120, 78, 'g') + txt(88, 38, 'Keep satisfied', 'b') + txt(88, 54, 'short, no surprises') + txt(212, 38, 'Work closely', 'w') + txt(212, 54, 'every week', 'w') + txt(88, 120, 'Keep an eye on', 'b') + txt(212, 120, 'Keep informed', 'd') + txt(212, 136, 'and ask them', 'd') + txt(150, 180, 'Interest →') + `<text x="14" y="84" transform="rotate(-90 14 84)" text-anchor="middle">Power →</text>`),
        'The box at the bottom right is underestimated. These people decide nothing, but they **know** where it hurts. And if they do not use your system in the end, the project has failed, no matter who signed what.',
      ),
      pick('The head of finance has to sign, but falls asleep in every demo. How do you treat her?', ['One short page each month: on time, within budget, what I need from you', 'Invite her to every meeting', 'Never tell her anything', 'Explain the database to her'], 'Much power, little interest. She only wants to know that there is no surprise coming.'),
      note(
        'What they say, and what they mean',
        table(['Says', 'Perhaps means'], ['“It must be modern”', 'I was ashamed of the old one at a meeting'], ['“Make it like Facebook”', 'I want to find things without a manual'], ['“We need AI in it”', 'my boss has read an article'], ['“It is fine”', 'I do not understand it, and do not want to say so']),
        'So ask **why**, kindly, and several times. “What would you do with it?” “How do you do it today? Show me.” Ten minutes next to the cashier teach you more than ten meetings about her.',
      ),
      order('How do you find out what the cashier really needs?', ['Sit next to her for an hour, and watch', 'Ask about what looked strange: “Why do you write it down twice?”', 'Describe what you understood, in her words', 'Show her a drawing on paper', 'Let her try the first version'], 'The question “What do you want?” comes nowhere. Most people cannot answer it, and that is not their fault.'),
      note(
        'Who does what: RACI',
        table(['Letter', 'Is', 'How many'], ['**R**esponsible', 'does it', 'one or more'], ['**A**ccountable', 'answers for it, signs', '**exactly one**'], ['**C**onsulted', 'is asked **before**', 'few'], ['**I**nformed', 'is told **afterwards**', 'as many as needed']),
        table(['', 'Registrar', 'Team', 'IT'], ['What it can do', 'A', 'R', 'C'], ['Building it', 'I', 'A, R', 'C'], ['Running it', 'I', 'C', 'A, R']),
        'If a line has two A, nobody decides. If it has none, everybody thinks it is somebody else.',
      ),
      value('In a RACI table: how many people may be **accountable** for one task?', 1, 'One. With two, each one waits for the other.'),
      note(
        'The ones who are against it',
        'Somebody is afraid: of losing his job, his importance, or simply of looking stupid in front of the new screen. He will not say so. He says: “The old one was faster.”',
        steps('Listen, without defending anything. Often he knows a real problem', 'Take **one** of his ideas in, visibly, with his name', 'Let him be among the first who can do it, and teach the others', 'Say honestly what will change. Rumors are always worse'),
        'The loudest critic often becomes the best helper, because he cares.',
      ),
      pick('The man who built the old system finds a mistake in everything that you show. What do you do?', ['Ask him for his list, thank him, and repair the first three points', 'Do not invite him anymore', 'Tell his boss', 'Prove to him that he is wrong'], 'He knows twenty years of special cases. You would pay a lot of money for this list.'),
    ],
    ['Everybody who can help, harm, or feel the result.', 'Power and interest decide how you talk to somebody.', 'Watch them work, and ask why.', 'One A per task. Two means nobody.', 'Critics know the problems. Use it.'],
    [power, power, pick('What does the C in RACI stand for?', ['Is asked before the decision', 'Is told afterwards', 'Controls everything', 'Pays for it'], 'Consulted. And informed is afterwards.')],
  ),

  lesson(
    'One page that everybody signs',
    'write a project charter that prevents the quarrel in month five',
    [
      note(
        'Why paper?',
        'In March everybody is friends, and nobody writes anything down. In August somebody says: “But the app for the parents was always part of it!” You say: “No!” Both honestly believe it.',
        'So write **one page**, before you begin. It is called the **project charter**. Not to win a fight, but so that it never starts.',
        said('**Online enrollment, version 1**\n**Why:** 3,000 students stand in line for two days, every term.\n**Goal:** By June 1, 80% enroll without coming to the campus.\n**In it:** choose subjects, pay, get the form.\n**Not in it:** grades, scholarships, an app for parents.\n**Done when:** 200 students have enrolled in a test, without help.\n**Who decides:** Ma’am Reyes, registrar.\n**Money and time:** ₱350,000, February 1 to May 31.\n**Biggest risk:** the payment company needs six weeks for the contract.'),
      ),
      match('What does the line prevent?', { '“Not in it: an app for parents”': 'The quarrel about extras', '“Who decides: Ma’am Reyes”': 'Three bosses with three opinions', '“Done when: 200 students …”': 'A project that never ends', '“Why: 3,000 students stand in line”': 'Building something that nobody needs' }, 'The line “not in it” is the most valuable one on the whole page.'),
      note(
        'Goals that one can check',
        '“The system should be fast and easy to use.” When is that fulfilled? Never, and always. A goal needs a number, a date, and somebody who can check it. People remember that as **SMART**:',
        table(['Letter', 'Asks'], ['**S**pecific', 'what exactly?'], ['**M**easurable', 'how do we see it?'], ['**A**chievable', 'is it possible at all?'], ['**R**elevant', 'does it solve the real problem?'], ['**T**ime-bound', 'until when?']),
      ),
      sort('Can you check it?', { Yes: ['80% enroll online by June 1', 'A page is there in less than 2 seconds, on mobile data', 'The cashier needs no paper list anymore'], No: ['The system is user-friendly', 'We use modern technology', 'The students are happier'] }, 'You can make the last one checkable: ask 100 students before and after, on a scale from 1 to 10.'),
      note(
        'The box that stays closed',
        '**Scope** is everything that belongs to the project. And it wants to grow. “Could you quickly also …?” Each wish is small, each one makes sense, and in the end, half a year is gone. This is **scope creep**.',
        'You do not have to be the one who always says no. Have a **way** for it:',
        steps('Write it down, with a thank you', 'What does it cost: days, money, what gets later?', 'The person who decides, decides. In writing', 'Yes: change plan and date. No, or later: it goes on the list for version 2'),
        'This makes most wishes smaller by themselves. “Is it worth two weeks to you?” is a very healthy question.',
      ),
      pick('In the hallway, a professor asks: “You can add my little statistics, right? It is only a button.” What do you say?', ['“Good idea. Send me two sentences, then we see what it costs, and Ma’am Reyes decides.”', '“Sure!”', '“No.”', '“Ask the others.”'], 'Behind “only a button” are a query, a permission, a print version, and next week the same button for all other departments.'),
      note(
        'The test for “done”',
        'Agree **now** how it will be checked at the end, and by whom. These are the **acceptance criteria**. Write them like a small scene:',
        said('**Given** a student who has not paid,\n**when** she clicks on “print form”,\n**then** she sees what is missing, and a button to pay.'),
        'Now there is nothing to argue about in May. Either it does that, or not. And your testers have their work already written down.',
      ),
      order('From the idea to the start.', ['Why? Which problem, for whom?', 'What is in it, and what is not?', 'How do we see that it is done?', 'What does it cost, and until when?', 'Who signs?'], 'If you begin with the cost, you have promised a price for something that nobody has described.'),
      pick('The client says: “We trust each other, we do not need paper.” What do you do?', ['Send a friendly e-mail: “This is how I understood it: …, is it right?”', 'Begin, and hope', 'Refuse the project', 'Send a contract with 60 pages'], 'The answer “Yes, exactly” is all you need. And very often it is: “Hm, no, actually …”'),
    ],
    ['One page: why, goal, in, not in, done when, who decides, money, time, risk.', 'What is not in it is the most important line.', 'A goal has a number and a date.', 'Wishes are welcome: write down, price, decide, in this order.', 'Given, when, then: agree now how it is checked.'],
    [pick('Which goal is SMART?', ['By June 1, 80% enroll online', 'Enrollment gets better', 'We digitalize the campus', 'As soon as possible, as good as possible'], 'A number, a date, and one can check it.'), pick('What is scope creep?', ['The project grows by many small wishes', 'The date is moved forward', 'Somebody leaves the team', 'A virus'], 'Each one small, all together half a year.')],
  ),

  lesson(
    'Cutting the elephant',
    'break a project into pieces that somebody can begin tomorrow',
    [
      note(
        'You cannot do “the website”',
        '“Build the system” is no task. Nobody can begin with it, and nobody knows when it is finished. So cut it, until each piece is so small that you say: “Ah, that. I do it on Tuesday.”',
        'This tree is called **WBS**, work breakdown structure.',
        graph([['e', 'Enrollment', 1, 0, 'gold'], ['a', 'Choose\nsubjects', 0, 1, 'blue'], ['b', 'Pay', 1, 1, 'blue'], ['c', 'Go live', 2, 1, 'blue'], ['b1', 'Contract', 0, 2], ['b2', 'Pay page', 1, 2], ['b3', 'Receipt', 2, 2]], [['e', 'a', '', 'none'], ['e', 'b', '', 'none'], ['e', 'c', '', 'none'], ['b', 'b1', '', 'none'], ['b', 'b2', '', 'none'], ['b', 'b3', '', 'none']]),
      ),
      note(
        'Three rules',
        table(['Rule', 'Means'], ['**100%**', 'the pieces below are **all** of the piece above. Nothing is missing, nothing is too much'], ['**Things, not actions**', '“receipt as PDF”, not “work on the receipt”'], ['**8 to 80**', 'the smallest pieces take between 8 and 80 hours. In a student project rather 2 to 16']),
        'And the most forgotten branch: everything that is not programming. Contract, data, photos, training, moving, testing, the party.',
      ),
      sort('Can somebody begin with it tomorrow?', { 'Yes, good size': ['Page “Forgot password”, with e-mail', 'Print the receipt as a PDF', 'Ask three cashiers how they work today'], 'Cut it further': ['The backend', 'Security', 'Testing everything'] }, 'If you cannot say how you would show that it is finished, it is too big.'),
      pick('The branch “Pay” has the pieces contract, pay page and receipt. Which piece is missing, by the 100% rule?', ['What happens if the payment fails or is given back', 'The logo of the payment company', 'A second pay page', 'Nothing'], 'The good way takes half of the time. The other half is everything that can go wrong. It is missing in nearly every plan.'),
      note(
        'Slices, not layers',
        'You can cut a cake in two ways. **Layers**: first the whole database, then the whole server, then all pages. After two months there is nothing to show. **Slices**: one thin piece from top to bottom.',
        draw(276, 128, [0, 1, 2].map((i) => rect(4, 8 + i * 34, 118, 30, ['a', 's', 'g'][i]!)).join('') + txt(63, 28, 'Pages', 'w') + txt(63, 62, 'Server', 'b') + txt(63, 96, 'Database', 'd') + [0, 1, 2].map((i) => rect(150 + i * 42, 8, 38, 98, i ? 'p edge' : 'r')).join('') + txt(169, 60, 'log in', 'w') + txt(211, 60, 'choose') + txt(253, 60, 'pay') + txt(63, 122, 'Layers', 'b') + txt(212, 122, 'Slices', 'b') + line(136, 6, 136, 110)),
        'After the first slice a student can really sign in. It is ugly, and it can do nearly nothing, but it **works**. And you have learned whether all the parts fit together.',
      ),
      pick('Which first slice for a food ordering app?', ['One dish, one button, and the order appears in the kitchen', 'The complete database with 40 tables', 'All pages, but without any function', 'The settings page'], 'Everything important happens once, from the finger to the kitchen. After that you know the real problems.'),
      note(
        'What first?',
        'Not everything is equally important, even if the client says so. A simple way to sort is **MoSCoW**:',
        table(['Word', 'Without it'], ['**Must**', 'it is worth nothing'], ['**Should**', 'it hurts, but there is a way around'], ['**Could**', 'nobody would cry'], ['**Won’t**, this time', 'written down, so that nobody waits for it']),
        'The trick: not more than about **60%** of the time may be Must. If everything is a Must, you have no room when something goes wrong. And something goes wrong.',
      ),
      match('Sort it for the enrollment system.', { 'Choose subjects and pay': 'Must', 'A reminder by SMS before the deadline': 'Should', 'Dark mode': 'Could', 'An app for parents': 'Won’t, this time' }, 'Ask the client: “If we have only this one evening left, what do we do?”'),
      note(
        'When is a piece finished?',
        '“It works on my computer” is not finished. Write down **once** what done means for all pieces, and hang it on the wall. This is the **definition of done**:',
        list('It does what the scene (given, when, then) says', 'Somebody else has read the code', 'Tests are green', 'It runs on the test server, and works on a phone', 'The help text is written'),
        'Then there is no “90% finished” anymore. There is only 0 and 1.',
      ),
      value('Out of 20 pieces, 12 are done. 5 more are “nearly finished”. How many percent of the project are done?', 60, '12 of 20. “Nearly” counts zero. This is hard, but the only number that you can rely on.'),
    ],
    ['Cut until somebody says: I do that on Tuesday.', 'The pieces together are 100%, also the parts that are no fun.', 'Slices from top to bottom, not layers.', 'Must, Should, Could, Won’t. Musts at most 60%.', 'Done is 0 or 1, and everybody knows what it means.'],
    [pick('What is wrong with the task “work on the login”?', ['Nobody can say when it is finished', 'It is too short', 'Logins are forbidden', 'It has no color'], 'Better: “Sign in with e-mail and password, wrong ones show a message”.'), pick('What does the 100% rule say?', ['The pieces together are exactly the whole', 'Everybody works 100%', 'All is tested', 'All tasks are Musts'], 'So also the training, the data, and what happens in case of an error.')],
  ),

  lesson(
    'Guessing honestly',
    'say how long something takes, without lying to yourself or to others',
    [
      note(
        'Two weeks, it is always two weeks',
        'Why do we guess so badly? Because we think of the way where everything works. We forget the meeting, the flu, the brownout, and that Ben only has one hour per day.',
        'There is even a law about it, by Douglas Hofstadter: **It always takes longer than you expect, even when you take into account Hofstadter’s Law.**',
        guess,
      ),
      note(
        'Three numbers instead of one',
        'Ask for three: if all goes well (O), most likely (M), if all goes wrong (P). Then:',
        table(['What', 'How'], ['Expected', '(O + 4 × M + P) / 6'], ['Uncertainty', '(P − O) / 6']),
        'The four gives the middle more weight. The method is called **PERT**, and it was invented for submarines.',
        'The best thing about it is not the formula. It is the question “And if all goes wrong?” Then people suddenly tell you what they are really afraid of.',
      ),
      value('If all goes well 3 days, most likely 5, if all goes wrong 13. How many days do you expect?', 6, '(3 + 4 × 5 + 13) / 6 = 36 / 6 = 6.'),
      note(
        'Other ways to guess',
        table(['Way', 'Works like this'], ['**Compare**', '“The last login took us 3 days. This one is similar”'], ['**Count**', '12 pages, 4 hours each: 48 hours'], ['**From below**', 'guess each small piece, and add them up'], ['**Poker**', 'everybody shows a card at the same time, and then the highest and the lowest explain']),
        'The last one is called **planning poker**. The cards are 1, 2, 3, 5, 8, 13, 20: the bigger, the less exact, because we do not know it better. And all at the same time, so that nobody simply repeats what the loudest one says.',
      ),
      pick('Planning poker: Ana shows 2, Ben shows 13. What happens now?', ['Both explain what they were thinking of', 'You take 7.5', 'Ana is right, she is faster', 'Ben loses'], 'Perhaps Ben knows about the old printers. Or Ana knows a library that does everything. The talk is worth more than the number.'),
      note(
        'Hours are not days',
        'A task of 40 hours is one week, right? Not in this world.',
        table(['Of 8 hours', 'Remain'], ['meetings, mails, questions', '−2'], ['interruptions, looking for things', '−1'], ['**real work**', '**5**']),
        'In a student project with other subjects it is perhaps 8 hours per **week**. Then 40 hours are five weeks. Write both down: the **effort** (hours) and the **duration** (from when to when).',
      ),
      value('A task needs 24 hours of work. You have 6 good hours per week for the capstone. How many weeks does it take?', 4, '24 / 6 = 4. And that is without the exam week.'),
      note(
        'More people?',
        'Nine women cannot have a baby in one month. And in software, it was written down in 1975 by Fred Brooks, after a big project at IBM: **Adding people to a late software project makes it later.**',
        brooks,
      ),
      value('A team of 5 becomes a team of 10. How many pairs can talk to each other then?', 45, '10 × 9 / 2 = 45. Before, it was 10. That is why teams stay below ten people.'),
      note(
        'How do you say it?',
        list('A range: “two to three weeks”, never “16 days”', 'With the reason: “three if the payment company answers slowly”', 'Say when you will know more: “after the first page I can tell you exactly”', 'Put a **buffer** at the end, openly. If everybody hides his own in each task, it disappears by itself: work always fills the time that is there'),
        careful('Never let anybody press you into another number. “Can it be done by Friday?” The number does not change because somebody would like another one. Only the **content** can change.'),
      ),
      pick('“I need it in one week.” Your honest guess is three. What do you say?', ['“In one week I can finish this part. The whole takes three. Which part helps you the most?”', '“Okay, one week.”', '“Three weeks, period.”', '“I will try.”'], '“I will try” is heard as “yes”. And you are the liar afterwards.'),
    ],
    ['We always forget what can go wrong. So ask for it.', '(O + 4M + P) / 6.', 'Effort is not duration.', 'More people make a late project later.', 'Say a range, a reason, and when you know more. Change the content, not the number.'],
    [pert, pert, links],
  ),

  lab(
    'The wedding',
    'Your cousin gets married in 12 weeks, 150 guests, and everybody looks at you, because “you study something with computers”.',
    note(
      'Nobody has asked you',
      said('**Tita Baby:** “It should be simple. But elegant. And Tito Boy knows a band. And we should not forget the ninongs. How much will it cost? And your cousin wants doves.”'),
      'A wedding is a project like any other: a date that cannot move, money that is never enough, and many stakeholders with strong opinions.',
    ),
    pick('What is the first thing that you find out?', ['Who decides: the couple, or the parents who pay?', 'The color of the napkins', 'The price of doves', 'Which band is free'], 'Exactly one A in the RACI. Otherwise you organize two weddings.'),
    sort('What goes into which box?', { Must: ['Priest and church', 'Food for 150', 'The papers from the city hall'], Should: ['A band', 'A photographer'], Could: ['Doves', 'A chocolate fountain'] }, 'The papers are no fun, and without them there is no wedding. That is the branch that is forgotten.'),
    value('Food: 150 guests, 450 pesos each, and 10% extra for those who bring somebody. How many pesos?', 74250, '150 × 1.1 = 165 guests. × 450 = 74,250.'),
    order('What has to be booked first, and what can wait?', ['Church, there are only a few Saturdays', 'Reception hall for the same day', 'Caterer and band', 'Invitations with place and time', 'Seating plan'], 'The invitation needs the hall, and the hall needs the date of the church. These are dependencies, and they come in the next class.'),
    value('Sewing the dress: if all goes well 3 weeks, most likely 5, if all goes wrong 13. How many weeks do you expect?', 6, '(3 + 20 + 13) / 6 = 6. So the cloth is chosen this week, not “soon”.'),
    pick('Week 7: Tita Baby wants 40 more guests. The hall holds 160. What do you do?', ['Show what it means: another hall, 18,000 more for food, or 30 names less. Then the couple decides', 'Say yes, somehow it will fit', 'Say no', 'Invite them, and say nothing to anybody'], 'Scope creep, with ninongs. Write down, price, decide.'),
    pick('What is your biggest risk on the day itself?', ['Rain, the garden is outside', 'The napkins have the wrong blue', 'The band plays a song twice', 'Somebody cries'], 'So: a tent, reserved now, with the right to cancel until Thursday. That costs a bit, and lets you sleep.'),
    pick('After the wedding, you are lying on the floor, exhausted. What is still missing?', ['Pay everybody, thank everybody, and write down what you would do differently', 'Nothing', 'The next wedding', 'A complaint about the doves'], 'Your sister is next in two years. She will thank you for the list with the telephone numbers.'),
  ),

  lesson(
    'What comes after what: network and Gantt',
    'find the critical path, and see at one glance whether a delay is a problem',
    [
      note(
        'Dependencies',
        'You cannot paint a wall that does not exist. You cannot test a page that has not been built. Between tasks there are **dependencies**, and they decide how fast it can go, no matter how many people you have.',
        table(['Task', 'Days', 'After'], ['A  Interviews', '2', '–'], ['B  Design', '4', 'A'], ['C  Database', '3', 'A'], ['D  Screens', '5', 'B'], ['E  Test', '2', 'C, D']),
        graph([['a', 'A\n2 days', 1, 0, 'red'], ['b', 'B\n4 days', 0, 1, 'red'], ['d', 'D\n5 days', 0, 2, 'red'], ['c', 'C\n3 days', 2, 1, 'blue'], ['e', 'E\n2 days', 1, 3, 'red']], [['a', 'b'], ['a', 'c'], ['b', 'd'], ['d', 'e'], ['c', 'e']]),
      ),
      value('How many days does the way A, B, D, E take?', 13, '2 + 4 + 5 + 2 = 13. The other way, A–C–E, takes only 7.'),
      note(
        'The critical path',
        'The **longest** way through the net decides when you are finished. It is called the **critical path**. If a task on it is one day late, the whole project is one day late.',
        crit,
        'C is not on it. It has **slack**: it may begin later, or take longer, and nobody notices. But not forever.',
      ),
      pick('C is 2 days late. What happens to the end? (See the example.)', ['Nothing, C has 6 days of slack', 'It moves by 2 days', 'It moves by 1 day', 'Everything stops'], 'The long way takes 13 days, the one over C only 7. Six days of difference.'),
      pick('You have one additional helper. Where do you put him, so that you finish earlier?', ['On D, it is on the critical path', 'On C, he knows databases', 'On all a bit', 'He makes coffee'], 'Speeding up C brings nothing. The long way stays long.'),
      note(
        'Counting forwards and backwards',
        'By hand, you do it like this. **Forwards**: when can it begin at the earliest? As soon as **all** before it are finished. **Backwards** from the end: when must it be finished at the latest?',
        table(['Task', 'Earliest', 'Latest', 'Slack'], ['A', '0–2', '0–2', '**0**'], ['B', '2–6', '2–6', '**0**'], ['C', '2–5', '8–11', '6'], ['D', '6–11', '6–11', '**0**'], ['E', '11–13', '11–13', '**0**']),
        'Slack is the latest beginning minus the earliest one. Everything with zero is critical.',
      ),
      value('A task can begin on day 5 at the earliest, and on day 9 at the latest. How much slack does it have?', 4, '9 − 5 = 4 days.'),
      note(
        'The Gantt chart',
        'A **Gantt chart** shows the same as bars in a calendar: time to the right, tasks from top to bottom. That is what bosses want to see, and they are right: one look is enough.',
        list('**Milestones** are points without a duration: “contract signed”, “first student enrolled”. They are either there or not', 'Do not draw 200 bars. Twenty are a plan, two hundred are a wallpaper', 'It lives. A Gantt that nobody has touched since February is a photo of an old hope'),
        'And begin the difficult things **early**, not the pleasant ones. The contract with the payment company takes six weeks, and nobody can work on it faster.',
      ),
      sort('Task or milestone?', { Task: ['Build the pay page', 'Teach the cashiers'], Milestone: ['Contract is signed', 'The first real student has enrolled'] }, 'A milestone takes no time. It is a flag on the way.'),
      order('It gets tight. What do you try first, and what last?', ['Look: is the late task on the critical path at all?', 'Do things at the same time that were planned one after the other', 'Leave something out, together with the client', 'Pay for help on the critical path', 'Move the date'], 'Doing things in parallel is called fast tracking, paying for speed crashing. The first is risky, the second expensive.'),
    ],
    ['Dependencies decide how fast it can go at best.', 'The longest way is the critical path. A day late there is a day late at the end.', 'Slack = latest beginning − earliest beginning.', 'Help on the critical path, or it does not help.', 'Milestones: there, or not there.'],
    [path, path, pick('A task has a slack of zero. What does that mean?', ['It is on the critical path', 'It is finished', 'It takes no time', 'Nobody works on it'], 'If it is late, everything is late.')],
  ),
];
