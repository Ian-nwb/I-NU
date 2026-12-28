/** Operating Systems, classes 1 to 5. The samples in C are compiled with gcc, and the sessions run on our small Linux. */
import { forks, race, schedule, turns, waits } from './toys/os.ts';
import { asks, by, careful, cli, graph, int, lesson, linux, list, match, note, one, order, pick, prints, raw, shell, sort, steps, table, value, type Maker, type Rnd } from './types.ts';

const QUIET = `#!/bin/bash
if grep -q "open=yes" /etc/shop.conf 2>/dev/null; then
  echo "Welcome"
else
  exit 1
fi
`;

/* ------------------------------------------------------------ who runs when */

const NAMES = 'ABCD';
type Job = [number, number];
const some = (r: Rnd, n: number): Job[] => Array.from({ length: n }, (_, i): Job => [i, int(r, 2, 6)]);
const talk = (j: Job[]) => table(['Job', 'comes at', 'needs'], ...j.map(([a, n], i) => [NAMES[i]!, `${a}`, `${n} ms`]));
const strip = (s: number[]) => s.map((x) => (x < 0 ? '–' : NAMES[x]!)).join(' ');
/** How long does one job wait? The numbers are new every time. */
const waiting: Maker = (r) => {
  const j = some(r, 3);
  const rule = one(r, [0, 1, 3] as const);
  const i = one(r, [1, 2] as const);
  const seq = schedule(j, rule, 2);
  const w = waits(j, seq)[i]!;
  return value(`${{ 0: 'First come, first served', 1: 'Shortest job first, and nobody is interrupted', 3: 'Taking turns, with slices of 2 ms. Whoever is new goes in line before the one who was just interrupted' }[rule]}. How many ms does ${NAMES[i]} have to wait altogether?`, w.wait, `The order is ${strip(seq)}. ${NAMES[i]} is finished at ${w.all + j[i]![0]}, came at ${j[i]![0]} and worked for ${j[i]![1]}: ${w.all + j[i]![0]} − ${j[i]![0]} − ${j[i]![1]} = ${w.wait}.`, talk(j));
};
const born: Maker = (r) => {
  const n = int(r, 2, 5);
  return value(`A program calls \`fork()\` ${n} times in a row, and then prints “hi” once. How often is “hi” on the screen?`, 2 ** n, `Every fork doubles everybody: ${Array(n).fill('2').join(' · ')} = ${2 ** n}.`);
};
const died: Maker = (r) => {
  const [name, n] = one(r, [['KILL', 9], ['TERM', 15], ['INT', 2], ['SEGV', 11]] as const);
  return value(`A program ended with the code ${128 + n}. What is the number of the signal that ended it?`, n, `${128 + n} − 128 = ${n}, and that is ${name}.`);
};
const lost: Maker = (r) => {
  const slice = one(r, [4, 9, 19] as const);
  return value(`A slice lasts ${slice} ms, and changing to the next process costs 1 ms. How many percent of the time are lost?`, 100 / (slice + 1), `1 of ${slice + 1} ms. Longer slices lose less, but then everybody waits longer for his turn.`);
};
const syscall: Maker = (r) => {
  const [what, needs] = one(r, [['Read the next line of a file', true], ['Multiply two numbers', false], ['Send a photo to a server', true], ['Turn all letters of a text into capitals', false], ['Start another program', true], ['Search in a list that is in memory', false]] as const);
  return pick(`${what}. Does a program need the kernel for that?`, needs ? ['Yes', 'No'] : ['No', 'Yes'], needs ? 'Everything outside of its own memory belongs to the kernel.' : 'It is only calculating in its own memory. Nobody has to be asked.');
};

export const OS1 = [
  lesson(
    'Kernel and user',
    'say what only the kernel may do, and watch a program ask for it',
    [
      note(
        'A switch with two positions',
        'In every processor, there is a switch. In **kernel mode**, it does everything it is told: talk to the disk, change any memory, switch off the clock. In **user mode**, it refuses all of this.',
        table(['Kernel mode', 'User mode'], ['the kernel, and its drivers', 'your browser, your game, your homework'], ['may do everything', 'may only calculate, in its own memory'], ['a mistake stops the whole computer', 'a mistake closes one program']),
        'When the computer starts, the switch is on kernel. The kernel gets everything ready, turns the switch, and starts your programs. From then on, no program can turn it back by itself.',
      ),
      sort('Does a program need the kernel for this?', { 'Needs the kernel': ['Open a file', 'Send something over the network', 'Start another program', 'Get more memory'], 'Can do it alone': ['Add two numbers', 'Sort a list that is in memory', 'Call one of its own functions'] }, 'Everything outside of its own memory has to be asked for.'),
      note(
        'Ringing the bell',
        'So how does a program get a line onto the screen? It asks. That is a **system call**: it puts a number and some values into registers, and rings with one special instruction.',
        raw('asm', `mov rax, 1     ; "write"
mov rdi, 1     ; where
mov rsi, text  ; what
mov rdx, 6     ; 6 bytes
syscall        ; ring`),
        'The switch turns to kernel. The kernel looks who is asking, and whether he may do that. It does the work, puts the answer into `rax`, and turns the switch back. Linux knows a few hundred of these calls. A dozen of them do nearly all the work.',
      ),
      match('What does the call do?', { '`openat`': 'Opens a file, and gives it a number', '`read`': 'Fetches bytes', '`write`': 'Puts bytes somewhere', '`clone`': 'Makes a new process or thread', '`mmap`': 'Gets more memory' }, 'You will hardly ever call them yourself. Your language does it for you: `print` ends in `write`.'),
      note(
        'You can listen',
        'The program `strace` writes down every call. (Shortened here: in real life, there are about fifty more at the beginning.)',
        shell('strace cat prices.txt', { files: { '~/prices.txt': 'Rice 48\n' } }),
        table(['You see', 'It says'], ['`openat(…) = 3`', 'the file is open, its number is 3'], ['`read(3, …) = 8`', 'eight bytes out of number 3'], ['`write(1, …)`', 'put them on the screen'], ['`read(3, …) = 0`', 'nothing more: the end of the file']),
        'Such a number is called a **file descriptor**. Three of them are always there: 0 is the input, 1 the output, 2 is for errors.',
      ),
      pick('Somebody types `backup.sh 2> log.txt`. What lands in the file?', ['Only the error messages', 'Only the normal output', 'The output, twice', 'Only the second line'], '2 is the number of the error output. Now you know where this strange sign comes from.'),
      cli('The program open-shop ends, and does not say a word. Look with `strace -f open-shop` which file is missing. Make it, and write open=yes into it.', linux({
        files: { '/usr/local/bin/open-shop': QUIET },
        start: 'sudo chmod +x /usr/local/bin/open-shop',
        goals: [['open-shop says Welcome', 'open-shop', '^Welcome$']],
        way: `open-shop
strace -f open-shop
echo "open=yes" | sudo tee /etc/shop.conf
open-shop`,
      }), 'ENOENT means: there is no such file. A program can hide its error messages, but it cannot hide its questions to the kernel.'),
      note(
        'Every ring costs time',
        table(['What', 'Takes about'], ['call a function', '1 ns'], ['a system call', '100 ns'], ['change to another process', '2,000 ns'], ['read from an SSD', '100,000 ns']),
        'So nobody rings for every single letter. `print` first collects the text in a **buffer**, and makes one call for many lines.',
        careful('If the program crashes, the last lines can be missing: they were still in the buffer. So the last line that you see is not always the last one that ran.'),
      ),
      value('A file has 1,048,576 bytes. A program reads it with a buffer of 4,096 bytes. How many calls of `read` bring data?', 256, '1,048,576 / 4,096. Byte by byte it would be more than a million rings. (And one more call at the end, which says 0.)'),
      note(
        'One big, or many small?',
        'What belongs into the kernel? People have been arguing about that for forty years.',
        table(['Kind', 'Idea', 'For example'], ['**Mono­lithic**', 'everything in one: fast', 'Linux, Android'], ['**Micro­kernel**', 'only what must be. Drivers are normal programs', 'QNX in cars'], ['**Hybrid**', 'something in between', 'Windows, macOS']),
        'Why it matters: on July 19, 2024, a security company sent out one faulty file for its driver. A driver lives in the kernel. So not one program was closed, but 8.5 million Windows computers crashed, and crashed again after every start. Airports wrote boarding passes by hand.',
      ),
      pick('Why did this mistake stop the whole computer, and not only the security program?', ['Its driver ran in kernel mode', 'It used too much memory', 'It was a virus', 'Windows has no user mode'], 'In kernel mode there is nobody above you who could close you. The computer stops, so that nothing worse happens.'),
      order('A program prints “hello”. What happens?', ['The text is collected in the buffer of the program', 'The number of the call goes into a register', 'The instruction syscall turns the switch to kernel', 'The kernel checks whether the program may do that', 'The kernel gives the text to the terminal', 'The switch goes back, and the program goes on'], 'Six steps for five letters. And that happens thousands of times per second.'),
    ],
    ['Kernel mode may do everything, user mode only calculate.', 'A system call asks the kernel for everything outside.', '0 input, 1 output, 2 errors.', '`strace` shows every question.', 'Buffers save calls. After a crash, their content is gone.'],
    [syscall, syscall, pick('What is a system call?', ['A program asks the kernel for something', 'The kernel starts a program', 'A function of your language', 'An error of the system'], 'With a number, some values, and one instruction.')],
  ),

  lesson(
    'From the button to the prompt',
    'explain what happens between the power button and the desktop, and find out where it stopped',
    [
      note(
        'Nobody is home yet',
        'The system is on the disk. To load it, you need a program. But who loads that one? A small program that is not on the disk: the **firmware**, in a chip on the mainboard. Today it is called **UEFI**, before it was the BIOS.',
        steps('**Firmware**: is there memory, a keyboard, a picture? From which disk may I start?', '**Boot loader**: which system, which kernel?', '**Kernel**: looks after memory and drivers, and opens the disk', '**Process number 1**: on most Linux systems, it is systemd', '**Services**: network, sound, sign-in', 'You'),
        'Each one only knows the next one. That is called **booting**: to pull yourself up by your own bootstraps.',
      ),
      order('Put it in order.', ['The firmware checks the hardware', 'The boot loader loads the kernel', 'The kernel mounts the disk', 'Process number 1 starts', 'The network and the sign-in are started', 'You see a prompt'], 'If something goes wrong, the question is always: how far did it come?'),
      note(
        'The kernel keeps a diary',
        shell('sudo dmesg | head -7'),
        'On the left are the seconds since the kernel began. After a good second, it already starts `/sbin/init`, and that is process number 1.',
        'When a USB stick, a printer or a disk makes trouble, look at the **end** of this diary: `sudo dmesg | tail`.',
      ),
      asks('ps -p 1 -o comm=', 'systemd', ['bash', 'kernel', 'grub'], 'Everything else is a child, a grandchild or a great-grandchild of it. If process 1 dies, the kernel stops everything.', {}, 'Which program is number 1?'),
      note(
        'Number 1 has a list',
        'systemd starts everything else, and as much as possible at the same time. For every service, there is a small text file, a **unit**:',
        raw('conf', `[Unit]
Description=The shop
After=network.target

[Service]
ExecStart=/usr/local/bin/shop
User=shop
Restart=on-failure

[Install]
WantedBy=multi-user.target`, { file: 'shop.service' }),
        'With `systemctl start` it runs now. With `systemctl enable` it also comes at the next start. Many people forget the second one, and notice it months later, after a power cut.',
      ),
      match('Which line does it?', { 'Only after the network': '`After=network.­target`', 'Crashed? Start it again': '`Restart=on-­failure`', 'Not as root': '`User=shop`', 'Comes with every start': '`WantedBy=multi-­user.target`' }, 'Four lines, and your program behaves like a grown-up one.'),
      cli('This computer needs half a minute to start. Find out who is so slow, with `systemd-analyze blame`. It is a service that nobody needs: it should not come any more.', linux({
        services: { 'update-check': { about: 'Looks for news from 2019', slow: 21.4 }, shop: { about: 'The shop', slow: 1.2, port: 3000 } },
        goals: [['update-check does not come any more', 'systemctl is-enabled update-check', '^disabled$'], ['The shop still comes', 'systemctl is-enabled shop', '^enabled$']],
        way: `systemd-analyze
systemd-analyze blame
sudo systemctl disable update-check`,
      }), 'It is still running now. `disable --now` would also stop it at once.'),
      note(
        'Off is not off',
        table(['You choose', 'What happens'], ['**Sleep**', 'only the memory still gets power. Awake in a second'], ['**Hibernate**', 'the memory is written to the disk, then it is really off'], ['**Shut down** in Windows', 'your programs end, but the kernel only hibernates (“fast startup”)'], ['**Restart**', 'everything is loaded anew']),
        'So the question “Have you tried to restart it?” is a good one, even if you shut the computer down every evening.',
      ),
      pick('A driver has gone mad. You shut Windows down and switch it on again, but it is still mad. What now?', ['Restart. Only then is the kernel loaded anew', 'Wait a few minutes before you switch it on', 'Shut it down twice', 'Install Windows again'], 'With fast startup, the kernel comes back out of the drawer the way it went in, together with the mad driver.'),
      note(
        'When it does not start',
        table(['You see', 'Look at'], ['nothing, or it beeps', 'power, memory, graphics card'], ['“No bootable device”', 'the order of the disks in the firmware, or the disk is broken'], ['“Kernel panic”', 'choose the older kernel in the boot menu'], ['“emergency mode”', 'a wrong line in `/etc/fstab`, or a disk that needs a check']),
        'The further it came, the better: everything before this point works.',
        '**Secure Boot** can stop it, too: the firmware only starts a boot loader with a valid signature, and that one only a signed kernel. So nobody can slip something under your system without being noticed.',
      ),
      sort('How far did it come?', { Firmware: ['It beeps three times', '“No bootable device”'], Kernel: ['“Kernel panic: unable to mount root”'], Services: ['The desktop is there, but no network', '“Failed to start shop.service”'] }, 'A picture with your phone helps: the message is often gone before you have read it.'),
      value('The old way to divide a disk, MBR, counts sectors with 32 bits. A sector has 512 bytes. How many terabytes can it reach at most? (One terabyte is 2⁴⁰ bytes here.)', 2, '2³² · 2⁹ = 2⁴¹ = 2 · 2⁴⁰. On a disk with 4 TB, half of it was invisible. The new way, GPT, counts with 64 bits.'),
    ],
    ['Firmware, boot loader, kernel, process 1, services, you.', '`dmesg`: the diary of the kernel.', '`start` is for now, `enable` is for the next time.', 'Restart loads everything anew, shutting down does not always.', 'Ask first: how far did it come?'],
    [pick('Which part is not on the disk?', ['The firmware', 'The boot loader', 'The kernel', 'systemd'], 'It is in a chip on the mainboard. That is why it can say that there is no disk.'), pick('A service runs, but after a restart it is gone. What was forgotten?', ['`systemctl enable`', '`systemctl start`', '`systemctl status`', '`sudo`'], '`start` is only for now.')],
  ),

  lesson(
    'Processes: born, waiting, dead',
    'explain fork, exec and wait, and get rid of a zombie',
    [
      note(
        'A sheet for everybody',
        'A program is a file. A **process** is a program that is running, with everything that belongs to it: memory, open files, its owner, its parent. The kernel keeps a sheet about each of them, the **process control block**. On Linux you may read it:',
        shell('cat /proc/$$/status'),
        '`$$` is the number of the shell itself. And `/proc` is no real folder: the kernel makes up these files at the moment when you look.',
      ),
      note(
        'The cell divides',
        'On Linux, Android and macOS, a new process comes into being by **doubling** an old one. You call `fork()` once, and it comes back twice: in the parent with the number of the child, in the child with 0.',
        raw('c', `printf("One\\n");
fflush(stdout);
int child = fork();
if (child == 0) {
    printf("I am the child\\n");
} else {
    wait(NULL);
    printf("My child is done\\n");
}`, { file: 'fork.c', out: 'One\nI am the child\nMy child is done' }),
        'Both go on at the same place, with the same values, but each in its own memory. And why `fflush`? It empties the buffer. Otherwise the buffer would be doubled, too, and “One” could appear twice.',
      ),
      note('It grows quickly', forks, 'A program that does this in an endless loop is called a **fork bomb**. After a second, there are so many processes that nobody gets a turn. With `ulimit -u` one can forbid it.'),
      value('A program calls `fork()` three times in a row, and then prints “hi” once. How often is “hi” on the screen?', 8, '1, 2, 4, 8: every fork doubles all that are there.'),
      note(
        'And then become somebody else',
        'You rarely need a copy of yourself. So the child calls **exec**: the program in it is exchanged for another one, but the number and the open files stay. A shell does nothing else, all day long:',
        steps('Read a line: `ls -l`', '`fork`: now there are two shells', 'The child: `exec ls -l`', 'The parent: `wait` until it is done', 'Show the prompt again'),
        'Windows does it in one step, with `CreateProcess`.',
      ),
      prints('c', `if (fork() == 0) {
    execlp("echo", "echo", "Hello", NULL);
    printf("I am still here\\n");
}
wait(NULL);
printf("Done\\n");`, 'Hello\nDone', ['Hello\nI am still here\nDone', 'Done\nHello', 'I am still here\nDone'], 'After `exec`, there is another program in this process. The line below it no longer exists. (It would only be printed if echo could not be found.)'),
      note(
        'What are they doing all day?',
        graph([['n', 'New', 0, 0, 'round'], ['r', 'Ready', 0, 1, 'blue'], ['w', 'Waiting', 1, 2], ['u', 'Running', 0, 3, 'gold'], ['t', 'Ended', 0, 4, 'round']], [['n', 'r'], ['r', 'u', 'one gets a turn', 'both'], ['u', 't', 'exit'], ['u', 'w', 'needs data'], ['w', 'r', 'it is there']]),
        table(['Letter in `ps`', 'Means'], ['**R**', 'running, or ready to run'], ['**S**', 'waiting, for a key or for data'], ['**D**', 'waiting for a disk. Not even `kill -9` works here'], ['**T**', 'stopped, until somebody lets it go on'], ['**Z**', 'dead, but still on the list']),
      ),
      pick('A calculator is open, and nobody has touched it for an hour. In which state is it nearly all the time?', ['Waiting', 'Running', 'Ready', 'Ended'], 'So a hundred open programs cost hardly any processor time. Only memory.'),
      note(
        'Zombies and orphans',
        'Who dies leaves a number behind, the exit code. The process stays on the list until its parent has read it with `wait()`. Until then, it is a **zombie**: no memory, no work, only a line.',
        shell("ps -eo pid,ppid,stat,comm | grep -E 'STAT|Z'", { procs: [['shopd', 'ana', 0, 1.2], ['worker', 'ana', 0, 0, 'zombie']] }),
        'One of them does no harm. Ten thousand do: at some point the list is full, and nobody can start anything. The other way round, if the **parent** dies first, the child is an **orphan**, and process 1 adopts it.',
      ),
      cli('There is a zombie. Try to kill it with `kill -9`. Then do it the right way: it needs a parent who reads its number, and process 1 does that.', linux({
        procs: [['shopd', 'ana', 0, 1.2], ['worker', 'ana', 0, 0, 'zombie'], ['notes', 'ana', 0, 0.8]],
        goals: [['There is no zombie any more', 'ps -eo stat | grep -c Z', '^0$'], ['notes is still running', 'pgrep notes | wc -l', '^1$']],
        way: `ps -eo pid,ppid,stat,comm | grep Z
kill -9 1357
kill 1300`,
      }), 'You cannot kill what is dead already. If its parent goes, process 1 becomes the new parent, reads the number, and the line is gone. In your own program: call `wait()`.'),
      note(
        'Signals',
        table(['Signal', 'Says', 'From'], ['**INT** 2', 'please stop', 'Ctrl+C'], ['**TERM** 15', 'please stop, and clean up', '`kill 812`'], ['**KILL** 9', 'you are gone', '`kill -9 812`'], ['**TSTP**, **CONT**', 'pause, go on', 'Ctrl+Z, `fg`'], ['**SEGV** 11', 'that memory is not yours', 'the kernel']),
        'A program can catch most of them, and close its files in peace. Only KILL and STOP cannot be caught. So first ask politely.',
        raw('sh', `work() {
  trap 'echo "cleaning up"' EXIT
  echo "working"
  exit 3
}
(work)
echo "code $?"`, { out: 'working\ncleaning up\ncode 3' }),
        'If a signal has ended it, the code is **128 + the number** of the signal.',
      ),
      value('A container has ended with the code 137. Which signal was it? Type its number.', 9, '137 − 128 = 9, KILL. In containers, this nearly always means: it wanted more memory than it was allowed to have.'),
      match('What happens?', { 'Ctrl+C': 'INT: please stop', '`kill 812`': 'TERM: stop, and clean up', '`kill -9 812`': 'KILL: gone at once', '`kill -STOP 812`': 'It pauses' }, 'And `kill -0 812` sends nothing at all. It only looks whether 812 is there.'),
    ],
    ['`fork` doubles, `exec` changes the program, `wait` reads the end.', 'Most processes are waiting nearly all the time.', 'Zombie: dead, but the parent has not read its code.', 'First TERM, and only then KILL.', 'Exit code over 128: subtract 128, and you have the signal.'],
    [born, died, pick('A process is a zombie. What helps?', ['Its parent has to call `wait()`, or end', '`kill -9`', 'More memory', 'Nothing, only a restart'], 'It is dead already. Only its last number is still waiting for a reader.')],
  ),

  lesson(
    'Scheduling: who is next?',
    'calculate waiting times for four rules, and say what a real system does',
    [
      note(
        'One stove, ten cooks',
        'Ten processes are ready, but there is only one processor. The **scheduler** decides who may run, and for how long. When the time is up, a clock rings, and the kernel puts the next one on: a **context switch**. All registers are stored, and those of the next one are loaded.',
        'It was not always like this. In Windows 3.1, everybody had to give the processor back by himself (**cooperative**). If one program forgot it, everything stood still. Today the clock decides (**preemptive**).',
      ),
      note(
        'Four numbers',
        'A comes at 0 and needs 6 ms. B comes at 1 and needs 2. First come, first served: A A A A A A B B.',
        table(['Number', 'How', 'For B'], ['**Turn­around**', 'end − arrival', '8 − 1 = 7'], ['**Waiting**', 'turnaround − work', '7 − 2 = 5'], ['**Response**', 'first turn − arrival', '6 − 1 = 5'], ['**Through­put**', 'finished jobs per second', '2 in 8 ms']),
        'Who sits in front of the screen cares about the response. Who runs a payroll at night only cares about the throughput.',
      ),
      value('First come, first served. How many ms does C wait?', 6, 'A A A A A B B B C C. C starts at 8 and came at 2: 8 − 2 = 6.', talk([[0, 5], [1, 3], [2, 2]])),
      note('Try the rules', turns, list('**First come, first served**: fair at first sight. But if a long one is at the front, everybody stands behind it', '**Shortest job first**: the smallest possible average. Proven! But how do you know how long somebody needs?', '**Shortest rest first**: the same, but a new short one may interrupt', '**Taking turns** (round robin): everybody gets an answer soon')),
      value('Shortest job first, and nobody is interrupted. How many ms does B wait?', 7, 'A A A A A C C B B B. At 5, both B and C are there, and C is shorter. B starts at 8: 8 − 1 = 7.', talk([[0, 5], [1, 3], [2, 2]])),
      order('Taking turns, with slices of 2 ms. All three come at 0. A needs 3 ms, B needs 2, C needs 5. Who runs when?', ['A for 2 ms, 1 is left', 'B for 2 ms, finished', 'C for 2 ms, 3 are left', 'A for 1 ms, finished', 'C for 2 ms, 1 is left', 'C for 1 ms, finished'], 'Who is not finished goes to the end of the line.'),
      note(
        'How long is a slice?',
        'Each change costs time: a few microseconds for the registers, and much more until the caches are warm again. If the slices are too short, the processor only changes. If they are too long, you are back at “first come, first served”.',
        'Real systems take something between 1 and 100 ms. Your eye notices nothing below about 50.',
      ),
      value('A slice lasts 4 ms, and changing to the next one costs 1 ms. How many percent of the time are lost?', 20, '1 of 5 ms. With slices of 99 ms, it would only be 1 percent, but the tenth one in line waits for a second.'),
      pick('Shortest job first, and new short jobs come in all the time. What happens to the long one?', ['It may never get its turn', 'It is cut into short ones', 'It gets the processor every second time', 'It is deleted'], 'That is called **starvation**. The remedy is **aging**: the longer somebody waits, the more important he becomes.'),
      note(
        'How the real ones do it',
        list('**Several lines** with different importance. Who uses up his slices is a calculator, and falls down. Who keeps waiting for keys is a conversation, and goes up', '**Windows**: 32 levels. Who has waited for long gets a push', '**Linux**: whoever has had the least time so far is next. Since the end of 2023, it also counts who is in a hurry', '**Phones**: big cores for what you see, small ones for the rest. That saves battery'),
        'You can help: with `nice`, you say how polite a program is, from −20 (pushes forward) to 19 (lets everybody pass). One step is worth about a quarter more or less time. Only root may push forward.',
      ),
      cli('Start three programs that only calculate: `yes > /dev/null &`. Look at them with `top`. Then make the last one as polite as possible, with `renice 19 $!`, and look again.', linux({
        goals: [['Three of them are running', 'pgrep yes | wc -l', '^3$'], ['One has the niceness 19', 'ps -eo ni,comm | grep yes', '19 yes'], ['Two still have 0', "ps -eo ni,comm | grep -c ' 0 yes'", '^2$']],
        way: `yes > /dev/null &
yes > /dev/null &
yes > /dev/null &
top
renice 19 $!
top`,
      }), 'This computer has two cores. Before, everybody got two thirds of one. Now two get nearly everything, and the polite one only gets what is left.'),
      match('Which rule?', { 'A short job may interrupt a long one': 'Shortest rest first', 'Everybody gets a slice': 'Round robin', 'One long job stops all the others': 'First come, first served', 'The best average, but nobody knows the lengths': 'Shortest job first' }, 'And in real life: several of them at once.'),
    ],
    ['Waiting = end − arrival − work.', 'Shortest first has the best average, but long jobs can starve.', 'Round robin: soon an answer for everybody.', 'Short slices cost changes, long ones cost patience.', '`nice` 19 lets everybody pass.'],
    [waiting, waiting, lost],
  ),

  lesson(
    'Threads and races',
    'explain why two threads can lose money, and how a lock prevents it',
    [
      note(
        'Several workers in one house',
        'A process is a house, and a **thread** is somebody who works in it. Every process has at least one. If you make more, they all live in the same house:',
        table(['All share', 'Each has its own'], ['the code', 'place in the code (program counter)'], ['objects and global variables (heap)', 'registers'], ['open files', 'stack with its local variables']),
        'That makes them cheap: a new thread takes about 10 microseconds, a new process ten times as long. And they can hand each other data without asking the kernel. That is also the problem.',
      ),
      sort('Two threads of the same program. What do they share?', { Shared: ['A list that both know', 'A global counter', 'An open file'], Own: ['The variable i of a loop in a function', 'The place where it is in the code', 'The values in the registers'] }, 'Whatever only lives in your own function can hardly be destroyed by others.'),
      note(
        'One line is three steps',
        '`n++` looks like one thing. For the processor it is three:',
        raw('asm', `mov rax, [n]  ; fetch
add rax, 1    ; count
mov [n], rax  ; put back`),
        'And between any two of them, the clock may ring, or the other thread may be working on another core at the same time. Try it:',
        race,
      ),
      value('n is 5. Thread A fetches it. Thread B fetches it. A counts, and puts it back. B counts, and puts it back. What is n now?', 6, 'Both had 5 in their hand. One of the two was lost. That is a **race condition**: the result depends on who is faster.'),
      note(
        'With a lock',
        'So nobody may come in between. A **lock** (mutex) lets one in, and all others wait at the door. In {lang}:',
        by({
          java: [raw('java', `class Counter {
    private int n = 0;
    synchronized void add() { n++; }
    int get() { return n; }
}
Counter c = new Counter();
Runnable job = () -> {
    for (int i = 0; i < 100_000; i++) c.add();
};
Thread ana = new Thread(job);
Thread ben = new Thread(job);
ana.start();
ben.start();
ana.join();
ben.join();
System.out.println(c.get());`, { out: '200000' }), 'Without `synchronized`, it is a different number each time: 137,512, then 149,003. `join` waits until the thread is done.'],
          py: [raw('py', `from threading import Lock, Thread

n = 0
lock = Lock()

def job():
    global n
    for _ in range(100_000):
        with lock:
            n += 1

ana = Thread(target=job)
ben = Thread(target=job)
ana.start()
ben.start()
ana.join()
ben.join()
print(n)`, { out: '200000' }), 'For a long time, only one thread at a time could run Python code (the “GIL”). So races were rare, but not impossible. Since 3.14, there is officially a version without it. There you see them every day.'],
          ts: [raw('ts', `let balance = 1000;
const pause = () => new Promise((ok) => setTimeout(ok, 5));

async function take(pesos: number) {
  const now = balance;
  await pause();
  balance = now - pesos;
}
await Promise.all([take(100), take(200)]);
console.log(balance);`, { out: '800' }), 'JavaScript has one thread, so nobody interrupts `n++`. But at every `await`, somebody else may go on. Here 100 pesos were never taken off! The cure: do not keep an old value across an `await`. Write `balance -= pesos` after it.'],
          go: [raw('go', `var n int
var lock sync.Mutex
var both sync.WaitGroup

job := func() {
    defer both.Done()
    for i := 0; i < 100_000; i++ {
        lock.Lock()
        n++
        lock.Unlock()
    }
}
both.Add(2)
go job()
go job()
both.Wait()
fmt.Println(n)`, { out: '200000' }), 'Without the lock, it is a different number each time. `go run -race` finds such places for you. Use it in your tests.'],
          cs: [raw('cs', `var n = 0;
var key = new object();

void Job()
{
    for (var i = 0; i < 100_000; i++)
        lock (key) n++;
}
var ana = new Thread(Job);
var ben = new Thread(Job);
ana.Start();
ben.Start();
ana.Join();
ben.Join();
Console.WriteLine(n);`, { out: '200000' }), 'Without `lock`, it is a different number each time. For a simple counter, there is also `Interlocked.Increment(ref n)`.'],
          php: [raw('php', `file_put_contents('visits.txt', '0');

function visit(): void {
    $f = fopen('visits.txt', 'r+');
    flock($f, LOCK_EX);
    $n = (int) fgets($f);
    rewind($f);
    fwrite($f, (string) ($n + 1));
    flock($f, LOCK_UN);
    fclose($f);
}
visit();
visit();
echo file_get_contents('visits.txt'), "\\n";
unlink('visits.txt');`, { out: '2' }), 'In PHP, every visitor gets a process of his own, and they share no variables. So the race is where they meet: in files, and in the database. Without `flock`, two visitors at the same moment count as one.'],
          rust: [raw('rust', `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let n = Arc::new(Mutex::new(0));
    let mut all = vec![];
    for _ in 0..2 {
        let n = Arc::clone(&n);
        all.push(thread::spawn(move || {
            for _ in 0..100_000 {
                *n.lock().unwrap() += 1;
            }
        }));
    }
    for t in all {
        t.join().unwrap();
    }
    println!("{}", n.lock().unwrap());
}`, { out: '200000' }), 'Without the Mutex, Rust does not even compile it: “cannot be shared between threads safely”. The lock is a box around the value. You cannot get at it in another way.'],
        }),
      ),
      pick('Two threads put orders into the same list. Which part must be inside the lock?', ['Every access to the list, also reading', 'Only putting in', 'Only the first access', 'The whole program'], 'Who reads while somebody else is just rebuilding the list sees half a list. But if you lock everything, you have paid for two workers, and only one works.'),
      note(
        'Races outside of the program',
        'The same thing happens wherever somebody **looks first, and acts then**, and there is time in between:',
        list('Two people look for the last seat at the same moment. Both see “free”, both book it', '“Is the name still free?” Yes. A millisecond later, somebody else has it', 'A program checks that a file is harmless. Before it opens it, somebody exchanges the file. This is even an attack, and has a name: **TOCTOU**, time of check to time of use'),
        'The cure is always the same: look and act in **one** step. In the database: `UPDATE … WHERE free = 1`, or a UNIQUE rule. On Linux: `mkdir` either makes the folder, or says that it exists. Never both.',
      ),
      cli('Two backups must never run at the same time. Repair the script backup.sh: instead of looking whether the file /tmp/lock is there, it should try to make a folder: `if ! mkdir /tmp/lock 2>/dev/null; then`', linux({
        files: { '~/backup.sh': '#!/bin/bash\nif [ -e /tmp/lock ]; then\n  echo "Somebody is already at it"\n  exit 1\nfi\ntouch /tmp/lock\necho "Saving"\n' },
        start: 'chmod +x backup.sh',
        goals: [['The first one works', 'rm -rf /tmp/lock; ./backup.sh', '^Saving$'], ['The second one is sent away', 'rm -rf /tmp/lock; ./backup.sh; ./backup.sh', 'Saving\\nSomebody'], ['Nobody looks first', "grep -c -E '\\-e /tmp|touch' backup.sh", '^0$']],
        way: `sed -i 's|^if .*|if ! mkdir /tmp/lock 2>/dev/null; then|' backup.sh
sed -i '/^touch/d' backup.sh
cat backup.sh
./backup.sh`,
      }), 'Easier with `nano backup.sh`. Between `-e` and `touch`, there was a tiny gap. And in tiny gaps, things happen on servers, because they try it a million times a day.'),
      sort('Can there be a race?', { Yes: ['Two tabs change the same shopping cart', 'if the file does not exist: create it', 'counter++ in two threads'], No: ['Two threads read a list that never changes', 'Every thread has its own counter, and in the end they are added'] }, 'What never changes needs no lock. That is why so many people like values that cannot be changed.'),
      match('What is it?', { 'Two cores work at the same moment': 'Parallel', 'One cook, three pots, he goes to and fro': 'Concurrent', 'Thousands of light threads that belong to the language, not to the kernel': 'Goroutines, virtual threads', 'One thread that never waits, but gets called back': 'Event loop' }, 'With one core, everything can be concurrent, but nothing is parallel.'),
    ],
    ['Threads share the heap, each has its own stack.', '`n++` is three steps: fetch, count, put back.', 'Race: the result depends on who is faster.', 'A lock around every access, also the reading ones.', 'Look and act in one step.'],
    [pick('Two threads each count a shared number up 1,000 times, without a lock. What comes out?', ['Anything up to 2,000, each time different', 'Always 2,000', 'Always 1,000', 'An error'], 'And on your own computer, perhaps 2,000 a hundred times in a row. Until the presentation.'), pick('What do two threads of the same process NOT share?', ['Their stack', 'The heap', 'Open files', 'The code'], 'Local variables live there. So they are safe, as long as you do not hand them to others.')],
  ),
];
