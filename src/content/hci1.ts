/** Introduction to Human-Computer Interaction, classes 1 to 5: how people see, remember, err, and wait. */
import { draw, line, plot, rect, txt } from './draw.ts';
import { bar, btn, card, field, item, phones, tx, wait } from './phone.ts';
import { fitts, gestalt, popout, recall, slowly, stove, sure } from './toys/hci.ts';
import { careful, fillraw, int, key, lesson, list, match, note, one, order, picture, pick, said, sort, steps, table, value, type Maker } from './types.ts';

/* -------------------------------------------------------- questions with new numbers */

/** Fitts: the numbers are chosen so that the logarithm comes out even. */
const difficulty: Maker = (r) => {
  const k = int(r, 1, 4);
  const w = one(r, [20, 30, 40, 48, 60] as const);
  const d = w * (2 ** k - 1);
  return value(`A button is ${w} pixels wide, and ${d} pixels away. How difficult is it to hit, after Fitts? log2(distance / width + 1)`, k, `${d} / ${w} + 1 = ${2 ** k}, and 2 to the power of ${k} is ${2 ** k}.`);
};
const klm: Maker = (r) => {
  const [keys, points] = [int(r, 2, 9), int(r, 1, 3)];
  const t = 1.35 + points * 1.1 + keys * 0.2;
  return value(`Thinking takes 1.35 seconds, pointing 1.1, pressing 0.2. How long does this take: think once, point ${points === 1 ? 'once' : `${points} times`}, press ${keys} times?`, [t.toFixed(2), String(Math.round(t * 100) / 100), t.toFixed(1)], `1.35 + ${points} · 1.1 + ${keys} · 0.2 = ${t.toFixed(2)} seconds. The thinking costs more than ${Math.floor(1.35 / 0.2)} presses.`);
};
const slipOr: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['Ben wants to save, and presses Print, because it stands next to it.', 'A slip', 'He wanted the right thing. The finger did something else.'],
    ['Lola deletes the app to free her phone from viruses. But the app was her bank.', 'A mistake', 'The finger did exactly what she wanted. The plan was wrong.'],
    ['Ana types her password, but the capital letters are switched on.', 'A slip', 'Right plan. The keyboard was in another mode.'],
    ['Jomar turns the aircon to 16 degrees, so that the room gets cold faster.', 'A mistake', 'He has done what he planned. But the machine does not work like that.'],
    ['Mika puts her phone into the fridge, and the milk into her bag.', 'A slip', 'She knows very well where the milk belongs.'],
    ['Tito sends the same form three times, because he thinks that it helps.', 'A mistake', 'Wrong picture in the head, so the plan is wrong, too.'],
  ] as const);
  return pick(`${text} What is it?`, [right, right === 'A slip' ? 'A mistake' : 'A slip', 'Neither, somebody is just lazy'], why);
};

/** A phone with the parts that the thumb of the right hand reaches. */
const thumb = draw(
  276,
  214,
  [
    rect(78, 4, 120, 206, 's', 14),
    '<clipPath id="ph"><rect x="82" y="8" width="112" height="198" rx="11"/></clipPath>',
    '<g clip-path="url(#ph)"><rect x="82" y="8" width="112" height="198" class="r"/><circle cx="196" cy="196" r="150" class="g"/><circle cx="186" cy="180" r="88" class="a"/></g>',
    txt(138, 32, 'far', 'w'),
    txt(118, 98, 'stretch', 'd'),
    txt(146, 156, 'easy', 'w'),
    line(60, 32, 78, 32),
    txt(56, 36, 'search?', 't', 'end'),
    line(60, 190, 78, 190),
    txt(56, 194, 'tabs', 't', 'end'),
    line(198, 156, 214, 156),
    txt(218, 160, 'Pay, Send', 't', 'start'),
  ].join(''),
  'One hand, right thumb, a phone of today',
);

export const HCI1 = [
  lesson(
    'It is not your fault',
    'say why people press the wrong button, and whose fault that is',
    [
      note(
        'A door that laughs at you',
        'The glass door of the mall has a big handle. You pull. Nothing moves, eleven people are watching, and then you see the small sign: **PUSH**.',
        'You feel stupid. But think about it: a handle says **pull me**. Somebody has built a door that says one thing with its shape, and the opposite with its sign. Every day a thousand people pull it.',
        'Don Norman, a psychologist, wrote a famous book about such things in 1988. Today it is called “The Design of Everyday Things”, and doors like this one are called **Norman doors**.',
        key('If one person gets it wrong, he may be tired. If everybody gets it wrong at the same place, then the place is wrong.'),
      ),
      note(
        'Four words for a door',
        table(
          ['Word', 'The question', 'At the door'],
          ['**Affordance**', 'What can I do with it?', 'a plate can only be pushed'],
          ['**Signifier**', 'What shows me that?', 'the handle, an arrow, the sign'],
          ['**Mapping**', 'Which part belongs to what?', 'the handle is where the door opens'],
          ['**Feedback**', 'Has it worked?', 'it moves, it clicks'],
        ),
        'On a screen, everything is flat glass. It offers nothing by itself. So all of it has to be **shown**: that a thing is a button, what it belongs to, and that it has heard you.',
      ),
      match('Which word is it?', { 'The button turns darker while your finger is on it': 'Feedback', 'The small line below a word says: this is a link': 'Signifier', 'The left switch is for the left lamp': 'Mapping', 'A slider can be moved, but not turned': 'Affordance' }, 'Affordance is what is possible. Signifier is what tells you about it. On screens, the second one is what designers forget.'),
      note('Which knob?', stove, 'The same person, the same burners, the same number of knobs. Only the **place** of the knobs has changed. That is mapping, and it costs nothing.'),
      pick('Four lamps hang in a classroom, two in front and two at the back. Four switches are in a row at the door, and every teacher tries all of them. What is the best repair?', ['Put the switches into a square, like the lamps', 'Write numbers on the switches', 'Send a memo to all teachers', 'Paint them in four colors'], 'Numbers and colors must be learned. A square is understood. And a memo is what people write who do not want to repair the thing.'),
      note(
        'Two gaps',
        'Between a person and a machine there are two gaps:',
        list('**How do I do it?** I want to send ₱500 to Ana. Where do I begin?', '**What has happened?** I have pressed Send. Is it gone? Is it gone twice?'),
        phones(['The second gap', bar('Send money'), field('To', 'Ana Reyes'), field('Amount', '₱500.00'), btn('Send', 'wide')], ['Closed', bar('Send money'), card(tx('✓ Sent', 'big'), tx('₱500.00 to Ana Reyes'), tx('Today, 14:02. No. 8812', 'small gray')), btn('Done', 'wide')]),
        'On the left, the button has been pressed, and nothing looks different. So people press again. Good for Ana.',
      ),
      sort('Which gap is it?', { 'How do I do it?': ['“Where is the sign-out button?”', '“Do I swipe, or do I tap?”', '“What do they mean by Instance?”'], 'What has happened?': ['“Did it save that?”', '“Is it still loading, or is it dead?”', '“Why is the total higher now?”'] }, 'The first gap needs things that can be seen and words that people know. The second one needs an answer after every action.'),
      note(
        'The picture in the head',
        'You come home, and the room has 33 degrees. You want 25. Many people now set the aircon to 16, so that it goes **faster**.',
        'It does not. The machine works as hard as it can, until the number is reached. With 16, it only stops later, and you pay for it.',
        'People have a **mental model**: a picture of how the thing works. Here it is the picture of a faucet, open it wider and more comes out. Nobody has told them that it is wrong. The aircon could: “25 degrees in about 12 minutes”.',
      ),
      pick('An app saves everything at once, by itself. But people keep looking for a Save button, and are afraid to close it. What helps?', ['A small line at the top: “Saved, 14:02”', 'A page in the manual', 'A Save button that does nothing at all', 'A message at the start: “Trust us”'], 'Their model says: what I do not save is lost. It is thirty years old, and the line at the top changes it in two days. A button without a function would be a lie, although some apps have really done it.'),
      order('You want Ana to have load. Norman describes seven steps, from the wish to “it has worked”. Put them in order.', ['Ana needs load', 'I do it with the app, not at the store', 'Open Buy load, type her number, choose 50', 'Press the buttons', 'A line appears on the screen', 'It says “sent”, so it has gone through', 'Ana has load, I am done'], 'Goal, plan, steps, doing. Then seeing, understanding, comparing. When people fail, ask **at which of the seven**. Then you know what to repair.'),
      note(
        'What does good mean?',
        'There is even a standard for it, ISO 9241. **Usable** means: certain people reach certain goals, in a certain situation,',
        table(['Word', 'How to measure it'], ['**Effective**', '9 of 10 people finish the payment'], ['**Efficient**', 'they need 40 seconds for it'], ['**Satisfying**', '4 of 5 would use it again']),
        '“Certain people” is the important part. A cockpit is very usable. Not for you.',
        'And the three letters: **HCI** is the science of people and machines. **UX** is everything that a person goes through with a product. **UI** is only what is on the screen.',
      ),
      sort('What is measured here?', { 'Effective': ['7 of 8 found the grades', 'In 12% of the orders, the address was wrong'], 'Efficient': ['The clerk needs 14 clicks per student', 'It took 95 seconds on average'], 'Satisfying': ['“I would recommend it to my cousin”', 'They gave it 4.2 of 5'] }, 'Measure all three. An app can be quick and loved, and still produce wrong addresses.'),
      note(
        'The most expensive form in the world',
        'August 2020, a big American bank. Somebody has to send about 8 million dollars of interest, for a loan that is still running. The program can only do that with a trick: you pretend to pay back everything, and lead the big sum to an account of the bank itself.',
        'For that, **three** boxes had to be filled: “principal”, “front” and “fund”. Three people looked at it, one after the other. All three thought that one box was enough. The program asked whether the money should really leave the bank. It did not say **how much**.',
        'The bank sent nearly **900 million dollars**. Many of the receivers did not want to give it back, and it took two years in court.',
        key('Three careful people, and all of them made the same mistake. Then it is not the people.'),
      ),
      pick('What would have been the best protection on that screen?', ['A line above the button: “893 million dollars leave the bank now”', 'A fourth person who checks', 'A red button', 'A longer training'], 'It closes the second gap **before** the damage: it says in plain words what is going to happen. A fourth person would have seen the same three strange boxes.'),
    ],
    ['When everybody gets it wrong at the same place, the place is wrong.', 'Affordance: what is possible. Signifier: what shows it. Mapping: what belongs to what. Feedback: the answer.', 'Two gaps: how do I do it, and what has happened?', 'People have a picture in their head of how a thing works. The screen has to correct it.', 'Usable means effective, efficient and satisfying, for certain people with certain goals.'],
    [
      pick('A button does not change at all when you press it. What is missing?', ['Feedback', 'Affordance', 'Mapping', 'A mental model'], 'The answer. Even if the work takes two seconds, the button itself has to answer at once.'),
      pick('What is a Norman door?', ['One that suggests the opposite of what you have to do', 'One that opens by itself', 'One with a very good sign', 'A door to an exam room'], 'And its sign is the proof: who needs a sign for a door?'),
      pick('Which sentence describes a usable app?', ['New nurses register a patient in 3 minutes, without errors', 'It has all the functions that the others have, too', 'It looks modern', 'The team is proud of it'], 'Certain people, a certain goal, and a number that can be checked.'),
    ],
  ),

  lesson(
    'What people see',
    'arrange a screen so that the eye finds the important thing first',
    [
      note(
        'You see less than you think',
        'Hold out your arm, and look at the nail of your thumb. **Only this small spot** is sharp. Everything around it is blurred, and your brain paints the rest.',
        'So the eye jumps, three or four times a second, from one spot to the next. A page is not read, it is **hunted**: a look here, a heading there, and as soon as something looks right, people press.',
        key('Nobody reads your screen. They look for something they can use.'),
      ),
      note('What jumps at you', popout, 'If only one thing is red, it does not matter whether 6 or 42 others are around it: you see it at once. **Color, size, direction and movement** are seen before you begin to search.', 'But if many things are red, you have to check one after the other. So a screen with nine red labels has no red label at all.'),
      pick('On the page with the fees, the due date is red. So are the logo, the menu, the phone number and “New!”. Students keep missing the date. What helps most?', ['Take the red away from everything else', 'Make the date blink', 'A darker red for the date', 'Write DUE DATE in capitals'], 'Nothing has to be added. Attention is won by making everything **else** quieter.'),
      note('What belongs together', gestalt, 'A hundred years ago, psychologists in Berlin found out by which rules we make groups out of dots. They are called the **Gestalt laws**, and every layout uses them, also yours, whether you know it or not.'),
      match('Which law makes the group?', { 'The label is close to its field': 'Proximity', 'All links are blue': 'Similarity', 'A border around the address': 'Common region', 'Dots along a curve look like one line': 'Continuity', 'We see a circle, although a piece is missing': 'Closure' }, 'If you can choose, take distance. It needs no ink. Borders are the strongest, but a page full of boxes is a page full of lines.'),
      note(
        'The most frequent mistake in forms',
        picture('<div class="bad"><p>First name</p><i></i><p>Last name</p><i></i><p>Course</p><i></i></div><div class="good"><p>First name</p><i></i><p>Last name</p><i></i><p>Course</p><i></i></div>', 'body{display:grid;grid-template-columns:1fr 1fr;gap:18px;font:15px system-ui;color:#1c2440}p{margin:0}i{display:block;height:26px;border:2px solid #9aa5c4;border-radius:5px;background:#fff}.bad p{margin:12px 0}.good p{margin:14px 0 3px}.good p:first-child{margin-top:0}.bad p:first-child{margin-top:0}', 232),
        'On the left, the words float exactly between two boxes. Does “Last name” belong to the box above or below? You can find it out. But you **have to** find it out, twenty times, for every form.',
        'The rule for all lists and forms: **the distance inside a group is smaller than the distance between groups.** At least by half.',
      ),
      fillraw('Repair the form: the label has to belong to the field below it.', 'css', 'label {\n  display: block;\n  margin-top: [[20px|4px|0]];\n  margin-bottom: [[4px|20px|24px]];\n}', 'Far away from the field above, close to the one below. The eye does the rest.', { style: true }),
      note(
        'Louder and quieter',
        phones(['Everybody shouts', bar('Enrollment'), tx('Your subjects are ready.'), btn('Confirm', 'wide'), btn('Save as draft', 'wide'), btn('Print', 'wide'), btn('Cancel', 'wide')], ['One leads', bar('Enrollment'), tx('Your subjects are ready.', 'big'), tx('24 units, 7 subjects', 'gray'), btn('Confirm', 'wide'), btn('Save as draft', 'line wide'), tx('Print. Cancel', 'mid small gray')]),
        'Order is made by **size, weight, color and space**. Decide first: what is the one thing that most people want here? It gets the full button. The second one gets a border. The rest becomes text.',
        steps('Close your eyes until everything is blurred', 'What do you still see?', 'Is it the thing that matters?'),
        'This is the **squint test**. It costs nothing, and it is never wrong.',
      ),
      match('A page for paying the fees. How loud is each part?', { '₱12,400, due on June 30': 'The largest text', 'Pay now': 'A full button', 'Pay later': 'A button with a border', 'The list of the single fees': 'Normal text, one below the other', 'Terms and conditions': 'A small link at the end' }, 'First what it is about, then what to do, then the other way out. Whoever wants the details finds them, but they do not shout.'),
      note(
        'Blind to everything that blinks',
        'In 1999, two psychologists showed a short film: people pass a ball to each other, please count. In the middle, somebody in a **gorilla costume** walks through the picture, stops, beats on his chest, and leaves. Afterwards, about half of the viewers had not seen any gorilla.',
        'Who is busy with a task sees only what belongs to it. Added to that, everybody has learned that colorful boxes at the top or at the side are advertising. That is **banner blindness**.',
        careful('The important notice in the colorful box with the megaphone is exactly what nobody sees. Put it where people look anyway: at the button, in the list, in the way.'),
      ),
      pick('Enrollment closes one day earlier than usual. Where do most students notice it?', ['Next to the button “Enroll”, as part of its text', 'In a yellow banner at the top of the page', 'In a window that opens at the start', 'In the news of the website'], '“Enroll until Thursday, 5 pm.” Banners are overlooked, windows are closed before they are read, and nobody goes to the news.'),
      match('What does the drawing do?', { 'Three buttons, all equally big and blue': 'Nobody leads', 'A lot of empty space around one sentence': 'It looks important', 'A heading that is nearer to the text above': 'It belongs to the wrong part', 'The price in the same gray as the footer': 'It is overlooked' }, 'All four are decisions. The only question is whether somebody has made them on purpose.'),
    ],
    ['Only a spot of the size of a thumbnail is sharp. The eye jumps and hunts.', 'One thing that is different is seen at once. Ten different things are seen one by one.', 'Close together, alike, or in one box: that belongs together.', 'Inside a group less space than between groups.', 'One main button per screen. What looks like advertising is not seen.'],
    [
      pick('Which of these groups most strongly?', ['A common box', 'The same color', 'The same shape', 'The same font'], 'And right after it, distance.'),
      pick('Why do people not see the notice in the colorful banner?', ['They have learned that such boxes are advertising', 'The colors are too weak', 'Banners load too slowly', 'They cannot read it so quickly'], 'Banner blindness. The more it shouts, the less it is seen.'),
      pick('You close your eyes a little and look at your page. What are you testing?', ['Whether the most important thing stands out', 'Whether the page loads quickly', 'Whether it works for blind people', 'Whether the texts are right'], 'The squint test. When the details are gone, only size, contrast and space are left.'),
    ],
  ),

  lesson(
    'What people remember',
    'build screens that do not ask people to keep things in their head',
    [
      note('How much fits into your head?', recall, 'The place where you keep something for a moment is called **working memory**. In 1956, the psychologist George Miller wrote about “seven, plus or minus two” things. Today, most researchers say: about **four**, and after some twenty seconds they are gone, if you do not repeat them.', 'But a “thing” can be a whole group. 0, 9, 1, 7 are four things. 0917 is one, if you know that phone numbers begin like that. This trick is called **chunking**.'),
      pick('How do you show a mobile number so that somebody can type it into another phone?', ['0917 555 0142', '09175550142', '09-17-55-50-14-2', '091755 50142'], 'Three groups of three or four, the first one well known. Six tiny groups are again too many things.'),
      note(
        'Recognizing is easy, recalling is hard',
        'Draw the front of the twenty-peso bill, without looking. Difficult. And now: would you notice if somebody gave you one with the wrong face on it? At once.',
        'To **recognize** something that you see is easy. To **recall** it without any help is work. So show things to choose from, instead of asking for them.',
        phones(['Recall', bar('Send money'), field('Bank code', ''), field('Account name', ''), field('Branch code', '')], ['Recognize', bar('Send money'), tx('Last sent to', 'small gray'), item('Ana Reyes', 'ends with 4417', '›'), item('Nanay', 'ends with 0082', '›'), item('Kuya Ben', 'ends with 3310', '›'), btn('Somebody new', 'line wide')]),
      ),
      sort('What does the screen ask for?', { 'Recognizing': ['A list of the last five searches', 'Icons with a word below them', 'The colors to choose from', 'Suggestions while you type'], 'Recalling': ['“Enter your member number”', 'A command line', 'An icon without a word', '“What was your first password?”'] }, 'Sometimes recalling is right: a command line is very quick for people who use it every day. For everybody else, it is an exam.'),
      note(
        'Do not let them carry anything',
        'Page 1 says: “Your reference number is 4481-2207.” Page 3 asks: “Please enter your reference number.” In between, people run for a pen. The app **knows** the number. It has just said it.',
        list('What is needed on a page **stands** on this page', 'What the app knows, it does not ask', 'What people compare stands side by side, and not on two pages', 'The code from the text message is offered above the keyboard'),
      ),
      pick('A shop shows two phones, each on its own page. Customers go back and forth seven times, and then buy nothing. What do you build?', ['A page that shows both in one table', 'Bigger pictures', 'A button to go back faster', 'A discount for people who decide quickly'], 'Seven times they have carried numbers in their head, and lost them on the way. A table remembers for them.'),
      note(
        'And then the jeepney stops',
        'You imagine a person who sits at a table and looks at your app. In truth, she stands in a jeepney, with one hand on the rail. In the middle of the form she shouts “Para po!”, gets off, crosses the street, and opens the phone again after nine minutes.',
        list('What was typed is **still there**', 'The screen says where she was: “Step 2 of 3: your address”', 'Nothing has been cancelled “for your security”, without warning'),
        key('People do not do one thing after the other. They do everything in small pieces. An app has to remember where they were.'),
      ),
      pick('A long application, on the phone. Page 3 of 5 is half filled in when the bus arrives. She opens it again on the next day. What should she see?', ['Page 3, with everything that she has typed', 'Page 1, so that she can check everything again', '“Your session has expired. Please log in.”', '“Welcome back, Mika!”, and an empty form'], 'And above it a line like “Step 3 of 5: your parents”. After a day, nobody remembers what comes next.'),
      note(
        'First and last',
        plot([1, 12], [0, 100], [{ of: [[1, 88], [2, 72], [3, 56], [4, 44], [5, 38], [6, 35], [7, 34], [8, 38], [9, 50], [10, 66], [11, 82], [12, 94]], as: 'a' }], { xName: 'place in the list', yName: 'how many remember it, %', xs: [[1, '1'], [6, '6'], [12, '12']], ys: [[0, '0'], [50, '50'], [100, '100']], h: 110, cap: 'A list of twelve words, asked right afterwards. The usual shape' }),
        'Of a long list, people keep the beginning and the end. In the middle, things vanish. That is true for menus, for lists of rules, and for your presentation.',
        'So the most important point goes **first**, the second most important one **last**. And the middle should not be long.',
      ),
      note(
        'The thumb knows the way',
        'After a month, nobody reads your buttons any more. The hand remembers: down on the right, then the second one. That is why people get angry about every update: not the app has changed, but their **hand** is wrong.',
        'Office 2000 had menus that sorted themselves by what you used most. It was meant kindly. But whatever people were looking for was somewhere else every day. Some versions later, they were gone.',
        list('Do not move what works', 'If it has to be, then once, and with a reason', 'The same thing has the same place on every page'),
      ),
      sort('An update of an app that a million people use every day. Which change needs a very good reason?', { 'Needs a very good reason': ['Send moves from the right to the left', 'Delete is now where Reply was', 'The home tab gets a new name'], 'Is harmless': ['Search gets faster', 'A new function in the settings', 'Spelling mistakes are corrected'] }, 'Delete where Reply was: the hand does it before the head notices anything.'),
      note(
        'Less to think about',
        'All the effort that a screen demands is called **cognitive load**. Some of it belongs to the matter: taxes are complicated. The rest is made by the screen. This second part you can take away:',
        table(['Do this', 'Example'], ['**Defaults** that are right for most', 'Country: Philippines'], ['**Details later**', '“More options” below the four important ones'], ['**Fill in** what is known', 'the city, from the ZIP code'], ['**Calculate** for them', '“Total: ₱1,150”, not “add 15%”']),
      ),
      pick('A form asks for the ZIP code, the city, the province and the region. Which of these can the app find out by itself?', ['City, province and region, from the ZIP code', 'None of them', 'Only the region', 'The ZIP code, from the region'], 'From the exact one you can get to the rough ones, not the other way round. Let people correct it, because some ZIP codes belong to several places.'),
    ],
    ['Working memory holds about four things, for some seconds.', 'Groups help: 0917 555 0142.', 'Showing things to choose from is better than asking for them.', 'What the app knows, it does not ask again.', 'The hand learns places. So do not move what works.'],
    [
      pick('Why is 0917 555 0142 easier than 09175550142?', ['Three groups are three things, not eleven', 'It is shorter', 'Because of the spaces, the eye rests', 'Numbers with 5 are easier'], 'Chunking.'),
      pick('Which is a case of recognizing?', ['Tapping a name in the list of your contacts', 'Typing the name of a file from memory', 'Naming all your subjects of last term', 'Writing down your student number'], 'It stands in front of you. You only have to say yes.'),
      pick('About how many new things can a person keep in mind for a moment?', ['4', '12', '20', '1'], 'Miller wrote “seven, plus or minus two” in 1956. Newer studies say four, more or less.'),
    ],
  ),

  lesson(
    'How people err',
    'tell slips from mistakes, and build screens that forgive both',
    [
      note(
        'Two kinds of wrong',
        table(['', 'Slip', 'Mistake'], ['The goal', 'right', 'wrong'], ['The hand', 'does something else', 'does what you want'], ['Example', 'You press Reply all instead of Reply', 'You believe that the others do not get it'], ['Who does it', 'people with **practice**', '**beginners**'], ['What helps', 'distance, undo', 'better words, feedback']),
        'It is important to tell them apart, because they need different repairs. More training helps against mistakes. Against slips, it does nothing: the best pilots and surgeons have them, **because** they do it without thinking.',
      ),
      sort('Slip, or mistake?', { 'Slip': ['You type your PIN into the field for the name', 'You wanted 100, and typed 1000', 'You close the wrong tab'], 'Mistake': ['You think that deleting the app cancels the subscription', 'You pay twice, because you believe that the first one failed', 'You choose “Tenant”, because you think that you are meant as the tenant of the room'] }, 'Ask: did the person get what he **wanted**? No: slip. Yes, but it was the wrong thing to want: mistake.'),
      note(
        'Slips have names',
        table(
          ['Name', 'What happens'],
          ['**Capture**', 'You want to go to the market on Sunday, and find yourself at the gate of the campus. The stronger habit wins'],
          ['**Look-alike**', 'Right action, wrong thing: Delete stands next to Duplicate, and looks the same'],
          ['**Mode**', 'The same key does different things. Capital letters are on, and the password is wrong'],
          ['**Goal reached**', 'You have your copies, and go. The original is still in the machine'],
        ),
        'The last one is why the ATM gives you **first the card, then the money**. In the early days, it was the other way round. People took the money, the goal was reached, and the card stayed behind.',
      ),
      match('Which slip is it?', { 'You write a message to your mother into the search field': 'Mode', 'The switch for “all lights off” looks like the one for the fan': 'Look-alike', 'You have sent the mail, but the file is not attached': 'Goal reached', 'On the first day of vacation you wake up and get dressed for class': 'Capture' }, 'And every one has its own medicine: show the mode, make things look different, put the last step before the goal, ask when the word “attached” stands in the text.'),
      note(
        'One number, two meanings',
        'January 1992, an Airbus lands at Strasbourg, in the clouds, at night. The crew sets how it should go down. The same knob can mean two things: an **angle**, or a **speed**. In the small window it says −3.3 for the angle, and −33 for the speed, that is 3,300 feet a minute.',
        'The plane went down four times as fast as it should, and hit a mountain. 87 people died. The investigators could not prove it, but they thought it likely that the crew was in the wrong **mode**. Afterwards, the display was changed: the speed is shown with four digits.',
        key('If the same thing can mean two things, then it has to look different.'),
      ),
      note(
        'Make it impossible',
        'The best message is the one that never has to appear. A SIM card has a cut corner: the wrong way round, it does not fit. A microwave stops when the door opens. You did not have to learn that.',
        table(['Instead of', 'Take'], ['a text field for the date', 'a calendar'], ['“Only numbers, please”', 'the number keyboard'], ['“Not available on Sundays”', 'Sundays are gray'], ['Delete next to Save', 'Delete at another place, and in another color']),
      ),
      pick('In a booking app, people keep choosing a return date before the departure. What is the best repair?', ['The calendar for the way back begins at the day of departure', 'A message: “Return must be after departure”', 'A note above the calendar', 'Both dates are turned around silently'], 'Then the error does not exist any more. And turning them around silently is a surprise at the airport.'),
      note('Are you sure?', sure, 'A question that always gets the same answer is not a question. After the third time, it is a double click.', 'So do not ask before everything. Let people do it, and let them **take it back**.'),
      match('How should the app protect people here?', { 'An email is deleted': 'Undo, for a few seconds or 30 days', 'A repository with 4 years of work is deleted': 'Type its name to confirm it', 'A letter is typed wrong': 'The key to go back', '₱80,000 are sent': 'Show receiver and amount once more, in large' }, 'The question is always: how bad is it, and can it be repaired? What can be undone needs no question. What cannot be undone needs one that makes people **read**.'),
      note(
        'Messages that help',
        phones(['Bad', bar('Sign up'), field('Mobile number', '0917 555 014', 'Invalid input (ERR_422)'), btn('Next', 'wide')], ['Good', bar('Sign up'), field('Mobile number', '0917 555 014', 'One digit is missing: it should have 11, like 0917 555 0142'), btn('Next', 'wide')]),
        'A good message has three parts, and stands where the problem is:',
        steps('**What** is wrong, in words of the user', '**Why**, if it is not clear', '**What to do** now'),
        'And what was typed stays in the field. Who empties the form after an error should have to fill it in himself.',
      ),
      pick('The payment did not go through, because the bank did not answer. Which message is best?', ['“The bank does not answer. No money has been taken. Try again in a few minutes.”', '“Error 504: gateway timeout.”', '“Oops! Something went wrong :(”', '“Payment failed! Please check your data.”'], 'After a failed payment, there is one question: **is my money gone?** Answer it first. The last one is a lie: the data was fine.'),
      note(
        'Let the machine do the cleaning',
        'People write phone numbers as 0917-555-0142, as +63 917 555 0142, with spaces, with dots. All of that is right. Only the program is lazy.',
        said('Accept much, demand little. A computer can remove a hyphen in a millionth of a second. A person needs ten seconds, and is annoyed for the rest of the day.'),
      ),
      fillraw(
        'This function takes any way to write a mobile number, and makes one out of it. Complete it.',
        'js',
        "function clean(text) {\n  let n = text.replace(/[^0-9]/g, '[[|0|-]]');\n  if (n.startsWith('63')) n = '0' + n.slice([[2|0|3]]);\n  return n.length [[===|<|!==]] 11 ? n : null;\n}\nconsole.log(clean('0917-555-0142'));\nconsole.log(clean('+63 917 555 0142'));\nconsole.log(clean('0917 555 014'));",
        'First everything goes that is not a digit. Then 63 becomes 0. If it still has not 11 digits, there is really something missing, and only then you ask.',
        { out: '09175550142\n09175550142\nnull' },
      ),
    ],
    ['Slip: right goal, wrong action. Mistake: wrong plan.', 'Practice does not protect against slips. Distance and undo do.', 'Best is a screen on which the error is not possible.', 'Undo is better than “Are you sure?”.', 'A message says what is wrong and what to do now, and leaves the text in the field.'],
    [
      slipOr,
      pick('Why does the ATM give you the card before the money?', ['With the money in your hand, you would forget the card', 'The card is smaller', 'The machine needs time to count', 'Because of a law'], 'When the goal is reached, people go. So the last step must come before it.'),
      pick('When is a question like “Do you really want to?” all right?', ['When it cannot be undone, and does not happen often', 'Before every deletion', 'Whenever the boss is afraid', 'Never'], 'Rare, and with consequences. Then people still read it.'),
    ],
  ),

  lesson(
    'Quick enough',
    'calculate how fast somebody can hit a button, and what to show while people wait',
    [
      note(
        'Small and far is slow',
        fitts,
        'Paul Fitts measured this in 1954, with metal plates and a pen. It is one of the few laws in this subject that you can calculate with:',
        said('time = a + b · log2(distance / width + 1)'),
        'a and b depend on the person and the device. The logarithm is the **difficulty**. Twice as far and twice as wide is equally difficult.',
      ),
      value('A button is 40 pixels wide, and 280 pixels away. How difficult is it? log2(280 / 40 + 1)', 3, '280 / 40 = 7, plus 1 is 8, and 2 · 2 · 2 = 8. So 3.'),
      note(
        'What follows from it',
        list('What is pressed often is **big**, and **near** the place where the finger already is', 'With a mouse, the **edges and corners** of the screen are the easiest targets: the pointer stops there by itself. As if the button were endlessly wide', 'What must not be pressed by accident is small, far away, or both', 'A word with a link is a thin target. The whole line is a big one'),
        thumb,
        'On a phone, the corner at the top left is the worst place for a right thumb. For years, exactly there was the arrow to go back. That is why you can also swipe from the edge today.',
      ),
      note(
        'How big is big enough?',
        table(['Rule', 'At least'], ['Android', '48 × 48 dp, that is about 9 mm'], ['iPhone', '44 × 44 pt'], ['Web standard WCAG 2.2, level AA', '24 × 24 px, or enough space around it'], ['Level AAA', '44 × 44 px']),
        'It is the **area that reacts** that counts, not the picture. An icon of 24 can sit in the middle of an area of 48. And between two of them, there should be some space, 8 at least.',
      ),
      pick('In the list of messages, an × of 12 pixels deletes a message. People keep opening the message instead. What do you do?', ['Make the area around the × 48 pixels wide', 'Make the × red', 'Write “Press exactly on the ×”', 'Move the × to the left'], 'The × can stay as small as it looks. Only the invisible area around it grows.'),
      note(
        'Many choices',
        plot([1, 16], [0, 7], [{ of: (n) => Math.log2(n + 1), as: 'a' }, { of: (n) => 0.42 * n + 0.1, as: 'r' }], { xs: [[1, '1'], [4, '4'], [8, '8'], [16, '16']], xName: 'how many to choose from', yName: 'time to decide', h: 120, extra: (X, Y) => txt(X(16), Y(3.1), 'you know them', 'b', 'end') + txt(X(13.2), Y(6.1), 'you search', 'b', 'end') }),
        '**Hick’s law**: if you know the choices, the time grows with the logarithm. From 4 to 8, it costs one step more, from 8 to 16 again only one.',
        'But if you do not know them, you have to read them one after the other. Then twice as many take twice as long. So: sort, group, and put the frequent ones at the top.',
        careful('The famous study in which people bought less jam because there were 24 kinds could often not be repeated. “Fewer choices are always better” is not a law.'),
      ),
      sort('Which list can be longer without much harm?', { 'Can be long': ['Countries, from A to Z, with a search', 'The names of your classmates, sorted', 'The contacts of your own phone'], 'Better short': ['Insurance plans with 14 columns', 'Buttons without any order', 'Eight ways to sign in'] }, 'What people know, or can look up by the alphabet, does not hurt. What they have to **understand** first does.'),
      note(
        'How long is long?',
        slowly,
        table(['Up to', 'People think', 'You show'], ['0.1 s', '“I did that”', 'the result'], ['1 s', '“It works”', 'the button reacts'], ['10 s', '“Is it still there?”', 'a wheel or gray shapes, from 2 or 3 seconds on a bar'], ['more', 'they do something else', 'a bar, a Cancel button, and a message when it is done']),
      ),
      match('What do you show?', { 'A heart is tapped, the server answers in 0.4 s': 'The red heart, at once', 'A list comes from the internet, about 1.5 s': 'Gray shapes in the form of the list', 'A video of 200 MB is uploaded': 'A bar with the minutes that are left', 'A report takes ten minutes': '“We will send you a message”' }, 'The heart is a small lie: the app shows the end before it is true. That is fine for hearts, if it takes it back honestly when it fails. It is not fine for money.'),
      note(
        'Waiting that feels shorter',
        phones(['Gray shapes', bar('Grades'), '<div class="box s" style="height:44px"></div>', '<div class="box s" style="height:44px"></div>', '<div class="box s" style="height:44px"></div>'], ['A wheel', bar('Grades'), wait('Loading …')]),
        list('**Show something early**: the heading, the frame, the first three lines', '**Do not stop** the person: load in the background, while she goes on reading', '**Say what it is doing**: “Checking the schedule, step 2 of 3”', '**Never** a bar that runs to 99% and stays there'),
        'And of course: first try to make it really faster.',
      ),
      note(
        'Calculate it before you build it',
        'In 1980, three researchers found out how long the small pieces of our work take. You add them up, and get quite a good idea of how long somebody **with practice** needs:',
        table(['Piece', 'Seconds'], ['press a key or a button', '0.2'], ['point at something with the mouse', '1.1'], ['hand from the keyboard to the mouse', '0.4'], ['**think**: what now?', '1.35']),
        'It is called the **keystroke-level model**. The surprise in it is the last line: thinking is the most expensive piece. Two easy steps are quicker than one that makes you think.',
      ),
      value('The registrar’s clerk searches for a student like this: think, point at the field, press, type 9 digits, press Enter. How many seconds? (1.35 to think, 1.1 to point, 0.2 for each press)', ['4.65', '4.7'], '1.35 + 1.1 + 11 · 0.2 = 4.65. The 11 presses: one click, nine digits, Enter.'),
      value('The new version puts the cursor into the field by itself, so she only thinks, types 9 digits and presses Enter. She does it 400 times a day. How many minutes a day does she save? Round to a full number.', [9, 8], 'Pointing and clicking fall away: 1.3 seconds, times 400 is 520 seconds, nearly 9 minutes. Every day, for one line of code.'),
    ],
    ['Fitts: near and big is quick. Difficulty = log2(distance / width + 1).', 'On phones, areas of 48 dp, and important things at the bottom.', '0.1 seconds feels like at once, 1 second keeps the thought, after 10 people are gone.', 'From one second on, show that something happens. From three on, how far it is.', 'Thinking costs more than pressing.'],
    [
      difficulty,
      klm,
      pick('Why is the corner of the screen a good place for a button, if people use a mouse?', ['The pointer cannot go too far there', 'It is the prettiest place', 'People look there first', 'It is always near'], 'You can throw the mouse into the corner. On a phone, there is no such effect.'),
      pick('A page needs 6 seconds. What do you show?', ['A bar, or the steps it goes through', 'Nothing, it is soon there', 'A question', 'An advertisement'], 'People wait much more patiently if they know for how long.'),
    ],
  ),
];
