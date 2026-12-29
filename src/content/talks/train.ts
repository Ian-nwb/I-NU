/** The train: people who sit next to each other for half an hour and never see each other again. Except here. */
export const TRAIN = `
@lola Lola Pacing | Rides to the last station and back. For the aircon. | 172
# hello !met
4 Sit down, child, sit down! You are so thin, the door will close through you.
3 I am Lola Pacing. I am not going anywhere. I ride to the end, and then I ride back. It is 22 degrees in here, and at home it is 35.
+ met
> I am {name}. That is really clever. -> clever
> The whole day? -> wholeday
# clever
4 With the senior discount, it is cheaper than my own electric fan. I have calculated it. My husband was a bookkeeper.
= menu
# wholeday
3 From ten to four. Then my drama begins. One has to have obligations.
= menu
# hello
4 Ah, my student! Did you eat? Did you sleep? Do you have somebody? … Do not answer all of it. Only the first one.
> I have eaten, Lola. -> eaten
> Not yet. -> notyet
> How is your grandson? -> grandson
# hello
3 There you are. I told the lady next to me about you. That you study computers, and that you say “po” to the door.
> How are you, Lola? -> menu
> The door is a sensitive person. -> door
> I get off at the next one. -> bye
# hello night
5 So late, child? In my time only bakers and thieves were out at this hour.
> I am a student. -> student
> And you, Lola? -> andyou
# student
3 So, a bit of both. You make something, and you take from everybody’s kitchen.
= menu
# andyou
3 The house is loud when it is quiet. Do you know that? Here there are people. They do not talk, but they are there.
> Then I sit with you for a while. -> sitwith
> I know that. -> know
# sitwith
4 Good. We can also say nothing. I am good at that. I just do not do it often.
= menu
# know
3 … Yes, I thought so. Here. A candy. It has been in my bag since Christmas, but it is a good one.
= menu
# door
4 It opened for you, did it not? You see!
= menu
# eaten
4 Good! Then you can have a second time.
. She takes a rice cake out of her bag. It is wrapped in three layers of plastic, like a letter from the government.
= menu
# notyet
7 Not yet! It is almost {day} evening!
. She takes a rice cake out of her bag. Then another one. Then a spoon.
= menu
# menu
3 So, tell me. Or ask me. We have six stations.
> How is your grandson? -> grandson
> What were trains like in your time? -> time
> Do you have some advice for me? -> advice
> I have to get off here. Bye, Lola! -> bye
# grandson !call
3 Jun-jun. He works on a ship. He is on the other side of the world, and he always eats too little. I can see it on the photo.
= menu
# grandson call
4 He called me yesterday! With the picture! I saw his forehead the whole time. He has a beautiful forehead.
= menu
# time
3 We had one bus, it had no windows, and the driver knew everybody. If you were missing, he honked.
3 Now they come every five minutes, and nobody honks for anybody. But the aircon is better.
= menu
# advice
3 Marry somebody who can cook, or learn it yourself. The second one is quicker.
= menu
# advice
3 When you are angry, write the letter. Then lay it under the rice cooker for a night. In the morning, read it again. I have never sent one of them. But I have felt better 60 times.
= menu
# advice
3 Keep your receipts, wear sunscreen, and do not trust a fish that smells of nothing.
= menu
# bye
4 Take care! And button up, it is cold outside! … It is not cold? Button up anyway!
# bye
3 Go, go, before it closes. I will be here. I am always here from ten to four.

# news:call n2 met
5 Child, you know such things. My Jun-jun says I should press the green one. But there are two green ones. And one of them is my game.
. She holds out her phone. The letters on it are as big as cookies.
> The one with the small camera on it. -> camera
> Shall I put it at the top for you? -> top
> Which game is it? -> game
# game
4 One pops bubbles. I am on level 2,040. My doctor says it is good for the head. I have not told him about the thumb.
> Now the green one with the camera. -> camera
# camera
5 And what if I press the wrong one?
> Then nothing breaks. You press back. -> back
> Then Jun-jun gets your bubbles. -> bubbles
# top
3 At the very top, all alone, so that I cannot miss it. You are good. The young man in the shop only sighed.
= call2
# back
3 “Back.” Nobody ever said that there is a “back”. They all only say “careful”.
= call2
# bubbles
4 Ha! Then he finally gets something to eat!
= call2
# call2
. It rings. It rings for a long time, over half of the world. Then there is an ear on the screen, and then a laughing man in an orange jacket.
4 JUN-JUN! IT IS ME! IT IS YOUR LOLA! I AM IN THE TRAIN!
. Now everybody in the wagon knows it. Some of them wave.
+ call
= end
# news:fake n40 met
2 Child, sit down. Read this. I have not answered yet. I was waiting for you.
. “Hi Lola this is Jun2 I lost my phone this is my new no. I need 8,000 for hospital pls dont tell mama”
> Do not send anything. That is not him. -> nothim
> Call his old number. -> oldnumber
> What would only Jun-jun know? -> only
# nothim
5 And if it is him?
> Then he answers when you call the old number. -> oldnumber
# only
3 The name of the goat. In 1999 he had a goat.
. She types for a very long time. “What was the name of the goat”. The answer: “lola pls it is urgent”.
4 The goat was called Senator. This is not my Jun-jun!
= fake2
# oldnumber
. It rings twice. The laughing man in the orange jacket. He is on his bunk, he is healthy, and he has not lost anything.
= fake2
# fake2
3 They write that it is urgent, and that I should not tell anybody. That is how you recognize them, right? In my time it was the insurance man.
> Exactly that. Urgent and secret. -> urgent
# urgent
3 I will tell the ladies from the rosary group. All eleven. By tonight the whole barangay knows it. We are faster than your internet.
= end
# news:letter n125 met
3 I want to write something to him. For his birthday. But not only “happy birthday”. That is what the insurance writes too. You study, you have words.
> What do you think of when you think of him? -> think
> Tell him something he does not know. -> tell
# think
3 How he stood at the gate, with the big bag. He turned around three times. I counted.
> Write exactly that. -> exactly
# tell
3 … That I still set the table for him, on Sundays. A plate too much. I never told him. I did not want him to be sad.
> Write exactly that. -> exactly
# exactly
. She writes it, with one finger. It takes four stations. Then she presses the button without asking you.
3 There was a “back” button. I did not need it.
= end
# news:home n270 met
4 Child! {name}! He is coming home! For good! He got something on land, in a port, with a desk! In June!
> Then you will stop riding the train? -> stop
> I am so happy for you, Lola. -> happy
# stop
3 On Sundays. On Sundays I cook. But on Mondays he will want his peace, and I will want my 22 degrees.
4 And who else tells you that you are too thin?
= end
# happy
4 And you come too! In June! Bring your phone, I want a picture where I can see more than the forehead!
~ hop
= end
# news:last grad met
4 Everybody! EVERYBODY! This is my student! {name}! Finished! With a diploma!
. The whole wagon claps. A man at the door has no idea what it is about, and claps the loudest.
~ fx cheer
4 In my time, only one from the whole street went to college. He became a dentist. He was not even a good one. And you!
> Thank you, Lola. For the rice cakes too. -> thanks
# thanks
3 Eat this one as well. … You are still too thin. But now you are thin with a diploma.
= end

@aya Nurse Aya | Has worked the whole night, and still sees who needs a seat. | 212
# hello !met
2 Hi. Sorry, I am not asleep. I am only resting my eyes, my feet, and everything in between.
3 Aya. Night shift, seventh floor. If I get off at the wrong station, please let me. I will notice it sometime.
+ met
> I am {name}. Where do you have to get off? -> where
> How was the night? -> night1
# where
3 At “Malapit Na”. Which is not near. The name is a lie, and everybody knows it.
> I will wake you up. -> wake
# wake
4 You are an angel. An angel with a backpack.
= menu
# night1
3 Eleven patients, two emergencies, one birthday. He turned ninety. We sang. Very quietly, because of room four.
= menu
# hello
3 {name}. I recognized your shoes. That is how far I can lift my head today.
> Long shift? -> shift
> Do you want my seat? -> seat
> Sleep on. I will be quiet. -> bye
# hello
4 Good morning! Or good night. For me it is both.
> How is the hospital? -> menu
> Can I ask you something about health? -> health
> Sleep well, Aya. -> bye
# hello night
3 You go home, and I go to work. We hold the world up in turns, you and I.
> I only did homework. -> homework
> Have a quiet night. -> quiet
# homework
3 Somebody wrote the program that shows me at three in the morning that a heart is beating wrong. That was homework once too.
= menu
# quiet
7 Never say that word! Now it will be a full moon AND a fiesta!
= end
# shift
3 Twelve hours. Then the one who takes over was stuck in traffic. So fourteen. But she brought pancit. I forgive people very fast for pancit.
= menu
# seat
4 I AM sitting. But that you ask … One sees it so rarely. Keep that.
= menu
# menu
3 What is it?
> How do you stay calm in an emergency? -> calm
> I sleep too little. -> sleep
> What does the hospital need from us? -> need
> Sleep a little, I wake you up. -> bye
# health
3 Ask. But I am a nurse, not your nurse. If it is serious, you go to somebody who can look at it, okay?
> I sleep too little. -> sleep
> I drink five coffees a day. -> coffee
> I always have headaches when I study. -> head
# sleep
3 The body does not save it up. You cannot pay it back on Sunday. Seven hours, always about the same time, and the phone in another room.
> In another room?! -> room
> I will try. -> menu
# room
4 I once saw a man with a broken arm ask first where his phone is. I know what I am asking of you.
= menu
# coffee
2 The last one before two in the afternoon. After that, it is still in there when you want to sleep. It is a slow guest.
= menu
# head
3 First water. Then look into the distance. Then ask yourself when you ate. In nine of ten students that was it. If it stays, or gets strong: please go to a doctor. Really.
= menu
# calm
3 I am not calm. I have a list in my head. Is she breathing, is she bleeding, does she answer. Always in the same order. Then there is no room left for panic.
> We have that too. It is called triage. -> triage
> Who made the list? -> list
# triage
3 It is OUR word. You borrowed it. But keep it. It is a good one.
= menu
# list
3 Somebody who once forgot something. All good lists are made like that.
= menu
# need
2 Fewer clicks. To write down that somebody got a pill, I need eleven clicks. For forty patients. Do you know what else I could do in that time?
> What would be the right number? -> number
> Did they ask you before they built it? -> asked
# number
3 One. And that it asks “really?”, if it is the wrong patient. Only then.
= menu
# asked
4 They asked the director. He has never given anybody a pill.
= menu
# bye
3 Mhm. … Mhm.
. She is asleep before you have finished the sentence.
# bye
3 Thank you. And drink some water. That is a prescription. No, it is not. But drink some.

# news:link n10 met
2 {name}, you know about this. Look. I nearly pressed it. My thumb was already over it.
. “Your parcel is held. Pay 35.00 within 2 hours: post-delivery-ph.top/pay”
> Look at the address. Is that the post office? -> address
> Are you waiting for a parcel? -> parcel
> 35 pesos, that is not much. -> notmuch
# address
3 “dot top”. … No. The real one is on the slip that hangs on my fridge. After a night shift, everything looks real.
= link2
# parcel
3 I am always waiting for a parcel. Everybody is always waiting for a parcel! That is why it is so mean!
> Then open the app of the shop yourself. Never the link. -> link2
# notmuch
3 I thought so too.
> It is not about the 35. It is about your card number. -> card
# card
7 Oh. … Oh! They ask for a little, so that you do not think about it, and then they have everything.
= link2
# link2
3 There is a sign in our ward: “Tired people make mistakes. Check twice.” I will hang one on the fridge as well. Next to the slip.
= end
# news:clicks n85 met
4 {name}! Do you remember the eleven clicks? Two young women from the IT came. They stood behind me for a whole night. They only watched!
3 At four in the morning one of them asked: “Why are you writing that on your hand?” Because the screen is at the other end of the hallway. Nobody knew that.
> And now? -> now
> Watching is the best question. -> watching
# now
4 Three clicks! And it is on a small thing in my pocket! I hugged her. She was not prepared for that.
= end
# watching
3 That is what she said too. I told her: we call that rounds.
= end
# news:brown n230 met
2 Last night the power was gone. Eleven seconds, then the generator. But the program did not come back for forty minutes.
> And what did you do? -> do
> Were the patients okay? -> okay
# okay
3 All of them. We have paper. We always have paper. Every four hours somebody prints it out. The new ones laugh about it. Until the first time.
= brown2
# do
3 Paper. We always have paper. Every four hours somebody prints out who gets what. The new ones laugh about it. Until the first time.
= brown2
# brown2
3 If you ever build something for a hospital, {name}: build it so that it can fall over. And that it says so. A screen that shows something old, and looks like now, is worse than a dark one.
> I will remember that. -> remember
# remember
3 I know. That is why I am telling it to you, and not to the man with the tie.
= end
# news:last grad met
4 You did it! I can see it on your shoes. They are ironed. Can you iron shoes?
3 You know, I asked for a photo of all who work at night, for the wall. Nurses, guards, the bakers from the corner. There is a free place next to the vending machine.
> But I am not a nurse. -> notnurse
# notnurse
3 No. But at three in the morning, when something on that screen saves somebody, then one of you is there too. Come on, smile. … Not like that. Like after pancit.
~ fx shutter
= end

@rico Rico | In a barong, with a brown envelope. Today is the interview. | 126
# hello !met
5 Excuse me. Do I have something on my teeth? No? And on the other side?
5 Rico. I have an interview. As a junior developer. In fifty minutes. I am three hours early, and I still think that I am late.
+ met
> I am {name}. Shall we practice? -> practice
> Breathe first. -> breathe
> You look good. -> look
# breathe
. He breathes in. He forgets the other half. You remind him.
4 Thank you. That is much better. That is a really good trick.
= menu
# look
3 The barong is from my uncle. He got married in it. Twice. I hope that it still has some luck in it.
= menu
# hello !job
5 Hello again. It is another company today. The first one said “we will call you”. That was on a Tuesday. There have been several Tuesdays.
> Then let us practice. -> practice
> How do you keep going? -> going
> Good luck today! -> bye
# hello job
4 {name}! Look, I have a lanyard! It looks like the one from college, but now they pay me to wear it!
> How is the work? -> work
> Practice with me. I am next. -> practice
> See you! -> bye
# going
3 I have a list. 31 applications, 9 answers, 4 interviews. My mother says: that is not 31 times no. That is 9 people who have read my name.
= menu
# menu
3 What do we do?
> Ask you what they will ask you. -> practice
> [!job] What if they ask something you do not know? -> dontknow
> What do they pay a beginner? -> pay
> What is in the envelope? -> envelope
> Good luck! -> bye
# envelope
3 Résumé, transcript, two photos, my birth certificate, and a sandwich. The sandwich is for afterwards.
= menu
# dontknow
5 Then I … faint?
> Say it. And say how you would find out. -> say
> Talk, until time is over. -> talk
# say
3 “I do not know that yet. I would look it up in the documentation, and try it on a small example.” … That sounds like somebody who works.
= menu
# talk
7 My cousin did that! He talked for nine minutes about blockchain! The question was where he is from!
= menu
# pay
3 That is why you look it up before: on three job pages, for the same job, in the same city. Then you know what is normal, and you say a range. And you ask what else is in it: insurance, days at home, the 13th month.
> And if they ask first? -> first
> Good. -> menu
# first
3 Then I ask back: “What did you plan for this position?” I practiced it with the mirror. The mirror did not want to say it either.
= menu

# practice
3 Good. You are the student, and I am the boss. No. The other way round. … No. You answer, and I listen how it sounds. Then I steal it.
> Okay. First question. -> q1
> Only the hardest one. -> q4
> Not today. -> menu
# q1
2 “So. Tell me about yourself.”
> “I was born in the year …” -> q1a
> “I build apps in {lang}. Last I made one for a canteen.” -> q1b
> “It is all in the résumé.” -> q1c
# q1a
3 They have ten minutes. When you get to kindergarten, they are at lunch. What do you do, what have you made, why are you here. Three sentences.
= q2
# q1b
4 That is good! What you do, and right away something that I can picture. Now I want to know what the canteen has to do with it!
= q2
# q1c
1 “Then we could have read it alone.” Ouch. They want to hear how you talk, not what you have printed.
= q2
# q2
2 “What is your greatest weakness?”
> “I work too much.” -> q2a
> “I start too late. So now I begin small, on day one.” -> q2b
> “Siomai.” -> q2c
# q2a
3 Everybody says that. The boss has a bingo card. That was the field in the middle.
= q3
# q2b
4 A real one, and what you do against it! That is all they want to know: whether you notice it yourself.
= q3
# q2c
4 I would hire you. But I am hungry.
= q3
# q3
2 “Tell us about something that went wrong.”
> “Nothing ever went wrong.” -> q3a
> “It was the fault of my groupmate.” -> q3b
> “I deleted a table. Since then I test the backup first.” -> q3c
# q3a
3 Then either you have never built anything, or you have not noticed it. Both of them worry a boss.
= q4
# q3b
2 Now he imagines how you will talk about him, a year from now.
= q4
# q3c
4 What happened, what you did, what is different since then. You could tell that one at a wedding!
= q4
# q4
2 And the hardest one. “Do you have any questions for us?”
> “No.” -> q4a
> “When is payday?” -> q4b
> “What does the first month look like for somebody new?” -> q4c
> “Why did the last one leave?” -> q4d
# q4a
3 That is like when somebody asks if you want to come in, and you say: no, I only wanted to look at the door.
= qend
# q4b
3 A fair question. Only not as the first one. First the work, then the money, then the coffee machine.
= qend
# q4c
4 Oh, that is good. Then they begin to imagine you there. And you hear whether somebody will help you, or not.
= qend
# q4d
4 You are brave! And right. Look at their faces while they answer. That is half of the answer.
= qend
# qend
4 I have written down all of it. On the envelope. Now I only have to be able to read it.
> Again, from the beginning. -> q1
> You can do it. -> can
# can
3 If I get it, I tell you. If I do not get it, I also tell you. But quieter.
= end
# work
3 In the first week I changed one line. It took three days. Nobody was angry. They said: now you know where everything is.
= menu
# bye
4 Thank you! … Now I have something on my teeth, right?
# bye job
3 Bye! If you need somebody who has practiced it 32 times: I am here, every morning, second door.

# news:job n70 met
4 {name}! They called! On a Wednesday! No wonder, I had only waited for the Tuesdays!
3 Do you know why me? They asked something, and I did not know it. And I said: “I do not know that yet, but I would look it up there.” And the boss said: “Finally one who says it.”
> And the salary? -> salary
> I knew it! -> knew
# salary
3 In the middle of my range. I said it, and then I was quiet. That was the hardest part. I counted the lamps.
= end
# knew
4 You did not. But it is so nice that you say it!
~ hop
= end
# news:broke n200 met job
5 I broke something. On Friday. At 4:50 PM. The shop was down for eleven minutes. For real people.
> What did you do? -> did
> Everybody breaks something once. -> once
# once
3 That is what the boss said too. She said: “Good. Now you are one of us.” And then she told me about hers. Hers was in the newspaper.
= broke2
# did
3 I wanted to repair it, secretly. My fingers were already on the keys. Then I wrote into the group: “That was me. I am rolling it back.” Two minutes later three people were there.
= broke2
# broke2
3 On Monday we wrote down how it could happen. Not who. How. Now there is a test, and it cannot happen again. And on Fridays nobody deploys anything after lunch.
> Clever company. -> clever
# clever
3 Clever, and badly burned. I think that is the same thing.
= end
# news:refer n350 met job
4 We are looking for somebody. Junior, from June on. I am allowed to suggest somebody. Do not say anything now. I have already written your name.
> But we only know each other from the train. -> train
> Thank you, Rico. Really. -> thanks
# train
3 You asked me questions at half past six in the morning, until I could do it, and you did not even know me. That is all that I have to know about somebody.
= end
# thanks
3 I only wrote the name. You have to do the rest. But you know all of the questions. You invented half of them.
= end
# news:last grad met
3 You, with the diploma. And I still have the envelope. Look, you can still read it. “What does the first month look like.”
4 My uncle’s barong is back in the closet. If you need it: it has gone through two weddings and one interview. It gets better every time.
~ hop
= end

@tulog Kuya Antok | Hugs his backpack. His station was four stations ago. | 110
# hello !met
6 Zzz … have you tried … turning it … off … and on …
+ met
> Wake him up. -> wake
> Let him sleep. -> let
> Ask him something. -> ask
# hello
6 Zzz … no … not on a Friday … who deploys … on a Friday …
> Ask who it was. -> who
> Wake him up. -> wake
> Let him sleep. -> let
# hello
6 Zzz … one more … review … and then … I close … the laptop … zzz …
. The laptop is not even open. He is holding a lunch box.
> Wake him up. -> wake
> Ask him something. -> ask
> Let him sleep. -> let
# hello
6 Zzz … it is not … a bug … it is … zzz …
> A feature? -> feature
> Ask him something. -> ask
> Let him sleep. -> let
# wake
7 PRODUCTION?!
~ shake
2 … Oh. A train. Good. Which station is it?
> Malapit Na. -> malapit
> Where do you have to go? -> where
# malapit
5 That was mine. Four stations ago. Or it is mine again. If you sleep long enough, every station comes back.
= tired
# where
2 To Puyat. I live in Puyat. I work in Puyat. I think I AM Puyat.
= tired
# tired
2 I am on call this week. If something beeps at night, it is me. … Did something beep? No. That was the door.
> Sleep on. -> let
> How do you get a job like that? -> job
> Do you have to do it alone? -> alone
# job
3 One says “I will take a quick look at it”. Once is enough.
6 Zzz …
= end
# alone
3 No. We are four now. We take turns. In the beginning it was only me. Then I fell asleep in a meeting. On a plate of spaghetti. Since then we are four.
6 Zzz …
= end
# let
. You put his umbrella back so that it does not fall over. He holds his backpack a little tighter.
= end
# ask
. You ask him quietly how to get rid of a merge conflict.
6 Zzz … talk … to the other one … zzz …
. It is the best answer you have heard all semester.
= end
# who
6 Zzz … the intern … no … it was me … it was always me … zzz …
= end
# feature
. He smiles in his sleep. You have said the magic word.
= end
# news:note n18
. He is asleep. On his backpack there is a yellow note. “Please wake me at PUYAT. I bought you a coffee. It is in the side pocket. Thank you, stranger.”
> Wake him at Puyat. -> puyat
> Take the coffee and wake him. -> coffee
> Write something on the note. -> write
# puyat
2 … Hm? Puyat? Already? You are the first one in nine days.
4 Take the coffee. I mean it. It was meant for you, even if I did not know you.
= end
# coffee
4 You are honest. The last one took only the coffee. I woke up in the depot. There was a cat.
= end
# write
. You write: “Your phone is at 14 percent. I plugged it into your power bank.” Two days later there is a new note: “MARRY ME (as friends)”.
= end
# news:awake n190
4 Hello! You are the one with the note, right? I am awake! Look! Both eyes!
3 We cleaned up. The alarms, I mean. There were 300 every night, and 298 of them meant nothing. Now there are two. And I really hear those two.
> An alarm that always rings is none. -> none
> You look ten years younger. -> younger
# none
3 I have it printed on a cup. Not in those words. In mine there is a swear word.
= end
# younger
3 I am 24.
= end

@tito Tito Across | Fifty years of crosswords. Does not look up. | 102
# hello !met
1 Seven letters. “Goes around and around, and does nothing.” The second one is an R … no. An R?
> “Program”? -> program
> “Traffic”? -> traffic
> “College”? -> college
# program
3 Does nothing … Ha. My daughter would laugh, she is a programmer. It fits. P-R-O-G-R-A-M.
+ met
= menu
# traffic
4 The second one is an R! It fits! T-R-A-F-F-I-C! You are good. Sit down.
+ met
= menu
# college
1 The second one is an R. … But the idea is good. I write it on the edge.
+ met
= menu
# hello
2 You again. Good. Number nine across has been laughing at me since “Thesis Avenue”.
> Read it to me. -> cross
> Do you ever do something else? -> else
> I have to get off. -> bye
# hello
2 Hm. Hm! … No. Hm.
> Can I help? -> cross
> How long have you been doing this? -> long
> I will leave you alone. -> bye
# menu
2 Do you have another minute? There are three left.
> Read them to me! -> cross
> How long have you been doing this? -> long
> No, sorry. -> bye
# cross
2 “It remembers everything, as long as there is power.” Three letters.
> RAM. -> ram
> My wife. -> wife
> Next one, please. -> cross2
# ram
3 R-A-M. A sheep that forgets everything when the light goes out. You people have strange animals.
= cross2
# wife
4 HA! … She has a generator.
= cross2
# cross2
2 “First in, first out. A Filipino does not like it.” Five letters.
> QUEUE. -> queue
> STACK. -> stack
# queue
3 Q-U-E-U-E. Five letters, and four of them are only standing behind each other. They even spell it like one!
= cross3
# stack
1 That is last in, first out. That is how it works in the elevator. It is a queue. Even I know that, and I drove a bus.
= cross3
# cross3
2 The last one. “Nobody reads it, everybody presses it.” Six letters. A-G-something.
> AGREED. -> agreed
> “I agree” has six letters. -> agree
# agreed
3 Hm. … It fits. But it is not nice.
= crossend
# agree
4 I-A-G-R-E-E! Six! But it begins with A-G … Ach, I write it sideways.
= crossend
# crossend
3 Done. Before the last station. The last time I managed that was in March. My daughter says there is an app for it. I said: then what do I do with the pen?
> Never change that. -> bye
> She could build you one, with a pen. -> pen
# pen
3 … Do not tell her that. She would do it. And then I would have to like it.
= menu
# else
2 I drove a bus for 41 years. Now somebody drives me. That is something else.
= menu
# long
3 Fifty years. In the beginning I did not know anything. Then I noticed that they always ask the same things. After ten years, you know the man who writes them. He likes fish, and he is divorced.
= menu
# bye
2 Hm. Bye. … “Bye”! Three letters! Thank you!
# bye
2 Mind the step. Four letters.
# news:dead n145 met
2 You study this. Explain something to me. My daughter says that she removes dead code. Who killed it?
> Nobody. It is just never called anymore. -> never
> Mostly it was us. On a Friday. -> friday
# never
3 So it is there, it works, and nobody calls. … I know people like that.
> Then call them. -> callthem
# callthem
2 …
. He takes out an old phone and turns away from you. “Manny? It is me. No, nobody died. I only wanted … yes. For how long? Eleven years?”
= end
# friday
4 Ha! I will ask her tonight what she did on Friday. She will think that I can see through walls.
= end

@trainguard Ate Guard | Second wagon, all day. Has seen everything, twice. | 190
# hello !met
2 Please step away from the door. … Thank you. You are the first one today who did it.
3 The third one was an uncle with a rooster. The rooster had a ticket.
+ met
> A rooster? -> rooster
> I am {name}. Is it always like this? -> always
# rooster
3 He was very polite. The rooster. The uncle was leaning against the door.
= menu
# always
3 Mondays they are tired, Fridays they are happy, and in between they lean against the door.
= menu
# hello
3 {name}, right? The one who lets the others get off first. I remember faces like that. There are not many.
> How is the shift? -> menu
> What was the strangest thing today? -> strange
> I stand over there. -> bye
# hello
2 Bag in front of you, please. … Good. How was the exam? You are holding your notes like somebody who still has one.
> Tomorrow. -> tomorrow
> It is over. -> over
> Just looking for a handle. -> bye
# tomorrow
3 Then read page one again. I hear it every day: “It was on page one!”
= menu
# over
4 Then you may lean on something. But not on the door.
= menu
# strange
3 Somebody lost a wedding cake. Not the box. The whole cake, with the couple. It is in the lost and found. The couple too.
= menu
# strange
3 A man asked me if this train also goes back. I said: they all do. He cried a little, and then he thanked me. I still think about him.
= menu
# menu
3 Ask, but quickly. The next station comes in a minute.
> What do people forget here? -> lost
> Why does it stop in the middle of nowhere? -> stops
> What is the most important rule? -> rule
> Nothing. Take care! -> bye
# lost
3 Umbrellas. Umbrellas, umbrellas, teeth, umbrellas. And once a thesis, in three copies. The boy came running after it, barefoot, from “Thesis Avenue” to here.
> Did he have a backup? -> backup
> And the teeth? -> teeth
# backup
2 He said: “It is on the USB stick.” I asked where the stick is. He looked at the folder. It was taped to the inside.
= menu
# teeth
3 Nobody ever came for them. We think that he was too proud. Or that he could not explain it on the phone.
= menu
# stops
3 In front of us there is another train. Between two trains, there has to be space. If one brakes, and nobody left space, then you read about us in the newspaper.
> Like threads that wait for a lock. -> lock
> Then I prefer to wait. -> menu
# lock
2 Whatever you say. We call it the signal. If it is red, nobody asks why.
= menu
# rule
3 First let them get off, then get on. If everybody did only that, I would be out of work, and I would be happy.
= menu
# bye
2 Hold on tight, please. … With the hand. Not with the opinion.
# bye
3 Take care. Bag in front!
# news:priority n25 met
3 Do you see the sign there? Priority seat. Yesterday six people sat on it, all of them asleep. All of a sudden. At the same station.
3 Then an old man got on, and said, loudly: “Is there somebody here who studies?” And three of them jumped up. Out of guilt.
> Why students? -> why
> I would have stood up too. -> would
# why
3 He said that he had been a teacher. It never leaves you, the voice.
= end
# would
3 I know. You are standing right now, and there are two seats free. Sit down. That is an order.
= end

@dj DJ Tak-Tak | Lives in the music. Rent is cheap there. | 150
# hello !met
. The bass can be heard through the whole wagon. He moves one side of the headphones half a centimeter.
3 Hm? … Did you say something? I make beats. In my head. And in here.
+ met
> What are you making right now? -> now
> Nothing. Go on listening. -> bye
# now
3 The train. Do you hear it? Tak-tak. Tak-tak. 97 beats per minute, when it is late. I have recorded the whole line. “Uwian” is the best track.
> Can you program music? -> program
> Let me hear it! -> hear
# hello
3 Yo, {name}. Shh. Now comes the bridge. The real one, I mean, listen. … Tak-tak-tak. Beautiful.
> What are you working on? -> now
> How do you become a DJ? -> dj1
> I get off here. -> bye
# hello
3 I had an idea. It is gone. But the bass is still there.
> Hum it for me. -> hear
> Write it down next time. -> write
> See you! -> bye
# program
4 Music IS programmed, man. Four beats, a loop, and if everybody is bored, you change one thing. One! Not two.
= menu
# hear
. He puts the headphones on your ears. For a moment the whole city moves in time. Even the man with the crossword.
> Whoa. -> whoa
> I hear the doors in there! -> doors
# whoa
3 Right? And now look at your foot. It has been nodding for a minute.
= menu
# doors
4 You are the first one who hears it! “Doors are closing” is the chorus!
= menu
# menu
3 What else?
> Can you program music? -> program
> How do you become a DJ? -> dj1
> Can I listen? -> hear
> Turn it down a little, then I am gone. -> bye
# dj1
3 I copied others for three years. Then for a year I did something of my own, and nobody liked it. Then I did it again. I think that is it. That is the secret.
= menu
# write
3 I hum it into the phone. I have 900 recordings, and all of them are called “new 1”.
> I know somebody with a USB stick like that. -> usb
# usb
4 Then we should be put into a museum together.
= menu
# bye
3 Peace. … Tak-tak. Tak-tak.
# bye
. He nods. It could be for you. It could be the bass.
# news:ears n95 met
2 Small announcement. I turned it down. The doctor made a test. There is a bit missing, at the top. The bats, she says. I cannot hear the bats anymore.
> How loud was it? -> loud
> And how is it now? -> now2
# loud
2 If the neighbor can hear it, it is too loud, she says. Sixty percent, and a break every hour. What is gone does not come back. The bats, I mean.
= end
# now2
3 Quieter. But now I hear other things. The lady over there counts her stitches when she knits. In four-four time. I am making a track out of it.
= end
`;
