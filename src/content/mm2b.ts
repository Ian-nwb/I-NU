/** Advanced Multimedia Systems, classes 9 to 14, the second lab and the project: type, mockups, batches, generated pixels, animation. */
import { bars, lanes, timeline } from './draw.ts';
import { bounce, denoise, easing, neon, palette, shirt } from './toys/mm2.ts';
import { careful, fillraw, fillweb, int, key, lab, lesson, list, match, note, one, order, pick, project, raw, said, sort, steps, table, tryit, value, web, type Maker } from './types.ts';

/* -------------------------------------------------------- questions with new numbers */

const batch: Maker = (r) => {
  const [n, s] = [int(r, 4, 30) * 10, one(r, [30, 45, 60, 90, 120] as const)];
  return value(`${n} photos, and ${s} seconds of work on each one by hand. How many minutes is that?`, (n * s) / 60, `${n} · ${s} / 60 = ${(n * s) / 60} minutes. An action does it while you eat.`);
};
const between: Maker = (r) => {
  const [f0, len, k] = [one(r, [0, 10, 20] as const), one(r, [10, 20, 40] as const), one(r, [1, 2, 3] as const)];
  const [a, d] = [int(r, 0, 10) * 10, one(r, [40, 80, 100, 200] as const)];
  const f = f0 + (len * k) / 4;
  const [q, x] = [f, a + (d * k) / 4];
  if (!Number.isInteger(q)) return value(`Keyframe at picture ${f0}: ${a}. Keyframe at picture ${f0 + len}: ${a + d}. Linear. Which value is there exactly in the middle?`, a + d / 2, `Half of the way: ${a} + ${d} / 2 = ${a + d / 2}.`);
  return value(`Keyframe at picture ${f0}: ${a}. Keyframe at picture ${f0 + len}: ${a + d}. Linear. Which value is there at picture ${q}?`, x, `${q - f0} of ${len} pictures are over, that is ${k * 25}%. ${a} + ${k * 25}% of ${d} = ${x}.`);
};
const drawings: Maker = (r) => {
  const [s, f] = [int(r, 2, 9), one(r, [8, 12, 24, 25, 30] as const)];
  return value(`An animation of ${s} seconds, with ${f} pictures per second. How many pictures?`, s * f, `${s} · ${f} = ${s * f}.`);
};
const stagger: Maker = (r) => {
  const [n, d, t] = [int(r, 3, 8), one(r, [40, 50, 60, 80] as const), one(r, [200, 250, 300, 400] as const)];
  return value(`${n} lines appear one after the other, each ${d} ms later than the one before. Every one needs ${t} ms. After how many ms is everything there?`, (n - 1) * d + t, `The last one begins after ${n - 1} · ${d} = ${(n - 1) * d} ms, and needs ${t}: ${(n - 1) * d + t}.`);
};

const GOLD = web(
  '<h1>50 YEARS</h1>',
  `body {
  background: #1b1512;
  text-align: center;
}
h1 {
  margin: 8px 0;
  font: 900 44px Georgia;
  background: linear-gradient(
    #fff3b0,
    #e2a92b 45%,
    #7a4a0c 52%,
    #ffd75e 60%,
    #a86d14);
  background-clip: text;
  color: transparent;
}`,
);

export const MM2B = [
  lesson(
    'Type effects',
    'make letters out of light, gold and stone, and still be able to read them',
    [
      note('A sign made of light', neon, 'In Photoshop, that is the same: a text with **Outer Glow**, two or three times, small and white, then large and in color. The mode is Linear Dodge, because light adds up.', 'And the wall has to be dark. An effect is always made by its **surroundings**.'),
      fillweb('Let the sign shine, in code.', 'css', 'b {\n  color: #fff4fb;\n  text-shadow: 0 0 3px #fff,\n    0 0 [[12px|0]] #ff3d9a,\n    0 0 [[34px|1px]] #ff3d9a;\n}', 'Two zeros: no distance to the right and none down. So the shadow lies behind the letters, all around.', { html: '<b>LOMI</b>', css: 'body{background:#141226;text-align:center}b{font:700 52px system-ui;letter-spacing:.08em}', h: 96 }),
      note(
        'Effects are layers, too',
        'Double click on a layer, and you get the **layer styles**:',
        table(['Style', 'Gives'], ['Bevel & Emboss', 'an edge with light and shadow'], ['Stroke', 'a line around it'], ['Inner Shadow', 'cut out, sunk in'], ['Gradient Overlay', 'metal, sky, color'], ['Outer Glow', 'light'], ['Drop Shadow', 'it lies above the paper']),
        'All of them stay open, and the text stays a text. With right click, Copy Layer Style, you give the same look to ten others.',
      ),
      pick('You want only the glowing outline, the inside of the letters should be empty. **Opacity** 0% hides everything. What do you do?', ['Set **Fill** to 0%', 'Erase the inside', 'Color the text black', 'Turn the text into pixels'], 'Fill only makes the letters themselves transparent. The effects around them stay.'),
      note(
        'Gold is a gradient',
        GOLD,
        'Metal has no color of its own. It **reflects**: above the sky, below the ground, and in between a hard horizon. So a gradient with a sudden change in the middle is enough, and everybody says: gold.',
        'With the same steps in gray it is chrome, and in light blue it is steel.',
      ),
      match('Which material is it?', { 'Light, dark, light, with hard changes': 'Metal', 'Very small shadow, a fine texture, soft colors': 'Paper', 'Mostly transparent, a light line at the edge': 'Glass', 'Rough texture in Multiply, light from above at the edges': 'Stone' }, 'Look at the real thing before you build it. A coin, a glass, a wall. Take a photo with your phone.'),
      note(
        'A picture in the letters',
        'Put a photo of wood above the text, hold `Alt`, and click on the line **between** the two layers. Now the photo can only be seen where the text is. That is a **clipping mask**.',
        list('The text can still be changed', 'The photo can be moved inside of it', 'Several layers can be clipped onto the same text: photo, shadow, scratches'),
      ),
      order('Letters of old wood.', ['Write the text, with a thick font', 'Put a photo of planks above it', 'Clip the photo onto the text', 'Bevel & Emboss on the text, very small', 'A second texture, scratches, clipped, mode Overlay', 'A soft shadow on the ground'], 'The font first: with thin letters, there is no room for wood.'),
      note(
        'Thirty shadows make a block',
        web('<h1>SALE</h1>', 'body { background: #f2b71f }\nh1 {\n  margin: 4px 14px 22px;\n  font: 900 54px system-ui;\n  color: #fff;\n  text-shadow:\n    1px 1px #7a1526,\n    2px 2px #7a1526,\n    3px 3px #7a1526,\n    4px 4px #7a1526,\n    5px 5px #7a1526;\n}'),
        'The same letter again and again, each time one pixel further. In Photoshop: `Ctrl` + `Alt` + arrow key copies a layer and moves it by one pixel. Thirty times is quick.',
      ),
      fillraw(
        'Nobody types that by hand. Let the computer write the shadows.',
        'js',
        "const block = (n, color) =>\n  Array.from({ length: n }, (_, i) => `${[[i + 1|i|n]]}px ${i + 1}px ${color}`)\n    .join([[', '|' ']]);\nconsole.log(block(3, '#7a1526'));",
        'i begins at 0, so plus 1. And between the shadows, CSS wants a comma.',
        { out: '1px 1px #7a1526, 2px 2px #7a1526, 3px 3px #7a1526' },
      ),
      note(
        'One effect. Not three',
        list('**One** thing on the poster may shine. The date is not made of gold', 'Test it small: can you still read it with a height of 1 cm?', 'Test it in gray: is there still a difference to the background?', 'Move letters by hand. A V, T o, L T have holes in between: `Alt` + left arrow'),
        careful('Every program has presets for text. Everybody knows them. If you use one, change at least the light, the color and the font.'),
      ),
      sort('Does the effect help?', { 'It helps': ['Neon for a poster of a night market', 'Chalk for the menu of a canteen', 'A thin dark edge, because the photo behind it is restless'], 'It hurts': ['Fire for the date of the exam', 'Chrome, bevel, glow and shadow at once', 'Glitter on the emergency exit plan'] }, 'Ask: does the effect say something about the **content**? If not, leave it out.'),
    ],
    ['An effect is made by its surroundings: light needs darkness.', 'Fill 0% hides the letters and keeps the effects.', 'Metal is a gradient with hard changes.', 'Alt + click between two layers: a clipping mask.', 'One effect, and still readable small and in gray.'],
    [
      pick('What is the difference between Opacity and Fill?', ['Fill leaves the layer effects visible', 'None', 'Fill is only for colors', 'Opacity only works for text'], 'With Fill 0%, you see only shadow, glow and stroke.'),
      pick('Why does neon look dull on a white poster?', ['Light can only be seen against something darker', 'White is not a color', 'The printer has no neon', 'The font is too thin'], 'Lighter than white is not possible.'),
      pick('How do you put a photo into letters, without losing the text?', ['Clipping mask', 'Cut out the photo with the lasso', 'Merge the two layers', 'Rasterize the text'], 'Tomorrow you can still change the word.'),
    ],
  ),

  lesson(
    'Mockups',
    'show a design on a shirt, a mug or a phone as if it existed already',
    [
      note('Not a sticker', shirt, 'The shirt is a photo. Its folds are in the brightness: dark where the cloth goes back, light where it comes forward. A good mockup hands on all of that to the logo.'),
      note(
        'What lies above what',
        steps('At the bottom, the **photo** of the shirt', 'Above it, the **smart object** with the design, bent', 'A copy of the photo in **Multiply**, only above the design: the shadows', 'Another one in **Screen**, very weak: the light', 'On top, one common color for everything'),
        'Because the design is a smart object, the next one is in there within ten seconds: double click, paste, save. **That** is what makes a photo into a mockup.',
      ),
      pick('The logo lies on a white mug, but it looks flat, the shadow of the mug stops at its edge. What is missing?', ['The shadow of the photo, in Multiply above the logo', 'A drop shadow for the logo', 'A thicker outline', 'More contrast in the logo'], 'Set the logo itself to Multiply, that is often enough on white things. On dark ones, you need the copy of the photo.'),
      note(
        'Bending along the folds',
        '**Warp** bends by hand: good for mugs and bottles. For cloth, there is the filter **Displace**: a gray picture says for every pixel how far it moves.',
        table(['Gray value', 'Moves'], ['128, middle', 'not at all'], ['lighter', 'to one side'], ['darker', 'to the other side']),
        'The gray picture is the photo itself: turned gray, a little blurred, saved as a .psd. So the folds bend the logo at exactly the right places.',
      ),
      order('You make your own mockup of the org shirt.', ['Hang up the shirt in good light, and photograph it from the front', 'Make a gray, slightly blurred copy, and save it as a .psd', 'Place the design as a smart object', 'Filter, Distort, Displace: choose the gray file', 'Put the shadows of the shirt above it, in Multiply', 'Show it to somebody, without saying anything'], 'A mockup with the real shirt of your org is worth more than the hundredth photo of a stranger with a beard.'),
      note(
        'Ready-made ones',
        'There are thousands of them, free and paid. Before you take one:',
        list('**License**: may you use it for a client, for advertising?', '**Size**: 1,000 pixels are enough for a post, not for a tarpaulin', '**Angle**: can you see the design, or a beautiful coffee?', '**Everybody has it**: the iPhone on the marble table, next to the plant'),
      ),
      note(
        'The mockup lies, a little',
        'On the screen, everything shines. In reality:',
        table(['On the picture', 'In the print shop'], ['any color', 'ink on cloth, duller. Neon does not exist in CMYK'], ['a photo on a black shirt', 'needs a white layer below it, and gets stiff'], ['a line of 0.2 mm', 'breaks after the third wash'], ['12 colors', 'silk screen: every color costs extra']),
        key('The mockup is for the client. The printer gets the flat file, in the right size.'),
      ),
      value('A mug has a diameter of 8 cm. How long is the area all around it, in cm? Take 3.14, and round to a full number.', 25, '8 · 3.14 = 25.12. From the front, you only see about a third of it. So the logo should not be wider than 8 cm.'),
      sort('For whom is it?', { 'For the client': ['The shirt, worn by somebody', 'The mug on a table, with steam', 'A comparison: old and new'], 'For the printer': ['The logo as a vector file', 'Size and position in cm', 'The numbers of the colors', '3 mm of bleed'] }, 'If the printer gets the mockup, he will call you. In the good case.'),
      note(
        'Your app in a phone',
        list('A real screenshot, in the exact size of the screen', 'Distort: four corners, done', 'A very weak reflection from above, in Screen. Not across the text', 'Real content: “Ana Reyes, 3 messages”, not “User Name”'),
        'For your portfolio, one good picture is enough: the app in a hand, at the place where one needs it. In the rain, at the stop.',
      ),
      pick('For the store, you want to show your app. In the picture, it can do something that it cannot do yet. What about that?', ['Leave it out, the store may throw you out, and people feel cheated', 'Fine, it comes in the next version', 'Fine, with a small star', 'Everybody does it'], 'A mockup shows **how it looks**, not what one wishes for.'),
    ],
    ['A mockup is a photo with a smart object in it.', 'The shadows of the photo go above the design, in Multiply.', 'Displace: gray 128 does not move, lighter and darker do.', 'The client gets the mockup, the printer the flat file.', 'Only show what really exists.'],
    [
      pick('What makes a photo into a mockup that can be used again?', ['The design in it is a smart object', 'It is very large', 'It has many layers', 'It was expensive'], 'Double click, paste, save.'),
      pick('Which mode lets the folds of a white shirt appear in the logo?', ['Multiply', 'Screen', 'Normal', 'Difference'], 'The dark folds darken the logo, and the white cloth changes nothing.'),
      pick('In a displacement map, a place has the value 128. What happens to the logo there?', ['Nothing', 'It moves to the right', 'It disappears', 'It gets gray'], 'The middle is zero.'),
    ],
  ),

  lesson(
    'Actions and batches',
    'let the computer do the same thing three hundred times, and print 200 certificates with 200 names',
    [
      note(
        'Three hours, or ten minutes',
        '300 photos of the sports fest. Each one: make it smaller, lighten it a little, put the logo in, save it. 40 seconds.',
        bars([['by hand', 200], ['action', 10]], { unit: ' min', mark: [0], h: 96 }),
        'The more important thing is not the time. After the 80th photo, a person makes **mistakes**. The computer makes the 300th exactly like the first.',
      ),
      value('120 photos, 45 seconds each. How many minutes by hand?', 90, '120 · 45 = 5,400 seconds, divided by 60.'),
      note(
        'Record it once',
        'Window, Actions. It is a tape recorder for clicks.',
        steps('New action, give it a clear name: “web 1600 + logo”', 'Press on record', 'Do your work, slowly, without playing around', 'Press on stop', 'Try it with **another** photo'),
        'If you make a mistake: stop, delete the wrong step, go on recording. Each step can be switched off, or be told to ask you every time.',
      ),
      order('What do you record, for the sports fest?', ['Open the first photo', 'Start the recording', 'Make it smaller: File, Automate, Fit Image, 1600 × 1600', 'Curves, a little lighter', 'Place the logo, align it at the lower right', 'Save a copy as .jpg', 'Close without saving', 'Stop the recording'], 'Fit Image is the important word: it makes the **longer** side 1600, for upright and lying photos. With “width 1600”, all upright ones become huge.'),
      note(
        'And now all of them',
        table(['Tool', 'For'], ['**Batch** (File, Automate)', 'an action over a whole folder'], ['**Image Processor** (File, Scripts)', 'only size and format, without an action'], ['**Droplet**', 'a small program: pull photos onto it, done']),
        careful('Always into a **new** folder. Whoever overwrites the originals does that exactly once in his life.'),
      ),
      pick('In half of the photos, the logo sits in the middle of the picture. You had recorded it with an upright photo. Why?', ['It was moved by a fixed number of pixels', 'The logo was too large', 'The photos were too dark', 'Batch cannot do logos'], 'The action has noted “1,100 to the right, 700 down”. Record **aligning** instead: select all, Align Right, Align Bottom. Or switch the rulers to percent.'),
      fillraw(
        'IMG_0231.JPG says nothing. Give all files a name that sorts itself.',
        'js',
        "const files = ['IMG_0231.JPG', 'IMG_0232.JPG', 'IMG_0240.JPG'];\nfiles.forEach((f, i) => {\n  const n = String(i + [[1|0]]).padStart([[3|1]], '0');\n  console.log(`${f} -> 2027-03-14_sportsfest_${n}.jpg`);\n});",
        'Year, month, day: so the computer sorts by date by itself. And 001, not 1: otherwise 10 comes before 2.',
        { out: 'IMG_0231.JPG -> 2027-03-14_sportsfest_001.jpg\nIMG_0232.JPG -> 2027-03-14_sportsfest_002.jpg\nIMG_0240.JPG -> 2027-03-14_sportsfest_003.jpg' },
      ),
      note(
        '200 certificates',
        'One design, 200 names. Nobody types that. You need a **table**, saved as CSV:',
        raw('txt', 'name,role\nAna Reyes,Speaker\nBen Dela Cruz,Volunteer\nMika Peña,Volunteer', { file: 'people.csv' }),
        table(['Program', 'Where'], ['Photoshop', 'Image, Variables, Define. Then import the table as Data Sets, and File, Export, Data Sets as Files'], ['Canva', 'Bulk create (paid)'], ['Affinity, InDesign', 'Data merge']),
      ),
      note('What the program does with it', tryit('js', 'This is what the program does with the table. Add yourself, and change the sentence.', "const csv = `name,role\nAna Reyes,Speaker\nBen Dela Cruz,Volunteer\nMika Peña,Volunteer`;\n\nconst [head, ...rows] = csv.split('\\n');\nfor (const row of rows) {\n  const [name, role] = row.split(',');\n  console.log(`This certifies that ${name} was here as ${role}.`);\n}"), 'One row, one certificate. That is the whole secret.'),
      note(
        'What goes wrong every time',
        table(['What', 'Then'], ['“Peña” becomes “PeÃ±a”', 'save the table as **UTF-8**'], ['“Dela Cruz, Jr.” falls apart', 'put it in quotation marks: the comma is a separator'], ['“Ma. Lourdes Evangelista-Villanueva” does not fit', 'test with the **longest** name first'], ['“ANA reyes”', 'look at the list before, not at 200 PDFs afterwards']),
      ),
      sort('Machine, or person?', { 'Machine': ['Make 500 photos smaller', 'Put the date into the names', 'Fill in 200 names'], 'Person': ['Choose the best 40 of 500', 'Decide where a face may be cut off', 'Check the first, the last and three in the middle'] }, 'The machine does what is the same. You do what is different, and you look at the result.'),
      pick('200 certificates are finished. You have ten minutes until printing. What do you check?', ['The longest name, one with ñ, the first, the last, and the number of files', 'All 200, very quickly', 'Nothing, the computer has made them', 'Only the first one'], 'Test the edges, not the middle. That is the same as with testing programs.'),
    ],
    ['Whatever you do more than ten times, you record.', 'Fit Image instead of a fixed width, aligning instead of moving.', 'Into a new folder, never over the originals.', 'One table and one design make 200 certificates.', 'Test with the longest name, and with an ñ.'],
    [
      batch,
      pick('Why do you call a file 007 and not 7?', ['So that 10 comes after 9 when they are sorted', 'It looks more professional', 'Computers only know three digits', 'The file gets smaller'], 'Names are sorted like words, letter by letter.'),
      pick('An action makes all upright photos too large. Which step was wrong?', ['“Width 1600” instead of Fit Image', 'The curve', 'Saving as .jpg', 'Closing the file'], 'With an upright photo, a width of 1600 means a height of 2400.'),
    ],
  ),

  lesson(
    'Pixels that never existed',
    'use generated pictures where they help, and know where they become a lie',
    [
      note(
        'It begins with noise',
        denoise,
        'How does a program learn that? One takes millions of pictures, and strews **noise** over them, more and more, until nothing can be seen. The model practices taking the noise away again. If it can do that very well, one gives it **pure** noise and a sentence: “a beach in the evening”. And it finds one in there.',
        'This is called **diffusion**. It does not look anything up, and it does not cut anything together. It guesses what would fit. You know that from language models.',
      ),
      note(
        'Where it is built in',
        table(['Function', 'Does'], ['**Generative Fill**', 'puts something new into a selection'], ['**Generative Expand**', 'makes the picture wider than it was'], ['**Remove**', 'takes things away, and invents what was behind them'], ['**Harmonize**, **Relight**', 'adjust light and shadow'], ['**Upscale**', 'makes it larger, and invents details']),
        'In Photoshop, you can choose between several models. Each picture costs **credits**, needs the internet, and is calculated on a server.',
      ),
      sort('Is it good at that?', { 'Usually good': ['More sky above the photo', 'A trash can out of the lawn', 'A blurred background for a poster', 'Three ideas in one minute'], 'Usually bad': ['Exactly your logo on the wall', 'Five people who are holding hands', 'The real back side of a building', 'A correct map'] }, 'What is **any** sky, it can do. What has to be **this** thing, it cannot do.'),
      note(
        'How to ask',
        steps('Select generously, with 5 to 10% of the surroundings', 'Leave the field **empty** if something is only supposed to disappear or go on', 'Otherwise, describe what one would **see**: “wet asphalt, evening, light from the left”', 'Not: “make it more beautiful”', 'In small pieces, not everything at once', 'Look at three versions, and mix them with masks'),
        'Every result is a layer of its own, with a mask. So the original stays untouched. You know that from the first class.',
      ),
      pick('The photo is too narrow for the banner. You select the empty strip on the left, next to the beach. What do you write?', ['Nothing', '“Make it wider, please”', '“A beautiful beach with people, palm trees and a boat”', '“Banner 3:1”'], 'Empty means: go on with what is already there. With the third one, you get a second palm tree and a crowd.'),
      order('It is finished. What do you check?', ['Zoom out: does the light fit?', 'Count fingers, legs, windows', 'Read all letters', 'Follow the shadows and reflections', 'Zoom to 100%: is it as sharp and as grainy as the rest?', 'Correct by hand what is wrong'], 'From the large to the small. Generated parts are often too smooth: one layer with common grain, and they fit.'),
      note(
        'It invents. Always',
        'Your grandmother’s wedding photo has a crack across her face. The program repairs it, beautifully. But the face is now one that would **fit** there. It is not hers.',
        list('The same with Upscale: a blurred license plate becomes sharp, with a number that never existed', 'Letters, faces, scars, tattoos: everything that belongs to **one** person is lost', 'So say it to the family: “This part is painted anew”'),
      ),
      pick('A security camera shows a blurred license plate. Somebody makes it sharp with AI, and can read a number. What is this number worth?', ['Nothing', 'It is a proof', 'It is right with 90%', 'It is right if the model is new'], 'It is a number that looks like one. A stranger could get a visit from the police because of it.'),
      note(
        'Whose picture is it?',
        list('In the Philippines, only a **person** can be an author (RA 8293). The IPOPHL says: a picture that was made by a machine alone is not protected. Anybody may take it', 'If you have built something of your own out of it, **your part** is protected. More exact rules were announced for the end of 2026', 'Read the terms of the program: may you use it for clients?', '“In the style of” a living artist: perhaps allowed. Decent it is not'),
        'And say it to your client, **before** he finds the same picture at his competitor.',
      ),
      note(
        'Say so',
        'Photoshop writes into the file what was generated. These notes are called **Content Credentials**, and more and more websites show them. Do not remove them.',
        table(['Always say it', 'Not necessary'], ['when somebody could take it for a photo', 'a removed power line on a poster'], ['when it is about news, politics, health', 'a dragon'], ['when a real person can be seen', 'a texture in the background']),
        careful('A real person, without her yes: never. The National Privacy Commission has warned about exactly that. And a picture that exposes or humiliates somebody is violence, no matter with which program it was made.'),
      ),
      sort('All right, or not?', { 'All right': ['More sky for the poster', 'An invented beach, “picture: generated”', 'Three drafts to show the client the direction'], 'Not all right': ['A happy customer who does not exist', 'The teacher in a costume, for fun, without asking', 'The flood in the village, made a little higher', 'A generated logo, sold as your own work'] }, 'The same question as always: does somebody believe something false, and lose something by it?'),
      pick('Your professor wants a drawn poster as an exam. You take a generated one. What is the problem, apart from the rules?', ['You cannot do it afterwards, and you will be asked for exactly that', 'It is too beautiful', 'It has the wrong format', 'There is none'], 'In the first job, somebody says: “Good, and now the same thing, but the woman looks to the left, and in our blue.”'),
    ],
    ['A model takes noise away, until a picture is left that fits the words.', 'It invents what is plausible, not what is true.', 'Select generously. An empty field continues what is there.', 'A picture made by a machine alone has no copyright here.', 'If somebody could take it for a photo, say so.'],
    [
      pick('What does the empty field do in Generative Fill?', ['It continues what is around it', 'Nothing', 'It deletes the photo', 'It makes a random picture'], 'So it is right for removing and for widening.'),
      pick('Who has the copyright of a picture that a program has made on its own, in the Philippines?', ['Nobody', 'The program', 'The person who typed the sentence', 'The maker of the program'], 'Authors are people. What you build out of it yourself is protected.'),
      pick('Why is a face that was made sharper with AI no proof?', ['The details were invented', 'It is too small', 'Because of the noise', 'Because of the color'], 'It shows a face that would fit there.'),
    ],
  ),

  lesson(
    'Frame by frame',
    'make a thing live with twelve pictures, and get the GIF under one megabyte',
    [
      note('Pictures that move', bounce, 'Animation is the oldest trick of the cinema: single pictures, quickly one after the other. The ball does not move at all. **You** make the movement, in your head.', 'What makes it alive is not the number of pictures. It is **where** the ball is in each of them: close together at the top, because it is slow there, and far apart near the ground.'),
      note(
        'How many per second?',
        table(['Pictures', 'Where'], ['8 to 12', 'drawn, GIFs, stickers'], ['24', 'cinema'], ['25 or 30', 'video, TV'], ['60', 'games, apps']),
        'Drawn films often have 24, but each drawing is shown **twice**: that is called “on twos”. So 12 drawings for a second. It is half of the work, and hardly anybody notices it.',
      ),
      value('An animated sticker: 2 seconds, with 12 drawings per second. How many drawings?', 24, '2 · 12. And if it is a loop, the last one has to lead back to the first.'),
      note(
        'Rules out of the studio',
        'In 1981, two animators wrote down after forty years what makes drawings live. There are twelve principles. The six that you need every day:',
        table(['Rule', 'Means'], ['**Squash and stretch**', 'soft things change their shape, not their amount'], ['**Anticipation**', 'before the jump, one bends down'], ['**Arcs**', 'arms and heads move in curves, not in straight lines'], ['**Slow in, slow out**', 'nothing starts at full speed'], ['**Follow through**', 'the body stops, the hair goes on moving'], ['**Timing**', 'few pictures: light and quick. Many: heavy']),
      ),
      match('Which rule is missing?', { 'A cat jumps without bending down': 'Anticipation', 'The scarf stops together with the runner': 'Follow through', 'The arm waves like a windshield wiper': 'Arcs', 'A water balloon hits the floor and stays round': 'Squash and stretch', 'The elephant falls as quickly as a feather': 'Timing' }, 'Film yourself with the phone, and look at it picture by picture. Every professional does it.'),
      note(
        'In Photoshop',
        steps('Every drawing is a layer', 'Window, Timeline, Create Frame Animation', 'In the menu: Make Frames From Layers', 'Set the delay: 0.08 seconds are about 12 per second', 'Below: Forever', 'File, Export, Save for Web, GIF'),
        'A frame remembers which layers are **visible**. With the “onion skin”, you see the last drawing shining through while you draw the next one. In Photopea, it is even simpler: a layer that is called “_a_” is a picture of the animation.',
      ),
      pick('Your bounce animation has 10 drawings. When it repeats, there is a tiny stop. Why?', ['The last drawing is the same as the first one, so it is shown twice', 'The GIF is too large', 'There are too few colors', 'The computer is too slow'], 'Leave the last one out. A loop is a circle, and in a circle no point exists twice.'),
      note('At most 256 colors', palette, 'GIF is from 1987. Every picture may have **256 colors** at most, and a pixel is either there or not, so soft transparent edges are impossible.', 'With **dithering**, it mixes missing colors out of dots. That looks better, but makes the file larger.'),
      sort('What makes a GIF smaller?', { 'Smaller': ['Half the width', '10 pictures per second instead of 25', '32 colors instead of 256', 'A plain background that does not move'], 'Larger': ['Dithering', 'A filmed video', 'A slow fade over the whole picture'] }, 'Half the width is also half the height: a **quarter** of the pixels. That is always the first thing to try.'),
      note(
        'Often, something else is better',
        lanes([['GIF, 480 px, 4 seconds', 3200, '3.2 MB'], ['WebP, the same', 900, '0.9 MB'], ['MP4, the same', 250, '250 KB']], { mark: [0], cap: 'A filmed clip. Rough numbers, they depend on the picture' }),
        table(['Format', 'Take it for'], ['**GIF**', 'mails, old chats, everywhere'], ['**WebP, APNG**', 'stickers with soft edges'], ['**MP4**', 'everything filmed'], ['**Lottie, SVG**', 'drawn icons in apps, sharp at every size']),
      ),
      pick('You want to put a dance of your org, 8 seconds, filmed, onto the website. As what?', ['MP4, without sound, repeating', 'GIF with 256 colors', 'GIF with 16 colors', '200 single JPGs'], 'It is ten times smaller, and has all the colors. Most “GIFs” on the internet have really been videos for years.'),
      note(
        'Not for everybody',
        careful('Nothing may flash more than **three times** per second. That can cause a seizure in people with epilepsy. This is not a matter of taste, it is in every standard.'),
        list('What moves for longer than five seconds needs a way to stop it', 'Do not put anything moving next to a text that is to be read', 'A loop is funny three times'),
      ),
    ],
    ['Where the thing is in each picture makes the movement, not the number of pictures.', '12 drawings per second are enough for drawn things.', 'Bend down before the jump, let the hair swing after it.', 'GIF: 256 colors, no soft edges. Filmed things as MP4.', 'Never more than three flashes per second.'],
    [
      drawings,
      pick('A ball gets flatter when it hits the ground. What else has to happen?', ['It gets wider', 'It gets smaller', 'It gets darker', 'Nothing'], 'The amount of rubber stays the same.'),
      pick('Why does a GIF of a filmed video look bad?', ['Only 256 colors per picture', 'Too few pictures', 'It is always too small', 'GIFs have no sound'], 'Skin and sky need thousands of colors.'),
    ],
  ),

  lesson(
    'Keyframes and easing',
    'let the computer calculate the pictures in between, so that it still looks alive',
    [
      note('Two points, and the way between them', easing, 'You no longer draw every picture. You set **keyframes**: here at the beginning, there at the end. The computer calculates everything in between. That is called **tweening**.', 'But **how** does it get there? The curve decides that. It is the difference between a robot and a hand.'),
      value('At picture 0, a logo is at 0 pixels, at picture 20 at 200 pixels. Linear. Where is it at picture 5?', 50, 'A quarter of the time, a quarter of the way.'),
      note(
        'Which curve for what?',
        table(['What happens', 'Curve', 'Time'], ['something **arrives**', 'ease out', '200 to 300 ms'], ['something **leaves**', 'ease in', '150 to 200 ms'], ['something moves on the screen', 'both', '250 to 400 ms'], ['a wheel that turns for ever', 'linear', '1 s per turn']),
        'Leaving may be quicker than arriving: nobody wants to watch it. And in apps, everything over half a second feels slow, from the tenth time on.',
      ),
      pick('A menu slides in from the left. Which curve?', ['Ease out: quick at first, then it brakes', 'Ease in: slowly at first, then quicker', 'Linear', 'Bounce, five times'], 'It reacts at once to the finger, and stops softly. With ease in, it seems to hesitate, and then bangs against the wall.'),
      fillweb('The dog should come in from above, and brake.', 'css', "@keyframes in {\n  from { transform: translateY([[-80px|0]]); opacity: 0 }\n  to { transform: none; opacity: 1 }\n}\n.dog {\n  animation: in [[1.2s|0s]] cubic-bezier(.1, .7, .3, 1)\n    [[infinite|once]] alternate;\n}", 'from and to are the two keyframes. Here it repeats, so that you can watch it. In an app, you would leave out infinite and alternate.', { html: '<div class="dog">🐕</div>', css: 'body{background:#dfe8f5;text-align:center}.dog{font-size:54px;line-height:1.2}', h: 104 }),
      note(
        'Not all at once',
        web('<ul><li>Rice</li><li>Adobo</li><li>Sinigang</li><li>Halo-halo</li></ul>', `li {
  animation: up .5s both cubic-bezier(.1, .7, .3, 1);
}
li:nth-child(2) { animation-delay: 80ms }
li:nth-child(3) { animation-delay: 160ms }
li:nth-child(4) { animation-delay: 240ms }
@keyframes up {
  from { opacity: 0; transform: translateY(24px) }
}`),
        'Four lines, each a little later. That is called **stagger**, and it is the cheapest trick with the largest effect. But not more than 80 ms, and not for forty lines.',
      ),
      value('5 lines, each 60 ms later than the one before. Every one moves for 300 ms. After how many ms is everything there?', 540, 'The last one begins after 4 · 60 = 240 ms. Plus 300.'),
      note(
        'First back, then forward',
        list('**Anticipation**: before the logo jumps up, it goes down a little. Two pictures are enough', '**Overshoot**: it goes a little too far, and comes back', '**Follow through**: the tail of the dog arrives three pictures after the dog', '**Arcs**: two keyframes make a straight line. Pull the way into a curve'),
        'All of them say the same: this thing has a **weight**.',
      ),
      match('Where do you build it?', { 'The intro of a video, 3 seconds': 'After Effects, or the video timeline', 'A menu that opens in an app': 'In the code, with CSS or Flutter', 'An icon that waves, for app and website': 'Lottie', 'A quick story for the org': 'Canva or CapCut' }, '**Lottie** is an animation as a small text file. It is drawn in After Effects or in a browser tool, and played by the app, sharp at every size.'),
      note(
        'Turn it off, please',
        'Movement makes some people dizzy. They have set in their phone: **less movement**. The browser tells you, and you have to listen:',
        raw('css', `@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}`),
        'Everything has to work without animation, too. It explains something, or it is a joy. It must never be the only way to notice something.',
      ),
      fillraw('How does the computer calculate the picture in between? Complete it.', 'js', "const mix = (a, b, t) => a + (b - a) * [[t|b|2]];\nconst out = (t) => 1 - (1 - t) [[**|*]] 3;\nfor (const t of [0, 0.25, 0.5, 1])\n  console.log(t, mix(0, 200, t), mix(0, 200, [[out(t)|t]]));", 'mix goes from a to b, t says how far. And ease out simply bends the t before that. After half of the time, it has already gone 175 of 200.', { out: '0 0 0\n0.25 50 115.625\n0.5 100 175\n1 200 200' }),
      sort('Is it a good animation in an app?', { 'Good': ['A deleted line closes the gap in 200 ms', 'The heart jumps when you tap on it', 'A page comes from the side to which you swipe'], 'Not good': ['A logo that turns for 3 seconds at every start', 'Text that flies in letter by letter', 'A button that wobbles until you press it'] }, 'The good ones show **what has happened, and where it has gone**. The bad ones show that somebody can animate.'),
    ],
    ['Keyframes set the points, the curve sets the feeling.', 'Arrive with ease out, leave with ease in.', '200 to 300 ms in apps.', 'A small delay from one to the next.', 'Respect “less movement”.'],
    [
      between,
      stagger,
      pick('What are keyframes?', ['Pictures or moments that you set yourself, the rest is calculated', 'The most beautiful pictures', 'Every single picture', 'Pictures with a key on them'], 'In between, the computer does the work.'),
      pick('Which curve is right for a wheel that turns without end?', ['Linear', 'Ease in', 'Ease out', 'Overshoot'], 'With any other, it would jerk once per turn.'),
    ],
  ),

  lab(
    'Three seconds for your org',
    'you plan a short animation of a logo, picture by picture, before you open any program',
    note(
      'The job',
      'Every video of the **Hikers**, your org, is supposed to begin with the same three seconds: the logo appears, stands, and goes. The logo: a yellow circle, two mountains in it, below it the name.',
      timeline([['Circle', [[0, 0.6, 'grows', 'g']]], ['Mountains', [[0.4, 1, 'rise', 'r']]], ['Name', [[0.8, 1.4, 'letters', 'a']]], ['All', [[1.4, 2.6, 'stands still', 's'], [2.6, 3, 'goes', 's']]]], 3, { step: 1, unit: ' s', left: 74, cap: 'The plan. Every row is one layer' }),
      'The most important part is the gray one: in it, one can **read**.',
    ),
    value('3 seconds, 24 pictures per second. How many pictures are that?', 72, '3 · 24. And you only set about ten keyframes.'),
    order('What do you do before you open the program?', ['Say in one sentence what one should feel', 'Six small drawings on paper', 'Decide what comes first, second and third', 'Play it with your hands, and stop the time', 'Prepare the logo: every part on a layer of its own'], 'Playing it with your hands sounds silly. Every animator does it, and it saves an hour.'),
    pick('In the plan, the mountains begin at 0.4 seconds, although the circle only stands at 0.6. Why?', ['Overlapping: it flows, instead of being worked off one after the other', 'A mistake', 'To save time in the program', 'So that the file gets smaller'], 'If each waits for the last one, it looks like a list. A fifth of a second of overlap is enough.'),
    match('Which curve gets which part?', { 'The circle grows from 0 to 100%': 'Over the goal, and back', 'The mountains come from below': 'Ease out', 'At the end, everything goes up and out': 'Ease in', 'From 1.4 to 2.6 seconds': 'None, it stands' }, 'Arriving: brake. Leaving: speed up. And the circle may be a little cheerful, it is a hiking club.'),
    value('The name has 6 letters. They come one after the other, each 2 pictures later, and each one needs 6 pictures. After how many pictures is the word complete?', 16, 'The last one begins after 5 · 2 = 10 pictures, plus 6.'),
    pick('The circle grows with a scale from 0% to 100%. At which value does it look most natural in the middle of the way?', ['It is already larger than 100% for a moment', 'Exactly at 50%', 'At 10%', 'It does not matter'], '110%, then 97%, then 100%. That is the overshoot. More than 115% looks like rubber.'),
    sort('There is a sound to it. What goes where?', { 'On the picture where it happens': ['A soft “tock” when the mountains stand', 'A cymbal when the circle opens'], 'Below everything': ['Wind, very quiet', 'One long chord'], 'Leave it out': ['A voice that reads the name', 'The current hit from the radio'] }, 'A sound two pictures too late feels wrong. Two too early, hardly anybody notices. And the hit belongs to somebody else.'),
    pick('A test on the phone: one cannot read the name. It stands for 1.2 seconds. What do you change first?', ['Make it larger, and simpler', 'Let it stand for 6 seconds', 'Animate it more', 'Add a voice'], 'On a phone, the logo is as large as a coin. Six seconds, nobody waits for.'),
    match('Which file for what?', { 'Before every video': 'MP4, or MOV with transparency', 'On the website, drawn, sharp': 'Lottie or SVG', 'In a chat': 'GIF or WebP, 480 pixels', 'For later': 'The project file, with all layers' }, 'A MOV with a transparent background is large, but you can lay it over any film.'),
    pick('After three weeks, the president says: “I can’t see it any more.” The intro has 3 seconds, the videos have 20. What do you suggest?', ['A short version of one second for short videos', 'A new logo', 'A longer version', 'No intro at all, ever again'], 'Make the long, the short, and a version for upright. As with the logo itself: one idea, several sizes.'),
  ),

  project(
    'The poster of a film that does not exist',
    'you invent a film, and make its poster: from the first line to the page in your portfolio',
    note(
      'What it is about',
      'A film poster needs everything from this term: cutting out, light, perspective, type, one color over everything. And the film does not exist, so nobody can say that it looks different in reality.',
      'You do it **for real**, in Photoshop, Photopea or Affinity. Here, we go through the decisions.',
      key('One picture, one title, one line. Whoever stands in front of it for three seconds should want to know what happens.'),
    ),
    pick('Which idea gives a poster?', ['A brownout, and in the whole city only one window is lit', 'A film about friendship and life', 'Many different things happen to a student', 'It is a surprise'], 'You see it at once. An idea for a poster is one that can be **photographed**.'),
    order('How do you begin?', ['Write down the film in one sentence', 'Draw ten tiny posters, each as large as a stamp', 'Choose two, and show them to somebody', 'Collect pictures for mood and light', 'Decide: from where does the light come, how high is the camera?', 'Now take the photos'], 'The stamps are the most important step. A poster that does not work as a stamp does not work as a wall either.'),
    sort('Where do the pictures come from?', { 'All right': ['Photographed by yourself', 'A friend who has said yes, in writing', 'A free picture, with its license noted down'], 'Not all right': ['A screenshot from a real film', 'The first result of the picture search', 'A star, cut out of a real poster'] }, 'Your own photos have another advantage: height, light and lens are exactly as you need them.'),
    value('In your background photo, the horizon is 1.5 m above the ground. The feet of the main person are 300 pixels below it. She is 1.65 m tall. How many pixels high must she be?', 330, '300 pixels are 1.5 m, so 200 pixels are one meter. 1.65 · 200 = 330.'),
    order('Now you build it. In which order?', ['Background, a little darker', 'Person cut out, right size, right place', 'Match her brightness in gray', 'Match her colors', 'Light from the window onto her face, painted with a curve', 'Shadow at her feet', 'Title', 'One common color, a little grain'], 'If you begin with the title, you will move it eleven times.'),
    pick('The person looks pasted on, although size and shadow are right. She was photographed at noon, and the poster is at night. What helps most?', ['Darker and bluer, and a warm line of light at the side where the window is', 'A white outline', 'More sharpness', 'A larger shadow'], 'At night, one hardly sees a person. One sees her **edge**, where the light touches it.'),
    pick('Which title?', ['“BROWNOUT”, one word, large, wide letters, with a lot of dark around it', '“The Night When All The Lights Went Out In Our City”, in Comic Sans', '“Brownout”, with chrome, fire, shadow and glow', '“brownout”, 8 pixels, dark gray on black'], 'And if the idea is good, one letter of it could be the lit window.'),
    sort('Down at the bottom are the small names. What do you write?', { 'Good': ['Names that you have invented', 'Your own name', '“A poster for a film that does not exist”'], 'Not good': ['Real actors', 'The logo of a real studio', '“Winner of 11 Oscars”'] }, 'A joke is fine if nobody can take it for the truth. Real people and real prizes do not belong on it.'),
    pick('It is finished, you have looked at it for nine hours. How do you find the mistakes?', ['Mirror it, look at it as a stamp and in gray, then sleep', 'Look at it for another hour', 'Ask your mother whether it is beautiful', 'Add some more effects'], 'Mirrored, your brain sees it as a new picture. Whatever is crooked jumps at you.'),
    match('How do you ask for criticism, so that it helps?', { '“What do you see first?”': 'Is the order right?', '“What is the film about?”': 'Does the idea come across?', '“What disturbs you?”': 'Where are mistakes?', '“Do you like it?”': 'Nothing, people are polite' }, 'You know that from Human-Computer Interaction. Do not explain anything before they have answered.'),
    note(
      'For the portfolio',
      'Do not only show the finished picture. Show how you **think**, on one page:',
      steps('The film in one sentence', 'The ten stamps, also the bad ones', 'The photos, as they came out of the camera', 'Three steps in between', 'The finished poster', 'It on a wall, as a mockup', 'What you would do differently today', 'Who has helped, and where pictures come from'),
      'Number 6: with your own photo of a bus stop, four corners, Multiply. You can do that now.',
      said('A company sees 80 beautiful posters a day. Hardly anybody shows number 2, 3 and 7. Those are the people who get invited.'),
    ),
  ),
];
