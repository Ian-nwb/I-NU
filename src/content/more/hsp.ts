import { careful, further, key, list, match, note, order, pick, sort, table, value, type More } from '../types.ts';

export default {
  1: further([
    note(
      'Static, the invisible danger',
      'You can carry a charge of thousands of volts without noticing. A chip can be damaged by far less than you can feel.',
      list('unplug the computer and hold the power button for a few seconds', 'touch bare metal of the case before touching parts', 'better: wear an **anti-static wrist strap** clipped to the case', 'hold boards by the edges, never by the gold contacts', 'work on a table, not on a carpet or a bed'),
      'The damage is often not visible at once. The part may fail weeks later, which is why careful people look overcautious.',
    ),
    pick('How do you hold a RAM module?', ['By the edges', 'By the gold contacts', 'By the chips', 'By pinching the middle'], 'Contacts and chips are the sensitive places.'),
    note(
      'Before you open anything',
      list('ask what the problem is and when it began', 'back up the data if the machine still starts', 'take photos of the cables and screws before removing them', 'put screws into labeled cups', 'check the warranty: opening may end it'),
      key('A photo costs one second. Remembering where a cable went can cost an hour.'),
    ),
    order('Bring the start of a repair in order.', ['Ask what happened', 'Back up the data', 'Shut down and unplug', 'Open the case'], 'Understand, protect the data, make it safe, then open.'),
  ], pick('Why not repair on a carpet?', ['It builds up static charge', 'It is too soft for screws to turn', 'It blocks the Wi-Fi', 'It heats the disk'], 'Walking and moving on carpet charges you up.')),

  4: further([
    note(
      'POST: the self test',
      'Before any system loads, the firmware checks that the basic parts answer. This is the **POST** (power-on self test).',
      table(['What you notice', 'Often points to'], ['beeps, no picture', 'RAM or graphics'], ['fans spin, nothing else', 'board, processor or power'], ['“No bootable device”', 'the disk or the boot order'], ['clock resets each time', 'the small coin battery']),
      'Beep codes differ between makers, so look up the model instead of guessing.',
    ),
    pick('The PC says “No bootable device”. What do you check first?', ['The boot order and whether the disk is detected', 'The monitor cable', 'The keyboard', 'The speakers'], 'The firmware ran, but found nothing to start.'),
    note(
      'BIOS or UEFI',
      table(['', 'Old BIOS', 'UEFI'], ['Disk layout', 'MBR', 'GPT'], ['Largest boot disk', 'about 2 TB', 'far larger'], ['Secure Boot', 'no', 'yes'], ['Mouse in the menu', 'rarely', 'often']),
      'Almost every computer of the last ten years has UEFI, although people still call its menu “the BIOS”.',
      careful('Change one setting at a time and write down what it was.'),
    ),
    pick('Which disk layout goes with UEFI?', ['GPT', 'MBR', 'FAT12', 'ISO'], 'UEFI systems boot from GPT disks.'),
  ], match('What is it?', { 'POST': 'the self test at power on', 'boot order': 'which device is tried first', 'CMOS battery': 'keeps the clock running' }, 'Three things the firmware relies on.')),

  5: further([
    note(
      'MBR and GPT',
      'A disk starts with a **partition table**: a list of where each partition begins and ends.',
      table(['', 'MBR', 'GPT'], ['Age', '1980s', 'newer'], ['Primary partitions', '4', 'many, usually 128'], ['Disk size', 'up to 2 TB', 'far beyond'], ['Copy of the table', 'none', 'a backup at the end']),
      'A partition is only a region. It becomes usable when it is **formatted** with a file system.',
    ),
    pick('A new 4 TB disk should be used completely. Which table?', ['GPT', 'MBR', 'FAT32', 'None'], 'MBR stops at 2 TB.'),
    note(
      'Choosing a file system',
      table(['File system', 'Good for', 'Watch out'], ['NTFS', 'Windows drives', 'other systems may only read it'], ['FAT32', 'small sticks, old devices', 'no file over 4 GB'], ['exFAT', 'big sticks and cards', 'no journal'], ['ext4', 'Linux', 'Windows cannot read it by itself']),
      careful('Formatting erases the way to your files. Back up first, and read the drive letter twice.'),
      key('Pick the file system by who has to read the disk.'),
    ),
    pick('A stick must work on Windows and a Mac, with a 6 GB video. Which?', ['exFAT', 'FAT32', 'ext4', 'NTFS'], 'exFAT allows big files and both systems write it.'),
  ], value('At most how many primary partitions does MBR allow?', 4, 'Four primary partitions; more needs an extended one.')),

  6: further([
    note(
      'Make the USB stick right',
      list('download the installation image from the maker of the system only', 'write it to the stick with an image tool; copying the file is not enough', 'use a stick of at least 8 GB, and expect it to be erased', 'collect the network driver first if the machine is unusual', 'write down the license or check that it is linked to an account'),
      careful('Installers from random sites often carry malware. A “pre-activated” image is one of the most common ways to get infected.'),
    ),
    pick('Where does the installation image come from?', ['The official site of the maker', 'A link in a video comment', 'Any torrent with many seeds', 'A friend’s cracked copy'], 'Only the official image is known to be untouched.'),
    note(
      'After the first start',
      list('install all updates, restart, and check for updates again', 'open Device Manager and look for yellow warning marks', 'create a standard account for daily work', 'turn on the built-in antivirus and firewall', 'restore the data from the backup and open a few files'),
      'The job is finished when the user can do what they did before: their printer, their browser logins, their files.',
      key('An installed system is not yet a usable computer.'),
    ),
    order('After the installation, bring it in order.', ['Install updates', 'Check drivers', 'Restore the files', 'Let the owner test it'], 'A patched and complete system first, then data, then the real test.'),
  ], pick('You are offered to delete a partition you do not recognize. What now?', ['Stop and find out what is on it', 'Delete it, it is probably old', 'Delete all of them to be tidy', 'Format it quickly'], 'It may hold the only copy of someone’s data.')),

  8: further([
    note(
      'Read the error code',
      'In Device Manager, open the device and read its status. A code is much better than “it does not work”.',
      table(['Code', 'Meaning', 'First try'], ['10', 'cannot start', 'another driver'], ['28', 'no driver installed', 'install it'], ['43', 'the device reported a problem', 'replug, other port, update'], ['22', 'disabled', 'enable it']),
      'The **Hardware IDs** on the Details tab name the maker (`VEN`) and the model (`DEV`), even when Windows does not know the device.',
    ),
    value('Which code means that no driver is installed?', 28, 'Code 28: the drivers for this device are not installed.'),
    note(
      'Update with a way back',
      list('note the current version', 'create a restore point before a risky driver', 'update one thing, then restart and test', 'if it got worse: **Roll Back Driver**, or start in Safe Mode and remove it'),
      'Security updates of the system should not wait long. Attackers study published fixes and attack those who have not installed them.',
      careful('“Driver updater” programs that find hundreds of problems are usually selling something, or worse.'),
    ),
    pick('The new driver breaks the sound. What is the quickest fix?', ['Roll back the driver', 'Reinstall Windows', 'Buy new speakers', 'Wait a week'], 'Rolling back returns the version that worked.'),
  ], sort('Good source, or not?', { 'good': ['the maker of the laptop', 'Windows Update'], 'avoid': ['a pop-up ad', 'a driver pack from a file-sharing site'] }, 'Drivers run deep inside the system, so the source matters.')),

  11: further([
    note(
      'Heat is the slow killer',
      'Dust blocks the air, the processor gets hot, and it slows itself down to survive. The user only says: “It became slow.”',
      list('keep vents free; no laptop on a blanket', 'blow out dust a few times a year, holding the fan still', 'replace thermal paste on old machines that run hot', 'listen for a fan that rattles or never stops'),
      'A temperature tool shows the truth: a processor near its limit while doing almost nothing is a sign of bad cooling or of a program you did not expect.',
    ),
    pick('A laptop on a bed gets slow and hot. Why?', ['The vents are blocked, so it throttles itself', 'The bed steals memory', 'The screen is too bright', 'The disk is magnetic'], 'No air, more heat, lower speed.'),
    note(
      'Three copies, two kinds, one elsewhere',
      'The **3-2-1 rule**: keep **3** copies of important data, on **2** kinds of storage, with **1** somewhere else.',
      table(['Copy', 'Where'], ['1', 'the laptop you work on'], ['2', 'an external disk at home'], ['3', 'a cloud service or a disk elsewhere']),
      careful('A synced folder is not a backup by itself: if you delete or encrypt a file, the change is synced too.'),
      key('A backup you never tried to restore is only a hope.'),
    ),
    value('In the 3-2-1 rule, how many copies should exist in total?', 3, 'Three copies, two kinds of storage, one away from home.'),
  ], match('Sign and cause', { 'fan always loud': 'dust or heavy load', 'PC restarts under load': 'heat or weak power', 'clock wrong after unplugging': 'coin battery' }, 'Symptoms point to where to look.')),
} satisfies More;
