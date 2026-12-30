import { careful, further, key, list, match, note, order, pick, raw, table, value, web, type More } from '../types.ts';

export default {
  1: further([
    note(
      'Status codes',
      table(['Code', 'Means', 'Whose turn'], ['200', 'OK', 'all good'], ['301', 'moved for good', 'follow the new address'], ['404', 'not found', 'the address is wrong'], ['401, 403', 'log in, or not allowed', 'the client'], ['500', 'server error', 'the server']),
      'The first digit tells the family: 2 success, 3 elsewhere, 4 your request, 5 their fault.',
      raw('sh', 'GET /subjects HTTP/1.1\nHost: uni.example\n\nHTTP/1.1 200 OK\nContent-Type: text/html'),
    ),
    match('Code and meaning', { '200': 'OK', '404': 'not found', '500': 'server error', '403': 'forbidden' }, 'The common four.'),
    note(
      'What the browser does next',
      list('reads the HTML and builds a tree of elements', 'fetches the CSS and works out how each element looks', 'lays out boxes and paints them', 'runs JavaScript, which may change the tree'),
      'Open the developer tools: **Elements** shows the tree, **Network** every request with its status and time, **Console** the errors.',
      careful('What you change in Elements changes only your copy. Reload and it is gone.'),
      key('A page is many requests, not one file.'),
    ),
    order('From HTML to picture.', ['Parse the HTML', 'Apply the CSS', 'Lay out the boxes', 'Paint'], 'Structure, style, positions, pixels.'),
  ]),

  2: further([
    note(
      'Regions of a page',
      web('<header><h1>Canteen</h1></header>\n<nav><a href="#">Menu</a> · <a href="#">Hours</a></nav>\n<main>\n  <article><h2>Today</h2><p>Adobo, 60 pesos.</p></article>\n</main>\n<footer><small>Room 101</small></footer>'),
      'These elements look plain, but they **tell what each part is**. A screen reader can jump straight to the main content, and search engines understand the page better than a pile of `div`s.',
    ),
    pick('Which element holds the main content?', ['main', 'div', 'span', 'b'], 'There is one main per page.'),
    note(
      'Forms that work',
      web('<form>\n  <label for="n">Name</label>\n  <input id="n" name="name" required>\n  <label for="e">Email</label>\n  <input id="e" type="email">\n  <button>Send</button>\n</form>'),
      list('every input has a **label** tied by `for` and `id`', 'the right `type` brings the right keyboard on a phone', '`required` lets the browser check first'),
      careful('A placeholder is not a label: it vanishes as soon as one types.'),
    ),
    pick('Which type shows an email keyboard?', ['type="email"', 'type="text"', 'type="mail"', 'type="at"'], 'The browser also checks the shape.'),
  ]),

  4: further([
    note(
      'Make sizes behave',
      web('<div class="card">Card one</div>\n<div class="card">Card two</div>', '* { box-sizing: border-box; }\n.card {\n  width: 200px;\n  padding: 16px;\n  border: 4px solid teal;\n  margin-bottom: 12px;\n}'),
      'With `box-sizing: border-box`, the width includes padding and border: the card is exactly 200 px. Without it, it would be 200 + 32 + 8 = 240 px.',
    ),
    value('Without border-box: width 100px, padding 10px, border 2px. How wide is the box in px?', 124, '100 + 20 + 4.'),
    note(
      'Who wins?',
      table(['Selector', 'Strength'], ['p', 'weak'], ['.price', 'stronger'], ['#total', 'stronger still'], ['style="…"', 'strongest of these']),
      'Equal strength: the rule written **later** wins. Reaching for `!important` usually starts a fight you have to keep winning.',
      list('margin: space outside the border', 'padding: space inside it', 'vertical margins of blocks can merge into one'),
      key('Prefer classes: easy to reuse and to override.'),
    ),
    pick('Which rule wins for a `p` with class note?', ['.note { color: red }', 'p { color: blue }', 'body { color: green }', '* { color: gray }'], 'A class beats an element.'),
  ]),

  5: further([
    note(
      'A small type system',
      web('<h1>Enrollment</h1>\n<p>Bring your ID and the form. The office is open until five in the afternoon.</p>', 'body { font: 100%/1.5 system-ui, sans-serif; }\nh1 { font-size: 1.75rem; line-height: 1.2; }\np { max-width: 34em; color: #222; }'),
      list('body text at 1rem (usually 16 px) or more', 'line height about 1.5', 'lines of 45 to 75 letters', 'two fonts at most'),
      'Using `rem` means a person who enlarged the default text in their browser still gets larger text.',
    ),
    value('The root size is 16px. How many px is 2rem?', 32, '2 × 16.'),
    note(
      'Color that everyone can read',
      table(['Text', 'Minimum contrast'], ['normal', '4.5 : 1'], ['large', '3 : 1']),
      'Light gray on white looks elegant and cannot be read in sunlight. Check with the contrast tool in the developer tools.',
      careful('Never carry a message by color alone. “Fields in red are wrong” fails for someone who cannot tell red from green: add a word or a sign.'),
      key('Variables keep colors consistent: define once, use everywhere.'),
    ),
    pick('A required field is marked only in red. What should be added?', ['A word or symbol', 'A darker red only', 'A blink', 'A smaller font'], 'Not everyone sees the color.'),
  ]),

  7: further([
    note(
      'A gallery that fits any screen',
      web('<div class="g"><b>1</b><b>2</b><b>3</b><b>4</b></div>', '.g {\n  display: grid;\n  gap: 8px;\n  grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));\n}\nb { background: teal; color: white; padding: 24px; }'),
      '`minmax(90px, 1fr)` says: never narrower than 90 px, otherwise share the space. `auto-fit` makes as many columns as fit. No media query needed.',
    ),
    value('A grid is 300px wide, no gap, with `repeat(auto-fit, minmax(100px, 1fr))`. How many columns?', 3, 'Three of 100 px fit.'),
    note(
      'Named areas',
      raw('css', '.page {\n  display: grid;\n  grid-template-columns: 200px 1fr;\n  grid-template-areas:\n    "head head"\n    "side main";\n}\nheader { grid-area: head; }\nnav    { grid-area: side; }\nmain   { grid-area: main; }'),
      'The drawing in quotes **is** the layout. On a phone, give a new drawing with one column inside a media query and the HTML stays unchanged.',
      key('1fr is one share of the space that is left.'),
    ),
    value('A grid is 600px wide with columns `200px 1fr 1fr` and no gap. How wide is one 1fr in px?', 200, '400 left, shared by two.'),
  ]),

  12: further([
    note(
      'Test without a mouse',
      list('press **Tab**: can you reach everything, in a sensible order?', 'can you always **see** where you are?', 'do **Enter** and **Space** work on buttons?', 'zoom to 200%: does anything get cut off?'),
      'A real `button` does all of this for free. A clickable `div` does none of it: no focus, no keyboard, and a screen reader does not say it is a button.',
      careful('Never remove the focus outline without giving something better.'),
    ),
    pick('Which is best for an action?', ['<button>', '<div onclick>', '<span onclick>', '<img onclick>'], 'Keyboard and meaning are built in.'),
    note(
      'Names for things',
      web('<button aria-label="Close">✕</button>\n<img src="" alt="Students lining up at the registrar">\n<p role="status">Saved.</p>'),
      table(['Picture', 'alt'], ['carries information', 'say what it tells'], ['decoration only', 'empty: alt=""'], ['a link', 'say where it goes']),
      'Use ARIA only when plain HTML cannot express it. Wrong ARIA is worse than none.',
      key('Accessibility helps everyone: in glare, with one hand, on a slow phone.'),
    ),
    pick('A purely decorative line image gets…', ['alt=""', 'alt="image"', 'no alt attribute', 'alt="decoration decoration"'], 'Screen readers then skip it.'),
  ]),

  13: further([
    note(
      'From folder to address',
      list('put the code in a repository', 'connect a static host, or copy the files to a server', 'the host builds and publishes them', 'point your domain to it with a DNS record', 'the host issues the HTTPS certificate'),
      table(['DNS record', 'Points a name to'], ['A', 'an IPv4 address'], ['CNAME', 'another name']),
      'Static hosting serves files. If you need your own server code or a database, you need more than that.',
    ),
    pick('Which record points a name to another name?', ['CNAME', 'A', 'MX', 'TXT'], 'An alias.'),
    note(
      'Fast pages',
      list('shrink pictures to the size they are shown', 'use modern formats such as WebP', 'load below-the-screen images later: loading="lazy"', 'load less JavaScript'),
      'Browsers **cache** files. Giving each build a new file name, like `app.3f9a.js`, lets visitors keep old files forever and still get every update.',
      careful('Test on a mid-range phone with mobile data, not only on your laptop on school Wi-Fi.'),
      key('Pictures are usually the heaviest part of a page.'),
    ),
    value('Four photos of 2,000 KB are each shrunk to 200 KB. How many KB are saved in total?', 7200, '4 × 1,800.'),
  ]),
} satisfies More;
