/** Data Structures and Algorithms, put together. */
import { person } from '../three/looks.ts';
import { FIRST, LAB1 } from './dsa1.ts';
import { LAB2, LAB3, PROJECT, SECOND } from './dsa2.ts';
import { subject } from './types.ts';
import more from './more/dsa.ts';

export default subject(
  'dsa',
  {
    look: person('#8f5b40', '#1c1720', 'afro', 'varsity', '#7a1526', ['glasses'], 3),
    name: 'Sir Eustaquio Pila',
    about: 'Never waits in line. He says it is a matter of the right data structure. His students call him O(1), because he always gives the same answer.',
    hello: 'Your program works? Nice. Now imagine a million users. Still nice? That is what we will find out.',
  },
  [...FIRST.slice(0, 4), LAB1, ...FIRST.slice(4), ...SECOND.slice(0, 3), LAB2, ...SECOND.slice(3, 5), LAB3, ...SECOND.slice(5), PROJECT],
  { own: true, more },
);
