import { careful, further, key, list, match, note, order, pick, table, value, type More } from '../types.ts';

export default {
  5: further([
    note(
      'One counterexample is enough',
      'A claim with “**for all**” is destroyed by a single case where it fails. But a thousand cases where it works do not prove it.',
      table(['Claim', 'To prove it', 'To disprove it'], ['All X are Y', 'argue about any X', 'show one X that is not Y'], ['Some X is Y', 'show one such X', 'argue about all X']),
      'Example: “Every odd number is prime.” 3, 5 and 7 look good. 9 = 3 × 3 ends it.',
      'This is exactly how testing works. Tests can show that a program is wrong. Passing tests cannot show that it is right for every input.',
    ),
    pick('“Every prime number is odd.” Which is the counterexample?', ['2', '3', '9', '1'], '2 is prime and even. 9 is not prime, and 1 is not a prime at all.'),
    note(
      'Writing a direct proof',
      list('name your things: “let n be an even number”', 'write what that **means**: n = 2k for some whole number k', 'calculate towards the goal', 'end by naming the goal: “so n² is even”'),
      'Proof: let n = 2k. Then n² = 4k² = 2 × (2k²). That is 2 times a whole number, so n² is even.',
      key('Most proofs start by replacing a word with its definition.'),
    ),
    order('Prove that the square of an even number is even.', ['Let n = 2k', 'Then n² = 4k²', 'This is 2 × (2k²)', 'So n² is even'], 'Definition, calculation, rewrite, conclusion.'),
  ], pick('How do you write an odd number?', ['2k + 1', '2k', 'k + 1', '3k'], 'One more than an even number.')),

  6: further([
    note(
      'A second sum',
      'Claim: the first n **odd** numbers add up to n².',
      table(['n', 'Sum', 'n²'], ['1', '1', '1'], ['2', '1 + 3 = 4', '4'], ['3', '1 + 3 + 5 = 9', '9']),
      '**Start:** for n = 1 the sum is 1 = 1². **Step:** assume the first n odd numbers give n². The next odd number is 2n + 1. So the new sum is n² + 2n + 1 = (n + 1)². Done.',
      'Look at the step: we used the assumption once, in the middle. A step that never uses the assumption is a sign that something is off.',
    ),
    value('What is 1 + 3 + 5 + 7 + 9 + 11?', 36, 'Six odd numbers, so 6².'),
    note(
      'Induction and recursion',
      'They are the same idea seen from two sides. A recursive function needs a **base case** and a step that makes the problem smaller. An induction proof needs a **start** and a step from n to n + 1.',
      table(['Induction', 'Recursion'], ['start: true for 1', 'base case: answer for 1'], ['assume true for n', 'trust the call for n − 1'], ['show n + 1', 'build the answer from it']),
      careful('Without the start, the chain of dominoes never begins. Without a base case, the function never stops.'),
    ),
    pick('What matches the base case of a recursive function?', ['The start of the induction', 'The step', 'The claim', 'The counterexample'], 'Both answer the smallest case directly.'),
  ], value('What is 1 + 2 + … + 20?', 210, 'n(n+1)/2 = 20 × 21 / 2 = 210.')),

  8: further([
    note(
      'Three words for relations',
      table(['Property', 'Means', 'Example'], ['reflexive', 'everyone relates to themselves', '“is as old as”'], ['symmetric', 'if a to b then b to a', '“is married to”'], ['transitive', 'a to b, b to c gives a to c', '“is taller than”']),
      'A relation with all three is an **equivalence**: it sorts things into groups that do not overlap, such as “born in the same month”.',
      '“Is taller than” is transitive but not reflexive and not symmetric, so it orders people instead of grouping them.',
    ),
    pick('“Is a sibling of” between two different people is…', ['symmetric', 'reflexive', 'not symmetric', 'a function'], 'If Ana is a sibling of Ben, Ben is a sibling of Ana.'),
    note(
      'Kinds of functions',
      table(['Kind', 'Means', 'Example'], ['one to one', 'different inputs, different outputs', 'student → student number'], ['onto', 'every output is hit', 'student → section, no section empty'], ['both', 'a perfect pairing', 'can be turned around']),
      'Only a function that is both can be **inverted**: from the output you find exactly one input again. That is why a good password hash, which must not be turned around, is designed to make this practically impossible.',
      key('A function gives each input exactly one output.'),
    ),
    pick('Which can be turned around without doubt?', ['one to one and onto', 'many to one', 'any relation', 'only one to one into a bigger set'], 'Each output then belongs to exactly one input.'),
  ], value('f(x) = x + 3 and g(x) = 2x. What is f(g(4))?', 11, 'g(4) = 8, then f(8) = 11.')),

  9: further([
    note(
      'Calculating with remainders',
      'You may take the remainder **early**, and the result stays the same.',
      list('(a + b) mod m = ((a mod m) + (b mod m)) mod m', '(a × b) mod m = ((a mod m) × (b mod m)) mod m'),
      'Example: (103 × 205) mod 10. Take remainders first: 3 × 5 = 15, so the answer is 5. No big multiplication needed.',
      'Programs use this to keep numbers small in hashing and encryption, where the real values would not fit into any variable.',
    ),
    value('What is (47 + 38) mod 10?', 5, '7 + 8 = 15, and 15 mod 10 = 5.'),
    note(
      'Where the clock arithmetic hides',
      table(['Job', 'How'], ['even or odd', 'n mod 2'], ['wrap around a list of 7 days', '(day + k) mod 7'], ['spread keys over 100 boxes', 'key mod 100'], ['seconds to minutes and seconds', 'n / 60 and n mod 60']),
      careful('In several languages `-7 % 3` gives a negative number. If you need 0 to m − 1, add m and take the remainder again.'),
      key('mod answers: what is left, and where in the circle am I?'),
    ),
    value('500 seconds are 8 minutes and how many seconds?', 20, '500 mod 60 = 20.'),
  ], value('Today is day 2 of a 7 day week (days 0 to 6). Which day is it in 10 days?', 5, '(2 + 10) mod 7 = 5.')),

  11: further([
    note(
      'At least one',
      'Counting every way to get “at least one” is tiring. Count the opposite instead: **none**.',
      'P(at least one) = 1 − P(none)',
      'Three coin tosses: P(no head) = ½ × ½ × ½ = ⅛. So P(at least one head) = ⅞.',
      'The same trick shows why backups help: if two disks each fail with chance 1 in 10, independently, both fail with only 1 in 100.',
      careful('“Independently” matters. Two disks in the same laptop die together when the laptop falls.'),
    ),
    value('A coin is tossed twice. What is the chance, in percent, of at least one tail?', 75, '1 − ¼ = ¾.'),
    note(
      'Independent or not',
      table(['Situation', 'Independent?'], ['two coin tosses', 'yes'], ['two cards without putting back', 'no'], ['two dice', 'yes'], ['rain today and rain tomorrow', 'no']),
      'Without putting back: the chance of an ace first is 4/52. If it was an ace, the next one is 3/51. The world changed after the first draw.',
      key('Multiply only chances that do not affect each other, or use the changed chance.'),
    ),
    value('A bag has 3 red and 2 blue balls. One red is taken and kept out. How many red balls remain among how many balls? Answer as red/total.', '2/4', 'Two red among four balls.'),
  ], pick('Two dice. Chance of a double six?', ['1/36', '1/12', '2/6', '1/6'], '1/6 × 1/6.')),

  12: further([
    note(
      'The handshake rule',
      'The **degree** of a vertex is the number of edges at it. Every edge has two ends, so it is counted twice.',
      key('Sum of all degrees = 2 × number of edges.'),
      'From this follows: the number of vertices with an odd degree is always even. Nobody can have a party where exactly three people shook an odd number of hands.',
      table(['Vertex', 'A', 'B', 'C', 'D'], ['Degree', '2', '3', '2', '3']),
      'The sum is 10, so this graph has 5 edges.',
    ),
    value('The degrees are 4, 3, 3, 2, 2. How many edges are there?', 7, 'The sum is 14, half of it is 7.'),
    note(
      'Breadth first, depth first',
      table(['', 'Breadth first', 'Depth first'], ['Order', 'all neighbors, then theirs', 'as far as possible, then back'], ['Uses', 'a queue', 'a stack or recursion'], ['Good for', 'fewest steps', 'mazes, cycles, dependencies']),
      'Both visit every vertex once if you remember where you have been. Forget that, and a circle in the graph keeps you walking forever.',
      careful('Breadth first finds the fewest **edges**, not the shortest distance when edges have different lengths.'),
    ),
    pick('Which search finds the route with the fewest stops?', ['Breadth first', 'Depth first', 'Random walking', 'Sorting'], 'It reaches everything at 1 step, then 2, and so on.'),
  ], match('Word and meaning', { 'vertex': 'a dot', 'edge': 'a line between two dots', 'degree': 'number of lines at a dot' }, 'The basic words of graphs.')),

  13: further([
    note(
      'Family words',
      table(['Word', 'Means'], ['root', 'the top vertex'], ['child', 'one step below'], ['leaf', 'a vertex without children'], ['depth', 'steps from the root'], ['height', 'the longest way down']),
      'Folders on your computer, the elements of a web page and the replies under a post are all trees. Anything where each item has exactly one parent can be drawn this way.',
      'A binary tree of height 3 can hold at most 1 + 2 + 4 + 8 = 15 vertices.',
    ),
    value('At most how many leaves can a binary tree of height 4 have?', 16, 'Each level doubles: 2⁴ = 16.'),
    note(
      'Search trees',
      'In a **binary search tree**, everything on the left is smaller than the node and everything on the right is larger. Looking for a number, you throw away half of what is left at every step, **if the tree is balanced**.',
      table(['Items', 'Steps in a balanced tree'], ['7', 'about 3'], ['1,000', 'about 10'], ['1,000,000', 'about 20']),
      careful('Insert 1, 2, 3, 4, 5 in that order into a simple search tree and it becomes a long chain. Balanced trees repair themselves to avoid this.'),
      list('**preorder**: node, left, right', '**inorder**: left, node, right (gives sorted order)', '**postorder**: left, right, node'),
    ),
    pick('Which walk through a search tree gives the numbers sorted?', ['Inorder', 'Preorder', 'Postorder', 'Any of them'], 'Smaller, then the node, then larger.'),
  ], value('A tree has 20 edges. How many vertices?', 21, 'A tree has one more vertex than edges.')),
} satisfies More;
