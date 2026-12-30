/** Introduction to Computing. Everything that people nod at without having understood it. */
import { person } from '../three/looks.ts';
import { boxes, careful, flow, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, row, sort, steps, subject, table, value, type Maker } from './types.ts';
import more from './more/itc.ts';

const bin = (n: number, w = 0) => n.toString(2).padStart(w, '0');
const HEX = (n: number) => n.toString(16).toUpperCase();
const toDecimal: Maker = (r) => {
  const n = int(r, 9, 63);
  return value(`Which number is \`${bin(n)}\` in our system?`, n, `Write 1, 2, 4, 8, 16, 32 above the digits, from right to left, and add up where there is a 1: ${[32, 16, 8, 4, 2, 1].filter((b) => n & b).join(' + ')} = ${n}.`);
};
const toBinary: Maker = (r) => {
  const n = int(r, 9, 63);
  return value(`Write ${n} in binary.`, bin(n), `${n} = ${[32, 16, 8, 4, 2, 1].filter((b) => n & b).join(' + ')}, so there is a 1 at those places and a 0 at the others: ${bin(n)}.`);
};
const toHex: Maker = (r) => {
  const n = int(r, 160, 255);
  return value(`Write the byte \`${bin(n, 8)}\` in hexadecimal.`, [HEX(n), HEX(n).toLowerCase()], `Cut it into two halves: ${bin(n >> 4, 4)} is ${HEX(n >> 4)}, and ${bin(n & 15, 4)} is ${HEX(n & 15)}. Together ${HEX(n)}.`);
};
const fromHex: Maker = (r) => {
  const n = int(r, 26, 95);
  return value(`Which number is hexadecimal \`${HEX(n)}\` in our system?`, n, `The first digit counts sixteens, the second one ones: ${n >> 4} × 16 + ${n & 15} = ${n}.`);
};
const addBinary: Maker = (r) => {
  const [a, b] = [int(r, 3, 14), int(r, 3, 14)];
  return value(`Add in binary: \`${bin(a)}\` + \`${bin(b)}\``, bin(a + b), `That is ${a} + ${b} = ${a + b}. In binary: ${bin(a + b)}. Remember: 1 + 1 is 0, and carry one.`);
};
const gate: Maker = (r) => {
  const [a, b] = [int(r, 0, 1), int(r, 0, 1)];
  const [name, f] = one(r, [['AND', a & b], ['OR', a | b], ['XOR', a ^ b], ['NAND', 1 - (a & b)], ['NOR', 1 - (a | b)]] as [string, number][]);
  return value(`${a} ${name} ${b} = ?`, f, { AND: 'AND gives 1 only if both are 1.', OR: 'OR gives 1 if at least one is 1.', XOR: 'XOR gives 1 if the two are different.', NAND: 'NAND is AND turned around: 0 only if both are 1.', NOR: 'NOR is OR turned around: 1 only if both are 0.' }[name]!);
};

export default subject(
  'itc',
  {
    look: person('#eebf99', '#5b3a2e', 'curly', 'sweater', '#0f7268', ['glasses', 'earrings'], 4),
    name: 'Ma’am Bitsy Baytan',
    about: 'She can count to 1023 with ten fingers, and will show you if you let her. Her pets are called Zero and One.',
    hello: 'Everybody uses a computer. Hardly anybody can say what it does. After this subject you can, and nobody at the family reunion will stop you.',
  },
  [
    lesson(
      'What a computer is',
      'say what every computer does, and name the parts of a computer system',
      [
        note(
          'Four things, all day long',
          'A phone, an ATM, a jeepney card reader and a supercomputer look nothing like each other. But all of them do the same four things.',
          graph(
            [['i', 'Input---what goes in', 0, 0, 'blue'], ['p', 'Processing---what is done with it', 1, 0, 'gold'], ['o', 'Output---what comes out', 2, 0, 'red'], ['s', 'Storage---what is kept for later', 1, 1]],
            [['i', 'p'], ['p', 'o'], ['p', 's', '', 'both']],
            'The IPO cycle, with a memory',
          ),
          'An ATM gets your card and your PIN (**input**), asks the bank if there is enough money (**processing**), writes down what you took (**storage**), and gives you the money and a receipt (**output**).',
          key('A computer is a machine that takes data in, processes it by following instructions, stores it, and gives results out.'),
        ),
        note(
          'Data and information',
          'These two words are used as if they were the same. In an exam they are not.',
          table(['', 'Data', 'Information'], ['What it is', 'raw facts', 'data that means something to somebody'], ['Example', '38, 39, 40', '“The fever has been rising for three days.”'], ['Who makes it', 'sensors, forms, clicks', 'processing, and people who look at it']),
          'A computer turns data into information. If the data was wrong, the information is wrong too, only faster and in color. That rule has a name: **garbage in, garbage out**.',
        ),
        sort('Data or information?', { Data: ['1200, 1350, 990', '2009-04-17', 'Yes, No, Yes, Yes'], Information: ['Sales went down by a quarter in March', 'She is old enough to vote', 'Most of the class wants to move the exam'] }, 'Data is just there. Information answers a question.'),
        note(
          'What belongs to a computer system',
          'A computer alone is an expensive paperweight. The whole system has more parts:',
          list('**Hardware**: everything that you can touch, or drop on your foot', '**Software**: the instructions. You cannot touch them, only pay for them', '**Data**: what the software works with', '**People**: who build it, use it, and forget their password', '**Procedures**: the rules, such as “back up every Friday”'),
          'When something goes wrong, ask yourself which of the five it is. Very often it is not the hardware.',
        ),
        match('Which part of the system is it?', { 'Projector in room 402': 'Hardware', 'Spreadsheet program': 'Software', 'List of enrolled students': 'Data', 'Cashier at window 5': 'People', '“Lock the lab at 9 p.m.”': 'Procedure' }, 'If you can kick it, it is hardware. If you can only complain about it, it is software.'),
        note(
          'Kinds of computers',
          table(
            ['Kind', 'Made for', 'Where you meet it'],
            ['Embedded', 'one single job', 'rice cooker, traffic light, washing machine'],
            ['Mobile', 'one person, on the way', 'phone, tablet, watch'],
            ['Personal', 'one person at a desk', 'laptop, desktop'],
            ['Server', 'answering many others', 'every website, every online game'],
            ['Mainframe', 'huge amounts of transactions, without a break', 'banks, airlines, SSS'],
            ['Supercomputer', 'one gigantic calculation', 'weather forecast, research'],
          ),
          'By far the most common kind is the first one. There are more computers hidden in things than there are laptops, and nobody ever counts them.',
        ),
        pick('The microwave in the canteen counts down and beeps. What kind of computer is inside?', ['An embedded one', 'A personal one', 'A server', 'None, it is only a machine'], 'A small chip that does one job forever. That is what embedded means.'),
        pick('A school prints the grades of last term by mistake. The program worked perfectly. What was wrong?', ['The input: it was given the wrong file', 'The hardware', 'The software', 'The output device'], 'Garbage in, garbage out. The program did exactly what it was told, with the wrong data.'),
        order('You take a selfie and post it. Bring it in order.', ['Light falls on the camera', 'The phone turns it into numbers and makes your skin look better', 'The picture is saved', 'It appears on the screen of your ex'], 'Input, processing, storage, output. The last one is also a social problem, but that is another subject.'),
      ],
      ['Every computer does input, processing, storage and output.', 'Data is raw facts. Information is data that answers a question.', 'A computer system is hardware, software, data, people and procedures.', 'Garbage in, garbage out.', 'Embedded computers are the most common kind.'],
      [
        pick('Which of these is an output device only?', ['Projector', 'Touch screen', 'Microphone', 'Keyboard'], 'A touch screen is both: it shows something, and it feels your finger.'),
        pick('What does “garbage in, garbage out” mean?', ['Wrong input gives wrong results, even with a perfect program', 'Old computers should be recycled', 'Delete files that you do not need', 'A slow computer has too much on it'], 'A computer does not know that the input makes no sense. It just goes on.'),
      ],
    ),

    lesson(
      'How it came to this',
      'tell the story of the computer in five steps, and say what changed each time',
      [
        note(
          'Long before electricity',
          'People have always been bad at arithmetic and good at avoiding it.',
          table(
            ['When', 'What', 'Why it matters'],
            ['about 2500 BC', 'Abacus', 'Numbers become beads that you can move'],
            ['1642', 'Pascaline', 'A machine with gears adds and carries the one by itself. Blaise Pascal built it for his father, who was a tax collector'],
            ['1804', 'Jacquard’s loom', 'Cards with holes tell a machine what to weave: the first program that is not the machine itself'],
            ['1837', 'Analytical Engine', 'Charles Babbage designs a computer with a memory and a processor. It is never finished'],
            ['1843', 'Ada Lovelace', 'She writes down, step by step, how that machine could calculate numbers. It is called the first program in the world'],
            ['1890', 'Hollerith’s machine', 'Counts the US census with punched cards. His company later becomes IBM'],
          ),
          'Look at the order: the first programmer lived a hundred years before the first computer.',
        ),
        pick('What was new about Jacquard’s loom?', ['The instructions could be changed without rebuilding the machine', 'It ran on electricity', 'It could add numbers', 'It was the first machine'], 'Another set of cards, another pattern. That is the idea of software.'),
        note(
          'The five generations',
          'Electronic computers are sorted by the switch that they are made of. Each new kind was smaller, faster, cheaper and cooler than the one before.',
          table(
            ['When', 'Made of', 'Example'],
            ['1st, 1940s', 'Vacuum tubes', 'ENIAC, 1945: 18,000 tubes, about 30 tons, a room for itself'],
            ['2nd, 1950s', 'Transistors', 'Fills a cupboard, not a room. Programming languages appear'],
            ['3rd, 1960s', 'Inte\u00adgrated circuits', 'Many transistors on one piece of silicon. Operating systems appear'],
            ['4th, since 1971', 'Micro\u00adprocessors', 'The whole processor on one chip. Intel 4004 with 2,300 transistors'],
            ['5th, now', 'Many cores, chips for AI', 'Tens of billions of transistors in your pocket'],
          ),
          'The ENIAC was programmed by six women who had to plug cables and turn switches for days. For a long time nobody mentioned them on the photos.',
        ),
        order('Bring the building blocks in order.', ['Vacuum tube', 'Transistor', 'Integrated circuit', 'Microprocessor'], 'Each one is a switch, or many of them. Only the size changed, and with the size everything else.'),
        note(
          'Moore’s law',
          'In 1965 Gordon Moore noticed that the number of transistors on a chip doubles again and again, and later settled on **about every two years**. It is not a law of nature, it was a remark about business. It held for half a century.',
          row('Doubling every two years, from 1', ['1', '2', '4', '8', '16', '32', '64', '128'], [7]),
          'After 14 years, there are 128 times as many. After 50 years, more than 30 million times. That is why your phone is faster than all computers that flew to the moon, together, and you use it for videos of cats.',
          careful('By now it is getting slower. Some parts are only a few dozen atoms wide, and an atom cannot be cut in half for a new model.'),
        ),
        value('A chip has 1,000 transistors. They double every two years. How many after 6 years?', 8000, 'Six years are three doublings: 2,000, then 4,000, then 8,000.'),
        note(
          'Networks, and us',
          table(
            ['When', 'What'],
            ['1969', 'ARPANET: the first four computers talk to each other. The first message was meant to be LOGIN. After LO, it crashed'],
            ['1981', 'The IBM PC makes the computer normal in offices'],
            ['1991', 'Tim Berners-Lee puts the World Wide Web online, and does not patent it'],
            ['1994', 'On March 29, the Philippines gets its first connection to the internet'],
            ['2000', 'ILOVEYOU, a virus from Manila, hits tens of millions of computers. There was no law against it here yet'],
            ['2007', 'The iPhone, and a year later Android: the computer moves into the pocket'],
            ['2022', 'ChatGPT: the computer talks back, politely, and sometimes wrong'],
          ),
          'The internet and the web are not the same thing. The **internet** is the cables and the rules. The **web** is only one of the things that run on it, next to email, games and video calls.',
        ),
        pick('What is the difference between the internet and the web?', ['The internet is the network, the web is one service on it', 'They are two words for the same thing', 'The web is older', 'The internet is only for phones'], 'The network has been there since 1969. The web came on top of it in 1991.'),
        match('Who did what?', { 'Ada Lovelace': 'wrote the first program', 'Charles Babbage': 'designed a computer out of gears', 'Alan Turing': 'described what any computer can and cannot do', 'Tim Berners-Lee': 'made the web', 'Gordon Moore': 'noticed that chips keep doubling' }, 'Turing also broke secret codes in the Second World War, and gave his name to a test and to the highest prize in computing.'),
      ],
      ['Software began with cards: the instructions could change while the machine stayed the same.', 'Tubes, transistors, integrated circuits, microprocessors: that is the order.', 'Moore: the number of transistors doubled about every two years.', 'The web runs on the internet. They are not the same.', 'The Philippines has been online since March 29, 1994.'],
      [
        order('Oldest first.', ['Abacus', 'Pascaline', 'ENIAC', 'Intel 4004', 'World Wide Web'], '2500 BC, 1642, 1945, 1971, 1991.'),
        pick('What made the third generation?', ['Integrated circuits', 'Vacuum tubes', 'Transistors', 'Artificial intelligence'], 'Many transistors on one piece of silicon.'),
        value('Speed doubles every two years. How many times faster after 10 years?', 32, 'Five doublings: 2, 4, 8, 16, 32.'),
      ],
    ),

    lesson(
      'Counting with two fingers',
      'turn numbers into binary and back, and explain bits and bytes',
      [
        note(
          'Why only 0 and 1',
          'Inside of a chip there are only switches. A switch is off or on, and nothing in between that anybody could rely on. So a computer counts with two digits: **0** for off, **1** for on.',
          'One such digit is a **bit**, short for “binary digit”. With one bit you can say two things: yes or no. With two bits four things, with three bits eight. **Every bit more doubles it.**',
          table(['Bits', 'How many different values'], ['1', '2'], ['2', '4'], ['3', '8'], ['4', '16'], ['8', '256'], ['16', '65,536'], ['32', 'about 4.3 billion']),
          key('n bits can hold 2 to the power of n different values.'),
        ),
        value('How many different values fit into 5 bits?', 32, '2 × 2 × 2 × 2 × 2 = 32.'),
        note(
          'You already know how it works',
          'Look at the number 352. Every place is worth ten times as much as the one to the right of it.',
          table(['100', '10', '1'], ['3', '5', '2']),
          '3 hundreds, 5 tens, 2 ones. In binary it is the same, only that every place is worth **two** times as much:',
          table(['16', '8', '4', '2', '1'], ['1', '0', '1', '1', '0']),
          'One 16, no 8, one 4, one 2, no 1. Together 16 + 4 + 2 = **22**. So `10110` in binary is 22.',
        ),
        value('Which number is `1101`?', 13, '8 + 4 + 1 = 13. There is no 2.'),
        note(
          'From our numbers into binary',
          'Take the biggest place that still fits, and go down from there. For 45:',
          steps('32 fits into 45. Write **1**. 13 are left', '16 does not fit into 13. Write **0**', '8 fits. Write **1**. 5 are left', '4 fits. Write **1**. 1 is left', '2 does not fit. Write **0**', '1 fits. Write **1**. Nothing is left'),
          'Read from top to bottom: `101101`. Check it: 32 + 8 + 4 + 1 = 45.',
          'There is a second way that needs no thinking: divide by 2 again and again, write down the remainders, and read them **from the bottom up**.',
          raw('txt', '45 / 2 = 22  remainder 1   ^\n22 / 2 = 11  remainder 0   |\n11 / 2 =  5  remainder 1   |\n 5 / 2 =  2  remainder 1   |  read\n 2 / 2 =  1  remainder 0   |  upwards\n 1 / 2 =  0  remainder 1   |\n\n= 101101'),
        ),
        value('Write 10 in binary.', '1010', '8 + 2 = 10, so there is a 1 at the eight and at the two.'),
        value('Write 25 in binary.', '11001', '16 + 8 + 1 = 25.'),
        pick('How can you see at once if a binary number is odd?', ['The last digit is 1', 'The first digit is 1', 'It has an odd number of ones', 'You have to convert it first'], 'All places except the last one are worth an even number: 2, 4, 8 and so on. Only the last one can make it odd.'),
        note(
          'Bytes, and the lie on the box',
          'Eight bits are a **byte**. A byte goes from 0 to 255, and one letter fits into it. For more there are bigger words:',
          table(['Word', 'About', 'For example'], ['1 kilobyte, KB', '1,000 bytes', 'half a page of text'], ['1 megabyte, MB', '1,000 KB', 'a minute of music'], ['1 gigabyte, GB', '1,000 MB', 'half an hour of video in HD'], ['1 terabyte, TB', '1,000 GB', 'a small hard disk']),
          'For a computer, 1,024 is a rounder number than 1,000, because it is 2 to the power of 10. So Windows divides by 1,024 and still writes GB. The factory divides by 1,000. That is why your new 1 TB disk shows only **931 GB**. Nobody stole anything.',
          careful('Small b, big B: your internet has 50 M**b**ps, mega**bits** per second. A download shows mega**bytes**. Divide by 8: about 6 MB per second is all that you will ever see.'),
        ),
        value('Your internet plan says 80 Mbps. How many megabytes per second is that at best?', 10, 'Eight bits are one byte: 80 / 8 = 10.'),
        match('What is it?', { '1 bit': 'one 0 or 1', '1 byte': '8 bits', '1 KB': 'about a thousand bytes', '1 GB': 'about a billion bytes' }, 'Each step up is about a thousand times more.'),
      ],
      ['Binary places are worth 1, 2, 4, 8, 16, 32, always double.', 'n bits hold 2 to the power of n values. 8 bits hold 256.', '8 bits are 1 byte. Mbps are bits, MB are bytes: divide by 8.', 'Odd numbers end in 1.', 'A 1 TB disk shows 931 GB, because the computer divides by 1,024.'],
      [toDecimal, toDecimal, toBinary, toBinary, value('What is the biggest number that fits into 4 bits?', 15, '1111 is 8 + 4 + 2 + 1 = 15. There are 16 values, but the first one is 0.')],
    ),

    lesson(
      'Hexadecimal, and adding with a carry',
      'read hexadecimal numbers, add in binary, and explain what an overflow is',
      [
        note(
          'Sixteen digits',
          'Binary numbers are long and look all the same. `1111111100001010` is hard to read and easy to get wrong. So people write them shorter, in **hexadecimal**: a system with sixteen digits. After 9 come the letters A to F.',
          table(['Decimal', 'Binary', 'Hex'], ['0', '0000', '0'], ['5', '0101', '5'], ['9', '1001', '9'], ['10', '1010', 'A'], ['11', '1011', 'B'], ['12', '1100', 'C'], ['13', '1101', 'D'], ['14', '1110', 'E'], ['15', '1111', 'F']),
          key('One hexadecimal digit is exactly four bits. Two of them are one byte.'),
        ),
        note(
          'Back and forth',
          'From binary: cut into groups of four, **from the right**, and translate each group alone.',
          raw('txt', '1111 1111 0000 1010\n  F    F    0    A     = FF0A'),
          'Into our system: the places are worth 1, 16, 256. So `2F` is 2 × 16 + 15 = **47**.',
          'You can recognize hexadecimal by a sign in front: `0x2F` in most programming languages, `#FF0000` for colors.',
        ),
        value('`1010 1100` in hexadecimal?', ['AC', 'ac'], '1010 is A, 1100 is C.'),
        value('Which number is `0x1F`?', 31, '1 × 16 + 15 = 31.'),
        pick('A web page uses the color `#FF0000`. The six digits are red, green and blue, two for each. What color is it?', ['Bright red', 'Black', 'White', 'Bright blue'], 'FF is 255, the most that fits into a byte. Red is full on, the other two are off.'),
        note(
          'Octal, the forgotten one',
          'There is also a system with eight digits, 0 to 7: **octal**. Here one digit is three bits. You will meet it in one place only, and there every day: the rights of files on Linux.',
          table(['Octal', 'Binary', 'On Linux'], ['7', '111', 'read, write, execute'], ['6', '110', 'read, write'], ['5', '101', 'read, execute'], ['4', '100', 'read'], ['0', '000', 'nothing']),
          '`chmod 754 file` means: 7 for the owner, 5 for the group, 4 for everybody else.',
        ),
        value('Octal 7 is 111 in binary. What is octal 6?', '110', '4 + 2 = 6, so 110.'),
        note(
          'Adding in binary',
          'Only four things can happen in a column:',
          table(['Column', 'Write', 'Carry'], ['0 + 0', '0', '0'], ['0 + 1', '1', '0'], ['1 + 1', '0', '1'], ['1 + 1 + 1', '1', '1']),
          raw('txt', '   1 1 1        carry\n     0 1 1 1      7\n   + 0 1 0 1      5\n   ---------\n     1 1 0 0     12'),
          'It is what you did in Grade 2, only that you carry already at two and not at ten.',
        ),
        value('`101` + `011` in binary?', '1000', '5 + 3 = 8, and 8 is 1000. The carry runs all the way through.'),
        note(
          'When there is no room',
          'A computer keeps numbers in boxes of a fixed size. What happens if you add 1 to the biggest number that fits into 8 bits?',
          raw('txt', '    1111 1111     255\n  +         1       1\n  -----------\n  1 0000 0000     the 1 has no place\n    0000 0000     so it is 0'),
          'That is an **overflow**. The number jumps back to the beginning, like the counter in an old car.',
          'In 2014 the video Gangnam Style came close to 2,147,483,647 views, the biggest number that fits into 32 bits with a sign. YouTube had to give its counter 64 bits. In 1996 a rocket exploded 40 seconds after the start because a number did not fit into 16 bits. Same mistake, different bill.',
        ),
        pick('A game saves your level in one byte. You are at level 255 and win. What does the screen show?', ['Level 0', 'Level 256', 'Level 1', 'An error message'], '255 + 1 does not fit into 8 bits. Everything that is left of it is 0.'),
        note(
          'Numbers below zero',
          'There is no minus sign in a chip. So the first bit says it: 0 for plus, 1 for minus. Then half of the values are gone for the negative ones, and a byte goes from **−128 to 127**.',
          'To turn a number into its negative, computers use a trick called **two’s complement**: flip all bits and add 1.',
          raw('txt', '   5 = 0000 0101\nflip   1111 1010\n+ 1    1111 1011  = -5\n\n   5 + -5:\n       0000 0101\n     + 1111 1011\n     1 0000 0000   the 1 falls off'),
          'Why so complicated? Because now minus needs no machine of its own. The part that adds can also subtract.',
        ),
        order('How do you make −5 out of 5?', ['Write 5 in binary, with 8 bits', 'Turn every 0 into 1 and every 1 into 0', 'Add 1'], 'Flip and add one. It works in both directions.'),
      ],
      ['One hex digit is four bits. A is 10, F is 15.', '0x2F is 2 × 16 + 15 = 47.', '1 + 1 is 0, carry 1.', 'Overflow: the result does not fit, and the number starts again at the beginning.', 'Two’s complement: flip the bits and add 1.'],
      [toHex, toHex, fromHex, fromHex, addBinary, addBinary, pick('How many hexadecimal digits do you need for one byte?', ['2', '1', '4', '8'], 'One digit is four bits, a byte has eight.')],
    ),

    lesson(
      'Everything becomes a number',
      'explain how text, pictures and sound are stored, and guess how big a file will be',
      [
        note(
          'Letters',
          'A computer has no letters. It has a list that says which number stands for which letter. The first big one was **ASCII**, from 1963, with 128 places.',
          table(['Sign', 'Number', 'Binary'], ['A', '65', '0100 0001'], ['B', '66', '0100 0010'], ['a', '97', '0110 0001'], ['0', '48', '0011 0000'], ['blank', '32', '0010 0000']),
          'Capital and small letters are exactly 32 apart. That is one single bit. And the sign “0” is not the number 0, but the number 48. That is why "5" + "5" gives "55" and not 10.',
        ),
        value('A is 65. Which number is D?', 68, 'B is 66, C is 67, D is 68. The alphabet is in order.'),
        note(
          'Ñ, 日本, ₱ and 😭',
          'In 128 places there was no room for ñ, not to speak of Japanese. For years every country made a list of its own, and an email from abroad arrived as `NiÃ±o`.',
          '**Unicode** ended that: one list for all scripts of the world, with more than 150,000 signs. Baybayin is in there, the peso sign is number 8,369, and every emoji has a number too.',
          'How the numbers are written into a file is another question. The usual answer is **UTF-8**: one byte for everything that was in ASCII, two to four bytes for the rest.',
          table(['Sign', 'Bytes in UTF-8'], ['A', '1'], ['ñ', '2'], ['₱', '3'], ['😭', '4']),
          key('Broken signs like Ã± mean: the file was written with one list and read with another.'),
        ),
        pick('Your website shows “PeÃ±a” instead of “Peña”. What is wrong?', ['It was saved as UTF-8 and read as something else', 'The font has no ñ', 'The database is broken', 'The user typed it wrong'], 'In UTF-8 the ñ has two bytes. Whoever reads them one by one sees two signs.'),
        note(
          'Pictures',
          'A picture is a grid of dots, the **pixels**. Every pixel has three numbers from 0 to 255: how much **red**, how much **green**, how much **blue**. With 256 × 256 × 256 there are 16.7 million colors.',
          table(['Color', 'Red', 'Green', 'Blue'], ['Black', '0', '0', '0'], ['White', '255', '255', '255'], ['Yellow', '255', '255', '0'], ['The maroon of this school', '122', '21', '38']),
          'So a picture needs width × height × 3 bytes. A photo with 4,000 × 3,000 pixels would be 36 million bytes, or 36 MB. In your gallery it is only 4 MB, because it is **compressed**.',
        ),
        value('A small icon has 10 × 10 pixels, with 3 bytes for each. How many bytes?', 300, '100 pixels × 3.'),
        note(
          'Squeezing',
          table(['', 'Lossless', 'Lossy'], ['What it does', 'finds repetitions and writes them shorter', 'throws away what you hardly notice'], ['Can you get everything back?', 'yes, every bit', 'no, it is gone'], ['Used for', 'text, programs, screenshots', 'photos, music, video'], ['Formats', 'PNG, ZIP, FLAC', 'JPG, MP3, MP4']),
          'The simplest lossless trick: count. Instead of `WWWWWWWWBBBWW` write `8W3B2W`.',
          'That is why a screenshot belongs into a PNG and a photo into a JPG. The other way round, the text gets dirty edges and the photo gets five times as big.',
        ),
        sort('With or without loss?', { Lossless: ['PNG', 'ZIP', 'FLAC'], Lossy: ['JPG', 'MP3', 'MP4'] }, 'What you unpack from a ZIP has to be identical. In a song nobody misses what no ear can hear.'),
        note(
          'Sound',
          'A microphone measures how hard the air pushes, thousands of times a second. Each measurement is a number, and all of them in a row are the sound.',
          list('**Sample rate**: how often it is measured. For music 44,100 times a second', '**Bit depth**: how exact each number is. Mostly 16 bits', '**Channels**: two for stereo'),
          'One second of a CD: 44,100 × 2 bytes × 2 channels = 176,400 bytes. A song with four minutes would have 42 MB. An MP3 makes 4 MB of it, by leaving out what your ear would not notice.',
          'And a **video** is only pictures, 24 to 60 in a second, plus sound. Here compression is not a nice extra: without it, one minute in HD would need about 11 GB.',
        ),
        pick('A call sounds dull because it is measured only 8,000 times a second. Which word is it?', ['Sample rate', 'Bit depth', 'Resolution', 'Lossless'], 'High tones move faster than 8,000 measurements can follow. They are simply missing.'),
        match('What is it made of?', { Text: 'numbers from a list of signs', Picture: 'three numbers for every dot', Sound: 'measurements of the air', Video: 'many pictures in a row' }, 'In the end everything is bits. What they mean is decided by the program that opens them.'),
      ],
      ['ASCII: A is 65, a is 97. Unicode has a number for every sign in the world.', 'UTF-8 uses 1 to 4 bytes. ñ has 2, ₱ has 3.', 'A pixel is red, green, blue, each 0 to 255.', 'Lossless gives everything back, lossy throws away what you hardly notice.', 'Sound: sample rate × bytes × channels × seconds.'],
      [
        (r) => {
          const [w, h] = [int(r, 2, 9) * 10, int(r, 2, 9) * 10];
          return value(`A picture has ${w} × ${h} pixels, 3 bytes each. How many bytes without compression?`, w * h * 3, `${w} × ${h} = ${w * h} pixels, times 3 is ${w * h * 3}.`);
        },
        (r) => {
          const k = int(r, 2, 20);
          return value(`A is 65. Which number is ${String.fromCharCode(65 + k)}?`, 65 + k, `It is ${k} letters after A: 65 + ${k} = ${65 + k}.`);
        },
        pick('Which color is red 0, green 0, blue 0?', ['Black', 'White', 'Gray', 'None at all'], 'No light at all is black. All three on full is white.'),
        pick('Which format keeps a screenshot with small text sharp?', ['PNG', 'JPG', 'MP4', 'MP3'], 'PNG loses nothing. JPG makes gray clouds around letters.'),
      ],
    ),

    lesson(
      'Gates',
      'read a circuit of AND, OR and NOT, fill in its truth table, and explain how a chip adds',
      [
        note(
          'A switch that is moved by another switch',
          'That is all a **transistor** is. Put two of them behind each other, and the current only gets through if both are on. You have just built an AND.',
          'Circuits that do this with bits are called **gates**. There are only three that you must know by heart.',
          table(['Gate', 'Gives 1 if', 'In real life'], ['AND', 'both are 1', 'You get in with a ticket AND an ID'], ['OR', 'at least one is 1', 'Cash OR card'], ['NOT', 'the input is 0', 'The light in the fridge: door NOT closed']),
        ),
        note(
          'Truth tables',
          'A gate is described completely by a table with all cases. With two inputs there are 2 × 2 = 4 cases, with three inputs 8.',
          table(['A', 'B', 'AND', 'OR', 'NAND', 'NOR', 'XOR'], ['0', '0', '0', '0', '1', '1', '0'], ['0', '1', '0', '1', '1', '0', '1'], ['1', '0', '0', '1', '1', '0', '1'], ['1', '1', '1', '1', '0', '0', '0']),
          list('**NAND** is AND with a NOT behind it. Everything turned around', '**NOR** is OR with a NOT behind it', '**XOR**, exclusive or: one of them, but not both. “Soup or salad?”'),
        ),
        value('1 AND 0 = ?', 0, 'AND wants both.'),
        value('1 XOR 1 = ?', 0, 'XOR is only 1 if the two are different.'),
        match('Which gate is it?', { 'The alarm goes off if the door or the window is open': 'OR', 'The car starts if the key is in and the brake is pressed': 'AND', 'The lamp is on when it is not bright': 'NOT', 'Two switches in a staircase: flip any of them and the light changes': 'XOR' }, 'The staircase is a real XOR. If both switches stand the same way the light is off, otherwise it is on.'),
        note(
          'Putting gates together',
          'A circuit is read from the inputs to the output. Write down what is on every wire, one after the other.',
          graph([['a', 'A = 1', 0, 0, 'round'], ['b', 'B = 0', 0, 1, 'round'], ['c', 'C = 1', 0, 2, 'round'], ['g', 'AND', 1, 0.5, 'blue'], ['h', 'OR', 2, 1.25, 'red'], ['o', 'Output', 3, 1.25, 'gold']], [['a', 'g'], ['b', 'g'], ['g', 'h'], ['c', 'h'], ['h', 'o']], '(A AND B) OR C'),
          'A AND B is 0. Then 0 OR 1 is 1. As a formula: **(A AND B) OR C**.',
        ),
        value('A = 1, B = 1, C = 0. What is (A AND B) AND (NOT C)?', 1, 'A AND B is 1. NOT C is 1. And 1 AND 1 is 1.'),
        value('A = 0, B = 1. What is NOT (A OR B)?', 0, '0 OR 1 is 1, and NOT turns it into 0.'),
        note(
          'How a chip adds',
          'Remember the columns from last class: 1 + 1 is 0, carry 1. Now look at the truth tables once more.',
          table(['A', 'B', 'Digit', 'Carry'], ['0', '0', '0', '0'], ['0', '1', '1', '0'], ['1', '0', '1', '0'], ['1', '1', '0', '1']),
          'The column “digit” is exactly XOR. The column “carry” is exactly AND. So two gates can add two bits. That is a **half adder**.',
          graph([['a', 'A', 0, 0, 'round'], ['b', 'B', 0, 1, 'round'], ['x', 'XOR', 1, 0, 'blue'], ['n', 'AND', 1, 1, 'red'], ['d', 'Digit', 2, 0, 'gold'], ['c', 'Carry', 2, 1, 'gold']], [['a', 'x'], ['b', 'x'], ['a', 'n'], ['b', 'n'], ['x', 'd'], ['n', 'c']], 'Half adder'),
          'Two half adders and an OR make a **full adder**, which can also take the carry from the column before. Sixty-four of them in a row add the numbers in your phone. No magic anywhere. Only switches.',
        ),
        pick('Which gate gives the digit when two bits are added?', ['XOR', 'AND', 'OR', 'NOT'], '0 + 1 and 1 + 0 give 1. 0 + 0 and 1 + 1 give 0 in that column. That is XOR.'),
        note(
          'One gate to build them all',
          'With enough NAND gates you can build every other gate. Connect both inputs of a NAND, and you have a NOT. That is why NAND is called **universal**, and why the memory in your phone is called NAND flash.',
          table(['A', 'A NAND A', 'NOT A'], ['0', '1', '1'], ['1', '0', '0']),
        ),
        pick('What does a NAND do if you connect its two inputs?', ['It works like a NOT', 'It works like an OR', 'It always gives 1', 'It burns'], 'A NAND A: for 0 it gives 1, for 1 it gives 0.'),
      ],
      ['AND: both. OR: at least one. XOR: exactly one. NOT: turned around.', 'n inputs have 2 to the power of n cases.', 'XOR gives the digit, AND gives the carry: a half adder.', 'Every circuit can be built out of NAND gates alone.'],
      [gate, gate, gate, value('How many rows does the truth table of a circuit with 3 inputs have?', 8, '2 × 2 × 2 = 8.'), value('A = 1, B = 0, C = 0. What is (A OR B) AND (B OR C)?', 0, 'A OR B is 1, B OR C is 0. 1 AND 0 is 0.'), pick('Which gate gives 1 only if both inputs are 0?', ['NOR', 'NAND', 'XOR', 'AND'], 'OR is 0 only for 0 and 0. NOR turns that around.')],
    ),

    lesson(
      'Inside the box',
      'say what processor, memory and storage do, and which one makes a computer slow',
      [
        note(
          'The kitchen',
          'Think of a carinderia.',
          table(
            ['Kitchen', 'Computer', 'What it does'],
            ['The cook', '**CPU**, the processor', 'does the actual work, one step after the other'],
            ['The table', '**RAM**, the memory', 'holds what is needed right now. Fast, small, empty when the lights go out'],
            ['The storeroom', '**Storage**: SSD, hard disk', 'holds everything, also overnight. Big, but far away'],
            ['The waiter', '**Bus**', 'carries things between them'],
            ['The menu', '**Program**', 'says what to do'],
          ),
          'A bigger storeroom does not make the cook faster. A bigger table does, because he walks less. That is why more **RAM** often helps a slow computer, and more storage does not.',
        ),
        sort('RAM or storage?', { RAM: ['The 20 tabs in your browser right now', 'Empty after a restart', '8 GB in a normal laptop'], Storage: ['The photos from 2019', 'Still there after a brownout', '512 GB in a normal laptop'] }, 'RAM is for now, storage is for later.'),
        note(
          'The processor, and its only trick',
          'A CPU does one thing, billions of times a second:',
          flow(['start', 'Switch on'], ['do', 'Fetch: get the next instruction from the memory'], ['do', 'Decode: find out what it means'], ['do', 'Execute: do it'], ['do', 'Store: write down the result, go to the next one']),
          list('The **control unit** reads the instructions and tells everybody what to do', 'The **ALU**, arithmetic logic unit, calculates and compares. Here are the adders from last class', '**Registers** are tiny places inside of the CPU for the numbers that are used right now'),
          '3 GHz means three billion beats in a second. In the time in which light goes from this page to your eye, the CPU has done one or two instructions.',
        ),
        order('Bring the cycle in order.', ['Fetch', 'Decode', 'Execute', 'Store'], 'Get it, understand it, do it, write it down. Then again.'),
        note(
          'More cores, not more speed',
          'For twenty years faster beats made faster chips. Around 2005 that ended: they got too hot. Since then there are several processors on one chip, the **cores**.',
          'Eight cores are eight cooks. They are great if there are eight orders. For one single soup, seven of them stand around. Whether a program gets faster depends on whether its work can be divided.',
          'A **GPU** has thousands of very simple cores. Useless for a tax form, perfect for coloring two million pixels at the same time, or for training an AI.',
        ),
        pick('A program can only do its steps one after the other. You buy a CPU with twice as many cores, everything else is the same. What happens?', ['Hardly anything', 'It runs twice as fast', 'It runs half as fast', 'It does not start anymore'], 'One cook, one soup. The new colleagues watch.'),
        note(
          'How long does it take?',
          'If one beat of the CPU took one second, this is how long it would wait for data:',
          table(['Where the data is', 'Real time', 'If a beat were a second'], ['Register', '0.3 ns', '1 second'], ['Cache', '1 to 15 ns', 'some seconds to a minute'], ['RAM', '80 ns', '4 minutes'], ['SSD', '0.1 ms', '4 days'], ['Hard disk', '8 ms', '10 months'], ['A server in the USA', '180 ms', '19 years']),
          'That is why there is a **cache**: a small, very fast memory right next to the CPU that keeps what was used last. The chance is high that it is needed again.',
          key('Fast memory is small and expensive, big memory is slow and cheap. So a computer has all kinds, one behind the other.'),
        ),
        order('Fastest first.', ['Register', 'Cache', 'RAM', 'SSD', 'Hard disk'], 'And smallest first, and most expensive first. It is always the same order.'),
        note(
          'The storage',
          table(['', 'Hard disk, HDD', 'SSD'], ['Inside', 'spinning plates with a needle', 'chips, nothing moves'], ['Speed', '100 to 200 MB/s', '500 to 7,000 MB/s'], ['If you drop it', 'probably dead', 'probably fine'], ['Good for', 'much space for little money: backups, CCTV', 'the system, programs, everything you wait for']),
          'If you have an old laptop with a hard disk: an SSD for 1,500 pesos is the best present you can give it. It will start in 15 seconds instead of two minutes.',
        ),
        pick('Tita’s laptop from 2015 needs three minutes to start and is slow with everything. It has 8 GB RAM and a hard disk. What helps most?', ['Put in an SSD', 'Buy a bigger hard disk', 'Delete the photos', 'A cooling pad'], 'It waits for the needle all the time. The number of photos does not matter as long as there is some room left.'),
        match('What does it do?', { ALU: 'calculates and compares', 'Control unit': 'reads instructions and directs the others', Cache: 'keeps what was used last, close to the CPU', Motherboard: 'connects all parts', 'Power supply': 'turns 220 volts into something chips survive' }, 'The motherboard is the floor and the corridors of the kitchen.'),
      ],
      ['CPU works, RAM holds what is needed now, storage keeps it for later.', 'RAM is empty after switching off. Storage is not.', 'Fetch, decode, execute, store.', 'More cores only help if the work can be divided.', 'Register, cache, RAM, SSD, HDD: from fast and small to slow and big.'],
      [
        pick('Why does a computer get slow when the RAM is full?', ['It moves things to the slow storage and back', 'The CPU gets too hot', 'The files on the disk get bigger', 'The bus breaks'], 'That is called swapping. The table is full, so the cook runs to the storeroom for every onion.'),
        pick('What is lost in a brownout?', ['What was only in RAM', 'Everything on the SSD', 'The operating system', 'Nothing, ever'], 'That is why you save.'),
        boxQuestion(),
      ],
    ),

    lesson(
      'Software, and who is in charge',
      'explain what an operating system does, and how a program gets from code to the screen',
      [
        note(
          'Layers',
          'Software comes in two big kinds. **Application software** does something for you: a browser, a game, a spreadsheet. **System software** keeps the computer running so that applications can work.',
          graph([['u', 'You', 0, 0, 'round'], ['a', 'Applications---browser, games, this app', 0, 1, 'gold'], ['o', 'Operating system---Windows, Android, Linux', 0, 2, 'blue'], ['h', 'Hardware---CPU, RAM, storage, screen', 0, 3, 'red']], [['u', 'a', '', 'both'], ['a', 'o', '', 'both'], ['o', 'h', '', 'both']], 'Nobody skips a floor'),
          'An application never touches the hardware itself. It asks the operating system: “Please save this file.” That is why the same game runs on a hundred different phones.',
        ),
        sort('Which kind?', { 'System software': ['Windows', 'A driver for the printer', 'Android', 'The firmware in a router'], 'Application software': ['Mobile Legends', 'A spreadsheet', 'A web browser', 'A photo editor'] }, 'Ask: would anybody start it just to have it? Nobody starts a printer driver for fun.'),
        note(
          'What the operating system does all day',
          list('**Processes**: divides the CPU among all running programs, so fast that it looks as if they ran at the same time', '**Memory**: gives every program its own part of the RAM and keeps the others out', '**Files**: turns a heap of bytes into folders and names', '**Devices**: talks to printer, camera and Wi-Fi, through drivers', '**Security**: who may log in, who may do what', '**The surface**: windows, icons, or a black screen with a cursor'),
          'If one app crashes and the rest goes on, that was the operating system. In 1995 the whole computer died with it.',
        ),
        match('Whose job is it?', { 'Two programs want the CPU': 'process management', 'A program reads the memory of another one': 'memory management, and it says no', 'You rename a folder': 'file management', 'You plug in a mouse': 'device management' }, 'The operating system is the barangay captain of the computer.'),
        note(
          'From code to a running program',
          'The CPU understands only numbers. People write text. In between somebody has to translate, and there are two ways.',
          table(['', 'Compiler', 'Interpreter'], ['When', 'once, before it runs', 'every time, while it runs'], ['Result', 'a file that the CPU understands', 'nothing, it just does it'], ['Speed', 'fast', 'slower'], ['A typing mistake', 'is found before the start', 'is found when the line is reached'], ['Languages', 'C, Go, Rust', 'Python, PHP, JavaScript']),
          'Java and C# do both: a compiler makes an intermediate code, and a virtual machine runs it on any computer. “Write once, run anywhere.” And most modern interpreters secretly compile the parts that run often.',
        ),
        pick('Your program has a mistake in line 90. It runs, prints something, and dies at line 90. What was it probably?', ['Interpreted', 'Compiled', 'System software', 'A virus'], 'A compiler reads everything first and would not have let it start.'),
        note(
          'Whose is it? Licenses',
          table(['Kind', 'What you may do', 'Example'], ['Proprietary', 'use it as the contract says. The code is secret', 'Windows, Photoshop'], ['Freeware', 'use it for free. The code is still secret', 'many apps'], ['Open source', 'read the code, change it, pass it on', 'Linux, Firefox, VLC'], ['Subscription', 'use it for as long as you pay', 'most office programs today']),
          'Free of charge and free to change are two different things. And “cracked” is not a license. It is the most common way to get a virus, delivered by yourself.',
        ),
        pick('A program costs nothing, but nobody outside of the company may see the code. What is it?', ['Freeware', 'Open source', 'Public domain', 'Illegal'], 'Free as in free taho. You may eat it, but you do not get the recipe.'),
        note(
          'Files and their last name',
          'The ending of a file only tells the system which program to open. It does not change what is inside. If you rename `cat.png` to `cat.jpg`, it is still a PNG.',
          table(['Ending', 'What it is', 'Careful?'], ['.docx, .xlsx, .pdf', 'documents', 'when they come from strangers'], ['.jpg, .png, .mp4', 'pictures and videos', 'mostly harmless'], ['.zip, .rar', 'packed files', 'look inside first'], ['.exe, .msi, .apk, .bat', '**programs**', 'yes. They can do everything that you can do']),
          careful('`grades.pdf.exe` is not a PDF. Windows hides known endings, so you only see `grades.pdf`. Switch that off: View, File name extensions.'),
        ),
        pick('Somebody sends you “payslip.pdf.exe”. What is it?', ['A program that wants to look like a document', 'A PDF for Windows', 'A packed PDF', 'A broken download'], 'Only the last ending counts.'),
      ],
      ['System software runs the computer, application software does something for you.', 'The operating system manages processes, memory, files, devices and users.', 'A compiler translates everything before, an interpreter line by line while it runs.', 'Freeware costs nothing. Open source lets you read and change the code.', 'Only the last ending of a file counts.'],
      [
        pick('Which of these is not a job of the operating system?', ['Writing your essay', 'Sharing the CPU', 'Managing files', 'Checking who may log in'], 'That would be an application, or you.'),
        pick('What does a driver do?', ['It lets the operating system talk to a device', 'It makes the CPU faster', 'It deletes viruses', 'It opens documents'], 'Every printer speaks its own dialect. The driver translates.'),
      ],
    ),

    lesson(
      'The internet in one afternoon',
      'follow a web page from the server to your phone, and use the right word for every step',
      [
        note(
          'Small nets, big net',
          list('**LAN**, local area network: one house, one office, one computer shop. Fast, and yours', '**WAN**, wide area network: connects places that are far apart. You rent it', '**Internet**: the network of all networks. Nobody owns it, and everybody pays their provider for the way there'),
          'Between your LAN and the rest of the world stands the **router**. Behind it, your **ISP**, the internet provider. Then cables, and between the islands and continents cables on the bottom of the sea. Not satellites. Nearly everything goes through glass, thinner than a hair, at the speed of light.',
        ),
        note(
          'Addresses',
          'Every device in a network has a number, the **IP address**, like `142.250.66.78`. Four numbers from 0 to 255, so 32 bits, so about 4.3 billion addresses. That was plenty in 1981. The new version, IPv6, has 128 bits and enough addresses for every grain of sand.',
          'Nobody wants to remember numbers. So there is the **DNS**, the domain name system: a phone book that turns `example.com` into an address.',
          key('Name in, number out. If DNS is down, it looks as if the whole internet were down.'),
        ),
        pick('You can open a website by its number but not by its name. What is broken?', ['DNS', 'The website', 'Your screen', 'The cable'], 'The way is free, only the phone book is missing.'),
        note(
          'What happens after Enter',
          'You type `https://shop.example.com/shoes?size=42`. Every piece of a **URL** has a meaning:',
          table(['Piece', 'Name', 'Meaning'], ['https', 'protocol', 'how to talk. The s stands for secure: nobody on the way can read it'], ['shop.example.com', 'host', 'which computer'], ['/shoes', 'path', 'which page there'], ['?size=42', 'query', 'extra wishes']),
          steps('The browser asks DNS for the number of the host', 'It connects to that number and agrees on a secret key with the server', 'It sends a **request**: GET /shoes?size=42', 'The server puts the page together, often with a database, and sends a **response**', 'The browser draws it, and asks again for every picture'),
          'All that in less than half a second, and people still say the internet is slow.',
        ),
        order('Bring it in order.', ['You type an address and press Enter', 'DNS turns the name into a number', 'The browser sends a request to the server', 'The server sends a response', 'The browser draws the page'], 'Name, number, question, answer, picture.'),
        note(
          'Client and server',
          'Whoever asks is the **client**: browser, app. Whoever answers is the **server**. A server is not a special kind of machine, it is a role. Your laptop can be a server, too, as long as nobody closes the lid.',
          graph([['c1', 'Phone', 0, 0, 'round'], ['c2', 'Laptop', 0, 1, 'round'], ['c3', 'TV', 0, 2, 'round'], ['s', 'Server', 1, 1, 'blue'], ['d', 'Database', 2, 1, 'db']], [['c1', 's', '', 'both'], ['c2', 's', '', 'both'], ['c3', 's', '', 'both'], ['s', 'd', '', 'both']], 'Many ask, one answers'),
          'And the **cloud**? Other people’s servers, that you rent by the hour. There is always a building with a very big electricity bill behind it.',
        ),
        note(
          'Packets',
          'Data does not travel in one piece. It is cut into **packets** of about 1,500 bytes. Every packet has an address on it and finds its way alone. At the end they are put in order again, and what got lost is sent once more.',
          'That is why a cut cable does not stop the internet: the packets go another way. It was planned like that from the beginning.',
          list('**Bandwidth**: how much fits through at the same time, in Mbps. How wide the road is', '**Latency**, or ping: how long one packet needs there and back, in milliseconds. How far it is'),
          'For downloads you need bandwidth. For games you need latency. 300 Mbps do not help if every shot arrives a quarter of a second late.',
        ),
        pick('Your download is fast, but in the game you die before you see the enemy. What is bad?', ['The latency', 'The bandwidth', 'The storage', 'The DNS'], 'The road is wide, but it is long.'),
        match('What is it for?', { Router: 'connects your network with others', DNS: 'turns names into numbers', 'IP address': 'says where a device is', HTTPS: 'transports web pages so that nobody can read along', ISP: 'sells you the way to the internet' }, 'Five words that you will use for the rest of your career.'),
      ],
      ['LAN is yours, WAN connects far places, the internet connects all networks.', 'DNS turns names into IP addresses.', 'The client asks, the server answers.', 'https means that nobody on the way can read along. It does not mean that the site is honest.', 'Bandwidth is how much, latency is how long.'],
      [
        pick('What does the s in https stand for?', ['Secure: the connection is encrypted', 'Server', 'Speed', 'The site is checked and honest'], 'A thief can have https, too. It only says that nobody else listens.'),
        pick('What is “the cloud”?', ['Computers of somebody else that you rent', 'Data in satellites', 'Another word for Wi-Fi', 'A kind of hard disk'], 'With a roof, guards and air conditioning.'),
        pick('Which part of `https://news.example.ph/today` is the host?', ['news.example.ph', 'https', '/today', 'ph'], 'The host is the computer. The path comes after it.'),
      ],
    ),

    lesson(
      'Not getting robbed',
      'recognize the usual attacks, and set up a phone that is worth stealing but not worth much',
      [
        note(
          'It started in Manila',
          'In May 2000 millions of people got an email with the subject **ILOVEYOU** and a file called `LOVE-LETTER-FOR-YOU.TXT.vbs`. They opened it. The file overwrote their pictures and sent itself to everybody in their address book. Within ten days it had hit tens of millions of computers, even in parliaments and armies.',
          'It was written by a student in Manila. He was never punished, because at that time there was no law against it in the Philippines. A few weeks later there was one: the E-Commerce Act.',
          'Notice what he did not need: he broke no password and no firewall. He only knew that people cannot resist a love letter.',
          key('Most attacks do not aim at the computer. They aim at you.'),
        ),
        note(
          'The zoo',
          table(['Name', 'What it does'], ['Virus', 'hangs on to a file and spreads when somebody opens it'], ['Worm', 'spreads by itself through the network. Nobody has to click'], ['Trojan', 'looks like something useful, such as a cracked game'], ['Ransomware', 'encrypts your files and wants money'], ['Spyware', 'watches silently: keys, passwords, camera'], ['Adware', 'shows ads, and is only annoying. Mostly']),
          'All of them together are called **malware**.',
        ),
        match('What did you catch?', { '“Your files are encrypted. Pay 0.05 Bitcoin.”': 'Ransomware', 'The free premium app also reads your text messages': 'Trojan', 'All computers in the lab have it, and nobody clicked on anything': 'Worm', 'Somebody knows everything that you typed yesterday': 'Spyware' }, 'Against the first one only one thing helps: a backup that is not connected.'),
        note(
          'Phishing',
          'Somebody pretends to be your bank, your school or your cousin, and wants you to type something in. By text it is called **smishing**, by phone **vishing**. The signs are always the same:',
          list('**Hurry**: “Your account will be closed today”', '**Fear or luck**: “You won”, “Suspicious login”', '**A link** that nearly looks right: `gcash-verify.example.top`', '**A question that no bank ever asks**: password, PIN, or the code that was just sent to you'),
          'Read a web address from the right: in `gcash.com.login-ph.net` the real owner is **login-ph.net**. Everything in front of it can be made up.',
          careful('An OTP is a key to your account. Whoever asks you for it wants to get in right now. There is no exception, not even for a very friendly voice.'),
        ),
        pick('Who owns `www.bdo.com.secure-login.net`?', ['secure-login.net', 'bdo.com', 'www', 'The bank, because it says so'], 'The last two parts before the first slash count.'),
        sort('Real or fishy?', { 'Probably fine': ['The bank’s app that you opened yourself shows a message', 'A colleague hands you a file that you asked for'], Phishing: ['“You have a parcel. Pay 15 pesos here:” and a link', '“Send me the 6-digit code, I typed your number by mistake”', '“Your account will be blocked in 2 hours”'] }, 'If in doubt, close the message and open the app or the website yourself. What is true will be there, too.'),
        note(
          'Passwords',
          'A computer tries billions of passwords a second, starting with the ones that everybody uses. What counts is **length**, not that there is an exclamation mark at the end.',
          table(['Password', 'How long it holds'], ['juan1999', 'not even a second, it is made of words from a list'], ['P@ssw0rd!', 'the same. Everybody knows these tricks'], ['x7$Lq9', 'minutes, too short'], ['kabayo ulan 47 sapatos lampara', 'longer than you live']),
          list('A **different** one for every account. If one site is robbed, the others stay safe', 'Nobody can remember that, so use a **password manager**', '**Two factors**: something you know, and something you have. Then a stolen password alone is worth nothing'),
        ),
        pick('Which password is the best one?', ['four random words with a number in between', 'your birthday backwards', 'P@ssw0rd2026!', 'the same good one everywhere'], 'Long and random beats short and clever.'),
        note(
          'Backups: 3, 2, 1',
          'Phones fall into toilets, laptops get stolen, disks die without a warning. The rule for everything that you do not want to lose:',
          list('**3** copies: the original and two more', 'on **2** different kinds of storage', '**1** of them at another place'),
          'For a student that means: the laptop, a USB disk in the drawer, and a cloud drive. And test it once. A backup that was never opened is only a hope.',
        ),
        pick('Your thesis is on your laptop and on a USB stick. Both are in your bag. What is missing?', ['A copy at another place', 'A second USB stick in the same bag', 'Nothing, two copies are enough', 'A better bag'], 'The bag is one place. If it is gone, everything is gone.'),
        order('You typed your password into a fake page. What now? First things first.', ['Change that password, on the real site', 'Change it everywhere else where you used the same one', 'Switch on two factors', 'Tell your bank or the school, and warn the others'], 'Speed counts. Shame does not help, and it happens to people who work in IT as well.'),
      ],
      ['Most attacks aim at people, not at machines.', 'Read an address from the right: the last two parts are the owner.', 'Nobody honest ever asks for an OTP.', 'Long beats complicated. A different password for every account.', 'Backups: 3 copies, 2 kinds of storage, 1 at another place.'],
      [
        pick('What makes a worm different from a virus?', ['It spreads by itself, without a click', 'It is harmless', 'It only hits phones', 'It asks for money'], 'A virus needs somebody who opens the file.'),
        pick('What is two-factor authentication?', ['Something you know plus something you have', 'Typing the password twice', 'Two passwords', 'A password with two words'], 'A password can be stolen from far away. Your phone hardly.'),
        pick('What helps best against ransomware?', ['A backup that is not connected to the computer', 'Paying quickly', 'A longer password', 'Restarting'], 'If you pay, you may get your files. Or a second bill.'),
      ],
    ),

    lesson(
      'Jobs in IT, and what they really do',
      'name the common jobs, say what each one does before lunch, and know what to learn for yours',
      [
        note(
          '“You study IT? Can you fix my printer?”',
          'Get used to it. Here is what the jobs are really about:',
          table(
            ['Job', 'Makes', 'What the day looks like'],
            ['Front-end developer', 'what users see', 'HTML, CSS, JavaScript, and a button that is two pixels off'],
            ['Back-end developer', 'servers, APIs, databases', 'rules, data, and why it is slow at 9 a.m.'],
            ['Mobile developer', 'apps', 'Kotlin, Swift or Flutter, and the store that rejects your update'],
            ['QA tester', 'quality', 'tries to break everything before the customers do'],
            ['System administrator', 'running machines', 'updates, users, backups. Nobody notices you as long as it works'],
            ['Network engineer', 'connections', 'cables, routers, and “is it plugged in?”'],
            ['Security analyst', 'safety', 'reads logs and thinks like a thief'],
            ['Data analyst', 'answers', 'SQL, charts, and explaining them to people in a hurry'],
            ['UI/UX designer', 'how it feels', 'talks to users, draws, tests, throws away'],
            ['Project manager', 'that it gets done', 'talks to everybody, all day'],
          ),
        ),
        match('Who do you call?', { 'The site works, but the page looks broken on phones': 'Front-end developer', 'The login takes 20 seconds, for everybody': 'Back-end developer', 'The third floor has no internet': 'Network engineer', 'Somebody logs in from Romania at 3 a.m.': 'Security analyst', 'Which product sold best in Cebu?': 'Data analyst' }, 'In a small company all five are the same person. That person is you.'),
        note(
          'What counts',
          'Nobody asks for your grades after the first job. What people do look at:',
          list('**Things that you have built**, even small ones, with a link', 'That you can **explain** what you did, and why', 'That you can **find** an answer: read the error message, search, try, ask well', 'That you write **code that others can read**', 'English that is good enough for documentation and meetings'),
          'And learning never stops. Half of the tools in this app did not exist fifteen years ago. The ideas behind them did.',
        ),
        note(
          'How to ask a question',
          'You will ask for help hundreds of times. A good question gets an answer in minutes, a bad one gets silence.',
          table(['Bad', 'Good'], ['“It does not work pls help”', '“I want to save a student. I expected OK, I get error 1062.”'], ['a photo of the screen', 'the text of the error, copied'], ['the whole project', 'the ten lines that show the problem'], ['“urgent!!!”', 'what you have tried already']),
          key('What do you want, what happens instead, what have you tried?'),
        ),
        pick('Which question will be answered first?', ['“Login fails with error 401 since I changed the port. Here are the 8 lines. I checked the password.”', '“HELP my project is due tomorrow”', '“Can somebody who knows Java message me?”', '“Why does it not work?” with a blurry photo'], 'It says what was done, what happened, and shows the place.'),
        note(
          'AI: a very fast intern',
          'AI assistants write code, explain errors and never get tired. They also invent things and sound completely sure while doing it.',
          list('Good for: a first draft, explaining code, examples, translating between languages', 'Not good for: facts that you cannot check, things that happened last week, taking the blame'),
          'Use it like an intern: give it the boring part, and check everything that comes back. If you hand in code that you cannot explain, the panel will find out in the first question.',
        ),
        sort('Let the AI do it, or better do it yourself?', { 'Good use': ['Explain an error message', 'Write ten test names for a list', 'Turn my notes into a table'], 'Do it yourself': ['Decide if the patient data may be shared', 'Quote a law for the thesis without looking it up', 'Learn for tomorrow’s exam by copying the answer'] }, 'The rule of thumb: use it where you can check the result.'),
        order('How do you get from here to the first job? One possible way.', ['Learn one language well', 'Build something small that somebody really uses', 'Put it online, with a description', 'Show it when you apply', 'Learn the rest at work'], 'Not the only way. But the middle three are what most people leave out.'),
        pick('What does a QA tester do?', ['Tries to break the program before it is released', 'Answers questions of customers', 'Designs the logo', 'Installs cables'], 'A good one is loved by the customers and feared by the developers.'),
      ],
      ['Front end is what users see, back end is what runs on the server.', 'Built things count more than grades.', 'Good question: what do you want, what happens, what have you tried?', 'Use AI where you can check the result.'],
      [pick('Who makes sure that backups run and servers are updated?', ['System administrator', 'UI/UX designer', 'Data analyst', 'Front-end developer'], 'You only hear of them when something is down.'), pick('Which of these belongs into a good question?', ['The exact text of the error', 'How urgent it is, three times', 'A photo of the whole room', 'Your student number'], 'The error message is written for exactly this moment.')],
    ),

    lab(
      'The paper computer',
      'Everything with a pencil: numbers, colors, sizes and gates',
      note('What this is', 'No code today. You are the computer. Take a piece of paper and a pencil, and do every step by hand. In the exam there is no calculator, and at the board in an interview there is none either.', row('Keep this next to you', ['128', '64', '32', '16', '8', '4', '2', '1'])),
      value('A student has the number 77 on the jersey. Write it in binary.', '1001101', '64 + 8 + 4 + 1 = 77.'),
      value('And in hexadecimal?', ['4D', '4d'], '0100 is 4, 1101 is D. Check: 4 × 16 + 13 = 77.'),
      note('A color', 'The maroon on this wall is `#7A1526`. Two digits for red, two for green, two for blue.'),
      value('How much red is in it, from 0 to 255?', 122, '7A is 7 × 16 + 10 = 122.'),
      value('And how much blue?', 38, '26 is 2 × 16 + 6 = 38.'),
      note('A receipt printer', 'The canteen has a printer that prints one letter with one byte. A receipt has 12 lines with 32 letters each.'),
      value('How many bytes does one receipt need?', 384, '12 × 32 = 384.'),
      value('The printer has a memory of 2,048 bytes. How many whole receipts fit?', 5, '2,048 / 384 = 5.33. Five fit, the sixth does not.'),
      note('A lock', 'The door of the lab opens with this circuit: **(card AND code) OR key**.', graph([['c', 'Card', 0, 0, 'round'], ['p', 'Code', 0, 1, 'round'], ['k', 'Key', 0, 2, 'round'], ['a', 'AND', 1, 0.5, 'blue'], ['o', 'OR', 2, 1.25, 'red'], ['d', 'Door', 3, 1.25, 'gold']], [['c', 'a'], ['p', 'a'], ['a', 'o'], ['k', 'o'], ['o', 'd']])),
      value('Somebody has a card, but the wrong code, and no key. What comes out: 1 or 0?', 0, 'Card AND code is 0. 0 OR 0 is 0. The door stays shut.'),
      value('In how many of the 8 possible cases does the door open?', 5, 'With the key it opens in 4 cases, whatever the rest is. Without the key only if card and code are both right: 1 case. Together 5.'),
      pick('A thief cuts the wire of the code box, and now it always says 1. What does the thief still need?', ['A card or a key', 'Nothing', 'Only the key', 'The right code'], '(card AND 1) OR key is card OR key.'),
    ),

    lab(
      'Buy a computer for somebody else',
      'Three people, three budgets, no mistakes',
      note('The task', 'You are the one who studies IT, so everybody asks you. Read a price list the way it should be read: **who needs it, for what, and what is the slowest part?**', table(['On the label', 'What it means'], ['Core i5, 10 cores', 'the cook, and how many'], ['16 GB DDR5', 'the table: RAM'], ['512 GB NVMe', 'the storeroom, a fast one'], ['RTX, 8 GB', 'a graphics card with a memory of its own'], ['144 Hz', 'the screen draws 144 pictures a second'])),
      pick('Lola wants to do video calls and look at photos. Which one?', ['8 GB RAM, 256 GB SSD, a good webcam', '32 GB RAM, big graphics card', '4 GB RAM, 2 TB hard disk', 'A server'], 'The call needs little. The SSD makes it feel fast, and the camera is what the grandchildren will see.'),
      pick('Your cousin edits 4K videos, and everything stutters. He has an SSD, a good CPU and 8 GB RAM. What first?', ['More RAM', 'A bigger SSD', 'A new mouse', 'Faster internet'], 'Video eats memory. With 8 GB the computer swaps all the time.'),
      pick('Kuya Guard has a laptop with 16 GB RAM, a new CPU, and a hard disk. It starts in two minutes. What do you do?', ['Replace the hard disk with an SSD', 'Add 16 GB more RAM', 'Buy a new CPU', 'Delete old emails'], 'Find the slowest part. Everything waits for the needle.'),
      match('Which number matters most for whom?', { 'Plays online shooters': 'latency of the internet', 'Trains AI models': 'graphics card and its memory', 'Has 30 tabs open': 'RAM', 'Films every wedding of the family': 'size of the storage' }, 'No computer is good. It is only good for something.'),
      value('A disk is sold with 2 TB, that is 2,000,000,000,000 bytes. Windows divides by 1,024 three times. How many GB does it show? Round to a whole number.', 1863, '2,000,000,000,000 / 1,073,741,824 = 1862.6. The factory did not lie, it only counts differently.'),
      sort('Worth the money, or marketing?', { 'Worth it': ['SSD instead of hard disk', '16 GB instead of 4 GB RAM', 'A battery that can be replaced'], Marketing: ['“Military grade” on a mouse', 'RGB lights, for more speed', 'HDMI cable with gold for 2,000 pesos'] }, 'A digital signal arrives or it does not. Gold does not make the zeros rounder.'),
    ),
  ], { more },
);

/** The boxes of the memory, one question that needs a picture. */
function boxQuestion() {
  return pick('Three places keep data. Which one forgets everything without power?', ['RAM', 'SSD', 'Hard disk', 'USB stick'], 'RAM is volatile. That is the word for it.', boxes('How much, and how fast', ['RAM', '16 GB', '50 GB/s'], ['SSD', '512 GB', '3 GB/s'], ['Disk', '2 TB', '0.15 GB/s']));
}
