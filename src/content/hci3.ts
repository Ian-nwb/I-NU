/** Introduction to Human-Computer Interaction, classes 11 to 15, the second lab and the project: Figma, testing, accessibility, dark patterns. */
import { across, bar, btn, check, field, item, phone, phones, sketch, tx } from './phone.ts';
import { autolayout, contrast, eyes, five, shop, variants } from './toys/hci.ts';
import { careful, fillraw, int, key, lab, lesson, list, match, note, one, order, pick, picture, project, raw, said, sort, steps, table, value, type Maker } from './types.ts';

/* -------------------------------------------------------- questions with new numbers */

const hug: Maker = (r) => {
  const [icon, gap, text, pad] = [one(r, [16, 20, 24] as const), one(r, [4, 8, 12] as const), int(r, 5, 14) * 10, one(r, [12, 16, 20, 24] as const)];
  return value(`A button with auto layout, set to hug. Icon ${icon}, gap ${gap}, text ${text}, padding left and right ${pad} each. How wide is it?`, 2 * pad + icon + gap + text, `${pad} + ${icon} + ${gap} + ${text} + ${pad} = ${2 * pad + icon + gap + text}.`);
};
const howMany: Maker = (r) => {
  const [a, b, c] = [int(r, 2, 4), int(r, 2, 5), int(r, 2, 3)];
  return value(`A button has ${a} types, ${b} states and ${c} sizes. How many variants do you have to draw?`, a * b * c, `${a} · ${b} · ${c} = ${a * b * c}. Each new property multiplies.`);
};
const found: Maker = (r) => {
  const [l, n, a] = one(r, [[50, 2, 75], [50, 3, 87.5], [20, 2, 36], [30, 2, 51], [40, 2, 64], [10, 2, 19], [60, 2, 84], [50, 4, 93.75]] as const);
  return value(`${l}% of the people run into a certain problem. You test with ${n} people. With how many percent do you see it at least once?`, a, `Nobody sees it: ${Array.from({ length: n }, () => (100 - l) / 100).join(' · ')} = ${Math.round(Math.pow(1 - l / 100, n) * 1e4) / 1e4}. The rest is ${a}%.`);
};
const sus: Maker = (r) => {
  const [odd, even] = [Array.from({ length: 5 }, () => int(r, 2, 5)), Array.from({ length: 5 }, () => int(r, 1, 4))];
  const [a, b] = [odd.reduce((s, x) => s + x - 1, 0), even.reduce((s, x) => s + 5 - x, 0)];
  return value('Calculate the SUS score of this person.', (a + b) * 2.5, `Odd ones minus 1: ${odd.map((x) => x - 1).join(' + ')} = ${a}. Even ones, 5 minus: ${even.map((x) => 5 - x).join(' + ')} = ${b}. Together ${a + b}, times 2.5 is ${(a + b) * 2.5}.`, table(['Questions', 'Answers'], ['1, 3, 5, 7, 9', odd.join(', ')], ['2, 4, 6, 8, 10', even.join(', ')]));
};
const enough: Maker = (r) => {
  const [what, needs] = one(r, [['normal text', 4.5], ['a heading with 28 pixels', 3], ['the border of a text field', 3], ['an icon without a word', 3], ['small print', 4.5]] as const);
  const q = one(r, [2.1, 2.8, 3.4, 3.9, 4.2, 5.1, 7.4] as const);
  const ok = q >= needs;
  return pick(`The contrast is ${q} to 1. Is that enough for ${what}?`, [ok ? `Yes, it needs ${needs}` : `No, it needs ${needs}`, ok ? `No, it needs ${needs === 3 ? 4.5 : 7}` : `Yes, it needs ${needs === 3 ? 2 : 3}`, 'Only on a white background', 'Contrast only matters at night'], needs === 3 ? 'Large text, icons and borders need 3 to 1. Normal text needs 4.5.' : 'Normal text needs 4.5 to 1. Large text, icons and borders only 3.');
};
const trick: Maker = (r) => {
  const all = [
    ['The insurance is in the basket, although you have not chosen it', 'Sneaking'],
    ['“No thanks, I do not want to save money”', 'Shaming'],
    ['Joining takes one tap, leaving takes a letter', 'Hard to leave'],
    ['The handling fee appears on the last page', 'Hidden costs'],
    ['“Only 2 left!”, every day since March', 'False hurry'],
    ['The box “Share my data” is ticked already', 'Set in advance'],
  ] as const;
  const [text, right] = one(r, all);
  return pick(`What is this trick called? ${text}`, [right, ...all.map((x) => x[1]).filter((x) => x !== right).slice(0, 3)], 'The names differ from book to book. What matters is that you notice it.');
};

const SIZES = picture(
  '<div><b class="a">Hug</b></div><div><b class="b">Fill</b></div><div><b class="c">Fixed</b></div>',
  'body{font:15px system-ui;color:#1c2440;margin:8px}div{border:2px dashed #4666b8;border-radius:6px;padding:6px;margin-bottom:7px;display:flex}b{padding:6px 10px;border-radius:5px;color:#fff;background:#23408f}.b{flex:1;background:#7a1526}.c{width:120px;background:#23703a}',
  198,
);
const GRID = picture(
  '<table><tr><th></th><th>Normal</th><th>Pressed</th><th>Off</th></tr><tr><th>Full</th><td><b class="f">Pay</b></td><td><b class="f p">Pay</b></td><td><b class="f o">Pay</b></td></tr><tr><th>Border</th><td><b class="l">Pay</b></td><td><b class="l p">Pay</b></td><td><b class="l o">Pay</b></td></tr></table>',
  'body{font:14px system-ui;color:#1c2440;margin:8px}table{width:100%;border-spacing:6px}th{font-weight:600;text-align:left}td{text-align:left}b{display:inline-block;padding:7px 13px;border-radius:6px;border:2px solid #23408f}.f{background:#23408f;color:#fff}.l{color:#23408f}.f.p{background:#14275c}.l.p{background:#dfe6f7}.o{opacity:.35}',
  146,
);

export const HCI3 = [
  lesson(
    'Figma 1: frames and auto layout',
    'build a screen in Figma that does not fall apart when the text gets longer',
    [
      note(
        'What it is, and what it costs',
        '**Figma** draws screens, in the browser. Several people can work in the same file at the same time, and you see their mouse pointers fly around. Most teams work with it, so most job offers ask for it.',
        table(['You are', 'You get, end of 2026'], ['alone', 'free: as many files in **Drafts** as you like'], ['a small team', 'free: 3 shared files, with 3 pages each'], ['a **student**', 'free: nearly everything, after you have proved it'], ['a company', 'about 16 dollars per person and month, or more']),
        'You need a computer for it. On the phone you can only look and comment. But everything in this class is about **thinking**, and that works here, too.',
        careful('Such prices change every year. Look before you promise something to a client.'),
      ),
      note(
        'Everything is a frame',
        'A **frame** is a box with a size of its own. A screen is a frame. A card in it is a frame, and the button in the card, too. Frames lie in frames, like boxes in HTML.',
        table(['', 'Frame', 'Group'], ['Size', 'its own', 'as large as what is in it'], ['Can have a color', 'yes', 'no'], ['Can cut off what sticks out', 'yes', 'no'], ['Auto layout', 'yes', 'no']),
        'So: take frames. Groups are left over from the time of drawing programs.',
      ),
      match('Which key does it?', { 'Draw a frame': '`F`', 'Write text': '`T`', 'A rectangle': '`R`', 'Turn on auto layout': '`Shift` + `A`', 'See the distances to a thing': 'Hold `Alt`' }, 'On a Mac, Alt is called Option. The last one is the most useful of all: click on one thing, hold Alt, point at another one, and you see the pixels between them.'),
      note(
        'What sticks to what?',
        'The frame gets wider: from a small phone to a large one. What happens to the things in it? You set that with **constraints**:',
        table(['Set to', 'What happens'], ['Left', 'stays at the left, the normal case'], ['Right', 'keeps its distance to the right edge'], ['**Left and right**', 'gets wider together with the frame'], ['Center', 'stays in the middle'], ['Scale', 'grows in percent. Rarely what you want']),
        'Always try it: pull the edge of the frame. If something runs over something else, you have found it now, and not in front of the client.',
      ),
      pick('The round button with the + is supposed to stay at the bottom right, on every phone. Which constraints?', ['Right and bottom', 'Left and top', 'Center and center', 'Scale'], 'It keeps its 16 pixels to the right edge, and its 16 to the lower one.'),
      note('Auto layout', autolayout, 'With **auto layout**, you do not place things any more. You say: in a row, 10 between them, 14 around them. If one gets longer, the others move by themselves.', 'Does that sound like something you know? It is **flexbox** from Web Systems, with buttons instead of text.'),
      match('What is it called in CSS?', { 'Horizontal flow': '`flex-direction: row`', 'Gap': '`gap`', 'Fill': '`flex: 1`', 'Hug': '`width: fit-content`', 'Space between (gap: Auto)': '`justify-content: space-between`' }, 'Since 2025 there is also a grid with rows and columns, like grid in CSS. If you know one of the two, you can read the other.'),
      fillraw('In Figma, on the right, it says: horizontal, gap 12, padding 16, the name fills, the price hugs. Write that in CSS.', 'css', '.item {\n  display: [[flex|block|inline]];\n  gap: [[12px|16px|0]];\n  padding: [[16px|12px|0]];\n}\n.item .name {\n  flex: [[1|none|0]];\n}', 'Name on the left, price at the right edge, whatever the name is. This is the row that you find in every app.', { style: true }),
      note('Hug, fill, fixed', SIZES, '**Hug** is as wide as its content. **Fill** takes what is left. **Fixed** stays as it is.', 'For each thing you decide **twice**: for the width, and for the height. A button hugs its text. A text field fills the row. An icon is fixed.'),
      sort('What do you choose for the width?', { 'Hug': ['A label “New”', 'A small button in a card'], 'Fill': ['A text field in a form', 'The title next to an icon', 'A card in a list'], 'Fixed': ['A round photo', 'An icon with 24'] }, 'If something is cut off, it was probably fixed. If something is much too wide, it was probably fill.'),
      value('A button hugs: padding 16 left and right, an icon with 24, a gap of 8, and the text is 86 wide. How wide is the button?', 150, '16 + 24 + 8 + 86 + 16 = 150. With “Magbayad na ngayon”, it gets wider by itself.'),
      order('You build a button. What is the quickest way?', ['Press `T`, and write “Pay now”', 'Press `Shift` + `A`: a frame with auto layout grows around it', 'Set the padding: 16 at the sides, 14 above and below', 'Give the frame a color and round corners', 'Give it a name: button', 'Make a component out of it'], 'From the inside to the outside. Beginners draw a rectangle first, and put a text on it. Then they have to move both, for the rest of their lives.'),
      note(
        'Names',
        'After two hours, there are “Frame 427”, “Frame 428 copy” and “Rectangle 12”. In a week, you will not find anything any more, and the others will not find anything today.',
        list('Name everything that is not only decoration: `card`, `price`, `button pay`', 'The same names as in the **code**', 'One page for ideas, one for what is agreed, one for the parts', 'What is old goes to a page “Old”, and not next to the new one'),
      ),
      pick('The app gets Tagalog. “Pay” becomes “Magbayad”. In half of the screens, the text now sticks out of the buttons. What was wrong?', ['The buttons had a fixed width', 'Tagalog is too long for apps', 'The font was too large', 'They had auto layout'], 'With hug, it would not even have been noticed. As a rule: many languages are a third longer than English.'),
    ],
    ['A frame is a box with its own size. Frames lie in frames.', 'Constraints say what sticks to which edge.', 'Auto layout is flexbox: direction, gap, padding.', 'Hug as wide as the content, fill what is left, fixed stays.', 'From the text outwards, with `Shift` + `A`.'],
    [
      hug,
      pick('What does “fill” do?', ['It takes the space that is left', 'It gives the frame a color', 'It is as wide as its content', 'It fills in example texts'], 'In CSS: `flex: 1`.'),
      pick('Why a frame, and not a group?', ['Only a frame can have a size, a color and auto layout', 'A group costs money', 'A group cannot be moved', 'Frames are quicker to draw'], 'Groups only hold things together.'),
    ],
  ),

  lesson(
    'Figma 2: components and prototypes',
    'draw every part only once, and connect screens so that one can press them',
    [
      note(
        'One button, fifty copies',
        variants,
        'The original is called the **main component**, each copy is an **instance**. Change the original, and all copies follow. What you have changed in a copy, for example its text, stays: that is an **override**.',
        'You know this already, too: a class and its objects. Or a component in React, which comes next year.',
      ),
      pick('On one screen, the button needs a different text. What do you do?', ['Change the text in the copy', 'Detach the copy, and change it', 'Draw a new button', 'Change the main component'], 'Text is made to be overridden. **Detach** cuts the connection for ever: with the next change, this one button stays behind, and nobody knows why.'),
      note(
        'Variants',
        GRID,
        'A button has many faces. They lie together in one **component set**, and each one is described by properties: **type** is full, **state** is pressed. Whoever uses the button chooses from a list on the right, instead of searching for “button blue 2 new”.',
        'The programmer sees at once which cases there are. What you do not draw, somebody else will invent.',
      ),
      value('Types: full, border, text. States: normal, pressed, off, loading. Sizes: small, large. How many variants?', 24, '3 · 4 · 2 = 24. And with “icon: yes or no” it would be 48.'),
      note(
        'Fewer with switches',
        'Not everything has to be a variant. A component can also have:',
        table(['Property', 'For example'], ['**Yes or no**', 'show the icon'], ['**Text**', 'the word on the button'], ['**Swap**', 'which icon'], ['**Slot**', 'an empty place for anything at all, since 2026']),
        'So the 48 become 24 again, plus one switch. Draw a variant only if it really **looks** different.',
      ),
      pick('A card for subjects: sometimes with a picture, sometimes without. What do you take?', ['A yes-or-no property for the picture', 'Two components', 'A detached copy', 'Four variants'], 'Because of auto layout, the gap closes by itself when the picture is gone.'),
      note(
        'Colors with a meaning',
        'Do not paint with “#2A4BA8”. Give it a name that says **what it is for**:',
        raw('css', `:root {
  /* what it is */
  --blue-600: #2a4ba8;
  /* what it is for */
  --action: var(--blue-600);
  --surface: #ffffff;
}
:root[data-theme='dark'] {
  --action: #8fb0ff;
  --surface: #12182b;
}`),
        'In Figma, that is called **variables**, and a set for day and one for night are **modes**. One switch, and all screens are dark. In code, they are called **design tokens**. If both sides use the same names, nobody has to translate.',
      ),
      sort('Which names are good for a color?', { 'Good': ['text', 'danger', 'action', 'surface'], 'Not good': ['blue', 'blue2 new', 'color of the button on page 3'] }, 'If the campus changes from blue to green one day, then “action” is still right. And “blue” is green.'),
      note(
        'Do not start from zero',
        'A **design system** is a box with finished parts, and the rules for them. Google has Material Design for Android, Apple has its Human Interface Guidelines. Both are free to read, and there are kits for Figma.',
        'For a capstone, five things are enough: **colors** with names, three **text sizes**, one row of **distances**, a **button** and a **field** with all states. One afternoon. After that, every screen is quick.',
      ),
      note(
        'Making it click',
        'In the tab Prototype, you pull an arrow from the button to the next screen. An arrow has three parts:',
        table(['Part', 'Choices'], ['**When?**', 'on tap, after a delay, while dragging'], ['**What?**', 'go to, open on top, go back, scroll to'], ['**How?**', 'at once, fade, slide, smart animate']),
        '**Smart animate** looks for things with the same name on both screens, and moves them from one place to the other. That is one more reason for good names.',
      ),
      match('Which connection do you make?', { 'A tap on a subject shows its page': 'On tap, go to', 'A question appears above the page': 'On tap, open on top', 'The first picture disappears after 2 seconds': 'After a delay, go to', 'The arrow at the top left': 'On tap, go back' }, '“Go back” is better than an arrow to a certain page: then it also works if there are two ways to get here.'),
      note(
        'Only as much as the question needs',
        list('**Wide**: all pages, but nothing in them works. For: do they find their way?', '**Deep**: only one way, but complete. For: can they pay?', '**Paper**: you change the sheets by hand. For: tomorrow', '**A person behind the curtain**: you type the answers of the “AI” yourself. For: does anybody want this at all?'),
        'The last one is called **Wizard of Oz**. It saves you from building something for three months that nobody uses.',
        careful('A prototype is not the app. It has no data, no errors and no slow internet. Say that to the client, or he asks why it takes another four months.'),
      ),
      pick('You want to know whether people can reserve a book. How many screens do you build?', ['The six on the way from the search to “Reserved”', 'All forty', 'Only the first one', 'None, you ask them'], 'Deep, not wide. If somebody presses on something else: “What would you expect there?” That is an answer, too.'),
      sort('You give it to the programmers. What do they need?', { 'They need it': ['All states: pressed, off, error, empty', 'What happens with long names', 'The names of the colors', 'The icons as SVG'], 'They do not': ['Your eleven first ideas', 'A PDF of all screens', 'The history of the logo'] }, 'And once a week, ten minutes together in front of the screen. That is worth more than any document.'),
    ],
    ['Main component and instances: change one, all follow.', 'Overrides stay. Detach only if you are really sure.', 'Properties multiply: 3 · 4 · 2 = 24 variants.', 'Name colors after what they are for.', 'A prototype: when, what, how. And only as much as the question needs.'],
    [
      howMany,
      pick('You change the main component. In one copy, you had changed the text before. What happens to it?', ['It gets the new look and keeps its text', 'It gets the old text back', 'It stays as it was', 'It is deleted'], 'Overrides survive.'),
      pick('What is a Wizard of Oz test?', ['A person secretly does what the program will do later', 'A test with magic effects', 'A test without any users', 'A prototype that programs itself'], 'Cheap, quick, and it answers whether anybody needs it. Tell the people afterwards.'),
    ],
  ),

  lesson(
    'Testing with five people',
    'sit next to somebody, say nothing, and find most of the problems',
    [
      note(
        'Watch, do not ask',
        'A **usability test** is very simple. One person. One task. You sit next to her, and **watch**. She says aloud what she is thinking.',
        said('“Okay, I want to pay. I look for … Fees? No. eSOA, what is that? I just press it. Oh. No. Back. How do I get back?”'),
        'Twenty seconds, and three problems. You would never have found them, because you know what eSOA is.',
        key('The app is being tested, not the person. Say that at the beginning, in these words.'),
      ),
      note('Why five?', five, 'If a problem hits every third person, then five people are enough to see it with a probability of 84%. Number six and seven would mostly show you the same things again.', 'So better **three times five** than once fifteen: test, repair, test again. The repair has problems, too!', careful('Five are enough to **find** problems. They are not enough for percentages, and not for two very different groups. Then five of each.')),
      value('Half of all people run into a certain problem. You test with 3 people. With how many percent do you see it at least once?', 87.5, 'Nobody sees it: 0.5 · 0.5 · 0.5 = 0.125. So 87.5%.'),
      note(
        'Tasks, not instructions',
        table(['Not like this', 'But like this'], ['“Press the gear, and change the PIN.”', '“Somebody has seen your PIN. Do what you would do.”'], ['“Go to Fees.”', '“You want to know what you still owe.”'], ['“Try the search.”', '“You need a book about networks by Friday.”']),
        'On the left, you have told them the way. Then you test whether they can hear. On the right, there is a **situation** and a goal, and none of the words that are on the buttons.',
      ),
      sort('Which tasks do you give?', { 'Good': ['“Your friend has paid for your lunch. Give her the ₱120 back.”', '“It is raining. Is there class today?”'], 'Not good': ['“Click on Announcements.”', '“Test the app a little.”', '“Use the Send Money function.”'] }, 'With “test it a little”, everybody presses around politely, and says that it is nice.'),
      note(
        'The hardest part: your mouth',
        'She is looking for the button. It is **there**. Everything in you wants to help. Do not do it. Count to ten.',
        table(['She says', 'You say'], ['“Where is it?”', '“Where would you look?”'], ['“Is that right?”', '“What do you think?”'], ['nothing', '“What are you thinking right now?”'], ['“I am so stupid.”', '“No, that is exactly why we are here.”']),
        'If you help, you have repaired **the test**, and not the app. In real life, you do not sit next to her.',
      ),
      sort('Which sentences are allowed during the test?', { 'Allowed': ['“What did you expect there?”', '“Please go on.”', '“What are you thinking?”'], 'Not allowed': ['“A little higher.”', '“Most people press there.”', '“You are nearly there!”', '“That was a mistake.”'] }, 'Also your face says something. Do not smile when she is on the right way. Sit **next to** her, and not opposite.'),
      note(
        'What you write down',
        table(['', 'Pay', 'Book', 'Drop'], ['P1', '✓ 48 s', '✕', '✓ 30 s'], ['P2', '✓ 95 s', '✓ 80 s', '✓ 22 s'], ['P3', 'help', '✕', '✓ 41 s'], ['P4', '✓ 60 s', '✕', '✓ 25 s'], ['P5', '✓ 52 s', '✓ 140 s', '✓ 33 s']),
        list('Finished **alone**, with help, or not at all?', 'How long?', 'Where was the first wrong step?', 'What did she **say**, word for word?'),
        'One person sits next to her and asks. Another one only writes. Both at once does not work.',
      ),
      value('Look at the table. How many percent have reserved a book alone?', 40, 'P2 and P5, so 2 of 5. Three have failed. This is where you begin.'),
      note(
        'A number for the feeling',
        'After the test, there are ten sentences on a sheet, like “I would like to use this often” and “I needed help with it”. She answers with 1, not at all, to 5, completely. This is the **System Usability Scale**, SUS, from 1986.',
        steps('The odd ones are good things: answer **minus 1**', 'The even ones are bad things: **5 minus** answer', 'Add everything up, times **2.5**'),
        'That gives 0 to 100. But it is not a percentage: the average of hundreds of products is **68**. With 80, people recommend it. With 50, they swear at it.',
      ),
      value('One person answers the odd questions with 4, 4, 5, 4, 3, and the even ones with 2, 1, 2, 2, 3. What is the SUS score?', 75, 'Odd: 3 + 3 + 4 + 3 + 2 = 15. Even: 3 + 4 + 3 + 3 + 2 = 15. Together 30, times 2.5 is 75. Better than the average.'),
      note(
        'From findings to repairs',
        'You have 23 problems, and time for five. For each one: how **many** of the five had it, and how **bad** was it?',
        table(['Problem', 'How many', 'How bad'], ['Nobody finds Reserve', '3', '3'], ['Paid twice', '1', '4'], ['“eSOA” is not understood', '4', '2'], ['The green is ugly', '1', '1']),
        'What costs money comes first, even if it has happened only once. Then what hits many. And always write the repair as an **attempt**: next week, five new people will tell you whether it was one.',
      ),
      pick('A company tests two versions with 40,000 people each. In B, 3.1% buy something, in A 2.9%. What do they still not know?', ['Why B is better', 'Which one is better', 'How many people buy', 'Whether it makes a difference'], 'This is an **A/B test**. It tells you which, very exactly. A test with five people tells you why. You need the second one to have an idea for the next B.'),
      order('How does a test go?', ['Write the tasks, and try them out with a friend', 'Say hello: “We test the app, not you”', 'Ask whether you may record it', 'Give the first task, and be silent', 'After the last task: the ten sentences of the SUS', 'Say thank you, and give the load', 'Write down the three most important things at once'], 'The last step is the one that people leave out. After the third person, everything is one big porridge.'),
    ],
    ['Watch one person with one task, and be silent.', 'Five people find most problems. Three rounds of five are better than one of fifteen.', 'A situation, without the words from the buttons.', 'SUS: odd minus 1, 5 minus even, times 2.5. The average is 68.', 'A/B says which one, a test with people says why.'],
    [
      found,
      sus,
      pick('She has been looking for the button for 15 seconds. What do you do?', ['Wait, and ask later what she was looking for', 'Point at it', 'Say: “It is at the top”', 'Stop the test'], 'These 15 seconds are what you have come for.'),
      pick('Which is a good task?', ['“You are ill on Friday. Tell your professor.”', '“Open the menu, and press on Absence.”', '“Test the function Absence.”', '“Do you find Absence good?”'], 'A situation and a goal.'),
    ],
  ),

  lab(
    'Five people, one app',
    'you read what five people have done, calculate, and decide what is repaired',
    note(
      'The new version of MyCampus',
      'After your report, the registrar’s app has been changed. Now five people have tested it, with three tasks:',
      steps('“You are applying for a job, and they want proof that you study here.”', '“You have paid. Has the money arrived?”', '“You have lost your ID.”'),
      'You were not there. You have got the notes, and an hour until the meeting.',
    ),
    pick('P1, task 1: “A paper … Order a paper. Certificate of … registration? Or enrollment? I take the first one.” She orders the wrong one, and does not notice it. How do you count that?', ['As failed', 'As finished, she has ordered something', 'As finished with help', 'Not at all'], 'She is happy, and has the wrong paper. These are the worst ones, because in the numbers they look like a success.'),
    pick('What do you change because of P1?', ['One line below each paper: “Proves that you study here now. Companies ask for this one.”', 'Delete one of the two papers', 'A help page with definitions', 'Larger letters'], 'She knows what she needs it **for**. The list only told her what it is called.'),
    value('Task 1 at the end: P1 failed, P2 alone, P3 failed, P4 alone, P5 with help. How many percent have done it alone?', 40, '2 of 5. With help does not count: in real life, nobody is sitting there.'),
    pick('P3, task 2: she opens Fees, sees “Received ₱12,400, will be shown as paid tomorrow”, says “ah, good”, and closes the app. 11 seconds. In the old version, nobody had managed it. What do you do?', ['Leave it as it is, and tell the team', 'Test it with 20 more people', 'Make it even quicker', 'Show “Paid” at once'], 'Report what works, too! Otherwise somebody “improves” it next month. And “Paid” at once would not be true yet.'),
    value('Task 2, times of the five: 11, 14, 9, 12 and 94 seconds. Which one is the median?', 12, 'Sorted: 9, 11, 12, 14, 94. The one in the middle. The average would be 28, and nobody needed that long, except for one.'),
    pick('P5 needed 94 seconds for task 2. Her note says: “Puts the phone down, looks for her glasses.” What do you make of it?', ['A problem: the text is too small for her', 'Nothing, that has to do with glasses, not with the app', 'You take her out of the numbers', 'She was not motivated'], 'Glasses are not an excuse. They are a finding. Does the text grow when somebody sets larger letters on the phone?'),
    value('SUS of the five: 70, 55, 80, 65 and 80. What is the average?', 70, '350 / 5 = 70. A little above 68. The old version had 41.'),
    match('Task 3, “You have lost your ID”. What does each observation mean?', { 'All five open “Me” first': 'That is where it belongs', 'P2 reads “RFID replacement” twice': 'The word is not clear', 'P4 asks: “Can I still get into the campus?”': 'A question that the app does not answer', 'P1 finds it, but the page is white': 'A bug, not a design problem' }, 'Four observations, four people who have to do something: menu, words, content, code.'),
    sort('One programmer, one week. What goes into it?', { 'This week': ['A line below each paper', '“New ID” under “Me”', 'The white page', 'Text that grows with the settings of the phone'], 'Not now': ['A chatbot for questions', 'New icons', 'A second language for the statistics page'] }, 'The four things on the left come from the test. The three on the right come from the meeting.'),
    pick('The dean says: “Five people! We have 9,000 students. That proves nothing.” What do you answer?', ['“It does not prove how many have the problem. It shows that it exists, and what it looks like.”', '“You are right, we ask 9,000.”', '“That is a scientific law.”', '“You have not understood the method.”'], 'If five people in a row run against the same glass door, you do not need a survey.'),
    order('Your report, on one page. In which order?', ['What was tested, when, with whom', 'The most important result, in one sentence', 'What works, and has to stay', 'Problems, the worst one first, each with an idea', 'When the next five people come'], 'If somebody reads only the first ten lines, he has got what he needs.'),
  ),

  lesson(
    'For everybody',
    'build screens that also work with bad eyes, one hand, loud streets and old phones',
    [
      note(
        'It can be you, tomorrow',
        'About **1.3 billion** people, one in six, live with a disability that matters in daily life. That is already more than most apps ever have as users. And the others?',
        table(['Always', 'For some weeks', 'Right now'], ['one arm', 'a broken arm', 'a baby on the arm'], ['blind', 'an eye operation', 'the sun on the screen'], ['deaf', 'an ear infection', 'a loud jeepney'], ['cannot speak', 'no voice after the concert', 'in the library']),
        'Whoever builds for the left column helps all three. Subtitles were made for deaf people. Now everybody uses them, in the bus, without sound.',
      ),
      note(
        'What the law says',
        list('The **Magna Carta for Persons with Disability** (RA 7277, 1992) forbids to shut people out', 'For the websites of the government, a rule of the DICT from 2017 takes over the international standard: **WCAG**', 'Since 2018, Filipino Sign Language is the national sign language (RA 11106)'),
        'WCAG is the standard of the web: contrast, keyboard, labels, sizes. The current one is **2.2**. Version 3 is still only a draft at the end of 2026.',
        'It has three levels: A, AA, AAA. Contracts nearly always ask for **AA**.',
      ),
      note('Can you read that?', contrast, 'Contrast is a number between 1 (white on white) and 21 (black on white). Light gray on white is modern, elegant, and invisible for your father.', 'The rule: **4.5** for normal text, **3** for large text, for icons, and for the borders of fields. Large means from 24 pixels on, or from 19 if it is bold.'),
      sort('Enough for level AA?', { 'Enough': ['Text with 7 to 1', 'A heading of 32 pixels with 3.4 to 1', 'An icon with 3.1 to 1'], 'Not enough': ['Normal text with 3.9 to 1', 'The gray example text in a field, 2.3 to 1', 'The border of a field, 1.6 to 1'] }, 'The last two are what goes wrong in nearly every app. A field whose border you cannot see is not a field.'),
      note('Not only by color', eyes, 'About 1 in 12 men and 1 in 200 women see red and green as nearly the same. So color may say something, but **never alone**: add a word, a sign, a pattern, or another place.'),
      pick('In a form, the wrong fields get a red border. Who does not notice it?', ['Red-green blind people, and everybody who has the page read out', 'Only old people', 'Nobody, red is clear', 'Only people without glasses'], 'A line of text below the field solves it for both. And it can even say what is wrong.'),
      note(
        'A phone that speaks',
        'Blind people use the same phone as you. A **screen reader** reads aloud what is under the finger: TalkBack on Android, VoiceOver on the iPhone. Swipe to the right: the next thing. Tap twice: press it.',
        phones(['You see', bar('My grades', '⋮'), item('Mathematics', '', '2.5'), across('between', btn('✎', 'line'), btn('🗑', 'line'))], ['It says', bar('“button”'), tx('“Mathematics”', 'small'), tx('“2.5”', 'small'), tx('“button”', 'small'), tx('“button”', 'small')]),
        'Three buttons that are only called “button”. One of them deletes everything. Good luck.',
      ),
      order('In which order should the screen reader read this page?', ['“My grades”, heading', '“First term, 3 subjects”', '“Mathematics, 2.5, passed”', '“Programming, 3.5, passed”', '“Order a transcript”, button'], 'From top to bottom, like the eye. And “Mathematics, 2.5, passed” is **one** thing, not three. You as the designer decide that. Write it into the drawing.'),
      note(
        'Try it yourself: five minutes',
        steps('Android: Settings, Accessibility, TalkBack. Read there how you turn it **off** again, before you turn it on', 'Swipe to the right, again and again', 'Now close your eyes, and send your mother a message', 'Turn it off'),
        'Everybody who builds apps should do this once. After that, you will never again forget to give a button a name.',
      ),
      note(
        'The rest of the list',
        table(['Problem', 'What you draw'], ['Shaking hands, large thumbs', 'areas of 48, with space between them'], ['Weak eyes', 'the screen with letters twice as large. Does it still work?'], ['No mouse', 'a clear frame around what is chosen now'], ['Movement makes sick', 'a version without animations'], ['Does not hear', 'subtitles, and not only a sound as a signal'], ['Reads slowly', 'short sentences, no time limit']),
      ),
      match('What helps?', { 'A video without sound in the bus': 'Subtitles', 'Letters set to 200%': 'Frames that grow with the text', 'A button that is only a picture': 'A name for the screen reader', 'The session ends after two minutes': 'A question first, and more time' }, 'None of these takes longer than an hour, if you think of it while drawing. Afterwards, each one takes a week.'),
      pick('The boss says: “We have no blind users.” What is the best answer?', ['“They cannot use it. That is why we do not see them.”', '“You are right.”', '“But the law!”', '“We can add that later.”'], 'A shop with stairs at the door also has no customers in wheelchairs.'),
    ],
    ['One in six people has a disability. Everybody has one sometimes.', 'Contrast: 4.5 for text, 3 for large text, icons and borders.', 'Never by color alone.', 'Every button needs a name that can be read out.', 'Test with letters twice as large.', 'WCAG 2.2, level AA.'],
    [
      enough,
      pick('Which of these is a **situational** limit?', ['The sun shines on the screen', 'Being blind', 'A broken arm', 'Being old'], 'It is gone in the shade. And still, in this moment you need exactly the same contrast.'),
      pick('What does a screen reader say about a button that is only a picture of a trash can?', ['Only “button”, if nobody has given it a name', '“Trash can”', '“Delete”, it recognizes it', 'Nothing at all'], 'It cannot see either.'),
    ],
  ),

  lesson(
    'Dark patterns',
    'recognize screens that work against their users, and say no when you are supposed to build one',
    [
      note('First, buy something', shop, 'How much have you paid? Nothing in there was a mistake. Somebody has built every single piece on purpose, with everything that you have learned here: habits, the squint test, defaults, the fear of missing something.'),
      note(
        'The names of the tricks',
        'In 2010, the designer Harry Brignull began to collect them, and called them **dark patterns**. Today, many say **deceptive patterns**.',
        table(['Name', 'What happens'], ['**Sneaking**', 'something is in the basket that you did not choose'], ['**Hidden costs**', 'the fee comes on the last page'], ['**Hard to leave**', 'joining takes a tap, leaving takes a phone call'], ['**Shaming**', '“No, I do not want to save money”'], ['**False hurry**', 'a clock that starts anew'], ['**Set in advance**', 'the tick is there already']),
      ),
      note(
        'And some more',
        table(['Name', 'What happens'], ['**Trick wording**', '“Remove the tick if you do not want to miss it”'], ['**Dressed up**', 'an advertisement looks like the button Download'], ['**Nagging**', '“Turn on messages?”, for the ninth time'], ['**False balance**', 'Accept is large and green, Reject is gray text']),
      ),
      match('Which trick is it?', { '“37 people are looking at this”, invented': 'False hurry', 'You can only cancel by phone, from 9 to 5': 'Hard to leave', '“Not now”, but never “No”': 'Nagging', 'A big green Download that opens a casino': 'Dressed up', 'A donation of ₱10 is ticked already': 'Set in advance' }, 'If something is really nearly sold out, you may say so. It is only a trick if it is not true.'),
      note(
        'What it costs',
        list('**Data**: a yes that was tricked out of somebody is no yes. The National Privacy Commission said so in 2023, in an advisory about exactly these patterns. Then you have collected the data without permission (RA 10173)', '**Selling**: the Consumer Act (RA 7394) forbids deceptive selling, and it does not matter whether it happens in a store or in an app', '**Europe**: large platforms may not do it at all since 2024', '**America**: in 2025, Amazon agreed to pay 2.5 billion dollars. The authority had said: it was too easy to slip into the subscription, and too hard to get out. Amazon did not admit having done anything wrong'),
        'I am an app, and no lawyer. But the direction is clear, everywhere.',
      ),
      note(
        'Where is the border?',
        'A shop may show its best side. A reminder may be friendly. So when does it get dark? Three questions:',
        steps('Would people still do it if they **saw** how it works?', 'Is the way out as short as the way in?', 'Would you explain it to your grandmother, while she is doing it?'),
        key('Persuading shows reasons. Tricking hides them.'),
      ),
      sort('Fair, or a trick?', { 'Fair': ['“Free delivery from ₱500 on. You are at ₱430.”', 'The cheaper plan for a year is shown first, with its price', '“You have been a member for 3 years. Really cancel?” [Yes] [No]'], 'A trick': ['The price without the tax, everywhere, until you pay', '“Cancel” means: cancel the canceling', 'The ad for the exam room looks like a message'] }, 'Asking **once** whether somebody really wants to go is all right. Asking on six pages is not.'),
      pick('Repair the question about cookies. Which one is fair?', ['Two buttons, equally large: “Allow” and “Reject”', '“Allow all” large, “Settings” small and gray', 'Only “OK”', '“Allow”, and “Reject” is on the third page'], 'Both answers cost the same effort. Then the yes is worth something.'),
      fillraw('Now in code. Make this question fair.', 'html', '<p>May we count which pages you read?</p>\n<label>\n  <input type="checkbox" [[name="count"|checked|checked disabled]]>\n  Yes, count my pages\n</label>\n<button class="big">Save my choice</button>\n<button class="[[big|tiny gray|hidden]]">Reject everything</button>', 'No tick in advance, and the No is as large as the Yes.', { style: true }),
      note(
        'The apps that never end',
        'There is a second kind. It does not take your money, but your evening: a list without an end, the next video by itself, a flame for 212 days in a row, a red number that is never zero.',
        'Every one of these pieces can be useful. A flame can help you to learn Japanese. But ask what is measured: whether people **reach** something, or how long they **stay**?',
        'And if children use it, the bar is higher. They cannot see through it yet.',
      ),
      note(
        'And if your boss wants it?',
        'It will happen. Usually nobody says “deceive them”. They say: “Can the No be a little quieter?”',
        steps('**Ask what it is for.** “We want 5% more subscribers”', '**Name what it costs**: people who feel tricked cancel, complain, and want their money back', '**Offer another way**: a free month, a better explanation, a test', '**Write down** what you have advised', 'And for some things: **no**'),
        'You know this from Social and Professional Issues. The person who presses the button is not in the room. You are the only one who can speak for her.',
      ),
      pick('After the trick, 8% more people sign up. Which number does nobody look at?', ['How many of them cancel after a month, and complain', 'How many visit the page', 'How large the button is', 'How long the page takes to load'], 'Tricks look good for a week. The other number comes later, in another department.'),
    ],
    ['Dark patterns use the same knowledge, against the user.', 'Sneaking, hidden costs, hard to leave, shaming, false hurry, set in advance.', 'A yes that was tricked out of somebody is no yes.', 'As easy to leave as to join. No as large as yes.', 'Persuading shows reasons, tricking hides them.'],
    [
      trick,
      pick('When is “Only 3 left” fair?', ['When it is true', 'When it is written small', 'Never', 'When the others do it, too'], 'A true piece of information that helps to decide.'),
      pick('Somebody has agreed to share his data, because the tick was already there. What is this yes worth?', ['Nothing, he has not decided anything', 'It is valid, he could have removed it', 'It is valid for a year', 'It depends on the size of the tick'], 'A consent needs an act. That is how the NPC sees it, too.'),
    ],
  ),

  project(
    'The worst form on campus',
    'you take a real problem, and go the whole way: understand, throw out, draw, test',
    note(
      'The scholarship form',
      phone(bar('Scholarship'), field('Student number *'), field('Family name *'), field('First name *'), field('Middle initial *'), field('Date of birth (MM/DD/YYYY) *'), field('Age *'), field('Course code *'), tx('… and 15 more fields, all of them required', 'small gray'), btn('RESET', 'wide'), btn('Submit', 'wide')),
      'Every year, 1,000 students open this form. **380** send it. The money for 200 scholarships remains, and the office says: “They are not interested.”',
      'You have three weeks.',
    ),
    value('How many percent of those who open the form also send it?', 38, '380 / 1,000. This is your number. At the end, you measure it again.'),
    pick('What do you do first?', ['Watch five students while they fill it in', 'Draw a more beautiful form', 'Ask the office what students want', 'Send a survey to all 9,000'], 'You do not know yet **where** they stop, and why. Two hours of watching are worth more than two weeks of drawing.'),
    sort('22 fields. You ask the office for each one: what do you do with it? Now decide.', { 'Ask': ['Income of the family', 'Why do you need it?', 'Bank or e-wallet for the money'], 'Known already': ['Family name, first name', 'Course and year', 'Grades of last term'], 'Throw out': ['Age, next to the date of birth', 'Religion', 'Fax number'] }, 'She is logged in: the campus knows her name. Nobody has read the fax number since 2011. And religion is sensitive data that a scholarship for poor students does not need. Asking for it is not only useless, but forbidden (RA 10173).'),
    value('13 of the 22 fields are gone. People need about 9 seconds per field. How many seconds does each student save?', 117, '13 · 9 = 117. Nearly two minutes, on a phone, with one hand.'),
    order('Nine questions are left. In which order do you ask?', ['What it is about, how long it takes, what you need', 'Is this still right? Name, course, mobile number', 'The income of your family', 'Why you need the scholarship', 'Where the money should go', 'Look at everything again', 'Send'], 'Begin with something easy that only has to be confirmed. The hard question comes when people have already begun. And the money comes last, when they trust you.'),
    match('Which field do you draw for which question?', { 'Date of birth': 'Three small number fields', 'Income of the family': 'Four ranges to choose from', 'Mobile number': 'The keyboard with digits', 'Why do you need it?': 'A large field, with an example' }, 'A calendar for the birthday sounds modern: 240 months back, one tap for each. And nobody knows the exact income, so ranges are quicker **and** more honest.'),
    pick('Which wireframe do you test first?', ['A: one thing per page, with “Step 2 of 5”', 'B: everything on one page', 'Neither, first the colors', 'C: the old one, with new icons'], 'On a phone, one thing per page is easier to understand, and after every step it can be saved. But that is an assumption. That is why you **test** it.', phones(sketch('A', bar('Step 2 of 5'), tx('How much does your family earn a month?'), check('up to ₱12,000', true), check('up to ₱25,000', false), btn('Next', 'wide')), sketch('B', bar('Scholarship'), field('Income'), field('Reason'), field('Bank'), field('Number'), btn('Send', 'wide')))),
    fillraw('The programmer asks you how the field for the mobile number should be built. Complete it.', 'html', '<label for="[[mobile|number|label]]">Mobile number</label>\n<input id="mobile" type="[[tel|text|password]]"\n       autocomplete="[[tel|off|name]]">\n<small>We write to you when the result is there</small>', 'The label belongs to the field, so that a screen reader can say it. The keyboard shows digits. The phone offers the number by itself. And the small line answers the question “what do they want it for?”.', { style: true }),
    pick('Somebody has forgotten the income, and presses Next. What happens?', ['The page stays, and at the field it says: “Choose one. A rough number is enough.”', 'A red page: “3 errors”', 'It goes on, and at the end everything is rejected', 'The form is emptied'], 'At the place, in words that help. The second sentence takes away the fear of a wrong number.'),
    value('The gray of the hints has a contrast of 2.8 to 1. What does it need at least?', 4.5, 'It is normal text, and important text at that. A little darker, and nobody notices that you have changed anything. Except for those who can read it now.'),
    pick('The office wants a tick that is already set: “My data may be given to partner companies.” What do you say?', ['No tick in advance, and it does not belong into this form at all', 'All right, but in small letters', 'All right, people can remove it', 'Only for those who are over 18'], 'A tick that is already there is no consent. And whoever needs money for studying does not dare to say no. This is a case for “for some things: no”.'),
    pick('The test with five people. Which task do you give them?', ['“Your father has lost his job. A friend tells you that the campus helps. Try it.”', '“Please fill in the form.”', '“Click on Scholarship, then on Next.”', '“Is the new form better than the old one?”'], 'With that, you also see whether they **find** it.'),
    value('First round: 3 of 5 make it. You repair two things. Second round: all 5. Then the form goes online. This time, 1,000 students open it, and 810 send it. How many more than last year?', 430, '810 − 380. Four hundred and thirty people who were “not interested”.'),
    note(
      'Now do it for real',
      'Take a form or an app from **your** daily life: the canteen, the library, the barangay, your org. What you hand in, on ten pages or fewer:',
      steps('**The problem** in one sentence, and one number', '**Three things** that you have seen, not thought', '**The way** today, with the place where it hurts', '**Sketches**: at least six, also the bad ones', '**The wireframe** with real words, and all five faces', '**The test**: tasks, five people, what happened', '**What you have changed** because of it', '**What you would still check**'),
      'Number 7 is what companies want to see in a portfolio. Beautiful screens, everybody has. But hardly anybody can show: that was wrong, I have noticed it, and this is why it looks different now.',
    ),
  ),
];
