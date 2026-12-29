/** Mobile Programming, third part: shared state, looks, movement, and order in the project. */
import { across, bar, btn, icon, phone, phones, tx } from './phone.ts';
import { implicit, provide, scheme } from './toys/flu.ts';
import { careful, fillraw, graph, int, key, lab, lesson, list, match, note, one, order, pick, prints, raw, sort, steps, table, value, type Maker } from './types.ts';

const half: Maker = (r) => {
  const [from, step] = [int(r, 0, 4) * 10, int(r, 2, 6) * 10];
  const part = one(r, [1, 2, 3]);
  const ms = one(r, [200, 400, 800]);
  return value(
    `A controller runs for ${ms} ms, without a curve. A \`Tween(begin: ${from}, end: ${from + step * 4})\` hangs on it. Which value does it have after ${(ms * part) / 4} ms?`,
    from + step * part,
    `${(ms * part) / 4} of ${ms} ms is ${['a quarter', 'half', 'three quarters'][part - 1]} of the way from ${from} to ${from + step * 4}.`,
  );
};
const photo: Maker = (r) => {
  const w = int(r, 2, 8) * 500;
  const h = (w * 3) / 4;
  return value(`A photo has ${w.toLocaleString('en-US')} × ${h.toLocaleString('en-US')} pixels. Every pixel takes 4 bytes in the memory. How many MB is that? (1 MB = 1,000,000 bytes)`, (w * h * 4) / 1e6, 'Width times height times 4. How small the JPG on the disk is does not matter.');
};
const rings: Maker = (r) => {
  const n = int(r, 1, 4);
  const add = r() < 0.5;
  return pick(
    `${n} ${n === 1 ? 'widget watches' : 'widgets watch'} the cart with \`context.watch<Cart>()\`. One button uses \`context.read<Cart>()\`. The cart ${add ? 'changes and calls notifyListeners()' : 'changes, but notifyListeners() was forgotten'}. How many of them are built anew?`,
    [add ? String(n) : '0', add ? String(n + 1) : String(n), add ? '0' : String(n + 1), 'The whole app'],
    add ? 'Everybody who watches. Whoever only reads once is left alone.' : 'Nobody rang the bell. The value is new, and all the screens show the old one.',
  );
};

export const MO1C = [
  lesson(
    'Provider: state that many pages share',
    'put a value where every page can reach it, without passing it through five hands',
    [
      note(
        'The number that travels through five hands',
        'A small shop app. The icon at the top shows how many things are in the cart. The menu puts things into it. The checkout adds up. Three pages, one cart. With what you know so far, it would live at the very top, and would be handed down, through everything in between:',
        graph([['a', 'ShopApp\n---\ncart', 0.5, 0, 'blue'], ['h', 'Home', 0.5, 1.4], ['m', 'MenuPage', 0, 2.5], ['c', 'Checkout', 1, 2.5, 'gold'], ['d', 'DishCard', 0, 3.6], ['b', 'AddButton', 0, 4.7, 'gold']], [['a', 'h', 'cart'], ['h', 'm', 'cart'], ['h', 'c', 'cart'], ['m', 'd', 'cart'], ['d', 'b', 'cart']]),
        'Home, MenuPage and DishCard do not need the cart at all. They only pass it on. If you want to add something, you change five files.',
        'You already know the way out. `Theme.of(context)` works from everywhere, and nobody has ever handed you a theme. So the same with the cart: hang it up at the top, and whoever needs it **asks** for it.',
      ),
      note(
        'A thing that can ring a bell',
        raw('dart', `class Cart extends ChangeNotifier {
  final List<Product> _items = [];

  List<Product> get items => List.unmodifiable(_items);
  int get total => _items.fold(0, (sum, p) => sum + p.price);

  void add(Product p) {
    _items.add(p);
    notifyListeners();
  }

  void clear() {
    _items.clear();
    notifyListeners();
  }
}`),
        'That is a normal class with your rules in it. No widget, no context, no color. Only two things are new: **ChangeNotifier**, and **notifyListeners()**. The second one means: “I have changed. Whoever cares, have a look.”',
        'The list itself is private, and outside you only hand out a copy that cannot be changed. So nobody can put something in without the bell ringing.',
      ),
      note(
        'What is behind it',
        'No magic. You could write it yourself in twenty lines:',
        raw('dart', `class Bell {
  final _ears = <void Function()>[];

  void addListener(void Function() ear) => _ears.add(ear);

  void notifyListeners() {
    for (final ear in _ears) {
      ear();
    }
  }
}

class Cart extends Bell {
  int count = 0;

  void add() {
    count++;
    notifyListeners();
  }
}

void main() {
  final cart = Cart();
  cart.addListener(() => print('badge: \${cart.count}'));
  cart.addListener(() => print('total: \${cart.count * 85}'));
  cart.add();
  cart.add();
}`, { out: 'badge: 1\ntotal: 85\nbadge: 2\ntotal: 170' }),
        'The thing that changes does not know who is listening. It only has a list of functions. This pattern is called **Observer**, and you will meet it in every language.',
      ),
      fillraw('A setting: big letters, on or off.', 'dart', `class Settings extends [[ChangeNotifier|StatelessWidget|State]] {
  bool big = false;

  void toggle() {
    big = !big;
    [[notifyListeners|setState|build]]();
  }
}`, 'setState only exists in a State. Here nobody knows about widgets, so there is only the bell.'),
      note(
        'Hang it up at the top',
        'Type `flutter pub add provider`. Then, in main:',
        raw('dart', `void main() {
  runApp(
    ChangeNotifierProvider(
      create: (context) => Cart(),
      child: const ShopApp(),
    ),
  );
}`),
        'The provider creates the cart, keeps it, and throws it away at the end. If there are several, put them into a list:',
        raw('dart', `MultiProvider(
  providers: [
    ChangeNotifierProvider(create: (context) => Cart()),
    ChangeNotifierProvider(create: (context) => Settings()),
  ],
  child: const ShopApp(),
)`),
      ),
      note(
        'Three ways to ask',
        provide,
        table(['Call', 'Means'], ['`context.watch<Cart>()`', 'give it to me, and build me anew whenever it rings'], ['`context.select((Cart c) => c.name)`', 'only if **this** value is another one'], ['`context.read<Cart>()`', 'give it to me once. For buttons']),
        raw('dart', `class CartBadge extends StatelessWidget {
  const CartBadge({super.key});

  @override
  Widget build(BuildContext context) {
    final count = context.watch<Cart>().items.length;
    return Badge(
      label: Text('$count'),
      child: const Icon(Icons.shopping_cart),
    );
  }
}`),
        key('In build: watch. In onPressed: read. That is the whole rule.'),
      ),
      fillraw('The total, and the button that empties the cart.', 'dart', `Column(
  children: [
    Text('₱\${context.[[watch<Cart>()|read<Cart>()|Cart()]].total}'),
    TextButton(
      onPressed: () => context.[[read<Cart>()|watch<Cart>()|Cart()]].clear(),
      child: const Text('Empty it'),
    ),
  ],
)`, 'The text has to follow every change. The button only needs the cart at the moment when somebody presses it. With watch in there, provider stops with an error.', { style: true }),
      sort('watch or read?', { 'watch': ['The number on the icon', 'The list of what is in the cart', 'Whether the order button is gray'], 'read': ['Adding when tapping', 'Emptying it after paying', 'Starting to load in initState'] }, 'Does it have to be drawn differently when something changes? Then watch.'),
      note(
        'The four classic mistakes',
        table(['What you see', 'What it is'], ['The value is right, the screen is old', '`notifyListeners()` forgotten'], ['“Tried to listen to a value from outside of the widget tree”', '`watch` in onPressed. Take read'], ['`ProviderNotFoundException`', 'the provider does not hang **above** this place'], ['The cart is empty again after every tap', '`Cart()` is created in build, not in `create`']),
        'The third one costs everybody an evening. Pages that you open with push do **not** hang below the page that opened them. They hang next to it, below MaterialApp:',
        graph([['p', 'Provider', 0.5, 0, 'gold'], ['m', 'MaterialApp', 0.5, 1.1, 'blue'], ['h', 'Home', 0, 2.2], ['c', 'Checkout\n(pushed)', 1, 2.2]], [['p', 'm'], ['m', 'h'], ['m', 'c']]),
        'So everything that several pages need has to hang above MaterialApp.',
      ),
      pick('The provider stands in the body of `Home`. The menu there works. On the pushed page `Checkout` you get a ProviderNotFoundException. Why?', ['Checkout hangs next to Home, not below it', 'The cart is empty', 'You need read instead of watch', 'Checkout has no Scaffold'], 'It asks upwards: MaterialApp, then nothing. The provider in Home is on another branch.'),
      note(
        'Where does a value live?',
        table(['Who needs it?', 'Then it lives'], ['Only one widget', 'right there, with setState'], ['Two neighbors', 'in their common parent'], ['Several pages', 'in a provider above MaterialApp'], ['Also tomorrow', 'in a provider, and saved on the phone']),
        'Read from the top, and take the first line that fits.',
        'Beginners put everything into providers, because it is so practical. Then every half-typed letter rings a bell through the whole house. What belongs to one field stays in that field.',
      ),
      match('Where does it live?', { 'Whether this one card is unfolded': 'setState in the card', 'Who is logged in': 'Provider above MaterialApp', 'The quantity, for a picker and the total next to it': 'State of the page above both', 'The favorite color, also tomorrow': 'Provider, and saved on the phone' }, 'As far down as possible, as high up as necessary.'),
      note(
        'Others do it differently',
        'You will hear of **Riverpod**, **Bloc**, signals and a dozen others. People argue about them as they do about adobo. All of them answer the same three questions: Where does the value live? Who hears when it changes? How may it be changed?',
        'provider is small, old, and good enough for most apps. Once you have understood it, you can read the others within a day. We come back to it in the advanced subject, when the app gets big.',
      ),
    ],
    ['Hang shared things up at the top, and ask for them from below.', 'ChangeNotifier holds the values, notifyListeners() rings.', 'watch in build, read in onPressed, select for a single value.', 'The provider has to hang above everybody who asks, so above MaterialApp.', 'As far down as possible, as high up as necessary.'],
    [rings, rings, pick('What does `notifyListeners()` do?', ['It tells everybody who watches that something has changed', 'It sends a notification to the phone', 'It saves the data', 'It restarts the app'], 'Nothing else. Without it, all screens stay as they are.'), pick('Why should the list in the cart be private?', ['Otherwise somebody changes it without the bell ringing', 'Private lists are faster', 'Because of the law', 'ChangeNotifier demands it'], 'One door in, and at this door hangs the bell.')],
  ),

  lab(
    'The counter for the barker',
    'An app for a jeepney terminal: who is sitting in it, and how much money must be in the box.',
    note(
      'The task',
      'At the terminal, a barker shouts the route and fills the jeep. He wants to tap instead of counting on his fingers. There are 16 seats. Students and seniors pay 20% less. And because his thumb is broad, there has to be an “Undo”.',
      phone(bar('Cubao – Antipolo', '↶'), tx('7 of 16', 'big mid'), tx('₱103', 'big mid'), btn('Regular ₱16', 'wide'), btn('Student ₱13', 'wide line'), btn('Senior ₱13', 'wide line')),
      'We build it from the inside to the outside: first the rules, without a phone. Then the bell. Then the page.',
    ),
    fillraw('Three kinds of passengers. Each knows its name, and what part of the fare it pays.', 'dart', `enum Rider {
  regular('Regular', 1.0),
  student('Student', 0.8),
  senior('Senior', 0.8);

  const [[Rider|enum|Seat]](this.label, this.share);
  final String label;
  final double share;

  int fare(int base) => (base * share).[[round|floor|abs]]();
}

void main() {
  for (final r in Rider.[[values|all|list]]) {
    print('\${r.label}: \${r.fare(16)}');
  }
}`, 'The constructor is called like the enum. And 12.80 is rounded to 13, not cut off to 12.', { out: 'Regular: 16\nStudent: 13\nSenior: 13' }),
    fillraw('The jeep: nobody gets in when it is full, and the last tap can be undone.', 'dart', `class Jeep {
  static const seats = 16;
  final List<int> _fares = [];

  int get riders => _fares.length;
  int get money => _fares.fold(0, (sum, f) => sum + f);
  bool get full => riders [[>=|<|!=]] seats;

  void add(int fare) {
    if (full) return;
    _fares.add(fare);
  }

  void undo() {
    if (_fares.isNotEmpty) _fares.[[removeLast|clear|toList]]();
  }
}

void main() {
  final jeep = Jeep()
    ..add(16)
    ..add(13)
    ..add(16)
    ..undo();
  print('\${jeep.riders} riders, ₱\${jeep.money}');
  for (var i = 0; i < 20; i++) {
    jeep.add(16);
  }
  print(jeep.riders);
}`, 'Only the list is remembered. Riders and money are calculated from it, so they always fit together, also after an undo.', { out: '2 riders, ₱29\n16' }),
    prints('dart', `final fares = [16, 13, 16];
final last = fares.removeLast();
print(fares.length);
print(last + fares.first);`, '2\n32', ['3\n32', '2\n29', '3\n29'], 'removeLast takes the last one out of the list and gives it to you. So you could also say in the message who got off.'),
    fillraw('Now the same class for the app: it rings when something changes.', 'dart', `class Jeep [[extends ChangeNotifier|extends StatelessWidget|with Widget]] {
  static const seats = 16;
  final List<int> _fares = [];

  int get riders => _fares.length;
  int get money => _fares.fold(0, (sum, f) => sum + f);
  bool get full => riders >= seats;

  void add(int fare) {
    if (full) return;
    _fares.add(fare);
    [[notifyListeners|setState|print]]();
  }

  void undo() {
    if (_fares.isEmpty) return;
    _fares.removeLast();
    notifyListeners();
  }
}`, 'Two lines more, and everything that you have tested before still holds.', { style: true }),
    fillraw('Hang it up, so that every page can reach it.', 'dart', `void main() {
  runApp(
    [[ChangeNotifierProvider|MaterialApp|Scaffold]](
      [[create|value|build]]: (context) => Jeep(),
      child: const BarkerApp(),
    ),
  );
}`, 'Above everything else. create runs once.', { style: true }),
    fillraw('The two numbers in the middle.', 'dart', `class Numbers extends StatelessWidget {
  const Numbers({super.key});

  @override
  Widget build(BuildContext context) {
    final jeep = context.[[watch|read|find]]<Jeep>();
    final big = Theme.of(context).textTheme.displaySmall;
    return Column(
      children: [
        Text('\${jeep.riders} of \${Jeep.seats}', style: big),
        Text('₱\${jeep.[[money|total|_fares]]}', style: big),
      ],
    );
  }
}`, 'They must follow every tap, so watch.', { style: true }),
    fillraw('One button for every kind of passenger. All of them gray when the jeep is full.', 'dart', `class Buttons extends StatelessWidget {
  const Buttons({super.key});

  @override
  Widget build(BuildContext context) {
    final full = context.select((Jeep j) => j.full);
    return Column(
      children: [
        [[for|if|while]] (final r in Rider.values)
          FilledButton(
            onPressed: full
                ? [[null|false|0]]
                : () => context.[[read|watch|select]]<Jeep>().add(r.fare(16)),
            child: Text('\${r.label} ₱\${r.fare(16)}'),
          ),
      ],
    );
  }
}`, 'With select, the buttons are only built anew at the moment when the jeep gets full, not with every passenger. And if the government invents a fourth discount, you add one line to the enum.', { style: true }),
    order('Somebody taps “Student”. What happens?', ['onPressed is called', 'read finds the jeep above the app', 'add puts 13 into the list', 'notifyListeners rings', 'The two numbers are built anew', 'The new picture is painted'], 'If something does not work, walk along this chain and look where it stops.'),
    pick('He turns the phone. Then he closes the app and opens it again. What is left?', ['After turning everything, after closing nothing', 'Always everything', 'Never anything', 'After turning nothing, after closing everything'], 'The jeep hangs above the app, so turning does not hurt it. But it only lives in the memory. Saving comes in the last class.'),
  ),

  lesson(
    'Themes, pictures and fonts',
    'give the app one look, by day and by night, and put pictures into it that do not eat the memory',
    [
      note(
        'One color, and the rest follows',
        'Do not pick twenty colors. Pick **one**, and let Flutter calculate a whole family that fits together and can be read:',
        scheme,
        raw('dart', `MaterialApp(
  theme: ThemeData(
    colorScheme: .fromSeed(seedColor: Colors.teal),
  ),
  darkTheme: ThemeData(
    colorScheme: .fromSeed(
      seedColor: Colors.teal,
      brightness: .dark,
    ),
  ),
  themeMode: .system,
  home: const Home(),
)`),
        '`themeMode: .system` follows the phone. With `.light` or `.dark` you decide it yourself, for example with a switch in the settings.',
      ),
      note(
        'Colors have jobs, not names',
        'In your pages you never write `Colors.teal`. You ask for the **role**:',
        raw('dart', `class Total extends StatelessWidget {
  const Total({super.key, required this.pesos});

  final int pesos;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    return ColoredBox(
      color: colors.primaryContainer,
      child: Text(
        '₱$pesos',
        style: TextStyle(color: colors.onPrimaryContainer),
      ),
    );
  }
}`),
        table(['Role', 'For'], ['`primary`', 'the most important button'], ['`primaryContainer`', 'larger areas that should stand out'], ['`secondaryContainer`', 'quieter: chips, the chosen tab'], ['`surface`', 'the background of pages'], ['`error`', 'mistakes, deleting'], ['`outline`', 'borders'], ['`on…`', 'what is written **on** it']),
        key('On `primary` you write with `onPrimary`, on `surface` with `onSurface`. Then it can always be read, also at night.'),
      ),
      fillraw('A warning that can be read by day and by night.', 'dart', `Container(
  color: colors.[[errorContainer|error|surface]],
  child: Text(
    'The last trip was at 9 PM.',
    style: TextStyle(color: colors.[[onErrorContainer|errorContainer|onPrimary]]),
  ),
)`, 'The pair belongs together: X and onX. errorContainer is the quiet variant for a whole area.', { style: true }),
      pick('The text is black, `Colors.black`. In the light theme it looks fine. And at night?', ['Black on nearly black', 'It turns white by itself', 'It turns gray', 'The app crashes'], 'A fixed color stays fixed. This is the most frequent bug of a dark theme. So switch it on early, not on the last evening.'),
      note(
        'Text has sizes with names',
        table(['Name', 'For'], ['`displayMedium`', 'one big number'], ['`headlineSmall`', 'a heading'], ['`titleMedium`', 'the title of a card'], ['`bodyMedium`', 'normal text'], ['`labelLarge`', 'text on buttons']),
        raw('dart', `Text(
  'Sinigang na baboy',
  style: Theme.of(context).textTheme.titleMedium?.copyWith(
    fontWeight: .bold,
  ),
)`),
        '`copyWith` takes over everything and only changes what you name. You know the idea from data classes.',
        'Many people set larger letters in their phone, up to twice as large. Flutter follows that. So do not give a box with text a fixed `height`, or the lower half of the letters is gone. Try it out once in the settings of your own phone.',
      ),
      note(
        'Change all the buttons at once',
        raw('dart', `ThemeData(
  colorScheme: .fromSeed(seedColor: Colors.teal),
  filledButtonTheme: FilledButtonThemeData(
    style: FilledButton.styleFrom(
      minimumSize: const Size(120, 48),
      shape: RoundedRectangleBorder(borderRadius: .circular(12)),
    ),
  ),
  cardTheme: const CardThemeData(elevation: 0),
  inputDecorationTheme: const InputDecorationThemeData(
    border: OutlineInputBorder(),
  ),
)`),
        'There is such a theme for nearly every widget. If you write the same `style:` for the third time, it belongs in here.',
      ),
      note(
        'Pictures from your own app',
        steps('Put them into a folder of your project: `assets/images/`', 'Tell pubspec.yaml about the folder', 'Use them with their full path'),
        raw('yaml', `flutter:
  assets:
    - assets/images/`),
        raw('dart', `Image.asset(
  'assets/images/jeep.webp',
  width: 160,
  fit: .cover,
  semanticLabel: 'A red jeepney',
)`),
        'Phones have screens of different fineness. If you put larger versions into `assets/images/2.0x/` and `3.0x/`, with the same names, Flutter takes the right one. In the code nothing changes.',
        table(['fit', 'Does'], ['`.cover`', 'fills the box, cuts something off'], ['`.contain`', 'shows everything, leaves edges'], ['`.fill`', 'stretches it. People get thin or wide']),
      ),
      fillraw('Tell Flutter about the pictures.', 'yaml', `flutter:
  uses-material-design: true
  [[assets|images|files]]:
    - assets/images[[/|/*|]]`, 'With the slash at the end, the whole folder is meant. Folders inside of it need a line of their own.', { file: 'pubspec.yaml', style: true }),
      note(
        'How large is a photo?',
        'On the disk, a photo from your phone has 3 MB, because JPG packs it. To show it, it has to be **unpacked**: 4 bytes for every pixel. 4,000 × 3,000 pixels are 48 MB. Ten of them in a list, and the app is closed by the phone.',
        raw('dart', `Image.network(
  dish.photo,
  width: 120,
  cacheWidth: 360,
  errorBuilder: (context, error, stack) =>
      const Icon(Icons.broken_image),
)`),
        '`cacheWidth: 360` unpacks it at a small size right away. That makes 48 MB into less than half of one. 360, because the box is 120 wide and good screens have three pixels for every point.',
        '`errorBuilder` says what is shown if the picture does not come. Without it, your users see nothing at all: an empty place, and no idea why.',
      ),
      value('A photo of 2,000 × 1,500 pixels, shown without cacheWidth. How many MB does it take in the memory? 4 bytes per pixel, 1 MB = 1,000,000 bytes.', 12, '2,000 × 1,500 × 4 = 12,000,000. That the file only has 600 KB does not help.'),
      note(
        'A font of your own',
        raw('yaml', `flutter:
  fonts:
    - family: Jeepney
      fonts:
        - asset: assets/fonts/Jeepney-Regular.ttf
        - asset: assets/fonts/Jeepney-Bold.ttf
          weight: 700`),
        raw('dart', `ThemeData(
  fontFamily: 'Jeepney',
  colorScheme: .fromSeed(seedColor: Colors.teal),
)`),
        list('Check whether it has a **₱**. Many beautiful fonts do not, and then the sign comes from another font and looks strange', 'Also ñ, and for Baybayin a font of its own', 'Read the license. “Free” often means: free for your birthday card. Fonts under the **Open Font License** may go into apps', 'The package google_fonts loads fonts from the internet. For an app that works offline, put them into the assets yourself'),
      ),
      note(
        'Money and dates',
        'Do not build “Dec 28, 2026” by hand. Others have thought about it longer. `flutter pub add intl`:',
        raw('dart', `import 'package:intl/intl.dart';

final money = NumberFormat.currency(locale: 'en_PH', symbol: '₱');
final day = DateFormat('MMM d, y');

void show() {
  print(money.format(1250));
  print(day.format(DateTime(2026, 12, 28)));
}`),
        raw('txt', `₱1,250.00
Dec 28, 2026`),
        'With another locale the same line gives “Lunes, Disyembre 28, 2026”. So keep a **DateTime** and a number in your data, and turn them into text only at the very end, when showing them.',
      ),
      match('Where is it set?', { 'The name below the icon on Android': '`AndroidManifest.xml`, in `android:label`', 'The icon of the app': 'the package `flutter_launcher_icons`', 'The name in the store': 'in the store itself', 'The title in the bar at the top': '`AppBar`' }, 'Four names that have nothing to do with each other. If you rename the app, think of all of them.'),
      note(
        'Everybody should be able to use it',
        list('Buttons at least **48 × 48**. Flutter does that by itself, as long as you do not make them smaller', 'Icons without text: always a `tooltip`. A screen reader reads it aloud', 'Pictures: a `semanticLabel`, or `excludeFromSemantics: true` if it is only decoration', 'Never say something **only** with a color. A red border and a sentence', 'Switch on TalkBack once and use your app with closed eyes. Five minutes that you will not forget'),
      ),
    ],
    ['`ColorScheme.fromSeed`: one color, a whole family. theme and darkTheme.', 'Ask for roles, not for colors. On X you write with onX.', 'Text sizes come from textTheme, changes with copyWith.', 'A picture in the memory: width × height × 4 bytes. cacheWidth makes it small.', 'Assets have to stand in pubspec.yaml, with two spaces.'],
    [photo, photo, pick('Which color do you take for text on a button in `primary`?', ['onPrimary', 'white', 'onSurface', 'primary'], 'In the dark theme, primary is light, and white on it could not be read.'), pick('“Unable to load asset: assets/images/jeep.webp”. What do you check first?', ['Whether it stands in pubspec.yaml, with the right spaces', 'The internet', 'The size of the picture', 'The theme'], 'And then a real new start. New assets do not come with a hot reload.')],
  ),

  lesson(
    'Animations',
    'let things move so that people understand better what is happening',
    [
      note(
        'What movement is good for',
        'If something suddenly is somewhere else, the eye has to search for it. If it glides there, everybody knows what has happened. That is the reason for animations. Not because it looks expensive.',
        table(['What', 'How long'], ['A button reacts, a tick appears', '100 to 200 ms'], ['A card opens, something slides', '200 to 300 ms'], ['A whole page changes', '300 to 400 ms'], ['Celebrating a goal', 'up to a second, and seldom']),
        'The person should never have to **wait** for an animation. The tenth time today, 800 milliseconds are long.',
      ),
      note(
        'You say where to. Flutter goes there.',
        'The simplest kind: take the normal widget with an **Animated** in front of it. If you give it other values, it does not jump there, it glides.',
        implicit,
        raw('dart', `GestureDetector(
  onTap: () => setState(() => big = !big),
  child: AnimatedContainer(
    duration: const Duration(milliseconds: 300),
    curve: Curves.easeOut,
    width: big ? 128 : 64,
    height: big ? 128 : 64,
    color: big ? Colors.amber : Colors.indigo,
  ),
)`),
        'You do not calculate anything, you do not start anything. setState is enough. That is called an **implicit** animation.',
      ),
      note(
        'The whole family',
        table(['Widget', 'What glides'], ['`AnimatedContainer`', 'size, color, corners, padding'], ['`AnimatedOpacity`', 'how transparent it is'], ['`AnimatedAlign`', 'where it lies'], ['`AnimatedSize`', 'its size, when the content changes'], ['`AnimatedSwitcher`', 'the old child goes, a new one comes'], ['`AnimatedPositioned`', 'the place in a Stack']),
        raw('dart', `AnimatedOpacity(
  opacity: saved ? 1 : 0,
  duration: const Duration(milliseconds: 200),
  child: const Text('Saved'),
)`),
        'All of them need a `duration`. The `curve` you may leave out, then it moves evenly. Evenly looks like a robot. `Curves.easeOut` begins fast and arrives gently. If you do not know which one, take that one.',
      ),
      fillraw('The hint fades out as soon as somebody has typed something.', 'dart', `[[AnimatedOpacity|Opacity|AnimatedContainer]](
  opacity: text.isEmpty ? [[1 : 0|0 : 1]],
  [[duration|time|speed]]: const Duration(milliseconds: 200),
  child: const Text('Type a name'),
)`, 'Visible (1) as long as it is empty. A normal Opacity would do it without a transition.', { style: true }),
      note(
        'A number that flips over',
        raw('dart', `AnimatedSwitcher(
  duration: const Duration(milliseconds: 250),
  transitionBuilder: (child, animation) =>
      ScaleTransition(scale: animation, child: child),
  child: Text(
    '$count',
    key: ValueKey(count),
    style: const TextStyle(fontSize: 48),
  ),
)`),
        'Here is the key again. Without it, Flutter thinks: a Text was there, a Text is there, I only change the letters. Nothing moves. With `ValueKey(count)`, the 4 is **another** widget than the 3. The old one shrinks, the new one grows.',
      ),
      pick('Your AnimatedSwitcher shows the new number, but it does not animate. What is missing?', ['A key that changes with the number', 'A longer duration', 'setState', 'An AnimationController'], 'If setState were missing, the number would be the old one.'),
      note(
        'Money that counts up',
        raw('dart', `TweenAnimationBuilder<double>(
  tween: Tween(begin: 0, end: total),
  duration: const Duration(milliseconds: 600),
  builder: (context, value, child) => Text('₱\${value.round()}'),
)`),
        'A **Tween** is the way “between” two values. The builder is called for every picture, with the value of the moment. Works with numbers, colors, sizes, everything that has something in between.',
        'If `end` changes, it does not begin at 0 again but goes on from where it is.',
      ),
      note(
        'Flying from page to page',
        'A small photo in the list. You tap it, and it grows into the large photo of the next page. That looks like a lot of work. It is one widget on each side, with the same **tag**:',
        raw('dart', `// in the list
Hero(
  tag: 'dish-\${dish.id}',
  child: Image.asset('assets/images/sinigang.webp', width: 64),
)`),
        raw('dart', `// on the page of the dish
Hero(
  tag: 'dish-\${dish.id}',
  child: Image.asset('assets/images/sinigang.webp'),
)`),
        phones(['The list', bar('Menu'), across('', icon('star', 'gray'), tx('Sinigang')), across('', icon('heart', 'gray'), tx('Adobo'))], ['The page', bar('Sinigang'), icon('star', 'big mid'), tx('Sour, hot, and good against rain.', 'mid')]),
        'Every tag may exist only once per page. Two dishes with the tag “dish”, and you get an error. So put the id in it.',
      ),
      note(
        'With your own hand: the controller',
        'Implicit animations go from A to B, once. If something should repeat, run back, or wait for others, you need an **AnimationController**. It is a number that runs from 0 to 1.',
        raw('dart', `class Heartbeat extends StatefulWidget {
  const Heartbeat({super.key});

  @override
  State<Heartbeat> createState() => _HeartbeatState();
}

class _HeartbeatState extends State<Heartbeat>
    with SingleTickerProviderStateMixin {
  late final controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 700),
  );

  @override
  void initState() {
    super.initState();
    controller.repeat(reverse: true);
  }

  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ScaleTransition(
    scale: Tween(begin: 1.0, end: 1.2).animate(
      CurvedAnimation(parent: controller, curve: Curves.easeInOut),
    ),
    child: const Icon(Icons.favorite, color: Colors.red),
  );
}`),
        table(['Piece', 'Job'], ['Mixin and `vsync: this`', 'gives it the beat of the screen, and stops when nobody sees it'], ['`controller`', 'runs from 0 to 1: `forward`, `reverse`, `repeat`, `stop`'], ['`CurvedAnimation`', 'bends the way there'], ['`Tween`', 'turns 0 to 1 into 1.0 to 1.2'], ['`ScaleTransition`', 'draws it']),
      ),
      fillraw('A bell that shakes once when a message arrives.', 'dart', `class _BellState extends State<Bell>
    with [[SingleTickerProviderStateMixin|StatelessWidget|ChangeNotifier]] {
  late final controller = AnimationController(
    [[vsync|parent|state]]: this,
    duration: const Duration(milliseconds: 400),
  );

  void ring() => controller.[[forward(from: 0)|repeat()|dispose()]];

  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => RotationTransition(
    turns: Tween(begin: 0.0, end: 0.05).animate(controller),
    child: const Icon(Icons.notifications),
  );
}`, 'forward runs once. from: 0 begins at the start, also if the last ringing is not over yet.', { style: true }),
      sort('Which kind?', { 'Animated… is enough': ['A card changes its color when it is chosen', 'A text fades in', 'A box gets larger when tapped'], 'You need a controller': ['A heart beats all the time', 'Three dots jump one after the other', 'The person can pause it'] }, 'Begin with the simple kind. Nine out of ten times it is enough.'),
      note(
        'Some people get sick from it',
        'That is not a joke. With some people, large movements on the screen cause dizziness. In every phone there is a switch: **Remove animations**. Respect it:',
        raw('dart', `final still = MediaQuery.disableAnimationsOf(context);

final widget = AnimatedContainer(
  duration: still ? .zero : const Duration(milliseconds: 300),
  width: big ? 128 : 64,
);`),
        'And for everybody: nothing that blinks more than three times a second, nothing that moves forever next to a text. The eye goes there again and again, whether it wants to or not.',
      ),
      order('A controller, from the beginning to the end.', ['Create it, with vsync', 'Start it in initState', 'It runs from 0 to 1, picture by picture', 'dispose it when the page goes'], 'If you forget the last step, it goes on calculating for a page that does not exist any more.'),
    ],
    ['Movement shows what has happened. 200 to 300 ms are enough.', 'Animated…: give it new values and a duration. setState is enough.', 'AnimatedSwitcher needs a key that changes.', 'Hero: the same tag on both pages.', 'A controller for everything that repeats. With vsync, and with dispose.', 'Respect “Remove animations”.'],
    [half, half, pick('What does `vsync: this` need?', ['The mixin SingleTickerProviderStateMixin', 'A Scaffold', 'A provider', 'Two pages'], 'The mixin turns your State into something that can give the beat.'), pick('Which curve looks natural when something arrives?', ['easeOut', 'linear', 'easeIn', 'None'], 'Fast at the beginning, gentle at the end, like everything that comes to a stop.')],
  ),

  lesson(
    'Order in the house: folders, saving, testing',
    'build a project in which you still find something after three months, and that remembers its data',
    [
      note(
        'A folder for everything',
        'After three weeks you have forty files. If all of them lie in `lib/`, you scroll more than you write. Sort them by **what they are about**, not by what they are:',
        raw('txt', `lib/
  main.dart
  app.dart             theme, routes
  habits/
    habit.dart         the data
    habit_repository.dart
    habit_store.dart   the bell
    habit_page.dart
    habit_card.dart
  settings/
    settings_store.dart
    settings_page.dart
  shared/
    money.dart
    empty_state.dart`),
        'If somebody says “the habits are broken”, you open **one** folder. With folders like `models/`, `pages/`, `widgets/`, you open three. File names: small letters and underlines.',
      ),
      note(
        'Who may know whom',
        graph([['p', 'Page and widgets\n---\nshow, and pass on taps', 0, 0, 'gold'], ['s', 'Store\n---\nChangeNotifier: the rules,\nwhat is true right now', 0, 1.7, 'blue'], ['r', 'Repository\n---\nload and save', 0, 3.4], ['d', 'phone, or server', 0, 4.9, 'db']], [['p', 's', 'watch, read'], ['s', 'r', 'load(), save()'], ['r', 'd']]),
        'You know this from Web Systems and from Databases: controller, service, repository. Here the page is the controller. The arrows only point **downwards**. A repository never knows a page. A page never opens a file.',
        'What do you get for it? If the data come from a server one day instead of the phone, you change one file. And you can test the rules without a phone.',
      ),
      sort('In which layer does it belong?', { 'Page': ['Show a red border', 'Open the calendar'], 'Store': ['A jeep has at most 16 passengers', 'Calculate the total'], 'Repository': ['Turn the list into JSON', 'Ask the server for the menu'] }, 'If a rule stands in a page, it is missing on the next page.'),
      note(
        'An object becomes text, and back',
        'A phone can save texts, not objects. So you translate, into **JSON**:',
        raw('dart', `import 'dart:convert';

class Habit {
  const Habit(this.name, this.days);

  final String name;
  final int days;

  Map<String, Object?> toJson() => {'name': name, 'days': days};

  factory Habit.fromJson(Map<String, dynamic> json) =>
      Habit(json['name'] as String, json['days'] as int);
}

void main() {
  final text = jsonEncode([const Habit('Read', 3), const Habit('Walk', 9)]);
  print(text);

  final list = [
    for (final j in jsonDecode(text) as List)
      Habit.fromJson(j as Map<String, dynamic>),
  ];
  print(list.last.name);
}`, { out: '[{"name":"Read","days":3},{"name":"Walk","days":9}]\nWalk' }),
        '`jsonEncode` calls your `toJson` by itself. The way back you have to write, because after `jsonDecode` Dart only knows maps and lists. With `as` you say what you expect. If the text is broken, it stops exactly there and not three pages later.',
      ),
      fillraw('A note with a title and a date. A date is saved as a text.', 'dart', `import 'dart:convert';

class Note {
  Note(this.title, this.when);
  final String title;
  final DateTime when;

  Map<String, Object?> [[toJson|toString|toMap]]() =>
      {'title': title, 'when': when.toIso8601String()};

  factory Note.fromJson(Map<String, dynamic> json) => Note(
    json['title'] as String,
    DateTime.[[parse|now|from]](json['when'] as String),
  );
}

void main() {
  final text = [[jsonEncode|jsonDecode|print]](Note('Exam', DateTime(2027, 1, 11)));
  final back = Note.fromJson(jsonDecode(text) as Map<String, dynamic>);
  print('\${back.title} on \${back.when.day}.\${back.when.month}.');
}`, 'JSON has no dates. toIso8601String makes a text that every language can read, and DateTime.parse reads it again.', { out: 'Exam on 11.1.' }),
      note(
        'Save it on the phone',
        '`flutter pub add shared_preferences`. That is a small notebook of the phone: a name, and a value.',
        raw('dart', `class HabitRepository {
  final _prefs = SharedPreferencesAsync();

  Future<List<Habit>> load() async {
    final text = await _prefs.getString('habits');
    if (text == null) return [];
    return [
      for (final j in jsonDecode(text) as List)
        Habit.fromJson(j as Map<String, dynamic>),
    ];
  }

  Future<void> save(List<Habit> habits) =>
      _prefs.setString('habits', jsonEncode(habits));
}`),
        'The very first time, there is nothing yet: null. So always think of the empty start.',
        table(['What', 'Where to'], ['Settings, a small list', 'shared_preferences'], ['Thousands of things, searching, sorting', 'a database: SQLite, with the package `drift` or `sqflite`'], ['Tokens and passwords', '`flutter_secure_storage`'], ['Photos', 'as files']),
        careful('shared_preferences is a normal file, not a safe. Nothing in it is encrypted.'),
      ),
      fillraw('Remember whether the dark theme was chosen.', 'dart', `class SettingsRepository {
  final _prefs = SharedPreferencesAsync();

  Future<bool> dark() async =>
      [[await _prefs.getBool('dark')|_prefs.getBool('dark')|_prefs]] ?? [[false|null|'false']];

  Future<void> setDark(bool on) => _prefs.[[setBool|getBool|save]]('dark', on);
}`, 'Without await you would compare a Future with null, and a Future is never null. And at the first start nobody has chosen anything.'),
      note(
        'Load at the start, save at every change',
        raw('dart', `class HabitStore extends ChangeNotifier {
  HabitStore(this._repository);

  final HabitRepository _repository;
  List<Habit> _habits = [];
  bool loading = true;

  List<Habit> get habits => List.unmodifiable(_habits);

  Future<void> load() async {
    _habits = await _repository.load();
    loading = false;
    notifyListeners();
  }

  Future<void> add(Habit habit) async {
    _habits = [..._habits, habit];
    notifyListeners();
    await _repository.save(_habits);
  }
}`),
        raw('dart', `ChangeNotifierProvider(
  create: (context) => HabitStore(HabitRepository())..load(),
  child: const Home(),
)`),
        'Two things to look at. The store does not build its repository, it **gets** it. So in a test you can give it a fake one. And it shows the change first and saves afterwards, so that nobody has to wait for the disk.',
      ),
      order('The app is opened.', ['The store is created, with an empty list and loading = true', 'The page shows the turning wheel', 'The repository reads the text and makes objects out of it', 'loading becomes false, and the bell rings', 'The page shows the list'], 'It only takes a few milliseconds. But if you leave out the wheel, everybody sees “Nothing here yet” for a moment.'),
      note(
        'A test for the thinking part',
        'Tests live in `test/`, and their names end with `_test.dart`. `flutter test` runs all of them, without a phone, in seconds.',
        raw('dart', `import 'package:flutter_test/flutter_test.dart';

class FakeRepository implements HabitRepository {
  List<Habit> saved = [];

  @override
  Future<List<Habit>> load() async => saved;

  @override
  Future<void> save(List<Habit> habits) async => saved = habits;
}

void main() {
  test('a new habit is saved', () async {
    final repository = FakeRepository();
    final store = HabitStore(repository);

    await store.add(const Habit('Read', 0));

    expect(store.habits.length, 1);
    expect(repository.saved.single.name, 'Read');
  });
}`, { file: 'test/habit_store_test.dart' }),
        'Prepare, do, check. The fake one keeps everything in a variable, so the test needs no phone and leaves nothing behind. That is what `implements` was good for.',
      ),
      note(
        'A test that taps',
        raw('dart', `import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('a tap counts', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: Counter()));
    expect(find.text('0'), findsOneWidget);

    await tester.tap(find.byType(FilledButton));
    await tester.pump();

    expect(find.text('1'), findsOneWidget);
  });
}`, { file: 'test/counter_test.dart' }),
        table(['Line', 'Does'], ['`pumpWidget`', 'builds the widget on an invisible screen'], ['`find.text`, `find.byType`', 'searches for something on it'], ['`tester.tap`', 'taps on it'], ['`tester.pump`', 'draws the **next** picture'], ['`findsOneWidget`, `findsNothing`', 'what you expect']),
        'The most frequent mistake: `pump` forgotten. You have tapped, but nobody has drawn yet.',
      ),
      fillraw('Test that an empty name is not accepted.', 'dart', `testWidgets('a name is needed', (tester) async {
  await tester.[[pumpWidget|pump|build]](const MaterialApp(home: SignUp()));

  await tester.tap(find.text('Sign up'));
  await tester.[[pump|tap|find]]();

  [[expect|assert|print]](find.text('We need your name'), findsOneWidget);
});`, 'Build it, tap, draw, look. Four lines, and this mistake never comes back.', { style: true }),
      note(
        'Before you hand it over',
        raw('txt', `$ dart format .
$ flutter analyze
$ flutter test
$ flutter build apk --split-per-abi`),
        table(['Line', 'Does'], ['format', 'all files look alike, no more discussions about spaces'], ['analyze', 'finds mistakes and bad habits without starting the app'], ['test', 'does everything still work?'], ['build', 'the finished app, one file for every kind of processor']),
        'The app that you see while programming is the **debug** version: large, slow, with tools in it. With `flutter run --release` you see how it really is. If something stutters, only judge the release version.',
      ),
      pick('Your app stutters while scrolling, on the cable, with `flutter run`. What do you do first?', ['Try it with `--release`', 'Buy a new phone', 'Take fewer widgets', 'Switch to Kotlin'], 'The debug version checks a lot and is not optimized. Often it is already gone.'),
    ],
    ['Folders by topic, not by kind.', 'Page, store, repository. The arrows only point downwards.', 'toJson and fromJson. After jsonDecode there are only maps and lists.', 'shared_preferences for small things, SQLite for many, secure storage for secrets.', 'A store gets its repository, so tests can give it a fake one.', 'After a tap in a test: pump.'],
    [
      pick('Where does the rule “at most 16 passengers” belong?', ['Into the store', 'Into the button', 'Into the repository', 'Into main.dart'], 'Then it holds for every page that adds passengers.'),
      pick('What does `getString` give back at the very first start?', ['null', "`''`", 'An error', 'The last value'], 'Nobody has saved anything yet.'),
      pick('Why should a login token not go into shared_preferences?', ['It is a file that is not encrypted', 'It is too long', 'It cannot store texts', 'It is deleted every day'], 'flutter_secure_storage uses the safe of the phone.'),
      pick('What is a fake repository good for?', ['Tests need no phone and leave nothing behind', 'It makes the app faster', 'It hides mistakes', 'It replaces the real one in the store'], 'And you can also let it fail on purpose, to see what your app does then.'),
    ],
  ),
];
