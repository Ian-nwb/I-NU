/** Platform Technologies: what an operating system does while nobody is looking. */
import { person } from '../three/looks.ts';
import { timeline } from './draw.ts';
import { boxes, careful, fillraw, flow, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, row, sort, steps, subject, table, value, type Maker } from './types.ts';
import more from './more/plt.ts';

const waiting: Maker = (r) => {
  const t = [int(r, 2, 9), int(r, 1, 8), int(r, 1, 8)];
  return value(`Three processes arrive together and need ${t.join(', ')} ms. They run in this order. How many ms does the third one wait?`, t[0]! + t[1]!, `It waits for the two before it: ${t[0]} + ${t[1]} = ${t[0]! + t[1]!}.`);
};
const average: Maker = (r) => {
  const a = one(r, [[6, 3, 3], [2, 4, 9], [3, 6, 1], [9, 3, 5], [4, 1, 7], [1, 7, 2]]);
  const w = a[0]! + a[0]! + a[1]!;
  return value(`Three processes arrive together and need ${a.join(', ')} ms, first come, first served. What is the average waiting time in ms?`, w / 3, `The first waits 0, the second ${a[0]}, the third ${a[0]! + a[1]!}. Together ${w}, divided by 3 is ${w / 3}.`);
};
const page: Maker = (r) => {
  const [p, o] = [int(r, 0, 3), int(r, 1, 99)];
  const frames = one(r, [[5, 2, 7, 1], [3, 8, 0, 6], [9, 4, 2, 7]]);
  return value(`Pages have 100 bytes. The page table says: 0 → ${frames[0]}, 1 → ${frames[1]}, 2 → ${frames[2]}, 3 → ${frames[3]}. Where in the real memory is address ${p * 100 + o}?`, frames[p]! * 100 + o, `Page ${p}, and place ${o} in it. Page ${p} lies in frame ${frames[p]}: ${frames[p]! * 100} + ${o} = ${frames[p]! * 100 + o}.`);
};
const RIGHTS = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
const mode: Maker = (r) => {
  const n = one(r, [[7, 5, 5], [6, 4, 4], [7, 0, 0], [6, 0, 0], [6, 6, 4], [7, 5, 0], [6, 4, 0], [4, 4, 4]]);
  return value(`Which number belongs to \`${n.map((x) => RIGHTS[x]).join('')}\`?`, n.join(''), `Read 4, write 2, execute 1: ${n.map((x) => `${RIGHTS[x]} is ${x}`).join(', ')}.`);
};

export default subject(
  'plt',
  {
    look: person('#e3ae86', '#8a8f9f', 'tito', 'flannel', '#7a1526', ['beard', 'glasses'], 2),
    name: 'Sir Linus Bintana',
    about: 'Has not touched a mouse since 2004. Opens windows only to let fresh air in.',
    hello: 'You press a button and a program starts. Between the button and the program there is a whole city at work. I will show you around. Bring good shoes, and a terminal.',
  },
  [
    lesson(
      'The one who runs the house',
      'say what an operating system does, and why programs cannot do it themselves',
      [
        note(
          'A house without a landlady',
          'Imagine a boarding house with 200 tenants, one kitchen and one bathroom, and nobody who is in charge. That is a computer without an **operating system**. 200 programs, one processor, one memory, one screen, and everybody wants everything right now.',
          'The operating system is the landlady. She has four jobs:',
          list('**Share**: who gets the processor, the memory, the disk, and for how long', '**Protect**: nobody goes into the room of somebody else', '**Hide**: “save this file” works the same way on an SSD, a USB stick or a network', '**Be there first**: start everything, and clean up when somebody crashes'),
        ),
        sort('Who does it?', { 'The operating system': ['Decide which program runs next', 'Give memory to a program', 'Ask for the password at login'], 'The program itself': ['Check the spelling', 'Draw the graph in a spreadsheet', 'Calculate the highscore'] }, 'Everything that concerns **all** programs belongs to the landlady.'),
        note(
          'The kernel',
          'The innermost part is called the **kernel**. It is always in memory, and it may do everything. Normal programs may not. The processor itself knows two modes:',
          table(['', 'Kernel mode', 'User mode'], ['Who', 'kernel, drivers', 'your programs'], ['May touch the hardware', 'yes', 'no'], ['If it crashes', 'blue screen, everything is gone', 'one window closes']),
          'If a program tries something forbidden, the processor stops it and calls the kernel. The kernel ends the program. You know the message: “… has stopped working”.',
        ),
        pick('A game has a bug and writes into memory that does not belong to it. What happens?', ['The operating system ends the game, everything else goes on', 'The computer explodes', 'All programs crash', 'Nothing, that is allowed'], 'Thirty years ago the whole computer really crashed. Protection was a long way.'),
        note(
          'Please open the door',
          'How does a program save a file, if it may not touch the disk? It **asks**. This is called a **system call**.',
          graph([['a', 'Your program: “save this”', 0, 0, 'gold'], ['l', 'Library of the language', 0, 1], ['k', 'Kernel: may this user write here?', 0, 2, 'blue'], ['d', 'Driver, then the disk', 0, 3, 'red']], [['a', 'l'], ['l', 'k', 'system call'], ['k', 'd']]),
          'Linux has about 400 of these calls: open, read, write, start a process, wait, send. Everything that any program does with the outside world goes through them. The `strace` command shows them live, and that is quite a sight.',
        ),
        order('Your program writes a line into a file. What happens?', ['The program calls the write function of its language', 'The library makes a system call', 'The kernel checks the rights', 'The driver talks to the disk', 'The program goes on'], 'And all this for “Hello”. It takes some millionths of a second.'),
        note(
          'Who is who',
          table(['System', 'Kernel', 'Where'], ['Windows 11', 'Windows NT', 'offices, laptops, games'], ['Ubuntu, Fedora …', 'Linux', 'servers, the cloud'], ['Android', 'Linux, too', 'most phones'], ['macOS, iOS', 'XNU, from the Unix family', 'Apple'], ['FreeRTOS', 'its own', 'washing machines, sensors']),
          'Unix was written in 1969 at Bell Labs. Its ideas are in nearly everything today: small tools, everything is a file, a tree of folders. Linux came in 1991 from a student in Helsinki, “just a hobby”, as he wrote.',
        ),
        match('Which system is probably running there?', { 'Web server of an online shop': 'Linux', 'Cashier’s PC with Excel': 'Windows', 'Cheap phone': 'Android', 'Pacemaker': 'a real-time system' }, 'The last one must never think “just a moment, I am installing updates”.'),
        pick('Android and Ubuntu look completely different. What do they have in common?', ['The kernel: Linux', 'The company', 'The start menu', 'Nothing'], 'The same landlady in two very different houses.'),
      ],
      ['An operating system shares, protects, hides, and is there first.', 'The kernel may do everything, programs only ask: system calls.', 'A crash in user mode closes a window, a crash in kernel mode closes everything.', 'Linux runs on servers and in Android, Windows in offices.'],
      [
        pick('What is a system call?', ['A program asks the kernel for something', 'A phone call to support', 'A call between two programs', 'An error message'], 'Files, network, memory, new processes: all of it only by asking.'),
        pick('Why may normal programs not talk to the disk directly?', ['Otherwise they could read and destroy the files of others', 'The disk is too fast', 'It is too complicated', 'They may'], 'The kernel stands in between and checks the rights.'),
      ],
    ),

    lesson(
      'Processes',
      'explain what a running program is, and what it does when it seems to do nothing',
      [
        note(
          'The recipe and the cooking',
          'A **program** is a file on the disk. A recipe. A **process** is the program while it runs: somebody stands in the kitchen and cooks. The same recipe can be cooked three times at the same time, and each one has its own pot.',
          boxes('What the system knows about a process', ['PID', '4711, its number'], ['State', 'waiting'], ['Memory', '180 MB of its own'], ['Open files', 'notes.txt'], ['Owner', 'ana']),
          'Open a browser with ten tabs, and you will find more than ten processes. If one tab crashes, the others live on. That was the reason.',
        ),
        value('You open the calculator twice. How many programs, and how many processes? Type the number of processes.', 2, 'One file on the disk, two running processes.'),
        note(
          'What are they doing?',
          'Look into the Task Manager: 250 processes, and the processor is at 3%. How? Nearly all of them are **waiting**. For a key, for the network, for the disk.',
          graph([['n', 'New', 0, 0, 'round'], ['r', 'Ready', 1, 1, 'gold'], ['u', 'Running', 2, 2, 'blue'], ['w', 'Waiting', 0, 2, 'red'], ['e', 'Ended', 2, 3, 'round']], [['n', 'r'], ['r', 'u', '', 'both'], ['u', 'w'], ['w', 'r'], ['u', 'e']], 'The life of a process'),
          list('**Ready**: could go on, but the processor is busy', '**Running**: right now it is my turn', '**Waiting**: something has to happen first'),
        ),
        sort('In which state is it?', { Waiting: ['A chat app without new messages', 'A program that waits for the user to type', 'A download that waits for the next packet'], 'Ready or running': ['A video that is being converted', 'A game that calculates the next picture'] }, 'Waiting costs nothing. That is why 250 processes are no problem.'),
        note(
          'A family tree',
          'Every process was started by another one, its **parent**. When you open a terminal and type `ls`, the terminal is the parent. At the very top stands the first process, with the number 1. On most Linux systems it is called `systemd`.',
          raw('sh', `ps aux          # all processes
pstree          # as a family tree
top             # live, the hungry ones first
kill 4711       # please stop
kill -9 4711    # stop. Now.`),
          'With `kill` the process may still save and say goodbye. With `-9` the floor is pulled out from under it. So first the friendly way.',
        ),
        pick('A program hangs. What do you try first?', ['`kill 4711`, and wait a moment', '`kill -9 4711`', 'Pull the plug', 'Format the disk'], 'If it still can, it saves its data. -9 is for those who do not listen anymore.'),
        note(
          'How do processes talk?',
          'Their memory is separated. If they want to talk, they need the landlady again:',
          table(['Way', 'Like', 'Example'], ['Pipe', 'a tube from one to the next', '`cat log | grep error`'], ['Socket', 'a phone line, also to other computers', 'browser and web server'], ['Shared memory', 'a common whiteboard', 'two parts of a game'], ['Signal', 'a tap on the shoulder', 'Ctrl + C']),
        ),
        match('Which way?', { 'The output of one command goes into the next': 'pipe', 'Your app talks to a server in Singapore': 'socket', 'You press Ctrl + C': 'signal' }, 'You use all three every day, only without the names.'),
        pick('The parent process ends, but its child is still running. What happens to the child?', ['It is adopted by another process, mostly number 1', 'It dies at once', 'It becomes the parent', 'The computer restarts'], 'It is really called an orphan. And a child that has ended, but whose parent has not looked at the result yet, is called a zombie. Computer scientists need more sunlight.'),
      ],
      ['Program: a file. Process: a program that is running.', 'Ready, running, waiting. Most of them wait.', 'Every process has a number, an owner and a parent.', 'First ask it to stop, then force it.'],
      [
        pick('What is the difference between a program and a process?', ['A process is a program that is running', 'There is none', 'A program is bigger', 'A process is always hidden'], 'Recipe and cooking.'),
        pick('A process waits for the disk. In which state is it?', ['Waiting', 'Running', 'Ready', 'Ended'], 'When the data arrives, it becomes ready, not running. It still has to wait for its turn.'),
      ],
    ),

    lesson(
      'Threads, and whose turn it is',
      'calculate who waits how long, and why everything seems to run at the same time',
      [
        note(
          'Threads',
          'A process can do several things at once. Each of these lines of work is a **thread**. Different processes have separate memory. The threads of one process **share** it, like cooks in the same kitchen.',
          table(['', 'Process', 'Thread'], ['Memory', 'its own', 'shared'], ['Start', 'expensive', 'cheap'], ['One crashes', 'the others live on', 'all of them die']),
          'A music app: one thread plays, one loads the next song, one draws the screen. If there was only one, the music would stop every time you scroll.',
        ),
        pick('An app freezes while it downloads a file. What did the programmer do wrong?', ['He downloads in the same thread that draws the screen', 'He used too many threads', 'The file is too big', 'The phone is too old'], 'As long as this thread waits, nobody draws and nobody notices your finger. On Android you even get the message “App is not responding”.'),
        note(
          'One processor, many wishes',
          'With 8 cores, 8 threads can run at the same moment. But hundreds want to. So each one gets the core for a few milliseconds, then it is the next one’s turn. That is so fast that it looks like “at the same time”. Like a teacher who grades 40 papers a little bit each, very quickly.',
          'Who decides? The **scheduler**. And how it decides makes a difference:',
        ),
        note(
          'First come, first served',
          'Three processes arrive: A needs 8 ms, B needs 2, C needs 2.',
          timeline([['in order', [[0, 8, 'A', 'r'], [8, 10, 'B'], [10, 12, 'C', 'g']]], ['short first', [[0, 2, 'B'], [2, 4, 'C', 'g'], [4, 12, 'A', 'r']]]], 12, { step: 2, left: 74, cap: 'The same work, in two orders' }),
          'In the first line, B waits 8 and C waits 10. On average (0 + 8 + 10) / 3 = **6**. In the second line, B waits 0, C waits 2, A waits 4: on average **2**.',
          'You know this from the supermarket: one full cart in front of you, and you have a bottle of water.',
        ),
        value('First come, first served: A needs 5 ms, B needs 3, C needs 4. How many ms does C wait?', 8, '5 + 3 = 8.'),
        note(
          'Taking turns',
          '“Shortest first” has two problems. Nobody knows in advance how long something takes. And if short ones keep coming, the long one waits forever. That is called **starvation**.',
          'So real systems take turns: **round robin**. Everybody gets a slice of time, for example 2 ms, then goes to the back of the line.',
          timeline([['slices of 2', [[0, 2, 'A', 'r'], [2, 4, 'B'], [4, 6, 'C', 'g'], [6, 8, 'A', 'r'], [8, 10, 'A', 'r'], [10, 12, 'A', 'r']]]], 12, { step: 2, left: 74 }),
          'B is done after 4 ms, although A came first and is long. The slices must not be too small: every switch costs some time as well.',
        ),
        order('Round robin with slices of 2 ms. A needs 4, B needs 2, C needs 4. Who runs when?', ['A', 'B', 'C', 'A again', 'C again'], 'After the first round, B is finished. A and C still need 2 each.'),
        note(
          'And in real life',
          'Linux, Windows and Android mix all of this. They give a bonus to those who **wait** a lot, because that is mostly somebody with a keyboard. A program that calculates for hours gets less priority. So the mouse stays smooth, although a video is being converted.',
          raw('sh', `nice -n 10 ./convert.sh      # I am polite, let others go first
renice 5 -p 4711             # change it later`),
          'The bigger the number, the **nicer** the process, and the less it gets. That is what happens to nice people.',
        ),
        match('Which rule?', { 'Bank with one window': 'first come, first served', 'Every kid gets the ball for one minute': 'round robin', 'Emergency room': 'priority', 'Express lane, up to 5 items': 'shortest first' }, 'All of them are in operating systems. There is no best one, only the right one.'),
      ],
      ['Threads of one process share its memory.', 'Never wait in the thread that draws the screen.', 'Short ones first: the smallest average waiting time, but long ones may starve.', 'Round robin: a slice for everybody.', 'Those who wait a lot get priority. That keeps the mouse smooth.'],
      [waiting, average, average, pick('What do threads of the same process share?', ['Their memory', 'Nothing', 'Their PID with all others', 'The screen of the neighbor'], 'That makes them fast, and dangerous. Next class.')],
    ),

    lesson(
      'When two want the same thing',
      'find a race condition, and get out of a deadlock',
      [
        note(
          'The last 1,000 pesos',
          'An account holds 1,000 pesos. At the same moment, Ana withdraws 800 in Manila and her brother 800 in Cebu. Two threads run the same code:',
          raw('txt', `Ana                 brother
read: 1000
                    read: 1000
enough? yes
                    enough? yes
write 200
                    write 200`),
          'Both get 800, and there are still 200 left. The bank has lost 800 pesos. Each of them did everything right, on its own. This is called a **race condition**: the result depends on who is faster.',
          careful('The mean part: when you test it, it works. A thousand times. It goes wrong on payday, when everybody comes at once.'),
        ),
        pick('Why do you hardly ever find a race condition by testing?', ['It only happens if two are there at exactly the wrong moment', 'It is not a real mistake', 'Tests are too slow', 'It only happens on Linux'], 'On your laptop you are alone. In production you are never alone.'),
        note(
          'The key to the bathroom',
          'The part from “read” to “write” must not be interrupted. It is called a **critical section**. And we do it like in a boarding house: there is one key. Whoever has it goes in and locks. Everybody else waits.',
          raw('py', `import threading

lock = threading.Lock()
balance = 1000

def withdraw(amount):
    global balance
    with lock:                     # take the key, or wait
        if balance >= amount:
            balance -= amount
            return True
        return False               # the key is given back here

print(withdraw(800), withdraw(800), balance)`, { out: 'True False 200' }),
          'It is called a **lock** or a **mutex**. If up to three may go in, it is a **semaphore**, like a parking lot with a counter.',
        ),
        order('Two threads want to change the same number, with a lock.', ['Take the lock, or wait for it', 'Read the number', 'Calculate and write', 'Give the lock back', 'The next one may go'], 'If you give it back too early, you can leave it out completely.'),
        sort('Does it need a lock?', { 'Yes': ['Two threads count up the same counter', 'Two users book the last seat', 'Two programs write into the same file'], No: ['Ten threads only read the same list', 'Each thread works with its own data'] }, 'Danger exists only if **several** use the same thing and **at least one** of them changes it.'),
        note(
          'Nobody moves anymore',
          'Two people meet in a narrow street, each with a car. A waits for B to go back, B waits for A. Forever. In computers: thread 1 has lock X and wants Y. Thread 2 has lock Y and wants X.',
          graph([['a', 'Thread 1', 0, 0, 'blue'], ['x', 'Lock X', 1, 0, 'gold'], ['y', 'Lock Y', 0, 1, 'gold'], ['b', 'Thread 2', 1, 1, 'blue']], [['x', 'a'], ['a', 'y'], ['y', 'b'], ['b', 'x']], 'A circle: everybody waits for the next one'),
          'That is a **deadlock**. No error message, no crash. It just stands still.',
        ),
        pick('What helps against a deadlock?', ['Everybody takes the locks in the same order', 'More locks', 'A faster processor', 'Waiting longer'], 'If both take X first and then Y, the second one already waits at X, and the first one can finish. No circle.'),
        note(
          'All four have to come together',
          'A deadlock needs four things at the same time. Remove one, and it cannot happen:',
          table(['Condition', 'Remove it by'], ['Only one can have it', 'copies, or only reading'], ['I hold one and want another', 'take all at once, or none'], ['Nobody can take it away', 'give up after some time'], ['A circle', 'always the same order']),
          'Databases do the third one: they notice the circle and throw one of the two out. “Deadlock found, try again.” That is normal, and your program has to be able to try again.',
        ),
        match('What is it?', { 'Result depends on who is faster': 'race condition', 'Everybody waits for everybody': 'deadlock', 'One never gets a turn': 'starvation', 'Only one may enter': 'lock' }, 'Four words that you will need in every job with more than one user.'),
        value('A lock is held for 2 ms. 50 threads want it at the same moment. How many ms does the last one wait?', 98, '49 others go first: 49 × 2 = 98. So keep locked parts short.'),
      ],
      ['Race condition: the result depends on who is faster.', 'A lock lets only one into the critical part.', 'Danger only if several use it and at least one changes it.', 'Deadlock: a circle of waiting. Always take locks in the same order.', 'Keep locked parts short.'],
      [
        pick('Ten threads read a list that never changes. Do you need a lock?', ['No', 'Yes, ten', 'Yes, one', 'Only at night'], 'Reading alone hurts nobody.'),
        pick('What is a deadlock?', ['Threads wait for each other in a circle', 'A crashed program', 'A forgotten password', 'A full disk'], 'And nobody will ever let go.'),
      ],
    ),

    lesson(
      'Memory and pages',
      'explain why every program thinks it is alone, and what happens when the RAM is full',
      [
        note(
          'A beautiful lie',
          'Every process believes that it has the whole memory for itself, beginning at address 0. All 250 of them. That cannot be true, and it is not. The operating system and the processor lie to all of them, and it works perfectly. It is called **virtual memory**.',
          'The memory is cut into pieces of equal size, mostly 4 KB. A piece of the program is called a **page**, a place in the real memory a **frame**. For every process there is a table: which page lies in which frame?',
          table(['Page of the browser', 'Frame in the RAM'], ['0', '5'], ['1', '2'], ['2', 'not there, on the disk'], ['3', '7']),
        ),
        note(
          'Finding an address',
          'To keep it easy, let us say a page has 100 bytes. The program wants address **137**.',
          steps('137 is on page **1**, at place **37**', 'The table says: page 1 lies in frame 2', 'So the real address is **237**'),
          'The processor does this for **every** access, billions of times per second. For that it has a small, very fast notebook with the last translations, the TLB.',
        ),
        value('The same table: page 0 is in frame 5, page 1 in frame 2, page 3 in frame 7. Where is address 342?', 742, 'Page 3, place 42. Frame 7: 742.'),
        pick('Two programs both write to address 500. Do they overwrite each other?', ['No, each one has a table of its own', 'Yes', 'Only if they have the same owner', 'Only in the RAM'], 'The same number, two different places. That is the protection from the first class, and here you see how it works.'),
        note(
          'When something is missing',
          'Page 2 is not in the RAM. The program wants it anyway. Then:',
          flow(['start', 'Access to page 2'], ['do', 'The processor finds: not there. Page fault!'], ['do', 'The kernel stops the program'], ['do', 'It loads the page from the disk into a free frame'], ['do', 'It updates the table'], ['start', 'The program goes on, and has noticed nothing']),
          'So a program can be bigger than the RAM. But remember how long the disk takes: thousands of times as long. If it happens all the time, the computer only shovels pages back and forth and does no work anymore. That is called **thrashing**, and you hear it.',
        ),
        order('A page fault. What happens?', ['The program asks for an address', 'The page is not in the RAM', 'The kernel fetches it from the disk', 'The table is changed', 'The same instruction runs again'], 'The program does not know that it has just slept for an eternity.'),
        note(
          'Who has to go?',
          'The RAM is full and a new page comes in. Which one is thrown out? Best would be the one that is not needed for the longest time. But nobody can see the future. So one looks at the past: throw out the one that has not been used for the longest time, **LRU**, least recently used.',
          row('3 places. Used last: B, C, A. Now D comes in', ['A', 'B', 'C'], [1]),
          'B goes, because it has rested the longest. The browser does the same with tabs, and you with your closet.',
        ),
        value('Three frames, LRU. Pages are used in this order: 1, 2, 3, 1, 4. Which page is thrown out when 4 comes in?', 2, 'The 1 was used again just now. Of 2 and 3, the 2 has not been used for longer.'),
        note(
          'Out of memory',
          'If RAM and swap are both full, Linux gets serious: the **OOM killer** chooses a process and ends it. Mostly the biggest one. On a server that is mostly the database. You will learn to love this line in the log:',
          raw('txt', 'Out of memory:\nKilled process 4711 (mysqld)'),
          list('Look who needs how much: `free -h`, `top`', 'A program that needs more and more and gives nothing back has a **memory leak**', 'On a phone, apps in the background are closed all the time for this reason. So apps have to save their state'),
        ),
        pick('A server needs 200 MB more every day, although it has the same number of users. After two weeks it crashes. What is it?', ['A memory leak', 'Thrashing', 'A deadlock', 'A virus'], 'Something is collected and never given back: a list that only grows, a connection that is never closed.'),
      ],
      ['Every process has addresses of its own. A table translates pages into frames.', 'Page fault: the page is fetched from the disk.', 'Too many page faults: thrashing.', 'LRU throws out what has rested the longest.', 'Memory that only grows is a leak.'],
      [page, page, pick('What is a page fault?', ['A page that is needed is not in the RAM', 'A broken page on a website', 'A mistake in the book', 'A full disk'], 'Normal, and expensive.')],
    ),

    lesson(
      'Files and folders',
      'explain what a file really is, and find your way around in the tree',
      [
        note(
          'A file is not its name',
          'On a Linux disk, a file consists of three things that are stored in different places:',
          table(['Part', 'What is in it'], ['**Name**', 'stands in the folder. A folder is only a list: name → number'], ['**Inode**', 'has that number: owner, rights, size, dates, and where the blocks are'], ['**Blocks**', 'the content, cut into pieces of 4 KB']),
          'That explains a lot. Renaming a film with 10 GB takes no time at all: only the name in the list changes. And one file can have two names, a **hard link**.',
          raw('sh', `echo "hello" > a.txt
ln a.txt b.txt        # a second name for the same file
rm a.txt
cat b.txt`, { out: 'hello' }),
          'The file is only gone when its last name is gone.',
        ),
        pick('You move a file with 10 GB into another folder on the same disk. It takes a blink. Why?', ['Only the entry in the folder changes', 'The disk is very fast', 'It is copied in the background', 'The file was empty'], 'To another **disk** it takes minutes, because then the blocks really have to move.'),
        note(
          'One tree',
          'You know it from Year 1: in Linux everything hangs in one tree, and it begins at `/`.',
          table(['Folder', 'What is in it'], ['`/home`', 'the folders of the people'], ['`/etc`', 'settings, as text files'], ['`/var/log`', 'what has happened'], ['`/usr/bin`', 'programs'], ['`/tmp`', 'rubbish, may be gone tomorrow'], ['`/dev`', 'devices, as files'], ['`/proc`', 'the running system, as files']),
          '**Everything is a file.** Also the disk, `/dev/sda`. Also a process: in `/proc/4711/` you can read what process 4711 is doing. So the same simple tools work for everything.',
        ),
        match('Where do you look?', { 'Why did the server not start last night?': '/var/log', 'Change the name of the computer': '/etc', 'My photos': '/home/ana', 'How much memory is free?': '/proc/meminfo' }, 'The command `free` does nothing else than read this file and make it pretty.'),
        note(
          'Ways to a file',
          table(['Path', 'Means'], ['`/home/ana/a.txt`', 'absolute, from the root'], ['`docs/a.txt`', 'relative, from here'], ['`../a.txt`', 'one folder up'], ['`./run.sh`', 'here'], ['`~/a.txt`', 'in my home']),
          'Names that begin with a dot are **hidden**: `.git`, `.env`, `.bashrc`. `ls -a` shows them. That is no protection, only politeness.',
        ),
        value('You are in `/home/ana/docs/2026`. You type `cd ../..`. In which folder are you now? Write the whole path.', ['/home/ana', '/home/ana/'], 'Two up: from 2026 to docs, from docs to ana.'),
        note(
          'When the power goes out in the middle',
          'Moving a file means changing two folders. What if the power goes out after the first one? Old systems had to check the whole disk after every crash, for an hour.',
          'Modern ones keep a **journal**: first they write down what they are **going** to do, then they do it, then they cross it out. After a crash they look into the journal and finish what was open. NTFS, ext4 and APFS all do that. Databases, too, and you will meet the idea again there.',
        ),
        order('Writing with a journal.', ['Write the plan into the journal', 'Change the real data', 'Cross out the entry'], 'If the power goes out after the first step, the plan is repeated. Before that, nothing has happened at all.'),
        pick('`df -h` says the disk is full, but you only find 5 GB of files on 100 GB. What is a common reason?', ['A deleted log file is still open in a running program', 'The disk is shrinking', 'The files are too small', 'A wrong password'], 'The name is gone, but the program still holds it. The blocks are only free when it lets go. Restart the program, and 95 GB are back.'),
        sort('Fast or slow?', { 'A blink': ['Rename a film', 'Move a file on the same disk', 'Make a hard link'], 'Takes time': ['Copy a film', 'Move a film to a USB stick'] }, 'Do only names move, or also the contents?'),
      ],
      ['Name in the folder, details in the inode, content in blocks.', 'Everything hangs in one tree, and everything is a file.', '`..` is one up, `~` is home, `/` at the beginning means from the root.', 'The journal saves you after a power failure.'],
      [
        pick('Where are log files on Linux, normally?', ['/var/log', '/etc', '/home', '/dev'], 'The first place to look when something is broken.'),
        pick('What is `../notes.txt`?', ['The file in the folder above', 'A hidden file', 'A deleted file', 'The file in the root'], 'Two dots: one up.'),
      ],
    ),

    lesson(
      'Who may do what',
      'read rwxr-xr-x, set rights with numbers, and use sudo without fear',
      [
        note(
          'Three groups, three rights',
          'In Linux every file belongs to a **user** and a **group**. And there are three rights, for three kinds of people.',
          raw('txt', `-rwxr-x---  ana  teachers  report.sh
 |  |  |
 |  |  \`- all others: nothing
 |  \`---- group teachers: read, execute
 \`------- owner ana: read, write, execute`),
          table(['Letter', 'For a file', 'For a folder'], ['**r** read', 'look inside', 'list what is in it'], ['**w** write', 'change it', 'create and delete in it'], ['**x** execute', 'start it', 'go into it']),
          'The first sign says what it is: `-` a file, `d` a folder, `l` a link.',
        ),
        pick('`-rw-r--r--`. What may a stranger do with it?', ['Read it', 'Read and change it', 'Nothing', 'Start it'], 'The last three letters are for all others: r, and nothing else.'),
        note(
          'In numbers',
          'Each right has a value: **r = 4, w = 2, x = 1**. Add them up for each of the three groups.',
          table(['Rights', 'Numbers', 'Typical for'], ['rwxr-xr-x', '755', 'programs, folders'], ['rw-r--r--', '644', 'normal files'], ['rw-------', '600', 'private keys, passwords'], ['rwxrwxrwx', '777', 'a mistake']),
          raw('sh', `touch run.sh
chmod 755 run.sh
stat -c "%A" run.sh
chmod g-x,o-rx run.sh     # with letters: take away from group and others
stat -c "%A %a" run.sh`, { out: '-rwxr-xr-x\n-rwxr----- 740' }),
        ),
        value('Which number is `rw-r-----`?', '640', 'rw- is 4 + 2 = 6, r-- is 4, --- is 0.'),
        wrongShortcut(),
        note(
          'Root',
          'One user may do everything: **root**, with the number 0. No question, no “are you sure?”. Nobody logs in as root for daily work. You use `sudo` for one single command:',
          raw('sh', `sudo apt install nginx     # as root, only this one command
sudo -u ben whoami         # as somebody else
sudo -l                    # what am I allowed to do?`),
          'Everything you do with it is written into a log. This protects you, too: “It was not me”, and you can prove it.',
          careful('A command from the internet that begins with sudo and that you do not understand? Do not run it. It is like giving a stranger the keys to your house because he said it is about the internet.'),
        ),
        pick('Why does a web server not run as root?', ['If somebody breaks in, they only have the rights of the web server', 'It would be slower', 'Root has no internet', 'It does not matter'], '**As few rights as possible.** This principle comes up in every subject about security.'),
        note(
          'Groups',
          'Five teachers need the same folder. Do not give out the rights five times, and certainly not to everybody. Make a group:',
          raw('sh', `sudo groupadd teachers
sudo usermod -aG teachers ana        # -a: add. Without it, all other groups are gone
sudo chown -R root:teachers /srv/grades
sudo chmod -R 770 /srv/grades`),
          'If a sixth teacher comes, it is one command. If one leaves, also one.',
        ),
        order('A folder that only the group `web` may use.', ['Create the group', 'Add the users to it', 'Give the folder to the group with chown', 'Set the rights with chmod 770', 'Test it with a user of the group, and with one who is not in it'], 'The second test is the more important one. That it works for friends is easy.'),
        match('What helps?', { '“Permission denied” when starting my own script': 'chmod +x', 'The file belongs to root, but it should be mine': 'chown', 'Install a program': 'sudo', 'Which user am I?': 'whoami' }, 'With these four you solve nearly every “Permission denied” of the first year.'),
      ],
      ['Owner, group, others. Read 4, write 2, execute 1.', '755 for programs, 644 for files, 600 for secrets.', '777 is never the solution.', 'sudo for one command, never root for the whole day.', 'As few rights as possible.'],
      [mode, mode, pick('What does x mean for a folder?', ['You may go into it', 'You may delete it', 'It can be started', 'It is hidden'], 'With r alone you see the names, but you get no further.')],
    ),

    lesson(
      'The command line',
      'move around, look into files, and never be afraid of a black window again',
      [
        note(
          'Why typing?',
          'Clicking is nice for one file. For 500 files, or for a server without a screen, or for something that should happen every night at three, you need words. A command can be written down, repeated, sent to somebody, and put into a script.',
          raw('sh', 'command -options what', { file: 'how a line is built' }),
          raw('sh', `mkdir -p school/2026
cd school/2026
pwd | tail -c 12
touch a.txt b.txt
ls`, { out: 'school/2026\na.txt\nb.txt' }),
        ),
        note(
          'The first dozen',
          table(['Command', 'Does'], ['`pwd`', 'where am I?'], ['`ls -la`', 'what is here? With details, and the hidden ones'], ['`cd docs`', 'go into docs. Only `cd`: go home'], ['`mkdir x`', 'make a folder'], ['`cp a b`', 'copy. Folders with `-r`'], ['`mv a b`', 'move, and also rename'], ['`rm a`', 'delete. No recycle bin'], ['`cat a`', 'show the whole file'], ['`less a`', 'page through it, q to leave'], ['`head`, `tail`', 'the first or last ten lines'], ['`nano a`', 'edit it'], ['`man ls`', 'the manual']),
          'Nobody knows all options. But everybody knows `man` and `--help`.',
        ),
        match('Which command?', { 'Where am I?': 'pwd', 'Rename a file': 'mv', 'See the end of a log': 'tail', 'Copy a folder': 'cp -r' }, 'Renaming is moving to another name. That is why there is no command “rename” in the basic set.'),
        note(
          'Three keys that save your day',
          list('**Tab** finishes the name. Twice Tab shows all possibilities. If Tab does nothing, there is a typing mistake', '**Arrow up** brings back the last command. **Ctrl + R** searches in all of them', '**Ctrl + C** stops what is running. **Ctrl + D** says: I am done, and logs you out'),
          'Whoever types file names completely has too much time.',
        ),
        pick('You type `cd Doc` and press Tab. Nothing happens. What does that mean?', ['Nothing here begins with “Doc”, or there are several', 'The keyboard is broken', 'You have to wait', 'Tab is not installed'], 'Press Tab a second time, then you see. Often it is only the capital letter: Linux distinguishes doc and Doc.'),
        note(
          'Patterns',
          'The star stands for anything. The shell replaces it **before** the command starts.',
          raw('sh', `touch a1.txt a2.txt b1.jpg
ls *.txt
echo a?.txt
echo {mon,tue}.log`, { out: 'a1.txt\na2.txt\na1.txt a2.txt\nmon.log tue.log' }),
          careful('`rm *.txt` deletes the text files. `rm * .txt`, with a blank, deletes **everything**, and then complains that there is no file called .txt. First type `ls` with the same pattern, look, then press arrow up and replace ls by rm.'),
        ),
        pick('What does `rm -rf /srv/old /` do, with that blank before the last slash?', ['It tries to delete the whole computer', 'It deletes only /srv/old', 'It asks first', 'Nothing, it is a typing mistake'], '-r: with everything inside. -f: do not ask. / is the root. Modern systems refuse this one, but do not rely on it for the others.'),
        fillraw('Copy the whole folder photos to backup, then show what is in it.', 'sh', 'cp [[-r|-l]] photos backup\n[[ls|cat]] backup', 'Without -r, cp says: omitting directory.'),
        note(
          'Looking for something',
          raw('sh', `mkdir -p src
echo "total = 5" > src/cart.py
echo "print(1)" > src/main.py
grep -rn "total" src
find . -name "*.py" | sort`, { out: 'src/cart.py:1:total = 5\n./src/cart.py\n./src/main.py' }),
          '`grep` searches **inside** of files, `find` searches for files **by name**, size or age. `grep -rn` with r for all subfolders and n for the line number is the one that you will type the most in your life.',
        ),
        sort('Take grep or find?', { grep: ['In which file is the word “password”?', 'Which lines of the log contain “error”?'], find: ['All files bigger than 100 MB', 'Where is nginx.conf?', 'Files that were changed today'] }, 'Contents: grep. Files: find.'),
      ],
      ['pwd, ls, cd, cp, mv, rm, cat, less, tail.', 'Tab, arrow up, Ctrl + R, Ctrl + C.', 'Look with ls before you delete with rm. There is no recycle bin.', 'grep searches in files, find searches for files.'],
      [
        pick('What does Ctrl + C do in the terminal?', ['It stops the running command', 'It copies', 'It closes the window', 'It clears the screen'], 'Copying is Ctrl + Shift + C there. Everybody gets this wrong for the first month.'),
        pick('Which command shows new lines of a log while they are written?', ['tail -f', 'cat', 'head', 'ls -l'], 'f for follow. You will look at it for hours.'),
        order('Delete all .tmp files in a folder, safely.', ['cd into the folder', 'pwd, to be sure', 'ls *.tmp', 'rm *.tmp'], 'Look, then shoot.'),
      ],
    ),

    lesson(
      'Pipes and scripts',
      'put small commands together, and let the computer do the boring work',
      [
        note(
          'Small tools, one tube',
          'Each Unix tool does **one** thing, and does it well. The power lies in connecting them. The sign | takes what the left one prints, and gives it to the right one.',
          raw('sh', `printf "ana\\nben\\nana\\ncarla\\nana\\nben\\n" > names.txt
sort names.txt | uniq -c | sort -rn | head -2`, { out: '      3 ana\n      2 ben' }),
          steps('**sort**: equal ones next to each other', '**uniq -c**: join them, and count', '**sort -rn**: by number, the biggest first', '**head -2**: only the first two'),
          'The most common words in a book, the most frequent errors in a log, the most active IP address: always this line.',
        ),
        order('The five IP addresses with the most requests. The IP is the first word of each line.', ["cut -d' ' -f1 access.log", 'sort', 'uniq -c', 'sort -rn', 'head -5'], 'uniq only joins **neighbors**. So you have to sort before it. Everybody forgets that once.'),
        note(
          'Into a file, out of a file',
          table(['Sign', 'Does'], ['`>`', 'output into a file, the old content is gone'], ['`>>`', 'append'], ['`<`', 'input from a file'], ['`2>`', 'only the errors'], ['`2>&1`', 'errors to the same place as the output'], ['`/dev/null`', 'the black hole']),
          raw('sh', `echo "one" > log.txt
echo "two" >> log.txt
wc -l < log.txt
ls nothing 2> errors.txt
echo "it said something: $(wc -l < errors.txt) line"`, { out: '2\nit said something: 1 line' }),
        ),
        pick('`backup.sh > log.txt` runs every night. In the morning there is always only one day in the log. Why?', ['> begins a new file every time. It should be >>', 'The log is full', 'The backup does not run', 'Linux deletes logs at night'], 'One sign, and the whole history is gone.'),
        note(
          'A script',
          'A file with commands, one below the other. The first line says who should read it.',
          raw('sh', `#!/bin/bash
set -euo pipefail

name=\${1:-everybody}
today=2026-06-12
folder="backup-$today"

mkdir -p "$folder"
echo "Hello $name, saving to $folder"`, { out: 'Hello everybody, saving to backup-2026-06-12' }),
          list('`set -euo pipefail`: stop at the first mistake, and if a variable does not exist. Always write it', '`$1` is the first word behind the name of the script', '`"$folder"`: always in quotes. A blank in a file name has ruined many backups', '`$(command)`: put its output here'),
        ),
        fillraw('Go through all text files and print their names.', 'sh', 'touch a.txt b.txt\nfor f in *.txt; [[do|then]]\n  echo "file: $[[f|1]]"\n[[done|end]]', 'for … do … done. An if is: if … then … fi. The authors liked to spell things backwards.', { out: 'file: a.txt\nfile: b.txt' }),
        note(
          'Did it work?',
          'Every command leaves a number behind: **0** means everything was fine, everything else is an error. You do not see it, but you can use it:',
          raw('sh', `mkdir new && echo "made"
mkdir new 2> /dev/null || echo "is there already"
if grep -q "root" /etc/passwd; then echo "root exists"; fi`, { out: 'made\nis there already\nroot exists' }),
          table(['Sign', 'Means'], ['`a && b`', 'b only if a **worked**'], ['`a || b`', 'b only if a **failed**'], ['`a ; b`', 'b anyway']),
        ),
        pick('Which line is dangerous? “Go into the folder and delete everything in it.”', ['`cd /srv/tmp ; rm -rf ./*`', '`cd /srv/tmp && rm -rf ./*`', '`rm -rf /srv/tmp/*`', 'None of them'], 'If the folder does not exist, cd fails. With ; it deletes anyway, exactly where you are standing. With && it stops.'),
        value('Which number does a command leave behind if everything was fine?', 0, 'There is one way to be fine, but many ways to go wrong. So the other numbers are for the errors.'),
        note(
          'When does it pay off?',
          'If you do something for the third time, write a script. If it takes five minutes and comes every day, that is 30 hours in a year. But if you need two days to automate something that you do once a year, be honest: you did it because it was fun.',
          'And at the end of this road stands the scheduled job: **cron** starts your script every night. That is a class of its own in Systems Administration.',
        ),
      ],
      ['| hands the output on to the next command.', 'sort | uniq -c | sort -rn: count and rank.', '> overwrites, >> appends.', '`set -euo pipefail` at the top, and variables in quotes.', '&& only goes on if it worked.'],
      [
        pick('What does `|` do?', ['It gives the output of the left command to the right one', 'It means “or”', 'It draws a line', 'It starts both at different times'], 'The tube between two tools.'),
        pick('Which sign appends to a file?', ['>>', '>', '<', '|'], 'One arrow replaces, two append.'),
      ],
    ),

    lesson(
      'A computer in a computer',
      'explain what a virtual machine is, and what you gain with it',
      [
        note(
          'Dolls in dolls',
          'A **virtual machine** is a whole computer made of software: a processor, memory, a disk, a network card. In it runs a complete operating system that has no idea that its world is a file on your laptop.',
          graph([['a', 'App', 0, 0, 'gold'], ['b', 'App', 1, 0, 'gold'], ['g', 'Ubuntu, with its own kernel', 0, 1], ['w', 'Windows', 1, 1], ['h', 'Hypervisor', 0.5, 2, 'blue'], ['x', 'The real computer', 0.5, 3, 'red']], [['a', 'g', '', 'none'], ['b', 'w', '', 'none'], ['g', 'h', '', 'none'], ['w', 'h', '', 'none'], ['h', 'x', '', 'none']]),
          'The program that makes this possible is called a **hypervisor**. The real computer is the **host**, the invented ones are the **guests**.',
        ),
        note(
          'Two types',
          table(['', 'Type 1', 'Type 2'], ['Runs', 'directly on the hardware', 'as a program in a normal system'], ['Examples', 'VMware ESXi, Hyper-V, KVM', 'VirtualBox, VMware Workstation'], ['Where', 'data centers', 'your laptop'], ['Speed', 'nearly like real', 'a bit slower']),
          'If you rent a server on the internet, you nearly always get a virtual machine on somebody’s Type 1.',
        ),
        pick('You want to try Linux on your Windows laptop for a subject. What do you take?', ['A Type 2 hypervisor such as VirtualBox', 'A Type 1 hypervisor', 'A second laptop', 'A data center'], 'It is a normal program. If you break the guest, you delete a file.'),
        note(
          'What it is good for',
          list('**Use hardware fully**: servers in the past were at 10% most of the time. Now ten guests share one machine', '**Separate**: if one guest is hacked or crashes, the others live on', '**Snapshot**: save the state, try something terrible, go back', '**Move**: a guest is a file. Copy it to another computer, and it goes on there', '**Old software**: the accounting program from 2003 gets its own Windows XP, without internet'),
        ),
        order('You want to test a risky update.', ['Make a snapshot', 'Install the update', 'Test everything', 'If it is bad: go back to the snapshot'], 'And if it is good: delete the snapshot. Old ones grow, and fill the disk.'),
        noBackup('A snapshot is not a backup. It lies on the same disk as the machine itself. If the disk dies, both are gone.'),
        value('A host has 32 GB of RAM. It keeps 4 GB for itself. How many guests with 4 GB each fit in?', 7, '28 / 4 = 7. Memory is mostly the limit, not the processor.'),
        pick('Why do two virtual machines on the same host not see each other’s files?', ['The hypervisor gives each one its own memory and its own disk', 'They are too slow', 'They speak different languages', 'They can see them'], 'The same idea as with processes, one floor deeper.'),
        note(
          'Virtualization has to be switched on',
          'Processors help with it: Intel calls it **VT-x**, AMD **AMD-V**. If VirtualBox says “VT-x is not available”, it is switched off in the UEFI. You learned how to get in there in Year 1.',
          'On Windows there is also the shortest way of all: `wsl --install`. That is a small, well hidden virtual machine with a real Linux in it.',
        ),
        sort('Is a virtual machine a good idea?', { Yes: ['Look at a suspicious program, without network', 'Run Linux tools on Windows', 'Ten small servers on one big one'], No: ['The newest game with full graphics', 'A laptop with 4 GB of RAM'] }, 'Every guest brings a whole operating system. That costs memory, before it has done anything.'),
      ],
      ['A virtual machine has its own operating system, in a file.', 'Type 1 runs on the hardware, Type 2 in a normal system.', 'Snapshots let you go back. They are not backups.', 'VT-x or AMD-V has to be switched on in the UEFI.'],
      [
        pick('What is a hypervisor?', ['The program that runs virtual machines', 'A very fast processor', 'The boss of the IT department', 'A virus scanner'], 'It shares the real hardware among the invented computers.'),
        pick('Is a snapshot a backup?', ['No, it lies on the same disk', 'Yes', 'Only on Sundays', 'Yes, if it is new'], 'One dead disk, both gone.'),
      ],
    ),

    lesson(
      'Containers',
      'pack an app with everything it needs, and run it anywhere',
      [
        note(
          '“But it works on my computer”',
          'Your app needs Node 24. On the server there is Node 18. Your groupmate has another version of the library. The professor has Windows. Everybody has the same code, and it only runs for you.',
          'Before 1956, ships were loaded with sacks, barrels and boxes, each one by hand. Then came the **container**: always the same shape, no matter what is in it. Software did the same in 2013, with **Docker**.',
          key('A container is your app together with everything that it needs: the right version, the libraries, the settings. It runs the same everywhere.'),
        ),
        note(
          'Not a small virtual machine',
          table(['', 'Virtual machine', 'Container'], ['Kernel', 'its own', 'shared with the host'], ['Size', 'several GB', 'some MB'], ['Start', 'a minute', 'less than a second'], ['Separation', 'very strong', 'good']),
          'A container is really only a **process** with blinders on. It sees its own files, its own network, its own process list. The kernel hides the rest. So a Linux container needs a Linux kernel. On Windows and Mac, Docker secretly starts a small virtual machine.',
        ),
        pick('Why does a container start so much faster than a virtual machine?', ['It does not have to start an operating system', 'It has less code', 'It uses the graphics card', 'It is written in Go'], 'The kernel is running already. Only a process is started.'),
        note(
          'Image and container',
          'An **image** is the frozen package. A **container** is one that runs. You know that by now: class and object, program and process, recipe and cooking.',
          raw('docker', `FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]`, { file: 'Dockerfile' }),
          raw('sh', `docker build -t store .            # recipe to image
docker run -d -p 8080:3000 store   # image to container
docker ps                          # what is running?
docker logs -f 3f2a                # what does it say?`),
          '`-p 8080:3000`: whoever knocks at 8080 of my computer is sent to 3000 in the container.',
        ),
        match('What does the line do?', { 'FROM node:24-slim': 'start with this image', 'COPY . .': 'put my files in', 'RUN npm ci': 'do this while building', 'CMD ["node", "server.js"]': 'do this when it starts' }, 'RUN happens once, while baking. CMD happens every time somebody eats.'),
        note(
          'Layers',
          'Every line makes a **layer**. If nothing has changed in a line, Docker takes the old layer. That is why the list of packages is copied first and the code later: your code changes a hundred times a day, the packages once a week.',
          'If you wrote `COPY . .` at the top, every small change would install all packages again. Three minutes each time.',
        ),
        order('Bring the Dockerfile in an order in which building stays fast.', ['FROM node:24-slim', 'COPY package*.json ./', 'RUN npm ci', 'COPY . .', 'CMD ["node", "server.js"]'], 'What rarely changes stands at the top.'),
        note(
          'It forgets everything',
          'If you delete a container, everything that was written into it is gone. For an app that is wonderful, for a database a catastrophe. What should stay belongs in a **volume**, outside of the container.',
          raw('yaml', `services:
  web:
    build: .
    ports: ["8080:3000"]
    environment:
      DB_URL: postgres://app:secret@db:5432/store
  db:
    image: postgres:17
    volumes: ["data:/var/lib/postgresql/data"]
volumes:
  data:`, { file: 'compose.yaml' }),
          'With `docker compose up` the app and its database start together. A new groupmate needs one command instead of a day.',
          careful('“secret” is not a password, and it does not belong into Git. Put it into a .env file that is in the .gitignore.'),
        ),
        pick('You update the database container: old one deleted, new one started. All data is gone. What was missing?', ['A volume', 'A faster disk', 'The right port', 'A password'], 'The data lay inside of the container, and went with it.'),
        note(
          'And then a thousand of them',
          'Who starts containers on 50 servers, restarts the dead ones, and adds ten more on payday? A conductor: **Kubernetes**. “I want five of these, always.” It takes care of the rest.',
          'For your capstone you do not need it. If somebody suggests it for an app with 40 users, buy him a coffee and talk about something else.',
        ),
        sort('Container or virtual machine?', { Container: ['Your web app and its database', 'Twenty small services', 'Tests that need a clean start every time'], 'Virtual machine': ['Windows on a Linux host', 'Strangers rent computers from you', 'A very old operating system'] }, 'Another kernel, or very strong separation: a virtual machine. Everything else: a container.'),
      ],
      ['A container brings along everything that the app needs.', 'It shares the kernel, so it starts at once.', 'Image: frozen. Container: running.', 'In the Dockerfile, what rarely changes stands at the top.', 'Data that should stay belongs in a volume.'],
      [
        pick('What does a container share with the host?', ['The kernel', 'All files', 'The passwords', 'Nothing'], 'That makes it small and fast.'),
        pick('`docker run -p 9000:80 web`. Which address do you open in the browser?', ['localhost:9000', 'localhost:80', 'web:9000', 'localhost'], 'Left is outside, right is inside.'),
        pick('What is the difference between an image and a container?', ['A container is an image that is running', 'An image is a picture', 'A container is bigger', 'There is none'], 'One image, any number of containers.'),
      ],
    ),

    lesson(
      'Somebody else’s computer',
      'tell IaaS, PaaS and SaaS apart, and know what the cloud costs',
      [
        note(
          'What the cloud is',
          'It is not in the sky. It is a hall full of computers in Singapore, Tokyo or soon near Manila, and you rent a piece of one. By the hour, without asking anybody, with a click or a command.',
          'In the past you ordered a server, waited six weeks, and carried it up the stairs. If it was too small, bad luck. If it was too big, also. In the cloud you take two today, and twenty on 12.12.',
          key('The cloud is somebody else’s computer, and somebody else’s electricity bill, and it is on yours.'),
        ),
        note(
          'Pizza',
          'How much do you do yourself? The classic explanation:',
          table(['', 'You take care of', 'Example'], ['**At home**', 'everything', 'your own server'], ['**IaaS**', 'operating system and up', 'a rented virtual machine: EC2, Droplet'], ['**PaaS**', 'only your code', 'Vercel, Render, Railway'], ['**SaaS**', 'nothing, you only use it', 'Gmail, Canva']),
          'Pizza at home, dough from the shop, delivery, or a restaurant. The further down, the less work, and the less you can decide.',
        ),
        sort('What is it?', { IaaS: ['A virtual machine with Ubuntu, rented by the hour'], PaaS: ['You push to GitHub, and the app is online'], SaaS: ['Google Docs', 'An online accounting program'] }, 'Ask: who installs the security updates of the operating system? If it is you, it is IaaS.'),
        note(
          'Even less',
          '**Serverless** functions: you only upload a function. Nobody calls, it costs nothing. A thousand people call, a thousand copies run. Of course there are servers. They are only not your problem.',
          'The catch: if nobody has called for a while, the first one waits, because everything has to be started first. That is a **cold start**. If your free app on Render needs 40 seconds in the morning, that is the same thing.',
        ),
        pick('Your app is asleep on a free plan and needs 40 seconds for the first visitor. What is it called?', ['A cold start', 'A deadlock', 'A page fault', 'A crash'], 'Warn the panel before the defense, or open the page ten minutes earlier.'),
        note(
          'Bigger, or more?',
          table(['', 'Scale up', 'Scale out'], ['Do', 'a bigger machine', 'more machines'], ['Easy?', 'yes, no change in the code', 'the app has to be ready for it'], ['Limit', 'the biggest one that exists', 'none, nearly'], ['One dies', 'everything is off', 'the others go on']),
          '“Ready for it” means: the app keeps nothing in itself. If you log in at machine A, and the next click lands at machine B, B has to know you, too. So logins and files belong in a common place.',
        ),
        pick('Two copies of your app run behind a load balancer. Users are logged out all the time. Why?', ['The login is only in the memory of one of the copies', 'The passwords are too long', 'There are too many users', 'The internet is slow'], 'Every second click lands at the other one, who has never seen them. Put sessions in a database, or use tokens.'),
        note(
          'The bill',
          'Free plans are great for learning. But read what happens **after** the limit: does it stop, or does it cost?',
          list('Set a **budget alarm** on the first day. Really on the first', 'A machine that is off may still cost: for its disk, for its address', 'A key that lands on GitHub is used to dig for crypto money within minutes. The bill comes to you, and it has five digits', 'Data going out costs. Data coming in is free. Guess why'),
        ),
        value('A small server costs 0.01 dollars per hour. You forget it for 30 days. What does it cost, in dollars?', ['7.2', '7.20'], '24 × 30 = 720 hours × 0.01 = 7.20. Not much. But forget ten big ones, and you know why the alarm exists.'),
        note(
          'Who is responsible?',
          'Shared responsibility: the provider protects the **building**, the hardware, the network. You protect what you put **in it**: your code, your passwords, your settings. When you read “data leak in the cloud”, it was nearly always a setting: a storage that was open to the whole world.',
          'And ask **where** the data is. If it is personal data of Filipinos, the Data Privacy Act applies to you, no matter in which country the computer stands.',
        ),
        match('Whose job is it?', { 'Guard at the entrance of the data center': 'the provider', 'A strong password for the database': 'you', 'Updates of Ubuntu on a rented virtual machine': 'you, it is IaaS', 'Updates of Gmail': 'the provider, it is SaaS' }, 'The question is always how far up the provider goes.'),
      ],
      ['The cloud is rented computers, by the hour.', 'IaaS: you have the operating system. PaaS: only your code. SaaS: you only use it.', 'Scale up: bigger. Scale out: more, and the app must not keep anything in itself.', 'Budget alarm on the first day.', 'The provider protects the building, you protect what is in it.'],
      [
        pick('Vercel builds and runs your app from GitHub. What is that?', ['PaaS', 'IaaS', 'SaaS', 'BIOS'], 'You bring the code, they do the rest.'),
        pick('What does “scale out” mean?', ['More machines instead of a bigger one', 'A bigger machine', 'Fewer users', 'Turning everything off'], 'And if one dies, the others go on.'),
      ],
    ),

    lab(
      'A treasure hunt in the terminal',
      'Somebody has left a server behind. Find out what is wrong with it',
      note('Monday, 8 a.m.', 'The old admin is gone. There is a server, a password, and a note: “It is a bit slow, and the disk is always full. Good luck.” You log in. What you see are real outputs. Read them.'),
      pick('First question: where are you, and who are you?', ['`pwd` and `whoami`', '`rm -rf /`', '`reboot`', '`ls /dev`'], 'First look, then touch. This is true for every server that is not yours.'),
      pick('`df -h` says:', ['The root disk is full', 'The memory is full', 'The network is down', 'Everything is fine'], '99% on /. That explains a lot: no logs, no uploads, no updates anymore.', raw('txt', 'Filesystem Size Used Avail Use% Mounted on\n/dev/sda1   40G  39G  0.4G  99% /\ntmpfs      2.0G  12M  2.0G   1% /run')),
      pick('Who needs the space?', ['/var', '/home', '/etc', '/usr'], '31 GB. In /var are the logs, among others.', raw('txt', '$ du -sh /etc /home /usr /var\n12M     /etc\n2.1G    /home\n4.8G    /usr\n31G     /var')),
      fillraw('In /var/log, show the biggest three.', 'sh', 'du -s /var/log/* | sort [[-rn|-u]] | [[head|tail]] -3', 'Sort by number, the biggest first, and take the first ones.'),
      pick('One file, `app.log`, has 29 GB. What do you do?', ['Look at the last lines before you delete anything', 'Delete it at once', 'Buy a bigger disk', 'Restart'], 'Somebody writes there all the time. If you delete it without knowing why, it is full again on Thursday.'),
      pick('`tail -4 app.log` shows this. What is going on?', ['Every second it tries to reach a database that is not there', 'Everything is fine', 'Somebody is hacking the server', 'The disk is broken'], 'The same error every second, for months. The full disk is only the symptom.', raw('txt', '12:00:01 ERROR cannot reach db at 10.0.0.9\n12:00:02 ERROR cannot reach db at 10.0.0.9\n12:00:03 ERROR cannot reach db at 10.0.0.9\n12:00:04 ERROR cannot reach db at 10.0.0.9')),
      order('What do you do now?', ['Save the last 1,000 lines somewhere', 'Correct the address of the database', 'Restart the app, and look if the errors stop', 'Empty the log', 'Set up a limit for the size of logs'], 'First the evidence, then the cause, then the garbage, then the prevention.'),
      pick('In the settings there is the password of the database, and the file has the rights `-rw-rw-rw-`. What do you do?', ['`chmod 600`, and change the password', '`chmod 777`', 'Nothing, it has always been like that', 'Delete the file'], 'Everybody on this server could read it. For how long? Nobody knows. So it is no longer a secret.'),
      value('`ls -l` shows `-rw-r-----`. Which number is that?', '640', '6, 4, 0.'),
      pick('It is 11 a.m., everything runs. The last step?', ['Write down what you found and what you changed', 'Go home', 'Change all passwords without telling anybody', 'Install a new desktop background'], 'The next one who gets this server might be you, in two years, without any memory of today.'),
    ),

    lab(
      'Pack the app',
      'From “it works on my computer” to one command',
      note('The situation', 'Defense in two days. The app runs on Ana’s laptop. On Ben’s laptop it says “Cannot find module”, on the laptop of the panel it says nothing at all. You will put it into a container.', table(['Part', 'What we know'], ['App', 'Node 24, starts with `node server.js`, listens on port 3000'], ['Database', 'PostgreSQL 17'], ['Secret', 'password of the database'])),
      fillraw('The recipe. Which lines are missing?', 'docker', '[[FROM|RUN]] node:24-slim\nWORKDIR /app\nCOPY package*.json ./\n[[RUN|CMD]] npm ci\nCOPY . .\n[[CMD|RUN]] ["node", "server.js"]', 'FROM is the beginning, RUN happens while building, CMD when it starts.'),
      pick('Ana’s folder has `node_modules` with 40,000 files, made on Windows. Should it be copied into the image?', ['No, put it into .dockerignore', 'Yes, that saves time', 'Only half of it', 'It does not matter'], 'Some packages are built for the operating system. Windows files in a Linux container are the reason for the strangest errors.'),
      pick('You change one line in server.js and build again. It takes 2 seconds, not 2 minutes. Why?', ['The layers with the packages have not changed', 'Docker is guessing', 'The change was ignored', 'It is a small file'], 'Because package.json is copied before the code.'),
      order('From the recipe to a page in the browser.', ['docker build -t store .', 'docker run -p 8080:3000 store', 'Open localhost:8080'], 'Recipe, image, container.'),
      pick('The app says “connect ECONNREFUSED 127.0.0.1:5432”. The database runs in a second container. What is wrong?', ['In a container, localhost is the container itself. The other one is reached by its name', 'The database is too slow', 'The port is forbidden', 'The password is wrong'], 'In compose, the service is called `db`, so the address is `db:5432`. This is the most common question on the internet about Docker.'),
      fillraw('Complete the compose file.', 'yaml', 'services:\n  web:\n    build: .\n    ports: ["[[8080:3000|3000:8080]]"]\n    environment:\n      DB_HOST: [[db|localhost]]\n  db:\n    image: postgres:17\n    volumes: ["data:/var/lib/postgresql/data"]\nvolumes:\n  data:', 'Outside 8080, inside 3000. And the database is called like its service.'),
      pick('The password stands in compose.yaml, and that is on GitHub. Better?', ['A .env file that is not in Git, and a .env.example without the real value', 'Write it backwards', 'Make the repository private', 'A shorter password'], 'Then the next one knows **which** settings are needed, but not yours.'),
      pick('The panel has a laptop with Docker and your repository. How many commands does it take to start everything?', ['One: docker compose up', 'Twelve', 'None, it starts by itself', 'It is not possible'], 'And you drink your coffee while the others are still installing Node.'),
    ),
  ], { more },
);

function wrongShortcut() {
  return note(
    'The wrong shortcut',
    'Something says “Permission denied”. In a forum somebody writes: `chmod 777`. It works. And now **everybody** on this computer can read, change and start the file. Also the web server that was just hacked.',
    careful('777 does not solve the problem, it removes the door. Ask instead: **who** needs **which** right? Then give exactly that.'),
  );
}
function noBackup(text: string) {
  return note('A snapshot is not a backup', careful(text), 'You need both: snapshots for the next hour, backups for the next year.');
}
