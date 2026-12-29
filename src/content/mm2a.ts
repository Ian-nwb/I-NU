/** Advanced Multimedia Systems, classes 1 to 8 and the first lab: layers that forgive, blending, light, masks, hair, perspective, montage. */
import { draw, line, txt } from './draw.ts';
import { ball, blend, eyeline, fitin, hair, lamp, lumask, rescale } from './toys/mm2.ts';
import { careful, fillraw, int, key, lab, lesson, list, match, note, one, order, pick, picture, said, sort, steps, table, value, type Block, type Maker } from './types.ts';

/* -------------------------------------------------------- questions with new numbers */

const two = (n: number): string => String(Math.round(n * 1000) / 1000);
const mixing: Maker = (r) => {
  const [a, b] = [int(r, 2, 8) / 10, int(r, 2, 9) / 10];
  const mul = int(r, 0, 1) === 1;
  const x = mul ? a * b : 1 - (1 - a) * (1 - b);
  return value(`Below ${a}, above ${b}, mode ${mul ? 'Multiply' : 'Screen'}. What comes out? (0 is black, 1 is white)`, two(x), mul ? `${a} · ${b} = ${two(x)}. Always darker than both.` : `1 − ${two(1 - a)} · ${two(1 - b)} = ${two(x)}. Always lighter than both.`);
};
const covering: Maker = (r) => {
  const [top, low, o] = [int(r, 1, 10) * 20, int(r, 1, 10) * 20, one(r, [20, 25, 50, 75, 80] as const)];
  return value(`The layer above has the value ${top}, the one below ${low}. Opacity ${o}%. Which value do you see?`, (top * o + low * (100 - o)) / 100, `${top} · ${o / 100} + ${low} · ${(100 - o) / 100} = ${(top * o + low * (100 - o)) / 100}.`);
};
const shade: Maker = (r) => {
  const [h, d, H, l] = one(r, [[30, 90, 120, 30], [20, 80, 60, 40], [50, 100, 150, 50], [40, 120, 100, 80], [25, 60, 100, 20], [30, 100, 80, 60], [60, 90, 150, 60], [20, 90, 80, 30]] as const);
  return value(`A lamp hangs ${H} cm high. A vase, ${h} cm high, stands ${d} cm away from it. How long is its shadow, in cm? height · distance / (lamp − height)`, l, `${h} · ${d} / (${H} − ${h}) = ${h * d} / ${H - h} = ${l}.`);
};
const farther: Maker = (r) => {
  const k = int(r, 2, 5);
  const e = one(r, [3600, 1800, 7200, 900] as const);
  return value(`A lamp gives ${e} lux at a distance of 1 meter. How many lux at ${k} meters?`, e / (k * k), `${k} times as far: divided by ${k} · ${k} = ${k * k}. ${e} / ${k * k} = ${e / (k * k)}.`);
};
const inView: Maker = (r) => {
  const [eye, what, tall] = one(r, [[1.6, 'a lamp post of 4.8 m', 4.8], [1.6, 'a door of 2 m', 2], [1.5, 'a child of 1.2 m', 1.2], [1.5, 'a jeepney of 2.4 m', 2.4], [1.6, 'a dog of 0.6 m', 0.6], [2, 'a man of 1.8 m', 1.8]] as const);
  const f = one(r, [80, 160, 200, 240] as const);
  return value(`The camera was ${eye} m high. ${what[0]!.toUpperCase()}${what.slice(1)} is supposed to stand ${f} pixels below the horizon. How many pixels high must it be?`, (f * tall) / eye, `From the horizon down to the ground there are always ${eye} m, here ${f} pixels. So one meter is ${f / eye} pixels, times ${tall} is ${(f * tall) / eye}.`);
};
const strokes: Maker = (r) => {
  const [p, n, a] = one(r, [[10, 2, 19], [20, 2, 36], [50, 2, 75], [50, 3, 87.5], [20, 3, 48.8], [10, 3, 27.1], [30, 2, 51], [40, 2, 64]] as const);
  return value(`A brush covers ${p}% with each stroke. How many percent are covered after ${n} strokes at the same place?`, a, `What remains: ${Array.from({ length: n }, () => (100 - p) / 100).join(' · ')} = ${two(Math.pow(1 - p / 100, n))}. So ${a}% are covered.`);
};

/* -------------------------------------------------------- pictures with a mistake in them */

interface Odd {
  shadow?: number;
  tall?: number;
  light?: number;
  cold?: boolean;
  sharp?: boolean;
}
/** A street in the evening, the sun is at the left. The woman in red was put in afterwards. */
const street = ({ shadow = 1, tall = 1, light = 1, cold = false, sharp = false }: Odd): Block => {
  const man = (x: number, f: number, H: number, c: string, bright: string, s: number, l: number, more = '') => {
    const b = (dx: number, w: number, y: number, h: number, fill: string) => `<rect x="${x + dx * H}" y="${f - y * H}" width="${w * H}" height="${h * H}" rx="${0.05 * H}" fill="${fill}"/>`;
    return `<g>${s ? `<path d="M${x - 0.1 * H} ${f}L${x + s * H * 1.25} ${f + H * 0.3}L${x + s * H * 1.35} ${f + H * 0.2}L${x + 0.1 * H} ${f - 2}Z" fill="#4a3f5e" opacity=".5"/><ellipse cx="${x}" cy="${f}" rx="${0.16 * H}" ry="${0.03 * H}" fill="#2c2440" opacity=".6"/>` : ''}<g ${more}>${b(-0.09, 0.08, 0.46, 0.46, '#33303f')}${b(0.01, 0.08, 0.46, 0.46, '#2a2735')}${b(-0.13, 0.26, 0.83, 0.42, c)}${b(l > 0 ? -0.13 : 0.02, 0.11, 0.83, 0.42, bright)}<circle cx="${x}" cy="${f - 0.92 * H}" r="${0.078 * H}" fill="#b98258"/><path d="M${x} ${f - H}a${0.08 * H} ${0.08 * H} 0 0 1 ${0.08 * H} ${0.09 * H}h${-0.16 * H}a${0.08 * H} ${0.08 * H} 0 0 1 ${0.08 * H} ${-0.09 * H}" fill="#221a1c"/></g></g>`;
  };
  const H = 92;
  return picture(
    `<svg viewBox="0 0 280 176"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa9cf"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8b98a"/><stop offset="1" stop-color="#b3946a"/></linearGradient></defs><rect width="280" height="${H}" fill="url(#a)"/><circle cx="34" cy="50" r="13" fill="#fff3c9"/><rect y="${H}" width="280" height="${176 - H}" fill="url(#b)"/><path d="M206 ${H + 26}V26h62v${H}z" fill="#a8795c"/><path d="M206 ${H + 26}V26h20v${H}z" fill="#dba878"/><path d="M206 ${H + 26}h62l24 14h-52z" fill="#4a3f5e" opacity=".5"/>${[34, 56, 78].map((y) => `<rect x="236" y="${y}" width="9" height="12" fill="#5d4550"/><rect x="252" y="${y}" width="9" height="12" fill="#5d4550"/>`).join('')}${man(70, H + 22, 22, '#5d6f86', '#c6b390', 1, 1)}${man(168, H + 34, 34, '#6b7c58', '#cdbb84', 1, 1)}${man(116, H + 58, 58 * tall, cold ? '#a51d4a' : '#a8302c', cold ? '#d86a9c' : '#ef8a55', shadow, light, `style="filter:${cold ? 'hue-rotate(-8deg) saturate(1.1)' : 'none'} ${sharp ? 'contrast(2.8) saturate(1.7) brightness(.86)' : ''}"`)}</svg>`,
    'body{padding:0}svg{display:block;width:100%}',
    172,
  );
};
const GHOST = picture(
  '<div><b></b></div><div class="c"><b></b></div><div class="c d"><b></b></div><p>nothing</p><p>contact shadow</p><p>and cast shadow</p>',
  'body{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 8px;padding:9px;font:600 12.5px system-ui;text-align:center;color:#1c2440}div{position:relative;height:96px;border-radius:7px;background:linear-gradient(#e9e3d6 58%,#d2c7b1 58%)}b{position:absolute;left:50%;top:26px;width:36px;height:46px;margin-left:-18px;background:linear-gradient(90deg,#e58a4f,#a8432a);border-radius:5px;z-index:2}.c:before{content:"";position:absolute;left:50%;top:67px;width:44px;height:9px;margin-left:-21px;border-radius:50%;background:#3b2f3e;filter:blur(2.5px)}.d:after{content:"";position:absolute;left:50%;top:60px;width:52px;height:17px;margin-left:8px;background:linear-gradient(90deg,#3b2f3ea8,#3b2f3e00);transform:skewX(-38deg);filter:blur(1.5px)}p{margin:0}',
  142,
);

export const MM2A = [
  lesson(
    'Smart objects',
    'build a picture in which everything can still be changed, scaled and exchanged next month',
    [
      note(
        'Small, and large again',
        rescale,
        'A normal layer consists of pixels, and only of them. Make it smaller, and most are **thrown away**. When you make it large again, the program has to guess.',
        'A **smart object** is a closed box. The original lies inside, untouched. What you see is always calculated anew from it.',
      ),
      sort('Can you take it back next week?', { 'Yes': ['A smart object, made smaller', 'Curves as an adjustment layer', 'A part hidden with a mask', 'A smart filter'], 'No, it is gone': ['A normal layer, made smaller', 'A part removed with the eraser', 'A blur directly on a pixel layer', 'All layers merged into one'] }, 'The four on the left are called **non-destructive**. You know masks and adjustment layers from last term. Smart objects are the third part of it.'),
      note(
        'How to work with them',
        table(['You want to', 'You do'], ['make one', 'right click on the layer, Convert to Smart Object'], ['change what is inside', 'double click on the small picture, change it, **save**, close'], ['exchange everything', 'right click, Replace Contents'], ['get pixels again', 'right click, Rasterize']),
        'Several layers can go into one box: select all of them, then convert. Inside, they are still single layers.',
        key('First make it a smart object, then make it smaller. The other way round, there is nothing left to protect.'),
      ),
      order('The logo of your org goes onto a poster, small, in the corner. Next week it may have to be large.', ['Open the poster', 'Place the logo with its full size', 'See that it is a smart object', 'Now make it small', 'Move it into the corner', 'Save as .psd'], 'With File, Place Embedded, it becomes a smart object by itself. With copy and paste, it does not.'),
      note(
        'One box, many copies',
        'Copy a smart object with `Ctrl` + `J`, and both copies have the **same** content. Change one, and all of them change.',
        list('Ten business cards on one sheet: you type the new phone number **once**', 'The same photo in three sizes', 'A mockup: the design is exchanged, everything else stays'),
        'If a copy is supposed to be independent: right click, **New Smart Object via Copy**.',
      ),
      value('A sheet for printing has 12 table numbers, all copies of the same smart object. The logo in it is replaced. How many times do you have to do it?', 1, 'Double click, exchange, save. But for the same reason, twelve **different** numbers cannot be copies of one box.'),
      note(
        'Inside, or linked?',
        table(['', 'Embedded', 'Linked'], ['Where is the original?', 'in the .psd', 'in a file of its own'], ['The .psd gets', 'large', 'small'], ['If the original changes', 'nothing happens', 'it changes everywhere'], ['If you send the .psd', 'everything is there', 'the other files are missing']),
        'Alone and small: embedded. A team with one logo in forty files: linked.',
      ),
      pick('You send your .psd to the print shop. They call: “There are three gray areas with a question mark.” What has happened?', ['The linked files were not sent along', 'Their Photoshop is too old', 'Smart objects cannot be printed', 'The file is damaged'], 'File, Package puts the .psd and all linked files into one folder. Or you embed them before you send.'),
      note(
        'Smart filters',
        'A filter on a normal layer burns itself in. On a smart object, it stays as a line below the layer:',
        list('Double click on its name: change the numbers, also tomorrow', 'The eye: on and off', 'It has its own **mask**: blur only the background', 'Several filters lie on top of each other, and their order matters'),
        'Even the whole Camera Raw is a filter. So a complete photo development stays open.',
      ),
      pick('A photo is a smart object with a blur on it. Only the background should be blurred. What is the shortest way?', ['Paint with black on the mask of the filter, over the person', 'Cut out the person first', 'Make the blur weaker', 'Erase the person from the layer'], 'White: the filter acts. Black: it does not. The same rule as for every mask.'),
      match('What does Photoshop say, and what does it mean?', { 'You try to paint on it, and nothing works': 'Open the box, and paint inside', 'The logo is not sharp at 300%': 'The original was too small', 'The file has 2 GB': 'Large originals are embedded', 'You have changed the content, but nothing happens': 'You have not saved inside' }, 'A smart object protects pixels, but it does not invent any. More than 100% of the original is guessed here, too. Unless it comes from a vector file: that is always sharp.'),
    ],
    ['A normal layer forgets pixels, a smart object keeps the original.', 'First convert, then make smaller.', 'Copies share their content. Via Copy makes them independent.', 'Linked files have to travel along.', 'Filters on smart objects stay open, and have a mask.'],
    [
      pick('Why does the picture stay sharp when you make a smart object small and large again?', ['It is calculated from the original each time', 'It is a vector', 'It saves twice as many pixels', 'Photoshop sharpens it'], 'The box keeps everything, also what you do not see right now.'),
      pick('You change the content of one of five copies made with `Ctrl` + `J`. What happens?', ['All five change', 'Only this one', 'Only the ones below', 'Photoshop asks'], 'Same box, five windows into it.'),
      pick('What is a smart filter good for?', ['Its numbers can still be changed later', 'It is quicker', 'It chooses the best filter', 'It needs no mask'], 'And it can be switched off, exchanged, and masked.'),
    ],
  ),

  lesson(
    'Blending is arithmetic',
    'calculate what a blending mode does, and choose the right one without trying all 27',
    [
      note(
        'Everything between 0 and 1',
        blend,
        'For blending, black is **0** and white is **1**. Then everything becomes easy. **Multiply** really multiplies. Two numbers below 1 always give a smaller one, so it can only get darker. And times 1 changes nothing: white disappears.',
      ),
      value('Below 0.5, above 0.4, Multiply. What comes out?', 0.2, '0.5 · 0.4 = 0.2. As when you look through two sunglasses.'),
      note(
        'The other way round',
        '**Screen** does the same with the **darkness**: turn both around, multiply, turn it back.',
        said('1 − (1 − a) · (1 − b)'),
        'Like two projectors on the same wall: it can only get lighter. Black changes nothing. That is why fire, stars and lightning are photographed in front of black: set the layer to Screen, and the black is gone, without any cutting out.',
      ),
      value('Below 0.5, above 0.6, Screen.', 0.8, '1 − 0.5 · 0.4 = 0.8.'),
      note(
        'Four families',
        table(['Family', 'Members', 'Does nothing'], ['**Darker**', 'Multiply, Darken, Color Burn', 'white'], ['**Lighter**', 'Screen, Lighten, Linear Dodge', 'black'], ['**Contrast**', 'Overlay, Soft Light, Hard Light', '50% gray'], ['**Color**', 'Hue, Saturation, Color, Luminosity', 'depends']),
        'In the menu, thin lines separate the families. If you know the family, you only have to try three, and not twenty-seven.',
        'The third column is the trick: with the **neutral color**, a whole layer is invisible, and only what you change on it can be seen.',
      ),
      match('Which mode, and why?', { 'A scanned signature on a certificate': 'Multiply: the white paper disappears', 'Sparks, photographed in the dark': 'Screen: the black disappears', 'A texture of old paper over a poster': 'Overlay: light and dark, but no color of its own', 'A gray shirt becomes green': 'Color: the brightness stays' }, 'All four without a single selection.'),
      fillraw(
        'The three most important ones, as code. Every picture program contains these lines.',
        'js',
        "const multiply = (a, b) => a [[*|+|-]] b;\nconst screen = (a, b) => 1 - (1 - a) * ([[1 - b|b|1 + b]]);\nconst overlay = (a, b) => (a [[<|>]] 0.5 ? 2 * a * b : 1 - 2 * (1 - a) * (1 - b));\nfor (const f of [multiply, screen, overlay])\n  console.log(f.name, f(0.2, 0.6).toFixed(2), f(0.8, 0.6).toFixed(2));",
        'Overlay looks at what is **below**: is it dark, then multiply, is it light, then screen. So dark gets darker, light gets lighter, and that is contrast.',
        { out: 'multiply 0.12 0.48\nscreen 0.68 0.92\noverlay 0.24 0.84' },
      ),
      note(
        'Opacity is a mixture',
        'With 30% opacity, you see 30% of the upper one and 70% of the lower one:',
        said('visible = above · α + below\u00a0·\u00a0(1\u00a0−\u00a0α)'),
        'The α, **alpha**, is the most important number of the whole subject. A mask is nothing else than an α for every single pixel. So is the transparent part of a PNG.',
      ),
      value('The upper layer is 200, the lower one 100, opacity 30%. What do you see?', 130, '200 · 0.3 + 100 · 0.7 = 60 + 70 = 130.'),
      note(
        'Brightness and color, separately',
        '**Color** takes the color from above, and the brightness from below. So folds and shadows of the shirt stay. **Luminosity** does the opposite: brightness from above, color from below.',
        'Curves often make skin orange, because they change the color, too. Set the curve to Luminosity, and only the brightness changes.',
        careful('Color cannot do everything: black jeans do not become yellow with it. Yellow with the brightness of black is black. First make them lighter with a curve, then color them.'),
      ),
      pick('You put a red layer with mode Color over a white wall. What do you see?', ['Nearly nothing', 'A red wall', 'A black wall', 'A pink wall'], 'The brightness of white stays, and a color as bright as white is white. Take Multiply for that.'),
      note(
        'Difference finds mistakes',
        '**Difference** calculates the distance of the two. If both are the same: 0, so black.',
        list('Two nearly equal photos: what is black, matches. Move until everything is black', 'Two exports: did the printer change anything?', 'A trick for alignment that is more exact than your eyes'),
        'And with **Blend If** (double click on the layer), a layer disappears by itself where it is too dark or too light. Hold Alt, and pull the small triangle apart: then the border becomes soft.',
      ),
      sort('Which way is the quickest?', { 'A blending mode': ['Put snow, photographed at night, into a street', 'Drawing with pencil onto a wooden table', 'Compare two versions of a logo'], 'A mask': ['Put a person in front of another wall', 'Color only the left half', 'Hide a part of a text behind a tree'] }, 'A mode decides by brightness, a mask by place. Together they can do nearly everything.'),
    ],
    ['Black is 0, white is 1.', 'Multiply: a · b. Darker, white disappears.', 'Screen: 1 − (1 − a)(1 − b). Lighter, black disappears.', 'Overlay is neutral at 50% gray, and makes contrast.', 'Alpha: above · α + below · (1 − α).', 'Color takes the color, Luminosity the brightness.'],
    [
      mixing,
      covering,
      pick('Fireworks on a black background, over a photo of your campus. Which mode?', ['Screen', 'Multiply', 'Overlay', 'Difference'], 'Black is neutral there.'),
      pick('Two layers in the mode Difference show pure black. What does that mean?', ['They are the same', 'Both are black', 'They are opposites', 'One of them is empty'], 'a − a = 0.'),
    ],
  ),

  lesson(
    'Dodge and burn',
    'give a flat picture depth, by painting with light and dark',
    [
      note(
        'Light makes shape',
        ball,
        'You have not drawn anything. You have only changed the **brightness**, and suddenly there is a ball. The brain reads shape from light: what is bright comes towards us, what is dark goes away.',
        'Makeup artists have known this for a long time, and so have painters. In the darkroom, one held the hand under the lamp: less light on the paper, the place stayed lighter. That was called **dodging**. More light: **burning**.',
      ),
      note(
        'Never on the photo itself',
        'The two tools of this name (key `O`) paint directly on the pixels. Better ways:',
        table(['Way', 'How'], ['**Gray layer**', 'new layer, mode Overlay, filled with 50% gray. Paint on it with soft white and soft black'], ['**Two curves**', 'one that makes lighter, one darker. Both masks black. Paint with white where they should act']),
        'The first one is quick to build. The second one is what retouchers take, because each curve can still be made stronger or weaker as a whole.',
      ),
      value('The gray layer in the mode Overlay must not change anything at the beginning. Which value from 0 to 255 does it need, rounded up?', [128, 127.5], 'Half of 255. In the window New Layer there is even a tick for it: “Fill with Overlay-neutral color”.'),
      order('The way with two curves.', ['Curves layer, pull the middle up, call it “light”', 'Second curves layer, pull the middle down, call it “dark”', 'Turn both masks black with `Ctrl` + `I`', 'Soft brush, white, flow 5%', 'Paint on the mask “light” where light belongs', 'Paint on the mask “dark” where shadow belongs', 'Put both into a group, and set its opacity'], 'The last step is the most important one: whoever has painted for an hour does not see any more that it is too much. Take the group down to 60%.'),
      note(
        'Where does light belong?',
        'Do not invent light. **Strengthen** what is there. In a face with light from the front and above:',
        table(['Lighter', 'Darker'], ['middle of the forehead', 'temples, hairline'], ['ridge of the nose', 'sides of the nose'], ['upper cheekbones', 'below the cheekbones'], ['middle of the lower lip', 'below the lower lip'], ['chin', 'below the jaw']),
        'It is the same everywhere: in products, food, buildings. What stands out gets light, what lies deeper gets dark.',
      ),
      sort('A photo of a mug, light from the left. What do you do?', { 'Lighter': ['The left edge of the handle', 'A narrow strip on the left of the mug', 'The front edge of the table'], 'Darker': ['The right side of the mug', 'The table directly below the mug', 'The inside of the mug'] }, 'Look at the picture first, until you know where the lamp was. Only then take the brush.'),
      note(
        'Little, and often',
        'Take a large, soft brush, and a **flow** of 3 to 8%. Each stroke covers only a little of what is still missing:',
        said('After 1 stroke 5%, after 2 strokes 9.75%, after 10 strokes 40%'),
        list('Zoom out! At 300%, everything looks right. At 25%, you see spots', 'Switch the group on and off', 'Go and drink some water. After five minutes, you see what you have done'),
      ),
      value('The brush covers 20% with each stroke. How many percent after two strokes?', 36, 'After the first one, 80% remain. The second one takes 20% of **these**: 16. So 36, not 40.'),
      pick('After an hour, the skin looks dirty: gray and orange spots. What was wrong?', ['Too strong, with a hard brush, and the color has changed along', 'The photo was too large', 'White and black were mixed up', 'Skin cannot be edited'], 'Put the curves into the mode Luminosity, take a larger brush, and half as much flow.'),
      note(
        'First the large, then the small',
        table(['Step', 'What'], ['1', 'the whole picture: a little darker at the edges, so that the eye stays in the middle'], ['2', 'large shapes: the person comes forward, the wall goes back'], ['3', 'small shapes: folds, hair, eyes'], ['4', 'spots that disturb']),
        'Beginners start with number 4, and stop there. But the difference between a photo and a **picture** lies in 1 and 2.',
      ),
      pick('A group photo. The eye goes to a bright window in the background first. What helps?', ['Darken the window, and lighten the faces a little', 'Make the whole photo darker', 'Sharpen the faces a lot', 'Cut off the people next to the window'], 'The eye goes to what is brightest and has the most contrast. You decide what that is.'),
    ],
    ['Light comes forward, dark goes back.', 'A gray layer in Overlay, or two curves with black masks. Never on the photo.', 'Strengthen the light that is there. Do not invent any.', 'Large soft brush, flow around 5%, many strokes.', 'Look at it from far away, and take half of it back.'],
    [
      strokes,
      pick('Why is the gray layer exactly 50% gray?', ['That is neutral in the mode Overlay', 'It is the color of shadows', 'So that you can see it better', 'It saves memory'], 'Lighter than that lightens, darker than that darkens.'),
      pick('What does “dodge” mean?', ['To make lighter', 'To make darker', 'To move aside', 'To blur'], 'In the darkroom, one held something between lamp and paper. Less light on the paper: a lighter picture.'),
    ],
  ),

  lesson(
    'Masks out of the picture itself',
    'make a perfect mask without painting along a single leaf',
    [
      note(
        'The photo knows where the sky is',
        lumask,
        'A picture consists of three gray ones: how much red, how much green, how much blue. The sky is blue, so in the **blue channel** it is nearly white, and the palm tree is dark there. That is already half of a mask. Nobody has to paint around the leaves.',
      ),
      pick('A green tree in front of a blue sky. In which channel is the difference largest?', ['Blue', 'Green', 'Red', 'All the same'], 'Leaves reflect hardly any blue, and the sky a lot of it. Look at all three, and take the one with the most contrast.'),
      order('In Photoshop.', ['Open the panel Channels, and look at all three', 'Copy the channel with the most contrast', '`Ctrl` + `L`: pull black and white together', 'Paint the rest with black and white, with a large brush', '`Ctrl` + click on the copy: it becomes a selection', 'Go to the layers, choose the layer', 'Press on the button for the mask'], 'Copy it, and do not touch the original channel. If you change the blue channel itself, the photo turns yellow.'),
      note(
        'What the levels do',
        'You set two numbers. Everything below the first one becomes **black**, everything above the second one **white**. In between, it stays gray.',
        draw(276, 96, ['<defs><linearGradient id="lm"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><linearGradient id="lm2"><stop offset="0.45" stop-color="#000"/><stop offset="0.7" stop-color="#fff"/></linearGradient></defs>', txt(0, 12, 'before', 't', 'start'), '<rect x="0" y="17" width="276" height="20" rx="3" fill="url(#lm)" class="edge"/>', txt(0, 60, 'after', 't', 'start'), '<rect x="0" y="65" width="276" height="20" rx="3" fill="url(#lm2)" class="edge"/>', line(124, 37, 124, 65), line(193, 37, 193, 65), txt(124, 95, 'black point'), txt(193, 95, 'white point')].join('')),
        'If both are very close together, the edge gets hard and jagged. If they are far apart, everything is half transparent. The gray in between is what makes leaves and hair look real, so leave **some**.',
      ),
      note(
        'Masks out of brightness',
        '`Ctrl` + click on the uppermost channel, RGB: now the picture selects **itself**. Bright places are selected a lot, dark ones a little. Make a curves layer now, and it has a mask that looks like the photo in black and white.',
        list('So the curve acts mainly on the **lights**', 'Turn the mask around with `Ctrl` + `I`: now it acts on the **shadows**', 'No edges anywhere, because the mask is as soft as the photo'),
        'These are **luminosity masks**. Landscape photographers live from them.',
      ),
      value('A pixel has 75% brightness. With a mask for the lights, a curve acts on it with 75%. With how many percent does it act if you turn the mask around?', 25, 'Black becomes white: 100 − 75.'),
      note(
        'Masks can be calculated with',
        'Two masks, and you want the place where **both** are white? Multiply them.',
        table(['You want', 'Calculate', 'Key while clicking'], ['both together', 'add', '`Shift`'], ['one without the other', 'subtract', '`Alt`'], ['only where both are', 'multiply', '`Shift` + `Alt`']),
        'So you can say: the lights, **and** only in the face. Painted roughly, and still exact, because the second mask is exact.',
      ),
      value('At one pixel, mask A is 0.8 and mask B is 0.5. You want only what is in both. What is the new value?', 0.4, '0.8 · 0.5. The same arithmetic as in Multiply, because it **is** the same.'),
      match('What do you take?', { 'Leaves in front of the sky': 'A mask from the blue channel', 'A window that is too bright': 'A mask from the brightness', 'A phone with straight edges': 'A path, or a vector mask', 'A softer transition, over the whole picture': 'A gradient on the mask' }, 'A **vector mask** is a line, not pixels. It stays sharp at every size. Right for products, wrong for hair.'),
      pick('Your mask is finished, but the sky now has a thin blue line around every leaf. What helps first?', ['Pull the white point a little, so that the edge moves inwards', 'Paint every leaf by hand', 'A larger file', 'Blur the whole mask strongly'], 'The line consists of pixels in which leaf and sky were mixed. In the next class, you get rid of the color in them, too.'),
      note(
        'Panels for masks',
        'Double click on a mask, and you find two sliders that hardly anybody knows:',
        list('**Density**: the black becomes gray. The hidden part shines through again, for example 20%', '**Feather**: the edge gets soft, and can be made hard again. Never blur the mask itself, if this does the same'),
        'And a **group** can have a mask, too. Then it holds for everything in it, and the layers keep their own ones.',
      ),
    ],
    ['Look at the three channels, and take the one with the most contrast.', 'Copy the channel, then pull black and white together.', 'Some gray at the edges has to stay.', 'Ctrl + click on RGB: the lights select themselves.', 'Only where both masks are: multiply.'],
    [
      pick('Why do you copy the channel before you change it?', ['Otherwise the colors of the photo change', 'It would be deleted', 'Copies are sharper', 'Because only copies can be masks'], 'The channel is not a tool. It **is** the photo, one third of it.'),
      pick('You set the black point and the white point very close to each other. What does the mask look like?', ['Hard edges, like cut with scissors', 'All gray', 'All white', 'Softer than before'], 'There is hardly any room for gray.'),
      pick('What does a luminosity mask select?', ['Places by their brightness', 'Only faces', 'Everything that is blue', 'Straight lines'], 'And it is as soft as the picture itself.'),
    ],
  ),

  lesson(
    'Cutting out hair',
    'put a person in front of another background, without a halo and without a helmet',
    [
      note('Three ways, one good one', hair, 'A single hair is thinner than a pixel. In such a pixel, there is a little hair and a little wall, **both at once**. No lasso in the world can separate that. You need a mask that can say: 40%.'),
      note(
        'The best trick comes before the photo',
        'What the photographer does right, you do not have to repair:',
        table(['Do', 'Why'], ['a plain, even background', 'then there is a clear difference'], ['1.5 m or more between person and wall', 'no shadow, and no color from the wall in the hair'], ['background about as bright as the **later** one', 'then the edges fit from the start'], ['soft light from both sides', 'no bright line in the hair']),
        'For the ID pictures of the org, that means: hang up a white sheet. Then there is nothing to cut out at all.',
      ),
      pick('The person will later stand in front of a dark street at night. In front of what do you photograph her?', ['A dark gray wall', 'A white wall', 'A green meadow', 'A window'], 'Then the mixed pixels at the edge are dark, too, and nobody sees them. A white wall gives a halo at night.'),
      order('The normal way in Photoshop.', ['Select, Subject: the program finds the person', 'Select, Select and Mask', 'View: on black, then on white', 'Go over the hair with the Refine Edge brush', 'Output: new layer with mask', 'Put the new background below', 'Repair the rest by hand, on the mask'], 'The first step has become very good, and takes two seconds. The work is in the rest. In Photopea, it is called nearly the same.'),
      note(
        'On black, and on white',
        'A mask can look perfect on gray, and terrible on black. So switch the view, with the key `F` in Select and Mask.',
        list('On black, you see light edges: too much of the old wall', 'On white, you see dark edges and holes', 'The mask alone, in black and white, shows spots in the middle of the body that are not quite white. Those are holes through which one will see the street'),
      ),
      note(
        'The halo, calculated',
        'Dark hair: brightness 0.1. The wall: 0.9. At the edge, each fills half of the pixel, so the photo has 0.5. The mask says correctly: 50%.',
        'Now a black background (0) is put below:',
        said('0.5 · 0.5 + 0 · 0.5 = 0.25'),
        'But it should be 0.1 · 0.5 = **0.05**. The pixel is five times as bright as it should be. That is the halo. The mask was right. The **color** was wrong: it still contains the old wall.',
      ),
      value('Hair 0.2, old wall 1.0, half and half. Which brightness does the photo have there?', 0.6, '0.2 · 0.5 + 1.0 · 0.5 = 0.1 + 0.5 = 0.6.'),
      match('Four ways against the halo.', { 'Decontaminate Colors': 'Takes the old color out of the edge', 'Pull the mask inwards by a pixel': 'Quick, but fine hair gets lost', 'A layer above it, clipped, mode Color': 'You paint hair color over the edge', 'Another background, with a similar brightness': 'The halo stays, but nobody sees it' }, 'The first one is a tick in Select and Mask. The last one is the cleverest, if you are allowed to choose.'),
      note(
        'Hair with a brush',
        'If a corner simply does not work: hide it, and **paint** new hair.',
        steps('New layer above the person', 'Brush with 1 or 2 pixels, color picked from the hair', 'Quick strokes from the head outwards, thinner at the end', 'Some lighter, some darker ones', 'Not too many. Nobody counts them'),
        'That is not cheating. In a montage, everything is allowed that looks right and does not claim anything false.',
      ),
      sort('How hard is it to cut out?', { 'Easy': ['A person with a cap, in front of a white wall', 'A shoe on gray paper', 'Short hair, plain blue sky behind it'], 'Hard': ['Curls in front of a tree', 'A glass of water', 'A veil in the wind', 'Blurred hands in motion'] }, 'Glass and veils are half transparent everywhere, not only at the edge. For them, there is mostly only one honest way: photograph it again.'),
      pick('80 members need a picture for the website, all with the same background. What is the best plan?', ['One afternoon, one white wall, one lamp, everybody stands at the same mark', 'Everybody sends a selfie, and you cut them all out', 'An action that cuts out selfies', 'Blur all backgrounds'], '80 times 15 minutes are 20 hours. The afternoon costs 4, and looks better.'),
    ],
    ['In the pixels at the edge, hair and wall are mixed.', 'Photograph in front of something as bright as the later background.', 'Select Subject, then Select and Mask, then by hand.', 'Look at it on black and on white.', 'The halo comes from the old color, not from the mask.'],
    [
      pick('Why does a hard lasso not work for hair?', ['A hair is thinner than a pixel, so the pixel is only partly hair', 'The lasso is too slow', 'Hair has no color', 'Hair is always blurred'], 'You need values between 0 and 100%.'),
      pick('After cutting out, there is a light edge around dark hair. What is it?', ['Rests of the old, light background', 'A shadow', 'A mistake in the monitor', 'The new background'], 'Take the color out of the edge: Decontaminate Colors.'),
      pick('Where do you put a person whom you have photographed in front of a light wall, if you want little work?', ['In front of a light background', 'In front of the night sky', 'In front of a forest', 'It does not matter'], 'The mixed pixels are light, and nobody notices them there.'),
    ],
  ),

  lesson(
    'Light and shadow',
    'read from a photo where the lamp was, and paint a shadow that holds things on the ground',
    [
      note(
        'What holds things down',
        GHOST,
        'Without a shadow, a thing floats. There are three kinds:',
        list('**Contact shadow**: thin, very dark, directly below it. The most important one', '**Cast shadow**: falls away from the light, gets lighter and softer', '**Form shadow**: on the thing itself, on the side away from the light'),
        key('If you have time for only one shadow, take the contact shadow.'),
      ),
      note('Move the lamp', lamp, 'Two rules, and you can calculate every shadow. **Low lamp, long shadow.** And: **a large lamp makes soft edges**, because behind the edge, a part of the lamp can still be seen.'),
      value('A lamp hangs 80 cm high, 100 cm away. The box is 30 cm high. How long is its shadow, in cm? height · distance / (lamp − height)', 60, '30 · 100 / (80 − 30) = 3000 / 50 = 60.'),
      sort('Which shadow does it make?', { 'Hard edges': ['The sun on a clear day', 'The flash of a phone', 'A bare light bulb, far away'], 'Soft edges': ['A gray sky', 'A window with a white curtain', 'A large lamp close to the face'] }, 'It is not the strength that counts, but how **large** the lamp looks from there. The sun is huge, but so far away that it looks as small as a pea at arm’s length. Clouds make the whole sky into one lamp.'),
      note(
        'A shadow gets softer on the way',
        'Hold your hand just above the table: a hard shadow. Lift it: the edge gets softer and softer. So in a long cast shadow, the edge is **sharp at the feet, and blurred at the head**.',
        'That is why the ready-made drop shadow looks wrong for people: it is equally soft everywhere, and lies on a wall behind them, not on the floor.',
      ),
      order('A real cast shadow in Photoshop.', ['Copy the layer with the person, and call it “shadow”', 'Fill it with a dark color', 'Move it below the person', 'Transform, Distort: lay it flat on the floor, away from the light', 'Mode Multiply, opacity around 50%', 'Gradient on its mask: weaker towards the head', 'Blur, more at the head than at the feet', 'A second, small shadow directly below the shoes'], 'The last one is the contact shadow. Without it, all the work before was for nothing.'),
      note(
        'Shadows have a color',
        'In the shadow, the sun is missing. But the **blue sky** still shines there. So shadows outside are bluish. Inside, they have the color of the walls. In the light of a street lamp, they are violet or green.',
        'Pure black does not exist outside. Take the color from a shadow that is **already in the photo**, with the pipette, and paint with that.',
      ),
      pick('You put a chair onto a sunny beach. Which color does its shadow get?', ['A dark, slightly blue tone, taken from the shadow of the palm tree', 'Black with 50%', 'Dark yellow, because of the sand', 'Gray'], 'The nearest shadow in the same photo is always the best teacher.'),
      note(
        'Twice as far: a quarter',
        'The light of a lamp spreads out. At twice the distance, it has to cover four times the area. So only a **quarter** arrives. Three times as far: a ninth.',
        table(['Distance', 'Light'], ['1 m', '100%'], ['2 m', '25%'], ['3 m', '11%'], ['4 m', '6%']),
        'That explains many photos: with the flash in the club, the friend is white and the room is black. And it helps you: put somebody **near** a lamp, and the background gets dark by itself.',
      ),
      value('A lamp gives 1,600 lux at 1 meter. How many lux at 4 meters?', 100, '4 · 4 = 16, and 1,600 / 16 = 100.'),
      match('What do you see, and what does it tell you?', { 'One small white point in each eye': 'One small lamp, near the camera', 'The shadow of the nose points to the lower right': 'The light comes from the upper left', 'No shadow at all, all colors dull': 'A gray day', 'Two shadows on the floor': 'Two lamps' }, 'The eyes are the best place to look: the lamps are reflected in them. Portrait photographers read each other’s pictures like that.'),
      note(
        'What the surroundings give back',
        list('A red shirt makes the chin red. Every bright thing is a **small lamp**', 'On a wet or shining floor, there is a reflection: upside down, exactly below the feet, a little darker, a little blurred', 'Looking through a lot of air, everything gets lighter and bluer: mountains far away are never dark'),
        'If you put something in, give it a little of the color of its neighbors. A soft brush with 10% is enough.',
      ),
    ],
    ['Contact shadow first, then the cast shadow.', 'Low lamp, long shadow. Large lamp, soft edge.', 'Sharp at the feet, blurred at the head.', 'Shadows are not black. Take the color from the photo.', 'Twice as far, a quarter of the light.'],
    [
      shade,
      farther,
      pick('Why does a person float although you have used Drop Shadow?', ['It lies on a wall behind her, and there is no contact shadow', 'It is too dark', 'Drop Shadow is only for text in Canva', 'The person is too small'], 'It is made for paper on paper: cards, buttons, letters.'),
      pick('When does a lamp make soft shadows?', ['When it looks large from there', 'When it is strong', 'When it is yellow', 'When it hangs high'], 'A window with a curtain, close to the face: the softest light that costs nothing.'),
    ],
  ),

  lesson(
    'Perspective',
    'find the horizon in a photo, and give everything the right size',
    [
      note(
        'The horizon is your eye',
        eyeline,
        'The horizon in a photo always lies as high as the **camera** was. If you stand and photograph people of your height, the horizon goes through all their heads, near and far. If you sit, it goes through their chests.',
        key('From the horizon down to the ground is always the height of the camera. With that, you can measure everything.'),
      ),
      value('The camera was at 1.5 m. A man stands so that his feet are 150 pixels below the horizon. He is 1.8 m tall. How many pixels high must he be?', 180, '150 pixels are 1.5 m, so 100 pixels are 1 m. 1.8 · 100 = 180. His head is 30 pixels above the horizon.'),
      note(
        'And if there is no horizon?',
        draw(
          276,
          122,
          [
            '<path d="M0 14L122 54V66L0 118Z" class="g"/><path d="M276 6L154 54V66L276 120Z" class="a"/>',
            ...[0.25, 0.5, 0.75].map((t) => `<path d="M0 ${14 + 104 * t}L122 ${54 + 12 * t}" class="l n"/><path d="M276 ${6 + 114 * t}L154 ${54 + 12 * t}" class="l n"/>`),
            '<path d="M122 54L138 59.4M122 66L138 59.4M154 54L138 59.4M154 66L138 59.4" class="cr n"/><path d="M0 59.4H276" class="cr n dash"/><circle cx="138" cy="59.4" r="4.5" class="r"/>',
            line(138, 22, 138, 52),
            txt(138, 14, 'vanishing point', 'b'),
          ].join(''),
          'A street between two rows of houses. The dashed line is the horizon',
        ),
        'In a room or a street, extend lines that are **parallel** in reality: window sills, tiles, edges of tables. They meet in one point, and it lies on the horizon. Two lines are enough.',
      ),
      pick('You extend the edges of a table to the back, and they meet far **below** the horizon of the room. What does that mean?', ['The table is not from this photo', 'The table is large', 'The horizon is always lower inside', 'Tables have a horizon of their own'], 'All horizontal lines of one photo meet on **one** horizon. That is the best test for a montage. Or the table has slanting legs.'),
      note(
        'One, two or three points',
        table(['You look', 'Points'], ['straight at a wall, down a hall', '**one**: only the depth runs together'], ['at the corner of a house', '**two**: left and right'], ['up at a skyscraper', '**three**: now the vertical lines run together, too']),
        'The third one is what disturbs in photos of buildings: they fall backwards. Hold the camera straight, or repair it: Camera Raw, Geometry, Auto.',
      ),
      note(
        'Where is the middle?',
        draw(276, 124, ['<path d="M20 12L250 44V84L20 114Z" class="s"/>', line(20, 12, 250, 44), line(250, 44, 250, 84), line(250, 84, 20, 114), line(20, 114, 20, 12), '<path d="M20 12L250 84M20 114L250 44" class="ca n"/>', '<path d="M182 34.5V93" class="cr n"/>', '<path d="M135 28V99" class="ck n dash"/>', txt(135, 120, 'half on paper'), txt(188, 112, 'the middle', 'b', 'start')].join(''), 'A wall that runs to the back'),
        'The middle of a wall that runs away is **not** in the middle of the picture. Draw the two diagonals: where they cross, there it is. So a window, a door, a poster gets to the right place.',
        'That is also why you should not simply make a poster narrower. Everything in it has to get smaller towards the back.',
      ),
      order('You hang a poster on a wall in a photo.', ['Make the poster a smart object', 'Edit, Transform, Distort', 'Pull the four corners to four places on the wall', 'Compare with the lines of a window or of bricks', 'Mode Multiply, if the wall has structure', 'Adjust brightness and color', 'A thin shadow at the lower edge'], 'Four corners are enough: from them, the program calculates where every other point goes. And since it is a smart object, the next poster is there in ten seconds.'),
      match('Which tool?', { 'A poster on a flat wall': 'Distort', 'A label around a bottle': 'Warp', 'A tablecloth over an edge': 'Perspective Warp, with two planes', 'A wall with tiles becomes longer': 'Vanishing Point' }, 'Vanishing Point is under Filter. It is old, looks old, and still nothing else is as good for floors and walls.'),
      note(
        'The lens tells the distance',
        'Near and with a wide lens (24 mm), noses get big, and the background is far away. From far away with a long lens (85 mm), faces look calm, and the mountain behind them seems close.',
        'So a selfie does not fit into a landscape that was taken with a long lens. Nobody can say why, but **everybody** sees that something is wrong.',
      ),
      pick('For a montage, you take the photo of a friend yourself. What do you have to know about the background first?', ['How high the camera was, where the light came from, which lens', 'Which phone it was', 'Which format it has', 'How many megapixels it has'], 'Then you photograph your friend from the same height, in the same light. That saves hours.'),
      value('On a photo, the horizon goes exactly through the belt of all adults, about 1 meter high. How many centimeters above the ground was the camera?', 100, 'As high as what it cuts. Somebody was kneeling, or held the phone low.'),
    ],
    ['The horizon is as high as the camera.', 'It cuts all things of the same height at the same place.', 'Parallel lines meet on the horizon.', 'The middle of a wall: where the diagonals cross.', 'Same height, same light, same lens.'],
    [
      inView,
      pick('In a photo, the horizon goes through the heads of all people standing. How high was the camera?', ['As high as their heads', 'On the ground', 'On a balcony', 'One cannot know'], 'The person with the camera was standing, too.'),
      pick('Where do the lines meet that are parallel to each other on the floor?', ['On the horizon', 'In the middle of the picture', 'At the lower edge', 'Nowhere'], 'In the vanishing point.'),
    ],
  ),

  lesson(
    'Compositing: one world out of many photos',
    'put things from different photos together so that nobody asks',
    [
      note('Make it belong', fitin, 'Four things were wrong, and each of them alone gives it away. Most people cannot say what disturbs them. They only say: “Is that Photoshop?”'),
      note(
        'The five questions',
        steps('**Perspective**: same horizon, right size?', '**Light**: from the same side, equally hard?', '**Color**: equally warm?', '**Contrast**: how dark is the darkest, how light the lightest place?', '**Sharpness**: equally sharp, and the same grain?'),
        'In this order. If number 1 is wrong, no color in the world will help. Then you need another photo.',
      ),
      sort('What can be repaired, and what needs another photo?', { 'Can be repaired': ['Too blue', 'Too much contrast', 'Too sharp', 'Light from the wrong side, face symmetrical'], 'Take another photo': ['Taken from above, the background from below', 'Hard sun on the face, the background is a gray day', 'Much too small, 200 pixels'] }, 'If the light only comes from the wrong side, **flip** the picture. But look for letters, watches and shirt buttons.'),
      note(
        'Black and white first',
        'Colors distract. Put a layer on top that turns everything gray, with the mode Color and black. Now adjust only the **brightness**: the darkest place of the new thing has to be as dark as the darkest place in its surroundings.',
        list('Things **far away** have no real black: a lot of air lies in between', 'Things **near** have black and full contrast'),
        'Then take the gray away, and do the colors. Each one is easy, both at once is difficult.',
      ),
      pick('You put a boat far out into the sea. It looks as if it were glued on. Its shadows are pure black. What do you do?', ['Lift the black: curves, pull the lower left end up', 'Make it darker', 'Sharpen it', 'Give it a border'], 'Between you and the boat, there are two kilometers of bright air.'),
      note(
        'The thread that holds everything together',
        'At the very end, some layers go over **everything**, over background and new things together:',
        table(['Layer', 'What for'], ['one common color', 'a warm orange in Soft Light, 15%'], ['one common curve', 'the same black for all'], ['one common **grain**', 'some noise. Hides that one photo was cleaner'], ['one common sharpness', 'sharpen only at the very end']),
        'It is like a coat of varnish over a table that was made of five pieces of wood.',
      ),
      order('What comes after what?', ['Decide about the background', 'Look for photos that fit in perspective and light', 'Cut out, and place roughly', 'Correct the size, with the horizon', 'Match the brightness, in gray', 'Match the colors', 'Paint contact shadow and cast shadow', 'Color, curve and grain over everything'], 'Many begin with a beautiful cutout, spend three hours on the hair, and then notice that the light does not fit.'),
      note(
        'Buttons that do it by themselves',
        'Since 2025, Photoshop has **Harmonize**: it calculates light, color and a shadow for what you have put in. Since the end of 2026, there is **Relight**, which moves the lamp afterwards.',
        'They are good for a first draft. But they do not know what you want, and they often change faces. So you still have to **see** whether it is right. That is what this class is for.',
        careful('Both send the picture to a server. Photos of other people, ID pictures, papers of clients do not belong there without asking.'),
      ),
      pick('A button has harmonized everything. What do you look at first?', ['Whether the shadow falls to the same side as the others', 'How long it took', 'Whether the file got larger', 'Which model was used'], 'And then the face. If the person is not herself any more, it is worthless.'),
      note(
        'Where it ends',
        'A montage for a film poster: everybody knows that it is one. But the same technique can put a person at a place where she has never been.',
        list('**News, documentation, evidence**: nothing is put in, nothing is taken out', '**Advertising**: the product must be what one gets', '**Real people**: only if they know it and agree', 'If somebody could take it for a photo: **say so**, in the caption'),
      ),
      sort('All right, or not?', { 'All right': ['A dragon over the campus, for the film night', 'Your own face on an astronaut', 'A sofa in an empty room, “sample picture”'], 'Not all right': ['More people at the rally than there were', 'A classmate at a party, without asking', 'A scratch on the used phone removed, in the ad'] }, 'The question is not whether it was edited. The question is whether somebody **believes something false** afterwards, and loses something by it.'),
    ],
    ['Perspective, light, color, contrast, sharpness. In this order.', 'Match the brightness in gray, then the colors.', 'What is far away has no real black.', 'One color, one curve, one grain over everything.', 'The program does a draft. Whether it is right, you have to see.'],
    [
      pick('What do you check first in a montage?', ['Perspective and size', 'The grain', 'The colors', 'The edges of the hair'], 'Because it is the only thing that you can hardly repair.'),
      pick('Why does one put a little noise over the whole montage at the end?', ['All parts get the same surface', 'It looks old', 'The file gets smaller', 'It makes everything sharper'], 'One photo was from a good camera, the other from a phone. The grain hides it.'),
      pick('A montage shows the mayor shaking hands with somebody whom he has never met. When is that all right?', ['Practically never', 'If it is done well', 'If there is a watermark', 'On weekends'], 'Somebody will believe it, and pass it on. Without the caption.'),
    ],
  ),

  lab(
    'What is wrong with this picture?',
    'six montages from the same street, and each of them has one mistake',
    note(
      'The street',
      street({}),
      'In the evening, the sun is low, on the left. Two people and a house were there. The woman in red was put in afterwards. Here, everything is right: the size, the shadow, the light on her left side.',
      'Look at it for a while. In the next pictures, one thing is different each time.',
    ),
    pick('What gives it away?', ['Her shadow falls towards the sun', 'She is too tall', 'She is too red', 'Her light side is wrong'], 'All shadows go to the right, away from the sun. Only hers goes to the left.', street({ shadow: -1 })),
    pick('And here?', ['She has no shadow, she floats', 'She is too small', 'The sun is missing', 'She is on the wrong side of the street'], 'The first thing that one feels, and the last thing that beginners do.', street({ shadow: 0 })),
    pick('The third one. Compare where the horizon cuts the others.', ['She is much too tall', 'Her shadow is too long', 'She is too far to the left', 'She stands in the air'], 'The heads of the others lie on the horizon. Hers is far above it: she would be about 2.30 m tall.', street({ tall: 1.45 })),
    pick('The fourth one.', ['The light falls on her from the right', 'The shadow is wrong', 'She is too dark', 'She is too blurred'], 'The shadow is right, but her bright side is on the right, where there is no sun. Flip her.', street({ light: -1 })),
    pick('The fifth one.', ['She looks as if she stood in neon light: too cold', 'She is too small', 'Her shadow is too soft', 'The horizon is slanted'], 'Everything around her is warm and yellow. She was photographed inside, or in the shade.', street({ cold: true })),
    pick('The last one.', ['Too much contrast: her black is blacker than anything else in the street', 'Too little light', 'The wrong shadow', 'She is too tall'], 'The evening light is soft, and there is a lot of air. Pull up the black point of her curve.', street({ sharp: true })),
    order('You get a new montage from a friend, and are supposed to say what you think. In which order do you look?', ['Horizon and size', 'Direction of the light', 'Shadows on the ground', 'Warm or cold', 'Darkest and lightest place', 'Edges and grain'], 'From what is hard to repair to what is easy. If the size is wrong, you do not have to talk about the grain.'),
    value('In this street, the feet of the woman are 58 pixels below the horizon, and she is 58 pixels tall. The camera was at 1.6 m. How tall is she, in meters?', 1.6, 'From the ground to the horizon it is always 1.6 m, and her head is exactly there.'),
    pick('Which sentence helps your friend most?', ['“The light on her comes from the right, but the sun is on the left. Flip her, and it fits.”', '“Looks somehow fake.”', '“Great!”', '“I would have done it differently.”'], 'What, why, and what to do. This is how you talk about work, in every job.'),
  ),
];
