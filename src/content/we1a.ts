/** Web Programming, first part: components, conditions, props, state. Every app in here really runs, see src/box. */
import { boxes, careful, fillreact, graph, key, lesson, list, match, note, one, order, pick, raw, react, shows, sort, table, tryreact, value, type Maker } from './types.ts';

const attribute: Maker = (r) => {
  const [html, jsx, wrong, why] = one(r, [
    ['class="big"', 'className="big"', ['class="big"', 'cssClass="big"', 'style="big"'], '`class` is a word of JavaScript, so JSX says `className`.'],
    ['onclick="save()"', 'onClick={saveIt}', ['onClick="saveIt"', 'onclick={saveIt}', 'onClick={saveIt()}'], 'A capital C, curly brackets, and the function itself, not its result.'],
    ['<br>', '<br />', ['<br>', '</br>', '<br></>'], 'In JSX everything has to be closed, also tags that have nothing inside.'],
    ['for="email"', 'htmlFor="email"', ['for="email"', 'labelFor="email"', 'to="email"'], '`for` is a loop in JavaScript, so JSX says `htmlFor`.'],
    ['style="font-size: 20px"', 'style={{ fontSize: 20 }}', ['style="fontSize: 20"', 'style={{ font-size: 20 }}', 'style={fontSize: 20}'], 'An object in curly brackets. Names in camelCase, and a number means pixels.'],
  ] as const);
  return pick(`In HTML it is \`${html}\`. And in JSX?`, [`\`${jsx}\``, ...wrong.map((x) => `\`${x}\``)], why);
};
const zero: Maker = (r) => {
  const n = one(r, [0, 0, 3, 5]);
  return pick(`\`n\` is ${n}. What does \`{n && <b>new</b>}\` show?`, n ? ['new', 'Nothing', String(n), 'true'] : ['0', 'Nothing', 'new', 'false'], n ? '`&&` gives back the right side if the left side counts as true.' : '0 counts as false, so `&&` gives back the left side: the 0. And React shows numbers.');
};
const batch: Maker = (r) => {
  const [n, k] = [one(r, [0, 2, 5]), one(r, [2, 3, 4])];
  const how = r() < 0.5;
  return value(`\`n\` is ${n}. In one tap, \`${how ? 'setN((x) => x + 1)' : 'setN(n + 1)'}\` stands ${k} times below each other. What is \`n\` afterwards?`, how ? n + k : n + 1, how ? `Each one gets the result of the one before: ${n} + ${k}.` : `In this tap, \`n\` is ${n} all the time. So it says ${k} times: make it ${n + 1}.`);
};

export const WE1A = [
  lesson(
    'The page as a function',
    'say what React is for, and write your first component',
    [
      note(
        'Three places, one number',
        'In your last web shop, the number of cups stood in three places: at the cart, in the sum, on the button. Somebody taps, and your code runs around and changes all of them:',
        raw('js', `badge.textContent = n;
total.textContent = n * 120;
button.disabled = n === 0;
// and the free cookie? Forgotten.`),
        'React turns this around. You only say how the page looks **for a given number**. If the number changes, React finds out what has to be different, and changes exactly that.',
        key('You describe the result. React does the running around.'),
      ),
      note(
        'The first component',
        react(`export default function App() {
  const n = 3;

  return (
    <div>
      <h1>Cart ({n})</h1>
      <p>Together {n * 120} pesos</p>
      <button>Order {n} cups</button>
    </div>
  );
}`),
        'A **component** is a function that gives back a piece of a page. The HTML in the middle of JavaScript is called **JSX**. And between curly brackets, you are back in JavaScript.',
      ),
      shows(
        'What does the page show?',
        `export default function App() {
  const price = 120;
  const cups = 2;
  return <p>{cups} cups: {price * cups} pesos</p>;
}`,
        '2 cups: 240 pesos',
        ['cups cups: price * cups pesos', '2 cups: 120 * 2 pesos', '{cups} cups: {price * cups} pesos'],
        'Between curly brackets stands JavaScript. It is calculated, and the result is put there.',
      ),
      note(
        'JavaScript in costume',
        'JSX looks like HTML, but no browser understands it. Before it gets there, a tool turns every tag into a call:',
        raw('jsx', '<h1 className="big">Hi {user}</h1>', { file: 'What you write' }),
        raw('js', `jsxs("h1", {
  className: "big",
  children: ["Hi ", user],
});`, { file: 'What arrives' }),
        'So it is JavaScript, and that is why a few things are different:',
        table(['HTML', 'JSX'], ['`class`', '`className`'], ['`for`', '`htmlFor`'], ['`<br>`, `<img>`', '`<br />`, `<img />`'], ['`onclick="buy()"`', '`onClick={buyNow}`'], ['`style="color: red"`', "`style={{ color: 'red' }}`"]),
        '`class` and `for` were already taken: they are words of JavaScript.',
      ),
      fillreact(
        'A label that belongs to its field, and a field that is closed.',
        `export default function App() {
  return (
    <form>
      <label [[htmlFor|for|labelFor]]="cup">Name on the cup</label>
      <input id="cup" [[/>|>|</input>]]
    </form>
  );
}`,
        'With a wrong name, React says so in the console. With a wrong end, there is no page at all: the tool cannot translate it.',
      ),
      note(
        'One thing comes back',
        'A function gives back **one** thing. So everything needs one tag around it. If you do not want an extra box, take the empty tag. It is called a **fragment**, and leaves no trace on the page.',
        react(`export default function App() {
  return (
    <>
      <h1>Kape ni Kuya</h1>
      <p>Open from 6 to 22</p>
    </>
  );
}`),
      ),
      shows(
        'Somebody has saved two brackets. What does the page show?',
        `export default function App() {
  return
    <h1>Kape ni Kuya</h1>;
}`,
        '',
        ['Kape ni Kuya', 'undefined', '<h1>Kape ni Kuya</h1>'],
        'JavaScript puts a semicolon behind a lonely return. What comes after it is never read. So open the round bracket in the same line: `return (`.',
      ),
      note(
        'A tag of your own',
        react(`function Price() {
  return <b>120 pesos</b>;
}

export default function App() {
  return (
    <ul>
      <li>Latte: <Price /></li>
      <li>Mocha: <Price /></li>
    </ul>
  );
}`),
        'You have just invented a tag, and used it twice. If the price changes, you change it in one place.',
        '**A capital letter means: a component of mine.** A small letter means: a tag of HTML. Without the capital, React would look for a tag called price in the browser. There is none.',
      ),
      fillreact(
        'Your logo at the top and at the bottom.',
        `function Logo() {
  return <strong>☕ Kape</strong>;
}

export default function App() {
  return (
    <>
      [[<Logo />|<logo />|{Logo}]]
      <p>Two cups of coffee, please.</p>
      <Logo />
    </>
  );
}`,
        'With a small letter it is an unknown HTML tag. And `{Logo}` is a function that nobody calls. React does not know how to show a function.',
      ),
      note(
        'What can be seen, and what cannot',
        table(['In curly brackets', 'On the page'], ['a text, a number', 'just that'], ['true, false, null, undefined', 'nothing'], ['a list', 'all parts, one after the other'], ['an object', 'an error: “Objects are not valid as a React child”']),
        'And a text stays a text. If a customer is called `<script>`, that is what stands on the page. Nothing is started. In your last web shop, you had to take care of that yourself.',
        careful('There is a back door called `dangerouslySetInnerHTML`. The name is meant seriously. Never put in what a stranger has typed.'),
      ),
      shows(
        'A customer with a funny name.',
        `export default function App() {
  const user = '<b>Ana</b>';
  const vip = true;
  return <p>Hello {user}{vip}!</p>;
}`,
        'Hello <b>Ana</b>!',
        ['Hello Ana!', 'Hello Anatrue!', 'Hello <b>Ana</b>true!'],
        'The text is shown letter by letter, with its brackets. And `true` shows nothing.',
      ),
      note(
        'Your kitchen',
        'On your computer, four lines are enough:',
        raw('sh', `npm create vite@latest kape -- --template react
cd kape
npm install
npm run dev`),
        table(['File', 'What is in it'], ['`index.html`', 'nearly nothing: an empty box called root'], ['`src/main.jsx`', 'hangs your app into this box'], ['`src/App.jsx`', 'your first component'], ['`package.json`', 'the packages, and the commands']),
        raw('jsx', `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)`, { file: 'src/main.jsx' }),
        'You save, and the page changes at once, without loading again. If a tutorial begins with create-react-app, look at its date: this tool has been retired since 2025.',
      ),
      match('Where do you look?', { 'The app is not on the page at all': 'main.jsx', 'The text on the page is wrong': 'App.jsx', 'The name in the tab of the browser': 'index.html', 'The version of React': 'package.json' }, 'One file hangs it in, the others say what is in it.'),
      pick(
        'In a component, a colleague writes `document.querySelector("h1").textContent = "Sale!"`. What is wrong with that?',
        ['React does not know about it, and may overwrite it at any time', '`querySelector` does not exist in React', 'It is too slow', 'The h1 needs a class'],
        'Two people are now painting the same wall. Whoever paints last wins. Change the data, and let React do the painting.',
      ),
      note(
        'Your turn',
        tryreact(
          'Your business card. Put in your name, three things that you like, and a color.',
          `function Card() {
  return (
    <article style={{ background: '#fff3cd' }}>
      <h1>Ana Santos</h1>
      <p>Likes: coffee, cats, Fridays</p>
    </article>
  );
}

export default function App() {
  return (
    <>
      <Card />
    </>
  );
}`,
        ),
      ),
    ],
    ['A component is a function that gives back a piece of a page', 'You say how the page looks for given data. React makes the changes', 'JSX is JavaScript: `className`, `htmlFor`, `onClick={buyNow}`, everything closed, one tag around it all', 'Capital letter: a component of mine. Small letter: a tag of HTML', 'Between curly brackets stands JavaScript. true, false, null and undefined show nothing'],
    [
      attribute,
      attribute,
      pick('What is a component?', ['A function that gives back a piece of a page', 'A file with HTML in it', 'A tag of the browser', 'A class in the style sheet'], 'A function, with a capital letter.'),
      pick('Why does `<price />` not show your component `Price`?', ['A small letter means a tag of HTML', 'It has no curly brackets', 'It is not closed', 'It needs a className'], 'The capital letter makes the difference.'),
      pick('What is `<>…</>`?', ['A fragment: one parent, without a tag on the page', 'A mistake', 'A comment', 'An empty div'], 'It holds things together, and leaves no trace.'),
    ],
  ),

  lesson(
    'Yes, no, maybe',
    'show something only when it is time, without a lonely zero on the page',
    [
      note(
        'Two different pages',
        'A component is a function. So you may simply ask before you give something back:',
        react(`export default function App() {
  const hour = 23;

  if (hour >= 22 || hour < 6) {
    return <h1>We are closed</h1>;
  }
  return <h1>What will it be?</h1>;
}`),
        'Short, and everybody understands it. This is good if the **whole** page is different.',
      ),
      note(
        'In the middle of a sentence',
        'Inside of JSX there is no `if`, because an `if` has no value. These two have one:',
        react(`export default function App() {
  const left = 2;
  const vip = true;

  return (
    <>
      <p>{left > 0 ? left + ' left' : 'Sold out'}</p>
      {vip && <p>A cookie for you!</p>}
    </>
  );
}`),
        table(['Sign', 'Means'], ['`a ? b : c`', 'if a, then b, otherwise c'], ['`a && b`', 'if a, then b, otherwise nothing']),
      ),
      shows(
        'Four cups are left, and Ben is no VIP.',
        `export default function App() {
  const left = 4;
  const vip = false;
  return (
    <>
      <p>{left < 5 ? 'Hurry up!' : 'Take your time.'}</p>
      {vip && <p>A cookie for you!</p>}
      <p>{left} cups</p>
    </>
  );
}`,
        'Hurry up!\n4 cups',
        ['Hurry up!\nfalse\n4 cups', 'Take your time.\n4 cups', 'Hurry up!\nA cookie for you!\n4 cups'],
        '`false && …` is false, and React shows nothing for false.',
      ),
      note(
        'The most famous zero of the web',
        'This one stands on real pages, right now, somewhere in the world:',
        react(`export default function App() {
  const mails = 0;
  return (
    <p>
      Inbox {mails && <b>{mails} new</b>}
    </p>
  );
}`),
        'Zero counts as false. So `&&` gives back its left side, and that is the 0. For false, React shows nothing. For a number it does. Ask a real question on the left: `mails > 0`.',
        key('On the left of && stands something that is true or false. Never a number.'),
      ),
      fillreact(
        'No mail, no text.',
        `export default function App() {
  const mails = 0;
  return (
    <p>
      Inbox {[[mails > 0|mails|mails >= 0]] && <b>{mails} new</b>}
    </p>
  );
}`,
        '`mails > 0` is false, and false shows nothing. `mails.length` would have the same problem with an empty list, by the way.',
      ),
      sort('Does React show something for it?', { Yes: ['the number 0', 'the text “0”', 'NaN'], No: ['false', 'null', 'undefined', 'an empty text'] }, 'All numbers are shown, also 0, and even NaN, “not a number”. It has stood on many invoices.'),
      note(
        'Nothing at all',
        'A component may give back `null`. Then there is nothing on the page, not even an empty box:',
        react(`function Warning({ text }) {
  if (!text) return null;
  return <p role="alert">{text}</p>;
}

export default function App() {
  return (
    <>
      <Warning text="The oven is hot!" />
      <Warning text="" />
      <p>Bread: 5 pesos</p>
    </>
  );
}`),
        'So the question stands in one place, and not at every use. What the bracket behind Warning means comes in the next class.',
      ),
      note(
        'Do not build a labyrinth',
        'You can put questions into questions into questions. A week later, nobody can read it, including you:',
        raw('jsx', `{paid ? ready ? late ? 'Hurry!' :
  'Pick it up' : 'Please wait' : 'Pay first'}`, { file: 'Please not' }),
        'If there are more than two cases, take an object as a dictionary:',
        react(`const SAYS = {
  open: 'Please pay first.',
  paid: 'Please wait for your name.',
  ready: 'Ready! Pick it up.',
};

export default function App() {
  const status = 'ready';
  return <p>{SAYS[status] ?? 'Ask at the counter.'}</p>;
}`),
        'And `??` takes care of the day when somebody invents a fourth status.',
      ),
      shows(
        'The kitchen has a new status. What does the page show?',
        `const SAYS = {
  open: 'Please pay first.',
  ready: 'Ready! Pick it up.',
};

export default function App() {
  const status = 'burnt';
  return <p>{SAYS[status] ?? 'Ask at the counter.'}</p>;
}`,
        'Ask at the counter.',
        ['burnt', 'undefined', 'Ready! Pick it up.'],
        'The dictionary does not know burnt, and gives back undefined. Then comes what stands behind `??`.',
      ),
      note(
        'Attributes can be switched, too',
        react(`export default function App() {
  const cups = 0;
  const late = true;

  return (
    <>
      <p className={late ? 'error' : 'muted'}>
        Pick up until 18:00
      </p>
      <button disabled={cups === 0}>Order</button>
    </>
  );
}`),
        'With `disabled={false}` the attribute is not there at all. Never write `disabled="false"`: that is a text, a text with something in it counts as true, and the button is dead.',
      ),
      fillreact(
        'The button works as soon as there is something in the cart. Late orders are red.',
        `export default function App() {
  const cups = 2;
  const late = true;
  return (
    <>
      <p className={[[late ? 'error' : 'muted'|late && 'muted'|'late']]}>Until 18:00</p>
      <button [[disabled={cups === 0}|disabled="false"|disabled={cups}]]>
        Order {cups} cups
      </button>
    </>
  );
}`,
        '`disabled={cups}` would switch it off for every number except 0. Exactly the wrong way around.',
      ),
      pick(
        'Two ways to make a help text disappear: `{open && <Help />}`, or it stays and gets `hidden={!open}`. What is the difference?',
        ['The first one takes it out of the page, and what was typed inside is gone', 'There is none', 'The second one is forbidden', 'The first one only works with text'],
        'Taken out and hidden look the same. But whoever has typed half a letter in there sees the difference.',
      ),
      note(
        'Your turn',
        tryreact(
          'Your grade. Below 3.0 (better!) a compliment, 5.0 something kind, in between something honest. Try several numbers.',
          `export default function App() {
  const grade = 1.75;

  return (
    <article>
      <h1>{grade.toFixed(2)}</h1>
      {grade <= 1.5 && <p>🏅 Dean's list!</p>}
      <p>{grade < 3 ? 'Well done.' : 'Hm.'}</p>
    </article>
  );
}`,
        ),
      ),
    ],
    ['The whole page is different: `if` and an early `return`', 'In the middle: `a ? b : c`, or `a && b` if there is nothing else to show', 'On the left of `&&` never a number: a 0 would be shown', 'More than two cases: an object as a dictionary, with `??` for the unknown', '`disabled={false}` switches off the attribute. `disabled="false"` switches off the button'],
    [
      zero,
      zero,
      pick('A component should show nothing. What does it give back?', ['`null`', '`0`', '`"null"`', '`{}`'], 'null, false and undefined show nothing. An object is an error.'),
      pick('Why is there no `if` inside of JSX?', ['An `if` has no value that could be shown', 'It is too slow', 'It needs a capital letter', 'It is, but only since React 19'], 'Between curly brackets stands something that has a value.'),
      fillreact(
        'The list is empty. The page should say so, without a 0.',
        `export default function App() {
  const list = [];
  return (
    <>
      {[[list.length > 0|list.length|list]] && <p>{list.length} orders</p>}
      {list.length === 0 && <p>No orders. Enjoy the silence.</p>}
    </>
  );
}`,
        'An empty list itself counts as true. Its length counts as false, but it is a 0.',
      ),
    ],
  ),

  lesson(
    'Props: one piece, many faces',
    'build a piece once, and use it twenty times with different contents',
    [
      note(
        'A form with gaps',
        react(`function Drink({ title, price }) {
  return <li>{title}: {price} pesos</li>;
}

export default function App() {
  return (
    <ul>
      <Drink title="Latte" price={120} />
      <Drink title="Mocha" price={135} />
      <Drink title="Tubig" price={0} />
    </ul>
  );
}`),
        'What you write into the tag arrives in the component. These are the **props**, short for properties: the parameters of a component.',
        'All of them arrive in **one** object: `{ title: "Latte", price: 120 }`. The curly brackets in the first line take it apart. You know that from Integrative Programming.',
      ),
      note(
        'Quotation marks or curly brackets?',
        table(['You write', 'What arrives'], ['`price="120"`', 'the text “120”'], ['`price={120}`', 'the number 120'], ['`hot`', 'true'], ['`hot={false}`', 'false'], ['`tags={["new"]}`', 'a list'], ['`style={{ color }}`', 'an object: the outer brackets say “JavaScript”, the inner ones “object”']),
      ),
      shows(
        'With oat milk it is 20 pesos more.',
        `function Drink({ title, price }) {
  return <p>{title}: {price + 20} pesos</p>;
}

export default function App() {
  return <Drink title="Latte" price="120" />;
}`,
        'Latte: 12020 pesos',
        ['Latte: 140 pesos', 'Latte: NaN pesos', 'Latte: 120 + 20 pesos'],
        'In quotation marks, it is a text. And text plus number is a longer text. A nice price, if you own the shop.',
      ),
      fillreact(
        'Now with a real sum, and a sign for hot drinks.',
        `function Drink({ title, price, hot }) {
  return <p>{title} {hot && '🔥'}: {price + 20} pesos</p>;
}

export default function App() {
  return <Drink title="Latte" price=[[{120}|"120"|{'120'}]] [[hot|hot={false}|cold]] />;
}`,
        'Numbers in curly brackets. And a prop without a value means true.',
      ),
      note(
        'If nothing is said',
        'A default value stands behind the name:',
        react(`function Cup({ size = 'medium', sugar = 1 }) {
  return <p>{size}, {sugar} spoons</p>;
}

export default function App() {
  return (
    <>
      <Cup />
      <Cup size="large" />
      <Cup sugar={0} />
    </>
  );
}`),
        'It is only used if the prop is **missing** or undefined. A 0 is an answer, and stays a 0. So does null.',
      ),
      shows(
        'What does the last cup say?',
        `function Cup({ size = 'medium', sugar = 1 }) {
  return <p>{size}, {sugar} spoons</p>;
}

export default function App() {
  return <Cup size={undefined} sugar={0} />;
}`,
        'medium, 0 spoons',
        ['medium, 1 spoons', 'undefined, 0 spoons', ', 0 spoons'],
        'undefined counts as “nothing was said”, a 0 does not.',
      ),
      note(
        'What stands between the tags',
        'A picture frame does not care what is in it. So it takes `children`: everything between the opening and the closing tag.',
        react(`function Card({ title, children }) {
  return (
    <article>
      <h2>{title}</h2>
      {children}
    </article>
  );
}

export default function App() {
  return (
    <>
      <Card title="Today">
        <p>Bibingka, still warm</p>
      </Card>
      <Card title="Hours">
        <ul><li>6 to 22</li></ul>
      </Card>
    </>
  );
}`),
        'This is how windows, cards, columns and whole page frames are built. It is one of the most useful ideas in React.',
      ),
      fillreact(
        'A box for warnings that takes any contents.',
        `function Alarm({ [[children|content|inside]] }) {
  return (
    <article role="alert">
      ⚠️ [[{children}|children|<children />]]
    </article>
  );
}

export default function App() {
  return (
    <Alarm>
      Typhoon signal <b>number 3</b>. No classes!
    </Alarm>
  );
}`,
        'The name `children` is given by React. With any other name, nothing arrives.',
      ),
      note(
        'Data down, messages up',
        'A button in a card should put something into the cart. But the cart belongs to the page above. So the page hands down **a function**, and the card calls it:',
        react(`function Drink({ title, onOrder }) {
  return (
    <button onClick={() => onOrder(title)}>
      {title}
    </button>
  );
}

export default function App() {
  function add(what) {
    console.log('Into the cart:', what);
  }
  return (
    <>
      <Drink title="Latte" onOrder={add} />
      <Drink title="Mocha" onOrder={add} />
    </>
  );
}`),
        graph([['a', 'App', 0.5, 0, 'blue'], ['d', 'Drink', 0.5, 1]], [['a', 'd', 'title: data', 'both']], 'Data goes down, calls go up'),
        'By custom, such props are called `on…`: `onOrder`, `onClose`. Tap the buttons, and look into the dark box below.',
      ),
      shows(
        'Somebody taps on Mocha. What stands in the console?',
        `function Drink({ title, price, onOrder }) {
  return <button onClick={() => onOrder(price)}>{title}</button>;
}

export default function App() {
  const add = (what) => console.log('Got:', what);
  return (
    <>
      <Drink title="Latte" price={120} onOrder={add} />
      <Drink title="Mocha" price={135} onOrder={add} />
    </>
  );
}`,
        'Got: 135',
        ['Got: Mocha', 'Got: 120', 'Got: 120\nGot: 135'],
        'The card decides what it calls out. Here it is the price.',
        { act: ['click Mocha'], log: true },
      ),
      note(
        'Props can only be read',
        'A component never changes its props, and nothing else outside of itself. Same props, same picture: it is **pure**, like a function in math. Then React may call it whenever it wants, as often as it wants.',
        'In development, it really does: `StrictMode` calls every component **twice**, to find those who cheat. This one cheats:',
        react(`import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

let table = 0;

function Cup() {
  table = table + 1;
  return <p>Coffee for table {table}</p>;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Cup />
    <Cup />
    <Cup />
  </StrictMode>,
);`, { name: 'main.jsx' }),
        'Tables 2, 4 and 6. Number 1, 3 and 5 are still waiting for their coffee. The cure: `<Cup table={1} />`, and no counter outside.',
      ),
      pick(
        'Which of these components is pure?',
        ['`({ a, b }) => <p>{Math.max(a, b)}</p>`', '`() => <p>{Math.random()}</p>`', '`({ list }) => <p>{list.pop()}</p>`', '`() => <p>{new Date().getSeconds()}</p>`'],
        'Chance and the clock are different every time. And `pop` takes something out of a list that belongs to somebody else.',
      ),
      note(
        'Pass on the rest',
        'Your own button should be able to do everything that a normal one can. You cannot list all of that. So take out what you need, and pass on the rest:',
        react(`function BigButton({ children, ...rest }) {
  return (
    <button style={{ width: '100%' }} {...rest}>
      {children}
    </button>
  );
}

export default function App() {
  return (
    <>
      <BigButton onClick={() => console.log('Hi!')}>
        Say hi
      </BigButton>
      <BigButton disabled>Not today</BigButton>
    </>
  );
}`),
      ),
      note(
        'When do I cut?',
        list('The same thing stands there twice: cut', 'You need a comment to say what this part is: cut, and make the comment its name', 'You cannot see beginning and end on one screen: cut', 'It is only used once, is short, and you understand it: leave it alone'),
        'And the other way around: if a component has fourteen props, and six of them begin with “show”, it wants to be several components.',
      ),
      note(
        'Your turn',
        tryreact(
          'A name tag for the whole barkada: with a picture (an emoji is enough), a name, and a role with a default value.',
          `function Tag({ who, role = 'member' }) {
  return (
    <article>
      <h2>{who}</h2>
      <p>{role}</p>
    </article>
  );
}

export default function App() {
  return (
    <>
      <Tag who="Kaye" role="treasurer" />
      <Tag who="Jomar" />
    </>
  );
}`,
        ),
      ),
    ],
    ['Props are the parameters of a component. They arrive as one object', 'Text in quotation marks, everything else in curly brackets', '`children` is what stands between the tags', 'Data goes down as props, messages go up through functions: `onOrder`', 'Pure: same props, same picture. Never change props, or anything outside'],
    [
      pick('What arrives with `<Cup hot />`?', ['`hot` is true', '`hot` is an empty text', '`hot` is undefined', 'An error'], 'A prop without a value means true.'),
      pick('`function Cup({ sugar = 1 })`. When is `sugar` a 1?', ['When it is missing or undefined', 'When it is 0', 'Always', 'When it is null'], 'Default values only step in for undefined.'),
      pick('How does a child tell its parent that something has happened?', ['It calls a function that it got as a prop', 'It changes its props', 'It gives back a value', 'It cannot'], 'Data down, calls up.'),
      pick('StrictMode calls your component twice in development. Why?', ['To find components that change something outside', 'To make it faster', 'Because there are two browsers', 'It is a bug'], 'A pure component does not mind.'),
      shows(
        'What does the page show?',
        `const Box = ({ children, n = 1 }) => <p>{n}. {children}</p>;

export default function App() {
  return (
    <>
      <Box n={0}>Rice</Box>
      <Box>Ulam</Box>
    </>
  );
}`,
        '0. Rice\n1. Ulam',
        ['1. Rice\n1. Ulam', '. Rice\n1. Ulam', '0. Rice\n0. Ulam'],
        '0 is an answer. Only in the second box, nothing was said.',
      ),
    ],
  ),

  lesson(
    'State: pieces with a memory',
    'let the page react to a tap, and know why the number is still the old one',
    [
      note(
        'The button that does nothing',
        'Tap a few times, and compare the page with the console:',
        react(`export default function App() {
  let cups = 0;

  function more() {
    cups = cups + 1;
    console.log(cups);
  }
  return (
    <>
      <p>{cups} cups</p>
      <button onClick={more}>One more</button>
    </>
  );
}`),
        'The variable counts. The page does not. There are two reasons: nobody has told React that something is different. And if React called `App` again, the first line would make it 0 again.',
      ),
      note(
        'useState',
        react(`import { useState } from 'react';

export default function App() {
  const [cups, setCups] = useState(0);

  return (
    <>
      <p>{cups} cups</p>
      <button onClick={() => setCups(cups + 1)}>
        One more
      </button>
    </>
  );
}`),
        'React keeps the value for you, **outside** of the function. You get two things: the value of now, and a function to order a new one. The 0 is only used the very first time.',
        boxes('useState gives back', ['cups', '0', 'the value of now'], ['setCups', 'ƒ', 'order a new value, and draw again']),
        'The names are yours. But everybody writes them like this: `x` and `setX`.',
      ),
      order('What happens when somebody taps on “One more”?', ['The browser calls your function', '`setCups` orders a new value', 'React calls `App` once more', '`useState` gives back the new value', 'React compares the new picture with the old one', 'Only the number in the page is changed'], 'The whole function runs again. But in the page, only this one text is touched.'),
      note(
        'A photo, not a window',
        'Now it gets strange. Tap once:',
        react(`import { useState } from 'react';

export default function App() {
  const [n, setN] = useState(0);

  function three() {
    setN(n + 1);
    setN(n + 1);
    setN(n + 1);
    console.log('n is', n);
  }
  return <button onClick={three}>{n}</button>;
}`),
        'One tap, plus one. And in the console stands the old number. In this call of `App`, `n` is a constant with the value 0. It is a **photo** of the moment. `setN` does not change the photo, it orders a new one. Three times the same order: “Please make it 1.”',
      ),
      note(
        'Say how, not what',
        'If the new value depends on the old one, do not order a value. Hand over a **rule**:',
        raw('jsx', `setN((x) => x + 1); // 0 becomes 1
setN((x) => x + 1); // 1 becomes 2
setN((x) => x + 1); // 2 becomes 3`),
        'React puts the rules in a queue, and gives each one the result of the one before.',
        key('New value out of the old one? Then a function: setN((x) => x + 1).'),
      ),
      shows(
        'One single tap. What stands on the button?',
        `import { useState } from 'react';

export default function App() {
  const [n, setN] = useState(10);

  function go() {
    setN(n + 5);
    setN((x) => x + 1);
    setN((x) => x * 2);
  }
  return <button onClick={go}>{n}</button>;
}`,
        '[32]',
        ['[20]', '[21]', '[15]'],
        'First the order: make it 15. Then the rules: plus 1 is 16, times 2 is 32.',
        { act: ['click 10'] },
      ),
      fillreact(
        'This button puts two cups into the cart with one tap.',
        `import { useState } from 'react';

export default function App() {
  const [cups, setCups] = useState(0);

  function two() {
    setCups((x) => x + 1);
    setCups([[(x) => x + 1|cups + 1|cups++]]);
  }
  return (
    <>
      <p>{cups} cups</p>
      <button onClick={two}>Two more</button>
    </>
  );
}`,
        'The order `cups + 1` still means the old photo, so it throws away what the first line did. And `cups++` tries to change a constant.',
        { act: ['click Two more'] },
      ),
      note(
        'The function, or its result?',
        table(['You write', 'What happens'], ['`onClick={moreCups}`', 'React calls it **when** somebody taps'], ['`onClick={moreCups()}`', 'you call it **now**, while the page is being drawn'], ['`onClick={() => moreCups(2)}`', 'a small function that calls it later, with a value']),
        'If the middle one sets a state, it goes around in circles: draw, set, draw, set. After 50 rounds React says: “Too many re-renders.”',
      ),
      fillreact(
        'The light should only go on when somebody taps.',
        `import { useState } from 'react';

export default function App() {
  const [on, setOn] = useState(false);
  const flip = () => setOn((x) => !x);

  return (
    <>
      <p>{on ? '💡 bright' : '🌑 dark'}</p>
      <button onClick={[[flip|flip()|() => flip]]}>Switch</button>
    </>
  );
}`,
        'With `flip()` the page never gets finished. With `() => flip` a tap calls a function that does nothing except mention `flip`.',
        { act: ['click Switch'] },
      ),
      note(
        'Everybody has their own',
        'State belongs to one place on the page, not to the function. Three counters, three memories:',
        react(`import { useState } from 'react';

function Counter({ what }) {
  const [n, setN] = useState(0);
  return (
    <button onClick={() => setN((x) => x + 1)}>
      {what}: {n}
    </button>
  );
}

export default function App() {
  return (
    <>
      <Counter what="Rice" />
      <Counter what="Ulam" />
      <Counter what="Tears" />
    </>
  );
}`),
        'Nobody outside can look into it. If the page above should know the numbers, the state has to move up. That comes in two classes.',
      ),
      note(
        'Do not paint over it. Replace it',
        'With objects and lists, React only asks: is it **the same one** as before? If you change something inside, it is still the same one, and React does not draw.',
        raw('jsx', `user.town = 'Cebu';
setUser(user);        // same object, no picture

setUser({ ...user, town: 'Cebu' }); // a new one`),
        'You know the three dots: they copy everything out of the old one. Then comes what is different. The copy costs nothing worth mentioning.',
        careful('The dots only copy the first floor. For something deeper, copy every floor on the way: `{ ...user, address: { ...user.address, zip: 6000 } }`.'),
      ),
      shows(
        'Somebody taps on “Move”. What does the page show?',
        `import { useState } from 'react';

export default function App() {
  const [user, setUser] = useState({ who: 'Ana', town: 'Naga' });

  function move() {
    user.town = 'Cebu';
    setUser(user);
  }
  return (
    <>
      <p>{user.who} lives in {user.town}</p>
      <button onClick={move}>Move</button>
    </>
  );
}`,
        'Ana lives in Naga\n[Move]',
        ['Ana lives in Cebu\n[Move]', 'lives in Cebu\n[Move]', 'Ana lives in NagaCebu\n[Move]'],
        'It is the same object as before, so React has nothing to do. Later, when something else is drawn, Cebu suddenly appears. Such mistakes cost evenings.',
        { act: ['click Move'] },
      ),
      fillreact(
        'Now she can really move, and keeps her name.',
        `import { useState } from 'react';

export default function App() {
  const [user, setUser] = useState({ who: 'Ana', town: 'Naga' });

  return (
    <>
      <p>{user.who} lives in {user.town}</p>
      <button onClick={() => setUser({ [[...user, town: 'Cebu'|town: 'Cebu'|town: 'Cebu', ...user]] })}>
        Move
      </button>
    </>
  );
}`,
        'Without the dots, the name is gone: `setUser` replaces everything. And with the dots at the end, the old town wins, because the last one counts.',
        { act: ['click Move'] },
      ),
      note(
        'Your turn',
        tryreact(
          'Three hearts, like in a video game. Every tap on “Ouch” takes one away. At 0, a “New game” button appears.',
          `import { useState } from 'react';

export default function App() {
  const [hearts, setHearts] = useState(3);

  return (
    <>
      <h1>{'❤️'.repeat(hearts)}</h1>
      <button onClick={() => setHearts((x) => x - 1)}>
        Ouch
      </button>
    </>
  );
}`,
        ),
      ),
    ],
    ['A normal variable is forgotten with every drawing, and nobody tells React about it', '`const [n, setN] = useState(0)`: the value of now, and a function to order a new one', 'In one drawing, state is a photo. `setN` makes a new photo, it does not change this one', 'New out of old: `setN((x) => x + 1)`', 'Objects and lists: replace, never change. `{ ...user, town: "Cebu" }`'],
    [
      batch,
      batch,
      pick('Directly after `setN(5)` stands `console.log(n)`. What is printed?', ['The old value', '5', 'undefined', 'It depends on the browser'], 'In this drawing, `n` is a constant.'),
      pick('Why does `list.push(x); setList(list)` not work?', ['It is the same list as before, so React does not draw', '`push` does not exist', '`setList` needs two values', 'Lists cannot be state'], 'Take a new one: `setList([...list, x])`.'),
      pick('Two `<Counter />` stand on a page. You tap on the first one. What does the second one do?', ['Nothing, it has its own state', 'It counts, too', 'It goes back to 0', 'It disappears'], 'State belongs to the place on the page.'),
    ],
  ),
];
