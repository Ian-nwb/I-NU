/** Applications Development and Emerging Technologies: Kotlin, Android, and a look at what is coming. */
import { person } from '../three/looks.ts';
import { ADE1 } from './ade1.ts';
import { ADE2 } from './ade2.ts';
import { subject } from './types.ts';
import more from './more/ade.ts';

export default subject(
  'ade',
  {
    look: person('#d59d76', '#1c1720', 'under', 'hoodie', '#2fb36b', ['glasses'], 1),
    name: 'Sir Andro Intento',
    about: 'Has seven phones in his bag, and all of them are charging. Built the first version of his attendance app on the bus.',
    hello: 'Until now your programs lived in a black window. Now they get buttons, and people put them in their pockets. We begin with a new language. Do not worry, you already know nearly everything.',
  },
  [...ADE1, ...ADE2], { more },
);
