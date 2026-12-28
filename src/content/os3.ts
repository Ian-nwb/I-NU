/** Operating Systems, classes 10 to 13, the labs and the project. */
import { armSum, armWay, arm, intime, raid, rwx } from './toys/os.ts';
import { asks, careful, cli, flow, graph, int, key, lab, lesson, linux, list, match, note, one, order, pick, project, shell, sort, steps, table, value, type Maker } from './types.ts';

/* -------------------------------------------------------- questions with new numbers */

const travel: Maker = (r) => {
  const head = 50;
  const asks_: number[] = [];
  while (asks_.length < 4) {
    const x = int(r, 1, 19) * 10;
    if (x !== head && !asks_.includes(x)) asks_.push(x);
  }
  const rule = one(r, [0, 2] as const);
  const way = armWay(head, asks_, rule);
  return value(`The arm stands at track ${head}. Wanted are ${asks_.join(', ')}, in this order. ${rule === 0 ? 'First come, first served' : 'Elevator: first upwards to the last one, then downwards'}. Over how many tracks does it move altogether?`, armSum(way), `${way.join(' → ')}: ${way.slice(1).map((x, i) => Math.abs(x - way[i]!)).join(' + ')} = ${armSum(way)}.`);
};
const room: Maker = (r) => {
  const n = int(r, 2, 4) * 2;
  const t = one(r, [2, 4, 8] as const);
  const [level, use, why] = one(r, [
    ['RAID 5', n - 1, 'one disk is needed for calculating back'],
    ['RAID 6', n - 2, 'two disks are needed for calculating back'],
    ['RAID 10', n / 2, 'everything is there twice'],
  ] as const);
  return value(`${n} disks with ${t} TB each, as ${level}. How many terabytes can you use?`, use * t, `${why[0]!.toUpperCase()}${why.slice(1)}: ${use} · ${t} = ${use * t}.`);
};
const digits: Maker = (r) => {
  const [text, n, why] = one(r, [
    ['rw-r-----', 640, 'rw is 6, r is 4, nothing is 0'],
    ['rwxr-x---', 750, 'rwx is 7, r-x is 5'],
    ['rwxrws---', 2770, 'the s of the group is a 2 in front'],
    ['rwxrwxrwt', 1777, 'the t is a 1 in front'],
    ['rwsr-xr-x', 4755, 'the s of the owner is a 4 in front'],
  ] as const);
  return value(`Which number is \`${text}\`?`, n, `${why[0]!.toUpperCase()}${why.slice(1)}.`);
};

const SESSIONS = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`/srv/shop/sessions/s${1000 + i * 7}`, 'x']));

export const OS3 = [
  lesson(
    'File systems',
    'explain what a file really is, and repair a disk that is full although it is empty',
    [
      note(
        'A file is a number',
        'On the disk, a file has no name, but a number, the **inode**. Under this number stands everything about it: size, owner, rights, times, and where its pieces are. The **name** only stands in the folder. A folder is a list: this name belongs to that number.',
        shell(`echo "Rice 48" > prices.txt
ls -i prices.txt
stat -c '%i: %s bytes, %h name' prices.txt`),
        'So renaming does not touch the file at all. And a file may have two names: `ln` writes a second line with the same number. That is a **hard link**. With `ln -s` you make a **symbolic link**: a small file of its own, in which only stands: look over there.',
      ),
      cli('Give prices.txt a second name, backup.txt (`ln`). Then make a sign with the name latest that points to prices.txt (`ln -s`). Delete prices.txt, and look what the two others say now.', linux({
        start: 'echo "Rice 48" > prices.txt',
        goals: [['backup.txt still has the text', 'cat backup.txt', '^Rice 48$'], ['latest is a sign', 'ls -l latest', 'latest -> prices\\.txt'], ['prices.txt is gone', 'ls | grep -c prices', '^0$']],
        way: `ln prices.txt backup.txt
ln -s prices.txt latest
rm prices.txt
cat backup.txt
cat latest`,
      }), '`rm` only crosses out a name. The file is gone when it has no name left. The sign still points to a name that no longer exists.'),
      asks(`echo "Rice" > a.txt
ln a.txt b.txt
echo "Soap" >> b.txt
cat a.txt | wc -l`, '2', ['1', '0', '3'], 'a.txt and b.txt are not two files, but two names of one. Who writes into one, writes into the other.'),
      note(
        'Where are the pieces?',
        'The disk consists of blocks with 4 KB. Which ones belong to my film? There are three ways to note that:',
        table(['Way', 'Idea', 'Trouble'], ['**In one piece**', 'begins at 500, 80 long', 'holes, and what if it grows?'], ['**Chain** (FAT)', 'each block says which one is next', 'for the end, one has to walk through all'], ['**List** (inode)', 'the file has a list of its blocks', 'long files need long lists']),
        'Linux took the list. A few addresses stand in the inode itself, then comes the address of a block **full of addresses**, then one of a block full of such blocks. Today one mostly writes down whole stretches: “from 500 on, 80 pieces”. These are called **extents**.',
      ),
      value('An old inode has room for 12 addresses of blocks, and for one address of a block that is full of addresses. A block has 4,096 bytes, an address 4. How many blocks can the file have at most?', 1036, '4,096 / 4 = 1,024 addresses fit into the block. 1,024 + 12 = 1,036, so about 4 MB. For more, there are blocks with blocks with addresses.'),
      note(
        'Which one for the stick?',
        table(['Name', 'Where', 'Good to know'], ['**FAT32**', 'everywhere, also in the car', 'a file may have at most 4 GB'], ['**exFAT**', 'sticks, cameras', 'big files, readable everywhere'], ['**NTFS**', 'Windows', 'rights, journal'], ['**ext4**', 'Linux', 'rights, journal'], ['**APFS**', 'Apple', 'snapshots, made for SSDs']),
      ),
      pick('A film has 5 GB. The stick has 20 GB free, but Windows says that the file is too large. Why?', ['The stick has FAT32', 'The stick is broken', 'The film is protected', '5 GB need 25 GB of room'], 'Format it with exFAT, but first copy away what is on it: formatting deletes everything.'),
      cli('“No space left on device”. But `df -h` says that half of the disk is free! Look at `df -i`, find the folder with too many small files in /srv/shop, and empty it. The folder itself has to stay.', linux({
        files: { '/srv/shop/prices.txt': 'Rice 48\n', ...SESSIONS },
        inodes: [65536, 65536],
        goals: [['One can make new files again', 'touch /tmp/try && echo ok; rm -f /tmp/try', '^ok$'], ['The folder is still there', 'ls -d /srv/shop/sessions', 'sessions$'], ['The prices are still there', 'cat /srv/shop/prices.txt', 'Rice 48']],
        way: `df -h
df -i
ls /srv/shop
ls /srv/shop/sessions | wc -l
sudo rm /srv/shop/sessions/*`,
      }), 'The number of inodes is fixed when the disk is formatted. Millions of tiny files use them up, long before the disk is full. Typical: sessions, caches, mails that nobody ever deleted.'),
      note(
        'Save without fear',
        'The power goes out while you are writing. What is in the file now? Half of it. The **journal** of the system saves the folders and lists, but not always your text. This is how careful programs do it:',
        steps('Write everything into a **new** file beside it: `prices.tmp`', '`fsync`: it must really be on the disk now, not only in the cache', '`rename` it to `prices.txt`'),
        'Renaming happens in one step. Whoever opens the file sees the old one or the new one, but never something in between. Editors do it like this, databases do it like this, and you can, too.',
      ),
      order('Save a file so that a power cut can do no harm.', ['Write everything into prices.tmp', 'fsync: wait until it is on the disk', 'Rename prices.tmp to prices.txt', 'Now tell the user: “Saved”'], 'Many programs say “Saved” after the first step. That is a hope, not a fact.'),
      note(
        'Never overwrite',
        'Newer systems like APFS, Btrfs and ZFS do the same for everything: a changed block is written to another place, and then the list is switched over (**copy on write**). So a **snapshot** costs nothing: one simply keeps the old list.',
        careful('A snapshot is no backup. It is on the same disk, and it dies with it.'),
        shell(`truncate -s 1G big.img
ls -lh big.img
du -h big.img`),
        'And a riddle: a gigabyte that needs no room? The file has a **hole**. The list says: nothing here, only zeros. Disks of virtual machines look like this, and they grow when they are used.',
      ),
    ],
    ['The inode is the file. The name only stands in the folder.', 'Hard link: a second name. Symbolic link: a sign.', '`df -i`: the inodes can run out, too.', 'New file, `fsync`, rename: never half a file.', 'A snapshot is no backup.'],
    [pick('Where does the name of a file stand?', ['In the folder', 'In the inode', 'In the first block of the file', 'In the journal'], 'That is why one file can have two names.'), pick('What does `rm` do?', ['It crosses out a name. If it was the last one, the file is gone', 'It overwrites the file with zeros', 'It moves the file into a trash can', 'It empties the file, but keeps the name'], 'The content stays on the disk until something else is written there. That is why one can sometimes rescue it, and why you should not sell a disk just like that.')],
  ),

  lesson(
    'Disks and devices',
    'explain what an arm, a flash cell and a RAID mean for your data, and take out a stick without a loss',
    [
      note(
        'If a nanosecond were a second',
        table(['Fetch from', 'Really', 'As if it were'], ['the cache', '1 ns', '1 second'], ['the memory', '100 ns', '2 minutes'], ['an SSD', '100 µs', 'a bit more than a day'], ['a hard disk', '10 ms', '4 months'], ['a server in America', '200 ms', '6 years']),
        'So a program that waits for a disk is as if you ordered something by ship. No wonder that the scheduler lets somebody else work in the meantime.',
      ),
      note('The arm', 'A **hard disk** has turning plates, and an arm above them. First it moves to the right track (seek), then it waits until the right place comes by (rotation). That is why the order matters:', arm, 'With an SSD, there is no arm, and nobody has to sort anything.'),
      value('A disk turns 6,000 times per minute. How many milliseconds does one turn take?', 10, '100 turns per second, so 10 ms. On average, one waits half a turn, 5 ms. A processor calculates 15 million steps in that time.'),
      value('The arm stands at 50. Wanted are 20, 90 and 60. The nearest first (SSTF). Over how many tracks does it move altogether?', 110, '50 → 60 (10) → 90 (30) → 20 (70): 110. First come, first served would be 30 + 70 + 30 = 130.'),
      note(
        'The SSD: flash cells',
        'An SSD has no moving parts. But it has a strange rule: one can **write** small pages, but only **erase** big blocks. So it never overwrites. It writes the new version somewhere else, and cleans up later, when nobody is looking.',
        list('Every cell survives only a few thousand erasings. So the SSD spreads the work over all of them: **wear leveling**', 'With **TRIM**, the system tells it which blocks are free. Otherwise it would carry dead files around with it', 'Sorting the pieces (defragmenting) makes no sense, and only wears it out', 'If it is nearly full, it gets slow: no room to clean up. Leave 10 percent free'),
      ),
      sort('Hard disk or SSD?', { 'Hard disk': ['Makes noise, and breaks if it falls', 'It matters where the pieces lie', 'Cheap for 20 terabytes of films'], SSD: ['No waiting for an arm', 'Cells wear out by writing', 'Needs TRIM'] }, 'In a laptop, always an SSD. For the backup in the closet, a hard disk is still fine.'),
      note('Several disks as one', raid, 'RAID 5 stores one more number: the XOR of all others. From 1, 0 and 1 it is 0. If one of them is lost, the XOR of the rest brings it back: 1 xor 1 xor 0 = 0.', careful('RAID protects from a broken disk. Not from `rm`, not from ransomware, not from a fire. It is **no backup**.')),
      value('Six disks with 4 TB each, as RAID 6. How many terabytes can you use?', 16, 'Two of them are needed for calculating back: 4 · 4 = 16. So any two of them may break.'),
      note(
        'Everything is a file',
        'On Linux, devices are files, too. `open`, `read`, `write`, `close` work for all of them. The driver behind it does the translation.',
        shell('ls -l /dev/null /dev/sda /dev/tty'),
        table(['File', 'Is'], ['`/dev/sda`', 'the first disk. `b`: whole **b**locks'], ['`/dev/tty`', 'my terminal. `c`: one letter (**c**haracter) after the other'], ['`/dev/null`', 'swallows everything, and is always empty'], ['`/dev/zero`', 'zeros without an end'], ['`/dev/urandom`', 'random bytes, also good for keys']),
      ),
      asks('echo "Goodbye" > /dev/null\ncat /dev/null | wc -c', '0', ['7', '8', 'cat: /dev/null: Permission denied'], 'Whatever you throw in is gone. `2> /dev/null` means: I do not want to see the errors.'),
      note(
        'Why “eject”?',
        'You copy a film to the stick, and it says “done” after a second. A lie! The film is only in the memory, in the **page cache**. The kernel writes it to the stick when it has time. That makes everything fast, and is dangerous if you pull the stick out.',
        'Ejecting (`umount`) means: write everything out now, close the books, and nobody opens anything there any more. `sync` only does the first part.',
      ),
      cli('A friend gives you a stick. Find it with `lsblk`, hang it in at /mnt, copy beach.jpg into your home folder, and take the stick out again.', linux({
        stick: { name: 'FOTOS', size: '7.5G', files: { 'beach.jpg': 'sand, sea, sun\n', 'music/song.mp3': 'la la la\n' } },
        goals: [['beach.jpg is in your folder', 'cat ~/beach.jpg', 'sand'], ['The stick is out', 'mount | grep -c sdb1', '^0$']],
        way: `lsblk
sudo mount /dev/sdb1 /mnt
ls /mnt
cp /mnt/beach.jpg ~
sudo umount /mnt`,
      }), 'On a desktop, a program does the mounting for you. On a server, you are that program. “Target is busy” means: somebody, perhaps you, is still standing in the folder.'),
      order('Take out a stick safely.', ['Close all files on it', 'Eject: the kernel writes out what is still in the cache', 'Wait until it says that it is done', 'Pull it out'], 'If the light is blinking, somebody is still writing.'),
    ],
    ['A disk is a hundred thousand times slower than the memory.', 'Hard disk: the way of the arm counts. SSD: the number of erasings.', 'RAID is no backup.', '`/dev/null` swallows everything.', 'Eject first: the cache has to be written out.'],
    [travel, room, pick('You copied something to a stick. When is it safe to pull it out?', ['After ejecting', 'When the copy window is closed', 'After 10 seconds', 'At any time'], 'The window closes when everything is in the cache, not on the stick.')],
  ),

  lesson(
    'Users, rights, sandboxes',
    'set up a folder for a team, and explain what a container is made of',
    [
      note(
        'Who may do what, and with which thing?',
        'You can imagine all rights as a huge table: a row for everybody, a column for every thing. Nobody stores it like that. There are two ways to cut it:',
        table(['Cut by', 'Means', 'Like'], ['**column**: ACL', 'at each thing hangs a list: who may do what', 'the guest list at the door'], ['**row**: capability', 'everybody carries his rights with him', 'a key, or a ticket']),
        'The rights `rwxr-x---` are a very short guest list with three entries. Longer ones exist, too: `setfacl -m u:ben:r file` lets only Ben read in addition. And an open file is a key: whoever has the number can read, even if he may not open the file himself.',
      ),
      sort('Guest list, or key?', { 'Guest list (ACL)': ['rw-r-----', 'A shared document: Ana may edit, Ben may read', 'The rules of a firewall'], 'Key (capability)': ['“Anyone with this link can view”', 'An open file with the number 3', 'A token for an API'] }, 'A list is easy to change, a key is easy to pass on. For exactly the same reason, a lost key is dangerous.'),
      note('Three more bits', 'Besides r, w and x there are three rarely known ones:', shell('ls -l /usr/bin/passwd\nls -ld /tmp'), list('**s** at the owner (4000): whoever starts the program is its owner for this time. That is how you can change your password, although the file belongs to root', '**s** at the group of a folder (2000): what is made in it belongs to this group', '**t** on a folder (1000): only the owner may delete his things in it. That is why nobody can delete your files in /tmp'), rwx),
      value('Which number is `rwxrws---`?', 2770, 'The s of the group is a 2 in front. rwx is 7, and rws has all three as well: 7. Others: 0.'),
      cli('Ana and Ben work together in /srv/shop. They are both in the group shop. Set it up so that new files belong to the group (s), nobody can delete what belongs to the other one (t), and strangers see nothing.', linux({
        files: { '/srv/shop/prices.txt': 'Rice 48\n' },
        users: { ben: ['shop'] },
        start: 'sudo usermod -aG shop ana',
        goals: [['The folder belongs to the group shop', 'stat -c %G /srv/shop', '^shop$'], ['The rights are right', 'stat -c %a /srv/shop', '^3770$'], ['New files belong to the group', 'sudo -u ben touch /srv/shop/b.txt; stat -c %G /srv/shop/b.txt; sudo rm -f /srv/shop/b.txt', '^shop$']],
        way: `ls -ld /srv/shop
sudo chgrp shop /srv/shop
sudo chmod 3770 /srv/shop
ls -ld /srv/shop`,
      }), '3 is 2 + 1: s for the group, and t. In letters: `chmod u=rwx,g=rwxs,o=,+t`.'),
      note(
        'What do new files get?',
        'A program asks for 666 for a file, and 777 for a folder. Your **umask** says what is taken away from that:',
        shell(`umask
umask 027
touch report.txt
ls -l report.txt | cut -d' ' -f1`),
        '027: take nothing from the owner, writing from the group, everything from the others. On a server with several people, that is a good value.',
      ),
      value('Your umask is 022. You make a new folder. Which rights does it have? Type the three digits.', 755, '777 without 022. A file would have 644.'),
      note(
        'Programs are strangers, too',
        'All these rights ask: **which person** is it? But the game that you downloaded runs as you. So it may read your thesis, your photos, and your passwords in the browser. The old model never thought of that.',
        'So a second question was added: **which program** is it?',
        list('**Android**: every app is a user of its own, with a number of its own. For photos and the microphone, it has to ask you', '**iPhone**: every app sits in its own box', '**Browser**: every page runs in a process that may do nearly nothing', '**Linux servers**: SELinux and AppArmor say what each program may touch, even if it runs as root'),
        'Such a box is called a **sandbox**.',
      ),
      pick('A photo app wants to read your contacts, know where you are, and use the microphone. What do you do?', ['Refuse, and see whether it works without them', 'Allow, otherwise it will not start', 'Allow, Android has checked it', 'Turn the phone off'], '**Least privilege**: everybody gets only what he needs for his work. That holds for apps, for users, and for your own server program.'),
      note(
        'What is a container made of?',
        'A container is no small computer. It is a normal process on which the kernel has put blinkers:',
        table(['Part', 'Does'], ['**Name­spaces**', 'it only sees its own processes, network, files, users'], ['**cgroups**', 'it may use at most so much processor and memory'], ['**Capa­bilities**', 'root is cut into about 40 pieces, and it gets few of them'], ['**Layers**', 'its own folders, from an image']),
        graph([['a', 'Container A---“I am process 1”', 0, 0, 'blue'], ['b', 'Container B---“I am process 1”', 1, 0, 'red'], ['k', 'One kernel---knows them as 4711 and 4802', 0.5, 1, 'gold']], [['a', 'k'], ['b', 'k']]),
        'All of them share one kernel. So a hole in the kernel is a hole in all of them. Who wants more separation takes a virtual machine.',
      ),
      match('Who takes care of it?', { 'The container cannot see the processes of the others': 'Name­space', 'It gets at most 512 MB': 'cgroup', 'It may not set the clock, although it is root': 'Capa­bility', 'Which file system is at /': 'Layers of the image' }, 'With these four parts, you could build a small Docker yourself. People have done it in a hundred lines.'),
    ],
    ['ACL: a list at the thing. Capability: a key in the hand.', '4000 runs as the owner, 2000 inherits the group, 1000 protects from deleting.', 'umask is taken away from 666 and 777.', 'Sandbox: ask which program it is, not only which person.', 'Container = namespaces + cgroups + capabilities + layers.'],
    [digits, digits, pick('Why can you delete nothing that belongs to others in /tmp?', ['Because of the t on the folder', 'Because /tmp belongs to root', 'Because of your umask', 'Because /tmp is in the memory'], 'Without the t, everybody who may write into a folder could also delete everything in it.')],
  ),

  lesson(
    'Phones, servers, spaceships',
    'choose a system for a purpose, and check whether tasks are done in time',
    [
      note(
        'A phone is not a small laptop',
        'Under Android there is a Linux kernel, under the iPhone the one of macOS. But the rules above it are different, because of the battery, and because nobody closes apps:',
        list('One app is in front. All others are put to sleep after a short time', 'Who wants to go on working (music, navigation) must show a notification', 'If memory gets short, apps are closed without asking. So an app must be able to end **at any moment**, and to save before', 'At night, the phone sleeps deeply, and all apps wake up together for a minute'),
        'Closing all apps by swiping saves nothing. On the contrary: the next time, everything has to be loaded anew, and that needs more power.',
      ),
      order('An Android phone runs out of memory. Who is closed first?', ['Apps that you left hours ago', 'A service in the background, for example a backup', 'The app that plays music', 'The app that you are looking at'], 'The nearer to your eyes and ears, the later.'),
      note(
        'In time, or never',
        'The airbag must open after 30 milliseconds. After 60 ms it is of no use any more. Such systems are called **real-time** systems. That does not mean fast, but **reliable**: the answer comes before the deadline, always.',
        table(['Kind', 'Too late means', 'For example'], ['**hard**', 'an accident', 'airbag, brakes, pacemaker'], ['**soft**', 'annoying', 'film, game, video call'], ['none', 'nobody cares', 'a backup']),
        'For that, there are small systems of their own: FreeRTOS on a chip for two dollars, QNX in cars, VxWorks on Mars. And since the end of 2024, normal Linux can do it, too, if you switch it on when building the kernel.',
      ),
      note('Will everything be ready?', intime, 'If tasks come regularly, one can calculate: for each, time divided by period, and add it all up. Over 100%, it is impossible. Below, “earliest deadline first” always makes it. The simple rule “shortest period first” is only sure of it up to about 70%.'),
      value('Task A needs 1 ms every 4 ms. B needs 2 ms every 8 ms. C needs 3 ms every 12 ms. For how many percent of the time is the processor busy?', 75, '1/4 + 2/8 + 3/12 = 25% + 25% + 25%.'),
      sort('Hard, soft, or not at all?', { Hard: ['The brakes of a car', 'A pacemaker'], Soft: ['A video call', 'A game with 60 pictures per second'], 'Not at all': ['A program that prints the bills at night'] }, 'Hard real time is not about speed. A slow computer that always answers after 5 ms is better than a fast one that sometimes needs 50.'),
      note(
        'A family tree',
        table(['Year', 'What'], ['1969', '**Unix**: two people at Bell Labs, a computer nobody wanted, and a game about space travel'], ['1973', 'Unix is rewritten in **C**. Now it runs on other computers, too'], ['1983', '**GNU**: a free Unix, everything except the kernel'], ['1991', '**Linux**: “just a hobby”, writes a student from Helsinki'], ['1993', '**Windows NT**, the ancestor of every Windows today'], ['2001', '**Mac OS X**, a Unix with a beautiful face'], ['2008', '**Android**, with a Linux kernel']),
        'So nearly every device around you is a Unix, or a close relative of one. Except Windows. And the 500 fastest computers in the world have all been running Linux since 2017.',
      ),
      order('What came first?', ['Unix', 'The language C', 'Linux', 'Mac OS X', 'Android'], 'Each of them stands on the shoulders of the one before.'),
      note(
        'Which one do I take?',
        flow(['start', 'What is it for?'], ['ask', 'Must it answer in time, always?'], ['io', 'Yes: a real-time system'], ['ask', 'Is it a server?'], ['io', 'Yes: Linux'], ['ask', 'Does everybody have to be able to use it?'], ['io', 'Yes: whatever they know'], ['start', 'You want to learn? Linux, in a virtual machine']),
        'And the kernel? You will hardly ever write one. But every program of yours lives in one, and now you know what it is complaining about.',
      ),
      match('Who fits?', { 'The motor of a drone': 'FreeRTOS', 'A web shop for a million people': 'Linux on servers', 'The computer in the office of a school': 'Windows', 'An old laptop with 2 GB of memory': 'A light Linux' }, 'There is no best system. There is one that fits.'),
      note(
        'Where to go from here',
        list('**“Operating Systems: Three Easy Pieces”**: a whole book, free on the internet, funny, and better than most that cost money', '**xv6**: a complete small Unix for students, about 10,000 lines. You can read all of it', '**Linux From Scratch**: build your own system, step by step. You need a weekend and a lot of coffee'),
        key('Everything on a computer was made by people like you. It can be understood.'),
      ),
    ],
    ['On a phone, an app must be able to end at any moment.', 'Real time means: in time, always. Not: fast.', 'Add up time / period. Over 100% is impossible.', 'Nearly everything around you comes from Unix.', 'There is no best system, only one that fits.'],
    [pick('What does “real time” mean?', ['The answer always comes before the deadline', 'Everything is very fast', 'The clock is exact', 'It runs without a kernel'], 'Slow is fine, as long as it can be relied on.'), pick('Which kernel does Android have?', ['Linux', 'Its own, written by Google', 'The one of Windows CE', 'None, only Java'], 'You are perhaps holding a Linux in your hand.')],
  ),

  lab(
    'Somebody eats the computer',
    'Six mornings of an administrator, at a command line.',
    cli('Everything is slow. Find the process that takes the most processor time, and end it politely. All others stay.', linux({
      procs: [['nginx', 'www-data', 1.5, 0.9], ['thumbnails --all', 'ana', 99.1, 3.4], ['mysqld', 'root', 4, 12]],
      goals: [['The hungry one is gone', 'pgrep thumbnails | wc -l', '^0$'], ['nginx and mysqld are running', "pgrep 'nginx|mysqld' | wc -l", '^2$']],
      way: `top
kill 1357`,
    }), '`kill` without a number is TERM: please stop. It could still finish the picture it was working on.'),
    cli('This one does not listen. Try it politely, look, and then without mercy.', linux({
      procs: [['import.sh', 'ana', 88, 2.1, 'stubborn'], ['notes', 'ana', 0, 0.5]],
      goals: [['import.sh is gone', 'pgrep import | wc -l', '^0$'], ['notes is still there', 'pgrep notes | wc -l', '^1$']],
      way: `ps aux --sort=-%cpu | head -3
kill 1300
pgrep import
kill -9 1300`,
    }), 'KILL cannot be caught. But then nobody cleans up: files stay open, locks stay closed. That is why it is the second try, and not the first.'),
    cli('A long job, `sleep 900`, should run in the background while you go on working. Start it like that, look at your jobs, pause it, and let it go on.', linux({
      goals: [['The job is running in the background', 'ps -eo stat,comm | grep sleep', '^S'], ['Only once', 'pgrep sleep | wc -l', '^1$']],
      way: `sleep 900 &
jobs
kill -STOP %1
jobs
bg %1
jobs`,
    }), 'If it has already started in front: Ctrl+Z pauses it, and `bg` sends it to the back.'),
    cli('The memory is nearly full. Find the process that needs the most of it. It belongs to a service: restart that service, instead of killing it.', linux({
      services: { shop: { about: 'The shop', port: 3000 }, stats: { about: 'Counts visitors' } },
      procs: [['java -jar bank.jar', 'ben', 2, 8]],
      start: 'sudo systemctl start shop',
      goals: [['stats is running', 'systemctl is-active stats', '^active$'], ['It was started anew', 'journalctl -u stats | grep -c Started', '^[2-9]$'], ['The shop was left alone', 'journalctl -u shop | grep -c Stopped', '^0$']],
      way: `ps aux --sort=-%mem | head -4
systemctl status stats
sudo systemctl restart stats`,
      kernel: [],
    }), 'If you kill a service, perhaps systemd starts it again at once, and you wonder. Always talk to the boss, not to the worker.'),
    cli('The backup may run, but nobody should notice it. Start `yes > /dev/null` in the background with `nice -n 19`. It plays the backup here.', linux({
      procs: [['shop', 'root', 90, 4]],
      goals: [['The backup is running, and is polite', 'ps -eo ni,comm | grep yes', '19 yes'], ['The shop has kept its niceness', 'ps -eo ni,comm | grep shop', ' 0 shop']],
      way: `nice -n 19 yes > /dev/null &
ps -eo pid,ni,%cpu,comm --sort=-%cpu | head -4`,
    }), 'For the disk, there is the same thing: `ionice`.'),
    cli('The service printer does not come up. Read what it says, repair its settings, and start it, so that it also comes after the next restart.', linux({
      files: { '/etc/printer.conf': 'name = office\npaper = A4\ntray = seven\n' },
      services: { printer: { about: 'Prints the receipts', on: false, boot: false, conf: '/etc/printer.conf', bad: 'tray = [a-z]' } },
      goals: [['The printer is running', 'systemctl is-active printer', '^active$'], ['It comes by itself', 'systemctl is-enabled printer', '^enabled$']],
      way: `sudo systemctl start printer
systemctl status printer
cat /etc/printer.conf
sudo sed -i 's/seven/7/' /etc/printer.conf
sudo systemctl enable --now printer`,
    }), 'Status, message, file, line. The message nearly always says it. One only has to read it.'),
  ),

  lab(
    'With paper and pencil',
    'The classic exam questions. Take a sheet, draw, and only then type.',
    note(
      'How to draw it',
      table(['Question', 'Draw'], ['Scheduling', 'a line with milliseconds, one letter in each box'], ['Pages', 'a column for each access, a row for each frame'], ['Banker', 'a table: has, wants, still needs'], ['Disk', 'a line from 0 to 199, and the arm from top to bottom']),
      'Nobody can do that in his head. The paper is not cheating, it is the method.',
    ),
    value('First come, first served. What is the **average** waiting time, in ms?', 5, 'A A A A A A A B B B C C. A waits 0, B 7 − 1 = 6, C 10 − 1 = 9. (0 + 6 + 9) / 3 = 5.', table(['Job', 'comes at', 'needs'], ['A', '0', '7 ms'], ['B', '1', '3 ms'], ['C', '1', '2 ms'])),
    value('The same three jobs, but the shortest rest first, with interrupting. What is the average waiting time now?', 2.33, 'A C C B B B A A A A A A. A waits 5, B 2, C 0: 7 / 3 = 2.33. Less than half.', table(['Job', 'comes at', 'needs'], ['A', '0', '7 ms'], ['B', '1', '3 ms'], ['C', '1', '2 ms'])),
    value('Three frames, first in, first out. Pages: 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5. How many page faults?', 9, '1✗ 2✗ 3✗ 4✗ 1✗ 2✗ 5✗ 1✓ 2✓ 3✗ 4✗ 5✓.'),
    value('The same row, three frames, but LRU. How many page faults?', 10, '1✗ 2✗ 3✗ 4✗ 1✗ 2✗ 5✗ 1✓ 2✓ 3✗ 4✗ 5✗. LRU is usually better, but not always.'),
    value('And the best possible (OPT), with three frames?', 7, '1✗ 2✗ 3✗ 4✗ (3 goes) 1✓ 2✓ 5✗ (4 goes) 1✓ 2✓ 3✗ 4✗ 5✓. Nobody can do better.'),
    pick('A bank has 12. Ana has 5 and wants at most 10. Ben has 2, at most 4. Carla has 3, at most 9. Is the state safe?', ['No: after Ben, 4 are there, but Ana needs 5 and Carla 6', 'Yes: Ben, Ana, Carla', 'Yes: Ana, Ben, Carla', 'No: Ben cannot be served either'], 'Free are 12 − 10 = 2. Ben needs 2, and brings back 4. Then it is over.'),
    value('A page has 4,096 bytes. Page 3 is in frame 6. Where is the address 12,300 in the real memory?', 24588, '12,300 − 3 · 4,096 = 12. So byte 12 of page 3. 6 · 4,096 + 12 = 24,588.'),
    value('The arm stands at 100. Wanted are 55, 58, 150 and 90, first come, first served. Over how many tracks does it move?', 200, '45 + 3 + 92 + 60 = 200.'),
    value('An access needs 100 ns, the TLB knows 90% of the addresses, and otherwise one more access is needed. How many ns on average?', 110, '0.9 · 100 + 0.1 · 200 = 90 + 20.'),
  ),

  project(
    'A watchman for your computer',
    'You write a script that looks after a machine at night, the way real administrators do. Every step can be tried here.',
    note(
      'The plan',
      'At three in the morning, nobody looks at the disk. So a script should do it: is there room left? Is the shop running? It writes a log, and it must never run twice at the same time.',
      key('First the smallest thing that works. Then one more, and one more.'),
    ),
    cli('Step 1. A script watch.sh that prints the word “Watchman” and the date. Make it executable.', linux({
      goals: [['It runs', './watch.sh', 'Watchman'], ['It says the date', './watch.sh', '2026'], ['It knows who has to read it', 'head -1 watch.sh', '^#!/bin/bash$']],
      way: `echo '#!/bin/bash' > watch.sh
echo 'echo "Watchman $(date +%F)"' >> watch.sh
chmod +x watch.sh
./watch.sh`,
    }), '`nano watch.sh` is more comfortable. The first line says which program reads the rest.'),
    cli('Step 2. The disk. Add a function that fetches how full the main disk is, as a bare number, and prints a line that begins with DISK when it is 80 or more.', linux({
      disk: [40, 37],
      files: { '~/watch.sh': '#!/bin/bash\necho "Watchman $(date +%F)"\n' },
      start: 'chmod +x watch.sh',
      goals: [['It warns about this disk', './watch.sh', '^DISK'], ['It still says who it is', './watch.sh', '^Watchman'], ['It calculates, and does not only claim it', 'cat watch.sh', 'df']],
      way: `df / | tail -1
df / | tail -1 | tr -s ' ' | cut -d' ' -f5 | tr -d %
echo 'full=$(df / | tail -1 | tr -s " " | cut -d" " -f5 | tr -d %)' >> watch.sh
echo 'if [ "$full" -ge 80 ]; then echo "DISK is $full% full"; fi' >> watch.sh
./watch.sh`,
    }), 'Every step of the pipe takes away something: the headline, the many blanks, the other columns, the percent sign. That is how one builds such lines: piece by piece, and looking after each one.'),
    cli('Step 3. The shop. If the service shop is not running, print a line that begins with SHOP. Then test it: stop the shop, run your script, and start the shop again.', linux({
      services: { shop: { about: 'The shop', port: 3000 } },
      files: { '~/watch.sh': '#!/bin/bash\necho "Watchman $(date +%F)"\n' },
      start: 'chmod +x watch.sh',
      goals: [['It notices when the shop is down', 'sudo systemctl stop shop; ./watch.sh; sudo systemctl start shop', '^SHOP'], ['It is quiet when all is well', 'sudo systemctl start shop; ./watch.sh | grep -c SHOP', '^0$'], ['The shop is running in the end', 'systemctl is-active shop', '^active$']],
      way: `echo 'systemctl is-active --quiet shop || echo "SHOP is down"' >> watch.sh
./watch.sh
sudo systemctl stop shop
./watch.sh
sudo systemctl start shop`,
    }), 'An alarm that was never tested is no alarm. So always break the thing once on purpose.'),
    pick('The script needs 10 minutes on a bad day, and it is started every 5 minutes. What can happen?', ['Several of them run at the same time, and get slower and slower', 'The second one waits politely', 'Linux forbids it', 'Nothing'], 'Exactly on the bad day! So it needs a lock.'),
    cli('Step 4. Only one at a time. Right after the first line, let the script make the folder /tmp/watch.lock. If that fails, it ends. When it is done, it removes the folder, even if it is interrupted.', linux({
      files: { '~/watch.sh': '#!/bin/bash\necho "Watchman $(date +%F)"\n' },
      start: 'chmod +x watch.sh',
      goals: [['It works', 'rm -rf /tmp/watch.lock; ./watch.sh', '^Watchman'], ['It works twice, one after the other', 'rm -rf /tmp/watch.lock; ./watch.sh; ./watch.sh | wc -l', '^1$'], ['If somebody has the lock, it stays quiet', 'mkdir -p /tmp/watch.lock; ./watch.sh | grep -c Watchman; rmdir /tmp/watch.lock', '^0$']],
      way: `sed -i '1a mkdir /tmp/watch.lock 2>/dev/null || exit 1' watch.sh
sed -i "2a trap 'rmdir /tmp/watch.lock' EXIT" watch.sh
cat watch.sh
./watch.sh
./watch.sh`,
    }), '`mkdir` looks and makes in one step, so there can be no race. And `trap … EXIT` runs whatever happens. First the lock, then the trap: otherwise the second one would remove the lock of the first one.'),
    order('Now the order of the lines matters. Which one is right?', ['#!/bin/bash', 'mkdir /tmp/watch.lock || exit 1', 'trap "rmdir /tmp/watch.lock" EXIT', 'Look at the disk and at the shop', 'The end: the trap cleans up'], 'If the trap stood before the mkdir, the one who was sent away would delete the lock of the other one while leaving.'),
    cli('Step 5. Every ten minutes, and everything into a file. Enter it with `crontab`: /home/ana/watch.sh, and both outputs should be added to /home/ana/watch.log.', linux({
      files: { '~/watch.sh': '#!/bin/bash\necho "Watchman $(date +%F)"\n' },
      start: 'chmod +x watch.sh',
      goals: [['Every ten minutes', 'crontab -l', '^\\*/10 \\* \\* \\* \\*'], ['It is your script, with the whole path', 'crontab -l', '/home/ana/watch\\.sh'], ['Added to the log', 'crontab -l', '>> */home/ana/watch\\.log'], ['The errors, too', 'crontab -l', '2>&1']],
      way: `echo '*/10 * * * * /home/ana/watch.sh >> /home/ana/watch.log 2>&1' | crontab -
crontab -l`,
    }), 'cron knows hardly anything of your surroundings: no folder, a short PATH. So always write the whole path. More than half of all “it works by hand, but not at night” come from that.'),
    note(
      'And now for real',
      steps('Do it on your own Linux, in a virtual machine, or on a cheap server', 'Let it send you a message instead of a line in a file. For Telegram or Discord, one `curl` is enough', 'Put it on GitHub, with a README: what does it look after, and how do I install it?', 'Look at how the professionals do it: Uptime Kuma, Prometheus, Grafana'),
      'Your watchman has 8 lines. But you know every one of them, and why it is there.',
    ),
  ),
];
