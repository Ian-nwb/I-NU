/** Operating Systems. */
import { person } from '../three/looks.ts';
import { OS1 } from './os1.ts';
import { OS2 } from './os2.ts';
import { OS3 } from './os3.ts';
import { subject } from './types.ts';

export default subject(
  'os',
  {
    look: person('#c98f63', '#241a17', 'short', 'lab', '#1f7a5c', ['glasses'], 2),
    name: 'Sir Kernel Mais',
    about: 'Never sleeps, he only waits. Gives everybody exactly his slice of time.',
    hello: 'You think your computer does what you want? It does what I allow.',
  },
  [...OS1, ...OS2, ...OS3],
);
