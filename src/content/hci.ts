/** Introduction to Human-Computer Interaction. In half of the toys, the student is the one who is tested. */
import { person } from '../three/looks.ts';
import { HCI1 } from './hci1.ts';
import { HCI2 } from './hci2.ts';
import { HCI3 } from './hci3.ts';
import { subject } from './types.ts';

export default subject(
  'hci',
  {
    look: person('#e3ae86', '#1c1720', 'long', 'blouse', '#c24e14', ['earrings'], 3),
    name: 'Ma’am Fitts Pindot',
    about: 'Has a list of all doors on campus that she has pulled although they said push. 41 so far. She does not blame herself.',
    hello: 'Before we begin: if you do not understand something, it is my fault. That is the whole subject. The rest is details.',
  },
  [...HCI1, ...HCI2, ...HCI3],
);
