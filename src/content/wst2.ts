/** Web Systems, second half: every screen, JavaScript, data from elsewhere, and going online. */
import { careful, fillraw, fillweb, flow, graph, int, key, lab, lesson, list, match, note, one, order, pick, picture, project, raw, sort, steps, table, tryit, value, web, type Maker } from './types.ts';

const js: Maker = (r) => {
  const [src, out, why] = one(r, [
    ['const a = "5" + 3;\nconsole.log(a);', '53', 'With a text, + puts together.'],
    ['const a = "5" * 3;\nconsole.log(a);', '15', 'With *, the text is turned into a number.'],
    ['const a = Number("5") + 3;\nconsole.log(a);', '8', 'Turned into a number first, then added.'],
    ['const list = [3, 1, 2];\nconsole.log(list.length);', '3', 'Three things are in it.'],
    ['const list = [4, 7, 9];\nconsole.log(list.filter((x) => x > 5).length);', '2', '7 and 9 are bigger than 5.'],
    ['const p = { name: "Ana", age: 19 };\nconsole.log(p.age + 1);', '20', 'p.age is 19.'],
  ] as const);
  return value('What does it print?', out, why, raw('js', src));
};
const clampAt: Maker = (r) => {
  const [lo, hi] = [one(r, [16, 18, 20]), one(r, [32, 36, 40])];
  const w = int(r, 2, 14) * 100;
  const mid = w * 0.04;
  const v = Math.min(hi, Math.max(lo, mid));
  return value(`\`font-size: clamp(${lo}px, 4vw, ${hi}px)\`. The window is ${w} px wide. How many px does the text get?`, v, `4vw are ${w} × 0.04 = ${mid}. ${mid < lo ? `That is less than ${lo}, so ${lo}` : mid > hi ? `That is more than ${hi}, so ${hi}` : 'That lies in between, so it stays'}.`);
};

export const WST2 = [
  lesson(
    'For every screen',
    'build one page that works on a phone, a laptop and a TV',
    [
      note(
        'Most of them hold a phone',
        'In the Philippines, most people open your page on a phone. Often a cheap one, often with little load. So you do **not** build for your laptop and squeeze it together at the end. You begin with the small one: **mobile first**.',
        'A page is flexible by itself, as long as you do not break it. What breaks it:',
        list('fixed widths: `width: 900px`', 'fixed heights for text', 'forgetting the line with `viewport` in the head'),
        table(['Instead of', 'Take'], ['`width: 900px`', '`max-width: 900px`'], ['`height: 200px`', '`min-height: 200px`'], ['pictures at full size', '`max-width: 100%`']),
      ),
      fillweb('The picture should never be wider than its place.', 'css', `img {
  [[max-width|width]]: [[100%|900px]];
  height: auto;
}`, 'As big as it is, but at most as wide as its place. height: auto keeps the proportions.', { html: '<img src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'900\' height=\'300\'%3E%3Crect width=\'900\' height=\'300\' fill=\'teal\'/%3E%3C/svg%3E" alt="A wide teal box">', h: 120 }),
      note(
        'From here on, different',
        'With a **media query** you say: these rules only count from a certain width on.',
        raw('css', `/* for everybody, so for the phone */
.page { display: grid; gap: 16px }

/* from 700 px on: two columns */
@media (min-width: 700px) {
  .page { grid-template-columns: 220px 1fr }
}`),
        picture('<div class="two"><figure><div class="ph"><i></i><i class="m"></i><i></i></div><figcaption>phone</figcaption></figure><figure><div class="lp"><i></i><i class="m"></i><i class="w"></i></div><figcaption>from 700 px</figcaption></figure></div>', `* { box-sizing: border-box } .two { display: flex; gap: 18px; align-items: end } figure { margin: 0; text-align: center; font-size: 13px }
.ph { width: 74px; height: 130px; border: 3px solid #1c2336; border-radius: 10px; padding: 5px; display: grid; gap: 4px; grid-template-rows: 20px 1fr 18px }
.lp { width: 160px; height: 104px; border: 3px solid #1c2336; border-radius: 6px; padding: 5px; display: grid; gap: 4px; grid-template: 1fr 14px / 42px 1fr }
i { background: #a9c6f5; border-radius: 3px } .m { background: #23408f } .w { grid-column: 1 / -1 }`, 180),
        key('First the phone, without any query. Then `min-width` for the bigger ones.'),
        'Where do you put the border? Not at “iPhone 15”, there are a thousand devices. Pull the window wider until it looks stupid. **There** it goes.',
      ),
      pick('Why min-width and not max-width?', ['The simple version is for everybody, and the big ones get something added', 'max-width is forbidden', 'It is shorter', 'Phones cannot do max-width'], 'And an old phone does not have to work through rules that it does not need.'),
      note(
        'Without any query: clamp',
        '`clamp(smallest, wish, biggest)` grows with the window, but within limits:',
        web('<h1>Karinderya</h1>', `h1 {
  font-size: clamp(24px, 8vw, 64px);
  margin: 0;
}`),
        'On the phone 24 or a bit more, on the laptop at most 64. Together with `auto-fit` in the grid and `flex-wrap`, you often do not need a single media query.',
      ),
      value('`clamp(20px, 5vw, 48px)`, the window is 600 px wide. How many px?', 30, '5vw are 5% of 600 = 30. That lies between 20 and 48.'),
      note(
        'Fingers are thick',
        list('Everything to tap: at least **44 × 44 px**', 'There is no hover on the phone. What only appears with the mouse does not exist there', 'Important things at the bottom, where the thumb is', '`font-size` of input fields at least 16 px, otherwise the iPhone zooms in when you tap'),
        'And **data**: a page with 8 MB costs somebody with prepaid load real money. Make pictures as small as they are shown:',
        raw('html', `<img src="menu-800.webp"
     srcset="menu-400.webp 400w, menu-800.webp 800w"
     sizes="(min-width: 700px) 400px, 100vw"
     alt="Our menu" loading="lazy">`),
        'So the phone takes the small one. `loading="lazy"`: only load it when somebody scrolls there.',
      ),
      note(
        'And at night',
        raw('css', `:root { --paper: white; --ink: #222 }

@media (prefers-color-scheme: dark) {
  :root { --paper: #14161d; --ink: #e8eaf2 }
}
body { background: var(--paper); color: var(--ink) }`),
        'Whoever has switched on the dark mode in the phone gets the dark version. Two variables, done. If you have worked with variables from the beginning, that is.',
        'And for people who get dizzy from movement: `prefers-reduced-motion`. Then switch off your animations.',
      ),
      sort('Does it survive a small phone?', { Survives: ['max-width: 100%', 'grid with auto-fit', 'min-height: 200px'], Breaks: ['width: 1200px', 'a table with nine columns', 'a menu that only opens with hover'] }, 'Wide tables: let the **table** scroll sideways, not the whole page.'),
      order('You build a new page.', ['The content, in a good order', 'The version for the phone', 'Make the window wider until it looks stupid', 'A media query for exactly that width', 'Test on a real phone, outside in the sun'], 'The sun is the best tester for contrast.'),
    ],
    ['Mobile first, then min-width.', 'max-width and min-height instead of fixed sizes.', 'clamp(smallest, wish, biggest).', 'Targets of at least 44 px, no hover, small pictures.', 'prefers-color-scheme for the dark mode.'],
    [clampAt, clampAt, pick('What does `@media (min-width: 800px)` mean?', ['Only for windows of 800 px and wider', 'Only for windows up to 800 px', 'The page gets 800 px wide', 'Only for printing'], 'So the rules for the big ones stand in it.'), pick('How big should a button be at least, for a finger?', ['44 × 44 px', '10 × 10 px', '20 × 20 px', '100 × 100 px'], 'About as big as a fingertip.')],
  ),

  lesson(
    'JavaScript, the first hour',
    'read and write simple JavaScript, coming from the language that you know',
    [
      note(
        'The only one that lives in the browser',
        'You already know how to program. JavaScript is one more dialect, and the only one that every browser speaks. (Java and JavaScript are related like car and carpet.)',
        raw('js', `const name = "Ana";
let count = 3;
count = count + 1;
console.log(\`\${name} has \${count} mangoes\`);`, { out: 'Ana has 4 mangoes' }),
        list('**const**: stays. Take it always, if you can', '**let**: may change', '**var**: old, leave it alone', 'Texts in **backticks** can hold values: `${ … }`'),
        'The types belong to the **values**, not to the names. Nobody stops you from putting a text into a variable where a number was. TypeScript was invented against that.',
      ),
      fillraw('The price never changes, the total does. Say so.', 'js', `[[const|let|var]] price = 35;
[[let|const]] total = 0;
total += price * 2;
console.log(\`Total: [[\${total}|{total}|total]]\`);`, 'What never changes is const. And in a template there is a dollar sign in front of the brace.', { out: 'Total: 70', style: true }),
      note(
        'The three equal signs',
        raw('js', `console.log(5 == "5");
console.log(5 === "5");
console.log("5" + 3);
console.log("5" * 3);`, { out: 'true\nfalse\n53\n15' }),
        '`==` tries to be helpful, and turns types around until they fit. Out of this come the strangest bugs in the world. So always take **`===`**.',
        careful('Everything from an input field is a **text**, also a number. `"5" + 3` is 53. First `Number(field.value)`.'),
      ),
      pick('In two fields there is 10 and 20. Your code writes `a.value + b.value`. What does it show?', ['1020', '30', 'NaN', 'An error'], 'Two texts, put together. With Number(…) it is 30.'),
      note(
        'Functions and decisions',
        raw('js', `function fare(km) {
  if (km <= 4) return 13;
  return 13 + (km - 4) * 2;
}
const twice = (x) => x * 2;

console.log(fare(3), fare(10));
console.log(twice(21));`, { out: '13 25\n42' }),
        'The second one is an **arrow function**: parameters, arrow, result. You will see it everywhere, because functions are constantly being handed over to others here.',
      ),
      note(
        'Lists and objects',
        raw('js', `const menu = [
  { name: "Lugaw", price: 35 },
  { name: "Goto", price: 60 },
  { name: "Egg", price: 15 },
];

console.log(menu.length, menu[0].name);
console.log(menu.filter((d) => d.price < 50).map((d) => d.name));
console.log(menu.reduce((sum, d) => sum + d.price, 0));

for (const dish of menu) console.log(dish.name);`, { out: '3 Lugaw\n[ \'Lugaw\', \'Egg\' ]\n110\nLugaw\nGoto\nEgg' }),
        table(['Method', 'Gives'], ['`filter`', 'only those that fit'], ['`map`', 'something new for each one'], ['`find`', 'the first one that fits, or undefined'], ['`reduce`', 'one value out of all'], ['`push`', 'adds one at the end']),
      ),
      fillraw('The names of all dishes over 30 pesos, as one text.', 'js', `const menu = [
  { name: "Lugaw", price: 35 },
  { name: "Egg", price: 15 },
  { name: "Goto", price: 60 },
];
const names = menu
  .[[filter|map]]((d) => d.price > 30)
  .[[map|filter]]((d) => [[d.name|d.price]]);
console.log(names.join(", "));`, 'First choose, then turn each one into its name, then put them together.', { out: 'Lugaw, Goto' }),
      match('Which method?', { 'Only the ones that are in stock': 'filter', 'Turn each product into a line of HTML': 'map', 'The product with the id 7': 'find', 'The total of the cart': 'reduce' }, 'With filter and map you will write half of your life as a web developer.'),
      note(
        'Nothing, in two versions',
        '`undefined`: nobody has ever put anything there. `null`: somebody has put “nothing” there on purpose. Whoever takes hold of it gets the most frequent error message of the web:',
        raw('txt', `Uncaught TypeError: Cannot read
  properties of undefined (reading 'name')`),
        'Translated: what stands **in front of** `.name` does not exist. Look there, not behind it. And if it really may be missing:',
        raw('js', `const user = {};
console.log(user.address?.city);
console.log(user.address?.city ?? "unknown");`, { out: 'undefined\nunknown' }),
      ),
      pick('“Cannot read properties of null (reading \'value\')” at `document.querySelector("#mail").value`. What is null?', ['The element: there is no #mail on the page', 'The value of the field', 'The document', 'The word mail'], 'Mostly a typing mistake in the id, or the script runs before the page is there.'),
      note('Play', tryit('js', 'Calculate the average price. Then only the dishes under 50 pesos, sorted by price.', `const menu = [
  { name: "Lugaw", price: 35 },
  { name: "Goto", price: 60 },
  { name: "Egg", price: 15 },
];
const sum = menu.reduce((s, d) => s + d.price, 0);
console.log("Together:", sum);`)),
    ],
    ['const, and let if it has to change.', 'Always ===. Fields give texts: Number(…).', '(x) => x * 2 is a function.', 'filter, map, find, reduce.', 'undefined: look at what stands in front of the dot.'],
    [js, js, js, pick('Why do you take === ?', ['It also compares the type, without turning anything around', 'It is faster', 'It looks better', '== does not exist'], '5 == "5" is true, and that is rarely what you want.')],
  ),

  lesson(
    'The page comes alive',
    'find elements, change them, and react to what people do',
    [
      note(
        'The tree in the memory',
        'The browser turns your HTML into a tree of objects: the **DOM**, document object model. JavaScript can look into it and change it. What you see is always the tree, not the file.',
        graph([['b', 'body', 1, 0, 'blue'], ['h', 'h1', 0, 1], ['u', 'ul', 1, 1, 'gold'], ['p', 'p', 2, 1], ['l', 'li', 0.5, 2], ['m', 'li', 1.5, 2]], [['b', 'h', '', 'none'], ['b', 'u', '', 'none'], ['b', 'p', '', 'none'], ['u', 'l', '', 'none'], ['u', 'm', '', 'none']]),
        raw('js', `const title = document.querySelector("h1");
const items = document.querySelectorAll("li");

title.textContent = "Menu for today";
title.classList.add("big");`),
        'In `querySelector` you use the same selectors as in CSS. The one gives the first hit, `querySelectorAll` gives all.',
      ),
      note(
        'When somebody clicks',
        web('<button id="b">Tap me</button>\n<p id="out">0 times</p>', '', { js: `const button = document.querySelector("#b");
const out = document.querySelector("#out");
let count = 0;

button.addEventListener("click", () => {
  count++;
  out.textContent = count + " times";
});`, h: 110 }),
        'Really press it. That is the pattern of all interaction: **find** the element, **wait** for an event, **change** something.',
        table(['Event', 'When'], ['`click`', 'pressed, also with the keyboard'], ['`input`', 'at every letter in a field'], ['`submit`', 'a form is sent'], ['`change`', 'a choice was made'], ['`keydown`', 'a key goes down']),
      ),
      fillweb('Show and hide.', 'js', `const button = document.[[querySelector|find]]("button");
const text = document.querySelector("p");

button.[[addEventListener|when]]("[[click|submit]]", () => {
  text.classList.toggle("gone");
});`, 'toggle puts the class on if it is not there, and takes it off if it is. The look stays in the CSS.', { html: '<button>Show or hide</button><p>Ginger, garlic, patis.</p>', css: '.gone { display: none }', h: 110 }),
      note(
        'Change classes, not styles',
        'You could write `text.style.display = "none"`. But then the look is scattered over your JavaScript. Better: JavaScript says **what** has happened (`gone`, `error`, `open`), CSS says **how it looks**.',
        table(['Call', 'Does'], ['`classList.add("x")`', 'puts it on'], ['`classList.remove("x")`', 'takes it off'], ['`classList.toggle("x")`', 'the other way round'], ['`classList.contains("x")`', 'is it there?']),
      ),
      note(
        'Making new things',
        web('<form><input id="i" placeholder="What do you need?"><button>Add</button></form>\n<ul id="list"></ul>', 'input { font-size: 16px; width: 60% }', { js: `const form = document.querySelector("form");
const field = document.querySelector("#i");
const list = document.querySelector("#list");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (field.value.trim() === "") return;

  const li = document.createElement("li");
  li.textContent = field.value;
  list.append(li);

  field.value = "";
});`, h: 170 }),
        list('Listen to **submit** of the form, not to the click. Then Enter works as well', '`preventDefault()`: otherwise the browser sends the form and loads the page anew', 'createElement, fill, append'),
        careful('Take **textContent**, not `innerHTML`, for everything that people type. With innerHTML, the text is read as HTML. Whoever types in a tag with a script builds it into your page. That is called XSS, and is the SQL injection of the browser.'),
      ),
      pick('A visitor writes `<b>hi</b>` as a comment. You put it on the page with textContent. What do people see?', ['<b>hi</b>, letter by letter, harmless', 'hi in bold', 'Nothing', 'An error'], 'Exactly what you want: text remains text.'),
      order('A new entry in a list.', ['Wait for submit', 'preventDefault', 'Check the input', 'Create the element and fill it', 'Append it to the list', 'Empty the field'], 'And put the cursor back into the field: `field.focus()`. For the one with ten entries.'),
      note(
        'One listener for a hundred buttons',
        'A list with 100 entries, each one with a delete button. 100 listeners? And what about those that are added later? Events rise from the child to the parent, like bubbles in water. So it is enough to listen **at the list**:',
        raw('js', `list.addEventListener("click", (event) => {
  const button = event.target.closest("button.delete");
  if (!button) return;
  button.closest("li").remove();
});`),
        'It is called **event delegation**. `event.target` is what was really hit, `closest` goes upward until something fits.',
      ),
      match('What is it for?', { 'preventDefault()': 'the page is not loaded anew', 'event.target': 'what was really hit', 'closest("li")': 'upward to the surrounding li', 'remove()': 'takes the element out of the tree' }, 'Four words, and you can build a to-do list. That is what we do in the lab.'),
      sort('Which one: textContent or innerHTML?', { textContent: ['The name of a user', 'A comment', 'What came back from a search'], 'innerHTML is okay': ['Fixed HTML that you wrote yourself'] }, 'When in doubt, textContent. There is no doubt with it.'),
    ],
    ['The DOM is the page as a tree of objects.', 'Find, wait for an event, change.', 'Change classes, the look stays in the CSS.', 'submit with preventDefault for forms.', 'textContent for everything that people have typed.'],
    [
      pick('Why do you call `event.preventDefault()` at submit?', ['Otherwise the browser sends the form and loads the page anew', 'Otherwise it is not safe', 'Otherwise the button stays pressed', 'Because of Google'], 'And all your changes would be gone.'),
      pick('What does `document.querySelectorAll(".item")` give?', ['All elements with the class item', 'The first one', 'The number of them', 'Their text'], 'A list, also an empty one if there are none.'),
      pick('What is the danger with innerHTML?', ['Foreign text can bring scripts along (XSS)', 'It is slow', 'It deletes the page', 'It only works in old browsers'], 'So never with something that people have typed.'),
    ],
  ),

  lab(
    'A to-do list',
    'The first real program in the browser. Every web developer in the world has built one',
    note('What it should do', 'Type something in, Enter, it appears in the list. Tap on it: done. The number of open ones stands at the top. And when you close the page, it is still there tomorrow.', picture('<h3>2 left</h3><form><input value="Buy load"><button>Add</button></form><ul><li class="d">Laundry</li><li>Quiz on Friday</li><li>Call Lola</li></ul>', `body { font-size: 16px } h3 { margin: 0 0 8px } input { font-size: 16px; padding: 6px; width: 62% } button { padding: 7px 12px } ul { list-style: none; padding: 0 } li { padding: 9px; border-bottom: 1px solid #c6d1e3 } .d { text-decoration: line-through; color: #757575 }`, 230)),
    note('The idea before the code', 'You could store everything in the DOM: is the text crossed out? But then your data is hidden in the page. Better the other way round:', key('The data is a list of objects. The page is drawn from it. Whenever something changes: change the list, draw anew.'), 'You know this circle from Applications Development. React does exactly the same, only cleverer.'),
    fillraw('The data, and what can happen to it. Without any page, so that it can be tested.', 'js', `let tasks = [];
const add = (text) => { tasks = [...tasks, { text, done: [[false|true]] }]; };
const toggle = (n) => { tasks = tasks.map((t, i) => (i === n ? { ...t, done: [[!t.done|true]] } : t)); };
const left = () => tasks.[[filter|map]]((t) => !t.done).length;

add("Laundry");
add("Quiz on Friday");
toggle(0);
toggle(0);
toggle(1);
console.log(left(), tasks[0]);`, 'A new list each time, with the three dots. And because of !t.done, tapping twice takes it back.', { out: "1 { text: 'Laundry', done: false }" }),
    fillraw('Drawing.', 'js', `function draw() {
  list.replaceChildren(
    ...tasks.map((t, n) => {
      const li = document.[[createElement|querySelector]]("li");
      li.[[textContent|innerHTML]] = t.text;
      li.classList.toggle("done", [[t.done|n]]);
      li.dataset.n = n;
      return li;
    }),
  );
  title.textContent = left() + " left";
}`, 'replaceChildren throws the old ones out and puts the new ones in. dataset.n remembers which one it is.'),
    fillraw('Typing in.', 'js', `form.addEventListener("[[submit|click]]", (event) => {
  event.[[preventDefault|stop]]();
  const text = field.value.[[trim()|length]];
  if (!text) return;
  add(text);
  field.value = "";
  draw();
});`, 'trim takes away blanks at both ends, so that nobody adds an empty line.'),
    fillraw('Tapping, with one listener for all.', 'js', `list.addEventListener("click", (event) => {
  const li = event.target.[[closest|remove]]("li");
  if (!li) return;
  toggle(Number(li.dataset.[[n|text]]));
  [[draw()|reload()]];
});`, 'Values in dataset are always texts, so Number.'),
    note('And tomorrow?', 'The browser has a small drawer for each website: **localStorage**. It stores texts, so you turn the list into JSON.', raw('js', `const save = () => localStorage.setItem("tasks", JSON.stringify(tasks));
const load = () => JSON.parse(localStorage.getItem("tasks") ?? "[]");`), 'This app stores your progress in the same way, by the way, if you use it in the browser.'),
    pick('Why `?? "[]"`?', ['At the first visit there is nothing yet, getItem gives null', 'For more speed', 'It is the password', 'To delete old ones'], 'Without it: JSON.parse(null) gives null, and null.map crashes. On the very first visit, that is, for every new user.'),
    pick('What does **not** belong into localStorage?', ['Passwords and anything secret', 'The list', 'Dark mode on or off', 'The last search'], 'Every script on the page can read it. And whoever clears the browser loses it: it is no backup.'),
    note('All together, and really working', tryit('html', 'Add a button “Delete done”. Then try to make Enter work with an empty field, and see what happens.', `<h3></h3>
<form><input placeholder="What to do?"> <button>Add</button></form>
<ul></ul>
<style>.done { text-decoration: line-through; color: gray } li { padding: 6px }</style>
<script>
const [title, form, field, list] = ["h3", "form", "input", "ul"].map((s) => document.querySelector(s));
let tasks = [{ text: "Laundry", done: true }, { text: "Call Lola", done: false }];
function draw() {
  list.replaceChildren(...tasks.map((t, n) => {
    const li = document.createElement("li");
    li.textContent = t.text;
    li.classList.toggle("done", t.done);
    li.onclick = () => { tasks[n].done = !t.done; draw(); };
    return li;
  }));
  title.textContent = tasks.filter((t) => !t.done).length + " left";
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!field.value.trim()) return;
  tasks.push({ text: field.value.trim(), done: false });
  field.value = "";
  draw();
});
draw();
</script>`)),
    order('Somebody taps on an entry. What happens?', ['The click rises to the list', 'closest finds the li', 'The data is changed', 'draw builds the list anew', 'The number at the top is right as well'], 'You have never written “cross out this line”. You have changed the data, and the rest followed.'),
  ),

  lesson(
    'Getting data',
    'load something from a server, and stay polite while waiting',
    [
      note(
        'Without loading the page anew',
        'In the past, each click loaded a whole new page. Today JavaScript asks for **data** in the background, and changes only one part. The data comes as **JSON**: text that looks like a JavaScript object.',
        raw('json', `{
  "city": "Manila",
  "temperature": 31,
  "rain": true,
  "days": ["Mon", "Tue"]
}`),
        table(['JSON', 'Watch out'], ['names in **double** quotes', 'single ones are an error'], ['no comma after the last one', 'the most frequent mistake'], ['no comments', ''], ['no functions, no dates', 'a date is a text']),
      ),
      pick('Which one is valid JSON?', ['{"name": "Ana", "age": 19}', "{'name': 'Ana'}", '{name: "Ana"}', '{"name": "Ana",}'], 'Double quotes everywhere, no comma at the end.'),
      note(
        'Asking with fetch',
        raw('js', `const answer = await fetch("https://api.example.com/weather?city=Manila");
const data = await answer.json();
console.log(data.temperature);`),
        '**await** means: this takes a while, go on here when it is finished. In the meantime the page is not frozen. You may only use it in a function with `async` in front.',
        flow(['do', 'fetch: the question goes out'], ['do', 'await: the answer arrives (status, headers)'], ['do', 'await answer.json(): the text is read and turned into an object']),
        'So two times await: once for the envelope, once for the letter.',
      ),
      fillraw('Load the menu, and count.', 'js', `const fetch = async (url) => ({ ok: true, json: async () => [{ name: "Lugaw" }, { name: "Goto" }] });

[[async|await]] function load() {
  const answer = [[await|async]] fetch("/menu.json");
  const menu = await answer.[[json()|text]];
  console.log(menu.length + " dishes");
}
await load();`, 'async in front of the function, await in front of everything that takes time. (The first line plays the server here.)', { out: '2 dishes' }),
      note(
        'What everybody forgets',
        '`fetch` does **not** complain about a 404! It only throws an error if there was no answer at all. So you have to look yourself:',
        raw('js', `async function load() {
  show("Loading …");
  try {
    const answer = await fetch("/api/menu");
    if (!answer.ok) throw new Error("Status " + answer.status);
    draw(await answer.json());
  } catch (error) {
    show("That did not work. Try again?");
  }
}`),
        key('Three faces: loading, there, failed. And a button for trying again.'),
        'There is a fourth one: **there, but empty**. “No results for “langka”” is not an error, but it needs a sentence of its own.',
      ),
      pick('The server answers with 500. What does `await fetch(…)` do?', ['It gives an answer with ok = false, without an error', 'It throws an error', 'It gives null', 'It tries again'], 'The server did answer. That what it said was bad news, you have to check yourself.'),
      sort('What does the person see?', { Loading: ['The question is on its way'], 'An error, with “try again”': ['No internet', 'The server says 500'], 'A friendly hint': ['The search found nothing'] }, 'A white page is the worst of all answers.'),
      note(
        'Sending something',
        raw('js', `await fetch("/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ dish: "Lugaw", qty: 2 }),
});`),
        'Without the header the server does not know what it is getting. And without `JSON.stringify` you send the text “[object Object]”. Everybody has done that once.',
      ),
      note(
        'CORS: the famous red line',
        raw('txt', `Access to fetch at
  'https://other.example' from origin
  'https://mine.example' has been
  blocked by CORS policy`),
        'The browser protects people: a page may not simply read the data of **another** website in the name of the visitor. Otherwise any page could read your mailbox. If the other server **allows** it, it says so with a header: `Access-Control-Allow-Origin`.',
        'So you cannot repair it in **your** front end. Either the other server allows it, or your own server asks, and passes it on.',
      ),
      pick('You get a CORS error with the API of a weather service. What can help?', ['Your own server asks the service, and your page asks your server', 'More await', 'Another browser', 'A faster line'], 'CORS is a rule of browsers. Servers among themselves do not have it. And your secret key stays on the server as well.'),
      order('A clean request.', ['Show “loading”', 'fetch with await', 'Check answer.ok', 'json() with await', 'Draw, or say that there is nothing', 'In catch: say what happened, offer a second try'], 'Six steps. In most tutorials there are only two of them.'),
      match('What is wrong?', { '“Unexpected token <”': 'HTML came instead of JSON, mostly an error page', '“[object Object]”': 'JSON.stringify is missing', '“await is only valid in async functions”': 'async in front of the function is missing', '“Failed to fetch”': 'no connection, or CORS' }, 'Save this page. You will need it.'),
    ],
    ['JSON: double quotes, no comma at the end.', 'await for the answer, await for json().', 'fetch does not throw at 404: check answer.ok.', 'Loading, there, empty, failed.', 'CORS is decided by the other server.'],
    [
      pick('What does `JSON.stringify` do?', ['It turns an object into a text', 'It turns a text into an object', 'It checks JSON', 'It sorts'], 'JSON.parse is the way back.'),
      pick('Why do you check `answer.ok`?', ['fetch throws no error at 404 or 500', 'Otherwise it is too fast', 'Because of CORS', 'For the colors'], 'ok is true for everything from 200 to 299.'),
      fillraw('Turn the text into an object, and take out the city.', 'js', `const text = '{"city": "Cebu", "rain": false}';
const data = JSON.[[parse|stringify]](text);
console.log(data.[[city|text]]);`, 'parse reads, stringify writes.', { out: 'Cebu' }),
    ],
  ),

  lesson(
    'For everybody, in practice',
    'build pages that also work with a keyboard, a screen reader and tired eyes',
    [
      note(
        'You have already done most of it',
        'In Social and Professional Issues you learned **why**. Here is **how**. The good news: if you use the right tags, you get 80% for free.',
        table(['You wrote', 'You get for free'], ['`<button>`', 'reachable with Tab, pressed with Enter and Space, announced as a button'], ['`<label for>`', 'the name of the field is read aloud'], ['`<nav>`, `<main>`', 'one can jump there directly'], ['`<h1>`, `<h2>`', 'a table of contents']),
        'And this one gets **nothing** of it: `<div onclick="…">Send</div>`.',
      ),
      note(
        'The five-minute test',
        steps('Put the mouse away. Only **Tab**, Shift + Tab, Enter, Space, Escape. Can you reach and operate everything?', 'Do you always **see** where you are?', 'Zoom to **200%**. Is anything cut off?', 'Look at it in **gray**. Is there information that is only in the color?', 'Switch on the **screen reader**, close your eyes, order something'),
        'You will find ten mistakes. On nearly every page of the world.',
      ),
      order('What happens when somebody presses Tab again and again on a good page?', ['“Skip to content”', 'The links of the menu', 'The first field in the content', 'The button behind it', 'The footer'], 'In the order in which it stands in the HTML. If you turn it around with CSS, the eyes and the keyboard go different ways.'),
      fillweb('The focus has to be visible.', 'css', `button:[[focus-visible|hover]] {
  [[outline|color]]: 3px solid darkorange;
  outline-offset: 2px;
}`, 'focus-visible: only if somebody comes with the keyboard. So the mouse people are not disturbed by it, and there is no reason anymore to remove it.', { html: '<p>Press Tab, if you have a keyboard:</p><button>Order</button>', h: 110 }),
      note(
        'Pictures and icons',
        table(['Situation', 'What to do'], ['photo that says something', '`alt="The team in front of the shop"`'], ['decoration', '`alt=""`'], ['chart', 'alt with the **statement**: “Sales doubled in May”, and the numbers as a table'], ['button only with an icon', '`<button aria-label="Close">✕</button>`']),
        '**aria-label** gives a name to something that has no visible text. But a visible word is better for **everybody**. Nobody knows what the three dots mean, either.',
      ),
      fillweb('Give the button a name.', 'html', `<button [[aria-label|alt]]="[[Delete task|x]]">🗑</button>`, 'Without it, the screen reader says “wastebasket button”, or nothing at all. alt only exists for pictures.', { h: 60 }),
      note(
        'Saying what is happening',
        'You click “Save”, and at the top a green stripe appears: “Saved!” A blind person does not notice it. With **role="status"** it is read aloud as soon as it changes:',
        raw('html', `<p role="status" id="message"></p>

<label for="mail">Email</label>
<input id="mail" aria-describedby="hint" aria-invalid="true">
<p id="hint">There is an @ missing. Like: ana@mail.com</p>`),
        '`aria-describedby` connects the field with the error message. So he hears it when he arrives there, not only at the bottom of the page.',
        careful('The first rule of ARIA: use none, if there is a tag for it. `<div role="button" tabindex="0">` plus key handling plus … is a bad copy of `<button>`.'),
      ),
      sort('Good or bad?', { Good: ['“Wrong format, like 0917 123 4567”', 'A link that says “Menu of June”', 'A video with subtitles'], Bad: ['“Error!” in red at the top', 'A link that says “click here”', 'A headline as a picture'] }, 'Screen reader users let themselves be read a list of all links. “Click here, click here, more, click here.” Good luck.'),
      pick('A pop-up opens. Where must the focus be?', ['In the pop-up, and after closing back where it was', 'It stays below it', 'At the top of the page', 'It does not matter'], 'The tag `<dialog>` with showModal() does that by itself, Escape included. Take it.'),
      note(
        'Movement',
        'Some people get dizzy or sick from big animations. Their device says so:',
        raw('css', `@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important }
}`),
        'One of the very few places where !important is right. And nothing may flash more than three times a second: that can trigger seizures.',
      ),
      match('What do you use?', { 'Button with only a picture of a magnifying glass': 'aria-label', 'Decoration, a swirl': 'alt=""', '“3 results found” appears': 'role="status"', 'A pop-up': '<dialog>' }, 'Four tools for 90% of the cases.'),
    ],
    ['Right tags give you 80% for free.', 'Test: only the keyboard, 200% zoom, gray, screen reader.', 'Never remove the focus frame without a replacement.', 'Icons need a name: aria-label.', 'Best ARIA is no ARIA, if there is a tag.'],
    [
      pick('What does `alt=""` say?', ['This picture is decoration, skip it', 'The description was forgotten', 'The picture is empty', 'An error'], 'If alt is **missing**, the screen reader reads the file name.'),
      pick('Why is `<div onclick>` a bad button?', ['It cannot be reached with the keyboard, and nobody hears that it is one', 'It is too slow', 'It looks bad', 'onclick is forbidden'], 'A real button can do all of that by itself.'),
      pick('What does a good link say?', ['Where it goes, also without the sentence around it', 'Click here', 'More', 'Link'], '“Menu of June (PDF, 200 KB)”.'),
    ],
  ),

  lesson(
    'Online',
    'put a page on the internet, with a name, a lock, and fast',
    [
      note(
        'What you need',
        table(['Thing', 'Is', 'Costs'], ['**Hosting**', 'a computer that is always on, and gives out your files', '0 to a few hundred pesos a month'], ['**Domain**', 'the name: aling-rosa.example', 'about 600 to 1,500 a year'], ['**DNS**', 'the entry that connects both', 'included'], ['**Certificate**', 'the lock, HTTPS', 'free today, by itself']),
        'For a page out of HTML, CSS and JavaScript (a **static** page), services like GitHub Pages, Vercel, Netlify and Cloudflare Pages are free and very good. You connect your GitHub repository, and **every push** is online a minute later.',
      ),
      order('From the laptop to the world.', ['Put the project on GitHub', 'Connect the hosting with the repository', 'It gives you an address, look at it', 'Buy a domain, and enter it there', 'Set the DNS records at the domain seller', 'Wait until the lock appears'], 'An afternoon for the first time, ten minutes for the second.'),
      note(
        'Why HTTPS, even for a menu?',
        list('Nobody in the café Wi-Fi can read along or build something in', 'The browser writes “Not secure” next to pages without it', 'Camera, location and offline mode only work with it'),
        'It says that nobody listens **on the way**. It does not say that the other one is honest. Every scam page has a lock, too.',
      ),
      pick('A page has the lock and is called `gcash-verify.example`. What do you know?', ['Only that the connection is encrypted', 'That it belongs to GCash', 'That it was checked', 'That it is safe'], 'A letter in a sealed envelope can also come from a cheat.'),
      note(
        'Fast',
        'Half of the people leave if a page takes more than three seconds. What takes time is mostly not your code:',
        table(['Problem', 'Cure'], ['photo with 6 MB, straight from the phone', 'shrink it to the width shown, WebP or AVIF: 80 KB'], ['three fonts in six weights', 'one font, two weights'], ['a slideshow library for one picture', 'throw it out'], ['everything at once', '`loading="lazy"`, `<script defer>`'], ['same files at every visit', 'let the browser store them: `Cache-Control`']),
        'In the browser under F12 there is **Lighthouse**: one click, and you get points for speed, accessibility and findability, with suggestions.',
      ),
      value('A photo has 6 MB (6,000 KB). After shrinking it has 80 KB. How many times smaller?', 75, 'And nobody sees a difference on the phone. That is the best hour you can invest into a page.'),
      note(
        'Being found',
        'Search engines read your page like a blind visitor: text and structure. So half of it you have done already.',
        raw('html', `<title>Lugawan ni Aling Rosa, Sampaloc</title>
<meta name="description" content="Lugaw, goto and tokwa't
  baboy, every day from 5 to 10. P. Campa Street.">
<meta property="og:image" content="https://.../lugaw.jpg">
<link rel="icon" href="/icon.svg">`),
        table(['Line', 'Where you see it'], ['title', 'in the tab, and as the blue line at Google'], ['description', 'the two gray lines below it'], ['og:image', 'the picture when somebody sends the link in a chat'], ['icon', 'the small picture in the tab']),
        'Nobody can guarantee you place 1. Whoever promises that wants money.',
      ),
      match('What is missing?', { 'In the chat only a naked link appears': 'og:image', 'The tab shows a gray globe': 'icon', 'Google shows a random sentence': 'description', 'Google shows “Document”': 'title' }, 'Five minutes of work, and most people forget them.'),
      note(
        '“I have changed it, but I still see the old one!”',
        'That is the **cache**. The browser has kept the file. Press Ctrl + F5: load everything anew. But your visitors do not know that. So one puts a number into the name of the file, which changes with the content: `style.9f3c1.css`. Build tools do this by themselves. Then the HTML is always fresh, and everything else may be kept for a year.',
      ),
      pick('After an update, some visitors see new HTML with old CSS, and everything is crooked. What helps?', ['A new file name for each version', 'Asking them to restart the computer', 'More CSS', 'Another domain'], 'A name that has never existed cannot be in any cache.'),
      sort('Static hosting, or do you need a server?', { 'Static is enough': ['Portfolio', 'Menu of a restaurant', 'Documentation'], 'You need a server': ['User accounts', 'Online payment', 'A chat'] }, 'Or a static page that asks somebody else’s service. A contact form, for example, can be done like that.'),
    ],
    ['Hosting, domain, DNS, certificate.', 'A push to GitHub, and it is online.', 'HTTPS protects the way, not from cheats.', 'Mostly the pictures are too big.', 'title, description, og:image, icon.'],
    [
      pick('What connects the domain with your hosting?', ['DNS records', 'The CSS', 'The browser', 'An email'], 'An A record or a CNAME.'),
      pick('What is usually the biggest brake of a page?', ['Pictures that are far too big', 'HTML', 'The title', 'Comments in the code'], 'Shrink, WebP, lazy.'),
      pick('What does the lock in the browser say?', ['The connection is encrypted', 'The shop is honest', 'The page is fast', 'The page belongs to the state'], 'Not more, but also not less.'),
    ],
  ),

  project(
    'Your portfolio',
    'One page about you, from an empty file to the internet. In four years it brings you a job',
    note('What for?', 'Employers look at your work for 30 seconds. A page of your own, fast and tidy, says more than a CV with twelve logos. Plan: who are you, three projects, how to reach you. Nothing else.', picture('<header><b>Ana Reyes</b><nav>Work Contact</nav></header><main><h1>I build things that people understand.</h1><div class="g"><i></i><i></i><i></i></div></main><footer>ana@mail.example</footer>', `* { box-sizing: border-box; margin: 0 } body { font-size: 13px; padding: 14px } header { display: flex; justify-content: space-between } h1 { font-size: 22px; line-height: 1.2; margin: 26px 0 16px } .g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px } i { height: 74px; background: linear-gradient(135deg, #23408f, #a9c6f5); border-radius: 6px } footer { margin-top: 18px; color: #4d5674 }`, 236)),
    order('How do you begin?', ['Write down the texts', 'HTML with the right tags', 'CSS for the phone', 'CSS for big screens', 'Test, then online'], 'Whoever begins with the color has a beautiful empty page after three evenings.'),
    pick('Which headline is best?', ['“I build small tools that save people time.”', '“Welcome to my website!”', '“Passionate, innovative, results-driven developer”', '“Lorem ipsum”'], 'Say what somebody gets from you. “Passionate” everybody is.'),
    fillweb('The structure.', 'html', `<header>
  <strong>Ana Reyes</strong>
  <[[nav|div]]><a href="#work">Work</a> <a href="#contact">Contact</a></[[nav|div]]>
</header>
<[[main|body]]>
  <[[h1|p]]>I build small tools that save people time.</[[h1|p]]>
  <section [[id|class]]="work"><h2>Work</h2></section>
</[[main|body]]>
<footer id="contact">ana@mail.example</footer>`, 'The links with # jump to the place with this id.'),
    fillweb('The top line.', 'css', `header {
  display: [[flex|grid]];
  justify-content: [[space-between|center]];
  gap: 16px;
}
nav a { color: inherit; [[padding|margin]]: 10px }`, 'padding on the links, so that the target for the thumb gets bigger.', { html: '<header><strong>Ana</strong><nav><a href="#">Work</a><a href="#">Contact</a></nav></header>', h: 70 }),
    fillweb('Projects: as many next to each other as fit.', 'css', `.work {
  display: grid;
  grid-template-columns: [[repeat(auto-fit, minmax(120px, 1fr))|1fr 1fr 1fr 1fr]];
  gap: 12px;
}`, 'With four fixed columns, each one would be as narrow as a noodle on the phone.', { html: '<style>article{background:#dfe8f5;padding:12px;border-radius:8px}h3{margin:0 0 4px}p{margin:0;font-size:14px}</style><div class="work"><article><h3>Baon</h3><p>How much is left until Friday?</p></article><article><h3>Lugawan</h3><p>Page for a real shop.</p></article></div>', h: 170 }),
    sort('What do you write about a project?', { 'Yes': ['Which problem did it solve, and for whom?', 'A picture that shows it', 'What was your part in the group', 'A link where one can try it'], 'No': ['A list of 14 technologies without a word about them', '“Still in progress” for two years'] }, 'Three finished ones beat ten begun ones.'),
    fillweb('Big text that fits everywhere.', 'css', `h1 {
  font-size: [[clamp(1.6rem, 6vw, 3.5rem)|56px]];
  line-height: [[1.15|3]];
  max-width: 18ch;
}`, 'Headlines need less line height than text. And 18ch keeps them from becoming a long snake.', { html: '<h1>I build small tools that save people time.</h1>', h: 150 }),
    pick('Your contact: form or address?', ['A mail address as a link. It works without a server', 'A form that sends nothing', 'Only your phone number', 'Nothing, they will find me'], '`<a href="mailto:…">`. A form without a server behind it is a door painted on a wall.'),
    order('Before you publish it.', ['Read all texts aloud, and correct them', 'Only with the keyboard through the page', 'On an old phone, with mobile data', 'Lighthouse: something red?', 'Push'], 'A typing mistake in “attention to detail” has cost people jobs.'),
    pick('A friend says: “It looks so simple.” What do you say?', ['“Thank you.”', '“I will add animations.”', '“I will add a loading screen.”', '“I will add music.”'], 'Simple is what is left when somebody has really thought about it. That was Web Systems. In third year it goes on with JavaScript, in fourth with React.'),
  ),
];
