/** Web Programming, third part: own hooks, routes, loading data, sharing state. */
import { careful, fillreact, graph, key, lab, lesson, list, match, note, one, order, pick, raw, react, shows, sort, steps, table, tryreact, value, type Maker } from './types.ts';

const drawer: Maker = (r) => {
  const [what, right, why] = one(r, [
    ['whether this one menu is open', 'useState in this component', 'Nobody else needs it.'],
    ['a filter that two neighbors need', 'useState in their common parent', 'Up to the nearest one above both.'],
    ['which language the user has chosen', 'Context', 'The whole app reads it, and it hardly ever changes.'],
    ['the search text of a results page that people send to each other', 'The address', 'What stands in the address can be sent, saved, and survives loading the page again.'],
    ['the list of orders from the server', 'A library for server data', 'It belongs to the server. You only have a copy, and copies get old.'],
    ['the number of the timer, so that you can stop it later', 'useRef', 'It is remembered, but nobody has to see it.'],
  ] as const);
  const all = ['useState in this component', 'useState in their common parent', 'Context', 'The address', 'A library for server data', 'useRef'];
  return pick(`Where do you put ${what}?`, [right, ...all.filter((x) => x !== right).slice(0, 3)], why);
};
const params: Maker = (r) => {
  const n = one(r, [3, 7, 12, 40]);
  return pick(`The route is \`/drinks/:id\`, the address is \`/drinks/${n}\`. What is \`id\`, from \`useParams()\`?`, [`The text “${n}”`, `The number ${n}`, 'The text “:id”', 'undefined'], 'An address is a text, and so are all of its parts. If you want to compare with a number: `Number(id)`.');
};
const calls: Maker = (r) => {
  const n = one(r, [3, 4, 5, 8]);
  const shared = r() < 0.5;
  return value(`${n} components on one page need the same menu. ${shared ? 'They all use `useQuery` with the key `["menu"]`' : 'Each of them has its own effect with `fetch`'}. How many calls go to the server at the beginning?`, shared ? 1 : n, shared ? 'Same key, same data: one call for all.' : `Everybody asks for themselves: ${n}.`);
};

export const WE1C = [
  lesson(
    'Hooks of your own, and quiet drawers',
    'take a thought out of a component, use it twice, and touch the real page when you have to',
    [
      note(
        'The same thought, twice',
        react(`import { useState } from 'react';

function useSwitch(start = false) {
  const [on, setOn] = useState(start);
  const flip = () => setOn((x) => !x);
  return [on, flip];
}

function Lamp() {
  const [on, flip] = useSwitch();
  return <button onClick={flip}>{on ? '💡' : '🌑'}</button>;
}
function Fan() {
  const [on, flip] = useSwitch(true);
  return <button onClick={flip}>{on ? '🌀' : '🥵'}</button>;
}

export default function App() {
  return <><Lamp /><Fan /></>;
}`),
        'A hook of your own is a normal function that uses other hooks. Its name begins with `use`. Then everybody knows that the rules for hooks apply, also the tool that checks your code.',
        key('A hook shares the thinking, not the memory.'),
        'Lamp and fan have the same switch, but each has its own.',
      ),
      shows(
        'Somebody taps twice on Rice. What does the page show?',
        `import { useState } from 'react';

function useCounter(step) {
  const [n, setN] = useState(0);
  return { n, more: () => setN((x) => x + step) };
}
function Line({ what, step }) {
  const { n, more } = useCounter(step);
  return <p>{n} g {what} <button onClick={more}>{what}</button></p>;
}

export default function App() {
  return (
    <>
      <Line what="Rice" step={50} />
      <Line what="Ulam" step={20} />
    </>
  );
}`,
        '100 g Rice [Rice]\n0 g Ulam [Ulam]',
        ['100 g Rice [Rice]\n40 g Ulam [Ulam]', '2 g Rice [Rice]\n0 g Ulam [Ulam]', '50 g Rice [Rice]\n0 g Ulam [Ulam]'],
        'The same function, two memories. If you want to share the memory, move the state up.',
        { act: ['click Rice', 'click Rice'] },
      ),
      note(
        'Two rules',
        steps('Only at the **top** of a component: not in an `if`, not in a loop, not after a `return`', 'Only in **components** and in hooks of your own'),
        'Why so strict? React does not know what your variables are called. It has a row of drawers, and counts: the first `useState` gets the first drawer, the second one the second. If one is skipped once, everybody after it reaches into the wrong drawer. Tap on the button:',
        react(`import { useState } from 'react';

export default function App() {
  const [vip, setVip] = useState(true);
  if (vip) {
    const [sugar] = useState('2 spoons');
  }
  const [size] = useState('large');

  return (
    <>
      <p>{size}</p>
      <button onClick={() => setVip(false)}>No VIP</button>
    </>
  );
}`, { oops: true }),
        'First three drawers, then two. React would rather stop than guess.',
      ),
      sort('Is that allowed?', { Yes: ['`useState` in the first line of a component', '`useSwitch` in a component', '`useEffect` in a hook of your own'], No: ['`useState` in an `if`', '`useState` in `onClick`', '`useEffect` in a loop', '`useState` after an early `return`'] }, 'If a hook should do nothing, call it anyway, and put the question **inside**: `useEffect(() => { if (!on) return; … })`.'),
      note(
        'Longer than the page',
        'Tap a few times. Then load the page again, with the arrow in the bar of the little browser:',
        react(`import { useEffect, useState } from 'react';

function useStored(key, start) {
  const [value, setValue] = useState(() => {
    const old = localStorage.getItem(key);
    return old ? JSON.parse(old) : start;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

export default function App() {
  const [cups, setCups] = useStored('cups', 0);
  return (
    <button onClick={() => setCups(cups + 1)}>
      {cups} cups in my life
    </button>
  );
}`),
        'From outside it looks like `useState`. Everything complicated is hidden in one place, and works for every value from now on.',
        'This is a real use of an effect: the storage is outside of React.',
      ),
      fillreact(
        'Reading from the storage is slow. It should happen only once, not at every drawing.',
        `import { useState } from 'react';

function read(name) {
  console.log('reading', name);
  return Number(localStorage.getItem(name) ?? 0);
}

export default function App() {
  const [n, setN] = useState([[() => read('cups')|read('cups')|read]]);
  return <button onClick={() => setN(n + 1)}>{n} cups</button>;
}`,
        'With `read(\'cups\')` you call it yourself, at **every** drawing, and React throws the result away. If you hand over a function, React calls it once, at the beginning.',
        { store: { cups: '7' }, act: ['click 7 cups', 'click 8 cups'] },
      ),
      note(
        'A drawer that nobody watches',
        table(['', 'State', 'Ref'], ['is remembered', 'yes', 'yes'], ['a change draws again', '**yes**', '**no**'], ['good for', 'what people see', 'what only you need']),
        '`const n = useRef(0)` gives you a small box. What is in it is called `n.current`, and you may simply change it: `n.current = 5`.',
        'You need it for the number of a timer, for “has it been sent already?”, for the position of the finger. Rule of thumb: if it stands on the page, it is state.',
      ),
      shows(
        'Somebody taps three times. What stands on the button?',
        `import { useRef } from 'react';

export default function App() {
  const taps = useRef(0);

  function tap() {
    taps.current = taps.current + 1;
    console.log(taps.current);
  }
  return <button onClick={tap}>{taps.current} taps</button>;
}`,
        '[0 taps]',
        ['[3 taps]', '[1 taps]', '[2 taps]'],
        'In the drawer lies a 3, and the console knows it. But nobody has told React to draw. So the number on the page is old.',
        { act: ['click 0 taps', 'click 0 taps', 'click 0 taps'] },
      ),
      note(
        'Touch the real thing',
        'Sometimes you do need the real element on the page: to put the cursor into it, to scroll there, to start a video. Then hang a ref on it:',
        react(`import { useRef } from 'react';

export default function App() {
  const field = useRef(null);

  return (
    <>
      <button onClick={() => field.current.focus()}>
        🔍 Search
      </button>
      <input ref={field} placeholder="What are you looking for?" />
    </>
  );
}`),
        'React puts the element into `field.current` after the first drawing. Before that it is null. And for your own components, `ref` has been a normal prop since React 19: just pass it on.',
        careful('Focus, scroll, measure, play: yes. Change texts or remove children: no. That is what React does.'),
      ),
      fillreact(
        'After adding, the cursor should be back in the field.',
        `import { useRef, useState } from 'react';

export default function App() {
  const [list, setList] = useState([]);
  const field = useRef(null);

  function add(form) {
    setList((l) => [...l, form.get('what')]);
    [[field.current.focus()|field.focus()|useRef(field)]];
  }
  return (
    <form action={add}>
      <input aria-label="What" name="what" [[ref|id|key]]={field} />
      <button>Add</button>
      <p>{list.join(', ')}</p>
    </form>
  );
}`,
        'The element lies in `.current`. And a hook in a function that is called by a tap is forbidden, see rule 1.',
        { act: ['type What=Eggs', 'click Add'] },
      ),
      note(
        'Wait until somebody has finished typing',
        'A search that asks the server at every letter: “a”, “ad”, “ado”, “adob”, “adobo”. Five calls, four of them for nothing. This hook only passes a value on when it has been quiet for a moment:',
        react(`import { useEffect, useState } from 'react';

function useCalm(value, ms) {
  const [calm, setCalm] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setCalm(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return calm;
}

export default function App() {
  const [text, setText] = useState('');
  const calm = useCalm(text, 500);

  useEffect(() => {
    if (calm) console.log('Ask the server for', calm);
  }, [calm]);

  return (
    <input
      placeholder="Type quickly"
      value={text}
      onChange={(e) => setText(e.target.value)}
    />
  );
}`),
        'With every letter, the effect tidies up the old timer and starts a new one. Only the last one survives. People call this **debounce**.',
      ),
      shows(
        'Somebody types a, and 200 ms later ad, and 200 ms later ado. Then it is quiet. What stands in the console?',
        `import { useEffect, useState } from 'react';

export default function App() {
  const [text, setText] = useState('');

  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => console.log('search', text), 500);
    return () => clearTimeout(t);
  }, [text]);

  return <input aria-label="Food" value={text} onChange={(e) => setText(e.target.value)} />;
}`,
        'search ado',
        ['search a\nsearch ad\nsearch ado', 'search a', 'search ad\nsearch ado'],
        'The first two timers were cleared before their 500 ms were over.',
        { act: ['type Food=a', 'wait 200', 'type Food=ad', 'wait 200', 'type Food=ado', 'wait 2000'], log: true },
      ),
      match('State, ref, or neither?', { 'the text in the search field': 'useState', 'the number of a running timer': 'useRef', 'the number of drinks found': 'just calculate it', 'the menu of a shop, which never changes': 'a constant outside of the component' }, 'Four questions, four drawers.'),
      note(
        'Before you write one',
        list('One hook, one job. `useOnline`, not `useEverythingForThePage`', 'The name says **what** it gives you, not how: `useWeather`, not `useFetchWithEffect`', 'Two values: give back a list, so that everybody can choose the names. More: an object', 'Look first whether somebody else has written it, and tested it on nine browsers'),
      ),
      note(
        'Your turn',
        tryreact(
          '`useCountdown` counts down to 0. Add a button that starts it again, and use the hook twice: for noodles (180) and for eggs (420).',
          `import { useEffect, useState } from 'react';

function useCountdown(from) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    const t = setInterval(() => {
      setLeft((x) => Math.max(0, x - 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);
  return left;
}

export default function App() {
  const left = useCountdown(180);
  return <p>Noodles: {left} s</p>;
}`,
        ),
      ),
    ],
    ['A hook of your own is a function with `use…` that uses other hooks. It shares the thinking, not the memory', 'Hooks only at the top: React counts drawers', '`useState(() => read())`: a slow start value, read only once', '`useRef` is remembered, but a change draws nothing', '`ref={field}` gives you the real element, for focus, scroll and play'],
    [
      pick('Two components use the same hook `useCart()`, with a `useState` inside. Do they see the same cart?', ['No, each has its own', 'Yes, it is the same hook', 'Only in the same file', 'Only with StrictMode'], 'To share the memory, the state has to move up, or into a context or store.'),
      pick('Why may a hook not stand in an `if`?', ['React only knows its hooks by their order', 'An `if` is too slow', 'It is a rule of JavaScript', 'It may, since React 19'], 'One skipped, and all the others get the wrong drawer.'),
      pick('What happens when you change `ref.current`?', ['Nothing that can be seen', 'The component is drawn again', 'The effect runs', 'An error'], 'It is quiet. That is what it is for.'),
      pick('What does a debounce do?', ['It waits until there has been a pause', 'It repeats a call three times', 'It makes the server faster', 'It removes double entries'], 'The elevator door works the same: it only closes when nobody has come for a while.'),
    ],
  ),

  lesson(
    'Addresses inside of the app',
    'give every page an address, so that back, forward, sending and saving work',
    [
      note(
        'An app with a single address',
        'Three pages, one state. It works. Now look at the bar of the browser, and think of the back button:',
        react(`import { useState } from 'react';

export default function App() {
  const [page, setPage] = useState('home');
  return (
    <>
      <button onClick={() => setPage('home')}>Home</button>
      <button onClick={() => setPage('menu')}>Menu</button>
      <h1>{page === 'home' ? 'Kape ni Kuya' : 'Menu'}</h1>
    </>
  );
}`),
        list('“Back” leaves the whole website', 'You cannot send anybody a link to the menu', 'Load it again, and you are at the beginning', 'Google knows one page'),
        'The web had solved all that in 1991, with addresses. We only have to use them.',
      ),
      note(
        'The address decides',
        'The most used library for this is **React Router**: `npm install react-router`. Tap around, and use the arrow in the bar:',
        react(`import { BrowserRouter, NavLink, Route, Routes } from 'react-router';

const Home = () => <h1>Kape ni Kuya</h1>;
const Menu = () => <h1>Menu</h1>;
const Lost = () => <h1>404. Nobody lives here.</h1>;

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/menu">Menu</NavLink>
        <NavLink to="/jobs">Jobs</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="*" element={<Lost />} />
      </Routes>
    </BrowserRouter>
  );
}`),
        '`Routes` looks at the address and shows the one `Route` that fits best. The star catches everything else. And a `NavLink` knows whether it is the current page: it gets the class `active`.',
      ),
      note(
        'Not this link',
        'A normal `<a href="/menu">` also leads there. But it lets the browser load the **whole app** again. Everything that was remembered is gone. Count something, then try both links:',
        react(`import { useState } from 'react';
import { BrowserRouter, Link } from 'react-router';

export default function App() {
  const [cups, setCups] = useState(0);
  return (
    <BrowserRouter>
      <button onClick={() => setCups(cups + 1)}>{cups} cups</button>
      <p><Link to="/menu">With Link</Link></p>
      <p><a href="/menu">With a</a></p>
    </BrowserRouter>
  );
}`),
        'For other websites, `<a>` is right. Inside of your app, take `<Link>`. On the page, both are real links: they can be opened in a new tab, and screen readers know them. A `<div onClick>` can do none of that.',
      ),
      fillreact(
        'Two pages, and one for lost people.',
        `import { BrowserRouter, Link, Route, Routes } from 'react-router';

const Menu = () => <h1>Menu</h1>;
const Home = () => <Link to="/menu">To the menu</Link>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element=[[{<Menu />}|{Menu}|"Menu"]] />
        <Route path=[["*"|"404"|"/lost"]] element={<h1>Lost?</h1>} />
      </Routes>
      <p><Link to="/karaoke">Karaoke</Link></p>
    </BrowserRouter>
  );
}`,
        '`element` wants a finished element, not the function. And with “404” as a path, only the address /404 would be found.',
        { act: ['click To the menu', 'click Karaoke'] },
      ),
      note(
        'One page for a thousand drinks',
        'Nobody writes a thousand routes. A part with a colon is a **gap**:',
        react(`import { BrowserRouter, Link, Route, Routes, useParams } from 'react-router';

const MENU = [
  { id: 7, title: 'Latte', price: 120 },
  { id: 8, title: 'Mocha', price: 135 },
];

function List() {
  return MENU.map((d) => (
    <p key={d.id}><Link to={'/menu/' + d.id}>{d.title}</Link></p>
  ));
}
function Drink() {
  const { id } = useParams();
  const d = MENU.find((x) => x.id === Number(id));
  if (!d) return <p>We do not have number {id}.</p>;
  return <h1>{d.title}, {d.price} pesos</h1>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/menu" element={<List />} />
        <Route path="/menu/:id" element={<Drink />} />
      </Routes>
    </BrowserRouter>
  );
}`, { path: '/menu' }),
        'What comes out of an address is a **text**, and it may be any text: people type things there. So: `Number(id)`, and an answer for what does not exist.',
      ),
      shows(
        'The address is /menu/7. What does the page show?',
        `import { BrowserRouter, Route, Routes, useParams } from 'react-router';

const TITLES = { 7: 'Latte' };

function Drink() {
  const { id } = useParams();
  return (
    <>
      <p>{id === 7 ? 'It is seven' : 'It is not seven'}</p>
      <p>{TITLES[id]}</p>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/menu/:id" element={<Drink />} />
      </Routes>
    </BrowserRouter>
  );
}`,
        'It is not seven\nLatte',
        ['It is seven\nLatte', 'It is not seven', 'It is seven'],
        '“7” is a text, and a text is never the same as the number 7. Keys of objects are always texts, so the second line works by luck.',
        { path: '/menu/7' },
      ),
      fillreact(
        'The page of one student.',
        `import { BrowserRouter, Route, Routes, useParams } from 'react-router';

const ALL = [{ id: 1, who: 'Ana' }, { id: 2, who: 'Ben' }];

function Student() {
  const { nr } = useParams();
  const s = ALL.find((x) => x.id === [[Number(nr)|nr|{ nr }]]);
  return <h1>{s ? s.who : 'Nobody has this number.'}</h1>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/students/[[:nr|nr|*]]" element={<Student />} />
      </Routes>
    </BrowserRouter>
  );
}`,
        'The name behind the colon is the name that `useParams` gives you.',
        { path: '/students/2' },
      ),
      note(
        'A house with rooms',
        'Header and menu bar stay, only the room in the middle changes. So routes can be put into each other. The outer one leaves a gap for the inner one, with `<Outlet />`:',
        react(`import { BrowserRouter, NavLink, Outlet, Route, Routes } from 'react-router';

function House() {
  return (
    <>
      <nav>
        <NavLink to="/account" end>Profile</NavLink>
        <NavLink to="/account/orders">Orders</NavLink>
      </nav>
      <article>
        <Outlet />
      </article>
      <p className="muted">Signed in as Ana</p>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/account" element={<House />}>
          <Route index element={<p>Ana, 19, BSIT-MWA</p>} />
          <Route path="orders" element={<p>14 lattes</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}`, { path: '/account' }),
        '`index` is what stands there if nothing else is chosen. And the inner paths are short: “orders” below “/account” is `/account/orders`.',
      ),
      fillreact(
        'The bar at the bottom should be on both pages.',
        `import { BrowserRouter, Link, Outlet, Route, Routes } from 'react-router';

const Frame = () => (
  <>
    [[<Outlet />|<Frame />|{Outlet}]]
    <nav><Link to="/">Home</Link> <Link to="/cart">Cart</Link></nav>
  </>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Frame />}>
          <Route path="/" element={<h1>Hello</h1>} />
          <Route path="/cart" element={<h1>Your cart</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}`,
        'A frame that contains itself never ends. (The box has stopped it for you.)',
        { path: '/cart' },
      ),
      note(
        'Go there by yourself',
        'After ordering, the app should go to the “Thank you” page by itself. That is not a link, somebody has done something:',
        raw('jsx', `const go = useNavigate();

async function order(form) {
  const r = await fetch('/api/orders', { … });
  const { nr } = await r.json();
  go('/thanks/' + nr, { replace: true });
}`),
        'With `replace`, the form disappears from the history. Otherwise “back” leads to the form, and somebody orders everything again. And `go(-1)` means back.',
        'If it is **not** the result of something, take a `<Link>`.',
      ),
      note(
        'The address remembers, too',
        'Somebody searches for cold drinks and sends the page to a friend. The friend should see the same. So the filter belongs into the address:',
        react(`import { BrowserRouter, useSearchParams } from 'react-router';

const MENU = [
  { t: 'Latte', cold: false },
  { t: 'Iced latte', cold: true },
  { t: 'Calamansi juice', cold: true },
];

function Menu() {
  const [search, setSearch] = useSearchParams();
  const cold = search.get('cold') === 'yes';

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={cold}
          onChange={(e) =>
            setSearch(e.target.checked ? { cold: 'yes' } : {})}
        />
        only cold ones
      </label>
      {MENU.filter((d) => !cold || d.cold).map((d) => (
        <p key={d.t}>{d.t}</p>
      ))}
    </>
  );
}

export default function App() {
  return <BrowserRouter><Menu /></BrowserRouter>;
}`, { path: '/menu' }),
        'Instead of `useState`. Now “back” switches the filter off again. Look at the bar.',
      ),
      sort(
        'Does it belong into the address?',
        { Yes: ['the search text', 'page 3 of the results', 'the sort order', 'which product is shown'], No: ['a half-written comment', 'whether the menu is open', 'the password'] },
        'Ask: if I send this address to somebody, should they see the same? Passwords never: addresses are saved, in the history, in logs, on servers in between.',
      ),
      note(
        'A door made of paper',
        'Some pages are only for people who have signed in:',
        react(`import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

function OnlyFor({ user, children }) {
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const user = null;
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<h1>Please sign in</h1>} />
        <Route path="/grades" element={
          <OnlyFor user={user}><h1>1.25</h1></OnlyFor>
        } />
      </Routes>
    </BrowserRouter>
  );
}`, { path: '/grades' }),
        careful('That is a courtesy, not a lock. The whole code of your app lies in the browser of the user, also the code of the forbidden pages. The lock is at the server: it does not give out grades to somebody who may not see them.'),
      ),
      pick(
        'Somebody without rights opens `/admin`. Your app sends him to `/login`. Is the data of the admins safe?',
        ['Only if the server checks the rights at every call', 'Yes, he does not see the page', 'Yes, if the route has a secret name', 'Yes, if the code is made smaller'],
        'He can call `/api/users` without your app. With curl, for example.',
      ),
      note(
        'The visitor who comes in by the window',
        'In your app, everything works. Then somebody opens `/menu/7` directly, and the server says: 404. Of course: on the server, there is no file with this name. There is only one `index.html`.',
        'So the server has to be told: whatever they ask for, give them `index.html`. The rest is done by your app. At Vercel, for example:',
        raw('json', `{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}`, { file: 'vercel.json' }),
        'Everybody forgets this once. It only shows after the release, and only to other people.',
      ),
      note(
        'Three ways to use it',
        table(['Way', 'What it does for you'], ['Declarative: `<Routes>`', 'only the addresses. What you have just learned'], ['Data: `createBrowserRouter`', 'also loads the data for a page, before it is shown'], ['Framework', 'also draws the first page on the **server**. React Router can do that, and Next.js']),
        'If the server draws first, people see something sooner, and Google reads it. In return you need a server that runs, and code that knows where it is running. For an app behind a login, you hardly need it. For a shop, you do.',
      ),
      match('What do you take?', { 'A menu entry that shows where you are': 'NavLink', 'Go to the thank-you page after ordering': 'useNavigate', 'The 7 out of /menu/7': 'useParams', 'The filter behind the question mark': 'useSearchParams', 'The gap for the inner page': 'Outlet' }, 'Five names, and you know most of the library.'),
      note(
        'Your turn',
        tryreact(
          'A guide to your town. Add a page for each place (`/places/:id`), and a page for lost people.',
          `import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router';

const PLACES = [
  { id: 'plaza', title: 'The plaza', text: 'Best at 5 PM.' },
  { id: 'market', title: 'The market', text: 'Be there at 6.' },
];

function Places() {
  return PLACES.map((p) => (
    <p key={p.id}><Link to={'/places/' + p.id}>{p.title}</Link></p>
  ));
}

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/places">Places</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<h1>Welcome to Naga</h1>} />
        <Route path="/places" element={<Places />} />
      </Routes>
    </BrowserRouter>
  );
}`,
        ),
      ),
    ],
    ['Every page has an address: then back, sending and saving work', '`<Routes>` with `<Route path element>`, a star for the lost ones, `<Link>` instead of `<a>`', '`:id` is a gap, `useParams` gives it to you, always as a text', 'What others should see when you send the link belongs into the address: `useSearchParams`', 'A guarded page in the browser is a courtesy. The lock is at the server'],
    [
      params,
      params,
      pick('Why `<Link>` and not `<a>` inside of the app?', ['`<a>` loads the whole app again, and everything remembered is gone', '`<a>` does not work in React', '`<Link>` looks nicer', '`<a>` cannot be tapped'], 'For other websites, `<a>` is right.'),
      pick('On your computer everything works. Online, `/menu/7` gives a 404 when it is opened directly. Why?', ['The server does not know that it should give out index.html for it', 'The route is missing', 'The number is wrong', 'React is not installed on the server'], 'A rewrite rule is missing.'),
      pick('What does the route with the path `*` do?', ['It shows up if no other one fits', 'It shows up on every page', 'It is the start page', 'It is forbidden'], 'For lost people, and typing mistakes.'),
    ],
  ),

  lesson(
    'Data that takes its time',
    'load something without white pages, mixed-up answers, and ten calls for the same thing',
    [
      note(
        'Four faces',
        'Whatever comes from a server has four faces. Most people draw one, and forget three:',
        react(`function Menu({ status, drinks = [] }) {
  if (status === 'loading') return <p className="muted">Brewing…</p>;
  if (status === 'error')
    return <p role="alert">The kitchen does not answer.</p>;
  if (drinks.length === 0) return <p>Nothing today. Try tomorrow.</p>;
  return <p>{drinks.join(', ')}</p>;
}

export default function App() {
  return (
    <>
      <article><Menu status="loading" /></article>
      <article><Menu status="error" /></article>
      <article><Menu status="ready" drinks={[]} /></article>
      <article><Menu status="ready" drinks={['Latte', 'Mocha']} /></article>
    </>
  );
}`),
        'Build all four, before you connect anything. Later you will see the first two too rarely to notice that they are ugly.',
      ),
      note(
        'By hand',
        'Loading is something outside of React. So, an effect:',
        react(`import { useEffect, useState } from 'react';

export default function App() {
  const [drinks, setDrinks] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/menu')
      .then((r) => {
        if (!r.ok) throw new Error('Error ' + r.status);
        return r.json();
      })
      .then(setDrinks, setError);
  }, []);

  if (error) return <p role="alert">{error.message}</p>;
  if (!drinks) return <p className="muted">Brewing…</p>;
  return drinks.map((d) => <p key={d.id}>{d.title}</p>);
}`, { api: "(url) => (url === '/api/menu' ? [{ id: 1, title: 'Latte' }, { id: 2, title: 'Mocha' }] : 404)" }),
        'There is a small server in this lesson, and it takes its time, like a real one. The dark box shows every call. Load the page again to see it once more.',
      ),
      fillreact(
        'This server is broken: it answers with 500. The page should say so, instead of falling over.',
        `import { useEffect, useState } from 'react';

export default function App() {
  const [drinks, setDrinks] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/menu')
      .then((r) => {
        if ([[!r.ok|r.ok|r.status === 200]]) throw new Error('Error ' + r.status);
        return r.json();
      })
      .then(setDrinks, setError);
  }, []);

  if (error) return <p role="alert">{error.message}</p>;
  if (!drinks) return <p>Brewing…</p>;
  return drinks.map((d) => <p key={d.id}>{d.title}</p>);
}`,
        '`fetch` only fails if there is no network. A 404 or 500 is an answer, too, and `fetch` is satisfied. You have to look at `r.ok` yourself, every time.',
        { api: '() => 500', act: ['wait 1000'] },
      ),
      note(
        'Faster than the server',
        'Tap on Naga, and at once on Cebu. Then wait two seconds, and read carefully:',
        react(`import { useEffect, useState } from 'react';

function Weather({ town }) {
  const [text, setText] = useState('…');

  useEffect(() => {
    fetch('/api/weather/' + town)
      .then((r) => r.json())
      .then((d) => setText(d.text));
  }, [town]);

  return <p>{town}: {text}</p>;
}

export default function App() {
  const [town, setTown] = useState('Vigan');
  return (
    <>
      {['Naga', 'Cebu'].map((t) => (
        <button key={t} onClick={() => setTown(t)}>{t}</button>
      ))}
      <Weather town={town} />
    </>
  );
}`, { api: "(url, { say }) => say(200, { text: { Naga: 'rain in Naga', Cebu: 'sun in Cebu', Vigan: 'wind in Vigan' }[url.split('/').pop()] }, url.endsWith('Naga') ? 2000 : 300)" }),
        '“Cebu: rain in Naga.” The answer for Naga was slow, came in last, and has overwritten the right one. This is called a **race**. On your computer you never see it. In a jeepney with one bar of reception, you do.',
      ),
      fillreact(
        'If the town changes, nobody is interested in the old answer any more.',
        `import { useEffect, useState } from 'react';

function Weather({ town }) {
  const [text, setText] = useState('…');

  useEffect(() => {
    const stop = new AbortController();
    fetch('/api/weather/' + town, { signal: [[stop.signal|stop|town]] })
      .then((r) => r.json())
      .then((d) => setText(d.text))
      .catch(() => {});
    return () => [[stop.abort()|stop.signal|fetch.abort()]];
  }, [town]);

  return <p>{town}: {text}</p>;
}

export default function App() {
  const [town, setTown] = useState('Naga');
  return (
    <>
      <button onClick={() => setTown('Cebu')}>Cebu</button>
      <Weather town={town} />
    </>
  );
}`,
        'The cleanup of the effect cancels the old call. In the console you can see it: canceled. You know the rule: what an effect begins, it has to end.',
        { api: "(url, { say }) => say(200, { text: url.endsWith('Naga') ? 'rain in Naga' : 'sun in Cebu' }, url.endsWith('Naga') ? 2000 : 300)", act: ['wait 100', 'click Cebu', 'wait 3000'] },
      ),
      note(
        'One place for all that',
        'Loading, error, answer, cancel: twelve lines, for every page again. You have learned what to do in such a case. A hook:',
        react(`import { useEffect, useState } from 'react';

function useJson(url) {
  const [now, setNow] = useState({});

  useEffect(() => {
    const stop = new AbortController();
    fetch(url, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => setNow({ url, data }))
      .catch((error) => {
        if (!stop.signal.aborted) setNow({ url, error });
      });
    return () => stop.abort();
  }, [url]);

  return now.url === url ? now : { busy: true };
}

export default function App() {
  const { busy, error, data } = useJson('/api/jeeps');
  if (busy) return <p className="muted">One moment…</p>;
  if (error) return <p role="alert">Error {error}</p>;
  return <p>{data.length} jeepneys near you</p>;
}`, { api: '() => [1, 2, 3, 4]' }),
        'The answer remembers which address it belongs to. If you ask for something else, it is not shown any more, even before the new one is there.',
      ),
      note(
        'And now do not build it yourself',
        'Your hook is good for one page. In a real app, questions follow:',
        list('Two components need the same data. Ask twice?', 'Somebody goes back to the last page. Load everything again?', 'The network was gone for a second. Try again?', 'The tab was asleep for an hour. Is the price still right?', 'I have changed something. Who tells the list?'),
        'What comes from the server is not **your** state. It is a copy, and copies get old. There are libraries for exactly that. The best known is **TanStack Query**.',
      ),
      note(
        'A copy with a name',
        react(`import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';

const client = new QueryClient();

async function getMenu() {
  const r = await fetch('/api/menu');
  if (!r.ok) throw new Error('No menu today');
  return r.json();
}
const useMenu = () => useQuery({ queryKey: ['menu'], queryFn: getMenu });

function Badge() {
  const { data } = useMenu();
  return <p>☕ {data ? data.length : '…'}</p>;
}
function Menu() {
  const { data, error, isPending } = useMenu();
  if (isPending) return <p className="muted">Brewing…</p>;
  if (error) return <p role="alert">{error.message}</p>;
  return data.map((d) => <p key={d}>{d}</p>);
}

export default function App() {
  return (
    <QueryClientProvider client={client}>
      <Badge />
      <Menu />
    </QueryClientProvider>
  );
}`, { api: "() => ['Latte', 'Mocha', 'Cocoa']" }),
        'Two components ask. In the console stands **one** call. The `queryKey` is the name of the copy: whoever uses the same name gets the same data. It also tries again after a mistake, and freshens up when somebody comes back to the tab.',
      ),
      fillreact(
        'The page of one drink. Every drink needs a copy of its own.',
        `import { useState } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';

const client = new QueryClient();
const get = (id) => fetch('/api/drinks/' + id).then((r) => r.json());

function Drink({ id }) {
  const { data } = useQuery({
    queryKey: ['drink', [[id|'id'|get]]],
    queryFn: () => get(id),
  });
  return <h1>{data ? data.title : '…'}</h1>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <QueryClientProvider client={client}>
      <button onClick={() => setId(2)}>Next</button>
      <Drink id={id} />
    </QueryClientProvider>
  );
}`,
        'The key says **what** it is a copy of. If the number is missing, all drinks share one copy, and number 2 shows number 1. Everything that the question depends on belongs into the key.',
        { api: "(url) => ({ title: url.endsWith('1') ? 'Latte' : 'Mocha' })", act: ['wait 1000', 'click Next', 'wait 1000'] },
      ),
      note(
        'I have changed something',
        'Reading is a **query**, changing is a **mutation**. After it, you say which copies are old now. The library gets them again:',
        react(`import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const client = new QueryClient();
const json = (r) => r.json();

function Orders() {
  const cache = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ['orders'],
    queryFn: () => fetch('/api/orders').then(json),
  });
  const add = useMutation({
    mutationFn: () => fetch('/api/orders', { method: 'POST' }),
    onSuccess: () =>
      cache.invalidateQueries({ queryKey: ['orders'] }),
  });
  return (
    <>
      <p>{data.length} orders</p>
      <button disabled={add.isPending} onClick={() => add.mutate()}>
        One more
      </button>
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={client}><Orders /></QueryClientProvider>
  );
}`, { api: "(url, { method }) => { globalThis.list ??= ['a', 'b']; if (method === 'POST') { globalThis.list = [...globalThis.list, 'c']; return { ok: true }; } return globalThis.list; }" }),
        'Look into the console: GET, then POST, then GET again. The number on the page never comes from guessing.',
      ),
      order('Somebody orders. What happens, and when?', ['The button is switched off', 'The order goes to the server', 'The server confirms it', 'The old copy of the list is declared old', 'The list is loaded again', 'The new number appears'], 'If you want to feel faster, you can show the new number at once, and take it back if it fails. That is called optimistic.'),
      pick(
        'A colleague puts the key for the payment service into the React code, “only for the test”. What happens?',
        ['Everybody can read it, in the browser, in two minutes', 'Nothing, the code is packed', 'Only the developers see it', 'React hides it'],
        'Whatever is in the app lies in every browser. Secrets stay on the server, and the app asks your server. Also a file `.env` does not help here: what the app can read, everybody can read.',
      ),
      match('What is the library doing?', { 'Two components, one call': 'It puts the same questions together', 'You go back, and everything is there at once': 'It shows the copy, and freshens it up behind the scenes', 'The jeepney drives out of a tunnel, and the page is right': 'It tries again when there is a network', 'After saving, the list is up to date': 'You have declared the copy old' }, 'All of that you would have to write, and test.'),
      note(
        'Even earlier',
        'With an effect, the page is drawn first, and then it begins to load. If the child loads something as well, it only begins when the parent has finished. Like a line at the city hall where, at the front, you get told about the next line. It is called a **waterfall**.',
        'That is why routers and frameworks load the data **together with** the page, sometimes already on the server. The names are different (loader, server component), the thought is the same: ask early, and ask for everything at once.',
      ),
      note(
        'Your turn',
        tryreact(
          'A page with jokes from the server. It sometimes fails: every third call. Show all faces: loading, error with a button “Again”, and the joke.',
          `import { useEffect, useState } from 'react';

export default function App() {
  const [joke, setJoke] = useState(null);
  const [round, setRound] = useState(1);

  useEffect(() => {
    fetch('/api/joke?n=' + round)
      .then((r) => r.json())
      .then((d) => setJoke(d.text));
  }, [round]);

  return (
    <>
      <p>{joke ?? '…'}</p>
      <button onClick={() => setRound(round + 1)}>Another one</button>
    </>
  );
}`,
          { api: "(url, { n }) => (n % 3 === 0 ? 500 : { text: ['Why do programmers mix up Halloween and Christmas? Because OCT 31 is DEC 25.', 'A SQL query walks into a bar, goes to two tables and asks: may I join you?', 'There are 10 kinds of people: those who understand binary, and those who do not.'][n % 3] })" },
        ),
      ),
    ],
    ['Four faces: loading, broken, empty, there. Build all of them', '`fetch` is happy with a 500. Look at `r.ok`', 'A slow old answer can overwrite a new one: cancel it in the cleanup', 'Data from the server is a copy. TanStack Query looks after it, by its `queryKey`', 'After a change: `invalidateQueries`. And no secrets in the browser'],
    [
      calls,
      calls,
      pick('The server answers with 404. What does `fetch` do?', ['It gives you a normal answer, with `ok` false', 'It throws an error', 'It tries again', 'It gives back null'], 'It only throws if there was no answer at all.'),
      pick('What belongs into a `queryKey`?', ['Everything that the question depends on', 'A random number', 'The name of the component', 'The password of the server'], 'Another drink, another key, another copy.'),
      pick('What is a race condition here?', ['An old, slow answer arrives after the new one, and wins', 'Two servers compete', 'The page loads too fast', 'A loop without an end'], 'Cancel the old one.'),
      pick('Where does the secret key of a payment service belong?', ['On your server', 'Into the React code', 'Into localStorage', 'Into the address'], 'Everything in the browser can be read by everybody.'),
    ],
  ),

  lesson(
    'State for everybody',
    'give something to the whole app, without handing it through twelve floors',
    [
      note(
        'A chain of buckets',
        'App knows who is signed in. The little picture at the very bottom needs it. So everybody in between hands it on, without needing it themselves:',
        graph([['a', 'App---user', 0.5, 0, 'gold'], ['p', 'Page', 0.5, 1], ['s', 'Sidebar', 0.5, 2], ['c', 'Card', 0.5, 3], ['v', 'Avatar', 0.5, 4, 'blue']], [['a', 'p', 'user'], ['p', 's', 'user'], ['s', 'c', 'user'], ['c', 'v', 'user']]),
        'This is called **prop drilling**. With two floors it is fine, and honest: you can see where everything comes from. With seven it is a nuisance.',
      ),
      note(
        'First: put it together differently',
        'Often you do not need anything new. If Page only passes on what is inside of it, let it take `children`:',
        react(`function Page({ side, children }) {
  return (
    <>
      <article>{side}</article>
      {children}
    </>
  );
}
const Avatar = ({ user }) => <b>🧑‍🎓 {user}</b>;

export default function App() {
  const user = 'Ana';
  return (
    <Page side={<Avatar user={user} />}>
      <p>Your orders</p>
    </Page>
  );
}`),
        'App builds the avatar itself, and hands it over **finished**. Page does not know anything about users. The chain is gone.',
      ),
      note(
        'Context: a radio station',
        'If really half of the app needs it, somebody above sends, and whoever wants to listens:',
        react(`import { createContext, useContext, useState } from 'react';

const User = createContext(null);

function Avatar() {
  const user = useContext(User);
  return <b>{user ? '🧑‍🎓 ' + user : 'Guest'}</b>;
}
const Card = () => <article><Avatar /></article>;
const Page = () => <Card />;

export default function App() {
  const [user, setUser] = useState('Ana');
  return (
    <User value={user}>
      <Page />
      <button onClick={() => setUser(null)}>Sign out</button>
    </User>
  );
}`),
        steps('`createContext`: build the station. In the brackets: what is heard when nobody sends', '`<User value={…}>`: send, to everything inside', '`useContext(User)`: listen'),
        'In older code you will see `<User.Provider value={…}>`. That is the same.',
      ),
      fillreact(
        'The language for the whole app.',
        `import { createContext, useContext, useState } from 'react';

const Lang = createContext('en');
const HELLO = { en: 'Good morning!', tl: 'Magandang umaga!' };

function Hello() {
  const lang = [[useContext(Lang)|createContext(Lang)|Lang]];
  return <h1>{HELLO[lang]}</h1>;
}

export default function App() {
  const [lang, setLang] = useState('en');
  return (
    <Lang [[value|lang|children]]={lang}>
      <Hello />
      <button onClick={() => setLang('tl')}>Tagalog</button>
    </Lang>
  );
}`,
        'The prop has to be called `value`. And a station is not yet a program: you have to listen.',
        { act: ['click Tagalog'] },
      ),
      shows(
        'Three listeners. What do they hear?',
        `import { createContext, useContext } from 'react';

const Color = createContext('gray');
const Say = () => <p>{useContext(Color)}</p>;

export default function App() {
  return (
    <>
      <Say />
      <Color value="red">
        <Say />
        <Color value="blue"><Say /></Color>
      </Color>
    </>
  );
}`,
        'gray\nred\nblue',
        ['gray\nred\nred', 'blue\nblue\nblue', 'red\nred\nblue'],
        'The first one stands outside, and hears the default value. The others hear the **nearest** station above them.',
      ),
      note(
        'What belongs on the radio',
        table(['Good', 'Not good'], ['who is signed in', 'the text in a search field'], ['the language', 'the position of the mouse'], ['light or dark', 'everything in one big object']),
        'If the value changes, **every** listener is drawn again. For the language, that is what you want. With something that changes at every key, half of the app flickers. And if you put everything into one station, everybody listens to everything.',
      ),
      note(
        'One place for all rules',
        'A cart can add, remove, empty, take a voucher. Soon, `setCart` stands in nine places, and each one calculates a little differently. A **reducer** collects all rules in one function: the old state and a message go in, the new state comes out.',
        react(`import { useReducer } from 'react';

function cart(state, msg) {
  switch (msg.do) {
    case 'add':
      return { ...state, cups: state.cups + 1 };
    case 'remove':
      return { ...state, cups: Math.max(0, state.cups - 1) };
    case 'voucher':
      return { ...state, off: 50 };
    default:
      throw new Error('What is ' + msg.do + '?');
  }
}

export default function App() {
  const [s, send] = useReducer(cart, { cups: 0, off: 0 });
  return (
    <>
      <p>{s.cups} cups, {Math.max(0, s.cups * 120 - s.off)} pesos</p>
      <button onClick={() => send({ do: 'add' })}>+</button>
      <button onClick={() => send({ do: 'remove' })}>−</button>
      <button onClick={() => send({ do: 'voucher' })}>Voucher</button>
    </>
  );
}`),
        'The buttons say **what happened**, the reducer decides what follows. And it is a pure function: you can test it without a browser. You have met this pattern before, as the state machine of Systems Analysis.',
      ),
      shows(
        'Somebody taps +, +, Double, −. What does the page show?',
        `import { useReducer } from 'react';

const rules = {
  '+': (n) => n + 1,
  '−': (n) => n - 1,
  Double: (n) => n * 2,
};

export default function App() {
  const [n, send] = useReducer((old, msg) => rules[msg](old), 3);
  return (
    <>
      <p>{n}</p>
      {Object.keys(rules).map((k) => (
        <button key={k} onClick={() => send(k)}>{k}</button>
      ))}
    </>
  );
}`,
        '9\n[+] [−] [Double]',
        ['3\n[+] [−] [Double]', '5\n[+] [−] [Double]', '10\n[+] [−] [Double]'],
        '3, 4, 5, 10, 9. One message after the other, each with the result of the one before.',
        { act: ['click +', 'click +', 'click Double', 'click −'] },
      ),
      fillreact(
        'The rules of a game: a hit costs a heart, a potion brings one back, but never more than three.',
        `import { useReducer } from 'react';

function game(s, msg) {
  switch (msg) {
    case 'hit':
      [[return { ...s, hearts: s.hearts - 1 }|s.hearts = s.hearts - 1|return s.hearts - 1]];
    case 'potion':
      return { ...s, hearts: Math.[[min|max|round]](3, s.hearts + 1) };
    default:
      return s;
  }
}

export default function App() {
  const [s, send] = useReducer(game, { hearts: 3, who: 'Inu' });
  return (
    <>
      <p>{s.who} {'❤️'.repeat(s.hearts)}</p>
      <button onClick={() => send('hit')}>Hit</button>
      <button onClick={() => send('potion')}>Potion</button>
    </>
  );
}`,
        'Always give back a **new** object, with everything in it. Without a `return`, JavaScript falls into the next case: a hit would also be a potion.',
        { act: ['click Hit', 'click Hit', 'click Potion', 'click Potion', 'click Potion'] },
      ),
      note(
        'A store, outside of the tree',
        'If a lot of state is needed in many places and changes often, people take a small library. **Zustand** (German for “state”) is a popular one:',
        react(`import { create } from 'zustand';

const useCart = create((set) => ({
  cups: 0,
  add: () => set((s) => ({ cups: s.cups + 1 })),
  clear: () => set({ cups: 0 }),
}));

function Badge() {
  const cups = useCart((s) => s.cups);
  return <h2>🛒 {cups}</h2>;
}
function Buttons() {
  const add = useCart((s) => s.add);
  const clear = useCart((s) => s.clear);
  return (
    <>
      <button onClick={add}>Latte</button>
      <button onClick={clear}>Empty</button>
    </>
  );
}

export default function App() {
  return <><Badge /><Buttons /></>;
}`),
        'No station, no value handed down. Everybody picks exactly what they need: `(s) => s.cups`. And only if **this** changes, they are drawn again.',
      ),
      fillreact(
        'A store for the settings.',
        `import { create } from 'zustand';

const useSettings = create((set) => ({
  sound: true,
  flip: () => set([[(s) => ({ sound: !s.sound })|{ sound: !sound }|(s) => !s.sound]]),
}));

function Icon() {
  const sound = useSettings([[(s) => s.sound|'sound'|sound]]);
  return <h1>{sound ? '🔊' : '🔇'}</h1>;
}

export default function App() {
  const flip = useSettings((s) => s.flip);
  return <><Icon /><button onClick={flip}>Sound</button></>;
}`,
        'New out of old: a function. It gives back an object with what is different, the rest stays by itself.',
        { act: ['click Sound', 'click Sound'] },
      ),
      note(
        'Which drawer?',
        'Ask from top to bottom, and stop at the first yes:',
        table(['Question', 'Drawer'], ['Can it be calculated?', 'none'], ['Does it belong to the server?', 'TanStack Query, or a loader'], ['Should it be in the link?', 'the address'], ['Does only one component need it?', '`useState` there'], ['A few neighbors?', '`useState` in the common parent'], ['The whole app, changes rarely?', 'context'], ['The whole app, changes often?', 'a store']),
        'Most apps need surprisingly little of the last one, if the first three have been answered honestly.',
      ),
      match('Which drawer?', { 'Is this one list folded out?': 'useState', 'Dark mode': 'context', 'The orders of today': 'TanStack Query', 'Page 3 of the results': 'the address', 'The sum of the cart': 'none, calculate it' }, 'Not every state is the same kind of state.'),
      pick(
        'A colleague puts **everything** into one big store: search text, open menus, orders from the server, the user. What do you say?',
        ['Open menus belong to their component, orders to a library for server data. The store gets small', 'Good, then everything is in one place', 'Stores are forbidden', 'It should be a context instead'],
        'A place where everything is, is also called an attic.',
      ),
      note(
        'Your turn',
        tryreact(
          'Dark mode for the whole app. Add a hook `useTheme()`, and make the card dark, too.',
          `import { createContext, useContext, useState } from 'react';

const Theme = createContext('light');
const COLORS = {
  light: { background: '#fff', color: '#161d33' },
  dark: { background: '#161d33', color: '#fff' },
};

function Page({ children }) {
  const theme = useContext(Theme);
  return <div style={{ ...COLORS[theme], padding: 12 }}>{children}</div>;
}

export default function App() {
  const [theme, setTheme] = useState('light');
  return (
    <Theme value={theme}>
      <Page>
        <h1>Kape ni Kuya</h1>
        <article>Latte, 120 pesos</article>
        <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          Light, dark
        </button>
      </Page>
    </Theme>
  );
}`,
        ),
      ),
    ],
    ['First hand it over finished, with `children`. Then think about context', 'Context: `createContext`, `<User value={…}>`, `useContext(User)`. The nearest station counts', 'Every listener is drawn again when the value changes. So only for what rarely changes', 'Reducer: old state and a message in, new state out. All rules in one place', 'Server data, address, context, store: different drawers for different things'],
    [
      drawer,
      drawer,
      drawer,
      pick('What does `useContext(X)` give back if nobody sends?', ['What stands in `createContext(…)`', 'undefined, always', 'An error', 'The last value'], 'The default value.'),
      pick('What must a reducer never do?', ['Change the old state', 'Give back a new object', 'Have a switch', 'Throw an error'], 'It is a pure function: new out, old untouched.'),
      pick('Why not put the text of a search field into a context?', ['At every key, all listeners would be drawn again', 'Texts are not allowed in it', 'It would be too long', 'Contexts are read only'], 'It changes too often, and hardly anybody needs it.'),
    ],
  ),

  lab(
    'The repair shop',
    'Seven customers, seven broken apps. You hear what is wrong, and find out why.',
    note(
      'How it works here',
      'Customers never say “your dependency list is incomplete”. They say “it is acting up again”. Your job is to get from there to the line.',
      steps('Read the complaint, and imagine it', 'Look at the code: what kind of mistake makes something like this?', 'Repair **one** thing', 'Try it out in the little browser, exactly as the customer did'),
    ),
    fillreact(
      'Customer 1: “I tap on Family pack, and only one cup is added. I paid for four!”',
      `import { useState } from 'react';

export default function App() {
  const [cups, setCups] = useState(0);

  function family() {
    for (let i = 0; i < 4; i++) {
      setCups([[(x) => x + 1|cups + 1|cups + i]]);
    }
  }
  return (
    <>
      <p>{cups} cups</p>
      <button onClick={family}>Family pack</button>
    </>
  );
}`,
      'The photo. In this tap, `cups` is 0 all the time.',
      { act: ['click Family pack'] },
    ),
    fillreact(
      'Customer 2: “I write a comment next to Ben. I remove Ana. Now my comment is gone, or it stands next to Carla!”',
      `import { useState } from 'react';

function Row({ who }) {
  const [liked, setLiked] = useState(false);
  return (
    <p>{who} <button onClick={() => setLiked(true)}>{liked ? '❤️' : 'like'}</button></p>
  );
}

export default function App() {
  const [all, setAll] = useState(['Ana', 'Ben', 'Carla']);
  return (
    <>
      {all.map((who, i) => <Row key={[[who|i|i + who.length]]} who={who} />)}
      <button onClick={() => setAll(all.filter((x) => x !== 'Ana'))}>Remove Ana</button>
    </>
  );
}`,
      'The number of the row is not a name. After removing Ana, Ben is number 0.',
      { act: ['click like#2', 'click Remove Ana'] },
    ),
    fillreact(
      'Customer 3: “I empty the cart, and it still says 240 pesos. At the counter they laughed at me.”',
      `import { useState } from 'react';

export default function App() {
  const [cart, setCart] = useState([120, 120]);
  [[const total = cart.reduce((a, b) => a + b, 0);|const [total] = useState(cart.reduce((a, b) => a + b, 0));|const total = 240;]]

  return (
    <>
      <p>{cart.length} drinks, {total} pesos</p>
      <button onClick={() => setCart([])}>Empty</button>
    </>
  );
}`,
      'What can be calculated is not remembered. The start value of a state is only read once.',
      { act: ['click Empty'] },
    ),
    fillreact(
      'Customer 4: “I press Enter in the search, and the whole page blinks. Then everything is empty.”',
      `import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');
  const [found, setFound] = useState('');

  function search(e) {
    [[e.preventDefault()|e.target.reset()|setText('')]];
    setFound('3 results for ' + text);
  }
  return (
    <form onSubmit={search}>
      <input aria-label="Search" value={text} onChange={(e) => setText(e.target.value)} />
      <button>Search</button>
      <p>{found}</p>
    </form>
  );
}`,
      'The oldest habit of the browser: send the form, load a page.',
      { act: ['type Search=adobo', 'click Search'] },
    ),
    fillreact(
      'Customer 5: “The longer I use the app, the hotter my phone gets.”',
      `import { useEffect, useState } from 'react';

function Radar() {
  useEffect(() => {
    const t = setInterval(() => console.log('beep'), 1000);
    [[return () => clearInterval(t);|clearInterval(t);|return clearInterval;]]
  }, []);
  return <p>📡</p>;
}

export default function App() {
  const [on, setOn] = useState(true);
  return (
    <>
      <button onClick={() => setOn(!on)}>Radar</button>
      {on && <Radar />}
    </>
  );
}`,
      'Every visit starts a new timer, and nobody stops the old ones. Give back a function that does it, and it is called at the right time. Without the arrow, you stop the timer before it has beeped once.',
      { act: ['wait 2500', 'click Radar', 'wait 3000'] },
    ),
    fillreact(
      'Customer 6: “Our server gets 200 calls per second. From one user.”',
      `import { useEffect, useState } from 'react';

export default function App() {
  const [text, setText] = useState('…');
  const [n, setN] = useState(0);
  const options = { town: 'Naga' };

  useEffect(() => {
    fetch('/api/weather/' + options.town)
      .then((r) => r.json())
      .then((d) => setText(d.text));
  }, [[[[options.town]|[options]|[n]]]]);

  return <p onClick={() => setN(n + 1)}>{text}</p>;
}`,
      'A new object at every drawing. The effect runs, sets a state, that draws, a new object, the effect runs. Take the text, not the object.',
      { api: "() => ({ text: 'rain, ' + Math.random() })", act: ['wait 1000', 'wait 1000', 'wait 1000'], style: true },
    ),
    fillreact(
      'Customer 7: “I send my wife the link to page 3 of the results. She sees page 1.”',
      `import { BrowserRouter, useSearchParams } from 'react-router';
import { useState } from 'react';

function Results() {
  const [search, setSearch] = useSearchParams();
  const page = [[Number(search.get('page') ?? 1)|useState(1)[0]|1]];
  return (
    <>
      <p>Page {page}</p>
      <button onClick={() => setSearch({ page: page + 1 })}>Next</button>
    </>
  );
}

export default function App() {
  return <BrowserRouter><Results /></BrowserRouter>;
}`,
      'What others should see when they get the link stands in the link.',
      { path: '/results?page=3', act: ['click Next'] },
    ),
    match('From the complaint to the kind of mistake', { 'It wanders to somebody else': 'wrong key', 'It stops at 1': 'an old photo in a timer', 'The old answer wins': 'a race', 'The two numbers do not fit together': 'the same thing remembered twice', 'It gets slower and slower': 'nobody tidies up' }, 'After a year in this shop, you hear the complaint and know the line.'),
    sort('Which question do you ask first?', { 'What does the console say?': ['The page is white', 'Nothing happens when I tap'], 'What is in the network tab?': ['The list stays empty', 'The data is old', 'It loads forever'] }, 'Two places, and most of the answers are in one of them.'),
  ),
];
