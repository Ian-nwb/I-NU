/** Advanced Networking: VLANs, routing, rules, and a command line that really answers. */
import { person } from '../three/looks.ts';
import more from './more/ne2.ts';
import { NE2A } from './ne2a.ts';
import { NE2B } from './ne2b.ts';
import { subject } from './types.ts';

export default subject(
  'ne2',
  {
    look: person('#a87048', '#1c1720', 'cap', 'raincoat', '#f2b71f', ['glasses'], 2),
    name: 'Sir Ruta Subnetado',
    about: 'Was called at 3 a.m. so often that he now wakes up by himself, checks the monitoring, and goes back to sleep.',
    hello: 'In Basic Networking you made it work. Here you make it work when somebody cuts the cable.',
  },
  [...NE2A, ...NE2B],
  { more },
);
