/** What happens between the classes. Nothing in here changes a grade. */
import type { PersonId } from '../three/looks.ts';

export interface Choice {
  say: string;
  then: string;
}
export interface SceneT {
  id: string;
  /** Comes up after so many classes. */
  after: number;
  title: string;
  where: string;
  lines: [who: PersonId | 'inu', text: string][];
  choices: Choice[];
}
export const NAMES: Record<PersonId | 'inu', string> = {
  registrar: 'Ma’am Registrar',
  guard: 'Kuya Guard',
  cashier: 'Cashier',
  colonia: 'Prof. Semi Colonia',
  kaye: 'Kaye',
  jomar: 'Jomar',
  bea: 'Bea',
  dodong: 'Dodong',
  manang: 'Manang',
  inu: 'Inu',
};

/** Open whenever you are hungry. */
export const CANTEEN: SceneT = {
  id: 'canteen',
  after: 0,
  title: 'What will it be?',
  where: 'Canteen',
  lines: [['manang', 'Next! What will it be, my dear?']],
  choices: [
    { say: 'Siomai rice, 55 pesos.', then: 'Six pieces, extra chili garlic, and Dodong takes one without asking. As it should be.' },
    { say: '3-in-1 coffee.', then: 'It is mostly sugar. For two hours you understand everything.' },
    { say: 'Only water. I am here for the electric fan.', then: 'Manang moves the fan a little in your direction. Nobody here is thrown out for being broke.' },
    { say: 'Can I help with the dishes?', then: 'An hour later your hands are clean like never before, and lunch for tomorrow is paid.' },
  ],
};

export const SCENES: SceneT[] = [
  {
    id: 'gate',
    after: 1,
    title: 'ID mo?',
    where: 'At the gate',
    lines: [
      ['guard', 'Good morning. ID, please.'],
      ['guard', '… Is that you on the picture?'],
    ],
    choices: [
      { say: 'Yes. It was a difficult day.', then: 'He looks at the picture, at you, and at the picture again. “Sige, pasok.” He has seen worse.' },
      { say: 'Turn the ID around so he only sees the back.', then: 'The oldest trick on campus. He has been here for nineteen years. He turns it back around, without a word.' },
      { say: 'Greet him by name.', then: 'He smiles. From now on you will never again have to explain why you are late.' },
    ],
  },
  {
    id: 'elevator',
    after: 2,
    title: 'The elevator',
    where: 'Ground floor, 7:52 AM',
    lines: [
      ['dodong', 'Class is on the fourth floor. It starts in eight minutes. The line for the elevator goes around the corner.'],
      ['kaye', 'There are stairs, you know.'],
    ],
    choices: [
      { say: 'Take the stairs.', then: 'You arrive on time, wet, and with a new respect for the third floor.' },
      { say: 'Stay in line.', then: 'The door opens. It is full. It closes. This happens four times. In Quantitative Methods you will learn that this is called queueing theory.' },
      { say: 'Go down to the basement first, and ride up from there.', then: 'You are the only person inside when the door opens on the ground floor. Forty people look at you. You will never do this again. It was worth it.' },
    ],
  },
  {
    id: 'usb',
    after: 3,
    title: 'final_FINAL_v3',
    where: 'Computer lab',
    lines: [
      ['jomar', 'I put our file on the USB stick. Take the newest one.'],
      ['jomar', 'There is final, final_FINAL, final_v2_ok, and final_FINAL_v3_dontdelete.'],
    ],
    choices: [
      { say: 'Open the one with the latest date.', then: 'It is a video of his cat. Well filmed, though.' },
      { say: 'Ask him which one it is.', then: '“The one that works.” You open all four. None of them does. There is a tool for this, it is called Git, and today you understand why.' },
      { say: 'Write it again, from scratch.', then: 'It takes 40 minutes and is better than all four. It usually is.' },
    ],
  },
  {
    id: 'canteen',
    after: 4,
    title: 'Lunch',
    where: 'Canteen',
    lines: [
      ['manang', 'Siomai rice is 55, my dear. With egg, 70.'],
      ['inu', 'Woof.'],
      ['manang', 'He already ate. Twice.'],
    ],
    choices: [
      { say: 'Siomai rice, please.', then: 'The gulaman is free today, because you said please.' },
      { say: 'Only rice. And a lot of sauce.', then: 'Manang puts an egg on top and looks the other way.' },
      { say: 'Share it with Inu.', then: 'He takes the siomai and leaves you the rice. You have a friend for life.' },
    ],
  },
  {
    id: 'free',
    after: 5,
    title: 'Fifteen minutes',
    where: 'Room 401',
    lines: [
      ['bea', 'The prof is not here. How long do we have to wait?'],
      ['dodong', 'Fifteen minutes. It is a rule. I think. Everybody says so.'],
      ['kaye', 'It has been fourteen.'],
    ],
    choices: [
      { say: 'Wait the last minute.', then: 'The door opens at 14:58. “Good morning, class. Quiz.” It is always 14:58.' },
      { say: 'Go.', then: 'You meet the professor on the stairs. You both say nothing. You both go down.' },
      { say: 'Look up the rule.', then: 'You read the whole student handbook. The rule is not in there. But there is a paragraph about bringing chickens to class.' },
    ],
  },
  {
    id: 'pasok',
    after: 6,
    title: '#WalangPasok',
    where: 'On the way, 6:40 AM',
    lines: [
      ['kaye', 'Did you see it? No class today, because of the rain.'],
      ['dodong', 'I am already on the second jeep.'],
      ['jomar', 'I am still in bed. I believed in it.'],
    ],
    choices: [
      { say: 'Go home and sleep.', then: 'It stops raining the moment you lie down.' },
      { say: 'Stay and study in the library.', then: 'You are alone with 40 empty tables and working aircon. This is what rich people must feel like.' },
      { say: 'Meet the others at Jomar’s.', then: 'Nobody studies anything. His mother feeds six people without asking a single question.' },
    ],
  },
  {
    id: 'midterm',
    after: 7,
    title: 'One whole sheet',
    where: 'Five minutes before the exam',
    lines: [
      ['jomar', 'Does somebody have a sheet of yellow pad?'],
      ['bea', 'And a pen?'],
      ['jomar', 'And, just asking, what exam is it?'],
    ],
    choices: [
      { say: 'Give him a sheet.', then: 'Six more people are standing behind him. Your pad is empty. You are a hero.' },
      { say: 'Sell him one, for five pesos.', then: 'Supply and demand. By noon you own the market, and nobody sits next to you.' },
      { say: 'Tell him the topic.', then: '“Loops? What loops?” He says it again. And again. And again.' },
    ],
  },
  {
    id: 'org',
    after: 8,
    title: 'Join us',
    where: 'Org fair',
    lines: [
      ['bea', 'Join the programming club! We have a shirt, a group chat, and a hackathon in March!'],
      ['bea', 'The food at the hackathon is free. I have to say that first.'],
    ],
    choices: [
      { say: 'Sign up.', then: 'You are now in eleven new group chats. One of them is only about the shirt.' },
      { say: 'Take the free pen and run.', then: 'It does not write. But it is a very nice pen.' },
      { say: 'Ask what you will actually learn.', then: 'She thinks about it. “How to finish something at four in the morning with people you met at noon.” That is more or less the job.' },
    ],
  },
  {
    id: 'group',
    after: 9,
    title: 'Seen',
    where: 'Group chat, 11:41 PM',
    lines: [
      ['kaye', 'Part 1 is done. Part 2 is done. Jomar, how is part 3?'],
      ['kaye', 'Jomar?'],
      ['dodong', 'He has seen it. It says “seen”.'],
    ],
    choices: [
      { say: 'Do part 3 yourself.', then: 'It is done at 2 AM. At 2:05 AM Jomar writes: “ok na?”' },
      { say: 'Call him.', then: 'He picks up. He did part 3 a week ago and forgot to say so. It is good. It is very good.' },
      { say: 'Hand it in without part 3, and with his name on part 3.', then: 'The professor reads it out loud in class. Jomar has never missed a deadline since.' },
    ],
  },
  {
    id: 'registrar',
    after: 10,
    title: 'Window 4',
    where: 'Registrar',
    lines: [
      ['registrar', 'For this you need form 7.'],
      ['registrar', 'Form 7 you get at window 2. Window 2 needs form 7.'],
    ],
    choices: [
      { say: 'Ask politely who else could help.', then: 'She sighs, opens a drawer, and stamps it. “Next time, form 7.” The drawer is full of form 7.' },
      { say: 'Say that this is a deadlock.', then: '“It is a what?” Two processes, each waiting for the other. You will learn it in Platform Technologies. She has been living it since 1998.' },
      { say: 'Come back tomorrow.', then: 'Tomorrow is a holiday. The day after, the system is down. You graduate in 2041.' },
    ],
  },
  {
    id: 'works',
    after: 11,
    title: 'It works on my laptop',
    where: 'Demo day',
    lines: [
      ['dodong', 'It worked yesterday. It worked this morning. It worked on the stairs!'],
      ['colonia', 'And now?'],
      ['dodong', 'Now the projector wants a different cable.'],
    ],
    choices: [
      { say: 'Hold your laptop up in the air.', then: 'Forty people come to the front and look at 14 inches. It is the best presentation of the day.' },
      { say: 'Show the screenshots you made last night.', then: 'Prof. Colonia nods slowly. “Somebody here will survive in this industry.”' },
      { say: 'Blame the Wi-Fi.', then: 'Your program does not use the Wi-Fi. He knows. You know that he knows.' },
    ],
  },
  {
    id: 'finals',
    after: 12,
    title: 'Hell week',
    where: 'The stairs, 9 PM',
    lines: [
      ['kaye', 'Four exams, two projects, one presentation. Whose idea was college?'],
      ['inu', '…'],
      ['kaye', 'He is right. We should sleep.'],
    ],
    choices: [
      { say: 'Sleep.', then: 'Your brain sorts out what you learned while you sleep. That is not a joke, that is the most reliable study trick there is.' },
      { say: 'One more round of questions, together.', then: 'You explain recursion to Dodong. While you explain it, you finally understand it yourself.' },
      { say: 'Pet the dog for ten minutes.', then: 'Nothing is solved. Everything is better.' },
    ],
  },
];
