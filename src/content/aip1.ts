/** AI Prompt Engineering, classes 1 to 6. Nothing here needs a model: small ones run in the lesson, big ones are only quoted. */
import { bill, builder, contract, nextWord, pieces, sight, spot, vote } from './toys/ai.ts';
import { careful, chat, fillraw, int, key, lab, lesson, list, match, note, one, order, pick, prints, raw, sort, steps, table, value, type Maker } from './types.ts';

/* -------------------------------------------------------- questions with new numbers */

const tokens: Maker = (r) => {
  const w = int(r, 2, 15) * 150;
  return value(`An English text has ${w.toLocaleString('en-US')} words. As a rule of thumb, 3 words are 4 tokens. How many tokens is that?`, (w / 3) * 4, `${w.toLocaleString('en-US')} / 3 · 4. In most other languages, it is more.`);
};
const costs: Maker = (r) => {
  const q = one(r, [1000, 2000, 5000, 10000] as const);
  const t = one(r, [500, 1000, 2000, 4000] as const);
  const p = one(r, [1, 2, 3, 5] as const);
  return value(`Your app sends ${q.toLocaleString('en-US')} questions a month, with ${t.toLocaleString('en-US')} tokens each. A million tokens cost ${p} ${p === 1 ? 'dollar' : 'dollars'}. How many dollars is that for the questions?`, (q * t * p) / 1e6, `${q.toLocaleString('en-US')} · ${t.toLocaleString('en-US')} = ${((q * t) / 1e6).toLocaleString('en-US')} million tokens, times ${p}. The answers are paid separately, and are usually several times as expensive.`);
};
const chain: Maker = (r) => {
  const [p, n, a] = one(r, [[95, 10, 60], [95, 20, 36], [90, 5, 59], [98, 20, 67], [99, 50, 61], [90, 10, 35]] as const);
  return value(`A model is right in ${p}% of the single facts. A text has ${n} of them. In how many percent of such texts is everything right? Round to a full number.`, [a, a - 1, a + 1], `${p / 100} to the power of ${n} = ${(Math.pow(p / 100, n)).toFixed(2)}. Each one alone looks harmless.`);
};
const part: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['“The readers are parents who have never used an app.”', 'For whom', 'Then it knows which words it may use.'],
    ['“A table with two columns: problem, solution.”', 'Form', 'What it should look like.'],
    ['“Use only what stands in the text below.”', 'Limits', 'Otherwise it fills the gaps by itself.'],
    ['“The store opens at 6 on Sundays from now on.”', 'Facts', 'It cannot know that. You have to say it.'],
    ['“Write an invitation.”', 'Task', 'The verb. Without it, it has to guess what you want.'],
  ] as const);
  return pick(`Which part of a prompt is this? ${text}`, [right, ...['Task', 'Facts', 'For whom', 'Form', 'Limits'].filter((x) => x !== right).slice(0, 3)], why);
};

export const AIP1 = [
  lesson(
    'What a language model does',
    'explain in three sentences how a chatbot writes, and what it cannot know',
    [
      note(
        'It guesses the next word',
        nextWord,
        'That is all. A **language model** reads what is there, and calculates for every possible word: how well would you fit next? One of them is chosen, put at the end, and it begins again. The big ones do exactly the same, only much better.',
      ),
      value('In the forty sentences, “ana buys” is followed twice by rice, once by coffee, and once by fish. How many percent does the tiny model give to rice? (Temperature 1: it takes the numbers as they are.)', 50, '2 of 4. It does not know what rice is. It has only counted. And still “ana buys rice” makes sense.'),
      note(
        'From forty sentences to a chatbot',
        table(['Step', 'What happens'], ['**Reading**', 'trillions of words from books, pages and code. Billions of numbers are set so that the next word is guessed better and better'], ['**School**', 'people and other models judge answers: this one is helpful, that one is not. So it learns to answer, and not only to go on writing'], ['**Work**', 'you ask. The numbers do not change any more']),
        'The tiny one looks at the last two words. A real one looks at **everything** that stands before, and decides which of it matters now. In “The bank was closed, so she sat down at the river”, it must find out which bank is meant. This part is called **attention**.',
      ),
      sort('What can a model know all by itself?', { 'Perhaps': ['What happens in a famous novel', 'How a loop works in Java', 'The capital of Mongolia'], 'Not by itself': ['What time it is', 'Who won yesterday', 'What you wrote in another chat last week', 'The prices in your store'] }, 'It has stopped reading at some point (**knowledge cutoff**), and it only sees what is in front of it. Apps can give it more: a clock, a search, notes about you. But then somebody has built that in.'),
      note(
        'What it is not',
        list('**No search engine**: it does not look anything up, unless it has got a search as a tool', '**No calculator**: it guesses 4,817 · 23 like a word. Often right, often nearly right', '**No memory**: after the chat, it has forgotten you', '**No person**: it writes “I think” and “I am sorry” because people write like that'),
        careful('It sounds equally sure when it is right and when it is wrong. The tone tells you nothing.'),
      ),
      pick('You write: “No, 17 is not a prime number!” The chatbot answers: “You are right, I apologize for the mistake.” What has happened?', ['After such a sentence, an apology is what usually follows', 'You have convinced it', '17 is really not a prime number', 'It has looked it up again'], '17 is a prime number. Models tend to agree with you, because people liked such answers. So “But it said I was right” proves nothing.'),
      note(
        'Some of them think first',
        'Newer models can write notes for themselves before they answer, sometimes several pages. They try something, notice a mistake, begin again. That makes them much better at riddles, mathematics and code. It also takes longer, and you pay for the notes.',
        'So do not always take the biggest one. For “Is this mail friendly?”, a small one is enough, and it answers at once.',
      ),
      sort('Which one do you take?', { 'A small, quick one': ['Is this mail a complaint?', 'Correct the spelling', 'Say in one sentence what this is about'], 'One that thinks first': ['Find the mistake in this proof', 'Plan the tables for a hospital', 'A riddle with five conditions'] }, 'If a person could do it while brushing his teeth, the small one can do it, too.'),
      order('What happens between your question and the answer?', ['Your text is cut into pieces', 'Every piece becomes a row of numbers', 'Many layers calculate with all of them', 'Every possible next piece gets a probability', 'One of them is chosen, and put at the end', 'Everything again, until the answer is finished'], 'So it does not know at the beginning how its sentence will end.'),
      match('Which word is it?', { 'The billions of numbers in it': 'Parameters', 'Setting these numbers': 'Training', 'What you write to it': 'Prompt', 'The day on which it stopped reading': 'Knowledge cutoff', 'Which words before matter now': 'Attention' }, 'And the whole thing is called an LLM: large language model.'),
    ],
    ['A language model guesses the next word, again and again.', 'It does not look up, does not calculate, and does not remember.', 'It sounds sure, also when it is wrong.', 'It likes to agree with you.', 'It only knows what it has read, and what is in front of it.'],
    [pick('Why does a chatbot not know who won yesterday?', ['It stopped reading before that', 'It is not interested in sports', 'It may not say it', 'It has forgotten it'], 'Unless the app gives it a search.'), pick('What changes in the model while you chat with it?', ['Nothing', 'It learns your name forever', 'It gets smarter with every answer', 'Its parameters are set anew'], 'Everything it seems to remember stands in the text that is sent along.')],
  ),

  lesson(
    'Tokens, window, temperature',
    'estimate what a request costs, and why a long chat forgets its beginning',
    [
      note(
        'Pieces instead of letters',
        pieces,
        'These pieces are called **tokens**. Common words are one piece, rare ones fall apart. In English, a token is about four letters, or three quarters of a word. Filipino, names, numbers and code need more: they cost more, and the window is full earlier.',
      ),
      pick('A model says that there are two r in “strawberry”. Why does it find such an easy question hard?', ['It sees two or three pieces, and no single letters', 'It cannot count at all', 'It does not know the word', 'Its temperature is too low'], 'It is as if somebody asked you how many strokes are in a word that you only heard. Newer ones write the letters down one by one first. That helps.'),
      value('A story has 600 English words. 3 words are about 4 tokens. How many tokens is it?', 800, '600 / 3 · 4 = 800.'),
      note('What it sees at once', sight, 'The **context window** is everything that the model can see: rules, conversation, documents, and its own answer. Today, windows are big enough for a whole book. But full is not good: it gets slower, more expensive, and it overlooks more.'),
      value('Every question has 100 tokens, every answer 300. The app always sends the whole conversation along. How many tokens are sent with the third question?', 900, 'Question 1, answer 1, question 2, answer 2, question 3: 100 + 300 + 100 + 300 + 100. Long chats get more and more expensive.'),
      note(
        'The important things to the edges',
        'In a long text, models read the beginning and the end most carefully. What stands in the middle is overlooked more easily. So:',
        list('First the long document, then the question. Not the other way round', 'Repeat an important rule at the end', 'New topic, **new chat**. Otherwise the old one keeps talking', 'If a chat gets long: “Sum up what we have decided”, and begin a new one with that'),
      ),
      order('You want to ask something about a contract with 30 pages. In which order?', ['One sentence: what this is about', 'The contract, between two clear marks', 'Your question', 'What the answer should look like'], 'When it begins to write, the question is still fresh.'),
      note(
        'Temperature',
        'You have seen it in the toy: it decides how brave the choice is.',
        table(['Value', 'Effect', 'Good for'], ['0', 'always the most probable word', 'sorting, extracting, code'], ['0.7', 'mostly the probable ones', 'normal texts'], ['above 1', 'also the unlikely ones', 'names, ideas, poems']),
        '0 means “always similar”, and not “always right”. If the most probable answer is wrong, you get the wrong one every time. Some models that think first do not have this wheel any more. In chat apps, you do not see it either.',
      ),
      sort('Turn it up, or down?', { Down: ['Fetch the total out of a receipt', 'Is this mail spam?', 'Translate a manual'], Up: ['Twenty names for a dog', 'A funny excuse for being late', 'Titles for a song'] }, 'Down when there is one right answer, up when you want a choice.'),
      note('What it costs', bill, 'You pay for what you send, and more for what it writes. For yourself, that is cents. With a thousand users, it is a bill that should be in your plan.'),
      pick('With every question, your app sends the whole manual along, 40,000 tokens. What saves the most?', ['Only send the pages that fit the question', 'Ask in fewer words', 'Lower the temperature', 'Say “please answer briefly”'], 'Three pages instead of two hundred. How one finds them comes in class 7. Many providers also give a discount if the beginning is always the same (**caching**).'),
    ],
    ['Tokens are pieces of words: about 4 letters in English.', 'The window is everything it sees at once.', 'The app sends the whole conversation again each time.', 'First the document, then the question.', 'Temperature 0: always similar, but not always right.'],
    [tokens, costs, pick('A long chat gets more and more confused. What helps?', ['Sum it up, and begin a new one', 'Write in capital letters', 'Raise the temperature', 'Wait for an hour'], 'Everything old is still in the window, also what was wrong.')],
  ),

  lesson(
    'A good prompt',
    'write a prompt that a stranger could work with',
    [
      note(
        'The new colleague',
        'Imagine a new colleague. He has read everything, works at lightning speed, and has started five minutes ago. He knows nothing about you, your store, your teacher. What would you tell him?',
        chat('you: Write something about our event.', 'ai: Join us for an unforgettable experience full of excitement and inspiration! Save the date …'),
        chat('you: Write an invitation to our game night. It is for first-year students who do not know anybody yet.\nFriday, 6 pm, room 204, free, no sign-up. Bring a game if you have one.\nFour sentences at most, friendly, without exclamation marks.', 'ai: New here, and nobody to play with yet? We feel the same. Come to room 204 on Friday at 6 pm, there will be games and people. It is free, and if you have a favorite game, bring it.'),
        'The second one is not longer because of magic words. It is longer because of **facts**.',
      ),
      note('Five parts', table(['Part', 'Question'], ['**Task**', 'What should it do? One verb: write, compare, shorten, find'], ['**Facts**', 'What does it have to know that it cannot know?'], ['**For whom**', 'Who reads it, and what for?'], ['**Form**', 'How long, which tone, a list, a table?'], ['**Limits**', 'What may it not do? What if something is missing?']), builder),
      sort('Which part is it?', { Facts: ['We moved to Rizal Street in May'], 'For whom': ['My grandmother should understand it'], Form: ['Three bullet points, each under ten words'], Limits: ['Do not invent any prices', 'If you are not sure, ask me'] }, 'Not every prompt needs all five. But when an answer is bad, it is nearly always because one of them is missing.'),
      pick('Which prompt gives you the most for your exam?', ['“Ask me ten questions about normal forms, one after the other. After each answer, tell me what was missing. First-year level.”', '“Explain databases.”', '“You are the best teacher in the world. Teach me.”', '“Give me everything about normal forms, very detailed!!!”'], 'It says what should happen, about what, how hard, and how it should go on. And you are the one who thinks.'),
      note(
        'Say what you want',
        table(['Rather not', 'Better'], ['“Do not write so stiffly”', '“Write like in a message to a friend”'], ['“Not too long”', '“At most three sentences”'], ['“Make it better”', '“Shorten it by half, and keep all numbers”'], ['“Do not make any mistakes”', '“If a number is missing, write a question mark”']),
        'The last one is the most important. Give it a **way out**. Somebody who may say “I do not know” does not have to invent anything.',
      ),
      fillraw(
        'Complete the prompt so that one can use the answer at once.',
        'txt',
        `Shorten the text between the lines
for [[a customer who reads it on the bus|somebody]].
Use [[at most three short sentences|not too many words]].
If a date is missing,
[[write “date missing”|think of a good one]].
---
(the text)
---`,
        'Somebody, not too many, a good one: a stranger could not do anything with that either.',
        { style: true },
      ),
      note(
        'Clear marks',
        'Where does your instruction end, and where does the text begin that it is about? For the model, everything is one long row of words. So put a fence around it:',
        raw('txt', `Is this mail a complaint? Yes or no.

<mail>
Good morning! The rice was full
of stones. Please call me.
</mail>`),
        'Three dashes, quotation marks, or tags like `<mail>`: it does not matter which, as long as it is clear. You will see in class 11 why that is no real protection.',
      ),
      order('Build the prompt.', ['Compare the two offers below.', 'I am a student, and I need the laptop for four years.', '<offers> … </offers>', 'Answer as a table: price, weight, battery, repair.', 'Below it one sentence: which one, and why.'], 'Task, for whom, material, form. If the material is long, the question goes behind it.'),
      note(
        'It is a conversation',
        'Nobody writes the perfect prompt at the first try. Look at the answer, and say **exactly** what is wrong with it:',
        table(['You notice', 'You write'], ['too general', '“Give an example from a sari-sari store”'], ['too long', '“Only the second paragraph, in two sentences”'], ['wrong tone', '“She is 70 and my neighbor. Less formal”'], ['strange claim', '“Where does this number come from?”']),
        'After the third correction, it is usually better to repair the first prompt and begin anew. Otherwise all the bad tries stay in the window.',
      ),
      pick('“You are a famous doctor.” What does such a role change?', ['The tone and the choice of words, but not what it knows', 'It suddenly knows more', 'It asks a real doctor', 'Nothing at all'], 'A role is useful for “explain like a teacher in elementary school”. It does not make anything true.'),
      match('Which sentence helps?', { 'It invents numbers': '“Use only the text below”', 'It writes a whole page': '“At most three sentences”', 'It uses words nobody knows': '“For a ten-year-old”', 'You do not know yourself what you need': '“Ask me five questions first”' }, 'The last one is worth gold. Let it ask you.'),
    ],
    ['Write as for a clever stranger: task, facts, for whom, form, limits.', 'Say what you want, not what you do not want.', 'Give it a way out: “If it is missing, say so”.', 'Put a fence around foreign text.', 'Bad answer? Say exactly what is wrong.'],
    [part, part, pick('What makes a prompt better most reliably?', ['Facts that the model cannot know', 'Magic words like “world-class”', 'Capital letters', 'Being as short as possible'], 'It is not about tricks, but about information.')],
  ),

  lesson(
    'Show it: examples and formats',
    'use examples, and get answers that a program can read',
    [
      note(
        'One example says more than ten rules',
        'You want to sort messages, exactly your way. You could describe it for a long time. Or you show it:',
        raw('txt', `Sort each message.

"The eggs were broken again."
→ complaint
"Do you have rice today?"
→ question
"Your pandesal is the best!"
→ praise
"Are you open? Last time I stood
in front of a closed door."
→ `),
        'This is called **few-shot**: a few examples. Without any, it is zero-shot. The model continues the pattern, and that is what it does best.',
      ),
      pick('Which example should you add to the three above?', ['One that is hard to decide, like the last message: question or complaint?', 'Ten more of the easiest kind', 'One with a spelling mistake', 'None, three are the maximum'], 'Easy cases are right anyway. Examples are worth the most at the border, where you decide how you want it.'),
      note(
        'What examples also teach',
        'It copies **everything**, also what you did not mean:',
        list('All your examples are short? Then all answers will be short', 'Nine of ten are complaints? Then it sees complaints everywhere', 'All have an exclamation mark? Here you go!', 'One of them is wrong? It learns the mistake, too'),
        'So take different ones, mix the order, and check them twice. Three to five good ones are enough most of the time.',
      ),
      sort('A good set of examples?', { Good: ['One for each kind, and two difficult ones', 'Real messages from real customers, without their names'], Bad: ['Five times praise, because it is so nice to read', 'Examples in which the arrow is missing sometimes', 'Made up, and all with the same beginning'] }, 'If you do not have any yet: let the model sort twenty messages, correct them by hand, and take those.'),
      note('Answers for programs', 'When a program reads the answer, “Sure, here you go!” is an error. Agree on a form, usually **JSON**, and check it:', contract, 'Many providers can **force** the form: you hand over a schema, and the model can only write what fits. Use that if it exists. But even then, only the form is right. The value can still be wrong.'),
      prints('js', `const a = JSON.parse('{ "pesos": "48" }');
const b = JSON.parse('{ "pesos": 48 }');
console.log(a.pesos + 2, b.pesos + 2);`, '482 50', ['50 50', '482 482', '50 482'], 'In the first one, 48 is a text, and JavaScript glues. That is why you have to check the type, and not only whether it is there.'),
      fillraw(
        'Let only good answers through.',
        'js',
        `function check(text) {
  const d = JSON.parse(text);
  if (typeof d.pesos [[!==|===]] 'number') throw Error('pesos must be a number');
  if (![ 'rice', 'egg' ].[[includes|push]](d.item)) throw Error('unknown item');
  return d;
}
const answers = [
  '{ "item": "rice", "pesos": 48 }',
  '{ "item": "rice", "pesos": "48" }',
  '{ "item": "gold", "pesos": 48 }',
];
for (const a of answers) {
  try {
    console.log('ok', check(a).pesos);
  } catch (e) {
    console.log('no:', e.message);
  }
}`,
        'First the form, then the type, then whether the value makes sense at all. A model is a stranger who fills in your form.',
        { out: 'ok 48\nno: pesos must be a number\nno: unknown item' },
      ),
      note(
        'Forms for people',
        table(['Ask for', 'When'], ['a **table**', 'compare several things in several points'], ['**steps**', 'somebody has to do it'], ['**three variants**', 'you want to choose'], ['**first the answer, then the reason**', 'the reader has no time'], ['**only the changed line**', 'you know the rest already']),
        'With lengths, count in sentences or points. “Exactly 50 words” hardly ever works, because it does not count, it guesses. If it must be exact, let your program count, and send it back.',
      ),
      match('Which form?', { 'Five phones, by price and battery': 'A table', 'How do I change a tire?': 'Numbered steps', 'A name for my dog': 'Ten suggestions', 'My program reads the answer': 'JSON', 'My boss reads it in the elevator': 'First the result, one sentence' }, 'Ask yourself what you will do with the answer. That is the form.'),
      order('An app fetches the total out of the photo of a receipt. Bring the steps in order.', ['Send the photo, with the request: only JSON, total as a number', 'Try to read the answer as JSON', 'Check: is total a number, and bigger than 0?', 'If not: send the error back, and ask once more', 'Show it to the user, who may correct it', 'Save it'], 'The last check is made by a person, because it is his money.'),
    ],
    ['A few good examples say more than many rules.', 'It copies everything, also the mistakes.', 'Hard cases are the best examples.', 'JSON: check form, type, and whether the value makes sense.', 'Say what you will do with it. That gives the form.'],
    [pick('What does “few-shot” mean?', ['There are a few examples in the prompt', 'You ask only a few times', 'The answer is short', 'The model is small'], 'Zero-shot: only the instruction.'), pick('The answer is valid JSON in the right form. What do you know now?', ['Only that the form is right', 'That the values are right, too', 'That the model was sure', 'Nothing at all'], 'A form filled in neatly can still contain nonsense.')],
  ),

  lesson(
    'Step by step',
    'cut a big task into pieces, and decide what a model should not do at all',
    [
      note(
        'Room to calculate',
        chat('you: A jeepney has 16 passengers. A third gets off, and then 5 get on … wait, that does not work with 16. Take 18. How many are in it at the end? Only the number.', 'ai: 16'),
        chat('you: The same, but calculate first, and then write the result in the last line.', 'ai: 18 / 3 = 6 get off, so 12 are left.\n12 + 5 = 17.\nResult: 17'),
        'It cannot think silently. Whatever it does not write down, it has not calculated. “Only the number” takes away its scratch paper. The trick is called **chain of thought**.',
        'Models that think first do this by themselves. Do not tell them **how** to think. Tell them what a good result looks like.',
      ),
      pick('Why does “Answer only with yes or no” make difficult decisions worse?', ['It has to decide with the very first word', 'It gets insulted', 'Yes and no are rare words', 'It then uses a smaller model'], 'Let it write the reasons first and the decision at the end. Your program then only reads the last line.'),
      note(
        'Many small ones instead of one giant',
        'A customer writes a long, angry mail. One prompt for everything: “Read it, find out what he wants, look up the order, decide, and answer politely.” Much can go wrong, and you cannot see where. Better a **chain**:',
        steps('Model: what is it about? Which order number? As JSON', 'Your code: does this order exist? What was in it?', 'Your code: what do our rules say about this case?', 'Model: write a friendly answer with **these** facts', 'A person: read it, send it'),
        'Each step is simple, and can be tested by itself. And the numbers come from the database, not out of its imagination.',
      ),
      sort('Who should do that?', { 'A model': ['Find out what an angry mail is about', 'Turn notes into a friendly text', 'Find similar questions'], 'Normal code': ['Add up an invoice', 'Look whether an order exists', 'Count how many mails came in today'], 'A person': ['Decide about a dismissal', 'Pay back 20,000 pesos'] }, 'The rule: whatever can be calculated is calculated by code. It is cheaper, faster, and right every time.'),
      order('Cut the task: “Make a quiz out of this chapter.”', ['List the five most important ideas of the chapter', 'I cross out what was not in class', 'Write one question for each idea', 'Write three wrong answers for each that sound right', 'Check: is exactly one answer right?'], 'After each step you can stop, look, and correct. With one single prompt, you would find the mistakes only at the end.'),
      note('Ask several times', vote, 'This works if the mistakes are different each time. If all of them fall into the same trap, the majority is wrong, too.'),
      value('A model is right with 80%. You ask three times, and take the majority. In how many percent is it right? Round to a full number.', [90, 89.6], 'All three right: 0.8³ = 51.2%. Exactly two: 3 · 0.8² · 0.2 = 38.4%. Together 89.6%.'),
      note(
        'Let it check itself',
        'A second request with fresh eyes finds a lot: “Here is a text and a list of rules. Which rules are broken? Quote the place.” In a **new** chat, so that it does not defend its own work.',
        careful('“Are you sure?” is no check. It often changes a right answer into a wrong one, because it thinks that you are not satisfied.'),
      ),
      pick('How do you let a model check its own text best?', ['In a new chat, with a list of what to look for', 'With “Are you sure?”', 'With “Check it again, but properly!”', 'Not at all, it cannot do that'], 'A question that one can answer, and the place as a proof.'),
      match('What is it called?', { 'Write the way down, too': 'Chain of thought', 'The output of one is the input of the next': 'Prompt chain', 'Ask five times, take the majority': 'Voting', 'A second model looks at the first one’s work': 'Review' }, 'All of them cost more tokens. First look whether you need them at all.'),
    ],
    ['What it does not write down, it has not calculated.', 'Several small steps, and you see where it goes wrong.', 'What can be calculated is calculated by code.', 'Voting helps if the mistakes are different.', 'Check with a list and fresh eyes, not with “Are you sure?”'],
    [pick('What should normal code do, and not a model?', ['Add up 200 invoices', 'Make a text friendlier', 'Suggest titles', 'Say what a mail is about'], 'There is exactly one right answer, and code finds it every time.'), pick('When do you NOT need “step by step”?', ['With a model that thinks first by itself', 'With a riddle', 'With a small model and a hard task', 'With a calculation in several steps'], 'It does it anyway. Better tell it exactly what the result should look like.')],
  ),

  lesson(
    'When it makes things up',
    'explain where invented facts come from, and catch them before others do',
    [
      note(
        'It must always write something',
        'It has learned to write what **fits**, not what is true. Usually that is the same. But if it does not know something, there is still a most probable next word. And so it writes a book title that sounds right, with an author who really exists, and a page number.',
        'That is called a **hallucination**. It is no lie, because it does not notice it. And it will never go away completely, because it comes from the way it works.',
      ),
      note('Find them', spot),
      value('A model is right with every single fact in 95 of 100 cases. Its report contains 20 facts. In how many percent of such reports is everything right? Round to a full number.', [36, 35], '0.95 · 0.95 · … twenty times = 0.36. Two out of three reports contain at least one mistake, and you do not know where.'),
      sort('How careful must you be?', { 'Check every time': ['A quotation, word for word', 'A court decision with its number', 'How much of a medicine a child may take', 'A link', 'A library that you have never heard of'], 'Just take it': ['Ten ideas for a birthday', 'A friendlier version of my mail', 'A mnemonic for the seven layers'] }, 'The question is: is there something in it that can be **wrong**? A friendlier mail is only friendlier or not. You see that yourself.'),
      note(
        'Four remedies',
        list('**Give it the material.** Then it reads instead of guessing', '**Let it quote.** “Name the sentence on which this is based.” Quotations are quickly checked with Ctrl+F', '**Allow not knowing.** “If it is not in there, write: not in the text”', '**Let it search**, and open the pages yourself. A link is no proof that the thing is in there'),
        chat('you: Answer only from the rules below, and quote the sentence. If it is not in there, say so.\n<rules> … </rules>\nMay I bring my cat?', 'ai: Not in the text. It only says: “Dogs may wait in front of the store, not inside.”'),
        'All four together make it rare. Not impossible.',
      ),
      pick('Which addition helps the most against invented facts?', ['“Use only the text below, and quote the sentence”', '“Do not hallucinate”', '“You are an expert who never makes mistakes”', '“Think of my grade”'], 'You cannot forbid something that it does not notice itself. But you can give it something to hold on to.'),
      order('A chatbot claims: “Since 2024, students get 50% off on all flights.” How do you check that?', ['Which part of it could be wrong? The year, the number, “all”', 'Find the source: which law, which office would say that?', 'Open the original page yourself', 'Read whether it really says that, and from when on', 'Only now tell others'], 'Not by asking the next chatbot. It has read the same pages.'),
      note(
        'It happened',
        list('**New York, 2023**: two lawyers handed in a document with six court decisions. A chatbot had invented all of them. The judge fined them 5,000 dollars', '**Canada, 2024**: the chatbot of an airline promised a customer a discount that did not exist. The airline said: that was the bot, not us. The tribunal: it is your website, so you pay'),
        key('Whoever uses the answer is responsible for it. Not the model, and not its maker.'),
      ),
      pick('The chatbot of your store promises a customer free delivery to Mindanao. That was never your rule. Who has a problem?', ['You', 'The company that made the model', 'The customer, he should have known better', 'Nobody, everyone knows that bots make mistakes'], 'So prices, promises and deadlines do not come from the model, but out of your database.'),
      match('What do you do?', { 'A quotation': 'Search it in the original', 'A number without a source': 'Ask where it comes from, or cross it out', 'A line of code with an unknown function': 'Open the documentation, run it', 'Advice about your health': 'Ask a doctor or a pharmacist' }, 'It takes a minute. Apologizing takes longer.'),
    ],
    ['It writes what fits, not what is true.', 'Dangerous: names, numbers, quotations, sources.', 'Give it the text, let it quote, allow “not in there”.', 'Many small risks add up: 20 facts at 95% are 36%.', 'Whoever uses the answer is responsible for it.'],
    [chain, chain, pick('Which answer is most likely invented?', ['“See Santos (2018), p. 112”', '“A list can be sorted”', '“Water boils at 100 °C at sea level”', '“Your mail sounds a bit cold”'], 'Exact sources are where it is most convincing, and most often wrong.')],
  ),

  lab(
    'Ten prompts for the repair shop',
    'Each of these was really written like this by somebody. Repair them.',
    pick('“Write an application.” It is for an internship at a small software company. What is missing the most?', ['Who I am, what I can do, and which company it is', 'The word “please”', 'A role: “You are an application expert”', 'The length in letters'], 'Without facts, it writes the application of nobody to anybody. The company gets fifty of those.'),
    order('Now build it properly.', ['Write an application for an internship, one page at most.', 'About me: second year, two small apps on GitHub, I work in my aunt’s store on weekends.', 'About the company: 8 people, software for clinics, the text of the ad is below.', 'Honest and simple. No sentence that could stand in any other application.', 'If you need something else to know, ask me before you write.'], 'Task, facts about me, facts about them, tone, way out.'),
    fillraw(
      'The summary is always as long as the text. Repair the prompt.',
      'txt',
      `Summarize the minutes below
for [[those who were not there|everyone]].
[[Three lists: decided, open, who does what|Summarize the important things well]].
[[Leave out who said what|Leave out unimportant things]].`,
      'It cannot know what you find important. Three lists with names say it.',
      { style: true },
    ),
    pick('“Is this text good?” The answer is always: “Yes, very good!” What do you write instead?', ['“Name the three weakest places, quote them, and suggest something better”', '“Be honest!”', '“Is this text bad?”', '“Rate it from 1 to 10”'], 'Who asks for weaknesses gets weaknesses. With a number from 1 to 10, you get an 8. Always.'),
    sort('A classmate wants to learn with it. Which prompts help him, and which only do his work?', { 'He learns': ['“Give me a hint, but not the solution”', '“Ask me about this chapter, and get harder slowly”', '“I will explain it to you. Say where I am wrong”'], 'It does his work': ['“Write my essay about Rizal”', '“Solve problem 3”'] }, 'The first three make you slower today and better in the exam.'),
    pick('A shop owner: “Translate my menu into English.” Out comes: “Crispy pig feet with sauce” for a dish everybody knows by name. What should he have added?', ['“Keep the names of the dishes, and explain each in five words”', '“Translate it better”', '“Use a dictionary”', '“Write nicer English”'], 'He knows who reads it: tourists who want to order a dish, not a riddle.'),
    fillraw(
      'It should sort messages, but sometimes writes whole sentences. Repair the pattern.',
      'txt',
      `Answer with exactly one word:
[[complaint, question or praise|whatever fits]].
"The milk was sour." → complaint
"Open tomorrow?" → [[question|It is a question.]]
"Best store in town!" → praise
[[If it is two at once, take complaint.|Think well about it.]]
"Good eggs, but why so late?" →`,
      'The words that are allowed, examples that all look the same, and a rule for the border.',
      { style: true },
    ),
    value('Your prompt with examples has 400 tokens, each message 50, each answer 2. You sort 1,000 messages, one request for each. How many tokens are **sent**?', 450000, '1,000 · (400 + 50). The examples go along every time. Ten messages per request would send only 90,000: 100 · (400 + 500).'),
    match('Something is wrong with the answer. Which sentence do you write next?', { 'It has invented a discount': '“Cross out everything that is not in my facts”', 'It is written for managers': '“My customers are neighbors. Simpler words”', 'The third point is great, the rest is not': '“More of the third kind, forget the others”', 'It goes in circles': 'New chat, better first prompt' }, 'Not “make it better”, but: what exactly?'),
    pick('A prompt that worked for months suddenly gives strange answers, and you have changed nothing. What is the most likely reason?', ['The provider has changed the model', 'The prompt has worn out', 'Your computer has a virus', 'The temperature has risen by itself'], 'In programs, one can usually fix a certain version of the model. And one tests before one changes to the new one. That is class 10.'),
  ),
];
