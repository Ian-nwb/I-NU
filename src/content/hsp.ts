/** Hardware, Software and Peripheral Installation. Build it, install it, find out why it does not start. */
import { person } from '../three/looks.ts';
import { careful, flow, graph, key, lab, lesson, list, match, note, one, order, pick, project, raw, row, sort, steps, subject, table, value } from './types.ts';
import more from './more/hsp.ts';

export default subject(
  'hsp',
  {
    look: person('#a87048', '#1c1720', 'buzz', 'polo', '#c24e14', ['beard', 'glasses'], 3),
    name: 'Sir Rammon Bote',
    about: 'Owns eleven screwdrivers and knows which one you did not give back. Can hear from the hallway which fan is broken.',
    hello: 'You will learn to build a computer without having one extra screw at the end. Well. Without having more than two.',
  },
  [
    lesson(
      'Before you touch anything',
      'work on a computer without hurting yourself or killing the parts',
      [
        note(
          'Two dangers',
          'One is dangerous for you: **230 volts**. The other is dangerous for the parts: **static electricity**. You feel a shock from a door handle at about 3,000 volts. A chip can die at less than 100, and you would not notice anything.',
          'That is the mean thing about it. The part does not smoke. It works for three more weeks and then starts to make mistakes that nobody can explain.',
          key('ESD, electrostatic discharge: the spark that you do not feel, and that costs you a mainboard.'),
        ),
        note(
          'What to do about it',
          list('Work on a table made of wood, never on a carpet', 'Touch the metal of the case before you touch a part, again and again', 'Better: an **antistatic wrist strap**, clipped to bare metal of the case', 'Hold boards by the edges. Never touch golden contacts or chips', 'Leave parts in their silver bag until you need them', 'No sweater from lola. Wool makes sparks'),
          careful('The bag protects what is **inside**. On the outside it can conduct. Never switch on a board that lies on it.'),
        ),
        sort('Good idea or not?', { Good: ['Touch the bare case first', 'Hold the RAM by its edges', 'Work on a wooden table'], 'Bad idea': ['Build on the bed', 'Put the mainboard on the outside of its bag and switch it on', 'Clean the contacts with your finger'] }, 'Your finger is greasy and charged. The two worst things for a contact.'),
        note(
          'Power',
          steps('Shut the computer down properly', 'Switch off the power supply at the back and **pull the plug**', 'Press the power button for five seconds. That empties what is left in the board', 'Now open the case'),
          'With a laptop: disconnect the battery inside before you touch anything else. It cannot be “unplugged” by closing the lid.',
          careful('Never open a **power supply**. The capacitors inside hold enough charge to stop a heart, hours after it was unplugged. A broken one is replaced, not repaired. The same is true for old tube monitors.'),
        ),
        order('You want to add RAM to a desktop. What first?', ['Shut down', 'Pull the plug', 'Press the power button for a few seconds', 'Open the case and touch the metal', 'Put in the RAM'], 'If you forget the second step, the board is still under power: a small light on it often shows that.'),
        pick('A power supply smells burnt. What do you do?', ['Replace it, unopened', 'Open it and look for the burnt part', 'Blow air through it and try again', 'Use it with fewer devices'], 'Nothing in there can be repaired safely at home.'),
        note(
          'The tools',
          table(['Tool', 'For'], ['Phillips screwdriver, size 2', 'nearly every screw in a desktop'], ['Phillips, size 0 and 00', 'laptops, M.2 disks'], ['Plastic pry tool, or an old load card', 'opening laptops without scratches'], ['Thermal paste', 'between CPU and cooler'], ['Isopropyl alcohol, 90% or more', 'removing old paste, cleaning contacts'], ['Compressed air or a small blower', 'dust'], ['Cable ties, a bowl for the screws', 'your nerves']),
          'And your phone: take a **photo before every step** when you take something apart. The screws are not all equally long, and a long one in the wrong hole goes right through a board.',
        ),
        note(
          'Where the old parts go',
          'Old electronics contain lead, mercury and cadmium. In the garbage they end up in the ground, and then in the water. The law calls them **WEEE**, and in the Philippines they count as hazardous waste under RA 6969.',
          list('Malls and telecom shops have boxes for old phones and batteries', '**Swollen battery**: stop using it, do not press, do not charge, do not puncture. Put it somewhere where nothing can burn, and bring it away', 'Before a disk leaves your house, wipe it. “Delete” only removes the entry in the table of contents'),
        ),
        pick('The touchpad of your laptop suddenly bulges upwards. Why?', ['The battery below it is swollen. Stop using it', 'There is dust under it', 'It is warm from the sun', 'A spring has broken'], 'Lithium batteries produce gas when they die. That is a fire waiting to happen.'),
      ],
      ['Shut down, unplug, press the power button, then open.', 'Touch the bare case before every part, or wear a wrist strap.', 'Hold boards by the edges.', 'Never open a power supply.', 'A swollen battery is out of use, right now.'],
      [
        pick('What is ESD?', ['A discharge of static electricity that can kill chips', 'The standard for power plugs', 'A kind of SSD', 'A virus'], 'Below 100 volts can be enough. You feel it only from about 3,000.'),
        pick('Why do you press the power button after pulling the plug?', ['To empty the capacitors on the board', 'To test the button', 'To restart the BIOS', 'It is only a habit'], 'The rest of the current is used up. The fan sometimes twitches one last time.'),
      ],
    ),

    lesson(
      'Parts, and what fits together',
      'read a list of parts and see at once what will not fit',
      [
        note(
          'The family',
          graph(
            [['m', 'Mainboard---everything is plugged in here', 1, 1, 'blue'], ['c', 'CPU', 0, 0], ['r', 'RAM', 1, 0], ['g', 'Graphics card', 2, 0], ['s', 'SSD', 0, 2], ['p', 'Power supply', 1, 2, 'red'], ['k', 'Case and fans', 2, 2]],
            [['c', 'm', '', 'none'], ['r', 'm', '', 'none'], ['g', 'm', '', 'none'], ['s', 'm', '', 'none'], ['p', 'm'], ['k', 'm', '', 'none']],
          ),
          'Seven parts. Every one of them has a shape, and the shape decides who goes with whom.',
        ),
        note(
          'CPU and socket',
          'The CPU sits in a **socket**. Intel and AMD have different ones, and every few years they change. The name of the socket has to be the same on the CPU and on the board.',
          table(['Socket', 'For', 'RAM'], ['AM4', 'AMD Ryzen 1000 to 5000', 'DDR4'], ['AM5', 'AMD Ryzen 7000 and later', 'DDR5'], ['LGA1200', 'Intel Core 10th and 11th generation', 'DDR4'], ['LGA1700', 'Intel Core 12th to 14th generation', 'DDR4 or DDR5, depends on the board'], ['LGA1851', 'Intel Core Ultra 200', 'DDR5']),
          'Second question: does the **chipset** of the board know this CPU? An old board may need a BIOS update first. The website of the manufacturer has a list, called CPU support.',
          careful('A CPU without a graphics unit gives no picture without a graphics card. With Intel that is an **F** at the end of the name, like i5-12400**F**. AMD Ryzen 5000 without a G has none either.'),
        ),
        pick('Ryzen 5 5600 and a board with socket AM5. Does it work?', ['No, that CPU needs AM4', 'Yes, both are AMD', 'Yes, with an adapter', 'Only with DDR4'], 'Same company, different socket. There is no adapter.'),
        note(
          'RAM',
          list('**DDR4 and DDR5** have the notch at different places. They do not fit into each other’s slots, and that is on purpose', '**DIMM** is the long one for desktops, **SO-DIMM** the short one for laptops', 'Two sticks are faster than one, because the CPU can use both at the same time: **dual channel**. For that they go into the slots 2 and 4, counted from the CPU'),
          row('Slots next to the CPU, two sticks', ['A1', 'A2', 'B1', 'B2'], [1, 3]),
          'The speed, for example 3200, is only reached if XMP or EXPO is switched on in the BIOS. Half of all gaming PCs run too slow because nobody did that.',
        ),
        pick('You have two sticks and four slots. Which ones?', ['The 2nd and the 4th from the CPU', 'The first two', 'The last two', 'It does not matter'], 'A2 and B2. So each channel has one stick. The manual of the board says it, too.'),
        note(
          'Size of board and case',
          table(['Name', 'Size', 'Slots'], ['ATX', '305 × 244 mm', 'up to 7'], ['Micro-ATX', '244 × 244 mm', 'up to 4'], ['Mini-ITX', '170 × 170 mm', '1']),
          'A small board fits into a big case, never the other way round. Then measure two more things: how **long** the graphics card is, and how **high** the cooler. The case says what it can take.',
        ),
        note(
          'The power supply',
          'Add up what the parts need, and add a third for safety and for the future.',
          table(['Part', 'About'], ['CPU', '65 to 150 W'], ['Graphics card', '75 to 350 W'], ['Board, RAM, SSD, fans', '60 W together']),
          '80 PLUS Bronze, Gold and so on say how much of the current gets through instead of turning into heat. The label does not say how good it is otherwise, but no label at all says a lot.',
          key('Save anywhere, but not at the power supply. It is the only part that can take all the others with it.'),
        ),
        value('CPU 105 W, graphics card 220 W, the rest 60 W. How many watts together?', 385, '105 + 220 + 60 = 385. Plus a third is about 510, so you buy one with 550 W.'),
        note(
          'Storage',
          table(['Kind', 'Connector', 'Speed'], ['Hard disk', 'SATA cable and power cable', 'up to 200 MB/s'], ['SATA SSD, 2.5 inch', 'the same two cables', 'up to 550 MB/s'], ['M.2 NVMe SSD', 'directly on the board, no cable', '3,000 to 14,000 MB/s']),
          'M.2 is only the **shape**. There are M.2 disks with SATA inside, too, as slow as the ones with a cable. Look for the word **NVMe**. And look into the manual: in some boards two SATA ports are switched off as soon as something is in the M.2 slot.',
        ),
        match('What decides if it fits?', { 'CPU and board': 'the socket', 'RAM and board': 'DDR4 or DDR5', 'Board and case': 'ATX, Micro-ATX, Mini-ITX', 'Graphics card and case': 'the length', 'Everything and power supply': 'the watts' }, 'Check these five and you have done more than most shops.'),
        pick('An i5-12400F, a board, RAM, an SSD, a good power supply. Everything fits, everything is plugged in, but the screen stays black. Why?', ['The F has no graphics unit, and there is no graphics card', 'The SSD is empty', 'Windows is missing', 'It needs more RAM'], 'Without Windows you would at least see the BIOS.'),
      ],
      ['The socket of CPU and board must be the same.', 'DDR4 does not fit into DDR5 slots.', 'Two sticks of RAM go into the 2nd and 4th slot.', 'Add up the watts, plus a third.', 'M.2 is a shape. NVMe is what makes it fast.'],
      [
        (r) => {
          const [c, g] = [one(r, [65, 95, 105, 125]), one(r, [120, 165, 200, 285])];
          return value(`CPU ${c} W, graphics card ${g} W, everything else 60 W. How many watts together?`, c + g + 60, `${c} + ${g} + 60 = ${c + g + 60}. The power supply should have about a third more.`);
        },
        pick('Which RAM goes into a laptop?', ['SO-DIMM', 'DIMM', 'NVMe', 'SATA'], 'The short one. Many new laptops have it soldered on, then nothing goes in at all.'),
        pick('What does the letter F at the end of an Intel CPU mean?', ['No graphics unit inside', 'It is faster', 'It has a fan', 'It is for friends'], 'You need a graphics card to see anything.'),
      ],
    ),

    lesson(
      'Assembling',
      'put a computer together in an order that saves you from starting over',
      [
        note(
          'First on the table',
          'Do as much as possible **outside of the case**, with the board lying on its cardboard box. Inside of the case your hands will not fit anywhere.',
          steps('**CPU**: lift the lever. Find the small golden **triangle** on one corner, it belongs to the triangle on the socket. Lay the CPU in. No pressure at all', 'Push the lever down. This one needs force, and it sounds terrible. That is normal with Intel', '**RAM**: open the clips, turn the stick until the notch fits, press on both ends until it **clicks**', '**M.2 SSD**: push it in at an angle of 30 degrees, press it down, one tiny screw'),
          careful('The pins of an LGA socket are thinner than a hair. If you drop the CPU on them, the board is dead. Never touch them, and never let anybody “look at it quickly”.'),
        ),
        pick('The CPU does not lie flat in the socket. What do you do?', ['Take it out and turn it until the triangles match', 'Press harder', 'Close the lever, that will push it in', 'Put in some paste'], 'It falls into place by itself, or it is wrong. There is no third possibility.'),
        note(
          'Paste and cooler',
          'Two metal surfaces are never perfectly flat. Between them there is air, and air keeps heat in. **Thermal paste** fills the gaps.',
          list('A drop in the middle, as big as a pea. The cooler spreads it', 'Too much squeezes out at the sides, too little leaves holes', 'Every time the cooler comes off: clean both sides with alcohol and use new paste', 'Many coolers have paste on them already. Then you need none. But take off the **plastic film**'),
          'Tighten the four screws **crosswise**, a little each time, like the wheel of a car. Otherwise it sits crooked.',
          'Last step, and most often forgotten: plug the fan into **CPU_FAN** on the board.',
        ),
        order('CPU and cooler: in which order?', ['CPU into the socket', 'Close the lever', 'A drop of paste', 'Put the cooler on and tighten it crosswise', 'Plug the fan into CPU_FAN'], 'Without a fan the CPU switches itself off after some seconds, to survive.'),
        note(
          'Into the case',
          steps('Put the **I/O shield**, the metal plate for the back, into the case. Now, not later. Later you would have to take everything out again', 'Screw in the **standoffs**, the little brass feet, exactly where the board has holes', 'Lay the board on them and screw it down, not too tight', 'Put in the power supply, fan towards the air', 'Connect the cables, then the graphics card as the last part'),
          'A standoff at a place where the board has no hole touches the back of it and makes a short circuit. The computer then does nothing at all, and you will search for hours.',
        ),
        pick('Why is there distance between the board and the case?', ['The solder points on the back would touch metal: a short circuit', 'So that dust can fall through', 'For the sound', 'So that it looks better'], 'That is what the little brass feet are for.'),
        note(
          'The cables that matter',
          table(['Cable', 'Goes to', 'If you forget it'], ['24-pin', 'the big one on the board', 'nothing happens'], ['8-pin CPU', 'top left on the board, next to the CPU', 'fans turn, no picture'], ['6 or 8-pin PCIe', 'graphics card', 'no picture, or a red light on the card'], ['SATA power and data', 'each disk', 'the disk is not there'], ['Front panel', 'tiny pins at the lower right', 'the power button does nothing']),
          'The 8-pin for the CPU and the one for the graphics card look nearly the same, but they are wired differently. They are marked **CPU** and **PCIe**. Never force one into the other.',
        ),
        note(
          'The tiny pins',
          'Every case has them, everybody hates them. The manual of the board has a drawing.',
          table(['Label', 'What it is', 'Plus and minus?'], ['PWR SW', 'power button', 'does not matter'], ['RESET SW', 'reset button', 'does not matter'], ['PWR LED + −', 'light that shows it is on', 'yes, otherwise it stays dark'], ['HDD LED', 'blinks when the disk works', 'yes']),
          'No manual? Then you can start the computer by touching the two pins of PWR SW for a moment with a screwdriver. A switch does nothing else.',
        ),
        match('What did you forget?', { 'Fans turn, the screen stays black': 'the 8-pin next to the CPU', 'The button does nothing, but the light on the board is on': 'PWR SW on the front panel', 'It runs for five seconds and goes off': 'the cooler, or its fan', 'The disk is not in the list': 'the SATA data cable' }, 'Nearly everything that goes wrong on the first day is a cable.'),
        note(
          'The first start',
          'Before you close the case: connect monitor and keyboard, plug the monitor into the **graphics card** and not into the board, press the button.',
          list('The first start with new RAM can take one or two minutes, with a black screen. It is testing. Be patient', 'You see the BIOS? Congratulations, you have built a computer', 'Nothing? See class 10. And do not panic. It is a cable'),
        ),
        pick('The computer has a new graphics card, but the picture jerks as before. The monitor cable is plugged into the mainboard. What now?', ['Plug it into the graphics card', 'Install more RAM', 'Buy a better cable', 'Reinstall Windows'], 'It happens to one in three people. The card sits there, does nothing, and costs 20,000 pesos.'),
      ],
      ['CPU, cooler, RAM and M.2 go onto the board before it goes into the case.', 'Triangle on triangle. No pressure on the CPU.', 'Paste: a pea in the middle. New paste every time.', 'I/O shield first, standoffs only where there are holes.', '24-pin, 8-pin CPU, PCIe, SATA, front panel. The monitor goes to the graphics card.'],
      [
        order('Bring the assembly in a good order.', ['CPU onto the board', 'Cooler and RAM', 'I/O shield and standoffs into the case', 'Board into the case', 'Connect the cables', 'Graphics card'], 'Small parts outside, big card at the end.'),
        pick('How much thermal paste?', ['About a pea', 'The whole tube', 'None, metal conducts well', 'A thick layer over everything'], 'It only fills the gaps. More is not better.'),
        pick('Fans turn, no picture, no beep. What do you check first?', ['The 8-pin CPU cable', 'The SSD', 'The Windows license', 'The mouse'], 'Without it the CPU has no power, but everything else has.'),
      ],
    ),

    lesson(
      'BIOS and UEFI',
      'get into the firmware, change what matters, and know what to leave alone',
      [
        note(
          'The one who is awake first',
          'When you press the button, there is no Windows yet. A small program in a chip on the board wakes up first: the **BIOS**, or its modern version, the **UEFI**. People say BIOS to both.',
          flow(['start', 'Power button'], ['do', 'POST: is there a CPU, RAM, a graphics card?'], ['do', 'Look for something to start from'], ['do', 'Hand over to the boot loader'], ['do', 'The operating system starts']),
          'The check at the beginning is called **POST**, power-on self-test. If it fails, there is nothing on the screen yet, so the board beeps or shows a light.',
        ),
        order('What happens after the button?', ['POST checks the parts', 'UEFI looks for a disk to start from', 'The boot loader starts', 'The operating system loads', 'You see the login'], 'If it stops, the place where it stops tells you what is broken.'),
        note(
          'How to get in',
          'Press a key again and again right after switching on: **Del** or **F2** on most boards. For the boot menu it is F8, F11 or F12.',
          'Too fast? In Windows: hold **Shift** while you click on Restart, then Troubleshoot, Advanced options, UEFI Firmware Settings.',
          table(['', 'Old BIOS', 'UEFI'], ['Since', '1981', 'about 2010'], ['Biggest disk to start from', '2 TB', 'far more than you will ever buy'], ['Table on the disk', 'MBR, 4 partitions', 'GPT, 128 partitions'], ['Looks like', 'blue, keyboard only', 'pictures, mouse'], ['Secure Boot', 'no', 'yes']),
        ),
        note(
          'What you may change',
          table(['Setting', 'What for'], ['Boot order', 'what is tried first: USB stick, SSD, network'], ['XMP or EXPO', 'lets the RAM run at the speed you paid for'], ['Virtualization: VT-x, SVM', 'needed for virtual machines and for Docker'], ['Date and time', 'if it is wrong after every start, the battery is empty'], ['Fan curve', 'quieter or cooler'], ['Secure Boot, TPM', 'Windows 11 wants both']),
          careful('Leave voltages alone if you do not know exactly what you are doing. That is the only page where a number can destroy something.'),
        ),
        pick('Every morning the clock is wrong and the settings of the BIOS are gone. What do you do?', ['Replace the CR2032 battery on the board', 'Reinstall Windows', 'Buy a new board', 'Set the clock every morning'], 'A round cell, 50 pesos, in every 7-Eleven. It keeps the settings while there is no power.'),
        note(
          'When you have broken it',
          'You changed something, and now it does not start anymore. Set everything back to how the factory delivered it: **Clear CMOS**.',
          steps('Pull the plug', 'Take out the round battery', 'Press the power button and wait a few minutes', 'Put the battery back'),
          'Many boards have two pins or a button for it, called CLR_CMOS.',
        ),
        note(
          'Updates',
          'A BIOS update repairs mistakes and teaches the board to know newer CPUs. But if the power goes out in the middle of it, the board forgets everything and is dead.',
          list('Only if there is a reason: a new CPU, a security hole, a problem that is described there', 'Exactly the right file for exactly your board, with the revision number', 'With a UPS, or at least not during a storm', 'Do not touch anything until it says so'),
          'Better boards have a “BIOS flashback” button that can repair it with a USB stick, even without a CPU.',
        ),
        pick('Your computer runs fine. There is a new BIOS version. What do you do?', ['Leave it, unless it fixes something that concerns you', 'Install it right now, newer is better', 'Install it during a storm, when you are bored', 'Delete the old one first'], 'Never touch a running system, at least not without a reason.'),
        pick('You want to start from a USB stick once, without changing the settings. What do you open?', ['The boot menu', 'The Task Manager', 'The fan curve', 'The case'], 'F8, F11 or F12, depending on the board. It is only for this one time.'),
        note(
          'Secure Boot and TPM',
          '**Secure Boot** only starts programs with a valid signature. So malware cannot hide in front of the operating system. Some Linux systems need it switched off, most big ones do not anymore.',
          'The **TPM** is a small safe for keys. BitLocker keeps the key for the encrypted disk in there. If you change the board, or sometimes only a setting, Windows wants the **recovery key**.',
          key('Before you change anything in the BIOS of an encrypted laptop: do you have the BitLocker recovery key? It is in the Microsoft account of the owner.'),
        ),
      ],
      ['POST, boot device, boot loader, operating system.', 'Del or F2 for the settings, F8, F11 or F12 for the boot menu.', 'XMP or EXPO makes the RAM as fast as it says on the box.', 'Wrong clock every day: change the CR2032 battery.', 'Clear CMOS brings back the settings of the factory.'],
      [
        pick('What does POST do?', ['It tests whether the most important parts are there and work', 'It sends a message to the manufacturer', 'It starts Windows', 'It cleans the disk'], 'Power-on self-test.'),
        pick('Which one can start from a disk with 4 TB?', ['UEFI with GPT', 'BIOS with MBR', 'Both', 'Neither'], 'MBR ends at 2 TB.'),
        pick('What do you need before changing the BIOS of a laptop with BitLocker?', ['The recovery key', 'A second screen', 'The original box', 'An antivirus'], 'Without it the data is gone. Forever, that is the point of encryption.'),
      ],
    ),

    lesson(
      'Partitions and file systems',
      'plan a disk, and choose the right file system for it',
      [
        note(
          'A disk is an empty lot',
          'Before anybody can live there, it has to be measured out. A **partition** is a part with a fence around it. A **file system** is the plan of the streets and house numbers inside.',
          table(['Word', 'Means'], ['Partition', 'a part of the disk that looks like a disk of its own'], ['Partition table', 'the list of them: MBR or GPT'], ['File system', 'how files are organized inside of one partition'], ['Format', 'making a new, empty file system'], ['Mount', 'putting it where you can reach it: C:, or `/home`']),
        ),
        note(
          'Which file system?',
          table(['Name', 'Home of', 'Biggest file', 'Good to know'], ['NTFS', 'Windows', 'huge', 'knows rights and encryption'], ['ext4', 'Linux', '16 TB', 'Windows cannot read it'], ['APFS', 'Mac', 'huge', 'only Mac'], ['FAT32', 'everybody', '**4 GB**', 'even TVs and car radios can read it'], ['exFAT', 'everybody', 'huge', 'for USB sticks and SD cards']),
          key('USB stick for everybody: exFAT. Boot stick: mostly FAT32. System disk: NTFS or ext4.'),
        ),
        pick('You want to copy a film with 7 GB to a USB stick. It says “file too large”, but 20 GB are free. Why?', ['The stick has FAT32', 'The stick is broken', 'The film is protected', 'USB 2.0 can only do 4 GB'], 'In FAT32 a file may have 4 GB at most. Format it with exFAT, after saving what is on it.'),
        note(
          'What Windows makes by itself',
          'If you give an empty disk to the Windows setup, it creates more than one partition:',
          raw('txt', '+------+-----+--------------+--------+\n| EFI  | MSR | C: Windows   | Repair |\n| 100  | 16  | the whole    | ~1 GB  |\n| MB   | MB  | rest         |        |\n+------+-----+--------------+--------+'),
          'The **EFI** partition holds the boot loaders. If you delete it because it looks useless, nothing starts anymore. Ask me how I know.',
        ),
        note(
          'One partition or two?',
          'In the past everybody made a C: for Windows and a D: for data, so that a new installation would not delete the photos. With an SSD of 512 GB you mostly guess the sizes wrong: C: is full and D: is empty.',
          'Today one partition is enough, if your data has a **backup**. Two make sense if two operating systems live on the disk.',
          careful('Two partitions on one disk are not a backup. If the disk dies, both are dead.'),
        ),
        pick('Your cousin keeps his thesis on C: and a copy on D:. Both are on the same SSD. How safe is that?', ['Not at all, if the SSD dies', 'Very safe', 'Safe against theft', 'Safer than the cloud'], 'One disk, one death.'),
        note(
          'Deleted is not gone',
          'When you delete a file, only its entry in the table of contents is crossed out. The data stays until something else is written over it. Good if you deleted something by mistake: **stop writing on the disk at once** and use a recovery tool from another one.',
          'Bad if you sell the laptop. A quick format does the same: it only makes a new table of contents.',
          list('**Hard disk**: overwrite it completely once, for example with a full format', '**SSD**: use the “secure erase” of the manufacturer or of the BIOS', '**Easiest**: encrypt it from the beginning. Then it is enough to throw away the key'),
        ),
        order('You deleted the only photos of a wedding from an SD card. What do you do?', ['Stop using the card at once', 'Take it out of the camera', 'Put it into a computer and run a recovery program', 'Save what is found on another disk'], 'Every new photo may land exactly where the bride was.'),
        sort('Which file system?', { exFAT: ['USB stick for Mac and Windows', 'SD card for 4K videos'], NTFS: ['System disk with Windows'], ext4: ['Server with Ubuntu'], FAT32: ['Stick for an old car radio'] }, 'Who has to read it, and how big are the files?'),
        note(
          'The same with commands',
          'On Windows there is Disk Management, and the command line tool `diskpart`. On Linux:',
          raw('sh', 'lsblk                       # which disks are there?\nsudo fdisk -l               # with all details\nsudo mkfs.ext4 /dev/sdb1    # makes a new file system. Everything on it is gone\nsudo mount /dev/sdb1 /mnt   # now it can be reached under /mnt\ndf -h                       # how full is everything?'),
          careful('`/dev/sda` and `/dev/sdb` differ by one letter. One is the USB stick, the other is your life. Run `lsblk` and look at the sizes **every time** before you format.'),
        ),
        pick('What should you always do before `mkfs`?', ['Check with `lsblk` that it is the right disk', 'Restart', 'Update the system', 'Unplug the mouse'], 'It does not ask “are you sure?”.'),
      ],
      ['Partition: a part of the disk. File system: the order inside.', 'FAT32: no file over 4 GB. exFAT for sticks, NTFS for Windows, ext4 for Linux.', 'Two partitions on one disk are no backup.', 'Deleted files stay until something is written over them.', 'Look twice before you format.'],
      [
        pick('What does formatting do?', ['It makes a new, empty file system', 'It repairs broken chips', 'It makes the disk faster', 'It makes a copy'], 'And the old one is gone with everything in it.'),
        pick('What is the EFI partition for?', ['It holds the boot loaders', 'It is reserved for games', 'It is a backup', 'Nothing, it can be deleted'], 'Without it the UEFI finds nothing to start.'),
      ],
    ),

    lesson(
      'Installing Windows',
      'make a boot stick, install Windows, and do the ten things that come after it',
      [
        note(
          'What you need',
          list('A USB stick with at least **8 GB**. Everything on it will be deleted', 'Another computer with internet', 'The **Media Creation Tool** from microsoft.com. From nowhere else', 'A backup of everything that is on the target. Everything. Ask three times'),
          'Windows 11 wants a processor from about 2018 or later, 4 GB RAM, 64 GB of space, UEFI with Secure Boot, and TPM 2.0. If one of them is missing, the setup says “This PC can’t run Windows 11”, mostly because TPM is only switched off in the BIOS.',
          careful('“Activated” versions from a friend’s stick are changed versions. You do not know what else was changed. In every one that was ever examined, something was.'),
        ),
        order('From nothing to a running Windows.', ['Save all data', 'Make the boot stick', 'Start from the stick, with the boot menu', 'Delete the old partitions and install', 'Install updates and drivers', 'Bring the data back'], 'Everybody who has ever skipped the first step remembers it.'),
        note(
          'The setup, screen by screen',
          steps('Language and keyboard. Careful: with the wrong layout your password will be a different one than you think', '“I don’t have a product key”, if Windows was on this computer before. The board remembers it', 'Which edition: the one that your license is for. **Home** or **Pro**', '**Custom: Install Windows only**. The other one, Upgrade, keeps old files and old problems', 'Now the list of partitions appears. This is the dangerous screen'),
        ),
        note(
          'The dangerous screen',
          'If only Windows should live on this disk: delete **all** partitions of **this** disk until it says “Unallocated space”. Choose it, click Next. Windows makes the rest by itself.',
          raw('txt', 'Drive Part. Name    Total     Free\n  0     1   EFI    100 MB    70 MB\n  0     2          118 GB    12 GB\n  1     1   DATA   931 GB   410 GB\n            ^ hands off!'),
          careful('If there is more than one disk in the computer, pull out the others first. Then you cannot delete the wrong one, and Windows cannot put its boot loader on it.'),
        ),
        pick('There are two disks in the list. You are not sure which one has the photos. What do you do?', ['Switch off and unplug the disk with the photos', 'Delete the bigger one', 'Delete both, the photos are surely in the cloud', 'Try one and see'], 'A minute with a screwdriver, against ten years of photos.'),
        note(
          'Afterwards',
          steps('**Windows Update**, again and again, until nothing comes anymore', '**Device Manager**: is there a yellow triangle? Then a driver is missing', 'Graphics driver from NVIDIA, AMD or Intel directly', 'Is it **activated**? Settings, System, Activation', 'A second account for daily work, **without** administrator rights', 'Show file name extensions', 'Browser, office, and whatever else you need. From the real websites', 'Switch on BitLocker or device encryption, and **write down the recovery key**', 'Set up the backup', 'Only now bring back the data'),
          'The best part for lazy people: `winget` installs programs with one line.',
          raw('sh', 'winget install Mozilla.Firefox\nwinget install VideoLAN.VLC\nwinget upgrade --all'),
        ),
        pick('Why should you not work as administrator every day?', ['Malware that you start gets the same rights as you', 'It is slower', 'Microsoft does not allow it', 'The screen looks different'], 'With a normal account, Windows asks for a password before something changes the system. That question has saved many people.'),
        note(
          'Repair before you reinstall',
          'Not every problem needs a new Windows. Try these first:',
          table(['Problem', 'Tool'], ['System files are damaged', '`sfc /scannow`, then `DISM /Online /Cleanup-Image /RestoreHealth`'], ['Broken since an update', 'uninstall the update, or System Restore'], ['Does not start', 'Startup Repair, from the boot stick'], ['Something disturbs it', 'Safe Mode: only the most necessary drivers'], ['Hopeless', '“Reset this PC”, with or without your files']),
        ),
        match('Which tool?', { 'Since yesterday’s update there is no sound': 'uninstall the update or the driver', 'Blue screen at every start': 'Safe Mode, and see if it runs there', 'Strange errors everywhere': '`sfc /scannow`', 'Windows does not come up at all': 'Startup Repair from the stick' }, 'From gentle to brutal. A new installation is the last step, not the first.'),
      ],
      ['Backup first. Media only from microsoft.com.', 'Unplug other disks before you delete partitions.', 'After the setup: updates, drivers, activation, second account, encryption, backup.', 'Work without administrator rights.', 'Try `sfc`, Safe Mode and Startup Repair before you reinstall.'],
      [
        pick('How big must the stick for Windows be at least?', ['8 GB', '1 GB', '64 GB', '700 MB'], 'And everything on it will be gone.'),
        pick('Setup says that the PC cannot run Windows 11, although it is from 2021. What do you check first?', ['TPM and Secure Boot in the BIOS', 'The size of the screen', 'The graphics driver', 'The mouse'], 'They are often there and only switched off.'),
      ],
    ),

    lesson(
      'Installing Linux, and both together',
      'try Linux without risk, install it, and keep Windows next to it',
      [
        note(
          'Why',
          'Nearly all servers of the world run on Linux, and so does Android. If you go into IT you will meet it. It costs nothing, runs on a laptop from 2012, and does not restart while you are presenting.',
          'Linux itself is only the **kernel**. Somebody has to put programs, a desktop and an installer around it. Such a package is called a **distribution**.',
          table(['Name', 'For whom'], ['Ubuntu', 'the best known one, much help on the internet'], ['Linux Mint', 'coming from Windows, older laptops'], ['Fedora', 'new things early'], ['Debian', 'servers, extremely solid'], ['Kali', 'security tests. Not for every day']),
        ),
        note(
          'Try it first',
          steps('Download the ISO file from the website of the distribution', 'Compare the **checksum**. Then you know that nothing was damaged or exchanged on the way', 'Write it on a stick, with Rufus, balenaEtcher or Ventoy. Copying is not enough', 'Start from the stick and choose “Try”'),
          raw('sh', 'sha256sum linuxmint-22.iso      # Linux\nGet-FileHash linuxmint-22.iso   # Windows PowerShell'),
          'That is the **live system**. It runs from the stick and changes nothing on your disk. Test Wi-Fi, sound, camera and standby. If something does not work here, it will not work after the installation either.',
        ),
        pick('You copied the ISO file to a USB stick with the Explorer. It does not start. Why?', ['The stick has to be written with a tool, not just copied', 'The stick is too new', 'Linux does not start from USB', 'The file must be unzipped first'], 'The tool makes a boot sector and unpacks the image. With Ventoy, copying is allowed, but only after Ventoy itself is on the stick.'),
        note(
          'Both on one computer',
          '**Dual boot**: when you switch on, a menu asks which one you want. The rules:',
          steps('Backup', '**Windows first**, Linux second. Windows does not respect others', 'In Windows: switch off **Fast Startup**. Otherwise Windows is never really off, and Linux may not write on its partition', 'If BitLocker is on: have the recovery key ready', 'In Disk Management: shrink C: by at least 40 GB. Leave the free space empty', 'Start the installer, choose “Install alongside Windows”'),
          'The menu that you see afterwards is called **GRUB**. If a big Windows update pushes itself to the front again, change the boot order in the UEFI.',
        ),
        order('Dual boot, in the right order.', ['Backup', 'Install Windows', 'Shrink the Windows partition', 'Install Linux into the free space', 'Choose in the GRUB menu'], 'The other way round Windows overwrites the menu, and you have to repair it.'),
        note(
          'The disk of Linux',
          'There is no C: and no D:. There is one single tree, and it begins at `/`, the root. Everything else is hung into it.',
          raw('txt', '/\n|- home/juan     your files\n|- etc           settings of the system\n|- var/log       what happened\n|- usr/bin       the programs\n|- boot/efi      the EFI partition\n`- mnt, media    USB sticks'),
          table(['Partition', 'Size', 'What for'], ['EFI', '300 MB', 'shared with Windows, do not format it'], ['`/`', '30 GB or more', 'the system'], ['swap', 'a file today', 'when the RAM is full'], ['`/home`', 'the rest, optional', 'your files survive a new installation']),
        ),
        note(
          'Software comes from one place',
          'You do not search the web for setup files. A **package manager** gets programs from checked servers, and updates all of them with one command.',
          raw('sh', 'sudo apt update              # which versions are there?\nsudo apt upgrade             # update everything\nsudo apt install vlc git     # install two programs\nsudo apt remove vlc          # and get rid of one'),
          '`sudo` means: do this one command as administrator. It asks for **your** password, and it does not show stars while you type. It is not broken.',
          'On Fedora it is `dnf` instead of `apt`, on Arch `pacman`.',
        ),
        match('Windows and Linux', { 'C:\\Users\\Juan': '/home/juan', 'Run as administrator': 'sudo', 'setup.exe from a website': 'apt install', 'Task Manager': 'htop' }, 'Different words, same ideas.'),
        pick('What does `sudo apt update` do?', ['It gets the newest list of packages, but installs nothing', 'It updates all programs', 'It restarts the computer', 'It updates the BIOS'], 'First the list with update, then the programs with upgrade.'),
        note(
          'The gentle ways',
          list('**WSL**: Linux inside of Windows, for the command line. One command: `wsl --install`', '**Virtual machine**, with VirtualBox: a whole computer in a window. If you break it, delete it and start again', '**Old laptop**: the best teacher of all'),
          key('You learn an operating system by breaking it. So break it where nothing else can break with it.'),
        ),
        pick('You want to learn Linux commands and must not risk your Windows. What is best?', ['WSL or a virtual machine', 'Delete Windows', 'Dual boot without backup', 'A second monitor'], 'Both run inside of Windows and can be deleted like a program.'),
      ],
      ['Distribution: kernel plus programs, desktop and installer.', 'Try the live system before you install.', 'Dual boot: Windows first, Fast Startup off, then Linux.', 'One tree beginning at `/`, no drive letters.', '`apt update` gets the list, `apt upgrade` installs.'],
      [
        pick('What is GRUB?', ['The menu that asks which system to start', 'A distribution', 'A virus scanner', 'The Linux desktop'], 'Grand Unified Bootloader. The name is the most grand thing about it.'),
        pick('Why do you compare the checksum of an ISO file?', ['To see that it arrived complete and unchanged', 'To activate it', 'To make it smaller', 'To choose the language'], 'One different bit, and the sum looks completely different.'),
        pick('You type your password after `sudo` and see nothing. What is wrong?', ['Nothing. It does not show what you type', 'The keyboard is broken', 'You are not administrator', 'Linux has crashed'], 'Not even the length is supposed to be seen by the person behind you.'),
      ],
    ),

    lesson(
      'Drivers and updates',
      'find and install the right driver, and go back when the new one is worse',
      [
        note(
          'The translator',
          'Windows does not know how your Wi-Fi chip works. It only knows what it wants: send this. The **driver** knows the chip and translates.',
          graph([['a', 'Program', 0, 0, 'gold'], ['o', 'Operating system', 0, 1, 'blue'], ['d', 'Driver', 0, 2, 'red'], ['h', 'Device', 0, 3]], [['a', 'o'], ['o', 'd'], ['d', 'h']]),
          'A driver runs very deep in the system, with nearly all rights. That is why a bad one brings a blue screen, and why you never get drivers from a page with ten green download buttons.',
        ),
        note(
          'Device Manager',
          'Right click on the Start button, Device Manager. It lists everything that is built in or plugged in.',
          table(['Sign', 'Means'], ['Yellow triangle', 'driver missing, wrong, or in trouble'], ['Arrow down', 'switched off'], ['“Unknown device”', 'Windows has no idea what that is'], ['Not in the list at all', 'not connected, or dead']),
        ),
        pick('The new Wi-Fi stick is not in the Device Manager at all, not even as “Unknown device”. What is likely?', ['The port or the stick is broken, or not properly connected', 'The driver is missing', 'The password is wrong', 'Windows is not activated'], 'A missing driver shows a yellow triangle. Nothing at all means: the computer does not even feel it.'),
        note(
          'Who is “Unknown device”?',
          'Every device carries two numbers: one for the manufacturer, one for the model. Device Manager, double click, Details, **Hardware Ids**.',
          raw('txt', 'PCI\\VEN_8086&DEV_2723\n        ^        ^\n        |        the device: Wi-Fi 6 AX200\n        the vendor: 8086 is Intel'),
          'Type `VEN_8086 DEV_2723` into a search engine, and you know who it is. On Linux: `lspci -nn` and `lsusb`.',
        ),
        value('In `PCI\\VEN_10DE&DEV_2504`, which four characters say who made it?', ['10DE', '10de'], 'VEN is the vendor. 10DE is NVIDIA.'),
        note(
          'Where drivers come from, best first',
          steps('**Windows Update**. For most things that is enough', 'The website of the **manufacturer of the laptop or the board**, for exactly your model', 'The website of the **manufacturer of the chip**: NVIDIA, AMD, Intel, Realtek', 'Never: “Driver Booster”, “Driver Updater” and their friends. At best they are useless'),
          'After a fresh installation there is often one funny problem: no Wi-Fi driver, so no internet, so no Wi-Fi driver. Solution: connect your phone with USB and switch on **USB tethering**. Works without a driver.',
        ),
        pick('Fresh Windows, no Wi-Fi, no cable. How do you get the driver?', ['Internet from the phone, over USB', 'Reinstall Windows', 'Wait', 'Buy a new laptop'], 'Every technician has done this at least once a week.'),
        note(
          'When the new one is worse',
          list('**Roll Back Driver**: Device Manager, double click, Driver. Goes back to the one before', '**Uninstall device**, tick “delete the driver”, restart. Windows starts from zero', '**Safe Mode**, if there is no picture at all', 'A **restore point** before big changes. Costs one minute'),
        ),
        order('Since the new graphics driver the screen stays black. What do you do?', ['Start in Safe Mode', 'Open the Device Manager', 'Roll back the graphics driver', 'Restart normally'], 'In Safe Mode Windows uses a very simple driver that works with every card.'),
        note(
          'Updates in general',
          'Updates are annoying. But most of them close holes that thieves already know. The worm WannaCry hit 200,000 computers in 2017, in hospitals, too. The update against it had been there for **two months**.',
          table(['What', 'How fast'], ['Security updates for system and browser', 'at once'], ['Normal updates of programs', 'this week'], ['Big yearly version of Windows', 'some weeks later, when others have found the mistakes'], ['BIOS', 'only with a reason'], ['Graphics driver', 'when a new game wants it']),
          'On a server or in an office with 200 computers, nobody clicks on Update. There, a few test computers get it first.',
        ),
        sort('Now, or later?', { 'As soon as possible': ['A hole in the browser is being used by attackers', 'Security update for the server'], 'With patience': ['The new big version of Windows, on its first day', 'New BIOS without a reason'] }, 'Security first, novelty second.'),
        pick('What did the victims of WannaCry have in common?', ['They had not installed an update that was two months old', 'They all used Linux', 'They had weak passwords', 'They had too much RAM'], 'The most boring advice in IT is still the best: update.'),
      ],
      ['A driver translates between the operating system and a device.', 'Yellow triangle: driver trouble. Not in the list: not connected or dead.', 'Vendor and device ID tell you who the unknown device is.', 'Drivers from Windows Update or the manufacturer, never from “driver updaters”.', 'Worse than before? Roll back.'],
      [
        pick('Where do you find out what an “Unknown device” is?', ['In its Hardware Ids', 'On the receipt', 'In the BIOS password', 'In the Task Manager'], 'VEN is the vendor, DEV is the device.'),
        pick('Why can a bad driver crash the whole system?', ['It runs deep in the system, with nearly all rights', 'It is a big file', 'It uses the internet', 'It is written in Java'], 'A normal program is closed when it misbehaves. A driver takes everybody with it.'),
      ],
    ),

    lesson(
      'Printers and other troublemakers',
      'connect a printer, share it, and calm it down when it goes on strike',
      [
        note(
          'Peripherals',
          'Everything around the computer: **input** (keyboard, mouse, scanner, webcam), **output** (monitor, printer, speakers), and **both** (touch screen, headset).',
          table(['Port', 'For', 'Good to know'], ['USB-A', 'nearly everything', 'blue inside: USB 3, ten times faster than black'], ['USB-C', 'everything, both ways round', 'not every one can do video or charge'], ['HDMI', 'TV, projector, monitor', 'carries sound, too'], ['DisplayPort', 'monitor', 'better for high refresh rates'], ['VGA', 'old projectors', 'blue, with screws, no sound'], ['RJ45', 'network cable', 'clicks when it is in'], ['3.5 mm', 'headset', 'green for listening, pink for speaking']),
        ),
        pick('The laptop charges with USB-C, but the monitor on the same port stays black. Why?', ['Not every USB-C port can do video', 'The cable is upside down', 'USB-C is only for phones', 'The monitor needs a driver'], 'The shape is always the same, what it can do is not. A small D or a lightning bolt next to the port is a good sign.'),
        note(
          'Two kinds of printers',
          table(['', 'Inkjet', 'Laser'], ['How', 'sprays tiny drops', 'melts powder onto the paper'], ['Buying it', 'cheap', 'more expensive'], ['One page', 'expensive, except with refillable tanks', 'cheap'], ['Good for', 'photos, color, a few pages', 'much text, offices'], ['If you leave it alone', 'the ink dries and blocks it', 'nothing happens']),
          'Shops use **thermal printers** for receipts: heat on special paper, no ink. That is why a receipt is empty after a summer in the car. And old **dot matrix** printers still live wherever three copies are needed at the same time.',
        ),
        match('Which printer?', { 'A law office with 500 pages of text a day': 'laser', 'Photos for a wedding album': 'inkjet', 'Receipts at a cash register': 'thermal', 'Official receipts with two carbon copies': 'dot matrix' }, 'Only a needle that hits the paper can write on the sheet below.'),
        note(
          'Installing',
          steps('Switch it on, load paper, connect it: USB, or Wi-Fi with the display of the printer', 'Windows: Settings, Bluetooth and devices, Printers, Add', 'Not found? Get the software from the website of the manufacturer, for exactly this model', 'Print a **test page**'),
          careful('Some printers want the software **before** you plug in the USB cable. If there is a big sticker on the port, it is that kind.'),
          'For a whole office, a network printer gets a **fixed IP address**. Otherwise the router gives it another one some day, and all computers look for it at the old one.',
        ),
        pick('Every few weeks nobody can print anymore until the printer is added again. Why?', ['Its IP address changes', 'The toner is empty', 'It is tired', 'The paper is too thick'], 'Give it a fixed address, in the printer or better in the router.'),
        note(
          'It does not print',
          'From simple to difficult. Eight out of ten cases are solved in the first four lines.',
          steps('Is it on? Is there paper? Is there a red light?', 'Is it the right one? Windows likes to print to “Microsoft Print to PDF” or to the printer of the last office', 'Is it “offline”? Then the connection is missing', 'Is an old job stuck? Delete the queue', 'Can it print a test page **without** the computer? Then the printer is fine', 'Remove it in Windows and add it again'),
          'The queue is managed by a service, the **print spooler**. When it hangs:',
          raw('sh', 'net stop spooler\ndel /Q %systemroot%\\System32\\spool\\PRINTERS\\*\nnet start spooler'),
        ),
        order('Nothing comes out of the printer. What do you check, simplest first?', ['Power, paper, red lights', 'Is the right printer chosen?', 'Is something stuck in the queue?', 'Restart the print spooler', 'Reinstall the driver'], 'If you begin with the driver, you lose an hour because of a missing sheet of paper.'),
        note(
          'What the paper tells you',
          table(['On the page', 'Cause'], ['White stripes, inkjet', 'nozzles are blocked: head cleaning'], ['Pale, laser', 'toner nearly empty. Shake it gently, that gives you 50 more pages'], ['The same spot again and again', 'damage or dirt on the drum'], ['Toner can be wiped off', 'the fuser does not get hot enough'], ['Strange signs, hundreds of pages', 'wrong driver. Switch it off, delete the queue'], ['Paper jam', 'pull **in the direction** in which the paper runs, slowly']),
          careful('The fuser of a laser printer has about 200 °C. Wait until it has cooled down before you put your fingers in.'),
        ),
        match('What is it?', { 'White lines through every photo': 'blocked nozzles', 'A black dot every 7 cm': 'the drum', 'Letters come off when you rub': 'the fuser', '100 pages of ♣♠ÿþ': 'the wrong driver' }, 'The distance between two equal spots is the circumference of the roller that has the problem.'),
      ],
      ['USB-C is a shape. What it can do depends on the device.', 'Inkjet for photos, laser for text, thermal for receipts.', 'A network printer needs a fixed address.', 'Check power, paper, right printer, queue. In this order.', 'Strange signs on many pages: wrong driver.'],
      [
        pick('What does the print spooler do?', ['It manages the queue of print jobs', 'It winds up the paper', 'It heats the toner', 'It connects Wi-Fi'], 'When it hangs, nothing is printed. Restart the service.'),
        pick('How do you remove a paper jam?', ['Slowly, in the direction in which the paper runs', 'With force, backwards', 'With a screwdriver', 'By printing more'], 'Backwards you break the small gears.'),
      ],
    ),

    lesson(
      'Finding a fault',
      'find out what is broken, step by step, instead of guessing',
      [
        note(
          'The method',
          'Beginners change things until it works. Then they do not know what it was. Professionals work like a doctor:',
          steps('**Identify**: What exactly happens? Since when? What was changed before?', '**Theory**: What is the most likely cause? The simplest first', '**Test** the theory. Wrong? Next one', '**Plan**, and save the data before you do anything', '**Repair**', '**Check** that everything works, not only this', '**Write it down**'),
          key('Change one thing at a time. If you change three and it works, you have learned nothing.'),
        ),
        order('Bring the method in order.', ['Identify the problem', 'Think of the most likely cause', 'Test it', 'Repair', 'Check that everything works', 'Write it down'], 'It is the same in networks, in databases and in code. This is the most useful class of the term.'),
        note(
          'Good questions',
          'The user says: “It is broken.” That is not a description. Ask, friendly and open:',
          list('“What do you see on the screen? Can you read it to me?”', '“When did it work the last time?”', '“What has changed since then?” The answer is always “nothing”. Ask again', '“Does it happen always, or sometimes? With other files, too? With another account?”'),
          'Never ask “What did you do?” It sounds like an accusation, and from then on you only get half of the truth.',
        ),
        pick('Which question helps most?', ['“When did it work the last time, and what is different since then?”', '“What did you break?”', '“Did you google it?”', '“Is it urgent?”'], 'Between “worked” and “does not work” there was a change. Find it.'),
        note(
          'It does not start',
          'How far does it get? The place tells you the part.',
          table(['What you see', 'Look here first'], ['Nothing at all, no light, no fan', 'plug, switch on the power supply, PWR SW, power supply'], ['Fans turn, no picture', 'monitor cable, RAM, 8-pin CPU, graphics card'], ['Beeps or a light on the board', 'the manual says what it means. Often RAM'], ['BIOS appears, then “No boot device”', 'the disk, its cable, the boot order'], ['Windows begins, then a blue screen', 'driver, RAM, system files'], ['Runs, and goes off after some minutes', 'heat: fan, dust, paste. Or the power supply']),
        ),
        match('Where do you look first?', { '“No bootable device”': 'disk and boot order', 'Goes off after ten minutes of gaming': 'heat', 'Not even a light': 'power', 'Fans turn, black screen': 'RAM and CPU power cable' }, 'Each of these lines will be your first idea for the rest of your life.'),
        note(
          'Minimal',
          'If you have no idea, take everything away that is not needed to start: only board, CPU with cooler, **one** stick of RAM, power supply. Does it start? Then put the parts back one by one. The one after which it stops is the bad one.',
          'And the second trick: **swap**. Take a part that surely works from another computer. Known good against unknown is a real test. Unknown against unknown is not.',
          'RAM is special. Try **one stick at a time, in the same slot**. Then the good stick in the other slots. So you know if it is the stick or the slot.',
        ),
        pick('With both sticks it does not start. Stick A alone in slot 2 works. Stick B alone in slot 2 does not. What is broken?', ['Stick B', 'Slot 2', 'Stick A', 'The CPU'], 'Same slot, different stick, different result. So it is the stick.'),
        pick('Stick A works in slot 2, but not in slot 4. Stick B does the same. What is broken?', ['Slot 4', 'Both sticks', 'Slot 2', 'The power supply'], 'Two different sticks fail at the same place. So it is the place.'),
        note(
          'It is slow',
          table(['Task Manager says', 'Then'], ['CPU at 100%', 'sort by CPU. Who is it? An update, a virus, 50 tabs?'], ['Memory over 90%', 'close programs, fewer in autostart, more RAM'], ['Disk at 100%, all the time', 'an old hard disk: SSD. An SSD: check its health'], ['Nothing is high, still slow', 'heat. The CPU slows itself down']),
          'Tools that show more: CrystalDiskInfo for the health of a disk, HWMonitor for temperatures, `mdsched` or MemTest86 for RAM.',
          'Up to about 85 °C is normal under full load. From 95 to 100 °C it brakes. In a laptop with three years of dust that is reached by opening a browser.',
        ),
        pick('A laptop is fast in the morning and slow after ten minutes. CPU at 97 °C. What do you do?', ['Clean the fan and renew the paste', 'Install more RAM', 'Install Windows again', 'Use it only in the morning'], 'It protects itself by slowing down. That is called thermal throttling.'),
        note(
          'The blue screen',
          'It looks like the end, but it is helpful: at the bottom there is a **stop code**.',
          table(['Stop code', 'Mostly'], ['`MEMORY_MANAGEMENT`', 'RAM'], ['`INACCESSIBLE_BOOT_DEVICE`', 'disk or its driver'], ['`CRITICAL_PROCESS_DIED`', 'system files, disk'], ['`DRIVER_IRQL_NOT_LESS_OR_EQUAL`', 'a driver. Often its name is written there, too'], ['`WHEA_UNCORRECTABLE_ERROR`', 'hardware: CPU, voltage, heat']),
          'Too fast to read? The **Event Viewer** has kept it. Windows logs, System, look for red ones at that minute.',
        ),
      ],
      ['Identify, theory, test, repair, check, write down.', 'One change at a time.', 'How far does it start? The place tells you the part.', 'Test RAM one stick at a time, in the same slot.', 'Slow after ten minutes: heat.'],
      [
        pick('Why do you change only one thing at a time?', ['Otherwise you do not know what helped', 'Because parts are expensive', 'The warranty wants it', 'Because of static electricity'], 'And if it gets worse, you know how to go back.'),
        pick('What does “known good” mean?', ['A part that surely works, used for testing', 'A famous brand', 'A new part in its box', 'The first idea'], 'Even a new part can be broken.'),
        pick('BIOS shows the SSD, but it says “No boot device”. What is likely?', ['Boot order, or the boot loader is damaged', 'The SSD is not connected', 'The RAM is broken', 'The monitor cable'], 'The disk is there. Only nobody finds anything to start on it.'),
      ],
    ),

    lesson(
      'Looking after it',
      'keep a computer alive for years, and write a report that others can use',
      [
        note(
          'Maintenance',
          table(['How often', 'What'], ['Always', 'automatic backup'], ['Every week', 'updates, restart once'], ['Every 3 months', 'look at free space and at autostart'], ['Every 6 months', 'dust out of fans and filters'], ['Every 2 to 3 years', 'new thermal paste, check the health of the disk'], ['After 3 to 5 years', 'new battery in the laptop']),
          'When you blow out dust, **hold the fan** with a finger. If it spins too fast, it produces current and breaks its bearing. And do it outside. You will see why.',
        ),
        pick('Why do you hold the fan while you blow out the dust?', ['It can break when it spins too fast', 'Because of the noise', 'So that the dust stays inside', 'The computer could switch on'], 'Compressed air makes it faster than any motor would.'),
        note(
          'Power in the Philippines',
          'Brownouts, storms, and 230 volts that are sometimes 190 and sometimes 260.',
          table(['Device', 'Helps against', 'Does not help against'], ['Extension cord', 'nothing', 'everything'], ['Surge protector', 'short peaks, lightning far away', 'brownouts, too little voltage'], ['AVR', 'voltage that goes up and down', 'brownouts'], ['UPS', 'brownouts, for 5 to 20 minutes', 'three hours without power']),
          'A **UPS** is a battery with a plug. It is not for working on. It is for saving and shutting down in peace. A laptop has one built in, the desktop of the cashier does not.',
        ),
        match('What do you buy?', { 'The voltage goes up and down all day': 'AVR', 'The server must not lose data in a brownout': 'UPS', 'Protection against short peaks': 'surge protector', 'The cable is too short': 'extension cord' }, 'During a thunderstorm, only one thing is safe: pulling the plug.'),
        note(
          'Backup, in practice',
          list('Windows: **File History** on a USB disk. It keeps old versions as well', 'An **image** of the whole disk, once everything is set up. Then a new disk is ready in half an hour', 'The cloud, as the copy at another place', 'And **restore one file** as a test, every few months'),
          careful('Sync is not a backup. If you delete a file on the laptop, OneDrive deletes it in the cloud, too, very reliably.'),
        ),
        pick('A virus encrypts all your files. They are synced with the cloud. What is in the cloud a minute later?', ['The encrypted files', 'The old, good files', 'Nothing', 'The virus is stopped by the cloud'], 'Sync copies everything, also disasters. Many services keep old versions for some days. Do not rely on it.'),
        note(
          'The report',
          'What is not written down has never happened. A good entry in the logbook takes two minutes:',
          raw('txt', 'Date      2026-06-12, 14:20\nDevice    PC-LAB2-07, Dell OptiPlex 3080\nReported  "goes off", Ms. Cruz\nFound     CPU 98 C, fan full of dust\nDone      cleaned, new thermal paste\nTested    30 min full load, max. 71 C\nTime      40 min\nParts     thermal paste\nBy        J. Dela Cruz'),
          'In three months, when PC 07 goes off again, you will look like a genius.',
        ),
        sort('Does it belong into the report?', { Yes: ['The exact error message', 'What you tried and what did not help', 'The name of the device'], No: ['That the user is a hopeless case', '“Repaired the thing”', 'What you had for lunch'] }, 'Users can read reports, too. Write everything so that you could show it to them.'),
        note(
          'Dealing with people',
          'You repair computers, but you work with people, on a bad day, when their thesis is gone.',
          list('Listen until the end, even if you know it after three words', 'No jargon. “The storage is full”, not “the NVMe is at capacity”', 'Never promise what you cannot keep. “I will call you at four” is better than “soon”', 'Ask before you open private folders, and never tell others what you have seen', 'Leave the desk cleaner than you found it'),
        ),
        pick('While saving the data of a customer you see private photos. What do you do?', ['Copy the folder without opening it, and say nothing to anybody', 'Have a look, it is your job', 'Show them to a colleague', 'Delete them to save space'], 'The Data Privacy Act also protects people whose laptop is on your table.'),
      ],
      ['Hold the fan when you blow out dust.', 'AVR against voltage that moves, UPS against brownouts.', 'Sync is not a backup.', 'Write down: device, problem, cause, what you did, how you tested it.', 'What you see on the computers of others stays with you.'],
      [
        pick('What does a UPS do?', ['It gives power for some minutes when there is none', 'It makes the internet faster', 'It cleans the air', 'It replaces the power supply'], 'Long enough to save and shut down.'),
        pick('What is missing in “PC repaired, works again”?', ['Which PC, what was broken, and what was done', 'The weather', 'A signature of the mayor', 'Nothing'], 'The next one to read it might be you.'),
      ],
    ),

    lab(
      'Find the mistake in the parts list',
      'Five orders, and in every one something does not fit',
      note('The job', 'You work in a shop at Gilmore. The customers bring lists from the internet. Your job is to say **before** the payment what will not work. Here is your cheat sheet:', table(['Socket', 'CPUs', 'RAM'], ['AM4', 'Ryzen 1000 to 5000', 'DDR4'], ['AM5', 'Ryzen 7000 and later', 'DDR5'], ['LGA1700', 'Core 12th to 14th gen', 'DDR4 or DDR5']), 'An F in the name of an Intel CPU: no graphics unit.'),
      pick('Order 1: Ryzen 5 5600, board with AM4, 2 × 8 GB **DDR5**, SSD, 550 W. What is wrong?', ['The RAM', 'The board', 'The SSD', 'The watts'], 'AM4 boards only take DDR4. The notch is at another place.'),
      pick('Order 2: Core i5-13400F, LGA1700 board for DDR4, 16 GB DDR4, SSD, 500 W, case. For office work. What is missing?', ['A graphics card', 'A second SSD', 'Water cooling', 'Nothing'], 'The F. Or take the i5-13400 without F, then it is cheaper altogether.'),
      value('Order 3: CPU 125 W, graphics card 285 W, everything else 70 W. How many watts is that?', 480, '125 + 285 + 70 = 480.'),
      pick('And the customer wants a power supply with 500 W. What do you say?', ['Take 650 W', '500 is enough, 20 W are left', '1,200 W, to be safe', '300 W are enough, it never uses everything at once'], '480 plus a third is 640. Power supplies are happiest at half to two thirds of what they can do.'),
      pick('Order 4: an **ATX** board and a case for **Mini-ITX**. What happens?', ['The board does not fit in', 'It fits, but it gets warm', 'It fits with an adapter', 'Nothing'], '305 mm do not fit into 170 mm. A small board in a big case would be fine.'),
      note('Order 5', 'A gaming PC, finally everything right: Ryzen 7 7700, AM5 board, 2 × 16 GB DDR5-6000, NVMe SSD, graphics card, 750 W. The customer comes back after a week: “The RAM shows only 4800!”'),
      pick('What did somebody forget?', ['To switch on EXPO in the BIOS', 'To buy the right RAM', 'To install a RAM driver', 'To take out one stick'], 'Without the profile, the board plays it safe and runs the slowest standard speed.'),
      order('He also says that games are not faster than before. You look at the back. Bring your steps in order.', ['See that the monitor is plugged into the mainboard', 'Plug the cable into the graphics card', 'Install the graphics driver', 'Set the monitor to its full refresh rate'], 'Three small things, and 25,000 pesos of graphics card finally do something.'),
    ),

    lab(
      'A morning at the help desk',
      'Six tickets. Ask, think, test, repair',
      note('8:00 a.m.', 'The coffee is still hot and the queue has six tickets. For every one: what is the most likely cause, and what do you do **first**?'),
      pick('Ticket 1: “My computer is dead. No light, nothing. It worked yesterday.” It is in the cashier’s office. First step?', ['Check plug, socket and the switch at the back', 'Replace the power supply', 'Reinstall Windows', 'Order a new computer'], 'The cleaning staff needed a socket for the vacuum cleaner. It is a classic.'),
      pick('Ticket 2: “I plugged in my USB stick, and now it says I need to format it. All my files are on it!” What do you say?', ['Do not click on Format. Bring it here', 'Click on Yes', 'Throw it away', 'Try it at five other computers'], 'The table of contents is damaged, the files are probably still there. Formatting would make it worse.'),
      match('Tickets 3 to 5: where do you look first?', { '“The projector says NO SIGNAL”': 'Win + P, cable, input of the projector', '“My screen is upside down”': 'Ctrl + Alt + arrow, display settings', '“Wi-Fi is connected, but no page opens”': 'does an IP address work? Then DNS' }, 'Two of the three are solved with a keyboard shortcut, and you will be a legend.'),
      note('Ticket 6', 'The laptop of the dean. “It is slow, and it goes off by itself. I have a presentation at eleven.” You look at it: 96 °C, fan loud, 4% free on the disk, 38 programs in autostart.'),
      order('What do you do, with two hours left?', ['Save the presentation on a stick, at once', 'Clean the fan', 'Free some space and switch off autostart programs', 'Test it under load', 'Write it down, and suggest new paste and an SSD'], 'Data first. The rest can fail, the presentation cannot.'),
      value('While testing you read the temperature every 5 minutes: 62, 68, 71, 71, 71. What is the highest value?', 71, 'It stays at 71. That is a stable machine.'),
      pick('It is 10:40, everything runs. What is the last step?', ['Write the report', 'Go to lunch', 'Close the ticket without a comment', 'Tell the dean to buy a Mac'], 'And in three months somebody will be glad about it.'),
    ),

    project(
      'The computer lab',
      'Plan, build and hand over a lab with 20 computers',
      note('The order', 'The school gets a new lab: **20 computers** for programming, one printer, one switch, in a room with 40 square meters on the third floor. You are responsible. The money: **700,000 pesos**, for everything.', table(['Known so far', ''], ['Programs', 'IDE, browser, databases, virtual machines'], ['Users', 'eight classes a day, 160 students'], ['Power', 'brownouts twice a month'], ['Opening', 'in four weeks'])),
      pick('What do you do first?', ['Ask the teachers what will run on them', 'Buy 20 gaming PCs', 'Paint the wall', 'Look for the cheapest offer'], 'Requirements first. You will hear this sentence in at least four more subjects.'),
      value('A computer without monitor costs 24,000 pesos, a monitor 5,500. What do 20 sets cost?', 590000, '(24,000 + 5,500) × 20 = 590,000.'),
      value('How much is left for the rest?', 110000, '700,000 − 590,000.'),
      sort('The rest is 110,000. What is needed, what can wait?', { Needed: ['Network switch and cables', 'AVR or UPS', 'Two spare keyboards and mice', 'Air conditioning, the room has none'], 'Can wait': ['RGB lights', 'A second monitor for everybody', 'Gaming chairs'] }, '20 computers make as much heat as three rice cookers. All day.'),
      pick('Virtual machines and an IDE at the same time. Which equipment?', ['16 GB RAM and an SSD', '4 GB RAM and a big hard disk', '8 GB RAM and a graphics card', '32 GB RAM and no SSD'], 'Each virtual machine wants RAM of its own. The graphics card would sleep all day.'),
      note('20 times the same', 'Installing Windows and twelve programs takes about three hours. Twenty times that would be 60 hours. So nobody does it like that.', steps('Set up **one** computer perfectly: system, drivers, programs, settings', 'Make an **image** of the disk', 'Write the image onto the other 19, over the network or with a stick', 'Give every computer its own name: LAB3-01 to LAB3-20')),
      value('The first takes 3 hours, writing the image to each of the others 15 minutes, one after the other. How many hours altogether? With one decimal if needed.', ['7.75', '7,75'], '19 × 15 minutes = 285 minutes = 4.75 hours. Plus 3 = 7.75. One day instead of eight.'),
      pick('Which account do students get?', ['A normal one, without administrator rights', 'Administrator, so that they can learn', 'The one of the teacher', 'None, they share a password on the wall'], 'Otherwise on Friday there are 20 different computers with 20 different games.'),
      pick('Which cable do you NOT put across the floor?', ['Every cable', 'Only the network cable', 'Only the power cable', 'None of them, it is only a lab'], '160 students a day. Cable ducts, or along the wall.'),
      order('The last day. What is the order?', ['Test every computer: start, network, print, programs', 'Put labels on them', 'Write down serial numbers and settings', 'Show the teachers how it works', 'Hand over, with a signature'], 'The list with the serial numbers is boring until the first one is stolen.'),
      note('What you have built', 'A real project: requirements, budget, purchase, installation, test, documentation, handover. Replace “computers” by “software”, and it is Project Management in Year 3.', key('A lab is not finished when it runs. It is finished when somebody else can run it without you.')),
      pick('The first call after a week: “PC 12 does not start.” What saves you now?', ['The image and one spare computer', 'Good luck', 'The receipt', 'Restarting all of them'], 'Swap it, let the class go on, repair it in peace, write the image, done.'),
    ),
  ], { more },
);
