/** Applications Development, first half: Kotlin, and the first screens. */
import { across, bar, btn, card, field, item, phone, phones, tx } from './phone.ts';
import { by, careful, fillraw, flow, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, sort, steps, table, value, type Maker } from './types.ts';

const whens: Maker = (r) => {
  const n = int(r, 1, 12);
  return pick(
    'What does it print?',
    [n <= 4 ? 'short' : n <= 8 ? 'medium' : 'far', ...['short', 'medium', 'far'].filter((w) => w !== (n <= 4 ? 'short' : n <= 8 ? 'medium' : 'far')), 'nothing'],
    'when goes from top to bottom and takes the first branch that fits. Ranges like 1..4 include both ends.',
    raw('kotlin', `val km = ${n}
val word = when (km) {
    in 1..4 -> "short"
    in 5..8 -> "medium"
    else -> "far"
}
println(word)`),
  );
};
const elvis: Maker = (r) => {
  const [name, other] = one(r, [['Ana', 'guest'], ['Ben', 'nobody'], ['Carla', 'unknown']] as const);
  const full = r() < 0.5;
  return pick(
    'What does it print?',
    [full ? String(name.length) : other, full ? other : 'null', full ? 'null' : '0', 'It does not compile'],
    `?. only goes on if there is something. If the left side is null, ?: takes the right side.`,
    raw('kotlin', `val name: String? = ${full ? `"${name}"` : 'null'}\nprintln(name?.length ?: "${other}")`),
  );
};

export const ADE1 = [
  lesson(
    'Kotlin for people who can already program',
    'read and write simple Kotlin, although you have never learned it',
    [
      note(
        'A new dialect',
        'Android apps are written in **Kotlin**. It comes from a company in Prague, runs wherever Java runs, and has been Google’s first choice for Android since 2019. You already know how to program. So this will not take a term, but an hour.',
        raw('kotlin', `val name = "Ana"
var age = 19
age = 20
println("$name is $age, next year \${age + 1}")`, { out: 'Ana is 20, next year 21' }),
        list('**val**: cannot be changed. Take it whenever you can', '**var**: can be changed', 'No semicolons. The type is worked out by itself, but it is there: age is an Int, forever', 'In a text, `$name` puts the value in. For more than a name: `${ … }`'),
      ),
      note(
        'What you know, and how it is called here',
        by({
          java: [table(['Java', 'Kotlin'], ['`final int n = 3;`', '`val n = 3`'], ['`String s = "x";`', '`var s = "x"`'], ['`"Hi " + s`', '`"Hi $s"`'], ['`System.out.println(s);`', '`println(s)`'], ['`a.equals(b)`', '`a == b`'], ['`int f(int a) { … }`', '`fun f(a: Int): Int { … }`'], ['`cond ? a : b`', '`if (cond) a else b`']), 'You will not want to go back. In Kotlin, == compares the content, as you always expected.'],
          py: [table(['Python', 'Kotlin'], ['`N = 3`', '`val n = 3`'], ['`s = "x"`', '`var s = "x"`'], ['`"Hi " + s`', '`"Hi $s"`'], ['`print(s)`', '`println(s)`'], ['`def f(a):`', '`fun f(a: Int): Int { … }`'], ['`a if cond else b`', '`if (cond) a else b`'], ['`None`', '`null`']), 'New for you: braces instead of indenting, and types on parameters. In return, mistakes are found before the program runs.'],
          ts: [table(['TypeScript', 'Kotlin'], ['`const n = 3`', '`val n = 3`'], ['`let s = "x"`', '`var s = "x"`'], ['`"Hi " + s`', '`"Hi $s"`'], ['`console.log(s)`', '`println(s)`'], ['`function f(a: number): number`', '`fun f(a: Int): Int`'], ['`cond ? a : b`', '`if (cond) a else b`'], ['`(x) => x * 2`', '`{ x -> x * 2 }`']), 'Much will look familiar. The difference: the types are still there when the program runs.'],
          cs: [table(['C#', 'Kotlin'], ['`const int n = 3;`', '`val n = 3`'], ['`var s = "x";`', '`var s = "x"`'], ['`"Hi " + s`', '`"Hi $s"`'], ['`Console.WriteLine(s);`', '`println(s)`'], ['`int F(int a) { … }`', '`fun f(a: Int): Int { … }`'], ['`cond ? a : b`', '`if (cond) a else b`'], ['`x => x * 2`', '`{ x -> x * 2 }`']), 'Functions begin with a small letter. Otherwise the two languages have copied a lot from each other.'],
          go: [table(['Go', 'Kotlin'], ['`const n = 3`', '`val n = 3`'], ['`s := "x"`', '`var s = "x"`'], ['`fmt.Sprintf("Hi %s", s)`', '`"Hi $s"`'], ['`fmt.Println(s)`', '`println(s)`'], ['`func f(a int) int`', '`fun f(a: Int): Int`'], ['`for i := 0; i < 3; i++`', '`for (i in 0 until 3)`'], ['`nil`', '`null`']), 'Kotlin has more words than Go, and classes with inheritance. Errors come as exceptions, not as a second value.'],
          php: [table(['PHP', 'Kotlin'], ['`const N = 3;`', '`val n = 3`'], ['`$s = "x";`', '`var s = "x"`'], ['`"Hi $s"`', '`"Hi $s"`'], ['`echo $s . "\\n";`', '`println(s)`'], ['`function f(int $a): int`', '`fun f(a: Int): Int`'], ['`$cond ? $a : $b`', '`if (cond) a else b`'], ['`fn($x) => $x * 2`', '`{ x -> x * 2 }`']), 'The dollar sign now only stands inside of texts. And "5" + 3 is no longer 8.'],
          rust: [table(['Rust', 'Kotlin'], ['`let n = 3;`', '`val n = 3`'], ['`let mut s = "x";`', '`var s = "x"`'], ['`format!("Hi {}", s)`', '`"Hi $s"`'], ['`println!("{}", s);`', '`println(s)`'], ['`fn f(a: i32) -> i32`', '`fun f(a: Int): Int`'], ['`match x { … }`', '`when (x) { … }`'], ['`Option<T>`', '`T?`']), 'No borrowing and no lifetimes: a garbage collector cleans up. That feels like a vacation.'],
        }),
      ),
      fillraw('A price that never changes, and a counter that does.', 'kotlin', `[[val|var]] price = 25
[[var|val]] sold = 0
sold += 3
println("$sold sold for \${sold * price} pesos")`, 'val for everything that stays. Only what really changes gets var.', { out: '3 sold for 75 pesos' }),
      note(
        'Functions',
        raw('kotlin', `fun fare(km: Int): Int {
    if (km <= 4) return 13
    return 13 + (km - 4) * 2
}

fun greet(name: String = "friend") = "Hello, $name!"

println(fare(10))
println(greet())
println(greet("Ana"))`, { out: '25\nHello, friend!\nHello, Ana!' }),
        list('First the name, then the type: `km: Int`', 'What comes back stands behind the brackets', 'If a function is only **one** expression, = is enough', 'Parameters can have a value for the case that nobody gives one'),
        'You may also name parameters when calling: `fare(km = 10)`. In Android you will see this all the time, because some functions have twelve of them.',
      ),
      fillraw('The function for the area of a room.', 'kotlin', `[[fun|def|func]] area(width: Int, length: Int)[[: Int| -> Int]] {
    return width * length
}

println(area([[width|w]] = 3, length = 4))`, 'fun, then a colon with the type. Named parameters are called exactly like in the definition.', { out: '12' }),
      note(
        'Better than switch: when',
        raw('kotlin', `val points = 87
val word = when {
    points >= 90 -> "excellent"
    points >= 75 -> "passed"
    else -> "see you again"
}
println(word)

val day = 6
when (day) {
    in 1..5 -> println("class")
    6, 7 -> println("laundry")
}`, { out: 'passed\nlaundry' }),
        '`when` gives back a value, and so does `if`. So you can write `val max = if (a > b) a else b`. No break, no falling through.',
      ),
      pick('What is `x`?', ['"small"', '"big"', '3', 'An error: if gives back nothing'], 'In Kotlin, if is an expression with a value.', raw('kotlin', 'val n = 3\nval x = if (n > 5) "big" else "small"')),
      note(
        'Loops and lists',
        raw('kotlin', `for (i in 1..3) print("$i ")
println()

val fruits = listOf("mango", "langka", "guava")
for (f in fruits) println(f.uppercase())

val cart = mutableListOf("rice")
cart.add("eggs")
println(cart)
println(cart.size)`, { out: '1 2 3 \nMANGO\nLANGKA\nGUAVA\n[rice, eggs]\n2' }),
        table(['Write', 'Goes'], ['`1..5`', '1 2 3 4 5'], ['`0 until 5`', '0 1 2 3 4'], ['`5 downTo 1`', '5 4 3 2 1'], ['`0..10 step 5`', '0 5 10']),
        '`listOf` cannot be changed, `mutableListOf` can. Take the first one, until you need the second.',
      ),
      match('What do you get?', { '`1..4`': '1 2 3 4', '`0 until 4`': '0 1 2 3', '`4 downTo 1`': '4 3 2 1', '`0..4 step 2`': '0 2 4' }, 'until leaves out the end. Exactly right for the index of a list.'),
      pick('Why does this not compile?', ['listOf makes a list that cannot be changed', 'val cannot hold lists', 'add does not exist', 'The quotes are wrong'], 'Take mutableListOf. By the way, val only says that the **name** always means the same list. A mutable list in a val can still grow.', raw('kotlin', 'val names = listOf("Ana", "Ben")\nnames.add("Carla")')),
    ],
    ['val stays, var changes. Take val whenever possible.', '`"Hello, $name"` and `"${a + b}"`.', '`fun name(a: Int): Int { … }`, or with = for one expression.', 'if and when give back a value.', 'listOf is fixed, mutableListOf can grow.'],
    [whens, whens, pick('What is the difference between val and var?', ['val cannot be given a new value', 'val is for numbers', 'var is older', 'There is none'], 'Most variables never change. Say so, then others can rely on it.')],
  ),

  lesson(
    'Nothing is null by accident',
    'use null safety, data classes and lambdas, the three things that make Kotlin pleasant',
    [
      note(
        'The billion-dollar mistake',
        'The man who invented null in 1965 later called it his **billion-dollar mistake**. Half of all crashes of old Android apps had the same name: NullPointerException. Something was expected, and nothing was there.',
        'Kotlin puts it into the type. A `String` is **never** null. If there may be nothing, you write a question mark: `String?`.',
        raw('kotlin', `val a: String = "Ana"
val b: String? = null

println(a.length)
println(b?.length)
println(b?.length ?: 0)`, { out: '3\nnull\n0' }),
        table(['Sign', 'Means'], ['`?.`', 'only if there is something. Otherwise the result is null'], ['`?:`', 'and if there is nothing, take this'], ['`!!`', '“I swear that there is something.” If you are wrong, it crashes']),
        key('`b.length` does not even compile. The crash happens on your desk, not in the hand of your user.'),
      ),
      fillraw('Show the nickname, or the name if there is none.', 'kotlin', `val name = "Roberto"
val nick: [[String?|String]] = null

println(nick [[?:|?.|!!]] name)`, 'The type has to allow null, and ?: takes the right side if the left one is null. Because of its look it is called the Elvis operator. Tilt your head to the left.', { out: 'Roberto' }),
      note(
        'The compiler thinks along',
        raw('kotlin', `fun shout(text: String?) {
    if (text == null) {
        println("(silence)")
        return
    }
    // from here on it knows: text is a String
    println(text.uppercase() + "!")
}

shout("tara na")
shout(null)`, { out: 'TARA NA!\n(silence)' }),
        'After the check, `text` is no longer a `String?` but a `String`. That is called a **smart cast**.',
      ),
      pick('What happens with `val n: Int? = null` and then `println(n!!)`?', ['It crashes with a NullPointerException', 'It prints null', 'It prints 0', 'It does not compile'], 'With !! you have switched the protection off. In good code you hardly ever see it.'),
      note(
        'Data classes',
        'A class that mainly holds data takes one line:',
        raw('kotlin', `data class Product(val name: String, val price: Int, val stock: Int = 0)

val egg = Product("Egg", 9, 60)
val same = Product("Egg", 9, 60)
val dearer = egg.copy(price = 10)

println(egg)
println(egg == same)
println(dearer)`, { out: 'Product(name=Egg, price=9, stock=60)\ntrue\nProduct(name=Egg, price=10, stock=60)' }),
        'You get for free: a readable output, comparing by content, and **copy**. With copy you do not change an object, you make a new one with one difference. Remember that. Compose lives from it.',
      ),
      fillraw('Ana has a birthday. Make a new object, the old one stays.', 'kotlin', `[[data class|class]] Student(val name: String, val age: Int)

val ana = Student("Ana", 19)
val older = ana.[[copy|clone|set]](age = [[ana.age + 1|age++]])
println(ana)
println(older)`, 'Only data classes have copy. Everything that you do not mention is taken over.', { out: 'Student(name=Ana, age=19)\nStudent(name=Ana, age=20)' }),
      note(
        'Functions in curly braces',
        'A **lambda** is a small function without a name. You put it into braces and give it to another function:',
        raw('kotlin', `val prices = listOf(12, 45, 8, 30)

println(prices.filter { it > 10 })
println(prices.map { it * 2 })
println(prices.sumOf { it })
println(prices.sortedByDescending { it }.take(2))

val names = listOf("Ana", "Ben", "Carla")
names.forEachIndexed { i, name -> println("\${i + 1}. $name") }`, { out: '[12, 45, 30]\n[24, 90, 16, 60]\n95\n[45, 30]\n1. Ana\n2. Ben\n3. Carla' }),
        list('One parameter? Then it is called `it`, if you do not name it', 'Several: `{ i, name -> … }`', 'If the lambda is the **last** parameter, it stands behind the round brackets, and empty brackets are left out'),
        'The last point looks harmless. All of Compose is built on it: `Column { … }` is a **function call** with a lambda.',
      ),
      fillraw('The names of all products that are sold out.', 'kotlin', `data class P(val name: String, val stock: Int)
val shelf = listOf(P("Rice", 5), P("Candle", 0), P("Salt", 0))

val gone = shelf.[[filter|map]] { it.stock == 0 }.[[map|filter]] { [[it.name|name]] }
println(gone)`, 'First choose, then turn each one into its name. filter keeps things, map changes things.', { out: '[Candle, Salt]' }),
      note(
        'Attached functions',
        'You can attach a function to a type that somebody else has written. That is called an **extension function**.',
        raw('kotlin', `fun Int.pesos() = "₱%,d.00".format(this)

println(1250.pesos())
println(99.pesos())`, { out: '₱1,250.00\n₱99.00' }),
        'Inside, `this` is the thing in front of the dot. The Int does not really change. It only reads better than `formatPesos(1250)`.',
      ),
      note(
        'One of these, and nothing else',
        'A screen can load, show data, or show an error. Never two at once. In Kotlin you say that with a **sealed interface**:',
        raw('kotlin', `sealed interface Screen
data object Loading : Screen
data class Ready(val items: List<String>) : Screen
data class Failed(val why: String) : Screen

fun show(s: Screen) = when (s) {
    Loading -> "please wait"
    is Ready -> "\${s.items.size} things"
    is Failed -> "Oh no: \${s.why}"
}

println(show(Loading))
println(show(Ready(listOf("rice", "eggs"))))
println(show(Failed("no signal")))`, { out: 'please wait\n2 things\nOh no: no signal' }),
        'No `else` is needed: the compiler knows all cases. If somebody adds a fourth one, it shows you every place that you forgot. You will use exactly this in the class about APIs.',
      ),
      sort('What is it good for?', { 'data class': ['Copy with one difference', 'Compare by content'], 'sealed interface': ['Loading, ready or failed', 'The compiler finds a forgotten case'], lambda: ['Give a function to filter', 'What should happen when a button is pressed'] }, 'With these three you can read 90% of all Android code.'),
    ],
    ['`String?` may be null, `String` never.', '?. only if there is something, ?: otherwise this, !! better not.', 'data class: output, ==, copy.', 'Lambdas stand in braces, `it` is the single parameter.', 'sealed interface: one of these, and the compiler knows all of them.'],
    [elvis, elvis, pick('What does `copy` of a data class do?', ['A new object with some values changed', 'It changes the object', 'It copies the file', 'It makes the class public'], 'The old one stays as it was.'), pick('What is `it` in `list.filter { it > 3 }`?', ['The current element', 'The whole list', 'The index', 'The result'], 'The name of the only parameter, if you do not give it another one.')],
  ),

  lesson(
    'Android Studio, and what is in a project',
    'create a project, find your way around in it, and let it run on your own phone',
    [
      note(
        'The workshop',
        '**Android Studio** is free: editor, compiler, emulator and tools in one. It is also hungry. 8 GB of RAM are the minimum, 16 are pleasant, and count on 15 to 20 GB of disk.',
        steps('Install Android Studio from developer.android.com', 'New Project, **Empty Activity**. That one uses Compose', 'Name, and a package name like `com.example.baon`', 'Minimum SDK: the oldest Android that you want to support. It tells you what percentage of phones that is', 'Wait. The first start loads half of the internet'),
        'The **package name** is the ID card of your app. In the store it can never be changed. Take a domain backwards, or com.yourname.appname.',
      ),
      order('From nothing to an app on the phone.', ['Create a project from “Empty Activity”', 'Wait until Gradle has finished', 'Choose a phone or an emulator', 'Press Run'], 'If something is red before Gradle has finished, that means nothing yet. Drink something.'),
      note(
        'What lies where',
        raw('txt', `app/
  build.gradle.kts     the recipe
  src/main/
    AndroidManifest.xml
    java/com/example/baon/
      MainActivity.kt  here it begins
    res/
      values/strings.xml
      drawable/        pictures
      mipmap/          the icon
gradle/
  libs.versions.toml   all libraries`),
        table(['File', 'Say it in one sentence'], ['Manifest', 'name, icon, screens, permissions'], ['build.gradle.kts', 'the recipe for building'], ['strings.xml', 'so that you can translate it later'], ['MainActivity.kt', 'the front door']),
      ),
      match('Where do you look?', { 'The app may not use the internet': 'AndroidManifest.xml', 'A library is missing': 'build.gradle.kts', 'The title should also exist in Filipino': 'strings.xml', 'The first screen is empty': 'MainActivity.kt' }, 'After a week you will not even think about it anymore.'),
      note(
        'Three numbers that confuse everybody',
        raw('kotlin', `android {
    compileSdk = 36
    defaultConfig {
        applicationId = "com.example.baon"
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }
}`),
        table(['Number', 'Means'], ['**minSdk**', 'older phones cannot install it. 26 is Android 8'], ['**targetSdk**', 'the version that you have tested it with. The store demands a recent one'], ['**compileSdk**', 'which functions you may use while writing'], ['**versionCode**', 'a number that must grow with every update'], ['**versionName**', 'what people see: 1.0.2']),
      ),
      pick('Lola’s phone has Android 9 (SDK 28). Your app has minSdk 31. What happens?', ['She cannot install it', 'It runs slowly', 'It runs without pictures', 'It updates her phone'], 'Take the smallest number that you can afford. In the Philippines there are many older phones around.'),
      pick('Version 1.0 had versionCode 7. What do you need for 1.1?', ['8 or more', '1.1', '7', 'It does not matter'], 'The phone only looks at this number. If it is not bigger, it is not an update.'),
      note(
        'On your real phone',
        'The emulator is a complete phone in a window. Good, but slow on small laptops. Your own phone is faster, and it has real fingers.',
        steps('Settings, About phone, tap **seven times** on the build number. Really', 'Under Developer options: switch on **USB debugging**', 'Plug in the cable, and allow it on the phone', 'Choose the phone at the top in Android Studio, press Run'),
        'From now on you are officially a developer. Your phone says so itself.',
      ),
      note(
        'When it crashes',
        'It will crash. Then do not read your code but **Logcat**, the diary of the phone. Filter by your app, and look for the first red line that says “Caused by”.',
        raw('txt', `FATAL EXCEPTION: main
Process: com.example.baon, PID: 9313
java.lang.NumberFormatException:
  For input string: "12o"
    at java.lang.Integer.parseInt
    at com.example.baon.MainActivityKt
      .Total(MainActivity.kt:42)`),
        list('**What**: the name of the error', '**Where**: the first line with **your** package name. Here: line 42', 'Write into it yourself: `Log.d("baon", "total is $total")`'),
      ),
      fillraw('Write a line into the log so that you can see the value.', 'kotlin', `Log.[[d|print]]("baon", "expenses: [[$count|count]]")`, 'd for debug. There are also i, w and e, for information, warnings and errors.'),
      pick('The error list has 60 lines, nearly all from android.view and java.lang. Which one interests you?', ['The first one with your own package name', 'The last one', 'The longest one', 'All of them, from top to bottom'], 'The mistake is hardly ever in Android. It is nearly always in the last line that you wrote.'),
      note(
        'The three problems of everybody',
        table(['It says', 'Mostly helps'], ['Gradle sync failed', 'read the **first** error. Internet there? Then File, Sync again'], ['Unresolved reference', 'the import is missing: cursor on it, Alt + Enter'], ['App does not start after a change', 'Build, Clean project. Then run again'], ['Emulator does not start', 'switch on virtualization in the BIOS. You know how from Hardware']),
        careful('Do not update everything at once the evening before the demo. “It only wants to update quickly” has ruined more demos than any bug.'),
      ),
    ],
    ['The package name is forever.', 'minSdk: who can install it. targetSdk: what you have tested it for.', 'versionCode has to grow with every update.', 'Manifest, Gradle, res, code: know where to look.', 'After a crash: Logcat, first line with your own package.'],
    [
      pick('Which file says that the app needs the internet?', ['AndroidManifest.xml', 'strings.xml', 'MainActivity.kt', 'build.gradle.kts'], 'Everything that the system has to know before it starts the app.'),
      pick('What is minSdk?', ['The oldest Android version that can install the app', 'The smallest phone', 'The size of the app', 'The number of screens'], 'Lower means more people, but also more special cases.'),
    ],
  ),

  lesson(
    'The life of an activity',
    'say what happens to your app if the phone is turned or somebody calls',
    [
      note(
        'You are not alone',
        'On a desk computer a program runs until somebody closes it. On a phone, something always comes in between: a call, a message, low battery, somebody turns the phone. So Android tells your app all the time what is happening. For that there are functions that **it** calls, not you.',
        flow(['do', 'onCreate: you are being born. Build the screen'], ['do', 'onStart: you are visible'], ['do', 'onResume: you are in front, fingers welcome'], ['ask', 'Something comes in front of you?'], ['do', 'onPause: still visible, but no longer in front'], ['do', 'onStop: no longer visible'], ['do', 'onDestroy: that was it']),
        'An **activity** is a window for one task. Modern apps mostly have only one, and change the content inside of it.',
      ),
      order('You open an app, and then you press the home button. Which functions are called?', ['onCreate', 'onStart', 'onResume', 'onPause', 'onStop'], 'If you come back, it goes on with onStart and onResume. onCreate is not called again, as long as the app is still there.'),
      note(
        'You can watch it',
        raw('kotlin', `class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Log.d("life", "onCreate")
        setContent { App() }
    }

    override fun onStop() {
        super.onStop()
        Log.d("life", "onStop")
    }
}`, { file: 'MainActivity.kt' }),
        'Always call `super` as well, otherwise the app crashes. Then open Logcat, filter by “life”, and play: home button, back, turn it, call yourself.',
      ),
      note(
        'The turn that costs everything',
        'You have typed half a form. Then you turn the phone. **Everything is gone.** Why? For the other direction, Android throws the activity away and builds it anew: onDestroy, onCreate. All normal variables are gone.',
        phones(['before', bar('New product'), field('Name', 'Mang Tomas sauce'), field('Price', '45')], ['after turning', bar('New product'), field('Name'), field('Price')]),
        table(['Where it is kept', 'Survives turning', 'Survives closing'], ['normal variable, `remember`', 'no', 'no'], ['`rememberSaveable`', 'yes', 'no'], ['ViewModel', 'yes', 'no'], ['database, file', 'yes', '**yes**']),
      ),
      sort('Where do you keep it?', { 'remember is enough': ['Is this menu open right now?'], rememberSaveable: ['The text in a half-filled field'], 'A database': ['The list of all expenses', 'The high score'] }, 'Ask yourself: how angry would somebody be if it was gone?'),
      pick('During an online exam a student turns his phone, and all answers are gone. What has the programmer forgotten?', ['That the activity is built anew when the phone is turned', 'To buy a better server', 'That students have phones', 'The icon'], 'First thing that every tester tries. Try it yourself, on every screen.'),
      note(
        'Killed in the dark',
        'If your app is in the background and memory gets tight, Android simply ends it. Without asking, without onDestroy. When the user comes back, it is supposed to look as if nothing had happened.',
        key('In onStop you are possibly being told for the last time. Whatever has to stay, must have been saved by then.'),
        'Better: save at once, whenever something changes. Then you never have to think about it.',
      ),
      pick('When is the right moment to stop a video?', ['onPause or onStop: when the app is no longer in front', 'onDestroy', 'onCreate', 'Never'], 'Music from an app that you cannot find anymore: everybody knows that. onDestroy may come much later, or never.'),
      note(
        'Good neighbors',
        'What a decent app does when nobody looks at it: nothing.',
        list('Camera and GPS off, at the latest in onStop', 'No asking the server every five seconds', 'Long work, like uploading 40 photos, goes to **WorkManager**. It waits for Wi-Fi and goes on even after a restart'),
        'Whoever drains the battery gets one star. And in the settings it says black on white who it was.',
      ),
      match('When do you do it?', { 'Build the screen': 'onCreate', 'Switch on the camera': 'onStart or onResume', 'Switch off the camera': 'onPause or onStop', 'Upload 40 photos': 'WorkManager' }, 'What you switch on in one function, you switch off in its partner.'),
    ],
    ['Android calls you, you do not call Android.', 'onCreate, onStart, onResume, and back: onPause, onStop, onDestroy.', 'Turning the phone builds the activity anew.', 'remember, rememberSaveable, ViewModel, database: know what survives.', 'When nobody looks, do nothing.'],
    [
      pick('What happens by default if the phone is turned?', ['The activity is destroyed and created again', 'Nothing', 'The app is closed', 'Only the picture is turned'], 'And everything that was only in normal variables is gone.'),
      pick('Which function is called first?', ['onCreate', 'onStart', 'onResume', 'main'], 'There you build the screen.'),
      pick('What survives if the app is closed completely?', ['What is in a database or a file', 'What is in a ViewModel', 'What is in remember', 'Everything'], 'Memory is memory. Only the disk remembers.'),
    ],
  ),

  lesson(
    'A screen is a function',
    'build a screen out of text, buttons, columns and rows with Jetpack Compose',
    [
      note(
        'Not painting, but describing',
        'In the past, an Android screen was an XML file, and code that searched for buttons in it. Today there is **Jetpack Compose**: a piece of the screen is a function. It does not give anything back. It says what is to be seen.',
        raw('kotlin', `@Composable
fun Greeting(name: String) {
    Text("Hello, $name!")
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            Greeting("Ana")
        }
    }
}`, { file: 'MainActivity.kt' }),
        phone(tx('Hello, Ana!')),
        list('`@Composable` says: this function draws. It may only be called by others that draw', 'Its name begins with a capital letter, like a thing', 'You build big ones out of small ones, like with bricks'),
      ),
      pick('What makes a function a piece of the screen?', ['`@Composable` in front of it', 'It gives back a picture', 'Its name ends with View', 'It stands in MainActivity'], 'The compiler then builds in everything that is necessary for redrawing.'),
      note(
        'Below each other, next to each other, on top of each other',
        table(['Function', 'Puts its content'], ['`Column`', 'below each other'], ['`Row`', 'next to each other'], ['`Box`', 'on top of each other']),
        raw('kotlin', `Column {
    Text("Sari-sari store")
    Row {
        Text("Rice")
        Text("₱55")
    }
    Button(onClick = { }) {
        Text("Buy")
    }
}`),
        phone(tx('Sari-sari store'), across('', tx('Rice'), tx('₱55')), btn('Buy')),
        'The braces are lambdas. You know that: the last parameter stands behind the brackets. Column is a function, and you give it another function that says what goes into it.',
      ),
      fillraw('Two texts next to each other, and a button below them.', 'kotlin', `[[Column|Row|Box]] {
    [[Row|Column|Box]] {
        Text("Total")
        Text("₱120")
    }
    Button([[onClick|onPress]] = { pay() }) {
        [[Text("Pay")|"Pay"]]
    }
}`, 'Outside the column, in it a row. A button does not take a text but something to draw. So a picture could also go into it.'),
      note(
        'The modifier: everything about looks and space',
        'Nearly every function takes a `modifier`. It is a chain: size, padding, color, clicks.',
        raw('kotlin', `Text(
    "₱1,250",
    fontSize = 32.sp,
    modifier = Modifier
        .fillMaxWidth()
        .background(Color.Yellow)
        .padding(16.dp)
)`),
        list('**dp**: for sizes. About equally big on every phone, no matter how many pixels it has', '**sp**: for text. It grows if somebody has set big letters. Never take dp for text'),
        careful('The **order** counts. First background, then padding: the color also lies under the padding. The other way round, the padding stays white.'),
        phones(['background, then padding', '<div class="box g" style="padding:12px">₱1,250</div>'], ['padding, then background', '<div style="padding:12px"><div class="box g">₱1,250</div></div>']),
      ),
      pick('Why sp and not dp for text?', ['sp follows the font size that the person has set', 'sp is sharper', 'dp is only for pictures', 'sp saves battery'], 'Lola has set the letters to “very large”. An app that ignores that is useless to her.'),
      note(
        'Arranging',
        raw('kotlin', `Row(
    modifier = Modifier.fillMaxWidth(),
    horizontalArrangement = Arrangement.SpaceBetween,
    verticalAlignment = Alignment.CenterVertically
) {
    Text("Lugaw")
    Text("₱35")
}`),
        phones(['SpaceBetween', across('between', tx('Lugaw'), tx('₱35')), across('between', tx('Egg'), tx('₱15'))], ['without it', across('', tx('Lugaw'), tx('₱35')), across('', tx('Egg'), tx('₱15'))]),
        list('**Arrangement**: along the direction. In a Row horizontally, in a Column vertically', '**Alignment**: across it', '`Arrangement.spacedBy(8.dp)` puts the same space between all', '`Modifier.weight(1f)` takes whatever is left'),
      ),
      match('Which one do you need?', { 'Name on the left, price on the right': 'SpaceBetween', '8 dp between all rows': 'spacedBy(8.dp)', 'The text field takes the remaining width': 'weight(1f)', 'Everything in the middle of a Column': 'CenterHorizontally' }, 'With these four and Column and Row, you can build nearly every screen that you know.'),
      note(
        'Seeing without starting',
        raw('kotlin', `@Preview(showBackground = true)
@Composable
fun GreetingPreview() {
    BaonTheme {
        Greeting("Ana")
    }
}`),
        'Next to the code you see the picture at once, without a phone. You can make several: a short name, a very long one, dark, big letters. Test the ugly cases there.',
        key('A good Composable gets everything it needs as a parameter. Then you can show it in a preview, test it and use it twice.'),
      ),
      note(
        'Bricks of your own',
        raw('kotlin', `@Composable
fun PriceRow(name: String, pesos: Int) {
    Row(
        Modifier.fillMaxWidth().padding(8.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(name)
        Text("₱$pesos", fontWeight = FontWeight.Bold)
    }
}

@Composable
fun Menu() {
    Column {
        PriceRow("Lugaw", 35)
        PriceRow("Tokwa’t baboy", 60)
        PriceRow("Extra egg", 15)
    }
}`),
        phone(item('Lugaw', '', '₱35'), item('Tokwa’t baboy', '', '₱60'), item('Extra egg', '', '₱15')),
        'If you copy the same thing for the second time, make a function out of it. If the price is to become red, you change **one** place.',
      ),
      pick('You see the same 12 lines three times on a screen, only with other texts. What do you do?', ['A Composable of your own with parameters', 'Leave it, copying is quick', 'A longer Column', 'Three activities'], 'It is the same as always: do not repeat yourself.'),
      sort('Along or across?', { 'In a Row: horizontalArrangement': ['Space between name and price', 'Everything to the right edge'], 'In a Row: verticalAlignment': ['Icon and text at the same height'] }, 'Arrangement is along, Alignment is across. In a Column it is turned by 90 degrees.'),
    ],
    ['@Composable: a function that draws.', 'Column, Row, Box, and what you build out of them.', 'dp for sizes, sp for text.', 'The order in the modifier counts.', 'Arrangement along the direction, Alignment across it.'],
    [
      pick('Which function puts its content next to each other?', ['Row', 'Column', 'Box', 'Line'], 'Column is below each other, Box on top of each other.'),
      pick('First the space, then the color. What does it look like?', ['The space around it stays without color', 'The space is red as well', 'The whole screen is red', 'It does not compile'], 'The chain is worked through from top to bottom: first comes the space, then the color inside of it.', raw('kotlin', 'Modifier\n    .padding(16.dp)\n    .background(Color.Red)')),
      fillraw('Name on the left, price on the right.', 'kotlin', `Row(
    Modifier.fillMaxWidth(),
    [[horizontalArrangement|verticalAlignment]] = Arrangement.[[SpaceBetween|Center]]
) { … }`, 'Along the row, all space in between.'),
    ],
  ),

  lesson(
    'State: the screen follows the data',
    'build a screen that changes, and decide where its state lives',
    [
      note(
        'The button that does nothing',
        'You build a counter for passengers. It looks right. You press. Nothing happens.',
        raw('kotlin', `@Composable
fun Counter() {
    var count = 0
    Button(onClick = { count++ }) {
        Text("$count passengers")
    }
}`),
        'Two reasons. First: nobody tells Compose that something has changed. Second: when it redraws, the function runs **again from the top**, and there it says count = 0.',
        'The solution has two parts:',
        raw('kotlin', `var count by remember { mutableStateOf(0) }`),
        list('`mutableStateOf`: a value that is **observed**. If it changes, everything that has read it is drawn anew', '`remember`: keeps it over the redrawing'),
        phones(['at the start', btn('0 passengers')], ['after three taps', btn('3 passengers')]),
      ),
      match('What is it for?', { 'mutableStateOf': 'tells Compose that something has changed', remember: 'does not forget the value when redrawing', rememberSaveable: 'does not even forget it when turning', by: 'so that you can write count instead of count.value' }, 'If one of the first two is missing, your button does nothing. Everybody searches for that for an hour once.'),
      fillraw('A switch for “with rice”.', 'kotlin', `var rice by [[remember|save]] { [[mutableStateOf|stateOf]](false) }

Row {
    Checkbox(
        checked = [[rice|true]],
        onCheckedChange = { rice = [[it|rice]] }
    )
    Text(if (rice) "with rice" else "without rice")
}`, 'checked shows the state, onCheckedChange changes it. `it` is the new value.'),
      note(
        'The circle',
        'This is the central idea of all modern interfaces, in React and Flutter as well:',
        graph([['s', 'State---rice = false', 0, 0, 'gold'], ['u', 'Screen---shows the state', 0, 1, 'blue'], ['e', 'Event---somebody taps', 1, 1], ['h', 'Handler---rice = true', 1, 0]], [['s', 'u', 'draws'], ['u', 'e'], ['e', 'h', 'calls'], ['h', 's']]),
        key('You never change the screen. You change the state, and the screen follows.'),
        'There is no `button.setText(…)`. If something is wrong on the screen, then something is wrong in the state. You only have to look in one place.',
      ),
      order('What happens when you tap?', ['onClick is called', 'The state is changed', 'Compose notices who has read this state', 'Only these functions run again', 'The new screen appears'], 'It is called recomposition. Only what is concerned is drawn anew, so it is fast.'),
      note(
        'Text fields',
        raw('kotlin', `var name by rememberSaveable { mutableStateOf("") }

OutlinedTextField(
    value = name,
    onValueChange = { name = it },
    label = { Text("Name") },
    isError = name.length > 20
)
Text("\${20 - name.length} letters left")`),
        phones(['typed', field('Name', 'Ana'), tx('17 letters left', 'small gray')], ['too long', field('Name', 'Maria Cristina de los R', ''), tx('−3 letters left', 'small red')]),
        'The field shows exactly what is in the state, nothing else. If you leave out `onValueChange`, you can type as much as you like, and nothing appears. The state has not changed.',
      ),
      pick('You type into a text field, but no letter appears. What is missing?', ['onValueChange does not write the new text into the state', 'The keyboard is broken', 'The label', 'A bigger font'], 'The screen shows the state. The state was never changed.'),
      note(
        'Who owns the state?',
        'Two parts of the screen need the same value: the field for the price, and the total below it. Then the state may not live in one of them. It moves **up**, to the one that contains both. Down go **values**, up go **events**.',
        raw('kotlin', `@Composable
fun Calculator() {
    var price by rememberSaveable { mutableStateOf("") }
    Column {
        PriceField(price, onChange = { price = it })
        Total(price)
    }
}

@Composable
fun PriceField(price: String, onChange: (String) -> Unit) {
    OutlinedTextField(price, onChange, label = { Text("Price") })
}

@Composable
fun Total(price: String) {
    val pesos = price.toIntOrNull() ?: 0
    Text("With 12% VAT: ₱\${pesos + pesos * 12 / 100}")
}`),
        phone(field('Price', '250'), tx('With 12% VAT: ₱280')),
        'It is called **state hoisting**. PriceField and Total now know nothing about each other. You can use, test and preview both of them alone.',
      ),
      pick('Field and total need the same price. Where does the state go?', ['Into the function that contains both', 'Into the field', 'Into both, twice', 'Into a global variable'], 'If it existed twice, sooner or later the two would differ.'),
      note(
        'What can be calculated is no state',
        raw('kotlin', `// not like this: three values that can contradict each other
var price by remember { mutableStateOf(0) }
var qty by remember { mutableStateOf(1) }
var total by remember { mutableStateOf(0) }

// like this: two values, and one calculation
val total = price * qty`),
        'You know this from Information Management: whatever can be calculated is not stored. The same rule, a different corner of the world.',
      ),
      sort('State, or calculated?', { State: ['What was typed into the search field', 'Which items are in the cart'], Calculated: ['The total of the cart', 'Whether the button “Pay” can be pressed', 'The list, filtered by the search'] }, 'Keep the state as small as possible. Each piece less is one bug less.'),
      fillraw('The button may only work if there is something in the field.', 'kotlin', `var name by rememberSaveable { mutableStateOf("") }

OutlinedTextField(value = name, onValueChange = { name = it })
Button(
    onClick = { save(name) },
    enabled = [[name.isNotBlank()|true|remember { false }]]
) { Text("Save") }`, 'Calculated from the state. It is always right, without you having to take care of it.'),
    ],
    ['remember { mutableStateOf(…) }: observed, and not forgotten.', 'Change the state, the screen follows.', 'Values go down, events go up.', 'State that two need lives above both.', 'What can be calculated is no state.'],
    [
      pick('Why is a normal `var count = 0` in a Composable not enough?', ['Compose does not notice the change, and the value starts at 0 again', 'It is too slow', 'var is forbidden', 'It has no type'], 'mutableStateOf for the first, remember for the second.'),
      pick('What is state hoisting?', ['Moving the state up to the one that contains everybody who needs it', 'Saving it in the cloud', 'Deleting it', 'Copying it to every function'], 'Values down, events up.'),
      pick('Which one is not state?', ['The number of items in a list that you have', 'The text in a field', 'Whether a dialog is open', 'The chosen day'], 'list.size is calculated.'),
    ],
  ),

  lab(
    'Split the bill',
    'Five friends, one bill, and nobody wants to calculate. Your first small app',
    note(
      'What it is supposed to do',
      'Amount and number of people go in, and below it stands what each one pays. Tip can be switched on.',
      phone(bar('Split the bill'), field('Amount', '1250'), across('between', tx('People'), across('', btn('−', 'line'), tx('5'), btn('+', 'line'))), '<div class="check on"><i>✓</i>10% tip</div>', card(tx('Each one pays', 'small gray'), tx('₱275', 'big'))),
    ),
    sort('First think: what is state?', { State: ['The typed amount', 'The number of people', 'Is the tip switched on?'], Calculated: ['What each one pays', 'The amount of the tip'] }, 'Three pieces of state. Everything else follows from them.'),
    fillraw('First only the calculation, without any Android. You can test it alone.', 'kotlin', `fun share(amount: Int, people: Int, tip: Boolean): Int {
    val all = if (tip) amount [[* 110 / 100|* 10 / 100]] else amount
    return (all + people - 1) / [[people|all]]
}

println(share(1250, 5, true))
println(share(1000, 3, false))`, '110% of the amount. The + people − 1 rounds up, so that in the end no peso is missing: 334, not 333.', { out: '275\n334' }),
    value('What does `share(100, 3, false)` give?', 34, '(100 + 3 − 1) / 3 = 102 / 3 = 34. Somebody gets two pesos back. Better than two missing.'),
    fillraw('Now the state.', 'kotlin', `@Composable
fun BillScreen() {
    var amount by [[rememberSaveable|println]] { mutableStateOf([[""|0]]) }
    var people by rememberSaveable { mutableStateOf(2) }
    var tip by rememberSaveable { mutableStateOf([[false|"no"]]) }
}`, 'The amount is a **text**, because the field shows a text. Between “12” and “125” somebody also types nonsense now and then.'),
    fillraw('The field for the amount. Only digits, please.', 'kotlin', `OutlinedTextField(
    value = [[amount|people]],
    onValueChange = { amount = it.[[filter|map]] { c -> c.isDigit() } },
    label = { Text("Amount") },
    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.[[Number|Email]])
)`, 'The keyboard with numbers is a kindness. The filter is the protection, because somebody can also paste something.'),
    fillraw('Fewer and more people, but never fewer than one.', 'kotlin', `Row(verticalAlignment = Alignment.CenterVertically) {
    Button(onClick = { people-- }, enabled = [[people > 1|people > 0]]) { Text("−") }
    Text("$people")
    Button(onClick = { [[people++|people = 1]] }) { Text("+") }
}`, 'With people > 0 you could reach 0, and then the app divides by zero.'),
    fillraw('And the result.', 'kotlin', `val pesos = amount.[[toIntOrNull()|toInt()]] ?: 0
Text("Each one pays ₱\${share(pesos, people, tip)}")`, 'At the beginning the field is empty. toInt() would crash there. toIntOrNull gives null, and ?: makes a 0 out of it.'),
    order('Your brother tests it. In which order do you get the bug that he finds under control? He typed 99999999999.', ['See for yourself that it shows ₱0', 'Understand: the number does not fit into an Int, so toIntOrNull gives null', 'Allow at most 7 digits: `.take(7)`', 'Test again, also with an empty field'], 'Nobody has a bill of 99 billion. But somebody’s cat walks over the screen.'),
    pick('You turn the phone. What happens to the 1,250?', ['It stays, because of rememberSaveable', 'It is gone', 'It is turned as well', 'The app crashes'], 'That was worth the longer word.'),
    pick('A friend wants to order the app in the colors of his restaurant. What did you do right, so that this is easy?', ['Calculation and drawing are separate', 'You used only one file', 'You used the newest phone', 'Nothing, he has to write it anew'], '`share` does not know anything about colors. And BillScreen does not know how one rounds.'),
  ),
];
