/** The field: a coach without a class, a game with a cat, eight counts, and somebody who has been cutting this grass for thirty years. */
export const FIELD = `
@coach Coach Ramil | Has a whistle, and nobody to whistle at. | 98
# hello !met
7 You there! Is it PE now? Do I have a class?
> There is no PE here. Only majors. -> nope
> I only wanted to get some air. -> air
# air
3 Air! Very good! That is the first exercise!
5 … So it is not PE.
> No. They took out the minors. -> nope
# nope
5 Took out. Nobody told me. I have been standing here since June, with 40 hula hoops.
3 Fine. Then I am simply here. Coach Ramil. If you need somebody who shouts friendly things, you know where I am.
+ met
> I am {name}. Shout something! -> shout
> What can I do here? -> menu
# shout
4 {name}! VERY GOOD! YOU ARE STANDING! KEEP STANDING!
~ fx whistle
~ hop
= menu
# hello
4 {name}! Straight back! … Straighter! … Now breathe, or you fall over.
> Hello, Coach. -> menu
> I sat for six hours. -> sat
> I only came to run a little. -> run
# hello
3 Ah, my class is here. One hundred percent of the students are present. That is a record for this university.
> Present, Coach! -> menu
> Let me shoot a penalty! -> penalty
# hello night
2 The lights cost money, {name}. I pay for them with the hula hoops.
> May I shoot one penalty? -> penalty
> I need five minutes without a screen. -> eyes
> Good night, Coach. -> bye
# sat
7 Six hours! Not even a chicken sits for six hours, and a chicken has a reason!
3 Stand up once an hour. Fetch water. Then you have to stand up a second time, all by yourself. That is my whole trick.
= menu
# run
4 Once around the field! The ball is over there, if you need a reason!
= end
# menu
3 What do we train today?
> A penalty. -> penalty
> My wrists hurt. -> wrists
> My eyes are tired. -> eyes
> How are you, Coach? -> how
> Nothing today. Bye! -> bye
# penalty
4 Good! Your keeper is Inu. Do not let the hat fool you, he has let in only nine this year. Left, middle, or right?
> I am ready. -> @penalty>shot
> Rather not. -> menu
# shot goal
4 GOAL! Did you see that? No, you were there! What a shot!
~ hop
> Once more! -> @penalty>shot
> That was luck. -> luck
> Enough for today. -> menu
# shot
3 Held! He lay in front of it like a cushion. Do not be sad. He practices all day, and you study.
> Once more! -> @penalty>shot
> He looked at me. I could not do it. -> looked
> Enough for today. -> menu
# luck
3 Luck is when you shoot often enough. I tell that to everybody, and three of them have become quite good.
= menu
# looked
4 That is how he wins! Every time!
= menu
# wrists
3 Aha. The disease of the typists. Show me. … When you type, the wrist stays straight, like a bridge. Not like a banana.
3 And every hour: arm out, palm up, pull the fingers gently towards you, fifteen seconds. Then the other one. If it hurts for weeks, or tingles: to a doctor. Not to me. I have a whistle.
> That feels good. -> menu
> And the mouse? -> mouse
# mouse
3 Close to you, and learn the shortcuts. Whoever has to reach for it all day has a tennis arm, without tennis. A sad story.
= menu
# eyes
3 Twenty, twenty, twenty. Every 20 minutes, look at something that is 20 feet away, for 20 seconds. That is about from here to the goal.
. You look at the goal. Inu is sitting in it. He waves with the tail.
4 See? And you blink again. In front of a screen, you forget to.
= menu
# how
3 I had a good morning. I taught the pigeons to walk in a line. Two of them have talent.
= menu
# how
2 At night I ask myself whether a coach without a class is a coach. In the morning somebody comes by and says “Hello, Coach”. Then that is settled.
= menu
# bye
4 Off you go! And {name}: shoulders down! They are not earrings!
# bye
3 Drink water! WATER! Coffee is not water with an opinion!

# news:typing n3 met
4 {name}! Good that you come! I have invented something. If the students do not come to sports, then sports go to the students.
4 The Typing Olympics! Discipline one: 100 meters of text. Discipline two: finding the lost semicolon. Discipline three: closing all tabs. Without crying.
> Three is impossible. -> three
> What do you win? -> win
# three
2 I know. I have tried it. I got to eleven, and then there was a recipe for adobo that I still need.
= end
# win
4 A hula hoop! Everybody wins a hula hoop! I have 40!
= end
# news:break n50 met
3 Did you see it? In the hallway? My poster! “Two minutes, every hour. With Coach Ramil.” And there they stood. Nine people. In front of the lab. With their arms in the air.
> I was one of them. -> one
> Did it help? -> help
# one
4 I know! Third from the left! You were stretching like somebody who has slept on a keyboard!
= end
# help
3 One said: “Coach, my neck no longer makes that noise.” I went behind the building for a moment. There was dust in the air.
= end
# news:sir n150 met
7 {name}, your Sir Kernel came to see me. He asked me to explain breaks to his class. Because of the processor. He says that nobody can run at full power all day, it gets hot.
3 I said: with people it is the same, only that they do not have a fan.
> And they understood it? -> understood
> You are a lecturer now! -> lecturer
# understood
4 One fell asleep. So yes.
= end
# lecturer
5 Me? With chalk?
3 … I bought chalk. Only in case.
= end
# news:office n300 met
4 I have an office! A real one! With a door!
3 It used to be for the brooms. The dean said: he is the only one with 100 percent attendance, and he does not even have a class. So now I am “wellness”. What is that?
> That is PE for people who sit. -> well
> That is you, Coach. -> you
# well
4 Then I was that all along! They only had to change the sign!
= end
# you
3 … There is dust again today. Do you not have dust?
= end
# news:last grad met
4 Attention! {name}! Stand still!
. He takes a card out of his pocket. It is a grading sheet, a very old one. There is only one name on it.
4 Physical Education, one to four. You were here. Again and again. Four times 4.0. It does not count for anything. But I have signed it.
~ fx whistle
> It counts for me, Coach. -> counts
> Do I get a hula hoop? -> hoop
# counts
4 SHOULDERS DOWN! And … thank you.
= end
# hoop
4 You get ALL of them!
~ hop
= end

@jomar Jomar | Is building a game. Or is asleep. From the outside, nobody can tell. | 118
# hello !met
2 Shh. The Wi-Fi reaches as far as the second goal post. If you stand there, you are in the way of it. … A bit to the left. Good.
3 Jomar. I was in your class this morning. I mean, my hoodie was.
+ met
> {name}. What are you doing here? -> game
> And where were you? -> where
# where
3 Inside of it.
= menu
# game
3 A game. You are a cat, and you have to hand in homework before midnight. There is rain, there are dogs, and the printer is the final boss.
> I would play that. -> play
> That is not a game, that is my life. -> life
# play
4 Everybody says that. Then I show it to them, and the cat has no legs yet.
= menu
# life
4 That is the slogan now. I write it down.
= menu
# hello
3 Hey, {name}. I am awake. I only look like this.
> What does the cat do? -> cat
> Shall we study a little? -> quizme
> Did you do your part? -> part
> Go back to sleep. -> bye
# hello
3 Sit down, there is still shade left. In twenty minutes it moves to the right, then we move with it.
> How is the game? -> cat
> How do you do it, being so calm? -> calm
> I have to get going. -> bye
# hello night
2 At night the best ideas come. In the morning I read them again, and they were about soup.
> What was today’s idea? -> soup
> Go home, Jomar. -> bye
# soup
4 A soup with levels.
= menu
# menu
3 So.
> How is the game? -> cat
> How do you start, when you do not feel like it? -> start
> Study with me. -> quizme
> Tell me something useless. -> useless
> I am off. -> bye
# cat !y2
3 It has legs now. But it only walks to the left. I turned the whole level around. Now it is right.
= menu
# cat y2 !y3
3 It saves the high score now. In a file. My mother is on places one to nine. She has no hobbies.
= menu
# cat y3 !y4
3 On phones it runs too. When a call comes in, the cat sits down and waits. That took me two weeks, and nobody will ever notice it.
= menu
# cat y4
3 The printer has 14 different error messages. All of them are real. I collected them. People send me new ones.
= menu
# start
3 I tell myself: ten minutes. After that I may stop. Then I open it, and I see that a line is ugly, and then it is dark outside.
> And if you really stop after ten? -> ten
> That is a trick. -> trick
# ten
3 Then I have done ten minutes. That is ten more than the guy who thinks about it.
= menu
# trick
4 Against myself, yes. I fall for it every time.
= menu
# quizme
3 Okay, but I ask, and you answer. I do not move, I only read out loud.
> Deal. -> @quiz>afterquiz
> Forget it. -> menu
# afterquiz quizgood
4 All that, and you do not even have dark circles under your eyes. Suspicious.
= menu
# afterquiz
3 The ones that were wrong, you will never forget now. I still know every question that I ever got wrong. I could sing them.
= menu
# useless
3 The cat in my game has 214 animations. The hat of the cat has 60. And nobody plays with the hat.
= menu
# useless
3 If you hold a chip bag the right way, the Wi-Fi gets better. No. It does not. But you have a chip bag.
= menu
# part
3 A week ago.
> And why did you not say so? -> say
# say
3 Nobody asked. They only asked “how is it going”. It was going.
= menu
# calm
2 I am not calm. Inside, there is a small man who runs in circles and screams. But he is far away, and he is out of breath.
> I know him. -> know
> What do you do with him? -> man
# know
4 Yours too? We should introduce them.
= menu
# man
3 I write down what he screams. Mostly it is three things. Three things I can actually do.
= menu
# bye
3 See you. If you see my hoodie walking around, stop it. I am in it.
# bye night
3 Good night. Text me a bug.

# news:bug n9 met
5 {name}, look at this. The cat falls through the floor. It has been falling since Tuesday.
. On the screen, a small cat falls through a blue nothing, with a calm face. Below: “Distance: 41 km”.
> Print the position in every step. -> print
> What did you change on Tuesday? -> tuesday
> Leave it. It looks happy. -> happy
# print
3 Good idea. … 12, 8, 4, 0, minus 4. It never lands on “exactly 1”. I ask whether it is equal to one.
> So: less than, or equal. -> fix
# tuesday
3 I made the cat faster. 4 pixels at once, instead of 1.
3 … And so it jumps over the pixel where the floor is. I ask whether it is equal to one. It never is.
> So: less than, or equal. -> fix
# happy
4 It does, right? But my mother cannot play it.
> Then print where it is, in every step. -> print
# fix
4 It stands! It is standing on the floor! After 41 kilometers!
3 It looks a little disappointed.
~ hop
= end
# news:late n65 met
2 I have to tell you something. The project is for tomorrow. I have not begun. I wanted to begin on Monday.
2 Which Monday, I do not know anymore.
> Open the file. Only open it. -> open
> What is the smallest part? -> small
> Then tell the professor today, not tomorrow. -> tell
# open
. He opens the file. It is empty. He writes his name. Then the date. Then he writes one more line, and then a second one.
3 … Do not talk to me for an hour.
= late2
# small
3 The button. A button that does nothing.
3 I can make a button that does nothing. I am very good at that.
= late2
# tell
5 He will be disappointed.
> Tomorrow he would be that too, but with less time. -> tell2
# tell2
3 … “Good day, Sir. I started too late. I can hand in half of it tomorrow, and the rest on Thursday. Is that possible?” Sent. My heart is up here.
3 He answers. “Thank you for saying it before.” Huh.
= end
# late2
. Shortly after midnight there is a message. “runs. ugly, but runs. thank you. go to sleep.”
= end
# news:out n170 met
4 It is out! The game! You can download it! Forty people did!
3 Thirty-eight of them are my mother. She has many cousins with phones. But two are real. Two people that I do not know.
> What do they say? -> say2
> Two is a beginning. -> two
# say2
3 One wrote: “One star. My cat is not in it.”
3 Then I asked him for a photo. Now his cat is in it. Now it is five stars.
= end
# two
3 That is exactly what I thought. Somewhere there is somebody I have never seen, and he is angry at my printer. I could cry.
= end
# news:quit n290 met
2 A studio wrote to me. A real one. They would take me. At once, full-time.
5 So, before I am finished here. My father says: finish. My cousin says: go. The cat says nothing.
> What do you want? -> want
> Finish first. The studio will still be there. -> finish
> Ask them for something in between. -> between
# want
2 To build games. And to understand why they work, when they work. I learn the second part here.
> Then ask for something in between. -> between
> Then you have your answer. -> finish
# finish
3 One more year. If they only want me today, then they do not want me, but somebody who has no time to think.
= quit2
# between
7 You can do that? You can simply … ask?
3 Two days a week, and the rest here. I write it down like that. The worst thing they can say is “no”, and that I already have.
= quit2
# quit2
. A week later he sends you a picture. It is a contract, for two days a week. In the corner sits a small drawn cat, and signs.
= end
# news:last grad met
3 {name}. They sent me a letter. On paper. From a girl, she is nine. She has finished it. All of it, even the printer.
3 She asks how you become somebody who makes a cat.
> What did you write back? -> back
> And? How do you? -> back
# back
3 “Begin with a cat that has no legs.”
4 By the way: my hoodie is graduating too. They gave it its own chair.
~ hop
= end

@trixie Trixie | Captain of the cheer squad. Counts everything to eight. | 235
# hello !met
4 Five, six, seven, eight! … Oh! Hi! You are standing on my mark!
4 I am Trixie. Captain. Right now I am also the whole team, the others have an exam.
+ met
> I am {name}. Why do you begin with five? -> five
> Sorry. I stand over there. -> menu
# five
3 Five, six, seven, eight are so that everybody is ready. The dance starts at one.
3 And you? I have heard that you people begin with zero. Who gets ready at minus one?
> Zero is how far one is from the start. -> zero
> Nobody. We just crash. -> crash
# zero
3 Ah! So it is not the number of the step. It is how many steps are already behind me!
4 That makes sense! I hate that it makes sense!
= menu
# crash
4 We too! But with glitter!
= menu
# hello
4 {name}! Smile! No, a real one! … Okay, that is an exam smile. We work on that.
> Let me make a dance for you! -> dance
> How is the team? -> menu
> No time. Bye! -> bye
# hello
4 And one, and two, and hello {name}, and four!
> Hello, and six, and seven! -> count
> Can I program you? -> dance
> I have to get going. -> bye
# count
7 You got it! Do you want to be in the squad? We have a free place at the bottom of the pyramid!
> At the bottom? -> bottom
> I like my spine. -> menu
# bottom
3 The bottom is the most important place. Without it, the top is just somebody lying on the grass.
> That is how it is with databases. -> data
# data
4 I do not know what that means, but it sounds like respect!
= menu
# menu
4 What do we do?
> A dance. I choose the steps. -> dance
> How do you remember all that? -> how
> Are you ever tired? -> tired
> See you! -> bye
# dance
4 You give me four steps, and I do them. Then again, because once is an accident, and twice is choreography.
> Let us go! -> @dance>danced
> Rather later. -> menu
# danced
4 THAT was a dance! And did you see it? You said it once, and I did it twice!
> That is a loop. -> loop
> Again, another one! -> @dance>danced
> You are very good. -> good
# loop
3 And if I write the four steps down, and give them a name, then I can say “do the {name}”, and everybody knows it?
> That is a function. -> function
# function
4 I have been doing functions since I was six! My mother has VIDEOS of it!
~ hop
= menu
# good
4 I know! I mean, thank you! They tell us to say thank you!
= menu
# how
3 Nobody can remember 200 steps. But I know eight. And then eight others. And they have names: “the window”, “the wave”, “the thing with Bea’s cousin”.
> Small parts with good names. Like good code. -> code
> What happened with Bea’s cousin? -> cousin
# code
4 Is there glitter in it?
> Only in the comments. -> menu
# cousin
7 We do not talk about it. He is fine. The tuba is not.
= menu
# tired
3 Always. The smile is a muscle. You can train it so that it holds even if the rest has already gone home.
2 But when I am with my sister, I let it fall down. Then she makes tea. Everybody needs somebody like that.
= menu
# bye
4 Bye! And one, and two, and off you go!

# news:order n12 met
5 {name}, quick! The competition is on Saturday, and I have 14 parts, and nobody knows in what order!
> Which ones have to come before others? -> before
> Put the best one at the end. -> best
> Try all orders. -> all
# all
7 How many are there?
> For 14 parts? About 87 billion. -> many
# many
5 That is … more than we can do until Saturday.
> Then ask: what has to come before what? -> before
# before
3 The pyramid needs mats. Mats come after the entrance. The confetti can only come at the very end, because afterwards nobody can stand.
3 And so there are only three left that I can really choose! Why did I not begin with that?
= end
# best
3 Yes! And the second best at the beginning. And in the middle the thing where Marco falls down. He always falls down there. This time we say that it is on purpose.
= end
# news:ankle n100 met
2 Do not look at it like that. It is only the ankle. Four weeks. I sit on a chair, and I am only the voice.
. Next to her lies a pair of crutches. Somebody has put bows on them.
> And how is it, to only be the voice? -> voice
> Does it hurt? -> hurt
# hurt
3 The ankle, no. The other thing.
> What other thing? -> voice
# voice
3 At first terrible. Then I saw something. When I am in the middle, I only see myself. From the chair, I see all of them. And they are better than I thought.
> In our work, one types and one watches. -> pair
> Tell them that. -> tellthem
# pair
4 And then they switch? Every half hour? {name}, I am stealing that.
= end
# tellthem
4 I shouted it through the megaphone. Two of them cried. Marco fell down.
= end
# news:shift n220 met
4 Guess who shifted! I am in BSIT-MWA now! First year, all over again! With a bow!
> Because of the dance? -> because
> And the squad? -> squad
# because
3 Because of the loop. I went home, and I thought about nothing else. And then I made a page where you can put dances together. It is very pink. It works.
= end
# squad
4 Stays! We have a machine that counts now! It begins at five! I built that in!
~ hop
= end
# news:last grad met
4 {name}! We have made something for you! Attention! Five, six, seven, eight!
~ fx whistle
. Twelve people come running from behind the bleachers. They do four steps. Then the same four steps again.
4 It is called “the {name}”! It is YOUR function!
~ fx cheer
> I am speechless. -> speech
> Can I see it once more? -> @dance>danced
# speech
4 That is okay! We are loud enough for all of us!
~ hop
= end

@berting Mang Berting | Has been cutting this grass for thirty years. Knows every blade. | 105
# hello !met
1 Oy! Not on the … Ah. You are new. You are allowed to. The ones who ask are not allowed to.
3 Berting. The grass, the trees, and whatever the students lose. I have eleven calculators.
+ met
> I am {name}. Do you do all of this alone? -> alone
> Eleven? -> eleven
# alone
3 The rain helps. And the goat. But we do not tell the dean about the goat.
= menu
# eleven
3 Always after the finals. They throw them. I dry them in the rice. Nine of them still know how much two and two is.
= menu
# hello
3 {name}. Look, it grew. Since yesterday. Nobody applauds, but it grew.
> I see it. Very green. -> green
> How are you, Mang Berting? -> menu
> I have to get going. -> bye
# hello
2 The wind comes from the bay today. In two hours it rains. Do not ask me how I know it. My knee is older than your weather app.
> Then I take an umbrella. -> umbrella
> Can you teach me something? -> menu
# hello night
3 At night the grass is louder. The frogs, you know. They have a meeting there, at the corner flag.
> What about? -> frogs
> Good night, Mang Berting. -> bye
# frogs
3 Always the same. One says something, and all the others agree. Like upstairs.
= menu
# green
3 It is not green by itself. It is green because I do something small every day. If I did it once a month, it would be a war.
= menu
# umbrella
3 See. Listen to an old knee.
= menu
# menu
3 Ask. My hands work, my ears are free.
> How do you keep all this in order? -> order
> What do you do against weeds? -> weeds
> Was the tree always here? -> tree
> What do you think of computers? -> computers
> Thank you, that was all. -> bye
# order
3 I begin every day at the same corner. If I begin where it looks worst, I never get to the other side.
= menu
# weeds
3 You can cut them off, then it is pretty until Thursday. Or you kneel down and take out the root, then your back hurts, and it is quiet.
> We call our weeds bugs. -> bugs
> And you always take out the root? -> always
# bugs
4 And you also cut them off, and then it is Thursday? Yes, I thought so. I hear you screaming at night.
= menu
# always
3 No. On the day before the dean comes, I cut them off. You have to know which day it is.
= menu
# tree
3 The acacia? Sixty years. My uncle planted it. The school was built around it, not the other way round. Remember that when somebody tells you that something is in the way.
= menu
# computers
3 My granddaughter showed me one. You ask it something, and it answers at once. That worries me. Things that are good need a while.
> The good programs need a while too. -> while
> It does not know everything either. -> know
# while
3 Then we do the same work, you and I. Mine just smells better.
= menu
# know
4 I asked it about my grass. It said I should put sand on it. Sand!
= menu
# bye
3 Go around the outside. No. You may go across it.
# bye night
3 Watch out for the frogs. They have a meeting.

# news:drain n20 met
2 {name}, you study. Look at that corner. After every rain there is a lake. I pump it out. The next rain, a lake. For six years now.
> Then you need a better pump. -> pump
> Where does the water come from? -> from
# pump
2 I had that. A big one. It pumped the lake out in ten minutes, and the frogs were offended. Then it rained.
> Then where does the water come from? -> from
# from
3 …
. He walks along the wall, slowly. Behind the bleachers, he kneels down. There is a pipe, and inside of it, there is a shoe.
4 A shoe! Size 42! For six years I have pumped out a lake, because of a shoe!
> You repaired the lake, not the reason. -> reason
> Whose shoe is it? -> whose
# reason
3 That is a good sentence. I say that to my son-in-law. He also has a lake.
= end
# whose
3 There is a name in it. “Property of … Colonia”. I will bring it to him. After six years he will have questions.
= end
# news:petition n160 met
5 They want to cut it down. The tree. For parking. Eleven cars, they say.
5 I am not good with words. I know what to do with a tree. I do not know what to do with a paper.
> We collect names. Everybody who ever sat here. -> names
> We count what the tree does. In numbers. -> numbers
> Let us invite them to sit under it. -> sit
# names
3 That would be … everybody.
. In two days there are 2,314 names. One of them is the dean’s. He had forgotten that he once kissed somebody here. His wife had not.
= petition2
# numbers
. You measure it for a week: 31 degrees below the tree, 38 next to it. Nine classes in its shade every day. The parking lot would have cost more than the fans.
= petition2
# sit
. They come at noon, with folders and ties. After ten minutes the ties are gone. After twenty, one of them is asleep. Nobody talks about parking anymore.
= petition2
# petition2
4 It stays. {name}, it stays! And it gets a sign. “Do not cut.” It should have had that sixty years ago, but it could not write.
~ hop
= end
# news:manual n330 met
3 {name}, I am going to stop. In June. My knee and I have decided it together. A young man is coming. He is nice. He has gloves.
3 I wrote it down for him. All of it.
. It is a school notebook with 90 pages. “When the wind comes from the bay.” “Which tap you must never close.” “The goat.”
> That is the best documentation I have ever seen. -> doc
> Does it also say why? -> why
# doc
3 Docu … what? I only wrote what I would have liked to know, when I started. Nobody had written it down for me. It took me nine years to find that tap.
= end
# why
3 Of course. If it only says “do not close the tap”, then he closes it, to see what happens. I would have. So it says there what happens.
= end
# news:last grad met
3 There you are, with your square hat. I have something for you. It is not big. It will be, but not today.
. Next to the acacia, there is a small tree, as high as your knee. In front of it is a sign with the year of your class.
3 It needs water for the first two years. After that, all it needs is that nobody gets any ideas.
> I will come and water it. -> water
> In sixty years somebody will sit here. -> sixty
# water
3 I know. The young man knows it too. It is on page 91.
= end
# sixty
3 And complain about an exam. Yes. That is how it should be.
= end

@inu2 Inu | Goalkeeper, ball boy, and referee. All at the same time. | 0
# hello
. Inu lays the ball in front of your feet. It is very wet. He takes three steps back and looks at you.
~ fx bark
> Pet him. -> pet
> Explain offside to him. -> offside
> Kick! I mean: let me go! -> bye
# hello
. He is completely out of breath, and has never been so happy. There is grass in his hat.
~ fx bark
> Take the grass out of the hat. -> grass
> Take a break together. -> rest
> Go on playing. -> bye
# pet
. He holds still for four seconds. That is a long time, if somewhere there is a ball.
~ hop
= end
# offside
. He listens to the end. He understands it at once. He is the first one.
= end
# grass
. He eats it out of your hand. That was his grass.
= end
# rest
. You both lie down in the grass and look at the clouds. One of them looks like a semicolon. He barks at it.
~ fx bark
= end
# bye
. He is already running. You have not even touched the ball yet.
`;
