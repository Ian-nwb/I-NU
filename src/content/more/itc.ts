import { careful, further, key, list, match, note, order, pick, sort, table, value, type More } from '../types.ts';

export default {
  1: further([
    note(
      'Inside the box',
      'The four jobs are done by four kinds of parts.',
      table(['Part', 'Its job', 'When the power goes'], ['CPU', 'follows the instructions', 'stops'], ['RAM', 'holds what is in use right now', 'is emptied'], ['SSD or disk', 'keeps files and programs', 'keeps everything'], ['Devices', 'bring data in and out', 'stop']),
      'Think of a kitchen. The CPU is the cook, the RAM is the table where she works, and the disk is the cupboard. A bigger table means fewer walks to the cupboard. That is why a laptop with too little RAM feels slow even with a good processor.',
      key('RAM is for now. Storage is for later.'),
    ),
    pick('Your essay was not saved, and the power goes out. Why is it gone?', ['It was only in RAM', 'The CPU deleted it', 'The disk was full', 'The screen held it'], 'What you type lives in RAM until it is saved to storage. RAM forgets everything without power.'),
    note(
      'Follow one tap',
      'You tap “Send” in a chat. This is what happens:',
      list('the touch screen notices where your finger is (**input**)', 'the processor works out that this place is the Send button (**processing**)', 'the message is written into the chat history (**storage**)', 'the radio sends it to a server', 'the screen draws your message with a tick (**output**)'),
      'All of that takes less than a second. A computer is not clever here. It is only very fast at following small, exact instructions, one after the other.',
      careful('A computer does what the instructions say, not what you meant. A wrong program gives wrong results very quickly.'),
    ),
    order('A barcode is scanned at the counter. Bring it in order.', ['The scanner reads the bars', 'The till looks up the price', 'The sale is saved', 'The receipt is printed'], 'Input, processing, storage, output.'),
  ], match('Which part does the job?', { 'follows instructions': 'CPU', 'holds what is open now': 'RAM', 'keeps files without power': 'SSD' }, 'The CPU works, the RAM holds, the SSD keeps.')),

  3: further([
    note(
      'The places are worth something',
      'In our numbers each place is worth ten times the one to its right: 1, 10, 100. In binary each place is worth **two** times the one to its right.',
      table(['16', '8', '4', '2', '1', 'Number'], ['0', '0', '1', '0', '1', '5'], ['0', '1', '1', '0', '0', '12'], ['1', '0', '0', '1', '1', '19']),
      'To read a binary number, add the values of the places that hold a 1. To write one, start at the biggest place that fits, subtract it, and go on with the rest.',
      'Example: 22. The place 16 fits, 6 is left. 8 does not fit. 4 fits, 2 is left. 2 fits, 0 is left. So 22 is `10110`.',
    ),
    value('Which number is `11010`?', 26, '16 + 8 + 2 = 26.'),
    note(
      'How far n bits can count',
      'Every new bit **doubles** the number of patterns.',
      table(['Bits', 'Patterns', 'From 0 up to'], ['1', '2', '1'], ['4', '16', '15'], ['8', '256', '255'], ['16', '65,536', '65,535']),
      'With n bits there are 2 to the power of n patterns, and the biggest number is one less than that, because 0 uses up one pattern.',
      key('n bits: 2ⁿ patterns, the largest is 2ⁿ − 1.'),
    ),
    value('What is the largest number that fits into 6 bits?', 63, '2 to the power of 6 is 64 patterns, from 0 to 63.'),
  ], value('Write 19 in binary.', '10011', '19 = 16 + 2 + 1.')),

  4: further([
    note(
      'Why programmers like hex',
      'One hex digit stands for exactly **four bits**, so a byte is always two digits. Long rows of ones and zeros become short enough to read.',
      table(['Bits', 'Hex', 'Number'], ['0000', '0', '0'], ['1001', '9', '9'], ['1010', 'A', '10'], ['1100', 'C', '12'], ['1111', 'F', '15']),
      'You meet hex in colors (`#FF8800`), in memory addresses (`0x7ffe`) and in error codes. The `0x` in front only says “what follows is hex”.',
      'A color is three bytes: red, green, blue. `#FF8800` is red 255, green 136, blue 0, which is orange.',
    ),
    value('In the color `#20C040`, how large is the green part as a normal number?', 192, 'Green is `C0`: 12 × 16 + 0 = 192.'),
    note(
      'Carrying, step by step',
      'Add from the right, like at school. There are only four cases.',
      list('0 + 0 = 0', '0 + 1 = 1', '1 + 1 = 0, carry 1', '1 + 1 + 1 (the carry) = 1, carry 1'),
      'Example: `0110` + `0111`. First column 0+1 = 1. Second 1+1 = 0, carry. Third 1+1+1 = 1, carry. Fourth 0+0+1 = 1. Result `1101`, which is 6 + 7 = 13.',
    ),
    value('`1011` + `0110` = ? (in binary)', '10001', '11 + 6 = 17, which is `10001`. The answer needs a fifth bit.'),
  ], value('Which number is `0x2A`?', 42, '2 × 16 + 10 = 42.')),

  5: further([
    note(
      'How big is a picture?',
      'A picture is a grid of dots called **pixels**. Usually each pixel needs three bytes: red, green and blue.',
      table(['Picture', 'Pixels', 'Raw size'], ['100 × 100', '10,000', 'about 30 KB'], ['1920 × 1080', 'about 2 million', 'about 6 MB'], ['4000 × 3000', '12 million', 'about 36 MB']),
      'The photo on your phone is far smaller than that, because it was **compressed**. JPEG throws away detail the eye hardly notices. PNG keeps every dot and is best for screenshots, logos and drawings with flat color.',
    ),
    value('A picture is 200 × 100 pixels with 3 bytes each. How many bytes is it, not compressed?', 60000, '200 × 100 = 20,000 pixels, times 3 = 60,000 bytes.'),
    note(
      'The same bytes, another meaning',
      'A byte does not say what it is. `01000001` can be the letter A, the number 65, or part of a red dot. The **file format** and the program decide how it is read.',
      list('**UTF-8** says how letters and emoji are written as bytes', '**JPEG, PNG** say how pictures are written', '**MP3, AAC** say how sound is written'),
      careful('Renaming photo.jpg to song.mp3 changes the name only. The bytes are still a picture.'),
    ),
    pick('Which format fits a screenshot with sharp text?', ['PNG', 'JPEG', 'MP3', 'Plain text'], 'PNG keeps every pixel, so text stays sharp. JPEG smears the edges.'),
  ], sort('Keeps every detail, or throws some away?', { 'keeps everything': ['PNG', 'ZIP'], 'throws some away': ['JPEG', 'MP3'] }, 'PNG and ZIP are lossless. JPEG and MP3 give up detail to become smaller.')),

  6: further([
    note(
      'The six you will meet',
      table(['A', 'B', 'AND', 'OR', 'XOR'], ['0', '0', '0', '0', '0'], ['0', '1', '0', '1', '1'], ['1', '0', '0', '1', '1'], ['1', '1', '1', '1', '0']),
      '**NOT** has one input and turns it around. **NAND** is AND followed by NOT, and **NOR** is OR followed by NOT.',
      'You use the same ideas in code: a door opens if the card is valid **and** the time is allowed. A form is wrong if the name is empty **or** the age is missing.',
    ),
    value('A = 1, B = 0. What is (A OR B) AND (NOT B)?', 1, 'A OR B is 1. NOT B is 1. 1 AND 1 is 1.'),
    note(
      'A half adder, built from two gates',
      'Add two bits and you need two answers: the digit that stays and the digit that is carried.',
      table(['A', 'B', 'Carry (AND)', 'Sum (XOR)'], ['0', '0', '0', '0'], ['0', '1', '0', '1'], ['1', '0', '0', '1'], ['1', '1', '1', '0']),
      'One XOR and one AND can add. Put many of them in a row, pass the carry along, and you can add numbers of any size. A processor is this idea repeated billions of times.',
      key('Arithmetic is only logic gates working together.'),
    ),
    pick('Which gate gives the carry when two bits are added?', ['AND', 'XOR', 'OR', 'NOT'], 'A carry happens only when both bits are 1.'),
  ], value('1 NAND 1 = ?', 0, 'AND gives 1, and NOT turns it into 0.')),

  8: further([
    note(
      'Who talks to whom',
      'Programs do not touch the hardware themselves. They ask the operating system, and it talks to the hardware through **drivers**.',
      table(['Layer', 'Examples'], ['You', 'tap, type, click'], ['Applications', 'browser, game, editor'], ['Operating system', 'Android, Windows, Linux'], ['Drivers and hardware', 'screen, camera, Wi-Fi']),
      'This is why one game can run on a hundred different phones: it asks Android for “draw this”, and each phone’s driver knows how its own screen does it.',
    ),
    pick('Why can one app run on many different phones?', ['It asks the operating system, and drivers handle the hardware', 'All phones have identical hardware', 'The app contains every driver in the world', 'Apps do not use hardware'], 'The operating system hides the differences.'),
    note(
      'Compiled or interpreted',
      'A processor only understands machine code. Your code has to get there somehow.',
      table(['', 'Compiled', 'Interpreted'], ['When is it translated?', 'all of it, before running', 'while it runs'], ['A mistake in line 90', 'found early if it is a grammar mistake', 'found when line 90 is reached'], ['Examples', 'C, C++, Rust, Go', 'Python, shell scripts']),
      'Java and C# sit between: they are compiled into an in-between code that a virtual machine runs.',
      careful('A program that compiles can still be wrong. The compiler checks grammar and types, not your idea.'),
    ),
    pick('What does a compiler not catch for you?', ['A wrong formula that is written correctly', 'A missing bracket', 'A misspelled keyword', 'A text where a number is demanded'], 'The formula is valid code. Only testing shows that it gives the wrong answer.'),
  ], match('Which is it?', { 'Windows': 'operating system', 'a photo editor': 'application', 'printer software that talks to the device': 'driver' }, 'Three layers, three jobs.')),

  9: further([
    note(
      'Names and numbers: DNS',
      'People remember names, machines use addresses. The **Domain Name System** is the phone book in between.',
      list('you type `uni.example`', 'your device asks a DNS server for its address', 'it answers with an IP address such as `203.0.113.7`', 'your browser connects to that address'),
      'Answers are remembered for a while, so the question is not asked every time. When DNS is broken, the internet seems to be down, although addresses would still work.',
    ),
    order('You open a website. Bring it in order.', ['The name is looked up with DNS', 'A connection is opened to the address', 'The browser sends a request', 'The server sends the page back'], 'Find it, connect, ask, receive.'),
    note(
      'Speed has two sides',
      table(['', 'Bandwidth', 'Latency'], ['Means', 'how much per second', 'how long one trip takes'], ['Unit', 'Mbps', 'milliseconds'], ['Matters for', 'downloads, video', 'games, calls']),
      'A truck full of hard disks has huge bandwidth and terrible latency. For a video call you need answers quickly, not just a lot of data.',
      key('8 bits are 1 byte: 80 Mbps is about 10 megabytes a second.'),
    ),
    value('At 40 Mbps, how many megabytes arrive per second?', 5, '40 ÷ 8 = 5.'),
  ], pick('Calls lag, but downloads are fast. What is high?', ['Latency', 'Bandwidth', 'Storage', 'Screen resolution'], 'The data arrives in quantity but every trip takes long.')),

  11: further([
    note(
      'Who builds what',
      table(['Role', 'A typical day'], ['Front end developer', 'what people see and tap'], ['Back end developer', 'server, database, rules'], ['QA tester', 'tries to break it, writes it down'], ['System administrator', 'keeps the machines running'], ['Support', 'helps people who are stuck'], ['Data analyst', 'turns records into answers']),
      'Most teams need all of these. None of them works alone, so explaining clearly is part of every one of these jobs.',
    ),
    match('Who is it?', { 'writes the server and database rules': 'back end developer', 'keeps servers running at night': 'system administrator', 'finds faults before customers do': 'QA tester' }, 'Each role has its own main worry.'),
    note(
      'Proof beats claims',
      'A diploma says you studied. A **project** shows what you can do. A small finished one is worth more than a big half-made one.',
      list('put it on GitHub with a short README: what it does, how to run it', 'show it working: a link or a short video', 'be ready to explain one decision you made and one bug you fixed'),
      'Interviewers often care less about what you memorized than about how you think when you do not know the answer.',
      careful('Never claim code you cannot explain. The second question will find out.'),
    ),
    pick('What helps most in a first application?', ['A small finished project you can explain', 'A list of thirty languages', 'A copied project with your name', 'A very long cover letter'], 'It shows what you really can do.'),
  ]),
} satisfies More;
