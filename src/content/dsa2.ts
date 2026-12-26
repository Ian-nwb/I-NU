/** Data Structures and Algorithms, second half: sorting, searching, graphs, trying, remembering, grabbing. */
import { bars } from './draw.ts';
import { by, careful, code, fill, graph, int, key, lab, lesson, list, match, note, one, order, out, pick, project, row, sort, steps, table, value, type Maker } from './types.ts';

const MERGE = 'fn merge(a: list<int>, b: list<int>) -> list<int>\n    res: list<int> = []\n    i = 0\n    j = 0\n    while i < a.len and j < b.len\n        if a[i] <= b[j]\n            res.push(a[i])\n            i += 1\n        else\n            res.push(b[j])\n            j += 1\n    while i < a.len\n        res.push(a[i])\n        i += 1\n    while j < b.len\n        res.push(b[j])\n        j += 1\n    return res\n';
const TOWN = '[[1, 3], [0, 2, 4], [1], [0, 4], [1, 3]]';

const looks: Maker = (r) => {
  const xs = [3, 8, 12, 17, 21, 26, 30, 34, 41, 47, 52, 58, 63, 70, 77];
  const v = one(r, xs);
  let [lo, hi] = [0, xs.length - 1];
  const seen: number[] = [];
  for (;;) {
    const mid = Math.floor((lo + hi) / 2);
    seen.push(xs[mid]!);
    if (xs[mid] === v) break;
    if (xs[mid]! < v) lo = mid + 1;
    else hi = mid - 1;
  }
  return value(`Binary search for ${v} in: ${xs.join(', ')}. How many numbers do you look at?`, seen.length, `Always the middle one: ${seen.join(', then ')}.`);
};
const coinsMaker: Maker = (r) => {
  const n = int(r, 6, 38);
  const kinds = [20, 10, 5, 1];
  let left = n;
  const used = kinds.flatMap((k) => {
    const c = Math.floor(left / k);
    left -= c * k;
    return c ? [`${c} × ${k}`] : [];
  });
  return value(`How many coins do you need at least for ${n} pesos, with coins of 1, 5, 10 and 20?`, used.reduce((a, x) => a + Number(x.split(' ')[0]), 0), used.join(' + '));
};

export const SECOND = [
  lesson(
    'Sorting, the simple way',
    'sort with three simple methods, and say when they are good enough',
    [
      note(
        'Cards in your hand',
        'You get cards one after the other and put each one in its right place. That is **insertion sort**. You have been doing it since you were six.',
        code('fn insertion(a: arr<int>)\n    for i in 1..a.len\n        x = a[i]\n        j = i - 1\n        while j >= 0 and a[j] > x\n            a[j + 1] = a[j]\n            j -= 1\n        a[j + 1] = x\n\nnums: arr<int> = [5, 2, 9, 1]\ninsertion(nums)\nfor x in nums\n    put "{x} "\nprint ""'),
        steps('Take the next card, x', 'Everybody who is bigger moves one place to the right', 'Put x into the gap'),
      ),
      out('a: arr<int> = [4, 7, 2, 9]\nx = a[2]\nj = 1\nwhile j >= 0 and a[j] > x\n    a[j + 1] = a[j]\n    j -= 1\na[j + 1] = x\nfor y in a\n    put "{y} "\nprint ""', ['4 2 7 9 ', '2 7 4 9 ', '4 7 2 9 '], 'One round of insertion sort, with the card 2. 7 and 4 move to the right, and the 2 goes to the front.'),
      note(
        'Two more',
        table(['Name', 'Idea'], ['**Bubble sort**', 'compare neighbors, swap if wrong. The biggest bubbles to the end. Again'], ['**Selection sort**', 'find the smallest, put it first. Then the smallest of the rest, second'], ['**Insertion sort**', 'take one after the other and put it in its place']),
        code('a: arr<int> = [5, 2, 9, 1]\nfor i in 0..a.len\n    low = i\n    for j in i + 1..a.len\n        if a[j] < a[low]\n            low = j\n    swap a[i], a[low]\nfor x in a\n    put "{x} "\nprint ""'),
        'Which one was that? Look for “find the smallest of the rest”.',
      ),
      pick('Which algorithm was in the note?', ['Selection sort', 'Bubble sort', 'Insertion sort', 'Merge sort'], 'It selects the smallest of the rest and swaps it to the front.'),
      note(
        'Why they do not scale',
        'All three have a loop in a loop. For each of n things they look at up to n others: **O(n²)**.',
        table(['Things', 'Steps, about', 'Time'], ['100', '5,000', 'nothing'], ['10,000', '50 million', 'half a second'], ['1,000,000', '500 billion', 'over an hour']),
        'But insertion sort has a secret: if the list is **nearly sorted** already, the inner loop has hardly anything to do. Then it is O(n), and faster than all the clever ones.',
      ),
      value('Selection sort with 6 numbers. How many comparisons? In the first round 5, then 4, then 3 …', 15, '5 + 4 + 3 + 2 + 1 = 15. In general n(n − 1) / 2.'),
      fill('Bubble sort. It should print 1 2 5 9.', 'a: arr<int> = [5, 2, 9, 1]\nfor i in 0..a.len\n    for j in 0..a.len - 1 - i\n        if a[j] [[>|<]] a[j + 1]\n            swap a[j], a[j + 1]\nfor x in a\n    put "{x} "\nprint ""', 'If the left one is bigger, they stand in the wrong order. With < it would sort from big to small.'),
      note(
        'Stable',
        'You sort students by name. Then you sort them by grade. Are students with the **same** grade still in the order of their names? If yes, the sorting is called **stable**.',
        table(['Before', 'By grade, stable'], ['Ana 88', 'Ben 91'], ['Ben 91', 'Ana 88'], ['Carla 88', 'Carla 88']),
        'Ana stays before Carla. Insertion sort and bubble sort are stable, because they only swap if the left one is really bigger. Selection sort is not. In a table with columns that can be clicked, people expect it, without knowing the word.',
      ),
      pick('Where does insertion sort lose its stability if you are careless?', ['If you write >= instead of >', 'If the list is empty', 'If the numbers are negative', 'It cannot'], 'Then it also moves equal ones, and the order of Ana and Carla is turned around.'),
      sort('Simple sorting, or something better?', { 'Simple is fine': ['20 menu items', 'A list that is nearly sorted'], 'Something better': ['200,000 transactions', 'All words of a book'] }, 'Real libraries take insertion sort for small pieces, with less than about 30 things.'),
    ],
    ['Insertion: put each one in its place. Selection: the smallest of the rest. Bubble: swap neighbors.', 'All three are O(n²).', 'Nearly sorted already? Insertion sort is hard to beat.', 'Stable: equal ones keep their order.'],
    [
      (r) => ((n) => value(`Selection sort with ${n} things. How many comparisons?`, (n * (n - 1)) / 2, `n(n − 1) / 2 = ${n} × ${n - 1} / 2.`))(int(r, 5, 12)),
      pick('Which one is best for a list where only one thing is out of place?', ['Insertion sort', 'Selection sort', 'Bubble sort without a check', 'All are equal'], 'It notices that there is nothing to do. Selection sort does all comparisons anyway.'),
      pick('What does stable mean?', ['Equal things keep their order', 'It never crashes', 'It needs no memory', 'It takes the same time every time'], 'First by name, then by grade: still by name within the same grade.'),
    ],
  ),

  lesson(
    'Sorting, the fast way',
    'cut the problem in two, and sort a million things in the time of a blink',
    [
      note(
        'Divide and conquer',
        'You have 200 exam papers to sort. You give 100 to a friend, and 100 you do yourself. Your friend does the same with two of theirs. At some point everybody holds **one** paper. One paper is sorted.',
        'Now the way back: put two sorted piles together. That is easy, you only ever have to look at the two top papers.',
        code(`${MERGE}\na: list<int> = []\nb: list<int> = []\nfor x in [2, 5, 9]\n    a.push(x)\nfor x in [1, 7]\n    b.push(x)\nfor x in merge(a, b)\n    put "{x} "\nprint ""`),
        'Each paper is touched once: O(n) for putting together.',
      ),
      order('Merge the piles 3, 8 and 4, 5. In which order do they go to the new pile?', ['3', '4', '5', '8'], 'Always the smaller of the two on top. When one pile is empty, the rest of the other goes on as it is.'),
      note(
        'Merge sort',
        'With `~merge` the rest is recursion: cut in half, sort both halves, merge.',
        code(`${MERGE}\nfn mergeSort(a: list<int>) -> list<int>\n    if a.len <= 1\n        return a\n    left: list<int> = []\n    right: list<int> = []\n    for i in 0..a.len\n        if i < a.len / 2\n            left.push(a[i])\n        else\n            right.push(a[i])\n    return merge(mergeSort(left), mergeSort(right))\n\nnums: list<int> = []\nfor x in [5, 2, 9, 1, 7]\n    nums.push(x)\nfor x in mergeSort(nums)\n    put "{x} "\nprint ""`),
        'How long? You can halve n only log n times. On each of these levels, every number is touched once. So **O(n log n)**.',
        bars([['simple', 500], ['merge sort', 0.02]], { cap: 'Billions of steps for a million things', h: 70 }),
      ),
      value('How many levels does merge sort have with 8 numbers? 8, then 4 + 4, then …', 3, '8 → 4 → 2 → 1: halved three times, because 2³ = 8.'),
      note(
        'Quick sort',
        'The other famous one. Take any number, the **pivot**. Everything smaller goes to the left of it, everything bigger to the right. The pivot now stands at its final place, forever. Then the same with both sides.',
        code('fn quick(a: arr<int>, lo: int, hi: int)\n    if lo >= hi\n        return\n    pivot = a[hi]\n    i = lo\n    for j in lo..hi\n        if a[j] < pivot\n            swap a[i], a[j]\n            i += 1\n    swap a[i], a[hi]\n    quick(a, lo, i - 1)\n    quick(a, i + 1, hi)\n\nnums: arr<int> = [5, 2, 9, 1, 7]\nn = nums.len\nquick(nums, 0, n - 1)\nfor x in nums\n    put "{x} "\nprint ""'),
        'It needs no second list, and it is very fast in practice. But if you are unlucky with the pivot, always the smallest or the biggest, one side is empty every time, and it becomes O(n²). With a sorted list and the last number as the pivot, that happens. So good versions choose the pivot at random.',
      ),
      pick('The pivot is 6. The list: 8, 3, 6, 1, 9. What stands to the left of the pivot afterwards?', ['3 and 1', '8 and 3', '8 and 9', '1, 3 and 8'], 'Everything smaller. In which order does not matter yet, that comes in the next round.'),
      match('Which one is it?', { 'Always n log n, needs a second list': 'merge sort', 'Mostly the fastest, sometimes n²': 'quick sort', 'n², but great for small or nearly sorted lists': 'insertion sort', 'Takes the smallest out of a tree again and again': 'heapsort' }, 'There is no best one. There is only the right one for your case.'),
      note(
        'What you really do',
        'You call the `sort` of your language. It is better than yours. But now you know what it does, and what you can ask it.',
        by({
          java: [table(['Call', 'Algorithm'], ['`Arrays.sort(int[])`', 'a quick sort with two pivots'], ['`list.sort(...)`', 'TimSort: merge plus insertion, stable'])],
          py: ['`list.sort()` and `sorted()` use a descendant of **TimSort**: it looks for pieces that are sorted already, and merges them. Invented for Python in 2002, now also in Java, Android and Swift. Stable.'],
          ts: ['`array.sort()` is TimSort in most browsers, and has to be stable since 2019.', careful('Without a comparison, numbers are sorted as texts: 1, 10, 2. Always write `sort((a, b) => a - b)`.')],
          cs: ['`Array.Sort` and `List.Sort` use **introsort**: quick sort, and if that goes wrong, heapsort. Not stable. `OrderBy` from LINQ is stable.'],
          go: ['`slices.Sort` is a quick sort that watches itself and changes the method if it goes wrong. Not stable. For that there is `slices.SortStableFunc`.'],
          php: ['`sort` is a mix of quick sort and insertion sort, stable since PHP 8.0. `sort` changes the {arr} itself and does not give you the sorted one back.'],
          rust: ['`sort` is stable, `sort_unstable` is faster and needs no additional memory.'],
        }),
      ),
      note(
        'Faster than n log n?',
        'If you may only **compare**, no. That is proven. But if you know something about the values, you can do without comparing. Grades from 0 to 100? Make 101 boxes, and count.',
        code('grades: arr<int> = [3, 1, 3, 0, 1, 3]\nboxes = arr(4, 0)\nfor g in grades\n    boxes[g] += 1\nfor v in 0..4\n    for k in 0..boxes[v]\n        put "{v} "\nprint ""'),
        'That is **counting sort**: O(n). It only works for small whole numbers, but there it beats everything.',
      ),
      pick('You have to sort 5 million people by age. What is the fastest?', ['Counting sort: an age is a small whole number', 'Bubble sort', 'Quick sort with a good pivot', 'By hand'], 'About 120 boxes are enough. One time through, done.'),
      fill('Which list is taken when one is empty? It should print 1 2 3 4.', 'a: arr<int> = [1, 3]\nb: arr<int> = [2, 4]\ni = 0\nj = 0\nwhile i < a.len or j < b.len\n    if j == b.len or i < a.len and a[i] [[<=|>]] b[j]\n        put "{a[i]} "\n        i += 1\n    else\n        put "{[[b[j]|a[i]]]} "\n        j += 1\nprint ""', 'If b is empty, or a has the smaller one, take from a. Otherwise from b.'),
    ],
    ['Merge sort: halve, sort both, merge. Always O(n log n).', 'Quick sort: smaller left, bigger right, then both sides. Mostly the fastest.', 'Merging two sorted lists is O(n).', 'For small whole numbers, count them.', 'In real life, call the library.'],
    [
      pick('Why is merge sort O(n log n)?', ['log n levels, and n work on each', 'n levels with log n work', 'It has two loops in each other', 'Because of recursion'], 'Halving gives the levels, merging gives the work.'),
      pick('When is quick sort slow?', ['When the pivot is always the smallest or the biggest', 'With many numbers', 'With texts', 'On Fridays'], 'Then one side is empty, and nothing is halved.'),
      (r) => {
        // Even numbers on one side, odd ones on the other, so that no two are equal.
        const a = [2 * int(r, 1, 5), 2 * int(r, 6, 10)];
        const b = [2 * int(r, 1, 6) + 1, 2 * int(r, 7, 12) + 1];
        return pick(`Merge ${a.join(', ')} and ${b.join(', ')}. Which one is compared with which first?`, [`${a[0]} with ${b[0]}`, `${a[1]} with ${b[1]}`, `${a[0]} with ${a[1]}`], 'Always the two that lie on top.');
      },
    ],
  ),

  lesson(
    'Searching',
    'halve, walk with two fingers, and push a window over a list',
    [
      note(
        'The dictionary',
        'You look for “mangga”. You open it in the middle: “kalabaw”. So to the right. In the middle of the rest: “pusa”. To the left. Nobody starts at the first page. That is **binary search**, and it only works because the dictionary is **sorted**.',
        code('fn find(a: arr<int>, goal: int) -> int\n    lo = 0\n    hi = a.len - 1\n    while lo <= hi\n        mid = (lo + hi) / 2\n        if a[mid] == goal\n            return mid\n        if a[mid] < goal\n            lo = mid + 1\n        else\n            hi = mid - 1\n    return -1\n\nnums: arr<int> = [2, 5, 8, 12, 16, 23, 38]\nprint find(nums, 23)\nprint find(nums, 7)'),
        'Everything outside of lo and hi is out of the game. With each look, half of it goes.',
      ),
      fill('The loop must also look at the last one that is left. It should print 0.', 'fn find(a: arr<int>, goal: int) -> int\n    lo = 0\n    hi = a.len - 1\n    while lo [[<=|<]] hi\n        mid = (lo + hi) / 2\n        if a[mid] == goal\n            return mid\n        if a[mid] < goal\n            lo = mid [[+ 1|- 1]]\n        else\n            hi = mid - 1\n    return -1\n\nnums: arr<int> = [4]\nmore: arr<int> = [1, 6, 9]\nprint find(nums, 4)\nprint find(more, 9)', 'If lo and hi are equal, one number is still left. With < it would be skipped. Binary search was published in 1946, and the first version without a mistake in 1962.'),
      note(
        'The better question',
        'Mostly you do not ask “where is 7?”, but “where would 7 **belong**?” The first place where something is at least 7. With this question you can do much more: how many are smaller? What is the next bigger one? Where do I insert?',
        code('fn place(a: arr<int>, goal: int) -> int\n    lo = 0\n    hi = a.len\n    while lo < hi\n        mid = (lo + hi) / 2\n        if a[mid] < goal\n            lo = mid + 1\n        else\n            hi = mid\n    return lo\n\nnums: arr<int> = [2, 5, 8, 8, 8, 12]\nprint place(nums, 7)\nprint place(nums, 8)\nprint place(nums, 9) - place(nums, 8)'),
        'The last line counts how often the 8 appears. In O(log n), without looking at all of them.',
      ),
      value('Sorted grades: 55, 60, 60, 72, 88, 91. place(60) gives 1. How many failed, if you pass with 60?', 1, 'The place says how many are smaller. No counting necessary.'),
      note(
        'You can search in answers, too',
        '“The smallest number of jeepneys so that everybody gets home in an hour.” With 5 it does not work, with 40 it surely does. If 12 are enough, 13 are, too. So the answers are sorted: no, no, no, yes, yes, yes. Halve!',
        'You guess an answer in the middle, **check** it, and throw away half. Many hard-looking tasks are exactly this one.',
      ),
      pick('A video shows a flower pot that is broken in the end. It was whole at the beginning. How do you find the moment in 24 hours of video?', ['Look at the middle: whole or broken? Then the half with the change', 'Watch 24 hours', 'Watch at double speed', 'Start from the end'], 'After 17 looks you know it to the second. `~git bisect` does the same with commits: which one broke the program?'),
      note(
        'Two fingers',
        'In a **sorted** list: are there two numbers that add up to 20? One finger at the left, one at the right. Too small? The left finger moves on. Too big? The right one.',
        code('fn pair(a: arr<int>, goal: int) -> bool\n    i = 0\n    j = a.len - 1\n    while i < j\n        sum = a[i] + a[j]\n        if sum == goal\n            return true\n        if sum < goal\n            i += 1\n        else\n            j -= 1\n    return false\n\nnums: arr<int> = [1, 4, 7, 11, 16]\nprint pair(nums, 15)\nprint pair(nums, 14)'),
        'O(n), and no additional memory. You know two fingers from the palindrome.',
      ),
      out('a: arr<int> = [1, 3, 6, 8]\ni = 0\nj = 3\nn = 0\nwhile i < j\n    n += 1\n    if a[i] + a[j] < 10\n        i += 1\n    else\n        j -= 1\nprint n', ['4', '6', '2'], 'In every round one of the fingers moves by one, until they meet: 3 steps for 4 numbers.'),
      note(
        'The window',
        'The best three days in a row? You could add up three numbers for each day. Or you push a **window** over the list: one comes in at the right, one goes out at the left.',
        row('The window moves by one', ['2', '1', '5', '1', '3', '2'], [1, 2, 3]),
        code('fn best(a: arr<int>, k: int) -> int\n    sum = 0\n    for i in 0..k\n        sum += a[i]\n    top = sum\n    for i in k..a.len\n        sum += a[i] - a[i - k]\n        top = max(top, sum)\n    return top\n\nsales: arr<int> = [2, 1, 5, 1, 3, 2]\nprint best(sales, 3)'),
        'Whether the window is 3 or 300 days wide, each step costs the same. That is how a curve of “the average of the last 7 days” is made.',
      ),
      fill('The window has a width of 2. It should print 9.', 'a: arr<int> = [4, 1, 7, 2]\nsum = a[0] + a[1]\ntop = sum\nfor i in 2..a.len\n    sum += a[i] - a[i - [[2|1]]]\n    top = [[max|min]](top, sum)\nprint top', '7 + 2 = 9. The one that leaves is as far away as the window is wide.'),
      match('Which trick?', { 'Is 4711 in the sorted list?': 'binary search', 'Two prices that make exactly 500, sorted': 'two fingers', 'Best week of the year': 'window', 'Is 4711 in the unsorted list, a thousand times?': 'a set' }, 'First ask: is it sorted? Is it about neighbors? How often do I ask?'),
    ],
    ['Binary search halves a sorted list: O(log n).', 'Ask “where does it belong?”, that is more useful than “where is it?”.', 'You can also halve possible answers.', 'Two fingers: sorted lists, pairs.', 'Window: neighbors. One in, one out.'],
    [looks, looks, pick('What does binary search need?', ['A sorted list', 'An even number of things', 'Whole numbers', 'A tree'], 'Otherwise you do not know which half to throw away.')],
  ),

  lesson(
    'Walking through graphs',
    'visit everything that is connected, and find the way with the fewest steps',
    [
      note(
        'The town in numbers',
        'You know graphs from Discrete Structures: things, and connections between them. In code, each place gets a number, and a list of its neighbors.',
        graph([['a', '0', 0, 0, 'round'], ['b', '1', 1, 0, 'round'], ['c', '2', 2, 0, 'round'], ['d', '3', 0, 1, 'round'], ['e', '4', 1, 1, 'round']], [['a', 'b', '', 'none'], ['b', 'c', '', 'none'], ['a', 'd', '', 'none'], ['b', 'e', '', 'none'], ['d', 'e', '', 'none']]),
        code(`g: arr<arr<int>> = ${TOWN}\nprint g[1].len\nfor y in g[1]\n    put "{y} "\nprint ""`),
        'g[1] are the neighbors of place 1. That is all. A graph is a list of lists.',
      ),
      note(
        'In waves',
        '**Breadth-first search**, BFS: first all neighbors, then their neighbors, and so on, like a stone in the water. For that you need a queue: whoever is discovered first is visited first.',
        code(`fn steps(g: arr<arr<int>>, start: int, goal: int) -> int\n    dist = arr(g.len, -1)\n    dist[start] = 0\n    line: queue<int> = queue()\n    line.push(start)\n    while line.len > 0\n        x = line.pop()\n        if x == goal\n            return dist[x]\n        for y in g[x]\n            if dist[y] == -1\n                dist[y] = dist[x] + 1\n                line.push(y)\n    return -1\n\ng: arr<arr<int>> = ${TOWN}\nprint steps(g, 0, 2)\nprint steps(g, 3, 2)`),
        'The −1 means: nobody was here yet. This check is what stops you from running in circles forever.',
        key('BFS finds the way with the fewest steps. Because it comes in waves, it cannot arrive late.'),
      ),
      pick('What happens if you do not mark who was visited?', ['You run in circles and never stop', 'It gets faster', 'Nothing', 'The way is longer'], '0 goes to 1, 1 goes back to 0, and so on until the memory is full.'),
      order('BFS from 0 in the town: neighbors of 0 are 1 and 3, of 1 are 0, 2, 4. In which order are the places visited?', ['0', '1', '3', '2', '4'], 'First 0, then its neighbors 1 and 3, then the new ones of 1: 2 and 4.'),
      note(
        'Deep first',
        '**Depth-first search**, DFS: go on as far as it goes, then back to the last crossing, and take the next way. Like in a maze, with a hand on the wall. For that you need a stack, and recursion brings one along.',
        code('fn visit(g: arr<arr<int>>, x: int, seen: arr<bool>) -> int\n    seen[x] = true\n    n = 1\n    for y in g[x]\n        if not seen[y]\n            n += visit(g, y, seen)\n    return n\n\ng: arr<arr<int>> = [[1], [0, 2], [1], [4], [3]]\nseen = arr(5, false)\nprint visit(g, 0, seen)\nprint visit(g, 3, seen)'),
        'Here it counts how many places are connected with 0: three. And 3 and 4 are an island of their own.',
      ),
      match('BFS or DFS?', { 'Fewest clicks from page A to page B': 'BFS', 'Is there any way out at all?': 'DFS, or BFS', 'Friends of friends, level by level': 'BFS, in waves', 'All possible ways through a maze': 'DFS, deep' }, 'Shortest: BFS. Everything, or any one: DFS is shorter to write.'),
      note(
        'Islands',
        'A map is a graph, too, even if nobody has drawn lines: each field has up to four neighbors. How many islands are there? Find a piece of land, flood the whole island, count one. Go on.',
        code('fn flood(m: arr<arr<int>>, r: int, c: int)\n    if r < 0 or c < 0 or r >= m.len or c >= m[0].len\n        return\n    if m[r][c] == 0\n        return\n    m[r][c] = 0\n    flood(m, r + 1, c)\n    flood(m, r - 1, c)\n    flood(m, r, c + 1)\n    flood(m, r, c - 1)\n\nm: arr<arr<int>> = [[1, 1, 0, 0], [0, 1, 0, 1], [0, 0, 0, 1]]\nislands = 0\nfor r in 0..m.len\n    for c in 0..m[0].len\n        if m[r][c] == 1\n            islands += 1\n            flood(m, r, c)\nprint islands'),
        'The paint bucket in every drawing program is exactly this function.',
      ),
      fill('How many fields does the island at 0, 0 have? It should print 3.', 'fn size(m: arr<arr<int>>, r: int, c: int) -> int\n    if r < 0 or c < 0 or r >= m.len or c >= m[0].len\n        return 0\n    if m[r][c] == 0\n        return [[0|1]]\n    m[r][c] = 0\n    return [[1|0]] + size(m, r + 1, c) + size(m, r - 1, c) + size(m, r, c + 1) + size(m, r, c - 1)\n\nm: arr<arr<int>> = [[1, 1, 0], [0, 1, 0], [0, 0, 1]]\nprint size(m, 0, 0)', 'Water counts nothing. Land counts one, plus everything that the four neighbors find.'),
      note(
        'What has to come first?',
        'Subjects with requirements: Programming 1 before Programming 2 before OOP. In which order can you take them all? Take one that needs nothing, cross it out everywhere, and take the next one that needs nothing now. That is **topological sorting**.',
        code('needs: arr<int> = [0, 1, 1, 2]\nafter: arr<arr<int>> = [[1, 2], [3], [3], []]\nready: queue<int> = queue()\nfor i in 0..needs.len\n    if needs[i] == 0\n        ready.push(i)\nwhile ready.len > 0\n    x = ready.pop()\n    put "{x} "\n    for y in after[x]\n        needs[y] -= 1\n        if needs[y] == 0\n            ready.push(y)\nprint ""'),
        'If something is left in the end, there is a circle: A needs B and B needs A. Every build tool and every package manager does this.',
      ),
      pick('The program for topological sorting ends, but two subjects were never printed. What is going on?', ['They need each other, in a circle', 'They are not important', 'They have too many units', 'The queue was too short'], 'Neither of them ever has zero open requirements.'),
    ],
    ['A graph is a list of neighbors for each place.', 'BFS: a queue, in waves, fewest steps.', 'DFS: recursion, deep first, then back.', 'Mark who was visited, or you run in circles.', 'A map of fields is a graph with four neighbors.'],
    [
      pick('Which structure does breadth-first search need?', ['A queue', 'A stack', 'A heap', 'A tree'], 'Whoever is discovered first is visited first.'),
      pick('Which search finds the way with the fewest steps?', ['BFS', 'DFS', 'Both', 'Neither'], 'It arrives in waves: first everything with one step, then with two.'),
      out('g: arr<arr<int>> = [[1, 2], [0], [0, 3], [2]]\nn = 0\nfor x in g\n    n += x.len\nprint n / 2', ['6', '4', '2'], 'Each connection stands in two lists, once at each end. 6 / 2 = 3.'),
    ],
  ),

  lesson(
    'The shortest way',
    'find the fastest route when streets have different lengths',
    [
      note(
        'Fewer streets, more minutes',
        'BFS counts streets. But a direct road through EDSA at six in the evening takes longer than three small ones. Now every line has a **weight**.',
        graph([['a', '0', 0, 0, 'gold'], ['b', '1', 2, 0], ['c', '2', 0, 1], ['d', '3', 2, 1, 'blue']], [['a', 'b', '4', 'none'], ['a', 'c', '6', 'none'], ['b', 'd', '5', 'none'], ['c', 'd', '1', 'none']], 'From 0 to 3: over 1 it is 9, over 2 it is 7'),
        'We write it as a table: w[x][y] is the length of the road, 0 means no road.',
      ),
      note(
        'Dijkstra’s idea',
        'Edsger Dijkstra found it in 1956, in a café, without paper, in twenty minutes. Every place has a sticky note with the shortest distance **known so far**. At the start: 0 for the start, infinite for all others.',
        steps('Take the place with the **smallest** note that is not finished yet', 'It is finished now. It cannot get any better', 'Look at its neighbors: is the way over me shorter than what is on their note? Then write a new one', 'Again, until everybody is finished'),
        key('Why can it not get better? Because every other way would have to go through a place that is already farther away.'),
      ),
      note(
        'By hand',
        table(['Finished', '0', '1', '2', '3'], ['at the start', '**0**', '∞', '∞', '∞'], ['0', '0', '**4**', '6', '∞'], ['1', '0', '4', '**6**', '9'], ['2', '0', '4', '6', '**7**'], ['3', '0', '4', '6', '7']),
        'Look at the last column: first 9, over place 1. Then 7, over place 2. The note was corrected. That is allowed as long as the place is not finished.',
      ),
      value('0–1 costs 2, 0–2 costs 7, 1–2 costs 3. What is on the note of place 2 in the end?', 5, 'Over 1: 2 + 3 = 5. The direct way costs 7.'),
      note(
        'As code',
        code('fn shortest(w: arr<arr<int>>, start: int) -> arr<int>\n    n = w.len\n    dist = arr(n, 9999)\n    done = arr(n, false)\n    dist[start] = 0\n    for round in 0..n\n        x = -1\n        for i in 0..n\n            if not done[i] and (x == -1 or dist[i] < dist[x])\n                x = i\n        done[x] = true\n        for y in 0..n\n            if w[x][y] > 0 and dist[x] + w[x][y] < dist[y]\n                dist[y] = dist[x] + w[x][y]\n    return dist\n\nw: arr<arr<int>> = [[0, 4, 6, 0], [4, 0, 0, 5], [6, 0, 0, 1], [0, 5, 1, 0]]\nfor d in shortest(w, 0)\n    put "{d} "\nprint ""'),
        'The first inner loop finds the smallest note, the second one corrects the neighbors. This version is O(n²). With a **heap** for “the smallest note” it gets much faster, and that is how the map on your phone does it.',
      ),
      fill('Only write a new note if it is really shorter. It should print 5.', 'dist: arr<int> = [0, 2, 7]\nway = dist[1] + 3\nif way [[<|>]] dist[2]\n    dist[2] = [[way|3]]\nprint dist[2]', 'This one comparison is the heart of the algorithm. It is called relaxing an edge.'),
      order('In which order do the places get finished?  Notes: 0 → 0, 1 → 4, 2 → 6, 3 → 7.', ['0', '1', '2', '3'], 'Always the smallest note that is still open.'),
      note(
        'What it cannot do',
        list('**Negative** weights. “If you go here, you get 5 minutes back.” Then “it cannot get better” is no longer true. For that there is Bellman-Ford', 'Know where the goal is. It spreads in all directions, also away from it. **A\\*** adds a guess, such as the distance as the crow flies, and looks in the right direction first'),
        'Games use A* for every enemy that walks towards you.',
      ),
      pick('Why does Dijkstra fail with negative weights?', ['A finished place could still get better', 'It cannot add negative numbers', 'It gets too fast', 'Maps have no negative streets'], 'The whole reasoning is built on “every detour only makes it longer”.'),
      match('Which algorithm?', { 'Fewest transfers': 'BFS', 'Fewest minutes': 'Dijkstra', 'Enemy walks to the player on a big map': 'A*', 'Cheapest cables for everybody': 'Kruskal' }, 'All of them are answers about graphs. The question decides.'),
      sort('What could the weight of a line be?', { 'Makes sense for the shortest way': ['Minutes', 'Pesos', 'Kilometers'], 'Not directly': ['Name of the street', 'How beautiful it is, more is better'] }, 'It has to be something that adds up, and less has to be better. For “beautiful” you would have to turn it around: how ugly?'),
    ],
    ['Dijkstra: always take the place with the smallest note, it is finished.', 'Then correct its neighbors, if the way over it is shorter.', 'No negative weights.', 'With a heap it is fast enough for a whole country.', 'A* also looks in the direction of the goal.'],
    [
      (r) => {
        const [a, b, c, d] = [int(r, 1, 6), int(r, 1, 6), int(r, 1, 6), int(r, 1, 6)];
        const direct = int(r, 6, 14);
        const best = Math.min(a + b, c + d, direct);
        return value(`From A to D: over B it is ${a} + ${b}, over C it is ${c} + ${d}, the direct road is ${direct}. How long is the shortest way?`, best, `${a + b}, ${c + d} and ${direct}. The smallest is ${best}.`);
      },
      pick('Which place does Dijkstra take next?', ['The open one with the smallest distance', 'The one with the most neighbors', 'The last one that was found', 'A random one'], 'It cannot get any better, so it is finished.'),
    ],
  ),

  lesson(
    'Trying everything, cleverly',
    'search through all possibilities, and turn back as soon as it cannot work anymore',
    [
      note(
        'The maze',
        'At every crossing you decide. If it is a dead end, you go back to the last crossing and take another way. That is **backtracking**: decide, go on, and if it does not work out, undo the decision.',
        steps('Is it finished? Then you have a solution', 'For each possible next step: is it allowed?', '**Do** it, go on with recursion, **undo** it'),
        code('fn show(word: str, left: int)\n    if left == 0\n        print word\n        return\n    show(word + "a", left - 1)\n    show(word + "b", left - 1)\n\nshow("", 2)'),
        'All words with two letters out of a and b. Each call decides about one letter, and leaves the rest to the next.',
      ),
      value('The same program with 3 letters left. How many words does it print?', 8, 'Each letter doubles it: 2 × 2 × 2.'),
      note(
        'In or out?',
        'You have 10 pesos of change to give, and coins of 3, 5, 2 and 8. In how many ways can you make exactly 10, if you can use each coin only once? For each coin there are two possibilities: with it, or without it.',
        code('fn ways(coins: arr<int>, i: int, goal: int) -> int\n    if goal == 0\n        return 1\n    if i == coins.len or goal < 0\n        return 0\n    return ways(coins, i + 1, goal - coins[i]) + ways(coins, i + 1, goal)\n\na: arr<int> = [3, 5, 2, 8]\nprint ways(a, 0, 10)'),
        '3 + 5 + 2 and 2 + 8. Look at `~goal < 0`: as soon as it is too much, we turn back at once. That is called **pruning**, like with a tree. Everything below this branch does not have to be tried.',
      ),
      fill('With or without? How many ways are there to get 6 from 1, 2, 3, 4? It should print 2.', 'fn ways(a: arr<int>, i: int, goal: int) -> int\n    if goal == 0\n        return [[1|0]]\n    if i == a.len or goal < 0\n        return [[0|1]]\n    return ways(a, i + 1, goal - a[i]) + ways(a, i + 1, goal)\n\nnums: arr<int> = [1, 2, 3, 4]\nprint ways(nums, 0, 6)', '1 + 2 + 3 and 2 + 4. Exactly hit counts one, everything else counts nothing.'),
      note(
        'Six queens',
        'The classic: put 6 queens on a board of 6 × 6 so that none attacks another one. Not in the same column, not in the same row, not on a diagonal.',
        code('fn free(cols: arr<int>, r: int, c: int) -> bool\n    for i in 0..r\n        if cols[i] == c or abs(cols[i] - c) == r - i\n            return false\n    return true\n\nfn place(cols: arr<int>, r: int) -> int\n    if r == cols.len\n        return 1\n    n = 0\n    for c in 0..cols.len\n        if free(cols, r, c)\n            cols[r] = c\n            n += place(cols, r + 1)\n    return n\n\ncols = arr(6, 0)\nprint place(cols, 0)'),
        'cols[r] is the column of the queen in row r. Trying out all possibilities would be 6⁶ = 46,656 boards. With pruning it looks at only 153 positions.',
      ),
      pick('Queens at row 0, column 0 and at row 2, column 2. Do they attack each other?', ['Yes, on the diagonal', 'No'], 'The distance of the rows is 2, the distance of the columns is 2. If both are equal, it is a diagonal.'),
      note(
        'Undo',
        'If you have changed something that others see as well, you have to take it back. This is the line that everybody forgets.',
        code('fn orders(names: arr<str>, used: arr<bool>, line: str, n: int)\n    if n == names.len\n        print line\n        return\n    for i in 0..names.len\n        if not used[i]\n            used[i] = true\n            orders(names, used, line + names[i], n + 1)\n            used[i] = false\n\nabc: arr<str> = ["A", "B", "C"]\nused = arr(3, false)\norders(abc, used, "", 0)'),
        'All orders of A, B and C. Without the last line, A would stay used forever, and only one order would come out.',
      ),
      order('What are the three lines in the middle of every backtracking?', ['Make the decision', 'Go on with recursion', 'Undo the decision'], 'Do, go, undo. You can recognize it from far away.'),
      note(
        'How bad is it?',
        table(['Task', 'Possibilities', 'With 20 things'], ['In or out', '2ⁿ', 'a million, fine'], ['All orders', 'n!', '2 quintillion, never']),
        'Backtracking is honest: it finds every solution, for sure. But it only works if the task is small, or if you can **prune** a lot. A Sudoku has more fillings than there are atoms in a star, and still your phone solves it in a moment, because nearly every branch dies at once.',
      ),
      pick('What makes backtracking fast?', ['Turning back as early as possible', 'More memory', 'Starting at the end', 'A loop instead of recursion'], 'Every branch that you cut early saves everything that would have hung on it.'),
      sort('Is backtracking the right idea?', { Yes: ['Solve a Sudoku', 'A timetable without conflicts for 8 subjects', 'All ways to split a small bill'], No: ['The shortest route through Luzon', 'Sort a list'] }, 'For the others there are much better ways that you know already.'),
    ],
    ['Decide, go on, undo.', 'Check early if it can still work, and turn back: pruning.', 'In or out: 2ⁿ. All orders: n!', 'It finds everything, but only for small tasks.'],
    [
      (r) => ((n) => value(`${n} toppings, each one is on the pizza or not. How many pizzas would you have to try?`, 2 ** n, `2^${n} = ${2 ** n}.`))(int(r, 3, 9)),
      pick('What is pruning?', ['Not going on with something that cannot become a solution', 'Deleting the solution', 'Sorting the possibilities', 'Using less memory'], 'If the sum is too big already, it will not get smaller by adding more.'),
      pick('You forgot to undo a decision. What happens?', ['Later attempts start with something that is not true anymore', 'It gets faster', 'Nothing', 'It finds more solutions'], 'The field still looks occupied, although nobody is there.'),
    ],
  ),

  lesson(
    'Dynamic programming',
    'solve big tasks from small ones that you write down in a table',
    [
      note(
        'The staircase',
        'You can take one or two steps at a time. In how many ways can you climb 5 steps? Think from the **end**: the last move came from step 4 or from step 3. So ways(5) = ways(4) + ways(3).',
        'With recursion alone it explodes, you have seen that. So we begin at the bottom, and write everything down:',
        code('n = 5\nways = arr(n + 1, 0)\nways[0] = 1\nways[1] = 1\nfor i in 2..=n\n    ways[i] = ways[i - 1] + ways[i - 2]\nprint ways[n]'),
        row('The table, filled from left to right', ['1', '1', '2', '3', '5', '8'], [5]),
        'That is **dynamic programming**. The name means nothing, its inventor chose it because it sounded good to his boss. What it means: solve each small task once, and look it up afterwards.',
      ),
      value('How many ways for 6 steps?', 13, '8 + 5 = 13. Only one more addition, because the rest is in the table.'),
      note(
        'How do you find the table?',
        steps('What does one place mean? **In words**: “ways[i] is the number of ways to get to step i”', 'How do I get it from smaller ones? “From i − 1 or from i − 2”', 'What do I know without calculating? “ways[0] = 1”', 'In which order do I fill it?'),
        'If you cannot say the first sentence, do not write code. That is not a joke, it is the whole difficulty.',
      ),
      note(
        'Change, the hard way',
        'In a country with coins of 1, 7 and 10 pesos: how do you pay 14 with as few coins as possible? 10 + 1 + 1 + 1 + 1 are five. 7 + 7 are two. “Always the biggest” is not always right.',
        '**best[a] is the smallest number of coins for the amount a.** The last coin was some c. Before it we had a − c.',
        code('fn coins(kinds: arr<int>, amount: int) -> int\n    best = arr(amount + 1, 9999)\n    best[0] = 0\n    for a in 1..=amount\n        for c in kinds\n            if c <= a\n                best[a] = min(best[a], best[a - c] + 1)\n    return best[amount]\n\nodd: arr<int> = [1, 7, 10]\nprint coins(odd, 14)'),
      ),
      fill('Coins of 1, 5 and 8. What is the smallest number of coins for 10? It should print 2.', 'kinds: arr<int> = [1, 5, 8]\nbest = arr(11, 9999)\nbest[0] = [[0|1]]\nfor a in 1..=10\n    for c in kinds\n        if c <= a\n            best[a] = min(best[a], best[a - c] [[+ 1|+ 0]])\nprint best[10]', '5 + 5. For the amount 0 you need no coins, and each coin counts one.'),
      note(
        'The backpack',
        'A bag that holds 8 kilos. Four things, each with a weight and a value. What do you take, so that the value is as high as possible? For each thing: with it, or without it. And for each we know the best answer for **less** space already.',
        table(['Thing', 'Weight', 'Value'], ['Tent', '1', '15'], ['Stove', '3', '50'], ['Guitar', '4', '60'], ['Speaker', '5', '90']),
        code('fn bag(w: arr<int>, v: arr<int>, cap: int) -> int\n    best = grid(w.len + 1, cap + 1, 0)\n    for i in 1..=w.len\n        for c in 0..=cap\n            best[i][c] = best[i - 1][c]\n            if w[i - 1] <= c\n                best[i][c] = max(best[i][c], best[i - 1][c - w[i - 1]] + v[i - 1])\n    return best[w.len][cap]\n\nw: arr<int> = [1, 3, 4, 5]\nv: arr<int> = [15, 50, 60, 90]\nprint bag(w, v, 8)'),
        '**best[i][c]: the best value with the first i things and c kilos of space.** Without thing i, or with it and less space for the others. 3 + 5 kilos, 140.',
      ),
      pick('What does best[2][4] mean in the backpack table?', ['The best value with the first 2 things and 4 kilos', 'The value of thing 2', 'The weight of 4 things', 'The second-best solution'], 'If you can say the sentence, you can write the line.'),
      note(
        'How similar are two words?',
        'You type “recieve” and the phone suggests “receive”. How does it know? It counts how many changes are necessary: insert, delete, replace. That is the **edit distance**, and it is a table as well.',
        code('fn changes(a: str, b: str) -> int\n    d = grid(a.len + 1, b.len + 1, 0)\n    for i in 0..=a.len\n        d[i][0] = i\n    for j in 0..=b.len\n        d[0][j] = j\n    for i in 1..=a.len\n        for j in 1..=b.len\n            d[i][j] = min(d[i - 1][j], d[i][j - 1]) + 1\n            same = d[i - 1][j - 1]\n            if a[i - 1] != b[j - 1]\n                same += 1\n            d[i][j] = min(d[i][j], same)\n    return d[a.len][b.len]\n\nprint changes("lapis", "lapit")\nprint changes("bahay", "bayan")'),
        'The same table compares two versions of a file in Git, and two strands of DNA.',
      ),
      order('How do you approach such a task?', ['Say in words what a place in the table means', 'Find out how it comes from smaller ones', 'Fill in what you know at the beginning', 'Fill the rest in the right order', 'Read off the answer'], 'Most people start with the fourth step, and that is why most people do not like this topic.'),
      sort('Does it have small tasks that come up again and again?', { 'Yes, a table helps': ['Fewest coins', 'Cheapest way through a grid, only right and down', 'Longest common part of two texts'], 'No': ['Is the number in the list?', 'Sort the names', 'Do the brackets fit?'] }, 'Sign: the best solution of the big task consists of best solutions of smaller ones, and these overlap.'),
      out('best = arr(5, 0)\nprize: arr<int> = [0, 3, 2, 7, 1]\nfor i in 1..5\n    best[i] = best[i - 1] + prize[i]\nprint best[4]', ['7', '1', '12'], '3 + 2 + 7 + 1 = 13. A running sum is the simplest table of all.'),
    ],
    ['Solve every small task once, and write it down.', 'First say in words what one place in the table means.', 'Then: how does it come from smaller ones? What do I know at the start?', 'Coins, backpack, similar words: all of them are tables.'],
    [
      (r) => {
        const n = int(r, 4, 9);
        const w = [1, 1];
        for (let i = 2; i <= n; i++) w[i] = w[i - 1]! + w[i - 2]!;
        return value(`A staircase with ${n} steps, one or two at a time. In how many ways? (1, 2, 3, 5, 8 …)`, w[n]!, `Always the sum of the two before it: ${w.slice(1).join(', ')}.`);
      },
      pick('What is the first question in dynamic programming?', ['What does one place in the table mean?', 'Which language?', 'How big is the screen?', 'Is it sorted?'], 'In words. Before any code.'),
    ],
  ),

  lesson(
    'Greedy',
    'always take the best thing right now, and know when that goes wrong',
    [
      note(
        'The cashier',
        'You get 38 pesos of change. The cashier does not fill in a table. She takes the biggest coin that fits, then the next: 20, 10, 5, 1, 1, 1. That is **greedy**: always the best next step, and never look back.',
        code('kinds: arr<int> = [20, 10, 5, 1]\nleft = 38\nn = 0\nfor c in kinds\n    while left >= c\n        left -= c\n        n += 1\nprint n'),
        'Fast, simple, and with Philippine coins always right. With coins of 10, 7 and 1 it was wrong: for 14 it takes five coins instead of two.',
        key('Greedy is only right if you can explain why. “It looks right” is not a reason.'),
      ),
      pick('Coins of 1, 3 and 4. You need 6. What does greedy take, and what would be best?', ['4 + 1 + 1, but 3 + 3 is better', '3 + 3, and that is the best', '4 + 3', '1 × 6, there is nothing better'], 'Three coins instead of two. One counterexample is enough.'),
      note(
        'One room, many meetings',
        'One room, and everybody wants it. How do you fit in as many meetings as possible? Three ideas:',
        list('Take the **shortest** first. Wrong: a short one in the middle can block two long ones', 'Take whoever **begins** first. Wrong: the first one could last all day', 'Take whoever **ends** first. Right'),
        'Why? Whoever ends first leaves the most room for all the others. Swapping any other first choice for this one can never make it worse. That is the explanation that we demanded.',
        code('starts: arr<int> = [1, 2, 4, 6]\nends: arr<int> = [3, 5, 6, 7]\nn = 0\nfree = 0\nfor i in 0..starts.len\n    if starts[i] >= free\n        n += 1\n        free = ends[i]\nprint n'),
        'They are already sorted by their end. That is the only work.',
      ),
      fill('Meetings sorted by their end. It should print 2.', 'starts: arr<int> = [1, 2, 5]\nends: arr<int> = [4, 5, 7]\nn = 0\nfree = 0\nfor i in 0..starts.len\n    if starts[i] [[>=|<]] free\n        n += 1\n        free = [[ends[i]|starts[i]]]\nprint n', '1 to 4, then 5 to 7. The second one begins while the first is still running.'),
      note(
        'Greedy in the wild',
        table(['Algorithm', 'Always takes'], ['Dijkstra', 'the nearest open place'], ['Kruskal', 'the cheapest connection that closes no circle'], ['Huffman, in every ZIP and JPEG', 'the two rarest letters, and joins them'], ['Scheduling', 'whoever ends first']),
        'You knew two of them already. They are famous because somebody has **proven** that being greedy is right there.',
      ),
      match('What does it always take next?', { 'Kruskal': 'the cheapest cable', 'Dijkstra': 'the nearest place', 'Meetings in a room': 'the one that ends first', 'Cashier': 'the biggest coin that fits' }, 'One sentence each. That is why they are so easy to write.'),
      note(
        'Which tool when?',
        'That was the last class. Here is the map of the whole subject:',
        table(['Task', 'Try'], ['Exactly this one', 'hash table'], ['Sorted data', 'binary search, two fingers'], ['Always the most important one', 'heap'], ['Neighbors in a list', 'window'], ['Connections', 'BFS, DFS, Dijkstra'], ['All possibilities, small', 'backtracking'], ['Best, with overlapping parts', 'table, DP'], ['Best, and local is enough', 'greedy, with a reason']),
      ),
      match('Which tool?', { 'Fewest coins, strange coins': 'dynamic programming', 'Has this ID card been used today?': 'hash table', 'The next urgent patient': 'heap', 'Fewest transfers from A to B': 'BFS' }, 'The hard part is not the code. It is recognizing the task under its costume.'),
      sort('Is greedy right here?', { 'Right': ['Philippine coins', 'As many meetings as possible in one room', 'Cheapest cable net'], 'Wrong': ['Coins of 1, 7 and 10', 'The backpack with things that cannot be cut'] }, 'In the backpack, the most valuable thing per kilo can leave a gap that nothing fits into.'),
      pick('Your groupmate has a greedy idea. What do you ask?', ['“Can you find an example where it goes wrong?”', '“How many lines is it?”', '“Is it fast?”', '“Who else does it?”'], 'Look for the counterexample together. If you find none, try to say why there is none.'),
    ],
    ['Greedy: always the best next step, never back.', 'It needs a reason. Look for a counterexample first.', 'Meetings: whoever ends first.', 'Dijkstra and Kruskal are greedy, and proven.', 'Recognize the task, then take the tool.'],
    [coinsMaker, coinsMaker, pick('When is a greedy algorithm right?', ['When you can explain why the local choice never hurts', 'Always', 'Never', 'When it is fast'], 'Otherwise it is only a good guess.')],
  ),
];

export const LAB2 = lab(
  'The slow school system',
  'Four functions that take forever. Find out why, and make them fast',
  note('The complaint', '“Since we have 40,000 students, the system takes eight minutes for the morning report.” You get the code. It has four parts. All of them are correct, and all of them are slow.'),
  pick('Part 1: For each of 40,000 students, it walks through a list of 40,000 payments and looks for the right one. What is it?', ['O(n²): 1.6 billion steps', 'O(n): 40,000 steps', 'O(log n)', 'O(1)'], 'A search in a loop. The hidden loop in a loop.'),
  pick('What do you do?', ['First put the payments into a map by student number', 'Sort the students by first name', 'Buy a faster server', 'Walk through the list backwards'], 'One time through the payments, one time through the students: 80,000 steps.'),
  fill('It should print 1500, then 0.', 'ids: arr<int> = [7, 3, 9]\npaid: arr<int> = [900, 1500, 200]\nknown: map<int, int> = {}\nfor i in 0..ids.len\n    known[ids[i]] = [[paid[i]|i]]\nprint known.get([[3|9]], 0)\nprint known.get(4, 0)', 'Build the map once. After that, every question is one step. Whoever has not paid is not in it.'),
  pick('Part 2: “The ten best students”. It sorts all 40,000 and takes the first ten. Every minute. What is better?', ['A heap with ten entries', 'Bubble sort', 'Sorting by name first', 'Showing all of them'], 'Sorting is not terrible, n log n. But for ten you do not need the order of the other 39,990.'),
  pick('Part 3: In the sorted list of student numbers it searches from the front to the back. How many steps does binary search need for 40,000?', ['16', '40,000', '200', '4'], '2¹⁶ = 65,536 is the first power of two above it.'),
  note('Part 4: the report itself', 'It puts the text together line by line: `~report = report + line`. Each time, the whole text so far is copied. With 40,000 lines that is 800 million copied lines.'),
  pick('What helps?', ['Collect the lines in a list and join them once at the end', 'Shorter names', 'A smaller font', 'More comments'], 'From n² to n. You know this from Intermediate Programming.'),
  value('Before: 480 seconds. After: 3 seconds. How many times as fast is that?', 160, '480 / 3 = 160. No new server, no new language.'),
  pick('Before you change anything: what do you do first?', ['Measure which part is really the slowest', 'Rewrite everything', 'Start with the shortest part', 'Guess'], 'Nine times out of ten, one part takes most of the time, and it is not the one that you suspected.'),
  order('How do you make a slow program fast?', ['Measure', 'Find the slowest part', 'Think: which data structure would make this one step?', 'Change it', 'Measure again'], 'If the last step does not show anything, take the change back.'),
);

export const LAB3 = lab(
  'Rats in the maze',
  'BFS and DFS on a map of fields',
  note('The map', 'A maze. 0 is a way, 1 is a wall. The rat sits at the top left, the cheese lies at the bottom right.', table(['', 'c0', 'c1', 'c2', 'c3'], ['r0', '**0**', '0', '1', '0'], ['r1', '1', '0', '0', '0'], ['r2', '1', '0', '1', '**0**'])),
  pick('Which algorithm finds the way with the fewest steps?', ['BFS', 'DFS', 'Sorting', 'Greedy: always to the right'], 'In waves. Whoever arrives first took the shortest way.'),
  value('Count by hand: how many steps from r0 c0 to r2 c3?', 5, 'Right, down, right, right, down.'),
  fill('A field is allowed if it is on the map and not a wall. It should print true, false, false.', 'fn ok(m: arr<arr<int>>, r: int, c: int) -> bool\n    if r < 0 or c < 0 or r >= m.len or c >= m[0].len\n        return [[false|true]]\n    return m[r][c] == [[0|1]]\n\nm: arr<arr<int>> = [[0, 0, 1, 0], [1, 0, 0, 0], [1, 0, 1, 0]]\nprint ok(m, 1, 1)\nprint ok(m, 0, 2)\nprint ok(m, -1, 0)', 'First check if you are still on the map. The other way round, the program looks at a place that does not exist.'),
  note('Two numbers in one', 'The queue should hold places, but a place is a row **and** a column. A trick: one number, r × width + c. Back again: row = number / width, column = number mod width.'),
  value('The maze is 4 wide. Which number does the field r1 c2 get?', 6, '1 × 4 + 2 = 6.'),
  fill('The whole search. It should print 5.', 'm: arr<arr<int>> = [[0, 0, 1, 0], [1, 0, 0, 0], [1, 0, 1, 0]]\ndr: arr<int> = [0, 0, 1, -1]\ndc: arr<int> = [1, -1, 0, 0]\ndist = arr(12, -1)\ndist[0] = 0\nline: queue<int> = queue()\nline.push(0)\nwhile line.len > 0\n    x = line.pop()\n    for k in 0..4\n        r = x / 4 + dr[k]\n        c = x % 4 + dc[k]\n        if r >= 0 and c >= 0 and r < 3 and c < 4\n            if m[r][c] == 0 and dist[r * 4 + c] == [[-1|0]]\n                dist[r * 4 + c] = dist[x] [[+ 1|+ 2]]\n                line.push(r * 4 + c)\nprint dist[11]', 'Four directions, and only fields where nobody was before. One step farther than the field you come from.'),
  pick('The rat should find **all** ways. Which algorithm?', ['DFS with undo', 'BFS', 'Dijkstra', 'Binary search'], 'Backtracking: mark the field, go on, unmark it.'),
  pick('Some fields are now mud: they cost 5 instead of 1. What do you take?', ['Dijkstra', 'BFS', 'DFS', 'A stack'], 'As soon as steps cost different amounts, waves are not enough. The nearest place first.'),
  pick('The maze has 10,000 × 10,000 fields. How much does BFS have to look at in the worst case?', ['100 million fields, each once', '10,000', 'It never ends', '100 million squared'], 'O(number of fields). About a second.'),
);

export const PROJECT = project(
  'Autocomplete',
  'Type three letters, get the best suggestions. In less than a blink',
  note('The order', 'The search field of the library: 50,000 titles. The student types “no”, and at once five suggestions appear, the most borrowed ones first. After **every** letter. If it takes longer than a tenth of a second, it feels broken.'),
  pick('The simple way: look at all 50,000 titles for every letter. Is that fast enough?', ['On one computer yes, for 2,000 students at once no', 'No, never', 'Yes, always', 'Only on Sundays'], '50,000 text comparisons take a few milliseconds. But the server does it for everybody at the same time. Always ask: how many at once?'),
  note('Idea 1: a sorted list', 'If the titles are sorted, all that begin with “no” stand **next to each other**. Find the beginning with binary search, then read on as long as it fits.', row('Sorted: everything with “no” is together', ['fili', 'florante', 'no hay', 'noli', 'nota', 'pugad'], [2, 3, 4])),
  value('50,000 titles, sorted. How many looks to find the first one with “no”?', 16, '2¹⁶ = 65,536.'),
  fill('Read on as long as the beginning fits. It should print noli, then nota.', 'titles: arr<str> = ["fili", "noli", "nota", "pinoy"]\ni = 1\nwhile i < titles.len and titles[i].[[starts|has]]("no")\n    print titles[i]\n    i [[+= 1|+= 2]]', 'As soon as one does not fit anymore, none of the following ones will. “pinoy” has a “no” in it, but does not begin with it.'),
  note('Idea 2: a tree of letters', 'A tree where every edge is a letter: a **trie**. “no” means: from the root to n, then to o. Everything below begins with “no”. The search takes as many steps as you have typed letters, no matter if there are 50,000 titles or 50 million.', graph([['r', '·', 1, 0, 'round'], ['n', 'n', 1, 1, 'round'], ['o', 'o', 1, 2, 'gold'], ['l', 'l', 0, 3, 'round'], ['t', 't', 2, 3, 'round'], ['i', 'i ✓', 0, 4, 'round'], ['a', 'a ✓', 2, 4, 'round']], [['r', 'n', '', 'none'], ['n', 'o', '', 'none'], ['o', 'l', '', 'none'], ['o', 't', '', 'none'], ['l', 'i', '', 'none'], ['t', 'a', '', 'none']], 'noli and nota')),
  value('How many steps down for “floran”?', 6, 'One for each letter.'),
  note('The best five', 'Below “no” there are 800 titles. We want the five that are borrowed the most. Sorting 800 for every letter? Better: remember only the best five while looking.'),
  fill('The two best out of many. It should print 90 and 75.', 'loans: arr<int> = [20, 90, 5, 75, 40]\na = 0\nb = 0\nfor x in loans\n    if x > a\n        b = [[a|x]]\n        a = x\n    else if x > [[b|a]]\n        b = x\nprint a\nprint b', 'If a new best one comes, the old best becomes the second. For five, take a heap.'),
  pick('Even better: at every node of the tree, store the five best **in advance**. What does that cost?', ['Memory, and work when a title is borrowed', 'Nothing', 'Time while searching', 'Accuracy'], 'Buying time with memory, one last time. Searching is now only walking down. Real search engines do exactly this.'),
  note('Typing mistakes', 'The student types “nuli”. Nothing begins with that. Now the edit distance helps: which title is only one change away?'),
  fill('It should print 1.', 'fn changes(a: str, b: str) -> int\n    n = 0\n    for i in 0..a.len\n        if a[i] [[!=|==]] b[i]\n            n += 1\n    return n\n\nprint changes("nuli", "noli")', 'For words of the same length, counting the different letters is enough. For others you need the table.'),
  order('Put it together: what happens after each letter?', ['Clean the text: small letters, no blanks in front', 'Walk down in the tree', 'Take the five best that are stored there', 'If there are none: look for similar titles', 'Show them'], 'The first step is from Intermediate Programming, the others are from here.'),
  sort('What have you used?', { 'Data structures': ['Tree', 'Sorted list', 'Heap'], Algorithms: ['Binary search', 'Edit distance'] }, 'Structures are how it lies there. Algorithms are what you do with it. One is useless without the other.'),
  pick('The librarian asks why the search is so fast. Which answer does she understand?', ['“We prepared the answers, so we only have to look them up”', '“It is O(k) with a trie”', '“Better hardware”', '“Magic”'], 'If you can explain it to her, you have really understood it. Congratulations, that was the hardest subject of the whole program.'),
);
