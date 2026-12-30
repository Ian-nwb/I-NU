import { careful, further, key, list, match, note, pick, raw, table, value, type More } from '../types.ts';

export default {
  1: further([
    note(
      'Count the connections',
      table(['Systems', 'Point to point', 'Through a hub'], ['3', '3', '3'], ['5', '10', '5'], ['10', '45', '10']),
      'With n systems there can be n × (n − 1) / 2 direct links, each with its own format, password and way of failing. A hub or a shared event stream keeps it at one link per system, at the price of one important thing in the middle.',
      key('Direct links are fine for two or three systems, and a tangle for ten.'),
    ),
    value('How many direct links can 6 systems have?', 15, '6 × 5 / 2.'),
    note(
      'Who owns the data?',
      'Before connecting anything, decide for each fact **which system is the truth**.',
      table(['Fact', 'Owner', 'Others'], ['student address', 'registrar', 'read a copy'], ['balance', 'accounting', 'ask when needed'], ['grades', 'grading system', 'receive after release']),
      careful('If two systems both edit the address, one day they disagree and nobody knows which is right.'),
      list('one writer per fact', 'copies are marked as copies', 'write down what happens when the owner is down'),
    ),
    pick('The library app needs student names. What is best?', ['Read them from the registrar, which owns them', 'Let librarians keep their own list', 'Copy once and never update', 'Ask students every time'], 'One source of truth.'),
  ]),

  2: further([
    note(
      'Request or event',
      table(['', 'Request', 'Event'], ['Says', '“Do this and answer”', '“This happened”'], ['Sender knows the receiver', 'yes', 'no'], ['Receiver down', 'the sender fails or waits', 'the message waits']),
      'When a payment is made, publishing **PaymentReceived** lets accounting, email and the library react, without the cashier program knowing about any of them.',
      careful('Events can arrive twice or late. A receiver must cope: processing the same payment twice must not charge twice.'),
    ),
    pick('A new system must also learn of payments. With events you…', ['add a subscriber, without changing the sender', 'rewrite the cashier', 'copy the database by hand', 'stop all payments'], 'The sender does not care who listens.'),
    note(
      'Choosing a shape',
      list('**monolith**: one program, simple to run, fine for a small team', '**modular monolith**: one program with clear inner borders', '**microservices**: many programs, deployed alone, with network failures to handle'),
      'Start simple and draw clear borders inside. A border that is clean in one program can be cut out later; a tangle spread over ten services cannot.',
      key('The shape follows the team and the load, not fashion.'),
    ),
    pick('Three developers build a school system. A sensible start?', ['A modular monolith', 'Forty services', 'No structure at all', 'One service per screen'], 'Simple to run, ready to split.'),
  ]),

  8: further([
    note(
      'A file contract',
      raw('sh', 'H|2026-06-30|BANK01\nD|2024-0001|Reyes, Ana|1500.00\nD|2024-0002|Santos, Ben|2000.00\nT|2|3500.00'),
      list('header: which day and which sender', 'one line per record', 'trailer: how many, and the total', 'agreed encoding (UTF-8), separator and date format'),
      'The receiver recounts and re-adds. If the trailer disagrees, the file is cut off or damaged and **nothing** is imported.',
    ),
    value('A trailer says 3 records. The file has amounts 100, 200 and 300. What total should it carry?', 600, 'The sum of the amounts.'),
    note(
      'Surviving reruns and bad rows',
      list('write to a temporary name and rename when complete, so nobody reads half a file', 'remember which files were processed, so a rerun does not pay twice', 'move bad rows to an error list with the reason', 'tell a person when something was rejected'),
      table(['Problem', 'Guard'], ['half written', 'rename when done'], ['sent twice', 'unique file or record id'], ['bad row', 'error report']),
      key('An import must be safe to run again.'),
    ),
    match('Problem and guard', { 'file read while being written': 'rename when done', 'same file sent twice': 'record what was processed', 'truncated file': 'count in the trailer' }, 'Each failure has a simple defense.'),
  ]),
} satisfies More;
