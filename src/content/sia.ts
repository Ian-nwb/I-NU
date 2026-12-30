/** Systems Integration and Architecture: how systems talk to each other, and what to do when they do not. */
import { person } from '../three/looks.ts';
import { SIA1 } from './sia1.ts';
import { SIA2 } from './sia2.ts';
import { subject } from './types.ts';
import more from './more/sia.ts';

export default subject(
  'sia',
  {
    look: person('#c58a63', '#3a2a26', 'sidebraid', 'denim', '#23408f', ['earrings', 'glasses'], 1),
    name: 'Ma’am Apia Dugtong',
    about: 'Speaks to systems that were switched off years ago. Two of them have answered.',
    hello: 'Every system you will ever build has to talk to one that you did not build. So let us learn some manners.',
  },
  [...SIA1, ...SIA2], { more },
);
