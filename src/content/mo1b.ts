/** Mobile Programming, second part: layout, state, lists, forms and pages. */
import { sequence } from './draw.ts';
import { across, bar, box, btn, card, check, field, icon, item, phone, phones, snack, stripes, tabs, tx, wait } from './phone.ts';
import { flex, lazy, pages, rebuild, rules } from './toys/flu.ts';
import { careful, fillraw, flow, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, sort, steps, table, value, type Maker } from './types.ts';

const share: Maker = (r) => {
  const b = int(r, 1, 3);
  const unit = int(r, 4, 9) * 10;
  const fixed = 360 - unit * (1 + b);
  const small = Math.round(fixed / 2 / 10) * 10;
  return value(
    `A Row is 360 wide. In it stand an icon of ${small}, a button of ${fixed - small}, and two Expanded: one with \`flex: 1\`, one with \`flex: ${b}\`. How wide is the ${b === 1 ? 'last' : 'second'} Expanded?`,
    unit * b,
    `First come the fixed ones: 360 − ${fixed} = ${360 - fixed} are left. That makes ${1 + b} parts of ${unit} each.`,
  );
};
const place: Maker = (r) => {
  const [a, b] = one(r, [['.spaceBetween', 'The first at the left edge, the last at the right edge, the rest evenly between'], ['.center', 'All close together in the middle'], ['.end', 'All close together at the right edge'], ['.spaceEvenly', 'All gaps equally wide, also those at the edges']] as const);
  const all = ['The first at the left edge, the last at the right edge, the rest evenly between', 'All close together in the middle', 'All close together at the right edge', 'All gaps equally wide, also those at the edges'];
  return pick(`Three small icons stand in a Row with \`mainAxisAlignment: ${a}\`. Where are they?`, [b, ...all.filter((x) => x !== b)], 'The main axis of a Row goes from left to right.');
};
const columns: Maker = (r) => {
  const max = int(r, 4, 9) * 20;
  const wide = one(r, [360, 400, 600, 800, 1024]);
  return value(`A GridView has \`maxCrossAxisExtent: ${max}\` and no gaps. The screen is ${wide} wide. How many columns are there?`, Math.ceil(wide / max), `${wide} : ${max} = ${(wide / max).toFixed(2)}, rounded **up**, because no tile may be wider than ${max}.`);
};
const stacked: Maker = (r) => {
  const names = ['Home', 'Details', 'Edit', 'Photo'];
  const n = int(r, 2, 4);
  const back = int(r, 1, n - 1);
  const s = names.slice(0, n);
  return pick(
    `The app begins with Home. Then you push ${s.slice(1).join(', then ')}. Then you go back ${back === 1 ? 'once' : back === 2 ? 'twice' : 'three times'}. What do you see?`,
    [s[n - 1 - back]!, ...names.filter((x) => x !== s[n - 1 - back])],
    'pop always takes away the uppermost page.',
  );
};

export const MO1B = [
  lesson(
    'Layout: who decides how big something is',
    'put things where you want them, and repair the yellow and black stripes',
    [
      note(
        'Next to each other, below each other',
        'Nearly every page consists of two widgets: **Row** puts its children next to each other, **Column** puts them below each other. And a Row may stand in a Column, and a Column in that Row, and so on.',
        flex,
        table(['', 'Row', 'Column'], ['Main axis', 'left to right', 'top to bottom'], ['Cross axis', 'top to bottom', 'left to right'], ['Takes along the main axis', 'all the width', 'all the height']),
        'For even gaps there is `spacing: 8`. If a Row should only be as wide as its content: `mainAxisSize: .min`.',
      ),
      fillraw('The name on the left, the price on the right edge.', 'dart', `[[Row|Column|Center]](
  [[mainAxisAlignment|crossAxisAlignment|alignment]]: .spaceBetween,
  [[children|child]]: const [
    Text('Sinigang'),
    Text('₱85'),
  ],
)`, 'Along the main axis, all free space is put between the children.', { style: true }),
      note(
        'Who gets the rest?',
        'On one phone the screen is 360 wide, on another one 412. So you never calculate the width yourself. You say: this one gets what is left.',
        raw('dart', `Row(
  children: [
    const Icon(Icons.person),
    const Expanded(child: Text('Ana Santos')),
    TextButton(
      onPressed: () {},
      child: const Text('Call'),
    ),
  ],
)`),
        phone(bar('Contacts'), across('', box('icon', 'g', 34, '20%'), box('Expanded', 'a', 34, '52%'), box('button', 'r', 34, '26%'))),
        table(['Widget', 'Does'], ['`Expanded`', 'takes everything that is left'], ['`flex: 2`', 'in an Expanded: twice as much as one with `flex: 1`'], ['`Flexible`', 'may be smaller, if it does not need so much'], ['`Spacer()`', 'an empty Expanded. Pushes things apart']),
        'First, all children with a size of their own are measured. Then the rest is divided. Expanded only works **directly** in a Row, a Column or a Flex.',
      ),
      value('A Row is 360 wide. In it: an icon of 40, a button of 80, and two Expanded with `flex: 1` and `flex: 2`. How wide is the one with flex 2?', 160, '360 − 120 = 240 are left. Three parts of 80 each, and two of them are 160.'),
      note(
        'The law of the boxes',
        'Sooner or later you write `width: 100`, and the thing is 360 wide. You check it three times. It is not a mistake of Flutter. It is this law:',
        steps('The **parent** tells the child its limits: so wide at least, so wide at most', 'The **child** chooses a size within these limits', 'The **parent** decides where the child stands'),
        rules,
        key('Your width is only a wish. If the parent says “exactly 360”, nobody asks you. Put a Center or an Align in between: it says “at most 360”, and your wish counts again.'),
      ),
      pick('This is the whole app. What do you see?', ['The whole screen is red', 'A red square in the middle', 'A red square at the top left', 'Nothing'], 'The parent of the first widget is the screen, and it says: exactly my size. With a Center around it you get your square.', raw('dart', `void main() {
  runApp(
    Container(width: 100, height: 100, color: Colors.red),
  );
}`)),
      note(
        'The yellow and black stripes',
        'You will see them today, I promise. They look like at a construction site, and it is one:',
        phone(bar('Trips'), item('Cubao – Quiapo', '', '₱18'), stripes('San Jose del Monte – Monumento ₱45'), item('Pasig – Taguig', '', '₱15')),
        raw('txt', `A RenderFlex overflowed by 58 pixels
on the right.`),
        'A **RenderFlex** is a Row or a Column. Its children wanted more than there is. It is not a crash, and your users do not see the stripes. They only see text that is cut off.',
        table(['What does not fit', 'Helps'], ['a text in a Row', '`Expanded` around the text, and `overflow: .ellipsis`'], ['many small things in a Row', '`Wrap`: it begins a new line'], ['a Column, when the keyboard opens', '`SingleChildScrollView` around it'], ['a long list', '`ListView`, next but one class']),
      ),
      fillraw('The long name should not push the price out of the picture.', 'dart', `Row(
  children: [
    [[Expanded|Center|SizedBox]](
      child: Text(
        dish.name,
        maxLines: [[1|0]],
        overflow: .ellipsis,
      ),
    ),
    Text('₱\${dish.price}'),
  ],
)`, 'Without Expanded, the text gets as much space as it wants. With it, it only gets what is left, and three dots do the rest.', { style: true }),
      note(
        'On top of each other',
        raw('dart', `Stack(
  children: [
    Image.asset('assets/images/jeep.jpg'),
    const Positioned(
      left: 12,
      bottom: 12,
      child: Text('Sarao, 1978'),
    ),
    const Positioned(
      right: 12,
      top: 12,
      child: Badge(label: Text('New')),
    ),
  ],
)`),
        'In a **Stack**, the first child lies at the bottom, the next one on top of it. With **Positioned** you say how far away from which edge. Without it, a child lies at the top left. If you give `left` and `right` together, it is stretched.',
      ),
      order('A photo, a dark layer over it so that the text can be read, a text, and right on top a button to close it. In which order do you write them into the Stack?', ['The photo', 'The dark layer', 'The text with the button to close above it'], 'What comes later covers what came before.'),
      note(
        'When it gets too much',
        raw('dart', `Wrap(
  spacing: 8,
  runSpacing: 4,
  children: [
    for (final t in ['Rice', 'Ulam', 'Merienda', 'Drinks', 'Sale'])
      Chip(label: Text(t)),
  ],
)`),
        phone(bar('Menu'), across('', btn('Rice', 'line'), btn('Ulam', 'line')), across('', btn('Merienda', 'line'), btn('Sale', 'line'))),
        '**Wrap** is a Row that begins a new line when it is full. Good for tags and filters.',
        '**SingleChildScrollView** makes everything in it scrollable. Good for forms, because the keyboard takes away half of the page. For long lists it is the wrong choice, because it builds everything at once.',
      ),
      note(
        'Holes and rounded corners',
        'Modern phones have a camera in the screen, round corners, and a line at the bottom for swiping. New versions of Android let your app draw behind all of that. So the first line of text can disappear under the clock.',
        raw('dart', `Scaffold(
  body: SafeArea(
    child: ListView(children: const [Text('Now I can be read')]),
  ),
)`),
        '**SafeArea** leaves space where the phone needs it. An AppBar and a bar at the bottom already do that by themselves.',
      ),
      note(
        'A phone, a big phone, a tablet',
        raw('dart', `class Home extends StatelessWidget {
  const Home({super.key});

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        if (constraints.maxWidth < 600) {
          return const MenuList();
        }
        return const Row(
          children: [
            Expanded(child: MenuList()),
            Expanded(flex: 2, child: Details()),
          ],
        );
      },
    );
  }
}`),
        phones(['412 wide', bar('Menu'), item('Sinigang', '', '›'), item('Adobo', '', '›'), item('Tinola', '', '›')], ['840 wide', bar('Menu'), across('', box('List', 'g', 90, '34%'), box('Details', 'a', 90, '62%'))]),
        '**LayoutBuilder** tells you how much space there is **here**. `MediaQuery.sizeOf(context)` tells you the size of the whole window. From 600 on it is a tablet or a phone lying on its side. Measured is not in pixels but in points that are about equally large on every phone.',
      ),
      fillraw('Two columns on a phone, four on a tablet.', 'dart', `[[LayoutBuilder|SafeArea|Builder]](
  builder: (context, constraints) {
    final many = constraints.maxWidth [[>=|<]] 600 ? 4 : 2;
    return GridView.count(crossAxisCount: many);
  },
)`, 'LayoutBuilder is the only one that hands you the limits.', { style: true }),
      match('What helps?', { 'Text disappears under the clock': '`SafeArea`', 'The tags do not fit into one line': '`Wrap`', 'A number on top of a photo': '`Stack`', 'The form does not fit when the keyboard is open': '`SingleChildScrollView`', 'The search field should be as wide as possible': '`Expanded`' }, 'With these five you repair nine out of ten layout problems.'),
      note(
        'Look at it with other eyes',
        'If you do not understand a layout, do not guess. Press **p** in the terminal: Flutter draws the borders of all boxes. Or open the **Flutter Inspector** in your editor, tap a widget on the phone, and see its place in the tree, its size, and the limits it was given.',
        'And the poor man’s tool, which everybody uses: put `ColoredBox(color: Colors.red, child: …)` around it. Then you see at once how big the thing really is.',
      ),
    ],
    ['Row: next to each other. Column: below each other. Main axis and cross axis.', 'Expanded takes what is left. flex says how many parts.', 'The parent sets the limits, the child chooses its size, the parent decides the place.', 'Stripes: Expanded, Wrap, or make it scrollable.', 'SafeArea for the edges, LayoutBuilder for tablets.'],
    [share, share, place, place, pick('In a Stack, which child do you see completely?', ['The last one', 'The first one', 'The largest one', 'All of them'], 'It lies on top.'), pick('A Container with `width: 100` directly in a ListView is as wide as the screen. Why?', ['The list tells its children: exactly my width', 'The number is too small', 'Containers ignore width', 'It is measured in centimeters'], 'Put an Align or a Center in between.')],
  ),

  lesson(
    'State: what the screen remembers',
    'build pages that change, and clean up after yourself',
    [
      note(
        'It does not move',
        'Until now, all your pages were posters. Beautiful, but nothing happens. This attempt does not work either:',
        raw('dart', `class Counter extends StatelessWidget {
  Counter({super.key});

  int count = 0; // must be final

  @override
  Widget build(BuildContext context) => FilledButton(
    onPressed: () => count++,
    child: Text('$count'),
  );
}`),
        'Two things are wrong. A widget is only a piece of paper that may be thrown away at any moment, together with your number. And **nobody told Flutter** that something has changed. So:',
        raw('dart', `class Counter extends StatefulWidget {
  const Counter({super.key});

  @override
  State<Counter> createState() => _CounterState();
}

class _CounterState extends State<Counter> {
  int count = 0;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text('$count', style: const TextStyle(fontSize: 48)),
        FilledButton(
          onPressed: () => setState(() => count++),
          child: const Text('Somebody gets on'),
        ),
      ],
    );
  }
}`),
        phones(['At the start', bar('Jeep'), tx('0', 'big mid'), across('mid', btn('Somebody gets on'))], ['After three taps', bar('Jeep'), tx('3', 'big mid'), across('mid', btn('Somebody gets on'))]),
      ),
      note(
        'Why two classes?',
        graph([['w', 'Counter\n---\nthe widget: a plan,\nnew every time', 0, 0, 'gold'], ['s', '_CounterState\n---\ncount = 3\nstays alive', 0, 1.6, 'blue'], ['b', 'build()\n---\nwhat it looks like now', 0, 3.2]], [['w', 's', 'createState, once'], ['s', 'b', 'again and again']]),
        'The widget is thrown away and written anew all the time. The **State** object stays, as long as this place in the tree exists. So everything that must be remembered goes in there.',
        'Do not type all of that. In VS Code, `stful` and Tab writes both classes. If you already have a StatelessWidget: click on it, the light bulb, **Convert to StatefulWidget**.',
      ),
      fillraw('A light that you can switch on and off.', 'dart', `class Lamp extends [[StatefulWidget|StatelessWidget]] {
  const Lamp({super.key});

  @override
  State<Lamp> [[createState|initState|build]]() => _LampState();
}

class _LampState extends [[State<Lamp>|Lamp|StatefulWidget]] {
  bool on = false;

  @override
  Widget build(BuildContext context) => IconButton(
    onPressed: () => [[setState(() => on = !on)|on = !on|build(context)]],
    icon: Icon(on ? Icons.lightbulb : Icons.lightbulb_outline),
  );
}`, 'The widget creates its state, the state holds the value, and setState says that something has changed.', { style: true }),
      note(
        'What setState really does',
        flow(['io', 'Somebody taps'], ['do', 'setState runs your function: count becomes 4'], ['do', 'It puts a mark on this widget: dirty'], ['do', 'With the next picture, Flutter calls build again'], ['do', 'Compare with the last plan: only the text is different'], ['io', 'Repaint only this text']),
        'So setState is nothing but: “I have changed something. Please ask me again what I look like.”',
        careful('If you change the value **without** setState, it is really changed. Only the screen does not know. Then the number suddenly jumps when somebody turns the phone. If something appears too late, look for the missing setState.'),
      ),
      pick('You tap five times, nothing happens. Then the keyboard opens, and suddenly there is a 5. What is missing?', ['setState', 'const', 'await', 'A second button'], 'The value was right all the time. The keyboard only forced a new build by accident.'),
      note(
        'Who is built anew?',
        'setState rebuilds **this** widget and what is below it. So where you put the state makes a difference:',
        rebuild,
        key('Keep the state as far down as possible. A counter that needs three lines does not belong into the page with the large photo.'),
      ),
      note(
        'Do not remember what you can calculate',
        raw('dart', `class _CartState extends State<Cart> {
  final List<int> prices = [];
  int total = 0; // better not

  void add(int price) => setState(() {
    prices.add(price);
    total += price;
  });

  void clear() => setState(() => prices.clear());

  @override
  Widget build(BuildContext context) => Text('$total');
}`),
        'Do you see it? After `clear`, the cart is empty, and the total is still 340. Two things that must always fit together, and one of them was forgotten. So keep only the list, and calculate the rest:',
        raw('dart', `int get total => prices.fold(0, (sum, p) => sum + p);`),
        'Adding up ten numbers takes less than a millionth of a second. A wrong total takes an evening.',
      ),
      sort('Must it be remembered, or can it be calculated?', { 'Remember': ['The list of what is in the cart', 'Which tab is open', 'What was typed into the search field'], 'Calculate': ['The total', 'How many things are in the cart', 'The products that fit the search'] }, 'Ask: could I work it out from something else that I already have?'),
      note(
        'Being born, and dying',
        raw('dart', `class Countdown extends StatefulWidget {
  const Countdown({super.key, required this.from});

  final int from;

  @override
  State<Countdown> createState() => _CountdownState();
}

class _CountdownState extends State<Countdown> {
  late int left = widget.from;
  Timer? timer;

  @override
  void initState() {
    super.initState();
    timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (left == 0) return timer?.cancel();
      setState(() => left--);
    });
  }

  @override
  void dispose() {
    timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Text('$left');
}`),
        table(['Function', 'When, and what for'], ['`initState`', 'once, at the beginning: start timers, begin loading'], ['`didUpdateWidget`', 'the parent has given you other values'], ['`build`', 'often: describe'], ['`dispose`', 'once, at the end: stop everything that you have started']),
        'With `widget.from` the state reads what was given to the widget. `super` comes **first** in initState, and **last** in dispose.',
      ),
      order('The life of a State.', ['createState', 'initState', 'build', 'setState, and build again', 'dispose'], 'If you start something in initState, write the end of it into dispose at once. Before you forget it.'),
      pick('You leave the page with the countdown. After a second, this stands in the log. Why?', ['The timer goes on, although the page is gone', 'The phone is too slow', 'left was null', 'build was forgotten'], 'Timers, controllers and streams do not stop by themselves. dispose is the place for that.', raw('txt', 'setState() called after dispose():\n_CountdownState#3f1a (not mounted)')),
      note(
        'Are you still there?',
        'You load something. It takes four seconds. In the meantime the person has gone back to the last page. Then your answer arrives, and nobody is there any more.',
        raw('dart', `Future<void> refresh() async {
  setState(() => loading = true);
  final list = await loadMenu();
  if (!mounted) return;
  setState(() {
    items = list;
    loading = false;
  });
}`),
        '`mounted` is true as long as this State hangs in the tree. After **every** await, before you call setState or use `context`, ask that.',
      ),
      fillraw('Save, and then say so at the bottom.', 'dart', `Future<void> save() async {
  await store(text);
  if ([[!mounted|mounted|!saved]]) return;
  ScaffoldMessenger.of(context).showSnackBar(
    const SnackBar(content: Text('Saved')),
  );
}`, 'Without the question, the editor warns you: do not use context across an async gap.', { style: true }),
      note(
        'The state moves up',
        'Two widgets need the same number: the picker changes it, the total shows it. Neither can look into the other. So the number belongs to the **next one above both of them**. It gives the value down, and gets told when something is to be changed.',
        sequence(['Picker', 'Page', 'Total'], [[1, 0, 'value: 2'], [1, 2, 'value: 2'], [0, 1, 'onChanged(3)', 'dash'], [1, 1, 'setState'], [1, 0, 'value: 3'], [1, 2, 'value: 3']]),
        raw('dart', `class QuantityPicker extends StatelessWidget {
  const QuantityPicker({
    super.key,
    required this.value,
    required this.onChanged,
  });

  final int value;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) => Row(
    children: [
      IconButton(
        onPressed: value > 0 ? () => onChanged(value - 1) : null,
        icon: const Icon(Icons.remove),
      ),
      Text('$value'),
      IconButton(
        onPressed: () => onChanged(value + 1),
        icon: const Icon(Icons.add),
      ),
    ],
  );
}`),
        '`ValueChanged<int>` is a function that gets an int. For one without anything there is `VoidCallback`. If `onPressed` is **null**, the button turns gray by itself.',
      ),
      fillraw('Use the picker in the page above it.', 'dart', `QuantityPicker(
  value: [[quantity|2|onChanged]],
  onChanged: (n) => [[setState(() => quantity = n)|quantity == n|print(n)]],
)`, 'The value goes down, the message comes up, and the page above changes its own state.', { style: true }),
      pick('The picker now has no state of its own. What is good about it?', ['There is only one truth, and the picker can be used everywhere', 'It is shorter', 'It needs no build', 'It is faster on old phones'], 'If both kept a number of their own, one day they would be different. You know that from the total.'),
    ],
    ['StatefulWidget creates a State. The State stays, the widget is thrown away.', 'setState: change something, and ask for a new build.', 'Do not store what you can calculate.', 'What you start in initState, you end in dispose.', 'After an await: `if (!mounted) return;`', 'Values go down, messages come up.'],
    [
      pick('Where does the variable `count` of a counter stand?', ['In the State class', 'In the widget class', 'In build', 'In main'], 'In build it would be 0 again with every picture.'),
      pick('What does `onPressed: null` do?', ['The button is gray and cannot be pressed', 'It crashes', 'The button disappears', 'It calls the last function'], 'So you switch a button off with a condition: `onPressed: ready ? send : null`.'),
      pick('Where do you cancel a timer?', ['In dispose', 'In build', 'In initState', 'It stops by itself'], 'Everything that you open, you close.'),
      pick('What does setState cause?', ['This widget is built anew', 'The app restarts', 'The value is saved to the disk', 'All pages are built anew'], 'Only this one and what is below it. And nothing is saved: after closing the app it is gone.'),
    ],
  ),

  lab(
    'Repair the jeepney app',
    'A colleague has quit and left you an app. It has seven faults. One at a time.',
    note(
      'What you have inherited',
      '“Para Po!” shows trips and counts passengers. The boss has written a list of complaints. Every page is one of them: read what the people say, look at the code, find the one thing that helps.',
      phones(['Trips', bar('Para Po!'), item('Cubao – Antipolo', '₱25', '›'), item('Quiapo – Pasig', '₱18', '›')], ['Passengers', bar('Cubao'), tx('12 of 16', 'big mid'), across('mid', btn('−', 'line'), btn('+')), tx('₱300', 'mid')]),
    ),
    fillraw('“With the trip San Jose del Monte – Monumento, there are yellow stripes, and the price is gone.”', 'dart', `Row(
  children: [
    const Icon(Icons.directions_bus),
    [[Expanded(child: Text(trip.name))|Center(child: Text(trip.name))|SizedBox(child: Text(trip.name))]],
    Text('₱\${trip.fare}'),
  ],
)`, 'The text may only have what is left. Then it wraps into a second line, and the price keeps its place.', { style: true }),
    fillraw('“I press plus and plus and plus, and it stays at 12.”', 'dart', `IconButton(
  onPressed: () => [[setState(() => riders++)|riders++|riders + 1]],
  icon: const Icon(Icons.add),
)`, 'The value had grown the whole time. Only nobody told Flutter.', { style: true }),
    fillraw('“Yesterday there were 19 people in a jeep for 16.”', 'dart', `IconButton(
  onPressed: riders < seats ? add : [[null|false|add]],
  icon: const Icon(Icons.add),
)`, 'null makes the button gray. That is better than an error message after the tap.', { style: true }),
    fillraw('“Somebody gets off, but the money stays the same.”', 'dart', `int riders = 0;

// before: int money = 0;
int [[get money => riders * fare;|money = 0;|money => 0;]]`, 'What can be calculated is calculated. The variable that somebody forgot does not exist any more.', { style: true }),
    pick('“When I open the sign, everything is red, and there is English on it.” What do you change?', ['Put the color into the BoxDecoration', 'Delete the child', 'Take a Row', 'Write const in front of it'], 'color in the Container is only a short form for a decoration. Two of them are one too many.', raw('dart', `Container(
  color: Colors.amber,
  decoration: BoxDecoration(borderRadius: .circular(8)),
  child: const Text('Cubao'),
)`), raw('txt', 'Cannot provide both a color and a\ndecoration')),
    fillraw('“After a while the app gets slow.” In the log there are hundreds of lines: setState() called after dispose().', 'dart', `@override
void [[dispose|initState|build]]() {
  clock?.[[cancel|stop|dispose]]();
  super.dispose();
}`, 'Every visit of the page had started a clock, and none of them was ever stopped.', { style: true }),
    pick('“On the new phone of my niece, the first line is behind the camera.” The page has no AppBar. What helps?', ['A SafeArea around the content', 'A smaller font', 'padding of 200 at the top', 'A different phone'], 'It leaves exactly as much space as this phone needs, and nothing on the others.'),
    order('You inherit an unknown Flutter project. What do you do first?', ['Read the README and run flutter pub get', 'Start it on your own phone', 'Repeat the fault that somebody has reported', 'Change one thing', 'Check whether the fault is gone, and commit'], 'If you change something before you have seen the fault with your own eyes, you do not know what you have repaired.'),
  ),

  lesson(
    'Lists and cards',
    'show ten or ten thousand things, tap them, swipe them away, and undo it',
    [
      note(
        'A list with a handful of lines',
        raw('dart', `ListView(
  children: [
    ListTile(
      leading: const Icon(Icons.person),
      title: const Text('Profile'),
      subtitle: const Text('Name, photo, number'),
      trailing: const Icon(Icons.chevron_right),
      onTap: () => print('profile'),
    ),
    const Divider(),
    const ListTile(
      leading: Icon(Icons.info),
      title: Text('About this app'),
    ),
  ],
)`),
        phone(bar('Settings'), item('Profile', 'Name, photo, number', '›'), item('About this app', '', '')),
        '**ListTile** is the ready-made line: something in front, a title, a small text, something at the end. Fits for eight out of ten lists.',
      ),
      note(
        'A list with many lines',
        'With `children: […]` all lines are built at once. With 1,000 students, the first picture waits until all are ready. So you do not hand over the lines, but a **function** that builds line number i, when it is needed:',
        raw('dart', `ListView.builder(
  itemCount: products.length,
  itemBuilder: (context, i) {
    final p = products[i];
    return ListTile(
      title: Text(p.name),
      trailing: Text('₱\${p.price}'),
    );
  },
)`),
        lazy,
        'With a thin line between them: `ListView.separated`, and a `separatorBuilder` in addition.',
      ),
      fillraw('All students, only those that can be seen.', 'dart', `ListView.[[builder|children|all]](
  itemCount: students.[[length|size|last]],
  itemBuilder: (context, i) => ListTile(
    title: Text(students[ [[i|0|context]] ].name),
  ),
)`, 'If you forget itemCount, the list has no end, and the app stops at the first number that does not exist: RangeError.', { style: true }),
      note(
        'The error that everybody gets',
        'A headline, and a list below it. You put both into a Column, and:',
        raw('txt', `Vertical viewport was given unbounded
height.`),
        'You already know the reason. The Column says to its children: “As high as you like.” The list says: “Then I take **everything** there is.” Neither gives in.',
        raw('dart', `Column(
  children: [
    const Text('Menu of today'),
    Expanded(
      child: ListView.builder(
        itemCount: products.length,
        itemBuilder: (context, i) => Text(products[i].name),
      ),
    ),
  ],
)`),
        'Expanded gives the list what is left. In forums you will read `shrinkWrap: true`. That works, but then the list builds all of its lines at once to measure itself. For twenty lines that is fine, for a thousand it is not.',
      ),
      pick('What makes the list in a Column work, without building all lines at once?', ['Expanded around the list', '`shrinkWrap: true`', 'Center around the list', 'Another Column'], 'The list needs a limit, and Expanded gives it one.'),
      note(
        'A card that can be tapped',
        raw('dart', `class DishCard extends StatelessWidget {
  const DishCard({super.key, required this.dish, required this.onTap});

  final Product dish;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      clipBehavior: .antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const .all(16),
          child: Row(
            children: [
              Expanded(child: Text(dish.name)),
              Text('₱\${dish.price}'),
            ],
          ),
        ),
      ),
    );
  }
}`),
        phone(bar('Menu'), card(across('between', tx('Sinigang'), tx('₱85'))), card(across('between', tx('Adobo'), tx('₱70')))),
        '**InkWell** makes anything tappable, with the wave that runs out from your finger. `clipBehavior` cuts the wave off at the round corners. Without a wave: `GestureDetector`. It can also do long press, double tap and swiping.',
      ),
      note(
        'Tiles',
        raw('dart', `GridView.builder(
  padding: const .all(12),
  gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
    maxCrossAxisExtent: 180,
    mainAxisSpacing: 12,
    crossAxisSpacing: 12,
    childAspectRatio: 0.8,
  ),
  itemCount: products.length,
  itemBuilder: (context, i) => Card(
    child: Center(child: Text(products[i].name)),
  ),
)`),
        'The name is terrible, the idea is good: “No tile wider than 180.” On a phone that makes two or three columns, on a tablet five. You do not have to ask how wide the screen is. `childAspectRatio` is width divided by height: 0.8 is a bit higher than wide.',
      ),
      value('`maxCrossAxisExtent: 180`, without gaps. The screen is 400 wide. How many columns?', 3, '400 : 180 is 2.2. Two columns would be 200 wide each, and that is not allowed. So three, of 133 each.'),
      note(
        'And if there is nothing?',
        'An empty white page looks like a broken app. A list has four faces, and you have to draw all of them:',
        phones(['Loading', bar('Orders'), wait('One moment…')], ['Empty', bar('Orders'), icon('cart', 'big mid gray'), tx('Nothing ordered yet', 'mid'), across('mid', btn('To the menu', 'line'))], ['Failed', bar('Orders'), tx('No connection.', 'mid'), across('mid', btn('Try again', 'line'))]),
        raw('dart', `Widget body() {
  if (loading) return const Center(child: CircularProgressIndicator());
  if (problem != null) return Center(child: Text(problem!));
  if (orders.isEmpty) return const Center(child: Text('Nothing yet'));
  return ListView(children: [for (final o in orders) Text(o)]);
}`),
        'The fourth face is the list itself. Beginners only draw that one.',
      ),
      order('In which order do you ask, before you show the list?', ['Is it still loading?', 'Did something go wrong?', 'Is the list empty?', 'Show the lines'], 'If you ask “empty?” first, everybody sees “Nothing ordered yet” for a second, although twelve orders are on their way.'),
      note(
        'Swipe away, and undo',
        raw('dart', `Dismissible(
  key: ValueKey(note.id),
  background: const ColoredBox(color: Colors.red),
  onDismissed: (direction) {
    setState(() => notes.remove(note));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('\${note.title} deleted'),
        action: SnackBarAction(
          label: 'Undo',
          onPressed: () => setState(() => notes.insert(i, note)),
        ),
      ),
    );
  },
  child: ListTile(title: Text(note.title)),
)`),
        phone(bar('Notes'), item('Buy rice'), item('Call Lola'), snack('Wash jeans deleted. UNDO')),
        'You remember from HCI: undo is better than asking “Are you sure?”. After `onDismissed` the thing **must** be gone from your list. Otherwise Flutter complains, because something that has been swiped away is suddenly there again.',
      ),
      note(
        'Keys: who is who?',
        'Finally: what is this `key`? Imagine three lines, each with a tick that it keeps in its own state. The second one is ticked. Now you delete the **first** one.',
        phones(['Before', bar('To do'), check('Rice', false), check('Laundry', true), check('Lola', false)], ['Without keys', bar('To do'), check('Laundry', false), check('Lola', true)], ['With keys', bar('To do'), check('Laundry', true), check('Lola', false)]),
        'Without a key, Flutter only counts: the second place has a tick, so the second place keeps the tick. The texts move up, the states stay where they are. With `key: ValueKey(todo.id)` it recognizes every line again, wherever it goes.',
        key('Needed whenever lines can be deleted, added or sorted, and something in them has a state. The key has to belong to the thing, like an id. Never take the number of the line.'),
      ),
      pick('Why is `key: ValueKey(i)` useless, with i as the number of the line?', ['After deleting, the next one gets the same number', 'Numbers are not allowed', 'It is too slow', 'Keys have to be texts'], 'The number belongs to the place, not to the thing. That is exactly what Flutter does without a key.'),
      note(
        'Search in the list',
        raw('dart', `class _MenuState extends State<Menu> {
  String query = '';

  @override
  Widget build(BuildContext context) {
    final found = products
        .where((p) => p.name.toLowerCase().contains(query.toLowerCase()))
        .toList();
    return Column(
      children: [
        TextField(
          decoration: const InputDecoration(
            prefixIcon: Icon(Icons.search),
            hintText: 'What are you hungry for?',
          ),
          onChanged: (text) => setState(() => query = text),
        ),
        Expanded(
          child: ListView.builder(
            itemCount: found.length,
            itemBuilder: (context, i) => Text(found[i].name),
          ),
        ),
      ],
    );
  }
}`),
        phone(bar('Menu'), field('What are you hungry for?', 'ado'), item('Adobo', '', '₱70'), item('Avocado shake', '', '₱60')),
        'Only the text of the search is remembered. The list of the results is calculated in build, with every letter. That is fast enough for a few thousand things.',
      ),
      fillraw('Only show the products that are in stock and cost less than 50.', 'dart', `final found = products
    .[[where|map|forEach]]((p) => p.stock > 0 [[&&|\u2016\u2016]] p.price < 50)
    .toList();`, 'Both have to be true, so &&.', { style: true }),
      note(
        'Pull down to refresh',
        raw('dart', `RefreshIndicator(
  onRefresh: loadProducts,
  child: ListView.builder(
    itemCount: products.length,
    itemBuilder: (context, i) => Text(products[i].name),
  ),
)`),
        '`onRefresh` has to give back a Future. As long as it is running, the wheel turns. So hand over a function with async, and nothing else is to be done.',
        'If a photo at the top should shrink while scrolling, or a list and a grid should scroll together, look at **CustomScrollView** and its **slivers**. A sliver is a slice of something that scrolls. ListView is nothing but the simplest form of it.',
      ),
    ],
    ['Few lines: ListView. Many: ListView.builder.', 'A list in a Column needs Expanded.', 'Card with InkWell can be tapped.', 'Loading, failed, empty, there: four faces.', 'A key belongs to the thing, not to its place.', 'Remember the search text, calculate the results.'],
    [columns, columns, pick('What does `itemBuilder` do?', ['It builds one line, when it is needed', 'It builds all lines at the start', 'It sorts the list', 'It counts the lines'], 'It gets the number of the line, and gives back a widget.'), pick('Which widget makes a card react to a finger, with a wave?', ['InkWell', 'Padding', 'Expanded', 'Hero'], 'GestureDetector reacts as well, but without the wave.'), pick('What does `onDismissed` have to do?', ['Remove the thing from the list', 'Close the app', 'Paint the line red', 'Nothing'], 'The widget is gone, so its data must be gone, too.')],
  ),

  lesson(
    'Forms',
    'let people type something, check it, and tell them kindly what is missing',
    [
      note(
        'A field to type in',
        raw('dart', `class _NameState extends State<NamePage> {
  final name = TextEditingController(text: 'Ana');

  @override
  void dispose() {
    name.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    children: [
      TextField(
        controller: name,
        decoration: const InputDecoration(labelText: 'Your name'),
      ),
      FilledButton(
        onPressed: () => print(name.text.trim()),
        child: const Text('Save'),
      ),
    ],
  );
}`),
        phone(bar('Profile'), field('Your name', 'Ana'), btn('Save')),
        'The **controller** holds the text. You can read it, set it, and empty it with `name.clear()`. It has to be thrown away in `dispose`. If you only want to hear about every letter, `onChanged` is enough, and you need no controller.',
      ),
      note(
        'A field that explains itself',
        raw('dart', `const TextField(
  keyboardType: .number,
  textInputAction: .next,
  maxLength: 5,
  decoration: InputDecoration(
    labelText: 'Price',
    prefixText: '₱ ',
    helperText: 'Per piece, without centavos',
    border: OutlineInputBorder(),
  ),
)`),
        phone(bar('New product'), field('Price', '₱ 85'), tx('Per piece, without centavos', 'small gray')),
        table(['Setting', 'What for'], ['`keyboardType`', 'digits, email with @, phone'], ['`textInputAction`', 'the key at the bottom right: next, done, search'], ['`obscureText: true`', 'dots instead of letters'], ['`autofillHints`', 'so that the phone can fill in name, email, code'], ['`inputFormatters`', 'let through only digits, for example'], ['`maxLines: null`', 'grows with the text']),
        'The right keyboard is the kindest thing that you can do for your users. It costs one line.',
      ),
      match('Which setting?', { 'Nobody should read the password over your shoulder': 'obscureText', 'The keyboard should have an @': 'keyboardType', 'The key at the bottom right should jump to the next field': 'textInputAction', 'The code from the text message fills itself in': 'autofillHints' }, 'All of them are one line. There is no excuse.'),
      note(
        'A whole form',
        'If there are several fields, put a **Form** around them, and take `TextFormField`. Every field gets a **validator**: it returns what is wrong, or null, if everything is fine.',
        raw('dart', `class _SignUpState extends State<SignUp> {
  final form = GlobalKey<FormState>();
  final email = TextEditingController();

  @override
  void dispose() {
    email.dispose();
    super.dispose();
  }

  void send() {
    if (!form.currentState!.validate()) return;
    print(email.text.trim());
  }

  @override
  Widget build(BuildContext context) => Form(
    key: form,
    child: Column(
      children: [
        TextFormField(
          controller: email,
          keyboardType: .emailAddress,
          decoration: const InputDecoration(labelText: 'Email'),
          validator: (text) {
            final t = text?.trim() ?? '';
            if (t.isEmpty) return 'We need your email';
            if (!t.contains('@')) return 'There is an @ missing';
            return null;
          },
        ),
        FilledButton(onPressed: send, child: const Text('Sign up')),
      ],
    ),
  );
}`),
        phones(['With a mistake', bar('Sign up'), field('Email', 'ana.gmail.com', 'There is an @ missing'), btn('Sign up')], ['Fine', bar('Sign up'), field('Email', 'ana@gmail.com'), btn('Sign up')]),
        '`validate()` asks all fields, shows the red texts, and is only true if nobody complains. The `GlobalKey` is the handle by which you get hold of the form from outside.',
      ),
      fillraw('The number of pieces: a whole number, at least 1.', 'dart', `String? checkPieces(String? text) {
  final n = [[int.tryParse|int.parse|double.parse]](text ?? '');
  if (n == null) return 'Only digits, please';
  if (n < 1) return 'At least one';
  return [[null|''|true]];
}

void main() {
  print(checkPieces('3x'));
  print(checkPieces('0'));
  print(checkPieces('12'));
}`, 'int.parse would throw an exception with “3x”. And null means: I have nothing to complain about.', { out: 'Only digits, please\nAt least one\nnull' }),
      pick('A validator gives back an empty text `\'\'` instead of null. What happens?', ['The field counts as wrong, with an empty message', 'Everything is fine', 'It crashes', 'The text of the field is deleted'], 'Only null means good. You see a red line, and nobody knows why.'),
      note(
        'When do you complain?',
        'Not while somebody is typing the first letter. “This is not an email!” Yes, thank you, I have just typed an “a”.',
        raw('dart', `Form(
  autovalidateMode: .onUserInteraction,
  child: TextFormField(validator: checkEmail),
)`),
        table(['Mode', 'Complains'], ['`.disabled`', 'only when you call validate()'], ['`.onUserInteraction`', 'as soon as somebody has touched the field'], ['`.onUnfocus`', 'when somebody leaves the field'], ['`.always`', 'before anybody has done anything. Please not']),
        '`.onUnfocus` is the friendliest: let people finish, then say something.',
      ),
      note(
        'Choosing instead of typing',
        table(['What', 'Widget'], ['Yes or no, at once', '`SwitchListTile`'], ['Agree, or several from a list', '`CheckboxListTile`'], ['One of two to four', '`SegmentedButton`, or radio buttons in a `RadioGroup`'], ['One of many', '`DropdownMenu`'], ['A day', '`showDatePicker`'], ['About how much', '`Slider`']),
        raw('dart', `Column(
  children: [
    SwitchListTile(
      title: const Text('Send me offers'),
      value: offers,
      onChanged: (on) => setState(() => offers = on),
    ),
    DropdownMenu<String>(
      label: const Text('City'),
      onSelected: (c) => setState(() => city = c),
      dropdownMenuEntries: [
        for (final c in ['Manila', 'Cebu', 'Davao'])
          DropdownMenuEntry(value: c, label: c),
      ],
    ),
  ],
)`),
        'Everything that can be chosen cannot be mistyped. None of these widgets remembers its value: you hand it over, and you change it in onChanged. That was the pattern from the last class.',
      ),
      note(
        'A date',
        raw('dart', `Future<void> pickDay() async {
  final day = await showDatePicker(
    context: context,
    firstDate: DateTime.now(),
    lastDate: DateTime.now().add(const Duration(days: 30)),
  );
  if (day == null || !mounted) return;
  setState(() => date = day);
}`),
        'A calendar is a page of its own that opens and gives something back. So it is a **Future**. If somebody presses “Cancel”, null comes back. Do not forget that, or your app crashes when somebody changes their mind.',
      ),
      fillraw('Ask for the time of the pick-up.', 'dart', `final time = [[await|async|final]] showTimePicker(
  context: context,
  initialTime: const TimeOfDay(hour: 12, minute: 0),
);
if (time == [[null|0|false]]) return;`, 'It takes as long as the person thinks. And perhaps they do not want any.', { style: true }),
      note(
        'Sending: the button that is pressed three times',
        raw('dart', `Future<void> submit() async {
  if (!form.currentState!.validate()) return;
  setState(() => sending = true);
  try {
    await sendOrder();
    if (!mounted) return;
    Navigator.of(context).pop();
  } catch (e) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Not sent. Is there internet?')),
    );
  } finally {
    if (mounted) setState(() => sending = false);
  }
}`),
        raw('dart', `FilledButton(
  onPressed: sending ? null : submit,
  child: Text(sending ? 'Sending…' : 'Order'),
)`),
        phones(['On its way', bar('Order'), field('Address', '12 Mabini St.'), btn('Sending…', 'off')], ['Failed', bar('Order'), field('Address', '12 Mabini St.'), btn('Order'), snack('Not sent. Is there internet?')]),
        key('Gray while it is sending. Keep what was typed if it fails. Say what happened. These three things separate an app from a homework.'),
      ),
      sort('When it could not be sent.', { 'Good': ['The typed text stays in the fields', 'The button can be pressed again', 'A sentence says what can be done'], 'Bad': ['The form is empty', '“Exception: SocketException (OS Error: 7)”', 'Nothing happens at all'] }, 'Imagine that you have typed your address on a phone in a moving bus. For the second time.'),
      note(
        'Small things that people notice',
        list('Tapping next to the field closes the keyboard: `FocusScope.of(context).unfocus()`', 'The form in a `SingleChildScrollView`, otherwise the keyboard covers the button', '`autofocus: true` for the first field, if there is only one', 'Fields for passwords: with a small eye to look at it', 'Take off spaces at both ends with `trim()`. The keyboard adds one after every suggested word'),
      ),
    ],
    ['A controller holds the text. dispose throws it away.', 'validator: a text means wrong, null means good.', '`form.currentState!.validate()` asks all fields.', 'Pickers give back a Future, and null if somebody cancels.', 'While sending: button gray. If it fails: keep the text, say what happened.'],
    [
      pick('What does a validator return if everything is right?', ['`null`', '`true`', "`''`", 'The text'], 'It returns the complaint. No complaint, no text.'),
      pick('Why do you need `int.tryParse` in forms?', ['People type everything, and parse would throw an exception', 'It is faster', 'parse does not know zero', 'It rounds'], 'null instead of a crash.'),
      pick('Why is `onPressed: sending ? null : submit` good?', ['Nobody can order twice', 'It is shorter', 'It sends faster', 'The form is emptied'], 'Impatient people exist. All of us.'),
      pick('Where does the TextEditingController belong?', ['Into the State, and it is disposed at the end', 'Into build', 'Into main', 'Into the validator'], 'In build, a new, empty one would be made with every letter.'),
    ],
  ),

  lesson(
    'From page to page',
    'open pages, give them something, get something back, and ask before something is lost',
    [
      note(
        'A pile of paper',
        'Pages lie on top of each other like paper on a desk. **push** puts one on top, **pop** takes the uppermost away. That is all.',
        pages,
        raw('dart', `Navigator.push(
  context,
  MaterialPageRoute<void>(
    builder: (context) => DishPage(dish: dish),
  ),
);`),
        'What the next page needs, you simply hand to its **constructor**. No bundles, no texts, no keys: a real object. The arrow at the top left and the back gesture of the phone call pop by themselves.',
      ),
      fillraw('Tapping a dish opens its page.', 'dart', `ListTile(
  title: Text(dish.name),
  onTap: () => Navigator.[[push|pop|open]](
    context,
    MaterialPageRoute<void>(
      [[builder|child|page]]: (context) => DishPage([[dish: dish|dish|context]]),
    ),
  ),
)`, 'A function that builds the page, and the page gets what it needs through its constructor.', { style: true }),
      note(
        'With an answer',
        'A page can bring something back. push gives you a Future, and pop fills it:',
        raw('dart', `Future<void> choose() async {
  final city = await Navigator.push<String>(
    context,
    MaterialPageRoute(builder: (context) => const CityPage()),
  );
  if (city == null || !mounted) return;
  setState(() => address = city);
}`),
        raw('dart', `ListTile(
  title: const Text('Cebu'),
  onTap: () => Navigator.pop(context, 'Cebu'),
)`),
        'If somebody goes back with the arrow, null comes. You know that from the calendar: it is a page, too.',
      ),
      note(
        'Small windows',
        raw('dart', `Future<void> askDelete() async {
  final yes = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: const Text('Delete the account?'),
      content: const Text('All orders will be gone, forever.'),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context, false),
          child: const Text('Keep it'),
        ),
        FilledButton(
          onPressed: () => Navigator.pop(context, true),
          child: const Text('Delete it'),
        ),
      ],
    ),
  );
  if (yes ?? false) deleteAccount();
}`),
        phone(bar('Account'), card(tx('Delete the account?', 'big'), tx('All orders will be gone, forever.'), across('between', btn('Keep it', 'line'), btn('Delete it', 'red')))),
        'A dialog also lies on the pile, so `Navigator.pop` closes it. For a choice from a list there is `showModalBottomSheet`: it comes from below, where the thumb is.',
        careful('A tap next to the dialog closes it as well. Then the answer is null, not false. That is why there is `yes ?? false`.'),
      ),
      pick('The dialog was closed by a tap next to it. What is in `yes`?', ['null', 'false', 'true', 'An error'], 'Nobody has pressed a button. So always decide what null means: here, no.'),
      note(
        'Bars at the bottom',
        raw('dart', `class _HomeState extends State<Home> {
  int tab = 0;

  @override
  Widget build(BuildContext context) => Scaffold(
    body: IndexedStack(
      index: tab,
      children: const [MenuPage(), OrdersPage(), ProfilePage()],
    ),
    bottomNavigationBar: NavigationBar(
      selectedIndex: tab,
      onDestinationSelected: (i) => setState(() => tab = i),
      destinations: const [
        NavigationDestination(icon: Icon(Icons.home), label: 'Menu'),
        NavigationDestination(icon: Icon(Icons.list), label: 'Orders'),
        NavigationDestination(icon: Icon(Icons.person), label: 'Me'),
      ],
    ),
  );
}`),
        phone(bar('Menu'), item('Sinigang', '', '₱85'), item('Adobo', '', '₱70'), tabs(0, [icon('home'), 'Menu'], [icon('cart'), 'Orders'], [icon('person'), 'Me'])),
        'Changing the tab is **not** a push. It is only a number in the state. The **IndexedStack** keeps all three pages alive and shows one of them. So the list is still where you had scrolled to.',
        'Three to five places, not more. On a wide screen, take a `NavigationRail` at the side.',
      ),
      pick('Why IndexedStack, and not simply `pages[tab]`?', ['The pages keep what they remember', 'It looks better', 'It needs less memory', 'NavigationBar demands it'], 'With `pages[tab]` the old page is thrown away, and with it the half-typed text and the place in the list. Sometimes that is exactly right.'),
      note(
        'Pages with an address',
        'With push you get far. But then somebody sends a link, `jeep.ph/route/7`, and the app should open exactly there. Or you also build for the web, and the page needs an address. For that, the team of Flutter has a package: **go_router**.',
        raw('dart', `final router = GoRouter(
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const RoutesPage(),
      routes: [
        GoRoute(
          path: 'route/:id',
          builder: (context, state) =>
              RoutePage(id: state.pathParameters['id']!),
        ),
      ],
    ),
  ],
);

class JeepApp extends StatelessWidget {
  const JeepApp({super.key});

  @override
  Widget build(BuildContext context) =>
      MaterialApp.router(routerConfig: router);
}`),
        table(['Call', 'Does'], ["`context.go('/route/7')`", 'go to this address. The pile is laid out anew: first `/`, on top `route/7`'], ["`context.push('/route/7')`", 'put it on top of what is there'], ['`context.pop()`', 'back']),
        'A colon makes a place holder. What stands there you get from `state.pathParameters`, always as a String.',
      ),
      fillraw('A page for every student: /student/1042', 'dart', `GoRoute(
  path: '/student/[[:id|{id}|$id]]',
  builder: (context, state) =>
      StudentPage(id: state.[[pathParameters|parameters|query]]['id']!),
)`, 'A colon in the path, and the same name when reading it.', { style: true }),
      note(
        'Only for people who are logged in',
        raw('dart', `final router = GoRouter(
  redirect: (context, state) {
    final loggedIn = session.user != null;
    final atLogin = state.matchedLocation == '/login';
    if (!loggedIn && !atLogin) return '/login';
    if (loggedIn && atLogin) return '/';
    return null;
  },
  routes: [
    GoRoute(path: '/', builder: (context, state) => const Home()),
    GoRoute(path: '/login', builder: (context, state) => const LoginPage()),
  ],
);`),
        '`redirect` is asked before every page. null means: go ahead. One place for the rule, instead of a question on every page. You know the idea from the middleware on a server.',
      ),
      value('Somebody who is not logged in opens a link to `/orders`. Which address do they get to see?', ['/login', 'login'], 'Not logged in, and not at the login. So the first rule applies.'),
      note(
        'Do not lose anything',
        'Half an hour of typing, and then the thumb comes to the edge of the screen: back. Everything gone. With **PopScope** you can ask first:',
        raw('dart', `PopScope(
  canPop: !changed,
  onPopInvokedWithResult: (didPop, result) async {
    if (didPop) return;
    final leave = await askToLeave(context);
    if (leave && context.mounted) Navigator.pop(context);
  },
  child: const EditForm(),
)`),
        phone(bar('Edit'), card(tx('Throw away what you have typed?', 'big'), across('between', btn('Go on typing'), btn('Throw away', 'line')))),
        'Only if something was really changed. If you ask everybody every time, they learn to tap “Yes” without reading. Even better: save by yourself, and do not ask at all.',
      ),
      pick('What does `canPop: false` do when somebody presses back?', ['The page stays, and your function is called with didPop = false', 'The app crashes', 'The page closes without a question', 'The back button disappears'], 'You have stopped it, so now it is your job to say what happens.'),
      order('After logging in, “back” should not lead to the login. With the old Navigator. What happens?', ['The login page lies on the pile', 'The password is right', 'pushReplacement throws the login away and puts Home there', 'Back closes the app'], 'With go_router it is `context.go(\'/\')`, and there is nothing to throw away.'),
    ],
    ['push puts a page on top, pop takes it away.', 'What a page needs comes through its constructor. What it brings back comes out of push.', 'A dialog is a page, too. Closed without an answer: null.', 'Tabs are a number in the state, not a push.', 'go_router: pages with addresses, and one rule for the login.', 'PopScope asks before something is lost.'],
    [stacked, stacked, pick('How does the detail page get its product?', ['Through its constructor', 'From a global variable', 'From the title', 'It searches for it'], 'A real object, checked by the compiler.'), pick('What is `context.go` for, compared with `push`?', ['It lays out the whole pile for this address', 'It is the same', 'It goes back', 'It opens the browser'], 'After /route/7, back leads to /, also if you have come from a link.')],
  ),
];
