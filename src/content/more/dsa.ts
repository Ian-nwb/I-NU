import { careful, further, key, list, note, order, pick, table, value, type More } from '../types.ts';

export default {
  8: further([
    note(
      'Trace one by hand',
      'Insertion sort on 5, 2, 4, 1. The part left of the bar is already sorted.',
      table(['Step', 'List', 'What happened'], ['start', '5 | 2 4 1', 'one item is sorted'], ['1', '2 5 | 4 1', '2 moved past 5'], ['2', '2 4 5 | 1', '4 moved past 5'], ['3', '1 2 4 5 |', '1 moved past three']),
      'Count the moves: 1 + 1 + 3 = 5. On a list that is already sorted there are **none**, which is why insertion sort is so good on nearly sorted data.',
      key('Insertion sort does little work when the list is almost in order.'),
    ),
    value('How many items does insertion sort move past when the list is already sorted?', 0, 'Each new item is already in place.'),
    note(
      'Counting comparisons',
      'For n items in the worst case, simple sorts compare about n × (n − 1) / 2 pairs.',
      table(['n', 'Comparisons'], ['10', '45'], ['100', '4,950'], ['10,000', 'about 50 million']),
      'Ten times more data costs about **a hundred times** more work. That is what O(n²) means in practice.',
      careful('A sort that feels instant in your test with 20 rows can freeze the screen with 20,000.'),
    ),
    value('How many comparisons is 20 × 19 / 2?', 190, '380 halved.'),
  ], pick('Which is the worst case for insertion sort?', ['A list in reverse order', 'A sorted list', 'A list with one item', 'An empty list'], 'Every item has to move past all before it.')),

  12: further([
    note(
      'The table that Dijkstra keeps',
      'Start at A. Edges: A–B 4, A–C 1, C–B 2, B–D 1, C–D 5.',
      table(['Finished', 'B', 'C', 'D'], ['A', '4', '1', '∞'], ['C (1)', '3', '1', '6'], ['B (3)', '3', '1', '4'], ['D (4)', '3', '1', '4']),
      'Each round, take the unfinished place with the smallest number, mark it finished, and see whether going through it makes any neighbor cheaper.',
      'To get the **route** and not only the length, note for each place where you came from: D from B, B from C, C from A.',
    ),
    order('Read off the shortest route from A to D in that example.', ['A', 'C', 'B', 'D'], 'Cost 1 + 2 + 1 = 4.'),
    note(
      'Which tool for which map',
      table(['Edges', 'Use'], ['all the same length', 'breadth first search'], ['different, none negative', 'Dijkstra'], ['some negative', 'Bellman-Ford'], ['a good guess of the remaining way', 'A*']),
      'Map apps use faster relatives of Dijkstra, because a country has millions of crossings. A guess such as the straight-line distance keeps the search pointed towards the goal.',
      key('Simplest tool that fits the weights.'),
    ),
    pick('All streets count as one step. What is enough?', ['Breadth first search', 'Sorting', 'Bellman-Ford', 'Greedy by name'], 'It visits by number of steps already.'),
  ], value('In the example, what is the shortest distance from A to B?', 3, 'Via C: 1 + 2.')),

  15: further([
    note(
      'When greedy can be trusted',
      'A greedy method takes the best-looking step and never takes it back. It is right only if the problem allows that.',
      list('**greedy choice**: some best solution starts with the greedy step', '**best parts**: the rest is the same kind of problem, smaller'),
      'Meetings by earliest end: the meeting that ends first leaves the most time free, so swapping it into any best plan never makes the plan worse. That swap is the proof.',
      careful('“It worked on my three examples” is not a proof. Hunt for a counterexample first.'),
    ),
    pick('Which rule gives the most meetings in one room?', ['Take the one that ends earliest', 'Take the shortest', 'Take the one that starts earliest', 'Take the longest'], 'It leaves the most room for the rest.'),
    note(
      'Greedy that fails: the backpack',
      'A bag carries 10 kg. You may take each thing once or not at all.',
      table(['Thing', 'Weight', 'Value', 'Value per kg'], ['camera', '6', '30', '5'], ['speaker', '5', '20', '4'], ['books', '5', '20', '4']),
      'Greedy takes the camera (best per kg), and then nothing else fits: value 30. The speaker and the books fit together: value **40**.',
      key('Whole items make greedy unreliable; dynamic programming checks the combinations.'),
    ),
    value('What is the best value for the 10 kg bag?', 40, 'Speaker plus books.'),
  ], pick('If items could be cut into pieces, taking by value per kg is…', ['always best', 'never best', 'best only for one item', 'the same as taking by weight'], 'With fractions, the bag is always filled by the most valuable kilos.')),
} satisfies More;
