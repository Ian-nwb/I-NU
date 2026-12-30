/** Living in the IT Era. The only minor that made it. */
import { person } from '../three/looks.ts';
import { bars, lanes } from './draw.ts';
import { careful, flow, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, said, sort, steps, subject, table, value, type Maker } from './types.ts';
import more from './more/ite.ts';

const chain: Maker = (r) => {
  const [k, n] = [one(r, [2, 3, 5, 10]), int(r, 2, 4)];
  return value(`One person shares a rumor with ${k} people. Each of them shares it with ${k} new ones, and so on. How many **new** people hear it in round ${n}?`, k ** n, `${Array(n).fill(k).join(' × ')} = ${k ** n}. This is why it is so hard to catch up with a lie.`);
};
const LINKS: [string, string, string][] = [
  ['`https://bank.example.verify-login.net`', 'verify-login.net', 'bank.example'],
  ['`https://secure-wallet.ph.account-check.info/login`', 'account-check.info', 'secure-wallet.ph'],
  ['`https://mybank.com.ph.promo-gift.xyz`', 'promo-gift.xyz', 'mybank.com.ph'],
  ['`https://support.mybank.com.ph/help`', 'mybank.com.ph', 'support'],
];
const owner: Maker = (r) => {
  const [link, real, fake] = one(r, LINKS);
  return pick(`Who does this address belong to? ${link}`, [real, fake, 'to nobody'], 'Read from the end: the part right before the first single slash counts. Everything further left can be invented by the owner.');
};

export default subject(
  'ite',
  {
    look: person('#f6d3bb', '#ff7fa3', 'halfup', 'denim', '#4a70ab', ['earrings'], 1),
    name: 'Ma’am Viralyn Posta',
    about: 'Went viral once, by accident, with a video about pancit. Since then she reads everything twice before she posts it.',
    hello: 'You have been online since you could hold a phone. So you think you know everything about it. That is exactly what the people think who write the scams. Let us talk.',
  },
  [
    lesson(
      'From smoke signals to group chats',
      'tell the story of how people talk over distances, and what changed each time',
      [
        note(
          'Faster than a runner',
          'For thousands of years a message was as fast as the person who carried it. Smoke, drums and flags were faster, but they could only say a few things. Then it happened very quickly:',
          table(['When', 'What', 'What was new'], ['about 1440', 'printing press', 'one text, thousands of copies'], ['1844', 'telegraph', 'faster than any horse'], ['1876', 'telephone', 'the voice itself'], ['1920s', 'radio', 'one speaks, millions listen'], ['1990s', 'web', 'everybody can publish'], ['2007', 'smartphone', 'always, everywhere']),
          'Look at the third column. Each step did not only make things faster. It changed **who may speak**.',
        ),
        order('Bring them in order.', ['Printing press', 'Telegraph', 'Radio', 'World Wide Web', 'Smartphone'], 'From 1440 to 1844 took 400 years. From the web to the smartphone took 16.'),
        note(
          'One to one, one to many, many to many',
          graph([['a', 'You', 0, 0, 'round'], ['b', 'Friend', 2, 0, 'round'], ['c', 'TV station', 0, 1, 'red'], ['d', 'Viewers', 2, 1, 'round'], ['e', 'Everybody', 0, 2, 'gold'], ['f', 'Everybody', 2, 2, 'gold']], [['a', 'b', '', 'both'], ['c', 'd'], ['e', 'f', '', 'both']]),
          list('**One to one**: letter, call, chat', '**One to many**: newspaper, radio, TV. Somebody decides what is printed', '**Many to many**: social media. Nobody decides, or rather: a program decides'),
          'In the past the gate was guarded by editors. That had disadvantages: many voices never got in. It also had an advantage: somebody checked before it was printed.',
        ),
        sort('What kind is it?', { 'One to one': ['A phone call', 'A direct message'], 'One to many': ['A TV newscast', 'A printed newspaper'], 'Many to many': ['A comment section', 'A group with 5,000 members'] }, 'Some switch: a private message with a screenshot becomes one to many within a minute.'),
        note(
          'Here at home',
          list('On **March 29, 1994** the Philippines got its first connection to the internet', 'Around 2000 the country was called the **texting capital of the world**. A text cost one peso, a call much more. So everybody typed, on nine keys', 'In May 2000 the ILOVEYOU virus went from Manila around the world. There was no law against it here. Six weeks later there was one', 'Today Filipinos are among those who spend the most time online each day'),
          'A nation that writes millions of messages with its thumbs was well prepared for what came next.',
        ),
        pick('Why did Filipinos send so many texts around the year 2000?', ['A text was much cheaper than a call', 'Phones had no microphone', 'It was the law', 'Calls were forbidden'], 'Technology does not decide alone what people do with it. The price decides, too.'),
        note(
          'It goes both ways',
          'We make tools, and then the tools make us. The clock made us punctual. The car made cities wide. The phone made waiting impossible: who still stands at a jeepney stop and just looks?',
          key('Technology is neither good nor bad. But it is never neutral, because it changes what is easy.'),
        ),
        match('What became easy, and what got lost?', { 'Navigation app': 'never lost, but also no idea where you are', 'Group chat': 'everybody informed, nobody undisturbed', 'Search engine': 'every answer, less remembering', 'Online shopping': 'everything at home, fewer small stores' }, 'Ask both questions for each new thing: what does it make easy? What does it make rare?'),
      ],
      ['Every new medium also changes who may speak.', 'One to one, one to many, many to many.', 'The Philippines has been online since March 29, 1994.', 'Technology is not neutral: it changes what is easy.'],
      [
        pick('What was new about the web compared with TV?', ['Everybody can publish', 'It has color', 'It is faster than light', 'It is always true'], 'From one to many to many to many.'),
        pick('Who used to decide what is in the newspaper?', ['Editors', 'An algorithm', 'The readers', 'Nobody'], 'They were gatekeepers, with all advantages and disadvantages.'),
      ],
    ),

    lesson(
      'The fight for your attention',
      'explain how a feed decides what you see, and take back a bit of it',
      [
        note(
          'It is free. So what are they selling?',
          'Facebook, TikTok, YouTube, all for free. Thousands of engineers, enormous data centers. Who pays for that? Companies that want to show you something. What they buy is **your attention**, in slices of seconds.',
          'So everything is built towards one goal: that you stay. Not that you are happy, not that you learn something. That you stay.',
          key('If you do not pay for the product, ask what is being sold.'),
        ),
        note(
          'How the feed chooses',
          'Out of thousands of possible posts, a program picks the next one. It has watched you for years:',
          flow(['start', '2,000 posts are possible'], ['do', 'For each: will you stop? like? comment? share?'], ['do', 'Give points, sort'], ['do', 'Show the best, and watch what you do'], ['ask', 'Did you stay?'], ['start', 'Learn from it, again']),
          'It does not know what is **true** or **good**. It only knows what kept people like you.',
        ),
        pick('Two posts: a calm explanation, and somebody who is very angry. Which one does the feed prefer?', ['The angry one, because more people react to it', 'The calm one, because it is better', 'Both equally', 'The shorter one'], 'Anger is read, commented and shared. The program has no opinion about anger. It only counts.'),
        note(
          'The tricks',
          table(['What', 'Why it works'], ['Endless scrolling', 'there is no moment at which you could stop'], ['Autoplay', 'stopping costs a decision, going on does not'], ['Red dots', 'red means important, for every human'], ['Streaks', 'nobody wants to lose what they have built up'], ['“Maybe something good comes”', 'the same principle as a slot machine']),
          'These are not accidents. They are called **dark patterns** when they work against you, and in Human-Computer Interaction you will learn to build things without them.',
        ),
        match('Which trick is it?', { '“You have not practiced today! Your 41 days are in danger!”': 'streak', 'The next episode begins in 5 seconds': 'autoplay', 'The page never ends': 'endless scrolling', 'A red 3 on the icon': 'badge' }, 'If you know the name of a trick, it works only half as well.'),
        note(
          'The bubble',
          'You like videos about cats, you get more cats. You like videos that say everybody else is stupid, you get more of those, too. After some months it looks as if the **whole world** thought like that. Researchers argue about how strong this effect is. But the direction is clear: you see a selection, and it was made for you.',
          list('Look up a topic on the phone of a friend with other opinions. You will be surprised', 'Follow on purpose a few people who are calm and disagree with you', 'Read news on a page where you are not logged in'),
        ),
        pick('Your feed is full of posts that all say the same. What do you know for sure?', ['That the program thinks you like that', 'That most people think so', 'That it is true', 'That nobody disagrees'], 'A feed is a mirror with a filter, not a window.'),
        note(
          'Taking some of it back',
          steps('Turn off all notifications that do not come from a **person**', 'Take the apps that eat your time off the home screen', 'Set a limit in the settings. You can click it away, but you will notice it', 'Charge the phone in another room at night', 'Before you open it: what do I want? If you do not know, close it'),
          'Nobody has to live in a cave. But it makes a difference who decides: you, or a program with a goal of its own.',
        ),
        value('45 minutes of scrolling a day that you do not even enjoy. How many hours is that in a year of 365 days? Round to whole hours.', 274, '45 × 365 = 16,425 minutes = 273.75 hours. That is as much as learning a language to a decent level.'),
      ],
      ['You pay with attention.', 'The feed predicts what keeps you, not what is true.', 'Endless scrolling, autoplay, badges, streaks: they are built that way on purpose.', 'A feed is a selection made for you, not the world.', 'Turn off everything that does not come from a person.'],
      [
        pick('What does a feed optimize for?', ['That you stay and react', 'That you are well informed', 'That everybody sees the same', 'That it is balanced'], 'More time means more ads.'),
        pick('What is a filter bubble?', ['You mostly see what fits what you liked before', 'A game', 'A privacy setting', 'A fast connection'], 'And after a while it looks like the whole world.'),
      ],
    ),

    lesson(
      'Is that true?',
      'check a post in one minute, and recognize the most common tricks',
      [
        note(
          'Three words',
          'People say “fake news” to everything that they do not like. Better words:',
          table(['Word', 'Wrong?', 'On purpose?'], ['**Misinformation**', 'yes', 'no. Tita really believes the garlic cures it'], ['**Disinformation**', 'yes', 'yes. Somebody wants money, clicks or power'], ['**Malinformation**', 'no, it is true', 'but used to hurt somebody, like leaked private photos']),
          'The same post can be disinformation for the one who made it and misinformation for the one who shares it. So with Tita, be kind.',
        ),
        sort('What is it?', { Misinformation: ['Lolo shares an old photo of a flood and thinks it is from today'], Disinformation: ['A page invents a quote to get clicks', 'A paid account spreads a rumor about a competitor'], Malinformation: ['Somebody publishes the real address of a person to scare her'] }, 'Two questions: is it wrong, and did they know?'),
        note(
          'Why lies are faster',
          'A big study of Twitter found: false news spread **faster and further** than true ones, and people did it, not robots. Why? Lies do not have to be boring. The truth says “it depends”. The lie says “THEY do not want you to know this”.',
          'Correcting something takes ten times as long as inventing it. So the best place to stop it is your own thumb.',
        ),
        chain0(),
        note(
          'Stop. And then sideways',
          'Professional checkers do something surprising: they hardly read the page itself. They **leave** it, open new tabs, and look what others say about it.',
          steps('**Stop**. Does it make you angry or afraid? Then it was made for that', '**Who** says it? Search the name of the source, not the claim', '**Who else** says it? If something so big happened, five serious media write about it', '**Where** does it come from? Find the original: the whole video, the whole quote, the date'),
          key('Do not read the page more carefully. Read what others say about the page.'),
        ),
        order('A post claims: “Classes suspended in all of Metro Manila tomorrow!” What do you do?', ['Do not share it yet', 'Look for the page of the local government or of the school', 'Check the date of the announcement', 'Then share the official link, not the screenshot'], 'Every rainy season, screenshots from two years ago make their rounds.'),
        note(
          'Pictures lie, too',
          table(['Trick', 'How to check'], ['Old photo, new story', 'reverse image search: long press, “Search image”'], ['Cut off', 'find the whole picture, or the whole video'], ['Edited', 'shadows, edges, hands, text on signs'], ['Made by AI', 'nearly impossible to see by now. Look for the **source**, not for six fingers'], ['Fake screenshot', 'anybody can make one in a minute. Go to the original account']),
          'With AI, voices and faces can be imitated as well. If your “mother” calls from an unknown number and needs money at once: hang up, and call her at her real number.',
          careful('A video is no longer a proof. A video **with a known source** is.'),
        ),
        pick('You receive a screenshot of a post by a famous person that says something terrible. What is the best check?', ['Look at the real account, and at whether media report it', 'Zoom in on the letters', 'Count the likes', 'Ask in the comments'], 'Screenshots are the easiest thing in the world to fake.'),
        note(
          'Your own head',
          'The most dangerous part sits between your ears. We believe what we already wanted to believe. That is called **confirmation bias**, and clever people have it as well. They are even better at finding reasons.',
          'A simple test: if the same post said the opposite, would you check it more strictly? Then check this one just as strictly.',
        ),
        pick('A post says exactly what you have always thought. What do you do?', ['Check it even more carefully than usual', 'Share it at once, finally somebody says it', 'Nothing, it is surely true', 'Like it and move on'], 'It feels like knowledge. It is only comfort.'),
      ],
      ['Misinformation: wrong. Disinformation: wrong on purpose. Malinformation: true, but used to hurt.', 'Stop, who says it, who else, where does it come from.', 'Leave the page and look what others say about it.', 'Screenshots and videos prove nothing without a source.', 'Check strictly what you like to believe.'],
      [chain, pick('What is disinformation?', ['Something false that is spread on purpose', 'Something false that is spread by mistake', 'Something true that is secret', 'An error in a program'], 'The difference to misinformation is the purpose.'), pick('What do professional fact-checkers do first?', ['Leave the page and search for the source', 'Read the text three times', 'Count the exclamation marks', 'Ask the author'], 'Sideways reading.')],
    ),

    lesson(
      'Your data',
      'say what apps know about you, and which rights you have',
      [
        note(
          'You leave more than footprints',
          'You did not tell anybody. But your phone was there. Your map app knows where you sleep, because the phone lies there every night. Your store card knows that somebody in the house is pregnant, before the grandparents do.',
          table(['You give', 'They can conclude'], ['Location, day by day', 'home, work, church, doctor, who you meet'], ['What you buy', 'income, health, habits'], ['When you write', 'when you sleep, and when you do not'], ['Your contacts', 'also the numbers of people who never agreed']),
          '“I have nothing to hide” is a mistake. You close the door of the bathroom as well, although everybody knows what you do there.',
        ),
        pick('A flashlight app wants to have your contacts and your location. What do you think?', ['It does not need them, so why does it ask?', 'It is only being polite', 'All apps need that', 'It gets brighter with it'], 'It does not want to give you light. It wants to sell a list.'),
        note(
          'The law is on your side',
          'In the Philippines there is the **Data Privacy Act of 2012**, RA 10173. It applies to everybody who works with data about people: companies, schools, the barangay, and later also your capstone. The **National Privacy Commission** watches over it.',
          table(['Kind', 'Examples'], ['**Personal information**', 'name, address, phone number, photo'], ['**Sensitive** personal information', 'age, marital status, health, religion, race, grades, and numbers issued by the government']),
          'For the second kind, the rules are stricter.',
        ),
        sort('Personal, or sensitive personal?', { Personal: ['Your name', 'Your email address', 'Your home address'], Sensitive: ['Your health records', 'Your age', 'Your religion', 'Your grades'] }, 'Yes, also age and education. So a list with grades on the wall of the hallway is a problem.'),
        note(
          'Three rules for everybody who collects',
          list('**Transparency**: say what you collect, and why', '**Legitimate purpose**: only for that, not for something else later', '**Proportionality**: only what you need. A raffle does not need your mother’s maiden name'),
          'And if data gets out, and it can really hurt people, the commission **and** the people have to be told within **72 hours**.',
        ),
        pick('For a school event you should enter your religion, blood type and parents’ income. Which rule is broken?', ['Proportionality: that is more than necessary', 'None', 'It must be typed by hand', 'It is too short'], 'Ask what for. Often nobody knows, and the field disappears next year.'),
        note(
          'Your rights',
          table(['You may', 'For example'], ['be **informed**', '“What do you collect about me?”'], ['**access** it', '“Send me a copy”'], ['**correct** it', '“My name is written with one n”'], ['**object**', '“No more advertising calls”'], ['have it **erased** or blocked', 'if it is no longer needed or was collected unlawfully'], ['take it **with you**', 'data portability'], ['**complain**, and claim damages', 'to the National Privacy Commission']),
          'First write to the company itself, they need a data protection officer. If nothing happens, go to the commission.',
        ),
        match('Which right helps?', { 'They have written my birthday wrong': 'correct', 'What do they know about me at all?': 'access', 'I want to move to another service with my data': 'portability', 'Stop sending me ads': 'object' }, 'You do not have to give a reason why you want to know. It is your data.'),
        note(
          'What you can do today',
          steps('Go through the permissions of your apps: location “only while using”, microphone and contacts only if it makes sense', 'Delete accounts that you do not use anymore', 'Do not post a photo of your ID, your boarding pass or your new card. Yes, people really do that', 'Before you post others: ask. Also children. Especially children'),
        ),
        pick('Your friend posts his new driver’s license because he is so proud. What do you say?', ['Take it down: name, address, birthday and number are on it', 'Congratulations, great photo', 'Cover only the photo', 'Nothing, it is his business'], 'With that, somebody can open an account in his name. Proud he can also be with the car keys.'),
      ],
      ['Data says more than you told anybody.', 'RA 10173 protects you, the National Privacy Commission watches.', 'Transparency, legitimate purpose, proportionality.', 'Leaks have to be reported within 72 hours.', 'You may be informed, access, correct, object, erase, move, complain.'],
      [
        pick('What does proportionality mean?', ['Collect only what is really needed', 'Everybody gives the same amount', 'Collect as much as possible', 'Ask for money'], 'The less you have, the less can get out.'),
        pick('Within how many hours must a serious data leak be reported?', ['72', '24', '7', '720'], 'Three days, to the commission and to the people concerned.'),
        pick('Which one is sensitive personal information?', ['Health records', 'First name', 'Email address', 'Favorite color'], 'Stricter rules apply to it.'),
      ],
    ),

    lesson(
      'The law is online, too',
      'know what is punishable on the internet, and what to do if it happens to you',
      [
        note(
          'After ILOVEYOU',
          'In May 2000 a virus from Manila hit tens of millions of computers. The police found a suspect quickly, but had to let him go: there was no law that he had broken. Six weeks later there was the E-Commerce Act, and in 2012 the **Cybercrime Prevention Act**, RA 10175.',
          table(['Group', 'Examples'], ['Against computers and data', 'getting in without permission, listening in, deleting or changing data, bringing a system down'], ['With computers', 'fraud, forgery, **identity theft**'], ['With what is published', '**cyber libel**, among others']),
          'The law applies to everybody. “It was only a joke” and “the door was open” are not exceptions.',
        ),
        pick('A classmate left herself logged in at the library. You read her messages “for fun”. How does the law see that?', ['Access without permission is a crime, joke or not', 'She is to blame', 'It is allowed in a library', 'Only if you post something'], 'The open door is no invitation. The right thing: log her out, and tell her.'),
        note(
          'Libel',
          'If you publicly say something bad about a person that damages their reputation, that can be **libel**. Online the penalty is higher than on paper. For that you do not have to lie completely. A screenshot with a mean sentence is enough to cause trouble.',
          list('The **author** is responsible. In 2014 the Supreme Court said that simply liking or sharing does not make you guilty of it', 'If you add your own sentence, you are an author again', 'The person has **one year** to file a case, counted from the day on which they discovered the post. The Supreme Court confirmed that in April 2026'),
          careful('This is an overview, not legal advice. Laws and decisions change. If it gets serious: Public Attorney’s Office, or a lawyer.'),
        ),
        pick('You are angry about a store. What can you write without a big risk?', ['“I waited 40 minutes and my food was cold”, if it is true', '“The owner is a thief”', '“They surely poison people”', 'His private address'], 'Describe what you experienced. Do not judge the person, and do not guess.'),
        note(
          'Four more laws you should know',
          table(['Law', 'About'], ['RA 9995', 'photos and videos of an intimate kind: **making or sharing** them without consent is a crime. Also if the person once agreed to be filmed'], ['RA 11313, Safe Spaces Act', 'sexual harassment, also **online**: messages, comments, stalking'], ['RA 10627', 'bullying in schools, also cyberbullying'], ['RA 11934', 'every SIM card has to be registered']),
          'For everything that concerns children, there are additional and much stricter laws.',
        ),
        match('Which law?', { 'Somebody shares a private video of his ex': 'RA 9995', 'A stranger sends obscene messages again and again': 'RA 11313', 'Somebody breaks into an account': 'RA 10175', 'A company sells its customer list': 'RA 10173' }, 'You do not have to know the numbers by heart. But you have to know that there **is** a law.'),
        note(
          'If it happens to you',
          steps('Do not answer, do not pay, do not delete anything', '**Save the evidence**: screenshots with date, address and name of the account', 'Change passwords, log out all devices', 'Report it to the platform', 'Report it: hotline **1326** of the government for scams and cybercrime, day and night, or the cybercrime units of the PNP and the NBI', 'Tell somebody whom you trust. You are not the one who should be ashamed'),
        ),
        order('Somebody has made a fake account with your name and photo and writes to your friends. What do you do?', ['Save screenshots with the address of the account', 'Warn your friends', 'Report the account to the platform', 'If money or threats are involved: report it to the authorities'], 'First the evidence. When the platform deletes the account, everything on it is gone.'),
        pick('Somebody threatens to publish private photos if you do not pay. What is the most important rule?', ['Do not pay. Save everything, and get help', 'Pay, then it is over', 'Delete your accounts at once', 'Threaten back'], 'Whoever pays once is asked again. The police know this kind of blackmail very well, and you are not alone with it.'),
      ],
      ['RA 10175: access without permission, fraud, identity theft, cyber libel.', 'An open door is no invitation.', 'Describe what you experienced, do not insult.', 'First save the evidence, then report.', 'Hotline 1326. And tell somebody.'],
      [
        pick('Which law is the Cybercrime Prevention Act?', ['RA 10175', 'RA 10173', 'RA 8293', 'RA 9995'], '10173 is data privacy. Two numbers that look nearly the same, and appear together in every exam.'),
        pick('What do you do first if somebody threatens you online?', ['Save the evidence', 'Delete the chat', 'Pay', 'Answer angrily'], 'Without evidence it is only your word.'),
        pick('An unlocked computer in the lab, somebody is still logged in. What is right?', ['Log out and tell the person', 'Look around a bit', 'Post something funny', 'Change the password'], 'Everything else is access without permission.'),
      ],
    ),

    lesson(
      'Being decent',
      'disagree without making enemies, and help when somebody is attacked',
      [
        note(
          'There is a person at the other end',
          'You see letters. You do not see the face, no smile, no tears. And the other one sees only letters from you. That is why people write things that they would never say in the jeepney.',
          'The oldest rule of the internet is from 1994: **remember the human**. The rest follows from it.',
          list('Read it again before you send it. Would you say it to her face?', 'Irony does not travel well. Without a face, half of the people take it seriously', 'CAPITALS are shouting', 'Answer to **what** was said, not to **who** said it'),
        ),
        pick('Somebody writes in your group chat: “Your part of the project is garbage.” What helps?', ['“Which part exactly? Let us talk at 4.”', '“Yours is worse.”', 'Leave the group', 'A screenshot for everybody'], 'Go from the insult back to the matter, and from text to voice. Most fights end after two minutes of talking.'),
        note(
          'Work mail and chat',
          'You will write to professors, customers and bosses. Three lines, and people want to work with you:',
          said(`**Subject:** IT101, Section 1-A: question about Lab 2
Good morning, Ma’am Reyes,
I am Ana Cruz from Section 1-A. In Lab 2, question 3, it says “print the total”. Do you mean with or without the discount? I will continue with question 4 in the meantime.
Thank you,
Ana Cruz`),
          'Who you are, what it is about, **one** clear question, and what you do until then. Not “Hi maam pwede po magtanong” at 11 p.m., and then silence.',
        ),
        order('A good message to somebody busy.', ['A subject that says what it is about', 'Who you are', 'The question, precisely', 'Thanks and name'], 'Whoever can answer with one sentence answers today.'),
        note(
          'Bullying does not stop at the gate',
          'In the past it was over when you were at home. Now it comes along in your pocket, at night as well, and everybody watches. Cyberbullying means: **again and again**, on purpose, against somebody who can hardly defend themselves.',
          table(['Who', 'Can do'], ['The one who is hit', 'not answer, save it, block, tell somebody'], ['The one who does it', 'stop, delete, apologize. It is never too late'], ['**The ones who watch**', 'the most of all']),
          'Whoever laughs, likes or keeps quiet is the audience. Without an audience the show is over.',
        ),
        pick('In the class group they are making fun of Paolo, for days. You like nobody there more than him. What helps him the most?', ['Write to him that you see it and that it is not okay, and tell a teacher', 'Send a laughing emoji so that nobody notices you', 'Leave the group', 'Insult the others'], 'One message from one person changes a lot. You do not have to be a hero in front of everybody.'),
        note(
          'It stays',
          'Everything you post can be copied, saved, and shown again in ten years. Companies look people up before they hire them. That is not a threat, only a fact, and it works in your favor as well: a tidy GitHub, a helpful answer in a forum, a project with a photo.',
          list('Search your own name, once a year, in a private window', 'Old accounts: delete them or clean them up', 'Before you post: would it be fine on a poster next to your face, at the entrance of the school?'),
        ),
        sort('Would you want a future employer to find it?', { 'Yes, please': ['Your capstone with a short video', 'A patient answer to a beginner in a forum'], 'Better not': ['“My boss is an idiot”, with his name', 'A video from the party, at 4 a.m.'] }, 'Employers were young once, too. But they did not have a phone.'),
        match('What do you do?', { 'Somebody writes nonsense about your favorite band': 'ignore it', 'Somebody asks a beginner’s question': 'answer kindly, or scroll on', 'Somebody is threatened': 'save it and report it', 'You were wrong': 'say so, and correct it' }, 'The last one is the rarest sentence on the internet: “You are right, I was mistaken.” Try it. It does not hurt.'),
      ],
      ['Remember the human.', 'Answer to what was said, not to who said it.', 'Bullying lives from its audience.', 'Who you are, one clear question, thanks.', 'It stays. That can also be good for you.'],
      [
        pick('What makes cyberbullying different from a single stupid comment?', ['It happens again and again, and on purpose', 'It is in English', 'It has more letters', 'It is anonymous'], 'And the other one can hardly defend themselves.'),
        pick('What can people who only watch do?', ['Not play along, support the person, tell somebody', 'Nothing', 'Film it', 'Wait until it is over'], 'Without an audience the show ends.'),
      ],
    ),

    lesson(
      'Buying, paying, being cheated',
      'pay online without being robbed, and see through a scam in ten seconds',
      [
        note(
          'Money without paper',
          table(['Way', 'Good', 'Watch out'], ['E-wallet', 'fast, no bank account needed', 'whoever has your phone and PIN has your money'], ['Card', 'you can dispute a payment', 'never give the three digits on the back to a person'], ['Bank transfer', 'cheap for big amounts', 'sent is sent'], ['Cash on delivery', 'you see the parcel first', 'mostly you may not open it before paying'], ['**OTP**', 'a second lock', 'it is a **key**. You do not hand out keys']),
          'The one-time password proves that it is really you. Nobody from any bank, any store, any government will ever ask you for it. Not once. Not even “for verification”.',
        ),
        pick('Somebody calls from “the bank”, knows your full name, and says: “To stop a payment, please read the code from the SMS.” What is it?', ['A scam. The code is the key to your money', 'The bank, they know my name', 'A test', 'A wrong number'], 'Your name is in a hundred leaked lists. The code would **trigger** the payment, not stop it. Hang up, and call the number on the back of your card.'),
        note(
          'All scams are built the same',
          'They change the story every month. Behind it are always the same four pieces:',
          table(['Piece', 'Sounds like'], ['**Hurry**', '“Only today!” “Your account will be locked in 30 minutes!”'], ['**Strong feeling**', 'fear, greed, love, pity'], ['**Authority**', 'bank, police, courier, your boss, your cousin with a new number'], ['**Unusual way**', 'a link, an app, gift cards, “do not tell anybody”']),
          key('Hurry plus money plus secret: that is a scam. Always.'),
          'Not stupidity makes people fall for it, but a bad moment: tired, in a hurry, in love. It can happen to everybody. So a rule is better than cleverness: **never pay within the first ten minutes.**',
        ),
        match('Which scam is it?', { '“Your parcel is stuck. Pay 45 pesos here”': 'phishing with a fake link', '“Hi Ma, this is my new number, I need money”': 'pretended relative', '“Like videos, earn 3,000 a day. First a small deposit”': 'task scam', '“Guaranteed 20% per month”': 'investment scam' }, 'Guaranteed and high: that does not exist. If it did, they would not tell you.'),
        note(
          'Read the address',
          'A link shows you who is behind it. You only have to know **where** to look: at the part right before the first single slash, and read it from the end.',
          raw('txt', `mybank.com.ph.verify-now.xyz/login
              ^^^^^^^^^^^^^^
              the owner. Not mybank!

online.mybank.com.ph/login
       ^^^^^^^^^^^^^
       this one is right`),
          'The lock symbol only means that nobody listens on the way. A robber can also have a lock on his door. So never go to a bank over a link in a message. Type it yourself, or open the app.',
        ),
        pick('Which address really belongs to mybank.com.ph?', ['`https://login.mybank.com.ph`', '`https://mybank.com.ph.login-check.net`', '`https://mybank-com-ph.info`', '`https://mybank.verify.com.ph.co`'], 'Read from the end: .ph, .com, mybank. Whatever stands **in front** of it, only the bank can give out.'),
        note(
          'Do not lend your account',
          '“You get 2,000 pesos if I may use your e-wallet for a day.” That sounds easy. In truth the money of cheated people runs through your account, and it is your name that the police find. That is called a **money mule**, and since 2024 there is a law of its own against it, RA 12010.',
          careful('Do not lend, rent or sell your account. Not to friends either. It is a crime, also if you “did not know”, but could have.'),
        ),
        order('You have just sent money to a scammer. What now?', ['Call your bank or e-wallet at once and ask them to hold it', 'Change your password and PIN', 'Save everything: chats, numbers, receipts', 'Report it to hotline 1326'], 'Minutes count. As long as the money has not been moved on, there is a chance.'),
        note(
          'Buying smart',
          list('Look at reviews with **three stars**. The best and the worst are often bought', 'A price that is far too low is information, not luck', 'Pay **inside** of the platform. If the seller wants to continue on another app, he wants to get around the protection', 'Film when you open the parcel. It is the best proof', 'You have rights online as well: against the seller at the DTI. The Internet Transactions Act of 2023 also makes platforms responsible in certain cases'),
        ),
        sort('A good sign, or a warning?', { 'Good sign': ['Many different reviews over years', 'Payment inside of the platform', 'A real address and phone number'], Warning: ['“Pay directly to my GCash, it is cheaper”', '80% off, only for the next 10 minutes', 'The shop was created three days ago'] }, 'One warning: be careful. Two: leave.'),
      ],
      ['An OTP is a key. Nobody ever needs it from you.', 'Hurry, feeling, authority, an unusual way: scam.', 'The owner of a link stands right before the first single slash.', 'Never lend your account.', 'Sent by mistake? Call the bank at once, then 1326.'],
      [owner, owner, pick('Who may you tell an OTP?', ['Nobody', 'The bank', 'The police', 'Your best friend'], 'Not once, for no reason.'), pick('What is a money mule?', ['Somebody through whose account stolen money runs', 'A slow bank', 'A delivery rider', 'A kind of e-wallet'], 'And it is that person who is found first.')],
    ),

    lesson(
      'AI in everyday life',
      'explain roughly how a chatbot works, and use it without becoming stupid',
      [
        note(
          'A very good guesser',
          'You type “Magandang” into your phone, and it suggests “umaga”. A chatbot does the same, only enormously better. It has read a big part of the internet, and works out, word by word: what is most likely to come **next**?',
          table(['After “The capital of the Philippines is”', 'Chance'], ['Manila', 'very high'], ['a', 'low'], ['Cebu', 'very low'], ['banana', 'nearly zero']),
          'From this simple idea come poems, programs and explanations. That is amazing. But do not forget what it does **not** do: it does not look into a book of truths. It says what **sounds** right.',
        ),
        pick('A chatbot gives you a book title with author, year and page. The book does not exist. How can that be?', ['It has put together something that sounds likely', 'It is lying on purpose', 'The library is wrong', 'The internet was slow'], 'This is called a hallucination. Everything has the right form, only the content was never there.'),
        note(
          'What it is good at, and what not',
          table(['Good', 'Careful'], ['Explain something in other words', 'numbers, dates, laws, quotes'], ['Suggest, sort, shorten', 'what happened yesterday'], ['Find the mistake in your code', 'medicine and money'], ['Practice an interview with you', 'everything that you cannot check yourself']),
          key('Use it for things that you can check. The rest is trust in a stranger who never says “I do not know” loudly enough.'),
        ),
        sort('Ask the AI, or somebody else?', { 'AI is fine': ['Give me five ideas for a title', 'Explain recursion with a story', 'Is this sentence correct English?'], 'Better a real source': ['How much of this medicine may my baby have?', 'What is the deadline for enrollment?', 'Which law applies in my case?'] }, 'Ask yourself: what happens if the answer is wrong, and would I notice?'),
        note(
          'In school',
          'If it writes your essay, you get the grade, and it gets the exercise. Like sending somebody else to the gym.',
          table(['Makes you better', 'Makes you weaker'], ['“Ask me questions about this chapter”', '“Write my reaction paper”'], ['“Why is my solution wrong? Do not tell me the answer”', '“Give me the solution”'], ['“What could a critic say about my text?”', 'copying without reading']),
          'And ask what the rules are. In some subjects it is allowed, in others not, in many you have to say so. If you are not sure, ask **before**, not after.',
        ),
        pick('You do not understand a task in programming. Which request helps you the most in the exam next week?', ['“Give me a hint, but not the solution”', '“Solve it”', '“Solve it and explain it”', '“Is the exam difficult?”'], 'In the exam you are alone with your head. Train that one.'),
        note(
          'It learned from us',
          'An AI that was trained with the photos and texts of the world has also learned the prejudices of the world. A program that chose applicants preferred men, because in the past mostly men had been hired. Nobody had programmed that. It was in the data.',
          list('Who is missing in the data? Languages like Waray or Ilocano, dark skin, old people', 'Who decides in the end? If a program refuses a loan, a **person** has to be able to explain why', 'Who earns, who is replaced, whose pictures were used without asking? There are lawsuits about that all over the world'),
        ),
        pick('An AI recognizes faces of light-skinned men very well and those of dark-skinned women badly. What is the most likely reason?', ['It saw far fewer of them during training', 'The camera is broken', 'It does not like them', 'That is by chance'], 'A real study from 2018 found exactly this. After it was published, the companies improved their programs.'),
        note(
          'What you type in',
          'Whatever you write there lands on somebody else’s computer. So no passwords, no health records of others, no exam questions of your school, no secret code of your company.',
          'And what comes out is your responsibility. If you hand it in, sign it or send it, it is **yours**, with every mistake. “The AI said so” has not helped anybody yet, including some lawyers who quoted invented judgments in court.',
        ),
        match('What is it called?', { 'It invents a source': 'hallucination', 'It repeats the prejudices of its data': 'bias', 'A real-looking video that never happened': 'deepfake', 'What you type in': 'prompt' }, 'Four words that you will hear for the rest of your working life.'),
      ],
      ['A chatbot predicts what sounds right. It does not look things up by itself.', 'Use it for what you can check.', 'Let it ask you, not work for you.', 'Its prejudices come from the data.', 'What you hand in is yours, mistakes included.'],
      [
        pick('What is a hallucination of an AI?', ['An invented answer that sounds right', 'A crash', 'A dream', 'A virus'], 'With perfect grammar, and complete confidence.'),
        pick('Who is responsible for the mistakes in a text that an AI wrote and you handed in?', ['You', 'The AI', 'The company', 'Nobody'], 'Your name is on it.'),
      ],
    ),

    lesson(
      'Work in the digital age',
      'say how work is changing, and what you can do to still be needed in ten years',
      [
        note(
          'It was always changing',
          'There was a job called “computer”: people, mostly women, who calculated all day. There were lamplighters, telephone operators, typists. The jobs disappeared. The people found others, but not everybody, not at once, and not without pain.',
          'Mostly a machine does not take a whole job. It takes **tasks** out of it. Ask for each task: is it always the same? Does somebody mind if a machine does it? What happens if it goes wrong?',
        ),
        sort('How easily can a machine do it?', { 'Easily': ['Typing numbers from paper into a table', 'Sorting mails by topic', 'The same report every Monday'], 'Hardly': ['Calming down an angry customer', 'Repairing a pipe in an old house', 'Deciding what should be built at all'] }, 'Repeating is easy. Hands, trust and judgment are hard.'),
        note(
          'What it looks like here',
          list('**BPO**: call centers and back offices are one of the biggest employers of the country. The simple questions go to chatbots, the difficult ones stay with people, and get more difficult', '**Freelancing**: Filipinos work for customers all over the world, from their own room', '**Gig work**: riders and drivers get their orders from an app. The app decides who gets what, and how much. Who is the boss then?', '**Remote**: no EDSA, more freedom, and nobody who sends you home'),
        ),
        pick('A rider is suddenly blocked by the app and does not know why. Which question is behind that?', ['May a program decide about people without an explanation and without somebody to talk to?', 'Is the app pretty enough?', 'Is the motorcycle too slow?', 'Are there too few orders?'], 'You will build such programs one day. Then you decide if there is a button “talk to a person”.'),
        note(
          'Freelancing without tears',
          steps('**Portfolio** first: three small things that work are better than a list of 20 words', 'Write down **what** is included, how many changes, until when, how much', '**Half before**, half after. Always. Also with cousins', 'Set aside money for tax, and for the month in which nobody writes', 'Say no to “it is good for your portfolio”, if you have one already'),
          'A price is not an insult. If somebody finds it too high, they may leave.',
        ),
        value('You take a project for 24,000 pesos and work 60 hours on it. How much is that per hour?', 400, '24,000 / 60 = 400. Now subtract electricity, tax and the week in which you looked for the customer. That is why you calculate **before** you name a price.'),
        note(
          'What remains',
          'Nobody knows which programming language will be in demand in ten years. But these things were always in demand:',
          bars([['read', 9], ['write', 9], ['ask', 8], ['learn', 10], ['finish', 10]], { cap: 'Not scientific, but ask anybody who hires people', h: 90 }),
          list('**Learning**: understanding something new in a week, from the manual', '**Explaining**: to somebody who does not know it', '**Asking** until you know what they really need', '**Finishing**: the last 10%, that nobody enjoys', '**Being reliable**: “I will call you at four”, and then calling at four'),
        ),
        pick('Two applicants. One knows five languages and has never finished anything. The other one knows one and has three small apps online. Who has better chances?', ['The second one', 'The first one', 'Both the same', 'Neither'], 'Finished and visible beats started and promised.'),
        match('What helps against what?', { '“AI will replace me”': 'learn to use it, and learn what it cannot do', '“I have no experience”': 'build something small and put it online', '“I do not know my price”': 'calculate your hours honestly', '“I never switch off”': 'fixed hours, and the phone in another room' }, 'None of this is magic. Most people simply do not do it.'),
      ],
      ['Machines take over tasks, rarely whole jobs.', 'Repeating is easy for them. Judgment, trust and hands are hard.', 'If a program decides about people, somebody has to be able to explain it.', 'Half before, half after, everything in writing.', 'Finished and visible beats started and promised.'],
      [
        pick('Which task is the easiest to automate?', ['Copying data from forms into a table', 'Comforting a patient', 'Negotiating with a difficult customer', 'Repairing a roof'], 'Always the same, and clear rules.'),
        pick('What do you agree on before you begin a freelance project?', ['What is included, until when, how much, and a down payment', 'Nothing, trust is enough', 'Only the color', 'Your favorite music'], 'In writing. A chat message is enough, but it has to exist.'),
      ],
    ),

    lesson(
      'Who is left outside',
      'explain the digital divide, and build things that more people can use',
      [
        note(
          'Not everybody is online',
          'For you the internet is like water from the tap. For about a quarter of the people in the world there is no tap. And even with one, it is not the same water.',
          lanes([['1. Access: is there a signal at all?', 100, 'signal'], ['2. Money: can I pay for it?', 78, 'load, device'], ['3. Skill: can I use it?', 60, 'can use it'], ['4. Use: does it help my life?', 42, 'helps me']], { cap: 'At each step some people are lost. A sketch, not measured numbers' }),
          'This gap is called the **digital divide**. It is not only about cables.',
        ),
        sort('Which step is missing?', { Access: ['No cell tower in the valley', 'The island has electricity for six hours a day'], Money: ['Load is gone by Thursday', 'One phone for a family of five'], Skill: ['Lola does not dare to press a button', 'The form exists only in difficult English'] }, 'A free laptop helps against the second one, not against the first and the third.'),
        note(
          'Here',
          '7,641 islands. A cable to each one is expensive, and a company calculates: 300 inhabitants, 40 pesos each. So it does not build. That is why there is the law on **free internet in public places**, RA 10929, from 2017, and why satellites are interesting for schools in the mountains.',
          'During the pandemic it became visible for everybody. Classes moved online, and children climbed onto roofs to find a signal.',
        ),
        pick('A company does not build a cell tower on a small island. Why not?', ['It costs more than it earns there', 'There are laws against it', 'Islands have no waves', 'Nobody lives there'], 'That is not evil, it is arithmetic. That is why such things are a task for the state, too.'),
        note(
          'When everything goes online',
          'The appointment only online. The aid only with an app. The concert only with a QR code. For most people practical, for some a locked door:',
          list('Lolo has a phone with buttons', 'Mang Tino is blind, and the form does not work with his screen reader', 'Aling Rosa cannot read well', 'Jun has a phone from 2016 with 200 MB free'),
          key('If you build something that everybody **has to** use, there must be a way for those who cannot.'),
        ),
        note(
          'You can do something about it',
          'You are the one who builds these things. Four decisions that cost you an afternoon:',
          table(['Decision', 'Who it helps'], ['Works on an old phone and with little data', 'everybody with load for ten pesos'], ['Simple words, also in Filipino', 'most people, even if they do not say so'], ['Big letters, good contrast', 'everybody over 40, and everybody in the sun'], ['Works without the internet for a while', 'everybody in the MRT, and on every island']),
          'The app that you are holding does this: it works offline. That was not an accident.',
        ),
        value('A page has 6 MB. With a data package, 1 GB costs 50 pesos. How many visits can you make with 1 GB (1,000 MB)? Whole number.', 166, '1,000 / 6 = 166. With 0.5 MB it would be 2,000. Large pictures are paid by the visitors.'),
        pick('Your barangay wants an app for requesting certificates. What do you suggest?', ['An app, and in addition a window where somebody helps', 'Only the app, that is the future', 'Only paper, that is safer', 'An app that needs the newest phone'], 'The app takes 80% off the line. So the clerk has time for the other 20%.'),
        match('What helps?', { 'The signal comes and goes': 'the app saves offline and sends later', 'She sees badly': 'big text, good contrast', 'He only speaks Cebuano': 'translation', 'Old phone, little space': 'a small web page instead of an app' }, 'Each of these is one line in your list of requirements. In Systems Analysis you will write such lists.'),
        note(
          'The end of the only minor',
          'You have learned nothing here that a computer needs. Only what people need who live with computers. In a year you will have forgotten what RA 10929 is. Do not forget these four:',
          list('Stop before you share', 'An OTP is a key', 'There is a person at the other end', 'Somebody cannot use what you are building'),
        ),
      ],
      ['The divide has four steps: access, money, skill, use.', 'If everybody has to use it, there must be a way for those who cannot.', 'Small, simple, offline, big letters: that is what helps.', 'You decide who can use what you build.'],
      [
        pick('What is the digital divide?', ['Some people can use technology, others cannot', 'A broken cable', 'Two operating systems on one disk', 'The difference between 4G and 5G'], 'Because of signal, money, skill, or because it was not built for them.'),
        (r) => {
          const mb = one(r, [2, 4, 5, 8, 10]);
          return value(`A page has ${mb} MB. How many visits fit into 1,000 MB of data?`, 1000 / mb, `1,000 / ${mb} = ${1000 / mb}. Every MB less helps somebody.`);
        },
      ],
    ),

    lab(
      'One morning in the group chat',
      'Eight messages. Which ones do you believe, and which ones do you share?',
      note('7:12 a.m.', 'The family group has 34 members and never sleeps. This morning there are eight new messages. All of them are invented for this lab, but you have seen each of them before, haven’t you?'),
      pick('Tita Baby: “BREAKING! School suspended tomorrow in the whole city!!! Pass it on!” With a screenshot. What do you do first?', ['Look at the page of the city or the school', 'Pass it on, it could be important', 'Write “fake!!!” with ten exclamation marks', 'Stay at home tomorrow'], 'If it is true, it is there. And look at the date in the screenshot.'),
      pick('The screenshot says “August 14”. Today is June 9. What is it?', ['Real, but old. So misinformation: Tita did not notice', 'Disinformation by Tita', 'True', 'A joke'], 'Answer kindly: “Tita, that one is from last year. Here is the official page.” And she will check next time. Maybe.'),
      pick('Kuya Jun: “I doubled my money in 2 weeks! Guaranteed! DM me!” But Kuya Jun never writes with exclamation marks. What is the most likely thing?', ['His account was taken over', 'He is rich now', 'He has a new job', 'It is his birthday'], 'Call him. On the phone, not in the chat. Whoever has the account answers in the chat, too.'),
      order('What do you do about Kuya Jun?', ['Call him', 'Warn the group', 'He changes his password and logs out all devices', 'He reports what happened'], 'The group is warned before the first cousin has “invested”.'),
      pick('Lolo: “Boiled garlic water cures dengue in 2 days. The doctors do not tell you.” Why is this one dangerous?', ['Somebody could try it instead of going to a doctor', 'Garlic is expensive', 'It smells', 'It is not dangerous'], 'With wrong health tips the damage is real. Write to him that dengue belongs in a hospital, without making fun of him in front of everybody.'),
      sort('The rest of the morning. What is it?', { 'Harmless': ['“Good morning po” with a rose and sparkles'], 'Check it first': ['“Rice price drops to 20 pesos everywhere from Monday”'], 'Scam': ['“Your e-wallet is locked. Verify within 1 hour: bit.example/x7”'] }, 'The rose may be shared. It has never hurt anybody, only the memory of your phone.'),
      pick('Ate Liza shares a video in which a well-known doctor advertises a miracle pill. The lips do not quite match the voice. What do you do?', ['Look at the official page of the doctor, and search “doctor name + scam”', 'Buy one, to be on the safe side', 'Watch it again', 'Count the views'], 'Deepfakes with famous doctors are common. Mostly there is already a warning on the real page.'),
      match('What would you write into the group?', { 'Old announcement': 'the link to the official page', 'Taken-over account': '“Do not send Jun any money, I am on the phone with him”', 'Garlic against dengue': '“With fever please to a doctor, Lo, I will drive you”' }, 'Friendly, short, with a way out. Nobody has ever changed their mind because they were laughed at.'),
      value('One of the 34 members shares the garlic message into two more groups with 50 people each. How many people can read it now, if nobody is in two groups?', 134, '34 + 100. After one single click. And then it goes on.'),
      pick('It is 7:40 a.m. You have read eight messages and shared one. Which one?', ['The link to the official page', 'The garlic', 'The guaranteed money', 'The locked wallet'], 'That was a good morning. Go to school, there are classes.'),
    ),
  ], { more },
);

function chain0() {
  return value('You share something with 10 people, each of them with 10 others, and so on. How many **new** people hear it in the fourth round?', 10000, '10 × 10 × 10 × 10. It takes minutes. The correction comes on Thursday, and reaches 12.');
}
