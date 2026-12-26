import { PEOPLE } from '../../three/looks.ts';
import type { Course } from '../types.ts';
import { c1, c2, c3, c4 } from './a.ts';
import { c5, c6, c7, c8 } from './b.ts';
import { c9, c10, c11, c12 } from './c.ts';
import { DEEP } from './deep.ts';
import { ENTRANCE, TESTS } from './tests.ts';

const classes = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12].map((c) => ({ ...c, pages: [...c.pages, ...(DEEP[c.id] ?? [])] }));

export const FOP: Course = {
  id: 'fop',
  prof: {
    look: PEOPLE.colonia,
    name: 'Prof. Semi Colonia',
    about: 'Thirty years of teaching, one USB stick. If your code does not run, he looks at it for two seconds and says: “May kulang.” Something is missing. He is always right.',
    hello: 'Welcome. In this subject everybody starts at zero, also those who say they do not. Read the notes, type the code, make mistakes. I have seen all of them already.',
  },
  classes,
  tests: TESTS,
  plan: [
    { k: 'class', id: 'fop1' },
    { k: 'class', id: 'fop2' },
    { k: 'class', id: 'fop3' },
    { k: 'class', id: 'fop4' },
    { k: 'test', id: 'fop-lab1' },
    { k: 'test', id: 'fop-q1' },
    { k: 'class', id: 'fop5' },
    { k: 'class', id: 'fop6' },
    { k: 'class', id: 'fop7' },
    { k: 'test', id: 'fop-lab2' },
    { k: 'test', id: 'fop-mid' },
    { k: 'class', id: 'fop8' },
    { k: 'test', id: 'fop-q2' },
    { k: 'class', id: 'fop9' },
    { k: 'test', id: 'fop-lab3' },
    { k: 'class', id: 'fop10' },
    { k: 'class', id: 'fop11' },
    { k: 'test', id: 'fop-q3' },
    { k: 'class', id: 'fop12' },
    { k: 'test', id: 'fop-lab4' },
    { k: 'test', id: 'fop-proj' },
    { k: 'test', id: 'fop-fin' },
  ],
  weights: [
    { name: 'Classes', ids: 'classes', w: 10 },
    { name: 'Quizzes', ids: ['fop-q1', 'fop-q2', 'fop-q3'], w: 20 },
    { name: 'Labs', ids: ['fop-lab1', 'fop-lab2', 'fop-lab3', 'fop-lab4'], w: 20 },
    { name: 'Midterm', ids: ['fop-mid'], w: 20 },
    { name: 'Project', ids: ['fop-proj'], w: 10 },
    { name: 'Final', ids: ['fop-fin'], w: 20 },
  ],
  entrance: ENTRANCE,
};
