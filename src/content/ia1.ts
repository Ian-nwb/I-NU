/** Information Assurance and Security: protect your own app, and know what to do on the bad day. Nothing in here attacks anybody. */
import { person } from '../three/looks.ts';
import more from './more/ia1.ts';
import { IA1A } from './ia1a.ts';
import { IA1B } from './ia1b.ts';
import { subject } from './types.ts';

export default subject(
  'ia1',
  {
    look: person('#c58a63', '#3a2a26', 'bucket', 'shirt', '#1fb5a8', ['shades'], 2),
    name: 'Sir Phisher Lambat',
    about: 'Fishes on weekends, for real fish. Has never clicked on a link in his life, and still pays all his bills on time.',
    hello: 'Trust is good. Then look at the address, slowly, from right to left.',
  },
  [...IA1A, ...IA1B],
  { more },
);
