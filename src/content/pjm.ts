/** Project Management: people, plans, guesses, and saying things early. */
import { person } from '../three/looks.ts';
import { PJM1 } from './pjm1.ts';
import { PJM2 } from './pjm2.ts';
import { subject } from './types.ts';
import more from './more/pjm.ts';

export default subject(
  'pjm',
  {
    look: person('#efc6a4', '#5b2f24', 'bangs', 'blazer', '#b3223a', ['glasses'], 0),
    name: 'Ma’am Dedlina Bukas',
    about: 'Has planned eleven weddings, two elections and a move of 40,000 books. Is never late, and never says how.',
    hello: 'You will not learn to work faster here. You will learn to say earlier that it takes longer.',
  },
  [...PJM1, ...PJM2], { more },
);
