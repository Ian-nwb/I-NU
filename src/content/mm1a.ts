/** Multimedia Systems, first half: pixels, color, type, layout, and Canva. */
import { bars, draw, line, rect, txt } from './draw.ts';
import { crop, mixer, poster, typeset, zoom } from './toys/mm.ts';
import { careful, fillweb, int, key, lab, lesson, list, match, note, one, order, pick, picture, raw, sort, steps, table, value, web, type Maker } from './types.ts';

const inches: Maker = (r) => {
  const dpi = one(r, [150, 300]);
  const n = int(r, 4, 20);
  return r() < 0.5
    ? value(`A picture is ${n * dpi} pixels wide. How many inches wide can you print it at ${dpi} dpi?`, n, `${n * dpi} / ${dpi} = ${n} inches. Bigger is possible, but then you see it.`)
    : value(`It will be printed ${n} inches wide, at ${dpi} dpi. How many pixels wide must the picture be?`, n * dpi, `${n} × ${dpi} = ${n * dpi}.`);
};
const ratio: Maker = (r) => {
  const [a, b] = one(r, [[16, 9], [4, 3], [3, 2], [4, 5], [9, 16], [3, 4]] as const);
  const k = int(r, 6, 24) * 20;
  return value(`A picture has the ratio ${a}:${b} and is ${a * k} pixels wide. How high is it?`, b * k, `${a * k} / ${a} = ${k} for one part, times ${b}: ${b * k}.`);
};
const hexpart: Maker = (r) => {
  const n = [0, 0, 0].map(() => int(r, 0, 15) * 16 + int(r, 0, 15));
  const k = int(r, 0, 2);
  const h = n.map((x) => x.toString(16).padStart(2, '0').toUpperCase());
  const [a, b] = [Math.floor(n[k]! / 16), n[k]! % 16];
  return value(`How much ${['red', 'green', 'blue'][k]} is in \`#${h.join('')}\`? As a normal number.`, n[k]!, `${h[k]} is ${a} × 16 + ${b} = ${n[k]}. The most is FF = 255.`);
};
const far: Maker = (r) => {
  const m = int(r, 2, 20);
  return value(`People read the sign from ${m} meters away. How many centimeters high must the letters be at least?`, m / 2, `Distance divided by 200: ${m * 100} cm / 200 = ${m / 2} cm. That is the smallest, bigger is better.`);
};
const scale: Maker = (r) => {
  const [from, k] = one(r, [[16, 1.5], [12, 1.5], [16, 1.25], [20, 1.5], [10, 2]] as const);
  return value(`Your text has size ${from}, and each step is ${k} times as big. Which size is **two** steps above it?`, from * k * k, `${from} × ${k} × ${k} = ${from * k * k}.`);
};
const bleed: Maker = (r) => {
  const [name, w, h] = one(r, [['A4', 210, 297], ['A5', 148, 210], ['A3', 297, 420], ['a postcard', 105, 148]] as const);
  const b = one(r, [3, 5]);
  const wide = r() < 0.5;
  return value(`The print shop wants ${name} (${w} × ${h} mm) with ${b} mm of bleed on all sides. How many millimeters ${wide ? 'wide' : 'high'} do you set up the page?`, (wide ? w : h) + 2 * b, `${b} mm on both sides: ${wide ? w : h} + 2 × ${b} = ${(wide ? w : h) + 2 * b}.`);
};

/** A small poster, for examples. */
const page = (inner: string, css: string, h = 330) => picture(`<div class="p">${inner}</div>`, `body{background:#dfe4ee;display:grid;place-items:center}.p{position:relative;width:216px;height:300px;overflow:hidden;box-shadow:0 2px 10px #0004}${css}`, h);

export const MM1A = [
  lesson(
    'Pixels and vectors',
    'say how big a picture can be printed, and which file to ask for when somebody sends you a logo from Messenger',
    [
      note(
        'Two ways to remember a picture',
        'A **pixel picture** is a grid of colored squares. Each square has one color, and that is all the file knows. A photo is like this, and a screenshot, too.',
        'A **vector picture** is a recipe: a circle here, this big, red, on top of it a curve from this point to that one. The computer draws it anew each time, in every size.',
        zoom,
      ),
      sort('Pixels or vector?', { Pixels: ['A photo of the class', 'A screenshot', 'A scanned drawing'], Vector: ['The logo on a jeepney and on a pen', 'Letters of a font', 'A floor plan'] }, 'Photos have millions of colors that follow no rule, there is no recipe for them. Logos are a few clean shapes, and must work from a pen to a billboard.'),
      note(
        'Who makes what',
        table(['', 'Pixels', 'Vector'], ['Programs', 'Photoshop, Photopea, GIMP', 'Illustrator, Inkscape, Figma'], ['Files', '.jpg .png .webp .psd', '.svg .ai .eps, often .pdf'], ['Bigger?', 'gets blurry', 'always sharp'], ['File size', 'grows with every pixel', 'grows with every shape']),
        'The way from vector to pixels is easy, it happens each time something appears on a screen. The way back is hard: the computer has to **guess** the shapes. For a simple logo that works halfway, for a face it does not.',
      ),
      pick('The tarpaulin shop needs the logo of your org. Your president sends you a picture that she has saved from Facebook. What do you ask for?', ['The original file: SVG, AI, EPS or PDF', 'The same picture, but bigger', 'A screenshot with higher brightness', 'A photo of the last tarpaulin'], 'Somebody drew the logo once, and that person has the file. A 300 pixel JPG on 3 meters of cloth means that every pixel is one centimeter big.'),
      note(
        'Megapixels',
        'Width times height is the number of pixels. One million is a **megapixel**.',
        raw('txt', `4000 x 3000 = 12,000,000 = 12 MP

each pixel: red, green, blue = 3 bytes
12,000,000 x 3 = 36 MB, not compressed`),
        'As a JPG the same photo has perhaps 4 MB. How that works comes in a later class.',
        key('On a screen only pixels count. The number “72 dpi” in the file changes nothing there.'),
      ),
      value('How many megapixels does a picture of 1920 × 1080 have? Round to one decimal.', 2.1, '1920 × 1080 = 2,073,600. A Full HD video is just 2 megapixels, 30 times per second.'),
      note(
        'On paper: dots per inch',
        'A printer puts so many dots next to each other on one inch (2.54 cm). How many you need depends on how close people stand.',
        table(['What', 'dpi', 'Because'], ['Flyer, magazine, ID', '300', 'you hold it in your hand'], ['Poster on a wall', '150', 'you stand one meter away'], ['Tarpaulin over the road', '50 to 72', 'nobody touches it']),
        raw('txt', `pixels = inches x dpi

A4 is 8.27 x 11.69 inches
at 300 dpi:  2480 x 3508 pixels`),
      ),
      value('A picture will be printed 8 inches wide, at 300 dpi. How many pixels wide must it be?', 2400, '8 × 300 = 2400. The camera of a cheap phone makes 4000.'),
      note(
        'Making it bigger invents things',
        'If a picture has too few pixels, the program has to make up what lies between them. The old way takes the average of the neighbors: blurry. The new way asks an AI: sharp, but **invented**. It draws eyelashes that were never there, and letters that do not exist.',
        list('Always ask for the original. Messenger and Viber make pictures smaller. Send them **as a file**, or as a link to a drive', 'A phone photo is nearly always big enough. A screenshot of the photo is not', 'If it is too small, print it smaller. A sharp small picture beats a big blurry one'),
      ),
      note(
        'The ratio, and the crime of stretching',
        'The **ratio** says how wide to how high: 16:9 for videos, 4:3 for slides of old, 3:2 for cameras, 1:1 for a square.',
        picture('<div><b>Right</b></div><div class="bad"><b>Crime</b></div>', 'body{display:flex;gap:26px;align-items:center;justify-content:center}div{width:92px;height:92px;border-radius:50%;background:#f2b71f;display:grid;place-items:center}.bad{transform:scale(1.35,.72);background:#e2434f;color:#fff}', 118),
        'If the ratio does not fit, **cut something off**. Never pull. Drag at the corner, not at the side, and look at a circle or a face to check.',
      ),
      value('A video is 1280 pixels wide, with the ratio 16:9. How high is it?', 720, '1280 / 16 = 80. 80 × 9 = 720. That is why it is called 720p.'),
    ],
    ['Pixels are a grid of colors, vectors are a recipe.', 'Logos and letters as vectors, photos as pixels.', 'Pixels = inches × dpi. 300 for the hand, 150 for the wall.', 'Bigger than the original is always invented.', 'Cut, never stretch.'],
    [inches, ratio, pick('Which file of a logo is the best one to get?', ['logo.svg', 'logo.jpg', 'logo.png', 'logo-screenshot.png'], 'Out of an SVG you can make every other file, in every size.')],
  ),

  lesson(
    'Color',
    'choose colors on purpose, write them down, and make sure that everybody can read your text',
    [
      note(
        'Light or ink',
        'A screen is black and **adds light**: red, green, blue. All three together are white. That is **RGB**.',
        'Paper is white, and ink **takes light away**: cyan, magenta, yellow. All three together give a dirty brown, so black is added. That is **CMYK**, the K stands for black.',
        picture('<div class="a"><i></i><i></i><i></i></div><div class="b"><i></i><i></i><i></i></div>', `body{display:flex;gap:12px;justify-content:center;padding:10px}div{position:relative;width:118px;height:112px;border-radius:8px;isolation:isolate}.a{background:#000}.b{background:#fff;border:1px solid #c6d1e3}
i{position:absolute;width:62px;height:62px;border-radius:50%}i:nth-child(1){left:28px;top:8px}i:nth-child(2){left:12px;top:38px}i:nth-child(3){left:44px;top:38px}
.a i{mix-blend-mode:screen}.a i:nth-child(1){background:#f00}.a i:nth-child(2){background:#0f0}.a i:nth-child(3){background:#00f}
.b i{mix-blend-mode:multiply}.b i:nth-child(1){background:#0ff}.b i:nth-child(2){background:#f0f}.b i:nth-child(3){background:#ff0}`, 134),
        careful('A screen can show colors that no ink can print. Neon green and glowing blue become dull on paper. Ask the shop for a test print before you order 500.'),
      ),
      sort('RGB or CMYK?', { RGB: ['A post on Instagram', 'An app', 'A video'], CMYK: ['A magazine', 'A flyer from the offset printer', 'A calling card'] }, 'Many tarpaulin shops and home printers take RGB files and convert them by themselves. Ask first, it costs nothing.'),
      note(
        'Six characters for a color',
        'You know it from CSS: `#FF8800`. Two characters each for red, green and blue, from `00` (nothing) to `FF` (everything, 255).',
        table(['Color', 'Is'], ['`#000000`', 'black: no light at all'], ['`#FFFFFF`', 'white: all of it'], ['`#808080`', 'gray: three times the same'], ['`#FF0000`', 'red'], ['`#FFFF00`', 'yellow: red and green light']),
        'The digits go on after 9 with A, B, C, D, E, F for 10 to 15. The first one counts 16 times: `8A` is 8 × 16 + 10 = 138.',
      ),
      value('How much green is in `#20A4C0`? As a normal number.', 164, 'The two in the middle: A4 is 10 × 16 + 4 = 164. The most is FF = 255.'),
      note(
        'Hue, saturation, lightness',
        'Nobody thinks “a bit more green light”. People think: which color, how strong, how light? That is **HSL**, and every program has these three sliders.',
        mixer,
        table(['Combination', 'Works like this'], ['Opposite', 'loud, good for one button'], ['Neighbors', 'calm, like in nature'], ['Three', 'colorful, hard to tame'], ['One color, light to dark', 'always looks good']),
      ),
      pick('You want a calm poster for a memorial. Which colors?', ['One blue, from light to dark', 'Red and green', 'Red, yellow and blue at full strength', 'As many as possible, so that nobody is bored'], 'A single hue in different lightness is the safest way to look expensive.'),
      note(
        'Few colors, clear jobs',
        'A palette is not a list of favorite colors. Each one has a **job**. An old rule from interior design helps: **60, 30, 10**.',
        picture('<div><b>60% base</b><i>30%<br>second</i><u>10% accent</u></div>', 'body{padding:10px}div{height:150px;background:#eef3fa;border-radius:8px;position:relative;overflow:hidden;font:600 15px system-ui;color:#161d33}b{position:absolute;left:14px;top:14px}i{position:absolute;right:0;top:0;bottom:0;width:33%;background:#23408f;color:#fff;font-style:normal;padding:14px 8px}u{position:absolute;left:14px;bottom:16px;background:#f2b71f;padding:9px 12px;border-radius:8px;text-decoration:none}', 170),
        list('**60%** something quiet: white, cream, dark blue', '**30%** the color of the org', '**10%** the accent, only for what is important: the date, the button', 'If everything shouts, nobody hears anything'),
        'What does a color mean? That depends on where you are. Red is danger on a road, luck at a Chinese wedding, and a party on a ballot. Ask people from your audience, not a chart from the internet.',
      ),
      note(
        'Can everybody read it?',
        'Between text and background there must be enough **contrast**. It is measured from 1:1 (invisible) to 21:1 (black on white).',
        table(['What', 'At least'], ['Normal text', '**4.5 : 1**'], ['Big text, from about 24 px', '3 : 1'], ['Icons, borders of a field', '3 : 1']),
        web('<p class="a">Bring your ID</p>\n<p class="b">Bring your ID</p>', '.a { background: #ffe04d; color: #ffffff }\n.b { background: #ffe04d; color: #2e2000 }\np { padding: 12px; font-weight: 700; margin: 6px 0 }'),
        'About one man in twelve sees red and green differently, among women it is one in two hundred. So never say anything **only** with a color: “the red ones are full” helps nobody who sees them all in brown. Add a word, a pattern or a symbol.',
      ),
      fillweb('Make it readable.', 'css', `.btn {
  background: #f2b71f;
  color: [[#2e2000|#ffffff|#ffe9a8]];
}
.note {
  background: #1b2450;
  color: [[#e6eafb|#3a4a8c|#000000]];
}`, 'Light background, dark text. Dark background, light text. Yellow is a light color, white on it is a classic mistake.', { html: '<p class="btn">Register now</p>\n<p class="note">Slots are limited</p>', css: 'p{padding:14px;border-radius:8px;font-weight:700;margin:6px 0}' }),
      pick('A map shows free seats in green and taken ones in red. What is missing?', ['A sign that works without color, like a cross on the taken ones', 'A darker red', 'A third color', 'A legend in small print'], 'One man in twelve. In a class of forty that is one or two people who sit down on somebody’s lap.'),
    ],
    ['RGB is light for screens, CMYK is ink for paper.', 'Hex: two characters each for red, green, blue, 00 to FF.', 'Think in hue, saturation, lightness.', '60% quiet, 30% main color, 10% accent.', 'Normal text needs a contrast of 4.5 to 1. Never say anything only with color.'],
    [hexpart, hexpart, pick('A color has three equal parts, like `#5A5A5A`. What is it?', ['A gray', 'A brown', 'A blue', 'It depends on the screen'], 'If red, green and blue are equal, no color wins.'), pick('Which text is the hardest to read?', ['White on yellow', 'Black on yellow', 'White on dark blue', 'Dark brown on cream'], 'Both are light. The contrast is below 1.5 to 1.')],
  ),

  lesson(
    'Type',
    'choose fonts, set text that people like to read, and know how big it must be on a wall',
    [
      note(
        'Letters have a voice',
        picture('<p class="a">Serif <i>Ang diploma mo</i></p><p class="b">Sans <i>Gate 3, exit left</i></p><p class="c">Script <i>Kasal nina Ana at Ben</i></p><p class="d">Mono <i>git push --force</i></p>', 'p{margin:0;padding:9px 4px;border-bottom:1px solid #c6d1e3;font-size:21px;display:grid;gap:1px}i{font-style:normal;order:-1}p{font-size:13px;color:#4d5674}i{font-size:23px;color:#161d33}.a i{font-family:Georgia,"Noto Serif",serif;font-weight:700}.b i{font-family:system-ui,Arial,sans-serif;font-weight:700}.c i{font-family:"Dancing Script","Brush Script MT",cursive;font-size:27px}.d i{font-family:"Droid Sans Mono",Consolas,monospace}'),
        table(['Kind', 'Sounds like', 'For'], ['**Serif**, with little feet', 'serious, old, elegant', 'books, certificates, headlines'], ['**Sans**, without feet', 'clear, modern', 'apps, signs, nearly everything'], ['**Script**, like written', 'festive, personal', 'two words, never a paragraph'], ['**Mono**, all equally wide', 'technical', 'code, tables of numbers'], ['**Display**, loud', 'whatever it wants', 'only for one big word']),
      ),
      match('Which font fits?', { 'A warning at the elevator': 'Sans, bold', 'The names on a wedding invitation': 'Script', 'A poem in a school paper': 'Serif', 'A list of commands': 'Mono' }, 'Say the text out loud in the voice of the font. A fire alarm in curly script sounds wrong.'),
      note(
        'Two are enough',
        'One font for headlines, one for text. Or only one, in different weights: that is never wrong. Beginners take four fonts because they have four hundred.',
        list('If you mix two, they should be **clearly** different: a serif with a sans. Two similar ones look like a mistake', 'Take a family that has a real bold and a real italic. If the program only slants or thickens it by itself, it gets ugly', 'Check that it has ñ, é and ₱. Many free fonts do not', 'All capitals are for three words, not for three sentences. WE READ THE SHAPE OF WORDS, AND CAPITALS ARE ALL BRICKS'),
      ),
      pick('Your poster uses Bebas, Lobster, Comic Sans and Times. What do you do first?', ['Decide on one for headlines and one for text', 'Add a fifth one to connect them', 'Make them all the same color', 'Make them all bigger'], 'Most amateur posters get better at once if you throw out two fonts.'),
      note(
        'Set it so that people like to read',
        typeset,
        table(['What', 'Good to begin with'], ['Size on a phone', '16 px or more'], ['Size on paper', '10 to 12 points'], ['Line height', '140 to 160% for text, 100 to 115% for headlines'], ['Letters per line', '45 to 75 on paper and big screens, 30 to 45 on a phone']),
      ),
      sort('Tight or loose lines?', { 'Tight, about 110%': ['A headline of two words in 80 px', 'The title on a book cover'], 'Loose, about 150%': ['An article on a phone', 'The rules of a contest'] }, 'The bigger the letters, the less space they need between the lines.'),
      note(
        'The space between letters',
        '**Tracking** changes the space between **all** letters. **Kerning** changes it between **two** certain ones. A capital A next to a V leaves a hole, so good fonts pull them together. In a small text you never notice it. In a word that is one meter wide you do.',
        picture('<p class="bad">AVATAR</p><i>every letter keeps its distance: holes</i><p class="good">AVATAR</p><i>pairs pulled together</i><p class="caps">ENTRANCE</p><i>small capitals with more tracking</i>', 'body{padding:10px 12px}p{margin:0;font:700 45px/1.1 Arial,sans-serif}.bad{font-kerning:none;letter-spacing:.03em}.good{font-kerning:normal;letter-spacing:-.045em}.caps{font-size:17px;letter-spacing:.14em;margin-top:6px}i{font:13px system-ui;color:#4d5674}', 214),
        list('Small words in capitals: a little more tracking', 'Normal text: leave it alone', 'Big headlines: a little less', 'Never spread text to fill a line. Make it bigger, or leave the space free'),
      ),
      note(
        'Sizes in steps',
        'If the headline has size 20 and the text 18, it looks like an accident. Take clear steps: each one 1.25 or 1.5 times as big as the one before. For posters, the title may be five times as big as the rest.',
        picture('<p class="a">Stars</p><p class="b">Friday, 7 pm</p><p class="c">Bring a jacket</p>', 'body{padding:14px 12px}p{margin:0;font-family:Arial;line-height:1.15}.a{font-size:72px;font-weight:700;line-height:1}.b{font-size:24px;font-weight:700;margin-top:8px}.c{font-size:16px}', 166),
        'Here the steps are 16, 24, and then a jump to 72.',
        'And how big on a wall? Divide the distance by 200, that is the **smallest** height of a letter. For 4 meters that is 2 centimeters.',
      ),
      value('The guard at the gate reads your sign from 6 meters away. How many centimeters high must the letters be at least?', 3, '600 cm / 200 = 3 cm. That is the smallest. Twice as big, and he can read it without squinting.'),
      note(
        'Left, please',
        list('**Left** for everything that is longer than two lines. The eye finds the beginning of the next line without searching', '**Centered** for a title or an invitation. Never for a paragraph', '**Justified**, straight on both sides: in narrow columns it tears holes into the lines', 'No single word alone on the last line. Change a word, and it is solved', 'One space after a period. Two were for typewriters'),
        careful('A font is a piece of software, and it belongs to somebody. “Free for personal use” does **not** include the T-shirts that your org sells. The fonts of Google Fonts may be used for everything, also for money.'),
      ),
      pick('A paragraph of six lines on a flyer is centered. What is the problem?', ['Each line begins somewhere else, so the eye has to search', 'Centered text uses more ink', 'It cannot be printed', 'Nothing, it looks festive'], 'Center two lines, not six.'),
    ],
    ['Serif, sans, script, mono: choose the voice that fits.', 'One or two fonts are enough.', 'Phone text from 16 px, line height about 150%, 30 to 45 letters per line.', 'Tracking is for all letters, kerning for two.', 'Smallest letter on a wall: distance divided by 200.'],
    [far, scale, pick('What is kerning?', ['The space between two certain letters', 'The space between lines', 'The thickness of the letters', 'The feet of a serif font'], 'Like between A and V. For all letters together it is called tracking.')],
  ),

  lesson(
    'Layout and hierarchy',
    'arrange a poster so that people understand it while walking past',
    [
      note(
        'Three seconds, three distances',
        'Nobody reads a poster. People walk past it, on the way to the canteen, with a phone in their hand. So it has to work in three steps:',
        table(['From', 'They see', 'It says'], ['5 meters', '**one** thing: a picture, a title', 'this is something for me'], ['2 meters', 'when and where', 'I could go there'], ['Half a meter', 'the rest', 'how do I sign up?']),
        'The test: show it to somebody for three seconds, then turn it around. What is it about? When? If they do not know, it is not their fault.',
      ),
      order('What is the biggest, and what is the smallest, on the poster for a hackathon?', ['Hackathon: 24 hours, 3 sleepless nights', 'March 14, 8 am, gym', 'Teams of three. Free food', 'Supported by five sponsors'], 'First what it is, then when and where, then why I should come. Sponsors always want to be big. Be friendly, and firm.'),
      note(
        'Four rules, and a poster is saved',
        'The rules are old, and they always work: **contrast, repetition, alignment, proximity**.',
        poster,
        table(['Rule', 'Means'], ['Contrast', 'different things look **very** different'], ['Repetition', 'the same things look the same, everywhere'], ['Alignment', 'everything stands on an invisible line'], ['Proximity', 'what belongs together stands together']),
      ),
      match('Which rule was broken?', { 'The title is only a little bigger than the text': 'Contrast', 'Every headline has another color': 'Repetition', 'Nothing begins where something else begins': 'Alignment', 'The price stands far away from the thing': 'Proximity' }, 'Learn the four words. With them you can say **why** something looks wrong, and not only that it does.'),
      note(
        'Empty is not wasted',
        'The organizer says: “There is still space there!” That space does a job. It says: **look here**.',
        page('<b>SALE</b><i>Up to 20% off on selected items, in all branches, while supplies last, see mechanics, valid until June 30</i><u>shoes bags belts hats socks umbrellas wallets watches</u><s>Visit us now! Hurry! Tell your friends! Like and share!</s>', '.p{background:#ffe04d;padding:4px;font:700 17px Arial;line-height:1.12;color:#c4182f}.p>*{display:block;font-style:normal;text-decoration:none;margin-bottom:3px}b{font-size:58px;line-height:.9}u{color:#1b2450;font-size:20px}s{font-size:19px}'),
        page('<b>20%</b><i>off on shoes</i><u>until June 30</u>', '.p{background:#fff8dc;color:#1b2450;font-family:Arial}.p>*{position:absolute;left:22px;text-decoration:none;font-style:normal;font-weight:700}b{top:84px;font-size:78px;line-height:1;color:#c4182f}i{top:166px;font-size:22px}u{bottom:22px;font-size:14px;font-weight:400}'),
        'Both have the same size and the same shop. If you may keep only one sentence, which one? Begin with it, and stop early.',
      ),
      sort('Your event has too much text. What stays, and what moves behind the QR code?', { 'On the poster': ['What it is', 'Date and time', 'The place'], 'Behind the code': ['The mechanics in eleven points', 'The names of the committee', 'The full schedule'] }, 'A poster is a door, not the room.'),
      note(
        'The grid',
        'Professionals do not guess where to put things. They first draw invisible columns, and then everything stands on them.',
        picture('<div class="p"><q></q><q></q><q></q><q></q><b></b><i></i><i class="r"></i><u></u></div>', 'body{background:#dfe4ee;display:grid;place-items:center}.p{position:relative;width:216px;height:286px;background:#fff;box-shadow:0 2px 10px #0004}.p>*{position:absolute}q{quotes:none;top:0;bottom:0;width:40px;background:#e2434f22}q:nth-child(1){left:14px}q:nth-child(2){left:63px}q:nth-child(3){left:112px}q:nth-child(4){left:161px}b{left:14px;top:18px;width:187px;height:112px;background:#23408f}i{left:14px;top:146px;width:89px;height:76px;background:#8b93a8}.r{left:112px}u{left:112px;top:238px;width:89px;height:26px;background:#f2b71f}', 306),
        list('Same margin on all four sides. Not smaller than you think', 'Two, three or four columns, with a gap in between', 'Things may be one column wide, or two, or all. Never one and a half', 'Canva, Figma and Photoshop show guides, and things snap to them'),
      ),
      note(
        'Where the eye goes',
        list('To the **biggest** thing', 'To the strongest **contrast**: one red dot on gray', 'To **faces**, always, and then to where the face looks. So let the person look at the date, not out of the poster', 'From the top left to the bottom right, like a Z, because we read like that'),
        'In photos, put the important thing on one of the lines that cut the picture into **thirds**, not in the middle. Your camera app can show these lines: look for “grid”.',
      ),
      pick('The photo shows a student who looks to the left. Where does the text go?', ['To the left of her, where she looks', 'To the right, behind her head', 'Across her face', 'It makes no difference'], 'We follow eyes. If she looks out of the poster, so do we.'),
      note(
        'QR codes that work',
        list('**Size:** one tenth of the distance. Scanned from 1 meter: 10 cm', '**Dark on light**, with an empty border of four squares around it', 'Say what happens: “Scan to register”, not only a lonely code', 'Test it on paper, with two phones, before you print 200', 'Write a short address below it. Someone always has 1% battery'),
        'A code from a free generator may lead over the website of the generator, and stop working when they want money. Take one that holds **your** address directly.',
      ),
      value('A QR code hangs behind glass, people scan it from 2.5 meters away. How many centimeters wide should it be at least?', 25, '250 cm / 10 = 25 cm.'),
    ],
    ['Five meters: one thing. Two meters: when and where. Half a meter: the rest.', 'Contrast, repetition, alignment, proximity.', 'Empty space tells people where to look.', 'A grid decides where things stand.', 'QR code: a tenth of the distance, and test it on paper.'],
    [pick('Which test says most about a poster?', ['Show it for three seconds, then ask what it was about', 'Ask your best friend whether it is pretty', 'Count the colors', 'Zoom in to 400%'], 'Friends are kind. Three seconds are honest.'), pick('Date and place stand together, the title stands alone above them. Which rule is that?', ['Proximity', 'Contrast', 'Repetition', 'Kerning'], 'Close together means: belongs together.')],
  ),

  lesson(
    'Canva: from the empty page to the print shop',
    'make a poster in Canva that does not look like a template, and send the right file to the printer',
    [
      note(
        'What it can do, and what not',
        'Canva runs in the browser and on the phone. It is fast, and the whole committee can work in it. It is made for **arranging** things. For work on the picture itself, like removing a power line behind a face, you take Photoshop.',
        table(['Good for', 'Not so good for'], ['posts, posters, slides', 'retouching photos'], ['certificates for 80 people', 'drawing a logo from nothing'], ['short videos', 'a book with 200 pages'], ['work in a team', 'exact colors for offset print']),
        'The menus of such programs move around every few months. So learn what the things **are called**, then you find them everywhere.',
      ),
      note(
        'First the size',
        'The most frequent mistake: a finished square post, and then “can we also have it as a story, and as a tarpaulin?” Ask **before**: where will it be seen?',
        crop,
        table(['Where', 'Size'], ['Post, tall', '1080 × 1350 px, 4:5'], ['Post like in the grid of the profile', '1080 × 1440 px, 3:4'], ['Story, reel', '1080 × 1920 px, 9:16'], ['Slides, video', '1920 × 1080 px, 16:9'], ['Poster', 'A3, 297 × 420 mm']),
        'For print, choose a size in **millimeters**, not in pixels. These numbers are from the end of 2026, and social networks like to change them.',
      ),
      pick('The poster should hang in the hallway, and also be posted. How do you begin?', ['With A3, and then build a second version for the post', 'With a square, and pull it bigger later', 'With a screenshot of an old poster', 'With whatever Canva suggests'], 'Making a big picture smaller is easy. The other way around the details are missing.'),
      note(
        'A template is a skeleton',
        'Templates are why half of all org posters in the country look alike. Use them for the **arrangement**, and change everything else:',
        steps('Write down what it has to say. On paper, before you open anything', 'Look for a template with the same **amount** of text, not with nice colors', 'Delete everything that is decoration. All of it', 'Put in your colors, your two fonts, your photo', 'Only now: what is missing? Mostly nothing'),
        key('First the words, then the arrangement, then the looks. In this order.'),
      ),
      order('You make a poster out of a template. In which order?', ['Write down the text', 'Choose a template that fits the amount of text', 'Throw out the decoration', 'Put in the colors and fonts of the org', 'Show it to somebody for three seconds'], 'Whoever begins with the pretty template bends the text until it fits. You can see that.'),
      note(
        'The things you work with',
        table(['Name', 'Is'], ['Elements', 'shapes, lines, icons, stickers'], ['Uploads', 'your own photos and logos'], ['**Frame**', 'a shape that a photo falls into: a circle, a letter'], ['**Grid**', 'several photo boxes that fill the page'], ['Position', 'in front, behind, and lining up'], ['Group', 'several things move as one'], ['Lock', 'cannot be moved by accident']),
        table(['On a PC, press', 'And you get'], ['`T`', 'a text box'], ['`R`, `C`, `L`', 'rectangle, circle, line'], ['`Ctrl + D`', 'a copy, at the same distance'], ['`Ctrl + G`', 'a group'], ['`Ctrl + Z`', 'the past']),
        'Several things chosen? Then there is **Tidy up**: it makes all distances equal, with one click. That alone makes a poster look twice as expensive.',
      ),
      match('What do you need?', { 'A photo in the shape of a circle': 'Frame', 'The logo always keeps its distance to the name': 'Group', 'Five icons with equal gaps': 'Tidy up', 'The background moves each time you touch something': 'Lock' }, 'The words are the same in Figma and PowerPoint, more or less.'),
      note(
        'Bleed: the edge that gets cut off',
        'Printers do not print up to the edge. They print on bigger paper and **cut**. The knife is never exact to the millimeter. If your blue background ends exactly at the edge, you get a thin white line.',
        draw(276, 192, rect(28, 6, 220, 172, 'r', 0) + rect(42, 20, 192, 144, 'p', 0) + `<rect x="42" y="20" width="192" height="144" class="edge n"/><rect x="60" y="38" width="156" height="108" class="l n dash"/>` + txt(138, 17, 'bleed, 3 mm', 'w') + txt(138, 84, 'everything important', 'b') + txt(138, 102, 'stays in here') + txt(138, 159, 'the knife cuts here', 't') + line(0, 164, 26, 164) + line(250, 164, 276, 164) + line(0, 20, 26, 20) + line(250, 20, 276, 20)),
        list('**Bleed:** the background goes 3 mm over the edge, on all sides', '**Margin:** text stays at least 5 mm inside', '**Crop marks:** little lines that show where to cut', 'In Canva: File, Settings, show print bleed. When downloading as **PDF Print**, tick “crop marks and bleed”'),
      ),
      value('The flyer is A4, 210 × 297 mm, and the shop wants 3 mm of bleed on all sides. How many millimeters high do you set up the page?', 303, '297 + 2 × 3 = 303. And 216 wide.'),
      note(
        'Which file?',
        table(['Download as', 'For'], ['**PNG**', 'posts with text and flat colors'], ['**JPG**', 'posts that are mostly a photo, small'], ['**PDF Print**', 'everything that goes to a printer'], ['**PDF Standard**', 'sending by e-mail, reading'], ['**MP4**', 'whatever moves']),
        'At the end of 2026, some things cost money: a PNG with a **transparent** background, SVG, removing a background, and changing the size with one click. Everything in this class works without.',
      ),
      sort('Which download?', { 'PDF Print': ['200 flyers', 'A3 posters for the hallway'], PNG: ['A post with big letters', 'A screenshot-like tutorial'], MP4: ['A title that flies in'] }, 'A JPG with letters gets dirty edges. You will see why, in the class about files.'),
    ],
    ['Decide the size before you begin, print in millimeters.', 'Text first, then a template, then throw out the decoration.', 'Frame, grid, position, group, lock, tidy up.', '3 mm bleed outside, 5 mm margin inside.', 'PDF Print for the shop, PNG for posts with text.'],
    [bleed, ratio, pick('Why does the background go 3 mm over the edge?', ['The knife is not exact, and there would be a white line', 'So that the poster looks bigger', 'For the glue', 'Canva needs it for saving'], 'It is cut away. You pay for 3 mm that nobody sees, and that is why it looks good.')],
  ),

  lesson(
    'Canva: one look for the whole org',
    'build a brand kit, work in a team without chaos, and turn one idea into five formats',
    [
      note(
        'What makes ten posters one org',
        'Cover the logo with your thumb. Can you still see who made it? If yes, there is a **brand**. It is not the logo. It is that everything belongs together, again and again, for years.',
        table(['Part', 'Decide'], ['Logo', 'one main version, one in a single color'], ['Colors', 'one main color, one accent, light and dark'], ['Fonts', 'one for headlines, one for text'], ['Photos', 'real people of the org? drawings? never both'], ['Voice', 'how do we talk: “you guys” or “dear students”?']),
        'Write it on **one page**. A brand book with 80 pages is for companies. A page that everybody has read is for you.',
      ),
      note(
        'The brand kit',
        'In Canva, the **brand kit** keeps logo, colors and fonts in one place, one click away. The free version has one kit with three colors at the end of 2026. Three are enough: main, accent, dark.',
        picture('<div class="k"><b>Aw</b><i style="background:#23408f">#23408F</i><i style="background:#f2b71f;color:#2e2000">#F2B71F</i><i style="background:#161d33">#161D33</i><p>Besley Bold</p><u>Atkinson, for everything else</u></div>', '.k{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}b{grid-column:1/4;background:#7a1526;color:#fff;font:700 40px Georgia;padding:10px;border-radius:8px;text-align:center}i{font:600 13px system-ui;color:#fff;padding:26px 0 8px;text-align:center;border-radius:8px}p{grid-column:1/4;margin:8px 0 0;font:700 27px Georgia}u{grid-column:1/4;text-decoration:none}'),
        '**Rules for the logo**, the same for nearly every org in the world:',
        list('Leave space around it, at least as much as one letter of it is high', 'Not smaller than people can read', 'Do not stretch, turn, recolor or shade it', 'On photos: take the version in one color, white or dark'),
      ),
      sort('May you do that with a logo?', { Yes: ['Print it in white on a dark blue shirt', 'Make it smaller, with the same ratio'], No: ['Give it a drop shadow, because the background is restless', 'Pull it wider, so that it fills the line', 'Change its red into the color of the event'] }, 'If the background is restless, change the background.'),
      pick('A member says: “Can I use my own colors this time? The blue is so boring.” What do you answer?', ['Blue stays. The photo and the title may be as wild as you like', 'Sure, variety is good', 'Only if the president likes the color', 'No, and nobody ever changes anything again'], 'You are bored of it because you see it every day. The others are just beginning to recognize it.'),
      note(
        'Templates for those who come after you',
        'Your term ends in May. Then new officers come, find nothing, and begin from zero. Break the circle:',
        list('Make **your own** templates: event, announcement, congratulations, quote. Four are enough for a year', 'Mark what may be changed, and **lock** the rest', 'The files belong to an account of the **org**, not to your private one', 'File names that sort themselves: `2027-03-14_hackathon_poster_v2`', 'Write down who has access, and take it away from those who have left'),
      ),
      pick('Which name will you still understand in a year?', ['2027-03-14_hackathon_poster_v2', 'poster final FINAL (3)', 'Untitled design', 'for ma’am, urgent'], 'Year, month, day in front, and the list sorts itself by date.'),
      note(
        'Together, without chaos',
        'A shared link has three levels. Give the smallest one that is enough.',
        table(['May', 'For'], ['**view**', 'the adviser who has to approve it'], ['**comment**', 'the committee'], ['**edit**', 'the two people who really build it']),
        'If eleven people can edit, somebody moves the logo at midnight, and nobody was it. And one more rule: **one** person decides at the end. Not a poll in the group chat.',
        careful('Do not post an edit link into a public group. Strangers do find it, and there is always one with humor.'),
      ),
      match('Who gets what?', { 'The adviser wants to have a last look': 'View', 'The treasurer checks the price in the text': 'Comment', 'The layout artist who makes it with you': 'Edit', 'A follower on Facebook': 'Nothing, only the finished picture' }, 'It is the same idea as rights in a database: only as much as somebody needs.'),
      note(
        'One idea, five sizes',
        'Changing the format does not mean making it smaller. It means **arranging it anew**. What stands next to each other in a wide banner stands on top of each other in a story.',
        picture('<div class="w"><b>Night of the Stars</b><i></i></div><div class="t"><i></i><b>Night of the Stars</b><u>Fri, 7 pm</u></div>', 'body{display:flex;gap:14px;align-items:flex-end;justify-content:center;padding:14px 4px}div{background:#1b2450;color:#fff;border-radius:6px;position:relative;overflow:hidden;font-family:Arial}i{background:#f2b71f;border-radius:50%;position:absolute}.w{width:148px;height:84px}.w b{position:absolute;left:10px;top:18px;width:80px;font-size:17px;line-height:1.05}.w i{width:46px;height:46px;right:10px;top:19px}.t{width:92px;height:164px}.t i{width:58px;height:58px;left:17px;top:30px}.t b{position:absolute;left:9px;top:94px;font-size:15px;line-height:1.05}.t u{position:absolute;left:9px;bottom:22px;font-size:11px;text-decoration:none;color:#f2b71f}', 196),
        'In stories, the app lays its own things over your picture: names above, buttons below. Keep about **250 pixels** at the top and at the bottom free of text.',
      ),
      note(
        'A series that people swipe through',
        table(['Page', 'Does'], ['1', 'asks a question, or promises something'], ['2 to 5', 'one thought per page, big letters'], ['last', 'says what to do now']),
        'And write a **description** for people who cannot see the picture. Most networks have a field for “alt text”. A poster that exists only as a picture does not exist for them. So the date and the place also go into the text of the post.',
        table(['When', 'Post'], ['3 weeks before', 'save the date'], ['1 week before', 'why you should come'], ['the day before', 'where, when, what to bring'], ['the day after', 'photos, and thank you']),
      ),
      pick('A blind student follows your page. The event stands only in the picture. What does she hear?', ['“Image”, or nothing at all', 'The whole text, phones read everything', 'The name of the photographer', 'The title of the event'], 'Some phones guess texts in pictures by now, and they guess wrong. Two lines in the post solve it for sure.'),
    ],
    ['A brand is what you recognize without the logo.', 'One page: logo, colors, fonts, photos, voice.', 'Do not stretch, recolor or shade a logo.', 'View, comment, edit: give the smallest that is enough.', 'A new format means a new arrangement.'],
    [pick('Where do the design files of an org belong?', ['Into an account of the org, with names that begin with the date', 'On the phone of the president', 'Into the group chat', 'Nowhere, one can make new ones'], 'Presidents graduate. Phones fall into the toilet.'), pick('How much free space does a story need at the top and at the bottom?', ['About 250 pixels', 'None', '3 millimeters', 'Half of the picture'], 'There the app puts the name and the buttons.')],
  ),

  lab(
    'The print shop is calling',
    'Eight questions from the shop on a Friday afternoon. The event is on Monday.',
    note(
      'The order',
      'Your org has ordered: 200 flyers in A5, 10 posters in A3, one tarpaulin of 3 × 1.5 meters, and an ID lace. You sent the files at noon. Now the phone rings.',
      bars([['A5', 148], ['A4', 210], ['A3', 297]], { cap: 'How wide the paper is, in millimeters. A3 is two A4 next to each other, A5 is half of one.', unit: '' }),
    ),
    value('“Your flyer is exactly 148 millimeters wide. We need 3 millimeters of bleed on each side.” How wide do you set up the page?', 154, '148 + 2 × 3 = 154. And pull the background out to the new edge.'),
    pick('“The date stands 1 millimeter from the edge. Is that on purpose?”', ['No. I move it at least 5 mm inwards', 'Yes, please leave it like that', 'Make the flyer bigger, then', 'Cut a bit more carefully'], 'The knife misses by a millimeter, and your event has no date anymore.'),
    value('“The photo on the A3 poster is 1240 pixels wide.” A3 is 11.7 inches wide. How many dpi is that? Round to a whole number.', 106, '1240 / 11.7 = 105.98. For a wall you want 150.'),
    pick('What do you do with this photo?', ['Ask the photographer for the original file', 'Write 300 dpi into the settings, then it is right', 'Sharpen it five times', 'Take a screenshot of it on a bigger screen'], 'The number in the settings changes nothing, there are still 1240 pixels. The photographer sent it over Messenger. The original has 4000.'),
    pick('“For the tarpaulin we got a file with only 60 dpi. That is too little for an ID, you know.”', ['It is fine: it hangs over the road, nobody comes closer than 5 meters', 'Then we cancel it', 'Please print it at 300, then', 'I send it again as a PNG'], 'The farther away people stand, the fewer dots you need.'),
    value('The tarpaulin is 3 meters wide, that is 118 inches. How many pixels wide is the file at 60 dpi?', 7080, '118 × 60 = 7080. At 300 dpi it would be over 35,000, and your laptop would cry.'),
    pick('“Your green is so bright on the screen. On paper it will be darker.” What do you say?', ['Please make a test print, then I decide', 'Then make it brighter in your machine', 'That cannot be, I have the exact number', 'Print it on brighter paper'], 'RGB has colors that ink cannot make. A test print costs little and saves 200 flyers.'),
    sort('Which file goes where?', { 'PDF Print': ['Flyers', 'Posters'], 'SVG or AI': ['The logo on the lace'], PNG: ['The post that announces it all'] }, 'The lace is woven or printed in a line two centimeters wide. Only a vector stays clean there.'),
    pick('Last question of the shop: “Who has read the text?” What is the best answer?', ['Two people who did not write it', 'Me, three times', 'The spell checker', 'Nobody, there is no time'], 'Your own mistakes are invisible to you. “Libary Orientation” has been printed 500 times before.'),
  ),
];
