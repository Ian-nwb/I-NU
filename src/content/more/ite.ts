import { careful, further, key, list, match, note, order, pick, sort, table, type More } from '../types.ts';

export default {
  1: further([
    note(
      'What each step changed',
      table(['Medium', 'Speed', 'Who could send'], ['letters', 'days', 'those who could write'], ['telegraph, telephone', 'seconds', 'those with access'], ['radio, television', 'instant', 'a few, to many'], ['the internet', 'instant', 'almost anyone, to anyone']),
      'The big change of the internet is not speed. It is that the **audience can answer and publish**. That gave a voice to people who never had one, and also to rumors that no editor checked.',
    ),
    pick('What is new about social media compared with television?', ['The audience can also publish', 'It uses pictures', 'It is electric', 'It reaches homes'], 'Many to many instead of one to many.'),
    note(
      'The gap',
      'The **digital divide** is the difference between those who can use technology well and those who cannot.',
      list('**access**: no signal, no device, no money for data', '**skill**: has a phone, but cannot spot a scam or fill a form', '**design**: sites that fail on cheap phones or screen readers'),
      'As services move online (school, banking, government), being offline costs more. Someone who builds software should ask who is left out.',
      key('Online-only is not progress for people who cannot get online.'),
    ),
    pick('A form works only on a fast computer. Who is left out?', ['People with cheap phones or slow data', 'Nobody', 'Only programmers', 'People with new laptops'], 'Design can widen the gap.'),
  ], match('Kind of communication', { 'a phone call': 'one to one', 'a radio show': 'one to many', 'a group forum': 'many to many' }, 'Count who speaks and who hears.')),

  2: further([
    note(
      'What the app counts',
      list('how long you stay on a post', 'what you replay, share or comment', 'what you skip', 'when you come back after a notification'),
      'The system learns what keeps **you** looking, which is not the same as what is good for you or true. A post that makes you angry can count as a big success.',
      careful('“I only watch it to see how stupid it is” still tells the feed to show you more.'),
    ),
    pick('You comment angrily on a post. What does the feed learn?', ['This keeps you engaged, show more', 'You dislike it, hide it', 'Nothing at all', 'You want to leave the app'], 'Attention is attention.'),
    note(
      'Taking the wheel back',
      table(['Trick', 'Counter'], ['endless scroll', 'decide a time before opening'], ['notifications', 'keep only people, mute the rest'], ['autoplay', 'switch it off'], ['streaks', 'ask who benefits if you break it']),
      'Moving the app off the first screen adds a few seconds of effort. That is often enough to notice that your thumb was moving by itself.',
      key('Use it for something you chose, then close it.'),
    ),
    match('Trick and counter', { 'endless scroll': 'set a time limit', 'autoplay': 'switch it off', 'many alerts': 'mute all but people' }, 'Each design has an answer.'),
  ], pick('Why is a feed usually free?', ['Your attention is sold to advertisers', 'The companies are charities', 'Servers cost nothing', 'The government pays for all'], 'Advertisers pay for your time.')),

  3: further([
    note(
      'Four questions',
      list('**Who** says it? A named source with a record, or a new page with a big claim?', '**When**? Old news is often shared as new', '**Where else**? Do serious outlets or the official office report it?', '**What for**? Is it pushing you to share, hate or buy?'),
      'Professional checkers leave the page almost at once and search for what **others** say about the source. That is faster than studying how trustworthy the page looks, since anyone can build a nice page.',
    ),
    order('A shocking post arrives. Bring it in order.', ['Stop before sharing', 'Look up who posted it', 'Search for other reports', 'Share only if confirmed'], 'Pause, check the source, check elsewhere.'),
    note(
      'Not all false things are the same',
      table(['Word', 'Meaning'], ['misinformation', 'false, shared without meaning harm'], ['disinformation', 'false, spread on purpose'], ['satire', 'a joke dressed as news'], ['old or cut content', 'real, but misleading']),
      'A true photo with a false caption fools more people than a fake photo. A reverse image search shows where a picture appeared before.',
      careful('AI can produce convincing voices and videos. A call asking for money in a familiar voice should be checked on a number you already have.'),
    ),
    match('Which is it?', { 'an aunt shares a wrong cure, meaning well': 'misinformation', 'a paid page invents a scandal': 'disinformation', 'a comedy site invents a law': 'satire' }, 'Intent makes the difference.'),
  ]),

  4: further([
    note(
      'The Data Privacy Act',
      'The Philippines has had **Republic Act 10173** since 2012, watched over by the National Privacy Commission.',
      list('be told what is collected and why', 'see your data and correct it', 'object, and in some cases have it erased', 'complain when it is misused'),
      table(['Personal', 'Sensitive personal'], ['name, address', 'health'], ['phone number', 'religion, ethnicity'], ['email', 'government ID numbers']),
      'As a developer you will be on the other side: collect only what you need, protect it, and delete it when the purpose is over.',
    ),
    pick('A club form asks for your religion to reserve a shirt. What is wrong?', ['It is not needed for the purpose', 'Forms may never ask names', 'Shirts need no forms', 'Nothing'], 'Collect only what the purpose needs.'),
    note(
      'Locking your accounts',
      list('a different password for every important account, kept in a **password manager**', 'turn on two-step verification; an authenticator app is better than SMS', 'check which apps may use your location and contacts', 'never post IDs, boarding passes or codes'),
      careful('No bank or company needs your one-time code. Whoever asks for it wants to get into your account.'),
      key('Your email is the master key: it can reset the others. Protect it first.'),
    ),
    pick('Which account should be protected best?', ['Your main email', 'A game you tried once', 'A newsletter', 'A recipe site'], 'Password resets arrive there.'),
  ]),

  5: further([
    note(
      'The Cybercrime Prevention Act',
      '**Republic Act 10175** (2012) names offenses done with computers.',
      table(['Offense', 'Example'], ['illegal access', 'logging into an account that is not yours'], ['data interference', 'deleting or changing someone’s files'], ['identity theft', 'using another’s information'], ['fraud', 'tricking people out of money online'], ['cyber libel', 'a damaging false accusation posted online']),
      'Access without permission is an offense even if the password was easy to guess or written on a note. “The door was open” is not permission.',
    ),
    sort('Allowed or not?', { 'allowed': ['testing your own server', 'testing with written permission'], 'not allowed': ['trying a classmate’s password', 'reading an account left open'] }, 'Permission decides.'),
    note(
      'When it happens to you',
      list('take screenshots with date, time and address of the page', 'do not delete the messages', 'change passwords and end other sessions', 'report to the platform', 'for serious cases go to the police cybercrime unit or the NBI'),
      'Tell someone you trust. Threats feel bigger alone, and paying a blackmailer usually leads to a second demand.',
      key('Evidence first, then block.'),
    ),
    order('Someone harasses you online. Bring it in order.', ['Save screenshots', 'Report to the platform', 'Block the account', 'Seek help from the authorities if it goes on'], 'Keep proof before it disappears.'),
  ]),

  6: further([
    note(
      'A message people can answer',
      list('greet, and say who you are if they may not know', 'put the request in the first two lines', 'give the details needed: which class, which file, by when', 'thank them, and do not send “??” after ten minutes'),
      table(['Weak', 'Better'], ['“Sir???”', '“Good evening Sir, I am Ben of section 2A.”'], ['“it does not work”', '“The login page shows error 500 since today.”']),
      'Without a face, a short sentence easily sounds angry. Read it once as the receiver would.',
    ),
    pick('Which message gets a fast, useful answer?', ['“Hello Ma’am, Ana of 2B. May I submit lab 3 on Monday? I was sick.”', '“Ma’am”', '“can u”', '“URGENT!!!”'], 'Who, what, why, when.'),
    note(
      'When others are cruel',
      list('do not add fuel: no laugh react, no repost', 'message the target privately: they are not alone', 'save the evidence', 'report it, to the platform or a teacher'),
      'Silent members of a group often think they are not involved. To the person being mocked, forty silent readers look like forty who agree.',
      careful('Posting a “joke” about someone can spread far beyond the group, and may break the law.'),
    ),
    pick('A group mocks a classmate. What helps?', ['Support them privately and report it', 'React with a laugh', 'Forward it to another group', 'Say nothing and watch'], 'Small actions change a lot.'),
  ]),

  7: further([
    note(
      'Pressure is the tool',
      table(['Scam says', 'Why'], ['“in 10 minutes it is closed”', 'so you do not think'], ['“you won a prize”', 'greed lowers guard'], ['“I am your boss, send it now”', 'fear of saying no'], ['“pay a fee to get the job”', 'real employers do not charge']),
      'End the conversation and contact the company yourself, using the number on the back of your card or the official app. A real problem will still be there.',
      key('Urgency plus secrecy plus money: stop.'),
    ),
    pick('A “recruiter” asks for a processing fee. What is it?', ['Very likely a scam', 'Normal everywhere', 'A sign of a great job', 'A government rule'], 'Jobs pay you, not the other way.'),
    note(
      'Paying safely',
      list('pay inside the platform, so there is a record and protection', 'check the address of the site letter by letter', 'never share your MPIN or one-time code', 'a QR code can point anywhere: read the name shown before confirming'),
      'A price far below all others is not luck. It is the bait.',
      careful('A screenshot of a payment is easy to fake. Sellers should check their own account before shipping.'),
    ),
    pick('A buyer sends a screenshot of payment. What do you do?', ['Check your own account balance and history', 'Ship at once', 'Ask for a second screenshot', 'Trust the name on it'], 'Only your account shows what arrived.'),
  ]),

  8: further([
    note(
      'How to ask an assistant',
      list('say what you need and what it is for', 'give the material: the error, the code, the text', 'say what you already tried', 'ask for the reasoning, then check it'),
      table(['Weak', 'Better'], ['“fix my code”', '“This function should add the list but gives 0. Here it is.”']),
      'An answer can sound confident and be wrong. Run the code, open the source, do the sum.',
    ),
    pick('An assistant gives you a quote with a source. What do you do?', ['Open the source and check it', 'Copy it directly', 'Trust it because it sounds sure', 'Ask it to repeat'], 'It can invent sources.'),
    note(
      'What not to paste',
      'What you type may be stored, and may be read to improve the service. Treat it like a message to a stranger’s server. So keep these out:',
      list('passwords, keys and tokens', 'other people’s personal data', 'secret material of an employer or client', 'unpublished exam answers'),
      'In school, the question is whether you learned. If you hand in something you cannot explain, the grade is about the machine, and the exam will be about you.',
      key('Use it as a tutor, not as a substitute.'),
    ),
    sort('Fine to paste, or not?', { 'fine': ['an error message without secrets', 'your own practice code'], 'not fine': ['a client’s customer list', 'your API key'] }, 'Think about who could see it.'),
  ]),
} satisfies More;
