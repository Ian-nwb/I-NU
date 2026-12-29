/** Mobile Programming, first part: Dart, what Flutter is, and widgets inside of widgets. */
import { across, bar, btn, card, icon, phone, phones, tx } from './phone.ts';
import { timeline } from './draw.ts';
import { hot } from './toys/flu.ts';
import { by, careful, fillraw, flow, graph, int, key, lesson, list, match, note, one, order, pick, prints, raw, sort, steps, table, value, type Maker } from './types.ts';

const divide: Maker = (r) => {
  const b = int(r, 2, 5);
  const a = b * int(r, 2, 6);
  const whole = r() < 0.5;
  return pick(
    'What does it print?',
    [whole ? `${a / b}` : `${a / b}.0`, whole ? `${a / b}.0` : `${a / b}`, `${a % b}`, `${a / b}.00`],
    whole ? '~/ divides whole numbers and gives a whole number.' : 'In Dart, / always gives a double, also when it comes out even.',
    raw('dart', `print(${a} ${whole ? '~/' : '/'} ${b});`),
  );
};
const listed: Maker = (r) => {
  const n = int(r, 2, 4);
  const on = r() < 0.5;
  const all = Array.from({ length: n }, (_, i) => i * 10);
  return pick(
    'What does it print?',
    [`[${[...(on ? [1] : []), ...all].join(', ')}]`, `[${[...(on ? [] : [1]), ...all].join(', ')}]`, `[${[...(on ? [1] : ['null']), ...all, n * 10].join(', ')}]`],
    `The if ${on ? 'is true, so the 1 is in the list' : 'is false, so the 1 is simply not there. Not null either'}. Then the for puts in ${n} numbers.`,
    raw('dart', `final on = ${on};\nprint([\n  if (on) 1,\n  for (var i = 0; i < ${n}; i++) i * 10,\n]);`),
  );
};
const missing: Maker = (r) => {
  const [name, other] = one(r, [['Ana', 'guest'], ['Ben', 'nobody'], ['Carla', 'unknown']] as const);
  const full = r() < 0.5;
  return pick(
    'What does it print?',
    [full ? String(name.length) : other, full ? other : 'null', full ? 'null' : '0', 'It does not compile'],
    '?. only goes on if there is something. If the left side is null, ?? takes the right side.',
    raw('dart', `String? name = ${full ? `'${name}'` : 'null'};\nprint(name?.length ?? '${other}');`),
  );
};
const waits: Maker = (r) => {
  const [a, b, c] = [int(r, 2, 5) * 100, int(r, 2, 5) * 100, int(r, 6, 9) * 100];
  const together = r() < 0.5;
  return value(
    `Three requests need ${a}, ${b} and ${c} milliseconds. They are ${together ? 'started together, and then you wait for all of them' : 'waited for one after the other, each with its own `await`'}. How many milliseconds does it take?`,
    together ? c : a + b + c,
    together ? 'Together it takes as long as the slowest one.' : 'One after the other, the times add up.',
  );
};

export const MO1A = [
  lesson(
    'Dart for people who can already program',
    'read and write simple Dart, although you have never learned it',
    [
      note(
        'One more language. A pleasant one.',
        'Flutter apps are written in **Dart**. It comes from Google, was born in 2011, and looks as if Java and JavaScript had had a child. For years hardly anybody wanted to learn it. Then came Flutter, and suddenly everybody had a reason.',
        raw('dart', `void main() {
  final name = 'Ana';
  var age = 19;
  age = age + 1;
  print('$name is $age, next year \${age + 1}');
}`, { out: 'Ana is 20, next year 21' }),
        list('It begins with `void main()`, like in many languages', 'Every statement ends with a semicolon', 'Texts mostly stand in **single** quotes', '`$name` puts a value into the text. For more than a name: `${ … }`', 'You do not have to write the type. But it is there: `age` is an int, forever'),
        'On **dartpad.dev** you can try all of this in the browser, without installing anything.',
      ),
      note(
        'What you know, and how it is called here',
        by({
          java: [table(['Java', 'Dart'], ['`final int n = 3;`', '`final n = 3;`'], ['`String s = "x";`', '`var s = \'x\';`'], ['`"Hi " + s`', '`\'Hi $s\'`'], ['`System.out.println(s);`', '`print(s)`'], ['`a.equals(b)`', '`a == b`'], ['`new Point(1, 2)`', '`Point(1, 2)`'], ['`x -> x * 2`', '`(x) => x * 2`']), 'You will feel at home at once. Functions may stand outside of classes, and there is no `new` and no `public`.'],
          py: [table(['Python', 'Dart'], ['`s = "x"`', '`var s = \'x\';`'], ['`"Hi " + s`', '`\'Hi $s\'`'], ['`def f(a):`', '`int f(int a) { … }`'], ['`lambda x: x * 2`', '`(x) => x * 2`'], ['`a if cond else b`', '`cond ? a : b`'], ['`and`, `or`, `not`', '`&&`, `||`, `!`'], ['`None`', '`null`']), 'New for you: braces, semicolons, and types on parameters. In return, mistakes are found before the program runs. Named parameters exist here as well.'],
          ts: [table(['TypeScript', 'Dart'], ['`const n = 3`', '`final n = 3;`'], ['`let s = "x"`', '`var s = \'x\';`'], ['`"Hi " + s`', '`\'Hi $s\'`'], ['`console.log(s)`', '`print(s)`'], ['`f(a: number): number`', '`int f(int a)`'], ['`===`', '`==`'], ['`Promise<T>`', '`Future<T>`']), 'Careful with one word: `const` in Dart is stricter than in TypeScript. What you call const is `final` here.'],
          cs: [table(['C#', 'Dart'], ['`readonly int n = 3;`', '`final n = 3;`'], ['`var s = "x";`', '`var s = \'x\';`'], ['`"Hi " + s`', '`\'Hi $s\'`'], ['`Console.WriteLine(s);`', '`print(s)`'], ['`new Point(1, 2)`', '`Point(1, 2)`'], ['`x => x * 2`', '`(x) => x * 2`'], ['`Task<T>`', '`Future<T>`']), 'The nearest relative that you could wish for. Functions begin with a small letter, and there is no `public`.'],
          go: [table(['Go', 'Dart'], ['`s := "x"`', '`var s = \'x\';`'], ['`fmt.Sprintf("Hi %s", s)`', '`\'Hi $s\'`'], ['`fmt.Println(s)`', '`print(s)`'], ['`func f(a int) int`', '`int f(int a)`'], ['`func(x int) int { … }`', '`(x) => x * 2`'], ['`nil`', '`null`'], ['`struct`', '`class`']), 'The type stands in front of the name, not behind it. Errors come as exceptions, and there are classes with inheritance.'],
          php: [table(['PHP', 'Dart'], ['`$s = "x";`', '`var s = \'x\';`'], ['`"Hi $s"`', '`\'Hi $s\'`'], ['`echo $s;`', '`print(s)`'], ['`function f(int $a): int`', '`int f(int a)`'], ['`fn($x) => $x * 2`', '`(x) => x * 2`'], ['`$a->name`', '`a.name`'], ['`["a" => 1]`', '`{\'a\': 1}`']), 'The dollar sign now only stands inside of texts. In Dart, single quotes put the values in, too. In PHP they do not.'],
          rust: [table(['Rust', 'Dart'], ['`let n = 3;`', '`final n = 3;`'], ['`let mut s = "x";`', '`var s = \'x\';`'], ['`format!("Hi {}", s)`', '`\'Hi $s\'`'], ['`println!("{}", s);`', '`print(s)`'], ['`fn f(a: i32) -> i32`', '`int f(int a)`'], ['`|x| x * 2`', '`(x) => x * 2`'], ['`Option<T>`', '`T?`']), 'No borrowing, no lifetimes: a garbage collector cleans up. Enjoy it.'],
        }),
      ),
      note(
        'Three words for keeping something',
        raw('dart', `var sold = 0;       // may change
final price = 25;   // is given once
const seats = 16;   // known before the program starts

sold += 3;
print(sold * price);
print(seats * 2);`, { out: '75\n32' }),
        table(['Word', 'Means'], ['**var**', 'you may give it a new value'], ['**final**', 'gets its value once, while the program is running'], ['**const**', 'the value is already fixed when the app is being **built**']),
        '`const x = 3 * 5` works. `const now = DateTime.now()` does not: nobody can know that when building the app.',
        key('final whenever you can, var if you must. And remember const: in Flutter it makes your app faster.'),
      ),
      fillraw('The fare is fixed. The passengers are only counted while the program runs.', 'dart', `[[const|let|val]] fare = 13;
[[final|const]] riders = [4, 7, 5].reduce((a, b) => a + b);
print(fare * riders);`, 'Adding up a list happens at run time. That is too late for const.', { out: '208' }),
      note(
        'Numbers',
        raw('dart', `print(7 / 2);
print(7 ~/ 2);
print(7 % 2);
print(10 / 5);
print(1234.5.toStringAsFixed(2));
print(int.parse('42') + 1);
print(int.tryParse('4x2'));`, { out: '3.5\n3\n1\n2.0\n1234.50\n43\nnull' }),
        'There are **int** and **double**. `/` always gives a double, also when it comes out even. For whole numbers there is `~/`.',
        careful('`int.parse` throws an exception if the text is not a number. For everything that people type, take `int.tryParse`. It gives back null, and you can react to that.'),
      ),
      prints('dart', 'print(9 / 3);\nprint(9 ~/ 2);', '3.0\n4', ['3\n4.5', '3\n4', '3.0\n4.5'], 'The normal division gives a double, so 3.0. The other one cuts off everything behind the point.'),
      note(
        'Functions, and their curly braces',
        raw('dart', `int fare(int km) {
  if (km <= 4) return 13;
  return 13 + (km - 4) * 2;
}

int half(int n) => n ~/ 2;

String ticket(String to, {required int price, int seats = 1, String? note}) {
  final extra = note == null ? '' : ' ($note)';
  return '$seats x $to: \${price * seats}$extra';
}

void main() {
  print(fare(10));
  print(half(fare(10)));
  print(ticket('Cubao', price: 25));
  print(ticket('Baguio', seats: 2, price: 760, note: 'window'));
}`, { out: '25\n12\n1 x Cubao: 25\n2 x Baguio: 1520 (window)' }),
        list('One single expression? Then `=>` is enough', 'Normal parameters come in their order', 'What stands in **curly braces** is given with its name, in any order', '`required`: it has to be there. Without it: a default value, or a type that may be null'),
        key('Flutter consists of named parameters. `Text(\'Hi\', maxLines: 2, style: …)`. After two weeks you read it in your sleep.'),
      ),
      fillraw('The number of pieces must be given, the discount is optional.', 'dart', `int total(int price, {[[required|needed|must]] int pieces, int discount [[=|:]] 0}) {
  return price * pieces - discount;
}

void main() {
  print(total(60, [[pieces: 3|3|pieces = 3]]));
}`, 'Named parameters are called with a colon, their default value comes after an equals sign.', { out: '180' }),
      note(
        'Lists, maps, sets',
        raw('dart', `final fruits = ['mango', 'langka'];
fruits.add('guava');
print(fruits.length);
print(fruits.last);

final prices = {'rice': 45, 'egg': 9};
prices['salt'] = 12;
print(prices['egg']);
print(prices['gold']);

for (final e in prices.entries) {
  print('\${e.key}: \${e.value}');
}
print({1, 2, 2, 3});`, { out: '3\nguava\n9\nnull\nrice: 45\negg: 9\nsalt: 12\n{1, 2, 3}' }),
        list('`[ … ]` is a **List**', '`{ key: value }` is a **Map**. What is not in it is null', '`{ … }` without colons is a **Set**: everything only once'),
        'The list is `final`, and still something can be added. final only says that the **name** always means the same list. A `const` list cannot grow.',
      ),
      note(
        'Lists that can think',
        'This is what Dart has and others envy it for. In the middle of a list you can write `if` and `for`:',
        raw('dart', `final cart = ['rice', 'eggs'];
final member = cart.length > 1;

final bill = [
  'Sari-sari ni Aling Nena',
  for (final x in cart) '- $x',
  if (member) 'Thank you, suki!',
  ...['', 'Come again'],
];
print(bill.join('\\n'));`, { out: 'Sari-sari ni Aling Nena\n- rice\n- eggs\nThank you, suki!\n\nCome again' }),
        'The three dots pour the content of another list into this one.',
        key('In Flutter, what stands on the screen is a list. So you will write exactly this every day: `if (loggedIn) LogoutButton()`.'),
      ),
      prints('dart', `final n = 2;
print([
  1,
  if (n > 5) 9,
  for (var i = 0; i < n; i++) i * 10,
]);`, '[1, 0, 10]', ['[1, 9, 0, 10]', '[1, null, 0, 10]', '[1, [0, 10]]'], 'What the if does not want is not in the list at all, not even as null. And for adds its values one by one, not as a list in the list.'),
      note(
        'Choose, change, add up',
        raw('dart', `final prices = [12, 45, 8, 30];

print(prices.where((p) => p > 10).toList());
print(prices.map((p) => p * 2).toList());
print(prices.any((p) => p > 40));

final total = prices.fold(0, (sum, p) => sum + p);
print(total);

final sorted = [...prices]..sort();
print(sorted);
print(prices);`, { out: '[12, 45, 30]\n[24, 90, 16, 60]\ntrue\n95\n[8, 12, 30, 45]\n[12, 45, 8, 30]' }),
        '`where` and `map` do not give you a list yet, only a promise to do the work when somebody asks. With `toList()` it becomes a list.',
        '`sort` changes the list itself and gives back nothing. So here we copy it first with `[...prices]`. The **two dots** mean: do this with it, and then give me the thing itself.',
      ),
      fillraw('The names of everything that is sold out.', 'dart', `final stock = {'Rice': 5, 'Candle': 0, 'Salt': 0};
final gone = stock.entries
    .[[where|map]]((e) => e.value == 0)
    .[[map|where]]((e) => e.key)
    .toList();
print(gone);`, 'First choose with where, then turn every entry into its name with map.', { out: '[Candle, Salt]' }),
      note(
        'A switch that answers',
        raw('dart', `String word(int points) => switch (points) {
  >= 90 => 'excellent',
  >= 75 => 'passed',
  _ => 'see you again',
};

String plan(String day) => switch (day) {
  'sat' || 'sun' => 'laundry',
  _ => 'class',
};

void main() {
  print(word(87));
  print(plan('sun'));
}`, { out: 'passed\nlaundry' }),
        'From top to bottom, the first line that fits wins. `_` means: everything else. No `case`, no `break`, and the whole thing is a value. The old switch with `case` still exists as well, and it no longer falls through.',
      ),
      match('Dart in one line.', { '`~/`': 'Divide, and cut off the rest', '`...`': 'Pour a list into another one', '`..`': 'Do something with it, and give the thing itself back', '`=>`': 'This one expression is the result', '`_`': 'Everything else' }, 'Two dots and three dots are not the same at all. Read slowly.'),
    ],
    ['var changes, final is given once, const is known when building.', '`/` gives a double, `~/` an int.', 'Parameters in curly braces are given by name. `required` ones must be there.', '`if`, `for` and `...` work in the middle of a list.', '`where` and `map` need `toList()`. `sort` changes the list itself.'],
    [divide, divide, listed, listed, pick('What is the difference between final and const?', ['const must already be known when the app is built', 'final is for texts', 'const may be changed later', 'There is none'], '`final now = DateTime.now();` works, with const it does not.'), pick('How do you call `void pay({required int amount})`?', ['`pay(amount: 50)`', '`pay(50)`', '`pay(amount = 50)`', '`pay{50}`'], 'Curly braces in the definition: the name belongs to the call.')],
  ),

  lesson(
    'Null, classes, and shapes',
    'write your own classes, and let the compiler find what may be missing',
    [
      note(
        'What may be missing',
        'A `String` is never null. If there may be nothing, the type gets a question mark. The compiler then does not let you through until you have thought about it.',
        raw('dart', `String name = 'Roberto';
String? nick;

print(nick);
print(nick?.length);
print(nick ?? name);
nick ??= 'Bert';
print(nick.length);`, { out: 'null\nnull\nRoberto\n4' }),
        table(['Sign', 'Means'], ['`?.`', 'only if there is something. Otherwise the result is null'], ['`??`', 'and if there is nothing, take this'], ['`??=`', 'give it a value, but only if it has none'], ['`!`', '“I swear that there is something.” If you are wrong, the app crashes']),
        'In the last line you do not need a question mark any more. The compiler has watched: from here on there is something in it.',
      ),
      fillraw('Greet with the nickname, or with the name if there is none.', 'dart', `[[String?|String]] nick;
final name = 'Maria';
print('Hi, \${nick [[??|?.|!]] name}!');`, 'It must be allowed to be null, and ?? takes the right side if the left one is empty.', { out: 'Hi, Maria!' }),
      note(
        'Why does it not believe me?',
        'You check, and the compiler complains anyway. This happens to everybody in the second week:',
        raw('dart', `class User {
  String? nick;
}

void greet(User u) {
  if (u.nick != null) {
    print(u.nick.length); // error
  }
}`),
        'For Dart, `u.nick` could be something else a moment later: it is a field that can be changed. A variable that belongs only to you cannot. So take it into one:',
        raw('dart', `class User {
  String? nick;
}

void greet(User u) {
  if (u.nick case final nick?) {
    print('$nick has \${nick.length} letters');
  } else {
    print('no nickname');
  }
}

void main() {
  greet(User());
  greet(User()..nick = 'Bong');
}`, { out: 'no nickname\nBong has 4 letters' }),
        'Read: if there is something in it, call it `nick`. The older way does the same: `final nick = u.nick; if (nick != null) …`',
      ),
      pick('What happens here?', ['It crashes when it runs', 'It prints 0', 'It prints null', 'The compiler changes it to ?.'], 'With ! you switch the protection off. If you find yourself writing it often, a type is wrong somewhere.', raw('dart', `String? find(String what) => null;\n\nfinal x = find('gold');\nprint(x!.length);`)),
      note(
        'A class',
        raw('dart', `class Product {
  final String name;
  final int price;
  int stock;

  Product(this.name, this.price, {this.stock = 0});

  int get worth => price * stock;

  void sell(int n) {
    if (n > stock) throw StateError('Only $stock left');
    stock -= n;
  }

  @override
  String toString() => '$name (₱$price)';
}

void main() {
  final egg = Product('Egg', 9, stock: 30);
  egg.sell(6);
  print(egg);
  print(egg.stock);
  print(egg.worth);
}`, { out: 'Egg (₱9)\n24\n216' }),
        list('`this.name` in the constructor puts the value straight into the field', '`get` makes a function that looks like a field: `egg.worth`, without brackets', 'No `new`, no `public`. What begins with an underline, `_secret`, is private, and that means: only visible in **this file**'),
      ),
      fillraw('A student with a name, and points that do not have to be given.', 'dart', `class Student {
  final String name;
  final int points;

  Student({[[required this.name|this.name|String name]], this.points = 0});

  bool [[get passed|passed]] => points >= 75;
}

void main() {
  final ana = Student(name: 'Ana', points: 88);
  print(ana.passed);
  print(Student(name: 'Ben').points);
}`, 'name has no default value and must not be null. So it has to be required. And passed is read without brackets, so it is a getter.', { out: 'true\n0' }),
      note(
        'The same, shorter',
        'Since Dart 3.13 the fields may stand directly behind the name of the class. That is called a **primary constructor**:',
        raw('dart', `class Product(final String name, final int price, {var int stock = 0}) {
  int get worth => price * stock;
}

class const Point(final int x, final int y);

void main() {
  print(Product('Egg', 9, stock: 30).worth);
  print(const Point(3, 4).y);
}`, { out: '270\n4' }),
        '`final` or `var` in front of it makes a field out of a parameter. For small classes that only hold data this is wonderful.',
        'But for years you will mostly see the long form, in every tutorial and in every older project. So learn to read both. In this subject we write widgets the long way, as `flutter create` does it.',
      ),
      note(
        'Constructors with names',
        raw('dart', `class Money {
  final int centavos;

  const Money(this.centavos);
  const Money.zero() : centavos = 0;
  factory Money.from(String text) =>
      Money((double.parse(text) * 100).round());

  Money operator +(Money other) => Money(centavos + other.centavos);

  @override
  String toString() => '₱\${(centavos / 100).toStringAsFixed(2)}';
}

void main() {
  print(Money.from('12.50') + const Money(50));
  print(const Money.zero());
}`, { out: '₱13.00\n₱0.00' }),
        'A class can have several constructors, but each needs its own name. A **factory** may calculate first, and then give back an object. You will meet it soon as `Habit.fromJson(…)`.',
        'By the way: centavos as whole numbers. You remember from Programming why money is never a double.',
      ),
      note(
        'Taking things over',
        raw('dart', `abstract class Animal {
  String get sound;
  void greet() => print('$sound!');
}

mixin Swims {
  void swim() => print('splash');
}

class Dog extends Animal with Swims {
  @override
  String get sound => 'Aw';
}

void main() {
  Dog()
    ..greet()
    ..swim();
}`, { out: 'Aw!\nsplash' }),
        table(['Word', 'You get'], ['**extends**', 'everything of one other class. You are one of those'], ['**implements**', 'nothing. You promise to write all of it yourself'], ['**with**', 'the functions of a **mixin**, as many as you like']),
        'In Flutter you will write `extends StatelessWidget` a hundred times, and `with SingleTickerProviderStateMixin` when something is supposed to move.',
      ),
      match('Which word?', { 'A page **is** a widget': 'extends', 'A fake wallet for testing that can do all that the real one can': 'implements', 'A piece of ability that fits into many classes': 'with', 'I replace what I have inherited': '@override' }, 'Every class in Dart can be implemented, not only special ones. That is practical for tests.'),
      note(
        'An enum can know something',
        raw('dart', `enum Seat {
  free('Free', 0),
  regular('Taken', 13),
  student('Student', 10);

  const Seat(this.label, this.fare);
  final String label;
  final int fare;
}

void main() {
  final jeep = [Seat.regular, Seat.student, Seat.free, Seat.regular];
  final total = jeep.fold(0, (sum, s) => sum + s.fare);
  print(total);
  print(Seat.student.label);

  Seat next = .student;
  print(next.name);
}`, { out: '36\nStudent\nstudent' }),
        'Look at the line before the last one: `.student`, without `Seat`. Since Dart 3.10 you may leave out the name if the compiler knows anyway what must come here. In Flutter you will see that everywhere: `mainAxisAlignment: .center`.',
      ),
      note(
        'Two results at once',
        'A **record** is a little package without a class. You unpack it right away:',
        raw('dart', `(int, int) split(int minutes) => (minutes ~/ 60, minutes % 60);

void main() {
  final (h, m) = split(135);
  print('$h h $m min');

  final best = (name: 'Ana', points: 96);
  print(best.name);
}`, { out: '2 h 15 min\nAna' }),
        'Good for two results of one function. If you use the same package in three places, it wants to be a class.',
      ),
      note(
        'One of these, and nothing else',
        'A page is loading, or it shows something, or it has failed. Never two at once. With `sealed` the compiler knows all the cases:',
        raw('dart', `sealed class Page {}
class Loading extends Page {}
class Ready(final List<String> items) extends Page;
class Failed(final String why) extends Page;

String show(Page p) => switch (p) {
  Loading() => 'please wait',
  Ready(items: []) => 'nothing here yet',
  Ready(:final items) => '\${items.length} things',
  Failed(:final why) => 'Oh no: $why',
};

void main() {
  print(show(Loading()));
  print(show(Ready([])));
  print(show(Ready(['rice', 'eggs'])));
  print(show(Failed('no signal')));
}`, { out: 'please wait\nnothing here yet\n2 things\nOh no: no signal' }),
        '`Ready(:final items)` means: if it is a Ready, take its `items` out and call them the same. No `_` is needed. If somebody adds a fourth case, the compiler shows you every place that has forgotten it.',
      ),
      fillraw('Finish the switch about a payment.', 'dart', `[[sealed|final|open]] class Payment {}
class Cash(final int given) extends Payment;
class Wallet(final String number) extends Payment;

String line(Payment p) => switch (p) {
  Cash([[:final given|given|final]]) => 'cash: $given',
  Wallet() => 'by phone',
};

void main() {
  print(line(Cash(100)));
  print(line(Wallet('0917')));
}`, 'Without sealed, the compiler does not know whether there are other payments somewhere, and demands a line for the rest.', { out: 'cash: 100\nby phone' }),
    ],
    ['`String?` may be null. `?.` only if there is something, `??` otherwise this.', 'Fields are not believed after a check. Take them into a variable of your own.', '`this.name` in the constructor fills the field. `get` is read without brackets.', 'extends inherits, implements promises, with adds a mixin.', 'sealed: the switch must know every case.'],
    [missing, missing, pick('What is private in Dart?', ['What begins with an underline, for other files', 'What has the word private', 'What stands in a class', 'Nothing'], '_counter is visible in the whole file, also for other classes in it.'), pick('What does `..` do in `Paint()..color = red`?', ['It sets the color and gives back the Paint', 'It makes a copy', 'It goes up one folder', 'It compares'], 'Cascade: several things with the same object, without repeating its name.'), pick('What does `Seat s = .free;` mean?', ['The same as `Seat s = Seat.free;`', 'A mistake: the name is missing', 'A new value named free', 'The first value of the enum'], 'The type on the left side already says what must come. So the name can be left out.')],
  ),

  lesson(
    'Later: Future, async and await',
    'wait for something without letting the app freeze',
    [
      note(
        'The cook who does not stand around',
        'A phone draws at least 60 pictures per second. So it has 16 milliseconds for each. Loading something from the internet takes 300. If your app stood still for that long, 18 pictures would be missing, and everybody would tap the button a second time.',
        'So you do it like in a carinderia. You order, you get a number, you sit down. The food comes when it is ready. In the meantime others are served. In Dart, this number is called a **Future**.',
        raw('dart', `Future<String> cook(String what) async {
  await Future.delayed(const Duration(milliseconds: 80));
  return '$what is ready';
}

Future<void> main() async {
  print('ordered');
  final food = await cook('Lugaw');
  print(food);
  print('eaten');
}`, { out: 'ordered\nLugaw is ready\neaten' }),
        list('`Future<String>`: there will be a String, but later', '`async`: in this function somebody may wait. It always gives back a Future', '`await`: I go on here when it is there. **The rest of the app goes on in the meantime**'),
      ),
      note(
        'If you know it from somewhere else',
        by({
          java: ['In Java you would take a new thread, or a `CompletableFuture`. In Dart there is only **one** thread for your code. It never waits, it does something else in the meantime. So two parts of your program never run at the same moment, and you need no `synchronized`.'],
          py: ['The words are the same as in Python’s asyncio. Two differences: you need no `asyncio.run`, and a Future **starts at once** when you call the function, not only when somebody writes await.'],
          ts: ['It is the same as in JavaScript. `Promise` is called `Future`, `Promise.all` is called `Future.wait`, and there is one single thread with a queue. You can skip the next page. But you will not, because of the task.'],
          cs: ['Like in C#: `Task` is called `Future`. There is only one thread for your code, so there is no `ConfigureAwait` and no lock.'],
          go: ['No goroutines here, and no channels between them. There is **one** thread for your code. With `await`, the function steps aside and lets others go first. If you want to calculate in parallel, you need an isolate. It comes at the end of this class.'],
          php: ['In PHP a script simply waits for the database, and that is fine, because every visitor has a script of their own. An app has one user and one thread, and it also has to draw. So waiting must not block.'],
          rust: ['The words are the same as in Rust. The difference: in Dart a Future **starts at once** and runs on, also if nobody awaits it. And the runtime is already there, you do not need to choose one.'],
        }),
        timeline([['Your code', [[0, 1, 'ask', 'a'], [5, 6.4, 'show', 'a']]], ['Pictures', [[1, 1.8, '', 'g'], [2, 2.8, '', 'g'], [3, 3.8, '', 'g'], [4, 4.8, '', 'g'], [6.5, 7.3, '', 'g']]], ['Internet', [[1, 5, 'on the way', 's']]]], 8, { cap: 'While the answer is on its way, the app goes on drawing.', step: 100 }),
      ),
      note(
        'Who comes first?',
        raw('dart', `Future<void> main() async {
  print('A');
  Future.delayed(const Duration(milliseconds: 40), () => print('D'));
  Future(() => print('C'));
  print('B');
}`, { out: 'A\nB\nC\nD' }),
        'First the running function goes on to its end, or to its first `await`. Only then the next one in the queue has its turn. Also something that is ready at once has to queue up.',
        flow(['start', 'The app starts'], ['do', 'Run the next piece of code, to its end or to an await'], ['do', 'Draw a new picture, if one is due'], ['ask', 'Is the queue empty?'], ['do', 'Sleep until something happens: a tap, an answer, a timer']),
      ),
      prints('dart', `Future<int> load() async {
  print('2');
  await Future.delayed(const Duration(milliseconds: 20));
  print('4');
  return 5;
}

Future<void> main() async {
  print('1');
  final f = load();
  print('3');
  print(await f);
}`, '1\n2\n3\n4\n5', ['1\n3\n2\n4\n5', '1\n2\n4\n3\n5', '1\n2\n4\n5\n3'], 'load starts at once, and runs to its first await. Then main goes on. Only at `await f` does main wait.'),
      note(
        'The most frequent mistake',
        raw('dart', `Future<int> points() async => 96;

Future<void> main() async {
  final p = points();
  print(p);
  print(await p);
}`, { out: "Instance of 'Future<int>'\n96" }),
        phones(['Forgotten', bar('Grades'), tx("Instance of 'Future<int>'", 'mid')], ['Awaited', bar('Grades'), tx('96', 'big mid')]),
        key('If “Instance of Future” stands on your screen, an await is missing somewhere. Nothing else.'),
      ),
      fillraw('Load the price, and then print the double.', 'dart', `[[Future<int>|int|void]] price() [[async|await]] {
  await Future.delayed(const Duration(milliseconds: 10));
  return 45;
}

Future<void> main() async {
  final p = [[await price()|price()|price]];
  print(p * 2);
}`, 'A function with await in it needs async, and gives back a Future. And whoever wants to calculate with the value has to wait for it.', { out: '90' }),
      note(
        'When it goes wrong',
        'The internet will be gone. Not perhaps. In the elevator, in the bus, in the province. So:',
        raw('dart', `Future<int> price(String what) async {
  if (what == 'gold') throw Exception('too expensive');
  return 45;
}

Future<void> main() async {
  try {
    print(await price('rice'));
    print(await price('gold'));
    print('never printed');
  } on FormatException {
    print('strange number');
  } catch (e) {
    print('Oh no: $e');
  } finally {
    print('done');
  }
}`, { out: '45\nOh no: Exception: too expensive\ndone' }),
        table(['Word', 'Catches'], ['`on X`', 'only this kind'], ['`on X catch (e)`', 'only this kind, and you get to look at it'], ['`catch (e)`', 'everything that is left'], ['`finally`', 'runs in any case: put away the spinner']),
        careful('try only catches what you **await** in it. Without await, the error happens later, when your try is long gone, and it flies past it.'),
      ),
      pick('The button stays gray forever when there is no internet. What helps?', ['Switch it back on in `finally`', 'Another `await`', 'Wait longer', 'A second button'], 'finally runs after success and after an error. Otherwise you only clean up when everything was fine.', raw('dart', `loading = true;\nawait send();\nloading = false;`)),
      note(
        'Two pots at the same time',
        raw('dart', `Future<int> boil(int ms) async {
  await Future.delayed(Duration(milliseconds: ms));
  return ms;
}

Future<void> main() async {
  final clock = Stopwatch()..start();
  await boil(200);
  await boil(200);
  print(clock.elapsedMilliseconds ~/ 100);

  clock.reset();
  final (rice, egg) = await (boil(200), boil(150)).wait;
  print('$rice and $egg');
  print(clock.elapsedMilliseconds ~/ 100);
}`, { out: '4\n200 and 150\n2' }),
        timeline([['Rice', [[0, 2, '200', 'a']]], ['Egg', [[2, 4, '200', 'a']]], ['Rice', [[4.6, 6.6, '200', 'g']]], ['Egg', [[4.6, 6.1, '150', 'g']]]], 7, { cap: 'Blue: one after the other. Gold: together.', step: 100, left: 40 }),
        'For a whole list there is `await Future.wait([a(), b(), c()])`. Only do it if the one does not need the result of the other.',
      ),
      value('Profile 300 ms, friends 500 ms, news 200 ms. All three are loaded together. After how many milliseconds is the last one there?', 500, 'As long as the slowest. One after the other it would be 1,000, and your users would notice.'),
      note(
        'Not one answer, but many',
        'A Future gives you **one** value. Some things come again and again: the position from the GPS, messages, the seconds of a clock. That is a **Stream**.',
        raw('dart', `Stream<int> countdown(int from) async* {
  for (var i = from; i > 0; i--) {
    await Future.delayed(const Duration(milliseconds: 20));
    yield i;
  }
}

Future<void> main() async {
  await for (final n in countdown(3)) {
    print(n);
  }
  print('Tara!');
}`, { out: '3\n2\n1\nTara!' }),
        table(['', 'One', 'Many'], ['Now', 'int', 'List<int>'], ['Later', '**Future<int>**', '**Stream<int>**']),
        'With `yield` you send a value out. Instead of `await for` you can also write `countdown(3).listen((n) => …)`. Then you also have to cancel it one day. In the advanced subject you will use streams for live data.',
      ),
      sort('One value, or many?', { 'Future': ['Log in', 'Save a file', 'Ask “Really delete?”'], 'Stream': ['The position while you are riding', 'New messages in a chat', 'Whether there is internet right now'] }, 'Ask yourself: does this happen once, or does it go on?'),
      note(
        'If it is not waiting, but work',
        '`async` does not make anything faster. It only helps while **others** are working: the server, the disk. If your own code calculates for two seconds, the app stands still for two seconds, await or not.',
        'For that there are **isolates**: a second worker with a memory of its own.',
        raw('dart', `import 'dart:isolate';

int slowSum(int n) {
  var sum = 0;
  for (var i = 1; i <= n; i++) {
    sum += i;
  }
  return sum;
}

Future<void> main() async {
  final result = await Isolate.run(() => slowSum(1000000));
  print(result);
}`, { out: '500000500000' }),
        'Good for: a very large JSON file, making photos smaller, searching in 100,000 lines. Not worth it for 200 products. Starting the worker takes time, too.',
      ),
      pick('Sorting 500,000 lines takes one second, and the animation stutters. You put the sorting into an async function. What happens?', ['It still stutters', 'It is gone', 'It takes half the time', 'The sorting is skipped'], 'The work is still done by the same thread. Only an isolate takes it off its hands.'),
    ],
    ['Future: one value, later. Stream: many values, one after the other.', '`async` allows waiting, `await` waits. The app goes on drawing in the meantime.', '“Instance of Future” on the screen: an await is missing.', 'try only catches what is awaited. Clean up in finally.', 'Real work needs an isolate, not async.'],
    [waits, waits, pick('What does a function with `async` always give back?', ['A Future', 'Nothing', 'A Stream', 'A thread'], 'Also if you write return 5: outside, it is a Future<int>.'), pick('Which one is right?', ['`await` lets the rest of the app go on', '`await` stops the whole app', '`await` starts a thread', '`await` makes it faster'], 'Only this one function pauses.')],
  ),

  lesson(
    'What Flutter is, and the first app',
    'create a Flutter app, understand its files, and change it while it is running',
    [
      note(
        'Why this exists',
        'In Applications Development you built an app for Android, in Kotlin. For the iPhone you would have to write it a second time, in Swift. Two languages, two teams, and the bugs do not even match.',
        '**Flutter** comes from Google. You write the app once, in Dart, and get an app for Android **and** for iPhones. Also for the web and for desktops, but people take it because of the phones.',
        table(['', 'Two native apps', 'Flutter'], ['Code', 'Kotlin and Swift', 'Dart, once'], ['Looks', 'like the phone', 'the same on both'], ['Size', 'small', 'a few MB more'], ['Newest features of the phone', 'at once', 'a bit later'], ['Team', 'two', 'one']),
        'Others do similar things: React Native, Kotlin Multiplatform. And the app that you are holding in your hand is a web page in a case. That is possible, too.',
      ),
      note(
        'It draws everything itself',
        'Other tools ask the phone: please put a button there. Flutter does not ask. It gets an empty area from the phone, and paints every pixel itself. Like a game.',
        graph([['a', 'Your code\n---\nwidgets', 0.5, 0, 'gold'], ['b', 'Flutter\n---\nlayout, animation', 0.5, 1.3, 'blue'], ['c', 'Engine: Impeller\n---\npaints on the graphics chip', 0.5, 2.6], ['d', 'Android', 0, 3.9, 'plain'], ['e', 'iOS', 1, 3.9, 'plain']], [['a', 'b'], ['b', 'c'], ['c', 'd'], ['c', 'e']]),
        list('**Good**: it looks the same everywhere, also on a phone from 2018', '**Good**: everything can be animated', '**Bad**: if Android gets new buttons, yours stay as they are, until you update Flutter', 'For the camera or notifications it still has to ask the phone. For that there are **plugins**'),
      ),
      pick('Why does a Flutter button look the same on a Samsung and on an iPhone?', ['Flutter paints it itself', 'Both companies use the same buttons', 'It is a photo', 'Google controls both'], 'The phone only provides an empty area.'),
      note(
        'Installing',
        steps('Get Flutter from flutter.dev. The easiest way is the extension in VS Code: it asks whether it should fetch the SDK', 'Install Android Studio, because of the Android SDK. You have that already', 'Type `flutter doctor`. It tells you what is missing', 'Repair, ask the doctor again, until everything is green'),
        raw('txt', `$ flutter doctor
[✓] Flutter (Channel stable, 3.50.4)
[✓] Android toolchain
[✗] Xcode - develop for iOS and macOS
[✓] Chrome - develop for the web
[✓] Connected device (2 available)`),
        'The line with Xcode stays red on Windows and Linux. Apps for the iPhone can only be **built** on a Mac. Writing them works everywhere, and there are Macs for rent in the cloud.',
      ),
      note(
        'Create, and start',
        raw('txt', `$ flutter create jeep_app
$ cd jeep_app
$ flutter run`),
        'The name consists of small letters and underlines. After the first start, which takes a while, there is a counter on your phone. It is in every new project, and everybody deletes it.',
        table(['What lies there', 'What for'], ['`lib/main.dart`', 'here it begins. All of your code lives in `lib`'], ['`pubspec.yaml`', 'name, version, packages, pictures, fonts'], ['`test/`', 'tests'], ['`android/`, `ios/`', 'two real small projects around yours. Name, icon and permissions stand there'], ['`build/`', 'made by itself. Never into Git']),
      ),
      match('Where do you look?', { 'A picture is not found': 'the pubspec', 'The camera may not be used on Android': '`android/`', 'The first page is empty': '`lib/`', 'Something is wrong with the iPhone icon': '`ios/`' }, 'Everything about your app is in lib. Everything about the phone is outside.'),
      note(
        'The smallest app',
        raw('dart', `import 'package:material_ui/material_ui.dart';

void main() {
  runApp(const JeepApp());
}

class JeepApp extends StatelessWidget {
  const JeepApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Jeep',
      theme: ThemeData(
        colorScheme: .fromSeed(seedColor: Colors.indigo),
      ),
      home: Scaffold(
        appBar: AppBar(title: const Text('Para po!')),
        body: const Center(child: Text('Where to?')),
      ),
    );
  }
}`, { file: 'lib/main.dart' }),
        phone(bar('Para po!'), tx('Where to?', 'mid')),
        table(['Piece', 'Does'], ['`runApp`', 'takes your widget and puts it onto the screen'], ['`MaterialApp`', 'the frame of the whole app: theme, pages, title'], ['`Scaffold`', 'the frame of **one** page: bar at the top, content, round button, bar at the bottom'], ['`build`', 'says what this widget looks like']),
      ),
      fillraw('The first lines of every app.', 'dart', `void main() {
  [[runApp|print|build]](const MyApp());
}

class MyApp extends [[StatelessWidget|MaterialApp|Widget]] {
  const MyApp({super.key});

  @override
  Widget [[build|draw|main]](BuildContext context) {
    return const MaterialApp(home: Scaffold(body: Text('Hi')));
  }
}`, 'main starts, runApp takes over, and build says what there is to see.', { style: true }),
      note(
        'The recipe: pubspec.yaml',
        raw('yaml', `name: jeep_app
version: 1.0.0+1

environment:
  sdk: ^3.14.0

dependencies:
  flutter:
    sdk: flutter
  material_ui: ^1.14.0

flutter:
  uses-material-design: true
  assets:
    - assets/images/`),
        'New packages come from **pub.dev**. You type `flutter pub add provider`, and the line writes itself. `^1.14.0` means: this version or a newer one, but not 2.0.0, because there something could be broken.',
        careful('In YAML, the spaces at the beginning count. Two spaces, never a tab. Half of all “picture not found” is a line that stands one step too far to the right.'),
      ),
      pick('`provider: ^6.1.5` stands in the file. Which version could you get?', ['6.4.0', '7.0.0', '6.0.9', '5.9.9'], 'At least 6.1.5, and below 7. The first number only grows if something old no longer works.'),
      note(
        'A warning about old tutorials',
        'Flutter changes. In most tutorials the first line looks like this:',
        raw('txt', `import 'package:flutter/material.dart';`),
        'For ten years that was right. In 2026, the buttons, cards and bars moved into a package of their own, `material_ui`, so that they can be updated without the whole of Flutter. The old line still works for a while, with a warning. The content is the same.',
        list('Old: `import \'package:flutter/material.dart\';`', 'New: `flutter pub add material_ui`, and `import \'package:material_ui/material_ui.dart\';`', '`dart fix --apply` repairs most of the old things by itself', 'And if in a tutorial `MainAxisAlignment.center` stands where you see only `.center` here: both are right, one is shorter'),
      ),
      note(
        'The best thing: hot reload',
        'In Android you waited for Gradle after every change. Here you save, and half a second later the change is on the phone. And the app is **still where it was**: the same page, the same numbers.',
        hot,
        table(['Key', 'Does'], ['**r**', 'hot reload: new code, the numbers stay'], ['**R**', 'hot restart: new code, from the beginning'], ['**q**', 'the end']),
        'In VS Code and Android Studio, saving is enough. A new package or a change in `android/` needs a real new start.',
      ),
      pick('You have changed the color of a button, and saved. You are on the third page, with a half-filled form. What happens?', ['The color changes, the form stays filled', 'The app starts from the beginning', 'Nothing, you have to build it anew', 'The form is empty, but you stay on the page'], 'That is hot reload. It is the reason why people stay with Flutter.'),
      pick('You have changed the start value `int count = 0;` to `5`, and saved. The screen still shows the old number. Why?', ['The number is already there, and hot reload keeps it. Press R', 'Dart has a mistake', 'The file was not saved', 'Numbers cannot be changed'], 'Start values are only used at the start. For that you need the hot restart.'),
    ],
    ['One code in Dart, apps for Android and iPhone. Flutter paints everything itself.', '`flutter doctor`, `flutter create`, `flutter run`.', '`lib/` is your code, `pubspec.yaml` the recipe.', 'runApp, MaterialApp, Scaffold: the app, its frame, one page.', 'r keeps the numbers, R starts anew.'],
    [
      pick('Where do you enter a new package?', ['pubspec.yaml', 'main.dart', 'build/', 'AndroidManifest.xml'], 'Or let `flutter pub add` do it.'),
      pick('What is a Scaffold?', ['The frame of one page', 'The whole app', 'A list', 'A test'], 'appBar, body, floatingActionButton, bottomNavigationBar.'),
      pick('What do you need in order to build an app for the iPhone?', ['A Mac, your own or a rented one', 'Only an iPhone', 'Android Studio', 'Nothing special'], 'Apple only lets its own tools do that.'),
    ],
  ),

  lesson(
    'Widgets, all the way down',
    'put widgets into widgets, and make your own out of them',
    [
      note(
        'Everything is a widget',
        'A text is a widget. A button is one. Good, you expected that. But: the **space** around a text is one, too. Putting something into the middle is one. The whole app is one. You do not set the properties of a thing. You wrap it into another widget.',
        raw('dart', `Center(
  child: Padding(
    padding: const .all(16),
    child: Text(
      'Where to?',
      style: const TextStyle(fontSize: 24),
    ),
  ),
)`),
        graph([['c', 'Center', 0, 0, 'blue'], ['p', 'Padding', 0, 1, 'blue'], ['t', 'Text', 0, 2, 'gold']], [['c', 'p', 'child'], ['p', 't', 'child']]),
        'That is called the **widget tree**. One child is called `child`, several are called `children`. Read from the outside to the inside: in the middle, with space around it, a text.',
      ),
      note(
        'The ones you need every day',
        table(['Widget', 'What for'], ['`Text`', 'text'], ['`Icon(Icons.home)`', 'over 2,000 icons are included'], ['`Image.asset(…)`', 'a picture from your app'], ['`FilledButton`, `TextButton`', 'buttons, important and less important'], ['`Row`, `Column`', 'next to each other, below each other'], ['`Padding`', 'space around something'], ['`SizedBox`', 'a fixed size. Without a child: a gap'], ['`Center`, `Align`', 'where it lies'], ['`Container`', 'the box for everything: color, border, corners, size'], ['`Card`', 'a surface with a light shadow']),
        raw('dart', `Column(
  children: [
    const Icon(Icons.directions_bus, size: 48),
    const SizedBox(height: 8),
    const Text('Cubao to Antipolo'),
    FilledButton(
      onPressed: () => print('Para!'),
      child: const Text('Get off'),
    ),
  ],
)`),
        phone(bar('Jeep'), icon('bus', 'big mid'), tx('Cubao to Antipolo', 'mid'), across('mid', btn('Get off'))),
      ),
      match('Which one do you take?', { 'A gap of 12 between two texts': 'SizedBox(height: 12)', 'Space around a card': 'Padding', 'A round blue area with a number in it': 'Container', 'Three things below each other': 'Column', 'Put one thing in the middle': 'Center' }, 'There is hardly ever only one way. Take the simplest that does it.'),
      note(
        'The box that can do everything',
        raw('dart', `Container(
  width: 180,
  margin: const .all(12),
  padding: const .symmetric(horizontal: 16, vertical: 10),
  decoration: BoxDecoration(
    color: Colors.amber,
    borderRadius: .circular(12),
    border: .all(color: Colors.brown, width: 2),
  ),
  child: const Text('EDSA'),
)`),
        'From the outside to the inside: `margin` is the space around the box, then comes the box itself with color and border, `padding` is the space inside, then the child. Like in CSS, and the names are nearly the same.',
        careful('Either `color:` directly in the Container, **or** a `decoration`. Both together, and Flutter stops with a red screen. The color then belongs **into** the BoxDecoration.'),
      ),
      fillraw('A round sign with a number in it.', 'dart', `Container(
  width: 48,
  height: 48,
  [[alignment|center|align]]: .center,
  [[decoration|style|color]]: const BoxDecoration(
    color: Colors.indigo,
    shape: .circle,
  ),
  [[child|children|body]]: const Text('7'),
)`, 'One child, so child. The round shape needs a decoration, and the color stands in there.'),
      note(
        'Make your own',
        'If the same thing appears twice, or if a build method no longer fits onto your screen, make a widget out of it:',
        raw('dart', `class FareCard extends StatelessWidget {
  const FareCard({super.key, required this.route, required this.fare});

  final String route;
  final int fare;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const .all(12),
        child: Row(
          mainAxisAlignment: .spaceBetween,
          children: [
            Text(route),
            Text('₱$fare'),
          ],
        ),
      ),
    );
  }
}`),
        'And then you use it like any other:',
        raw('dart', `const Column(
  children: [
    FareCard(route: 'Cubao', fare: 25),
    FareCard(route: 'Quiapo', fare: 13),
  ],
)`),
        phone(bar('Fares'), card(across('between', tx('Cubao'), tx('₱25'))), card(across('between', tx('Quiapo'), tx('₱13')))),
        list('It `extends StatelessWidget`', 'What it needs comes in through the constructor, into fields that are `final`', '`build` gives back what it consists of', '`super.key` you write along and forget. In the class about lists you will know why'),
      ),
      fillraw('A widget that greets somebody.', 'dart', `class Hello extends StatelessWidget {
  const Hello({super.key, [[required this.name|name|final name]]});

  [[final String|var|const String]] name;

  @override
  Widget build(BuildContext context) => [[Text('Hi, $name!')|print('Hi, $name!')|'Hi, $name!']];
}`, 'Everything in a StatelessWidget is final. And build has to give back a widget, not a text.'),
      note(
        'A widget is not the thing',
        'Now it gets a bit philosophical, but it explains a lot. The widget is not what you see. It is a **piece of paper** on which stands how it should look. Flutter reads the paper and builds the thing.',
        graph([['w', 'Widget\n---\nthe plan. Cheap,\nthrown away often', 0, 0, 'gold'], ['e', 'Element\n---\nthe place in the tree.\nIt stays', 0, 1.7, 'blue'], ['r', 'RenderObject\n---\nmeasures and paints.\nExpensive', 0, 3.4]], [['w', 'e', 'compare'], ['e', 'r', 'only what differs']]),
        'If something changes, you write a **new paper**. Flutter compares it with the old one and only repaints what is different. So you never say “make this text red”. You say what the page looks like now.',
        key('build runs often, sometimes 60 times per second. So: no loading in it, no saving, no counting up. Only describe.'),
      ),
      pick('Which line has no business in a build method?', ['`final data = await loadFromServer();`', '`final total = price * 2;`', '`return Text(name);`', '`if (items.isEmpty) return const Text(\'Empty\');`'], 'build cannot wait at all, and it would load again with every picture. Calculating small things is fine.'),
      note(
        'const, now for real',
        'What is `const` is made **once**, when building the app. If Flutter comes to a place where the same const widget stands as before, it knows: it is the very same paper. Nothing to compare, go on.',
        raw('dart', `Column(
  children: [
    const Text('Passengers'),
    Text('$count'),
    const Icon(Icons.person),
  ],
)`),
        'The second one cannot be const: `count` is only known while the app is running. You do not have to think about it much. The editor underlines it in blue: “Use const”. `dart fix --apply` does it for the whole project.',
      ),
      sort('Can this be const?', { 'Yes': ["`Text('Hello')`", '`SizedBox(height: 8)`', '`Icon(Icons.add, size: 32)`'], 'No': ['`Text(user.name)`', '`Text(DateTime.now().toString())`', '`FilledButton(onPressed: () => save(), child: …)`'] }, 'Everything in it must be known when the app is built. A function that you write on the spot is not.'),
      note(
        'A function, or a class?',
        'You can also put a part of the page into a function: `Widget _header() => Row(…)`. That works. But a class of its own is better:',
        table(['', 'Function `_header()`', 'Class `Header`'], ['Can be const', 'no', 'yes'], ['Is built anew', 'always, together with the page', 'only if it has to be'], ['In another file', 'awkward', 'simple'], ['In the inspector', 'invisible', 'has a name']),
        'Rule of thumb: three lines may be a function. Everything else becomes a class. In VS Code you do not even type it: right click on a widget, **Refactor**, **Extract Widget**.',
      ),
      note(
        'Text with a style',
        raw('dart', `Column(
  children: [
    const Text('Next stop'),
    Text(
      'Marikina',
      style: Theme.of(context).textTheme.headlineMedium,
    ),
    const Text(
      'A very long name that does not fit into one line',
      maxLines: 1,
      overflow: .ellipsis,
      style: TextStyle(color: Colors.grey, fontSize: 13),
    ),
  ],
)`),
        phone(bar('Trip'), tx('Next stop'), tx('Marikina', 'big'), tx('A very long name that do…', 'small gray')),
        '`Theme.of(context)` asks the tree above: which theme do we have? Better than numbers that you have made up yourself. If you change the theme later, everything follows. `context` is the place where your widget hangs in the tree. That is why you can ask from there.',
      ),
      order('From the outside to the inside: a card in the middle of the page, with space in it, and a text.', ['Center', 'Card', 'Padding', 'Text'], 'If the padding were outside of the card, the space would be around the card, and the text would stick to its edge.'),
      pick('Your page has 14 closing brackets at the end, one below the other. What do you do?', ['Make widgets of their own out of the parts', 'Write everything into one line', 'Leave out the indenting', 'Take fewer brackets'], 'That is the famous pyramid. Also put a comma after the last parameter: then the editor breaks the lines nicely.'),
      pick('What is `context`, roughly?', ['The place of this widget in the tree', 'The text on the page', 'The whole app', 'The phone'], 'From there you can ask upwards: Theme.of(context), Navigator.of(context), MediaQuery.sizeOf(context).'),
    ],
    ['Everything is a widget: also space, also the middle.', 'One child: `child`. Several: `children`.', 'Your own widget: StatelessWidget, final fields, a const constructor, build.', 'A widget is only a plan. build runs often, so only describe in it.', 'const widgets are skipped when comparing.'],
    [
      pick('Why should nothing be loaded in `build`?', ['It runs again and again, whenever Flutter likes', 'It is too short', 'It has no internet', 'It only runs once'], 'Keyboard opens, phone turns, animation runs: build. Every time.'),
      pick('A Container has `color: Colors.red` and a `decoration`. What happens?', ['An error on the screen', 'The color wins', 'The decoration wins', 'Both are mixed'], 'Put the color into the BoxDecoration.'),
      pick('What does `SizedBox(height: 16)` without a child do?', ['A gap', 'Nothing', 'An error', 'An empty card'], 'The simplest way to get space between two things. In Row and Column there is also `spacing: 16`.'),
    ],
  ),
];
