import { careful, further, key, list, note, order, pick, raw, table, value, type More } from '../types.ts';

export default {
  1: further([
    note(
      'The recipe, and a check',
      'To write −n in two’s complement: write n, **flip every bit**, then **add 1**.',
      table(['Step', '−13 in 8 bits'], ['13', '0000 1101'], ['flip', '1111 0010'], ['add 1', '1111 0011']),
      'Check: the first bit weighs −128. So 1111 0011 = −128 + 64 + 32 + 16 + 2 + 1 = −13. Correct.',
      key('In n bits with a sign: from −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1.'),
    ),
    value('Which number is `1111 1111` with a sign in 8 bits?', -1, '−128 + 127.'),
    note(
      'Overflow',
      'When a result does not fit, the extra carry is thrown away and the number **wraps around**.',
      table(['8 bits signed', 'Result'], ['127 + 1', '−128'], ['−128 − 1', '127'], ['100 + 100', '−56']),
      'Adding two positive numbers and getting a negative one is the sign of overflow. In real software this has crashed a rocket and broken counters in games.',
      careful('Choose the size of a number by the largest value it can ever reach, with room to spare.'),
    ),
    value('In signed 8 bits, what does 120 + 10 give?', -126, '130 − 256.'),
  ]),

  4: further([
    note(
      'The full adder',
      'Each column adds three bits: A, B and the carry from the right.',
      table(['A', 'B', 'Cin', 'Sum', 'Cout'], ['0', '0', '1', '1', '0'], ['0', '1', '1', '0', '1'], ['1', '1', '0', '0', '1'], ['1', '1', '1', '1', '1']),
      '**Sum** is 1 if an odd number of inputs is 1. **Carry out** is 1 if at least two are.',
      'Chain eight of them and you add bytes. Each must wait for the carry of the one before, so faster chips calculate the carries ahead.',
    ),
    value('A = 1, B = 0, carry in = 1. What is the carry out?', 1, 'Two of the three are 1.'),
    note(
      'The ALU chooses',
      'The **arithmetic logic unit** calculates several things at once, and a **multiplexer** picks which result leaves.',
      table(['Code', 'Operation'], ['00', 'AND'], ['01', 'OR'], ['10', 'add'], ['11', 'subtract']),
      list('subtract = add the flipped B with carry in 1', 'flags report: zero, negative, carry, overflow'),
      key('Instructions are numbers that tell the multiplexer what to pick.'),
    ),
    value('How many select wires choose among 4 operations?', 2, 'Two wires give four codes.'),
  ]),

  7: further([
    note(
      'A loop in assembly',
      'A loop is a jump backwards with a test.',
      raw('asm', '; add the numbers 1 to 5\n  mov A, 0      ; sum\n  mov B, 1      ; i\nloop:\n  add A, B\n  inc B\n  cmp B, 6\n  jl loop\n  out A'),
      'The pattern is always: set up, body, change the counter, compare, jump back. A `for` loop in a high language is translated into exactly these pieces.',
    ),
    value('In the loop above, what does it print?', 15, '1 + 2 + 3 + 4 + 5.'),
    note(
      'Compare sets flags, jump reads them',
      table(['After cmp a, b', 'Jumps if'], ['je', 'a equals b'], ['jne', 'a differs from b'], ['jl', 'a is less'], ['jg', 'a is greater']),
      'For “if” you usually jump on the **opposite** condition, to skip the block. For `if (x > 0)`, jump away when x is not greater than 0.',
      careful('Forgetting the jump over the else part runs both parts.'),
    ),
    order('Translate if / else.', ['Compare', 'Jump to else if the condition is false', 'Then part', 'Jump to the end', 'Else part'], 'The extra jump keeps the parts apart.'),
  ]),

  11: further([
    note(
      'Polling or interrupts',
      table(['', 'Polling', 'Interrupt'], ['How', 'keep asking the device', 'the device calls'], ['Wastes time', 'yes, mostly', 'no'], ['Good when', 'data comes constantly and fast', 'events are rare']),
      'When an interrupt arrives, the processor finishes its instruction, saves where it was, runs a small **handler**, then continues. The handler must be short, since others wait.',
    ),
    pick('A keyboard is pressed a few times per second. What fits?', ['Interrupts', 'Constant polling in a tight loop', 'Restarting the CPU', 'Nothing'], 'The CPU does other work until called.'),
    note(
      'How slow is outside?',
      table(['Access', 'Rough time', 'If 1 ns were 1 second'], ['register', '< 1 ns', '1 second'], ['RAM', '100 ns', 'under 2 minutes'], ['SSD', '100 µs', 'about a day'], ['network far away', '100 ms', 'about 3 years']),
      'This is why caches exist, why programs read in big blocks, and why waiting code is written to do something else meanwhile.',
      list('**memory mapped** devices look like addresses', '**DMA** moves big blocks without the processor'),
      key('Fewer trips to slow places beats faster arithmetic.'),
    ),
    order('From fastest to slowest.', ['register', 'RAM', 'SSD', 'distant network'], 'Each step is far slower.'),
  ]),
} satisfies More;
