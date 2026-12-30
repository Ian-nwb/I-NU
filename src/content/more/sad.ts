import { careful, further, key, list, match, note, order, pick, sort, table, type More } from '../types.ts';

export default {
  2: further([
    note(
      'Functional and not',
      table(['Kind', 'Says', 'Example'], ['functional', 'what it does', 'a student can reserve a book'], ['non-functional', 'how well', 'search answers within 2 seconds']),
      'The second kind is forgotten most and hurts most: speed, safety, use on old phones, working when the internet is down.',
      list('vague: “the system must be fast”', 'testable: “the list appears in under 2 s with 5,000 books”'),
    ),
    sort('Which kind?', { 'functional': ['send a receipt', 'register a member'], 'non-functional': ['available from 7 to 19 h', 'usable on a small phone'] }, 'What it does versus how well.'),
    note(
      'Watch, do not only ask',
      'People describe how work **should** go. Watching shows how it does: the sticky note with the password, the second notebook beside the system, the form filled twice.',
      list('interview: reasons and wishes', 'observation: real habits and workarounds', 'documents: what is recorded', 'questionnaire: many people, shallow'),
      key('A workaround is a requirement in disguise.'),
    ),
    pick('Staff keep a paper list beside the system. What does it suggest?', ['The system lacks something they need', 'They love paper', 'Nothing', 'They should be punished'], 'Find out what it does for them.'),
  ]),

  4: further([
    note(
      'Writing one use case',
      table(['Part', 'Reserve a book'], ['actor', 'student'], ['before', 'logged in'], ['main way', 'search, choose, reserve, get confirmation'], ['other ways', 'book is taken: join a queue'], ['after', 'book is held for two days']),
      'The **other ways** are where the real work is: most code handles what goes wrong.',
    ),
    pick('Where does “the card is declined” belong?', ['In the alternative flows', 'In the actor', 'In the title', 'Nowhere'], 'It is another way the story can go.'),
    note(
      'include and extend',
      table(['', 'include', 'extend'], ['When', 'always', 'sometimes'], ['Example', 'borrow includes check membership', 'return extends with pay a fine']),
      list('an actor is a **role**, not a person: one teacher can also be a borrower', 'another system can be an actor', 'a use case is a goal, such as “pay a fine”, not a click'),
      careful('“Click the button” is not a use case.'),
    ),
    match('include or extend?', { 'log in before every withdrawal': 'include', 'print a receipt only if asked': 'extend' }, 'Always or sometimes.'),
  ]),

  5: further([
    note(
      'The four signs',
      table(['Sign', 'Stands for', 'Example'], ['external entity', 'outside the system', 'Student'], ['process', 'work that changes data', '2.0 Lend book'], ['data store', 'data at rest', 'D1 Loans'], ['data flow', 'data moving', 'loan request']),
      'Name processes with a verb and flows with a noun. Data never jumps from one store to another, or from an entity into a store, without a process.',
    ),
    pick('Which connection is wrong?', ['Entity → data store directly', 'Entity → process', 'Process → store', 'Process → entity'], 'A process must handle it.'),
    note(
      'Levels and balance',
      list('**context**: the whole system as one circle', '**level 1**: the main processes and stores', '**level 2**: the inside of one process'),
      'What flows in and out of a circle on one level must appear again when you open it. That is **balancing**. A flow that appears from nowhere means something was forgotten.',
      careful('A process with inputs but no output is a black hole; with outputs but no input, a miracle.'),
      key('Keep each diagram to about seven processes.'),
    ),
    match('Mistake', { 'only inputs': 'black hole', 'only outputs': 'miracle' }, 'Every process turns something into something.'),
  ]),

  6: further([
    note(
      'A dictionary entry',
      table(['Field', 'Value'], ['name', 'member_no'], ['meaning', 'number on the library card'], ['type', 'text, 8 characters'], ['rule', 'unique, never reused'], ['source', 'registration']),
      'It ends arguments: does “date” mean borrowed, due or returned? Each gets its own name and one meaning.',
    ),
    pick('Why “never reused” for a member number?', ['Old records would point to the wrong person', 'Numbers are expensive', 'The printer cannot', 'It looks nicer'], 'History must stay correct.'),
    note(
      'Who creates, reads, updates, deletes',
      table(['Process', 'Member', 'Loan'], ['register', 'C', ''], ['lend', 'R', 'C'], ['return', '', 'U'], ['remove member', 'D', 'R']),
      'This **CRUD matrix** shows gaps at a glance: data that nothing creates, or that is stored and never read.',
      careful('Deleting a member who still has a loan would break the records. Block it, or mark the member inactive.'),
      key('Every entity needs someone who creates it and someone who reads it.'),
    ),
    pick('A column in the matrix has only C. What does it mean?', ['The data is collected but never used', 'It is perfect', 'It is deleted', 'It is secret'], 'Ask why it is stored at all.'),
  ]),

  10: further([
    note(
      'Coupling and cohesion',
      table(['', 'Good', 'Bad'], ['cohesion (inside a part)', 'one clear job', 'a “Utils” doing everything'], ['coupling (between parts)', 'small, stated interface', 'reading each other’s tables']),
      'Test: if you change how loans are stored, how many parts must change? With a good border, only one.',
      key('High cohesion, low coupling.'),
    ),
    pick('Which shows low coupling?', ['Fines asks Loans through a function', 'Fines edits the Loans table directly', 'Every part shares all variables', 'One file for everything'], 'Only the interface is shared.'),
    note(
      'Layers',
      list('**screen**: shows and collects', '**logic**: the rules', '**data**: stores and fetches'),
      'The rule “a member may hold three books” lives in the logic layer. If it is only in the screen, a second app or a direct request ignores it.',
      table(['Choice', 'Consider'], ['build', 'fits exactly, you maintain it'], ['buy', 'fast, fits only partly'], ['open source', 'free to use, check license and activity']),
      careful('Never trust a check that happens only on the user’s device.'),
    ),
    pick('Where does a business rule belong?', ['In the logic on the server side', 'Only in the button color', 'Only in the manual', 'In the user’s memory'], 'Every path passes through it.'),
  ]),

  12: further([
    note(
      'Four ways, compared',
      table(['Way', 'Risk', 'Cost'], ['direct: switch at once', 'high', 'low'], ['parallel: both for a while', 'low', 'double work'], ['pilot: one branch first', 'limited', 'medium'], ['phased: part by part', 'limited', 'longer']),
      'Whatever you choose, write down **how to go back**, and until when going back is still possible.',
    ),
    match('Which way?', { 'one branch tries it first': 'pilot', 'old and new run together': 'parallel', 'loans now, fines next month': 'phased', 'switch everything on Monday': 'direct' }, 'Four strategies.'),
    note(
      'Moving data',
      list('list the fields: old to new', 'clean duplicates and impossible dates', 'do a trial run', 'count records before and after', 'spot-check real cases with someone who knows them'),
      careful('Back up the old system before the move and keep it readable for a while.'),
      key('Matching counts are necessary, not sufficient: the content must be right too.'),
    ),
    order('Migrate safely.', ['Back up', 'Clean the data', 'Trial run and check', 'Final move'], 'Protect, prepare, rehearse, do.'),
  ]),

  13: further([
    note(
      'Four kinds of maintenance',
      table(['Kind', 'Why', 'Example'], ['corrective', 'fix a fault', 'wrong total'], ['adaptive', 'the world changed', 'new phone system version'], ['perfective', 'better use', 'faster search'], ['preventive', 'avoid trouble', 'update libraries, add tests']),
      'Over the life of a system, maintenance usually costs more than building it.',
    ),
    match('Which kind?', { 'a tax rate changed by law': 'adaptive', 'a crash is repaired': 'corrective', 'a clearer screen': 'perfective', 'refactoring before it rots': 'preventive' }, 'Four reasons to change.'),
    note(
      'Retiring a system',
      list('tell users early, with a date', 'export the data in a readable format', 'keep what the law requires, delete the rest properly', 'switch off accounts, servers and bills'),
      'A forgotten old server, no longer updated but still online, is a favorite door for attackers.',
      careful('Technical debt is like a loan: a shortcut taken knowingly can be fine, if you write it down and pay it back.'),
      key('Ending well is part of the life cycle.'),
    ),
    pick('Why switch off an unused server?', ['It is an unpatched way in, and it costs money', 'To save paper', 'Servers dislike rest', 'It is not needed to'], 'Risk without benefit.'),
  ]),
} satisfies More;
