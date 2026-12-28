/** Multimedia Systems, second half: Photoshop, sound, video, files, and who owns a picture. */
import { draw, plot, rect, timeline, txt } from './draw.ts';
import { fps, jpeg, levels, mask, sound, stack, stamp } from './toys/mm.ts';
import { careful, int, key, lab, lesson, list, match, note, one, order, pick, picture, project, raw, said, sort, steps, table, value, type Maker } from './types.ts';

const wav: Maker = (r) => {
  const [hz, ch] = [one(r, [44100, 48000, 22050]), one(r, [1, 2])];
  const bytes = one(r, [2, 3]);
  return value(`Sound without compression: ${hz.toLocaleString('en')} samples per second, ${bytes * 8} bits, ${ch === 1 ? 'one channel' : 'stereo'}. How many bytes are in one second?`, hz * bytes * ch, `${hz} × ${bytes} bytes${ch === 2 ? ' × 2 channels' : ''} = ${hz * bytes * ch}. 8 bits are one byte.`);
};
const clip: Maker = (r) => {
  const [m, s] = [one(r, [4, 8, 12, 16]), int(r, 2, 12) * 10];
  return value(`A video has ${m} megabits per second and is ${s} seconds long. How many megabytes is the file?`, (m * s) / 8, `${m} × ${s} = ${m * s} megabits. 8 bits are one byte: ${m * s} / 8 = ${(m * s) / 8} MB.`);
};
const cc: Maker = (r) => {
  const [code, q, a, wrong, why] = one(r, [
    ['CC BY', 'May you use it on a T-shirt that you sell?', 'Yes, with the name of the creator', ['No, never', 'Only for school', 'Only without changing it'], 'BY only asks for the name.'],
    ['CC BY-NC', 'May you use it on a T-shirt that you sell?', 'No, NC forbids earning money with it', ['Yes, with the name', 'Yes, without the name', 'Only in black and white'], 'NC means non-commercial.'],
    ['CC BY-ND', 'May you cut out one part and recolor it?', 'No, ND allows no changes', ['Yes, with the name', 'Only if it gets prettier', 'Yes, but not for money'], 'ND means no derivatives.'],
    ['CC BY-SA', 'You change it. Under which license does your version go out?', 'Under the same one', ['Under none', 'Under any you like', 'Under your own copyright only'], 'SA means share alike.'],
    ['CC0', 'What do you have to do?', 'Nothing', ['Name the creator', 'Pay a small fee', 'Ask first'], 'CC0 gives up all rights. Naming the creator is still polite.'],
  ] as const);
  return pick(`A picture has the license **${code}**. ${q}`, [a, ...wrong], why);
};

export const MM1B = [
  lesson(
    'Photoshop: the room and its layers',
    'find your way around, and build a picture so that everything can still be changed tomorrow',
    [
      note(
        'The tool, and what to do without money',
        'Photoshop is the standard for editing pixels. It is rented by the month, and there is a cheaper price for students. In the lab it is probably installed. At home you have other ways, legal ones:',
        table(['Program', 'Good to know'], ['**Photopea**', 'free, runs in the browser, opens .psd, nearly the same menus and shortcuts. The pictures stay on your computer'], ['**GIMP**', 'free and open source, other names for the same things'], ['**Affinity**', 'was bought once, belongs to Canva now and is free'], ['**Krita**', 'free, made for drawing']),
        'Everything in this class works in Photoshop **and** in Photopea. A cracked version often brings a virus along, and it is theft. You do not need it.',
      ),
      note(
        'The room',
        picture('<div class="w"><p>File &nbsp;Edit &nbsp;Image &nbsp;Layer &nbsp;Select</p><q>Options of the tool in your hand</q><b>T<br>o<br>o<br>l<br>s</b><i>Your picture</i><u>Adjustments</u><s>Layers</s></div>', '.w{display:grid;grid-template:26px 28px 74px 100px/34px 1fr 92px;gap:3px;background:#2b2f3a;color:#d7dcea;font:600 12.5px system-ui;padding:5px;border-radius:8px}.w>*{margin:0;display:grid;place-items:center;text-align:center;background:#3c4252;border-radius:4px;text-decoration:none;font-style:normal}p,q{grid-column:1/4;quotes:none}p{place-items:center start!important;padding-left:8px}b{grid-row:3/5;line-height:1.05}i{grid-row:3/5;background:#9cc9e8!important;color:#161d33}s{background:#f2b71f!important;color:#2e2000}', 262),
        'If something is missing, it is in the menu **Window**. If everything is a mess: Window, Workspace, Reset.',
        table(['Key', 'Tool'], ['`V`', 'move'], ['`M`, `L`, `W`', 'select: box, freehand, by color or object'], ['`C`', 'crop'], ['`B`, `E`', 'brush, eraser'], ['`J`, `S`', 'repair, stamp'], ['`T`', 'type'], ['`Z`, and holding `Space`', 'zoom, and pushing the page around']),
      ),
      match('Which key?', { 'You want to cut the edges off': 'C', 'You want to paint': 'B', 'You want to move a layer': 'V', 'You want to push the page around without changing anything': 'Space' }, 'Learn five shortcuts, not fifty. The others come by themselves.'),
      note(
        'Layers: sheets of glass',
        'Imagine sheets of glass on top of each other, with something painted on each of them. You look down from above. That is all.',
        stack,
        key('One thing, one layer. Then you can move the boat without repainting the sea.'),
      ),
      pick('You type a text, and it does not appear. What is the first thing to check?', ['Whether its layer lies behind another one, or is hidden', 'Whether the font is installed', 'Whether the computer is too slow', 'Whether the monitor is on'], 'Then: is the text in the color of the background? These two are nine out of ten cases.'),
      note(
        'Kinds of layers',
        table(['Layer', 'Holds'], ['Pixel layer', 'a photo, or what you paint'], ['Type layer', 'text that can still be changed'], ['Shape', 'a vector: stays sharp'], ['**Adjustment layer**', 'no picture at all, only a change: brighter, warmer'], ['**Smart object**', 'a protected original, for the advanced course'], ['Group', 'a folder for layers']),
        table(['Press', 'And you get'], ['`Ctrl + J`', 'a copy of the layer'], ['`Ctrl + T`', 'size and turning'], ['`Ctrl + G`', 'a group'], ['`Ctrl + Shift + N`', 'a new, empty layer']),
        'And **name** them. “Layer 14 copy 3” is a cry for help. Double click on the name, type, done.',
      ),
      note(
        'Never on the original',
        'The most important habit of all: you never paint on the photo itself. Everything that you do lies on a layer **above** it. If the client says “a bit less”, you turn a slider down. Otherwise you begin again.',
        table(['Destroys', 'Keeps everything'], ['eraser', '**mask**'], ['Image, Adjustments, Levels', '**adjustment layer** Levels'], ['stamp on the photo', 'stamp on an empty layer'], ['making it smaller, then bigger', 'smart object']),
        careful('The list “History” is not a backup. It forgets old steps, and it is empty when you close the file.'),
      ),
      sort('Can it still be taken back next week?', { Yes: ['A Levels adjustment layer', 'A hidden layer', 'Text on a type layer'], No: ['You painted on the photo and saved it as JPG', 'You erased the background, saved and closed'] }, 'This way of working is called non-destructive. Remember the word, it is in job interviews.'),
      note(
        'How layers mix',
        'Each layer has a **blending mode**. Normally it covers what is below. Three others solve most tasks:',
        picture('<div><i></i><b>Normal</b></div><div class="m"><i></i><b>Multiply</b></div><div class="s"><i></i><b>Screen</b></div><div class="o"><i></i><b>Overlay</b></div>', 'body{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:9px}div{position:relative;height:84px;border-radius:7px;overflow:hidden;isolation:isolate;background:linear-gradient(90deg,#17203f,#9cc9e8,#fff)}i{position:absolute;inset:16px 14px 30px;background:#e2734f}b{position:absolute;left:0;right:0;bottom:0;background:#fffe;font:600 13px system-ui;text-align:center;padding:2px}.m i{mix-blend-mode:multiply}.s i{mix-blend-mode:screen}.o i{mix-blend-mode:overlay}', 200),
        table(['Mode', 'Does', 'For'], ['Multiply', 'only makes darker, white disappears', 'shadows, scanned signatures'], ['Screen', 'only makes lighter, black disappears', 'light, fire, stars'], ['Overlay', 'light gets lighter, dark darker', 'texture, contrast']),
      ),
      pick('You have scanned a signature, black on white paper. How do you put it on a colored certificate without the white box?', ['Set its layer to Multiply', 'Set its layer to Screen', 'Paint the certificate white', 'Erase the white by hand, with a small brush'], 'Multiply leaves everything as it is where the layer is white. The black strokes stay.'),
      note(
        'Saving is not exporting',
        table(['File', 'For'], ['**.psd**', 'you. All layers, always keep it'], ['**.jpg**, **.webp**, **.png**', 'the others. One flat picture']),
        'Save the PSD first, then export the flat file. Whoever keeps only the JPG begins from zero when the date of the event moves.',
      ),
      order('Text on a photo for a post. In which order?', ['Open the photo, and set the size', 'Put a dark layer at half opacity over it', 'Write the text on top', 'Save as PSD', 'Export as JPG or PNG'], 'The half-transparent dark layer is the oldest trick for readable text on a restless photo.'),
    ],
    ['Tools left, layers right, options on top.', 'One thing, one layer, with a name.', 'Never on the original: masks, adjustment layers, empty layers.', 'Multiply makes darker, Screen makes lighter, Overlay gives contrast.', 'PSD for you, JPG or PNG for the others.'],
    [pick('In which blending mode does **black** disappear?', ['Screen', 'Multiply', 'Normal', 'None of them'], 'Black is zero light. Adding zero light changes nothing.'), pick('What is in an adjustment layer?', ['Only a change, no picture', 'A copy of the photo', 'The oldest version', 'Text'], 'So it needs hardly any memory, and it can be changed at any time.')],
  ),

  lesson(
    'Selections and masks',
    'change only a part of a picture, and hide things without erasing them',
    [
      note(
        'First say what you mean',
        'If you change something, it goes for the whole layer. Unless you **select** a part. The border of it walks around like ants, and everything outside of it is protected.',
        table(['Tool', 'For'], ['Box, circle `M`', 'windows, doors, plates'], ['Lasso `L`', 'rough shapes, with a steady hand'], ['Object, quick selection `W`', 'you point at it, and the program finds the edge'], ['Select, Subject', 'people and things, with one click'], ['Select and Mask', 'the fine work at hair and fur']),
        table(['Press', 'And'], ['`Shift`', 'add something to it'], ['`Alt`', 'take something away'], ['`Ctrl + Shift + I`', 'turn it around: everything else'], ['`Ctrl + D`', 'let go of it']),
      ),
      match('Which one is the fastest?', { 'The screen of a laptop, seen from the front': 'Box', 'A student in front of a wall': 'Select Subject', 'A bit was forgotten between the arm and the body': 'Alt, and take it away', 'The background instead of the person': 'Turn it around' }, 'You never get a selection perfect at the first try. Everyone adds and takes away.'),
      pick('You paint with the brush, and nothing happens at all. What is a frequent reason?', ['Somewhere far away there still is a small selection', 'The brush is empty', 'The photo is too big', 'Photoshop is offended'], 'You can only paint inside of the ants. Ctrl + D, and it works again. Everybody has fallen for this.'),
      note(
        'The mask',
        'A **layer mask** is a second, gray picture that hangs on a layer. It says **where** the layer can be seen:',
        table(['In the mask', 'The layer is'], ['**white**', 'visible'], ['**black**', 'hidden'], ['**gray**', 'half transparent']),
        mask,
        key('White shows, black hides. And because nothing is erased, you paint white again if you went too far.'),
      ),
      value('How visible is a layer, in percent, where the mask is exactly middle gray?', 50, 'From black (0%) to white (100%). Light gray would be more, dark gray less.'),
      pick('With the eraser you removed a part of an ear, and saved. With a mask you hid a part of an ear, and saved. What is the difference tomorrow?', ['With the mask you paint white, and the ear is back', 'There is none', 'With the eraser you press Ctrl + Z', 'The mask needs less memory'], 'That is the whole reason why professionals hardly ever use the eraser.'),
      note(
        'Working with a mask',
        steps('Choose the layer, click the symbol “Add mask”: a rectangle with a circle in it', 'Look: which of the two small pictures has the frame, the photo or the mask? That is the one you paint on', '`B` for the brush, `D` for black and white, `X` to swap them', '`[` and `]` make the brush smaller and bigger', 'Paint black over what should go'),
        table(['Click on the mask with', 'And you'], ['`Alt`', 'see only the mask, and find holes'], ['`Shift`', 'switch it off for a moment']),
        'Is there already a selection when you add the mask? Then it becomes the mask at once: inside white, outside black. That is the fastest way of all to cut something out.',
      ),
      order('Cut out a shirt for the online shop.', ['Select Subject', 'Repair the selection with Shift and Alt', 'Add a mask', 'Put a colored layer below it, and look at the edges', 'Repair the edges with a small brush'], 'The colored layer shows what you do not see on white: leftover gray corners, and a halo.'),
      note(
        'Hard edge, soft edge',
        'Look at the photo: how sharp is the edge **really**? The mask has to be just as sharp.',
        table(['Edge', 'Brush'], ['A phone, a building', 'hard, 90 to 100%'], ['A shoulder, a cheek', 'a little soft'], ['Smoke, light, blurry things', 'very soft']),
        'A thin light line around the person is called a **halo**: the old background still sticks to the edge. Move the mask in by one or two pixels. In Select and Mask the slider is called “Shift Edge”, for example minus 20%.',
      ),
      note(
        'A picture inside of letters',
        'With a **clipping mask** the lower layer is the cookie cutter for the upper one. Hold `Alt`, and click on the line between the two layers.',
        picture('<b>PALAWAN</b>', 'body{padding:12px;display:grid;place-items:center;background:#fff}b{font:900 47px/1 Arial,sans-serif;letter-spacing:-.04em;background:linear-gradient(#2f74bd 0 34%,#9cc9e8 42%,#fcd89a 50%,#2f86a3 51% 66%,#175a7c 78%,#ecd3a2 79%);-webkit-background-clip:text;background-clip:text;color:#0000}', 92),
        'The same works with adjustment layers: clipped, they change only the one layer below, and not everything.',
      ),
      pick('You want to make only the shirt more colorful, not the whole photo. Which way is the best?', ['An adjustment layer for color, with a mask that shows only the shirt', 'The brush in the color of the shirt', 'Erase everything else', 'More color for the whole photo, then nobody notices'], 'Adjustment plus mask: these two together are half of Photoshop.'),
    ],
    ['Select first, then change.', 'Shift adds, Alt takes away, Ctrl + D lets go.', 'In a mask: white shows, black hides, gray is in between.', 'The edge of the mask is as sharp as the edge in the photo.', 'Clipping mask: the lower layer is the shape for the upper one.'],
    [pick('You paint with black on a mask. What happens to the layer there?', ['It is hidden', 'It becomes black', 'It is deleted for good', 'It becomes darker'], 'Hidden, not deleted. Paint white, and it is back.'), pick('What is a halo?', ['A light line of the old background around the cut-out', 'A lamp in the photo', 'A blending mode', 'Too much sharpness on the skin'], 'Move the mask inwards by one or two pixels.')],
  ),

  lesson(
    'Light and color',
    'read a histogram, and turn a flat, blue photo into one that looks like the day felt',
    [
      note(
        'The histogram',
        'On the left are the dark pixels, on the right the light ones. The higher the hill, the more pixels there are of this brightness.',
        levels,
        'What you just did is called **Levels**. The most common repair in the world, and it takes ten seconds. With `Ctrl + L` it is there, but better take it as an adjustment layer.',
      ),
      match('What does the histogram look like?', { 'A photo in fog, everything is gray': 'Narrow hill in the middle', 'A photo in the night with few lights': 'Big hill at the left', 'A white cup on a white table': 'Big hill at the right', 'The sky is completely burnt out': 'A wall at the right edge' }, 'There is no “right” shape. A photo of the night has to be at the left. Only a wall at the edge means: something is gone for good.'),
      pick('Too dark or too bright: which photo can be saved more easily, if it comes from a phone?', ['The one that is too dark', 'The one that is too bright', 'Both equally well', 'None'], 'In the shadows there is still something hidden, with a bit of noise. What is pure white contains nothing anymore, you can only make it gray.'),
      note(
        'Curves',
        'Curves can do all that Levels can, and more. The line says: this brightness goes in, that one comes out.',
        plot([0, 1], [0, 1], [{ of: (x) => x, as: 'k', dash: true, name: '' }, { of: (x) => x + 0.13 * Math.sin((x - 0.5) * 2 * Math.PI), as: 'a', name: '' }, { of: (x) => x ** 0.62, as: 'g' }], { h: 160, xName: 'before', yName: 'after', cap: 'Dashed: nothing changes. Blue: an S, more contrast. Gold: everything a bit lighter' }),
        list('The line goes **up**: lighter. **Down**: darker', 'An **S**: dark gets darker, light gets lighter. That is contrast', 'Two or three points are enough. A line like a snake looks like a snake'),
      ),
      pick('What does an S-curve do?', ['More contrast', 'More color in the sky', 'It turns the picture around', 'It makes everything darker'], 'Down in the shadows, up in the lights. The middle stays where it is.'),
      note(
        'White balance',
        'Light has a color. Your brain removes it, the camera has to guess. That is why the photo from the classroom is green, and the one from the birthday orange.',
        picture('<div style="background:#ffcf96"><i></i>warm</div><div><i></i>right</div><div style="background:#b9d4ff"><i></i>cold</div>', 'body{display:flex;gap:8px;padding:9px}div{flex:1;background:#f4f4f4;border-radius:7px;height:110px;display:grid;justify-items:center;align-content:end;gap:9px;padding-bottom:8px;font:600 14px system-ui}i{width:54px;height:54px;border-radius:50%;background:#0002;box-shadow:inset 0 0 0 9px #fff5}', 130),
        table(['Light', 'Kelvin', 'Looks'], ['Candle', '1900', 'orange'], ['Old bulb', '2700', 'yellow'], ['Sun at noon', '5500', 'neutral'], ['Shade, clouds', '7000', 'blue']),
        'The trick: find something in the photo that **should** be gray or white. A shirt, a wall, paper. Click on it with the middle eyedropper in Levels. The rest follows.',
      ),
      value('Which light is bluer: one with 2700 or one with 7000 Kelvin? Type the number.', 7000, 'Like a flame: red is the coolest, blue the hottest. Our words “warm” and “cold” are exactly the wrong way around.'),
      note(
        'Color, with a light hand',
        table(['Slider', 'Does'], ['**Saturation**', 'more color for everything, also for the face: people become oranges'], ['**Vibrance**', 'more color only where it is pale, and it spares the skin'], ['**Hue/Saturation**, one color', 'only the green of the grass, for example']),
        key('Turn the slider until you like it. Then take back half. Your eye gets used to everything, that of the others does not.'),
      ),
      sort('Too much, or just right?', { 'Too much': ['The grass glows', 'The teeth are whiter than the paper', 'There is a light line around every mountain'], 'Just right': ['Nobody asks which filter it was', 'The skin looks like skin'] }, 'A good edit is one that nobody notices.'),
      note(
        'The order that saves time',
        steps('**Crop**, and make the horizon straight', '**Brightness**: Levels or Curves', '**White balance**', '**Color**', 'Single places, with a mask: the face a little lighter', 'Retouching, that is the next class', '**Sharpen**, at the very end and only in the final size'),
        'First the whole, then the details. Whoever begins with a pimple repairs it twice.',
      ),
      order('You edit the photos of the graduation. In which order?', ['Crop and straighten', 'Fix the brightness', 'Remove the yellow of the lamps', 'Retouch the single spots', 'Make it small, and sharpen'], 'Sharpening belongs to the size in which it will be seen. For a post that is another one than for a print.'),
      note(
        'RAW, if you have the choice',
        'A camera, and many phones, can save **RAW**: everything that the sensor has seen, with 12 or 14 bits per color instead of 8. The file is five times as big, and it looks boring at first. But dark places can be saved, and the white balance is free to choose afterwards.',
        table(['', 'JPG', 'RAW'], ['Steps per color', '256', '4,096 or more'], ['Right after the photo', 'ready', 'has to be developed'], ['Mistakes', 'stay', 'can be repaired'], ['For', 'chat, snapshots', 'a wedding']),
      ),
    ],
    ['Histogram: dark left, light right. A wall at the edge means lost.', 'Levels: black and white points to the beginning and the end of the hill.', 'An S-curve gives contrast.', 'White balance: find something that should be gray.', 'Like it, then take back half.'],
    [pick('The hill of the histogram is narrow and stands in the middle. How does the photo look?', ['Flat and gray', 'Too dark', 'Too bright', 'Full of contrast'], 'No black, no white. Levels solves it.'), pick('Which slider spares the skin?', ['Vibrance', 'Saturation', 'Sharpness', 'Contrast'], 'It lifts pale colors, and holds back on skin tones.')],
  ),

  lesson(
    'Retouching',
    'remove a power line, a pimple and a tourist, and know when you should not',
    [
      note(
        'Copy, do not paint',
        'Whoever covers a power line with a blue brush gets a blue stripe. The sky is not one blue, it has a gradient and noise. So all repair tools **copy** something real from nearby.',
        table(['Tool', 'Does'], ['**Spot healing** `J`', 'one click, it finds the source itself. For dust and pimples'], ['**Healing brush** `J`', 'you choose the source, it adapts light and color'], ['**Clone stamp** `S`', 'copies one to one. For edges and patterns'], ['**Patch** `J`', 'pull an area over to a good place'], ['**Remove**, content-aware fill', 'guesses what was behind it. For big things']),
      ),
      note(
        'The stamp in your hand',
        stamp,
        list('Hold `Alt` and click: copy from **here**', 'Copy from close by, so that the light is right', 'Take a new source often. Otherwise the same cloud appears three times', 'A soft brush for the sky, a hard one along a roof'),
      ),
      match('Which tool?', { 'Dust on a scanned photo': 'Spot healing', 'A sticker on a brick wall, the lines must fit': 'Clone stamp', 'A stranger in front of an empty beach': 'Remove', 'A wrinkle in the background cloth': 'Patch' }, 'Healing smears where two areas meet. There, along edges, the stamp is better.'),
      pick('After the repair you see the same little cloud four times. What went wrong?', ['You always copied from the same place', 'The brush was too small', 'The photo had too few pixels', 'You used the healing brush'], 'Our eyes find repetition at once. It gives away nearly every retouched photo.'),
      note(
        'On an empty layer',
        steps('Make a new, empty layer above the photo', 'Take the stamp or the healing brush', 'On top, at “Sample”, choose **Current & Below**', 'Repair'),
        'Now all repairs lie on their own sheet of glass. Too much? Turn its opacity to 70%. Wrong? Erase it there. The photo below has never been touched.',
      ),
      order('Remove a cable from the sky, without touching the original.', ['Make a new, empty layer', 'Choose the healing brush, with Current & Below', 'Hold Alt, and click into the sky next to the cable', 'Paint over the cable in short strokes', 'Hide the layer, and compare before and after'], 'If the cable crosses the roof, take the stamp for the last centimeters.'),
      note(
        'Faces',
        'There is a rule among retouchers, and it is a good one: **What is gone in two weeks may go. What belongs to the person stays.** Unless she asks for it.',
        table(['May go', 'Stays'], ['a pimple, a scratch', 'moles, scars, freckles'], ['a crumb on the collar', 'the shape of nose, chin and belly'], ['red eyes from the flash', 'wrinkles, only a bit softer'], ['one loose hair over the eye', 'the color of the skin']),
        'And keep the **pores**. Skin without pores is plastic. That is why nobody blurs a face as a whole.',
        careful('Do not make anybody lighter, thinner or “prettier” without being asked. It tells people that they were wrong before.'),
      ),
      sort('The graduation photo of a classmate. What do you do without asking?', { 'Just do it': ['A pimple on the chin', 'A thread on the toga', 'Dust on the lens'], 'Ask first': ['The scar on the eyebrow', 'The gap between the teeth', 'Slimmer cheeks'] }, 'Some people have waited all their lives to see themselves with this scar in a toga.'),
      note(
        'When does it become a lie?',
        table(['Photo for', 'Allowed'], ['News', 'crop, brightness. Nothing in, nothing out. Photographers have lost their jobs over a cloned puff of smoke'], ['Selling something', 'nice light, yes. Another product than the one in the box, no: misleading advertising is forbidden by the Consumer Act, RA 7394'], ['Evidence, documents', 'nothing at all'], ['Art, a poster', 'anything, as long as nobody takes it for a report']),
        'And real people have a say. Putting somebody into a scene where he never was can hurt him for years. The National Privacy Commission reminded the country in August 2026 that this also holds for pictures out of an AI.',
      ),
      pick('For the school paper: a photo of the rally. There is an ugly trash can in front. What do you do?', ['Crop the photo differently, or leave it in', 'Remove it with the stamp, it is not important', 'Put a plant there', 'Remove it, and write “Photo: school paper”'], 'In a report, the trash can was there. Cropping is a choice, removing is a claim about reality.'),
      note(
        'Three tricks to find your own mistakes',
        list('**Mirror** the picture for a moment. Everything that is wrong jumps out', '**Zoom out** until it is as small as a stamp. Is there a stain that should not be there?', 'Look at it **tomorrow**. After two hours you see nothing anymore'),
        'Work at 100 or 200%. At 800% you repair things that nobody will ever see, and it takes a whole night.',
      ),
    ],
    ['Repair by copying, not by painting.', 'New sources often, or the pattern gives you away.', 'On an empty layer, with Current & Below.', 'Gone in two weeks: may go. Part of the person: stays.', 'In news, nothing goes in and nothing goes out.'],
    [pick('Why does nobody repair with a normal brush in the color of the sky?', ['The sky has a gradient and noise, one color looks like a sticker', 'The brush is too slow', 'It is forbidden', 'The color cannot be measured'], 'So all repair tools copy real texture.'), pick('The edge of a roof was damaged. Which tool?', ['Clone stamp', 'Spot healing', 'Blur', 'Eraser'], 'Healing would mix the sky into the roof.')],
  ),

  lab(
    'Rescue a photo',
    'The only photo of your lola as a young woman is yellow, scratched and torn. The reunion is on Sunday.',
    note(
      'What you have',
      'A photo from 1968, 9 × 9 centimeters. It is yellow. It has dust, a fold across the sky, and a corner is missing. The family wants it as a print of 30 × 30 centimeters.',
      picture('<div><i></i><b></b><u></u><s></s></div>', 'body{background:#cfdcee;display:grid;place-items:center}div{position:relative;width:180px;height:180px;background:linear-gradient(#e3cd9c 60%,#b89a62 60%);clip-path:polygon(0 0,100% 0,100% 80%,82% 100%,0 100%);overflow:hidden}i{position:absolute;left:66px;top:62px;width:48px;height:48px;border-radius:50%;background:#8b6d42}b{position:absolute;left:46px;top:112px;width:88px;height:90px;border-radius:40px 40px 0 0;background:#a4865a}u{position:absolute;left:-10px;top:44px;width:210px;height:2px;background:#fff;transform:rotate(-7deg)}s{position:absolute;inset:0;background:radial-gradient(#fff 1px,transparent 1.6px) 0 0/37px 29px,radial-gradient(#fff9 1px,transparent 1.4px) 11px 17px/23px 41px}', 206),
    ),
    value('9 centimeters are 3.54 inches. You scan with 1200 dpi. How many pixels wide is the scan?', 4248, '3.54 × 1200 = 4248. Old photos have fine detail, so scan them with more than 300.'),
    value('It will be printed 30 centimeters wide, that is 11.8 inches. How many dpi is that with 4248 pixels? A whole number.', 360, '4248 / 11.8 = 360. More than the 300 that you need. That is why you scan with 1200.'),
    pick('Your cousin says: “Just take a photo of the photo with your phone.” When is that good enough?', ['For the group chat. For a big print, scan it', 'Always, phones are better than scanners', 'Never, it destroys the paper', 'Only with flash'], 'With flash you get a white spot in the middle. If you have no scanner: daylight from the side, phone exactly parallel.'),
    order('What do you do first, and what last?', ['Save the scan, and put a copy away', 'Straighten, crop', 'Set black and white with Levels', 'Remove the yellow', 'Repair fold, dust and corner', 'Print a small test'], 'The copy comes first. The original paper goes back into its album, and is not cleaned with a wet cloth.'),
    pick('How do you get rid of the yellow?', ['Click with the gray eyedropper on something that was gray or white, like the collar', 'Make the photo black and white, then nobody sees it', 'Put a blue layer over it at 100%', 'Raise the saturation'], 'Black and white would work, too. But then ask the family: some of them love the yellow.'),
    pick('The fold runs across the sky, and then over the edge of her hair. How do you repair it?', ['In the sky with the healing brush, at the edge of the hair with the stamp', 'Everything with one click of spot healing', 'With a soft gray brush', 'By cropping the photo below the fold'], 'Healing for areas, stamp for edges.'),
    pick('The corner is missing. An AI fills it, and it invents a second person there. What do you do?', ['Reject it, and continue the ground with the stamp', 'Leave it, it looks nice', 'Ask who that is', 'Let it invent the whole family'], 'On Sunday somebody will ask: “Who is that?” A family photo is a document.'),
    pick('Your aunt asks you to make lola’s skin “a little lighter, like in the magazines”. What do you say?', ['I leave her as she was. I only remove the yellow of the paper', 'Of course, how much?', 'I do it, and say nothing', 'Then I make the whole family lighter'], 'You repair the paper, not the person.'),
    sort('What do you hand over on Sunday?', { 'To the family': ['The print', 'A JPG for the group chat', 'The original photo, in its album'], 'Into your archive': ['The untouched scan', 'The PSD with all layers'] }, 'In twenty years, somebody will want it bigger. Be the grandchild who still has the PSD.'),
  ),

  lesson(
    'Sound',
    'record a voice that people like to listen to, and work out how big the file gets',
    [
      note(
        'Air that shakes',
        'Sound is air that is pushed back and forth. How **often** per second is the **frequency**, in hertz: that is how high the tone is. How **strongly** is the **amplitude**: that is how loud it is.',
        table(['Sound', 'Hertz'], ['The lowest that you hear', '20'], ['A deep male voice', 'about 100'], ['A mosquito', 'about 500'], ['The s in “siomai”', '5,000 to 8,000'], ['The highest, at the age of 20', 'about 17,000']),
        'Loudness is measured in **decibels**, and it is counted in jumps: 10 dB more sounds about twice as loud. In a recording program the top is **0 dB**, and everything else is below it: −12, −30, −60.',
      ),
      note(
        'Measuring, 44,100 times per second',
        'The computer cannot store a curve. So it **measures** it, again and again: these are the samples. And it rounds each value to a certain number of steps: these are the bits.',
        sound,
        table(['', 'Too few means'], ['Samples per second', 'the high tones are missing, it sounds dull, like a phone'], ['Bits', 'it hisses and crackles']),
        'To catch a tone, you need more than **two** samples for each of its waves. We hear up to 20,000 hertz, so 44,100 is enough. This is the number of the CD, and films take 48,000.',
      ),
      value('You want to record tones up to 8,000 hertz. How many samples per second must you take at least? (The double.)', 16000, 'This is called the sampling theorem. Old phone lines took 8,000, so they stopped at 4,000 hertz. That is why s and f sound the same there.'),
      value('CD quality: 44,100 samples per second, 2 bytes each, two channels. How many bytes is one second?', 176400, '44,100 × 2 × 2 = 176,400. One minute is about 10 MB, one song about 40.'),
      note(
        'A good recording costs nothing',
        'A bad room cannot be repaired afterwards. So work on the room, not on the program.',
        list('**Close:** one hand between mouth and phone. Twice as far away means four times as much room in it', '**Soft:** a room with beds, curtains and clothes. Not the bathroom, not the empty classroom. In an emergency: under a blanket', '**Past** the microphone, not into it. Otherwise every P is a small explosion', '**Quiet:** fan off, airplane mode on, sari-sari store across the street closed', '**Ten seconds of silence** at the beginning. The program needs it later to know the noise'),
        key('First the distance, then the room, then the microphone. In this order, and money comes last.'),
      ),
      sort('Where do you record the voice for your video?', { Good: ['In the bedroom, between the bed and an open wardrobe', 'In a parked car with closed windows'], Bad: ['In the bathroom, it sounds so big there', 'In the gym', 'On the balcony at five in the afternoon'] }, 'Hard, bare walls throw the sound back. Your ears are used to it, a listener with earphones is not.'),
      note(
        'Too loud is worse than too quiet',
        'Everything above 0 dB is simply cut off. That is called **clipping**, it sounds like a broken speaker, and it cannot be repaired.',
        draw(276, 118, rect(0, 10, 276, 16, 'r') + txt(138, 22, 'above 0: broken', 'w') + rect(0, 28, 276, 34, 'g') + txt(138, 50, 'the loudest places: −12 to −6 dB', 'd') + rect(0, 64, 276, 50, 's') + txt(138, 93, 'normal speaking: around −20 dB', 'b')),
        'Do a test, laugh loudly once, and set the level so that even the laugh stays below −6. If it is too quiet in the end, you raise it afterwards.',
      ),
      pick('In the best sentence of the interview the needle was in the red. What now?', ['Record the sentence again, if you can', 'Make it quieter in the program, then the distortion is gone', 'Take away the noise', 'Convert it into WAV'], 'What has been cut off is gone. Quieter means: a quiet, broken sentence.'),
      note(
        'The five steps afterwards',
        'Free and good: **Audacity**. In video programs you find the same words.',
        steps('**Cut**: remove slips, “ahm”, and long breaks. Leave some, people breathe', '**Noise**: show the program the ten seconds of silence, then let it subtract them. Gently', '**EQ**: take away everything below 80 hertz, there is only rumbling', '**Compressor**: makes quiet places louder and loud ones quieter. So people do not have to reach for the button', '**Loudness**: for the web about **−14 LUFS**, so that you are as loud as the others'),
      ),
      order('In which order do you work on the recording?', ['Cut out the mistakes', 'Remove the noise', 'Take away the rumbling below 80 hertz', 'Compress it', 'Bring it to the final loudness'], 'If you compress first, the noise gets louder, too.'),
      note(
        'Files',
        table(['Format', 'Is', 'For'], ['WAV', 'everything, big', 'recording, editing'], ['FLAC', 'everything, half as big', 'archive'], ['MP3, AAC, Opus', 'throws away what you hardly hear', 'the finished file']),
        'With compressed files you count in **bits per second**. 128 kbit/s are 16 kilobytes per second, about one megabyte per minute.',
      ),
      value('A podcast has 128 kilobits per second and is 30 minutes long. How many kilobytes is it?', 28800, '128 / 8 = 16 KB per second. 30 × 60 = 1800 seconds. 16 × 1800 = 28,800 KB, about 29 MB.'),
    ],
    ['Frequency is how high, amplitude is how loud.', 'Samples: twice the highest tone. 44,100 or 48,000 per second.', 'Close, soft room, past the microphone.', 'Peaks at −12 to −6 dB. Clipping cannot be repaired.', 'Record in WAV, publish as MP3, AAC or Opus.'],
    [wav, pick('What is clipping?', ['The tops of the wave are cut off because it was too loud', 'Cutting out mistakes', 'Noise from a fan', 'A lost connection'], 'It cannot be repaired. Record quieter.'), pick('What helps the most for a better voice recording?', ['Going closer to the microphone', 'A more expensive program', 'A bigger room', 'Speaking louder from the same place'], 'Distance first, it is free.')],
  ),

  lesson(
    'Video',
    'shoot, cut and export a short film that people watch until the end',
    [
      note(
        'Pictures, one after the other',
        fps,
        table(['Name', 'Pixels', 'Megapixels'], ['720p', '1280 × 720', '0.9'], ['**1080p**, Full HD', '1920 × 1080', '2.1'], ['4K', '3840 × 2160', '8.3']),
        'For the phone, 1080p with 30 pictures per second is right. 4K only makes sense if you want to crop later. It fills your memory four times as fast.',
      ),
      value('4K is twice as wide and twice as high as 1080p. How many times as many pixels does it have?', 4, '2 × 2. That is why it also takes about four times as long to export.'),
      note(
        'Why a video is so small',
        raw('txt', `1920 x 1080 pixels x 3 bytes = 6.2 MB
x 30 pictures per second = 187 MB
x 60 seconds             = 11 GB a minute`),
        'On your phone, one minute has about 100 MB. That is one percent. How? A **codec** only stores what **changes**. The wall behind you is stored once, and then the note: “stays like this”.',
        timeline([['Video', [[0, 1, '1', 'r'], [1, 5, 'only changes', 'a'], [5, 6, '1', 'r'], [6, 9, 'changes', 'a']]]], 9, { step: 9, left: 46, cap: '1 is a whole picture, a keyframe. In between stands only what has changed' }),
        table(['Word', 'Is'], ['**Codec**: H.264, H.265, AV1', 'how it is packed'], ['**Container**: MP4, MOV, MKV', 'the box that holds picture, sound and subtitles'], ['**Bit rate**', 'how much data per second. More looks better']),
      ),
      pick('A video of falling confetti looks terrible after the upload, the interview looks fine. Why?', ['With confetti everything changes in each picture, there is nothing to save', 'Confetti is too bright', 'The interview had a better camera', 'Confetti has too many colors for MP4'], 'The bit rate is the same, but there is much more to describe. Rain, water and glitter are the enemies of every codec.'),
      value('A clip has 8 megabits per second and is 90 seconds long. How many megabytes is the file?', 90, '8 × 90 = 720 megabits. Divided by 8 is 90 MB.'),
      note(
        'Filming',
        table(['Shot', 'Shows'], ['**Wide**', 'where are we?'], ['**Medium**', 'who does what?'], ['**Close-up**', 'a face, a hand, a detail: here are the feelings']),
        list('**Light from the front.** Stand so that the window is behind **you**, not behind the speaker', '**Hold it still**, for ten seconds each. Lean on a wall, elbows at your body', '**More details** than you think you need: hands, shoes, the sign at the door. They save you in the cut', '**Turn the phone** once, before the beginning: upright for stories, across for everything else. Not in between', '**Sound:** go close. People forgive a shaky picture, but nobody listens to an echo'),
      ),
      sort('Which shot is it?', { Wide: ['The whole canteen from the door'], Medium: ['The cook from the waist up, stirring'], 'Close-up': ['Steam over a spoon', 'Sweat on a forehead'] }, 'A scene out of three such shots already feels like film. One long shot from the back row feels like a security camera.'),
      note(
        'The cut',
        'You cut for one reason: the next picture tells **more**.',
        list('**Begin late.** Nobody needs “Hello, my name is …, and today I would like to …”. The first three seconds decide', '**Cut in a movement**: the hand reaches for the cup, cut, the cup in close-up. Nobody notices the cut', '**Sound first:** you already hear the next scene before you see it. That pulls people along', '**Throw it out.** If you hesitate whether it is good, it is not', 'Hard cuts. A star that turns into the next scene was funny in 1998'),
      ),
      order('A video of 45 seconds about your org. In which order?', ['The best moment, two seconds long', 'What is this, and who are we?', 'Three things that we do', 'One member says why she has stayed', 'When and where you can join'], 'The best thing comes first. Whoever saves it for the end has nobody left there.'),
      note(
        'Subtitles',
        'On the jeep, many people watch without sound. And deaf people always do. So: subtitles, always.',
        raw('txt', `1
00:00:00,400 --> 00:00:02,900
We were three members
and one electric fan.

2
00:00:03,100 --> 00:00:05,000
Today we are eighty.`, { file: 'org.srt' }),
        list('At most two lines, at most about 40 characters in each', 'At least one second, and long enough to read it aloud', 'White on a dark, half transparent box. Never white alone on a bright sky', 'Programs write them by themselves today. **Read through them.** They turn “siomai” into “show my”'),
      ),
      pick('Which subtitle is right?', ['Two short lines, in the lower third, with a dark box', 'The whole paragraph at once', 'In the middle, over the face', 'Yellow letters on a yellow shirt'], 'Read, look at the face, read. If the text is too long, there is no time for the face.'),
      note(
        'Export',
        table(['Setting', 'Good to begin with'], ['Format', 'MP4 with H.264'], ['Size', '1080 × 1920, or 1920 × 1080'], ['Pictures per second', 'the same as when filming'], ['Bit rate', '8 to 12 megabits per second'], ['Sound', 'AAC, 192 kilobits per second']),
        'The network compresses it once more anyway. So upload the good file, and not the one that has already been through Messenger.',
      ),
    ],
    ['24 pictures per second for film, 30 for the phone, 60 for fast things.', 'A codec stores only what changes. MP4 is the box around it.', 'Megabits × seconds / 8 = megabytes.', 'Wide, medium, close-up. Light from the front, sound from close by.', 'The best moment first, and always subtitles.'],
    [clip, clip, pick('What is MP4?', ['A container for picture, sound and subtitles', 'A codec', 'A resolution', 'A program'], 'Inside there is mostly H.264. The two are mixed up all the time.')],
  ),

  lesson(
    'File formats and sizes',
    'choose the right format, get a photo under 200 KB, and find out what your photos tell about you',
    [
      note(
        'What may be lost?',
        '**Lossless** packing is like folding a shirt: afterwards it is all there again. **Lossy** packing is like telling a story: the important things stay, the rest is made up again.',
        jpeg,
        'JPG cuts the picture into blocks of 8 × 8 pixels, and throws away the finest details in each. In a sky nobody notices. At a hard edge everybody does.',
      ),
      pick('Which file for a screenshot of code?', ['PNG', 'JPG with quality 60', 'GIF', 'MP4'], 'Few colors, hard edges: PNG is sharp here **and** often smaller.'),
      note(
        'The big table',
        table(['Format', 'Lossy?', 'Take it for'], ['**JPG**', 'yes', 'photos, everywhere'], ['**PNG**', 'no', 'screenshots, logos, transparency'], ['**WebP**', 'both', 'websites, about 30% smaller than JPG'], ['**AVIF**', 'both', 'websites, even smaller'], ['**SVG**', 'vector', 'logos, icons'], ['**GIF**', '256 colors', 'nothing anymore, take MP4'], ['**HEIC**', 'yes', 'photos on iPhones, some PCs cannot open it'], ['**PDF**', 'both', 'print, documents'], ['**PSD**', 'no', 'your work file']),
      ),
      sort('Which format?', { JPG: ['A photo of the sunset for an e-mail'], PNG: ['A logo without background, 200 pixels wide', 'A screenshot of the grades'], SVG: ['An icon that has to look good in every size'] }, 'Ask two questions: photo or shapes? Does it need to be transparent?'),
      note(
        'Every time a bit worse',
        'Open a JPG, change something, save it as JPG: it is packed again, and something is lost **again**. After ten rounds it looks like a photo from a fax. The same happens each time somebody forwards a picture in a chat.',
        plot([0, 10], [0, 100], [{ of: [[0, 100], [1, 96], [2, 92], [3, 88], [4, 84], [5, 80], [6, 76], [7, 73], [8, 70], [9, 67], [10, 64]], as: 'r', name: 'JPG' }, { of: [[0, 100], [10, 100]], as: 'a', name: 'PSD, PNG' }], { h: 110, xName: 'times saved', yName: 'quality', xs: [[0, '0'], [5, '5'], [10, '10']], cap: 'Only a sketch. How bad it gets depends on the picture' }),
        key('Work in PSD. Make the JPG once, at the very end.'),
      ),
      note(
        'Small enough for the web',
        'A photo from the phone: 4000 pixels, 4 MB. On the website it is shown 400 pixels wide. With prepaid data, that is ten times too much of somebody else’s money.',
        steps('**Fewer pixels**: twice as many as it is shown wide, because phones have sharp screens. So 800', '**A better format**: WebP or AVIF', '**Less quality**: 75 to 80, and look at the result'),
        raw('txt', `original     4000 px  JPG 95   4,100 KB
step 1        800 px  JPG 95     290 KB
step 2        800 px  WebP 95    200 KB
step 3        800 px  WebP 78     70 KB`),
        'The first step brings the most, by far. A free tool that runs in the browser for all this is called **Squoosh**.',
      ),
      value('A picture is shown 360 pixels wide. For sharp screens you want twice as many. How many pixels wide do you save it?', 720, 'Three times as many would be better on some phones, but hardly anyone sees it.'),
      pick('The website of your org loads for nine seconds. There are six photos with 4 MB each. What brings the most?', ['Fewer pixels per photo', 'A more expensive server', 'PNG instead of JPG', 'A nice loading animation'], '24 MB become less than 1 MB. PNG would make it 100 MB.'),
      note(
        'What the photo tells about you',
        'Next to the picture, the file holds a hidden list, called **EXIF**:',
        raw('txt', `Camera     Phone X, 1/120 s, f/1.8
Date       2027-03-14 07:42:10
GPS        14.5826 N, 120.9787 E
Edited     Photo editor 27`),
        'The camera data are useful for learning. The GPS position is the place where you **live**, if you photographed your new shoes in your room. Big networks remove it when you post. E-mail, cloud links and “send as a file” do not.',
        careful('You sell something online, or you post a photo of a child? Look at the details of the file first, and remove the place. Or switch it off in the camera app: Settings, Location.'),
      ),
      pick('How do you quickly find out where a photo was taken?', ['Look at the details of the file: there may be GPS in the EXIF data', 'It is never possible', 'Only the police can do it', 'By zooming in'], 'With a photo from the web that has no EXIF, there is a second way: reverse image search. You know it from Living in the IT Era.'),
      note(
        'Keep it, find it',
        list('One folder per project: `01_material`, `02_work`, `03_export`', 'Names with date and version, no spaces, no “final”', '**3, 2, 1:** three copies, on two kinds of media, one of them in another place. A drive in the bag next to the laptop is not another place'),
        'The laptop is stolen two weeks before the defense. Every year, in every school. Do not let it be the only copy.',
      ),
    ],
    ['JPG for photos, PNG for edges and transparency, SVG for logos, WebP for the web.', 'Every saving as JPG costs quality.', 'First fewer pixels, then the format, then the quality.', 'EXIF holds camera, date, and sometimes your address.', 'Three copies, two media, one elsewhere.'],
    [pick('Which format has a transparent background?', ['PNG', 'JPG', 'MP3', 'None, that only works in Photoshop'], 'WebP, AVIF and SVG can do it, too. JPG makes white or black out of it.'), pick('What makes a web picture smaller by far?', ['Fewer pixels', 'Another file name', 'Black and white', 'Removing the EXIF data'], 'Half as wide and half as high is a quarter of the pixels.')],
  ),

  lesson(
    'Whose picture is it?',
    'find pictures that you may really use, name the people who made them, and ask those who can be seen',
    [
      note(
        'Google is not a source',
        '“I got it from Google” is like: “I got the bike from the street.” Google only shows where it stands.',
        'In the Philippines, the **Intellectual Property Code** (RA 8293) protects a work from the moment it is made. Nobody has to register anything, and nobody has to write © on it. A text, a drawing or a song is protected for the life of the author and 50 years more. A **photo** for 50 years from the day it was published.',
        list('Not marked does **not** mean free', 'Naming the source does **not** replace permission', 'Not earning money with it does **not** make it allowed'),
      ),
      sort('True or not?', { True: ['A photo is protected as soon as it is taken', 'I may use what I have photographed myself'], 'Not true': ['Without ©, it is free', '“Credits to the owner” is enough', 'If I change 30%, it is mine'] }, 'The 30% rule is a legend. It stands in no law of the world.'),
      note(
        'Free, with conditions',
        '**Creative Commons** are ready-made permissions. The creator chooses one, and you may use the work under these conditions, without asking.',
        table(['Letters', 'Mean'], ['**BY**', 'name the creator'], ['**SA**', 'your version goes out under the same license'], ['**NC**', 'not for making money'], ['**ND**', 'no changes, not even cropping'], ['**CC0**', 'do whatever you want']),
        'They are combined: **CC BY-NC-SA** means name the creator, no money, same license.',
      ),
      match('What do the letters mean?', { BY: 'Name the creator', NC: 'No money with it', ND: 'Do not change it', SA: 'Pass it on under the same terms' }, 'By, non-commercial, no derivatives, share alike.'),
      pick('You want to print a **CC BY-NC** photo on shirts that your org sells for 350 pesos. May you?', ['No, NC forbids earning money with it', 'Yes, with the name of the photographer', 'Yes, an org is not a company', 'Yes, if you change the colors'], 'Selling is selling, also for a good cause. Write to the photographer: many say yes if you ask nicely.'),
      note(
        'How to name somebody',
        'Four things, easy to remember as **TASL**: title, author, source, license.',
        said('“Mayon at Dawn” by Maria Reyes, from example.org/mayon, **CC BY 4.0**, cropped'),
        'If you changed something, say so, like “cropped” here. Put it where it can be seen: below the picture, in the description, or on the last slide.',
      ),
      order('Put the four parts into the usual order.', ['“Jeepney at Night”', 'by Ramon Cruz', 'example.org/jeepney', 'CC BY-SA 4.0'], 'Title, author, source, license.'),
      note(
        'Where to look',
        table(['Place', 'Good to know'], ['Your own phone', 'nobody can take it away from you. And nobody else has it'], ['Openverse, Wikimedia Commons', 'Creative Commons. Look at the license of **each** picture'], ['Unsplash, Pexels, Pixabay', 'free, also for money. But people and logos in them can cause trouble'], ['Canva', 'allowed inside of a design. Not allowed: selling the element alone'], ['Google Images', 'only with Tools, Usage rights. And then check on the page itself']),
        'And the best tip for an org: **take your own photos**. The canteen on a stock photo has never been in the Philippines.',
      ),
      note(
        'The people in the picture',
        'A photo has two sides: the one who took it, and those who are **in** it. A face is personal information, so the Data Privacy Act (RA 10173) counts.',
        list('Portraits: ask first. For an org, let people sign a line on the registration form', 'Children: ask the parents, in writing', 'A crowd at an event: a big sign at the entrance, “We take photos here”, and a place where nobody does', 'Somebody wants to be removed? Do it, today, without a discussion'),
        'And if somebody pays you: by law, the **work** belongs to the client, but the **copyright** stays with you, unless a written contract says something else. So write it down before you begin.',
      ),
      pick('A company pays you 3,000 pesos for a poster, without a contract. Next year they print it on 10,000 shirts. Who has the copyright?', ['You. The poster is theirs, the copyright stayed with you', 'The company, they paid', 'Nobody, there was no contract', 'The print shop'], 'That is what the law says about commissioned work. A good contract answers the question before it comes up: how, where and how long may they use it?'),
      note(
        'Pictures from an AI',
        table(['Question', 'Where it stands'], ['Does it belong to me?', 'often to nobody: in many countries there is no copyright without a human author. Then others may take it, too'], ['May I sell it?', 'read the terms of the tool. The free version often forbids it'], ['Can it still be stolen?', 'yes, if it looks like a certain work or a known character'], ['Do I have to say it?', 'more and more networks ask for it. And your professor does']),
        list('No real people, not even as a joke, without their yes', 'Not “in the style of” a living artist who lives from it', 'Look closely before you print: hands, letters, flags, the number of rays on the sun of our flag'),
      ),
      pick('For the poster of the Independence Day you get a flag out of an AI. What do you check?', ['Whether it is right: eight rays, three stars, blue on top', 'Whether it is beautiful', 'Nothing, an AI knows flags', 'Whether the file is a JPG'], 'Red on top means that the country is at war. Take the official drawing instead, as SVG.'),
    ],
    ['Protected from the first moment, without registration.', 'Credits do not replace permission.', 'BY name, NC no money, ND no changes, SA same license.', 'Title, author, source, license.', 'Ask the people in the picture, too.'],
    [cc, cc, pick('How long is a published photo protected in the Philippines?', ['50 years from publication', '10 years', 'Forever', 'Until it is on Facebook'], 'Other works: the life of the author plus 50 years.')],
  ),

  project(
    'A poster for the org',
    'From the message of the president to the file at the print shop.',
    note(
      'The message',
      said('hii!! 😊 can u make a poster for our film night?? friday nov 14, 6pm, avr 2. we show short films of our members. free popcorn (first 50 only). also the logo of all 6 sponsors pls. need it tmrw, also for ig. make it pop!! thx'),
      'Read it twice. Before you open any program, you need to know: what is the **one** thing?',
    ),
    pick('What is the biggest on this poster?', ['Film Night', 'Free popcorn', 'AVR 2', 'The six sponsors'], 'It says what it is. “Free popcorn” is a good second.'),
    sort('Sort the information.', { 'Big': ['Film Night'], 'Second': ['Fri, Nov 14, 6 pm', 'AVR 2'], 'Small': ['Popcorn for the first 50', 'Six sponsor logos'] }, 'Three levels. The sponsors stand in one row at the bottom, all equally high, in one color.'),
    pick('“Make it pop!!” What do you ask back?', ['Who should come, and which posters did you like last year?', 'Which RGB value do you mean?', 'How much do you pay?', 'Nothing. I add more colors'], 'Nobody means a color with “pop”. They mean: people should look. So find out which people.'),
    note(
      'The sizes',
      'You need two things: a poster in A3 for the hallway, and a post. The poster goes to the shop, the post to Instagram.',
      table(['', 'Poster', 'Post'], ['Size', 'A3, 297 × 420 mm', '1080 × 1350 px'], ['Color', 'ask the shop', 'RGB'], ['Extra', '3 mm bleed', '—'], ['File', 'PDF Print', 'PNG']),
    ),
    value('How many millimeters high do you set up the A3 poster, with 3 mm of bleed on both sides?', 426, '420 + 2 × 3 = 426.'),
    pick('You need a picture for the background. Which one?', ['An own photo: the projector in AVR 2, with dust in the light', 'A scene from a famous movie', 'The first hit for “cinema” on Google', 'The poster of a film festival, mirrored'], 'A photo that you took yourself: no license, no question, and it shows the real place. Movie scenes belong to the studio, even if you mirror them.'),
    order('The work in Photoshop or Photopea.', ['Open the photo, crop it to the format', 'Levels, so that the beam of light glows', 'A dark layer with a soft mask, where the text will stand', 'Export it as a picture, and place it in the layout'], 'Pixels in Photoshop, text and arrangement in Canva or a layout program.'),
    pick('The background is dark blue, `#141A33`. Which color for the title?', ['A warm, light yellow, `#FFE9A8`', 'A strong red, `#C4182F`', 'Dark gray, `#444444`', 'The same blue, a bit lighter'], 'Light on dark, over 14 to 1. And it looks like the light of the projector. Red on dark blue flickers in the eye.'),
    pick('Which two fonts?', ['One wide, heavy sans for the title, and a quiet sans for the rest', 'Four different ones, because it is about art', 'A script font for the time and the place', 'Whatever the template had'], 'If in doubt, one family with two weights.'),
    value('In the hallway, people read the time from 4 meters away. How many centimeters high must these letters be at least?', 2, '400 / 200 = 2 cm. On A3 there is room for that.'),
    pick('A sponsor sends his logo as a JPG with a white box around it. Your background is dark. What do you do?', ['Ask for the SVG or a version in white', 'Leave the white box, he will not notice', 'Remove the white with the magic wand, corners and all', 'Leave out the logo'], 'Sponsors notice **everything** about their logo. And they have the right file, you only have to ask.'),
    match('Last check. Which mistake do you find how?', { 'Typing mistakes': 'Two people read it, who did not write it', 'Too weak hierarchy': 'Three seconds, then turn it around', 'Too small letters': 'Print it once on A4, and hang it up', 'A wrong day of the week': 'Look into the calendar' }, 'November 14 and Friday: do they fit together this year? This mistake is on one of ten posters.'),
    note(
      'Done',
      'Poster and post belong together: same photo, same two fonts, same yellow. The post has a text with date and place for those who cannot see the picture. The PSD and the Canva file are in the folder of the org.',
      steps('PDF Print with crop marks to the shop, with a test print', 'PNG to the one who posts', 'Work files into the folder of the org', 'After the event: what would you do differently? Write down one sentence'),
      key('Make one real poster this month, for a real event. You learn more from the one that hangs on a wall than from ten that you never show to anybody.'),
    ),
  ),
];
