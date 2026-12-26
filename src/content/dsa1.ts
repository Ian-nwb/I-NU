/** Data Structures and Algorithms, first half: counting steps, lists, stacks, hash tables, recursion, trees, heaps. */
import { bars, plot } from './draw.ts';
import { bug, by, careful, code, fill, graph, int, key, lab, lesson, list, match, note, one, order, out, pick, quiet, raw, row, sort, steps, table, value, type Maker } from './types.ts';

const log2 = (n: number) => Math.ceil(Math.log2(n + 1));
const growth: Maker = (r) => {
  const [name, f, text] = one(r, [
    ['O(n)', (k: number) => k, 'as many times as the input has grown'],
    ['O(n²)', (k: number) => k * k, 'the factor squared'],
    ['O(1)', () => 1, 'it does not depend on the input at all'],
  ] as [string, (k: number) => number, string][]);
  const [ms, k] = [one(r, [2, 3, 5, 10]), one(r, [2, 3, 10])];
  return value(`An algorithm in ${name} needs ${ms} ms for 1,000 things. About how many ms for ${(1000 * k).toLocaleString('en')}?`, ms * f(k), `${k} times as many things, and for ${name} that means: ${text}. ${ms} × ${f(k)} = ${ms * f(k)}.`);
};
const halving: Maker = (r) => {
  const n = one(r, [15, 100, 1000, 5000, 1000000]);
  return value(`A sorted list has ${n.toLocaleString('en')} entries. How many looks does binary search need at most?`, log2(n), `Every look halves what is left. 2^${log2(n)} = ${(2 ** log2(n)).toLocaleString('en')} is the first power of two above ${n.toLocaleString('en')}.`);
};

const BST = 'fn insert(t: tree, v: int) -> tree\n    if t == nil\n        return Tree(v)\n    if v < t.val\n        t.left = insert(t.left, v)\n    else\n        t.right = insert(t.right, v)\n    return t\n';

export const FIRST = [
  lesson(
    'How long will it take?',
    'estimate how an algorithm behaves with a million things, without starting it',
    [
      note(
        'Fast enough for ten',
        'Your search works. With 10 test students it takes no time at all. The school has 40,000. The panel has a stopwatch. What happens?',
        'You could buy a faster computer. But that makes everything only twice as fast. A better algorithm makes it **a thousand times** as fast, on the same old laptop.',
        'So we do not measure in seconds. We count **steps**, and ask one question: what happens to the number of steps if the input gets bigger?',
        code('fn sumTo(n: int) -> int\n    steps = 0\n    for i in 0..n\n        steps += 1\n    return steps\n\nfn pairs(n: int) -> int\n    steps = 0\n    for i in 0..n\n        for j in 0..n\n            steps += 1\n    return steps\n\nprint "10 things: {sumTo(10)} and {pairs(10)}"\nprint "100 things: {sumTo(100)} and {pairs(100)}"'),
        'Ten times as many things. The first one needs ten times as many steps, the second one **a hundred times**.',
      ),
      note(
        'The big O',
        'We write that down like this: the first is **O(n)**, the second is **O(n²)**. Read: “order of n”. It says how it **grows**, not how long it takes.',
        plot([0, 20], [0, 100], [{ of: (x) => x * x, as: 'r', name: 'n²' }, { of: (x) => x * Math.log2(Math.max(1, x)), as: 'g', name: 'n log n' }, { of: (x) => x, as: 'a', name: 'n' }, { of: (x) => Math.log2(Math.max(1, x)), as: 'k', name: 'log n' }], { xName: 'number of things', yName: 'steps', h: 160 }),
        table(['Name', 'Example', 'Steps for a million'], ['O(1)', 'read place 5 of a list', '1'], ['O(log n)', 'search in a sorted list', '20'], ['O(n)', 'look at each one', '1,000,000'], ['O(n log n)', 'sort well', '20,000,000'], ['O(n²)', 'compare each with each', '1,000,000,000,000'], ['O(2ⁿ)', 'try all combinations', 'do not even start']),
        'A computer does about 100 million simple steps in a second. So n² with a million things takes about three hours. n log n takes a fifth of a second.',
      ),
      pick('A program looks at each student once. There are suddenly twice as many. How much longer does it take?', ['Twice as long', 'Four times as long', 'The same', 'One step longer'], 'O(n): it grows exactly like the input.'),
      note(
        'Counting without running',
        'You see it in the code. Three rules are enough for most of it:',
        list('**One loop** over everything: n', '**A loop in a loop**: multiply. n × n', '**One loop after the other**: add. n + n'),
        'Then throw away everything that does not matter when n gets big: factors, and everything except the strongest part.',
        table(['Counted', 'Big O', 'Why'], ['n + n = 2n', 'O(n)', 'twice as many, but the same kind of growth'], ['n² + 50n + 900', 'O(n²)', 'with a million, the rest is dust'], ['n / 2', 'O(n)', 'half of a lot is still a lot'], ['17', 'O(1)', 'does not depend on n']),
      ),
      match('What is it?', { '3n + 12': 'O(n)', 'n² + 100n': 'O(n²)', 'always 40 steps': 'O(1)', 'halve again and again': 'O(log n)' }, 'Only the strongest part counts, and factors do not.'),
      note(
        'What halves again and again',
        '**log n** says: how often can I halve n until 1 is left? For 1,000 that is 10 times, for a million 20 times, for a billion 30 times.',
        bars([['1,000', 10], ['1 million', 20], ['1 billion', 30]], { cap: 'Steps for halving', h: 90 }),
        key('Whenever something throws away half with every step, it is O(log n). That is nearly as good as O(1).'),
      ),
      value('A loop starts with 64 and divides by 2 until 1 is left: 64, 32, 16 … How many times does it halve?', 6, '32, 16, 8, 4, 2, 1. Because 2⁶ = 64.'),
      pick('What does this do, in big O?', ['O(n)', 'O(n²)', 'O(1)', 'O(log n)'], 'Two loops **after each other**: n + n. If the second one stood inside of the first, it would be n².', quiet('fn both(a: arr<int>) -> int\n    big = a[0]\n    for x in a\n        big = max(big, x)\n    n = 0\n    for x in a\n        if x == big\n            n += 1\n    return n\n\nt: arr<int> = [3, 9, 9]\nprint both(t)')),
      note(
        'Best, average, worst',
        'You search for Ana in a list. If she is in the first place, one step. If she is not there at all, n steps. Which one counts?',
        'Mostly the **worst** case. If you promise your customer something, it must also hold on a bad day. And the bad day is always the day of the demo.',
        'Memory is counted the same way: a second list of the same size is O(n) of memory. Often you can **buy time with memory**. Class 4 is about nothing else.',
      ),
      sort('Which one is slow with a million things?', { 'Fine': ['One loop over all', 'Look up in a map', 'Search by halving'], 'Not fine': ['For each student, search the whole list', 'Compare each photo with each other one', 'Try all orders of 20 stops'] }, 'A search in a loop is a hidden loop in a loop. That is the most common performance bug of all.'),
      pick('Two solutions: A needs 100 × n steps, B needs n² steps. Which one do you take?', ['A for many things, B may be better for very few', 'Always A', 'Always B', 'They are equal'], 'Below 100 things, B is faster. That is why libraries switch to a simple algorithm for tiny lists. But the interesting day is the one with many.'),
    ],
    ['Count steps, not seconds.', 'Loop: n. Loop in a loop: n². One after the other: add.', 'Throw away factors and everything weaker.', 'Halving again and again is O(log n): 20 steps for a million.', 'A search inside of a loop is a hidden n².'],
    [growth, growth, halving, pick('A function has one loop from 0 to n, and inside of it a loop from 0 to 5. What is it?', ['O(n)', 'O(n²)', 'O(1)', 'O(5ⁿ)'], '5 × n. The inner loop does not depend on n.')],
  ),

  lesson(
    'Linked lists',
    'build a list out of single links, and say when that is better than an {arr}',
    [
      note(
        'What is wrong with an {arr}?',
        'In memory, an {arr} is a row of drawers right next to each other. That is why place 5,000 is found at once: start plus 5,000. But if you want to insert something **in front**, everybody has to move up by one. With a million things that is a million steps, for one insert.',
        row('Insert in front: all of them have to move', ['new', 'A', 'B', 'C', 'D'], [0]),
        'A **linked list** does it differently. Every thing lies anywhere in memory, and only knows where the **next** one is. Like a treasure hunt: in each place there is a note with the next place.',
        graph([['a', '3', 0, 0, 'blue'], ['b', '5', 1, 0], ['c', '8', 2, 0], ['e', '{null}', 3, 0, 'gold']], [['a', 'b'], ['b', 'c'], ['c', 'e']], 'Each one only knows the next one'),
      ),
      note(
        'A node',
        'One link of the chain is called a **node**. It has a value, and the way to the next one. The last one has {null} there.',
        by({
          java: [raw('java', 'class ListNode {\n    int val;\n    ListNode next;\n    ListNode(int val) { this.val = val; }\n}')],
          ts: [raw('ts', 'class ListNode {\n  val: number;\n  next: ListNode | null = null;\n  constructor(val: number) {\n    this.val = val;\n  }\n}')],
          py: [raw('py', 'class ListNode:\n    def __init__(self, val):\n        self.val = val\n        self.next = None')],
          cs: [raw('cs', 'class ListNode(int val) {\n    public int Val = val;\n    public ListNode? Next;\n}')],
          go: [raw('go', 'type ListNode struct {\n    Val  int\n    Next *ListNode\n}')],
          php: [raw('php', 'class ListNode {\n    public ?ListNode $next = null;\n    public function __construct(public int $val) {}\n}')],
          rust: ['Rust does not like things that point at each other: who owns whom? A common way out is an **arena**. All nodes lie in one `Vec`, and `next` is only a **number**: the place of the next one.', raw('rust', 'const NIL: usize = usize::MAX;\n\nstruct Node {\n    val: i64,\n    next: usize,\n}\n\nfn new_node(val: i64, nodes: &mut Vec<Node>) -> usize {\n    nodes.push(Node { val, next: NIL });\n    nodes.len() - 1\n}')],
        }),
        'A class that has a field of its own type. That looks strange for a day. In the following programs this part is left out. With “Whole file” you see it again.',
      ),
      note(
        'Walking along',
        'You only hold the first node, the **head**. From there you go from one to the next until there is no next one.',
        code('head = Node(3)\nb = Node(5)\nhead.next = b\nb.next = Node(8)\n\nx = head\nwhile x != nil\n    print x.val\n    x = x.next'),
        'This loop you will write a hundred times. Three parts: start at the head, as long as there is somebody, go on.',
      ),
      fill('How many nodes are there? It should print 3.', 'fn size(head: node) -> int\n    n = [[0|1]]\n    x = head\n    while x != nil\n        n += 1\n        x = [[x.next|head]]\n    return n\n\na = Node(4)\nb = Node(7)\na.next = b\nb.next = Node(9)\nprint size(a)', 'If you forget to go on, you stand at the first one forever.'),
      note(
        'Inserting in front',
        'Now the good part. Two steps, no matter how long the list is: the new one points to the old head, and becomes the head itself.',
        code('fn insert(head: node, v: int) -> node\n    n = Node(v)\n    n.next = head\n    return n\n\nh = nil\nh = insert(h, 8)\nh = insert(h, 5)\nh = insert(h, 3)\nx = h\nwhile x != nil\n    put "{x.val} "\n    x = x.next\nprint ""'),
        careful('The order matters. If you first move the head and then try to connect, you have lost the way to the rest of the list. It is still somewhere in memory, and nobody will ever find it again.'),
      ),
      out('fn insert(head: node, v: int) -> node\n    n = Node(v)\n    n.next = head\n    return n\n\nh = nil\nfor i in 1..=3\n    h = insert(h, i)\nprint h.val', ['1', '2', '0'], 'Each new one goes to the front. The last one that came is the first one now.'),
      note(
        'Removing',
        'To remove a node, the one **before** it simply points past it. Nobody has to move up.',
        graph([['a', '3', 0, 0, 'blue'], ['b', '5', 1, 0, 'red'], ['c', '8', 2, 0]], [['b', 'c', '', 'dash'], ['a', 'b', '', 'dash']], '3 now points directly to 8. The 5 is out'),
        code('a = Node(3)\nb = Node(5)\nc = Node(8)\na.next = b\nb.next = c\n\na.next = b.next\n\nx = a\nwhile x != nil\n    put "{x.val} "\n    x = x.next\nprint ""'),
        'The hard part is not removing. It is finding the one before it. For that you have to walk: O(n).',
      ),
      note(
        'Turning it around',
        'This is the most famous interview question in the world. Do it once with three pieces of paper on your desk.',
        code('fn reverse(head: node) -> node\n    prev = nil\n    x = head\n    while x != nil\n        after = x.next\n        x.next = prev\n        prev = x\n        x = after\n    return prev\n\na = Node(1)\nb = Node(2)\na.next = b\nb.next = Node(3)\nr = reverse(a)\nwhile r != nil\n    put "{r.val} "\n    r = r.next\nprint ""'),
        steps('Remember where it goes on', 'Turn the arrow around', 'Move both fingers one step on'),
      ),
      order('What happens in one round of the loop?', ['Remember the next one', 'Let this one point back', 'This one becomes the previous one', 'Go to the one that you remembered'], 'If you turn the arrow first, you do not know anymore where the list goes on.'),
      note(
        'So which one?',
        table(['', '{arr}', 'Linked list'], ['Read place i', '**O(1)**', 'O(n), walk there'], ['Insert in front', 'O(n)', '**O(1)**'], ['Insert at the end', 'O(1), mostly', 'O(1), if you keep the last one'], ['Search', 'O(n)', 'O(n)']),
        'In practice {arr}s win nearly always, even where the table says otherwise. The processor loves things that lie next to each other, because it loads them in advance. You will see why in Computer Architecture.',
        'So why learn it? Because everything that comes now is made of nodes: trees, graphs, hash tables, the undo history, the files on a disk.',
      ),
      sort('Which one fits?', { '{arr}': ['Read place 700 again and again', 'Draw a picture out of pixels'], 'Linked list': ['Always insert and remove in front', 'Join two huge lists in one step'] }, 'And if you are not sure: the {arr}.'),
    ],
    ['A node has a value and the way to the next node.', 'Walk: start at the head, as long as there is somebody, go on.', 'Insert in front: two steps, O(1). Read place i: O(n).', 'First save the way, then change it.', 'If in doubt, take the {arr}.'],
    [
      fill('Is a value in the list? It should print true, then false.', 'fn has(head: node, v: int) -> bool\n    x = head\n    while x != nil\n        if x.val == v\n            return [[true|false]]\n        x = x.next\n    return [[false|true]]\n\na = Node(4)\na.next = Node(7)\nprint has(a, 7)\nprint has(a, 5)', 'Found: true. At the end of the list and still not found: false.'),
      pick('How long does it take to read the 500th node of a linked list?', ['500 steps', '1 step', '9 steps', '250,000 steps'], 'You have to walk there from the head.'),
      pick('What is in the next of the last node?', ['Nothing, {null}', 'The first node', 'The number 0', 'The length'], 'If it pointed to the first one, your loop would never end. That exists on purpose, too: a ring.'),
    ],
  ),

  lesson(
    'Stacks and queues',
    'take the right end at the right time, and check if brackets fit together',
    [
      note(
        'Two ways to wait',
        'Two very simple containers. They can do **less** than a list, and that is why they are so useful: nobody can do anything stupid with them.',
        table(['', 'Stack', 'Queue'], ['Like', 'plates in the kitchen', 'the line at window 3'], ['Who comes out?', 'the **last** one that came', 'the **first** one that came'], ['Name', 'LIFO', 'FIFO'], ['Methods', 'push, pop, top', 'push, pop']),
        code('plates: stack<int> = stack()\nline: queue<int> = queue()\nfor i in 1..=3\n    plates.push(i)\n    line.push(i)\nprint plates.pop()\nprint line.pop()'),
        by({
          java: ['In Java take `ArrayDeque` for both. The old class `Stack` is only there because it cannot be removed anymore.'],
          py: ['In Python a normal list is a fine stack. For a queue take `deque` from `collections`. `list.pop(0)` works, too, but everybody has to move up: O(n).'],
          ts: ['In TypeScript a normal array does both: `pop` for the stack, `shift` for the queue. `shift` has to move everybody up, so for very long queues people keep an index instead.'],
          cs: ['C# has `Stack<T>` and `Queue<T>`, with `Push`, `Pop`, `Enqueue` and `Dequeue`.'],
          go: ['Go has no class for it. A slice is a fine stack, and also a queue, if you cut off the first one.'],
          php: ['An array does both. For long queues there is `SplQueue`, because `array_shift` has to renumber everybody.'],
          rust: ['A `Vec` is a stack. For a queue take `VecDeque`.'],
        }),
      ),
      match('Stack or queue?', { 'Undo in an editor': 'stack: the last change first', 'Jobs at a printer': 'queue: the first job first', 'Back button of the browser': 'stack of pages', 'Passengers at the terminal': 'queue of people' }, 'If somebody would be angry about who comes first, it has to be a queue.'),
      note(
        'You already use one',
        'Every time one {fn} calls another one, the computer puts a plate on a stack: “When you are done, go on here.” That is the **call stack**. When a {fn} returns, the top plate is taken away.',
        code('fn a()\n    print "a begins"\n    b()\n    print "a ends"\n\nfn b()\n    print "b begins"\n    c()\n    print "b ends"\n\nfn c()\n    print "c"\n\na()'),
        'When it gets too high, the program ends with a **stack overflow**. A website for programmers is named after it, and you have surely been there.',
      ),
      note(
        'Do the brackets fit?',
        'Your editor underlines a bracket in red. How does it know? With a stack.',
        steps('An opening bracket goes onto the stack', 'A closing one takes the top one off. Do they fit together? If not, wrong', 'At the end the stack has to be empty'),
        code('fn fits(text: str) -> bool\n    open: stack<char> = stack()\n    for c in text\n        if c == \'(\' or c == \'[\'\n            open.push(c)\n        else\n            if open.len == 0\n                return false\n            last = open.pop()\n            if c == \')\' and last != \'(\'\n                return false\n            if c == \']\' and last != \'[\'\n                return false\n    return open.len == 0\n\nprint fits("([])")\nprint fits("([)]")\nprint fits("((")'),
        'It has to be the **last** open bracket that is closed first. Last in, first out.',
      ),
      pick('The text is `~(()`. All closing brackets found their partner. Why is it still wrong?', ['At the end one is still open', 'There are too many closing ones', 'Two opening ones in a row are forbidden', 'It is right'], 'That is why the last line asks if the stack is empty.'),
      fill('Turn a word around with a stack. It should print olam for “malo”.', 'letters: stack<char> = stack()\nfor c in "malo"\n    letters.push(c)\nwhile letters.len > [[0|1]]\n    put "{letters.pop()}"\nprint ""', 'What went in last comes out first. So everything comes out backwards.'),
      note(
        'Calculating without brackets',
        'Old calculators, and the machine under Java and C#, calculate like this: 3 4 + 2 × means (3 + 4) × 2. The sign comes **after** the numbers. No brackets, no rule about what comes first, only a stack:',
        table(['Reads', 'Does', 'Stack'], ['3', 'put it on', '3'], ['4', 'put it on', '3 4'], ['+', 'take two, add, put back', '7'], ['2', 'put it on', '7 2'], ['×', 'take two, multiply, put back', '14']),
      ),
      value('Calculate with the stack: 5 2 3 × +', 11, '5, then 2, then 3. × takes 3 and 2: 6. The stack is 5 6. + makes 11.'),
      note(
        'The queue at the registrar',
        code('line: queue<str> = queue()\nline.push("Ana")\nline.push("Ben")\nprint "Next: {line.pop()}"\nline.push("Carla")\nprint "Next: {line.pop()}"\nprint "Still waiting: {line.len}"'),
        'Everywhere where one side is faster than the other, there is a queue in between: key presses, network packets, orders, videos that are being converted. The queue swallows the peak, and the slow side works through it in peace.',
        'And in some classes you will see what else it can do: find the shortest way through a maze.',
      ),
      out('q: queue<int> = queue()\nq.push(1)\nq.push(2)\nx = q.pop()\nq.push(x)\nprint q.pop()\nprint q.pop()', ['1\n2', '2\n2', '1\n1'], 'The 1 is taken from the front and goes to the back. Now 2 comes first.'),
      sort('Which one do you need?', { Stack: ['Find the way back out of a maze', 'Close the windows in the reverse order'], Queue: ['Support tickets', 'Songs that are played next'] }, 'Back: stack. Fair: queue.'),
    ],
    ['Stack: last in, first out. Queue: first in, first out.', 'Function calls lie on a stack.', 'Brackets: opening ones on the stack, closing ones have to fit the top one, and at the end it is empty.', 'A queue swallows peaks.'],
    [
      (r) => {
        const xs = Array.from({ length: 4 }, () => int(r, 1, 9));
        const st = int(r, 0, 1) === 1;
        return value(`${xs.join(', ')} are put into a ${st ? 'stack' : 'queue'}, in this order. Then two are taken out. Which one comes out second?`, st ? xs[2]! : xs[1]!, st ? 'Last in, first out: from the back.' : 'First in, first out: from the front.');
      },
      pick('What does LIFO mean?', ['Last in, first out', 'Last in, forever out', 'List in, file out', 'Long input, fast output'], 'The stack.'),
      pick('Which text has correct brackets?', ['`~[(a)(b)]`', '`~[(a])`', '`~((a)`', '`~)a(`'], 'Every closing one fits the last open one, and nothing is left.'),
    ],
  ),

  lesson(
    'Hash tables',
    'explain why a map finds things at once, and when it does not',
    [
      note(
        'Calculate instead of search',
        'A cloakroom with 100 hooks. You could search all hooks for your jacket. Or you calculate the hook from your name, when you hang it up **and** when you fetch it. The same name always gives the same number. That is the whole idea.',
        steps('A **hash function** makes a number out of the key', 'modulo the number of drawers: now it is a drawer', 'Look only there'),
        code('fn drawer(word: str, size: int) -> int\n    h = 0\n    for c in word\n        h = (h * 31 + code(c)) % size\n    return h\n\nprint drawer("ana", 10)\nprint drawer("ben", 10)\nprint drawer("ana", 10)'),
        'It does not matter if there are ten names in there or ten million. Calculate, look, done: **O(1)**.',
      ),
      note(
        'What makes a good hash function?',
        list('Same key, **same** number. Always', 'It spreads well: similar keys should land far apart', 'It is fast'),
        'A bad one: the length of the word. Ana, Ben, Eva, Kim: all in drawer 3. Then drawer 3 is a list, and you are searching again.',
        'And not to be confused with the hash for passwords. That one has to be **slow**, on purpose.',
      ),
      pick('Somebody takes the first letter as a hash for Filipino last names. What happens?', ['Drawers like S, D and R overflow, others stay empty', 'It works perfectly', 'All land in one drawer', 'Nothing is found'], 'Santos, Santiago, Salazar, Sison … and nobody in X. It has to spread better than that.'),
      note(
        'Two in one drawer',
        'Sooner or later two different keys land in the same drawer: a **collision**. With 23 people in 365 drawers this is already likely, you know that from the birthday problem. So each drawer holds a small list:',
        table(['Drawer', 'What is in it'], ['0', ''], ['1', 'ben → 88'], ['2', ''], ['3', 'ana → 91, carla → 72'], ['4', '']),
        'First calculate the drawer, then compare inside of it, with equality. That is why both belong together: **hash and equals**.',
      ),
      fill('Look into the right drawer and compare there. It should print true, then false.', 'fn has(all: arr<arr<int>>, v: int) -> bool\n    for x in all[v [[% 3|/ 30]]]\n        if x [[==|!=]] v\n            return true\n    return false\n\ndrawers: arr<arr<int>> = [[21, 45], [22, 10], [8, 32]]\nprint has(drawers, 32)\nprint has(drawers, 33)', 'There are 3 drawers, so the number modulo 3 is the drawer: 32 mod 3 = 2. 33 would have to lie in drawer 0, and it is not there.'),
      note(
        'When it gets too full',
        'If 1,000 things lie in 10 drawers, each drawer has 100, and it becomes slow. So at about three quarters full, the table takes **twice as many drawers** and sorts everything in again. That is called rehashing.',
        'This one insert is slow, but it happens so rarely that on average it is still O(1). It is like moving to a bigger house: annoying, but not every week.',
        by({
          java: ['If you know the size before, say it: `new HashMap<>(20_000)`. Then it does not have to move.'],
          go: ['If you know the size before, say it: `make(map[string]int, 20000)`. Then it does not have to move.'],
          cs: ['If you know the size before, say it: `new Dictionary<string, int>(20000)`. Then it does not have to move.'],
          rust: ['If you know the size before, say it: `HashMap::with_capacity(20000)`. Then it does not have to move.'],
        }),
      ),
      note(
        'Buying time with memory',
        'The most useful trick of this whole subject. “Are there two numbers that add up to 11?” The simple way compares each with each: O(n²). The clever one remembers what it has seen:',
        code('fn pair(nums: arr<int>, goal: int) -> bool\n    seen: set<int> = set()\n    for n in nums\n        if goal - n in seen\n            return true\n        seen.add(n)\n    return false\n\na: arr<int> = [4, 15, 2, 7]\nprint pair(a, 11)\nprint pair(a, 10)'),
        'For the 7 it does not search for a partner. It **calculates** who the partner has to be, 11 − 7 = 4, and asks if he was already here. One loop: O(n).',
      ),
      pick('Why is the 7 not compared with all the others?', ['The partner is calculated, and the set answers at once', 'Because the list is sorted', 'Because 7 is the last one', 'It is, only faster'], '“What would I need?” instead of “who is there?”. Remember this turn, it solves a third of all interview questions.'),
      fill('The first letter that appears twice in “kalabaw”. It should print a.', 'seen: set<char> = set()\nfor c in "kalabaw"\n    if c [[in|not in]] seen\n        print c\n        break\n    seen.add(c)', 'k, a, l, a: the a was already there.'),
      note(
        'What it cannot do',
        table(['Question', 'Hash table'], ['Is this key there?', 'O(1), wonderful'], ['The smallest key?', 'O(n). Nothing is sorted'], ['All names from A to C?', 'O(n). No idea'], ['The third one?', 'There is no third one']),
        'For questions about **order** you need a tree. Two classes from now.',
      ),
      sort('Is a hash table the right thing?', { Yes: ['Find a student by number', 'Has this link been visited?', 'Count words'], No: ['The ten best scores', 'All sales between June 1 and June 7', 'The next higher price'] }, 'Exactly this one: yes. Neighbors, ranges, order: no.'),
    ],
    ['A hash function turns the key into a drawer.', 'Collisions are normal: calculate the drawer, then compare in it.', 'When it gets too full, it takes twice as many drawers.', 'Do not search for the partner, calculate who it must be.', 'Fast for “this one”, useless for “the smallest” and “from to”.'],
    [
      (r) => {
        const [m, v] = [one(r, [5, 7, 10]), int(r, 20, 99)];
        return value(`A hash table has ${m} drawers, the hash is the number itself. In which drawer does ${v} lie?`, v % m, `${v} mod ${m} = ${v % m}.`);
      },
      pick('What is a collision?', ['Two different keys land in the same drawer', 'The table is broken', 'The same key twice', 'Two programs at the same time'], 'Normal, and expected. There are always more possible keys than drawers.'),
      pick('Which question is slow for a hash table?', ['What is the smallest key?', 'Is “Ana” in it?', 'What belongs to “Ana”?', 'Add “Ben”'], 'It would have to look at all of them.'),
    ],
  ),

  lesson(
    'Recursion',
    'solve something big by solving the same thing a bit smaller, without getting dizzy',
    [
      note(
        'You trust a colleague',
        'You stand in a long line and want to know your number. You could count everybody in front of you. Or you ask the person in front: “What number are you?” They ask the one in front of them, and so on. The first one says “1”. The answer comes back, and everybody adds one.',
        'You only did a tiny bit of work, and **trusted** that the others do the same.',
        code('fn number(before: int) -> int\n    if before == 0\n        return 1\n    return number(before - 1) + 1\n\nprint number(4)'),
        steps('**The end**: when is it so small that the answer is clear?', '**The step**: make it smaller, let somebody else solve that, and add your own bit'),
      ),
      fill('The sum of the digits. For 2026 it should print 10.', 'fn digits(n: int) -> int\n    if n < 10\n        return [[n|0]]\n    return n % 10 + digits(n [[/ 10|- 1]])\n\nprint digits(2026)', '6 + digits(202), which is 2 + digits(20), which is 0 + digits(2). One digit is its own sum.'),
      note(
        'What really happens',
        'Each call has variables of its own, and waits on the stack until the one it called is done.',
        code('fn down(n: int)\n    if n == 0\n        print "ground"\n        return\n    print "down {n}"\n    down(n - 1)\n    print "up {n}"\n\ndown(3)'),
        'What stands **before** the call happens on the way down. What stands **after** it happens on the way back, in the reverse order. Everything clever about recursion lies in this difference.',
      ),
      out('fn show(n: int)\n    if n > 0\n        show(n - 1)\n        put "{n} "\n\nshow(3)\nprint ""', ['3 2 1 ', '1 1 1 ', '0 1 2 3 '], 'The printing comes after the call. So first everything smaller, then itself.'),
      note(
        'The towers',
        'Three rods, a tower of discs, the biggest at the bottom. Move it from A to C, one disc at a time, never a big one on a small one. With 64 discs it looks hopeless. With recursion it is three lines:',
        steps('Move everything **except the biggest** to B. How? Not my problem, that is the same task, one smaller', 'Move the biggest to C', 'Move the rest from B to C. Again, the same task'),
        code('fn hanoi(n: int, a: str, b: str, c: str) -> int\n    if n == 0\n        return 0\n    first = hanoi(n - 1, a, c, b)\n    print "disc {n}: {a} to {c}"\n    return first + 1 + hanoi(n - 1, b, a, c)\n\nmoves = hanoi(3, "A", "B", "C")\nprint "{moves} moves"'),
        'n discs need 2ⁿ − 1 moves. With 64 discs and one move per second, that is 585 billion years. The program is short. The work is not.',
      ),
      value('How many moves for 5 discs?', 31, '2⁵ − 1 = 31. Each additional disc doubles the work and adds one.'),
      note(
        'When it explodes',
        'Recursion that calls itself **twice** can get very expensive. The Fibonacci numbers: each one is the sum of the two before it.',
        code('fn fib(n: int) -> int\n    if n < 2\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint fib(15)'),
        'For fib(15) that is already 1,973 calls, for fib(50) more than 40 billion. Why? Because it calculates the same things again and again. fib(48) is worked out twice, fib(47) three times, fib(40) 89 times.',
        'The cure: **write down what you know already**. That is called memoization.',
        code('fn fib(n: int, known: map<int, int>) -> int\n    if n < 2\n        return n\n    if n in known\n        return known[n]\n    r = fib(n - 1, known) + fib(n - 2, known)\n    known[n] = r\n    return r\n\nknown: map<int, int> = {}\nprint fib(40, known)'),
        'Now each number is worked out only once: 40 steps instead of 330 million. Four more lines.',
      ),
      pick('What does the map do in the second version?', ['It keeps results so that nothing is calculated twice', 'It sorts the numbers', 'It saves memory', 'It makes the numbers smaller'], 'Time bought with memory, again.'),
      bug('It should print 3 2 1. But it never stops. What is wrong?', 'fn down(n: int)\n    if n == 0\n        return\n    print n\n    down([[n - 1|n|n + 1]])\n\ndown(3)', 'It called itself with the same number. Then the end is never reached, and the stack runs over.'),
      note(
        'Recursion or loop?',
        list('A list, one after the other: a **loop** is shorter and needs no stack', 'Something that branches: folders in folders, comments below comments, trees, mazes. There **recursion** shines', 'Many languages stop after some thousand calls. Python after 1,000'),
        'Every recursion can be turned into a loop with a stack of your own. The computer does nothing else.',
      ),
      sort('Which one is more natural?', { Recursion: ['All files in a folder and its subfolders', 'Comments with answers with answers', 'All ways through a maze'], Loop: ['Sum of a list', 'Print 1 to 100'] }, 'Does it look the same inside as outside? Then recursion.'),
    ],
    ['Two questions: when is it over, and how does it get smaller?', 'Before the call: on the way down. After it: on the way back.', 'Trust that the smaller call is right.', 'Two calls to itself can explode. Write down what you know.', 'Things that branch: recursion. Rows: a loop.'],
    [
      (r) => {
        const n = int(r, 3, 8);
        return value(`f(1) = 2, and f(n) = f(n − 1) + 3. What is f(${n})?`, 2 + 3 * (n - 1), `Start with 2, and add 3 for ${n - 1} times.`);
      },
      pick('What happens without a base case?', ['The stack runs over', 'It gives back 0', 'It is slower', 'Nothing'], 'Nobody ever says stop.'),
      out('fn f(n: int) -> int\n    if n <= 1\n        return 1\n    return n * f(n - 2)\n\nprint f(6)', ['720', '12', '24'], '6 × 4 × 2 × 1 = 48.'),
    ],
  ),

  lesson(
    'Search trees',
    'keep things sorted in a tree, and find each of them in a few steps',
    [
      note(
        'Smaller left, bigger right',
        'A sorted list finds quickly but inserts slowly. A linked list inserts quickly but finds slowly. Can we have both? Yes, with one rule: in a **binary search tree** everything smaller is on the left, everything bigger on the right. At every node.',
        graph([['a', '50', 1.5, 0, 'blue'], ['b', '30', 0.5, 1], ['c', '70', 2.5, 1], ['d', '20', 0, 2], ['e', '40', 1, 2], ['f', '60', 2, 2], ['g', '80', 3, 2]], [['a', 'b', '', 'none'], ['a', 'c', '', 'none'], ['b', 'd', '', 'none'], ['b', 'e', '', 'none'], ['c', 'f', '', 'none'], ['c', 'g', '', 'none']]),
        'You look for 60. Bigger than 50: right. Smaller than 70: left. There it is. Three looks, and each of them threw away half of the tree.',
        by({
          java: [raw('java', 'class TreeNode {\n    int val;\n    TreeNode left, right;\n    TreeNode(int val) { this.val = val; }\n}')],
          ts: [raw('ts', 'class TreeNode {\n  val: number;\n  left: TreeNode | null = null;\n  right: TreeNode | null = null;\n  constructor(val: number) {\n    this.val = val;\n  }\n}')],
          py: [raw('py', 'class TreeNode:\n    def __init__(self, val):\n        self.val = val\n        self.left = None\n        self.right = None')],
          cs: [raw('cs', 'class TreeNode(int val) {\n    public int Val = val;\n    public TreeNode? Left, Right;\n}')],
          go: [raw('go', 'type TreeNode struct {\n    Val         int\n    Left, Right *TreeNode\n}')],
          php: [raw('php', 'class TreeNode {\n    public ?TreeNode $left = null;\n    public ?TreeNode $right = null;\n    public function __construct(public int $val) {}\n}')],
          rust: ['The arena again: all nodes in one `Vec`, and `left` and `right` are places in it.', raw('rust', 'struct Node {\n    val: i64,\n    left: usize,\n    right: usize,\n}')],
        }),
      ),
      pick('Where would 65 go in this tree?', ['To the right, below 60', 'To the left, below 60', 'Below 80', 'Next to 50'], 'Bigger than 50, smaller than 70, bigger than 60. So right below 60.'),
      note(
        'Putting something in',
        'Go down as if you were searching. Where nobody is, that is your place.',
        code(`${BST}\nfn show(t: tree)\n    if t != nil\n        show(t.left)\n        put "{t.val} "\n        show(t.right)\n\nroot = nil\nfor v in [50, 30, 70, 20, 40]\n    root = insert(root, v)\nshow(root)\nprint ""`),
        'And look at what `~show` prints: **sorted**, although nobody has sorted anything. First everything on the left, then me, then everything on the right. That is the inorder walk from Discrete Structures.',
      ),
      fill('Is a value in the tree? It should print true, then false.', `${BST}\nfn has(t: tree, v: int) -> bool\n    if t == nil\n        return [[false|true]]\n    if t.val == v\n        return true\n    if v [[<|>]] t.val\n        return has(t.left, v)\n    return has(t.right, v)\n\nroot = nil\nfor v in [50, 30, 70, 20, 40]\n    root = insert(root, v)\nprint has(root, 40)\nprint has(root, 45)`, 'No tree left, and still not found: it is not there. Smaller values lie on the left.'),
      note(
        'Questions that a hash table cannot answer',
        table(['Question', 'Way through the tree'], ['The smallest', 'always left, until it ends'], ['The biggest', 'always right'], ['All of them, sorted', 'left, me, right'], ['Everything from 30 to 60', 'like that, but skip the branches that cannot have any']),
        code(`${BST}\nfn smallest(t: tree) -> int\n    x = t\n    while x.left != nil\n        x = x.left\n    return x.val\n\nroot = nil\nfor v in [50, 30, 70, 20, 40]\n    root = insert(root, v)\nprint smallest(root)`),
      ),
      note(
        'How high is it?',
        'The number of steps is the **height** of the tree. If it is nicely spread out, a million values fit into 20 levels. How do you measure the height? Recursion, two lines:',
        code(`${BST}\nfn height(t: tree) -> int\n    if t == nil\n        return 0\n    return 1 + max(height(t.left), height(t.right))\n\nroot = nil\nfor v in [50, 30, 70, 20, 40]\n    root = insert(root, v)\nprint height(root)`),
        'Nobody has a height of 0. Everybody else is one higher than their higher child. Read it twice, it is beautiful.',
      ),
      value('A perfect tree with 4 levels: 1, 2, 4, 8 nodes. How many values fit in?', 15, '1 + 2 + 4 + 8 = 15 = 2⁴ − 1.'),
      note(
        'The day on which everything goes wrong',
        'Somebody inserts the values **already sorted**: 1, 2, 3, 4, 5. Each one is bigger than the last and goes to the right.',
        graph([['a', '1', 0, 0, 'red'], ['b', '2', 1, 1, 'red'], ['c', '3', 2, 2, 'red'], ['d', '4', 3, 3, 'red']], [['a', 'b', '', 'none'], ['b', 'c', '', 'none'], ['c', 'd', '', 'none']], 'That is not a tree. That is a linked list with ambitions'),
        'Now a search takes n steps. So real trees repair themselves: after every insert they check if one side has become too heavy, and **rotate**. They are called AVL trees and **red-black trees**.',
        by({
          java: ['In Java it is `TreeMap` and `TreeSet`. Do not write one yourself.'],
          cs: ['In C# it is `SortedDictionary` and `SortedSet`. Do not write one yourself.'],
          rust: ['In Rust it is `BTreeMap`, with more than two children for each node. Do not write one yourself.'],
          py: ['Python has none in its library. Most take the package `sortedcontainers`, or `bisect` with a sorted list.'],
          ts: ['JavaScript has none in its library. Most sort an array when they need the order, or take a package.'],
          go: ['Go has none in its library. Most sort the keys when they need the order, or take a package.'],
          php: ['PHP has none in its library. Most use `ksort` when they need the order.'],
        }),
      ),
      out(`${BST}\nfn height(t: tree) -> int\n    if t == nil\n        return 0\n    return 1 + max(height(t.left), height(t.right))\n\nroot = nil\nfor v in 1..=5\n    root = insert(root, v)\nprint height(root)`, ['3', '1', '2'], 'Sorted input: each one goes to the right of the one before. Five levels for five values.'),
      match('Map with a hash, or with a tree?', { 'Find one key, as fast as possible': 'hash', 'All keys in order': 'tree', 'The next bigger one': 'also a tree', 'Do not care about order': 'also a hash' }, 'Databases use trees for their indexes, because people ask “from … to …” all the time.'),
      sort('What is the effort in a well-balanced tree with n values?', { 'O(log n)': ['Search', 'Insert', 'Find the smallest'], 'O(n)': ['Print all of them', 'Add all of them up'] }, 'One way down, or through all rooms.'),
    ],
    ['Smaller left, bigger right, at every node.', 'Search and insert take as many steps as the tree is high.', 'Left, me, right: everything comes out sorted.', 'Sorted input ruins a simple tree. Real ones balance themselves.', 'Hash for one key, tree for order and ranges.'],
    [
      (r) => {
        const xs = [50, 25, 75, 10, 30, 60, 90];
        const v = one(r, [10, 30, 60, 90, 25, 75]);
        const path = [];
        let lo = 0;
        let hi = xs.length;
        for (let x = 50, w = 25; ; w = Math.round(w / 2)) {
          path.push(x);
          if (x === v) break;
          x = v < x ? { 50: 25, 25: 10, 75: 60 }[x]! : { 50: 75, 25: 30, 75: 90 }[x]!;
          lo++;
          hi--;
        }
        return value(`A search tree: 50 at the top, below it 25 and 75, below 25 are 10 and 30, below 75 are 60 and 90. How many nodes do you look at to find ${v}?`, path.length, `${path.join(', then ')}.`);
      },
      pick('Which walk prints a search tree in sorted order?', ['Left, me, right', 'Me, left, right', 'Left, right, me', 'Level by level'], 'Everything smaller first, then me, then everything bigger.'),
      pick('What happens to a simple search tree if you insert sorted values?', ['It becomes a long line', 'It is perfectly balanced', 'It is empty', 'It is faster'], 'Always to the right.'),
    ],
  ),

  lesson(
    'Heaps',
    'always have the most important thing at hand, without sorting everything',
    [
      note(
        'The emergency room',
        'In a hospital it is not the first one who comes that is treated first, but the most urgent. People keep arriving, and all the time somebody asks: who is next? You need a **priority queue**.',
        'Keep a sorted list? Every new patient has to be put in the right place: O(n). Search for the most urgent one each time? Also O(n). A **heap** does both in O(log n).',
        table(['', 'Insert', 'Take the smallest'], ['Unsorted list', 'O(1)', 'O(n)'], ['Sorted list', 'O(n)', 'O(1)'], ['**Heap**', '**O(log n)**', '**O(log n)**']),
      ),
      note(
        'One rule',
        'A heap is a binary tree with a weaker rule than the search tree: every node is **smaller than its children**. Nothing more. Left and right do not matter. So the smallest one is always at the top.',
        graph([['a', '2', 1.5, 0, 'gold'], ['b', '5', 0.5, 1], ['c', '3', 2.5, 1], ['d', '9', 0, 2], ['e', '6', 1, 2], ['f', '8', 2, 2]], [['a', 'b', '', 'none'], ['a', 'c', '', 'none'], ['b', 'd', '', 'none'], ['b', 'e', '', 'none'], ['c', 'f', '', 'none']]),
        'It is not sorted: 5 stands left of 3. It is only sorted **enough**. That is the trick: less work, because we promise less.',
      ),
      pick('Is this a heap? At the top 4, below it 7 and 5, below 7 are 6 and 9.', ['No, 6 is smaller than its parent 7', 'Yes', 'No, 7 must be on the right', 'No, 5 has no children'], 'Every child has to be bigger than its parent. 6 below 7 breaks the rule.'),
      note(
        'A tree without nodes',
        'A heap is always filled level by level, from left to right, without gaps. So you do not need nodes. A list is enough:',
        row('The same heap as a list', ['2', '5', '3', '9', '6', '8'], [0]),
        table(['Who', 'Place'], ['me', 'i'], ['left child', '2i + 1'], ['right child', '2i + 2'], ['parent', '(i − 1) / 2']),
        'The 5 is at place 1. Its children are at 3 and 4: 9 and 6. Check it in the drawing.',
      ),
      value('A node is at place 6. At which place is its parent, in whole numbers?', 2, '(6 − 1) / 2 = 2.5, without decimals: 2.'),
      note(
        'Moving up',
        'Something new comes in. Put it **at the end**, and let it climb as long as it is smaller than its parent.',
        code('class Heap\n    items: list<int>\n    fn push(v: int)\n        this.items.push(v)\n        i = this.items.len - 1\n        while i > 0 and this.items[i] < this.items[(i - 1) / 2]\n            swap this.items[i], this.items[(i - 1) / 2]\n            i = (i - 1) / 2\n    fn top() -> int\n        return this.items[0]\n\nh = Heap()\nfor v in [5, 3, 8, 1]\n    h.push(v)\n    print h.top()'),
        'At most as many swaps as the tree has levels: O(log n).',
      ),
      out('class Heap\n    items: list<int>\n    fn push(v: int)\n        this.items.push(v)\n        i = this.items.len - 1\n        while i > 0 and this.items[i] < this.items[(i - 1) / 2]\n            swap this.items[i], this.items[(i - 1) / 2]\n            i = (i - 1) / 2\n\nh = Heap()\nfor v in [7, 4, 9, 2]\n    h.push(v)\nfor x in h.items\n    put "{x} "\nprint ""', ['2 4 7 9 ', '7 4 9 2 ', '9 7 4 2 '], '7. Then 4 climbs: 4 7. Then 9 stays: 4 7 9. Then 2 climbs past 7 and past 4: 2 4 9 7.'),
      note(
        'Taking the first one',
        'The top is taken out. Now there is a hole. Put the **last** one there, and let it sink: always swap with the smaller child, until it fits.',
        code('class Heap\n    items: list<int>\n    fn push(v: int)\n        this.items.push(v)\n        i = this.items.len - 1\n        while i > 0 and this.items[i] < this.items[(i - 1) / 2]\n            swap this.items[i], this.items[(i - 1) / 2]\n            i = (i - 1) / 2\n    fn pop() -> int\n        top = this.items[0]\n        last = this.items.pop()\n        n = this.items.len\n        if n > 0\n            this.items[0] = last\n        i = 0\n        while true\n            small = i\n            l = 2 * i + 1\n            r = 2 * i + 2\n            if l < n and this.items[l] < this.items[small]\n                small = l\n            if r < n and this.items[r] < this.items[small]\n                small = r\n            if small == i\n                break\n            swap this.items[i], this.items[small]\n            i = small\n        return top\n\nh = Heap()\nfor v in [5, 3, 8, 1, 4]\n    h.push(v)\nfor i in 0..5\n    put "{h.pop()} "\nprint ""'),
        'Take all of them out, and they come out sorted. This is an algorithm of its own, **heapsort**: O(n log n).',
      ),
      order('Take the smallest one out of a heap.', ['Remember the one at the top', 'Put the last one in its place', 'Compare it with its children', 'Swap with the smaller child, until it fits'], 'Why the smaller child? Because the one who moves up has to be smaller than its sibling as well.'),
      note(
        'In real life',
        by({
          java: [raw('java', 'PriorityQueue<Integer> h = new PriorityQueue<>();\nfor (int v : new int[] {5, 3, 8, 1}) h.add(v);\nSystem.out.println(h.poll() + " " + h.poll());', { out: '1 3' }), 'Biggest first: `new PriorityQueue<>(Comparator.reverseOrder())`.'],
          py: [raw('py', 'import heapq\n\nh = []\nfor v in [5, 3, 8, 1]:\n    heapq.heappush(h, v)\nprint(heapq.heappop(h), heapq.heappop(h))\nprint(heapq.nlargest(2, [5, 3, 8, 1]))', { out: '1 3\n[8, 5]' }), 'Biggest first: put in the negative numbers.'],
          ts: ['JavaScript has no heap in its library. For small amounts people sort. For big ones they take a package, or the 30 lines above.'],
          cs: [raw('cs', 'var h = new PriorityQueue<string, int>();\nh.Enqueue("cough", 5);\nh.Enqueue("heart", 1);\nh.Enqueue("knee", 3);\nConsole.WriteLine(h.Dequeue());', { out: 'heart' }), 'C# separates the thing from its priority.'],
          go: [raw('go', 'package main\n\nimport (\n    "container/heap"\n    "fmt"\n)\n\ntype Ints []int\n\nfunc (h Ints) Len() int           { return len(h) }\nfunc (h Ints) Less(i, j int) bool { return h[i] < h[j] }\nfunc (h Ints) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }\nfunc (h *Ints) Push(x any)        { *h = append(*h, x.(int)) }\nfunc (h *Ints) Pop() any {\n    old := *h\n    x := old[len(old)-1]\n    *h = old[:len(old)-1]\n    return x\n}\n\nfunc main() {\n    h := &Ints{5, 3, 8, 1}\n    heap.Init(h)\n    fmt.Println(heap.Pop(h), heap.Pop(h))\n}', { out: '1 3' }), 'You bring the list and the comparison, the package does the climbing and sinking.'],
          php: [raw('php', '$h = new SplMinHeap();\nforeach ([5, 3, 8, 1] as $v) $h->insert($v);\necho $h->extract(), " ", $h->extract(), "\\n";', { out: '1 3' })],
          rust: [raw('rust', 'use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\nfn main() {\n    let mut h = BinaryHeap::new();\n    for v in [5, 3, 8, 1] {\n        h.push(Reverse(v));\n    }\n    let a = h.pop().unwrap().0;\n    let b = h.pop().unwrap().0;\n    println!("{a} {b}");\n}', { out: '1 3' }), 'In Rust the **biggest** is on top. `Reverse` turns that around.'],
        }),
        'A task manager, the next event in a game, the shortest route on a map, compressing files: a heap is in all of them.',
      ),
      pick('10 million scores, and you want only the ten best. What do you do?', ['Keep a small heap with ten entries', 'Sort all 10 million', 'Search the biggest one ten million times', 'Print all of them'], 'Each new score is only compared with the worst of the ten. If it is better, it takes that place. Only ten numbers in memory.'),
    ],
    ['A heap keeps the smallest at the top, and promises nothing else.', 'Insert and take: O(log n).', 'It lies in a list: children at 2i + 1 and 2i + 2, parent at (i − 1) / 2.', 'New: at the end, then climb. Taken: the last one to the top, then sink.', 'For “the ten best”, a heap with ten entries is enough.'],
    [
      (r) => ((i) => value(`A node of a heap is at place ${i}. At which place is its **left** child?`, 2 * i + 1, `2 × ${i} + 1 = ${2 * i + 1}.`))(int(r, 1, 20)),
      pick('Where is the smallest value in a heap like this?', ['At place 0', 'At the end', 'In the middle', 'Nobody knows'], 'Always at the top. For everything else, no promises.'),
      pick('Is a heap sorted?', ['No, only every parent is smaller than its children', 'Yes', 'Only on the left', 'Only if it is full'], 'Sorted enough to know the first one.'),
    ],
  ),
];

export const LAB1 = lab(
  'The registrar’s window',
  'Queue, stack and map, on enrollment day',
  note('The day', '7:58 a.m. 340 people are waiting. The window has one clerk, one printer, and a program from 2009. You are allowed to rewrite the program before lunch.'),
  pick('First: who is next? Which container?', ['A queue', 'A stack', 'A set', 'A tree'], 'With a stack, the last one who came would be first. There would be blood.'),
  fill('Serve two, and one more arrives. It should print Ana, Ben, 2.', 'line: queue<str> = queue()\nline.push("Ana")\nline.push("Ben")\nline.push("Carla")\nprint line.pop()\nprint line.pop()\nline.push("Dan")\nprint [[line.len|0]]', 'Three came, two were served, one more arrived.'),
  note('Seniors first', 'There is a law: seniors, PWDs and pregnant women go first. So there are **two** queues. As long as somebody is in the first one, they are served.'),
  fill('It should print Lolo, then Ana.', 'first: queue<str> = queue()\nother: queue<str> = queue()\nother.push("Ana")\nother.push("Ben")\nfirst.push("Lolo")\nfor i in 0..2\n    if first.len [[>|==]] 0\n        print first.pop()\n    else\n        print other.pop()', 'As long as somebody is in the special line, they are next.'),
  pick('Later there are ten levels of priority. What do you take instead of ten queues?', ['A heap', 'Ten stacks', 'A linked list', 'A hash table'], 'Always the most important one first, and people keep coming.'),
  note('Undo', 'The clerk mistypes all the time. She wants an undo button. Every change goes onto a stack.'),
  out('done: stack<str> = stack()\ndone.push("add PE")\ndone.push("add Math")\ndone.push("add OOP")\nprint "undo {done.pop()}"\nprint "undo {done.pop()}"\ndone.push("add IT")\nprint "undo {done.pop()}"', ['undo add PE\nundo add Math\nundo add OOP', 'undo add OOP\nundo add Math\nundo add PE', 'undo add IT\nundo add OOP\nundo add Math'], 'Always the last thing that was done and not undone yet.'),
  note('Finding a student', 'The program searches the list of 40,000 students from the beginning, for every person in line. That takes 2 seconds each. 340 people wait 11 minutes only for the search.'),
  pick('What do you change?', ['A map from student number to student', 'A faster printer', 'A longer list', 'Sort by first name'], 'From up to 40,000 steps down to one.'),
  value('The search now takes 1 step instead of 20,000 on average. For 340 people, how many steps does it save, in millions? Without decimals.', 6, '340 × 20,000 = 6,800,000. Nearly seven million steps, for one line of code.'),
  pick('Lunch. The line is gone. The dean asks: “Did you buy a new computer?” What do you say?', ['No, only another data structure', 'Yes, two', 'The old one was broken', 'It is Friday'], 'And then nobody understands you, but you smile.'),
);
