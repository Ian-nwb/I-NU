/** Computer Organization and Architecture: one instruction, followed through the whole machine. */
import { person } from '../three/looks.ts';
import { COA1 } from './coa1.ts';
import { COA2 } from './coa2.ts';
import { subject } from './types.ts';
import more from './more/coa.ts';

export default subject(
  'coa',
  {
    look: person('#a87048', '#8a8f9f', 'side', 'sweater', '#23408f', ['glasses'], 3),
    name: 'Sir Binaryo Cuatro',
    about: 'Counts his steps in binary. Once built a computer out of 900 relays. It could add, and it was very loud.',
    hello: 'In first year you learned what is in the box. Now we open the chip itself. At the end you will follow one single instruction through the whole machine, and you will never again say that computers are magic.',
  },
  [...COA1, ...COA2], { more },
);
