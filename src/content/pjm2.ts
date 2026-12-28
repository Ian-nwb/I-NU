/** Project Management, second half: money, risks, Scrum, Kanban, talking, and ending well. */
import { plot, timeline } from './draw.ts';
import { status, wip } from './toys/pm.ts';
import { careful, graph, int, key, lab, lesson, list, match, note, one, order, pick, project, said, sort, steps, table, value, type Maker } from './types.ts';

const index: Maker = (r) => {
  const [ev, x] = [int(r, 4, 18) * 10, one(r, [0.5, 0.8, 1, 1.25])];
  const other = ev / x;
  if (!Number.isInteger(other)) return value('Finished work is worth ₱60,000, and ₱80,000 were spent. What is the CPI?', 0.75, '60 / 80 = 0.75. One peso brings 75 centavos of work.');
  return r() < 0.5
    ? value(`The finished work is worth ₱${ev},000, and ₱${other},000 were spent. What is the CPI?`, x, `EV / AC = ${ev} / ${other} = ${x}. ${x < 1 ? 'Below 1: too expensive.' : x > 1 ? 'Above 1: cheaper than planned.' : 'Exactly as planned.'}`)
    : value(`Until today, work for ₱${other},000 was planned. Work for ₱${ev},000 is finished. What is the SPI?`, x, `EV / PV = ${ev} / ${other} = ${x}. ${x < 1 ? 'Below 1: too late.' : x > 1 ? 'Above 1: ahead of the plan.' : 'Exactly on time.'}`);
};
const risk: Maker = (r) => {
  const p = [one(r, [10, 20, 25]), one(r, [40, 50, 60]), one(r, [5, 80])];
  const c = [int(r, 5, 9) * 10, int(r, 2, 6) * 10, int(r, 1, 3) * 10];
  const v = p.map((x, i) => (x * c[i]!) / 100);
  const names = ['The server room floods', 'The payment company is late', 'Two people get sick'];
  const best = v.indexOf(Math.max(...v));
  if (v.filter((x) => x === v[best]).length > 1) return value('A risk has a probability of 20%, and would cost ₱60,000. What is its value, in pesos?', 12000, '0.2 × 60,000 = 12,000.');
  return pick('Which risk do you take care of first?', [names[best]!, ...names.filter((_, i) => i !== best)], `Probability times damage: ${v.map((x) => `₱${(x * 1000).toLocaleString('en')}`).join(', ')}. The biggest one first.`, table(['Risk', 'How likely', 'Damage'], ...names.map((n, i) => [n, `${p[i]}%`, `₱${c[i]},000`])));
};
const speed: Maker = (r) => {
  const v = [int(r, 14, 22), int(r, 14, 22), int(r, 14, 22)];
  const mean = Math.round(v.reduce((a, b) => a + b) / 3);
  const left = mean * int(r, 3, 7) - int(r, 0, mean - 1);
  return value(`The last three sprints brought ${v.join(', ')} points. ${left} points are left in the backlog. How many sprints will it still take? Take the average, rounded to a whole number.`, Math.ceil(left / mean), `The average is ${mean}. ${left} / ${mean} = ${(left / mean).toFixed(1)}, so ${Math.ceil(left / mean)} sprints.`);
};
const little: Maker = (r) => {
  const [rate, days] = [one(r, [1, 2, 3, 4]), int(r, 2, 9)];
  return r() < 0.5
    ? value(`${rate * days} tickets are in progress, and ${rate} ${rate === 1 ? 'is' : 'are'} finished per day. How many days does a ticket take on average?`, days, `Little’s law: ${rate * days} / ${rate} = ${days} days.`)
    : value(`Your team finishes ${rate} ${rate === 1 ? 'ticket' : 'tickets'} per day. Each one shall be done after ${days} days. How many may be in progress at most?`, rate * days, `${rate} × ${days} = ${rate * days}. More than that, and everyone waits longer.`);
};

export const PJM2 = [
  lesson(
    'Money, and the truth in week ten',
    'make a budget, and find out early whether time and money will be enough',
    [
      note(
        'What does it cost?',
        'Most of the money in a software project is spent on **people**. 5 people, 4 months, ₱35,000 each: that is ₱700,000, before anybody has bought a server.',
        table(['Item', 'Often forgotten'], ['People', 'also the client’s time, for tests and questions'], ['Servers, services', 'per **month**, forever, also after the project'], ['Licenses', 'per person'], ['Training', 'and the day on which everybody works more slowly'], ['Reserve', '10 to 20%, openly']),
        'Your own hours in a student project are not free either. You only pay them with sleep.',
      ),
      value('4 people work 3 months, each one costs 30,000 pesos per month. The servers cost 5,000 pesos per month. How many pesos is that, plus 10% reserve?', 412500, '4 × 3 × 30,000 = 360,000. Plus 15,000 is 375,000. Plus 10%: 412,500.'),
      note(
        'Half of the money is gone. Is that good?',
        'You cannot know! If half of the **work** is done, it is good. If only a third is done, it is an alarm. So always compare **three** numbers. The method is called **earned value**:',
        table(['Letters', 'Say'], ['**PV** planned value', 'what should be finished by today'], ['**EV** earned value', 'what **is** finished, at the planned price'], ['**AC** actual cost', 'what was really spent']),
        status,
      ),
      note(
        'Two simple divisions',
        table(['Number', 'Calculate', 'Below 1 means'], ['**CPI**, money', 'EV / AC', 'too expensive'], ['**SPI**, time', 'EV / PV', 'too late'], ['What it will cost', 'budget / CPI', '–']),
        'EV always stands on top. And only count what is **done**, 0 or 1. If you count “90% finished”, the number is a wish.',
        key('With a CPI of 0.8 in week ten, it will hardly ever get better by itself. The people are the same, and the difficult part mostly comes at the end.'),
      ),
      value('Budget: 200,000 pesos. The CPI is 0.8. How much will the whole project probably cost?', 250000, '200,000 / 0.8 = 250,000. This is the sentence that you say now, in week ten, and not in week nineteen.'),
      match('What is going on?', { 'CPI 1.1, SPI 0.8': 'Cheap, but late', 'CPI 0.7, SPI 1.2': 'Early, but expensive', 'CPI 0.7, SPI 0.7': 'Call the client, today', 'CPI 1.0, SPI 1.0': 'Suspicious, check whether it is true' }, 'Numbers that fit exactly have mostly been written down so that they fit exactly.'),
      pick('It is week 10. CPI 0.75. The boss will be angry. When do you tell him?', ['Today, with two suggestions', 'At the end, perhaps it still works out', 'When he asks', 'By e-mail on Friday at 6 p.m.'], 'Today he can still choose: less content, more money, a later date. In week 19 he can only be angry.'),
      note(
        'What it costs afterwards',
        'Projects end, costs do not. Tell the client the price **per year**, before he says yes:',
        table(['Per month', '₱'], ['Server and database', '2,400'], ['Domain, mail, backup', '600'], ['Updates, 6 hours', '3,600'], ['Help for users, 5 hours', '3,000']),
        'Together ₱9,600 per month, ₱115,200 per year. Many good systems have died because nobody had said this number.',
      ),
    ],
    ['People are the biggest item. And do not forget the months afterwards.', 'Planned, earned, spent: only the three together tell the truth.', 'CPI = EV / AC, SPI = EV / PV. Below 1 is bad.', 'Budget / CPI is what it will cost.', 'Bad numbers go to the boss today, with suggestions.'],
    [index, index, pick('What is the earned value?', ['The planned price of the work that is really finished', 'The money that was spent', 'The profit', 'The salary'], 'Not how hard you worked, but what is there.')],
  ),

  lesson(
    'Risks: worrying with a system',
    'collect what could go wrong, and do something about the three most important things',
    [
      note(
        'A risk is not a problem yet',
        'A **risk** is something that **may** happen. A **problem** has happened. You can do something cheap against a risk. Against a problem, it gets expensive.',
        'So sit together, take a piece of paper, and imagine: “It is June. The project has failed badly. What was it?” This game is called **pre-mortem**. Suddenly even the quiet ones talk, because they are not criticizing anybody, they are only telling a story.',
        list('The payment company needs six weeks instead of two', 'Ben’s laptop is stolen, with everything on it', 'The registrar changes jobs', 'The exam week lies in the middle of the tests', 'Nobody wants to use it'),
      ),
      note(
        'How bad is it?',
        table(['', 'Little damage', 'Big damage'], ['**Likely**', 'live with it', '**do something now**'], ['**Unlikely**', 'forget it', 'have a plan']),
        'If you have numbers, multiply them: 20% × ₱60,000 = ₱12,000. This is the most that you should pay to prevent it.',
        'The numbers are guessed. But they force you to compare, instead of only fearing what was in the news yesterday.',
      ),
      value('Laptop stolen: probability 5%, damage 80,000 pesos. A backup in the cloud costs 1,200 pesos. What is the value of the risk, in pesos?', 4000, '0.05 × 80,000 = 4,000. The backup costs 1,200. So: buy it.'),
      note(
        'Four answers',
        table(['Answer', 'Example with rain at a wedding'], ['**Avoid**', 'celebrate indoors'], ['**Reduce**', 'choose March instead of July'], ['**Pass on**', 'insurance, or a hotel that carries the risk'], ['**Accept**', 'a few umbrellas, and laugh about it']),
        'All four are fine. Only a fifth one is not: to know it, and to tell nobody.',
      ),
      match('Which of the four answers is it?', { 'We do not store card numbers at all, the payment company does': 'Avoid', 'Daily backup, and once a month we try to restore it': 'Reduce', 'The hosting company guarantees 99.9%, or it pays': 'Pass on', 'The logo may be a bit blurry on very old phones': 'Accept' }, 'Not storing something is the strongest protection of data that exists.'),
      note(
        'The list',
        'Keep a small table, the **risk register**. The two right columns are the ones that count:',
        table(['Risk', 'We notice it by', 'Who does what'], ['Contract is late', 'no draft by Feb 15', 'Ana calls every Monday'], ['Ben drops out', 'he misses two meetings', 'Carla knows his part'], ['Nobody uses it', 'less than 20 in the test', 'Dan talks to 5 students']),
        'Without a **sign** by which you notice it, and without a **name**, it is only a list of fears.',
      ),
      sort('A good entry in the list?', { Yes: ['No answer from the bank by March 1: Ana asks for the second offer', 'Ben is ill for more than a week: Carla takes the login'], No: ['Something could go wrong with the server', 'Be careful', 'We must communicate better'] }, 'If, by when, who, what.'),
      note(
        'The bus question',
        'How many people would have to be hit by a bus, until nobody can go on? If the answer is **one**, you have a problem with a name. This is the **bus factor**, or nicer: the lottery factor. Somebody wins, and is gone.',
        list('Two people know each part', 'Passwords are in a shared safe, not in one head', 'The code is in Git, every evening', 'Once a month they swap tasks. It is slower, and it is worth it'),
      ),
      pick('Only Ben understands the payment part. He says: “It is all in my head, no problem.” What do you do?', ['Next week he builds it together with Carla, and she explains it to the team', 'Be glad to have Ben', 'Forbid Ben to cross the street', 'Rewrite the payment part'], 'Ben gets a job offer in May. He always does.'),
      pick('How often do you look at the list of risks?', ['Every week for five minutes, the first three', 'Once, at the beginning', 'When something has happened', 'Before the defense'], 'Risks change. The contract is signed: cross it out. Exam week is coming: write it down.'),
    ],
    ['A risk may happen, a problem has happened.', 'Probability × damage: the biggest ones first.', 'Avoid, reduce, pass on, accept.', 'Each risk needs a sign and a name.', 'If only one person knows it, it is a risk.'],
    [risk, risk, value('Probability 30%, damage 50,000 pesos. How many pesos is this risk worth?', 15000, '0.3 × 50,000 = 15,000.')],
  ),

  lesson(
    'Scrum: small rounds with a rhythm',
    'run a sprint with a real team, without playing theater',
    [
      note(
        'The idea',
        'Nobody knows exactly at the beginning what is right. So work in short rounds, always equally long, one to four weeks: the **sprint**. After each one there is something that **works**, and people can try it. Then you decide what comes next.',
        graph([['b', 'Backlog\nwhat we want', 0, 0, 'gold'], ['p', 'Planning', 0, 1, 'blue'], ['s', 'Sprint\ntwo weeks', 0, 2, 'blue'], ['r', 'Review\nshow it', 1, 2, 'blue'], ['t', 'Retro', 1, 1, 'blue']], [['b', 'p'], ['p', 's'], ['s', 'r'], ['r', 't'], ['t', 'p']], 'And again, and again'),
        'It is not faster because people type faster. It is faster because you notice after two weeks, and not after ten months, that you are building the wrong thing.',
      ),
      note(
        'Three roles',
        table(['Role', 'Answers', 'Is not'], ['**Product Owner**', '**what**, and in which order', 'the boss of the programmers'], ['**Developers**', '**how**, and how much fits in', 'only people who type code: testers and designers, too'], ['**Scrum Master**', 'does the team work well together?', 'a secretary']),
        'One Product Owner, not three. If the client has five opinions, he has to sort them out **before** they reach the team.',
      ),
      match('Who decides?', { 'Payment comes before the statistics': 'Product Owner', 'We can do 18 points in this sprint, not 30': 'Developers', 'The meeting takes 45 minutes instead of 15: we change that': 'Scrum Master' }, 'The Product Owner decides about the order, but never about how much fits in.'),
      note(
        'Four meetings, each one with a purpose',
        table(['Meeting', 'Question', 'For 2 weeks'], ['**Planning**', 'what is the goal, what do we take?', 'up to 4 h'], ['**Daily**', 'do we still reach the goal? who needs help?', '15 min'], ['**Review**', 'here it is, what do you think?', 'up to 2 h'], ['**Retrospective**', 'what do we change in how we work?', 'up to 1.5 h']),
        'The daily is no report to the boss. It is for the team. Three questions help at the beginning: what did I finish, what is next, what is in my way?',
        careful('A daily that takes 45 minutes is a sign that people solve problems in it. Say: “You two, right after this.”'),
      ),
      pick('In the daily, Ben says since three days: “I am still working on the login.” What do you ask?', ['“What is in your way? Who can sit with you today?”', '“When will it finally be finished?”', 'Nothing, it is his thing', '“Why are you so slow?”'], 'Three days “still at it” means: he is stuck, and does not dare to say it.'),
      note(
        'The backlog',
        'The **product backlog** is one list with everything that is wanted. The most important things stand on top, and only these are described exactly. What is at the bottom may be one sentence.',
        said('**As** a cashier\n**I want** to search by name\n**so that** I do not need the student number of people who have forgotten it.'),
        'This form is called a **user story**. The third part is the best one: if you know the reason, you may find a better solution.',
      ),
      order('What do you do to an entry before it goes into a sprint?', ['Understand why somebody wants it', 'Write down how we see that it is done', 'Cut it, until it fits into a few days', 'Guess the points', 'Put it into the right place in the list'], 'This is called refinement. An hour per week saves you a day in the sprint.'),
      note(
        'Points and speed',
        'Points say how **big** something is, compared to others. Not hours. How many a team finishes per sprint is its **velocity**, and it is only good for one thing: to look ahead.',
        plot([0, 6], [0, 100], [{ of: [[0, 100], [6, 0]], as: 'k', dash: true }, { of: [[0, 100], [1, 88], [2, 71], [3, 69], [4, 48]], as: 'a' }], { h: 118, xName: 'sprints', yName: 'points left', xs: [[0, '0'], [2, '2'], [4, '4'], [6, '6']], cap: 'A burndown. Dashed: the plan. Blue: what is really left' }),
        careful('Never compare two teams by points, and never pay for them. The next day, everything has twice as many points, and nothing is faster.'),
      ),
      value('The last sprints brought 18, 22 and 20 points. 110 points are left. How many sprints will it still take?', 6, 'On average 20. 110 / 20 = 5.5, so 6 sprints. With two weeks each: three months.'),
      note(
        'The retro, honestly',
        'Three columns: what was good, what was bad, what do we try? Everybody writes in silence for five minutes, otherwise only the loud ones are heard.',
        'And then choose **one** thing, with a name, for the next sprint. A list of twelve good intentions changes nothing. In the next retro, the first question is: “Did we do it?”',
      ),
      pick('For the third time, the retro says: “We test too late.” What is wrong?', ['Nobody has made one concrete thing out of it, with a name', 'The retro is too short', 'Testing is not important', 'The team is bad'], 'For example: “From Monday on, no ticket goes to done before Carla has clicked through it on her phone.”'),
    ],
    ['Short rounds, and after each one something works.', 'Product Owner: what. Developers: how, and how much. Scrum Master: how we work.', 'Planning, daily, review, retro.', 'As …, I want …, so that …', 'Velocity is for looking ahead, not for comparing people.'],
    [speed, speed, pick('Who says how much work fits into a sprint?', ['The developers', 'The Product Owner', 'The Scrum Master', 'The client'], 'Whoever does it says how much it is.')],
  ),

  lesson(
    'Kanban, tickets, and the art of finishing',
    'build a board that shows the truth, and get faster by doing less at once',
    [
      note(
        'Seeing the work',
        'You can see a pile of bricks. You cannot see a pile of unfinished tickets. So hang them up: columns from left to right, each task a card.',
        graph([['a', 'To do', 0, 0, 'plain'], ['b', 'Doing---max 3', 1, 0, 'gold'], ['c', 'Test---max 2', 2, 0, 'gold'], ['d', 'Done', 2, 1, 'blue']], [['a', 'b'], ['b', 'c'], ['c', 'd']]),
        'The small numbers are the most important thing: the **limit**. If there are already three cards in “Doing”, nobody may begin a fourth one. He has to help **finish** one.',
        'Without limits, it is no Kanban. It is only a colorful list.',
      ),
      note(
        'Stop starting, start finishing',
        wip,
        'Everyone who begins five things feels busy. But the customer has nothing. The brain needs time for each change, and what lies around half finished gets old: other code has changed in the meantime.',
      ),
      pick('You have finished your card. The column “Test” is full with two cards, and nobody tests. What do you do?', ['Test one of them', 'Begin something new', 'Raise the limit to 10', 'Go home'], 'A full column says: here is the narrow place. Everybody helps there, also those who “actually” program.'),
      note(
        'Little’s law',
        'There is a formula behind it, and it is true for tickets, for cars and for the line at the fast food counter:',
        said('**time per ticket = tickets in progress / tickets finished per day**'),
        '12 in progress, 2 finished per day: each one takes 6 days. If you want 3 days, you need not work twice as fast. **Halve what is in progress.**',
      ),
      value('A team finishes 3 tickets per day, and 24 are in progress. How many days does one ticket take on average?', 8, '24 / 3 = 8.'),
      note(
        'A good ticket',
        said('**#214 Receipt shows the wrong date**\n**Seen:** I enrolled on June 3, the receipt says June 2.\n**Expected:** June 3.\n**How to see it:** enroll between midnight and 8 a.m.\n**Where:** receipt page, version 1.4, phone and PC.\n**Picture:** receipt-0603.png'),
        'Whoever reads this knows after ten seconds that it is the time zone. Compare it with: “The receipt is broken, pls fix ASAP!!!”',
        table(['A ticket needs', 'Not'], ['one topic', 'five wishes at once'], ['what is seen, what is expected', 'only “does not work”'], ['how to make it happen', '“sometimes”'], ['who has asked', 'anonymous anger']),
      ),
      sort('A good title for a ticket?', { Good: ['Receipt shows yesterday between midnight and 8 a.m.', 'Search finds nothing if the name has an ñ'], Bad: ['Bug', 'URGENT!!!', 'Various small things'] }, 'In the list you only see the title. Forty times “Bug” helps nobody.'),
      note(
        'Everything is urgent',
        'If everything has priority 1, nothing has. Priority is not a feeling, it is an **order**: what comes first, what second?',
        table(['', 'Urgent', 'Not urgent'], ['**Important**', 'do it now: the payment is down', '**plan it**: backups, tests, tidying up'], ['**Not important**', 'give it to somebody, or say no', 'delete it']),
        'Most problems of the first box come from ignoring the second one for months.',
      ),
      pick('“Everything on my list is equally important.” What do you ask?', ['“If you may only have one this week, which one?”', '“Then we do all at once”', '“Which one has the nicest name?”', '“Who is the loudest?”'], 'And next week again. After ten weeks there is an order.'),
      note(
        'Scrum or Kanban?',
        table(['', 'Scrum', 'Kanban'], ['Rhythm', 'fixed rounds', 'a flow'], ['New things', 'at the next planning', 'as soon as there is room'], ['Good for', 'building something new', 'support, repairs, many small things'], ['Limit by', 'the sprint', 'numbers above the columns']),
        'Many teams take a bit of both. The name does not matter. Three questions do: Do we see the work? Do we finish things? Do we get better?',
      ),
    ],
    ['Make the work visible, with a limit per column.', 'Do not begin new things while others are waiting.', 'Time per ticket = in progress / finished per day.', 'A ticket: seen, expected, how to make it happen.', 'Priority is an order, not a feeling.'],
    [little, little, pick('What is a WIP limit?', ['How many cards may be in a column at the same time', 'How many people are in the team', 'The end of the sprint', 'The price of a ticket'], 'Work in progress. If it is reached: help finish, do not begin.')],
  ),

  lesson(
    'Meetings, status, and bad news',
    'lead a meeting that ends early, and say unpleasant things in a way that helps',
    [
      note(
        'Eight people, one hour',
        'A meeting of one hour with eight people costs a whole working day. So ask before: what will be **different** afterwards?',
        table(['You want to', 'Take'], ['tell something', 'a message'], ['decide something', 'a meeting, with those who decide'], ['find a solution', 'three people and a board'], ['share the status', 'the board, everybody can see it']),
        steps('An invitation with the **question**, not with a topic: “Which payment company do we take?”', 'Material the day before, one page', 'Somebody watches the clock', 'At the end, read aloud: who does what until when', 'These three lines go to everybody within an hour'),
      ),
      value('A weekly meeting: 9 people, 1.5 hours, 40 weeks. How many hours of work is that per year?', 540, '9 × 1.5 × 40 = 540 hours, more than three months of one person.'),
      sort('Meeting or message?', { Meeting: ['We have to choose one of two solutions, and are not of one opinion', 'Two people are angry at each other'], Message: ['The server will be off on Saturday from 6 to 8', 'I have finished the login', 'Here is the new logo'] }, 'And never quarrel in writing. Nobody can hear your voice in a chat.'),
      note(
        'The status in ten seconds',
        'Your boss has seven projects. Give him the most important thing first, then he can stop reading.',
        said('**Enrollment, week 10: yellow**\n**In one sentence:** Subjects work, payment is 8 days late, June 1 is in danger.\n**Finished:** choosing subjects, login, tested by 30 students.\n**Problem:** the contract with the payment company is not signed.\n**I need from you:** one call to their manager, by Thursday.\n**Next:** test payment with 5 real students, March 20.'),
        table(['Light', 'Means'], ['Green', 'on plan'], ['Yellow', 'a problem, and we have a plan for it'], ['Red', 'we need help or a decision']),
      ),
      pick('Which project is the most suspicious?', ['Green, green, green for nine weeks, and red in week ten', 'Yellow, green, yellow, green', 'Red in week two', 'Yellow since week three, with a plan'], 'Watermelon projects: green outside, red inside. Nobody dared to say it.'),
      note(
        'Saying bad news',
        'Early, short, and without looking for somebody to blame. Four sentences are enough:',
        table(['Sentence', 'For example'], ['**What** happened', '“The payment will not be ready on June 1.”'], ['**Why**, in one line', '“The contract took six weeks instead of two.”'], ['**What it means**', '“Students can choose online, but have to pay at the window.”'], ['**What we suggest**', '“Start on June 1 without payment, and add it on June 20. Or move everything by three weeks.”']),
        'Bad news does not get better with time, like wine. It gets worse, like fish.',
      ),
      order('You notice on Tuesday that the date cannot be kept. In which order?', ['Check quickly whether it is really true', 'Think of two ways out', 'Tell the one who decides, today, in person or by phone', 'Write down what was decided', 'Tell the team and everybody who waits for it'], 'With two ways out, it is a decision. Without, it is only a complaint.'),
      note(
        'Quarrel in the team',
        'Two people do not talk to each other anymore. It is about tabs and spaces, and of course it is not about tabs and spaces.',
        list('Talk to each one **alone** first, and mostly listen', 'Say what you **see**, not what somebody **is**: “You were late four times” instead of “You are unreliable”', 'What does it do: “Then Carla has to wait for you”', 'Ask what he needs, and agree on something small that can be checked', 'Praise in front of all, criticize alone'),
      ),
      pick('Ben has not delivered for two weeks. Which sentence helps?', ['“Your part was due on the 3rd, and Carla cannot go on. What is going on, and what do you need?”', '“You are lazy.”', '“Everybody is angry at you.”', '“Do it by tomorrow, or you are out!”'], 'Often there is something behind it that you do not know: a job, an illness at home, or he is stuck and ashamed.'),
      pick('Nobody disagrees in the meeting. Afterwards, everybody complains in the chat. What do you change?', ['Ask each one by name: “What speaks against it?”, and thank for the answer', 'Forbid the chat', 'More meetings', 'Decide everything alone'], 'If disagreeing is dangerous, you only hear it when it is too late. The first one who dares it must have a good experience.'),
    ],
    ['A meeting needs a question, and ends with who does what until when.', 'The most important thing first: light, one sentence, what I need.', 'Bad news: early, short, with two ways out.', 'Say what you see, not what somebody is.', 'If nobody disagrees, ask.'],
    [pick('What does “yellow” mean in a report?', ['There is a problem, and we have a plan', 'All is lost', 'All is fine', 'Vacation'], 'Red means: we cannot do it alone.'), pick('What belongs at the end of every meeting?', ['Who does what until when', 'A group photo', 'The next topic', 'Applause'], 'Read aloud. Suddenly somebody says: “Oh, me?”')],
  ),

  lab(
    'Rescue the project',
    'Week 9 of 16. The project leader has left. Now it is yours.',
    note(
      'What you find',
      said('Team of five. App for the canteen: order, pay, pick up. 41 tickets are “in progress”. The board is green. The client was last here in week 2. Two of the team are angry at each other. The demo is in 7 weeks.'),
      'Take a breath. You do not begin with programming.',
    ),
    order('Your first three days.', ['Talk to each of the five alone: what is going on?', 'Try the app yourself: what really works?', 'Go to the canteen, and ask what matters most', 'Make a new, honest plan with the team', 'Show it to the client'], 'If you make the plan first, you make it with the wishes of the old one.'),
    value('41 tickets are in progress, and about 2 are finished per week. How many weeks would the last one take, if nothing changes? Rounded up.', 21, '41 / 2 = 20.5. And you have seven.'),
    pick('What do you do with the 41 tickets?', ['Stop nearly all of them, and finish the five that belong to “order and pick up”', 'Everybody works faster', 'Three more people', 'Nothing, they are all nearly finished'], 'Stop starting, start finishing. And three new people in week 9: you know Brooks.'),
    pick('The app works, but paying does not, because the contract is missing. What do you suggest for the demo?', ['Order in the app, pay in cash at the counter. That already removes the line', 'Pretend that it works', 'Cancel the demo', 'Program your own bank'], 'The line was the problem, not the cash. A small thing that is really used beats a big one in slides.'),
    value('Finished work: ₱90,000. Spent: ₱150,000. What is the CPI?', 0.6, '90 / 150 = 0.6. Say this number to the client, together with the new plan.'),
    match('What do you say to whom?', { 'The client': 'What works on the day of the demo, and what comes later', 'The team': 'What we stop, and that it was not their fault', 'Your boss': 'Red, with a plan, and one thing that I need', 'The two who quarrel': 'First each one alone' }, 'Everybody hears the truth, but each one the part that he needs.'),
    pick('In week 12, the client says: “Now that it runs so well, could you add loyalty points?”', ['Write it down for version 2, and show what would have to go for it now', 'Of course, we are fast now', 'Never ask me that again', 'Do it secretly at night'], 'It runs so well **because** you have left things out.'),
    sort('Week 16, the demo has worked. What do you write into the report?', { 'Went well': ['A few things at a time', 'The canteen tried it out every week'], 'Next time different': ['Nobody asked the client for seven weeks', 'The contract was begun too late'] }, 'And nothing about the one who left. He is not here to defend himself.'),
  ),

  lesson(
    'The end, and what comes after',
    'hand over a system so that it lives on without you',
    [
      note(
        'The last ten percent',
        'The app runs, everybody congratulates, and the team runs away to the next project. Three months later nobody knows the password of the server. The system dies, although it was good.',
        'The end is a part of the project, and it needs time in the plan:',
        table(['Do', 'So that'], ['**Acceptance**: go through the list, sign', 'it is really finished'], ['**Handover**: code, passwords, documents', 'others can run it'], ['**Training**', 'people can use it'], ['**Pay and close** contracts', 'no bill appears in a year'], ['**Learn**', 'you do not make the same mistake again']),
      ),
      order('The last two weeks.', ['The client tests with the list from the beginning', 'Repair what is really in the way', 'Train the people who will use it', 'Go live, and stay close by', 'Sign, hand over, say thank you'], 'Train before going live, but not a month before. After two weeks everybody has forgotten it.'),
      note(
        'Going live without a heart attack',
        table(['Way', 'Is'], ['**Pilot**', 'first one department, then the others'], ['**Parallel**', 'old and new next to each other, for some weeks'], ['**Big bang**', 'all at once, on Monday morning. Only if there is no other way']),
        list('Not on a Friday, and not on the first day of enrollment', 'Everybody knows **how to go back**, and has tried it', 'A telephone number that somebody answers, for two weeks', 'Somebody stands next to the cashier on the first day. Not with a manual, with patience'),
      ),
      pick('Which day do you choose for the new payroll system?', ['A Tuesday, right after the salaries were paid', 'Friday evening', 'The day before the salaries are paid', 'December 24'], 'Then you have the whole month until the next time it gets serious, and on Wednesday everybody is still there.'),
      note(
        'What the next one needs',
        'Imagine that somebody opens your folder in a year, and you cannot be reached. What must be in there?',
        table(['Paper', 'Holds'], ['README', 'what it is, how to start it, in ten minutes'], ['Operation', 'where it runs, how to restart, how to restore the backup'], ['Decisions', 'why it is like this, and what we have tried'], ['Known problems', 'honestly'], ['Accounts', 'who has which rights. The passwords in a safe']),
        'The test: a friend who has never seen it tries to start it, only with your paper. Watch him, and be silent. Every question that he asks is a missing sentence.',
      ),
      sort('Who gets what at the handover?', { 'The IT office': ['How to restore the backup', 'When the certificate runs out'], 'The cashiers': ['One page with pictures: pay, cancel, print'], 'The client': ['What it costs per year', 'The signed list'] }, 'Everybody gets their own page. The one manual with 90 pages for all is read by nobody.'),
      note(
        'Did it help?',
        'On the first page there was a goal: “80% enroll without coming to the campus.” Go back three months later, and **count**. Very few people do that.',
        'It may be 45%. Then find out why: perhaps the grandparents have to pay, and they have no online banking. This is worth more than a certificate.',
      ),
      note(
        'What have we learned?',
        'One last hour with everybody, and with food. Not: who was it? But: what would we do again, what differently?',
        said('**What did we expect?** Two weeks for the contract.\n**What happened?** Six weeks.\n**Why?** Nobody asked how long it usually takes.\n**Next time:** ask in the first week, and start it on the same day.'),
        'This is called **lessons learned**. It only helps if somebody reads it **before** the next project. So put it where the next one begins, not where the old one is buried.',
      ),
      pick('The project was a success. Who gets the praise?', ['The team, by name, for something concrete', 'The project leader', 'The tool', 'Nobody, it was their job'], '“Carla found the mistake with the time zone, at eleven at night.” People remember that for years.'),
      pick('One year later, the system runs, but the notes on the server say “ask Ben”. What was forgotten?', ['To move the knowledge out of a head and onto paper', 'To hire Ben again', 'To delete the notes', 'To buy a new server'], 'Ben is in Singapore. He is nice, but he does not remember it either.'),
    ],
    ['The end needs time in the plan: accept, hand over, train, close, learn.', 'Go live on a quiet day, with a tried way back.', 'A stranger must be able to start it with your paper.', 'Count after three months whether the goal was reached.', 'Lessons go where the next project begins.'],
    [pick('What is acceptance?', ['The client checks against the agreed list, and signs', 'The team likes the result', 'The first day of the project', 'A kind of contract with the bank'], 'So agree on the list at the beginning.'), pick('What is the best day to go live?', ['A quiet Tuesday', 'Friday at 5 p.m.', 'The first day of enrollment', 'New Year’s Eve'], 'If something breaks, everybody is awake and at work on Wednesday.')],
  ),

  project(
    'Your own capstone, planned',
    'Take your real idea. After these pages you have a plan that you can show.',
    note(
      'Before you begin',
      'Take a sheet of paper, or a new document. For each question here, write down the answer for **your** project. An example runs along: an app that tells the residents of a barangay when the water comes.',
      steps('Which problem, for whom? One sentence', 'How do these people solve it today?', 'Who will you ask this week? Three names'),
    ),
    pick('Which sentence describes a problem, and not a solution?', ['In our barangay, 400 families wait for hours, because nobody knows when the water comes', 'We build an app with AI and IoT', 'We use Flutter and Firebase', 'There is no app for water yet'], 'If you begin with the solution, you search for a problem that fits it. The panel notices that in the first minute.'),
    note('The charter', 'Now one page.', said('**Why:** 400 families wait, and lose about 2 hours a day.\n**Goal:** After one month, 100 families use it, and wait less than 30 minutes.\n**In it:** a sensor at the pump, a message, a page with the times.\n**Not in it:** paying bills, other barangays.\n**Who decides:** the four of us, and Kagawad Reyes for the pump.\n**Until:** November 20.')),
    sort('Which of these goals can the panel check?', { Yes: ['100 families use it after one month', 'A message arrives within 2 minutes after the water'], No: ['The quality of life improves', 'We use state-of-the-art technology'] }, 'Write the number down now. In November you cannot invent it anymore.'),
    match('Your stakeholders. How do you treat them?', { 'The adviser: power and interest': 'Every week, 20 minutes, with something to show', 'The kagawad: power, little time': 'One message per month, and before every visit', 'The families: no power, much interest': 'Five of them test every version', 'The panel: power, sees you twice': 'Know their questions beforehand' }, 'The families are the only ones who can tell you whether it helps.'),
    order('Cut it into slices. What comes first?', ['Somebody types “water is here”, and one phone gets a message', 'The sensor does it instead of the human', 'A page with the times of the last week', 'Several streets', 'A forecast'], 'After the first slice you already know whether anybody wants it. Without any sensor.'),
    value('The sensor: if all goes well 4 days, most likely 8, if all goes wrong 24. How many days do you expect?', 10, '(4 + 32 + 24) / 6 = 10.'),
    value('You are four people with 6 good hours per week each. The whole is guessed at 360 hours. How many weeks do you need, at best?', 15, '4 × 6 = 24 hours per week. 360 / 24 = 15 weeks. Count the weeks until November 20 now, without the exam weeks. Does it fit?'),
    pick('It does not fit: there are only 12 weeks. What now?', ['Leave out the forecast and the other streets, and ask for the pump today', 'Work 8 hours per week more, starting in October', 'Hope', 'Write a longer paper'], 'Content is the only corner that belongs to you. The date belongs to the school.'),
    sort('Your risks. What can you do **today**?', { Today: ['Ask the kagawad for a permit in writing', 'Order the sensor, it takes 3 weeks', 'Put the code into Git'], 'Watch it': ['It rains into the box', 'One of you gets a job'] }, 'The things that depend on others come first. You cannot speed them up later.'),
    order('Your rhythm for every week.', ['Monday: what do we finish this week?', 'Wednesday: a quick look, who is stuck?', 'Friday: it runs on a real phone', 'Friday: ten minutes for the adviser', 'Friday: what do we change next week?'], 'Something works every Friday. If you manage that, nothing really bad can happen to you in November.'),
    note(
      'The plan',
      timeline([['Permit, sensor', [[0, 3, '', 'r']]], ['Slice 1', [[0, 2, '', 'a']]], ['Slice 2', [[3, 6, '', 'a']]], ['5 families', [[2, 10, 'every week', 'g']]], ['Slice 3', [[6, 8, '', 'a']]], ['100 families', [[8, 12, 'really', 'g']]], ['Paper', [[1, 12, 'a page a week', 's']]]], 12, { step: 2, unit: '', left: 92, cap: 'Weeks. Red: depends on others, so it begins on day one' }),
      list('The paper is written along the way, one page per week. Not in the last weekend', 'Four weeks of real use at the end, because that is your proof', 'Two weeks of buffer, and everybody knows about them'),
      key('Hang the plan above your desk. On the first Friday it will be wrong. Change it, and go on. That is project management.'),
    ),
  ),
];
