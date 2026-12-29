/** The faculty room. Every professor has something to ask first. After that, one can ask them about anything. */
export const FACULTY = `
@kettle The kettle | On duty for thirty years. Runs the whole school. | 0
# hello
. It hums. On it, there is a note: “Whoever drinks the last cup fills it up again. This is not a request. – Ma’am Joyn, with write lock.”
> Fill it up. -> fill
> Take the last cup, and run. -> run
> Read the other notes. -> notes
# fill
. You fill it up. Behind you, four professors nod at the same time, without looking up. You have just passed something.
~ fx stamp
= end
# run
. You get as far as the door. “{name}.” Nobody has turned around. You go back, and fill it up.
= end
# notes
. “Milk: Sir Binaryo (0), Ma’am Bitsy (1), Prof. Colonia (;).” Below it: “The spoon is a shared resource. Do not hold it while you wait for the sugar.”
> That would be a deadlock. -> deadlock
> Put the paper back. -> bye
# deadlock
. Next to it somebody has written: “Happened on Tuesday. Two people. Forty minutes.”
= end
# bye
. It clicks. The whole room stands up.

@printer The printer | Can smell a deadline. | 0
# hello
. “PC LOAD LETTER”, says the printer. Nobody knows what it wants. There is a bowl with coins in front of it. There are flowers next to it.
> Give it paper. -> paper
> Talk to it nicely. -> nice
> Hit it, gently, on the left side. -> hit
> Leave it alone. -> bye
# hello
. “Low on yellow.” You want to print in black. For the printer, this is a matter of principle.
> Talk to it nicely. -> nice
> Hit it, gently, on the left side. -> hit
> Show it that you are not afraid. -> afraid
> Leave it alone. -> bye
# paper
. It takes it. It thinks. It prints a page from last Tuesday. It is the grading sheet of somebody else. You look at the ceiling, and turn it over.
= end
# nice
. You tell it that it is doing a good job, and that nobody ever says so. It prints your page. And eleven more, out of gratitude.
~ hop
= end
# hit
. Without looking up, Sir Rammon says: “Lower.” You hit it lower. It works. He has been in this room for four minutes, today.
~ fx kick
= end
# afraid
. It blinks. You blink. It is Friday, 4:58 PM. It has already won, and you both know it.
= end
# bye
. As soon as you turn around, it prints something. It is your name.
`;

/** What they ask when somebody comes in for the first time, and how the answers are taken. The rest is the same for all of them. */
export const PROFS = `
@fop Prof. Semi Colonia | | 104
# news:first
3 Ah, {name}. Before you sit down: something is missing on this door. What?
> The semicolon. -> a
> The handle. -> b
> Nothing. -> c
# a
4 Thirty years! Thirty years I have been asking that, and you are the first one who knows it. Sit down. Both of us have earned it.
= menu
# b
3 That too. I reported it in 1998. The form for it was missing.
= menu
# c
2 May kulang. … Look again. You did not knock. Knocking was missing. But come in.
= menu

@itc Ma’am Bitsy Baytan | | 218
# news:first
3 {name}! Hold up your hand. Without the thumb, up to which number can you count with these four fingers?
> Up to 4. -> a
> Up to 15. -> b
> Up to 16. -> c
# a
3 Like a normal person, yes. Like us: each finger is a one or a zero. 1, 2, 4, 8, together 15. You have had a calculator on your arm since you were born!
= menu
# b
4 Fifteen! And with both hands and all fingers up to 1,023! I counted the guests at my wedding like that. Zero stayed at home, he was sick.
= menu
# c
4 So close! There are sixteen positions, but one of them is the fist, and that one is zero. Fifteen is the highest. A real classic, that mistake.
= menu

@hsp Sir Rammon Bote | | 112
# news:first
2 Shh. Listen. … Do you hear that? That is the computer of the dean, two floors above us. What is it?
> The fan. There is dust in it. -> a
> The hard disk. It is clicking. -> b
> The dean. -> c
# a
4 Correct! Dust! Compressed air, hold the fan still while you do it, and everything off before! … You are allowed to touch my second-best screwdriver.
= menu
# b
5 Clicking? If it were clicking, I would already be running. Clicking means: first copy everything, then breathe. That there is only dust.
= menu
# c
4 Ha! With him, I do not know which screw it is either.
= menu

@ipr Ma’am Paramita Arguelles | | 205
# news:first
3 {name}. My coffee machine shows an error. What do I do: ignore it, or catch it?
> Catch it, and do something sensible. -> a
> Ignore it. It is only coffee. -> b
> Throw it on. -> c
# a
3 Good. “No water”, I can handle that myself: I fetch water. “No electricity”, I throw that upwards, to the building management. That is all you have to know about exceptions.
= menu
# b
1 “Only coffee.” … I will pretend that I did not catch that. Although I catch everything.
= menu
# c
4 Out of the window? … Ah! Upwards! To the one who can do something about it! That can be right. You see, you have to say to whom.
= menu

@git Ma’am Comita Sanga | | 210
# news:first
3 {name}, we have met before. You had a blue shirt on, and you wrote “stuff” as a commit message. How would you write it today?
> “Fix the total when the cart is empty”. -> a
> “Stuff, part 2”. -> b
> How do you still know that? -> c
# a
4 Yes! What was wrong, and when it happened. A year from now, you will want to hug yourself. I hug my old messages all the time.
= menu
# b
5 … I write it into my diary. Entry 4,113: “Lost a little hope today. Reason: stuff, part 2.”
= menu
# c
3 I know everything. I know who, when, and why. Only whether it was a good idea, I do not know. For that, you need a review.
= menu

@dis Sir Venn Unyon | | 120
# news:first
3 {name}. If it rains, then the street is wet. The street is wet. So did it rain?
> Yes. -> a
> Not necessarily. -> b
> Coffee or tea? -> c
# a
3 Then the man with the garden hose has fooled you. “If A, then B” does not say anything about where else B can come from. Half of the internet falls into this one.
= menu
# b
4 Exactly! Mang Berting was here with the hose! You have just protected yourself from half of all advertising.
= menu
# c
4 Yes!
= menu

@oop Ma’am Clarisa Mana | | 200
# news:first
3 {name}. I have a cat, and a cat is an animal. I have a kitchen, and the kitchen has a stove. Now: is my kitchen a stove?
> No, it HAS a stove. -> a
> With this rent, yes. -> b
> Can I see the cat? -> c
# a
4 “Is a”, and “has a”. Two little words, and three quarters of all bad class diagrams come from mixing them up. You may go home. No, stay, this was only the first question.
= menu
# b
4 … I live alone, in 18 square meters. Fine. In my case, there is inheritance.
= menu
# c
2 She is private. But there is a public method: photo().
4 Here. Isn’t she lovely.
= menu

@dsa Sir Eustaquio Pila | | 108
# news:first
2 In front of the registrar, there are 200 people in line. In front of me, there is nobody. Why?
> You have an appointment. -> a
> You sorted yourself in beforehand. -> b
> You came at 6 AM. -> c
# a
3 A number. I have a number, and with a number, you go straight to the window. That is not a list, that is a hash table. O(1), my dear.
= menu
# b
3 Sorting costs time as well! But only once. And then each search is short. If you are asked only once, do not sort. If you are asked a thousand times, do.
= menu
# c
4 HA. The brute force of my wife. It works. For small n.
= menu

@plt Sir Linus Bintana | | 102
# news:first
2 A program does not respond. What do you do first?
> Restart the computer. -> a
> Look what it is waiting for. -> b
> Click on it 40 times. -> c
# a
2 The whole city, because one shop is not opening. … It works, yes. But then you will never know why.
= menu
# b
4 Good! Mostly it is not dead. It is waiting: for the disk, for the network, for another one. Look first, then shoot. And if you have to shoot: with SIGTERM. Ask politely first.
= menu
# c
3 And now it has 40 orders lying there, for when it wakes up. It will do ALL of them. I have seen it. It was a printer.
= menu

@ite Ma’am Viralyn Posta | | 222
# news:first
3 {name}. Somebody sends you: “Forward this to 20 friends, or your account will be deleted at midnight!” What do you do?
> Nothing. -> a
> Forward it. Just in case. -> b
> Ask who says so. -> c
# a
4 Nothing! The most powerful button on the whole internet, and it is not even drawn anywhere!
= menu
# b
5 “Just in case.” … That is how my video with the pancit got around the world. By people who were being careful.
= menu
# c
4 Who says so, since when, and who gets something out of it! Three questions, and ninety percent falls over. I have them on a fridge magnet.
= menu

@ifm Ma’am Selina Talaan | | 215
# news:first
3 I keep a list of birthdays. The columns are: name, birthday, age. Which one do you take out?
> The age. -> a
> The birthday. -> b
> The people who never write back. -> c
# a
4 The age! Tomorrow it is wrong! One stores what stays true, and calculates the rest. You have a feeling for tables.
= menu
# b
5 Then I know that Bitsy is 41, but not when I have to bring a cake. And next year, I will not even know that anymore. No. The age goes.
= menu
# c
3 DELETE FROM friends … And always with a WHERE, {name}. I once forgot the WHERE. It was a very quiet Christmas.
= menu

@spi Atty. Etika Dapat | | 198
# news:first
2 You find a USB stick in the hallway. On it is the exam for next week. What now?
> Give it back, without opening it. -> a
> How do I know what is on it? -> b
> Copy it first, then give it back. -> c
# a
3 And to whom? To me, in person, and you say that you found it. You do not have to be a hero for that. You only have to be able to sleep.
= menu
# b
4 Because you plugged it in! In a stranger’s stick! That was the first question, and it was already the second mistake! Very good. You read the fine print.
= menu
# c
1 Do you know what I like about digital copies? They remember when they were made.
= menu

@ade Sir Andro Intento | | 116
# news:first
3 Wait, one of them is ringing. … No, that was number six. {name}: your app asks for the location at the very first start. Good or bad?
> Bad. Only when it is needed. -> a
> Good, then it is done with. -> b
> May I hold one of the phones? -> c
# a
4 Exactly! When I press on “find a jeep near me”, then ask me! Before that, I do not even know you!
= menu
# b
3 Do you ask people for their address before you say your name? Most of them press “no”. And after two times “no”, the phone does not even show the question anymore.
= menu
# c
4 Take number three, it is the oldest. If it runs on that one, it runs everywhere. It also makes toast.
= menu

@coa Sir Binaryo Cuatro | | 100
# news:first
2 One thousand one hundred and eleven … Ah, {name}. I am counting the stairs. How much is binary 1111 plus 1?
> 10000. -> a
> 1112. -> b
> Too many stairs. -> c
# a
4 Everything flips over, and in the front, there is a new digit! Like the kilometers in an old car! Sixteen. I am on the wrong floor.
= menu
# b
7 A TWO?! In my office?!
3 … Sit down. There are only two digits here. That is what makes it so cheap to build.
= menu
# c
4 Sixteen of them. I used to take the elevator, but it only knows two states: broken, and full.
= menu

@os Sir Kernel Mais | | 96
# news:first
2 You have exactly … a moment. Three people want something from me. One: two minutes. One: an hour. One: only a signature. Who goes first?
> The signature. -> a
> Whoever came first. -> b
> The one who screams the loudest. -> c
# a
3 The shortest one first. Then everybody waits the least, on average. But the poor one with the hour: if there is always somebody with a signature coming, he starves. I have a banana for him.
= menu
# b
3 Fair. And simple. And the one with the signature stands behind the hour, and hates me. Every order has its victim. I choose who it is.
= menu
# c
1 No. That one gets the lowest priority. I am an operating system, not a parent.
= menu

@dbs Ma’am Joyn Susi | | 192
# news:first
2 You transfer 500 pesos to your sister. The money has left your account. Now the power goes out. Where is it?
> Gone. -> a
> With me. The whole thing is undone. -> b
> With my sister. She always gets everything. -> c
# a
1 Not with me. With me, there is only “everything” or “nothing”. If the second half is missing, the first half never happened. That is what a transaction is.
= menu
# b
4 Back with you. All of it, or nothing of it. You see: a database is the only one that really keeps its promises. I have been married twice.
= menu
# c
3 Then she has a very good isolation level.
= menu

@ne1 Sir Pinggo Kableado | | 122
# news:first
3 Hello.
. He looks at you, and waits.
> Hello, Sir. -> a
> … -> b
> SYN. -> c
# a
4 Thank you. Now I know that you are there, and you know that I am. Now we can talk. Without this, I would only be a man who talks to a wall.
= menu
# b
. Three seconds. Then, louder: “Hello.” Six seconds. “Hello.” Twelve seconds. He doubles the time between each try. He is not impatient. He is following a protocol.
= menu
# c
4 SYN-ACK! Oh, how lovely! ACK! That has never happened to me in my own office!
= menu

@wst Ma’am Divina Tag | | 216
# news:first
3 {name}, look at this menu. Everything on it is big and bold. Every single dish. What do I see first?
> Nothing. -> a
> The price. -> b
> The spelling mistake. -> c
# a
4 Nothing at all! If everything shouts, nobody is heard! One h1 per page, my dear. And the soup is a p.
= menu
# b
3 You look for what is important to YOU. That is why it needs its own place, always the same one. You have just done user research. You can invite me to the soup.
= menu
# c
7 WHERE?! … “Chicken with rise.” Oh no. Give me a pen. Where is my pen?
= menu

@qua Ma’am Probabel Siguro | | 202
# news:first
3 I toss a coin. Five times in a row: heads. What is the chance for heads on the sixth?
> One half. -> a
> Nearly zero. Tails is due! -> b
> Show me the coin. -> c
# a
4 One half, 50 percent! The coin has no memory. With 94 percent probability you are going to be a good student. Plus or minus three.
= menu
# b
3 That is how casinos are financed. The coin does not know what it did before. It is like Jomar in the morning.
= menu
# c
4 THAT is the best answer! Before you calculate, you check whether you can trust the data! … It has heads on both sides. I bought it at a magic shop.
= menu

@mm1 Sir Layer Kulay | | 124
# news:first
5 Quick, {name}. The poster behind you. Red text on a green background. What is wrong with it?
> It flickers, and some people cannot read it. -> a
> Christmas is over. -> b
> The logo is too small. -> c
# a
4 Around one in twelve men can hardly tell those two apart! And the others get a headache! Thank you. I have been sitting with my back to it since Monday.
= menu
# b
4 HA. Not in the Philippines, it is not. But that is no excuse for that green.
= menu
# c
. He puts his head on the table. From below, you hear: “That is what the client said, too.”
= menu

@ne2 Sir Ruta Subnetado | | 106
# news:first
2 Between this building and the next, there is one cable. One. What do you suggest?
> A second one, along another way. -> a
> A thicker one. -> b
> Praying. -> c
# a
4 Along ANOTHER way! Everybody lays the second one right next to the first one! And then comes one excavator, for both! You may stay. You may even have coffee.
= menu
# b
3 A thicker one is also gone when it is gone. It only makes a more impressive photo.
= menu
# c
3 That is what we have at the moment. It is listed in the documentation as “failover”.
= menu

@sia Ma’am Apia Dugtong | | 208
# news:first
3 {name}. System A says: “The date is 03/04/05.” What do you answer?
> Which one is the year? -> a
> April 3, 2005. -> b
> March 4, 2005. -> c
# a
4 That is the only right answer! Never guess! Agree on it: 2005-04-03, year, month, day. Whole companies have invoiced the wrong month because two systems were too polite to ask.
= menu
# b
3 Perhaps. Or March 4. Or the year is 2003. You have guessed, and until the 12th of every month nobody will notice it. That is the worst kind of wrong.
= menu
# c
3 Perhaps. Or April 3. Or the year is 2003. On the 13th it will crash, and you will look for the mistake in a completely different place.
= menu

@aip Ma’am Prompta Sagot | | 214
# news:first
3 You ask a machine who won the barangay league in 1987. It answers at once, with names and the score. And now?
> I ask where it got that from, and check it. -> a
> I believe it. It knows so much. -> b
> And who did win? -> c
# a
4 Good! It does not know what is true. It knows what sounds like an answer. The more exact it sounds, the closer you look.
= menu
# b
5 Then I ask you: does it say “I do not know” often enough? A friend who always knows everything … you check on him too.
= menu
# c
3 Nobody wrote it down. That is exactly the point. My uncle says: he did. All eleven players say that.
= menu

@ipt Sir Asinc Hintay | | 118
# news:first
2 I will answer your question in a moment. … What was it?
> I have not asked anything yet. -> a
> I can wait. -> b
> I do something else in the meantime. -> c
# a
4 Then I was too early! That happens to me often. I handle the answer, and nobody has asked. That is called a race condition, and I won it.
= menu
# b
3 No, do not wait! Never stand around! Give me your number, do something nice, and I call you back. That is all. That is JavaScript.
= menu
# c
4 YES! That is the whole subject! You order the coffee, you get a buzzer, and you go and sit down. Only beginners stand in front of the machine and stare at it.
= menu

@pjm Ma’am Dedlina Bukas | | 206
# news:first
2 {name}. You are 9 seconds early. Good. Your group says: “We are 90 percent done.” What do you ask?
> What can I already see? -> a
> When was it 80 percent? -> b
> Nothing. 90 is nearly 100. -> c
# a
4 “Show me!” Two words, and the 90 becomes 40. I have never met a finished thing that nobody could show me.
= menu
# b
4 Oh, you are dangerous. “Four weeks ago.” Then we know when it will be done. You could marry one of my nephews.
= menu
# c
3 The first 90 percent take 90 percent of the time. The last 10 percent take the other 90 percent. It is an old saying, and I have it on a pillow.
= menu

@sad Sir Flowen Dibuho | | 114
# news:first
3 The client says: “I need a faster elevator.” What do you ask first?
> What for? What is the problem? -> a
> How fast? -> b
> What color? -> c
# a
4 The problem! People complained that they have to wait so long. Do you know what helped? A mirror next to the door. Nobody complained anymore. It cost 900 pesos.
= menu
# b
3 Good, but one question too early. Perhaps it does not need to be faster at all. Perhaps it only stops at a floor where nobody has worked since 2011.
= menu
# c
3 I draw that as well. … Here. That is you. You are walking past the problem. You are waving to it.
= menu

@ia1 Sir Phisher Lambat | | 110
# news:first
2 I just got a call. “Here is the bank. For your security, please read me the code that we have sent you.” What do I do?
> Hang up, and call the number on the card. -> a
> Read out the code. -> b
> Read out a wrong code. -> c
# a
4 And not call back the number that called! The one on the back of the card! You have a good nose. Do you like bangus?
= menu
# b
7 NO! The code is the key! No bank in the world asks for it on the phone. Whoever asks for it is standing in front of the door, and only this one key is missing.
= menu
# c
4 Hm! I once kept one of them busy for an hour like that. In the end he told me about his mother. But better: hang up. He has a script, and you only have an hour.
= menu

@hci Ma’am Fitts Pindot | | 204
# news:first
5 {name}, how did you come in? Did you push or pull?
> I pulled. It said “push”. -> a
> I pushed. -> b
> I waited until somebody came out. -> c
# a
4 Number 42! Thank you! And it was NOT your fault! If a door has a handle, then the hand pulls. If somebody has to write “push” on it, the door is wrong, not you!
= menu
# b
3 You read the sign? You are one of the few. Most people only see the handle. Design has already spoken before the text gets a word in.
= menu
# c
4 The quiet ones! They do not complain, they do not say anything, they only wait. You will never hear from them in a survey. You have to watch.
= menu

@mm2 Sir Layer Kulay | | 124
# news:first
3 {name}, a client wants me to remove a person from the wedding photo. It looks perfect, nobody would notice it. Should I?
> Who is asking, and what is it for? -> a
> Of course. It is his photo. -> b
> The ex? -> c
# a
4 Exactly. For the frame above the sofa: gladly. For the newspaper: never. The same click, and two completely different things.
= menu
# b
3 For the album at home, yes. But then he sends it to the court, for the divorce, and there I sit. One asks before. It costs nothing.
= menu
# c
3 His brother. It is about money. … The shadow took me two hours. A person is quickly gone. It is his shadow that stays.
= menu

@mo1 Ma’am Wigeta Ibon | | 212
# news:first
3 Look at both phones. The same app, the same button. What do you notice?
> On the left one, it is two pixels lower. -> a
> Nothing. -> b
> The left one has 3 percent battery. -> c
# a
7 You SEE it?! Nobody ever sees it! Come here, I have to show you my slides. There are 60 of them.
= menu
# b
3 That is good! That is how it should be! One code, two phones, and nobody notices anything. … But it is two pixels. I sleep badly because of it.
= menu
# c
4 And that is the most honest test: with 3 percent, in the sun, with one thumb, in a jeepney. If it is still usable then, it is finished.
= menu

@ia2 Sir Kali Ugat | | 100
# news:first
2 This door is locked. You notice that you could open it with your ID card. Do you?
> No. I tell you about it. -> a
> Only a crack, to prove it. -> b
> Do I have it in writing? -> c
# a
3 Good. You found it, you did not use it, and you tell the owner. In this order, and with nothing in between. That is the whole difference between us and them.
= menu
# b
2 “Only a crack.” And now you were inside. Without permission. The prosecutor does not measure the crack.
= menu
# c
4 HERE. Signed, with the date, and with the scope: this door, not the window. You are the first one who asks for it. Come in.
= menu

@we1 Sir Propio Estado | | 116
# news:first
3 I am hungry. Who has to know that?
> Only you. -> a
> Whoever cooks for you. -> b
> Everybody. I will announce it. -> c
# a
3 That is my state. If only I need it, it stays with me. Clean. Private. … But then I will never get anything to eat.
= menu
# b
4 And how do they find out? I tell my wife, she tells the cook. Upwards, to the first one who needs it, and from there down again. Not one step further. You have understood React.
= menu
# c
5 Then they all stand up. The whole room. All of them turn around, look at me, and sit down again. For nothing. That is called re-rendering, and it makes the phone warm.
= menu

@sam Sir Uptimo Gising | | 103
# news:first
2 A server has been running for 1,204 days. Nobody has ever restarted it. What do you feel?
> Fear. -> a
> Pride. -> b
> It should have a birthday cake. -> c
# a
4 Correct. Nobody knows if it comes up again. And it has not had an update for 1,204 days. I restart everything once a month. On purpose. At 10 in the morning, when I am awake.
= menu
# b
3 I used to feel that too. Then came a brownout. It did not come up again. Nobody knew what had been running on it. We found out, from the calls.
= menu
# c
4 It had one. I put it on the case. The crumbs fell into the fan. That was the end of the 1,204 days.
= menu

@mo2 Ma’am Wigeta Ibon | | 212
# news:first
3 You again! Quick, into the elevator with this! Send a photo! … And, what does the app say?
> “Error 0: unknown”. -> a
> “Will be sent when you are online again”. -> b
> The elevator is broken. -> c
# a
5 And what is my mother supposed to do with a zero? No. It keeps the photo, it waits, and it says so. The network is a guest. The app lives here.
= menu
# b
4 Like that! It waits in the outbox, and the thumb can move on! In the underpass, in the province, in the elevator! I love you! As an app!
= menu
# c
3 Then into the storage room. There is no network there either. I have a chair in there. And a plant.
= menu

@we2 Sir Rekwes Tugon | | 107
# news:first
2 Next. … Who are you?
> {name}. I was here a minute ago. -> a
> Here is my cookie. -> b
> Do you greet everybody like that? -> c
# a
3 That can be. I do not remember anything between two questions. That is not rude, that is HTTP. Please bring something along next time, by which I recognize you.
= menu
# b
4 Ah! {name}! Good that you are back! You still have two things in your cart! … Oh, it is a real cookie. With coconut. Even better.
= menu
# c
3 200 times a second. That is why I am so short. If I remembered everybody, I could never have a twin brother who stands in for me when I am ill.
= menu
`;

/** What is it good for? Every professor hears that once a day. These are the honest answers. */
export const WHY: Record<string, string> = {
  fop: 'You will forget the words of one language and learn others. What stays is this: cutting a big problem into steps that are so small that even a machine understands them.',
  itc: 'The next time that something is “full”, “slow” or “not supported”, you know what it means. Others buy a new computer. You look first.',
  hsp: 'One day a computer will not start, and everybody will look at you, because you “study computers”. After this subject, that is not embarrassing anymore.',
  ipr: 'In first term, your program worked for you. Real ones have to survive people who type their birthday into the field for the price.',
  git: 'In every company, on the first day, before the coffee. It is the one tool that all of them use. And you will never again be afraid to try something.',
  dis: 'Every “if” with an “and” in it, every search with two filters, every “but not on Sundays”. You are doing logic all day. Here you learn to do it without mistakes.',
  oop: 'You will spend more time reading the code of others than writing your own. Nearly all of it is built out of classes. This is how you find your way around in it.',
  dsa: 'For job interviews, honestly. And for the day when your program works perfectly with 100 customers, and stands still with 100,000.',
  plt: 'Your code does not run on paper. It runs on something. If it is slow, or dies at night, the answer is mostly down there and not in your code.',
  ite: 'You are going to build things that people look at for six hours a day. It helps to know what that does to them. And to you.',
  ifm: 'I have never seen a company without a table. If you can ask it a good question, they invite you to the meetings where decisions are made.',
  spi: 'One day somebody will ask you to build something that is possible, but not right. You should have thought about it before that day, and not on it.',
  ade: 'Your grandmother does not have a laptop. She has a phone. If you want to build something that reaches her, it begins here.',
  coa: 'Hardly anybody builds processors. But whoever knows what happens in there understands why one version is ten times faster, and does not have to guess.',
  os: 'Two things at the same time: that is where the strangest mistakes come from. The ones that only happen on Fridays. Here you learn why.',
  dbs: 'Everybody can store data. You get called when two people have bought the last ticket at the same time, or when the backup turns out to be empty.',
  ne1: 'Half of all “the app is broken” is the network. If you can prove that, you are finished in ten minutes and not in two days.',
  wst: 'You can send a link to anybody in the world, and it opens. No store, no installation, nobody who has to allow it. There is no shorter way to people.',
  qua: 'You will be asked: how long will it take, how many servers, which version is better? “I have a feeling” is an answer. It is only not a good one.',
  mm1: 'People decide in a second whether they trust a page. They cannot say why. After this subject, you can.',
  ne2: 'A network that works is invisible. One that fails is on the news. Somebody has to plan it so that it stays invisible.',
  sia: 'Nobody will ever let you begin on an empty field. There is always an old system, and it always speaks another dialect. The bridge between them, that is the job.',
  aip: 'You will work next to these machines. Whoever can ask well, and check well, is quicker. Whoever only copies will be found out, on a Monday.',
  ipt: 'It runs in every browser, on half of all servers, and in things that nobody would expect. You cannot avoid it. So it is better to be friends.',
  pjm: 'Good code that comes six months too late helps nobody. Most projects do not fail because of the technology. They fail because nobody said something in time.',
  sad: 'The most expensive mistake is a perfect program that nobody wanted. It is prevented with a pencil, and with questions that sound stupid.',
  ia1: 'Everything you build will be attacked. Not because somebody has something against you. Because it is there, and a script is trying all doors.',
  hci: 'If somebody cannot use it, it does not work. It does not matter how clever it is inside. And the ones who fail blame themselves, and never tell you.',
  mm2: 'Because you should know how good a fake can be. Once you have made one yourself, you look at every picture differently.',
  mo1: 'One team, one code, two stores. For a small company, that is the difference between “we have an app” and “we would like to have one”.',
  ia2: 'Somebody has to break in before the others do. With permission, with a report, and with a good night’s sleep. It is one of the few jobs where breaking things is polite.',
  we1: 'Look for jobs, and count how often this word comes up. And apart from that: you learn to think in small pieces, and that stays when the fashion changes.',
  sam: 'Everybody writes something new. Somebody has to keep it alive: with updates, backups, and at three in the morning. Those people are rare, and they know it.',
  mo2: 'An app that only works with good internet is a demo. Out there, there are tunnels, old phones, and empty batteries. That is where the real users live.',
  we2: 'Everything important has to happen on the server, because you cannot trust the browser. Whoever can build both sides can build a whole product alone.',
};
