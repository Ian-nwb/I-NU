/** What the Flutter samples use from other pages of the lessons. The name, and the declaration that is added when it is needed. */

/** A page or a small widget that only has to exist. */
const widget = (name: string, ...fields: [type: string, name: string][]): [string, string] => [
  name,
  `class ${name} extends StatelessWidget {
  const ${name}({super.key${fields.map(([, f]) => `, required this.${f}`).join('')}});
${fields.map(([t, f]) => `  final ${t} ${f};\n`).join('')}  @override
  Widget build(BuildContext context) => const SizedBox();
}`,
];

export const CONTEXT: Record<string, string> = {
  // values
  count: 'int count = 0;',
  loading: 'bool loading = false;',
  sending: 'bool sending = false;',
  changed: 'bool changed = false;',
  offers: 'bool offers = false;',
  saved: 'bool saved = false;',
  problem: 'String? problem;',
  city: 'String? city;',
  text: "String text = '';",
  address: "String address = '';",
  date: 'DateTime? date;',
  quantity: 'int quantity = 1;',
  riders: 'int riders = 12;',
  seats: 'const seats = 16;',
  fare: 'const fare = 25;',
  i: 'const i = 0;',
  clock: 'Timer? clock;',
  items: 'List<String> items = [];',
  orders: 'List<String> orders = [];',
  prices: 'List<int> prices = [];',
  form: 'final form = GlobalKey<FormState>();',
  // things
  Product: `class Product {
  const Product(this.id, this.name, this.price, {this.stock = 0});
  final int id;
  final String name;
  final int price;
  final int stock;
  String get photo => '';
}`,
  products: 'final products = <Product>[];',
  dish: "const dish = Product(1, 'Sinigang', 85);",
  Trip: `class Trip {
  const Trip(this.name, this.fare);
  final String name;
  final int fare;
}`,
  trip: "const trip = Trip('Cubao', 25);",
  Student: `class Student {
  const Student(this.name);
  final String name;
}`,
  students: 'final students = <Student>[];',
  Note: `class Note {
  const Note(this.id, this.title);
  final int id;
  final String title;
}`,
  note: "const note = Note(1, 'Buy rice');",
  notes: 'final notes = <Note>[];',
  session: 'const ({String? user}) session = (user: null);',
  colors: 'late ColorScheme colors;',
  total: 'double total = 0;',
  big: 'bool big = false;',
  Cart: `class Cart extends ChangeNotifier {
  final List<Product> items = [];
  int get total => 0;
  void add(Product p) {}
  void clear() {}
}`,
  Settings: 'class Settings extends ChangeNotifier {}',
  Rider: `enum Rider {
  regular('Regular', 1.0),
  student('Student', 0.8);
  const Rider(this.label, this.share);
  final String label;
  final double share;
  int fare(int base) => (base * share).round();
}`,
  Jeep: `class Jeep extends ChangeNotifier {
  static const seats = 16;
  int riders = 0;
  int money = 0;
  bool get full => false;
  void add(int fare) {}
}`,
  Habit: `class Habit {
  const Habit(this.name, this.days);
  final String name;
  final int days;
  Map<String, Object?> toJson() => {};
  factory Habit.fromJson(Map<String, dynamic> json) => const Habit('', 0);
}`,
  HabitRepository: `class HabitRepository {
  Future<List<Habit>> load() async => [];
  Future<void> save(List<Habit> habits) async {}
}`,
  HabitStore: `class HabitStore extends ChangeNotifier {
  HabitStore(this.repository);
  final HabitRepository repository;
  List<Habit> habits = [];
  Future<void> load() async {}
  Future<void> add(Habit habit) async {}
}`,
  _habits: 'List<Habit> _habits = [];',
  _repository: 'final _repository = HabitRepository();',
  Counter: `class Counter extends StatefulWidget {
  const Counter({super.key});
  @override
  State<Counter> createState() => _CounterState();
}
class _CounterState extends State<Counter> {
  @override
  Widget build(BuildContext context) => const SizedBox();
}`,
  // functions
  send: 'Future<void> send() async {}',
  submit: 'Future<void> submit() async {}',
  sendOrder: 'Future<void> sendOrder() async {}',
  store: 'Future<void> store(String text) async {}',
  add: 'void add() {}',
  deleteAccount: 'void deleteAccount() {}',
  loadMenu: 'Future<List<String>> loadMenu() async => [];',
  loadProducts: 'Future<void> loadProducts() async {}',
  checkEmail: 'String? checkEmail(String? text) => null;',
  askToLeave: 'Future<bool> askToLeave(BuildContext context) async => true;',
  // widgets
  ...Object.fromEntries([
    widget('FareCard', ['String', 'route'], ['int', 'fare']),
    widget('QuantityPicker', ['int', 'value'], ['ValueChanged<int>', 'onChanged']),
    widget('DishPage', ['Product', 'dish']),
    widget('RoutePage', ['String', 'id']),
    widget('StudentPage', ['String', 'id']),
    ...['MenuList', 'Details', 'MenuPage', 'OrdersPage', 'ProfilePage', 'Home', 'LoginPage', 'RoutesPage', 'CityPage', 'EditForm', 'ShopApp', 'BarkerApp', 'SignUp'].map((n) => widget(n)),
  ]),
};

const PARCEL = `class Parcel {
  const Parcel({required this.id, required this.to, required this.address, required this.status, required this.fee});
  factory Parcel.fromJson(Map<String, dynamic> j) => Parcel(id: j['id'] as int, to: j['to'] as String, address: j['address'] as String, status: Status.values.byName(j['status'] as String), fee: j['fee'] as int);
  final int id;
  final String to;
  final String address;
  final Status status;
  final int fee;
  Parcel copyWith({Status? status}) => Parcel(id: id, to: to, address: address, status: status ?? this.status, fee: fee);
}`;
/** The same for Advanced Mobile Programming: the parcels of Padala. */
export const MORE: Record<string, string> = {
  Status: "enum Status {\n  waiting('Waiting'),\n  onTheWay('On the way'),\n  delivered('Delivered');\n  const Status(this.label);\n  final String label;\n}",
  Parcel: PARCEL,
  parcel: "const parcel = Parcel(id: 1, to: 'Mika', address: '', status: Status.waiting, fee: 60);",
  parcels: 'List<Parcel> parcels = [];',
  items: 'List<Parcel> items = [];',
  data: 'List<Parcel> data = [];',
  next: 'String? next;',
  base: "final base = Uri.parse('http://10.0.2.2:3000');",
  baseUrl: "const baseUrl = 'http://10.0.2.2:3000';",
  fetchParcels: 'Future<List<Parcel>> fetchParcels() async => [];',
  load: 'Future<void> load({bool quiet = false}) async {}',
  loadMore: 'Future<void> loadMore() async {}',
  explain: "String explain(Object e) => '$e';",
  problem: 'String? problem;',
  saving: 'final saving = <int>{};',
  streets: 'List<String> streets = [];',
  searchStreets: 'Future<List<String>> searchStreets(String text) async => [];',
  draft: "const draft = {'to': 'Tito Boy'};",
  ApiException: 'class ApiException implements Exception {\n  const ApiException(this.status, this.message);\n  final int status;\n  final String message;\n}',
  ParcelApi: `class ParcelApi {
  ParcelApi(this.client, this.base);
  final http.Client client;
  final Uri base;
  Future<List<Parcel>> all() async => [];
  Future<Parcel> move(int id, Status to) async => throw UnimplementedError();
}`,
  _send: 'Future<dynamic> _send(String method, String path, [Object? body]) async => null;',
  ParcelRepository: `class ParcelRepository {
  ParcelRepository(this.api);
  final ParcelApi api;
  Future<List<Parcel>> all({bool fresh = false}) => api.all();
  Future<Parcel> move(int id, Status to) => api.move(id, to);
}`,
  _repository: 'final _repository = ParcelRepository(ParcelApi(http.Client(), Uri()));',
  ParcelStore: `class ParcelStore extends ChangeNotifier {
  ParcelStore(this.repository);
  final ParcelRepository repository;
  List<Parcel> parcels = [];
  Future<void> load() async {}
  Future<void> move(Parcel p, Status to) async {}
}`,
  store: 'class Held {\n  Load<List<Parcel>> state = const Loading();\n}\nfinal store = Held();',
  Load: 'sealed class Load<T> {\n  const Load();\n}',
  Loading: 'class Loading<T> extends Load<T> {\n  const Loading();\n}\nclass There<T> extends Load<T> {\n  const There(this.data, {this.old = false});\n  final T data;\n  final bool old;\n}\nclass Broken<T> extends Load<T> {\n  const Broken(this.error);\n  final Object error;\n}',
  ...Object.fromEntries([widget('ParcelTile', ['Parcel', 'parcel']), widget('LoadingTile'), widget('Nobody'), widget('ParcelList', ['List<Parcel>', 'parcels']), widget('PadalaApp')].map(([n, c]) => [n, n === 'ParcelTile' || n === 'ParcelList' ? c.replace(/\{super\.key, required this\.(\w+)\}/, 'this.$1, {super.key}') : c])),
  Trouble: 'class Trouble extends StatelessWidget {\n  const Trouble(this.error, {super.key, required this.onAgain});\n  final Object error;\n  final VoidCallback onAgain;\n  @override\n  Widget build(BuildContext context) => const SizedBox();\n}',
  ParcelPage: 'class ParcelPage extends StatefulWidget {\n  const ParcelPage({super.key});\n  @override\n  State<ParcelPage> createState() => throw UnimplementedError();\n}',
  Session: 'class Session {\n  const Session(this.access, this.refresh);\n  final String access;\n  final String refresh;\n}',
  session: "var session = const Session('a', 'b');",
  tickets: 'class Tickets {\n  Future<void> refresh() async {}\n}\nfinal tickets = Tickets();',
  Who: 'enum Who { unknown, out, inside }',
  who: 'Who who = Who.unknown;',
  doorman: 'String? doorman(Who who, String at) => null;',
  auth: 'class AuthStore extends ChangeNotifier {\n  Who who = Who.unknown;\n}\nfinal auth = AuthStore();',
  api: "class Api2 {\n  Future<void> revoke(String refresh) async {}\n  void rememberPhone(String id) {}\n  Future<List<Parcel>> all() async => [];\n  Future<String> minimumVersion() async => '';\n}\nfinal api = Api2();",
  safe: 'const safe = FlutterSecureStorage();',
  repository: 'class Repo {\n  void clear() {}\n}\nfinal repository = Repo();',
  ...Object.fromEntries([widget('Splash'), widget('LoginPage')]),
  loading: 'bool loading = false;',
  Filter: 'class Filter extends Notifier<Status?> {\n  @override\n  Status? build() => null;\n}',
  apiProvider: 'class Api3 {\n  Future<List<Parcel>> all() async => [];\n  Future<Parcel> one(int id) async => throw UnimplementedError();\n}\nfinal apiProvider = Provider((ref) => Api3());',
  parcelsProvider: 'final parcelsProvider = FutureProvider<List<Parcel>>((ref) => []);',
  ref: 'late WidgetRef ref;',
  reportError: 'void reportError(Object e, StackTrace s) {}',
  j: "const j = <String, dynamic>{'status': 'waiting'};",
  problemProvider: 'final problemProvider = Provider<String?>((ref) => null);',
  DefaultFirebaseOptions: 'class DefaultFirebaseOptions {\n  static FirebaseOptions get currentPlatform => throw UnimplementedError();\n}',
  doc: 'final doc = <String, dynamic>{};',
  email: "const email = '';",
  password: "const password = '';",
  webClientId: "const webClientId = '';",
  Home: 'class Home extends StatelessWidget {\n  const Home(this.user, {super.key});\n  final User user;\n  @override\n  Widget build(BuildContext context) => const SizedBox();\n}',
  signInAgain: 'Future<void> signInAgain() async {}',
  Drop: "class Drop {\n  const Drop(this.id, this.to);\n  factory Drop.fromDoc(String id, Map<String, dynamic> j) => Drop(id, j['to'] as String);\n  final String id;\n  final String to;\n  Map<String, Object?> toJson() => {'to': to};\n}",
  uid: "const uid = 'jun';",
  at: 'DateTime? at;',
  clockOf: "String clockOf(DateTime d) => '';",
  db: 'final db = FirebaseFirestore.instance;',
  sync: 'class Sync {\n  void start() {}\n}\nfinal sync = Sync();',
  picture: 'File? picture;',
  NoPlace: 'class NoPlace implements Exception {\n  const NoPlace(this.message);\n  final String message;\n}',
  stops: 'final stops = <({LatLng place, String to})>[];',
  tour: 'final tour = <LatLng>[];',
  Level: 'class Level extends StatefulWidget {\n  const Level({super.key});\n  @override\n  State<Level> createState() => throw UnimplementedError();\n}',
  ...Object.fromEntries([widget('Bubble')]),
  sensors: 'class Senses {\n  void pause() {}\n  void resume() {}\n}\nfinal sensors = Senses();',
  bell: 'final bell = FlutterLocalNotificationsPlugin();',
  router: 'final router = GoRouter(routes: []);',
  showBanner: 'void showBanner(String t) {}',
  open: 'void open(RemoteMessage m) {}',
  done: 'bool done = false;',
  letter: 'class Letter {\n  void save() {}\n}\nfinal letter = Letter();',
  clock: "class Clock extends ChangeNotifier {\n  String get time => '';\n}\nfinal clock = Clock();",
  ...Object.fromEntries([widget('BigMap'), widget('PleaseUpdate'), widget('ParcelCard')]),
  loadSettings: 'Future<void> loadSettings() async {}',
  openDatabaseFile: 'Future<void> openDatabaseFile() async {}',
  loadTour: 'Future<void> loadTour() async {}',
  FakeRepository: 'class FakeRepository implements ParcelRepository {\n  FakeRepository(this.parcels, {this.fails = false});\n  List<Parcel> parcels;\n  bool fails;\n  @override\n  dynamic noSuchMethod(Invocation i) => super.noSuchMethod(i);\n}',
  appWith: 'Widget appWith(ParcelRepository r) => const SizedBox();',
  searchPage: 'Widget searchPage({required VoidCallback onAsk}) => const SizedBox();',
  cardOf: 'Widget cardOf(Parcel p) => const ParcelCard();',
  older: 'bool older(String mine, String theirs) => false;',
  steps: 'List<String> steps(int from) => [];',
};
