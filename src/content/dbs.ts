/** Database Systems: what a database does under load, in the dark, with ten people writing at once. */
import { person } from '../three/looks.ts';
import { DBS1 } from './dbs1.ts';
import { DBS2 } from './dbs2.ts';
import { subject } from './types.ts';
import more from './more/dbs.ts';

export default subject(
  'dbs',
  {
    look: person('#eebf99', '#1c1720', 'pixie', 'blazer', '#0f7268', ['glasses'], 2),
    name: 'Ma’am Joyn Susi',
    about: 'Has restored three companies from backups, and one from the head of the bookkeeper. Drinks her coffee black, like her terminal.',
    hello: 'You can ask questions to a table. Good. Now there are ten million rows, a thousand people at once, and the power fails. Let us see how it goes on.',
  },
  [...DBS1, ...DBS2], { more },
);
