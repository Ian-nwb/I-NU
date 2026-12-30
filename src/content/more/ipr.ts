import { careful, further, key, note, pick, table, value, type More } from '../types.ts';

export default {
  1: further([
    note(
      'Totals by row and by column',
      'For a **row** total, hold the row still and walk along it. For a **column** total, hold the column still and walk down the rows. Which loop is outside decides what you add up.',
      table(['', 'Mon', 'Tue', 'Wed', 'Row total'], ['**stall A**', '3', '5', '2', '10'], ['**stall B**', '4', '0', '6', '10'], ['**Column total**', '7', '5', '8', '20']),
      'The new total has to start at zero **inside** the outer loop. If it starts outside, the second row continues where the first one ended.',
      key('One total per row: reset it at the start of each row.'),
    ),
    value('In the table, what is the column total of Wednesday?', 8, '2 from stall A and 6 from stall B.'),
    note(
      'The edges are where it breaks',
      'A table with 3 rows has the rows 0, 1 and 2. Row 3 does not exist. Before you read a neighbor, ask whether it is still inside.',
      table(['You stand at', 'Asking for', 'Exists?'], ['row 0', 'the row above', 'no'], ['the last row', 'the row below', 'no'], ['column 0', 'the place to the left', 'no']),
      careful('“Off by one” is the most common mistake with tables: using the length as an index.'),
    ),
    pick('A table has 4 rows. Which is the number of the last one?', ['3', '4', '5', '0'], 'Counting starts at 0, so the last is length minus one.'),
  ], value('A table has 6 rows of 7 places each. How many places in total?', 42, '6 × 7 = 42.')),
} satisfies More;
