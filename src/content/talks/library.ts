/** The library: whispering only. */
export const LIBRARY = `
@tahimik Ma’am Tahimik | Can be quiet so loudly that everybody hears it. | 165
# hello !met
1 Shh.
~ fx shh
. You have not said anything yet.
1 You were about to.
3 I am Ma’am Tahimik. Tahimik means “quiet”. It is not my name, it is my program.
+ met
> (whisper) Hello. I am {name}. -> whisper
> HELLO! -> loud
# whisper
3 Good. That was 24 decibels. You may stay.
= menu
# loud
0 …
~ fx shh
. Behind the shelves, a book falls to the floor. It fainted.
1 Again. With less of everything.
> (whisper) Hello. -> whisper
# hello
2 {name}. You are breathing louder than yesterday. A cold?
> (whisper) I took the stairs. -> stairs
> (whisper) I am looking for something. -> menu
> (whisper) I am already gone. -> bye
# hello
3 Ah. The one who puts the books back where they belong. Come in. Quietly.
> (whisper) How are you, Ma’am? -> menu
> (whisper) That was a mistake. I just put it somewhere. -> mistake
# hello night
3 We close at nine. It is later than that. I do not see you, and you do not make any noise. Agreed?
> (whisper) Agreed. -> menu
> (whisper) Is there somebody back there? -> back
> (whisper) Good night, Ma’am. -> bye
# back
2 In the last row? … She pays no fines, she makes no noise, and she always puts the chairs back. She is my best reader.
= menu
# stairs
3 The elevator beeps. I prefer the ones who take the stairs. They have no breath left for talking.
= menu
# mistake
5 …
2 Which shelf?
> (whisper) The one with cookbooks. It was about databases. -> cook
> (whisper) That was a joke, Ma’am. -> joke
# cook
3 “Joins and Indexes.” Next to “Stews and Sauces”. … I have seen worse neighbors. Leave it there.
= menu
# joke
. One corner of her mouth moves. For her, that is a standing ovation.
= menu
# menu
2 Yes?
> (whisper) What should I read? -> read
> (whisper) What do you do against noise? -> noise
> (whisper) What is the oldest fine? -> fine
> (whisper) Why paper, if there is the internet? -> paper
> (whisper) Thank you. Bye. -> bye
# read
3 If you are stuck: the documentation. Not a video about it. The documentation. It is dry, but it was written by the ones who built it.
= menu
# read
3 Something that has nothing to do with your subject. Once a month. The best ideas come from the wrong shelf.
= menu
# read
3 The first chapter, twice. And the last one, once. If you still want to know what is in between, then it is the right book.
= menu
# noise
3 I do not shout. If I shout, there are two people shouting. I go there, I stand next to it, and I look. Try it with your classmates. It takes nine seconds.
= menu
# fine
2 “Learn programming in 21 days.” It was borrowed in 2003. The fine is 8,000 pesos by now. I hope that he is still on it.
= menu
# paper
3 On paper, you see how much is still left. On a screen, everything is always as long as your patience.
> (whisper) But on a screen, you can search. -> search
# search
2 Yes. And then you only find what you were looking for. That is the difference.
= menu
# bye
2 …
. She nods. You close the door so quietly that you have to check if it is closed.
# bye
3 Bring it back on time. The book, and yourself.

# news:stamp n6 met
2 {name}. The new system is broken. It says: “Error”. Only that. It has been saying it since eight in the morning, and it is not even ashamed.
> (whisper) Is there more, below it? -> below
> (whisper) Off and on again? -> off
# below
. She turns the screen towards you. Below it, in very small letters: “Disk full: /photos/cat”.
> (whisper) Whose cat is that? -> cat
# off
2 I did that. It said “Error” again, but fresher.
> (whisper) Is there more, below it? -> below
# cat
5 …
3 She is called Dewey. There are 11,000 of them. Not a word.
= end
# news:rain n70 met
5 {name}, come quickly. And loudly, if you must. Water! It is coming through the ceiling, over the shelf with the theses!
> Carry the books! Everybody! -> carry
> Do we have them somewhere as files? -> files
# carry
. Forty people form a row, down the stairs, from hand to hand. Nobody says a word. In eleven minutes, 900 theses are dry. It was so quiet that you could hear the rain.
= rain2
# files
2 The last ten years, yes. Before that, there is one copy. One. In the whole world. Here, below the drip.
> Then those first! -> carry
# rain2
3 Do you know what I noticed? The oldest ones had been read the most often. And now we make a copy of every one of them. In another building. On a hill.
= end
# news:quiet n210 met
3 I gave a talk yesterday. In front of 200 people. About reading. I hate to talk, you know that.
> (whisper) And how was it? -> how
> (whisper) How did you do it? -> howdo
# how
3 I began with silence. Ten seconds. They all put their phones away. Somebody thought that the sound was broken.
= quiet2
# howdo
3 I imagined that there was one person sitting there who needs exactly this. I only talked to her. The other 199 happened to be there.
= quiet2
# quiet2
3 You will have to do that too, with your capstone. Then you think of me. And you begin with silence.
= end
# news:last grad met
1 Shh.
. She stands up. Nobody has ever seen her stand up. She takes the stamp, and a small card with your name on it. It is full, front and back.
2 131 books. All of them returned. Two of them wet, one with a leaf in it, one with a bus ticket.
> (whisper) I am sorry about the leaf. -> leaf
> (whisper) Thank you, for the quiet. -> quiet3
# leaf
3 I left it in there. On page 88. The next one was very happy about it.
= last2
# quiet3
. She takes off her glasses, and polishes them for a long time.
= last2
# last2
4 CONGRATULATIONS, {name}!
~ fx cheer
. She shouted it. The whole library stares at her. She puts one finger on her lips.
1 Shh.
~ fx shh
= end

@bea Bea | President of the programming club. Whispers in capital letters. | 228
# hello !met
4 (whisper) Hi! Hi! Sit down! I am Bea! From the programming club! You must have seen the shirt!
+ met
> (whisper) I am {name}. What does the club do? -> club
> (whisper) I have the free pen. -> pen
# club
4 We build things! We meet on Thursdays! There is pizza! Last time there was one pizza for thirty people! We cut it with an algorithm!
= menu
# pen
5 It does not write, right? I know. I ordered 500 of them. That was before I learned to read reviews.
= menu
# hello
4 (whisper) {name}! I have an idea! I have three! One of them is even good!
> (whisper) Tell me the good one. -> idea
> (whisper) Quiz me instead. -> quizme
> (whisper) After the exam! -> bye
# hello
3 (whisper) Careful, the third floor board creaks. She heard me from outside yesterday. She recognized me by the creaking.
> (whisper) What are you reading? -> reading
> (whisper) How is the club? -> menu
> (whisper) I am gone. -> bye
# hello night
5 (whisper) Do you also get so cold back there? By the last shelf? It is only the aircon. I am an engineer. It is the aircon.
> (whisper) The aircon is off. -> off
> (whisper) Of course it is. -> menu
# off
7 (whisper) … I am going to sit a little closer to you now. Only because of the light.
= menu
# idea
4 An app that tells you where the shade is! On the whole way to school! With the position of the sun, and the buildings!
> (whisper) That is really good. -> good
> (whisper) And at night? -> atnight
# good
4 Right?! And then I thought: and at noon there is none, and that is exactly when you need it. So the app also shows where Manang is.
= menu
# atnight
3 Then it says: “Everywhere.” It is a very small app at night.
= menu
# reading
3 Something about how people work together. 400 pages. I think they could have said it in one sentence: ask before you change something.
= menu
# menu
3 (whisper) What do you want to know?
> (whisper) What is a hackathon like? -> hack
> (whisper) Quiz me. Quietly. -> quizme
> (whisper) How do I begin with my own project? -> begin
> (whisper) How do you do all of that? -> all
> (whisper) Bye, Bea. -> bye
# hack
4 48 hours! Four people! Everybody wants to build everything, and at three in the morning you build one button, but that one works!
3 The trick is: on the first evening, write down what you do NOT build. The list has to be longer than the other one.
= menu
# begin
3 Take something that annoys you. You, not “the users”. Then build the smallest version that annoys you less. Mine was: which jeep. One page, one table. I used it for two years.
= menu
# all
3 I say “yes” too quickly. Then I sit there on Sunday evening with four things. Now I say: “I will tell you tomorrow.” And tomorrow, I mostly say “no”. It is great. You should try it.
= menu
# quizme
4 (whisper) Okay! Five questions! If it is right, I clap! Without a sound!
> (whisper) Go. -> @quiz>afterquiz
> (whisper) Not now. -> menu
# afterquiz quizgood
. She claps with both hands, and stops one centimeter before they touch. It is the loudest silence of the day.
4 (whisper) SO GOOD!
= menu
# afterquiz
3 (whisper) Not bad! The wrong ones go on a card. Question on the front, answer on the back. In the jeep, you go through them. I have a whole shoebox!
= menu
# bye
4 (whisper) Bye! Thursday! Pizza! … Perhaps!
# bye night
5 (whisper) You are leaving? Then I am leaving too. Not because of the shelf. I am just going in the same direction. Which one is yours?
# news:hack1 n8 met
5 (whisper) We came in last. At the hackathon. Of 31 teams. We had the prettiest logo.
> (whisper) And what did you build? -> built
> (whisper) What did the winners do? -> winners
# built
5 The logo.
> (whisper) What did the winners do? -> winners
# winners
3 They had one page. It was ugly! It had one button! But you could press it, and then something happened. A blind man from the jury pressed it, and he smiled.
> (whisper) So next time, first the button. -> button
# button
4 First the button! And no blue in blue on blue! And we ask somebody who needs it BEFORE we build it! {name}, I am writing that on the shirt!
= end
# news:hack2 n48 met
4 (whisper) THIRD PLACE! Third! Of 40! With an ugly page! You should have seen how ugly it was!
> (whisper) What does it do? -> does
> (whisper) I am proud of you! -> proud
# does
3 It reads the weather warnings out loud, in five languages. For lolas. We tested it with four of them. One said: “It should not sound so frightened.” We changed the voice at five in the morning.
= end
# proud
4 I cried on the stage. The microphone was on. It is on the internet, with music.
= end
# news:fail n135 met
2 (whisper) Three people have left the club. They say that I decide everything by myself. … Do I do that?
> (whisper) Sometimes. You are fast. -> fast
> (whisper) What did they want to do? -> what
> (whisper) No! They are only jealous. -> jealous
# fast
5 Fast. … I always have the answer ready before they have even finished the question. I thought that this helps.
= fail2
# what
5 I … do not know. I did not ask. Oh. OH.
= fail2
# jealous
2 That is nice of you. But it is not true. You looked to the left when you said it.
= fail2
# fail2
3 Next Thursday, somebody else leads it. I sit in the back. I only take notes. If I raise my hand, please step on my foot.
> (whisper) Gladly. -> gladly
# gladly
. On Thursday, you step on her foot six times. At the end of the evening, two of the three are back.
= end
# news:host n255 met
4 (whisper) We are hosting it! WE! The hackathon! Here! 200 people! And I am not even leading it! I am responsible for the sockets!
> (whisper) Only for the sockets? -> sockets
> (whisper) How many sockets? -> howmany
# sockets
3 It is the best job! Everybody comes to me! Without me, there is nothing! And I do not have to decide anything, except: white or black extension cord.
= end
# howmany
3 200 people, two devices each, and the building is from 1974. I asked Sir Rammon. He went very quiet. Now there is a plan, with colors, and a generator that is called Fernando.
= end
# news:next n390 met
3 (whisper) I have handed over the club. To a second-year. She talks even more than I do. I showed her the shoebox, the sockets, and the list of the things that we do not build.
> (whisper) And how do you feel? -> feel
> (whisper) Will she do it well? -> well
# feel
3 Light. And a little sad. On Thursday I did not know where to put my hands. I went to Manang and cut a pizza.
= end
# well
4 Differently! She has already changed the shirt! It is … green on green. I did not say anything. I stepped on my own foot.
= end
# news:last grad met
4 (WHISPER) YOU HAVE THE HAT! I have it too! We both have the hat!
3 I have something for you. From the club. It took me four years to find a good one.
. It is a pen. You try it out on your hand. It writes.
> (whisper) It writes! -> writes
> (whisper) How many did you order? -> order
# writes
4 IT WRITES!
~ fx shh
= end
# order
3 One. This one. I tested 60.
= end

@luz Ate Luz | In white. In the last row. Since 1998. | 262
# hello !met
. It gets colder. A book moves back into its gap, all by itself. Then you see her.
3 Good evening. Oh, please do not scream. She hates it when somebody screams.
~ fx boo
+ met
> … Good evening. -> evening
> AAAAH! -> scream
> Are you a … -> area
# scream
0 “SHH!”, comes from the front.
~ fx shh
5 See? You always say that a ghost is scary. You have never handed back a book too late to HER.
= evening
# evening
3 I am Luz. I only sit here and correct. Chapter five. It is nearly done. It has been nearly done since 1998.
= intro
# area
4 A student? Yes! Fourth year. For quite a while now.
= intro
# intro
5 I had to hand it in on the Friday. On Thursday night there was still one sentence that I did not like. I only wanted to change that one sentence. … And now I am here.
> What was the sentence? -> sentence
> You could just hand it in. -> handin
# sentence
2 The first one of chapter five. “In conclusion”. It sounds so … final.
= menu
# handin
7 Just like that? With a typo on page 60?! You do not know Professor Delgado!
. Professor Delgado has been retired for 19 years. You do not say it. Not today.
= menu
# hello
3 Good evening, {name}. I heard you on the stairs. You take two steps at once when you are worried.
> How is chapter five? -> five
> I still have to finish something. -> finish
> You notice everything. -> menu
# hello
4 You came back! Most of them run. One left his shoes here. They still stand next to the returns.
> I am not afraid of you. -> afraid
> How was your night? -> menu
> I only wanted to say hello. -> bye
# afraid
3 That is because you know what I am. I am what happens if you never say: “It is good enough.”
= menu
# menu
3 Is there anything that I can do for you? I have time.
> How is chapter five? -> five
> What were computers like in 1998? -> old
> How do I stop correcting? -> stop
> Do you haunt anybody? -> haunt
> Good night, Ate Luz. -> bye
# five
3 I found a comma today. It was wrong. I took it out. In the evening I put it back in. It was a good day.
= menu
# old
3 They were gray, and they sang when they went online. Everything was on a floppy disk: 1.44 megabytes. My whole thesis fit on it, and it was not even full.
> One photo on my phone is bigger than that. -> photo
# photo
7 A photo of what?!
> Of my lunch. -> lunch
# lunch
. She thinks about it for a long time.
4 Then those must be very good times.
= menu
# stop
3 Ask somebody else to read it. If they understand it, it is finished. If you only ask yourself, it never is. I know what I am talking about.
= menu
# haunt
3 One. A boy who copied from me, in 2006. Every evening I turned his page back to the bibliography. In the end he added the source. We parted as friends.
= menu
# finish
3 Then do it now. The first sentence. A bad one. You can correct a bad sentence. I am the living … I am the proof.
= menu
# bye
3 Good night. Take the warm hallway. The other one is mine.
# bye
3 Sleep. One of us should.
# news:save n60 met
5 {name}, I am looking for my floppy disk. I put it into the machine in the corner, and it is gone. The whole machine is gone. Now there is a plant.
> When was that? -> when
> Do you have a copy? -> copy
# when
3 On the Thursday.
> I will ask Ma’am Tahimik. -> ask
# copy
5 On the same disk. In another folder.
> … -> ask
# ask
. Ma’am Tahimik goes to the cupboard without a word. In the lowest drawer, there is an envelope: “Found next to PC 4. Whoever misses it.” It is from 1998. She has never thrown away anything that somebody could still need.
4 It is here! It was here the whole time! And I have been here the whole time!
= end
# news:read n150 save
5 Would you … read it? You do not have to. It is 84 pages. Nobody has ever read it. Not even me, not to the end. I always stop at the first mistake.
> Of course. Give it to me. -> give
> What is it about? -> about
# about
3 How to get a computer to read a text out loud. For people who cannot see. They all told me that this will never work.
. You feel your phone in your pocket. It read a message to you this morning, on the train.
> Give it to me. I want to read it. -> give
# give
. You read it in three nights. She sits opposite and looks at you instead of the pages. There are four typos. On page 71, there is an idea that you have never seen anywhere.
> It is good, Ate Luz. It is really good. -> itisgood
# itisgood
. For a moment, it gets warm in the last row.
5 Also page 60?
> Also page 60. -> page60
# page60
4 Also page 60.
= end
# news:sentence n260 read
3 I have changed it. The sentence. It no longer says “in conclusion”.
> What does it say now? -> now
# now
3 “This is how far I got. Now it is your turn.”
> Leave it like that. -> leave
> That is the best sentence in it. -> best
# leave
5 Are you sure? I could still …
. You look at her. She puts the pencil down. It is the first time that you hear it touch the table.
= end
# best
4 It took me a little while.
= end
# news:defense n380 sentence
5 I want to defend it. Properly. In front of people. But it cannot be Professor Delgado, he is …
3 He was here, by the way. Last week. In the evening. He is a bit see-through now. He said: “Miss Luz, you are late.” And then he sat down.
> Who else can come? -> who
> Then let us do it here. Tonight. -> tonight
# who
3 Ma’am Tahimik. You. And somebody who asks questions.
> Then let us do it here. Tonight. -> tonight
# tonight
. There are four chairs. Ma’am Tahimik has lit a candle, against her own rules. Ate Luz speaks for 20 minutes. She does not look at the paper once.
. Bea asks how it handles names. Ate Luz smiles. “Page 71.”
> Applause. Quietly. -> applause
# applause
. Professor Delgado takes a while. Then he says, from somewhere: “Passed. With one small correction.” There is a pause. “That was a joke, Miss Luz.”
~ fx boo
4 He never makes jokes!
~ hop
= end
# news:last grad defense
4 {name}. I have been waiting for you. You have the hat on. I have mine on too, look. Ma’am Tahimik folded it. Out of overdue notices.
3 I am leaving now. I did not want to do it without you. Nobody should walk across a stage alone.
> Where are you going? -> where
> Will you be all right? -> right
# where
3 I do not know. It does not say so in the thesis. … That does not bother me anymore. Is that not strange?
= farewell
# right
3 I handed something in today. It is the best feeling there is. You know it.
= farewell
# farewell
3 There is a book on my table. Bring it back for me, please. It is a little overdue.
. She walks past the last shelf, to where there is only a wall. It gets warmer. On the table lies her thesis, bound in blue, with a stamp: RETURNED.
~ fx boo
+ gone
= end
# hello gone
. The last row is empty. Only the lamp is on. On the chair hangs a white scarf, and on the table stands a cup that is still warm.
. The lamp flickers, as if somebody had walked past it. “Good evening, {name}. I only came to read.”
> Good evening, Ate Luz. -> visitor
# visitor
. “The part with the talking phones. You were right. They are very good times.”
= end

@book The open book | Somebody left it open. On purpose. | 0
# hello
. Page 12. **The first bug.** In 1947, the team of the Harvard Mark II found a moth in a relay of the machine. They taped it into the log book: “First actual case of bug being found.” The word was older. The moth was real.
> Turn the page. -> p2
> Close the book. -> bye
# p2
. Page 27. **The first programmer.** In 1843, Ada Lovelace published notes about a machine that was never finished. One of them describes, step by step, how it could calculate numbers. She wrote a program for a computer that did not exist.
> Turn the page. -> p3
> Close the book. -> bye
# p3
. Page 45. **The at sign.** In 1971, Ray Tomlinson sent an e-mail from one computer to another one that stood right next to it. He needed a sign between the name and the machine, one that is in no name. He looked at the keyboard, and found the @.
> Turn the page. -> p4
> Close the book. -> bye
# p4
. Page 63. **The computers were women.** Six of them programmed the ENIAC: Kay McNulty, Betty Jennings, Betty Snyder, Marlyn Wescoff, Fran Bilas and Ruth Lichterman. There was no language and no manual. They had the wiring diagrams.
> Turn the page. -> p5
> Close the book. -> bye
# p5
. Page 80. **Apollo 11.** Minutes before the landing on the moon, the computer reported error 1202: too much to do. It threw away the unimportant tasks, and kept the important ones. It was built to do so. They landed.
> Turn the page. -> p6
> Close the book. -> bye
# p6
. Page 94. **ILOVEYOU.** In May 2000, a love letter from Manila went around the world by e-mail. It was a worm, and it cost billions. There was no law against it here yet. A month later, there was: Republic Act 8792.
> Turn the page. -> p7
> Close the book. -> bye
# p7
. Page 110. **The first web page.** It went online at CERN, near Geneva, in 1991. It explains what the web is, and how to make a page. No pictures, no colors, only text and links. It still loads faster than most.
> Turn the page. -> p8
> Close the book. -> bye
# p8
. Page 128. **Text messages.** The first SMS was sent on December 3, 1992. It said “Merry Christmas”. The one who received it could not answer: phones had no way to type a text yet.
> Turn the page. -> p9
> Close the book. -> bye
# p9
. Page 141. **The year 2000.** For decades, programs had saved the year with two digits. Before New Year’s Eve, people all over the world repaired them. Hardly anything happened. That is how it looks when somebody has done their job.
> Turn the page. -> p10
> Close the book. -> bye
# p10
. The last page. It is empty, except for a pencil line: “This one is for you. Write small. There will be others.”
= end
# bye
. You close it. In the evening it will be open again. Nobody knows who does it. Ma’am Tahimik knows it.

@cards The card index | 40 drawers. Does not beep. | 0
# hello
. You pull out a drawer. It smells of dust and Monday. “ALG to ANT”. Which card do you take?
> ALGORITHM -> algo
> ALGAE -> algae
> The one that is stuck at the back -> stuck
> Push it shut again. -> bye
# algo
. “ALGORITHM. From the name of al-Khwarizmi, a scholar in Baghdad, around the year 820. See also: ALGEBRA, from the title of his book.” Below it, by hand: “He did not have to install anything.”
> Next card. -> hello2
> Push it shut again. -> bye
# algae
. “ALGAE. See: aquarium, second floor. See also: carpet, first floor, since the accident with the aquarium.”
> Next card. -> hello2
> Push it shut again. -> bye
# stuck
. It is a love letter from 1981. “Meet me at the shelf with the dictionaries, at L.” The next card, in another handwriting: “I was at P. For ‘pag-ibig’. We are both so stupid.”
> Next card. -> hello2
> Push it shut again. -> bye
# hello2
. Another drawer. “IND to INT.” It is a little heavier than the others.
> INDEX -> index
> INFINITY -> infinity
> INTERNET -> internet
> Push it shut again. -> bye
# index
. “INDEX. See: this cupboard.” It is the most honest card in the building. A database index is exactly the same: small cards, in order, and each one knows on which shelf the book is.
= end
# infinity
. “INFINITY. See: INFINITY.” On the back: “See: front.”
= end
# internet
. “INTERNET. Fad. Will pass.” The year on it is 1996. The stamp is Ma’am Tahimik’s. She has never thrown it away. She says that you have to stand by your mistakes.
= end
# bye
. It slides shut with a sound that no app has ever managed to copy.
`;
