/** The canteen: Manang and her notebook, Dodong and his twenty pesos, Kaye and her plan. */
export const CANTEEN = `
@manang Manang | Cooks since four in the morning. Sees who has not eaten. | 205
# hello !met
4 Next! Oh. A new face, and a thin one. Sit down first, my dear, then talk.
4 I am Manang. Everybody calls me that, also the dean. And you?
+ met
> I am {name}. -> name
> First the siomai, then the name. -> hungry
# name
4 {name}. Good, I write it down. Whoever is in my notebook does not go home hungry.
= order
# hungry
4 Ha! This one will survive college.
~ hop
= order
# hello
3 {name}! {greet}. Have you eaten?
> Not yet. -> order
> Yes. I came to talk. -> menu
> Yes, thank you. I have to go. -> bye
# hello
4 There you are. I kept a chair for you. The one that does not wobble.
> What do you have today? -> order
> How are you, Manang? -> how
> I am only passing by. -> bye
# hello
3 The fan is on, the soup is hot, and nobody has complained yet. It is a good {day}.
> Then I will take something. -> order
> Do you have a minute? -> menu
# hello late
5 {name}. Do you know what time it is? Even the rice is asleep.
> I still have homework. -> late
> Is there coffee? -> coffee
# hello early
3 So early! The soup is still thinking about it. What do you need?
> Coffee, please. -> coffee
> I only wanted to say good morning. -> how
# hello noon
1 Quick, quick, there are forty people behind you. Rice with what?
> Siomai. -> siomai
> Adobo. -> adobo
> I will come back when it is quiet. -> quiet
# quiet
4 See, that is why I like you. Come at two. At two there is dessert that nobody knows about.
= end
# late
1 Homework at this hour is the work of tomorrow, with worse spelling.
3 Here, something warm. After that: teeth, bed. The computer will still be there in the morning. I asked it.
> Yes, Manang. -> bye
> Five more minutes. -> five
# five
1 I raised four children on “five more minutes”. Go.
= end
# coffee
3 3-in-1. Three parts sugar, one part coffee. I know that this is four parts. It is that strong.
> Perfect. -> menu
> Can I have it without sugar? -> black
# black
7 Without …
3 Fine. But then you also get a banana. Somebody has to look after you.
= menu
# order
3 Siomai rice, adobo, or monggo. It is {day}, so the adobo has had time to think.
> Siomai rice. -> siomai
> Adobo, please. -> adobo
> Monggo. It is healthy. -> monggo
> Only water. I am broke. -> broke
# siomai
4 Six pieces, and chili garlic. Careful with that one, it has a temper.
~ fx sizzle
> One extra rice, please. -> extra
> Thank you, Manang. -> menu
# extra
3 Extra rice is 12. For whoever says “please”, it is 12 as well, but I press the spoon a little harder.
~ fx cash
= menu
# adobo
3 The recipe of my mother. She said: never tell anybody how much vinegar. So do not ask.
> How much vinegar? -> vinegar
> It smells like home. -> home
# vinegar
1 {name}.
4 … Half of the soy sauce, plus a little. You did not hear that from me.
+ vinegar
= menu
# home
3 … Then take a second piece. It fell into the spoon by itself.
= menu
# monggo
4 Healthy! Did you hear that, everybody? Healthy!
. Nobody has heard it. Everybody is looking at the siomai.
= menu
# broke
3 Water is free. And the soup is water, if you look at it like an accountant.
. She puts a bowl in front of you. There is an egg in it. She looks somewhere else.
> I will pay it back. -> payback
> Thank you, Manang. -> menu
# payback
3 With your first salary. I have a page for that. Right now there are 61 names on it, and I am not worried about one of them.
= menu
# menu
3 So. What do you want to know?
> How are you? -> how
> [!notebook] What is in the notebook? -> notebook
> [notebook] How is our system? -> system
> What do I do when it gets too much? -> advice
> Nothing more. Bye! -> bye
# how
4 My back says fifty-eight, my hands say thirty, and my knees do not talk to me anymore. But the canteen is full. So I am well.
> When do you rest? -> rest
> You should raise your prices. -> prices
# how
3 This morning somebody returned a spoon after two years. He is an engineer now. He was more nervous than at his board exam.
> Did you forgive him? -> spoon
> I would never take a spoon. -> spoon2
# spoon
4 Forgive? I gave him soup. With his own spoon.
= menu
# spoon2
1 That is what he said too.
= menu
# rest
3 On Sundays, from two to three. I sit down, and then I think about Monday.
= menu
# prices
1 Then the ones who need it most would stop coming. No. I make it up with the gulaman. Do not tell the gulaman people.
= menu
# notebook
5 Ay, that one. Forty pages. Who has eaten and will pay on the fifteenth. Some of these fifteenths were three years ago.
= menu
# advice
3 You ask me? I finished second year of high school. But good.
3 When there are too many pots on the fire, I do not cook faster. I take one off. I ask which one can wait. And one always can.
> That is actually project management. -> pm
> And if none of them can wait? -> none
# pm
4 Is it? And they take tuition for that?
= menu
# none
3 Then I call somebody. Nobody ever threw a fiesta alone, my dear. That is what the word means.
= menu
# system !file
3 It prints the list, very pretty. And when I switch it off, everybody is free of debt. They cheer.
= menu
# system file !base
3 It remembers! I switch it off, I switch it on, and Dodong still owes me for the egg.
= menu
# system base !web
3 I ask it: who owes more than a hundred? And it tells me, in order. Faster than their mothers.
= menu
# system web
4 They order from the third floor now. The rice walks up the stairs, and the money is already here. In my day it was the other way round.
= menu
# bye
4 Go, go. And drink water!
# bye
3 Bring back the plate. I count them.
# bye night
3 Go home the way where there is light. And text somebody when you are there.

// The notebook becomes a system, one year after the other.
# news:notebook n4
5 {name}, you are the one with the computers. Look at this.
. Forty pages, full on both sides. Names, sums, and small drawings where she did not know the name.
5 Who has eaten and has not paid. To find Dodong, I read all of it. Can your machine do that?
> Yes. A list with names and amounts. -> list
> How do you find somebody now? -> find
> Why not just let them pay at once? -> atonce
# find
3 I begin at page one. If I am lucky, he is at the front. Mostly he is at the back. They all come from the back.
> That is a linear search. A computer is quicker. -> list
# atonce
1 Because at the end of the month nobody has money, and at the end of the month they are also hungry. Do you know another way?
> No. Then let us make the list better. -> list
# list
4 So you will write it for me? In that … what is it called … {lang}?
> In {lang}. First a small one, then a better one. -> small
> I still have to learn a lot for that. -> learn
# small
4 Small is good. Everything good here began small. Look at the siomai.
= end
# learn
4 Then learn. I have waited for thirty years. I can wait for your midterms too.
= end
# news:file n35 notebook
3 {name}! Your program is running. It prints everything, with a line at the bottom. So pretty.
5 But last night there was a brownout. And this morning: nobody owes me anything. They were dancing on the tables.
> It only lived in memory. We need a file. -> disk
> Then let us go back to paper. -> paper
> That was a feature. For the people. -> feature
# disk
3 So the memory is like my head, and the file is like the notebook?
> Exactly like that. -> disk2
# disk2
4 Then why did nobody say it like that in the first place? Do it. And I keep the notebook under the rice. For the days when the file is also dancing.
= end
# paper
1 Paper has never forgotten anything. But it does not add up either. No. We fix it.
= disk
# feature
1 For the people.
. She looks at you until it is quiet in your head.
> … I will write it into a file. -> disk2
# news:base n110 file
4 Now you did something with tables, they say. Ma’am Selina was here and was very proud, and she did not even look at the soup.
3 I can ask it anything! Yesterday I asked: who has not eaten since Monday? Two names. I sent them soup.
> That is not what it was made for. That is better. -> better
> Who owes you the most? -> most
> Is there a backup? -> backup
# better
4 You make it, and then people do with it whatever they need. It is like with a pan.
= end
# most
3 I promised not to say it. But the first letter is D, and the last one is odong.
= end
# backup
3 Under the rice. Page 41. And Ma’am Joyn says I am the only one on campus who does it right.
= end
# news:web n210 base
7 {name}, what did you do? They order from the classroom! There are eleven siomai rice for room 401, and class is not over until noon!
> I put it on the web. Now everybody can use it. -> everybody
> Is that bad? -> bad
# everybody
3 Everybody. That is a lot of rice.
5 And somebody ordered nine hundred gulaman, for a “Test Testovich”.
> I forgot to check what comes in. -> check
> Did you make them? -> made
# bad
3 Bad? I had to buy a second pot. And somebody ordered nine hundred gulaman, for a “Test Testovich”.
> I forgot to check what comes in. -> check
> Did you make them? -> made
# made
1 … Thirty of them. Then I thought about it.
> I will build in a limit. -> check
# check
3 At my counter, nobody gets nine hundred of anything without me looking at him first. Teach that to your machine.
= end
# news:big n310 web
4 Do you see the pot? New. And the girl at the rice? Also new, she starts today. We need two people now, because of your little list.
3 A man from an office was here, with a tie. He wants to buy the system. For the canteen of a hospital, and for three schools.
> What did you tell him? -> told
> It is yours, Manang. You decide. -> yours
# told
3 I said: ask {name}. I only know how to cook. And he said that this is exactly what the others do not know, the ones who build such things.
> We should do it together. -> together
# yours
5 Mine? I only complained.
3 …
4 Is that how it works? You complain well enough, and at the end there is a machine?
> More or less. It is called requirements. -> together
# together
4 Then we do it together. You do the wires, I do the yelling.
= end
# news:last grad
4 There you are, with the hat. Let me look at you. Turn around. You have become … well, not less thin.
. She takes the old notebook out from under the rice, and opens the first page.
3 Here. Your first day. Soup with egg, not paid. I never crossed it out, so that you would come back.
> How much is it, after four years? -> debt
> Then do not cross it out now either. -> stay
# debt
4 With interest?
3 Nothing. You paid it with the first line of code. Now sit down. Today the canteen cooks for you.
~ fx cheer
= end
# stay
4 … Go away, you. The onions are very strong today.
= end

@dodong Dodong | Three hours on the way to school, every day. Never late. | 128
# hello !met
5 Is this seat … I mean, it is free. For you. I am already sitting. Obviously.
3 I am Dodong. We have a class together. I am the one who sits behind the pillar.
+ met
> I am {name}. Why behind the pillar? -> pillar
> I have never seen you there. -> pillar
# pillar
4 Nobody has! That is the good thing about the pillar.
> Next time, sit next to me. -> next
> Is there a second pillar? -> second
# next
4 … Really? Okay. I bring the snacks. I mean, I bring one snack.
+ friend
= menu
# second
3 There is. But the prof stands behind that one, to see who cheats.
= menu
# hello
3 Hi, {name}! I kept half of the rice for you. I mean, I was full. I was not full.
> Thanks, but you eat it. -> eat
> How was the ride today? -> ride
> I have to go. -> bye
# hello
3 {name}! Did you understand the last class? I did, for about four minutes. They were good minutes.
> Let us go through it. -> quizme
> Me neither. -> neither
> How are you, apart from that? -> menu
# hello night
5 You are still here too? My last jeep leaves in twenty minutes. It is always twenty minutes.
> Then go! -> bye
> What are you still doing here? -> lamp
# lamp
3 The light here is better. At home we have one lamp, and my sister is in fourth grade, so it is hers.
> Take my notes home with you. -> notes
> You are a good brother. -> brother
# notes
4 I photograph them. All of them. Also the drawings. Especially the drawings.
= menu
# brother
3 She says I snore in {lang}.
= menu
# eat
4 If you say it three times, it is polite to stop asking. You said it once. I stop now.
= menu
# ride
3 Two jeeps, one train, one tricycle. I know every hole in the road by its first name.
> Three hours, every day? -> three
> What do you do on the way? -> way
# three
3 Each way. But I have a seat most of the time, because where I get in, the jeep is still empty. That is the only good thing about living at the end of the world.
= menu
# way
4 I go through the class in my head, from the back to the front. When I get stuck, I know what I have not understood. It costs nothing, and nobody sees it.
= menu
# neither
3 Then we are two. Two who do not understand it, that is nearly a study group.
> Come, we go through it now. -> quizme
> Tomorrow. -> menu
# quizme
3 Ask me something! No, wait, I ask you. When somebody explains it to me, I remember it. And you too, I think.
> Okay, ask me. -> @quiz>afterquiz
> Another time. -> menu
# afterquiz quizgood
4 You are so good at this! I wrote everything down. In the end it was your answer, but it is my handwriting.
= menu
# afterquiz
3 Okay. So some of that we both have to read again. I am glad that it is not only me. Sorry. But I am.
= menu
# menu
3 What else?
> [!loan n2] You look worried. -> newsloan
> How is the ride? -> ride
> Let us study something. -> quizme
> What do you want to be one day? -> dream
> I have to go. Bye! -> bye
# newsloan
5 Me? No. Yes. It is nothing. Ask me tomorrow.
= menu
# dream !y3
3 Somebody who fixes things. Not phones. I mean … when a thing does not work, and everybody stands around it, and then somebody comes and looks at it, very calm. That one.
> You are already like that. -> like
> That is called an administrator. -> admin
# dream y3
3 I still want to be the one who comes when nothing works. But now I know that he also gets called at three in the morning. I would still go.
= menu
# like
5 I set the canteen toaster on fire.
4 Very calmly, though.
= menu
# admin
4 There is a word for it? And a subject? In what year? I have to look that up.
= menu
# bye
3 Bye, {name}! If you see a jeep with a chicken on it, that is mine.
# bye friend
4 Bye! I keep a seat for you. In front of the pillar.

# news:loan n2 met
5 {name} … can I ask you something? You can say no. Many people say no. It is fine.
5 Do you have twenty pesos? For the last jeep. I pay it back on Friday. I write it down, look, I already wrote it down.
> Here, twenty. -> lend
> Take fifty, and eat something. -> lend50
> I only have ten myself. -> ten
> What happened to your money? -> why
# why
5 My sister had a project. Colored paper. Why do they always need colored paper?
> Here, take it. -> lend
> Take fifty. For the paper too. -> lend50
> Honestly, I am broke as well. -> ten
# lend
4 Thank you. Friday! I put it into my phone, with an alarm. With two alarms.
+ lent
= end
# lend50
7 Fifty? No, that is … okay. Fifty. I write “50” and draw a small star next to it.
+ lent star
= end
# ten
3 Ten is half of it! I will walk the other half. No, really, I like it, there is a dog on the way.
+ lent ten
= end
# news:paid n6 lent
4 Friday! Here. Twenty. And an egg.
> An egg? -> egg
> You did not have to give it back. -> hadto
# news:paid n6 lent ten
4 Friday! Here. Ten. And an egg. It is from our own chicken. Her name is Array, because she always starts at zero.
> An egg? -> egg
> You did not have to give it back. -> hadto
# news:paid n6 lent star
4 Friday! Here. Fifty. And an egg. It is from our own chicken. Her name is Array, because she always starts at zero.
> An egg? -> egg
> You did not have to give it back. -> hadto
# egg
3 That is the interest. I did not know how much is normal. I looked it up, and then I looked at the chicken.
= end
# hadto
2 I did. If I pay back the small ones, then people believe me with the big ones. That is what my father says. He has a lot of small ones.
= end
# news:job n45
. Dodong is asleep, with his cheek on the plate. He sits up when you come. There is rice on his face.
7 I am awake! I was thinking with my eyes closed.
> How much did you sleep? -> sleep
> You have rice on your face. -> rice
# rice
3 For later.
> Dodong. How much did you sleep? -> sleep
# sleep
5 Three hours. I have a job at night. You know the shop across the street, thesis binding, 24 hours? I am the hours from ten to three.
5 Please do not tell Kaye. She would make a plan for me. With colors.
> I send you my notes, every day. -> help
> Have you told a professor? -> prof
> That cannot go on for four years. -> years
# help
3 … You would do that?
4 Then I do not fail. I mean, then I fail later. No. I mean thank you.
+ helped
= end
# prof
5 You can tell them that?
> Yes. Most of them had such a job too. -> prof2
# prof2
3 Then I tell {prof}. Tomorrow. After I have slept, so that I do not cry. Or cry less.
+ helped
= end
# years
5 I know. Only until my sister is out of the colored paper.
> Then let me send you my notes at least. -> help
# news:fail n120
5 {name}. Do you have a moment? It is about … I failed. The midterm. 41.
5 On the way here I thought: maybe I am not made for this. My uncle still needs somebody on the boat. A boat does not have a question seven.
> What was the hard part? -> hard
> One exam is not you. -> one
> I am glad that you told me. -> glad
# hard
5 Everything after question six. I looked at it, and it was like reading through water. At home I could do it.
> At home you had time, and you had slept. -> water
> Then we practice with a clock. -> clock
# one
3 That is what my mother said. Then she said it again, slower. Then she made soup.
> Your mother is right. Tomorrow we look at question seven. -> seven
# glad
5 I told the dog at the gate first. He was very understanding.
> And now you tell the professor. Come, I go with you. -> together
# water
3 You think so? So it is not that I am stupid.
> No. You work at night, and still got 41. -> seven
# clock
4 With a clock! Like an exam, but with somebody who does not look at me like that.
= seven
# together
3 You would go in with me? Up to the door?
> Up to the desk. -> seven
# seven
3 Okay. Then I write to my uncle that he has to catch his fish alone.
4 I get seasick anyway. I did not want to say it before.
~ hop
= end
# news:teach n240
4 Look! I made a linked list. With chairs!
. Five plastic stools stand in a row, crooked. On each lies a paper: a name, and an arrow to the next stool.
4 If you want to put somebody in the middle, nobody has to stand up! You only write two new arrows! {name}, I understood it, and then I could not stop!
> You should teach. -> teach
> And if somebody loses his paper? -> lost
# teach
5 Me? I need four times to understand a thing.
> That is why. You know all four ways to get stuck. -> teach2
# teach2
3 …
4 The second-years asked me too. I said no. I go and say yes.
= end
# lost
7 Then everybody behind him is … gone. All of them. Nobody knows where they sit.
5 That is terrible. I have to tell them. That is exactly how I have to explain it!
= end
# news:offer n360
5 They called me back. The company. For the job. I wore my cousin’s shoes to the interview, and they still called me back.
5 And now they ask what I expect as a salary. I wanted to write “any amount”. Is that good?
> Never write that. Look up what others get. -> range
> Write double, and see what happens. -> double
> What would you need to live? -> need
# range
3 So I look at what such a job pays, and then I give two numbers? From, to?
> And the lower one is one that you are happy with. -> range2
# double
7 Double of what? I do not have a number!
> Then find the number first. -> range
# need
3 The rent, the jeep, something for my mother, and colored paper. I can add that up. I am good at small sums.
> That is your lowest number. Now look up the rest. -> range2
# range2
4 Okay. From, to. And I do not say “sorry” before it. And not after it.
> And not in the middle. -> sorry
> Exactly. -> sorry
# sorry
3 Sorry. I mean, okay.
= end
# news:last grad
4 {name}! They all have to sit down! I pay!
7 I mean, siomai. For everybody. But everybody!
> With your first salary? -> salary
> You remember the twenty pesos? -> twenty
# salary
4 It came this morning. I looked at it for an hour. Then I sent half of it home. And from the other half everybody gets six pieces, with egg.
= last2
# twenty
3 I still have the paper. With the alarm. Both alarms.
= last2
# last2
3 You know, on my first day I thought that somebody would notice that I do not belong here. I waited for it for four years.
4 Nobody came.
~ hop
= end

@kaye Kaye | Has a plan, a second plan, and a folder for both. | 225
# hello !met
2 One moment. Saving. … Saved. Twice.
3 Hi! I am Kaye. You are {name}, second row, you nod when you understand something. That helps the prof a lot, by the way.
+ met
> You noticed that? -> noticed
> I nod when I am asleep. -> asleep
# noticed
3 I notice everything. It is a gift, and it is very tiring.
= menu
# asleep
4 Then you sleep very politely.
= menu
# hello
3 {name}, good that you are here. I have eleven minutes before my next thing. Ten and a half.
> What is the next thing? -> thing
> Quiz me! -> quizme
> What are you working on? -> menu
# hello
3 Hi! I moved my break by a quarter of an hour, so this is planned. You are planned.
> I feel honored. -> menu
> Can you quiz me? -> quizme
# hello late
2 It is late. I know. I have it here in the plan: “be tired”. I am on time.
> Go to bed, Kaye. -> bed
> One round of questions, then we both go. -> quizme
# thing
3 A second break. I have scheduled it, or I would not take it.
= menu
# bed
3 In four minutes. … Three. It is nicer when there is something to look forward to.
= menu
# quizme
3 Good. Five questions from what you had already. Do not look at your notes. It has to hurt a little, that is how it stays.
> Go! -> @quiz>afterquiz
> Why does it have to hurt? -> hurt
# hurt
3 If you read something three times, you only recognize it. If you have to dig it out of your head, you know it. It feels worse, and it works better. There are studies.
> Okay. Ask me. -> @quiz>afterquiz
> I will think about it. -> menu
# afterquiz quizgood
4 Very good! Now do not touch it for three days, and then ask yourself again. When you have nearly forgotten it, that is the best moment.
= menu
# afterquiz
3 Now you know what you do not know. That is worth more than five right ones. Really. Read those again, and come back tomorrow.
= menu
# menu
3 What do you need?
> Quiz me. -> quizme
> How do you study? -> how
> How is the group work? -> group
> When do you do nothing? -> nothing
> That was all. Bye! -> bye
# how
3 Three things. I ask myself questions instead of reading. I spread it out: four times half an hour beats two hours. And I explain it to somebody.
> To whom? -> whom
> And the colors in your notes? -> colors
# whom
3 To Inu. He is patient, and he never says “I already know that”. If I get stuck in the middle, I have found the hole.
= menu
# colors
5 The colors do nothing at all. I looked it up. I still do it. It calms me.
= menu
# group !five
3 Five people. One works, one helps, one sends stickers, one has a sick grandmother, for the third time, and one we have never seen.
> Which one are you? -> one
> Which one am I? -> me
# group five
3 Everybody has one part and a date now. And I may not touch the parts of the others. That is the hardest thing I do all week.
= menu
# one
1 I am the reason why the first one is enough.
= menu
# me
3 You are here, and you are asking. So you are not the one with the grandmother.
= menu
# nothing
2 Sunday, 4 to 5 PM.
5 It is also the hour in which I plan the week. So it is not completely nothing.
> Try it without the plan once. -> without
> That counts. -> menu
# without
5 I tried it. I lay on the bed and looked at the ceiling. It has 34 tiles. Two of them are not straight.
= menu
# bye
3 Bye! We said ten minutes, it was nine. You get one back next time.
# bye late
3 Good night. Write down tomorrow’s first task before you sleep. Then your head does not have to hold it all night.

# news:five n7
1 Sorry. I am calm. I am very calm. It is only that I have done part 1, 2, 3 and 5 of our group work, and part 4 has “seen” my message.
> Give me one part. I mean it. -> giveme
> Why do you do all of it? -> why
> Let part 4 be missing. -> missing
# giveme
7 You want …
3 Nobody ever asked me that. Okay. Part 3. I have done it already. But you can do it again, and I will not look. … I will look once.
+ helped
= end
# why
5 Because then it is right.
5 And because nobody does it if I do not do it. And nobody does it because I always do it. Oh.
> Oh. -> loop
# loop
3 That is a loop without an exit.
3 Fine. Part 5 goes to Jomar. With a date. And I do not touch it. If you see me touch it, take the laptop away.
= end
# missing
7 Missing?! With a hole in the middle? And a page number that jumps?
. She breathes in. She breathes out.
3 … It would be fair, though. I write to him first. Once. Without a sticker.
= end
# news:sleep n55
5 I got a 3.5.
. She says it like other people say that a ship has gone down.
5 Very good, it says. Not excellent. I went through it eleven times. One question. I read “at least” as “at most”.
> A 3.5 is a very good grade, Kaye. -> good
> When did you last sleep? -> last
> May I see the question? -> see
# good
5 For other people, yes. For me it is … I do not know what it is for me. Who told me that it is not enough?
> Nobody here did. -> nobody
> When did you last sleep? -> last
# nobody
3 … No. Nobody here did.
= rest
# last
5 Tuesday. What is today?
> {day}. -> today
# today
7 Oh.
3 “At least.” “At most.” That is not a gap in my knowledge. That is a gap in my night.
= rest
# see
3 Here. … Yes. You see it too, at once. And I knew it. I only did not see it.
= rest
# rest
3 I go home. I sleep. I do not set an alarm. {name}, if I am not here tomorrow at eight, that is a good sign.
= end
# news:list n130
3 I made a list. Things that I am bad at. My counselor said it might help, and I like lists.
2 One: singing. Two: resting. Three: asking for help. I am going to practice one of them now. Which one?
> Asking for help. -> three
> Singing. Please. -> one1
> Resting. -> two
# three
5 Okay. {name}. Could you … explain to me … how you do it, that you are not afraid before an exam?
> I am. I only do not show it. -> afraid
> I am afraid, and then I write my name on it. -> afraid
# afraid
7 You too?
4 I have known you for all this time, and I had to ask to find that out. Three is crossed out. Three was the good one.
= end
# one1
5 …
. She sings two lines. Manang drops a spoon. Inu leaves the room.
~ fx bark
4 Okay! One stays on the list!
= end
# two
2 Good. I sit here, and I do nothing. One minute.
. She sits there. After twenty seconds her hand moves to the laptop. You move the laptop away. She laughs.
4 That was longer than last time!
= end
# news:cheat n260
2 I have to ask you something, and you have to be honest. Somebody wrote to me. He wants to buy my project. Three thousand pesos.
5 He says: everybody does it. He only needs it to pass. And the roof at home is leaking.
> Then you would sell him his exam, not your code. -> exam
> What happens to him afterwards? -> after
> Three thousand is a lot of money. -> lot
# exam
3 And mine too. If it comes out, we both have a problem. If it does not come out, only he has one. In his first job.
= sell
# after
5 He gets the job that he cannot do. And somebody uses what he built.
= sell
# lot
2 It is. I counted what I can buy for it. Then I counted what I would have to explain to myself. It came out even.
= sell
# sell
3 I write to him that I do not sell it. But that I am in the canteen on Tuesday, and that he can bring his own. We look at it together. That one is free.
> And the roof? -> roof
> That is better than the money. -> roof
# roof
3 The roof gets a bucket. And I applied for the tutoring job, 120 pesos an hour. It is less money. But I can tell my mother where it comes from.
= end
# news:tutor n380
4 My first-years passed! All six! One of them hugged me, it was very unexpected, I had a pen in my hand.
3 Do you know what the best part is? The day when they do not come anymore. Because they do not need me.
> That does not make you sad? -> sad
> Who would have thought that of you? -> thought
# sad
3 A little. In the plan it says: “Be proud, 5 minutes”. Then “be sad, 5 minutes”. I took ten each.
= end
# thought
4 Not the Kaye with part 1, 2, 3 and 5. She would have learned it for them.
= end
# news:last grad
3 They asked me to give the speech. I have four versions. You know me. But I only need the first sentence. Which one?
> “I got a 3.5 once, and nobody died.” -> s1
> “Nobody here did this alone.” -> s2
> “Please sleep.” -> s3
# s1
4 They will laugh. And then the ones who needed to hear it will stop laughing, for a moment. Yes. That one.
= last2
# s2
3 That is true. It took me four years and a list to find that out. That one.
= last2
# s3
4 Two words. My shortest text since kindergarten. My professor will faint. That one!
= last2
# last2
3 {name}? Tomorrow there is nothing in my plan. I looked at it for a while. It is very white. I think I like it.
= end

@inu Inu | Dean of everything that can be eaten. Has never missed a day. | 0
# hello
. Inu sits next to the counter and looks at you. Then at the siomai. Then at you.
~ fx bark
> Pet him. -> pet
> Give him a siomai. -> give
> Ask him about the exam. -> exam
> Leave him in peace. -> bye
# hello
. Inu has a hat on, so he outranks you. He offers a paw, for the paperwork.
~ fx bark
> Shake the paw. -> paw
> Sit. -> sit
> Good boy. -> pet
> I have to go. -> bye
# pet
. He closes his eyes. For a moment there are no deadlines anywhere in the world.
~ hop
> Go on. -> pet2
> That was good. Bye, Inu. -> bye
# pet2
. You are now four minutes late for something. Neither of you is sorry.
= end
# give
. It is gone. You did not see him chew. He looks at the empty hand, and then at the other one.
~ hop
> The other hand is empty too. -> empty
> One more, but it is the last one. -> more
# empty
. He checks it himself. He believes you, but he checks it. He would be a good tester.
= end
# more
. “The last one.” He has heard that before. He keeps a list as well.
~ fx bark
= end
# exam
. He tilts his head to the left. He tilts it to the right. Then he lies down on your notes, exactly on the page that you had skipped.
= end
# paw
. It is official now. You do not know what, but it is official.
~ fx stamp
= end
# sit
. He is already sitting. He has been sitting the whole time. He looks at you until you sit down.
= end
# bye
. He watches you until you are at the door. Then he watches the siomai again.

@tv The TV | A drama, since 1:30 PM. | 0
# hello
. “You are not my brother, Miguel! You are my … attending physician!” Thunder. In the room.
> Keep watching. -> watch
> Ask Manang what happened so far. -> sofar
> Turn away. -> bye
# hello
. She has lost her memory. She remembers nothing, except the phone number of the wrong man.
> Keep watching. -> watch
> She should have made a backup. -> backup
> Turn away. -> bye
# watch
. The rich grandmother falls down the stairs. It takes six minutes. At the bottom she signs a will.
> One more minute. -> watch2
> Okay, enough. -> bye
# watch2
. A commercial for vinegar. Then another one for vinegar. Behind you, four students have stopped chewing.
> Will they get married? -> marry
> Back to real life. -> bye
# marry
. The whole canteen says at the same time: “Not before Friday.”
= end
# sofar
. Without turning around, Manang says: “She is the twin. The good one is in Dubai. And he does not have amnesia, he has a contract.”
= end
# backup
. Somebody at table two nods, very slowly. It is Ma’am Joyn, from Database Systems. She is crying.
= end
# bye
. Behind you, somebody gasps. You do not turn around. You are strong.

@fan The electric fan | One fan, forty people. | 0
# hello
. It turns towards you. It is wonderful. It turns away from you. It is over.
> Walk along with it. -> walk
> Press the button that holds it still. -> hold
> Wait until it comes back. -> wait
# walk
. You move with the fan, step by step, from the left to the right. Nobody says anything. Everybody has done it.
= end
# hold
. You press it. Thirty-nine people look up from their rice. You pull it out again.
= end
# wait
. Eleven seconds. You count them. It is the exact time that a person needs to give up hope. Then it comes back.
~ hop
= end
`;
