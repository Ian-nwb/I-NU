/** Introduction to Human-Computer Interaction, classes 6 to 10 and the first lab: rules of thumb, research, structure, wireframes. */
import { draw, plot, rect, txt } from './draw.ts';
import { across, bar, btn, card, field, item, phone, phones, sketch, tabs, tx, wait } from './phone.ts';
import { tree } from './toys/hci.ts';
import { boxes, careful, chat, graph, int, key, lab, lesson, list, match, note, one, order, pick, said, sort, steps, table, value, type Maker } from './types.ts';

/* -------------------------------------------------------- questions with new numbers */

const together: Maker = (r) => {
  const n = one(r, [20, 25, 40, 50] as const);
  const k = int(r, Math.ceil(n * 0.3), n - 1);
  const names = one(r, [['Transcript', 'Diploma'], ['New ID', 'Lost and found'], ['Fees', 'Promissory note'], ['Grades', 'Schedule']] as const);
  return value(`${n} people have sorted the cards. ${k} of them put “${names[0]}” and “${names[1]}” into the same pile. How many percent is that?`, (k / n) * 100, `${k} / ${n} = ${(k / n) * 100}%. ${k / n >= 0.7 ? 'These two belong together in the menu.' : k / n <= 0.45 ? 'Most people do not see them together.' : 'Not clear. Ask some of them why.'}`);
};
const deep: Maker = (r) => {
  const [n, k] = one(r, [[4, 3], [8, 2], [5, 2], [3, 3], [2, 6], [10, 2], [6, 2], [2, 5]] as const);
  return value(`Every page of a menu offers ${n} choices. After ${k} steps, you are at the goal. How many goals can there be?`, n ** k, `${Array.from({ length: k }, () => n).join(' · ')} = ${n ** k}.`);
};
const column: Maker = (r) => {
  const [m, g, n] = one(r, [[16, 16, 2], [16, 8, 2], [16, 8, 3], [16, 8, 4], [16, 16, 4], [24, 12, 2], [24, 24, 4], [20, 10, 3], [20, 16, 2]] as const);
  const w = (360 - 2 * m - (n - 1) * g) / n;
  return value(`A phone is 360 wide. Margin left and right: ${m} each. ${n} cards next to each other, with ${g} between them. How wide is one card?`, w, `360 − 2 · ${m} = ${360 - 2 * m}. Minus ${n - 1} ${n === 2 ? 'gap' : 'gaps'} of ${g}: ${360 - 2 * m - (n - 1) * g}. Divided by ${n}: ${w}.`);
};
const badly: Maker = (r) => {
  const [q, right, wrong, why] = one(r, [
    ['“Don’t you think that the new menu is better?”', 'It says already what you want to hear', ['It is too short', 'It is too personal', 'It is about the past'], 'Few people contradict somebody who is sitting in front of them.'],
    ['“Would you use an app like this?”', 'Nobody knows what he will do', ['It is too personal', 'It asks two things', 'It is too long'], 'Ask what they did last month. That has really happened.'],
    ['“Is the app quick and easy to understand?”', 'It asks two things at once', ['It is about the past', 'It is too personal', 'It is too open'], 'If somebody says no, you do not know to which half.'],
    ['“How often do you exercise per week?”, asked in front of the boss', 'People answer what looks good', ['It asks two things', 'It is too open', 'Numbers are never true'], 'Ask alone, and ask about the last week, day by day.'],
  ] as const);
  return pick(`What is wrong with this question? ${q}`, [right, ...wrong], why);
};

export const HCI2 = [
  lesson(
    'Ten rules of thumb',
    'go through a screen with ten questions, and write down what you find so that others can repair it',
    [
      note(
        'Rule 1 to 5',
        'In 1994, Jakob Nielsen looked at 249 problems of real programs, and asked: which few rules explain most of them? Ten were left. Since then, half of the world works with them.',
        table(['', 'Rule', 'In other words'], ['1', 'Visibility of system status', 'say what is going on'], ['2', 'Match with the real world', 'speak like people, not like the database'], ['3', 'User control and freedom', 'a way out, everywhere'], ['4', 'Consistency and standards', 'same thing, same word, same place'], ['5', 'Error prevention', 'better than every message']),
        'A rule of thumb is called a **heuristic**. It is right most of the time, and it does not replace thinking.',
      ),
      note(
        'Rule 6 to 10',
        table(['', 'Rule', 'In other words'], ['6', 'Recognition rather than recall', 'show it, do not ask for it'], ['7', 'Flexibility and efficiency', 'shortcuts for those who come every day'], ['8', 'Minimalist design', 'nothing that does not help'], ['9', 'Help people with errors', 'what, why, and what now'], ['10', 'Help and documentation', 'short, and where it is needed']),
        'You know nearly all of them already from the last classes. That is the good thing about the list: it is short enough to have it in your head while you look.',
      ),
      match('Which rule is followed here?', { '“Uploading, 3 of 8 pictures”': 'Visibility of system status', 'A trash that keeps everything for 30 days': 'User control and freedom', 'The last five receivers stand at the top': 'Recognition rather than recall', 'Ctrl + C works in every program': 'Consistency and standards', 'Swipe a message to archive it': 'Flexibility and efficiency' }, 'The swipe is a good example for number 7: beginners take the menu, and lose nothing. The others are quicker.'),
      pick('Which rule is broken most clearly?', ['Match with the real world', 'User control and freedom', 'Visibility of system status', 'Flexibility and efficiency'], 'What is a “null tenant”? The people who wrote this know it. The first one who sees it is a student at midnight.', phone(bar('My grades'), card(tx('Query returned null tenant for STUD_ID.'), tx('Contact your DBA.', 'small gray')), btn('OK', 'wide'))),
      pick('You only wanted to look. Which rule is broken here?', ['User control and freedom', 'Consistency and standards', 'Help and documentation', 'Recognition rather than recall'], 'No Back, no ×, no “Not now”. People who feel locked in close the app, and some of them for ever.', phone(bar('Step 1 of 5'), tx('Welcome! First, we need some data.', 'big'), field('Full name'), field('Mobile number'), btn('Continue', 'wide'))),
      pick('Both screens belong to the same app. Which rule is broken?', ['Consistency and standards', 'Error prevention', 'Visibility of system status', 'Match with the real world'], 'Is “Hand in” something else than “Submit”? And why is the main button below this time, where Cancel was? People stop, and think about differences that nobody has meant.', phones(['Homework', bar('Homework 3'), tx('essay.pdf'), btn('Submit', 'wide'), btn('Cancel', 'line wide')], ['Project', bar('Project'), tx('app.zip'), btn('Discard', 'line wide'), btn('Hand in', 'wide')])),
      note(
        'How to do it',
        'Going through a screen with these rules is called a **heuristic evaluation**. You need no users, no room, and two hours.',
        steps('Take three to five people. Not more', 'Each one looks **alone**, and talks to nobody', 'First round: only get to know the app', 'Second round: every screen, every rule. Write down every problem', 'Then all together: put the lists into one', 'Decide together how bad each one is'),
        'Why alone? Because after the first one has said “I think the menu is fine”, nobody finds anything in the menu any more.',
      ),
      value('Three people have looked for problems, each one alone. How many **different** problems do they know about together?', 7, 'Numbers 1, 2, 4, 5, 6, 8 and 9. Nobody found more than four, and only number 2 was seen by all of them.', table(['Who', 'Found'], ['Ana', '1, 2, 5, 8'], ['Ben', '2, 4, 5'], ['Mika', '2, 6, 8, 9'])),
      note(
        'One pair of eyes is not enough',
        'In Nielsen’s studies, one single person found about a **third** of the problems. And not always the same third! Three to five together find most of them.',
        'It is like looking for your keys. Everybody has places where he always looks, and places where he never does.',
        careful('Experts are not users. They complain about things that nobody would have noticed, and they do not see what a nurse would see at once. So this comes **before** the test with real people, not instead of it.'),
      ),
      note(
        'How bad is it?',
        table(['', 'Means', 'Example'], ['0', 'no problem at all', 'only taste'], ['1', 'not nice', 'two different grays'], ['2', 'small', 'people hesitate for a moment'], ['3', 'big', 'many do it wrong, and need help'], ['4', 'catastrophe', 'data or money is lost: repair it **before** it goes out']),
        'Three questions lead to the number: how **many** does it hit? How **hard**? Only once, or **every time**?',
      ),
      sort('How bad?', { '1 or 2: later': ['The logo is a little blurred', '“Log in” here, “Sign in” there', 'The date is shown as 06/07/27'], '4: before it goes out': ['Two taps on Pay pay twice', 'Back deletes the whole application', 'Every student can see the grades of the others'] }, 'And if you now think: 06/07 can be June 7 or July 6, that may be worse? Right! In an app for appointments, the same thing would be a 3 or a 4. It depends on what people do with it.'),
      note(
        'Write it so that somebody can repair it',
        said('Payment, step 2, button Pay.\nIf you tap twice, two payments go out: the button does not react for about 2 seconds, so people press again.\nRule 1 and rule 5. How bad: 4.\nIdea: switch the button off after the first tap, and show “Paying …” on it.'),
        '**Where**, **what happens**, **which rule**, **how bad**, **an idea**. Without “the user is confused”: that is your guess. What did you see?',
      ),
      pick('Which note is the most useful for the programmer?', ['“List of subjects: Drop is 4 px next to Details. In my test, I hit the wrong one 2 of 5 times. Idea: move Drop into the page with the details.”', '“The list of subjects is really bad and not user-friendly.”', '“Users are confused by the buttons.”', '“Please follow the design rules in the list of subjects.”'], 'He knows where, what, how often, and has an idea to start with. With the others, he has to come and ask you.'),
    ],
    ['Ten rules, since 1994: status, real words, way out, same everywhere, prevent errors, show, shortcuts, less, helpful errors, help.', 'Look alone, talk afterwards.', 'One person finds about a third, three to five find most.', '0 to 4: how many, how hard, how often.', 'Where, what, which rule, how bad, an idea.'],
    [
      pick('A page says “Loading …” for 40 seconds, without anything moving. Which rule is broken?', ['Visibility of system status', 'Recognition rather than recall', 'Consistency and standards', 'Minimalist design'], 'Is it still working, or is it dead? Nobody can tell.'),
      pick('Why do the three people look at the app alone first?', ['Otherwise they all look where the first one looks', 'It is quicker', 'Nobody should know how many there are', 'So that they can criticize each other afterwards'], 'Different eyes only help if they are really different.'),
      match('Which rule is it?', { 'A calendar instead of a text field': 'Error prevention', '“Trash” with a picture of a trash can': 'Match with the real world', 'A question mark next to “VAT”, with two lines of text': 'Help and documentation' }, 'And if VAT were called “tax, 12%”, the question mark would not be needed.'),
    ],
  ),

  lab(
    'The app of the registrar',
    'five screens, ten rules, and two weeks until it goes out',
    note(
      'Your job',
      'The campus has got a new app, **MyCampus**. It goes out in two weeks. The programmer says: “It works.” You are allowed to look at it for one afternoon.',
      'You go through it screen by screen. For each problem: which rule, how bad, and what to do about it.',
      key('Not: do I like it? But: where will somebody get stuck?'),
    ),
    pick('Screen 1. Lola Cora wants to see the fees of her grandson. The password is right, but the first box wants the student number, not the name. What is the worst thing here?', ['The message does not say what is wrong', 'The title is too short', 'The button is too wide', 'There is no picture'], 'Rule 9. She will try the right password ten more times. Better: “We do not know this student number. It looks like 2027-10442, and stands on the ID.”', phone(bar('Login'), field('User', 'Cora Santos'), field('Pass', '••••••••'), tx('Login failed (17)', 'small red'), btn('Login', 'wide'))),
    pick('Screen 2, the start page. Which rule is broken most of all?', ['Match with the real world', 'Visibility of system status', 'User control and freedom', 'Error prevention'], 'SIS, LMS, OSA, eSOA: these are names from the office. A student wants to know: my grades, my classes, what I owe, a paper.', phone(bar('MyCampus'), across('even', btn('SIS', 'line'), btn('LMS', 'line'), btn('OSA', 'line')), across('even', btn('eSOA', 'line'), btn('RFID', 'line'), btn('CAV', 'line')), tabs(0, 'Home', 'SYS', 'ADM'))),
    match('You find out what the words mean. What do you write on the buttons?', { 'SIS (student information system)': 'My grades and subjects', 'LMS (learning management system)': 'My classes', 'eSOA (statement of account)': 'What I owe', 'CAV (certified true copies)': 'Order a paper' }, 'Four words that a grandmother understands. The names of the systems can stay in the code.'),
    pick('Screen 3, the list of subjects. One tap on Drop, and the subject is gone. No question, no undo, and the seat goes to the next one on the list. How bad?', ['4: repair it before it goes out', '2: small', '1: not nice', '3: big, but it can wait'], 'It happens easily, because the two stand close together and look the same. It cannot be taken back. And it costs somebody a whole term.', phone(bar('My subjects'), item('Operating Systems', 'Tue, Thu 8:30', ''), across('even', btn('Details'), btn('Drop')), item('Database Systems', 'Mon, Wed 10:00', ''), across('even', btn('Details'), btn('Drop')))),
    order('Screen 3. What do you propose? Bring the new way into the right order.', ['Tap on the subject in the list', 'The page with the details opens', 'At the very bottom, a button with a border: “Drop this subject”', '“Your seat goes to the next student. This cannot be undone.”', 'Button: “Drop Operating Systems”', 'The list says: “Dropped, June 12”'], 'More steps, and that is right here. What is rare and dangerous may take longer. And the button says **what** it does, not “OK”.'),
    pick('Screen 4, sending the picture for the ID. After 30 seconds it still looks like this. What do you write down?', ['Rule 1: no sign of how far it is, and no way to stop it', 'Rule 2: “Please wait” is not a word of the user', 'Rule 6: the student has to remember the picture', 'Nothing, uploading simply takes time'], 'A bar with “2 of 5 MB”, and a Cancel. And if the connection breaks, the picture should not be lost.', phone(bar('ID picture'), tx('photo_final2.jpg'), wait('Please wait'))),
    value('Now you put the lists together. How many different problems do the three of you have?', 8, '1, 2, 3, 4, 6, 7, 9 and 10. Only number 3 was found by everybody: the Drop button.', table(['Who', 'Found'], ['You', '1, 2, 3, 4'], ['Ana', '3, 6, 7'], ['Jomar', '2, 3, 7, 9, 10'])),
    sort('Two weeks, one programmer. What is done now, and what later?', { 'Now': ['Drop without question or undo', '“Login failed (17)”', 'The words on the start page'], 'Later': ['The icon is a little blurred', 'The list could be sorted by day, too', 'A dark mode'] }, 'New words cost an hour, and help everybody, every day. That is the best deal in this list. How bad it is **and** how much work it is decide together.'),
    pick('The programmer says: “The users will get used to it.” What do you answer?', ['“Those who come every day will. Most come twice a year, and start from zero each time.”', '“You are right.”', '“You have no idea of design.”', '“Then we write a manual.”'], 'Do not talk about taste. Talk about how people use it. And he is right in one point: people **do** get used to things. That is exactly why it is so hard to repair them later.'),
  ),

  lesson(
    'Ask real people',
    'find out what people need, without putting the answer into their mouth',
    [
      note(
        'You are not the user',
        table(['', 'You', 'Lola Cora'], ['Age', '20', '63'], ['Phone', 'from last year', 'from 2019, with a crack'], ['Internet', 'always there', 'when there is load'], ['Glasses', 'no', 'yes, but at home'], ['The app', 'you have built it', 'sees it for the first time']),
        'The last line is the worst one. You **know** where everything is, and you cannot forget it any more. That is why you cannot test your own app. Nobody can.',
      ),
      pick('In the meeting, somebody says: “I would never use that, so we leave it out.” What is the best answer?', ['“Do we know somebody who is not from this team?”', '“I would use it.”', '“Let us vote.”', '“Then nobody will use it.”'], 'One opinion against another leads nowhere. Five calls to real users take an hour.'),
      note(
        'Four ways to find out',
        table(['', 'What they say', 'What they do'], ['**Why?** Few people, long', 'interview', 'watch them, test'], ['**How many?** Many people, short', 'survey', 'count in the app']),
        'People say that they read the terms. Then the app counts: 9 seconds, for 14 pages. They do not lie, they only do not know themselves so well.',
        key('What people say and what people do are two different things. You need both.'),
      ),
      sort('How do you find it out?', { 'Interview': ['Why do students pay on the last day?', 'What are parents afraid of when they pay online?'], 'Watch them': ['Where do people get stuck in the form?', 'What stands on the notes next to the clerk’s screen?'], 'Count in the app': ['How many stop at step 3?', 'At what time do most people log in?'] }, 'And a survey for: how many of the parents have a smartphone at all? First ask few people, to learn the right questions. Then ask many.'),
      note(
        'Questions that answer themselves',
        table(['Not like this', 'But like this'], ['“Do you like our new app?”', '“Tell me about the last time you paid the fees.”'], ['“Wouldn’t an app be easier?”', '“What was the most annoying part of it?”'], ['“Would you use it every day?”', '“How often did you do it last month?”'], ['“Is it quick and easy?”', 'one question for each']),
        'People are polite. If you ask whether your baby is pretty, it is pretty. So do not ask about your app at all. Ask about **their** life, and about something that has really happened.',
      ),
      sort('Which questions do you keep?', { 'Keep': ['“What did you do when it did not work?”', '“Can you show me how you do that?”', '“And then?”'], 'Change': ['“It is annoying to stand in line, isn’t it?”', '“How much would you pay for that?”', '“Do you want more functions?”'] }, '“And then?” is perhaps the best question there is. Nobody ever says no to “more functions”.'),
      note(
        'A good interview',
        chat('you: When did you last pay something for your grandson?', 'cora: Last month. The fees.', 'you: Tell me how that went. From the beginning.', 'cora: Well, I went to the payment center, because the app, I do not know. I paid, I got the slip. Then I took a picture and sent it to him.', 'you: You took a picture?', 'cora: Always! Once they said that I have not paid. Since then, I keep everything. Here, look, I also write the numbers into this notebook.', 'you: May I see it?'),
        'Look at what the student does: she asks about **one real time**. She repeats a word and waits. And she says nothing at all about her app.',
      ),
      pick('What is the most valuable thing that Lola Cora has said?', ['She writes the numbers into a notebook', 'She has a grandson', 'She went to a payment center', 'She does not know the app'], 'A notebook next to a system says: the system does not do something that people need. Here it is a proof that nobody can take away. Such a **workaround** is worth more than ten wishes.'),
      note(
        'Go there',
        'The best place for research is the place where it happens. Sit in the registrar’s office for one morning, and look for:',
        list('sticky notes on the screen', 'lists on paper, calculators, colored pens', 'what is shouted across the room', 'where somebody sighs'),
        said('Every piece of paper next to a computer is a function that is missing.'),
        'This is called a **contextual inquiry**. The clerk is the master, and you are the apprentice: “Show me how you do it, and I will ask stupid questions.”',
      ),
      pick('After the sixth interview, you hear nothing new any more. You had planned twelve. What do you do?', ['Stop with this group, and talk to another one', 'Do all twelve, a plan is a plan', 'Ask new questions until something new comes', 'Send a survey to the six'], 'Usually five to eight per group are enough. But the parents are another group than the students, and the clerks are a third one.'),
      pick('You ask 20 students. 11 like the blue version better, 9 the green one. What do you know now?', ['Practically nothing', 'Blue is better', '55% of all students want blue', 'The colors do not matter to anybody'], 'With a coin, 11 to 9 happens all the time. For percentages you need many: with 100 answers, the real number still lies up to 10 points higher or lower. With few people you ask **why**, not how many.'),
      note(
        'Be fair to them',
        'People give you their time, and sometimes tell you more than they wanted. The Data Privacy Act (RA 10173) is on their side, and so are you:',
        list('Say **before**: who you are, what it is for, how long it takes', 'Everybody may stop at any time, without a reason', 'Record only after a clear yes', 'No names in the report. “P3, 63, pays for a grandson” is enough', 'Say when you will delete the recording, and then do it', 'Under 18: the parents have to agree, too'),
        'And say thank you. Load for ₱100 is a good way to do it.',
      ),
      note(
        'From sixty notes to four sentences',
        'Now there are sixty sticky notes. Put them on the wall, one observation on each. Move those together that belong together, and **do not talk** while you do it. Then give each group a name.',
        table(['Weak name', 'Strong name'], ['Payment', 'Nobody knows whether the money has arrived'], ['Words', 'The app speaks the language of the office'], ['Mobile', 'People do it in line, with one hand']),
        'A strong name is a whole sentence. It says something that can be wrong. “Payment” is only a drawer.',
      ),
      sort('Which group does each note belong to?', { 'Nobody knows whether the money has arrived': ['Keeps the screenshots for months', 'Calls the office on the next day', 'Pays only in person, “to be safe”'], 'The app speaks the language of the office': ['Asks her son what SOA means', 'Presses all tiles, one after the other'], 'People do it on the way': ['Starts in the jeepney, ends at home', 'Types with the thumb, bag in the other hand'] }, 'This is called an **affinity diagram**. Three sentences like that decide more than thirty pages of answers.'),
    ],
    ['You are not the user, and cannot become one.', 'Say and do, why and how many: four ways, four kinds of answers.', 'Ask about the last time, not about the future.', 'A piece of paper next to the computer is a missing function.', 'Five to eight people per group, until nothing new comes.', 'Give your groups whole sentences as names.'],
    [
      badly,
      pick('Which method tells you **why** people stop at step 3?', ['Watch some of them, and ask', 'Count how many stop', 'Ask 500 people whether they like step 3', 'Look at the code'], 'The numbers say where. People say why.'),
      pick('Which is the best name for a group of notes?', ['Students do not trust that the app has saved it', 'Saving', 'Problems', 'Mobile app 2'], 'A sentence that says something.'),
      pick('You want to record an interview. What do you need first?', ['A clear yes, after you have said what it is for', 'A good microphone', 'Nothing, it is only for school', 'A signature of the dean'], 'RA 10173 also holds for homework.'),
    ],
  ),

  lesson(
    'Personas and journeys',
    'turn what you have found out into a person and a way that the whole team has in mind',
    [
      note(
        'A person who does not exist',
        boxes('Linda, 52, pays for two', ['wants', 'to know for sure that it is paid'], ['does', 'everything on the phone, in the evening'], ['stops when', 'a word is strange, or money is unclear'], ['has', 'load for the first week of the month'], ['says', '“I take a picture of it, to be safe”']),
        'A **persona** is one invented person, put together from many real ones. Every line comes from your notes. Seven mothers have told you about the pictures? Then Linda takes pictures. Her name is invented, too: nobody from your interviews should find himself here.',
        'What for? In the meeting, nobody asks “what does the user want?” any more, because that can be anybody. You ask: “Would Linda understand that?” And everybody knows the answer.',
      ),
      sort('What belongs into a persona?', { 'Helps to decide': ['Has internet only on some days', 'Does it twice a year', 'Is afraid to pay twice', 'Uses the phone of her daughter'], 'Only decoration': ['Star sign: Libra', 'Likes yoga and coffee', 'Drives a red car', 'Her favorite color'] }, 'The test for every line: is there a decision that would be different without it? “Internet only on some days” decides about half of the app.'),
      note(
        'How they go wrong',
        list('**Invented at the desk.** Then it is not a user, but your prejudice with a photo', '**Too many.** Three are kept in mind, nine are not', '**Too perfect.** Real people are tired, in a hurry, and annoyed', '**Never used.** They hang in the hall, and nobody looks at them'),
        'If you have no research yet, you may guess. But write it on top: **guess**. And below it, what you still have to find out. That is called a proto-persona.',
      ),
      pick('Shall the QR code for the exam also work without internet? Which line of the persona decides it?', ['“Has load for the first week of the month”', '“52 years old”', '“Pays for two”', '“Does it in the evening”'], 'The exam is in the third week. A code that needs the internet leaves the child standing in front of the door.'),
      note(
        'One problem, one sentence',
        said('Parents who pay for their children need to know for certain that the money has arrived, because once somebody has told them that it had not.'),
        '**Who** needs **what**, **because**. This is the problem statement. The trap is the middle part: it has to be a **need**, not a solution.',
        '“Linda needs a push message” is a solution. Perhaps a line at the top is enough, perhaps a stamp on the slip. If you write the solution into the problem, you will find nothing else.',
      ),
      sort('Need, or already a solution?', { 'A need': ['to know when it is her turn', 'to find the room on the first day', 'to pay in parts'], 'A solution': ['a map in 3D', 'a chatbot', 'a button “My queue”', 'an app'] }, 'A test: can you think of three different ways to do it? Then it is a need.'),
      note(
        'How might we …?',
        'From the problem you make a question for the brainstorming. It must not be too wide, and not too narrow:',
        table(['', 'How might we …'], ['too wide', '… make paying better?'], ['too narrow', '… put a green tick on the slip?'], ['**good**', '… make sure that parents can prove that they have paid?']),
        'With the good one, everybody has five ideas at once. The wide one leaves you standing in the desert. And the narrow one has only one answer, which you have had before.',
      ),
      note(
        'Walk the way with her',
        plot([1, 7], [0, 10], [{ of: [[1, 6], [2, 4], [3, 2], [4, 5], [5, 1], [6, 3], [7, 8]], as: 'r' }, { of: [[1, 6], [2, 4], [3, 2], [4, 5], [5, 1], [6, 3], [7, 8]], as: 'a', dots: true }], { xs: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7']], yName: 'how she feels', h: 105 }),
        table(['Step', 'What happens'], ['1', 'Her son writes: the fees are due'], ['2', 'She looks for the app, forgot the password'], ['3', 'Reads eSOA, RFID, SIS'], ['4', 'Pays with her e-wallet'], ['5', 'The app still says “unpaid”'], ['6', 'Calls the office, takes 40 minutes'], ['7', 'On the next day it says “paid”']),
        'This is a **journey map**: all steps, also those **outside** your app, and how it feels. You see at once where to work.',
      ),
      pick('At which step does it hurt most, and what helps?', ['Step 5: “We have your ₱12,400. It is in your account by tomorrow.”', 'Step 1: a friendlier message', 'Step 4: a more beautiful payment page', 'Step 7: a big thank-you'], 'The money needs a day, nobody can change that. But the app **knew** that it had arrived. One sentence, and step 6 does not happen at all: 40 minutes for her, and 10 for the office.'),
      note(
        'Nobody wants a transcript',
        'People do not want your product. They want to get something done, and hire your product for it. That is why there is the form of the **job story**:',
        said('When I have found a job and they want my papers by Friday, I want to see how long it takes, so that I can tell them an honest date.'),
        '**When** … (the situation), **I want** … (the step), **so that** … (what it is really about). Notice: nobody has asked for a quicker transcript here. They want a **date**.',
      ),
      match('Which part of a job story is it?', { 'When I stand in line and it is raining': 'The situation', 'I want to see which number is being called': 'The step', 'so that I can wait inside': 'What it is really about' }, 'If you know the third part, you can find a better second one. For example: a message, five numbers before yours.'),
      order('First the story, then the screens. Put the scenario into the right order.', ['Mika has an interview tomorrow, and needs proof that she is a student', 'She takes out her phone in the bus, and searches for “certificate”', 'The app shows: ready in one minute, no fee', 'She presses, and gets a PDF with a code', 'She sends it to the company, still in the bus', 'The company scans the code, and sees that it is real'], 'Six sentences, and not one button in it. But now you know what you need: a search, a time, a price, a PDF, a way to share it, and a page for the company. You would have forgotten the last one.'),
    ],
    ['A persona is put together from research, and helps to decide.', 'Each line has to be able to change a decision.', 'Who needs what, because. A need, not a solution.', 'A journey map also shows the steps outside the app.', 'When …, I want …, so that …'],
    [
      pick('Which sentence is a good problem statement?', ['New students need to find their room in 10 minutes, because the first class begins at 7', 'We need an app with a map', 'Students need a better experience', 'The campus should be more modern'], 'Who, what, why. And no solution in it.'),
      pick('Your team has written three personas in one hour, without talking to anybody. What are they?', ['Guesses, that still have to be checked', 'Personas', 'Research', 'Useless, throw them away'], 'As guesses they are useful: now you know what to ask.'),
      pick('Why does a journey map show steps that have nothing to do with your app?', ['Because there the reasons lie for what goes wrong in the app', 'So that it looks bigger', 'Because the app will do everything one day', 'It should not show them'], 'She forgets the password because she needs it twice a year. The solution may lie outside.'),
    ],
  ),

  lesson(
    'Where is it?',
    'arrange many pages so that people find them without thinking',
    [
      note('Two menus for the same campus', tree, 'The first menu shows how the **campus** is organized. The second one shows what **people** want to do. Most websites have the first one, because the people who built it work there.', 'How things are sorted, named and connected is called **information architecture**. If it is good, nobody notices it.'),
      pick('Why do so many websites have a menu by offices?', ['Every office gets its own page, and the menu is made of that', 'Users prefer it', 'It is shorter', 'It is a rule for websites'], 'It is the easiest way to avoid a quarrel inside. The users pay for it, with searching.'),
      note(
        'Let people sort',
        'Write 30 to 50 things on cards, one on each: “order a new ID”, “see my grades”. Then ask people to make piles that make sense to **them**, and to give each pile a name.',
        list('**Open** card sort: they make up the groups. Shows you how they think', '**Closed** card sort: the groups are given. Shows you whether yours work', 'About **15 people** are enough to see the pattern'),
        'Then count for every pair of cards how many people have put them into the same pile.',
      ),
      value('20 people have sorted. “Transcript” and “Diploma” were in the same pile 17 times. How many percent?', 85, '17 / 20 = 0.85. Above 70%, or so, they clearly belong together.'),
      pick('“Promissory note”: 9 people put it to Payments, 8 to Papers, and 3 alone. Where does it go?', ['Into one of them, with a link from the other', 'To Payments, 9 is more than 8', 'Into a group of its own', 'Out of the menu'], 'Both are right. A website is not a shelf: one thing can be found in two places. It only has to **live** in one.'),
      note(
        'And now backwards',
        'You have built the menu. Does it work? For that, you need no design at all, only the words. Give people the bare tree and a task: “You can only pay next month. Where do you look?” That is a **tree test**. You have just done one yourself.',
        table(['What you see', 'What it means'], ['Most find it directly', 'fine'], ['Most find it, after a detour', 'the upper word is not clear'], ['They all go to the same wrong place', 'then it belongs **there**'], ['Everybody looks somewhere else', 'the word is bad']),
        'The third line is a present. The users have told you where it belongs.',
      ),
      note(
        'Words on doors',
        table(['Not like this', 'But like this', 'Why'], ['e-Services Portal', 'Order a paper', 'what you can do there'], ['Click here', 'Download the form', 'makes sense without the text around it'], ['Solutions', 'Prices', 'say what it is'], ['My Journey', 'My grades', 'clear beats clever']),
        'The important word goes to the **front**, because people only read the beginning of a line. “Fees: how to pay in parts”, and not “How to pay your fees in parts”.',
      ),
      sort('Which words do you take?', { 'Good': ['Lost and found', 'Change my password', 'Exam dates'], 'Better not': ['Resources', 'Miscellaneous', 'Go!', 'Digital Campus Hub'] }, 'If a menu contains “Miscellaneous”, somebody was tired. And in “Resources”, everybody expects something else.'),
      note(
        'Ways around on a phone',
        phones(['Tabs', bar('Home'), tx('Next class: 8:30'), tabs(0, 'Home', 'Fees', 'Me')], ['Menu', bar('Home', '☰'), tx('Next class: 8:30'), tx('Everything else is behind the three lines', 'small gray')], ['Search', bar('Home'), field('What are you looking for?', 'grades'), item('My grades', 'Page'), item('Grading rules', 'Help')]),
        table(['Way', 'Good for'], ['**Tabs** at the bottom', '3 to 5 things that everybody needs all the time'], ['**Three lines**', 'what is rare. What is hidden there is used much less'], ['**Search**', 'very many things that have a name']),
      ),
      match('Which way fits?', { 'Four areas that everybody uses daily': 'Tabs at the bottom', '3,000 products': 'Search, with filters', 'Settings, imprint, log out': 'Behind the three lines, or under “Me”', 'Nine steps, one after the other': '“Next”, and a line “Step 2 of 9”' }, 'And at any time people should be able to answer: where am I? A title on every page, and the open tab in another color.'),
      note(
        'Deep or wide?',
        '64 pages. Either 8 choices, twice. Or 2 choices, six times in a row. Both lead to 64. Which one is better?',
        plot([1, 6], [0, 100], [{ of: (x) => 100 * 0.9 ** x, as: 'a' }, { of: [[2, 81], [6, 53.1]], as: 'r', dots: true }], { xs: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], ys: [[0, '0'], [50, '50'], [100, '100']], xName: 'how many levels', yName: '% who arrive', h: 105, cap: 'If 9 of 10 people choose right on every level' }),
        'With two levels, 81 of 100 arrive. With six, 53. Every level is one more chance to go wrong. So better **wide and flat**, with good groups, than narrow and deep.',
      ),
      value('On every level, 80% take the right way. The menu has 3 levels. How many percent arrive at the first try? Round to a full number.', [51, 51.2], '0.8 · 0.8 · 0.8 = 0.512. Half of the people, although 80% sounds quite good.'),
      note(
        'The way through',
        graph([['s', '', 0.5, 0, 'start'], ['a', 'See the amount', 0.5, 1, 'round'], ['q', 'all of it?', 0.5, 2, 'ask'], ['m', 'Type how much', 1, 3, 'round'], ['h', 'Choose how to pay', 0, 3, 'round'], ['c', 'Confirm: ₱12,400', 0, 4, 'round'], ['r', 'Receipt', 0, 5, 'round'], ['e', '', 0.75, 5, 'end']], [['s', 'a'], ['a', 'q'], ['q', 'h', 'yes'], ['q', 'm', 'no'], ['m', 'h'], ['h', 'c'], ['c', 'r'], ['r', 'e']]),
        'A **user flow** shows the way of one person to one goal. Draw it before the screens. Then count: how many steps, how many decisions? And ask for each one: **what happens if we leave it out?**',
      ),
      pick('The flow for paying has nine steps. In one of them, people must choose the campus. There is only one campus. What do you do?', ['Leave the step out', 'Choose it for them, and show the step', 'Explain the step better', 'Move it to the end'], 'It was built for later, “when we are bigger”. Until then, 4,000 people press on the same word, twice a year.'),
    ],
    ['Sort by what people want to do, not by offices.', 'Card sort: how do they think? Tree test: do they find it?', 'If everybody looks in the same wrong place, put it there.', 'Clear words, the important one first.', 'Better wide and flat than narrow and deep.'],
    [
      together,
      deep,
      pick('What do you find out with a tree test?', ['Whether people find things, only by the words of the menu', 'Which colors they like', 'How they would sort things themselves', 'How quickly the page loads'], 'No design, no pictures. If it does not work with bare words, no design will save it.'),
      pick('Where do the four things go that everybody needs daily?', ['Into tabs at the bottom', 'Behind the three lines', 'Into the search', 'Onto a page called “More”'], 'Visible all the time, and close to the thumb.'),
    ],
  ),

  lesson(
    'Wireframes',
    'draw screens so quickly that you do not mind throwing them away',
    [
      note(
        'Ugly on purpose',
        phones(sketch('A wireframe', bar('Fees'), tx('₱12,400', 'big'), tx('due June 30'), btn('Pay now', 'wide'), btn('Pay later', 'line wide')), ['Finished', bar('Fees'), tx('₱12,400', 'big'), tx('due June 30', 'gray'), btn('Pay now', 'wide'), btn('Pay later', 'line wide')]),
        'On the left is a **wireframe**: what is there, how large, in which order. No colors, no pictures, no beautiful font.',
        'That is not laziness. If you show people the right one, they say: “Can the blue be darker?” If you show them the left one, they say: “Where do I see what I have paid already?” The second answer is the one you need.',
      ),
      pick('You show your first idea, in full color, with shadows. Everybody talks about the logo for twenty minutes. What went wrong?', ['It looked finished, so people talked about the surface', 'The logo was bad', 'They were not interested', 'Too many people were in the room'], 'People criticize what looks open. A pencil sketch says: everything can still be changed.'),
      note(
        'Eight in eight minutes',
        'Fold a sheet of paper three times. Now you have eight boxes. Set a clock: **one minute for each**, eight different ideas for the same screen.',
        list('The first three are what everybody would do', 'At number four, you have no more ideas', 'Number six is nonsense', 'In number seven, there is something'),
        'It is called **Crazy Eights**. The trick is that there is no time to be proud. Then everybody explains his sheet, and everybody gives three points.',
      ),
      note(
        'Real words from the beginning',
        'Many put “Lorem ipsum” into their drawings, and “Name Surname”. Then everything fits. And on the first day comes:',
        table(['You drew', 'Real life'], ['Ana Cruz', 'Ma. Lourdes Evangelista-Villanueva'], ['₱100', '₱1,250,000.00'], ['Subject', 'Applications Development and Emerging Technologies'], ['3 messages', '1,204 messages, or none']),
        key('The words are not filling. They are the design. If it does not work with real words, it does not work.'),
      ),
      sort('What do you test your screen with?', { 'Shows problems': ['A name with 34 letters', 'No subjects at all', 'A picture that is missing', 'Tagalog, where buttons are longer'], 'Shows nothing': ['“Text text text”', 'Three names with four letters', 'A photo from an advertisement'] }, 'Only two kinds of data are interesting: the extreme, and the empty.'),
      note(
        'Five faces of one screen',
        phones(sketch('Normal', bar('Grades'), item('Math', '', '2.5'), item('Java', '', '3.5')), sketch('Empty', bar('Grades'), tx('No grades yet. They come after the midterm, on March 12.')), sketch('Error', bar('Grades'), tx('No connection. These are from yesterday:'), item('Math', '', '2.5'))),
        'Everybody draws the normal one. But a screen has five faces: **normal**, **empty**, **loading**, **error**, and **far too much**. The four others are drawn by the programmer at 2 in the morning, if you forget them.',
        'The empty one is the **first** that every new user sees! It has to say what will be here, and what to do now.',
      ),
      match('Which face of the screen is it?', { 'Gray shapes in the form of the list': 'Loading', '“No friends yet. Invite somebody!”': 'Empty', '“We could not reach the server. Try again”': 'Error', '1,204 lines, with a search on top': 'Too much' }, 'Draw all five as small sketches. It takes ten minutes, and saves the programmer from guessing.'),
      note(
        'A grid that calculates for you',
        draw(276, 104, [rect(58, 2, 160, 80, 's', 8), rect(58, 2, 7, 80, 'r', 0), rect(211, 2, 7, 80, 'r', 0), rect(65, 10, 69, 64, 'a'), rect(142, 10, 69, 64, 'a'), txt(99.5, 46, '156', 'w'), txt(176.5, 46, '156', 'w'), txt(61, 98, '16'), txt(138, 98, '16'), txt(215, 98, '16')].join(''), 'A phone, 360 wide: margin, card, gap, card, margin'),
        'Take all distances from one row: **4, 8, 16, 24, 32, 48**. Then everything fits together, without thinking about each one.',
        'Begin with **360** wide, that is a normal Android phone. The width of one card: take away the margins, take away the gaps, divide by the number of cards. (360 − 32 − 16) / 2 = **156**.',
      ),
      value('Three cards next to each other on a phone with 360. Margins 16 on both sides, gaps 8. How wide is one card?', 104, '360 − 32 = 328. Two gaps of 8: 312. Divided by 3: 104.'),
      note(
        'From rough to real',
        table(['Step', 'Takes', 'Answers'], ['**Sketch**', 'minutes', 'which idea?'], ['**Wireframe**', 'an hour', 'what is where?'], ['**Mockup**', 'a day', 'how does it look?'], ['**Prototype**', 'a day', 'does it work when people press it?']),
        'Each step costs more than the one before. So throw things away **early**. A sketch in the trash costs one minute. A finished screen in the trash costs a day, and a friendship.',
      ),
      match('What do you need to answer this?', { 'Shall it be a list or a map?': 'Two sketches', 'Is there room for the search above the list?': 'A wireframe', 'Does the white text work on this green?': 'A mockup', 'Do people find the way back from the third page?': 'A prototype' }, 'Always the cheapest thing that can answer the question.'),
      note(
        'The words next to the picture',
        'A drawing does not say what happens. So write next to it:',
        list('What happens when you tap here?', 'Where does the number come from, and how old may it be?', 'What if there is no internet?', 'What is the longest text that fits?', 'Who may see this?'),
        'Number the places in the drawing, and write the answers below. Whoever builds it will like you.',
      ),
      order('From the problem to the mockup. What comes after what?', ['Write down the problem in one sentence', 'Draw eight ideas on paper', 'Choose the best one, together', 'Make a wireframe with real words', 'Draw the empty, the loading and the error face', 'Show it to two people, and repair it', 'Only now: colors and fonts'], 'Beginners start with the last one. It is the most beautiful part, and the one that is thrown away first.'),
    ],
    ['A wireframe shows what, where and how large. No color.', 'What looks finished is criticized for its surface.', 'Real words, real names, real numbers. Also none, and too many.', 'Five faces: normal, empty, loading, error, too much.', 'All distances from 4, 8, 16, 24, 32, 48.', 'The cheapest drawing that answers the question.'],
    [
      column,
      pick('Which face of a screen does every new user see first?', ['The empty one', 'The normal one', 'The error', 'The one with too much'], 'No friends, no messages, no orders yet. It is the best place to show how to begin.'),
      pick('Why is “Lorem ipsum” a bad idea?', ['It hides that the real text does not fit', 'It is Latin', 'It is protected by law', 'It takes too long to type'], 'With the wrong words, every design looks right.'),
    ],
  ),
];
