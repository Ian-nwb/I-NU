/**
 * Everything that has to be passed, in the order of the terms.
 * The professors are invented. Whoever finds a real one in here has had a hard life.
 */
export interface Subject {
  id: string;
  title: string;
  year: 1 | 2 | 3 | 4;
  term: 1 | 2 | 3;
  /** What it is about, in one sentence. */
  about: string;
  /** What you work with. {lang} is the language of the student. */
  tools: string;
  topics: string[];
  prof: string;
  /** What is good to know before. Nothing is locked because of it. */
  needs: string[];
  /** The code in it follows the language that the student picked. */
  own?: boolean;
  minor?: boolean;
}
type Rest = Omit<Subject, 'id' | 'title' | 'year' | 'term'>;

/**
 * Which subject is taught when: years, then terms. To move a subject, move its name.
 * Nothing else has to change, the app follows by itself.
 */
export const ORDER: string[][][] = [
  [['fop', 'itc'], ['hsp', 'ipr', 'git'], ['dis', 'oop']],
  [['dsa', 'plt', 'ite'], ['ifm', 'spi', 'ade', 'coa'], ['os', 'dbs', 'ne1', 'wst', 'qua']],
  [['mm1', 'ne2', 'sia', 'aip'], ['ipt', 'pjm', 'sad'], ['ia1', 'hci', 'mm2', 'mo1']],
  [['ia2', 'we1', 'sam'], ['mo2', 'we2'], ['cap']],
];
const place = new Map(ORDER.flatMap((terms, y) => terms.flatMap((ids, t) => ids.map((id) => [id, [y + 1, t + 1]] as const))));
const s = (id: string, title: string, rest: Rest): Subject => {
  const [year, term] = place.get(id) as [Subject['year'], Subject['term']];
  return { id, title, year, term, ...rest };
};

const ALL: Subject[] = [
  s('fop', 'Fundamentals of Programming', { about: 'From “what is a program” to a small store that works.', tools: '{lang}', prof: 'Prof. Semi Colonia', needs: [], own: true, topics: ['Algorithms and flowcharts', 'Printing, comments, errors', 'Variables and types', 'Math, rounding, limits', 'Text and input', 'Decisions', 'Loops', 'Functions and recursion', 'Arrays, searching, sorting', 'A whole program, tested'] }),
  s('itc', 'Introduction to Computing', { about: 'What is inside of the box, and how it learned to count.', tools: 'Number systems, a paper computer', prof: 'Ma’am Bitsy Baytan', needs: [], topics: ['History, from the abacus to the phone', 'Binary, octal, hexadecimal', 'How text, pictures and sound become numbers', 'Logic gates', 'CPU, memory, storage', 'Operating systems and software', 'Networks and the internet', 'Jobs in IT, and what they really do'] }),

  s('hsp', 'Hardware, Software and Peripheral Installation', { about: 'Build a PC, install everything on it, and find out why it does not start.', tools: 'A PC in parts, Windows, Linux, a screwdriver', prof: 'Sir Rammon Bote', needs: ['itc'], topics: ['Parts and what fits together', 'Assembling, step by step', 'BIOS and UEFI', 'Installing Windows and Linux', 'Drivers and updates', 'Printers and other troublemakers', 'Finding a fault', 'Safety, static electricity, waste'] }),
  s('ipr', 'Intermediate Programming', { about: 'Bigger programs: files, errors you catch yourself, data that stays.', tools: '{lang}, advanced', prof: 'Ma’am Paramita Arguelles', needs: ['fop'], own: true, topics: ['Tables: two dimensions', 'Lists and maps from the library', 'Text processing', 'Exceptions', 'Files: reading and writing', 'Dates and times', 'Generic code', 'Lambdas and streams', 'Testing with a tool', 'Splitting a program into files'] }),

  s('git', 'Git and GitHub', { about: 'Never again final_v3_REAL_last.zip.', tools: 'Git, GitHub, a command line that really answers', prof: 'Ma’am Comita Sanga', needs: ['fop'], topics: ['Why versions', 'Add, commit, log', 'What has changed', 'What does not belong in', 'Undoing everything', 'Branches', 'Merging and conflicts', 'GitHub: push, fetch, pull', 'Pull requests and reviews', 'Rebase and a clean history', 'Who, when, why', 'What is inside of .git', 'The day of a team'] }),

  s('dis', 'Discrete Structures 1', { about: 'The math behind every if, every loop and every database.', tools: 'Truth tables, sets, graphs', prof: 'Sir Venn Unyon', needs: ['fop'], topics: ['Propositions and truth tables', 'Laws of logic', 'Quantifiers', 'Proofs', 'Induction', 'Sets and relations', 'Functions', 'Counting and probability', 'Graphs and trees'] }),
  s('oop', 'Object-Oriented Programming', { about: 'Data and the code that belongs to it, in one piece.', tools: '{lang}', prof: 'Ma’am Clarisa Mana', needs: ['ipr'], own: true, topics: ['Classes and objects', 'Constructors', 'Hiding what is inside', 'Inheritance', 'Polymorphism', 'Abstract classes and interfaces', 'Composition or inheritance?', 'Exceptions of your own', 'SOLID', 'The first design patterns', 'UML class diagrams'] }),

  s('dsa', 'Data Structures and Algorithms', { about: 'The same answer, a million times faster.', tools: '{lang}', prof: 'Sir Eustaquio Pila', needs: ['oop'], own: true, topics: ['Big O', 'Linked lists', 'Stacks and queues', 'Hash tables', 'Trees and heaps', 'Graphs', 'Sorting', 'Searching', 'Recursion and backtracking', 'Dynamic programming', 'Greedy'] }),
  s('plt', 'Platform Technologies', { about: 'What an operating system does while you are not looking.', tools: 'Windows, Linux, virtual machines, containers', prof: 'Sir Linus Bintana', needs: ['hsp'], topics: ['Processes and threads', 'Scheduling', 'Memory and paging', 'File systems', 'Users and permissions', 'The command line', 'Virtual machines', 'Containers', 'Cloud platforms'] }),
  s('ite', 'Living in the IT Era', { about: 'The only minor that made it: how technology changes people, and the other way round.', tools: 'Your own feed', prof: 'Ma’am Viralyn Posta', needs: [], minor: true, topics: ['From smoke signals to group chats', 'Media, old and new', 'Fake news, and how to spot it', 'Privacy and the Data Privacy Act', 'Cybercrime law', 'Netiquette', 'Buying, selling and paying online', 'Work, AI and what comes next', 'The digital divide'] }),

  s('ifm', 'Information Management', { about: 'Where data lives, and how to ask for it.', tools: 'SQL, the basics', prof: 'Ma’am Selina Talaan', needs: ['fop'], topics: ['Data and information', 'Entities and relationships', 'ER diagrams', 'Tables, keys, constraints', 'SELECT, WHERE, ORDER BY', 'INSERT, UPDATE, DELETE', 'Functions and GROUP BY', 'The first joins', 'Normal forms 1 to 3'] }),
  s('spi', 'Social and Professional Issues', { about: 'What you may build, and what you should not.', tools: 'Laws, codes of ethics, real cases', prof: 'Atty. Etika Dapat', needs: ['ite'], topics: ['Ethics, with real cases', 'Codes of conduct', 'Copyright, patents, licenses', 'Data Privacy Act', 'Cybercrime Prevention Act', 'E-Commerce Act', 'Whistleblowing', 'Accessibility', 'AI and responsibility'] }),
  s('ade', 'Applications Development and Emerging Technologies', { about: 'Your first native Android apps, and a look at what is coming.', tools: 'Kotlin, Android Studio', prof: 'Sir Andro Intento', needs: ['oop'], topics: ['Kotlin for people who know {lang}', 'Android Studio and the emulator', 'Activities and their life', 'Layouts and Compose', 'Lists', 'Intents and navigation', 'Saving data with Room', 'Calling an API', 'AI, IoT, AR: what is real', 'Publishing an app'] }),
  s('coa', 'Computer Organization and Architecture', { about: 'Follow one instruction through the whole machine.', tools: 'Logic circuits, assembly', prof: 'Sir Binaryo Cuatro', needs: ['itc', 'dis'], topics: ['Number formats and their limits', 'Boolean algebra', 'Adders and memory cells', 'The CPU cycle', 'Assembly language', 'Pipelines', 'Caches', 'Input and output', 'More cores'] }),

  s('os', 'Operating Systems', { about: 'How one processor pretends to be a hundred, and why your phone does not freeze. Mostly.', tools: 'Linux, a paper scheduler, a little patience', prof: 'Sir Kernel Mais', needs: ['plt', 'coa'], topics: ['Kernel and system calls', 'From the button to the prompt', 'Processes: born, waiting, dead', 'Scheduling', 'Threads and races', 'Locks and semaphores', 'Deadlock', 'Memory and paging', 'Virtual memory', 'File systems', 'Disks and devices', 'Users and rights', 'Phones, servers, spaceships'] }),
  s('dbs', 'Database Systems', { about: 'What a database does under load, in the dark, with ten people writing at once.', tools: 'SQL, advanced', prof: 'Ma’am Joyn Susi', needs: ['ifm'], topics: ['All kinds of joins', 'Subqueries and CTEs', 'Window functions', 'Views', 'Indexes and query plans', 'Transactions and isolation', 'Stored procedures and triggers', 'Users and rights', 'Backup and restore', 'NoSQL: when and when not'] }),
  s('ne1', 'Basic Networking', { about: 'How a message finds its way through the world in 40 milliseconds.', tools: 'Cables, switches, routers, subnet math', prof: 'Sir Pinggo Kableado', needs: ['plt'], topics: ['The layers: OSI and TCP/IP', 'Cables and connectors', 'Switches and MAC addresses', 'IPv4 and subnetting', 'IPv6', 'Routers', 'DHCP, DNS, HTTP', 'Wi-Fi', 'Finding a fault'] }),
  s('wst', 'Web Systems and Technologies', { about: 'Everything that a browser understands.', tools: 'HTML, CSS, JavaScript', prof: 'Ma’am Divina Tag', needs: ['fop'], topics: ['How the web works', 'HTML that means something', 'Forms', 'CSS: boxes, colors, type', 'Flexbox and grid', 'Pages for every screen', 'JavaScript in the browser', 'Events and the DOM', 'Fetching data', 'Accessibility', 'Putting it online'] }),
  s('qua', 'Quantitative Methods', { about: 'Deciding with numbers, simulating what is too expensive to try.', tools: 'Models, spreadsheets, simulation', prof: 'Ma’am Probabel Siguro', needs: ['dis'], topics: ['Describing data', 'Probability', 'Distributions', 'Testing a claim', 'Correlation is not causation', 'Linear programming', 'Forecasting', 'Queues, like at the registrar', 'Monte Carlo simulation'] }),

  s('mm1', 'Multimedia Systems', { about: 'Posters, posts and pictures that do not hurt.', tools: 'Canva, Photoshop', prof: 'Sir Layer Kulay', needs: ['wst'], topics: ['Pixels and vectors', 'Color', 'Type', 'Layout and hierarchy', 'Canva: templates and brand kits', 'Photoshop: layers and masks', 'Retouching', 'Sound and video basics', 'File formats and sizes', 'Copyright for pictures'] }),
  s('ne2', 'Advanced Networking', { about: 'Networks for a whole company, and what happens when a cable is cut.', tools: 'Router and switch command line', prof: 'Sir Ruta Subnetado', needs: ['ne1'], topics: ['VLANs and trunks', 'Routing between VLANs', 'Static and dynamic routing, OSPF', 'Spanning tree', 'Access lists', 'NAT', 'VPN', 'Wireless for many people', 'Monitoring', 'Networks in the cloud'] }),
  s('aip', 'AI Prompt Engineering', { about: 'How to ask a machine that has read everything and understood some of it.', tools: 'Language models, test cases, a healthy doubt', prof: 'Ma’am Prompta Sagot', needs: ['ite'], topics: ['What a language model does', 'Tokens, context, temperature', 'A good prompt', 'Examples and formats', 'Step by step', 'When it makes things up', 'Your own documents: RAG', 'Tools and agents', 'Prompts in programs', 'Testing prompts', 'Prompt injection', 'Privacy, copyright, honesty', 'AI for programmers'] }),
  s('sia', 'Systems Integration and Architecture', { about: 'Making systems talk that were never meant to meet.', tools: 'APIs, queues, diagrams', prof: 'Ma’am Apia Dugtong', needs: ['dbs', 'wst'], topics: ['Architecture styles', 'REST and its rules', 'Webhooks', 'Message queues', 'Files, still', 'Signing in once for everything', 'When the other side is down', 'Microservices: when not', 'Moving away from the old system'] }),

  s('ipt', 'Integrative Programming and Technologies', { about: 'JavaScript, properly: objects, modules, and waiting for things.', tools: 'JavaScript with OOP, Node.js', prof: 'Sir Asinc Hintay', needs: ['wst', 'oop'], topics: ['The parts of JavaScript nobody explains', 'Classes, prototypes, this', 'Closures', 'Modules', 'Promises, async and await', 'Working with APIs', 'Errors', 'Node.js and npm', 'Design patterns in JavaScript', 'Testing'] }),
  s('pjm', 'Project Management', { about: 'Getting it done with people, before the money is gone.', tools: 'Gantt charts, boards, honest status reports', prof: 'Ma’am Dedlina Bukas', needs: ['spi'], topics: ['What a project is', 'Charter and scope', 'Breaking the work down', 'Estimating', 'Gantt and the critical path', 'Scrum and Kanban', 'Risks', 'Budget', 'People who disappear', 'Closing, and learning from it'] }),
  s('sad', 'Systems Analysis and Design', { about: 'Find out what they really need, before anybody writes code.', tools: 'UML, prototypes, interviews', prof: 'Sir Flowen Dibuho', needs: ['ifm', 'oop'], topics: ['The life of a system', 'Interviews that work', 'Requirements', 'Use cases and user stories', 'Data flow diagrams', 'UML: activity, sequence, class', 'Designing the database', 'Prototypes', 'Feasibility', 'The document that the panel wants'] }),

  s('ia1', 'Information Assurance and Security', { about: 'Find the holes in your own application before somebody else does.', tools: 'OWASP ZAP and other testing tools', prof: 'Sir Phisher Lambat', needs: ['ne1', 'dbs'], topics: ['Confidentiality, integrity, availability', 'Threats and risks', 'Hashing and encryption', 'Signing in, safely', 'OWASP Top 10', 'Scanning your own app with ZAP', 'SQL injection and XSS, and the cure', 'Security headers', 'Policies', 'What to do after a breach'] }),
  s('hci', 'Introduction to Human-Computer Interaction', { about: 'Why people press the wrong button, and why it is not their fault.', tools: 'Figma', prof: 'Ma’am Fitts Pindot', needs: ['wst'], topics: ['How people see, remember and err', 'Ten rules of thumb', 'Research with real people', 'Personas and journeys', 'Wireframes', 'Figma: frames, components, variants', 'Prototypes that click', 'Testing with five people', 'Accessibility', 'Dark patterns, and why not'] }),
  s('mm2', 'Advanced Multimedia Systems', { about: 'Photoshop for grown-ups.', tools: 'Photoshop', prof: 'Sir Layer Kulay', needs: ['mm1'], topics: ['Smart objects', 'Advanced masks', 'Cutting out hair', 'Light and shadow', 'Compositing', 'Type effects', 'Mockups', 'Actions and batches', 'Animation', 'A portfolio piece'] }),
  s('mo1', 'Mobile Programming', { about: 'One code, two kinds of phones.', tools: 'Flutter, Dart', prof: 'Ma’am Wigeta Ibon', needs: ['oop', 'ade'], topics: ['Dart for people who know {lang}', 'Widgets, all the way down', 'Layout: rows, columns, stacks', 'State', 'Provider', 'Lists and cards', 'Forms', 'Navigation', 'Themes and assets', 'Animations', 'Folder structure'] }),

  s('ia2', 'Advanced Information Assurance and Security', { about: 'Attack your own lab, with permission, and write it down properly.', tools: 'Kali Linux', prof: 'Sir Kali Ugat', needs: ['ia1', 'ne2'], topics: ['Law and written permission', 'A lab of your own', 'Threat models', 'What the world already knows', 'Ports and Nmap, in your own lab', 'CVE, CVSS and patches', 'Testing your own app', 'Passwords, seen by the defender', 'Wi-Fi', 'Rights and hardening', 'Walls inside the network', 'Logs and alarms', 'Traces', 'The report'] }),
  s('we1', 'Web Programming', { about: 'Interfaces out of small pieces that remember things.', tools: 'React', prof: 'Sir Propio Estado', needs: ['ipt'], topics: ['Components and JSX', 'Conditions', 'Props', 'State', 'Lists and keys', 'Where state lives', 'Forms', 'Effects, and when you do not need them', 'Hooks of your own', 'Routing', 'Loading data', 'Sharing state', 'Looks and component libraries', 'Speed', 'Types for components', 'Testing, building, putting it online'] }),
  s('sam', 'Systems Administration and Maintenance', { about: 'Nobody notices you, as long as everything works.', tools: 'Linux, Windows Server, scripts', prof: 'Sir Uptimo Gising', needs: ['ne2', 'plt'], topics: ['SSH keys', 'People, groups and rights', 'Services with systemd', 'Scripts that one can trust', 'Timers', 'Web servers', 'Backups that can be restored', 'Logs and monitoring', 'Updates', 'PowerShell', 'Active Directory', 'Ansible', 'Servers in the cloud', 'When it breaks at night'] }),

  s('mo2', 'Advanced Mobile Programming', { about: 'The app gets a back end, users, and problems.', tools: 'Flutter, Express, Firebase', prof: 'Ma’am Wigeta Ibon', needs: ['mo1', 'we1'], topics: ['Talking to an Express API', 'Page, store, repository', 'Tickets and signing in', 'State for big apps', 'Firebase Auth', 'Firestore, live', 'Working offline', 'Camera, places, sensors', 'Notifications', 'Keeping it smooth', 'Tests, also with a thumb', 'Signing it, and the stores'] }),
  s('we2', 'Advanced Web Programming', { about: 'The other half of the web: servers, data, and rules about who may see what.', tools: 'Express, MongoDB, Firebase', prof: 'Sir Rekwes Tugon', needs: ['we1', 'dbs'], topics: ['A server of your own with Express', 'Routes, layers and errors', 'Validation', 'Passwords and sessions', 'Tokens', 'Who may do what', 'MongoDB and Mongoose', 'Firestore and its rules', 'Files and pictures', 'Live updates and chats', 'Testing an API', 'Going online'] }),

  s('cap', 'Capstone Project', { about: 'No module, no quiz, no recording. You talk to a real person.', tools: 'Everything', prof: 'Ian', needs: [], topics: [] }),
];
/** In the order in which they are taught. */
export const SUBJECTS: Subject[] = ORDER.flat(2).map((id) => ALL.find((x) => x.id === id)!);
export const SUBJECT = new Map(SUBJECTS.map((x) => [x.id, x]));
export const TERMS = ['First term', 'Second term', 'Third term'];
/** The part of his profile where the ways to reach him are. */
export const IAN = 'https://github.com/Ian-nwb#-connect-with-me';
