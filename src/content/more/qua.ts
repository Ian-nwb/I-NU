import { careful, further, key, note, pick, table, value, type More } from '../types.ts';

export default {
  3: further([
    note(
      'Count with whole people',
      'A disease affects 1 in 100. A test finds 90% of the sick and wrongly flags 5% of the healthy. Imagine **2,000** people.',
      table(['', 'Positive', 'Negative', 'Total'], ['sick', '18', '2', '20'], ['healthy', '99', '1,881', '1,980'], ['total', '117', '1,883', '2,000']),
      'Of 117 positives, only 18 are really sick: about **15%**. The healthy group is so large that even a small share of false alarms outnumbers the true ones.',
      key('Turn percentages into counts and the picture becomes clear.'),
    ),
    value('In the table, how many positive results are false alarms?', 99, 'Positive but healthy.'),
    note(
      'Either, both, neither',
      table(['Question', 'Rule'], ['A or B', 'P(A) + P(B) − P(both)'], ['A and B, independent', 'P(A) × P(B)'], ['not A', '1 − P(A)']),
      'In a class 60% know Java, 50% know Python and 30% know both. Java or Python: 60 + 50 − 30 = **80%**. Without subtracting, those who know both are counted twice.',
      careful('The chance of “A given B” is not the chance of “B given A”. Most sick people test positive, yet most positives here are not sick.'),
    ),
    value('70% like rice, 40% like bread, 20% like both. What percent like at least one?', 90, '70 + 40 − 20.'),
  ], pick('Why must “both” be subtracted in A or B?', ['It was counted twice', 'It is impossible', 'It makes the number bigger', 'It is a custom'], 'Once in A and once in B.')),
} satisfies More;
