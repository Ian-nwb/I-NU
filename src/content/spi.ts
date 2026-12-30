/** Social and Professional Issues: what you may build, and what you should not. */
import { person } from '../three/looks.ts';
import { lanes } from './draw.ts';
import { careful, flow, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, said, sort, steps, subject, table, value, type Maker } from './types.ts';
import more from './more/spi.ts';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const leak: Maker = (r) => {
  const [d, h] = [int(r, 0, 6), int(r, 7, 20)];
  const at = (n: number) => `${DAYS[(d + n) % 7]}, ${h}:00`;
  return pick(`You notice on ${at(0)} that customer data has been stolen. Until when does it have to be reported at the latest?`, [at(3), at(2), at(7), 'By the end of the month'], '72 hours are three days, and weekends count. The clock starts when you know it, or have good reason to believe it.');
};
const offer: Maker = (r) => {
  const [hours, rate, buffer] = [int(r, 4, 16) * 10, one(r, [250, 300, 400, 500]), one(r, [20, 25, 50])];
  return value(`You estimate ${hours} hours at ${rate} pesos, plus ${buffer}% for everything that goes wrong. What do you write into the offer, in pesos?`, (hours * rate * (100 + buffer)) / 100, `${hours} × ${rate} = ${hours * rate}. Plus ${buffer}% is ${(hours * rate * (100 + buffer)) / 100}.`);
};

export default subject(
  'spi',
  {
    look: person('#e3ae86', '#1c1720', 'tail', 'blazer', '#23283c', ['glasses', 'earrings'], 3),
    name: 'Atty. Etika Dapat',
    about: 'Lawyer and programmer. Has read all terms of use in the world, and still laughs about it.',
    hello: 'You are learning to build things that millions of people will use. Nobody will ask you for a license, like a doctor or an engineer. That makes it more important, not less, that you ask yourself a few questions.',
  },
  [
    lesson(
      'Allowed, and right',
      'tell law and ethics apart, and think a difficult decision through',
      [
        note(
          'Two different questions',
          '**Is it allowed?** is a question for the law. **Is it right?** is a question for ethics. Most of the time the answer is the same. It gets interesting when it is not.',
          table(['', 'Right', 'Wrong'], ['**Allowed**', 'helping an old man with his phone', 'a “cancel” button that is hidden in the ninth menu'], ['**Forbidden**', 'crossing at red to pull a child off the street', 'selling the addresses of your customers']),
          'The law is always late. It was made for yesterday’s technology, and you are building tomorrow’s. So “there is no law against it” is not yet an answer.',
        ),
        pick('An app for children shows them a crying cartoon animal if they want to stop playing. That is not forbidden. What is the right question?', ['Is it right to do that to a child?', 'How sad can the animal look?', 'Is it bigger than 5 MB?', 'Are there other apps that do it?'], '“The others do it as well” has never been a good reason, not even in kindergarten.'),
        note(
          'The line that somebody typed',
          'In 2015 it came out that a big car maker had built a trick into the software of its diesel engines. It recognized from the steering wheel, the speed and the time that the car was standing on a **test stand**. Then it switched on the full exhaust cleaning. On the street it switched it off. That was in 11 million cars.',
          raw('txt', `if (lookslikeATest()) cleaning = FULL;
else                  cleaning = LOW;`),
          'It cost the company over 30 billion dollars. And several people went to prison, among them an **engineer**. He was no boss. “I only did what I was told” did not help him.',
          key('Somebody typed that line. One day it could be you who is supposed to type it.'),
        ),
        pick('What is the most important thing in this story for you as a programmer?', ['You are responsible for what you build, even if somebody ordered it', 'You must not write software for cars', 'Diesel is bad', 'Only bosses are punished'], 'An order explains what you did. It does not excuse it.'),
        note(
          'Three pairs of glasses',
          'Philosophers have been arguing for 2,500 years about how to find out what is right. Three answers have survived. You do not have to choose one. Put them on **one after the other**, and you will see something different each time.',
          table(['Glasses', 'They ask', 'Weak point'], ['**Results**', 'Who is better off afterwards, who is worse off?', 'the few pay for the many'], ['**Duties**', 'Would I want everybody to do that? Am I using people as a tool?', 'rules can be stubborn'], ['**Character**', 'What would somebody do whom I respect?', 'depends on whom you respect']),
        ),
        match('Which glasses is it?', { '“It helps 10,000 people and disturbs three”': 'results', '“You do not lie. Not even for a good purpose”': 'duties', '“What would my grandmother say about it?”': 'character' }, 'If all three say no, it is a no. If they disagree, you have found a real problem, and you should talk to somebody.'),
        note(
          'When it is difficult',
          steps('What are the **facts**? What do I only suspect?', '**Who** is affected? Also those who are not in the room', 'What can I do? Mostly there are **more than two** ways', 'Put on the three glasses', 'The newspaper test: would I be fine with it on the front page, with my name?', 'Decide, say why, and look later at what came of it'),
          'Step two is the one that is forgotten most often. The customer sits at the table, the users do not.',
        ),
        order('You are supposed to build something that feels wrong. How do you think it through?', ['Clarify the facts', 'Ask who is affected', 'Look for more ways than yes and no', 'Test them with the glasses', 'Decide and give your reasons'], 'With “the facts” half of the problems disappear, because it was a misunderstanding.'),
        pick('The boss: “Send the location of our users to an advertising company. It says so on page 14 of the terms.” What does the newspaper test say?', ['“App secretly sells where you sleep”: I would not want to be named in that', 'Page 14 is enough', 'Newspapers are not read anymore', 'It says nothing'], 'If something only works as long as nobody notices it, you already have your answer.'),
        sort('Allowed? Right?', { 'Allowed, but not right': ['Raising the price for people with expensive phones, without telling them', 'Making it hard to delete an account'], 'Neither': ['Reading the private messages of users for fun', 'Selling stolen data'] }, 'In some countries the first two are already forbidden. The law follows when enough people are angry.'),
      ],
      ['Allowed and right are two different questions.', 'You are responsible for what you build, even on orders.', 'Results, duties, character: three pairs of glasses.', 'Always ask who is affected and not in the room.', 'The newspaper test: with my name on the front page?'],
      [
        pick('“There is no law against it.” What does that tell you?', ['Only that it is not forbidden yet', 'That it is right', 'That everybody does it', 'That it is safe'], 'The law is always late.'),
        pick('What do the glasses “duties” ask?', ['Would I want everybody to do that?', 'Who earns the most?', 'What would my idol do?', 'What does it cost?'], 'And: am I using a person only as a tool?'),
      ],
    ),

    lesson(
      'The rules of the profession',
      'use a code of ethics when somebody asks you for something that is not okay',
      [
        note(
          'Why there is such a thing',
          'Doctors have an oath, lawyers and accountants have a code, and if they break it they lose their license. In IT there is no license. Anybody may write the software for a hospital, after a course of six weeks. That is why the profession wrote down rules for itself.',
          list('**ACM**, the oldest and largest association of computer people, revised its code in 2018', 'Together with the **IEEE** Computer Society there is one especially for software engineers', 'The **Philippine Computer Society** has one, too'),
          'They all say roughly the same. That is a good sign.',
        ),
        note(
          'The short version',
          table(['Principle', 'In everyday life'], ['Serve people', 'the public comes first, then the customer, then your boss, then you'], ['Do no harm', 'also not by looking away'], ['Be honest', 'about risks, dates, and what you cannot do'], ['Be fair', 'who is left out by it?'], ['Respect the work of others', 'licenses, sources, credit'], ['Respect privacy', 'collect little, protect it well'], ['Keep secrets', 'what you see as an administrator stays with you']),
          key('The public first. If the wish of the customer harms the public, the public wins.'),
        ),
        order('Whose interest comes first? According to the codes.', ['The public', 'The customer and the employer', 'Yourself'], 'That sounds noble. In practice it is a protection for you: it is not you who is difficult, it is the rule of your profession.'),
        pick('A customer wants the smoke alarm app to be released on Friday. You know that it fails in one out of ten cases. What does the code say?', ['Say it clearly, and do not release it like that', 'The customer is king', 'Release it, and repair it later', 'Say nothing, and hope'], 'Safety of people beats dates. Always.'),
        note(
          'Saying “I cannot do that”',
          'One principle surprises many: **only take on what you are able to do.** Or say honestly that you still have to learn it. Somebody who has never worked with payments should not build the payment system for a clinic alone, at night, for the first time.',
          said(`**Not:** “No problem, sir!”
**But:** “I have not done payments yet. I suggest that we use a service that has been tested, and that Carla, who has done it three times, looks at my work. That takes a week longer.”`),
          'This does not make you look weak. The one who has said “no problem” looks weak in March.',
        ),
        pick('You are asked if you can encrypt the data yourself, “with something clever”. You have never done it. What is professional?', ['Say so, and suggest a proven library', 'Invent something', 'Say yes, and ask the internet tonight', 'Refuse to work'], 'Even experts do not invent their own encryption. You will learn why in Information Assurance.'),
        note(
          'What you see stays with you',
          'As an administrator you can read everything: salaries, sick notes, the chat of the boss. You **can**. That does not mean that you may. Somebody who tells at lunch what he has seen in the database is finished in this profession, and rightly so.',
          list('Look only at what you need for the task', 'Do not talk about it, not even “without names”. Everybody can guess', 'Test with invented data, not with a copy of the real customers', 'If you leave the company, you take nothing with you'),
        ),
        sort('Okay for an administrator?', { Okay: ['Reading the log to find an error', 'Resetting a password after checking who is asking'], 'Not okay': ['Looking up what the new colleague earns', 'Copying the customer list to your own USB stick, just in case', 'Reading the mail of a friend because he asked nicely in the canteen'] }, 'For the last one there is a procedure. If there is none, make one.'),
        match('Which principle helps?', { 'You find a copied photo in your own project': 'respect the work of others', 'The form asks for the religion, nobody knows why': 'respect privacy', 'The project will be two weeks late': 'be honest', 'You find a dangerous error in a system that is not yours': 'do no harm' }, 'With the last one: do not exploit it, do not post it. Tell them, and give them time to repair it. More about that in class 7.'),
        pick('Your colleague was sick, and you finished his module. In the meeting the boss praises only you. What do you do?', ['Say what part of it was his', 'Say thank you', 'Nothing, he was not there', 'Ask for a raise'], 'It costs one sentence. And he will never forget it.'),
      ],
      ['The public comes before the customer, the customer before you.', 'Only take on what you can do, or say that you have to learn it.', 'What you see as an administrator stays with you.', 'Honest about risks, dates and mistakes.', 'Give credit.'],
      [
        pick('Which interest comes first in the codes of ACM and IEEE?', ['That of the public', 'That of the boss', 'That of the customer', 'Your own'], 'Then customer and employer, and you at the end.'),
        pick('An administrator may read all mails. May he?', ['He can, but he may only do it if a task demands it', 'Yes, always', 'Yes, on weekends', 'Only those of the interns'], 'Being able to and being allowed to are two things.'),
      ],
    ),

    lesson(
      'When software hurts people',
      'learn from four famous failures, without having to repeat them',
      [
        note(
          'The machine that was always right',
          'Therac-25 was a machine for treating cancer with radiation. Between 1985 and 1987 at least six patients got a massive overdose, up to a hundred times too much. Several of them died.',
          'The models before it had **locks made of metal**: if something was wrong, the beam simply could not go on. In the new one they were left out. The software had always worked, hadn’t it? In truth it had always had the bug. The metal had only covered it up.',
          'If an experienced nurse corrected an entry very quickly, within eight seconds, two parts of the program got in each other’s way. You know that from Platform Technologies: a **race condition**. On the screen it said:',
          raw('txt', `MALFUNCTION 54`),
          'Nothing else. Such messages came up to 40 times a day. So one learned to press P for “proceed”.',
        ),
        pick('Which decision was the worst?', ['To leave out the locks and trust the software alone', 'To use a screen', 'To hire nurses', 'To give the machine a number'], 'With dangerous machines you need a second line of defense that does not depend on the first one.'),
        note(
          'And then?',
          'The hospitals called the manufacturer. The answer: “It is **impossible** that the machine gives an overdose.” It took over a year and more accidents until somebody believed them. A physicist and a nurse sat in front of the machine for hours, until they could repeat the error.',
          table(['What went wrong', 'What to do instead'], ['one person wrote the code, nobody checked it', 'review by others'], ['“MALFUNCTION 54”', 'say what happened, and what to do now'], ['40 false alarms a day', 'only alarm if it matters'], ['“impossible”', 'take every report seriously, and look']),
        ),
        match('What do you learn from it?', { 'MALFUNCTION 54': 'error messages for people', 'No locks anymore': 'a second line of defense', '“Impossible”': 'believe reports', 'One programmer, no review': 'four eyes see more' }, 'Each of these costs little. All of them were missing.'),
        note(
          'The computer says you are a thief',
          'In Great Britain, small post offices are run by independent people. From 1999 on they got a new accounting system called Horizon. Suddenly money was missing in the evening. 2,000 pounds. 10,000. The system said so.',
          'They called for help and were told: “You are the only one with this problem.” That was a lie. More than **900 people** were convicted for theft and fraud. Some went to prison, many lost their house, their marriage, their name. And the error was in the software.',
          'It took 20 years. Only in 2019 did a court find that the system had bugs. In 2024, after a TV series had made the whole country angry, parliament made a law of its own to lift the convictions.',
        ),
        pick('What was the core of this injustice?', ['People believed the computer more than hundreds of humans', 'The post office was too small', 'The computers were too slow', 'There was no internet'], 'In court it was assumed that a computer works correctly unless proven otherwise. How should a shopkeeper prove that, without seeing the code?'),
        note(
          'Two that were only expensive',
          table(['What', 'Why'], ['**Mars Climate Orbiter**, 1999. A probe for 125 million dollars burns up at Mars', 'one team calculated in pounds, the other in newtons. Nobody had written the unit next to the number'], ['**Knight Capital**, 2012. A stock trader loses 440 million dollars in 45 minutes', 'new code was copied to seven of eight servers. The eighth one still ran an old, forgotten program']),
          'Units next to numbers. Installing done by a script, not by hand. You will hear both again.',
        ),
        sort('Which rule would have helped?', { 'Units and names': ['A number without a unit is passed on to another team'], 'Automatic releases': ['On one of eight servers the old version was still running'], 'Listen to users': ['“You are the only one with this problem”', '“That is impossible”'] }, 'Rules in our profession are written in the language of accidents.'),
        note(
          'What you take with you',
          list('**Mistakes happen.** The question is what happens then', 'If something is dangerous, one protection is never enough', 'When somebody says “your program is wrong”, the first answer is: “Show me.”', 'Your program has to be able to show how it arrived at a number', 'If people can lose their freedom, health or money because of it, there has to be a person who decides'),
          key('The most dangerous sentence in our profession: “That cannot be.”'),
        ),
        pick('A teacher writes: “Your system calculated my students’ grades wrong.” You are sure that it is right. What do you write back?', ['“Can you send me an example? I will look at it today.”', '“That cannot be.”', '“You are the only one.”', '“Please read the manual.”'], 'In nine out of ten cases it is a misunderstanding. The tenth is the one that matters.'),
        order('A serious error is reported. What do you do?', ['Take it seriously, and note down exactly what happened', 'Stop the damage: switch off or warn', 'Repeat the error', 'Repair it and add a test', 'Tell everybody who was affected'], 'Repairing comes only third or fourth. First nobody else may be harmed.'),
      ],
      ['Therac-25: no second protection, bad messages, nobody listened.', 'Horizon: over 900 people convicted because a computer was believed more than them.', 'Numbers need units, releases need a script.', 'The answer to “it is wrong” is “show me”.', 'First stop the damage, then repair.'],
      [
        pick('What kind of bug did the Therac-25 have?', ['A race condition', 'A spelling mistake', 'A virus', 'Too little memory'], 'Two parts of the program at the same time, when somebody typed quickly.'),
        pick('What was the Horizon scandal?', ['Faulty accounting software led to hundreds of wrong convictions', 'A stolen satellite', 'A phone that caught fire', 'A hacked election'], 'And those responsible had known about the errors.'),
        pick('Why did the Mars Climate Orbiter get lost?', ['Two teams used different units', 'A hacker', 'No fuel', 'A wrong password'], 'Pounds and newtons. Write the unit into the name: `thrustNewton`.'),
      ],
    ),

    lesson(
      'Whose work is it?',
      'say what is protected by copyright, for how long, and who owns what you write',
      [
        note(
          'It happens by itself',
          'You write a poem on a napkin. At this moment it is protected. No form, no fee, no © needed. That is **copyright**, in the Philippines the law RA 8293, the Intellectual Property Code. Computer programs belong to it as well, as well as photos, music, texts, drawings.',
          'It lasts for your whole life **plus 50 years**. So your grandchildren may argue about your first calculator.',
          table(['Protected', 'Not protected'], ['the text, the picture, the code', 'the **idea** behind it'], ['your arrangement and selection', 'facts, news of the day'], ['', 'laws and court decisions']),
          key('Copyright protects how you said it, not what you thought.'),
        ),
        sort('Protected by copyright?', { Protected: ['The source code of an app', 'A photo of the Mayon volcano', 'A drawing on a napkin'], 'Not protected': ['The idea of an app for jeepney routes', 'The fact that Mayon is 2,463 m high', 'The text of a law'] }, 'The volcano belongs to nobody, the photo to the one who pressed the button.'),
        pick('Your classmate has the same idea for a capstone and builds it completely by himself. Has he violated your copyright?', ['No, ideas are free', 'Yes, it was your idea', 'Yes, if you told him first', 'Only if it is better'], 'Annoying, but good for the world. Otherwise there would be only one note app.'),
        note(
          'Who owns what you program?',
          'This question costs people a lot of money, because nobody asks it in time.',
          table(['Situation', 'Copyright belongs to'], ['at home, for yourself', 'you'], ['as an employee, it is your **job**', 'the company'], ['as an employee, but it has nothing to do with your job', 'you'], ['as a freelancer, for a customer', '**you**, unless the contract says something else'], ['several people together', 'all of them together']),
          'The fourth line surprises everybody. The customer pays, gets the copy and may use it. But the **rights** stay with the one who created it, unless they are transferred **in writing**. So it belongs into the contract, for both sides.',
          careful('An overview, not legal advice. For real cases: the Intellectual Property Office, IPOPHL, gives information for free.'),
        ),
        pick('You build a website for a bakery as a freelancer. There is nothing about rights in the chat. Who owns the copyright of the code?', ['You. The bakery owns its copy', 'The bakery, it paid', 'Nobody', 'The web host'], 'That is why honest freelancers write it down: “After full payment, all rights go to the customer.”'),
        match('Who owns it?', { 'Payroll program, written at work as part of the job': 'the employer', 'Your game, written on weekends on your own laptop': 'you', 'Your group’s capstone': 'the group together', 'Freelance work with “all rights go to the customer” in the contract': 'the customer' }, 'For the capstone, also look into the rules of your school. Some have some of their own.'),
        note(
          'What you may use anyway',
          'The law knows **fair use**: small parts for criticism, teaching, research, news. Four questions are asked:',
          steps('What for? Teaching or business?', 'What kind of work is it?', 'How much of it, compared with the whole?', 'Does it take business away from the owner?'),
          'A quote with its source in your paper: fine. The complete book as a PDF in the group chat: no, not even if it says “for educational purposes only”. That sentence is not a magic spell.',
        ),
        pick('Somebody uploads a whole movie with the sentence “No copyright infringement intended”. What does that change?', ['Nothing', 'It is allowed now', 'Only the first ten minutes are allowed', 'The studio has to say thank you'], 'It is like “no burglary intended”, with the TV under your arm.'),
        note(
          'The relatives of copyright',
          table(['Right', 'Protects', 'How long'], ['**Copyright**', 'works', 'life + 50 years, by itself'], ['**Patent**', 'inventions', '20 years, has to be applied for'], ['**Trademark**', 'names and logos', '10 years, can be renewed again and again'], ['**Trade secret**', 'recipes, algorithms', 'as long as you keep it secret']),
          'In the Philippines, a computer program **as such** cannot be patented. An invention that uses a program possibly can. In the USA the rules are looser, and the lawyers richer.',
        ),
        match('Which right fits?', { 'The name and the logo of a fast food chain': 'trademark', 'The text of a novel': 'copyright', 'A new kind of battery': 'patent', 'The secret recipe of Lola’s bagoong': 'trade secret' }, 'A single phone has all four of them.'),
        note(
          'Plagiarism is something else',
          'Copyright is about **rights**. Plagiarism is about **honesty**: you pretend that something is yours. You can plagiarize a text from 1850 without breaking a law. It still gets you thrown out of the subject.',
          list('Name your source, for code as well: a comment with the link is enough', 'Copy only what you understand', 'Your own words are not “every third word replaced”'),
        ),
        pick('You take 20 lines from a forum for your lab. What is right?', ['A comment with the source, and be able to explain each line', 'Rename the variables, then it is yours', 'Nothing, the internet is free', 'Delete the comments in it'], 'Renaming makes it worse: now it looks like intent.'),
      ],
      ['Copyright arises by itself, and lasts life plus 50 years.', 'It protects the form, not the idea.', 'Employee: the company. Freelancer: you, unless the contract says otherwise.', 'Fair use has limits, and no magic sentences.', 'Plagiarism is about honesty, not only about law.'],
      [
        pick('When does copyright begin?', ['When the work is created', 'With registration', 'With the © sign', 'With publication'], 'On the napkin.'),
        pick('Which one is not protected by copyright?', ['An idea', 'A photo', 'A song', 'Source code'], 'Only what has taken a form.'),
        pick('How long does a patent last?', ['20 years', '50 years after death', '10 years, renewable', 'Forever'], 'In return the invention is published, and then everybody may use it.'),
      ],
    ),

    lesson(
      'Free, but with rules',
      'choose a license for your own code, and use that of others correctly',
      [
        note(
          'No license means: hands off',
          'You find great code on GitHub, but there is no license. May you use it? **No.** You may look at it. Everything else belongs to its author. “It is public” does not mean “it is free”. The painting in the museum is public as well.',
          'A **license** is a permission: you may use my work, under these conditions. **Open source** means: you may read it, use it, change it and pass it on.',
        ),
        pick('A project on GitHub has no LICENSE file. What may you do with the code in your paid app?', ['Nothing, unless you ask the author', 'Everything, it is public', 'Use half of it', 'Use it if you mention the name'], 'Write to him. Mostly he has only forgotten it and is happy.'),
        note(
          'Two families',
          table(['', 'Permissive', 'Copyleft'], ['Names', 'MIT, BSD, Apache 2.0', 'GPL, AGPL'], ['You may', 'nearly everything, also in closed programs', 'everything, but whoever passes on a changed version has to give the source code as well, under the same license'], ['You must', 'keep the name and the text of the license', 'share your changes'], ['Idea', '“Take it, and good luck.”', '“Free stays free.”']),
          'Neither one is better. They want different things. MIT wants that as many as possible use it. GPL wants that nobody locks it in.',
          key('In every open license: the name of the author stays in it.'),
        ),
        sort('Which family?', { Permissive: ['MIT', 'Apache 2.0', 'BSD'], Copyleft: ['GPL', 'AGPL'] }, 'React is MIT. Linux is GPL. Both have conquered the world.'),
        pick('You build a closed program and want to put a GPL library into it and sell it. What is the problem?', ['You would have to give the buyers the source code of the whole program', 'GPL forbids earning money', 'There is none', 'GPL only works on Linux'], 'You may sell GPL software. But the buyer gets the source code, and may pass it on. Read the license **before** you build it in.'),
        note(
          'Special cases',
          table(['License', 'What is special'], ['**LGPL**', 'you may use the library in a closed program, only changes to the library itself have to be open'], ['**AGPL**', 'counts also if people only use it over the internet, on your server'], ['**Apache 2.0**', 'like MIT, plus a promise about patents'], ['**Creative Commons**', 'for texts, pictures, music. Not for code']),
          'Creative Commons is a construction kit: **BY** name the author, **SA** share alike, **NC** not for business, **ND** no changes. So CC BY-NC means: with a name, but not for money.',
        ),
        match('What does it say?', { 'CC BY': 'only name the author', 'CC BY-NC': 'not for business', 'CC BY-ND': 'do not change it', 'CC BY-SA': 'pass it on under the same license' }, 'And CC0 means: do whatever you like, it is a present.'),
        pick('You need a picture for the website of a shop. Which one may you take?', ['One with CC BY, and you name the photographer', 'One with CC BY-NC', 'Any one from the image search', 'One from the website of the competitor'], 'A shop is business, so NC is out. And the image search is a search engine, not a shelf.'),
        note(
          'Your own project',
          'You put your capstone on GitHub. Three questions:',
          flow(['start', 'Should others be allowed to use it?'], ['ask', 'No? Then no license, and say so'], ['ask', 'Yes, and it does not matter what for? MIT'], ['ask', 'Yes, but it must stay open? GPL'], ['do', 'Put the text into a file LICENSE'], ['do', 'Check the licenses of everything you use']),
          'With a group: everybody has to agree, because it belongs to all of you.',
        ),
        note(
          'The iceberg below you',
          'Your small web app uses 12 libraries. They use others, and those again others. In the end there are 900. A program can list them, and it should: once because of the **licenses**, and once because of the **holes**.',
          'In 2021 a hole was found in a small logging library called Log4j that sat inside of half the internet. Many companies searched for weeks only to find out **whether** they were using it at all.',
          list('Take fewer libraries. For three lines of code you do not need one', 'Look at when it was last maintained, and by how many people', 'Many of them are maintained by **one** person, in their free time, for free. Say thank you now and then. Or help'),
        ),
        order('You want to use a library. What do you check?', ['Do I really need it?', 'Is it still maintained?', 'Does the license fit my project?', 'Install it, and write it down in the list'], 'Three minutes now, or three weeks later.'),
        pick('Which sentence about open source is right?', ['It can also cost money and be used for business', 'It is always free of charge', 'It has no rules', 'It is less safe than closed software'], 'Free as in freedom, not as in free lunch.'),
      ],
      ['No license: you may not use it.', 'Permissive (MIT, Apache): nearly everything, keep the name.', 'Copyleft (GPL): whoever passes it on also gives the source.', 'Creative Commons for pictures and texts: BY, SA, NC, ND.', 'Check the license before you build something in.'],
      [
        pick('What does the GPL demand if you pass on a changed program?', ['The source code under the same license', 'A fee', 'Nothing', 'A registration'], 'Free stays free.'),
        pick('Which license is the usual choice for “do what you want, but keep my name”?', ['MIT', 'GPL', 'CC BY-ND', 'No license'], 'Short enough to really read it. Do it once.'),
        pick('A photo is under CC BY-NC. May the canteen use it on its paid menu?', ['No, that is business', 'Yes, with a name', 'Yes, always', 'Only on Fridays'], 'NC: non-commercial.'),
      ],
    ),

    lesson(
      'Data privacy, from the other side',
      'build an app that respects the Data Privacy Act from the first day',
      [
        note(
          'Now it is you who collects',
          'In Living in the IT Era you were the one whose data was collected. Now you switch sides. As soon as your app stores a name, RA 10173 applies to you. Also for a school project with real people. Also if it is free.',
          table(['Word', 'Who that is'], ['**Data subject**', 'the person whom the data is about'], ['**Controller**', 'who decides what is collected and why: your customer, or you'], ['**Processor**', 'who does it on orders: the hosting company, or you as a freelancer'], ['**DPO**', 'data protection officer: the person who takes care of it. Every controller needs one']),
        ),
        match('Who is who?', { 'The clinic that wants the app': 'controller', 'The company on whose servers it runs': 'processor', 'The patient': 'data subject', 'The person to whom complaints are sent': 'data protection officer' }, 'If you build it for the clinic and also run it, you are a processor. Put into the contract what you may do and what not.'),
        note(
          'You need a reason',
          'You may not simply collect. There has to be a **lawful reason**, for example:',
          list('The person agreed: freely, informed, for this **specific** purpose', 'It is necessary for a contract: without an address no parcel', 'A law demands it: invoices for the tax office', 'It is about life or health in an emergency'),
          'Consent has to be **real**. A box that is already ticked is none. Nor is “if you continue to breathe, you agree”. And: whoever can say yes has to be able to take it back later, just as easily.',
        ),
        pick('Which consent is valid?', ['An empty box: “Yes, send me news once a month”', 'A ticked box: “I agree to everything”', 'A sentence on page 14', '“By opening this page you agree”'], 'Freely, informed, specific. And written down when and for what.'),
        note(
          'Think before you build',
          'It is called **privacy by design**. Go through your data model, field by field, and ask three questions:',
          table(['Field', 'What for? How long?', 'Who sees it?'], ['name', 'to address her, until she leaves', 'staff'], ['phone', 'reminder of the date, until she leaves', 'system'], ['date of birth', 'dose of the medicine, 10 years by law', 'doctor'], ['religion', '??', '**out**'], ['photo of the ID', '?? Look at it once, do not store it', '**out**']),
          'What has no answer flies out. What you do not have cannot be stolen.',
          key('Collect as if you had to explain each field to the person. One day you will have to.'),
        ),
        sort('An app for ordering food. Which field is justified?', { Justified: ['Address for the delivery', 'Phone number, for the rider', 'Allergies, if she wants to tell them'], 'Out with it': ['Civil status', 'Mother’s maiden name', 'Permanent location, also at night'] }, 'Allergies are health data. So optional, only for the kitchen, and well protected.'),
        note(
          'Protection, in layers',
          table(['Layer', 'Examples'], ['**Technical**', 'encryption, hashed passwords, updates, backups'], ['**Organizational**', 'who may see what, training, a contract with the host'], ['**Physical**', 'a locked room, no slip with the password on the screen']),
          'The biggest leaks do not come from genius hackers. They come from a list that was sent to the wrong address, and from a database without a password. In 2016 the data of about 55 million Filipino voters was on the internet, because a website had not been protected well enough.',
        ),
        pick('For testing you need 1,000 customers. Where do you get them from?', ['From a generator for invented people', 'A copy of the real database', 'The phone book', 'Your contacts'], 'Test systems are badly protected, and everybody has access. Real data has no business there.'),
        note(
          'When it happens anyway',
          'A laptop is stolen, a link was public. Now the clock is running.',
          steps('Stop the leak, but do not delete the traces', 'Find out: what data, how many people, since when', 'Can it really harm people? Then report it to the National Privacy Commission **and** to the people concerned within **72 hours**', 'Tell them what they can do now: change the password, watch their account', 'Afterwards: why was it possible, and what changes?'),
          careful('Whoever **conceals** a leak of sensitive data commits a crime of its own, with up to five years in prison. The leak can happen to anybody. The silence is a decision.'),
        ),
        order('Customer data was openly on the internet. In which order?', ['Close the hole and save the logs', 'Find out what and whom it concerns', 'Report it within 72 hours', 'Repair the cause for good'], 'If you delete the server in panic, nobody knows afterwards who was affected. Then you have to assume: everybody.'),
        pick('A customer demands: “Delete my account and everything about me.” Your database has no function for that. Who has a problem?', ['You. That right should have been planned in', 'She', 'Nobody, it is not possible', 'The database company'], 'Export, correct, delete: put these three buttons on the list on the first day.'),
        value('Your app stores 14 fields per person. For 5 of them nobody knows what they are good for, 2 could be calculated. How many remain?', 7, 'Half. The form becomes shorter, and more people fill it in.'),
      ],
      ['Controller decides, processor carries out, both are responsible.', 'Every collection needs a lawful reason. Consent must be real.', 'What for, how long, who sees it? Without an answer the field goes.', 'Never test with real data.', '72 hours to report. Concealing is a crime of its own.'],
      [leak, leak, pick('What is privacy by design?', ['Protection is planned in from the beginning', 'A nice privacy page', 'A design tool', 'A dark mode'], 'Not glued on at the end.'), pick('Which consent does not count?', ['A box that is already ticked', 'A signature', 'A click on “Yes, I want that”', 'A yes on paper'], 'Silence and preset ticks are no consent.')],
    ),

    lesson(
      'Where the crime begins',
      'work with other people’s systems without ending up in court',
      [
        note(
          'A few letters away',
          'The tools of an administrator and those of a burglar are the same. The difference is **permission**. The Cybercrime Prevention Act, RA 10175, does not ask how skilled you are, or if you meant well. It asks: were you allowed to?',
          table(['Offense', 'For example'], ['**Illegal access**', 'logging in with a password that you guessed'], ['**Illegal interception**', 'reading along in the Wi-Fi of the café'], ['**Data interference**', 'changing or deleting data, also your own grade'], ['**System interference**', 'flooding a server until it stops'], ['**Misuse of devices**', 'making or selling tools **for** such purposes'], ['**Cybersquatting**', 'registering the name of a company to extort it or mislead people']),
          'And who **helps** is punished as well. So is the attempt.',
        ),
        match('Which offense?', { 'You read the traffic of others in the Wi-Fi': 'illegal interception', 'You change 2.0 into 4.0 in the grading system': 'data interference', 'You log in as your roommate': 'illegal access', 'You register the name of a famous brand to sell it to them': 'cybersquatting' }, 'With the grade it is actually two: getting in, and changing.'),
        note(
          '“I only wanted to help”',
          'You notice that in the school portal you can see the grades of others if you change the number in the address. What now?',
          table(['Do', 'Do not'], ['stop as soon as you are sure', 'look at 500 more, to be sure'], ['write down how you noticed it', 'download the data “as proof”'], ['tell the owner, confidentially', 'post it, with a laughing emoji'], ['give them time to repair it, often 90 days', 'demand money for your silence. That is extortion']),
          'This is called **responsible disclosure**. Some companies have a program for it, with rules and rewards: a **bug bounty**. There it says exactly what you may test. Outside of that you may not.',
          key('Testing needs permission **in writing**, before you begin: what, when, how, by whom.'),
        ),
        order('You find a hole in the website of a store by accident.', ['Stop, do not look any further', 'Write down how it happened', 'Tell the store confidentially', 'Give them time', 'Only talk about it when it is repaired'], 'If nobody answers, CERT-PH, the national team for computer emergencies, can pass it on.'),
        pick('A friend: “Can you test if my ex’s account is safe?” What do you say?', ['No. That account does not belong to him, and he cannot give permission', 'Sure', 'Only if he pays', 'Only the password, not the messages'], 'Only the owner can allow it. And the owner is not he.'),
        note(
          'Automatic collecting',
          'With a small program you can copy 100,000 pages from other websites. **Scraping.** Allowed? It depends:',
          table(['Question', 'Problem if'], ['What do the terms of use say?', 'it is forbidden there'], ['What does robots.txt say?', 'you ignore it'], ['Is it personal data?', 'yes: Data Privacy Act'], ['Is it protected work?', 'yes: copyright'], ['How often do you ask?', 'you bring the server down: system interference']),
          'If there is an official interface, an API, take it. If not, ask. An email costs less than a lawyer.',
        ),
        sort('Fine or not?', { Fine: ['Reading public weather data over an official API', 'Testing your own app for holes', 'Using a bug bounty program within its rules'], 'Not fine': ['Trying a leaked list of passwords on real accounts', 'Copying the profiles of 50,000 people', 'Testing the school network “to help them”, without asking'] }, 'With the last one your intention is good. It is still access without permission.'),
        note(
          'Backdoors and revenge',
          'A programmer has not been paid. In the program there is a secret line: if I do not log in for 30 days, it deletes everything. When the customer does not pay, he lets it happen. Who goes to court? **He.** Destroying data is a crime, even if you are owed money.',
          raw('js', `// Do not do this. Not even as a joke.
if (daysSince(lastPayment) > 30) deleteEverything();`),
          'What you may do: agree on it beforehand. “Until the last payment, the program runs on my server.” Then you can stop the service, without destroying anything. For the rest there is the small claims court: up to one million pesos, without a lawyer.',
        ),
        pick('A customer does not pay. What is allowed?', ['Send a written reminder, then small claims court', 'Delete his database', 'Publish his password', 'Lock his customers out with a secret line'], 'You are right about the money. Do not lose that by doing something wrong yourself.'),
        pick('You are to write a program that sends messages to 40,000 bought phone numbers. What is wrong with it?', ['The people never agreed. That violates the Data Privacy Act', 'The number is too small', 'Nothing, he has bought them', 'It needs a better design'], 'Whoever sold them had no right to. Whoever uses them has none either. And whoever builds the program helps.'),
      ],
      ['The difference between a tester and a burglar is written permission.', 'Helping and trying are punishable as well.', 'Found a hole: stop, tell them confidentially, give them time.', 'Only the owner can allow a test.', 'Never build in a revenge. Agree beforehand, then small claims court.'],
      [
        pick('What do you need before you test somebody else’s system?', ['Written permission of the owner', 'A fast computer', 'A good intention', 'A certificate'], 'What, when, how, by whom.'),
        pick('What is responsible disclosure?', ['Telling the owner confidentially and giving time to repair', 'Posting it at once', 'Selling the hole', 'Keeping it to yourself'], 'So that it is closed before the wrong ones know it.'),
      ],
    ),

    lesson(
      'Signed with a click',
      'say when an electronic document counts, and what an online shop has to tell its customers',
      [
        note(
          'A law in six weeks',
          'In May 2000 the ILOVEYOU virus spread from Manila around the world. In June 2000 the **Electronic Commerce Act**, RA 8792, was signed. It made hacking a crime, and it said something that seems obvious today:',
          key('A document is not less valid only because it is electronic.'),
          'Before that, a contract by email was a gray area. A judge could say: this is not a paper, so it is nothing.',
        ),
        pick('You agree on a price by email. Can that be a valid contract?', ['Yes, electronic messages count like written ones', 'No, only paper', 'Only with a fax', 'Only among companies'], 'So be careful what you confirm with “OK”.'),
        note(
          'What makes a signature',
          'A signature has to show two things: **who** it was, and that they **wanted** it. Afterwards nobody may have changed the text.',
          table(['Kind', 'How strong'], ['name under a mail', 'weak: anybody can type that'], ['a picture of your signature', 'weak: can be copied'], ['a click after signing in, with a log', 'medium: who, when, from where'], ['**digital signature** with a certificate', 'strong: mathematically checked']),
          'A digital signature works like a seal. The document is calculated into a short number, and it is locked with your secret key. If somebody changes a single comma, it does not fit anymore. How that works comes in Information Assurance.',
          graph([['a', 'Document', 0, 0], ['b', 'Fingerprint', 0, 1], ['c', 'Your secret key', 1, 1, 'gold'], ['d', 'Signature', 0, 2, 'blue'], ['e', 'Anybody can check it', 0, 3]], [['a', 'b'], ['b', 'd'], ['c', 'd'], ['d', 'e']]),
        ),
        sort('What does it prove well, what badly?', { 'Good proof': ['A digital signature with a certificate', 'A click after signing in, with time and account in the log'], 'Bad proof': ['A name typed under a mail', 'A screenshot of a chat'] }, 'Bad proof is still better than none. In court, it is about the whole picture.'),
        pick('What does a digital signature prove that a scanned signature does not?', ['That the document has not been changed since', 'That it is beautiful', 'That it is on paper', 'That it was cheap'], 'The scanned one can be glued under any text.'),
        note(
          'Building so that it counts',
          'If your program closes contracts, it has to be able to prove later what happened:',
          raw('json', `{
  "who": "user 4711",
  "what": "terms, version 3 of 2026-05-01",
  "when": "2026-06-12T14:03:22+08:00",
  "how": "button 'I agree and pay 1,200 pesos'",
  "document": "sha256: 9f2c…"
}`),
          list('**Which version** of the terms? Keep the old ones', 'The button says what happens: “Pay 1,200 pesos”, not “Continue”', 'Send a confirmation that can be saved'),
        ),
        match('What for is it stored?', { 'version of the terms': 'to know what was agreed to', 'time with time zone': 'to know if it was before the deadline', 'sha256 of the document': 'to show that nothing was changed', 'text of the button': 'to show that it was clear' }, 'You do not need this for years. And then on one single afternoon, very much.'),
        note(
          'Selling online',
          'Since December 2023 there is the **Internet Transactions Act**, RA 11967. It applies to everybody who sells to people in the Philippines over the internet. What that means for your shop:',
          list('Say **who** you are: name, address, contact', 'The price is the whole price, with everything', 'Describe it correctly, with real photos', 'Issue receipts, on paper or electronic', 'Have a way for complaints, and answer', 'What is broken is repaired, exchanged or refunded'),
          'A platform cannot always say “that was only the seller” anymore. If it does nothing after a warning, it can be liable as well.',
        ),
        pick('Your shop says: “No return, no exchange.” The customer gets a broken fan. What applies?', ['For defective goods the sign does not help, she has rights', 'The sign decides', 'She has to buy a new one', 'Only half of the price'], 'The DTI has been repeating that for decades. Do not even program that sentence.'),
        note(
          'Dark corners of a checkout',
          'All of these have been seen, some of them are already forbidden in other countries:',
          table(['Trick', 'Honest version'], ['insurance is already ticked', 'an empty box'], ['“Only 1 left!”, always', 'the real number'], ['shipping appears in the last step', 'the total from the beginning'], ['cancel only by phone, 9 to 11', 'cancel as easily as you signed up']),
          'You are the one who types the tick. You can also leave it out.',
        ),
        pick('The boss wants the travel insurance to be ticked already, “it brings 8% more”. What do you suggest?', ['An empty box with one honest sentence about what it is good for', 'Make the tick smaller', 'Hide the box', 'Tick it twice'], 'Whoever has been tricked once does not come back. That is a number, too: calculate it for him.'),
        order('A clean purchase.', ['Show the total with everything', 'Show the terms, can be read and saved', 'A button that says what it does', 'Confirmation by mail', 'Receipt'], 'None of the steps is difficult. Together they are trust.'),
      ],
      ['RA 8792: electronic documents and signatures count.', 'A signature shows who, that they wanted it, and that nothing was changed.', 'Store who, what version, when, how.', 'RA 11967: say who you are, the whole price, a way for complaints.', 'The button says what happens.'],
      [
        pick('What did the E-Commerce Act of 2000 make clear?', ['Electronic documents are recognized by law', 'Online shops are tax free', 'Paper is forbidden', 'Emails are secret'], 'And hacking became punishable, six weeks after ILOVEYOU.'),
        pick('What should stand on the button that costs money?', ['“Pay 1,200 pesos”', '“Continue”', '“OK”', '“Next”'], 'Nobody should buy something by accident.'),
      ],
    ),

    lesson(
      'Saying it out loud',
      'react when you see something wrong at work, without ruining yourself',
      [
        note(
          'The most difficult moment',
          'You discover that your company deletes complaints before the inspection. That the “encrypted” passwords stand there in plain text. That the test report was invented. Everybody knows it. Nobody says it.',
          'Somebody who makes such things known is called a **whistleblower**. They are later celebrated in films. In between lies a time that is not in the film: without a job, with lawyers, and with colleagues who look the other way.',
          'So this is not about being a hero. It is about being **clever and honest**, at the same time.',
        ),
        note(
          'The staircase',
          'Go up one step at a time. Most cases end on the first two.',
          flow(['do', '1. Ask. Maybe you misunderstood it'], ['do', '2. Tell your boss, with a suggestion'], ['do', '3. One level higher, or compliance, in writing'], ['do', '4. The authority in charge'], ['do', '5. The public, only as the last step, and with advice']),
          key('Start low, stay factual, write everything down.'),
          'There is one exception: if somebody is in **immediate** danger, you skip steps.',
        ),
        order('You find that customer passwords are stored readable. In which order?', ['Ask the colleague if you see that right', 'Tell the team lead, with a proposal for a solution', 'Put it in writing to the next level, if nothing happens', 'Turn to the National Privacy Commission'], 'With a proposal it is a task. Without one it is an accusation.'),
        note(
          'How you say it',
          said(`**Weak:** “This is criminal, what you are doing here!”
**Strong:** “In the table users, column pw, the passwords are readable. If somebody gets a copy, 12,000 people are affected, and we have to report it within 72 hours. I can change it to hashes by Thursday. May I?”`),
          'Facts. Consequences. A way out. No guilt. You make it easy for the other one to do the right thing.',
        ),
        pick('What makes the strong version strong?', ['Facts, consequences and a solution, without blame', 'It is longer', 'It sounds more dangerous', 'It has a number in it'], 'People defend themselves against accusations. Against a good solution they do not.'),
        note(
          'Writing it down',
          list('A diary: date, who, what, literally. On the same day', 'Follow up a conversation with a short mail: “As discussed today …”', 'Keep it factual. Imagine that a judge reads it', '**Do not** copy confidential data to your home. That can be a breach of the law itself, even if you are right'),
          'You will probably never need the diary. But if you do, it is worth more than any good memory.',
        ),
        pick('You want to prove that customer data is badly protected. May you take a copy of it home as proof?', ['No, that would be a leak of its own. Describe where it is and since when', 'Yes, proof is proof', 'Yes, if you encrypt it', 'Only half of it'], 'A description, a screenshot with the names covered, the date. That is enough for an authority to look for itself.'),
        note(
          'What protects you?',
          'Honestly: not enough. In the Philippines there is a program for witnesses, RA 6981, and rules of single authorities. For a general law that protects whistleblowers there have been drafts for many years. When this lesson was written, in 2026, it was still missing.',
          'That is why this belongs to it:',
          steps('Get advice **before** you go outside: a lawyer, the Public Attorney’s Office, a union', 'Find out which authority is in charge: data privacy, labor, environment, anti-corruption', 'Talk to somebody at home. It concerns them as well', 'Have an idea of how you will pay the rent for three months'),
        ),
        sort('Report it at once, or go step by step?', { 'At once': ['A machine without a guard on which people work right now', 'Medicine is given with wrong doses because of a bug'], 'Step by step': ['Old licenses are being used', 'Passwords are stored badly', 'A form collects too much'] }, 'Life and health do not wait for the next meeting.'),
        note(
          'And if you are the boss?',
          'One day somebody will stand in front of your desk with bad news. What you do in the next ten seconds decides if you will ever hear bad news again.',
          list('“Thank you for telling me.” First. Always', 'Do not ask **who** did it, but **how** it could happen', 'Say what happens next, and until when', 'Do not shoot the messenger, not even a little bit, not even in the canteen'),
          'Companies in which nobody dares to say anything find out about their problems from the newspaper.',
        ),
        pick('An intern tells you that he has deleted the test database by mistake. What do you say first?', ['“Good that you tell me at once. Let us see what we can restore.”', '“Who hired you?”', '“That will come out of your salary.”', '“Do not tell anybody.”'], 'If he gets into trouble for it, the next one will hide it. And then it will not be the test database.'),
        match('What helps?', { '“Maybe I misunderstood it”': 'ask', '“Nobody will believe me”': 'write it down with dates', '“I am afraid for my job”': 'get advice before you go outside', '“Nothing happens”': 'one step higher' }, 'Being afraid is not weakness. It shows that you have understood the situation.'),
      ],
      ['One step at a time: ask, boss, higher, authority, public.', 'Facts, consequences, a suggestion. No blame.', 'Write it down on the same day.', 'Do not take confidential data home as proof.', 'As a boss: thank the messenger.'],
      [
        pick('What is the first step if something seems wrong?', ['Ask, maybe there is an explanation', 'Call the press', 'Quit', 'Post it'], 'Surprisingly often there is one.'),
        pick('When do you skip the steps?', ['If people are in immediate danger', 'If you are angry', 'If it is Friday', 'Never'], 'Then every minute counts.'),
      ],
    ),

    lesson(
      'Software for everybody',
      'explain who is locked out by bad software, and why that concerns everybody',
      [
        note(
          'One in six',
          'About **1.3 billion** people live with a serious disability. That is one out of six. They sit in your class, they shop, they pay taxes, they have capstones. And they use computers more than others, because a phone can do for them what a staircase prevents.',
          'Accessibility means that they **can**. Not that it is nice of you.',
          table(['', 'Permanent', 'For a while', 'Right now'], ['See', 'blind', 'after eye surgery', 'bright sun'], ['Hear', 'deaf', 'ear infection', 'in the jeepney'], ['Move', 'one arm', 'broken wrist', 'baby on the arm']),
          'Look at the last column. That is you, three times a day.',
        ),
        match('Who else is helped by it?', { 'Subtitles': 'everybody in a loud jeepney', 'High contrast': 'everybody in the sun', 'Big buttons': 'everybody with a baby on the arm', 'Simple words': 'everybody who is tired' }, 'The ramp at the sidewalk was made for wheelchairs. Look who uses it: suitcases, strollers, delivery carts.'),
        note(
          'How does a blind person use an app?',
          'With a **screen reader**: a program that reads aloud what is there. It says: “Button. Send.” If the programmer has only put a picture there, it says: “Button.” Button what? Or: “Image, i m g underscore 4 7 1 1 final 2 dot p n g.”',
          'Try it out today: on Android it is called TalkBack, on the iPhone VoiceOver. Switch it on, close your eyes, and order something to eat. After five minutes you have understood more than after any lecture.',
          careful('First look up how to switch it off again. With it, tapping works differently.'),
        ),
        pick('A button consists only of a picture of a trash can. What does the screen reader need?', ['A text that says what it does: “Delete message”', 'A bigger picture', 'A red picture', 'A sound'], 'It is invisible for everybody else, and takes ten seconds.'),
        note(
          'The five cheap ones',
          'Most of the problems are always the same. If you do these five, you are better than most websites of the world:',
          steps('**Contrast**: dark on light, at least 4.5 to 1. No light gray on white', '**Text for pictures**, if they say something', '**Labels** on every field that stay visible when you type', '**Keyboard**: everything can be reached without a mouse', '**Never color alone**: “the red fields are wrong” says nothing to one man in twelve'),
          'There is an international standard, **WCAG**. It sorts everything under four words: perceivable, operable, understandable, robust. How to do it technically comes in Web Systems.',
        ),
        sort('Good, or a barrier?', { Good: ['“Wrong format” next to the field, with an example', 'A video with subtitles', 'Text that can be enlarged'], Barrier: ['“Press the green button”', 'A timer of 30 seconds for a long form', 'A picture of a text'] }, 'About 8% of men cannot tell red and green apart well. In your class that is two or three.'),
        value('In a school there are 1,200 men. About 8% of them do not see red and green well. How many is that?', 96, '1,200 × 0.08. Four whole classes. And your traffic light in the grade report says nothing to them.'),
        note(
          'It is also a law',
          list('**RA 7277**, the Magna Carta for Disabled Persons, from 1992: equal rights, also at work and in school', '**BP 344**: ramps, elevators, doors in buildings', 'Since 2017 the websites of the **government** have to follow WCAG. That comes from the ICT department, circular 4 of 2017', 'In the European Union, since June 2025, many shops, banks and e-books have to be accessible as well. Also those from abroad that sell there'),
          'If you build something for a barangay, a state university or a customer in Europe, it is not a wish. It belongs to the offer.',
        ),
        pick('You are to build a website for a city government. What do you put into the offer without being asked?', ['Accessibility according to WCAG', 'A bigger logo', 'Music on the start page', 'A visitor counter'], 'It is required. And afterwards it costs many times as much.'),
        note(
          'Not only disabilities',
          'Who else is not in the room when you design?',
          list('Lola, 78, who is afraid to break something', 'Aling Rosa, who reads slowly', 'Jun, whose name has only one word, while your form demands a last name', 'Maria Cristina de los Reyes-Villanueva, whose name does not fit into your 20 letters', 'Somebody who does not want to answer “male or female”, and you do not need to know it anyway'),
          key('Each required field and each limit is a decision about who may take part.'),
        ),
        pick('Your form demands a middle name. Someone does not have one. What happens?', ['She invents one, or gives up. The field should be optional', 'She gets one from the government', 'The form is right', 'That does not exist'], 'Names are more diverse than programmers think. There is a famous list of wrong assumptions about names. Look it up, it is funny and sad.'),
        order('When do you think about accessibility?', ['While listening to the customer', 'In the design', 'While programming', 'While testing with real people'], 'Always. At the end is the most expensive moment.'),
      ],
      ['One in six people lives with a disability. And you, right now, in the sun.', 'Contrast, texts for pictures, labels, keyboard, never color alone.', 'Government websites have to follow WCAG since 2017.', 'Every required field decides who may take part.', 'Think of it from the beginning, not at the end.'],
      [
        pick('What does a screen reader do?', ['It reads aloud what is on the screen', 'It enlarges the screen', 'It translates', 'It cleans the screen'], 'Blind people work faster with it than you with a mouse.'),
        pick('What is wrong with “required fields are red”?', ['Whoever cannot see red finds nothing', 'Red is ugly', 'Nothing', 'It should be blue'], 'Add a sign or a word.'),
      ],
    ),

    lesson(
      'The machine decided it',
      'say who is responsible when a program decides about people',
      [
        note(
          'The computer said fraud',
          'In the Netherlands, a program looked for parents who cheat with money for child care. It gave points for risk. One of the signs: a **second nationality**. Tens of thousands of families were wrongly treated as cheats and had to pay back huge amounts, sometimes over 100,000 euros. Marriages broke, houses were lost. In 2021 the whole government resigned over it.',
          'Nobody had written: “Pursue foreigners.” There was a list of features, a number, and officials who believed the number.',
          key('A program that judges people has no evil intentions. It has none at all. That is exactly the problem.'),
        ),
        pick('What was the mistake in the end?', ['Nobody questioned the number, and nobody could explain it to the parents', 'The computers were too slow', 'There were too few children', 'It was a virus'], 'And whoever complained was told: the system says so. You know that sentence from the post offices.'),
        note(
          'Where the bias comes from',
          table(['Source', 'Example'], ['**The past**', 'a program for applications learned from old hirings: men preferred. It gave minus points for the word “women’s” in a CV'], ['**Who is missing**', 'faces of dark-skinned women were recognized much worse'], ['**The detour**', 'you leave out the income, but the postal code gives it away'], ['**The goal**', 'you wanted “good employees”, you measured “stays long”']),
          'So it does not help to simply delete the column “gender”. The data is full of detours.',
        ),
        match('Where does the bias come from?', { 'Loans are refused in certain barangays': 'the detour', 'The speech recognition does not understand Bisaya': 'who is missing', 'Only men were promoted so far, so it suggests men': 'the past', 'It measures clicks and calls it quality': 'the goal' }, 'Before you train anything: who is in it, who is not, and what exactly is measured?'),
        note(
          'Who is responsible?',
          'An airline in Canada had a chatbot. It promised a customer a discount that did not exist. The airline said in court: the chatbot is responsible for its own words. The court found that remarkable, and the airline had to pay.',
          table(['Who', 'Responsible for'], ['who **builds** it', 'testing, limits, documentation'], ['who **uses** it', 'where and for what, control by people'], ['the **AI**', 'nothing. It cannot go to prison and cannot be sorry']),
          'If you hand in, publish or sign what an AI made, it is yours. With every mistake.',
        ),
        pick('A chatbot of a pharmacy recommends a wrong dose. Who is responsible?', ['The people who built it and put it there', 'The chatbot', 'The customer', 'Nobody, it is AI'], '“The computer did it” has never been an answer, since the first computer.'),
        note(
          'What the rules say',
          list('Philippines: when this was written, at the end of 2026, there was **no general AI law** yet, only many drafts. But the old laws count: if an AI works with personal data, the Data Privacy Act applies. The commission has written down how', 'It also said clearly in August 2026: making AI pictures or videos of **real people** without a lawful reason can violate that law', 'European Union: a law that sorts by **risk**. Some things are forbidden, like points for good citizens. For things like hiring or loans there are strict duties. For chatbots: say that it is one'),
          'Rules change quickly here. Look them up when you need them, also what I have just written.',
        ),
        sort('How risky?', { 'High: a person must check': ['Who gets a loan', 'Who is invited to an interview', 'Which patient is treated first'], 'Low': ['Which song comes next', 'Sorting vacation photos', 'Suggestions for spelling'] }, 'Ask: what does the person lose if it is wrong? A song, or a year of life?'),
        note(
          'If you build something like that',
          steps('Is a computer the right one for this at all?', 'Test the results **per group**: men and women, young and old, Tagalog and Bisaya', 'There is a person who can decide differently, and has the time for it', 'Whoever is affected finds out **that** a program was involved, **why** it came out like that, and where to complain', 'Write down what it was trained with, and what it is **not** good for', 'Look again after half a year. The world changes, the program does not'),
        ),
        value('A program recognizes 98% of the faces of group A and 80% of group B. 500 people of each group stand in front of the door. How many more of group B are wrongly turned away?', 90, 'Group A: 2% of 500 = 10. Group B: 20% = 100. On average it is right 89% of the time. That sounds good, as long as you belong to A.'),
        pick('“Our system is 95% accurate.” What do you ask?', ['Accurate for whom? And what happens to the other 5%?', 'Can we have 96?', 'What does it cost?', 'Nothing, that is excellent'], 'With a million people, 5% are 50,000. Each of them is a whole person.'),
        order('Somebody was refused by your system and complains.', ['Take it seriously, a person looks at the case', 'Explain which facts led to it', 'Correct it if it was wrong', 'Check whether others are affected in the same way'], 'The last step makes the difference between an apology and an improvement.'),
      ],
      ['A program that judges people needs a person who can decide differently.', 'Bias comes from the past, from missing people, from detours, from the wrong goal.', 'An AI is never responsible. You are.', 'Test per group, not only on average.', 'Whoever is affected may know why, and where to complain.'],
      [
        pick('Why is it not enough to delete the column “gender”?', ['Other columns give it away', 'It is needed for the statistics', 'The program crashes', 'It is enough'], 'First name, hobbies, breaks in the CV: detours everywhere.'),
        pick('Who is liable for the promises of a company’s chatbot?', ['The company', 'The chatbot', 'The customer', 'The internet'], 'A tribunal in Canada has decided exactly that.'),
      ],
    ),

    lesson(
      'Your first contract',
      'write an offer that protects both sides, and recognize a conflict of interest',
      [
        note(
          'Kuya, can you make a website?',
          'It begins with a cousin. “Just something small.” Three months later you have changed the color 14 times, the cousin is no longer talking to you, and you have earned 1,500 pesos. What was missing was not friendship. It was **one page of paper**.',
          said(`**Offer: website for Aling Rosa’s Bakery.** June 12, 2026
**What you get**
  5 pages: start, menu, about us, location, contact. Works on phones, 2 rounds of changes
**What is not included**
  photos, texts, online orders, hosting (about 2,000 a year)
**What I need from you, until June 20**
  logo, photos, prices
**When**
  first version July 5, finished July 20
**Price**
  24,000 pesos: 12,000 at the start, 12,000 when finished
**Rights**
  after full payment, all rights go to you
**Afterwards**
  30 days of free repairs. Changes: 400 pesos per hour`),
          'You do not need difficult words. You need these **headings**.',
        ),
        match('What does the heading protect you from?', { 'What is not included': '“But I thought that is part of it”', '2 rounds of changes': 'color change number 14', 'What I need from you': 'waiting for photos until September', '12,000 at the start': 'working for nothing' }, 'And it protects the customer as well: she knows what she gets, and when.'),
        note(
          'It gets bigger and bigger',
          '“Can it also take orders? That is only one button.” That is called **scope creep**. The answer is neither yes nor no:',
          said('“Good idea. That is not in our offer. It would be about 30 hours more, 12,000 pesos, and we would finish on August 5 instead of July 20. Should I write it down for you?”'),
          key('Not “no”. But: “gladly, and this is what it costs.”'),
        ),
        pick('The customer wants something additional that was not agreed on. What do you do?', ['Name the price and the new date, and get it in writing', 'Do it, so that he is happy', 'Refuse', 'Do it, and complain about it at home'], 'Whoever does it for free once does it for free always.'),
        note(
          'Hours are not everything',
          'You need 60 hours. So 60 × 400 = 24,000? Look at your year:',
          lanes([['Working days in a year', 250, '250 days'], ['minus looking for customers, offers', 175, '175'], ['minus learning, tax, repairs', 140, '140'], ['minus sick, vacation', 120, '120 paid']], { cap: 'What a freelancer can really charge for, roughly' }),
          'About half of your time is paid. The other half has to be in the price. Nobody pays your SSS, your sick days, your new laptop. And tax: as a freelancer you register with the BIR, and issue receipts.',
        ),
        value('You need 40,000 pesos a month, and 20 of your days in the month are working days with 8 hours. But only half of the time is paid. What does one hour have to cost, at least?', 500, '20 × 8 = 160 hours, half of it 80. 40,000 / 80 = 500.'),
        note(
          'Two hats on one head',
          'You are to choose a hosting company for your employer. One of them belongs to your brother. Maybe it is even the best. You still have a **conflict of interest**: two loyalties pull at you, and nobody can see from outside which one has won.',
          steps('**Say it**, before it is decided', '**Step back** from the decision, if possible', 'Let it be written down'),
          'The conflict itself is not a mistake. **Hiding** it is one.',
        ),
        sort('Conflict of interest?', { Yes: ['You test the software of a company in which you own shares', 'You choose a supplier who gives you a phone', 'At night you work for the competition'], No: ['You recommend a tool because you know it well', 'You build something for two customers from different industries'] }, 'The test: would you mind if your employer learned about it from somebody else?'),
        pick('A supplier gives you concert tickets for 8,000 pesos, two weeks before you choose a system. What do you do?', ['Refuse them politely and tell your boss', 'Accept them, you are not influenced by that', 'Accept them and do not tell anybody', 'Take only one ticket'], 'Everybody thinks they are not influenced. Suppliers know the numbers better.'),
        note(
          'Secrets on paper',
          'Before a talk somebody hands you an **NDA**, a non-disclosure agreement. Normal. But read:',
          table(['Question', 'Good', 'Watch out'], ['What is secret?', 'a list', '“everything, forever”'], ['How long?', '2 to 5 years', 'without an end'], ['What if I break it?', 'reasonable', '10 million pesos'], ['May I name you as a customer?', 'yes', 'not at all: then no portfolio']),
          'You may ask, and you may change it. A contract is a **proposal**, until both have signed it. If somebody says “that is only a formality”, read it twice.',
        ),
        pick('In the contract it says: “All programs that the developer writes during the term belong to the company, also private ones.” What do you do?', ['Ask to limit it to work for the company', 'Sign it, it is only a formality', 'Sign it and hide your game', 'Tear it up'], 'Otherwise your weekend game belongs to them. Mostly they simply copied it from somewhere, and change it.'),
        order('From the first call to the money.', ['Listen and ask questions', 'Write an offer', 'Get the signature and the first half', 'Work, and show something every week', 'Hand over, second half, and rights'], 'The rights go over **after** the payment. That one word has saved many a rent.'),
        note(
          'What remains of this subject',
          'You will forget the numbers of the laws. You can look them up. Keep these six questions:',
          list('Who is affected and not in the room?', 'What if it goes wrong?', 'Do I really need this data?', 'Am I allowed to, in writing?', 'Can the person affected understand it, and object?', 'Would I put my name to it?'),
          'If you can answer all six well, build it. If not, you know what to talk about tomorrow.',
        ),
      ],
      ['An offer: what, what not, until when, how much, whose rights.', 'Additional wishes: gladly, for this price, until this date.', 'Only about half of your time is paid. Calculate with it.', 'Conflict of interest: say it before it is decided.', 'Contracts are proposals. Read, ask, change.'],
      [offer, offer, pick('What is scope creep?', ['The order grows bit by bit without more money or time', 'A bug', 'A kind of contract', 'A tool for planning'], 'It never comes as a big wish. It comes as “only one more button”.'), pick('What do you do with a conflict of interest?', ['Disclose it before the decision', 'Hide it', 'Ignore it if you are honest', 'Quit'], 'Disclosing makes a problem into a procedure.')],
    ),

    lab(
      'The ethics board',
      'Five cases land on your table. You decide, and you give reasons',
      note('Wednesday, 2 p.m.', 'You are the youngest member of the ethics board of a software company. Five requests today. Nobody is evil, everybody has a reason. That is what makes it difficult. All cases are invented.'),
      note('Case 1: The thrifty app', '“Our app for loans asks for access to the contacts. If somebody does not pay, we write to their friends and family that they have debts. It works great.” It says so in the terms.'),
      pick('What do you decide?', ['Stop it: it shames people, and uses data of people who never agreed', 'Allow it, it is in the terms', 'Allow it for debts over 10,000', 'Only write to the family'], 'The National Privacy Commission has already shut down apps because of exactly this. The contacts belong to people who have nothing to do with the loan.'),
      match('Who is affected?', { 'The borrower': 'is shamed in public', 'His mother': 'never agreed to anything', 'The programmer': 'can be liable as well', 'Honest lenders': 'lose the trust of customers' }, 'The mother is the one who is not in the room.'),
      note('Case 2: The camera in the canteen', 'A school wants cameras that recognize faces: “Then we know who eats what, and nobody has to pay in cash.” The students are between 12 and 17.'),
      sort('What speaks for it, what against it?', { For: ['No lost money', 'Shorter lines'], Against: ['Faces cannot be changed like a password', 'Children, who cannot really say no', 'There is a simpler way: a card'] }, 'Proportionality: if a card does the same, you do not need faces.'),
      pick('What do you recommend?', ['A card with a number', 'Faces, but only for lunch', 'Faces, if the parents pay for it', 'Fingerprints instead'], 'Same benefit, a hundredth of the risk. That is mostly the best answer of an ethics board: not no, but another way.'),
      note('Case 3: The quiet bug', 'A colleague has found out that for two years the payroll program has been rounding wrongly. Each employee of the customer lost about 3 pesos a month. 4,000 employees. “If we report it, we lose the customer. Nobody will ever notice it.”'),
      value('How much money is it altogether? 3 pesos, 4,000 people, 24 months.', 288000, 'Now it no longer sounds like a rounding error.'),
      pick('What do you decide?', ['Tell the customer, repair it, and calculate what each one is owed', 'Repair it quietly', 'Do nothing, it is only 3 pesos', 'Wait until somebody notices'], 'Repairing quietly sounds like a compromise. It means: we know that we owe people money, and we keep quiet about it. Remember Horizon.'),
      order('How do you tell the customer?', ['What happened, and since when', 'Who is affected, and how much it is', 'It is already repaired', 'How it will be paid back, and how we prevent it in the future'], 'No “unfortunately there may have been irregularities”. Facts. Customers do not leave because of bugs, but because of lies.'),
      note('Case 4: The clever filter', '“We get 3,000 applications. Our AI picks the best 50. It learned from the people we have hired in the last ten years. 91% accurate!”'),
      pick('What do you ask first?', ['Who was hired in the last ten years, and who was not?', 'Can it also do 100?', 'What color is the button?', 'Why not 92%?'], 'If they were nearly all men from two universities, you know whom the AI finds “good”.'),
      pick('Under which condition do you agree?', ['Tested per group, a person looks at the refusals too, and applicants know about it', 'If it reaches 95%', 'If nobody finds out about it', 'Never, under any condition'], 'It may sort. It may not decide alone and in the dark.'),
      note('Case 5: The cousin', 'Your colleague Marlon is choosing the new supplier for servers. You know that one of the three companies belongs to his cousin. He has not mentioned it. His offer looks good, by the way.'),
      order('What do you do?', ['Talk to Marlon alone', 'Ask him to disclose it himself', 'If he does not, tell the one responsible', 'Somebody else makes the choice'], 'Give him the chance to do it right himself. Maybe he has not even thought about it.'),
      pick('5 p.m. The boss asks: “Have you made us money today, or cost us money?” What is a good answer?', ['“Three of these would have been in the newspaper next year.”', '“Cost.”', '“I do not care about money.”', '“That is not my department.”'], 'The most expensive decisions are those about which nobody asked in time.'),
    ),
  ], { more },
);
