/** Operating Systems, classes 6 to 9: locks, deadlocks, memory. */
import { access, bank, crowd, dinner, holes, pageRun, shelf, swap } from './toys/os.ts';
import { boxes, by, careful, fillraw, graph, int, key, lesson, list, match, note, one, order, pick, prints, raw, shell, sort, table, value, type Maker, type Rnd } from './types.ts';

/* -------------------------------------------------------- questions with new numbers */

const door: Maker = (r) => {
  const n = int(r, 2, 4);
  const come = int(r, n + 2, n + 5);
  const go = int(r, 1, 2);
  return value(`A semaphore starts at ${n}. ${come} threads call \`wait\`, and then ${go === 1 ? 'one of them calls' : 'two of them call'} \`post\`. How many are still waiting?`, come - n - go, `${n} get in, ${come - n} wait. Every \`post\` lets one more in: ${come - n} − ${go} = ${come - n - go}.`);
};
const page: Maker = (r) => {
  const p = int(r, 0, 3);
  const o = int(r, 1, 40) * 10;
  const frames = [5, 2, 9, 7];
  return value(`A page has 4,096 bytes. The program uses the address ${(p * 4096 + o).toLocaleString('en-US')}. At which address is it in the real memory?`, frames[p]! * 4096 + o, `${(p * 4096 + o).toLocaleString('en-US')} is byte ${o} of page ${p}. Page ${p} is in frame ${frames[p]}: ${frames[p]} · 4,096 + ${o} = ${(frames[p]! * 4096 + o).toLocaleString('en-US')}.`, table(['Page', 'Frame'], ...frames.map((f, i) => [`${i}`, `${f}`])));
};
const RULES = ['First in, first out', 'LRU: the one that was not used for the longest time goes'];
const row = (r: Rnd): number[] => {
  const a = [1, 2, 3];
  while (a.length < 8) a.push(int(r, 1, 5));
  return a;
};
const faults: Maker = (r) => {
  const refs = row(r);
  const rule = one(r, [0, 1] as const);
  const run = pageRun(refs, 3, rule);
  return value(`Three frames, all empty at the beginning. The program needs the pages ${refs.join(', ')}. ${RULES[rule]}. How many page faults are there?`, run.filter((x) => x.fault).length, `${run.map((x, i) => `${refs[i]}${x.fault ? (x.out < 0 ? '✗' : `✗ (${x.out} goes)`) : '✓'}`).join(', ')}.`);
};
const average: Maker = (r) => {
  const miss = one(r, [1, 2, 5, 10] as const);
  return value(`An access to the memory takes 100 ns. In ${100 - miss} of 100 cases, the TLB knows the address. Otherwise one has to look it up in the table first, and the table is in the memory, too. How many ns does an access take on average?`, 100 + miss, `${100 - miss}% · 100 + ${miss}% · 200 = ${100 + miss} ns. Without the TLB, it would be 200, always.`);
};

export const OS2 = [
  lesson(
    'Locks and semaphores',
    'protect a critical section, and let threads hand work to each other',
    [
      note(
        'One at a time',
        'The part of the code in which only one may be at a time is the **critical section**. A good lock keeps three promises:',
        list('Never two inside at the same time', 'If nobody is inside, the next one gets in at once', 'Nobody waits forever'),
        'And you should keep one, too: be inside **as short as possible**. No download, and no question to the user, while you have the key in your pocket.',
      ),
      note(
        'Why not build it yourself?',
        raw('c', `while (busy) ;    // wait
busy = true;      // my turn
// ... work ...
busy = false;`),
        'Looks good. But between the first and the second line, somebody can slip in: both have seen `false`, and both are inside.',
        'You need an instruction that looks **and** sets, in one step. Every processor has one. In C, it is called `atomic_exchange(&busy, 1)`: it puts in a 1, and tells you what was there before. If it was 0, the door was open, and now it is yours.',
      ),
      fillraw(
        'Build a real lock. Two threads count to 200,000 together.',
        'c',
        `static atomic_int busy = 0;
static int n = 0;

void *job(void *x) {
    for (int i = 0; i < 100000; i++) {
        while (atomic_exchange(&busy, 1) == [[1|0]]) ;
        n++;
        atomic_store(&busy, [[0|1]]);
    }
    return NULL;
}
pthread_t a, b;
pthread_create(&a, NULL, job, NULL);
pthread_create(&b, NULL, job, NULL);
pthread_join(a, NULL);
pthread_join(b, NULL);
printf("%d\\n", n);`,
        'As long as the old value was 1, somebody else is inside, and you ask again. When you leave, you put the 0 back.',
        { out: '200000' },
      ),
      note(
        'Spin or sleep?',
        'This lock asks again and again, without a break. That is a **spinlock**. The other way: lie down, and let the kernel wake you, when it is free.',
        table(['', 'Spinlock', 'Mutex'], ['waits by', 'asking all the time', 'sleeping'], ['good if', 'it is free again at once', 'it takes a while'], ['costs', 'a whole core', 'two context switches']),
        'The locks of your language do both: they ask for a moment, and then they lie down.',
      ),
      value('Ten threads come at the same moment, on a computer with 16 cores. Each of them needs the lock for 3 ms. After how many ms is the last one done?', 30, 'One after the other, no matter how many cores there are. A lock turns a wide road into a bridge with one lane.'),
      note(
        'A number at the door',
        'A **semaphore** is a lock for more than one: a number. `wait` takes one away. If there is none left, you wait. `post` puts one back. The parking lot has three places, the database allows ten connections.',
        'Edsger Dijkstra invented it in the sixties. He called the two P and V, after Dutch words, and in old books you still find them.',
      ),
      prints('c', `sem_t places;
int left;
sem_init(&places, 0, 3);
sem_wait(&places);
sem_wait(&places);
sem_post(&places);
sem_getvalue(&places, &left);
printf("%d\\n", left);`, '2', ['1', '3', '0'], '3, minus one, minus one, plus one.'),
      note('The baker and the seller', shelf, 'Both need the shelf, and each waits for something different: the baker for an empty place, the seller for a bread. So one takes two semaphores, and a lock for the shelf itself. `empty` starts with the number of places, `full` with 0.', table(['Baker', 'Seller'], ['`wait(empty)`', '`wait(full)`'], ['lock, put, unlock', 'lock, take, unlock'], ['`post(full)`', '`post(empty)`'])),
      order('The baker brings one bread.', ['wait(empty): is there still a place?', 'Lock the shelf', 'Put the bread on it', 'Unlock the shelf', 'post(full): one more is there'], 'What one waits for, the other one posts.'),
      pick('The baker does it the other way round: first he locks the shelf, then he waits for an empty place. What happens?', ['When the shelf is full, he waits inside, and the seller never gets in', 'Nothing, the order does not matter', 'It gets faster', 'Breads get lost'], 'Never go to sleep while you hold a lock that the other one needs to wake you up.'),
      note(
        'You do not have to build this',
        'Handing over work is so common that your language has something ready: a **queue** that waits by itself. In {lang}:',
        by({
          java: [raw('java', `import java.util.concurrent.*;
BlockingQueue<String> shelf = new ArrayBlockingQueue<>(2);
Thread baker = new Thread(() -> {
    try {
        for (int i = 1; i <= 3; i++) shelf.put("bread " + i);
        shelf.put("closed");
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
baker.start();
String s;
do {
    s = shelf.take();
    System.out.println(s);
} while (!s.equals("closed"));`, { out: 'bread 1\nbread 2\nbread 3\nclosed' }), '`put` waits when it is full, `take` waits when it is empty.'],
          py: [raw('py', `from queue import Queue
from threading import Thread

shelf = Queue(maxsize=2)

def baker():
    for i in range(1, 4):
        shelf.put(f"bread {i}")
    shelf.put("closed")

Thread(target=baker).start()
while True:
    s = shelf.get()
    print(s)
    if s == "closed":
        break`, { out: 'bread 1\nbread 2\nbread 3\nclosed' }), '`put` waits when it is full, `get` waits when it is empty.'],
          ts: [raw('ts', `const pause = () => new Promise((ok) => setTimeout(ok, 5));

async function* baker() {
  for (let i = 1; i <= 3; i++) {
    await pause();
    yield \`bread \${i}\`;
  }
}
for await (const s of baker()) console.log(s);
console.log("closed");`, { out: 'bread 1\nbread 2\nbread 3\nclosed' }), 'The baker only bakes when somebody asks for the next one. For heavy calculations, there are Workers, and they send messages: the same idea.'],
          go: [raw('go', `shelf := make(chan string, 2)
go func() {
    for i := 1; i <= 3; i++ {
        shelf <- fmt.Sprint("bread ", i)
    }
    close(shelf)
}()
for s := range shelf {
    fmt.Println(s)
}
fmt.Println("closed")`, { out: 'bread 1\nbread 2\nbread 3\nclosed' }), 'A channel is built into the language. The saying of the Go people: do not share memory to talk, talk to share memory.'],
          cs: [raw('cs', `using System.Collections.Concurrent;

var shelf = new BlockingCollection<string>(2);
var baker = new Thread(() =>
{
    for (var i = 1; i <= 3; i++) shelf.Add($"bread {i}");
    shelf.CompleteAdding();
});
baker.Start();
foreach (var s in shelf.GetConsumingEnumerable())
    Console.WriteLine(s);
Console.WriteLine("closed");`, { out: 'bread 1\nbread 2\nbread 3\nclosed' }), '`Add` waits when it is full, the loop waits when it is empty. With async, you would take `Channel<T>`.'],
          php: [raw('php', `$shelf = new SplQueue();
foreach ([1, 2, 3] as $i) {
    $shelf->enqueue("bread $i");
}
while (!$shelf->isEmpty()) {
    echo $shelf->dequeue(), "\\n";
}
echo "closed\\n";`, { out: 'bread 1\nbread 2\nbread 3\nclosed' }), 'That is a queue inside of one request. Between requests, a table in the database or Redis plays the shelf, and a worker takes things out: that is how frameworks send their e-mails.'],
          rust: [raw('rust', `use std::sync::mpsc;
use std::thread;

fn main() {
    let (put, take) = mpsc::sync_channel(2);
    thread::spawn(move || {
        for i in 1..=3 {
            put.send(format!("bread {i}")).unwrap();
        }
    });
    for s in take {
        println!("{s}");
    }
    println!("closed");
}`, { out: 'bread 1\nbread 2\nbread 3\nclosed' }), 'When the baker is done, his end of the channel is dropped, and the loop ends by itself.'],
        }),
      ),
      note(
        'Sleep until it is true',
        'And if you wait for something more complicated? Then you need a **condition variable**:',
        raw('c', `pthread_mutex_lock(&key);
while (count == 0)
    pthread_cond_wait(&news, &key);
count--;
pthread_mutex_unlock(&key);`),
        '`cond_wait` gives the key back, and sleeps. When it wakes up, it has the key again.',
        'Why `while`, and not `if`? Because somebody else may have been faster, and the shelf is empty again. Sometimes you even wake up without any reason. So always look again.',
      ),
      match('What do you take?', { 'Only one may change it': 'Mutex', 'At most ten at a time': 'Semaphore', 'Many read, hardly anybody writes': 'Read-write lock', 'Hand over work': 'Queue', 'Sleep until something is true': 'Condition variable' }, 'If a queue does it, take the queue. It is the hardest one to use wrongly.'),
    ],
    ['Critical section: one at a time, and as short as possible.', 'A lock needs an instruction that looks and sets in one step.', 'Semaphore: `wait` takes one, `post` gives one back.', 'What one waits for, the other one posts.', 'After waking up, look again: `while`, not `if`.'],
    [door, door, pick('Why is it bad to download a file while you hold a lock?', ['Everybody else has to wait for the network', 'The file gets broken', 'Locks are deleted after a second', 'It is forbidden by the kernel'], 'Fetch it first, then lock, put it in, unlock.')],
  ),

  lesson(
    'Deadlock',
    'recognize a deadlock, prevent it, and calculate whether a state is safe',
    [
      note(
        'After you. No, after you!',
        'Ana sends money to Ben, and at the same moment, Ben sends money to Ana. Each of them first locks his own account, then the other one.',
        graph([['a', 'Ana---waits for account 2', 0, 0, 'blue'], ['b', 'Ben---waits for account 1', 1, 1, 'red'], ['x', 'Account 1', 1, 0, 'gold'], ['y', 'Account 2', 0, 1, 'gold']], [['x', 'a'], ['b', 'x', 'wants', 'dash'], ['y', 'b'], ['a', 'y', 'wants', 'dash']], 'A solid arrow: is held by'),
        'A circle. Nobody gives anything back, because everybody still needs one thing. That is a **deadlock**. The program does not crash. It simply does nothing more, forever, and needs no processor time for it.',
      ),
      note(
        'Four things must come together',
        table(['Condition', 'How to break it'], ['**Only one** may have it', 'share it, if it is only read'], ['Everybody **holds one, and wants** another', 'take all at once, or none'], ['Nobody can **take it away**', 'give up after a while, let go, try again'], ['The waiting forms a **circle**', 'everybody takes them in the same order']),
        'Break one of the four, and it can never happen. In programs, the last one is the easiest.',
      ),
      match('Which condition is broken?', { 'Always lock the account with the smaller number first': 'The circle', 'Whoever gets no second key puts the first one back': 'Nobody can take it away', 'All get a copy of the settings to read': 'Only one may have it', 'Ask for both keys at once': 'Hold one, want another' }, 'One is enough. It does not matter which one.'),
      fillraw(
        'Both transfers lock in the same order now: the smaller number first.',
        'c',
        `struct account { int id, pesos; pthread_mutex_t lock; };

void transfer(struct account *a, struct account *b, int n) {
    struct account *one = a->id < b->id ? a : b;
    struct account *two = a->id < b->id ? [[b : a|a : b]];
    pthread_mutex_lock(&one->lock);
    pthread_mutex_lock(&two->lock);
    a->pesos -= n;
    b->pesos += n;
    pthread_mutex_unlock(&[[two->lock|a->id]]);
    pthread_mutex_unlock(&one->lock);
}
struct account ana = {1, 1000}, ben = {2, 1000};
transfer(&ana, &ben, 300);
transfer(&ben, &ana, 100);
printf("%d %d\\n", ana.pesos, ben.pesos);`,
        'Ana to Ben locks 1, then 2. Ben to Ana also locks 1, then 2. The second one has to wait at the first door, with empty hands. So there can be no circle.',
        { out: '800 1200' },
      ),
      note('The philosophers', dinner, 'This riddle is from 1965, again by Dijkstra. In the first rule, everybody is fair and polite, and they starve. It is enough that **one** of them does it the other way round. Or that one chair is taken away.'),
      pick('Five philosophers, and only four may sit at the same time. Why does that help?', ['At least one of them gets both forks', 'Four forks are enough for everybody', 'They eat faster', 'Nobody has to wait anymore'], 'Four people, five forks: somebody has two. He eats, gives them back, and the next one can go on.'),
      note('The careful banker', 'If everybody says beforehand how much he will need at most, you can **calculate**: is there still an order in which all of them can be finished? If yes, the state is **safe**.', bank, 'This is the **banker’s algorithm**. It is beautiful, and hardly ever used: which program knows beforehand what it will need?'),
      order('The bank still has 2,000. Ana has 3,000 and needs 5,000 more. Ben has 2,000 and needs 2,000 more. Carla has 1,000 and needs 4,000 more. Who gets it all, pays back, and in which order?', ['Ben: 2,000 are there. Afterwards the bank has 4,000', 'Carla: 4,000 are there. Afterwards the bank has 5,000', 'Ana: 5,000 are there. Afterwards the bank has 8,000'], 'Who pays back brings what he got now, and what he had before. There is an order, so the state is safe.'),
      note(
        'What happens in real life?',
        list('**Linux and Windows** do nothing at all for your programs. That is called the ostrich algorithm: head into the sand. If a program hangs, you close it', '**Databases** look for circles, and throw one of the two out: “Deadlock found, try restarting transaction”. So your program must be ready to do it again', '**In your code**: always the same order, or `tryLock` with a time limit'),
        careful('With `tryLock`, there is a new danger: both step back, both try again, both step back … like two people in a narrow hallway. That is a **livelock**. Wait for a random moment before you try again.'),
      ),
      sort('Which one is it?', { Deadlock: ['Two threads wait for each other, and nothing happens', 'A thread waits for a key that it has itself in its pocket'], Livelock: ['Both give way to each other again and again, and work a lot for it'], Starvation: ['Important jobs come all the time, and the small one never gets a turn'] }, 'In all three, nothing gets done. But only in a livelock does the fan get loud.'),
      note(
        'A computer on Mars',
        'July 1997: Pathfinder is on Mars, and its computer restarts again and again. An unimportant task (weather) had a lock. A very important one was waiting for it. And a middling one, which needed no lock at all, pushed the unimportant one aside, so it never came to give the lock back. That is **priority inversion**.',
        'After a while, a guard noticed that the important task was late, and restarted everything. The cure was a switch in the system: whoever holds a lock **inherits** the importance of the one who waits for it. They sent the change over 190 million kilometers, and it worked.',
      ),
      pick('What does priority inheritance do?', ['The holder of a lock gets as important as the one who waits for it', 'The most important task may break locks', 'All tasks get the same importance', 'Children are as important as their parents'], 'So he is done quickly, gives the lock back, and becomes unimportant again.'),
    ],
    ['Deadlock: a circle of people who wait for each other.', 'Four conditions. Break one, and it is over.', 'Easiest: always lock in the same order.', 'Safe: there is an order in which all can be finished.', 'Databases throw one out. Be ready to try again.'],
    [pick('What is the easiest way to prevent a deadlock between accounts?', ['Always lock the smaller number first', 'Lock the whole bank', 'Use more threads', 'Restart every night'], 'Locking the whole bank works, too, but then only one transfer runs at a time.'), pick('A program hangs. Its processor time is at 0. What is more likely?', ['A deadlock', 'An endless loop', 'A livelock', 'A fork bomb'], 'All others would keep a core busy.')],
  ),

  lesson(
    'Memory and paging',
    'translate an address by hand, and explain why programs cannot see each other',
    [
      note(
        'The rooms of a program',
        'Every process thinks that it has the whole memory for itself. In it, everything has its place:',
        boxes('From low to high addresses', ['Code', 'the instructions, only to read'], ['Data', 'global variables'], ['Heap', 'objects. Grows upwards'], ['(nothing)', 'a huge empty space'], ['Stack', 'local variables, calls. Grows downwards']),
        shell("grep -E 'heap|stack|bash' /proc/$$/maps | tr -s ' ' | cut -d' ' -f2,6"),
        'So the code may be run, but not changed (`r-x`), and the rest may be changed, but not run (`rw-`). That stops many attacks: what an attacker writes into your memory cannot be started.',
      ),
      match('Where does it live?', { 'The variable i in a function': 'Stack', 'A list that you make with new': 'Heap', 'The translated program': 'Code', 'A constant for the whole program': 'Data' }, 'If a function calls itself without an end, the stack is full at some time. If you make objects without an end, the heap is.'),
      note('The old way: one piece for each', holes, 'Even if enough is free, it is in small pieces between the others. That is **external fragmentation**. “First fit” is quick, and surprisingly good. “Worst fit” sounds clever, and is really the worst.'),
      value('The holes have 100, 500, 200, 300 and 600 KB, in this order. A program needs 212 KB. Best fit: into which hole does it go? Type its size.', 300, 'The smallest one that is big enough. First fit would take the 500, worst fit the 600.'),
      note(
        'The good idea: equal pieces',
        'So one cuts everything into equal pieces: the memory of the program into **pages**, the real one into **frames**, both 4,096 bytes long. Now every page fits into every frame, and they need not even lie next to each other. A list says which one is where: the **page table**.',
        graph([['a', 'Program A---page 0\npage 1', 0, 0, 'blue'], ['b', 'Program B---page 0\npage 1', 0, 1, 'red'], ['m', 'Memory---frame 0: B 1\nframe 1: A 0\nframe 2: free\nframe 3: B 0\nframe 4: A 1', 1, 0.5]], [['a', 'm'], ['b', 'm']]),
        'What is lost now is only the end of the last page: half a page on average. That is **internal fragmentation**.',
      ),
      value('A page has 4,096 bytes. In which page is the address 10,000? (The first page has the number 0.)', 2, '10,000 / 4,096 = 2, rest 1,808. Page 2, byte 1,808.'),
      note(
        'A trick with bits',
        'Nobody has to divide. 4,096 is 2¹², so the last 12 bits are the place in the page, and the bits before them are the number of the page. Hexadecimal, you can even see it:',
        table(['Address', 'Page', 'Place'], ['0x**2**710', '2', '0x710'], ['0x**7F**3A4', '0x7F', '0x3A4']),
        'The processor only replaces the front part, and leaves the back as it is. This is done by a part of it, the **MMU**, for every single access.',
      ),
      value('Page 2 is in frame 7. Where is the address 0x2A08 in the real memory? Type it like this: 0x1234', ['0x7A08', '0x7a08', '7A08', '7a08'], 'The front is exchanged, the last three digits stay.'),
      note(
        'Two problems, two solutions',
        list('**The table is too big.** With 32 bits, there are a million pages, so 4 MB of table for each program. With 64 bits, it would be bigger than the disk. Solution: a table of tables, in four levels. What nobody uses is not there at all', '**It is too slow.** For every access, one would have to look into the memory four times first. Solution: a small, very fast notebook in the processor, the **TLB**. It remembers the last few hundred answers, and nearly always one of them fits'),
        access,
      ),
      prints('c', `int pesos = 100;
if (fork() == 0) {
    pesos = 5;
    exit(0);
}
wait(NULL);
printf("%d\\n", pesos);`, '100', ['5', '105', '95'], 'The same variable at the same address, but in two houses. After `fork`, both first use the same frames. Only when one of them writes, he gets his own copy of this one page: **copy on write**.'),
      note(
        'Do not touch',
        'In the table, there are also a few bits for each page: may one read, write, run it? Does it belong to the kernel? Is it there at all? If somebody does not follow them, the processor rings the bell, and the kernel ends the program:',
        raw('c', `if (fork() == 0) {
    volatile int *p = NULL;
    *p = 5;
    exit(0);
}
int how;
wait(&how);
printf("signal %d\\n", WTERMSIG(how));`, { out: 'signal 11' }),
        '11 is SEGV, the **segmentation fault**. Address 0 is left free on purpose, so that the most common mistake is noticed at once: to follow a pointer that points nowhere.',
        key('Memory protection does not only stop attackers. Most of all, it stops your own mistakes.'),
      ),
      pick('Fifty programs use the same library. How often is its code in the memory?', ['Once. All 50 tables point to the same frames', 'Fifty times', 'Never, it is read from the disk', 'Twice: for the kernel and for the users'], 'It is only read, so everybody may share it. That is why the memory of all programs added up is more than you have.'),
    ],
    ['Code, data, heap, stack: every program has its own rooms.', 'Pages are equally long, so everything fits everywhere.', 'Address = page number + place in the page.', 'The TLB remembers the last answers.', 'Wrong access: segmentation fault, signal 11.'],
    [page, page, average],
  ),

  lesson(
    'Virtual memory',
    'count page faults, choose who has to go, and notice when a computer only shovels',
    [
      note(
        'More than there is',
        'A page does not have to be in the memory at all. If a program touches one that is missing, the processor rings: **page fault**. The kernel fetches it, writes it into the table, and lets the program try again. It does not notice anything, except that it took longer.',
        table(['Kind', 'Why', 'Takes about'], ['**small** (minor)', 'it is there already, only not in my table', '1 µs'], ['**big** (major)', 'it is on the disk', '100 µs']),
        'So a program with 2 GB starts at once: only what is used is loaded. That is **demand paging**.',
      ),
      value('An access takes 100 ns. A page fault takes 100,000 ns. One of 1,000 accesses is a fault. How many ns does an access take on average, roughly? Round to full hundreds.', 200, '100 + 100,000 / 1,000 = 200. One missing page in a thousand, and everything is half as fast. That is why the choice of the page that goes is so important.'),
      note('Who has to go?', swap, 'Nobody can take the best one, because nobody knows the future. But the past is a good hint: what was used a moment ago is usually needed again. Real systems take something like **Clock**, because noting the time for every access would be too expensive. One bit is enough.'),
      value('Three frames, all empty. Pages: 1, 2, 3, 1, 4, 1. The one that was not used for the longest time goes (LRU). How many page faults?', 4, '1✗ 2✗ 3✗ 1✓ 4✗ (2 goes) 1✓. With “first in, first out”, page 1 would have gone, and there would be five.'),
      order('Clock: the hand goes around until it finds somebody. What does it do at each page?', ['Look at the bit: was the page used since I came by last time?', 'Yes: set the bit to 0, it gets a second chance', 'Go on to the next page', 'No: this one goes', 'Put the new page here, and set its bit to 1'], 'If all of them were used, the hand goes around once, and takes the first one after all.'),
      pick('With first in, first out, a certain row has 9 faults in 3 frames, and 10 faults in 4 frames. What do you say?', ['Possible: this is Belady’s anomaly', 'Impossible: more memory is always better', 'The memory is broken', 'Then 5 frames have 11'], 'László Bélády found it in 1969. It cannot happen with LRU: there, what fits into 3 frames is always among the 4.'),
      note(
        'The day when everything stands still',
        crowd,
        'Every program needs a certain set of pages to work with, its **working set**. If not everybody has room for his own, they steal pages from each other all the time. The disk works at full speed, the processor waits, and nothing gets done: **thrashing**.',
      ),
      sort('The computer is thrashing. What helps?', { Helps: ['Close a few programs', 'Buy more memory', 'Let fewer programs run at the same time'], 'Does not': ['A faster processor', 'Start one more program that looks for the reason', 'Give everybody a higher priority'] }, 'The processor is bored already. It is waiting for pages.'),
      note(
        'Is my memory full?',
        shell('free -h'),
        'Do not look at **free**, but at **available**. The kernel uses everything that lies around as a **cache** for files (`buff/cache`). If a program needs it, the cache makes room at once. Free memory is wasted memory.',
        'And **Swap** is the place on the disk for pages that have to go. That a little is used means nothing. It is bad if pages go in and out all the time.',
      ),
      pick('`free` says: total 16 GB, free 0.4 GB, available 11 GB. What do you do?', ['Nothing, everything is fine', 'Buy memory', 'Restart the server', 'Kill the biggest program'], 'The kernel has put 11 GB of files into the memory, because nobody else wanted it.'),
      note(
        'When really nothing is left',
        'Linux gives out more memory than it has, and hopes that not everybody comes at once, like a bank. If they do, somebody has to go: the **OOM killer** chooses a program that needs a lot, and ends it.',
        shell("sudo dmesg | grep -i 'out of memory'", { kernel: ['Out of memory: Killed process 1871 (java)'] }),
        'If your server program disappears at night without a word, look here first. And a phone? It does not swap to its storage, because that would wear out. It squeezes old pages together, and then it closes apps in the background. That is why some of them start anew when you come back.',
      ),
      prints('c', `int *pesos = mmap(NULL, 4096,
    PROT_READ | PROT_WRITE,
    MAP_SHARED | MAP_ANONYMOUS, -1, 0);
*pesos = 100;
if (fork() == 0) {
    *pesos = 5;
    exit(0);
}
wait(NULL);
printf("%d\\n", *pesos);`, '5', ['100', '105', '95'], 'This time, the page is shared on purpose (`MAP_SHARED`): both tables point to the same frame. That is the fastest way to exchange data between processes, and you need a lock again.'),
      match('What is it called?', { 'The page is not there': 'Page fault', 'Only load what is needed': 'Demand paging', 'All pages that a program needs right now': 'Working set', 'Only fetching pages, no work': 'Thrashing', 'A copy only when somebody writes': 'Copy on write' }, 'Five words, and you can read every article about memory.'),
    ],
    ['A missing page is fetched, and the program notices nothing.', 'One fault in a thousand accesses makes everything half as fast.', 'LRU: what was not used for the longest time goes.', 'Thrashing: too many programs, everybody waits for pages.', 'Look at “available”, not at “free”.'],
    [faults, faults, pick('Which number shows that memory is short?', ['Pages go to swap and back all the time', '“free” is small', '“buff/cache” is big', '100 MB in swap for weeks'], 'The others are signs of a kernel that does its work.')],
  ),
];
