/** All the talks, and the ones that depend on your own marks. */
import { grade, open, pct, points, remark } from '../../state/grades.ts';
import type { Save } from '../../state/save.ts';
import { parse, type Facts, type Part, type Talk } from '../talk.ts';
import type { Course } from '../types.ts';
import { CANTEEN } from './canteen.ts';
import { FACULTY, PROFS, WHY } from './faculty.ts';
import { FIELD } from './field.ts';
import { GATE } from './gate.ts';
import { LIBRARY } from './library.ts';
import { TRAIN } from './train.ts';

export const TALKS = new Map<string, Talk>([CANTEEN, FIELD, TRAIN, GATE, LIBRARY, FACULTY].flatMap(parse).map((t) => [t.id, t]));
const FIRST = new Map<string, Talk>(parse(PROFS).map((t) => [t.id, t]));

const part = (key: string, text: string): Part => ({ ...parse(`@x x\n# ${key}\n${text}`)[0]!.parts[0]! });
/** Office hours: the first question is their own, and after that they look into your marks. */
export function professor(c: Course, s: Pick<Save, 'classes' | 'marks' | 'credited'>, title: string, f: Facts): Talk {
  const first = FIRST.get(c.id)!;
  const { parts, soFar, final } = grade(s, c);
  const shown = parts.filter((p) => p.pct !== null);
  const low = [...shown].sort((a, b) => a.pct! - b.pct!)[0];
  const attended = c.classes.filter((k) => s.classes[k.id]);
  const weak = attended
    .map((k) => ({ k, p: pct(s.classes[k.id])! }))
    .filter((x) => x.p < 100)
    .sort((a, b) => a.p - b.p)
    .slice(0, 3);
  const test = c.tests.find((t) => !s.marks[t.id]);
  const how = !shown.length
    ? `3 You have not handed in anything for “${title}” yet. A clean sheet. I like clean sheets, but only in the first week.\n. ${c.prof.name} puts the grading sheet back into the drawer.`
    : final !== null
      ? `${final >= 78 ? 4 : final >= 60 ? 3 : 5} It is all in: ${final} percent. That is a ${points(final)}, “${remark(final).toLowerCase()}”.\n${final >= 60 ? '3 It is written down, in ink. Nobody can take that away from you.' : '3 That is not enough yet. But nothing is lost: only the best try counts. Take the exams once more.'}`
      : `${soFar! >= 78 ? 4 : soFar! >= 60 ? 3 : 5} Let me see. ${soFar} percent so far. If it ended today, that would be a ${points(soFar!)}, “${remark(soFar!).toLowerCase()}”.\n${low && shown.length > 1 && low.pct! < 90 ? `3 Your weakest part is “${low.name}”, with ${low.pct} percent. That is where the most points are still lying on the floor.` : '3 No part of it worries me. Go on like this, and sleep in between.'}`;
  const next = test && open(s, c, test.id) ? `3 And “${test.title}” is waiting for you. All the classes before it are done.` : test ? `3 The next one is “${test.title}”. Before that, there are still classes to attend.` : '';
  return {
    id: `prof:${c.id}`,
    name: c.prof.name,
    about: title,
    pitch: first.pitch,
    parts: [
      ...first.parts,
      part('hello', `3 {name}. The door is open, so I am open. What is it about?\n= menu`),
      part('hello', `3 ${f.hour < 12 && !f.night ? 'Good morning' : '{greet}'}, {name}. Push the papers aside and sit down. Not those. Those are the ones that are graded.\n= menu`),
      part('hello', `2 One second, one more signature … So. {name}. You have five minutes, and all of my attention.\n= menu`),
      part('menu', ['3 What can I do for you?', '> How am I doing? -> how', '> What should I read again? -> weak', ...(attended.length ? ['> Please ask me something. -> quizme'] : []), '> Honestly: what is it good for? -> why', '> Thank you. That was all. -> bye'].join('\n')),
      part('how', [how, next, '= menu'].filter(Boolean).join('\n')),
      part(
        'weak',
        !attended.length
          ? '3 First of all, come to class. Then I can tell you what you should read again.\n= menu'
          : !weak.length
            ? '4 Nothing. You had everything right the first time. I looked twice. Then I showed it to my colleagues.\n= menu'
            : `3 I went through your answers. ${weak.length > 1 ? 'These are the ones' : 'This is the one'} where I would look once more.\n${weak.map(({ k, p }) => `> ${k.title.replace(/->/g, '→')} (${p}%) -> @item:${k.id}`).join('\n')}\n> Thank you, later. -> menu`,
      ),
      // Whoever was never there cannot be asked anything.
      ...(!attended.length ? [] : [part('quizme', `3 Gladly. Five questions, only from what you had with me. Take your time. I do not.\n> I am ready. -> @quiz:${c.id}>afterquiz\n> Rather not today. -> menu`),
      { ...part('afterquiz', '4 That is solid. I have nothing to add. That happens to me twice a year.\n~ hop\n= menu'), need: ['quizgood'] },
      part('afterquiz', '3 Good that we looked. What was wrong today will be right in the exam, if you read it once more tonight.\n= menu')]),
      part('why', `3 ${WHY[c.id]}\n= menu`),
      part('bye', '3 Close the door behind you. No, leave it open. Otherwise nobody comes in.'),
      part('bye', '3 Come back when you are stuck. Come back also when you are not. That is nicer.'),
    ],
  };
}
