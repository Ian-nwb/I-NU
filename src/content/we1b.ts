/** Web Programming, second part: lists, where the state lives, forms, effects. */
import { app, careful, fillreact, graph, key, lab, lesson, list, match, note, one, order, pick, raw, react, shows, sort, steps, table, tryreact, value, type Maker } from './types.ts';

const change: Maker = (r) => {
  const [what, right, wrong, why] = one(r, [
    ['put `x` at the end of `list`', '`[...list, x]`', ['`list.push(x)`', '`list + x`', '`[list, x]`'], 'A new list with everything old and one more. `push` changes the old one, and gives back a number.'],
    ['put `x` at the beginning of `list`', '`[x, ...list]`', ['`list.unshift(x)`', '`[x, list]`', '`x.concat(list)`'], 'First the new one, then the three dots with everything old.'],
    ['take the one with this `id` out', '`list.filter((x) => x.id !== id)`', ['`list.filter((x) => x.id === id)`', '`list.splice(id, 1)`', '`delete list[id]`'], 'filter keeps what the question is true for. So ask: are you **not** the one?'],
    ['change only the one with this `id`', '`list.map((x) => (x.id === id ? { ...x, n: 1 } : x))`', ['`list.find((x) => x.id === id).n = 1`', '`list.map((x) => ({ ...x, n: 1 }))`', '`list[id].n = 1`'], 'map goes through all of them. All others are given back as they are.'],
  ] as const);
  return pick(`How do you ${what}, so that React notices it?`, [right, ...wrong], why);
};
const switches: Maker = (r) => {
  const n = one(r, [2, 3, 4, 5]);
  return value(`Your component has ${n} states that are each true or false. How many combinations are possible?`, 2 ** n, `2 to the power of ${n} is ${2 ** n}. You have to think about every single one. A status with ${n} words has only ${n}.`);
};
const deps: Maker = (r) => {
  const [code, right, wrong, why] = one(r, [
    ['useEffect(f)', 'after every drawing', ['once', 'never', 'when somebody taps'], 'Without a list, it runs every time.'],
    ['useEffect(f, [])', 'once, when the component appears', ['after every drawing', 'never', 'every second'], 'The list is empty, so nothing in it can change.'],
    ['useEffect(f, [city])', 'at the beginning, and whenever city is a different one', ['only when city is set by hand', 'after every drawing', 'once'], 'React compares the values in the list with the ones from last time.'],
  ] as const);
  return pick(`\`${code}\`. When does \`f\` run?`, [right, ...wrong], why);
};

/** What the lab has built so far. */
const PARTS = `export const MENU = [
  { id: 'latte', title: 'Latte', price: 120 },
  { id: 'mocha', title: 'Mocha', price: 135 },
  { id: 'cocoa', title: 'Cocoa', price: 110 },
];
export function Drink({ title, price, n, onChange }) {
  return (
    <article>
      <b>{title}</b>, {price} pesos
      <div>
        <button disabled={!n} onClick={() => onChange(-1)}>−</button>
        {n}
        {' '}
        <button onClick={() => onChange(1)}>+</button>
      </div>
    </article>
  );
}
export function Menu({ menu = MENU, cart, setCart }) {
  const change = (id, by) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + by }));
  return menu.map((d) => (
    <Drink key={d.id} title={d.title} price={d.price} n={cart[d.id] ?? 0} onChange={(by) => change(d.id, by)} />
  ));
}`;

export const WE1B = [
  lesson(
    'Lists, and who is who',
    'show a list, change it, and give everybody a key that is not the row number',
    [
      note(
        'Out of data comes a page',
        react(`const MENU = [
  { id: 1, title: 'Latte', price: 120 },
  { id: 2, title: 'Mocha', price: 135 },
  { id: 3, title: 'Cocoa', price: 110 },
];

export default function App() {
  return (
    <ul>
      {MENU.map((d) => (
        <li key={d.id}>
          {d.title}: {d.price} pesos
        </li>
      ))}
    </ul>
  );
}`),
        'There is no special loop to learn. `map` makes a new list out of an old one: three objects become three `<li>`. And lists are shown one part after the other.',
        'Mind the bracket: `=> (` gives it back at once. With `=> {` you need a `return`.',
      ),
      shows(
        'Curly instead of round. What does the page show?',
        `export default function App() {
  const food = ['Rice', 'Ulam'];
  return (
    <ul>
      {food.map((f) => {
        <li key={f}>{f}</li>;
      })}
    </ul>
  );
}`,
        '',
        ['Rice\nUlam', 'undefined\nundefined', 'RiceUlam'],
        'The function has no return, so it gives back undefined, twice. And undefined shows nothing. No error, no word. You will search for this one day.',
      ),
      fillreact(
        'All drinks, one per line.',
        `const MENU = [
  { id: 'a', title: 'Latte' },
  { id: 'b', title: 'Mocha' },
];

export default function App() {
  return (
    <ul>
      {MENU.[[map|forEach|filter]]((d) => (
        <li key={d.id}>{[[d.title|d|MENU.title]]}</li>
      ))}
    </ul>
  );
}`,
        '`forEach` gives back nothing. `filter` gives back the objects themselves, and React cannot show objects.',
      ),
      note(
        'The red line',
        'Without `key`, the page looks fine. But look into the console:',
        react(`export default function App() {
  const food = ['Rice', 'Ulam', 'Sabaw'];
  return (
    <ul>
      {food.map((f) => (
        <li>{f}</li>
      ))}
    </ul>
  );
}`, { oops: true }),
        'Many people silence this with `key={i}`, the number of the row. Then the red line is gone. And the problem is still there, only quieter.',
      ),
      note(
        'What React wants to know',
        'A teacher knows her class only like this: “third row, second seat”. One student leaves, everybody moves up. Now the grades of Ana belong to Ben.',
        'A **key** is a name tag. With it, React recognizes everybody again, even if the order changes. Try it: write something next to Ana and Ben in both lists. Then remove the first one.',
        app(`import { useState } from 'react';

function List({ title, byRow }) {
  const [people, setPeople] = useState(['Ana', 'Ben', 'Carla']);
  return (
    <article>
      <h3>{title}</h3>
      {people.map((p, i) => (
        <label key={byRow ? i : p}>
          {p} owes <input />
        </label>
      ))}
      <button onClick={() => setPeople(people.slice(1))}>
        Remove the first
      </button>
    </article>
  );
}

export default function App() {
  return (
    <>
      <List title="key = number of the row" byRow />
      <List title="key = the name" />
    </>
  );
}`),
        key('React does not know your data. It only knows the key.'),
      ),
      shows(
        'Ana owes 50. Then she leaves. Who owes what now?',
        `import { useState } from 'react';

function Row({ who }) {
  const [owes, setOwes] = useState(0);
  return (
    <p>
      {who} owes {owes}
      <button onClick={() => setOwes(owes + 50)}>+50</button>
    </p>
  );
}

export default function App() {
  const [all, setAll] = useState(['Ana', 'Ben']);
  return (
    <>
      {all.map((who, i) => <Row key={i} who={who} />)}
      <button onClick={() => setAll(all.slice(1))}>Ana leaves</button>
    </>
  );
}`,
        'Ben owes 50 [+50]\n[Ana leaves]',
        ['Ben owes 0 [+50]\n[Ana leaves]', 'Ana owes 50 [+50]\n[Ana leaves]', 'Ben owes [+50]\n[Ana leaves]'],
        'For React, row 0 is still there, only with another name on it. The memory of row 0 stays: 50 pesos. Ben is surprised.',
        { act: ['click +50', 'click Ana leaves'] },
      ),
      fillreact(
        'Ben owes 50. Then Ana leaves. Ben still has to owe 50.',
        `import { useState } from 'react';

function Row({ who }) {
  const [owes, setOwes] = useState(0);
  return (
    <p>
      {who} owes {owes}
      <button onClick={() => setOwes(owes + 50)}>+50</button>
    </p>
  );
}

const BARKADA = [{ id: 'a1', who: 'Ana' }, { id: 'b7', who: 'Ben' }];

export default function App() {
  const [all, setAll] = useState(BARKADA);
  return (
    <>
      {all.map((p, i) => <Row key={[[p.id|i|Math.random()]]} who={p.who} />)}
      <button onClick={() => setAll(all.slice(1))}>Ana leaves</button>
    </>
  );
}`,
        'By row number, he gets the memory of Ana. With a random number, everybody is a stranger at every drawing, and all memories are gone.',
        { act: ['click +50#2', 'click Ana leaves'] },
      ),
      note(
        'A good key',
        table(['Key', 'Good?'], ['the id from the database', 'the best one'], ['student number, email', 'good, if it is really there only once'], ['number of the row', 'only if nothing is ever sorted, added or removed'], ['`Math.random()`', 'never: a stranger every time']),
        'No id in your data? Give it one when it is **created**, not when it is drawn: `{ id: crypto.randomUUID(), title }`. And a key only has to be unique among its brothers and sisters, not in the whole app.',
      ),
      sort('As a key?', { Good: ['the number of an order', 'the ISBN of a book', 'an id that you gave it when it was created'], Bad: ['the row number in a list that can be sorted', '`Math.random()`', 'the first name in a class of 40', 'the current time'] }, 'There are three Johns in every class.'),
      note(
        'Choose and sort',
        react(`const MENU = [
  { id: 1, title: 'Latte', price: 120 },
  { id: 2, title: 'Mocha', price: 135 },
  { id: 3, title: 'Cocoa', price: 110 },
];

export default function App() {
  const cheap = MENU
    .filter((d) => d.price < 130)
    .toSorted((a, b) => a.price - b.price);

  return cheap.map((d) => (
    <p key={d.id}>{d.title}, {d.price}</p>
  ));
}`),
        'You calculate the list that you want to see, and show it. `toSorted` makes a **new** list. Its old brother `sort` turns the original around, and that belongs to somebody else.',
      ),
      shows(
        'The old brother at work.',
        `const PRICES = [30, 10, 20];

export default function App() {
  const sorted = PRICES.sort((a, b) => a - b);
  return (
    <>
      <p>sorted {sorted.join(' ')}</p>
      <p>original {PRICES.join(' ')}</p>
    </>
  );
}`,
        'sorted 10 20 30\noriginal 10 20 30',
        ['sorted 10 20 30\noriginal 30 10 20', 'sorted 30 10 20\noriginal 30 10 20', 'sorted 30 20 10\noriginal 30 10 20'],
        '`sort` changes the list itself. If it is a prop or a state, you have just changed something that you may only read.',
      ),
      note(
        'Change it without changing it',
        'You know from the last class: replace, do not paint over. For lists, there are four sentences:',
        table(['You want to', 'You write'], ['add', '`[...list, x]`'], ['take out', '`list.filter((x) => x.id !== id)`'], ['change one', '`list.map((x) => x.id === id ? { ...x, n: 2 } : x)`'], ['turn around, sort', '`list.toReversed()`, `list.toSorted(…)`']),
        'Read the third one slowly: go through all of them. Is it this one? Then a copy with a change. Otherwise the same as before.',
      ),
      fillreact(
        'A cart with plus and trash can.',
        `import { useState } from 'react';

const START = [
  { id: 1, title: 'Latte', n: 1 },
  { id: 2, title: 'Mocha', n: 2 },
];

export default function App() {
  const [cart, setCart] = useState(START);

  const more = (id) =>
    setCart(cart.map((x) => (x.id === id ? [[{ ...x, n: x.n + 1 }|{ n: x.n + 1 }|x.n + 1]] : x)));
  const drop = (id) =>
    setCart(cart.filter((x) => x.id [[!==|===|>]] id));

  return cart.map((x) => (
    <p key={x.id}>
      {x.n} × {x.title}
      <button onClick={() => more(x.id)}>+</button>
      <button onClick={() => drop(x.id)}>🗑</button>
    </p>
  ));
}`,
        'Without the dots, the drink loses its name. And with `===`, only the one that you wanted to throw away is left.',
        { act: ['click +', 'click 🗑#2'] },
      ),
      note(
        'An empty list is a page, too',
        'Three different reasons, three different sentences:',
        raw('jsx', `if (cart.length === 0)
  return <p>Your cart is empty. Look at the menu.</p>;
if (found.length === 0)
  return <p>Nothing called “{text}”.</p>;`),
        'A white page looks like a broken one. Say what is missing, and offer a way on. You have learned that in Human Computer Interaction. Now you have to write it.',
      ),
      match('What do you take?', { 'One drink becomes one line': 'map', 'Only the cold ones': 'filter', 'The one with number 7': 'find', 'All prices together': 'reduce', 'Is there anything sold out?': 'some' }, 'You know them all from Integrative Programming. Here you need them every day.'),
      note(
        'Your turn',
        tryreact(
          'A to-do list. It can add things. Now teach it: a tap on a line crosses it out (`done`), and a button removes everything that is done.',
          `import { useState } from 'react';

export default function App() {
  const [list, setList] = useState([
    { id: 1, text: 'Sleep', done: false },
  ]);
  const [text, setText] = useState('');

  function add() {
    if (!text) return;
    setList([...list, { id: Date.now(), text, done: false }]);
    setText('');
  }
  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={add}>Add</button>
      <ul>
        {list.map((x) => (
          <li key={x.id} style={{ textDecoration: x.done ? 'line-through' : 'none' }}>
            {x.text}
          </li>
        ))}
      </ul>
    </>
  );
}`,
        ),
      ),
    ],
    ['`map` turns data into parts of the page. `=> (` gives back at once, `=> {` needs a return', 'The key is a name tag from the data: an id, never the row number if the list can change, never random', 'With a wrong key, the memory of one row lands at another one', 'Add `[...list, x]`, take out with `filter`, change with `map`, sort with `toSorted`', 'An empty list needs a sentence'],
    [
      change,
      change,
      change,
      pick('What happens with `key={Math.random()}`?', ['Every row is new at every drawing, and what was typed is gone', 'Nothing, it is unique', 'It is only slower', 'The list is mixed'], 'Unique alone is not enough. It has to be the **same** next time.'),
      pick('When is `key={i}` acceptable?', ['When the list never changes its order and nothing is added or removed', 'Always', 'Never, it is forbidden', 'When the list is long'], 'For example the five stars of a rating.'),
    ],
  ),

  lesson(
    'Where does the memory live?',
    'find the few things that really have to be remembered, and the right place for them',
    [
      note(
        'A drawing, and a pair of scissors',
        'You get a picture of a page. Before you write anything, take a pencil and draw boxes around everything that has a job of its own:',
        app(`const Box = ({ is, color, children }) => (
  <div style={{ border: '3px solid ' + color, borderRadius: 8, padding: 7, margin: '5px 0' }}>
    <b style={{ color, fontSize: 13 }}>{is}</b>
    {children}
  </div>
);
const Row = ({ t, p }) => (
  <Box is="Drink" color="#b3203a">
    <div>{t}, {p} pesos</div>
  </Box>
);

export default function App() {
  return (
    <Box is="App" color="#5c6680">
      <Box is="Search" color="#b07a00">
        <input placeholder="Search the menu" />
        <label><input type="checkbox" />only hot ones</label>
      </Box>
      <Box is="Menu" color="#22418f">
        <Row t="Latte" p={120} />
        <Row t="Mocha" p={135} />
      </Box>
    </Box>
  );
}`),
        'One box, one component. If you cannot find a name for a box, it is cut in the wrong place.',
      ),
      note(
        'Five steps',
        steps('Draw the boxes, and give them names', 'Build everything **without movement**, with fixed data and props only', 'Find the smallest set of things that have to be **remembered**', 'Find out **where** each of them lives', 'Hand functions down, so that the ones below can change it'),
        'Most people begin with step 3, and put `useState` everywhere. Then they wonder why the numbers do not fit together. Step 2 is boring, and saves you an evening.',
      ),
      note(
        'Does it have to be remembered?',
        'Ask three questions. One yes, and it is **no** state:',
        list('Does it stay the same all the time? Then it is a constant', 'Does it come from above? Then it is a prop', 'Can you **calculate** it from something else? Then calculate it'),
        table(['On the menu page', 'What it is'], ['the list of all drinks', 'a prop, or loaded data'], ['the text in the search field', '**state**'], ['the checkmark “only hot ones”', '**state**'], ['the drinks that fit', 'calculated from the three above'], ['“2 of 14 drinks”', 'calculated']),
      ),
      sort('State, or not?', { State: ['the text that somebody is typing', 'whether the menu is open', 'which tab is chosen', 'what lies in the cart'], 'Not state': ['the sum of the cart', 'whether the cart is empty', 'the title that came as a prop', 'the full name out of first and last name'] }, 'What can be calculated cannot be wrong. What is remembered twice will be different one day.'),
      note(
        'Two truths',
        'This cart remembers its drinks **and** the sum. Put in two drinks, then empty it:',
        react(`import { useState } from 'react';

export default function App() {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);

  function add() {
    setCart([...cart, 'Latte']);
    setTotal(total + 120);
  }
  return (
    <>
      <p>{cart.length} drinks, {total} pesos</p>
      <button onClick={add}>Latte</button>
      <button onClick={() => setCart([])}>Empty</button>
    </>
  );
}`),
        'Whoever wrote “Empty” did not know about `total`. That is not a careless mistake, it is a trap that was built in. As long as there are two memories, somebody will forget one.',
      ),
      fillreact(
        'One memory. The sum is calculated.',
        `import { useState } from 'react';

export default function App() {
  const [cart, setCart] = useState([]);
  const total = [[cart.length * 120|useState(0)|cart * 120]];

  return (
    <>
      <p>{cart.length} drinks, {total} pesos</p>
      <button onClick={() => setCart([...cart, 'Latte'])}>Latte</button>
      <button onClick={() => setCart([])}>Empty</button>
    </>
  );
}`,
        'A simple `const` in the component. At every drawing it is calculated again, so it is always right. And no, that is not slow: a computer multiplies a billion times per second.',
        { act: ['click Latte', 'click Latte'] },
      ),
      note(
        'Up to the common parent',
        'The search field knows the text. The list needs it. But the two are neighbors, and neighbors cannot look into each other. So the text moves **up**, to the nearest one above both:',
        graph([['a', 'App---text', 1, 0, 'gold'], ['s', 'Search', 0.4, 1], ['m', 'Menu', 1.6, 1]], [['a', 's', 'text, onText', 'both'], ['a', 'm', 'text']], 'The state lives in App. Search shows it and reports changes, Menu uses it'),
        react(`import { useState } from 'react';

const MENU = ['Latte', 'Mocha', 'Cocoa', 'Matcha latte'];

function Search({ text, onText }) {
  return (
    <input
      placeholder="Search"
      value={text}
      onChange={(e) => onText(e.target.value)}
    />
  );
}
function Menu({ text }) {
  const found = MENU.filter((d) =>
    d.toLowerCase().includes(text.toLowerCase()));
  return (
    <>
      <p className="muted">{found.length} of {MENU.length}</p>
      <ul>{found.map((d) => <li key={d}>{d}</li>)}</ul>
    </>
  );
}
export default function App() {
  const [text, setText] = useState('');
  return (
    <>
      <Search text={text} onText={setText} />
      <Menu text={text} />
    </>
  );
}`),
      ),
      fillreact(
        'Two thermometers that always show the same temperature.',
        `import { useState } from 'react';

function Field({ unit, value, onValue }) {
  return (
    <label>
      {unit}
      <input value={value} onChange={(e) => onValue(Number(e.target.value))} />
    </label>
  );
}

export default function App() {
  const [c, setC] = useState(30);
  return (
    <>
      <Field unit="Celsius" value={c} onValue={[[setC|c|setC()]]} />
      <Field
        unit="Fahrenheit"
        value={[[c * 9 / 5 + 32|c|(c - 32) * 5 / 9]]}
        onValue={(f) => setC((f - 32) * 5 / 9)}
      />
    </>
  );
}`,
        'One state, in Celsius, in the common parent. Fahrenheit is calculated, in both directions. Try both fields.',
        { act: ['type Celsius=100'] },
      ),
      order('Two components need the same state. What do you do?', ['Find the nearest component above both', 'Move the `useState` there', 'Hand the value down to both, as a prop', 'Hand down a function to the one that changes it', 'Delete the old `useState` below'], 'This is called lifting state up. You will do it once a week.'),
      note(
        'Do not allow what cannot be',
        'Somebody writes three switches for an order: `isSending`, `isSent`, `isBroken`. Each one true or false, that makes 8 combinations. What does it mean if it is being sent, has been sent and is broken? Nothing. But one day your page will be exactly there.',
        raw('jsx', `// 'typing', 'sending', 'sent' or 'broken'
const [status, setStatus] = useState('typing');`),
        'One word instead of three switches: 4 possibilities, all of them make sense. The best mistake is the one that cannot be written down.',
      ),
      fillreact(
        'Only one answer may be open at a time.',
        `import { useState } from 'react';

const FAQ = [
  { id: 1, q: 'Are you open on Sunday?', a: 'Until 6 PM.' },
  { id: 2, q: 'Is there Wi-Fi?', a: 'Talk to each other.' },
];

function Answer({ q, a, open, onOpen }) {
  return (
    <article>
      <button onClick={onOpen}>{q}</button>
      {open && <p>{a}</p>}
    </article>
  );
}

export default function App() {
  const [openId, setOpenId] = useState(1);
  return FAQ.map((x) => (
    <Answer
      key={x.id} q={x.q} a={x.a}
      open={[[openId === x.id|openId|true]]}
      onOpen={() => setOpenId([[x.id|true|openId]])}
    />
  ));
}`,
        'Do not remember in every answer whether it is open. Remember **once** which one is. Then two open ones are impossible.',
        { act: ['click Is there Wi-Fi?'] },
      ),
      note(
        'The memory of the wrong person',
        'You have written “I love you” to Kaye. Before sending, you tap on another name:',
        react(`import { useState } from 'react';

function Chat({ to }) {
  const [text, setText] = useState('');
  return (
    <label>
      To {to}:
      <input value={text} onChange={(e) => setText(e.target.value)} />
    </label>
  );
}

export default function App() {
  const [to, setTo] = useState('Kaye');
  return (
    <>
      {['Kaye', 'Boss'].map((x) => (
        <button key={x} onClick={() => setTo(x)}>{x}</button>
      ))}
      <Chat to={to} />
    </>
  );
}`),
        'React sees: at this place stands a `Chat`, before and after. Only a prop is different. So it keeps the memory. The cure is one word, and you know it already: `<Chat key={to} to={to} />`. Another key, another person, a fresh memory.',
      ),
      shows(
        'Somebody taps on “Boss”. What does the page show?',
        `import { useState } from 'react';

function Counter({ who }) {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{who}: {n}</button>;
}

export default function App() {
  const [who, setWho] = useState('Kaye');
  return (
    <>
      <button onClick={() => setWho('Boss')}>Boss</button>
      <Counter key={who} who={who} />
    </>
  );
}`,
        '[Boss] [Boss: 0]',
        ['[Boss] [Boss: 2]', '[Boss] [Kaye: 2]', '[Boss] [Kaye: 0]'],
        'Two taps for Kaye, then another key: the old counter is thrown away, and a new one begins at 0. Without the key, the Boss would have inherited the 2.',
        { act: ['click Kaye: 0', 'click Kaye: 1', 'click Boss'] },
      ),
      pick(
        '`function Tag({ color }) { const [c] = useState(color); … }`. The color comes as a prop. Later, the parent hands down another one. What happens?',
        ['Nothing. The start value is only used the first time', 'The tag changes its color', 'An error', 'Both colors are mixed'],
        'If it should always be the color of the parent, do not remember it. Just use the prop.',
      ),
      note(
        'Your turn',
        tryreact(
          'Splitting the bill. Remember only what has to be remembered. Then add: a tip in percent, and a button “one more person”.',
          `import { useState } from 'react';

export default function App() {
  const [bill, setBill] = useState(840);
  const [people, setPeople] = useState(4);

  return (
    <>
      <label>
        Bill
        <input
          value={bill}
          onChange={(e) => setBill(Number(e.target.value))}
        />
      </label>
      <p>{people} people, {(bill / people).toFixed(2)} each</p>
    </>
  );
}`,
        ),
      ),
    ],
    ['State is only what changes, does not come from above, and cannot be calculated', 'Two memories for the same thing will be different one day', 'Two neighbors need it: move it up to the nearest common parent', 'Instead of several switches, one status with a few words', 'Another `key` means: another one. The memory starts fresh'],
    [
      switches,
      pick('A list of students and a search field. What is state?', ['The search text', 'The students that were found', 'The number of students that were found', 'All three'], 'Found and number follow from the text and the list.'),
      pick('Two neighbors need the same state. Where does it go?', ['To the nearest component above both', 'Into each of them', 'Into a global variable', 'Into the lower one'], 'And from there down again, as props.'),
      pick('How do you give a component a fresh memory?', ['Give it another `key`', 'Call `useState` again', 'Change its props', 'Load the page again'], 'Another key means: this is somebody else.'),
      pick('Which start value counts in `useState(props.price)` when the price changes later?', ['The very first one', 'Always the newest one', 'The cheaper one', 'None, it is an error'], 'The start value is only read once.'),
    ],
  ),

  lesson(
    'Forms',
    'ask people for something, tell them kindly what is wrong, and send it exactly once',
    [
      note(
        'Who knows what is being typed?',
        react(`import { useState } from 'react';

export default function App() {
  const [who, setWho] = useState('');

  return (
    <>
      <label>
        Name on the cup
        <input
          value={who}
          onChange={(e) => setWho(e.target.value)}
        />
      </label>
      <p>{who ? 'One coffee for ' + who + '!' : 'For whom?'}</p>
    </>
  );
}`),
        'With every letter, a little round trip: key, `onChange`, state, drawing. The field does not decide what stands in it. It shows the state, and reports wishes. That is called a **controlled** field.',
      ),
      shows(
        'Only half of it. Somebody types “Ana” and wonders. What stands in the field?',
        `import { useState } from 'react';

export default function App() {
  const [who] = useState('Ben');
  return <input aria-label="Name" value={who} />;
}`,
        '_Ben_',
        ['_Ana_', '_BenAna_', '__'],
        'The state says Ben, and nobody changes the state. So Ben it is, however hard you type. React warns about it in the console.',
        { act: ['type Name=Ana'], oops: true },
      ),
      fillreact(
        'A field for the plate number. It writes capital letters by itself.',
        `import { useState } from 'react';

export default function App() {
  const [plate, setPlate] = useState('');
  return (
    <label>
      Plate
      <input
        [[value|defaultValue|text]]={plate}
        onChange={(e) => setPlate([[e.target.value|e.value|e.target]].toUpperCase())}
      />
    </label>
  );
}`,
        '`e` is the event, `e.target` is the field, `e.target.value` is the text. And because you control the field, you may change what is typed on the way.',
        { act: ['type Plate=abc 1234'] },
      ),
      note(
        'Many fields, one object',
        'Eight fields, eight states? Take one object, and let the name of the field say what is meant:',
        react(`import { useState } from 'react';

export default function App() {
  const [f, setF] = useState({ who: '', drink: 'Latte' });

  const put = (e) =>
    setF({ ...f, [e.target.name]: e.target.value });

  return (
    <>
      <label>
        Name
        <input name="who" value={f.who} onChange={put} />
      </label>
      <label>
        Drink
        <select name="drink" value={f.drink} onChange={put}>
          <option>Latte</option>
          <option>Mocha</option>
        </select>
      </label>
      <p>{f.drink} for {f.who || '…'}</p>
    </>
  );
}`),
        'Square brackets in an object mean: the name of the key stands in this variable.',
      ),
      fillreact(
        'One function for both fields.',
        `import { useState } from 'react';

export default function App() {
  const [f, setF] = useState({ street: '', town: '' });

  const put = (e) =>
    setF({ ...f, [[[e.target.name]|name|town]]: e.target.value });

  return (
    <>
      <input aria-label="Street" name="street" value={f.street} onChange={put} />
      <input aria-label="Town" name="town" value={f.town} onChange={put} />
      <p>{f.street}, {f.town}</p>
    </>
  );
}`,
        'Without the brackets, the key would really be called “name”, and both fields would stay empty.',
        { act: ['type Street=Rizal St', 'type Town=Naga'] },
      ),
      note(
        'The form sends, not the button',
        react(`import { useState } from 'react';

export default function App() {
  const [who, setWho] = useState('');
  const [sent, setSent] = useState('');

  function send(e) {
    e.preventDefault();
    setSent(who);
    setWho('');
  }
  return (
    <form onSubmit={send}>
      <label>
        Name
        <input value={who} onChange={(e) => setWho(e.target.value)} />
      </label>
      <button>Order</button>
      {sent && <p>Thank you, {sent}!</p>}
    </form>
  );
}`),
        '`onSubmit` belongs to the `<form>`. Then the Enter key works as well, and the “Go” on the phone, and the browser may check the fields before.',
        'A browser from 1995 sends a form by **loading a new page**. It still does. `e.preventDefault()` says: thank you, I will do that myself.',
      ),
      fillreact(
        'Somebody presses “Order”, and the page is loaded again. All gone. Repair it.',
        `import { useState } from 'react';

export default function App() {
  const [n, setN] = useState(0);

  function send(e) {
    [[e.preventDefault()|e.stopPropagation()|return false]];
    setN(n + 1);
  }
  return (
    <form [[onSubmit={send}|onSubmit={send()}|onClick="send"]]>
      <p>{n} orders</p>
      <button>Order</button>
    </form>
  );
}`,
        '`stopPropagation` only keeps the event away from the parents. And `return false` helped in very old pages. In React it does not.',
        { act: ['click Order'] },
      ),
      note(
        'What is wrong, please?',
        'The mistake is calculated, not remembered. Only **whether somebody has tried** is remembered. Nobody wants to be scolded before typing the first letter.',
        react(`import { useState } from 'react';

export default function App() {
  const [phone, setPhone] = useState('');
  const [tried, setTried] = useState(false);

  const wrong = /^09\\d{9}$/.test(phone)
    ? null
    : 'Eleven digits, beginning with 09.';

  function send(e) {
    e.preventDefault();
    setTried(true);
    if (!wrong) console.log('sent', phone);
  }
  return (
    <form onSubmit={send} noValidate>
      <label>
        Mobile number
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-invalid={tried && !!wrong}
        />
      </label>
      {tried && wrong && <p role="alert">{wrong}</p>}
      <button>Send</button>
    </form>
  );
}`),
        '`role="alert"` makes a screen reader say it out loud. And the server checks **everything again**. What happens in the browser is a courtesy, not a protection.',
      ),
      shows(
        'Somebody types 0917, presses “Send”, and then types the whole number. What does the page show?',
        `import { useState } from 'react';

export default function App() {
  const [phone, setPhone] = useState('');
  const [tried, setTried] = useState(false);
  const ok = phone.length === 11;
  return (
    <form onSubmit={(e) => { e.preventDefault(); setTried(true); }}>
      <input aria-label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
      {tried && !ok && <p>Eleven digits, please.</p>}
      <button>Send</button>
    </form>
  );
}`,
        '_09171234567_\n[Send]',
        ['_09171234567_\nEleven digits, please.\n[Send]', '_0917_\nEleven digits, please.\n[Send]', '_0917_\n[Send]'],
        'The message disappears with the last digit, by itself. Nobody has to clean up, because it was never remembered.',
        { act: ['type Phone=0917', 'click Send', 'type Phone=09171234567'] },
      ),
      note(
        'Less work: action',
        'Often you do not need every single letter. Only the result, when it is sent. Since React 19, a form takes a function as its `action`:',
        react(`import { useState } from 'react';

export default function App() {
  const [orders, setOrders] = useState([]);

  function add(form) {
    const o = {
      id: crypto.randomUUID(),
      who: form.get('who'),
      drink: form.get('drink'),
    };
    setOrders((all) => [...all, o]);
  }
  return (
    <>
      <form action={add}>
        <label>Name <input name="who" required /></label>
        <label>Drink <input name="drink" required /></label>
        <button>Order</button>
      </form>
      {orders.map((o) => (
        <p key={o.id}>{o.drink} for {o.who}</p>
      ))}
    </>
  );
}`),
        'No state for the fields, no `onChange`, no `preventDefault`. React collects everything that has a `name`, and empties the form afterwards. Such fields are called **uncontrolled**.',
      ),
      note(
        'While the kitchen thinks',
        'Sending takes time, and it can fail. `useActionState` takes care of both. It gives you three things: the last answer, the function for the form, and whether it is still running.',
        react(`import { useActionState } from 'react';

async function order(last, form) {
  const r = await fetch('/api/orders', {
    method: 'POST',
    body: JSON.stringify({ who: form.get('who') }),
  });
  if (!r.ok) return { error: 'The kitchen says no.' };
  return { ok: 'Coming, ' + form.get('who') + '!' };
}

export default function App() {
  const [answer, send, busy] = useActionState(order, {});
  return (
    <form action={send}>
      <label>Name <input name="who" required /></label>
      <button disabled={busy}>
        {busy ? 'Sending…' : 'Order'}
      </button>
      {answer.error && <p role="alert">{answer.error}</p>}
      {answer.ok && <p>{answer.ok}</p>}
    </form>
  );
}`, { api: "(url, { body, say }) => (body.who === 'Boss' ? say(500, null, 900) : say(201, {}, 1200))" }),
        'Order for Ana. Then for Boss: this kitchen does not like him. The gray button is important: whoever taps twice because nothing happens would otherwise pay twice.',
      ),
      fillreact(
        'The button waits, and the answer appears.',
        `import { useActionState } from 'react';

async function join(last, form) {
  await fetch('/api/join', { method: 'POST' });
  return 'Welcome, ' + form.get('who') + '!';
}

export default function App() {
  const [[[text, send, busy]|[send, text, busy]|[busy, send, text]]] = useActionState(join, '');
  return (
    <form action={send}>
      <input aria-label="Name" name="who" />
      <button disabled={[[busy|!busy|text]]}>Join</button>
      <p>{text}</p>
    </form>
  );
}`,
        'First the answer, then the function, then “is it running?”.',
        { api: '() => ({ ok: true })', act: ['type Name=Ana', 'click Join', 'wait 1000'] },
      ),
      note(
        'The other fields',
        table(['Field', 'Shows', 'Reports'], ['text, textarea, select', '`value`', '`e.target.value`'], ['checkbox', '`checked`', '`e.target.checked`'], ['radio', '`checked={size === "L"}`', '`e.target.value`'], ['file', 'nothing', '`e.target.files[0]`']),
        'Two details: a `<textarea>` in React also has a `value`, not a text between its tags. And what comes out of a field is always a **text**, also with `type="number"`. If you want to calculate: `Number(…)`.',
      ),
      match('What do you read?', { 'Has the checkmark been set?': '`e.target.checked`', 'What stands in the text field?': '`e.target.value`', 'Which picture was chosen?': '`e.target.files[0]`', 'The field `who` in an action': "`form.get('who')`" }, 'Checkboxes are the ones that everybody gets wrong once.'),
      note(
        'What people are grateful for',
        list('Every field has a `<label>`. A placeholder is none: it disappears', 'The right keyboard: `type="email"`, `type="tel"`, `inputMode="numeric"`', '`autoComplete="name"`, and the phone fills it in', 'After a mistake, everything that was typed is still there', 'The button says what happens: “Order for 240 pesos”, not “OK”'),
        'For forms with 40 fields there are libraries such as React Hook Form, together with a library that describes what is allowed, such as Zod. For five fields, you do not need them.',
      ),
      note(
        'Your turn',
        tryreact(
          'A sign-up for the sports fest. Add: a choice of the sport (`select`), a checkmark “I can swim”, and a message if the name is shorter than 2 letters.',
          `import { useState } from 'react';

export default function App() {
  const [list, setList] = useState([]);

  function join(form) {
    const who = form.get('who');
    setList((l) => [...l, who]);
  }
  return (
    <>
      <form action={join}>
        <label>Name <input name="who" /></label>
        <button>I am in</button>
      </form>
      <p>{list.length} people: {list.join(', ')}</p>
    </>
  );
}`,
        ),
      ),
    ],
    ['Controlled: `value` shows the state, `onChange` changes it. One without the other is a dead field', '`onSubmit` on the form, and `e.preventDefault()`', 'What is wrong is calculated. Whether somebody has tried is remembered', '`<form action={send}>` hands you all fields with a name, without state', '`useActionState`: the answer, the function, and is it still running? Switch off the button meanwhile'],
    [
      pick('A field has `value={x}`, but no `onChange`. What happens when somebody types?', ['Nothing. The field shows what the state says', 'It works normally', 'The page crashes', 'The state changes by itself'], 'And React warns you in the console.'),
      pick('Why `onSubmit` on the form, and not `onClick` on the button?', ['The Enter key and the keyboard of the phone send, too', 'It is faster', '`onClick` does not exist on buttons', 'The button has no event'], 'A form can be sent in several ways.'),
      pick('What does `e.preventDefault()` do in a form?', ['It keeps the browser from loading a new page', 'It checks the fields', 'It empties the form', 'It sends the form'], 'The oldest habit of the web, switched off.'),
      pick('Your form checks everything in the browser. Does the server have to check it as well?', ['Yes. Anybody can send something without your form', 'No, that is done twice', 'Only on Sundays', 'Only with passwords'], 'The browser belongs to the user. Everything in it can be changed.'),
      pick('`<input type="number" />`, somebody types 5. What is `e.target.value + 1`?', ['The text “51”', 'The number 6', 'NaN', 'An error'], 'Out of fields come texts. `Number(e.target.value) + 1`.'),
    ],
  ),

  lab(
    'The menu that calculates',
    'Kape ni Kuya gets an order page. You build it piece by piece, and after every step it runs.',
    note(
      'What Kuya wants',
      'He has drawn it on a napkin: all drinks with a plus and a minus. Below that the sum. And a button to order, but only if there is something to order.',
      steps('The drinks as a list', 'A piece for one drink, with plus and minus', 'One memory: how many of which', 'The sum, calculated', 'Search', 'Order, and begin again'),
      'You will always see the whole app. Only the gaps are yours.',
    ),
    fillreact(
      'Step 1. The list, without movement.',
      `const MENU = [
  { id: 'latte', title: 'Latte', price: 120 },
  { id: 'mocha', title: 'Mocha', price: 135 },
  { id: 'cocoa', title: 'Cocoa', price: 110 },
];

export default function App() {
  return (
    <>
      <h1>Kape ni Kuya</h1>
      {[[MENU.map|MENU.forEach|MENU.filter]]((d) => (
        <p key={[[d.id|d|MENU]]}>
          {d.title}, {d.price} pesos
        </p>
      ))}
    </>
  );
}`,
      'Three objects, three lines. The key is the id.',
    ),
    fillreact(
      'Step 2. A component for one drink. It remembers nothing. It only reports that somebody has tapped.',
      `function Drink({ title, price, n, onChange }) {
  return (
    <article>
      <b>{title}</b>, {price} pesos
      <div>
        <button disabled={[[n === 0|n > 0|n]]} onClick={() => onChange(-1)}>−</button>
        {n}
        {' '}
        <button onClick={[[() => onChange(1)|onChange(1)|onChange]]}>+</button>
      </div>
    </article>
  );
}

export default function App() {
  return (
    <Drink title="Latte" price={120} n={0} onChange={(x) => console.log('change', x)} />
  );
}`,
      'With 0 cups there is no minus. And `onChange` alone would hand over the event of the click, not the 1.',
      { act: ['click +', 'click +'] },
    ),
    fillreact(
      'Step 3. One memory for the whole cart: an object with the number of each drink.',
      `import { useState } from 'react';
import { Drink, MENU } from './parts.jsx';

export default function App() {
  const [cart, setCart] = useState({});

  const change = (id, by) =>
    setCart((c) => ({ [[...c, [id]: (c[id] ?? 0) + by|[id]: (c[id] ?? 0) + by|...c, id: (c[id] ?? 0) + by]] }));

  return MENU.map((d) => (
    <Drink
      key={d.id}
      title={d.title}
      price={d.price}
      n={[[cart[d.id] ?? 0|cart[d.id]|cart.id ?? 0]]}
      onChange={(by) => change(d.id, by)}
    />
  ));
}`,
      'At the beginning the object is empty, so nothing stands under latte: `?? 0`. And without `...c`, every tap would throw all other drinks out of the cart.',
      {
        act: ['click +', 'click +#2'],
        files: { 'parts.jsx': PARTS },
      },
    ),
    fillreact(
      'Step 4. The sum. Remember nothing, calculate.',
      `import { useState } from 'react';
import { Menu, MENU } from './parts.jsx';

export default function App() {
  const [cart, setCart] = useState({ latte: 1, cocoa: 2 });

  const total = MENU.[[reduce|map|filter]](
    (sum, d) => sum + d.price * (cart[d.id] ?? 0),
    [[0|''|MENU]],
  );
  return (
    <>
      <Menu cart={cart} setCart={setCart} />
      <h2>Together {total} pesos</h2>
      <button disabled={total === 0}>Order</button>
    </>
  );
}`,
      '120 + 2 × 110 = 340. If the sum begins with an empty text, you get a very long number.',
      { files: { 'parts.jsx': PARTS } },
    ),
    fillreact(
      'Step 5. Search. The cart must not forget anything while somebody is searching.',
      `import { useState } from 'react';
import { Menu, MENU } from './parts.jsx';

export default function App() {
  const [cart, setCart] = useState({});
  const [text, setText] = useState('');

  const found = MENU.filter((d) =>
    d.title.toLowerCase().[[includes|equals|length]](text.toLowerCase()));

  return (
    <>
      <input aria-label="Search" placeholder="Search" value={text} onChange={(e) => setText(e.target.value)} />
      {[[found.length === 0|found.length|!found]] && <p>Nothing called “{text}”.</p>}
      <Menu menu={found} cart={cart} setCart={setCart} />
    </>
  );
}`,
      'The cart lives in App, and not in the rows. So a drink that is not shown right now does not forget its number. And an empty list counts as true: `!found` would never be.',
      { act: ['click +', 'type Search=xyz'], files: { 'parts.jsx': PARTS } },
    ),
    fillreact(
      'Step 6. Order, say thank you, and start again with an empty cart.',
      `import { useState } from 'react';
import { Menu } from './parts.jsx';

export default function App() {
  const [cart, setCart] = useState({ mocha: 2 });
  const [status, setStatus] = useState('choosing');
  const cups = Object.values(cart).reduce((a, b) => a + b, 0);

  function order() {
    setStatus('sent');
    setCart([[{}|null|cart]]);
  }
  if (status === 'sent') {
    return (
      <>
        <h1>Thank you!</h1>
        <button onClick={() => setStatus([['choosing'|'sent'|status]])}>Once more</button>
      </>
    );
  }
  return (
    <>
      <Menu cart={cart} setCart={setCart} />
      <button disabled={cups === 0} onClick={order}>Order {cups} cups</button>
    </>
  );
}`,
      'Two pages, one status. After “Once more”, the cart has to be empty, but it has to be a cart: `Object.values(null)` crashes.',
      { act: ['click Order 2 cups', 'click Once more'], files: { 'parts.jsx': PARTS } },
    ),
    pick(
      'Kuya wants the number of cups in the header of the website, too. Where does the cart live from now on?',
      ['One floor higher, above header and menu', 'In the header', 'Twice: in the header and in the menu', 'In `parts.jsx`, as a global variable'],
      'The nearest common parent. The cart moves up, everything else stays.',
    ),
    note(
      'Your turn',
      tryreact(
        'The whole page. Add what Kuya has forgotten: a “Remove all” button, a free cookie from 500 pesos on, and the drinks sorted by price.',
        `import { useState } from 'react';
import { Drink, MENU } from './parts.jsx';

export default function App() {
  const [cart, setCart] = useState({});
  const change = (id, by) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + by }));
  const total = MENU.reduce((sum, d) => sum + d.price * (cart[d.id] ?? 0), 0);

  return (
    <>
      <h1>Kape ni Kuya</h1>
      {MENU.map((d) => (
        <Drink
          key={d.id}
          title={d.title}
          price={d.price}
          n={cart[d.id] ?? 0}
          onChange={(by) => change(d.id, by)}
        />
      ))}
      <h2>Together {total} pesos</h2>
    </>
  );
}`,
        { files: { 'parts.jsx': PARTS } },
      ),
    ),
  ),

  lesson(
    'Effects, and when you do not need them',
    'keep something outside of React in step, tidy up behind yourself, and leave out three effects of four',
    [
      note(
        'Three places for your code',
        table(['Where', 'For what'], ['in the component itself', 'calculate what should be shown'], ['in a function like `onClick`', 'somebody **did** something'], ['in `useEffect`', 'something **outside** has to fit to what is shown']),
        'Outside: the title in the tab of the browser, a clock, a connection to a chat, a map from another company. React does not know them. An **effect** builds a bridge: after the drawing, bring the outside in step.',
        react(`import { useEffect, useState } from 'react';

export default function App() {
  const [mails, setMails] = useState(3);

  useEffect(() => {
    document.title = mails + ' new mails';
  }, [mails]);

  return (
    <button onClick={() => setMails((x) => x + 1)}>
      A mail arrives
    </button>
  );
}`),
        'Look at the bar of the little browser.',
      ),
      note(
        'The list at the end',
        table(['You write', 'It runs'], ['`useEffect(f, [a, b])`', 'at first, and whenever a or b is different'], ['`useEffect(f, [])`', 'once, when it appears'], ['`useEffect(f)`', 'after **every** drawing. Hardly ever what you want']),
        'You do not choose what stands in this list. **Everything from the component that is used inside** has to be in it. Your editor checks that and complains. It is right more often than you think.',
      ),
      shows(
        'What stands in the console, after one tap?',
        `import { useEffect, useState } from 'react';

export default function App() {
  const [n, setN] = useState(1);
  console.log('draw', n);

  useEffect(() => {
    console.log('effect', n);
  }, [n]);

  return <button onClick={() => setN(n + 1)}>+</button>;
}`,
        'draw 1\neffect 1\ndraw 2\neffect 2',
        ['effect 1\ndraw 1\neffect 2\ndraw 2', 'draw 1\ndraw 2\neffect 2', 'draw 1\neffect 1\neffect 2\ndraw 2'],
        'First the picture, then the effect. Always in this order, so that nobody has to wait for the effect to see the page.',
        { act: ['click +'], log: true },
      ),
      note(
        'Switch off the light when you leave',
        'A clock that nobody stops goes on ticking, even when the component has long been gone. So an effect may give back a function that **tidies up**:',
        react(`import { useEffect, useState } from 'react';

function Clock() {
  const [s, setS] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setS((x) => x + 1), 1000);
    console.log('clock on');
    return () => {
      clearInterval(t);
      console.log('clock off');
    };
  }, []);

  return <h1>{s} s</h1>;
}

export default function App() {
  const [on, setOn] = useState(true);
  return (
    <>
      <button onClick={() => setOn(!on)}>Show, hide</button>
      {on && <Clock />}
    </>
  );
}`),
        'It is called when the component disappears, **and** before the effect runs the next time.',
      ),
      shows(
        'Somebody changes the room. What stands in the console?',
        `import { useEffect, useState } from 'react';

export default function App() {
  const [room, setRoom] = useState('lobby');

  useEffect(() => {
    console.log('join', room);
    return () => console.log('leave', room);
  }, [room]);

  return <button onClick={() => setRoom('kitchen')}>Kitchen</button>;
}`,
        'join lobby\nleave lobby\njoin kitchen',
        ['join lobby\njoin kitchen\nleave lobby', 'join lobby\njoin kitchen', 'join lobby\nleave kitchen\njoin kitchen'],
        'First tidy up the old one, with the old value. Then the new one. So you are never in two rooms at the same time.',
        { act: ['click Kitchen'], log: true },
      ),
      fillreact(
        'Whoever has gone home should not hear any more calls. Tap “Go home”, then “Call”.',
        `import { useEffect, useState } from 'react';

function Ear() {
  useEffect(() => {
    const hear = () => console.log('I can hear you!');
    window.addEventListener('call', hear);
    return () => window.[[removeEventListener|addEventListener|clearInterval]]('call', hear);
  }, []);
  return <p>👂</p>;
}

export default function App() {
  const [here, setHere] = useState(true);
  const call = () => window.dispatchEvent(new Event('call'));
  return (
    <>
      {here && <Ear />}
      <button onClick={() => setHere(false)}>Go home</button>
      <button onClick={call}>Call</button>
    </>
  );
}`,
        'Whoever subscribes has to cancel, with exactly the same function. That is why it has a name. Otherwise, after ten visits, ten ghosts are standing around and listening.',
        { act: ['click Go home', 'click Call'] },
      ),
      note(
        'Everything twice?',
        'In development, `StrictMode` puts every new component in, takes it out again, and puts it back in. So your effect runs twice:',
        react(`import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

function Chat() {
  useEffect(() => {
    console.log('connected');
    return () => console.log('hung up');
  }, []);
  return <p>Chat</p>;
}

createRoot(document.getElementById('root')).render(
  <StrictMode><Chat /></StrictMode>,
);`, { name: 'main.jsx' }),
        'That is no mistake. It is a fire drill: does it still work if somebody leaves and comes back? If “connected” appeared twice without “hung up” in between, you would have forgotten to tidy up. In the finished app it happens only once.',
        careful('Do not remove StrictMode to make it quiet. That is like taking the battery out of the smoke detector.'),
      ),
      note(
        'You do not need one for this',
        'Most effects in the world are unnecessary. The most frequent one calculates something:',
        raw('jsx', `const [first, setFirst] = useState('Ana');
const [last, setLast] = useState('Santos');
const [full, setFull] = useState('');

useEffect(() => {
  setFull(first + ' ' + last);
}, [first, last]);`, { file: 'Please not' }),
        'It draws with the old name, then runs the effect, then draws **again**. Two memories, two drawings, for this:',
        raw('jsx', "const full = first + ' ' + last;", { file: 'Better' }),
      ),
      shows(
        'How often does it draw at the beginning?',
        `import { useEffect, useState } from 'react';

export default function App() {
  const [price] = useState(100);
  const [total, setTotal] = useState(0);
  console.log('draw with', total);

  useEffect(() => {
    setTotal(price * 3);
  }, [price]);

  return <p>{total}</p>;
}`,
        'draw with 0\ndraw with 300',
        ['draw with 300', 'draw with 0', 'draw with 0\ndraw with 100\ndraw with 300'],
        'For a short moment, a wrong price stands on the page. `const total = price * 3` would have been right at once.',
        { log: true },
      ),
      sort(
        'Where does it belong?',
        { Calculate: ['the sum of the cart', 'the sorted list', 'whether the button is gray'], 'In onClick': ['send the order', 'save the form', 'show “Thank you”'], Effect: ['connect to the chat of this room', 'keep the title of the tab up to date', 'listen to the size of the window'] },
        'Ask: **why** does this code run? Because somebody tapped: event. Because the component is visible: effect. Because you need the value for the drawing: calculate.',
      ),
      pick(
        'After ordering, a “Thank you” should be sent to the server. A colleague writes: `useEffect(() => { if (ordered) sendThanks(); }, [ordered])`. Why is that a bad idea?',
        ['It should happen because somebody ordered, not because something was drawn. It belongs into the function of the button', 'Effects cannot send anything', 'It needs a second list', '`ordered` is a reserved word'],
        'If the customer comes back to this page and `ordered` is still true, he gets thanked again. And again.',
      ),
      note(
        'The merry-go-round',
        'An effect sets a state. The state draws. After the drawing, the effect runs:',
        raw('jsx', `useEffect(() => {
  setN(n + 1);
}, [n]);`),
        'React stops this at some point and complains in the console: “Maximum update depth exceeded”.',
        'It is harder to see with an object. `{ town: "Naga" }` is a **new** object at every drawing, even if the same thing stands in it. If it is in the list, the effect always runs. Take what is inside: `[place.town]` instead of `[place]`.',
      ),
      fillreact(
        'The effect should only run when the town changes, not with every tap.',
        `import { useEffect, useState } from 'react';

function Weather({ place }) {
  useEffect(() => {
    console.log('ask for', place.town);
  }, [[[place.town]|[place]|[place, {}]]]);
  return <p>{place.town}</p>;
}

export default function App() {
  const [n, setN] = useState(0);
  return (
    <>
      <button onClick={() => setN(n + 1)}>Tap {n}</button>
      <Weather place={{ town: 'Naga' }} />
    </>
  );
}`,
        'Texts are compared by what stands in them, objects by whether it is the same one. Look into the console: it asks once.',
        { act: ['click Tap 0', 'click Tap 1'] },
      ),
      note(
        'A photo in the clock',
        'This clock stops at 1. Why?',
        react(`import { useEffect, useState } from 'react';

export default function App() {
  const [s, setS] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setS(s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  return <h1>{s}</h1>;
}`),
        'The effect ran once, in the first drawing. Its function took the photo of that moment with it: `s` is 0, forever. So every second it orders 0 + 1. You know the cure from the class about state: hand over a rule, `setS((x) => x + 1)`.',
        'The editor would have told you: “s is missing in the list.” Listen to it, even if you then solve it in another way.',
      ),
      fillreact(
        'Now it really counts.',
        `import { useEffect, useState } from 'react';

export default function App() {
  const [s, setS] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setS([[(x) => x + 1|s + 1|s++]]), 1000);
    return () => clearInterval(t);
  }, []);

  return <h1>{s} s</h1>;
}`,
        'A rule does not need a photo. It gets the newest value from React.',
        { act: ['wait 5000'] },
      ),
      note(
        'Your turn',
        tryreact(
          'A stopwatch for instant noodles: 180 seconds. Add a pause button, and let the title of the tab show the time that is left.',
          `import { useEffect, useState } from 'react';

export default function App() {
  const [left, setLeft] = useState(180);

  useEffect(() => {
    const t = setInterval(() => {
      setLeft((x) => Math.max(0, x - 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  return left ? <h1>{left} s</h1> : <h1>🍜 Eat!</h1>;
}`,
        ),
      ),
    ],
    ['An effect keeps something **outside** of React in step with what is shown', 'It runs after the drawing, whenever something in its list is different', 'What it begins, it has to end: give back a function that tidies up', 'No effect to calculate something, and none for what somebody did', 'In a timer, take the rule: `setS((x) => x + 1)`. The photo is old'],
    [
      deps,
      deps,
      pick('When does the function that tidies up run?', ['When the component goes, and before the effect runs again', 'Directly after the effect', 'Only when the browser is closed', 'Once per second'], 'With the values from the time when the effect began.'),
      pick('The sum of a cart should be on the page. What do you need?', ['A simple `const`', 'An effect and a state', 'Only an effect', 'A timer'], 'What can be calculated is calculated during the drawing.'),
      pick('In development, your effect runs twice. What do you do?', ['Check that it tidies up behind itself', 'Remove StrictMode', 'Count, and skip the second time', 'Report a bug to React'], 'It is a drill.'),
      pick('Your effect has `[options]` in its list, and `options` is written as `{ page: 1 }` in the component. How often does it run?', ['After every drawing', 'Once', 'Never', 'Twice'], 'A new object every time. Put `options.page` into the list, or move the object into the effect.'),
    ],
  ),
];
