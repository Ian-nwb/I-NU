/** Basic Networking: how a message finds its way through the world. */
import { person } from '../three/looks.ts';
import { NE1A } from './ne1a.ts';
import { NE1B } from './ne1b.ts';
import { subject } from './types.ts';
import more from './more/ne1.ts';

export default subject(
  'ne1',
  {
    look: person('#8f5b40', '#1c1720', 'curtain', 'flannel', '#23408f', ['glasses'], 1),
    name: 'Sir Pinggo Kableado',
    about: 'Has laid cables in 140 schools. When he says hello, he waits for the acknowledgment.',
    hello: 'You press Enter, and 40 milliseconds later a computer on the other side of the world has answered. Do you know how? Nobody is born knowing it. In twelve classes you will.',
  },
  [...NE1A, ...NE1B], { more },
);
