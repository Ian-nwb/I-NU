/** Web Programming, fourth part: looks, speed, types, tests, and the project. */
import { cut, put } from '../lang/variants.ts';
import { app, careful, fillraw, fillreact, key, lesson, list, match, note, one, order, pick, project, raw, react, shows, sort, steps, table, tryreact, value, type Maker } from './types.ts';

const load: Maker = (r) => {
  const [kb, mbit] = [one(r, [100, 250, 500, 1000]), one(r, [2, 4, 8])];
  const s = (kb * 8) / 1000 / mbit;
  return value(`Your JavaScript has ${kb} KB. The bus has a connection of ${mbit} megabits per second. How many seconds does only the download take?`, s, `${kb} KB are ${(kb * 8) / 1000} megabits (1 byte = 8 bits). Divided by ${mbit}: ${s} s. After that, the phone still has to read it all.`);
};
const rows: Maker = (r) => {
  const [n, h, w] = [one(r, [5000, 10000, 20000]), one(r, [40, 50, 80]), one(r, [400, 800])];
  return value(`A list with ${n.toLocaleString('en')} rows, each ${h} pixels high. The window is ${w} pixels high. How many rows can be seen at the same time?`, w / h, `${w} / ${h} = ${w / h}. All others are only there to make the phone hot.`);
};
const which: Maker = (r) => {
  const [what, right, why] = one(r, [
    ['The big picture at the top only appears after 6 seconds', 'LCP', 'Largest Contentful Paint: when is the most important thing there? Good up to 2.5 seconds.'],
    ['You tap on a button, and for half a second nothing happens', 'INP', 'Interaction to Next Paint: how long until something can be seen after a tap? Good up to 200 ms.'],
    ['You want to tap on “Cancel”, an ad pushes everything down, and you tap on “Buy”', 'CLS', 'Cumulative Layout Shift: how much does the page jump around? Good up to 0.1.'],
  ] as const);
  return pick(`${what}. Which measurement is bad?`, [right, ...['LCP', 'INP', 'CLS'].filter((x) => x !== right)], why);
};

const DIALOG = `import { useRef } from 'react';

export default function App() {
  const box = useRef(null);
  return (
    <>
      <button onClick={() => box.current.showModal()}>
        Delete account
      </button>
      <dialog ref={box}>
        <p>Really? Even the photos?</p>
        <button onClick={() => box.current.close()}>
          No, sorry
        </button>
      </dialog>
    </>
  );
}`;

/* ------------------------------------------------- the files of the project */
const solved = (code: string) => put(cut(code), []);

const MONEY = `// Everything in centavos: whole numbers, nothing gets lost.
export const peso = (c) => '₱' + (c / 100).toFixed(2);

/** Who is owed how much? Minus means: has to pay. */
export function balance(people, costs) {
  const b = Object.fromEntries(people.map((p) => [p.id, 0]));
  for (const c of costs) {
    b[c.by] [[+=|-=|=]] c.amount;
    const share = Math.[[floor|ceil|sqrt]](c.amount / people.length);
    let rest = c.amount - share * people.length;
    for (const p of people) {
      b[p.id] -= share + (rest-- > 0 ? 1 : 0);
    }
  }
  return b;
}`;
const SETTLE = `/** As few payments as possible: whoever owes pays whoever is owed. */
export function settle(b) {
  const plus = Object.entries(b).filter(([, x]) => x [[>|<|===]] 0);
  const minus = Object.entries(b).filter(([, x]) => x < 0);
  const moves = [];

  while (plus.length && minus.length) {
    const amount = Math.[[min|max|abs]](plus[0][1], -minus[0][1]);
    moves.push({ from: minus[0][0], to: plus[0][0], amount });
    plus[0][1] -= amount;
    minus[0][1] += amount;
    if (plus[0][1] === 0) plus.shift();
    if (minus[0][1] === 0) minus.shift();
  }
  return moves;
}`;
const STORED = `import { useEffect, useReducer } from 'react';

/** Like useReducer, but it is still there tomorrow. */
export function useStored(name, rules, start) {
  const [state, send] = useReducer(rules, start, (s) => {
    const old = localStorage.getItem(name);
    return old ? [[JSON.parse(old)|old|JSON.stringify(old)]] : s;
  });
  useEffect(() => {
    localStorage.setItem(name, JSON.stringify(state));
  }, [name, [[state|send|localStorage]]]);

  return [state, send];
}`;
const RULES = `export const START = { people: [], costs: [] };

export function rules(s, msg) {
  switch (msg.do) {
    case 'person':
      return { ...s, people: [...s.people, { id: msg.id, who: msg.who }] };
    case 'cost':
      return { ...s, costs: [[[...s.costs, msg.cost]|s.costs.push(msg.cost)|[msg.cost]]] };
    case 'drop':
      return { ...s, costs: s.costs.filter((c) => c.id [[!==|===|!=!]] msg.id) };
    default:
      throw new Error('What is ' + msg.do + '?');
  }
}`;
const PEOPLE = `export function People({ people, send }) {
  function add(form) {
    const who = form.get('who').trim();
    if ([[who|!who|form]]) send({ do: 'person', id: crypto.randomUUID(), who });
  }
  return (
    <>
      <h1>Who is in?</h1>
      {people.length === 0 && <p>Nobody yet. Begin with yourself.</p>}
      <ul>
        {people.map((p) => <li key={p.id}>{p.who}</li>)}
      </ul>
      <form [[action|onClick|value]]={add}>
        <label>Name <input name="who" /></label>
        <button>Add</button>
      </form>
    </>
  );
}`;
const COSTS = `import { peso } from './money.js';

export function Costs({ people, costs, send }) {
  const name = (id) => people.find((p) => p.id === id)?.who;

  function add(form) {
    const amount = Math.round([[Number(form.get('amount')) * 100|form.get('amount')|Number(form.get('amount'))]]);
    if (!(amount > 0)) return;
    send({
      do: 'cost',
      cost: {
        id: crypto.randomUUID(),
        by: form.get('by'),
        what: form.get('what') || 'Something',
        amount,
      },
    });
  }
  if (people.length < 2) return <p>First add at least two people.</p>;
  return (
    <>
      <h1>What did it cost?</h1>
      {costs.map((c) => (
        <p key={c.id}>
          {c.what}, {peso(c.amount)}, by {name(c.by)}
          <button aria-label={'Remove ' + c.what} onClick={() => send({ do: 'drop', id: c.id })}>🗑</button>
        </p>
      ))}
      <form action={add}>
        <label>What <input name="what" /></label>
        <label>Pesos <input name="amount" inputMode="decimal" /></label>
        <label>
          Paid by
          <select name="by">
            {people.map((p) => <option key={p.id} value={[[p.id|p.who|p]]}>{p.who}</option>)}
          </select>
        </label>
        <button>Add</button>
      </form>
    </>
  );
}`;
const RESULT = `import { balance, peso } from './money.js';
import { settle } from './settle.js';

export function Result({ people, costs }) {
  const name = (id) => people.find((p) => p.id === id)?.who;
  const total = costs.[[reduce|map|filter]]((s, c) => s + c.amount, 0);
  const moves = settle(balance(people, costs));

  return (
    <>
      <h1>Together {peso(total)}</h1>
      {[[moves.length === 0|moves|!moves]] && <p>Nobody owes anything. A miracle.</p>}
      {moves.map((m) => (
        <article key={m.from + m.to}>
          <b>{name(m.from)}</b> gives <b>{name(m.to)}</b> {peso(m.amount)}
        </article>
      ))}
    </>
  );
}`;
const FRAME = `import { BrowserRouter, NavLink, Route, Routes } from 'react-router';
import { Costs } from './Costs.jsx';
import { People } from './People.jsx';
import { Result } from './Result.jsx';
import { rules, START } from './rules.js';
import { useStored } from './useStored.js';

export default function App() {
  const [bill, send] = useStored('ambagan', rules, START);
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">People</NavLink>
        <NavLink to="/costs">Costs</NavLink>
        <NavLink to="/result">Who pays whom</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<People people={bill.people} [[send={send}|send|send={send()}]] />} />
        <Route path="/costs" element={<Costs [[{...bill}|bill|bill={bill}]] send={send} />} />
        <Route path="/result" element={<Result {...bill} />} />
      </Routes>
    </BrowserRouter>
  );
}`;
const FILES = {
  'money.js': solved(MONEY),
  'settle.js': solved(SETTLE),
  'useStored.js': solved(STORED),
  'rules.js': solved(RULES),
  'People.jsx': solved(PEOPLE),
  'Costs.jsx': solved(COSTS),
  'Result.jsx': solved(RESULT),
};
const without = (...names: string[]) => Object.fromEntries(Object.entries(FILES).filter(([k]) => !names.includes(k)));
const BARKADA = `[{ id: 'a', who: 'Ana' }, { id: 'b', who: 'Ben' }, { id: 'c', who: 'Carla' }]`;

export const WE1D = [
  lesson(
    'Looks, and the pieces of others',
    'dress your components, and decide what to build yourself and what to take',
    [
      note(
        'Four ways to get dressed',
        table(['Way', 'Looks like', 'Good to know'], ['a style sheet', '`className="card"`', 'names collide: `card` exists three times'], ['CSS module', '`className={s.card}`', 'every file has names of its own'], ['utility classes', '`className="p-4 rounded"`', 'no names at all. Tailwind'], ['finished piece', '`<Button kind="quiet">`', 'nobody sees the CSS any more']),
        'All four are fine. Two of them in the same project are fine, too. Four are not.',
      ),
      note(
        'Names of your own',
        raw('css', `.card {
  background: #fff3cd;
  border-radius: 10px;
  padding: 12px;
}`, { file: 'Drink.module.css' }),
        react(`import s from './Drink.module.css';

export default function App() {
  return (
    <>
      <div className={s.card}>Latte</div>
      <p className="muted">My class is called {s.card}</p>
    </>
  );
}`, { files: { 'Drink.module.css': '.card { background: #fff3cd; border-radius: 10px; padding: 12px; }' } }),
        'If the file is called `….module.css`, the tool renames every class, so that nobody else has it. You import an object with the new names. Vite can do this without any setting.',
      ),
      fillreact(
        'The ticket and the button both have a class called `box`. They should not get into each other’s way.',
        `import ticket from './Ticket.module.css';
import button from './Button.module.css';

export default function App() {
  return (
    <>
      <div className={[[ticket.box|"box"|ticket]]}>Seat 14B</div>
      <button className={[[button.box|ticket.box|box]]}>Buy</button>
    </>
  );
}`,
        'Two files, two objects, twice `box`, and no quarrel. The plain text “box” means nothing: this class does not exist any more.',
        { files: { 'Ticket.module.css': '.box { border: 3px dashed #b07a00; padding: 14px; }', 'Button.module.css': '.box { background: #a3142f; }' } },
      ),
      note(
        'Without names',
        '**Tailwind** has a small class for every single thing:',
        raw('jsx', `<button className="rounded-lg bg-amber-500
  px-4 py-2 font-semibold
  hover:bg-amber-600">
  Order
</button>`),
        table(['Class', 'Means'], ['`px-4`', '1rem of space left and right'], ['`rounded-lg`', 'round corners'], ['`hover:bg-amber-600`', 'darker when the mouse is over it'], ['`md:grid-cols-3`', 'three columns, from 768 pixels on'], ['`dark:bg-black`', 'black in dark mode']),
        'On the first day it looks like an accident. On the third day you notice that you have not invented a single name, and that whoever deletes a component also deletes its looks.',
      ),
      match('Read Tailwind.', { '`mt-4`': 'space above', '`text-center`': 'text in the middle', '`md:hidden`': 'invisible from 768 pixels on', '`disabled:opacity-50`': 'pale when it is switched off' }, 'Before the colon stands **when**, behind it stands **what**.'),
      note(
        'Your own box of bricks',
        'Whatever you choose: write it **once**. Then the app only says what it means, not how it looks:',
        react(`const KIND = {
  main: { background: '#22418f', color: '#fff' },
  quiet: { background: '#e6ecfa', color: '#22418f' },
  danger: { background: '#a3142f', color: '#fff' },
};

function Button({ kind = 'main', busy, children, ...rest }) {
  return (
    <button style={KIND[kind]} disabled={busy} {...rest}>
      {busy ? 'One moment…' : children}
    </button>
  );
}

export default function App() {
  return (
    <>
      <Button>Order</Button>
      <Button kind="quiet">Later</Button>
      <Button kind="danger">Delete</Button>
      <Button busy>Pay</Button>
    </>
  );
}`),
        'Three kinds, not thirty. If somebody needs a fourth, ask twice. From Human Computer Interaction you know what grows out of this: a design system.',
      ),
      shows(
        'Somebody writes this button. What can be seen?',
        `function Button({ busy, children, ...rest }) {
  return (
    <button disabled={busy} {...rest}>
      {busy ? 'One moment…' : children}
    </button>
  );
}

export default function App() {
  return <Button busy disabled={false}>Pay</Button>;
}`,
        '[One moment…]',
        ['[One moment… (off)]', '[Pay (off)]', '[Pay]'],
        'The rest comes **after** `disabled={busy}`, and the last one wins. So people can tap while it is working, and pay twice. Put `{...rest}` in front if your own rules should win.',
      ),
      note(
        'Why a dropdown takes four weeks',
        'You think: a button and a list. Then somebody tests it:',
        list('Arrow keys, Enter, Escape, and letters to jump there', 'Focus goes in, and afterwards back to the button', 'A screen reader says: “Town, list, 3 of 17”', 'At the edge of the screen it opens upwards', 'A tap beside it closes it. Also on the iPhone', 'In the middle of a scrolling box, it is not cut off'),
        key('Write what makes your app special. Take what everybody needs.'),
      ),
      sort('Write it yourself, or take a finished one?', { Yourself: ['the card for a drink', 'the header of your shop', 'the empty page “Nothing here yet”', 'a colored label'], 'Take one': ['a calendar to choose a date', 'a dropdown with search', 'an editor with bold and tables', 'a map'] }, 'On the left: looks and your own ideas. On the right: behavior that a hundred people have already suffered for.'),
      note(
        'What the browser can already do',
        'Before you install something, look what is there anyway. A real window in front of the page, with focus, Escape and everything:',
        react(DIALOG),
        'Also: `<details>` to fold something out, `<input type="date">`, and the attribute `popover` for small bubbles. Not always beautiful, but reliable, and 0 KB.',
      ),
      fillreact(
        'A window with the rules of the house.',
        `import { useRef } from 'react';

export default function App() {
  const rules = useRef(null);
  return (
    <>
      <button onClick={() => rules.current.[[showModal()|focus()|open()]]}>House rules</button>
      <dialog [[ref|key|id]]={rules}>
        <p>No karaoke after 10 PM.</p>
        <button onClick={() => rules.current.close()}>OK</button>
      </dialog>
    </>
  );
}`,
        '`showModal` also darkens everything behind it, and keeps the focus inside. And the ref is the only way to get to the real element.',
        { act: ['click House rules'] },
      ),
      note(
        'Three kinds of libraries',
        table(['Kind', 'You get', 'Price'], ['Finished: MUI, Mantine, Ant Design', 'behavior and looks', 'looks like a thousand other apps'], ['Without looks: Base UI, React Aria, Radix', 'only the behavior', 'you still have to dress it'], ['To copy: shadcn/ui', 'the code, in **your** project', 'repairs are your job, too']),
        'For an office tool with 80 forms: the first one, and you are done by Friday. For a brand that wants to be recognized: the second or third one.',
      ),
      note(
        'Seven questions before npm install',
        steps('What does it weigh? 300 KB for one icon?', 'When was the last release?', 'How many people take care of it? One? Is he well?', 'May I use it? Look at the license', 'Can I use it with the keyboard only?', 'Do I need it, or would ten lines be enough?', '**How do I get rid of it again?**'),
        'The last one is the most important. Wrap it in a component of your own: `<DatePicker>`. Then only one file knows whose it is.',
      ),
      note(
        'Movement that explains something',
        'If things jump to another place, nobody knows what has happened. `<ViewTransition>`, since React 19.3, lets them slide there:',
        react(`import { startTransition, useState, ViewTransition } from 'react';

export default function App() {
  const [list, setList] = useState(['Ana', 'Ben', 'Carla', 'Dan']);

  function turn() {
    startTransition(() => setList((l) => l.toReversed()));
  }
  return (
    <>
      <button onClick={turn}>Turn around</button>
      {list.map((x) => (
        <ViewTransition key={x}>
          <article>{x}</article>
        </ViewTransition>
      ))}
    </>
  );
}`),
        'It only works for changes in a `startTransition`, and with proper keys: React has to know who is who. Browsers that cannot do it simply jump.',
        careful('Some people get dizzy from movement, and have said so in their phone. Respect it: `@media (prefers-reduced-motion: reduce)` switches it off.'),
      ),
      pick(
        'The boss wants everything to fly in from the left, “like in the presentation”. What do you say?',
        ['Movement should show what has changed. If everything always flies, it only costs time', 'Good idea, that looks modern', 'React cannot do that', 'Only from the right'],
        'He sees it once. Your users see it forty times a day.',
      ),
      note(
        'Your turn',
        tryreact(
          'A label with three kinds: ok, warning, error. Add the kind “error”, and a cross that makes it disappear.',
          `const KIND = {
  ok: { background: '#d9f2e3', color: '#0f6b45' },
  warning: { background: '#fff0c2', color: '#7a5500' },
};

function Label({ kind = 'ok', children }) {
  return (
    <span style={{ ...KIND[kind], padding: '4px 10px', borderRadius: 20 }}>
      {children}
    </span>
  );
}

export default function App() {
  return (
    <>
      <p><Label>Paid</Label></p>
      <p><Label kind="warning">Due tomorrow</Label></p>
    </>
  );
}`,
        ),
      ),
    ],
    ['CSS modules: every file has class names of its own', 'Tailwind: one small class for every single thing, `md:` and `hover:` in front say when', 'Build a small box of bricks: three kinds of buttons, written once', 'Take finished behavior for dropdowns, calendars, windows. First look what the browser can do', 'Before every package: weight, age, license, keyboard, and how do I get rid of it?'],
    [
      load,
      pick('Two CSS modules both have a class `box`. What happens?', ['Nothing, they get different names', 'The second one wins', 'An error', 'Both are mixed'], 'That is what they are for.'),
      pick('What does a library “without looks” give you?', ['The behavior: keyboard, focus, screen readers', 'Only colors', 'Finished pages', 'Icons'], 'You do the dressing.'),
      pick('`<button disabled={busy} {...rest}>`. In the rest stands `disabled: false`. Is the button switched off?', ['No, the last one wins', 'Yes, always', 'Only if `busy` is a text', 'An error'], 'The order counts.'),
      pick('What does `md:grid-cols-3` mean?', ['Three columns, from a certain width on', 'Always three columns', 'Three columns on phones', 'The middle column of three'], 'Tailwind begins with the phone. The words in front are for larger screens.'),
    ],
  ),

  lesson(
    'Fast enough',
    'measure before you repair, and know who is drawn when, and why',
    [
      note(
        'Slow, compared to what?',
        'On your new laptop, everything is fast. So Google measures three things at real visitors, and gives them limits:',
        table(['Name', 'The question', 'Good'], ['**LCP**', 'When is the most important thing there?', 'up to 2.5 s'], ['**INP**', 'How long until something happens after a tap?', 'up to 200 ms'], ['**CLS**', 'Does the page jump around?', 'up to 0.1']),
        'Three of four visits have to be this good, not the average, and not yours. In the browser you find them under “Lighthouse” and “Performance”. Switch on the slow phone there.',
        key('First measure. Then find the largest piece. Then repair it.'),
      ),
      match('What do people complain about?', { 'I see white for five seconds': 'LCP', 'I tap, and it thinks': 'INP', 'I wanted Cancel, and got Buy': 'CLS' }, 'Every complaint has a number.'),
      note(
        'Who is drawn again?',
        'If a state changes, React calls this component again. **And all below it.** Also those whose props are still the same. Type something, and watch the numbers:',
        react(`import { useRef, useState } from 'react';

function Part({ title, children }) {
  const n = useRef(0);
  n.current += 1;
  return (
    <article>
      {title}: drawn {n.current}×
      {children}
    </article>
  );
}

export default function App() {
  const [text, setText] = useState('');
  return (
    <>
      <input
        placeholder="Type something"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <Part title="Header" />
      <Part title="Menu"><Part title="Drink" /></Part>
    </>
  );
}`),
        'That sounds terrible, and mostly is not: “drawn” means that a function was called. React compares, and changes nothing on the page. A thousand small functions take a millisecond or two.',
      ),
      shows(
        'One tap. What stands in the console?',
        `import { useState } from 'react';

function Child({ n }) {
  console.log('child', n);
  return <p>{n}</p>;
}

export default function App() {
  const [a, setA] = useState(0);
  console.log('app');
  return (
    <>
      <button onClick={() => setA(a + 1)}>Tap</button>
      <Child n={7} />
    </>
  );
}`,
        'app\nchild 7\napp\nchild 7',
        ['app\nchild 7\napp', 'app\nchild 7', 'app\nchild 7\nchild 7'],
        'The 7 is still a 7, and the child is called again nevertheless.',
        { act: ['click Tap'], log: true },
      ),
      note(
        'The cheapest cure',
        'If something slow stands next to a field where people type: move the state **down**, to where it is needed.',
        raw('jsx', `function App() {
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={…} />
      <HugeTable />
    </>
  );
}`, { file: 'Before: every key draws the table' }),
        raw('jsx', `function App() {
  return (
    <>
      <Search />
      <HugeTable />
    </>
  );
}`, { file: 'After: only Search is drawn' }),
        'No trick, no library. It is the same rule as before: a state lives as far down as possible.',
      ),
      shows(
        'And if the slow part has to be inside? Then hand it in from outside. What stands in the console after one tap?',
        `import { useState } from 'react';

function Slow() {
  console.log('slow');
  return <p>10,000 rows</p>;
}
function Fold({ children }) {
  const [open, setOpen] = useState(true);
  console.log('fold');
  return (
    <>
      <button onClick={() => setOpen(!open)}>Fold</button>
      <div hidden={!open}>{children}</div>
    </>
  );
}

export default function App() {
  return <Fold><Slow /></Fold>;
}`,
        'fold\nslow\nfold',
        ['fold\nslow\nfold\nslow', 'fold\nslow', 'slow\nfold\nslow\nfold'],
        'App made `<Slow />`, and App was not drawn again. So `children` is still **the same** as before, and React leaves it alone.',
        { act: ['click Fold'], log: true },
      ),
      note(
        'Remember what you have drawn',
        '`memo` around a component says: if the props are the same, take the picture from last time.',
        raw('jsx', `const Menu = memo(function Menu({ list }) {
  return list.map((d) => <Drink key={d.id} {...d} />);
});`),
        'But it compares objects, lists and functions only by “is it the same one?”. If you write `list={all.filter(…)}`, that is a new list every time, and memo is useless. In old code you will find `useMemo` and `useCallback` everywhere, to keep such things the same.',
      ),
      fillreact(
        'While somebody is typing, the menu should not be drawn again. Look into the console.',
        `import { memo, useState } from 'react';

const DRINKS = ['Latte', 'Mocha'];

const Menu = [[memo|useState|String]](function Menu({ list }) {
  console.log('menu drawn');
  return <p>{list.length} drinks</p>;
});

export default function App() {
  const [text, setText] = useState('');
  return (
    <>
      <input aria-label="Search" value={text} onChange={(e) => setText(e.target.value)} />
      <Menu list={[[DRINKS|[...DRINKS]|DRINKS.slice()]]} />
    </>
  );
}`,
        'memo **and** always the same list. A copy looks the same to you. For memo it is a different one.',
        { act: ['type Search=l', 'type Search=la'] },
      ),
      note(
        'Or let a machine do it',
        'Since October 2025 there is the **React Compiler**. It reads your components while building, and puts all that in by itself: memo, useMemo, useCallback, everywhere where it helps.',
        raw('sh', 'npm install -D oxc-transform-react'),
        raw('js', `import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react({ compiler: true })],
})`, { file: 'vite.config.js' }),
        'There is one condition, and you know it: your components have to follow the rules. Pure, no changed props, hooks at the top. It leaves out the ones that cheat.',
        'New projects do not have it switched on by themselves, because building takes longer. (This fast version is still called experimental at the end of 2026. The slower one works with Babel.)',
      ),
      note(
        'Typing may never wait',
        'This list is slow on purpose: 150 ms. Type quickly in both fields:',
        react(`import { memo, useDeferredValue, useState } from 'react';

const Results = memo(function Results({ text }) {
  const end = performance.now() + 150;
  while (performance.now() < end) { /* slow */ }
  return <p>Results for “{text}”</p>;
});

function Search({ title, wait }) {
  const [text, setText] = useState('');
  const later = useDeferredValue(text);
  return (
    <label>
      {title}
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <Results text={wait ? later : text} />
    </label>
  );
}

export default function App() {
  return (
    <>
      <Search title="Normal" />
      <Search title="With useDeferredValue" wait />
    </>
  );
}`),
        '`useDeferredValue` gives the list a value that may be a little behind. React draws the field first, and the list when it has time. If the next letter comes, it throws the half-finished list away.',
      ),
      note(
        'Only bring what is needed',
        'Your map needs 400 KB of code. Only one of twenty visitors looks at it. So load it when somebody wants to see it:',
        react(`import { lazy, Suspense, useState } from 'react';

const Map = lazy(() => import('./Map.jsx'));

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Show the way</button>
      {open && (
        <Suspense fallback={<p>Unfolding the map…</p>}>
          <Map />
        </Suspense>
      )}
    </>
  );
}`, { files: { 'Map.jsx': 'export default function Map() { return <h1>🗺️ You are here</h1>; }' } }),
        '`import()` in brackets makes an extra file out of it. `Suspense` shows something until it is there. The best places for this cut: one per route.',
      ),
      fillreact(
        'The statistics are heavy, and hardly anybody opens them.',
        `import { [[lazy|memo|use]], Suspense, useState } from 'react';

const Stats = lazy(() => import('./Stats.jsx'));

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Statistics</button>
      <Suspense [[fallback|children|loading]]={<p>Counting…</p>}>
        {open && <Stats />}
      </Suspense>
    </>
  );
}`,
        'Tap, and look into the console: only now does the file come over the network.',
        { files: { 'Stats.jsx': 'export default function Stats() { return <h1>1,204 lattes</h1>; }' }, act: ['click Statistics', 'wait 100', 'wait 2000'] },
      ),
      note(
        'Ten thousand rows',
        'The window shows nine. So only draw those nine, and put them in the right place. Everything else is empty space with the right height:',
        app(`import { useState } from 'react';

const ROW = 40, SEE = 240, ALL = 10000;

export default function App() {
  const [top, setTop] = useState(0);
  const first = Math.floor(top / ROW);
  const rows = Array.from({ length: SEE / ROW + 1 }, (_, i) => first + i)
    .filter((i) => i < ALL);

  return (
    <>
      <p>In the page: {rows.length} of {ALL} rows</p>
      <div
        style={{ height: SEE, overflow: 'auto', border: '2px solid #b9c3da' }}
        onScroll={(e) => setTop(e.currentTarget.scrollTop)}
      >
        <div style={{ height: ALL * ROW, position: 'relative' }}>
          {rows.map((i) => (
            <div key={i} style={{ position: 'absolute', top: i * ROW, padding: 8 }}>
              Student number {i + 1}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}`),
        'This is called a **virtual** list. You have just seen the whole idea, in 15 lines. For rows of different heights, take a library, such as TanStack Virtual. And before that, ask whether anybody really reads 10,000 rows, or needs a search.',
      ),
      note(
        'Jumping pages',
        'A picture without a size takes up no space, until it has arrived. Then everything below it jumps. Two numbers are enough:',
        raw('jsx', `<img src="/latte.avif" alt="A latte"
  width="800" height="600" loading="lazy" />`),
        list('`width` and `height`: the browser keeps the place free', '`loading="lazy"`: only when somebody gets there. **Not** for the big picture at the top', 'Leave room for whatever comes later: ads, a cookie bar, the number of orders'),
      ),
      order('“The app is slow.” What do you do?', ['Ask where exactly, and on which phone', 'Measure it there', 'Find the one piece that takes the longest', 'Change only this one', 'Measure again', 'Stop when it is good enough'], 'Without the first three, you make something faster that nobody has noticed.'),
      pick(
        'A colleague has put `useMemo` around `price * cups`, “for the speed”. What do you say?',
        ['Remembering costs more here than calculating. And nobody has measured', 'Good, that helps', 'It should be `useCallback`', '`useMemo` is forbidden'],
        'A multiplication takes a billionth of a second. The code gets longer, and nothing gets faster.',
      ),
      note(
        'Your turn',
        tryreact(
          'Every key draws all 300 rows. Look at the counter, and get it to stand still while somebody is typing. There are three ways.',
          `import { useState } from 'react';

let draws = 0;
function Rows() {
  draws += 1;
  return (
    <>
      <p>drawn {draws}×</p>
      {Array.from({ length: 300 }, (_, i) => <p key={i}>Row {i + 1}</p>)}
    </>
  );
}

export default function App() {
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <Rows />
    </>
  );
}`,
          { h: 260 },
        ),
      ),
    ],
    ['LCP up to 2.5 s, INP up to 200 ms, CLS up to 0.1, for three of four visits', 'A state draws its component and all below it. Drawing is not yet changing the page', 'First move the state down, or hand the slow part in as `children`', '`memo` compares “is it the same one?”. The React Compiler does this work for you', '`lazy` and `Suspense` load code when it is needed. Long lists: only draw what can be seen'],
    [
      which,
      which,
      rows,
      load,
      pick('The state changes in a component. Who is called again?', ['It and everything below it', 'Only it', 'The whole app', 'Only children with changed props'], 'Unless somebody has built in a memo, or the React Compiler has.'),
      pick('`<List items={all.filter(ok)} />`, and `List` is in a `memo`. Does that help?', ['No, filter makes a new list every time', 'Yes, always', 'Only with short lists', 'Yes, if `all` is a constant'], 'memo asks whether it is the same list, not whether the same things are in it.'),
      pick('What does `lazy(() => import("./Map.jsx"))` do?', ['The code for the map is only loaded when it is needed', 'The map is drawn more slowly', 'The map is drawn only once', 'The map is loaded twice'], 'And until it is there, `Suspense` shows something.'),
    ],
  ),

  lesson(
    'Types for your components',
    'let the editor find the typing mistakes before your customers do',
    [
      note(
        'A mistake that nobody reports',
        react(`function Drink({ title, price }) {
  return <p>{title}: {price * 2} pesos for two</p>;
}

export default function App() {
  return <Drink tittle="Latte" prize={120} />;
}`),
        'Two typing mistakes. No error, nothing in the console. Only a page with “: NaN pesos for two”, and it goes online on Friday.',
        'JavaScript does not know what `Drink` expects. **TypeScript** does, if you tell it once. Then this line is underlined in red while you are typing it.',
      ),
      note(
        'Say what you expect',
        raw('tsx', `type DrinkProps = {
  title: string;
  price: number;
  hot?: boolean;
};

export function Drink({ title, price, hot = false }: DrinkProps) {
  return <p>{title} {hot && '🔥'} {price} pesos</p>;
}`, { file: 'Drink.tsx' }),
        table(['Sign', 'Means'], ['`title: string`', 'has to be there, and has to be a text'], ['`hot?: boolean`', 'may be missing'], ['`tags: string[]`', 'a list of texts'], ['`: DrinkProps`', 'this is what comes in']),
        'Everything that you know about React stays as it is. The files are called `.tsx`. And you get such a project with `--template react-ts`.',
      ),
      fillraw(
        'The card of a student. The nickname may be missing.',
        'tsx',
        `type CardProps = {
  who: string;
  year: [[number|Number|integer]];
  nick[[?:|:|!:]] string;
};

export function Card({ who, year, nick }: CardProps) {
  return <p>{who} {nick && \`(\${nick})\`}, year {year}</p>;
}

export const a = <Card who="Ana" year={3} />;`,
        'Small letters: `number`, `string`, `boolean`. With a capital they mean something else, and nearly always something wrong.',
        { file: 'Card.tsx' },
      ),
      note(
        'What it says',
        raw('tsx', `function Drink({ title, price }: { title: string; price: number }) {
  return <p>{title}: {price}</p>;
}

export const a = <Drink title="Latte" />;`, { file: 'Somebody forgets the price', out: "Property 'price' is missing in type '{ title: string; }' but required in type '{ title: string; price: number; }'." }),
        raw('tsx', `function Drink({ price }: { price: number }) {
  return <p>{price} pesos</p>;
}

export const a = <Drink price="120" />;`, { file: 'A text instead of a number', out: "Type 'string' is not assignable to type 'number'." }),
        'Read it like this: “I wanted a **number**, and you gave me a **string**.” The messages are long, but the first and the last word are usually enough.',
      ),
      note(
        'Only these three words',
        'A text may be anything. A size is one of three. Say so:',
        raw('tsx', `type Size = 'small' | 'medium' | 'large';

const PRICE: Record<Size, number> = {
  small: 90,
  medium: 120,
  large: 150,
};

export function Cup({ size = 'medium' }: { size?: Size }) {
  return <p>{size}, {PRICE[size]} pesos</p>;
}`),
        'Now the editor offers you the three words while typing. `size="big"` is an error. And `Record<Size, number>` means: for **every** size a number. If somebody invents `huge`, TypeScript shows him all the places that have to know about it.',
      ),
      fillraw(
        'A button with three kinds, and nothing else.',
        'tsx',
        `type Kind = [['main' ‖ 'quiet' ‖ 'danger'|string|'main']];

const COLOR: Record<Kind, string> = {
  main: 'navy',
  quiet: 'gray',
  danger: 'crimson',
};

export function Button({ kind }: { kind: Kind }) {
  return <button style={{ background: COLOR[kind] }}>OK</button>;
}

// @ts-expect-error: this one does not exist
export const wrong = <Button kind="hugo" />;`,
        'With `string`, everything would be allowed, also hugo. With only one word, the dictionary would have two entries too many.',
      ),
      note(
        'Children, functions, and everything else',
        raw('tsx', `import type { ComponentProps, ReactNode } from 'react';

type CardProps = {
  title: string;
  children: ReactNode;
  onClose: (reason: string) => void;
};

export function Card({ title, children, onClose }: CardProps) {
  return (
    <article>
      <h2>{title}</h2>
      {children}
      <button onClick={() => onClose('read')}>OK</button>
    </article>
  );
}

type BigProps = ComponentProps<'button'> & { busy?: boolean };

export function Big({ busy, ...rest }: BigProps) {
  return <button disabled={busy} {...rest} />;
}`),
        table(['Type', 'Means'], ['`ReactNode`', 'everything that can be shown'], ['`(id: number) => void`', 'a function that gets a number and gives back nothing'], ["`ComponentProps<'button'>`", 'everything that a real button can do']),
      ),
      match('Which type?', { 'What stands between the tags': '`ReactNode`', 'A function that is called when something is closed': '`() => void`', 'Either light or dark': "`'light' | 'dark'`", 'A list of prices': '`number[]`', 'A user, or nobody': '`User | null`' }, 'Five types, and you can describe most components.'),
      note(
        'State',
        raw('tsx', `import { useState } from 'react';

type User = { who: string; town: string };

export function App() {
  const [n, setN] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [list, setList] = useState<string[]>([]);

  return (
    <>
      <button onClick={() => setN(n + 1)}>{n}</button>
      <button onClick={() => setUser({ who: 'Ana', town: 'Naga' })}>
        {user ? user.who : 'Sign in'}
      </button>
      <button onClick={() => setList([...list, 'x'])}>{list.length}</button>
    </>
  );
}`),
        'With 0, TypeScript sees by itself that it is a number. With `null` and `[]` it cannot know what will come later. So you say it, in the angle brackets.',
        'And now it forces you to think of the empty case: `user.who` alone is an error, because user could be null.',
      ),
      fillraw(
        'First nobody is signed in. Later somebody is.',
        'tsx',
        `import { useState } from 'react';

type User = { who: string };

export function Door() {
  const [user, setUser] = useState<[[User ‖ null|User|null]]>(null);

  if (!user) {
    return <button onClick={() => setUser({ who: 'Ana' })}>Come in</button>;
  }
  return <p>Hello {user[[.who|.name|?.nick]]}</p>;
}`,
        'Only `User`: then it may not begin with null. Only `null`: then nobody can ever come in. After the `if`, TypeScript knows that somebody is there.',
      ),
      note(
        'Events',
        'If the function stands directly in the tag, you do not have to write anything: TypeScript knows what `onChange` hands over. If it stands somewhere else, you have to:',
        raw('tsx', `import { useState, type ChangeEvent } from 'react';

export function Search() {
  const [text, setText] = useState('');

  function type(e: ChangeEvent<HTMLInputElement>) {
    setText(e.target.value);
  }
  return <input value={text} onChange={type} />;
}`),
        'Nobody knows these names by heart. Write the function into the tag, put the cursor on the `e`, and the editor tells you.',
      ),
      note(
        'A state that cannot lie',
        'Do you remember the four faces of loaded data? With types, you can write down that there is **either** an error **or** a list, never both:',
        raw('tsx', `type State =
  | { is: 'loading' }
  | { is: 'broken'; why: string }
  | { is: 'ready'; drinks: string[] };

export function Menu({ state }: { state: State }) {
  switch (state.is) {
    case 'loading':
      return <p>Brewing…</p>;
    case 'broken':
      return <p role="alert">{state.why}</p>;
    case 'ready':
      return <p>{state.drinks.join(', ')}</p>;
  }
}`),
        'In the case “broken” there is a `why`, and in no other. If you try to read the drinks while it is still loading, it is an error, before anybody has seen it.',
      ),
      fillraw(
        'An order is either open or paid. Only a paid one has a receipt.',
        'tsx',
        `type Order =
  | { is: 'open'; total: number }
  | { is: 'paid'; receipt: string };

export function Line({ order }: { order: Order }) {
  if (order.is === [['paid'|'open'|'done']]) {
    return <p>Receipt {order.receipt}</p>;
  }
  return <p>{order.[[total|receipt|price]]} pesos are open</p>;
}`,
        'After the question, TypeScript knows which of the two it is. After the `return`, it knows that it can only be the other one.',
      ),
      note(
        'Where types end',
        'Types only exist while you are writing. In the finished app they are gone. And what comes from outside, nobody has checked:',
        raw('tsx', `type Drink = { id: number; title: string };

export async function getMenu(): Promise<Drink[]> {
  const r = await fetch('/api/menu');
  return r.json(); // believes everything
}`),
        'If the server sends `name` instead of `title` tomorrow, TypeScript is satisfied, and the page is empty. So check at the **border**, for example with the library Zod:',
        raw('tsx', `import { z } from 'zod';

const Drink = z.object({ id: z.number(), title: z.string() });
type Drink = z.infer<typeof Drink>;

const menu: Drink[] = z.array(Drink).parse(await r.json());`, { file: 'Better' }),
        'One description, two uses: it checks while running, and is a type while writing. If something is wrong, you get an error that says what, in the right place.',
      ),
      sort('A good habit, or a promise that nobody keeps?', { Good: ["`size: 'small' | 'large'`", '`user ? user.who : "Guest"`', 'check the answer of the server with Zod'], Bad: ['`props: any`', '`data as User`, without a check', '`user!.who`', 'delete the red line with `@ts-ignore`'] }, '`any`, `as` and `!` all say: “Trust me.” Sometimes you are right.'),
      pick(
        'TypeScript has no complaints. What do you know now?',
        ['That the pieces fit together. Not that the prices are right', 'That there are no mistakes', 'That the server is running', 'That it is fast'],
        '`price * cups` and `price + cups` are both a number. For that there are tests, in the next class.',
      ),
    ],
    ['`type Props = { title: string; hot?: boolean }`: what has to be there, and what may be missing', "Fixed words instead of any text: `'small' | 'large'`. `Record` makes sure that none is forgotten", '`ReactNode` for children, `(id: number) => void` for functions', '`useState<User | null>(null)`: say what can come later', 'What comes from outside is not checked by types. Check it at the border'],
    [
      pick('What does the question mark in `hot?: boolean` mean?', ['It may be missing', 'It is a question', 'It can be anything', 'It is private'], 'Then it is undefined, or the default value.'),
      pick('Why does `useState([])` need a type?', ['An empty list does not say what will be in it', 'Lists are slow', 'It never needs one', 'Because of React 19'], '`useState<string[]>([])`.'),
      pick('Which type do `children` have?', ['`ReactNode`', '`string`', '`HTML`', '`children[]`'], 'Everything that React can show.'),
      pick('Do types still exist when the app is running?', ['No, they are removed while building', 'Yes, they check every value', 'Only in the browser', 'Only for props'], 'Browsers do not know them.'),
      pick('The type is `"small" | "large"`. Somebody writes `size="medium"`. When is it noticed?', ['While typing, in the editor', 'When a customer orders', 'Never', 'After the release'], 'Red line, at once.'),
    ],
  ),

  lesson(
    'Tested, packed, and out',
    'prove that it works, catch what falls down, and put it on the internet',
    [
      note(
        'Test like somebody who uses it',
        'Your user does not know that there is a state called `cups`. She sees a button with “Latte”, taps it twice, and expects “2 cups”. Test exactly that:',
        raw('jsx', `import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import Cart from './Cart.jsx';

test('two taps, two cups', async () => {
  const user = userEvent.setup();
  render(<Cart />);

  await user.click(screen.getByRole('button', { name: 'Latte' }));
  await user.click(screen.getByRole('button', { name: 'Latte' }));

  expect(screen.getByText('2 cups')).toBeDefined();
});`, { file: 'Cart.test.jsx' }),
        'Vitest you know from Integrative Programming. New is **Testing Library**: it draws your component into a small pretend browser, without a window, and gives you hands and eyes.',
        'If you rebuild the inside tomorrow, with a reducer or a store, the test stays green. It never knew.',
      ),
      note(
        'Eyes',
        table(['You search with', 'If nothing is there'], ['`getByRole`, `getByText`', 'error. For everything that has to be there **now**'], ['`findByText`', 'waits a second. For what comes **later**. With `await`'], ['`queryByText`', 'null. To prove that something is **not** there']),
        'And search in this order: by **role** and name (`button`, `heading`, `textbox`), then by the label of a field, then by text. The class name last, better never.',
        'A nice side effect: if your test cannot find a button by its role, a screen reader cannot find it either.',
      ),
      match('Which one do you take?', { 'The heading has to be there at once': '`getByRole`', 'The menu comes from the server': '`findByText`', 'After deleting, Ana is gone': '`queryByText`', 'The field with the label “Name”': '`getByLabelText`' }, 'get: now. find: later. query: perhaps not.'),
      fillraw(
        'The menu is loaded. First “Brewing…” stands there, then the drinks.',
        'jsx',
        `import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import Menu from './Menu.jsx';

test('shows the drinks from the server', async () => {
  vi.stubGlobal('fetch', async () => Response.json(['Latte']));

  render(<Menu />);
  expect(screen.[[getByText|findByText|queryByRole]]('Brewing…')).toBeDefined();

  expect(await screen.[[findByText|getByText|queryByText]]('Latte')).toBeDefined();
  expect(screen.[[queryByText|getByText|findByText]]('Brewing…')).toBeNull();
});`,
        'Now, later, not any more: get, find, query. And `fetch` is replaced by a stand-in, so that the test also runs in the airplane.',
        { file: 'Menu.test.jsx' },
      ),
      sort('Worth a test?', { Yes: ['the sum with a voucher', 'the message for a wrong phone number', 'what happens if the server answers with 500', 'the bug that was repaired yesterday'], No: ['that a heading is blue', 'that React can count', 'every single `div`'] }, 'Test what would cost you money, sleep or customers. A repaired bug gets a test, so that it does not come back.'),
      note(
        'And once through the whole house',
        'Testing Library looks at one room. For the way from the front door to the cash register, take a real browser, driven by a robot: **Playwright**.',
        raw('js', `import { expect, test } from '@playwright/test';

test('order a latte', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Latte' }).click();
  await page.getByLabel('Name').fill('Ana');
  await page.getByRole('button', { name: 'Order' }).click();
  await expect(page.getByText('Thank you, Ana!')).toBeVisible();
});`, { file: 'order.spec.js' }),
        'Many small tests, few of these. They are slow, but they find what nobody has thought of: the button is there, and lies behind the cookie bar.',
      ),
      note(
        'A net below the rope',
        'If one component throws an error while drawing, React takes the **whole page** away. White. Better no page than a wrong one. But the weather in the corner should not take the cash register with it. So stretch a net:',
        react(`import { Component } from 'react';

class Net extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    if (this.state.broken) return <p>☂️ Out of order</p>;
    return this.props.children;
  }
}
function Weather({ data }) {
  return <p>{data.town.toUpperCase()}</p>;
}

export default function App() {
  return (
    <>
      <h1>Cash register</h1>
      <Net><Weather data={{}} /></Net>
      <button>Pay</button>
    </>
  );
}`, { oops: true }),
        'An **error boundary**. It is the only thing for which you still need a class. Most people take the small package `react-error-boundary`. One net around every route, and one around everything that is not vital.',
        careful('It only catches what goes wrong while **drawing**. Not in `onClick`, and not in a `fetch`. There you need `try` and `catch`.'),
      ),
      shows(
        'What does the page show?',
        `import { Component } from 'react';

class Net extends Component {
  state = { hurt: false };
  static getDerivedStateFromError() { return { hurt: true }; }
  render() { return this.state.hurt ? <p>Oops</p> : this.props.children; }
}
const Bad = () => { throw new Error('boom'); };

export default function App() {
  return (
    <>
      <p>A</p>
      <Net><p>B</p><Bad /></Net>
      <Net><p>C</p></Net>
    </>
  );
}`,
        'A\nOops\nC',
        ['A\nB\nOops\nC', '', 'A\nOops'],
        'The net catches everything that hangs in it, so B is gone as well. What is outside, and what hangs in another net, stays.',
        { oops: true },
      ),
      note(
        'Pack it',
        raw('sh', 'npm run build'),
        raw('txt', `dist/index.html                 0.45 kB
dist/assets/index-DkWe81.css    4.10 kB
dist/assets/index-B7x2qQ.js   194.20 kB
dist/assets/Map-Cw91aa.js     402.77 kB`),
        'Out of 200 files become a few small ones: types and JSX gone, spaces gone, unused things gone. The strange letters in the names are a fingerprint of the contents. If you change something, the name changes, and nobody gets an old copy.',
        'Do you see the map? It is a file of its own, because somebody has written `lazy`. With `npm run preview` you try out the packed version. Do that before every release: what works in the kitchen does not always work on the plate.',
      ),
      note(
        'Settings that differ',
        'At home, your server is `localhost`. Online it has a name. That does not belong into the code:',
        raw('conf', `VITE_API=https://api.kape.example`, { file: '.env.production' }),
        raw('js', "fetch(import.meta.env.VITE_API + '/menu');"),
        careful('Everything that begins with `VITE_` is written into the finished files, and everybody can read it. The word VITE_ is not a lock, it is a **warning sign**. The password of the database never gets this name.'),
      ),
      sort('May it be in the app?', { 'May be': ['the address of your server', 'the color of the brand', 'a key for maps that only works on your website'], Never: ['the password of the database', 'the secret key of the payment service', 'the key for the AI that you pay for'] }, 'If somebody could spend your money with it, it stays on the server.'),
      note(
        'Out',
        'Your app is a folder with files. Any web server can give it out. The comfortable way, for example with Vercel:',
        steps('Your project is on GitHub', 'Connect it once: choose the repository, done', 'Every push to `main`: a new version online, after a minute', 'Every other branch: an address of its own, to look at and to send to the customer', 'Something wrong? Back to yesterday with one click'),
        'Before that, let the machine check it. You know it from Quality Assurance: lint, types, tests, build, and only then out.',
        raw('yaml', `on: push
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 24 }
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build`, { file: '.github/workflows/check.yml' }),
      ),
      order('Friday, 3 PM. A new version wants to go out.', ['Tests and build are green', 'Look at the preview address, on a real phone', 'Merge into main', 'Look at the real page', 'Watch the error messages for an hour', 'Weekend'], 'And if it is Friday, 5 PM: weekend first.'),
      pick(
        'After the release, `/menu/7` shows a 404 when somebody opens it directly. What did you forget?',
        ['The server has to give out index.html for all addresses', 'To build the app', 'A key for the list', 'The fingerprint in the names'],
        'You had a file for that: `vercel.json`, with a rewrite.',
      ),
      note(
        'And who tells you that it is broken?',
        'Not your users. They close the tab. So let the app call home when something goes wrong: a service such as Sentry shows you the error, the line, the browser, and how many people have met it.',
        'What you know now is one half of the web: the one that can be seen. The other half answers when you call `/api/menu`: who may see what, where it is stored, and what happens if 1,000 people call at once. That comes in **Advanced Web Programming**.',
      ),
    ],
    ['Test what somebody sees and does: `getByRole`, click, `getByText`. Not the state', '`get`: now. `find`: later, with await. `query`: to prove that it is gone', 'An error boundary catches what goes wrong while drawing. Without it, the whole page is white', 'What begins with `VITE_` is public', 'Test, build, preview, main, look, watch'],
    [
      pick('How should a test find the button?', ['By role and name, like a screen reader', 'By its class name', 'By its place in the DOM', 'By the name of the state'], '`getByRole("button", { name: "Order" })`.'),
      pick('You want to prove that a message is **not** there. What do you take?', ['`queryByText`, it gives back null', '`getByText`, it gives back null', '`findByText`', '`click`'], '`getByText` would throw an error.'),
      pick('An error in `onClick`. Does the error boundary catch it?', ['No, only errors while drawing', 'Yes, always', 'Only in development', 'Yes, if it is outside'], 'There you need try and catch.'),
      pick('Why do the files after building have names like `index-B7x2qQ.js`?', ['A new content gets a new name, so nobody gets an old copy', 'For more security', 'By chance', 'So that nobody finds them'], 'So the browser may keep each file forever.'),
      pick('`VITE_SECRET=abc`. Who can read it?', ['Everybody who opens the page', 'Only the server', 'Only you', 'Nobody, it is packed'], 'It is copied into the finished JavaScript.'),
    ],
  ),

  project(
    'Ambagan',
    'Who pays whom after the beach? An app for the barkada: nine files, and it remembers everything.',
    note(
      'After the beach',
      'Ana paid for the van, Ben for the food, Carla forgot her wallet. Now everybody calculates, everybody gets something different, and nobody talks to Carla.',
      'You build the app that ends this. At the end it really runs, here in the box, and on your computer.',
      table(['File', 'Job'], ['`money.js`', 'who is owed how much'], ['`settle.js`', 'as few payments as possible'], ['`rules.js`', 'the reducer'], ['`useStored.js`', 'remembers it until tomorrow'], ['`People.jsx`, `Costs.jsx`, `Result.jsx`', 'three pages'], ['`App.jsx`', 'the frame, with routes']),
      'The first three do not know anything about React. They can be tested without a browser, and moved to another app.',
    ),
    pick(
      'What has to be remembered?',
      ['The people and the costs. Everything else can be calculated', 'The people, the costs, and who owes what', 'Only who owes what', 'The people, the costs, the sum, and the payments'],
      'Debts are calculated from people and costs. If somebody corrects a price, all debts are right again by themselves.',
    ),
    fillreact(
      'money.js. Whoever pays gets a plus, and everybody gets a minus for their share.',
      MONEY,
      'Rounded down, and the missing centavos go to the first ones. With 100 pesos for three: 33.34, 33.33, 33.33. Rounded up, there would be money that nobody has paid.',
      {
        name: 'money.js',
        files: {
          'App.jsx': `import { balance, peso } from './money.js';

const people = ${BARKADA};
const costs = [{ id: 1, by: 'a', amount: 10000 }, { id: 2, by: 'a', amount: 2000 }];
const b = balance(people, costs);

export default function App() {
  return (
    <>
      <p>Ana paid ₱100 for the ice, and ₱20 for cups.</p>
      {people.map((p) => <p key={p.id}>{p.who}: {peso(b[p.id])}</p>)}
      <p className="muted">Together: {peso(b.a + b.b + b.c)}</p>
    </>
  );
}`,
        },
      },
    ),
    value('Ana has paid 900 pesos, Ben 300, Carla nothing. Three people, everything is shared. How many pesos does Carla owe?', 400, '1,200 / 3 = 400 for each. Ana gets back 500, Ben is missing 100, Carla 400. Together: 0.'),
    fillreact(
      'settle.js. Whoever owes the most does not matter: the first one with a minus pays the first one with a plus, until one of the two is at zero.',
      SETTLE,
      'The **smaller** of both amounts: nobody pays more than they owe, and nobody gets more than they are owed. In each round one person is finished, so with 4 people there are at most 3 payments.',
      {
        name: 'settle.js',
        files: {
          'money.js': solved(MONEY),
          'App.jsx': `import { peso } from './money.js';
import { settle } from './settle.js';

const moves = settle({ Ana: 50000, Ben: -10000, Carla: -40000 });

export default function App() {
  return moves.map((m) => (
    <p key={m.from}>{m.from} gives {m.to} {peso(m.amount)}</p>
  ));
}`,
        },
      },
    ),
    fillreact(
      'rules.js. All changes in one place. A cost can be added, and thrown away.',
      RULES.replace('|!=!', '|>'),
      'New lists, never changed ones. `push` gives back a number, the new length. Then costs would be a number.',
      {
        name: 'rules.js',
        files: {
          'App.jsx': `import { useReducer } from 'react';
import { rules } from './rules.js';

const start = { people: [], costs: [{ id: 1, what: 'Van' }, { id: 2, what: 'Food' }] };

export default function App() {
  const [s, send] = useReducer(rules, start);
  return (
    <>
      <p>{s.costs.map((c) => c.what).join(', ')}</p>
      <button onClick={() => send({ do: 'cost', cost: { id: 3, what: 'Ice' } })}>Ice</button>
      <button onClick={() => send({ do: 'drop', id: 2 })}>No food</button>
    </>
  );
}`,
        },
        act: ['click Ice', 'click No food'],
      },
    ),
    fillreact(
      'useStored.js. The app should still know everything tomorrow. Add somebody, then load the page again with the arrow in the bar.',
      STORED,
      'Third value of `useReducer`: a function that makes the start value. It is only called once. In the storage lies a text, so: `JSON.parse`.',
      {
        name: 'useStored.js',
        store: { demo: '{"people":[{"id":"a","who":"Ana"}],"costs":[]}' },
        files: {
          'rules.js': solved(RULES),
          'App.jsx': `import { rules, START } from './rules.js';
import { useStored } from './useStored.js';

export default function App() {
  const [s, send] = useStored('demo', rules, START);
  return (
    <>
      <p>{s.people.map((p) => p.who).join(', ')}</p>
      <button onClick={() => { send({ do: 'person', id: 'x' + s.people.length, who: 'Ben' }); console.log(localStorage.getItem('demo').length > 2 ? 'stored' : ''); }}>
        Ben, too
      </button>
      <button onClick={() => console.log(localStorage.getItem('demo'))}>Look</button>
    </>
  );
}`,
        },
        act: ['click Ben, too', 'click Look'],
      },
    ),
    fillreact(
      'People.jsx. The first page. Without a name, nobody is added.',
      PEOPLE,
      'An empty text counts as false. And because the form has an `action`, React empties the field afterwards. You can add the whole barkada without touching the mouse.',
      {
        name: 'People.jsx',
        files: {
          'rules.js': solved(RULES),
          'App.jsx': `import { useReducer } from 'react';
import { People } from './People.jsx';
import { rules, START } from './rules.js';

export default function App() {
  const [s, send] = useReducer(rules, START);
  return <People people={s.people} send={send} />;
}`,
        },
        act: ['type Name=Ana', 'click Add', 'type Name=', 'click Add'],
      },
    ),
    fillreact(
      'Costs.jsx. In the form stand pesos, in the memory centavos.',
      COSTS,
      'Out of the field comes a text, so `Number`, and times 100. `Math.round`, because 0.29 × 100 is 28.999999999999996 for a computer. And the option carries the id, not the name: there are two Anas.',
      {
        name: 'Costs.jsx',
        files: {
          ...without('Costs.jsx'),
          'App.jsx': `import { useReducer } from 'react';
import { Costs } from './Costs.jsx';
import { rules } from './rules.js';

const start = { people: ${BARKADA}, costs: [] };

export default function App() {
  const [s, send] = useReducer(rules, start);
  return <Costs {...s} send={send} />;
}`,
        },
        act: ['type What=Van', 'type Pesos=0.29', 'type Paid by=Ben', 'click Add'],
      },
    ),
    fillreact(
      'Result.jsx. Nothing is remembered here. Everything is calculated.',
      RESULT,
      'An empty list counts as true, so ask for its length. And do you see how short this file is? The calculating is done by the two files that do not know React.',
      {
        name: 'Result.jsx',
        files: {
          ...without('Result.jsx'),
          'App.jsx': `import { useState } from 'react';
import { Result } from './Result.jsx';

const people = ${BARKADA};
const costs = [
  { id: 1, by: 'a', amount: 90000 },
  { id: 2, by: 'b', amount: 30000 },
];

export default function App() {
  const [n, setN] = useState(2);
  return (
    <>
      <Result people={people} costs={costs.slice(0, n)} />
      <button onClick={() => setN(0)}>No costs</button>
    </>
  );
}`,
        },
        act: ['click No costs'],
      },
    ),
    fillreact(
      'App.jsx. The frame. Here the memory lives, and from here it is handed down.',
      FRAME,
      '`{...bill}` hands over people and costs as two separate props. And because everything lives in App, nothing is lost when you change the page.',
      { files: FILES, act: ['type Name=Ana', 'click Add', 'type Name=Ben', 'click Add', 'click Costs'] },
    ),
    note(
      'It runs',
      'All eight files, put together. Add your barkada, and some costs. Then load the page again:',
      app(solved(FRAME), { files: FILES }),
      'To take it home: `npm create vite@latest ambagan -- --template react`, then `npm install react-router`, and copy each file into `src`. The Copy button below the solved files helps.',
    ),
    fillraw(
      'And a test, so that it stays right. For the calculating, you do not need a browser.',
      'js',
      `import { expect, test } from 'vitest';
import { balance } from './money.js';
import { settle } from './settle.js';

const people = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

test('nothing gets lost, also not a centavo', () => {
  const b = balance(people, [{ by: 'a', amount: 10000 }]);
  expect(b.a + b.b + b.c).[[toBe|toEqual|toBeNull]](0);
});
test('Ben and Carla pay Ana', () => {
  const b = balance(people, [{ by: 'a', amount: 9000 }]);
  expect(settle(b)).[[toEqual|toBe|toBeNull]]([
    { from: 'b', to: 'a', amount: 3000 },
    { from: 'c', to: 'a', amount: 3000 },
  ]);
});`,
      '`toBe` asks for the same one, `toEqual` for the same contents. For lists and objects you need the second one. You know the difference from the key, from memo, and from the first class of Integrative Programming. It never goes away.',
      { file: 'src/money.test.js', style: true },
    ),
    sort('What comes next?', { 'First this': ['a person can be removed, but only without costs', 'not everybody was there for everything', 'a button to copy the result into the group chat'], 'Later, or never': ['a chat', 'an own currency', 'artificial intelligence that says who is stingy'] }, 'The left ones are asked for by the barkada after the first evening. The right ones are only asked for by you.'),
  ),
];
