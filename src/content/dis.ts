/** Discrete Structures 1: the mathematics behind every if. */
import { person } from '../three/looks.ts';
import more from './more/dis.ts';
import { LAB1, LOGIC } from './dis1.ts';
import { LAB2, PROOFS } from './dis2.ts';
import { subject } from './types.ts';

export default subject(
  'dis',
  {
    look: person('#c58a63', '#1c1720', 'side', 'barong', '#f6ecd2', ['glasses', 'beard'], 2),
    name: 'Sir Venn Unyon',
    about: 'Answers “coffee or tea?” with “yes”. His wife has learned to ask with exclusive or.',
    hello: 'If you are here, then you are enrolled. If you are not here, I cannot say anything about you. And with this we are in the middle of it.',
  },
  [...LOGIC, LAB1, ...PROOFS, LAB2],
  { more },
);
