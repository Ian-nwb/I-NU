import { careful, further, key, list, match, note, order, pick, raw, sort, table, value, type More } from '../types.ts';

export default {
  1: further([
    note(
      'Two modes of the processor',
      table(['Mode', 'Who runs there', 'May do'], ['kernel mode', 'the kernel, drivers', 'everything'], ['user mode', 'your programs', 'only their own memory']),
      'The processor itself enforces this. A program in user mode that tries to touch the disk directly is stopped and the kernel takes over.',
      'This is why a crashing game usually closes alone, while a crashing driver can take the whole machine with it: the driver runs inside the fence.',
    ),
    pick('Why can a bad driver crash the whole system?', ['It runs with the rights of the kernel', 'It is bigger than other programs', 'It uses the screen', 'It was written in Java'], 'No fence separates it from the rest.'),
    note(
      'A system call, step by step',
      'Your program wants to read a file. It cannot do that itself.',
      list('it puts the request where the kernel looks', 'it makes a **system call**, which switches to kernel mode', 'the kernel checks that you may read this file', 'the kernel reads, copies the data into your memory', 'the processor switches back to user mode'),
      'Each switch costs a little time. That is why good programs read a big block once instead of one letter a million times.',
    ),
    order('Bring a file read in order.', ['The program makes a system call', 'The kernel checks permission', 'The kernel reads the data', 'The program continues'], 'Ask, check, do, return.'),
  ], match('Who does it?', { 'shares out the processor': 'scheduler', 'talks to one device': 'driver', 'asks the kernel for something': 'system call' }, 'Parts of one system.')),

  2: further([
    note(
      'What a process owns',
      list('a number, the **PID**', 'its own memory: code, variables, the stack of calls', 'open files and connections', 'the user it runs as'),
      '**Threads** are several lines of work inside one process. They share its memory, which makes them cheap to start and easy to get wrong.',
      table(['', 'Process', 'Thread'], ['Memory', 'its own', 'shared'], ['A crash', 'ends that process', 'ends all of its threads']),
    ),
    pick('Two threads of one process share…', ['the memory of the process', 'nothing at all', 'only the screen', 'another computer'], 'Which is why they need care.'),
    note(
      'Looking and stopping',
      raw('sh', 'ps aux | grep node\ntop\nkill 4312\nkill -9 4312'),
      '`ps` lists processes and `top` shows them live. `kill` sends a polite request to stop, so the program can save its work. `kill -9` is forced: the kernel removes it at once.',
      careful('Use `-9` only when the polite way failed. A database killed like that may have to repair itself at the next start.'),
      key('A scheduler gives each ready process a short turn, many times a second.'),
    ),
    order('A program hangs. Bring your steps in order.', ['Find its PID', 'Send a normal kill', 'Wait a moment', 'Use kill -9'], 'Gentle first, force last.'),
  ], value('What is the short name of the number of a process?', ['PID', 'pid'], 'Process identifier.')),

  4: further([
    note(
      'The lost update',
      'Two threads add 1 to a counter that holds 5. Adding is three steps: read, add, write.',
      table(['Time', 'Thread A', 'Thread B'], ['1', 'reads 5', ''], ['2', '', 'reads 5'], ['3', 'writes 6', ''], ['4', '', 'writes 6']),
      'Two additions, but the counter is 6 instead of 7. Nothing crashed and no error appeared. That is what makes a **race condition** dangerous: it only happens when the timing is unlucky.',
    ),
    value('A counter is 10. Two threads each add 1 without a lock and both read before either writes. What does it hold?', 11, 'Both write 11.'),
    note(
      'Locks, and how not to deadlock',
      list('lock, do the smallest possible work, unlock', 'always unlock, even when an error happens', 'if you need two locks, **everyone takes them in the same order**'),
      'Deadlock: A holds the printer and wants the scanner, B holds the scanner and wants the printer. A fixed order (printer before scanner) makes that circle impossible.',
      'A database has the same problem with rows, and solves it by cancelling one of the two transactions.',
      key('A lock protects the data, not the code. Every access must use it.'),
    ),
    pick('How do you prevent this deadlock?', ['Take the locks in the same order everywhere', 'Add more threads', 'Never unlock', 'Restart every hour'], 'A circle of waiting cannot form.'),
  ], pick('The part that only one thread may run at a time is called…', ['critical section', 'kernel', 'page', 'pipe'], 'It is protected by a lock.')),

  5: further([
    note(
      'Pages and frames',
      'Memory is cut into equal pieces, often 4 KB. The pieces of a program are **pages**, the places in real memory are **frames**. A **page table** says which page lies where.',
      'To translate an address: divide by the page size. The result is the page, the remainder is the place inside it.',
      table(['Address', 'Page (÷ 1000)', 'Offset'], ['3,250', '3', '250'], ['7,004', '7', '4']),
      'With a page size of 1,000: if page 3 is in frame 9, address 3,250 is really at 9,250.',
    ),
    value('Page size 1,000. Page 2 is in frame 6. Where is address 2,040 really?', 6040, 'Frame 6 starts at 6,000, plus offset 40.'),
    note(
      'Thrashing',
      'When programs need far more memory than there is, pages are thrown out and fetched back all the time. The disk is thousands of times slower than memory, so the computer spends its time **waiting** instead of working.',
      list('the disk light stays on', 'everything, even the mouse, stutters', 'the processor is surprisingly idle'),
      'The cure is to need less or have more: close programs, fix a leak, or add RAM.',
      careful('A memory leak is memory that a program keeps although it will never use it again.'),
    ),
    pick('The computer crawls, the disk is busy, the processor is idle. Likely?', ['Too little memory, constant swapping', 'A broken screen', 'A slow network', 'Too many colors'], 'Pages move back and forth.'),
  ], value('With LRU, which page goes first: the one used longest ago or the newest? Answer “oldest” or “newest”.', 'oldest', 'Least recently used.')),

  6: further([
    note(
      'Names point to inodes',
      'On Linux a file is described by an **inode**: owner, rights, size, where the blocks are. A folder is a list of names, each pointing to an inode.',
      table(['Action', 'What really changes'], ['rename', 'the name in the folder'], ['move on the same disk', 'which folder lists it'], ['move to another disk', 'all data is copied'], ['delete', 'the name; space is freed when nobody uses it']),
      'That explains a puzzle: a deleted log file that a server still has open keeps eating space until the server closes it.',
    ),
    pick('Why is renaming a 20 GB file instant?', ['Only the name in the folder changes', 'The disk is magic', 'The file is compressed', 'The data is copied in the background'], 'The blocks stay where they are.'),
    note(
      'Finding your way',
      raw('sh', 'pwd\nls -la\ncd ..\ncd ~\ndu -sh *\ndf -h'),
      '`pwd` says where you are, `..` is the folder above, `~` your home. `du` measures folders and `df` shows how full each disk is.',
      list('a path that starts with `/` is **absolute**', 'any other path is **relative** to where you stand'),
      careful('Scripts run by a timer start in another folder than you expect. Use absolute paths there.'),
    ),
    pick('Which is an absolute path?', ['/var/log/app.log', 'log/app.log', '../app.log', './app.log'], 'It starts at the root.'),
  ], match('Command and answer', { 'pwd': 'where am I', 'df -h': 'how full are the disks', 'du -sh': 'how big is this folder' }, 'Three everyday questions.')),

  7: further([
    note(
      'Reading the ten letters',
      raw('sh', '-rwxr-x---  1 ana web  812  deploy.sh'),
      table(['Part', 'For', 'Here'], ['1st', 'the kind', '- is a file, d a folder'], ['2–4', 'owner (ana)', 'read, write, run'], ['5–7', 'group (web)', 'read, run'], ['8–10', 'everybody else', 'nothing']),
      'In numbers, r = 4, w = 2, x = 1, added per group. So this file is `750`.',
      'For a folder, x means “may enter it”. A folder with r but not x shows names that you cannot open.',
    ),
    value('Which number is `rwxr-xr-x`?', 755, '7 for the owner, 5 for group and others.'),
    note(
      'Least privilege',
      'Give every user and program only the rights it needs for its job, and no more.',
      list('use `sudo` for single commands instead of logging in as root', 'run a web server as its own user', 'keys and passwords: readable by the owner only (`600`)'),
      careful('`chmod -R 777` “fixes” a permission error by letting everyone change everything. It is a hole, not a fix.'),
      key('When something is denied, ask who needs what, then grant exactly that.'),
    ),
    value('Which number gives the owner read and write, and nobody else anything?', 600, 'rw is 6, then two zeros.'),
  ], pick('What does `x` on a folder allow?', ['Entering it', 'Deleting the disk', 'Reading file contents anywhere', 'Changing the owner'], 'It is the right to pass through.')),

  8: further([
    note(
      'Copy, move, remove',
      raw('sh', 'mkdir backup\ncp report.txt backup/\nmv draft.txt final.txt\nrm old.txt\nrm -r oldfolder'),
      '`cp` copies, `mv` moves or renames, `rm` removes. There is **no recycle bin** here.',
      careful('Before `rm` with a pattern, run `ls` with the same pattern. You then see exactly what would disappear.'),
      'Names with spaces need quotes: `cd "My Files"`. Without them the shell reads two names.',
    ),
    order('You want to remove all .tmp files safely.', ['Go to the right folder', 'List *.tmp', 'Read the list', 'Remove *.tmp'], 'Look before you delete.'),
    note(
      'Asking for help',
      list('`man ls` opens the manual; leave it with q', '`ls --help` prints a short summary', 'the arrow up key brings back earlier commands', '**Ctrl + C** stops what is running', '**Ctrl + R** searches your history'),
      'Nobody remembers all options. Experienced people look them up all day; they just know where.',
      key('Tab completes names. If it does not complete, you are probably in the wrong place or spelled it wrong.'),
    ),
    pick('A command runs forever. Which keys stop it?', ['Ctrl + C', 'Ctrl + S', 'Alt + Tab', 'Shift + Enter'], 'It sends an interrupt.'),
  ], match('Command and job', { 'cp': 'copy', 'mv': 'move or rename', 'rm': 'remove', 'mkdir': 'make a folder' }, 'The daily four.')),

  9: further([
    note(
      'Building a pipeline step by step',
      raw('sh', "cat access.log\ncat access.log | cut -d' ' -f1\n... | sort\n... | uniq -c\n... | sort -rn | head -5"),
      'Take the first column (the address), sort it so equal lines meet, count each, sort by the count, keep five.',
      '`uniq` only joins **neighboring** lines, which is why `sort` comes first.',
      key('Add one step, look at the output, add the next.'),
    ),
    pick('Why sort before `uniq -c`?', ['uniq only merges lines that stand next to each other', 'sort removes errors', 'uniq needs capital letters', 'It runs faster on the screen'], 'Scattered duplicates would be counted separately.'),
    note(
      'Scripts that fail loudly',
      raw('sh', '#!/bin/sh\nset -eu\nSRC="$HOME/notes"\ncp -r "$SRC" "/mnt/backup/notes-$(date +%F)"\necho done'),
      '`set -e` stops at the first failed command, `-u` stops on a variable that was never set. Quotes keep names with spaces whole.',
      table(['Sign', 'Sends'], ['>', 'output into a file, replacing it'], ['>>', 'output to the end of a file'], ['2>', 'error messages'], ['|', 'output into the next program']),
    ),
    match('Sign and effect', { '>': 'replaces the file', '>>': 'adds to the file', '|': 'feeds the next program' }, 'Three ways to send output.'),
  ], value('Which number means that a command succeeded?', 0, 'Exit code 0 is success.')),

  10: further([
    note(
      'Virtual machine or container',
      table(['', 'Virtual machine', 'Container'], ['Contains', 'a whole system with its kernel', 'the app and its files'], ['Starts in', 'a minute', 'a second or so'], ['Size', 'gigabytes', 'often megabytes'], ['Separation', 'stronger', 'weaker, one shared kernel']),
      'A container answers “it works on my machine”: the same package runs on the laptop of a developer and on the server.',
    ),
    pick('What do containers on one host share?', ['The kernel', 'All their files', 'One password', 'Nothing'], 'That is why they are light.'),
    note(
      'Sharing out a host',
      'The host must keep something for itself. Count before you create.',
      table(['Host', 'Uses'], ['16 GB RAM', 'all of it'], ['the host system', '4 GB'], ['left for guests', '12 GB'], ['guests of 4 GB', 'three']),
      'A virtual disk that may grow to 100 GB can promise more space in total than the real disk has. When it really fills up, every guest suffers at once.',
      careful('A snapshot lives on the same disk as the machine. If the disk dies, both are gone.'),
    ),
    value('A host has 24 GB, keeps 4 GB. How many guests of 5 GB fit?', 4, '20 ÷ 5 = 4.'),
  ], sort('Which would you use?', { 'virtual machine': ['run Windows on a Linux laptop', 'test a kernel change'], 'container': ['ship one web app', 'run a database for a project'] }, 'A different kernel needs a virtual machine.')),

  12: further([
    note(
      'Three layers of renting',
      table(['Model', 'You manage', 'Example'], ['IaaS', 'system, runtime, app', 'a virtual server'], ['PaaS', 'your app and data', 'a hosting platform'], ['SaaS', 'only your content', 'web mail']),
      'The higher you go, the less work and the less control. A student project usually starts on a platform, because nobody wants to patch a server at midnight.',
    ),
    match('Which model?', { 'a bare virtual server': 'IaaS', 'push your code and it runs': 'PaaS', 'online documents': 'SaaS' }, 'Who does the maintenance decides.'),
    note(
      'Regions, uptime and surprises',
      list('choose a region near your users: distance adds delay', '99.9% uptime still allows about 43 minutes down per month', 'set a **budget alert** on the first day', 'delete test resources; a forgotten server bills every hour'),
      careful('A leaked cloud key can be used by strangers to start expensive machines on your bill. Never put keys into a repository.'),
      key('The provider secures the cloud; you secure what you put into it.'),
    ),
    pick('What protects you from a surprise bill?', ['A budget alert and deleting unused resources', 'A longer password on your laptop', 'A bigger server', 'Using the cloud only at night'], 'You learn early and pay for less.'),
  ]),
} satisfies More;
