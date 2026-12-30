/** Intermediate Programming, put together. */
import { person } from '../three/looks.ts';
import { FIRST } from './ipr1.ts';
import { LAB1, LAB2, PROJECT, SECOND } from './ipr2.ts';
import { subject } from './types.ts';
import more from './more/ipr.ts';

export default subject(
  'ipr',
  {
    look: person('#e3ae86', '#3a2a26', 'bob', 'blouse', '#eef2fa', ['glasses'], 1),
    name: 'Ma’am Paramita Arguelles',
    about: 'Passes everything on, except students who do not try. Has never let an exception go uncaught.',
    hello: 'You can already write programs. Now we write programs that other people can use without calling you.',
  },
  [...FIRST.slice(0, 4), LAB1, ...FIRST.slice(4), ...SECOND.slice(0, 2), LAB2, ...SECOND.slice(2), PROJECT],
  { own: true, more },
);
