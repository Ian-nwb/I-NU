/** Computer Organization, second half: why it is fast, and what it is waiting for. */
import { lanes, plot, timeline } from './draw.ts';
import { careful, fillraw, flow, int, key, lab, lesson, list, match, note, one, order, pick, raw, row, sort, table, tryit, value, type Maker } from './types.ts';

const beats: Maker = (r) => {
  const [n, k] = [int(r, 5, 60), one(r, [4, 5, 5, 6, 8])];
  return value(`A pipeline has ${k} stages, each takes one beat. How many beats do ${n} instructions need, if nothing goes wrong?`, n + k - 1, `The first one needs ${k}. After that, one is finished in every beat: ${k} + ${n - 1} = ${n + k - 1}. Without a pipeline it would be ${n * k}.`);
};
const average: Maker = (r) => {
  const [hit, miss, rate] = [one(r, [1, 2, 4]), one(r, [50, 80, 100, 200]), one(r, [80, 90, 95])];
  const v = (hit * 100 + (100 - rate) * miss) / 100;
  return value(`The cache answers in ${hit} ns. If something is not there, the memory costs another ${miss} ns. ${rate}% are hits. How many ns does an access take on average?`, v, `${hit} + ${(100 - rate) / 100} × ${miss} = ${v}.${(100 - rate) * miss > hit * 100 ? ' The few misses cost more than all the hits together.' : ' Even a few misses can be felt.'}`);
};
const amdahl: Maker = (r) => {
  const [p, n] = one(r, [[50, 2], [50, 5], [80, 4], [90, 9], [60, 3], [75, 3], [80, 8]] as const);
  const v = 1 / (1 - p / 100 + p / 100 / n);
  const round = Math.round(v * 100) / 100;
  return value(`${p}% of a program can be divided among ${n} cores, the rest cannot. How many times faster is it? Two places behind the point.`, round, `The time was 1. Now it is ${(100 - p) / 100} + ${p / 100} / ${n} = ${Math.round((1 - p / 100 + p / 100 / n) * 1000) / 1000}. And 1 divided by that is ${round}.`);
};
const line4: Maker = (r) => {
  const at = int(r, 0, 9);
  const other = int(r, 0, 3);
  const base = at * 4;
  const same = r() < 0.5;
  const second = same ? base + ((other + 1) % 4) : base + 4 + other;
  return pick(`A cache always loads four neighbors at once: 0 to 3, 4 to 7, and so on. Cell ${base + other} was just read. Now you read cell ${second}. Hit or miss?`, same ? ['Hit', 'Miss'] : ['Miss', 'Hit'], `Cell ${base + other} brought ${base} to ${base + 3} with it. ${second} is ${same ? 'among them' : 'not among them'}.`);
};

export const COA2 = [
  lesson(
    'The laundry',
    'explain a pipeline, count its beats, and say what makes it stumble',
    [
      note(
        'Nobody waits for the dryer',
        'Four loads of laundry. Washing 1 hour, drying 1 hour, folding 1 hour. If you do one load completely, and then begin the next one, it takes 12 hours. Nobody does that. While the first one is drying, the second one is already in the washing machine. 6 hours.',
        'The processor does the same with instructions. Its five stages:',
        table(['', 'Stage', 'Does'], ['**F**', 'fetch', 'get the instruction'], ['**D**', 'decode', 'understand it, read registers'], ['**X**', 'execute', 'calculate'], ['**M**', 'memory', 'read or write data'], ['**W**', 'write back', 'result into the register']),
        timeline(
          [0, 1, 2, 3].map((i): [string, [number, number, string, ('a' | 'g')?][]] => [`${i + 1}.`, [...'FDXMW'].map((s, k) => [i + k, i + k + 1, s, k % 2 ? 'g' : 'a'])]),
          8,
          { step: 1, left: 24, cap: 'Four instructions in eight beats instead of twenty' },
        ),
      ),
      value('5 stages, 100 instructions, nothing goes wrong. How many beats?', 104, 'The first one takes 5, and then one is finished per beat: 5 + 99.'),
      note(
        'What gets better, and what does not',
        'A single instruction still needs five beats. It does **not** get faster. But one is finished in every beat. So **throughput** goes up, **latency** stays the same. Remember this pair of words. It comes back with networks, databases and servers.',
        table(['Word', 'Question', 'Laundry'], ['**Latency**', 'How long does **one** take?', '3 hours'], ['**Throughput**', 'How many per hour?', '1 load']),
      ),
      sort('Latency or throughput?', { Latency: ['The time from the click to the answer', 'How long one bus needs to Baguio'], Throughput: ['Requests per second', 'How many people all buses bring there in a day'] }, 'More buses bring more people. But you do not arrive any earlier.'),
      note(
        'Stumbling block 1: I need that first',
        raw('asm', `add A, B      ; A is finished in stage W
sub C, A      ; but needs A in stage D!`),
        'The second one is right behind the first one. When it wants to read A, the result does not exist yet. That is a **data hazard**. Three remedies:',
        list('**Wait**: push in empty beats, so-called bubbles', '**Forwarding**: the result is there after X, only not in the register yet. A short cut hands it directly to the next one', '**Change the order**: put something in between that has nothing to do with it. Compilers do this all the time'),
        timeline(
          [
            ['add', [[0, 1, 'F'], [1, 2, 'D', 'g'], [2, 3, 'X'], [3, 4, 'M', 'g'], [4, 5, 'W']]],
            ['sub', [[1, 2, 'F'], [2, 3, '', 's'], [3, 4, '', 's'], [4, 5, 'D', 'g'], [5, 6, 'X'], [6, 7, 'M', 'g'], [7, 8, 'W']]],
          ],
          8,
          { step: 1, left: 34, cap: 'Without forwarding: two bubbles (gray)' },
        ),
      ),
      pick('Which pair has a data hazard?', ['`add A, B` and then `mov C, A`', '`add A, B` and then `mov C, D`', '`out A` and then `out B`', '`mov A, 1` and then `mov B, 2`'], 'The second one reads A, which the first one has not written yet.'),
      note(
        'Stumbling block 2: where are we going?',
        'At `jne again`, the processor only knows in stage X if it jumps. But it has already fetched the next two instructions. Which ones? The ones behind it, or those at the label?',
        'It **guesses**. That is called branch prediction. If it is right, no time is lost. If it is wrong, everything begun has to be thrown away: 15 to 20 beats on a modern processor.',
        'It guesses astonishingly well, over 95%. How? It remembers how it went the last times. A loop with 1,000 rounds jumps back 999 times. So: “like last time”.',
      ),
      pick('A loop runs over numbers and does something `if (x > 128)`. The numbers are either sorted or mixed. Same numbers, same program. What happens?', ['With sorted numbers it can be several times faster', 'No difference at all', 'With mixed numbers it is faster', 'Sorted numbers give another result'], 'Sorted: no no no no yes yes yes yes. Easy to guess. Mixed: like tossing a coin. This is one of the most famous questions on the internet for programmers.'),
      value('20% of the instructions are jumps. The prediction is wrong for 5% of them, and then costs 15 beats. How many beats are lost per 1,000 instructions?', 150, '200 jumps, 10 of them wrong, 15 beats each.'),
      note(
        'Even wider',
        'Your processor has not one pipeline, but several: it begins 4 to 10 instructions **per beat**. That is called **superscalar**. And if one has to wait, it takes a later one first, as long as nobody notices it in the result: **out of order**.',
        'It even goes on past a guess and calculates in advance. In 2018 it turned out that this can be abused to read other people’s secrets: **Spectre** and **Meltdown**. Nearly every processor of the last twenty years was affected. The repair made some computers slower.',
        'Two schools have built processors for a long time:',
        table(['', 'CISC', 'RISC'], ['Idea', 'powerful instructions', 'few, simple, all the same length'], ['For example', 'x86: Intel, AMD', 'ARM: every phone. RISC-V'], ['Good', 'old programs still run', 'saves power, easy to make a pipeline for']),
      ),
      match('What is the word?', { 'Pushes in an empty beat': 'bubble', 'Hands the result over directly': 'forwarding', 'Guesses where the jump goes': 'branch prediction', 'Several instructions per beat': 'superscalar' }, 'All of them have one goal: that nobody stands around.'),
    ],
    ['A pipeline does not make one instruction faster, but many.', 'n instructions with k stages: k + n − 1 beats.', 'Latency: how long for one. Throughput: how many per second.', 'Data hazard: I need a result that does not exist yet.', 'Jumps are guessed. Wrong guesses are expensive.'],
    [beats, beats, pick('What is a data hazard?', ['An instruction needs a result that is not finished yet', 'A virus', 'A broken memory', 'Too much data'], 'Wait, hand over, or change the order.'), pick('Which processors are in nearly all phones?', ['ARM', 'x86', 'Z80', 'GPU'], 'RISC. Because it needs little power.')],
  ),

  lesson(
    'The drawer in the desk',
    'explain hits and misses, and write loops that the cache likes',
    [
      note(
        'The cook is fast, the way is long',
        'A processor can calculate about four things in a nanosecond. The RAM needs **80 nanoseconds** for an answer. If it had to wait each time, 99% of its life would be waiting.',
        'So there are drawers right next to it. Small and very fast:',
        lanes([['L1: 32 to 128 KB', 1, '1 ns'], ['L2: 1 to 4 MB', 4, '4 ns'], ['L3: 8 to 64 MB, shared', 15, '15 ns'], ['RAM: 16 GB', 80, '80 ns']], { cap: 'Time until the answer arrives' }),
        'If what you need is in there, that is a **hit**. If not, a **miss**, and you have to walk.',
      ),
      note(
        'Why it works at all',
        'The cache is 1,000 times smaller than the RAM. Why is the right thing in it so often? Because programs are creatures of habit:',
        table(['Habit', 'Means', 'For example'], ['**In time**', 'what I just used, I need again soon', 'the counter of a loop'], ['**In space**', 'next to it is what I need next', 'the next element of a list']),
        'Because of the second habit, a miss never brings one single number, but the neighbors as well: a **line** with 64 bytes. Like a tray instead of a single plate.',
        key('Whoever goes through the memory in order gets most of it for free.'),
      ),
      value('A line has 64 bytes, a number 8 bytes. You read 800 numbers in a row, one after the other. How many misses?', 100, 'Each miss brings 8 numbers. 800 / 8 = 100. The other 700 are hits.'),
      note(
        'The average',
        raw('txt', `average = time for a hit
        + share of misses × penalty

        1 ns + 0.05 × 80 ns = 5 ns`),
        'With 95% hits. Sounds great, but the 5% misses take four times as long as everything else together. With **99%**, it is 1.8 ns. So the last few percent decide.',
      ),
      value('A hit takes 1 ns, a miss costs another 100 ns, 98% are hits. How many ns on average?', 3, '1 + 0.02 × 100 = 3.'),
      note(
        'The same sum, eight times slower',
        'A table with rows and columns lies in the memory **row by row**: first the whole row 0, then row 1.',
        row('In the memory', ['a0', 'a1', 'a2', 'a3', 'b0', 'b1', 'b2', 'b3'], [0, 1, 2, 3]),
        raw('js', `// row by row: the neighbor is next
for (let r = 0; r < n; r++)
  for (let c = 0; c < n; c++) sum += t[r * n + c];

// column by column: a jump of n each time
for (let c = 0; c < n; c++)
  for (let r = 0; r < n; r++) sum += t[r * n + c];`),
        'Both calculate the same, with the same number of steps. **Big O is the same!** But the second one gets a miss nearly each time.',
        tryit('js', 'Measure it, right here on your device. Then change n to 300. Why does the difference disappear?', `const n = 1500;
const t = new Float64Array(n * n).fill(1);
function rows() { let s = 0; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) s += t[r * n + c]; return s; }
function cols() { let s = 0; for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) s += t[r * n + c]; return s; }
for (const f of [rows, cols, rows, cols]) {
  const t0 = performance.now();
  for (let i = 0; i < 5; i++) f();
  console.log(f.name, (performance.now() - t0).toFixed(1), "ms");
}`),
      ),
      pick('With n = 300 the difference nearly disappears. Why?', ['The whole table fits into the cache', '300 is an even number', 'JavaScript optimizes small numbers', 'The memory is faster at small numbers'], '300 × 300 × 8 bytes = 720 KB. That fits into L2. The tray does not matter if everything already stands on the desk.'),
      note(
        'Where does it go?',
        'The cache is full. Where to put a new line, and what has to go?',
        table(['Way', 'A line may go', 'Good', 'Bad'], ['**direct**', 'to exactly one place', 'simple, fast', 'two lines that want the same place throw each other out'], ['**set**', 'to one of 8 places, for example', 'the compromise of all processors', ''], ['**full**', 'anywhere', 'best hits', 'searching is slow']),
        'With “direct” you calculate the place with mod: line number mod number of places. You know that from hash tables. It **is** a hash table, only made of wires.',
        'If there is no space: throw out what has not been used for the longest time. **LRU**, least recently used.',
      ),
      value('Direct cache with 8 places. Into which place does line 29 go?', 5, '29 mod 8 = 5. Line 5, 13, 21 want to go there as well.'),
      note(
        'And writing?',
        list('**Write-through**: always into the cache and the memory at the same time. Safe, but slow', '**Write-back**: only into the cache, and mark the line as **dirty**. It goes to the memory when it is thrown out. Fast, and usual'),
        'The same choice comes back when you build a web app with a cache in front of the database. The words are the same as well.',
      ),
      fillraw('Go through the table in the order that the cache likes.', 'js', `const n = 3;
const t = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const seen = [];
for (let [[r|c]] = 0; [[r|c]] < n; [[r|c]]++)
  for (let [[c|r]] = 0; [[c|r]] < n; [[c|r]]++)
    seen.push(t[r * n + c]);
console.log(seen.join(" "));`, 'The inner loop has to run over what lies next to each other: the columns of one row.', { out: '1 2 3 4 5 6 7 8 9' }),
      sort('What does the cache like?', { Likes: ['An array, from the beginning to the end', 'The same few numbers again and again'], 'Does not like': ['A linked list, scattered all over the memory', 'Jumping to random places in a huge table'] }, 'That is why an array often beats a linked list in practice, even where Big O says something else.'),
    ],
    ['A hit is 80 times cheaper than a miss.', 'Programs use the same things again, and what lies next to them.', 'Average = hit time + miss rate × penalty.', 'Go through tables row by row.', 'Place = line number mod number of places. LRU throws out the oldest.'],
    [average, average, line4, line4, pick('Why is it often faster to run through an array than through a linked list?', ['The neighbors come along in the same line', 'Arrays are shorter', 'Lists are forbidden', 'It has a better Big O'], 'Both are O(n). The cache makes the difference.')],
  ),

  lab(
    'Count the hits',
    'A tiny cache, a list of accesses, and you keep the books',
    note('The rules', 'The cache has **4 places**. In each one fits a line with **4 numbers**: 0–3 is line 0, 4–7 is line 1, 8–11 is line 2, and so on. Line n goes to place n mod 4. In the beginning it is empty.', raw('txt', `number 0..3   -> line 0 -> place 0
number 4..7   -> line 1 -> place 1
number 16..19 -> line 4 -> place 0  (!)`)),
    value('In which line is the number 13?', 3, '13 / 4 = 3, rest 1. Lines begin with 0.'),
    value('And to which place does line 6 go?', 2, '6 mod 4.'),
    value('You read 0, 1, 2, 3, 4, 5, 6, 7. How many hits?', 6, 'Miss at 0 and at 4. Each one brings three neighbors with it.'),
    value('You read 0, 4, 8, 12, 0, 4, 8, 12. How many hits?', 4, 'Four misses, four different places. In the second round everything is still there.'),
    value('You read 0, 16, 0, 16, 0, 16. How many hits?', 0, 'Line 0 and line 4 want to go to the same place, and throw each other out each time. Three places stay empty the whole time. This is called thrashing.'),
    pick('What would help against it?', ['Two places per line number: “2-way”', 'A longer line', 'A faster memory', 'Reading it more often'], 'Then line 0 and line 4 would lie peacefully next to each other: 2 misses, 4 hits.'),
    note('A table', 'A table with 8 rows and 8 columns lies in the memory row by row. So row 0 is 0–7, row 1 is 8–15. The cache is the same, 16 numbers in total.'),
    value('You add it up **row by row**. How many misses with 64 numbers?', 16, 'One miss for every four numbers: 64 / 4.'),
    value('And **column by column**? 0, 8, 16, 24, … The lines are 0, 2, 4, 6, 8, …, and only the places 0 and 2 are used.', 64, 'After four numbers the first line is already thrown out. When you come to column 1, it has to be loaded again. Not a single hit.'),
    pick('16 against 64 misses, at 80 ns each. What did you change in the program?', ['Only the order of the two loops', 'The memory', 'The processor', 'The numbers'], 'Two lines swapped, up to four times faster. In real life it is often even more. No new computer gives you that.'),
    order('A program is slow. What do you do?', ['Measure where the time goes', 'Is there a better algorithm?', 'Is the data next to each other?', 'Only then: a faster computer'], 'In this order. Otherwise you optimize something that takes 2% of the time.'),
    note('The last question', 'You have done by hand what a processor does several billion times a second, without a single mistake. When you get up from this desk, look at your phone for a moment with a bit of respect.'),
  ),

  lesson(
    'The world outside',
    'explain how a key press gets into the processor without it having to wait for it',
    [
      note(
        'Everything outside is slow',
        'If a beat of the processor were a second, then: SSD, a few days. A key press, **two years**. How does it notice that you have typed something, without waiting for you for two years?',
        table(['Way', 'Like', 'When'], ['**Polling**', 'opening the door every minute: is anybody there?', 'if something comes all the time'], ['**Interrupt**', 'the doorbell', 'if it comes rarely, and you never know when'], ['**DMA**', 'a helper who carries the parcels in, and only rings at the end', 'if it is a lot']),
      ),
      note(
        'It rings',
        flow(['do', 'You press a key'], ['do', 'The keyboard reports: interrupt'], ['do', 'The processor finishes the current instruction'], ['do', 'It saves where it was, on the stack'], ['do', 'It looks into a table: who takes care of number 33?'], ['do', 'It runs this short program'], ['do', 'Everything back, and on as if nothing had happened']),
        'The program that was interrupted notices **nothing**. That is why the state has to be saved perfectly. The small program is called an **interrupt handler**, and it has to be short: take the letter, put it into a buffer, gone.',
        key('An interrupt is a function call that nobody has written into the program.'),
      ),
      order('An interrupt. In which order?', ['The device reports', 'The current instruction is finished', 'Place and registers are saved', 'The handler runs', 'Everything is restored', 'The program goes on'], 'Like when you are reading and somebody calls: a finger on the line, talk, go on reading.'),
      pick('A temperature sensor reports once a minute, but sometimes there is a fire. Polling or interrupt?', ['Interrupt: rare, but then important at once', 'Polling, every nanosecond', 'DMA', 'Neither'], 'And a network card with a million packets a second? It rings so often that it is better to ask. Real systems switch back and forth.'),
      note(
        'The helper: DMA',
        'You load a film from the SSD, 4 GB. Should the processor carry every number itself, from the SSD to the register, from the register to the RAM? That would be a professor carrying bricks.',
        '**DMA**, direct memory access: it tells a small helper “4 GB from there to there, ring when you are done”, and does something else in the meantime.',
      ),
      value('Without DMA the processor needs 2 beats for each byte. A file has 3 billion bytes, the processor does 3 billion beats per second. How many seconds does it do nothing else?', 2, '6 billion beats / 3 billion per second.'),
      note(
        'Buses and plugs',
        table(['Connection', 'Speed, roughly', 'For'], ['USB 2.0', '60 MB/s', 'mouse, keyboard'], ['USB 3.2', '0.6 to 2.5 GB/s', 'external SSD'], ['SATA', '0.55 GB/s', 'older SSDs, hard disks'], ['PCIe 4.0 x4', '8 GB/s', 'NVMe SSD'], ['PCIe 5.0 x16', '64 GB/s', 'graphics card']),
        'The number behind the x is the number of **lanes**. Like on EDSA, only that they are really used here.',
        careful('USB-C is only the **shape** of the plug. Behind it, there can be 60 MB/s or 5 GB/s. The cheap cable in the drawer often only does the slow one.'),
      ),
      match('Which connection fits?', { 'Graphics card': 'PCIe x16', 'Fast SSD on the board': 'PCIe x4', Mouse: 'USB 2.0', 'Old hard disk': 'SATA' }, 'Nobody notices a slow mouse cable. With an SSD you notice it every day.'),
      note(
        'Just an address',
        'How does a program talk to a device? Often it looks as if the device were **memory**: whoever writes something to address 0x40020014 switches a lamp on. That is called memory-mapped I/O.',
        raw('txt', `On a small board like an ESP32:
write 1 to address X
  -> pin 2 gets voltage: lamp on
read address Y
  -> is the button pressed?`),
        'On a normal computer, only the operating system may do that. Every program has to ask it. You know that from Platform Technologies: kernel mode.',
      ),
      sort('Who does it?', { Interrupt: ['A key was pressed', 'The timer: your time slice is over'], DMA: ['Copy 200 MB from the SSD into the RAM', 'Send a picture to the graphics card'], Polling: ['Ask a sensor every ten seconds'] }, 'And the timer interrupt is the reason why a program with an endless loop cannot block your whole computer.'),
    ],
    ['Polling asks, an interrupt rings, DMA carries.', 'Save the state, run the handler, restore the state.', 'A handler has to be short.', 'DMA moves large amounts without the processor.', 'Devices often look like memory addresses.'],
    [
      pick('What does DMA do?', ['Copies data between device and memory without the processor', 'Deletes the memory', 'Speeds up the clock', 'Interrupts the user'], 'And rings when it is done.'),
      pick('What does the processor save when there is an interrupt?', ['Where it was, and the registers', 'The whole memory', 'The file', 'Nothing'], 'So that the program notices nothing.'),
      pick('What is better if something happens rarely and unpredictably?', ['An interrupt', 'Polling', 'DMA', 'A faster clock'], 'Nobody stands at the door all day.'),
    ],
  ),

  lesson(
    'Many cooks',
    'say when more cores help, and what a graphics card does differently',
    [
      note(
        'The wall',
        'From 1980 to 2004 the clock went from 5 MHz to 3,800 MHz. If your program was slow, you waited a year. Then it was over. Twice the clock needs far more than twice the power, and all power becomes heat. The chips would have become as hot as a hot plate, and then hotter.',
        plot([1980, 2026], [0, 6000], [{ of: [[1980, 5], [1985, 16], [1990, 33], [1995, 133], [1998, 400], [2000, 1200], [2002, 2800], [2004, 3800], [2010, 3700], [2016, 4200], [2021, 5200], [2026, 5900]] }], { xs: [[1984, '1984'], [2004, '2004'], [2022, '2022']], ys: [[2000, '2 GHz'], [4000, '4 GHz'], [6000, '6 GHz']], h: 110, cap: 'The highest clock you could buy, roughly' }),
        'Since then the chips have not gotten faster, but **more**: 2 cores, 8, 24, and in servers 192. The free lunch is over. If your program should use it, you have to divide the work yourself.',
      ),
      note(
        'Amdahl spoils the party',
        'You paint a room with friends. Painting can be divided. Drying cannot. With ten friends it goes faster, but never faster than the drying time.',
        raw('txt', `faster by = 1 / (rest + part / cores)

part that can be divided: 90%
10 cores:   1 / (0.1 + 0.09)  =  5.3 times
infinitely: 1 / 0.1           = 10 times`),
        plot([1, 64], [0, 22], [{ of: (n) => 1 / (0.05 + 0.95 / n), name: '95%' }, { of: (n) => 1 / (0.1 + 0.9 / n), as: 'g', name: '90%' }, { of: (n) => 1 / (0.5 + 0.5 / n), as: 'r', name: '50%' }], { xs: [[1, '1'], [16, '16'], [32, '32'], [62, '64 cores']], ys: [[10, '10×'], [20, '20×']], h: 120, cap: 'If only half of it can be divided, it never gets more than twice as fast' }),
        'It is called **Amdahl’s law**. So do not first ask how many cores there are, but: what can **not** be divided?',
      ),
      value('50% of a program can be divided. You have a million cores. How many times faster does it get, at most?', 2, 'The other half always takes as long as before.'),
      note(
        'When two write',
        'Core 1 has a number in its cache. Core 2 has the same number in **its** cache, and changes it. Now core 1 has an old value! So the cores have to tell each other: “throw it out, I have changed it.” That is **cache coherence**, and it costs time.',
        careful('Two threads that constantly write to **neighboring** numbers fight over the same line of 64 bytes, although each only touches its own number. It is called false sharing, and it can make a program slower with two cores than with one.'),
        'The cure is always the same: each one works for himself, and at the end the results are put together.',
      ),
      pick('Four threads count something. Which one is fast?', ['Each counts for itself, and at the end the four numbers are added', 'All increase the same counter', 'All increase neighboring counters', 'Only one counts, three watch'], 'As little talking as possible. With groups of students it is the same.'),
      note(
        'The graphics card: an army of simple cooks',
        table(['', 'CPU', 'GPU'], ['Cores', '4 to 24, very clever', 'thousands, very simple'], ['Good at', 'one after the other, many ifs', 'the same thing with a million numbers'], ['For example', 'operating system, database', 'pictures, AI, physics']),
        'A full-HD picture has two million points, and all of them are calculated the same way. A CPU does them one after the other, a GPU thousands at once.',
        'An AI consists mostly of one single operation: **multiply and add**, billions of times. That is why everybody wants graphics cards, and that is why there are **NPUs** in phones now, a processor that can do only this, but with very little power.',
      ),
      sort('CPU or GPU?', { CPU: ['Run a web server', 'Sort out who gets which discount'], GPU: ['Blur a picture', 'Train an AI', 'Calculate the light in a game'] }, 'The question is always: is it the same for all? Then GPU.'),
      note(
        'Big and small',
        'In your phone there are two kinds of cores: a few **big** ones for games, and several **small** ones for messages and music. If only the small ones run, the battery lasts for the whole day.',
        'That is why your phone gets slow in the sun: it is too hot, and goes to the small ones. Not a defect. Self-protection.',
      ),
      match('What limits it?', { 'Clock speed': 'heat', 'More cores': 'the part that cannot be divided', 'Fast calculating, slow program': 'waiting for the memory', 'Phone in the sun': 'heat again, so only the small cores' }, 'If somebody says “the processor is too slow”, ask: which of the four?'),
      note(
        'From the gate to the app',
        'You have now gone all the way down, and back up again:',
        list('Transistors become **gates**, gates become **adders** and **memory cells**', 'With a clock they become **registers** and a **processor**', 'It does tiny steps: **assembly**. Out of them come loops, functions, objects', '**Pipeline** and **cache** make it fast, if you do not stand in its way', '**Interrupts** connect it with the world, more cores with more work'),
        'Nobody understands a modern chip completely, not even those who build it. But you now know each floor of the building. Whenever something behaves strangely, you know on which floor to look.',
      ),
      pick('What is the most useful thing that you take with you from this subject into programming?', ['Data that is used together should lie together', 'Always write assembly', 'Buy the fastest processor', 'Avoid loops'], 'The memory is the slow part, nearly always. Whoever knows that writes faster programs, in every language.'),
    ],
    ['Heat ended the race for the clock. Since then there are more cores.', 'Amdahl: what cannot be divided sets the limit.', 'Each core for itself, put it together at the end.', 'CPU: few, clever. GPU: thousands, simple, all doing the same.', 'Mostly you are waiting for the memory, not for the calculation.'],
    [amdahl, amdahl, pick('What is a GPU good at?', ['Doing the same calculation with very many numbers', 'Many different decisions', 'Saving files', 'Waiting'], 'Pictures and AI.'), pick('Why did clock speeds stop growing around 2005?', ['Too much heat', 'Too expensive', 'Nobody needed it', 'A law'], 'So there were more cores instead.')],
  ),
];
