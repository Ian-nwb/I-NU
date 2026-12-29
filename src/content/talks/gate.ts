/** The gate: whoever comes in and whoever goes home passes by here. */
export const GATE = `
@guard Kuya Guard | At this gate for nineteen years. Knows every face, but wants to see the ID. | 108
# hello !met
2 {greet}. ID, please.
. You show it. He holds it far away from himself, and then very close.
~ id
3 … Is that you?
+ met
> Yes. It was a difficult day. -> difficult
> No, that is my better half. -> half
> Who are you, if I may ask? -> who
# difficult
3 I have seen worse. Third year, last week, there was a thumb on it. Only the thumb. I let it in. It had good grades.
= menu
# half
4 Ha. Then tell the other half that it has to wear its ID as well.
= menu
# who
3 Me? I am Kuya Guard. I have another name too, but in nineteen years only my mother has asked for it. And the bank.
> And? What is it? -> name
> Kuya Guard fits you. -> fits
# name
3 … Boy. Only “Boy”. The nurse asked my father: is it a boy? My father said: “Boy!” And so she wrote it down.
4 Now you know why I say Kuya Guard.
= menu
# fits
3 I think so too. It is on the chair. In felt pen.
= menu
# hello
2 ID, please.
3 … I know that it is you, {name}. But the camera up there does not know it.
> Here you are, Kuya. -> menu
> I left it at home. -> forgot
> I am only passing through. -> bye
# hello
3 {name}. Straight on, the elevator is broken, the soup today is good, and your professor has bad mood shoes on.
> Bad mood shoes? -> shoes
> Thank you, Kuya. How are you? -> menu
> Then I will take the stairs. -> bye
# hello night
3 Still here? The library closes at nine. They always say “five more minutes”. Then I let them. And then I say it again.
> I am going home. -> bye
> Who is still inside? -> inside
> Aren’t you afraid at night? -> afraid
# hello weekend
7 {name}. It is {day}. There is no class. Are you okay?
> I wanted some peace. -> peace
> I got the day wrong. -> wrong
# peace
3 Then you are right here. On {day}s it is just me, the cat, and somebody who practices the trumpet.
= menu
# wrong
4 There is one every week. Last week it was a professor. He taught for twenty minutes before he noticed it.
= menu
# forgot
2 Hm. No ID, no entry. No exceptions.
. He looks to the left. He looks to the right. He writes something on a piece of paper.
3 “{name}, face known.” That is valid for today. And only because the camera is blinking.
= menu
# shoes
3 The brown ones. In the black ones he gives extra points. Nineteen years, {name}. You learn to look down.
= menu
# inside
2 One in the lab, two in the library. And the one in the library that I never see going in. I do not ask anymore. She always says good evening.
= menu
# afraid
2 Of what? The thieves are afraid of the dog, the dog is afraid of the cat, and the cat is afraid of nothing. I sit behind the cat.
= menu
# menu
3 Do you need something else?
> How are you, Kuya? -> how
> What do you do all day? -> day
> [!study n25] What are you reading there? -> reading
> [study] How is school, Kuya? -> school
> Tell me a story. -> story
> No, thank you. -> bye
# how
3 The feet are tired, the eyes are awake. That is how it should be. The other way round would be bad.
= menu
# how
3 My daughter has a baby. I am a grandfather since Thursday. I have not slept, and I have shown the photo to 400 people. Do you want to see it?
> Of course! -> photo
> I have already seen it. -> seenit
# photo
. It is the photo of a very small, very angry person with a cap. He has it under the visor of his own cap.
4 She has my chin!
= menu
# seenit
4 Then you know how beautiful she is!
= menu
# day
3 I say “good morning” about 1,900 times. Around 400 answer. Around 30 look up. One said last week: “Good morning, Kuya. New shoes?” That was my week.
> [!shoes1] And? Were they new? -> newshoes
> Good morning, Kuya. -> gm
# newshoes
4 From my daughter! You are the second one!
+ shoes1
= menu
# gm
3 It is {day}, and you already said that. … But I take it.
= menu
# reading !study
2 Nothing. The log book. … It is math. Do not tell anybody.
= menu
# school study !study3
3 Fractions. I am fifty-one years old, and I fight with fractions. But I am winning.
= menu
# school study3
4 I passed the test, {name}! Now I am allowed to apply. I only have not decided for what. Well. I have.
= menu
# story
3 In 2009 somebody stood here during a flood, with a thesis above his head, up to his chest in the water. He said: “It is due at five.” I carried the chair. He stood on it. He is a mayor somewhere now.
= menu
# story
3 A boy waited here every day at four, for a girl. For two years. She always came out through the other gate. I never told him. … In the third year I told him. They have three children.
= menu
# story
3 Once somebody came with a horse. He said that the student handbook does not forbid it. I looked it up. He was right. Now it is in there.
= menu
# bye
3 Ingat. And the ID stays outside of the shirt!
# bye
2 Go through. … {name}? Shoelace.
# bye night
3 Text somebody that you are on your way. I write down the number of the tricycle. I always do that.

# news:study n30 met
2 {name}. Come here for a moment. Closer. You are good with numbers, right?
5 I never finished high school. You can do that later in life now, with a test. I have the books here, under the log book. But this one … what does the line between the numbers want from me?
> The line means: shared by. -> line
> Imagine a bibingka. -> bibingka
> Shall I help you regularly? -> regular
# line
3 Three, line, four. So three bibingka for four people.
> Exactly. Everybody gets three quarters. -> quarters
# bibingka
4 That is a good beginning!
> You cut it into four. You eat three. That is 3/4. -> quarters
# regular
3 Mondays are quiet. Between six and seven. But nobody may know it. I am the guard. The guard knows everything.
> Not a word. And 3/4 is three pieces out of four. -> quarters
# quarters
3 … That is all? That was behind that line the whole time?
3 In my class, back then, there were seventy of us. I did not want to raise my hand. I have been standing at a gate ever since. Nobody can say that I did not go to school.
~ hop
= end
# news:study2 n90 study
5 Tomorrow is the test. I have had this uniform for nineteen years, and today my hands are shaking.
> What do you tell the students before an exam? -> tell
> You can do fractions, Kuya. -> can
# tell
3 I say: “Eat something, read the question twice, and your name goes on the top.”
> Then do exactly that. -> exactly
# can
3 I can do fractions. I can do fractions! I said it to the camera. It was blinking.
= end
# exactly
4 Ha. Now I hear for the first time how good that sounds from the other side.
= end
# news:study3 n180 study2
4 {name}! Do you see this?! It came with the mail! PASSED!
. It is a piece of paper in a plastic cover, in another plastic cover. He has already shown it to the cat.
~ fx cheer
> Now you can go to college! -> college
> I am proud of you, Kuya. -> proud
# proud
3 … There is something in my eye. That is the wind. … There is no wind. It is that.
= end
# college
7 Me? With these knees? Next to people like you?
3 …
3 What does it cost here?
> Nothing. It is on the sign. -> sign
# sign
4 I have been standing in front of that sign for nineteen years.
= end
# news:study4 n280 study3
4 {greet}! ID, please!
. You reach for your ID. He shakes his head, and holds out his. It is new. It is a student ID. The photo is terrible.
4 First year. BSIT, Mobile and Web Applications. In the mornings I study, in the evenings I stand here. … Is that me?
> I have seen worse. -> worse
> Sige, pasok, classmate. -> pasok
# worse
4 HA! Nineteen years I have waited for somebody to say that to ME!
~ hop
= end
# pasok
3 “Classmate.” … Go inside, quickly. The wind is back again.
= end
# news:code n400 study4
3 I wrote my first program. For the log book. It says “Good morning” to everybody who comes in. By name.
2 But I still say it myself. The program does not see the shoes.
> May I see the code? -> code
> That is why nobody can replace you. -> replace
# code
. It is 40 lines long. One of them says: “if name == 'unknown': ask politely”. It is the best line that you have seen in four years.
= end
# replace
3 Prof. Colonia said that too. He said: “May kulang”. Something is missing. And then he said: “The shoes.”
= end
# news:last grad met
2 {greet}. ID, please.
. You hold it out. It has been valid for four years. He looks at the picture, at you, and at the picture again. Like on the first day.
~ id
3 That is not you anymore.
3 … Do you know what I say to everybody on the last day? “You can come in at any time. But I will ask for your ID.”
> See you, Kuya. -> see
> See you, classmate. -> see2
# see
3 Ingat, {name}. Shoelace. … It is tied. I only wanted to say it once more.
= end
# see2
4 Three more years! And then you stand HERE, and ask me for MY diploma!
~ hop
= end

@tusok Mang Tusok | Fish balls, kikiam, kwek-kwek. And the best sauce of the street. | 115
# hello !met
4 Fish ball! Kikiam! Kwek-kwek! Hot, hot, hot!
~ fx sizzle
3 New here? They call me Mang Tusok. Because of the stick. You poke, you dip, you eat, and then you tell me how many you had. I believe everybody. Once.
+ met
> Five fish balls, please. -> five
> You believe everybody? -> believe
> What is in the sauce? -> sauce
# five
4 Poke them yourself! That is half of the taste. Three pesos each. How much is it?
> 15. -> right
> 8. -> wrong8
> 53. -> wrong53
# right
4 Correct! You would not believe how many engineers fail here.
~ fx cash
= menu
# wrong8
4 That is five plus three. That is what my first wife said too. Fifteen!
= menu
# wrong53
4 HA! You only put it next to each other! Are you by any chance a programmer? Fifteen!
= menu
# believe
3 Yes. If somebody says four and it was six, then he knows it, and his stomach knows it. Such people do not come back, or they come back and pay eight. Both is good for me.
= menu
# sauce
2 Sweet, spicy, or both. What is inside, only I know, and my mother, and she is dead, and she has not said it either.
= menu
# hello
4 {name}! The oil is hot, the sauce is new, and your classmates are already at stick number four!
~ fx sizzle
> Then I have to hurry. -> buy
> How is business? -> menu
> Only a quick hello. -> bye
# hello
3 Ah, {name}. Do you smell it? No perfume in the world sells as well as hot oil at five in the afternoon.
> Give me something. -> buy
> Can I ask you something? -> menu
> I have to catch the jeep. -> bye
# hello night
3 The last ones, {name}. After nine they are half price, because after nine they are half as crispy. I am honest.
> I take them. -> last10
> Then good night. -> bye
# last10
4 Good! What is left over, Inu gets. He was already looking at you in a bad way.
= menu
# buy
3 Seven fish balls, 3 pesos each. Two kwek-kwek, 10 each. You give me 50. What do you get back?
> 9 pesos. -> nine
> 19 pesos. -> nineteen
> Keep the change. -> keep
# nine
4 21 and 20, that is 41, and 9 are left. In your head! And with a mouth full!
~ fx cash
= menu
# nineteen
3 7 times 3 is 21. 2 times 10 is 20. That makes 41. Nine! With nineteen I would be bankrupt by Thursday.
= menu
# keep
3 No, no. First you calculate it, and then you are generous. The other way round it is only laziness. It would be nine.
= menu
# menu
3 What do you want to know?
> How is business? -> business
> What is the secret of a good stand? -> secret
> [!qr] Can I pay with the phone? -> phone
> [qr] Does the QR code work? -> qrok
> Nothing, thanks. Bye! -> bye
# business
3 At 7 AM nothing. At noon Manang. At 3 PM it begins. At 5 PM they stand here three rows deep, and everybody shouts something, and I hear all of it. Nobody taught me that. It just came.
= menu
# secret
3 The corner. My father stood here already. Fifty meters further on, they have better fish balls. But there is no gate over there.
= menu
# phone
5 With the … no. My nephew says I should. I do not know. How do I know that the money is really there, if I cannot put it into the box?
= menu
# qrok
3 Beep, and it is there. I look every time. On MY phone. You know why.
= menu
# bye
4 Come back! And tell your friends! And tell them that they should tell their friends!
# bye
3 Watch out for the sauce! That never comes out of a white uniform!

# news:qr n60 met
3 {name}. My nephew has made something. Look.
. A printed square with a thousand small squares inside hangs on the cart, in a plastic cover. Below: “PAY HERE. NO CREDIT. NOT EVEN DIGITAL.”
3 What do they see when they point at it? It looks like a tiled bathroom after an earthquake.
> A text. Your number, and who gets the money. -> text
> The money flies through the hole in the middle. -> hole
# text
3 Only a text? So I could also write it out, and it would only be longer?
> Yes. The squares are for the camera, not for people. -> squares
# hole
4 You are making fun of an old man. More! I like that!
> Seriously: it is only your number, as a picture. -> squares
# squares
3 Then I will hang it up high. And who checks that nobody sticks another one over it?
> Good question. You do. Every morning. -> morning
# morning
7 They do THAT?
3 … I will put my thumb on it. In sauce. Whoever wants to copy that has to know my mother.
= end
# news:fake n140 qr
1 {name}! Yesterday somebody bought food for 400 pesos. For a whole class, he said. He showed me the picture: “Sent. 400.” With a green check mark.
5 In the evening I look. Nothing. Not one peso. How can that be? I saw it!
> You saw his screen, not your account. -> screen
> A picture can be painted. -> picture
> Do you remember his face? -> face
# screen
3 …
= fake2
# picture
5 A picture. Like a photo of a fish. And I gave him real fish for it.
= fake2
# face
2 Not the face. But he took extra sauce. I will recognize him by the sauce.
> And from now on you look on your own phone. -> fake2
# fake2
3 So: the money is only there when it is with ME. Not when he says it. Not when he shows it.
> Exactly. We learn that too: never trust the client. -> client
# client
4 Never trust the client! That is exactly what my father said! Only with other words, and one of them was not very nice!
= end
# news:sauce n250 met
3 Do you have a moment? It is about the sauce. I am sixty-three. And it is only here. In the head.
2 My daughter is a teacher, my son is in Canada. If something happens to me, then it is gone. My mother would come out of her grave, with the spoon.
> Write it down. -> writeit
> Teach it to somebody. -> teach
# writeit
2 How? It says: “a handful”. “Until it smells right.” “Until the neighbor asks.”
> Measure your handful. That is where it begins. -> measure
# teach
3 To whom? He has to want it. You cannot pour it into somebody.
. Behind the cart, a boy lifts his head. He has been washing the sticks for two years. He has never said anything.
= boy
# measure
. You weigh it. A handful is 84 grams. Every time. Seven times in a row, 84 grams. He looks at his hand as if it were new.
= boy
# boy
4 Tonton? You? Since when? … He says: “Since the first day.” He says that he has written it down. All of it. With grams!
~ hop
= end
# news:last grad met
4 {name}! With the hat! Attention, people, make room! For this one the oil is new!
3 For four years I have believed you, every single time. Now be honest. How many did you not tell me about?
> Eleven. -> honest
> Not a single one. -> exact
# honest
4 HA! I know! I counted! It was fourteen!
. He laughs so loud that the jeepneys stop. Then he pokes one more, dips it in both sauces, and holds it out to you. “Fifteen.”
= end
# exact
3 I know. I counted. You are one of four, in thirty years.
. He pokes one, dips it in both sauces, and holds it out to you. “On the house. The next forty as well.”
= end

@driver Manong Barya | Drives Cubao, Buhay, Uwian. Leaves when it is full. | 100
# hello !met
4 Uwian, Uwian, Uwian! Two more, then we go! It has been two more for twenty minutes!
3 Get in, there is room! There is always room. That is not physics, that is a jeepney.
+ met
> I am not riding yet. I am {name}. -> name
> How many fit into it? -> many
# name
3 Then stand here for a while. If somebody stands here, it looks fuller. They call me Manong Barya. Because I always say it.
> Say what? -> say
# say
4 “Barya lang po sa umaga!” Only coins in the morning! If at six o’clock the first one comes with a thousand pesos, my day is over!
= menu
# many
3 It says 20 on the paper. My record is 34, and a goat. The goat paid for two.
= menu
# hello
4 {name}! Going home? Two more, then we go!
> You always say that. -> always
> Not yet. How are the roads? -> menu
> Next time, Manong. -> bye
# hello
3 Oh, my student! Hold this for a moment. … That is the change for the whole row. If one person drops it, eleven people are related afterwards.
> How does that work, with the change? -> change
> How are you, Manong? -> menu
> I have to go inside. -> bye
# hello night
3 The last round, {name}. At this hour they all fall asleep. I know where everybody gets off. I wake them up. That is included.
> You are a good person, Manong. -> good
> Good night. Drive carefully. -> bye
# always
4 And it is always true! It is always two more!
= menu
# good
3 I have three children on the road myself. I drive as if every head back there was one of them.
= menu
# menu
3 Ask, as long as it is not full.
> How does it work with the change? -> change
> How do you know who has paid? -> paid
> What does the horse on the hood mean? -> horse
> How is your daughter? -> daughter
> I have to go. -> bye
# change
3 You sit at the back. You say “bayad po”, and give it to the one next to you. He gives it on. Until it is with me. And then back again. Eleven hands, and nothing gets lost.
> And if somebody is asleep in the middle? -> asleep
> That is exactly how the internet works. -> internet
# asleep
4 Then they reach around him! There is always a way!
= menu
# internet
7 The internet is a row of strangers who hand something on?
> And nobody looks at whose it is. -> whose
# whose
3 … And I thought that it was something complicated.
= menu
# paid
2 I look into the mirror. I do not count the money, I count the faces. The one who has not paid looks out of the window. Always. There is nothing out there.
= menu
# horse
3 Nobody knows it. The jeep before this one had one, and the one before that too. I once took it off, for washing. Three people asked me if somebody had died.
= menu
# daughter !d2
3 Marites? She is in the last year of high school. She fixes my radio. And she says that I drive like an algorithm. I do not know if I should be angry.
= menu
# daughter d2 !d3
3 First year, IT! She sits in the front, next to me, with the laptop on her knees. The passengers hold the charger.
= menu
# daughter d3
4 She has a job. She pays the gas. I told her: no. She has already done it. With the phone. I cannot even give it back!
= menu
# bye
4 Two more! Two more! … Uwian, Uwian!
# bye
3 God bless our trip! It says so on the roof!
# news:route n15 met
2 {name}, you can calculate. Look: since the roadworks, I have three ways home. The short one with the traffic lights. The long one along the river. And the one past the market.
> Which one is the quickest? -> quick
> Measure all three. -> measure
# quick
3 That is the thing! In the morning the river, at noon the market, and on Fridays none of them.
> Then the best way changes with the time. -> time
# measure
3 With what? I have a watch, and the watch has an opinion.
> The start and the end is enough. For a week. -> time
# time
. He writes it on the sun visor for a week. Then he drives along the river in the morning, over the market at noon, and on Fridays he goes to play chess.
4 Eleven minutes a round! My wife thinks that I have a girlfriend, because I am home so early!
= end
# news:d2 n75 met
4 She got in! Marites! College! IT! Here, with you! She told me at a red light. Then it was green for a long time, and nobody honked. Nobody!
> Congratulations, Manong! -> congrats
> I will look after her a little. -> look
# congrats
4 The whole jeep rode for free! On that one round only! I am proud, I am not crazy!
= end
# look
3 That is what I wanted to ask. But not so that she notices it. She has my stubbornness, and it is the big size.
= end
# news:electric n200 met
5 They say that the old jeeps have to go. New ones, electric ones. Two and a half million each. I have been paying this one off for eleven years. In March it would have been mine.
> What do the others do? -> others
> What does Marites say? -> marites
# others
3 We talk. In the evening, under the bridge, forty drivers. We could buy together, says one. As a cooperative. Another one says: then who paints the horse?
= electric2
# marites
3 She made a table. What comes in, what goes out, with a hundred lines, and the last one is green. She says: if ten of us do it together, it works. I always thought that she was only playing on that thing.
= electric2
# electric2
3 We are doing it. Ten drivers, five new ones. They hum like a refrigerator. But we have one condition, and it is in the contract. Paragraph four.
> Which one? -> which
# which
4 The horse stays.
= end
# news:d3 n350 d2
3 Yesterday I drove the last round, and in the back, there was somebody with a laptop, until the very end. I say: “Miss, last stop.” She says: “Papa, I am finished.”
3 I thought that she meant the homework.
> The thesis? -> thesis
# thesis
4 The thesis! The whole thing! She read me the first page, on the steps, in the light of the sari-sari store. I understood every third word. There was one that I understood completely. It was my name.
= end
# news:last grad met
4 {name}! Get in! No, today in the front! Today you do not pay!
3 You know, I have been driving this street for thirty years. In the morning I bring them here, and they are asleep. Four years later I pick them up, and they are awake. I do not know what you do in there. But it works.
~ fx horn
> Para po, Manong. -> para
> Where are we going? -> where
# para
3 Here? But there is nothing here. … Ah. You want to walk. Yes. On a day like this, I would walk too.
= end
# where
4 Uwian, {name}. Where else? Two more, then we go!
= end

@miming Miming | Cat. Belongs to nobody. Everybody belongs to her. | 0
# hello
. She lies on the bench as if she had paid for it. One eye opens. It checks you.
~ fx meow
> Pet her. -> pet
> Pspspsps. -> psps
> Sit down next to her. -> sit
# hello
. She has caught something. It is a USB stick. She looks at you, and does not give it back.
~ fx meow
> Ask for it nicely. -> usb
> Let her have it. -> let
> Bye, Miming. -> bye
# pet
. Three times is fine. Three times is very fine. The fourth time was one too many. You both know it.
= end
# psps
. She turns her head away. Somewhere behind you, four other cats appear.
= end
# sit
. After a while, there is a paw on your knee. You will not get up again today. That is the law.
~ hop
= end
# usb
. She thinks about it. She pushes it slowly over the edge of the bench, and watches how it falls.
~ fx kick
. It is called “final_FINAL_v3”. Jomar will be so happy.
= end
# let
. She carries it away. In the evening, it lies in front of the door of the registrar, next to eleven others.
= end
# bye
. She does not say goodbye. She lets you go. That is something else.

@noise The electric post | 47 wires. Three of them are in use. | 0
# hello
. It hums. On the pole hang wires in seven colors, a kite, one shoe, and a note: “Room for rent, no cats, no engineers”.
> Follow a wire with your eyes. -> follow
> Take the number from the note. -> note
> Step back a little. -> bye
# follow
. The black one goes over the street, around the balcony, through a window, out of the same window, and into itself.
> That is a loop. -> loop
> Who did this? -> who
# loop
. Sir Pinggo from Basic Networking has a photo of this pole. It hangs in his bedroom, and it says “Motivation” below it.
= end
# who
. Everybody who ever hung one up. Nobody ever took one down. In software, that is called legacy.
= end
# note
. All the strips with the phone number have been torn off already, except one. On it, somebody has written “sorry”.
= end
# bye
. Better so. A bird lands on it, and looks at you as if it knew more.
`;
